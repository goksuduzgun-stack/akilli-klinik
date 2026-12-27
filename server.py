"""Single-machine teaching demo. Only serve on loopback."""
import json, os, sqlite3, hashlib, secrets, time, re, mimetypes, shutil, sys
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from http.cookies import SimpleCookie
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from urllib.parse import urlsplit
from contextlib import closing

ROOT=Path(__file__).resolve().parent
HOME=Path(os.environ.get('CLINIC_HOME', ROOT.parent.parent/'work'/'clinic-data'))
PORT=int(os.environ.get('PORT',49218))
ORIGIN=f'http://127.0.0.1:{PORT}'
TZ=ZoneInfo('Europe/Istanbul')
doctors={doc['id']:doc for dep in json.loads((ROOT/'clinic.json').read_text()) for doc in dep['doctors']}
def db():
    c=sqlite3.connect(HOME/'clinic.sqlite')
    c.row_factory=sqlite3.Row
    return c

def digest(password,salt):
    return hashlib.scrypt(password.encode(),salt=salt,n=2**15,r=8,p=2,maxmem=67108864)
def create(c,name,password,role=''):
    salt=secrets.token_bytes(16)
    c.execute('INSERT INTO users VALUES(?,?,?,?)',(name,salt,digest(password,salt),role))

