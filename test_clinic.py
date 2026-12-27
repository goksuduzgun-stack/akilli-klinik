import tempfile,unittest,server
from pathlib import Path
from contextlib import closing
class Clinic(unittest.TestCase):
 def test_flow(self):
  with tempfile.TemporaryDirectory() as folder:
   server.HOME=Path(folder)
   server.init()
   with closing(server.db()) as c,c:
    def call(a,key='',**kw):return server.api(c,a,kw,key)
    doc='elif-arin'
    first,second,third=call('slots',doctor=doc)[:3]
    a,b=[call('register',name=n,password='demo-test-only')['cookie'] for n in ['demo_a','demo_b']]
    doctor=call('login',name=doc,password=(server.HOME/'doktorlar.txt').read_text().split()[1])['cookie']
    call('book',a,doctor=doc,slot=first)
    with self.assertRaises(server.sqlite3.IntegrityError):call('book',b,doctor=doc,slot=first)
    self.assertEqual(call('panel',b)['visits'],[])
    with self.assertRaises(ValueError):call('cancel',b,id=1)
    call('move',a,id=1,slot=second)
    self.assertIn(first,call('slots',doctor=doc))
    self.assertEqual(call('panel',doctor)['visits'][0]['slot'],second)
    call('message',a,doctor=doc,body='test')
    call('message',doctor,patient='demo_a',body='reply')
    self.assertEqual(len(call('panel',a)['messages']),2)
    self.assertEqual(call('panel',b)['messages'],[])
    call('done',doctor,id=1)
    call('follow',doctor,id=1,slot=third)
    self.assertEqual(call('panel',a)['visits'][1]['kind'],'follow')
    call('cancel',a,id=2)
    self.assertIn(third,call('slots',doctor=doc))
    call('logout',a)
    with self.assertRaises(ValueError):call('panel',a)
if __name__=='__main__':unittest.main()
