"""Visit-bound clinic services for the local simulator."""
import base64
import secrets
import time
from datetime import date

SCHEMA = """
CREATE TABLE IF NOT EXISTS milestones(
 visit INTEGER PRIMARY KEY, procedure INTEGER DEFAULT 0, reviewed INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS tickets(
 visit INTEGER PRIMARY KEY, code TEXT UNIQUE, arrival INTEGER, called INTEGER);
CREATE TABLE IF NOT EXISTS care(
 id INTEGER PRIMARY KEY, visit INTEGER, day TEXT, task TEXT, checked INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS diary(
 visit INTEGER, day TEXT, photo TEXT, PRIMARY KEY(visit,day));
"""

def check(ok):
    if not ok:
        raise ValueError('invalid')

def queue(c, v):
    people = c.execute("""SELECT v.id, t.called FROM visits v JOIN tickets t ON t.visit=v.id
        WHERE v.status='active' AND v.doctor=? AND substr(v.slot,1,10)=?
        AND t.arrival IS NOT NULL ORDER BY t.called IS NULL, t.arrival, v.id""",
        (v['doctor'],v['slot'][:10])).fetchall()
    return [r[0] for r in people], any(r[1] for r in people)

def enrich(c, visits, role, doctors):
    for v in visits:
        if v['status']=='done':
            flags=c.execute("SELECT procedure,reviewed FROM milestones WHERE visit=?",(v['id'],)).fetchone()
            if flags:
                v.update(dict(flags))
        if v['status']=='done' and not role:
            total,checked=c.execute('SELECT count(*),sum(checked) FROM care WHERE visit=?',(v['id'],)).fetchone()
            v.update(tasks=total,checked=checked or 0)
        if v['status'] != 'active':
            continue
        ticket = c.execute('SELECT * FROM tickets WHERE visit=?',(v['id'],)).fetchone()
        if ticket and ticket['arrival']:
            day=v['slot'][:10]
            weekday=date.fromisoformat(day).isoweekday()
            capacity=sum(len(d['hours']) for d in doctors.values() if weekday in d['days'])
            count=c.execute("SELECT count(*) FROM visits WHERE substr(slot,1,10)=? AND status!='cancelled'",(day,)).fetchone()[0]
            v['occupancy']=round(100*count/max(1,capacity))
            ids, busy = queue(c,v)
            v.update(position=ids.index(v['id'])+1, called=bool(ticket['called']),busy=busy)

def service(c, a, p, name, role, now):
    if a=='scan':
        check(role=='admin')
        row=c.execute('SELECT visit FROM tickets WHERE code=? AND arrival IS NULL',(p.get('code'),)).fetchone()
        check(row)
        p['id']=row[0]
    vid=p.get('id')
    v=c.execute('SELECT * FROM visits WHERE id=?',(vid,)).fetchone()
    patient=v and not role and name==v['patient']
    doctor=v and role==v['doctor']
    check(v and v['status']!='cancelled' and (patient or doctor or a=='scan'))
    if a in ('pass','scan','enter','call'):
        check(v['status']=='active')
        if a=='call':
            ids,busy=queue(c,v)
            check(doctor and ids and ids[0]==vid and not busy)
            c.execute('UPDATE tickets SET called=? WHERE visit=?',(now,vid))
            return {}
        check(patient or a=='scan')
        c.execute('INSERT OR IGNORE INTO tickets(visit,code) VALUES(?,?)',(vid,secrets.token_urlsafe(24)))
        ticket=c.execute('SELECT * FROM tickets WHERE visit=?',(vid,)).fetchone()
        check(not ticket['arrival'])
        if a=='pass':
            if p.get('rotate'):
                code=secrets.token_urlsafe(24)
                c.execute('UPDATE tickets SET code=? WHERE visit=?',(code,vid))
                return dict(code=code)
            return dict(code=ticket['code'])
        c.execute('UPDATE tickets SET arrival=?,code=NULL WHERE visit=?',(time.time_ns(),vid))
        return dict(doctor=v['doctor'],slot=v['slot'])
    check(v['status']=='done')
    if a=='milestone':
        key=p.get('key')
        check(doctor and v['kind']=='book' and key in ('procedure','reviewed'))
        c.execute("INSERT OR IGNORE INTO milestones(visit) VALUES(?)",(vid,))
        c.execute(f"UPDATE milestones SET {key}=1-{key} WHERE visit=?",(vid,))
        return {}
    if a=='care':
        tasks=[dict(r) for r in c.execute('SELECT * FROM care WHERE visit=? ORDER BY day,id',(vid,))]
        days=[r[0] for r in c.execute('SELECT day FROM diary WHERE visit=? ORDER BY day DESC',(vid,))] if patient else []
        return dict(tasks=tasks,days=days)
    if a in ('toggle','remove'):
        check(patient if a=='toggle' else doctor)
        sql='UPDATE care SET checked=1-checked' if patient else 'DELETE FROM care'
        check(c.execute(sql+' WHERE visit=? AND id=?',(vid,p.get('taskId'))).rowcount)
        return {}
    day=date.fromisoformat(p['day']).isoformat()
    if a=='plan':
        task=p['task'].strip()
        check(doctor and 0<len(task)<=220)
        c.execute('INSERT INTO care(visit,day,task) VALUES(?,?,?)',(vid,day,task))
        return {}
    check(patient)
    if a=='photo':
        blob=base64.b64decode(p['photo'],validate=True)
        check(blob.startswith(b'\xff\xd8') and len(blob)<400000)
        c.execute('INSERT OR REPLACE INTO diary VALUES(?,?,?)',(vid,day,p['photo']))
    elif a=='readPhoto':
        row=c.execute('SELECT photo FROM diary WHERE visit=? AND day=?',(vid,day)).fetchone()
        check(row)
        return dict(photo=row[0])
    elif a=='deletePhoto':
        c.execute('DELETE FROM diary WHERE visit=? AND day=?',(vid,day))
    else:
        raise ValueError('invalid')
    return {}
