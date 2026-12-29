'use strict'
async function journey(){
 const regions=[2,0,4,1,3].map(i=>deps[i])
 const points=[[-.285,.225,.447],[0,.069,.686],[0,-.115,.595],[0,-.297,.526],[.252,.061,.475]]
 const angles=[.09,-.66,.16,.55,-.35]
 main.innerHTML=`<div class="journey"><div class="stage"><div class="model">
 <div id="mesh" class="fallback" role="group" tabindex="0" aria-label="${t('3D yüz, döndürmek için ok tuşlarını kullanın','3D face, rotate with arrow keys')}"></div>
 ${regions.map(d=>`<button hidden class="point" aria-label="${label(d)}"></button>`).join('')}
 <button class="enable-model pill" type="button">${t("3D yüzü aç","Open 3D face")} ↗</button><button class="overview" hidden>⤢  ${t("Tüm yüz","Full face")}</button><div class="turn" hidden><button aria-label="${t('Sola','Left')}">←</button>${t('Döndürmek için sürükleyin','Drag to rotate')}<button aria-label="${t('Sağa','Right')}">→</button></div></div>
 <div class="detail"><small>${explore}　 /　 3D</small><div class="regions">${regions.map((d,i)=>`<button>${[t('Göz','Eyes'),t('Burun','Nose'),t('Dudak','Lips'),t('Çene','Chin'),t('Cilt','Skin')][i]}</button>`).join('')}</div>
 <div id="copy"></div><button id="next"></button></div></div></div>`
 main.insertAdjacentHTML('beforeend',siteFooter())
 const mesh=$('#mesh')
 const pins=$$('.point'),tabs=$$('.regions button')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let active=-1,angle=0,target=0,offset=0,center=0,scale=.92,zoom=.92,frame,ctx
 let model
 const activate=$('.model .enable-model')
 let opening
 async function loadModel(){
 if(opening)return opening
 activate.disabled=true
 opening=(async()=>{
 model=await fetch('assets/bust.json').then(r=>r.json()).catch(()=>null)
 if(model)ctx=scene(mesh,'assets/albedo.webp',`
 attribute vec3 p,normal;
 attribute vec2 texcoord;
 uniform float angle,scale,offset,pan;
 varying vec2 uv;
 varying vec3 world,N,local;
 void main(){
   float c=cos(angle),s=sin(angle);
   mat3 rotation=mat3(c,0.,-s, 0.,1.,0., s,0.,c);
   local=p;world=rotation*p;
   N=rotation*normal;
   uv=texcoord;
   gl_Position=vec4(scale*vec2(world.x-pan,world.y-offset),-world.z,1.);
 }`,`
 varying vec2 uv;
 varying vec3 world,N,local;
 uniform sampler2D detailMap;
 uniform float detailReady,skinReady;
 uniform sampler2D skin,lateral;
 uniform float sideReady,region,shine,focusSide;
 float glint(vec2 d){
   vec2 q=abs(d);
   return exp(-32.*length(q))+.65*exp(-7.*(q.x+q.y)-310.*min(q.x,q.y));
 }
 // Reference portrait landmarks in an 800 unit square. Keep the UVs in object space.
 vec2 portraitUV(vec3 pos){
   float x=pos.x,y=pos.y;
   float u=409.+x*(588.+37.*smoothstep(.20,.42,abs(x)))-6.*smoothstep(.24,.46,abs(x));
   float v=365.+(.269-y)*600.;
   v+=11.*smoothstep(-.04,.11,-y)+7.*smoothstep(.14,.32,-y);
   v-=33.*smoothstep(.38,.68,y);
   v+=max(0.,y-.73)*280.;
   return vec2(u,v)/800.;
 }
 void main(){
   vec3 n=normalize(N);
   #ifdef GL_OES_standard_derivatives
   vec3 dx=dFdx(world),dy=dFdy(world);
   vec2 tx=dFdx(uv),ty=dFdy(uv);
   vec3 a=cross(dy,n),b=cross(n,dx);
   vec3 tangent=a*tx.x+b*ty.x, bitangent=a*tx.y+b*ty.y;
   float lengthFactor=inversesqrt(max(max(dot(tangent,tangent),dot(bitangent,bitangent)),1.e-15));
   vec3 normalTex=texture2D(detailMap,uv).rgb*2.-1.;
   n=normalize(n+.60*detailReady*lengthFactor*(normalTex.x*tangent+normalTex.y*bitangent));
   #endif
   vec3 base=texture2D(photo,uv).rgb;
   vec2 faceUV=portraitUV(local);
   vec3 skinColor=texture2D(skin,faceUV).rgb;
   float side=smoothstep(.225,.41,local.z);
   float jaw=smoothstep(-.354,-.278,local.y);
   float scalp=1.-smoothstep(.73,.86,local.y);
   float weight=side*jaw*scalp*skinReady;
   float hair=1.-smoothstep(.405,.715,base.r);
   // Orthographic side projection for temples, ears, neck and back of the head.
   float y=local.y,z=local.z;
   float v=433.-y*443.+40.*smoothstep(.57,.97,y);
   float u=359.+z*439.;
   vec3 sideColor=texture2D(lateral,vec2(u,v)/800.).rgb;
   float temple=smoothstep(.03,.18,z)*smoothstep(-.25,-.12,y);
   float ear=smoothstep(.344,.42,abs(local.x))*smoothstep(-.05,.05,y)*(1.-smoothstep(.32,.38,y));
   float neck=(1.-smoothstep(-.33,-.15,y))*smoothstep(-.62,-.43,y)*(1.-smoothstep(.21,.42,z));
   vec3 neckColor=texture2D(lateral,vec2(clamp(375.+z*219.,335.,430.),clamp(443.-y*363.,480.,645.))/800.).rgb;
   vec3 skinBase=mix(base*vec3(.84,.81,.82),sideColor,sideReady*max(ear,.86*temple));
   skinBase=mix(skinBase,neckColor,.74*neck*sideReady);
   // Keep strands behind the ears on a separate, continuous section of hair.
   float back=(1.-smoothstep(.24,.46,y))*(1.-smoothstep(-.17,-.055,z));
   float hairU=357.+368.*z;
   float hairV=365.-344.*y;
   hairV+=smoothstep(.61,.94,y)*max(0.,abs(hairU-370.)-42.)*.27;
   float rearU=210.+local.x*106.;
   float lockU=272.+(z+.14)*160.-132.*(abs(local.x)-.25);
   lockU=clamp(lockU,165.,272.);
   lockU=mix(lockU,rearU,1.-smoothstep(-.57,-.41,z));
   hairU=mix(hairU,lockU,back);
   hairV=mix(hairV,363.-245.*y,back);
   hairU=mix(hairU,clamp(hairU,175.,272.),(1.-smoothstep(.25,.32,y))*(1.-smoothstep(-.145,-.08,z)));
   vec3 hairColor=texture2D(lateral,vec2(hairU,hairV)/800.).rgb;
   vec3 blond=mix(base*1.4,hairColor*vec3(.92,.92,.94),sideReady);
   float hairCurtain=smoothstep(-.53,-.38,y)*smoothstep(.247,.35,abs(local.x))*(1.-smoothstep(-.18,-.115,z))*(1.-smoothstep(.215,.32,y));
   base=mix(skinBase,blond,max(hair,hairCurtain));
   base=mix(base,skinColor,weight);
   vec3 key=normalize(vec3(.85,.52,.83));
   float soft=clamp(.46+.54*dot(n,key),0.,1.);
   float fill=max(0.,dot(n,normalize(vec3(-1.,.32,.4))));
   float edge=pow(clamp(1.-n.z,0.,1.),3.);
   float spec=pow(max(dot(n,normalize(key+vec3(0.,0.,1.))),0.),40.);
   vec3 light=vec3(.65,.67,.73)+soft*vec3(.43,.4,.36)+fill*vec3(.07,.075,.095);
   vec3 color=base*light+edge*vec3(.14,.17,.22)+spec*.038;
   if(region>=0. && local.z>.20){
     // Surface-space masks stay attached to the anatomy during rotation.
     vec2 q=local.xy;
     if(region<.5)q=(vec2(q.x*focusSide,q.y)-vec2(.201,.266))/vec2(.165,.093);
     else if(region<1.5)q=(q-vec2(0.,.108))/vec2(.106,.175);
     else if(region<2.5)q=(q-vec2(0.,-.113))/vec2(.174,.073);
     else if(region<3.5)q=(q-vec2(0.,-.273+1.25*q.x*q.x))/vec2(.272,.096);
     else q=(vec2(q.x*focusSide,q.y)-vec2(.25,.055))/vec2(.146,.14);
     float radius=length(q);
     float strength=smoothstep(0.,.23,shine)*smoothstep(.22,.365,local.z);
     float zone=1.-smoothstep(.52,1.19,radius);
     float halo=exp(-9.*abs(radius-.93));
     float sweep=(shine-.55)*4.3;
     float flash=exp(-19.*pow(abs(q.x+.28*q.y-sweep),2.))*zone;
     float spark=glint(q-vec2(.67,.55))*exp(-65.*(shine-.73)*(shine-.73))
        +glint(q-vec2(-.63,-.38))*exp(-72.*(shine-.38)*(shine-.38));
     color*=1.-.117*strength*(1.-zone);
     color+=strength*(vec3(.30,.72,1.)*(.13*zone+.26*halo+.32*flash)+vec3(.91,.98,1.)*(spark+.13*flash));
   }
   gl_FragColor=vec4(color,1.);
 }`,true)
 if(ctx){
   const {g,attr,uniform,prog}=ctx
   attr('p',model.p,3);attr('normal',model.n,3);attr('texcoord',model.uv,2)
   g.enable(g.DEPTH_TEST);g.enable(g.CULL_FACE)
   g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer())
   g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(model.ix),g.STATIC_DRAW)
   function texture(unit,source,sampler,ready,mips=false){
     const image=new Image()
     image.onload=()=>{
       g.activeTexture(g.TEXTURE0+unit)
       g.bindTexture(g.TEXTURE_2D,g.createTexture())
       g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE)
       g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
       g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mips?g.LINEAR_MIPMAP_LINEAR:g.LINEAR)
       g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,image)
       if(mips)g.generateMipmap(g.TEXTURE_2D)
       g.uniform1i(g.getUniformLocation(prog,sampler),unit)
       uniform(ready,1)
       g.activeTexture(g.TEXTURE0);ctx.render()
     }
     image.src='assets/'+source
   }
   texture(1,'normal.jpg','detailMap','detailReady',true)
   texture(2,'portrait-detail.webp','skin','skinReady',true)
   texture(3,'portrait-side.jpg','lateral','sideReady',true)
   ctx.render=()=>{
     if(!ctx.ready)return
     g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
     uniform('focusSide',focusSide);uniform('pan',pan);uniform('region',focus);uniform('shine',shine)
     uniform('angle',angle);uniform('offset',offset);uniform('scale',scale)
     g.drawElements(g.TRIANGLES,model.ix.length,g.UNSIGNED_SHORT,0)
   }
   mesh.classList.remove('fallback')
   $('.turn').hidden=false
   activate.hidden=true
   camera(active,false)
 }else{
   activate.textContent=t('3D bu cihazda kullanılamıyor','3D is unavailable on this device')
   mesh.classList.add('fallback')
   $('.turn').hidden=true
   $('.detail small').textContent=explore
   pins.forEach(p=>p.hidden=true)
 }
 })().catch(()=>{
   activate.textContent=t('3D yüklenemedi','Could not load 3D')
   ctx=null
 })
 return opening
 }
 activate.onclick=loadModel
 // Apply the same camera projection to the model, its controls and hit testing.
 let focusSide=1,pan=0,panGoal=0,focus=-1,shine=0,started=0,lastFrame=0
 const smooth=(from,to,k)=>from+(to-from)*k
 function draw(now=performance.now()){
   cancelAnimationFrame(frame)
   const speed=reduced?1:1-Math.exp(-Math.min(50,Math.max(1,now-lastFrame))/145)
   lastFrame=now
   angle=smooth(angle,target,speed);scale=smooth(scale,zoom,speed)
   offset=smooth(offset,center,speed);pan=smooth(pan,panGoal,speed)
   if(!ctx)return
   shine=reduced?1:Math.min(1,(now-started)/1550)
   ctx.render()
   const c=Math.cos(angle),s=Math.sin(angle)
   points.forEach(([x,y,z],i)=>{
     const px=scale*(x*c+z*s-pan),py=scale*(y-offset)
     pins[i].hidden=Math.abs(px)>.95||Math.abs(py)>.95||c-x*s*2.3<.35
     pins[i].style.left=(50+50*px)+'%'
     pins[i].style.top=(50-50*py)+'%'
   })
   const moving=Math.abs(target-angle)+Math.abs(zoom-scale)+Math.abs(center-offset)+Math.abs(panGoal-pan)
   if(moving>.0003||(focus>=0&&shine<1))frame=requestAnimationFrame(draw)
 }
 function camera(i,close,side){
   close=!!ctx&&close
   focusSide=side||(i===0?-1:1)
   focus=close?i:-1
   $('.model').classList.toggle('focused',close)
   $('.overview').hidden=!close
   const heading=close?[-.26*focusSide,-.4,.06,.3,-.39*focusSide][i]:angles[i]
   target+=Math.atan2(Math.sin(heading-target),Math.cos(heading-target))
   if(close){
     const [px,y,z]=points[i]
     const x=i===0 ? .20*focusSide : i===4 ? .25*focusSide : px
     zoom=[1.93,1.88,2.04,1.94,1.9][i]
     center=[.21,.105,-.06,-.16,.085][i]
     panGoal=(x*Math.cos(heading)+z*Math.sin(heading))*.78
     started=performance.now()
   }else{
     zoom=[1.14,1.18,1.22,1.15,1.15][i]
     center=[.12,.144,.17,.123,.128][i]
     panGoal=0
   }
   draw()
 }
 function turn(dx){
   if(focus>=0){const current=angle;camera(active,false);target=current}
   target+=dx*3.8/mesh.clientWidth;draw()
 }
 // Intersect the pointer with the foremost triangle, then identify its facial region.
 function hit(e){
   const rect=mesh.getBoundingClientRect()
   const x=((e.clientX-rect.left)/rect.width*2-1)/scale+pan
   const y=(1-(e.clientY-rect.top)/rect.height*2)/scale+offset
   const c=Math.cos(angle),s=Math.sin(angle),{p,ix}=model
   let depth=-Infinity
   for(let k=0;k<ix.length;k+=3){
     const a=3*ix[k],b=3*ix[k+1],d=3*ix[k+2]
     const ay=p[a+1],by=p[b+1],dy=p[d+1]
     if(y<Math.min(ay,by,dy)||y>Math.max(ay,by,dy))continue
     const ax=p[a]*c+p[a+2]*s,bx=p[b]*c+p[b+2]*s,dx=p[d]*c+p[d+2]*s
     const det=(by-dy)*(ax-dx)+(dx-bx)*(ay-dy)
     if(det<=0)continue
     const u=((by-dy)*(x-dx)+(dx-bx)*(y-dy))/det
     const v=((dy-ay)*(x-dx)+(ax-dx)*(y-dy))/det
     if(u<0||v<0||u+v>1)continue
     depth=Math.max(depth,u*(c*p[a+2]-s*p[a])+v*(c*p[b+2]-s*p[b])+(1-u-v)*(c*p[d+2]-s*p[d]))
   }
   if(!Number.isFinite(depth)||s*x+c*depth<.24||y<-.35||y>.57)return -1
   const side=Math.abs(c*x-s*depth)
   const direction=c*x-s*depth<0?-1:1
   if(y<-.2)return 3
   if(y<-.055&&side<.18)return 2
   if(y<.25&&side<.103)return 1
   if(y>.17&&y<.38)return {i:0,direction}
   return {i:4,direction}
 }
 let down
 mesh.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||!ctx)return
   mesh.setPointerCapture(e.pointerId)
   down={x:e.clientX,y:e.clientY,last:e.clientX,drag:false}
 }
 mesh.onpointermove=e=>{
   if(!down||!e.isPrimary)return
   if(Math.abs(e.clientX-down.x)>7)down.drag=true
   if(down.drag){turn(e.clientX-down.last);down.last=e.clientX}
 }
 mesh.onpointerup=e=>{
   if(!down||!e.isPrimary)return
   const tap=!down.drag&&Math.abs(e.clientY-down.y)<9
   down=null
   if(!tap)return
   const i=hit(e)
   if(typeof i==='object')go(i.i,true,i.direction)
   else if(i>=0)go(i,true)
   else if(focus>=0)camera(active,false)
 }
 mesh.onlostpointercapture=mesh.onpointercancel=()=>down=null
 mesh.onkeydown=e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-45:45)}
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&focus>=0)camera(active,false)})
 $$('.turn button').forEach((b,i)=>b.onclick=()=>turn((i?1:-1)*mesh.clientWidth*.11))
 $('.overview').onclick=()=>camera(active,false)
 function go(i,close=false,side){
   scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*i/4,behavior:'instant'})
   update(close,side)
 }
 function update(close=false,side){
   const i=Math.max(0,Math.min(4,Math.round(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)*4)))
   if(i===active){if(close===true)camera(i,true,side);return}
   const first=active===-1
   active=i
   const d=regions[i]
   history.replaceState(null,'','#'+d.id)
   camera(i,!first||close===true,side)
  pins.forEach((p,j)=>[p,tabs[j]].forEach(b=>b.setAttribute('aria-pressed',i===j)))
  $('#copy').innerHTML=`<div class="reveal"><h1>${label(d)}</h1><p>${notes[deps.indexOf(d)]}</p><div class="experts">${d.doctors.map(doc=>`<a href="index.html?doctor=${doc.id}#randevu">${portrait(docs.find(x=>x.id===doc.id))}${doc.name}</a>`).join('')}</div>${link('index.html?brans='+d.id+'#randevu',book)}</div>`
  $('#next').textContent='0'+(i+1)+' / 05　　 '+(i===4?t('Başa dön ↑','Start over ↑'):t('Sonraki bölge ↓','Next area ↓'))
  draw()
 }
 pins.forEach((p,i)=>p.onclick=tabs[i].onclick=()=>go(i,true))
 $('#next').onclick=()=>go((active+1)%5,true)
 const start=()=>go(Math.max(0,regions.findIndex(d=>'#'+d.id===location.hash)))
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);addEventListener('hashchange',start)
 start();update()
 if(matchMedia('(min-width:801px)').matches)loadModel()
}