def init():
    os.umask(0o077)
    HOME.mkdir(mode=0o700,parents=True,exist_ok=True)
    with closing(db()) as c,c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY,salt BLOB,hash BLOB,role TEXT);
        CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,name TEXT,expires INTEGER);
        CREATE TABLE IF NOT EXISTS visits(id INTEGER PRIMARY KEY,patient TEXT,doctor TEXT,slot TEXT,kind TEXT,status TEXT);
        CREATE UNIQUE INDEX IF NOT EXISTS occupied ON visits(doctor,slot) WHERE status='active';
        CREATE UNIQUE INDEX IF NOT EXISTS patient_busy ON visits(patient,slot) WHERE status='active';
        CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY,patient TEXT,doctor TEXT,body TEXT,sender TEXT,stamp INTEGER);
        """)
        for doc in doctors:
            if not c.execute('SELECT 1 FROM users WHERE name=?',(doc,)).fetchone():
                pwd=secrets.token_urlsafe(15)
                create(c,doc,pwd,doc)
                with (HOME/'doktorlar.txt').open('a') as out: print(doc,pwd,file=out)

def slots(doc):
    now=datetime.now(TZ)
    for offset in range(30):
        d=now+timedelta(days=offset)
        if d.isoweekday() in doctors[doc]['days']:
            for h in doctors[doc]['hours']:
                s=d.date().isoformat()+'T'+h
                if s>now.isoformat()[:16]: yield s

def require(ok,msg='invalid'):
    if not ok: raise ValueError(msg)

def api(c,a,p,token):
    now=int(time.time())
    u=c.execute('SELECT name,role FROM sessions JOIN users USING(name) WHERE token=? AND expires>?',(token,now)).fetchone()
    name,role=u if u else ('','')
    patient=p.get('patient','') if role else name
    doctor=role or p.get('doctor','')
    if a=='me':return dict(name=name,role=role)
    if a=='slots':
        require(doctor in doctors)
        taken={r[0] for r in c.execute("SELECT slot FROM visits WHERE status='active' AND (doctor=? OR patient=?)",(doctor,patient))}
        return [s for s in slots(doctor) if s not in taken]
    if a in ('login','register'):
        n=p.get('name','').lower().strip()
        password=p.get('password','')
        require(re.fullmatch('[a-z0-9_.-]{3,32}',n) and 8<=len(password)<=100,'format')
        if a=='register':
            require(not c.execute('SELECT 1 FROM users WHERE name=?',(n,)).fetchone(),'exists')
            create(c,n,password)
        else:
            row=c.execute('SELECT * FROM users WHERE name=?',(n,)).fetchone()
            require(row and secrets.compare_digest(row['hash'],digest(password,row['salt'])),'login')
        c.execute('DELETE FROM sessions WHERE token=? OR expires<=?',(token,now))
        key=secrets.token_urlsafe(32)
        c.execute('INSERT INTO sessions VALUES(?,?,?)',(key,n,now+43200))
        return {'cookie':key}
    if a=='logout':
        c.execute('DELETE FROM sessions WHERE token=?',(token,))
        return {'cookie':''}
    require(name,'auth')
    if a=='panel':
        clause,param=('doctor=?',role) if role else ('patient=?',name)
        def rows(table,order):
            return [dict(r) for r in c.execute(f'SELECT * FROM {table} WHERE {clause} ORDER BY {order}',(param,))]
        return dict(visits=rows('visits','slot'),messages=rows('messages','id'))
    if a=='message':
        body=p.get('body','').strip()
        require(doctor in doctors and 0<len(body)<=500 and c.execute("SELECT 1 FROM users WHERE name=? AND role=''",(patient,)).fetchone())
        c.execute('INSERT INTO messages VALUES(NULL,?,?,?,?,?)',(patient,doctor,body,name,now))
        return {}
    if a in ('move','cancel','done','follow'):
        v=c.execute('SELECT * FROM visits WHERE id=?',(p.get('id'),)).fetchone()
        require(v and (role==v['doctor'] or name==v['patient']) and v['status']!='cancelled','stale')
        doctor,patient=v['doctor'],v['patient']
        if a=='follow':require(role)
        else:
            require(v['status']=='active','stale')
            if a in ('done','cancel'):
                require(role or a=='cancel')
                c.execute('UPDATE visits SET status=? WHERE id=?',('done' if a=='done' else 'cancelled',v['id']))
                return {}
    require(a in ('move','book','follow') and doctor in doctors and p.get('slot') in slots(doctor),'busy')
    if a=='move':
        c.execute('UPDATE visits SET slot=? WHERE id=?',(p['slot'],v['id']))
    else:
        require(not role or a=='follow')
        c.execute('INSERT INTO visits VALUES(NULL,?,?,?,?,?)',(patient,doctor,p['slot'],a,'active'))
    return {}

class Handler(BaseHTTPRequestHandler):
    def reply(self,data,status=200):
        self.send_response(status)
        if isinstance(data,dict) and 'cookie' in data:
            key=data.pop('cookie')
            self.send_header('Set-Cookie',f'clinic={key}; Path=/; HttpOnly; SameSite=Strict; Max-Age={43200 if key else 0}')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Type','application/json')
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())
    def do_POST(self):
        if self.headers.get('Origin')!=ORIGIN or self.headers.get('Host')!=ORIGIN[7:] or self.headers.get_content_type()!='application/json':
            return self.reply({'error':'invalid'},403)
        try:
            length=int(self.headers['Content-Length'])
            require(0<length<=4096)
            p=json.loads(self.rfile.read(length))
            require(isinstance(p,dict))
            cookie=SimpleCookie(self.headers.get('Cookie','')).get('clinic')
            with closing(db()) as c,c:
                c.execute('BEGIN IMMEDIATE')
                result=api(c,self.path.split('/')[-1],p,cookie.value if cookie else '')
            self.reply(result)
        except sqlite3.IntegrityError:self.reply({'error':'busy'},409)
        except (ValueError,TypeError,AttributeError,KeyError,sqlite3.ProgrammingError) as e:
            self.reply({'error':str(e) if str(e) in ('auth','format','exists','login','busy','stale') else 'invalid'},400)
    def do_GET(self):
        path=urlsplit(self.path).path[1:] or 'index.html'
        if not re.fullmatch(r'(assets/)?[a-zA-Z0-9_-]+\.(html|css|js|jpg|png|json|mp4|txt|woff2)',path) or not (ROOT/path).is_file():
            return self.send_error(404)
        file=ROOT/path
        size=file.stat().st_size
        match=re.fullmatch(r'bytes=(\d+)-(\d*)',self.headers.get('Range',''))
        start,end=(int(match[1]),min(size-1,int(match[2] or size-1))) if match else (0,size-1)
        if start>end:return self.send_error(416)
        self.send_response(206 if match else 200)
        self.send_header('Accept-Ranges','bytes')
        if match:self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length',str(end-start+1))
        self.send_header('Content-Type',mimetypes.guess_type(path)[0] or 'application/octet-stream')
        self.send_header('Cache-Control','no-cache')
        self.send_header('X-Frame-Options','DENY')
        self.end_headers()
        with file.open('rb') as f:
            f.seek(start)
            left=end-start+1
            while left:
                chunk=f.read(min(65536,left))
                if not chunk:break
                self.wfile.write(chunk)
                left-=len(chunk)
    def handle(self):
        try:super().handle()
        except (ConnectionError,BrokenPipeError):pass

if __name__=='__main__':
    init()
    print(ORIGIN,HOME/'doktorlar.txt',flush=True)
    ThreadingHTTPServer(('127.0.0.1',PORT),Handler).serve_forever()
