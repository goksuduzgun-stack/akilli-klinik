'use strict'
function comparison(){
 const box=$('#compare')
 box.innerHTML=`<div class="profileSet" role="img" aria-label="${t('Aynı kadın profilinde iki farklı burun konturunun temsili karşılaştırması','Two illustrative nose contours on the same woman in profile')}">
 <div class="result"></div><div class="initial"></div><span>${t('Öncesi','Before')}</span><span>${t('Sonrası','After')}</span>
 <i hidden>↔</i><input hidden type="range" min="0" max="100" value="84" aria-label="${t('Profilleri karşılaştır','Compare profiles')}"></div>
 <div class="modes"><button aria-pressed="true">${t('Yan yana','Side by side')}</button><button aria-pressed="false">${t('Kaydırarak karşılaştır','Compare with slider')}</button></div>`
 const slider=box.querySelector('input'),view=box.querySelector('.profileSet')
 const buttons=box.querySelectorAll('button')
 buttons.forEach((button,i)=>button.onclick=()=>{
   view.classList.toggle('slide',i===1)
   view.setAttribute('role',i?'group':'img')
   slider.hidden=box.querySelector('i').hidden=!i
   buttons.forEach(b=>b.setAttribute('aria-pressed',b===button))
 })
 slider.oninput=()=>view.style.setProperty('--pos',slider.value+'%')
}
function drag(el,move){
 let last
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);last=[e.clientX,e.clientY]}
 el.onpointermove=e=>{if(!last)return;move(e.clientX-last[0],e.clientY-last[1]);last=[e.clientX,e.clientY]}
 el.onlostpointercapture=el.onpointercancel=()=>last=null
 el.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?45:-45,0)}}
}
function scene(target,src,vs,fs,detail=false){
 const canvas=document.createElement('canvas'),g=canvas.getContext('webgl',{alpha:true,antialias:true})
 if(!g)return null
 const extension=detail&&g.getExtension('OES_standard_derivatives')?'#extension GL_OES_standard_derivatives : enable\n':''
 const prog=g.createProgram()
 for(const [type,code] of [[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,extension+'precision highp float; uniform sampler2D photo;'+fs]]){
  const sh=g.createShader(type);g.shaderSource(sh,code);g.compileShader(sh)
  if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh))
  g.attachShader(prog,sh)
 }
 g.linkProgram(prog);g.useProgram(prog)
 target.prepend(canvas)
 const attr=(name,values,size)=>{
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(values),g.STATIC_DRAW)
  const i=g.getAttribLocation(prog,name);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,size,g.FLOAT,false,0,0)
 }
 const uniform=(n,v)=>g.uniform1f(g.getUniformLocation(prog,n),v)
 const tex=g.createTexture(),img=new Image()
 g.bindTexture(g.TEXTURE_2D,tex)
 for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
 const ctx={g,attr,uniform,prog,render(){}}
 img.onload=()=>{g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img)
 if(detail){g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)}
 ctx.ready=true;ctx.render()}
 img.src=src
 new ResizeObserver(()=>{
  const ratio=Math.min(devicePixelRatio,2)
  canvas.width=target.clientWidth*ratio;canvas.height=target.clientHeight*ratio
  g.viewport(0,0,canvas.width,canvas.height);ctx.render()
 }).observe(target)
 return ctx
}
function panorama(){
 const room=$('#room')
 room.style.backgroundImage='url(/assets/room.webp)'
 room.tabIndex=0;room.ariaLabel=t('360° klinik, ok tuşlarını kullanın','360° clinic, use arrow keys')
 const ctx=scene(room,'assets/room.webp','attribute vec2 p;varying vec2 v;void main(){gl_Position=vec4(p,0.,1.);v=p;}',`
 varying vec2 v;uniform float yaw,pitch,ratio;
 void main(){vec3 r=normalize(vec3(v.x*min(ratio,1.65),v.y*min(1.,1.65/ratio),1.));
 vec3 d=vec3(r.x,r.y*cos(pitch)+r.z*sin(pitch),r.z*cos(pitch)-r.y*sin(pitch));
 gl_FragColor=texture2D(photo,vec2(fract(.5+(atan(d.x,d.z)+yaw)/6.283185),.5-asin(d.y)/3.141593));}`)
 let yaw=room.clientWidth<600?-.62:0,pitch=0
 if(ctx){
  const {g,attr,uniform}=ctx
  attr('p',[-1,-1,1,-1,-1,1,1,1],2)
  ctx.render=()=>{uniform('yaw',yaw);uniform('pitch',pitch);uniform('ratio',room.clientWidth/room.clientHeight);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
 }
 function rotate(x,y){
  yaw-=x*.005;pitch=Math.min(.8,Math.max(-.8,pitch+y*.004))
  if(ctx)ctx.render();else room.style.backgroundPosition='calc(50% - '+yaw*room.clientHeight*4/Math.PI+'px) 50%'
 }
 drag(room,rotate)
 $$('#tur button').forEach((b,i)=>b.onclick=()=>rotate(i?-110:110,0))
}
