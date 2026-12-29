import unittest
import tempfile
import base64
from pathlib import Path
import server

class SmartClinic(unittest.TestCase):
    def setUp(self):
        temp=tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        previous=server.HOME
        self.addCleanup(setattr,server,'HOME',previous)
        server.HOME=Path(temp.name)
        server.init()
        self.c=server.db()
        self.addCleanup(self.c.close)
        self.people={}
        for person in ['alice','bob']:
            self.people[person]=self.call('','register',name=person,password='fictional123')['cookie']
        for role,path in [('admin','yonetici.txt'),('doctor','doktorlar.txt')]:
            name,password=(server.HOME/path).read_text().splitlines()[0].split()
            self.people[role]=self.call('','login',name=name,password=password)['cookie']
        self.doc='elif-arin'
        slots=self.call('','slots',doctor=self.doc)
        self.times=[s for s in slots if s[:10]==slots[-1][:10]]
        for i,person in enumerate(['alice','bob']):
            self.call(person,'book',doctor=self.doc,slot=self.times[i])

    def call(self,person,action,**params):
        return server.api(self.c,action,params,self.people.get(person,''))

    def reject(self,*args,**kwargs):
        with self.assertRaises(ValueError):
            self.call(*args,**kwargs)

    def test_checkin(self):
        code=self.call('alice','pass',id=1)['code']
        self.reject('bob','pass',id=1)
        self.reject('alice','scan',code=code)
        self.call('alice','move',id=1,slot=self.times[2])
        self.reject('admin','scan',code=code)
        code=self.call('alice','pass',id=1)['code']
        self.call('admin','scan',code=code)
        self.reject('admin','scan',code=code)
        self.call('bob','enter',id=2)
        self.assertEqual(self.call('bob','panel')['visits'][0]['position'],2)
        self.reject('doctor','call',id=2)
        self.call('doctor','call',id=1)
        self.assertTrue(self.call('alice','panel')['visits'][0]['called'])
        self.call('doctor','done',id=1)
        self.assertEqual(self.call('bob','panel')['visits'][0]['position'],1)
        self.call('doctor','call',id=2)
        self.assertNotIn('patient',self.call('admin','panel')['visits'][0])
        self.reject('admin','done',id=2)

    def test_care(self):
        day=self.times[0][:10]
        self.reject('alice','care',id=1)
        self.call('doctor','done',id=1)
        self.reject('alice','plan',id=1,task='test',day=day)
        self.call('doctor','plan',id=1,task='test',day=day)
        self.call('alice','toggle',id=1,taskId=1)
        self.assertTrue(self.call('doctor','care',id=1)['tasks'][0]['checked'])
        data=base64.b64encode((server.ROOT/'assets/portrait-detail.jpg').read_bytes()[:12000]).decode()
        self.call('alice','photo',id=1,day=day,photo=data)
        for person in ['bob','admin','doctor']:
            self.reject(person,'readPhoto',id=1,day=day)
        self.assertEqual(self.call('alice','readPhoto',id=1,day=day)['photo'],data)
        self.call('alice','deletePhoto',id=1,day=day)
        self.call('doctor','remove',id=1,taskId=1)
        self.assertEqual(self.call('alice','care',id=1),dict(tasks=[],days=[]))

    def test_nova(self):
        self.assertNotEqual(self.call('alice','me')['identity'],self.call('bob','me')['identity'])
        old=self.call('alice','pass',id=1)['code']
        new=self.call('alice','pass',id=1,rotate=True)['code']
        self.reject('admin','scan',code=old)
        self.call('admin','scan',code=new)
        visit=self.call('alice','panel')['visits'][0]
        self.assertGreater(visit['occupancy'],0)
        self.call('doctor','done',id=1)
        self.reject('alice','milestone',id=1,key='procedure')
        self.call('doctor','milestone',id=1,key='procedure')
        self.call('doctor','plan',id=1,task='example',day=self.times[0][:10])
        self.call('alice','toggle',id=1,taskId=1)
        visit=self.call('alice','panel')['visits'][0]
        self.assertEqual((visit['procedure'],visit['reviewed'],visit['tasks'],visit['checked']),(1,0,1,1))
