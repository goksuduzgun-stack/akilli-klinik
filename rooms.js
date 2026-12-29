import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function floorPlan(el,onSelect,room){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-8,8,6,-6,.1,80)
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 el.prepend(renderer.domElement)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 scene.add(new T.HemisphereLight(0xffffff,0xacc9ed,2.1))
 const sun=new T.DirectionalLight(0xfff4da,2.3)
 sun.position.set(4,10,6);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9})
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.02
 scene.add(sun)
 const white=0xfafafa,blue=0x366186,oak=0xcfae90,mint=0x80b7b7,ink=0x153755
 function mesh(geometry,color,x,y,z){
  const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.66}))
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;scene.add(m);return m
 }
 const box=(x,y,z,w,h,d,c=white,r=.045)=>mesh(new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z)
 const cylinder=(x,y,z,r,h,c)=>mesh(new T.CylinderGeometry(r,r,h,36),c,x,y,z)
 box(0,-.27,0,10.6,.48,7.6,ink,.18)
 box(0,0,0,10.5,.16,7.5,0xe6edf1)
 box(0,1.4,-3.6,10.4,2.8,.18)
 box(-5.1,1.4,0,.18,2.8,7.3)
 box(-1,1.26,-1.83,.15,2.5,3.5)
 box(1,1.26,-1.83,.15,2.5,3.5)
 for(let x of [-3,3]){
  box(x,1.55,-3.47,3.3,1.85,.07,0xa3cce0)
  for(let dx of [-.85,0,.85])box(x+dx,1.55,-3.4,.045,1.85,.05)
  box(x,.45,-3,3.4,.8,.75,oak)
  box(x,.87,-3,3.5,.08,.8)
  for(let dx of [-1,0,1])box(x+dx,.5,-2.61,.9,.69,.04)
 }
 for(let i=0;i<14;i++)box(-4.97,1.42,.3+i*.24,.13,2.76,.11,oak)
 // Reception and illuminated cross
 box(0,1.8,-3.45,1.8,1.94,.1,blue)
 box(0,1.8,-3.3,.24,1,.1);box(0,1.8,-3.3,1,.24,.1)
 box(0,.64,1.6,3.15,1.1,1,blue,.16)
 box(0,1.22,1.6,3.25,.12,1.05,white)
 for(let i=0;i<19;i++)box(-1.35+i*.15,.59,2.103,.07,.89,.05,oak)
 function monitor(x,y,z){
  box(x,y+.28,z,.08,.56,.1,ink);box(x,y+.57,z,.89,.61,.09,ink)
  box(x,y+.57,z+.05,.8,.52,.02,mint)
 }
 monitor(.65,1.27,1.45);monitor(-3,.94,-1.2)
 box(-3,.91,-1,2.7,.12,1.1,oak)
 for(const x of [-4,-2])box(x,.5,-1,.09,.88,.98,white)
 function chair(x,z,c,dir=1){
  cylinder(x,.33,z,.17,.5,ink)
  box(x,.58,z,.93,.23,.9,c,.11)
  box(x,1,z+dir*.4,.92,.89,.19,c,.095)
 }
 chair(-3,-1.93,blue,-1);chair(-3,.15,mint)
 chair(-4,2.64,blue);chair(-2.77,2.64,blue)
 cylinder(-4.57,.39,1.7,.30,.63,white)
 box(3,.41,-.87,1.02,.7,1.97)
 box(3,.9,-.45,1.28,.27,2.13,mint,.12)
 box(3,1.29,-1.8,1.28,.26,1.35,mint,.12).rotation.x=.63
 box(3,1.62,-2.01,.87,.21,.46).rotation.x=.63
 cylinder(4.18,1.17,-1.3,.053,2.2,ink)
 box(3.82,2.24,-1.3,.79,.09,.12)
 cylinder(3.42,2.16,-1.3,.29,.14,blue)
 for(const [x,z] of [[4.5,2.68],[-4.47,-2.13],[1.7,-2]]){
  cylinder(x,.44,z,.32,.72,white)
  for(let i=0;i<9;i++){
   const m=mesh(new T.SphereGeometry(1,10,8),i%2?0x417968:0x79a997,x+.21*Math.cos(i*2),1.17,z+.21*Math.sin(i*2))
   m.scale.set(.13,.44+i*.026,.15);m.rotation.z=.57*Math.cos(i*2);m.rotation.x=-.57*Math.sin(i*2)
  }
 }
 let path
 const side=room<106?-1:1
 if(room){
  const track=[[0,2.9],[1.96*side,2.9],[1.96*side,1.35],[2.92*side,1.35],[2.92*side,.93]]
  const curve=new T.CurvePath()
  for(let i=1;i<track.length;i++){
   const point=([x,z])=>new T.Vector3(x,.16,z)
   curve.add(new T.LineCurve3(point(track[i-1]),point(track[i])))
  }
  for(const radius of [.12,.053]){
   const tube=new T.Mesh(new T.TubeGeometry(curve,80,radius,8,false),
    new T.MeshBasicMaterial({color:radius>.1?0x00c0ff:0xeaffff,transparent:true,opacity:radius>.1?.72:1}))
   scene.add(tube)
  }
  path=curve
 }
 const pins=(room?[[side*2.92,1.45,.93]]:[[-3,2,-1],[0,1.65,2.3],[3,1.88,-.7]]).map((xyz,i)=>{
  const b=document.createElement('button');b.textContent=room||'0'+(i+1);b.onclick=()=>onSelect(i);if(room)b.setAttribute('aria-pressed','true');b.className='beacon';el.append(b)
  return [b,new T.Vector3(...xyz)]
 })
 let angle=room?-.22*side:.52
 function draw(){
  const ratio=el.clientWidth/el.clientHeight
  const w=Math.max(7.2,5.9*ratio)
  Object.assign(camera,{left:-w,right:w,top:w/ratio,bottom:-w/ratio})
  camera.position.set(Math.sin(angle)*12,10,Math.cos(angle)*12);camera.lookAt(0,.85,0);camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  for(const [b,point] of pins){
   const p=point.clone().project(camera)
   b.style.left=50+50*p.x+'%';b.style.top=50-50*p.y+'%'
  }
 }
 const observer=new ResizeObserver(()=>{if(el.clientHeight){renderer.setSize(el.clientWidth,el.clientHeight,false);draw()}})
 observer.observe(el)
 let frame
 if(path&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const dot=new T.Mesh(new T.SphereGeometry(.135),new T.MeshBasicMaterial({color:0x005aff}))
  scene.add(dot)
  function step(time){
   if(!el.isConnected)return
   dot.position.copy(path.getPoint((time%3200)/3200))
   if(el.clientHeight)draw()
   frame=requestAnimationFrame(step)
  }
  frame=requestAnimationFrame(step)
 }
 const turn=delta=>{angle+=delta;draw()}
 turn.dispose=()=>{
  cancelAnimationFrame(frame);observer.disconnect()
  scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
  renderer.dispose()
 }
 return turn
}
