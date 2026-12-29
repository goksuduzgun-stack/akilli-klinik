'use strict'
let detector,edges
async function faceModel(){
 const {FilesetResolver,FaceLandmarker}=await import('./assets/vision_bundle.mjs')
 edges=FaceLandmarker.FACE_LANDMARKS_TESSELATION
 return FaceLandmarker.createFromOptions(await FilesetResolver.forVisionTasks('/assets'),{
  baseOptions:{modelAssetPath:'/assets/face.task'},runningMode:'IMAGE',numFaces:2,minFaceDetectionConfidence:.45
 })
}
function mirror(){
 const names=t('Burun|Dudak|Çene|Elmacık','Nose|Lips|Jaw|Cheek').split('|')
 $('#ayna').innerHTML=`<div class="studio">
 <div id="frame"><div id="lens"><canvas id="portrait"></canvas><video muted playsinline hidden></video><canvas id="landmarks"></canvas><canvas id="beforeView" hidden></canvas></div><div id="divider" hidden></div><div class="beam"></div><span id="source"></span></div>
 <div class="controls"><button id="sample">${t('Örnek portre','Sample')}</button><button id="choose">${t('Fotoğraf seç','Upload')}</button><input id="file" type="file" accept="image/*" hidden><button id="expand">⤢ ${t("Tam ekran","Full screen")}</button><button id="camera">${t('Kamera','Camera')}</button></div></div>
 <div class="settings"><small>01　 /　 ${t('YÜZ ANALİZİ','FACE ANALYSIS')}</small><h2>Nova <em>Vision.</em></h2>
 <p>${t('Tek kişinin karşıya baktığı bir portre seçin. Görüntü cihazınızda işlenir ve kaydedilmez.','Choose a single front-facing portrait. Processing is local and no photo is saved.')}</p>
 <button class="pill" id="analyse">${t('Yüzü tara','Scan face')} ↗</button>
 <p id="scanInfo" role="status"></p>
 <div id="adjust" hidden><div id="metrics"></div>
 <div class="choices">${names.map((n,i)=>`<button data-zone="${i}">${n}</button>`).join('')}</div>
 <label id="strength"><span></span><input type="range" min="-100" max="100" value="0"></label>
 <div class="choices"><button id="original">${t('Orijinali göster','View original')}</button><button id="showPoints">${t('Noktalar','Landmarks')}</button><button id="zero">${t('Sıfırla','Reset')}</button></div>
 <label id="swipe" hidden>${t('Orijinal ← Kaydır → Simülasyon','Original ← Slide → Preview')}<input type="range" min="0" max="100" value="50"></label>
 <div class="choices secondary"><button id="splitView">${t('Karşılaştır','Compare')}</button><button id="report">${t('Raporu indir','Download report')}</button><button id="zoomOut">${t('Tüm yüz','Full face')}</button></div>
 <a id="consult" class="under"></a></div>
 <p class="fine">${t('Oranlar fotoğrafın açısına bağlıdır. Simülasyon yalnızca görseldir, teşhis veya işlem sonucu tahmini sunmaz.','Ratios depend on camera angle. Visual simulation only, without diagnosis or outcome prediction.')}</p></div>`
 const view=$('#portrait'),ctx=view.getContext('2d',{willReadFrequently:true}),overlay=$('#landmarks'),g=overlay.getContext('2d')
 const video=$('#frame video'),info=$('#scanInfo'),scan=$('#analyse'),range=$('#strength input')
 let stream,points,base,areas,index=0,values=[0,0,0,0],original=false,marks=true,version=0
 const cameraText=$('#camera').textContent
 let loop,liveVersion=0
 function stop(){
  clearTimeout(loop);liveVersion++
  if(stream)g.clearRect(0,0,overlay.width,overlay.height)
  stream?.getTracks().forEach(track=>track.stop());stream=null;video.srcObject=null;video.hidden=true;$('#camera').textContent=cameraText
 }
 addEventListener('pagehide',stop)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 function load(img,title){
  version++;zoom(null);split(false)
  const w=img.videoWidth||img.width,h=img.videoHeight||img.height,k=Math.min(1,850/Math.max(w,h))
  overlay.width=view.width=Math.round(w*k);overlay.height=view.height=Math.round(h*k)
  ctx.drawImage(img,0,0,view.width,view.height)
  stop();$('#source').textContent=title;$('#adjust').hidden=true;info.textContent='';scan.hidden=false;scan.disabled=false
  $('#frame').classList.remove('scanning')
 }
 async function photo(src,title){
  stop()
  const img=new Image();img.src=src
  try{await img.decode();load(img,title)}catch{info.textContent=t('Fotoğraf açılamadı.','Cannot open image.')}
  finally{if(src.startsWith('blob:'))URL.revokeObjectURL(src)}
 }
 $('#sample').onclick=()=>photo('assets/portrait-detail.webp',$('#sample').textContent)
 $('#sample').click()
 $('#choose').onclick=()=>$('#file').click()
 $('#file').onchange=e=>{const f=e.target.files[0];if(f)photo(URL.createObjectURL(f),t('Yüklenen portre','Uploaded'));e.target.value=''}
 $('#camera').onclick=async()=>{
  if(stream){if(video.videoWidth)load(video,cameraText);return}
  try{
   stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false})
   video.srcObject=stream;video.hidden=false;await video.play()
   $('#camera').textContent=t('Çek','Capture')
   zoom(null);split(false);$('#adjust').hidden=true;scan.hidden=false
   const take=++liveVersion
   overlay.width=video.videoWidth;overlay.height=video.videoHeight
   detector??=faceModel()
   const model=await detector
   function track(){
    if(take!==liveVersion||!stream)return
    g.clearRect(0,0,overlay.width,overlay.height)
    const faces=model.detect(video).faceLandmarks
    if(faces.length===1)meshPoints(faces[0].map(p=>[p.x*overlay.width,p.y*overlay.height,p.z]))
    loop=setTimeout(track,95)
   }
   track()
  }catch{stop();info.textContent=t('Kamera açılamadı. Fotoğraf seçebilirsiniz.','Camera unavailable. Choose a photo.')}
 }
 scan.onclick=async()=>{
  if(stream){if(video.videoWidth)load(video,cameraText);else return}
  const current=version
  scan.disabled=true;info.textContent=t('Yüz noktaları belirleniyor…','Locating landmarks…');$('#frame').classList.add('scanning')
  try{
   detector??=faceModel()
   const model=await detector
   if(current!==version)return
   const faces=model.detect(view).faceLandmarks
   if(faces.length!==1){info.textContent=t('Tek bir yüz bulunamadı. Önden çekilmiş, aydınlık bir portre deneyin.','Please use a well-lit photo of one person facing forward.');return}
   points=faces[0].map(p=>[p.x*view.width,p.y*view.height,p.z])
   if(user.name&&!user.role)sessionStorage['vision-'+user.name]='1'
   const copy=$('#beforeView');copy.width=view.width;copy.height=view.height;copy.getContext('2d').drawImage(view,0,0)
   const dist=(a,b)=>Math.hypot(points[a][0]-points[b][0],points[a][1]-points[b][1])
   const width=dist(234,454),left=dist(33,1),right=dist(263,1)
   const measure=(value,title)=>`<div><b>${value}</b><span>${title}</span></div>`
   $('#metrics').innerHTML=measure((width/dist(10,152)).toFixed(2),t('En / boy','Width / height'))+measure(Math.round(100*dist(61,291)/width)+'%',t('Ağız / yüz eni','Mouth / face'))+measure(Math.round(Math.abs(left-right)*200/(left+right))+'%',t('Sağ–sol farkı','Side difference'))
   info.textContent=t('Sağ–sol farkı, dış göz köşelerinden burun ucuna olan uzaklıkların ortalamaya göre farkıdır.','Side difference compares outer eye corner to nose tip distances relative to their mean.')
   base=ctx.getImageData(0,0,view.width,view.height)
   areas=[[[1,.21,.23]],[[13,.31,.14]],[[152,.42,.29]],[[116,.23,.2],[345,.23,.2]]].map(group=>group.map(([n,w,h])=>[...points[n].slice(0,2),width*w,width*h]))
   scan.hidden=true;$('#adjust').hidden=false;marks=true;reset();const zone=Number(new URLSearchParams(location.search).get('zone'));if([1,2,3].includes(zone))select(zone);if(innerWidth<=800)$('#ayna').scrollIntoView({behavior:'instant'})
  }catch(e){detector=null;info.textContent=t('Model başlatılamadı. Tarayıcıyı güncelleyip tekrar deneyin.','Model unavailable. Please update your browser.');console.error(e)}
  finally{if(current===version){scan.disabled=false;$('#frame').classList.remove('scanning')}}
 }
 function paint(){
  const {width:w,height:h,data:src}=base
  const output=new ImageData(new Uint8ClampedArray(src),w,h),dst=output.data
  // Inverse map with a smooth falloff and bilinear resampling.
  if(!original)areas.forEach((group,k)=>{
   if(!values[k])return
   for(const [cx,cy,rx,ry] of group){
    for(let y=Math.max(0,Math.floor(cy-ry));y<Math.min(h,cy+ry);y++)
     for(let x=Math.max(0,Math.floor(cx-rx));x<Math.min(w,cx+rx);x++){
      const dx=x-cx,dy=y-cy,r=(dx/rx)**2+(dy/ry)**2
      if(r>=1)continue
      const scale=values[k]*.0036*(1-r)**2
      const u=Math.max(0,Math.min(w-1.001,x-dx*scale*(k===1?.28:1)))
      const v=Math.max(0,Math.min(h-1.001,y-(k===2?ry*.38:dy)*scale*(k===0?.22:1)))
      const a=Math.floor(u),b=Math.floor(v),f=u-a,j=v-b
      for(let c=0;c<3;c++){
       const m=(b*w+a)*4+c,n=m+4*w
       dst[(y*w+x)*4+c]=(1-j)*((1-f)*src[m]+f*src[m+4])+j*((1-f)*src[n]+f*src[n+4])
      }
     }
   }
  })
  ctx.putImageData(output,0,0);g.clearRect(0,0,w,h)
  if(marks&&!original){
   meshPoints(points)
   g.fillStyle='#e0ffffb0'
   for(const [x,y] of points)g.fillRect(x,y,1.8,1.8)
   for(const [x,y,rx,ry] of areas[index]){
    const glow=g.createRadialGradient(x,y,0,x,y,rx)
    glow.addColorStop(0,'#74f3ff55');glow.addColorStop(1,'#74f3ff00')
    g.fillStyle=glow;g.fillRect(x-rx,y-rx,rx*2,rx*2)
    g.strokeStyle='#ffffffcd';g.setLineDash([4,5]);g.beginPath();g.ellipse(x,y,rx*.73,ry*.73,0,0,Math.PI*2);g.stroke()
   }
  }
  $('#strength span').textContent=names[index]+'　'+(values[index]>0?'+':'')+values[index]
  $('#original').setAttribute('aria-pressed',original);$('#showPoints').setAttribute('aria-pressed',marks)
 }
 function select(i){
  index=i;original=false;range.value=values[i];zoom(areas[i][0])
  $$('[data-zone]').forEach((b,k)=>b.setAttribute('aria-pressed',i===k))
  const d=deps[[0,4,1,1][i]]
  $('#consult').textContent=label(d)+' · '+book+' ↗';$('#consult').href='index.html?brans='+d.id+'#randevu'
  paint()
 }
 function reset(){split(false);values.fill(0);select(0);zoom(null)}
 $$('[data-zone]').forEach((b,i)=>b.onclick=()=>select(i))
 range.oninput=()=>{original=marks=false;values[index]=+range.value;paint()}
 $('#zero').onclick=reset
 $('#original').onclick=()=>{split(false);original=!original;paint()}
 $('#showPoints').onclick=()=>{split(false);original=false;marks=!marks;paint()}
 function meshPoints(list){
  g.save();g.setLineDash([]);g.lineWidth=Math.max(.45,overlay.width/1200)
  for(let depth=0;depth<3;depth++){
   g.beginPath()
   for(const {start,end} of edges){
    const a=list[start],b=list[end]
    if(!a||!b||(a[2]<-.035?0:a[2]<.035?1:2)!==depth)continue
    g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])
   }
   g.strokeStyle=['#b7faff92','#e3ffff68','#d7ffff38'][depth];g.stroke()
  }
  g.restore()
 }
 function zoom(area){
  const lens=$('#lens')
  if(!area){lens.style.transform='none';return}
  const ratio=Math.max(view.width,view.height)
  const scale=Math.max(1.45,Math.min(2.8,ratio/(area[2]*4.5)))
  const shift=(v,max)=>Math.min((scale-1)*50,Math.max((1-scale)*50,(max/2-v)*100*scale/ratio))
  lens.style.transform='translate('+shift(area[0],view.width)+'%,'+shift(area[1],view.height)+'%) scale('+scale+')'
 }
 function split(on){
  $('#beforeView').hidden=$('#swipe').hidden=$('#divider').hidden=!on
  $('#splitView').setAttribute('aria-pressed',on)
  if(on){original=false;marks=false;paint();$('#swipe input').oninput()}
 }
 $('#swipe input').oninput=()=>{
  const v=+$('#swipe input').value
  const lens=$('#lens').getBoundingClientRect(),frame=$('#frame').getBoundingClientRect()
  const shown=100*(frame.left+frame.width*v/100-lens.left)/lens.width
  $('#beforeView').style.clipPath='inset(0 '+(100-shown)+'% 0 0)'
  $('#divider').style.left=v+'%'
 }
 $('#lens').ontransitionend=()=>{if(!$('#swipe').hidden)$('#swipe input').oninput()}
 new ResizeObserver(()=>{if(!$('#swipe').hidden)$('#swipe input').oninput()}).observe($('#frame'))
 $('#frame').onpointerdown=e=>{if(!$('#swipe').hidden){$('#frame').setPointerCapture(e.pointerId);slide(e)}}
 function slide(e){
  const rect=$('#frame').getBoundingClientRect()
  $('#swipe input').value=100*(e.clientX-rect.left)/rect.width
  $('#swipe input').oninput()
 }
 $('#frame').onpointermove=e=>{if($('#frame').hasPointerCapture(e.pointerId))slide(e)}
 $('#splitView').onclick=()=>split($('#swipe').hidden)
 $('#zoomOut').onclick=()=>zoom(null)
 $('#report').onclick=()=>{
  const report=`<!doctype html><html lang="${en?'en':'tr'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nova Vision · ${todayTR()}</title>
  <style>*{box-sizing:border-box}body{margin:7% auto;padding:0 6%;max-width:920px;font:16px/1.65 Arial;color:#193650}h1{font:52px Georgia;margin:25px 0}h2{font:26px Georgia}header,section{border-bottom:1px solid #a4bdcf;padding:20px 0}small{letter-spacing:.16em}b{font:30px Georgia;display:block}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}p{color:#49647d}.bar{height:9px;background:#deebf3;margin:6px 0 16px;position:relative}.bar:before{content:'';position:absolute;left:50%;height:100%;border-left:1px solid #163b5f}.bar span{position:absolute;background:#367291;height:100%}@media print{body{margin:0;padding:0}*{print-color-adjust:exact}}@media(max-width:510px){.grid{grid-template-columns:1fr}}</style>
  <header><small>✳ NOVA KLİNİK　 /　 ${dateText(todayTR())}</small><h1>Nova <i>Vision.</i></h1>${t('Kişisel yüz analizi','Personal face analysis')} · ${esc($('#source').textContent)}</header>
  <section><h2>${t('Portre oranları','Portrait ratios')}</h2><div class="grid">${$('#metrics').innerHTML}</div><p>${esc(info.textContent)}</p></section>
  <section><h2>${t('Simülasyon ayarları','Preview settings')} (−100…100)</h2>${names.map((n,i)=>`${n}　${values[i]}<div class="bar"><span style="left:${50+Math.min(values[i],0)/2}%;width:${Math.abs(values[i])/2}%"></span></div>`).join('')}</section>
  <h2>${t('Görüşme alanı','Consultation')} · ${esc($('#consult').textContent.split(' · ')[0])}</h2><p>${esc($('.settings .fine').textContent)}</p></html>`
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+report],{type:'text/html;charset=utf-8'}))
  a.download='Nova-Vision-'+todayTR()+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 function expanded(on){
  $('#ayna').classList.toggle('expanded',on)
  document.body.classList.toggle('immersive',on)
  $('#expand').textContent=on?t('Kapat ×','Close ×'):'⤢ '+t('Tam ekran','Full screen')
 }
 $('#expand').onclick=async()=>{
  if(document.fullscreenElement){await document.exitFullscreen();return}
  const on=!$('#ayna').classList.contains('expanded')
  expanded(on)
  if(on)try{await $('#ayna').requestFullscreen?.()}catch{}
 }
 document.addEventListener('fullscreenchange',()=>expanded(!!document.fullscreenElement))
 document.addEventListener('keydown',e=>{if(e.key==='Escape')expanded(false)})
}
