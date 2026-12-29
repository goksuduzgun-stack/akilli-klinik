'use strict'
const smartName='Nova Klinik'
const todayTR=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'})
const roomOf=v=>101+docs.findIndex(d=>d.id===v.doctor)
const when=v=>dateText(v.slot)+' · '+v.slot.slice(11)
const demo=t('Eğitim demosu · Yalnızca örnek veriler kullanın.','Teaching demo · Use fictional data only.')
const careLabel=t('İyileşme günlüğü','Recovery journal')
const cardLabel='Nova ID'
function initSmart(){
 $('#help').textContent='AYA'
 $('#help').ariaLabel=t('AYA klinik asistanı','AYA clinic assistant')
 if(smartPage)$('.smartLink').setAttribute('aria-current','page')
 startReminder()
}
async function clinicTour(){
 const steps=[
 [t('Görüşmeden önce','Before your visit'),'Nova Vision · '+t('Akıllı ayna','Smart mirror'),t('Örnek portreyi veya kendi görüntünüzü kullanarak yüz oranlarını inceleyin. AYA ile bir uzman seçin.','Explore facial proportions with a sample or your own image. Choose a doctor with AYA.'),'#ayna',t('Aynayı aç','Open mirror')],
 [t('Klinikte','At the clinic'),'Nova Live · '+t('Canlı sıra','Live queue'),t('Randevunuzun kartını açın. Girişten sonra sıranızı ve odanıza giden yolu takip edin.','Open your appointment pass. After check-in, follow the live queue and directions.'),home+'#randevularim',cardLabel],
 [t('Görüşmeden sonra','After your visit'),'Nova Care · '+careLabel,t('Tamamlanan görüşmenizin bakım takvimini açın, günlük fotoğraf ekleyin ve doktorunuza yazın.','Open your care schedule after a completed visit, save daily photos and message your doctor.'),home+'#randevularim',panel]]
 main.innerHTML=`<section class="atrium"><div class="intro"><small>İSTANBUL　 /　 ${smartName}</small>
 <h1>${t('Kliniğin içinde<br><em>bir yolculuk.</em>','Inside the<br><em>smart clinic.</em>')}</h1>
 <div id="steps">${steps.map(([title,desc],i)=>`<button><b>0${i+1}</b><span>${title}<strong>${desc}</strong></span><i>↗</i></button>`).join('')}</div><div id="stepCopy" aria-live="polite"></div>${demoButton()}</div>
 <div class="plan"><div id="floor" class="plan-preview" role="group" tabindex="0" aria-label="${tour}"><button type="button" class="enable-model pill">${t("3D turu başlat","Start 3D tour")} ↗</button></div><div class="controls route-controls" hidden><button aria-label="${t('Sola','Left')}">←</button><small>${t('3D · Sürükleyerek döndürün','3D · Drag to rotate')}</small><button aria-label="${t('Sağa','Right')}">→</button></div></div></section><section id="ayna"></section>${siteFooter()}`
 function select(i){
  const [,,copy,url,action]=steps[i]
  for(const group of ['#steps button','.beacon'])$$(group).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  $('#stepCopy').innerHTML=`<p>${copy}</p>${link(url,action)}`
 }
 $$('#steps button').forEach((b,i)=>b.onclick=()=>select(i))
 const initial=Number(new URLSearchParams(location.search).get('stage'))-1
 const start=[1,2].includes(initial)?initial:0
 select(start);mirror()
 if(location.hash==='#ayna')$('#ayna').scrollIntoView({behavior:'instant'})
 const floor=$('#floor')
 const activate=floor.querySelector('.enable-model')
 async function loadTour(){
 if(activate.disabled)return
 activate.disabled=true
 try{
  const {floorPlan}=await import('./assets/rooms.js')
  const turn=floorPlan(floor,select)
  activate.remove()
  floor.classList.remove('plan-preview')
  $('.route-controls').hidden=false
  drag($('#floor canvas'),dx=>turn(-dx*.009))
  $('#floor').onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')turn(e.key==='ArrowLeft'?-.25:.25)}
  $$('.route-controls button').forEach((b,i)=>b.onclick=()=>turn(i?.32:-.32))
 }catch(e){
  $('#floor').innerHTML=link(home+'#tur',tour)
  $('.route-controls').hidden=true
 }
 }
 activate.onclick=loadTour
 if(matchMedia('(min-width:801px)').matches)loadTour()
}
function help(){
 clearInterval(poll)
 support.hidden=false;$('#help').setAttribute('aria-expanded',true)
 support.innerHTML=`<small>AYA　 /　${t('DİJİTAL ASİSTAN','DIGITAL ASSISTANT')}</small>
 <h3>${t('Merhaba','Hello')}${user.name?', '+esc(user.name):''}. ${t('Ben AYA.','I’m AYA.')}</h3><div id="voiceTools" class="choices"></div>
 <p>${t('Bir bölge seçin veya randevu, sıra ve bakım hakkında sorun. Kural tabanlı rehberim. Sağlık verisi yazmayın.','Pick an area or ask about booking, queues and care. Rule-based guide. Avoid health data.')}</p>
 <div class="choices">${deps.map(d=>`<button>${label(d)}</button>`).join('')}</div>
 <form id="ask"><input maxlength="120" required aria-label="AYA" placeholder="${t('Örn. Burun için ilk boş saat','E.g. next nose appointment')}"><button class="pill">→</button></form>
 <div id="answer" aria-live="polite"></div>
 <button id="mirrorLink">${t('Akıllı aynayı aç','Open smart mirror')} ↗</button>
 ${user.role==='admin'?'':`<button id="direct">${user.role?msg:t('Doktora yaz','Message a doctor')} ↗</button>`}`
 const out=$('#answer')
 voiceTools(out)
 let generation=0
 async function recommend(i){
  const seq=++generation
  const dep=deps[i]
  out.textContent=t('Uygun saatler aranıyor…','Finding times…')
  const matches=await Promise.all(dep.doctors.map(async d=>[d,(await api('slots',{doctor:d.id}))[0]]))
  if(seq!==generation)return
  out.innerHTML=notes[i]+`<div class="goals"><b>${t('Görüşmede önceliğiniz ne?','What is your priority?')}</b><button>${t('Görünümü keşfetmek','Visual exploration')}</button><button>${t('İlk uygun görüşme','Earliest visit')}</button><button>${t('Hekime soru sormak','Ask a clinician')}</button></div>`+matches.sort((a,b)=>(a[1]||'z').localeCompare(b[1]||'z')).map(([d,s])=>`<a class="match" href="index.html?doctor=${d.id}#randevu"><b>${d.name} ↗</b><br>${s?when({slot:s}):t('Boş saat yok','Unavailable')}</a>`).join('')
  const choices=$$('.goals button')
  choices[0].onclick=()=>{support.hidden=true;location.assign(i===2||i===3?'branslar.html#'+dep.id:'klinik.html?zone='+[0,2,0,0,1][i]+'#ayna')}
  choices[1].onclick=()=>{const first=matches.find(m=>m[1]);if(first)location.assign('index.html?doctor='+first[0].id+'&slot='+first[1]+'#randevu');else out.textContent=t('Uygun saat bulunamadı.','No slots.')}
  choices[2].onclick=()=>{const write=()=>chat(matches[0][0].id);if(user.name)write();else auth(false,write)}
  out.scrollIntoView({block:'nearest'})
 }
 $$('#support .choices button').forEach((b,i)=>b.onclick=()=>recommend(i))
 $('#ask').onsubmit=e=>{
  e.preventDefault();generation++
  const q=$('#ask input').value.toLocaleLowerCase('tr')
  if(!user.role&&/sıram|siram|odam|randevum ne|hatırlat|hatirlat|my visit|my queue|remind|yönlendir/.test(q))return ayaPersonal(out)
  const i=[/burun|burn|nose|rino/,/çene|cene|chin|jaw|elmacık|cheek/,/göz|goz|eye|kaş/,/cilt|cild|skin/,/dudak|lip/].findIndex(re=>re.test(q))
  if(i>=0&&!user.role)return recommend(i)
  const rules=[
   [/qr|sıra|sira|queue|oda|room/,t('Hasta kartınızla giriş yapın. Sıra ve oda yönü kartta güncellenir.','Check in with your pass for queue and room directions.')],
   [/bakım|care|takip|kontrol|iyileş/,t('Tamamlanan görüşmede günlüğü açın. Kontrolleri takip takviminde görebilirsiniz.','Open your journal on a completed visit. See follow-ups in the calendar.')],
   [/iptal|değiş|cancel|change|saatim/,t('Panelinizden saat değiştirin veya randevuyu iptal edin.','Change the time or cancel in your dashboard.')],
   [/randevu|book|saat|doktor|doctor/,t('Branş ve uzmanı seçip uygun saati onaylayın.','Select a treatment, doctor and time, then confirm.'),'#randevu']]
  if(/analiz|ayna|vision|mirror/.test(q)){out.innerHTML=link(visionUrl,freeScan);return}
  const rule=rules.find(r=>r[0].test(q))
  out.innerHTML=rule?rule[1]+'<br>'+link(home+(rule[2]||'#randevularim'),rule[2]?book:panel):t('Bu konuda hekime danışın. Bölge seçerek uzmanları görebilirsiniz.','Ask a clinician about this. Select an area to find doctors.')
 }
 $('#mirrorLink').onclick=()=>{support.hidden=true;location.assign('klinik.html#ayna')}
 if($('#direct'))$('#direct').onclick=()=>user.name?chat():auth(false,()=>chat())
 if(user.role)$('#support .choices').hidden=true
 out.onclick=e=>{if(e.target.closest('a'))support.hidden=true}
}
function visitActions(v){
 const btn=(a,title)=>`<button data-id="${v.id}" data-action="${a}">${title}</button>`
 if(v.status==='done')return btn('care',user.role?t('Bakım planı','Care plan'):careLabel)
 if(v.status!=='active')return ''
 if(user.role)return v.called?t('Odada','In room'):v.position===1&&!v.busy?btn('call',t('Odaya çağır','Call in')):v.position?'№ '+v.position:''
 return btn(v.position?'queue':'pass',v.position?(v.called?t('Odaya geçin','Enter room'):t('Sıra','Queue')+' '+v.position):cardLabel)+btn('remind',t('Takvime ekle','Calendar'))
}
function dailySummary(){
 const active=state.visits.filter(v=>v.status==='active')
 const today=active.filter(v=>v.slot.startsWith(todayTR()))
 const next=active.find(v=>Date.parse(v.slot+':00+03:00')>=Date.now())
 const completed=state.visits.filter(v=>v.status==='done')
 const pending=new Set(completed.filter(v=>v.kind==='book'&&!state.visits.some(f=>f.status!=='cancelled'&&f.kind==='follow'&&f.patient===v.patient&&f.doctor===v.doctor&&f.slot>v.slot)).map(v=>v.patient))
 if(!user.role)return patientOverview(active,next,completed)
 $('#daily').innerHTML=`<div class="summary"><small>${user.role?t('BUGÜN','TODAY'):t('SIRADAKİ GÖRÜŞME','NEXT VISIT')}</small><h3>${user.role?today.length+t(' görüşme · ',' visits · ')+today.filter(v=>v.position).length+t(' giriş',' arrivals'):next?when(next):'—'}</h3>
 <p>${user.role?t('Kontrol planı olmayanlar','Without follow-up')+' · '+([...pending].map(esc).join(', ')||'—'):next?nameOf(next.doctor)+' · '+t('Oda ','Room ')+roomOf(next):t('Yeni bir görüşme planlayabilirsiniz.','Schedule a new visit.')}</p></div>
 <p class="fine">${demo} ${t('Gelecek tarihli girişler seçilen günü canlandırır.','Future check-ins simulate the appointment day.')}</p>`
}
let refreshLive
function liveBoard(){
 clearInterval(refreshLive)
 refreshLive=setInterval(async()=>{
  if(document.hidden||modal.open||!user.name||!$('#visits')||!support.hidden)return
  const fresh=await api('panel')
  if(JSON.stringify(fresh.visits)!==JSON.stringify(state.visits)){
   const followOnly=$$('#randevularim .filters button')[1]?.getAttribute('aria-pressed')==='true'
   await dashboard()
   if(followOnly)$$('#randevularim .filters button')[1].click()
  }
 },7000)
}
function smartAction(a,v){
 if(a==='pass')return pass(v)
 if(a==='queue')return queueView(v)
 if(a==='care')return journal(v)
 if(a==='remind')return downloadCalendar(v)
 if(a==='call')return api('call',{id:v.id}).then(dashboard)
}
async function pass(v,rotate=false){
 const [{code},{qr}]=await Promise.all([api('pass',{id:v.id,rotate}),import('./assets/vendor.js')])
 const src=await qr.toDataURL(code,{width:250,margin:3,color:{dark:'#122942'}})
 show(`<div class="ticket"><small>${cardLabel}　 /　 NK–${v.id}</small><h2>${esc(user.name)}</h2><p>${when(v)}<br>${nameOf(v.doctor)} · ${t('Oda','Room')} ${roomOf(v)}</p>
 <div id="fullID"></div><button class="under" id="rotateQR">${t("Kodu yenile · Eski kod geçersiz olur","Refresh and revoke old code")}</button><p>${t('Tek kullanımlık kodu danışmaya gösterin. Sunumda girişinizi aşağıdan canlandırabilirsiniz.','Show this single-use code at reception or simulate arrival below.')}</p>
 <a class="under" download="NK-${v.id}.png" href="${src}">${t('QR indir','Save QR')}</a>
 <button class="pill" id="enter">${t('Girişi canlandır','Simulate arrival')} →</button></div>`)
 mountID($('#fullID'),v,false,src)
 $('#rotateQR').onclick=()=>pass(v,true)
 $('#enter').onclick=async()=>{await api('enter',{id:v.id});await dashboard();queueView(state.visits.find(x=>x.id===v.id))}
 watchCard(v,updated=>{if(updated.position)queueView(updated)})
}
function watchCard(v,update){
 const root=modal.firstElementChild
 const timer=setInterval(async()=>{
  if(!modal.open||!root.isConnected)return clearInterval(timer)
  const data=await api('panel'),updated=data.visits.find(x=>x.id===v.id)
  if(!modal.open||!root.isConnected)return
  if(!updated||updated.status!=='active'||v.slot!==updated.slot){modal.close();await dashboard();return}
  update(updated)
 },4000)
}
function queueView(v){
 show('<div class="ticket"><div id="live" role="status"></div><div class="map3d"></div></div>')
 function render(x){$('#live').innerHTML=liveMarkup(x)}
 render(v);liveMap($('.map3d'),v);watchCard(v,render)
}
let reminderClock
function startReminder(){
 clearInterval(reminderClock)
 if(!user.name||user.role)return
 async function check(){
  if(modal.open||document.hidden)return
  const {visits}=await api('panel')
  for(const v of visits){
   const mins=Math.ceil((Date.parse(v.slot+':00+03:00')-Date.now())/60000)
   if(v.status!=='active'||mins<1||mins>1440||v.position)continue
   const key='notice-'+v.id+v.slot+(mins<=60?'hour':'day')
   if(sessionStorage[key])continue
   sessionStorage[key]='1'
   notify(t('Yaklaşan randevu','Upcoming visit')+' · '+when(v)+' · '+nameOf(v.doctor));break
  }
 }
 check();reminderClock=setInterval(check,60000)
}
function downloadCalendar(v){
 const utc=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const start=Date.parse(v.slot+':00+03:00')
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//NovaKlinik//Demo//TR','BEGIN:VEVENT','UID:ak-'+v.id+'@localhost','DTSTAMP:'+utc(Date.now()),'DTSTART:'+utc(start),'DTEND:'+utc(start+1800000),'SUMMARY:Nova Klinik (Demo)','LOCATION:'+roomOf(v),...['P1D','PT1H'].flatMap(d=>['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Nova Klinik','TRIGGER:-'+d,'END:VALARM']),'END:VEVENT','END:VCALENDAR',''].join('\r\n')
 const a=document.createElement('a');a.download='klinik.ics';a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 notify(t('Takviminize aktarın. Saat değişirse eski kaydı silin.','Import to your calendar. Remove the old event after rescheduling.'))
}
async function reducePhoto(file,size=620){
 const img=await createImageBitmap(file),k=Math.min(1,size/Math.max(img.width,img.height))
 const canvas=document.createElement('canvas');canvas.width=img.width*k;canvas.height=img.height*k
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close()
 return canvas
}
async function journal(v){
 const id=v.id,{tasks,days}=await api('care',{id})
 const doctor=!!user.role
 show(`<small>${doctor?esc(v.patient):nameOf(v.doctor)} · NK–${id}</small><h2>${doctor?t('Bakım planı','Care plan'):careLabel}</h2>
 <p>${when(v)} · ${label(docs.find(d=>d.id===v.doctor).dep)}</p>
 <p>${demo}</p><small>${t('BAKIM','CARE')} · ${tasks.filter(r=>r.checked).length} / ${tasks.length}</small>
 <div id="tasks">${tasks.map(r=>`<div><span>${dateText(r.day)}<br><b>${esc(r.task)}</b></span><button aria-label="${doctor?t('Sil','Delete'):t('İşaretle','Check')}" aria-pressed="${!!r.checked}">${doctor?(r.checked?'✓ ×':'×'):r.checked?'✓':'○'}</button></div>`).join('')||`<p>${t('Henüz bir görev eklenmedi.','No tasks yet.')}</p>`}</div>
 <form id="careForm"><label>${t('Tarih','Date')}<input type="date" required value="${todayTR()}" ${doctor?'':'max="'+todayTR()+'"'}></label>
 ${doctor?`<label>${t('Yeni görev','New task')}<input id="task" required maxlength="220"></label>`:`<label>${t('Günlük fotoğraf · Sadece örnek görsel kullanın. Fotoğraf yerel sunucuya kaydedilir ve sadece hesabınızdan görünür.','Daily photo · Sample images only. Saved to your account on the local server.')}<input type="file" accept="image/*" required id="upload"></label>`}
 <button class="pill">${t('Kaydet','Save')}</button></form>
 <div id="photos">${days.map(day=>`<button class="under">${dateText(day)} ↗</button>`).join('')}</div><div id="preview"></div>
 <button class="under" id="toChat">${msg} ↗</button>`)
 careTools(v,tasks,days)
 $('#toChat').onclick=()=>{modal.close();chat(doctor?v.patient:v.doctor)}
 $$('#tasks button').forEach((b,i)=>b.onclick=async()=>{
  if(doctor&&!confirm(t('Görev silinsin mi?','Delete task?')))return
  await api(doctor?'remove':'toggle',{id,taskId:tasks[i].id});journal(v)
 })
 $('#careForm').onsubmit=async e=>{
  e.preventDefault()
  const day=$('#careForm input').value
  if(doctor)await api('plan',{id,day,task:$('#task').value})
  else{
   if(days.includes(day)&&!confirm(t('Bu günün fotoğrafı değiştirilsin mi?','Replace this photo?')))return
   const canvas=await reducePhoto($('#upload').files[0])
   await api('photo',{id,day,photo:canvas.toDataURL('image/jpeg',.8).split(',')[1]})
  }
  await journal(v)
 }
 $$('#photos button').forEach((b,i)=>b.onclick=async()=>{
  const day=days[i],{photo}=await api('readPhoto',{id,day})
  $('#preview').innerHTML=`<img style="width:100%" src="data:image/jpeg;base64,${photo}" alt="${day}"><button>${t('Fotoğrafı sil','Delete photo')}</button>`
  $('#preview button').onclick=async()=>{if(confirm(t('Fotoğraf silinsin mi?','Delete photo?'))){await api('deletePhoto',{id,day});journal(v)}}
 })
}
function adminView(box){
 box.innerHTML=`<small>${t('YÖNETİCİ PANELİ','ADMIN DASHBOARD')}</small><div class="row"><h2>${t('Klinik akışı','Clinic activity')}</h2><button id="logout" class="under">${t('Çıkış','Log out')}</button></div>
 <div class="filters"><button id="scanQR" aria-pressed="true">${t('QR ile giriş','Scan QR')} ↗</button><input type="date" aria-label="${t('Gün','Day')}" id="adminDate" value="${todayTR()}"></div><div id="loadStats"></div><div id="roster"></div>`
 $('#logout').onclick=async()=>{await api('logout');location.replace('index.html')}
 $('#scanQR').onclick=scanQR
 function update(){
  const day=$('#adminDate').value
  const visits=state.visits.filter(v=>v.slot.startsWith(day)&&v.status!=='cancelled')
  const total=visits.length,done=visits.filter(v=>v.status==='done').length
  $('#loadStats').innerHTML=`<div class="summary">${total} ${t('görüşme','visits')} · ${done} ${t('tamamlandı','completed')} · ${visits.filter(v=>v.position).length} ${t('klinikte','on site')} · ${visits.filter(v=>v.kind==='follow').length} ${t('kontrol','follow-ups')}</div>`
  $('#roster').innerHTML=docs.map(d=>{
   const rows=visits.filter(v=>v.doctor===d.id)
   const hours=d.days.includes(new Date(day+'T12:00').getDay())?d.hours:[]
   const free=hours.filter(h=>Date.parse(day+'T'+h+':00+03:00')>Date.now()&&!rows.some(v=>v.slot.endsWith(h)))
   return `<article><div><small>${roomOf({doctor:d.id})} · ${label(d.dep)}</small><h3>${d.name}</h3><p>${t('Kontrol planı olmayan hasta · Tüm tarihler','Without follow-up · All dates')} · ${state.pending?.find(x=>x.doctor===d.id)?.total||0}</p>${rows.length} / ${hours.length}　<progress value="${rows.length}" max="${hours.length||1}"></progress><p>${t('Boş saatler','Open slots')} · ${free.join(' / ')||'—'}</p></div><div>${rows.map(v=>'NK–'+v.id+' · '+v.slot.slice(11)+' · '+(v.status==='done'?'✓':v.called?t('Odada','In room'):v.position?'№ '+v.position:t('Planlandı','Scheduled'))).join('<br>')}</div></article>`
  }).join('')
 }
 $('#adminDate').onchange=update;update()
 clearInterval(refreshLive)
 refreshLive=setInterval(async()=>{if(!document.hidden&&!modal.open){state=await api('panel');update()}},7000)
}
async function scanQR(){
 show(`<h2>${t('Klinik girişi','Check-in')}</h2><p>${t('Hasta kartını kameraya gösterin veya QR görselini seçin. Geçerli kod okutulunca giriş yapılır.','Scan a pass or upload the QR image. A valid code checks the patient in.')}</p>
 <video muted playsinline hidden style="width:100%"></video><button class="pill" id="camQR">${t('Kamerayı aç','Use camera')}</button><input type="file" aria-label="QR" accept="image/*" id="qrUpload">`)
 const video=$('#modal video'),{decode}=await import('./assets/vendor.js')
 let stream,reading=false
 function end(){stream?.getTracks().forEach(track=>track.stop())}
 modal.addEventListener('close',end,{once:true})
 async function read(canvas){
  if(reading||!modal.open||!video.isConnected)return
  const {width,height}=canvas
  const code=decode(canvas.getContext('2d').getImageData(0,0,width,height).data,width,height)
  if(!code)return false
  reading=true;end()
  try{
   const result=await api('scan',{code:code.data})
   modal.close();await dashboard();$('#adminDate').value=result.slot.slice(0,10);$('#adminDate').onchange()
   notify(t('Giriş tamamlandı · Oda ','Checked in · Room ')+roomOf(result))
  }catch{reading=false;video.hidden=true;notify(t('Kod geçersiz veya kullanılmış.','Invalid or used code.'))}
  return true
 }
 $('#qrUpload').onchange=async e=>{
  const file=e.target.files[0]
  if(file&&!await read(await reducePhoto(file,1000)))notify(t('QR okunamadı.','Cannot read QR.'))
 }
 $('#camQR').onclick=async()=>{
  end()
  try{
   stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})
   if(!modal.open||!video.isConnected)return end()
   video.srcObject=stream;video.hidden=false;await video.play()
   const canvas=document.createElement('canvas')
   canvas.width=640;canvas.height=640*video.videoHeight/video.videoWidth
   async function frame(){
    if(!modal.open||!video.isConnected||video.hidden)return end()
    canvas.getContext('2d').drawImage(video,0,0,640,canvas.height)
    if(!await read(canvas))setTimeout(frame,320)
   }
   frame()
  }catch{end();notify(t('Kamera açılamadı. QR görseli seçin.','Choose a QR image instead.'))}
 }
}
