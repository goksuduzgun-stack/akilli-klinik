'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const en=localStorage.lang==='en', t=(tr,eng)=>en?eng:tr
const contactPage=location.pathname.endsWith('/iletisim.html'), missingPage=document.body.dataset.page==='missing'
const facePage=location.pathname.endsWith('branslar.html'), smartPage=location.pathname.endsWith('klinik.html'), home=facePage||smartPage||contactPage||missingPage?'/':''
const main=$('main'),modal=$('#modal')
let deps,docs,user={},state={visits:[],messages:[]},timer
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const label=d=>en?d.en:d.name
const dateText=s=>new Date(s.slice(0,10)+'T12:00').toLocaleDateString(en?'en-GB':'tr-TR',{weekday:'short',day:'numeric',month:'long',year:'numeric'})
const nameOf=id=>docs.find(d=>d.id===id)?.name||''
const link=(href,text)=>'<a class="pill" href="'+href+'">'+text+' <span>↗</span></a>'
const book=t('Randevu al','Book a visit'), explore=t('Kendini keşfet','Explore your face'), team=t('Doktorlarımız','Our doctors'), tour=t('Sanal tur','Virtual tour'), signin=t('Giriş yap','Sign in'), panel=t('Panelim','Dashboard'), cancel=t('İptal et','Cancel'),change=t('Saat değiştir','Reschedule'),follow=t('Kontrol','Follow-up')
const notes=[
 t('Burun sırtı ve uç açısını yüz profiliyle birlikte inceleyin. Görüşmede ön ve yan görünümdeki beklentilerinizi paylaşın.','Explore the bridge and tip in relation to the profile. Discuss both front and side views at your visit.'),
 t('Çene ucunun konumuna ve çene hattının boyuna geçişine yakından bakın.','Look closely at chin projection and the line from jaw to neck.'),
 t('Kaş çizgisi, göz kapağı ve göz altı geçişini birlikte keşfedin.','Explore the brow line, eyelids and under-eye contours together.'),
 t('Cildin yüzey dokusu ve ton farklılıkları üzerine bir görüşme planlayın.','Plan a consultation about skin texture and differences in tone.'),
 t('Dudak konturunu, üst ve alt dudağın birbirine oranını inceleyin.','Explore the lip contour and the proportions of the upper and lower lip.')]
const errors={format:t('3–32 karakterli kullanıcı adı (a-z, 0-9, . _ -) ve en az 8 karakterli parola girin.','Use a 3–32 character username (a-z, 0-9, . _ -) and at least 8 password characters.'),login:t('Kullanıcı adı veya parola yanlış.','Invalid username or password.'),exists:t('Bu kullanıcı adı alınmış.','Username taken.'),busy:t('Saat dolu. Başka bir saat seçin.','Slot unavailable. Choose another time.'),auth:t('Yeniden giriş yapın.','Please sign in again.'),stale:t('Kayıt değişti. Paneli yenileyin.','Visit changed. Refresh the panel.')}
async function api(a,data={}){
 const r=await fetch('/api/'+a,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const result=await r.json()
 if(!r.ok)throw Error(errors[result.error]||t('Bilgileri kontrol edin.','Check the details.'))
 return result
}
function notify(msg){
 if(modal.open){modal.querySelector('[role=alert]').textContent=msg;return}
 const box=$('#toast');box.textContent=msg;box.hidden=false;clearTimeout(timer);timer=setTimeout(()=>box.hidden=true,4400)
}
const fail=e=>notify(e instanceof TypeError||e instanceof SyntaxError?t('Klinik sunucusuna ulaşılamadı.','Clinic server unavailable.'):e.message)
window.addEventListener('unhandledrejection',e=>fail(e.reason))
function show(html){
 closeMap()
 modal.innerHTML='<button class="close" aria-label="'+t('Kapat','Close')+'">×</button>'+html+'<p role="alert"></p>'
 $('.close').onclick=()=>modal.close()
 if(!modal.open)modal.showModal()
 modal.querySelector('input,select,.pill')?.focus()
}
function header(){
 $('header').innerHTML=`<a class="logo" href="/"><i aria-hidden="true">✳</i> Nova Klinik</a><nav>
 <a href="klinik.html#ayna">Nova Vision</a><a href="klinik.html" class="smartLink">${t("Dijital Klinik","Digital clinic")}</a>
 <a href="branslar.html">${t('Branşlarımız','Treatments')}</a>
 <a href="${home}#ekip">${team}</a><a href="${home}#karsilastir">${t('Öncesi & sonrası','Before & after')}</a>
 <a href="${home}#tur">${tour}</a><a href="/iletisim.html">${t("İletişim","Contact")}</a></nav>
 <button id="lang">${t('EN','TR')}</button><button id="account">${user.name?panel:signin}</button>
 ${link(home+'#randevu',book)}<button id="menu" aria-label="${t('Menü','Menu')}" aria-expanded="false">☰</button>`
 if(user.role)$('header .pill').outerHTML=link(home+'#randevularim',t('Takvim','Schedule'))
 const current=contactPage?'a[href="/iletisim.html"]':facePage?'a[href="branslar.html"]':smartPage?'.smartLink':'.logo'
 $('header '+current)?.setAttribute('aria-current','page')
 $('#lang').setAttribute('aria-label',t('EN · Switch to English','TR · Türkçeye geç'))
 $('header').onkeydown=event=>{
  if(event.key==='Escape'&&$('nav').classList.contains('open')){
   $('nav').classList.remove('open')
   $('#menu').setAttribute('aria-expanded','false')
   $('#menu').focus()
  }
 }
 $('#menu').onclick=e=>e.target.setAttribute('aria-expanded',$('nav').classList.toggle('open'))
 $('nav').onclick=()=>{$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded',false)}
 $('#lang').onclick=()=>{localStorage.lang=t('en','tr');location.reload()}
 $('#account').onclick=()=>user.name?location.assign(home+'#randevularim'):auth()
}
function auth(register=false,after){
 show(`<small>NOVA KLİNİK</small><h2>${register?t('Hasta üyeliği','Patient registration'):signin}</h2>
 <p>${t('Eğitim demosu. Gerçek kişisel veya sağlık bilgisi kullanmayın.','Teaching demo. Do not use real personal or health information.')}</p>
 <form id="login"><label>${t('Kullanıcı adı','Username')}<input autocomplete="username" required minlength="3" maxlength="32" name="username" placeholder="deniz_01"></label>
 <label>${t('Parola · en az 8 karakter','Password · 8 characters minimum')}<input required minlength="8" maxlength="100" name="password" type="password" autocomplete="${register?'new':'current'}-password"></label>
 <button class="pill">${register?t('Üye ol','Register'):signin} →</button></form>
 <button class="under" id="swap">${register?t('Hesabım var','I have an account'):t('Yeni hasta hesabı oluştur','Create a patient account')}</button>`)
 $('#swap').onclick=()=>auth(!register,after)
 $('#login').onsubmit=async e=>{
   e.preventDefault()
   const f=e.target
   try{
    await api(register?'register':'login',{name:f.username.value,password:f.password.value})
    user=await api('me');startReminder();modal.close();header();$('#support').hidden=true
    if(!home){await dashboard();if(!after&&!user.role)await refreshSlots()}
    if(after&&!user.role)after()
    else {location.assign(home+'#randevularim');if(!home)$('#randevularim').scrollIntoView()}
   }catch(err){modal.querySelector('[role=alert]').textContent=err.message}
 }
}
function portrait(d){return `<div class="doctorPic" style="background-position:${(d.i%3)*50}% ${Math.floor(d.i/3)*50}%"></div>`}
function landing(){
 main.innerHTML=`<section id="video-story"><div class="screen">
 <video id="clinic-video" preload="metadata" muted playsinline poster="assets/klinik-kapak.jpg" aria-label="${t('Klinik tanıtımı','Clinic film')}"><source src="assets/klinik-tanitim.mp4" type="video/mp4"></video>
 <div class="veil"></div><div class="headline"><small>${t('YÜZ ESTETİĞİ','FACIAL AESTHETICS')}　 /　 İSTANBUL</small>
 <h1>${t('Yüzünüzün<br><em>kendi dengesi.</em>','Naturally<br><em>in balance.</em>')}</h1>
 ${link('branslar.html',explore)} <a class="tourLink" href="klinik.html">${t('Dijital kliniği keşfet','Explore digital clinic')} ↗</a></div>
 <div class="filmbar"><span>01　—　03</span><progress max="1" value="0"></progress><a href="#ekip">${t('Videoyu geç','Skip film')} ↓</a></div></div></section>
 <section class="section" id="ekip"><small>01　/　${t('HEKİMLER','CLINICIANS')}</small>
 <div class="row"><h2>${team}</h2><div class="arrows"><button aria-label="${t('Önceki','Previous')}">←</button><button aria-label="${t('Sonraki','Next')}">→</button></div></div>
 <div class="filters">${[t('Tümü','All'),...deps.map(label)].map((n,i)=>`<button aria-pressed="${i===0}">${n}</button>`).join('')}</div>
 <div id="doctors"></div><p class="fine">${t('Örnek hekim profilleri ve temsili portreler.','Fictional clinicians and illustrative portraits.')}</p></section>
 <section id="karsilastir" class="section split"><div><small>02　/　${t('PROFİL ÇALIŞMASI','PROFILE STUDY')}</small><h2>${t('Öncesi &<br><em>sonrası</em>','Before &<br><em>after</em>')}</h2>
 <p>${t('Burun sırtını ve uç açısını yan yana inceleyin veya kaydırarak karşılaştırın.','Compare the bridge and tip side by side or drag the divider over the profile.')}</p>
 <p class="fine">${t('Görseller yapay zekâyla hazırlanmıştır. Gerçek hasta sonucu veya tedavi tahmini değildir.','AI-generated portraits. These do not show a patient outcome or predict treatment results.')}</p>${link('branslar.html#burun',t('Burun estetiği','Rhinoplasty'))}</div><div id="compare"></div></section>
 <section id="tur"><div id="room" role="img" aria-label="${t('360° klinik','360° clinic')}"></div><div class="tourTitle"><small>03　/　360°</small><h2>${tour}</h2><p>${t('Temsili klinik · Etrafınıza bakmak için sürükleyin.','Concept clinic · Drag to look around.')}</p></div><div class="arrows"><button aria-label="${t('Sola dön','Turn left')}">←</button><button aria-label="${t('Sağa dön','Turn right')}">→</button></div></section>
 <section class="section split" id="randevu"><div><small>04　/　${t('GÖRÜŞME','CONSULTATION')}</small><h2>${book}</h2><p>${t('Önümüzdeki 30 gün içinden bir saat seçin. Tüm saatler İstanbul saatidir.','Select a time in the next 30 days. All times are in Istanbul time.')}</p><p class="fine">${t('Eğitim demosu · Gerçek randevu oluşturmaz.','Teaching demo · No real appointments.')}</p></div>
 <form id="booking"><label>${t('Branş','Treatment')}<select id="department" required><option value="">${t('Branş seçin','Select treatment')}</option>${deps.map(d=>`<option value="${d.id}">${label(d)}</option>`).join('')}</select></label>
 <label>${t('Doktor','Doctor')}<select id="doctor" required disabled></select></label>
 <div id="calendar"></div><p id="summary" aria-live="polite"></p><button id="confirm" class="pill" disabled>${t('Randevuyu onayla','Confirm visit')} →</button></form></section>
 <section class="section" id="randevularim"></section>
 ${siteFooter()}`
 novaLanding()
 function cards(filter){
  $('#doctors').innerHTML=docs.filter(d=>!filter||d.dep===filter).map(d=>`<a class="profile" href="?doctor=${d.id}#randevu">${portrait(d)}<div class="bio">${notes[deps.indexOf(d.dep)]}<br><b>${book} ↗</b></div><h3>${d.name} ↗</h3><p>${label(d.dep)}</p></a>`).join('')
  if(user.role)$$('.profile').forEach(b=>{b.href='#randevularim';b.querySelector('b').textContent=t('Takvim ↗','Schedule ↗')})
  $('#doctors').scrollLeft=0
 }
 cards()
 $$('.filters button').forEach((b,i)=>b.onclick=()=>{$$('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));cards(deps[i-1])})
 $$('#ekip .arrows button').forEach((b,i)=>b.onclick=()=>$('#doctors').scrollBy({left:(i?1:-1)*($('.profile').offsetWidth+20)}))
 const script=document.createElement('script');script.src='story.js';document.body.append(script)
}
async function calendar(box,doctor,patient,button,summary){
 box.textContent=t('Saatler yükleniyor…','Loading times…');button.disabled=true
 const id=box.dataset.req=String(Math.random())
 const slots=await api('slots',{doctor,patient})
 if(box.dataset.req!==id)return
 if(!slots.length){box.textContent=t('Uygun saat bulunamadı.','No available slots.');return}
 const dates=[...new Set(slots.map(s=>s.slice(0,10)))]
 box.innerHTML=`<label>${t('Tarih','Date')}<select>${dates.map(d=>`<option value="${d}">${dateText(d)}</option>`).join('')}</select></label><fieldset><legend>${t('Uygun saatler','Available times')}</legend><div class="slots"></div></fieldset>`
 const select=box.querySelector('select')
 select.onchange=()=>{
   button.disabled=true
   if(summary)summary.textContent=''
   box.querySelector('.slots').innerHTML=slots.filter(s=>s.startsWith(select.value)).map(s=>`<label><input type="radio" name="slot" required value="${s}"><span>${s.slice(11)}</span></label>`).join('')
 }
 box.onchange=e=>{
  if(e.target.name!=='slot')return
  button.disabled=false
  if(summary)summary.textContent=nameOf(doctor)+' · '+dateText(select.value)+' · '+e.target.value.slice(11)
 }
 select.onchange()
}
async function refreshSlots(){
 $('#summary').textContent='';$('#confirm').disabled=true
 $('#calendar').innerHTML='';$('#calendar').dataset.req=''
 if($('#doctor').value)await calendar($('#calendar'),$('#doctor').value,'',$('#confirm'),$('#summary'))
}
function booking(){
 const dep=$('#department'),doc=$('#doctor')
 dep.onchange=()=>{
  const selected=deps.find(d=>d.id===dep.value)
  doc.disabled=!selected
  doc.innerHTML='<option value="">'+t('Doktor seçin','Select doctor')+'</option>'+(selected?.doctors||[]).map(d=>`<option value="${d.id}">${d.name}</option>`).join('')
  refreshSlots()
 }
 doc.onchange=refreshSlots
 const query=new URLSearchParams(location.search),d=docs.find(d=>d.id===query.get('doctor'))
 dep.value=d?.dep.id||query.get('brans')||'';dep.onchange()
 if(d){
  doc.value=d.id
  const suggested=query.get('slot')
  refreshSlots().then(()=>{
   if(!suggested||doc.value!==d.id)return
   const dates=$('#calendar select')
   if(!dates||![...dates.options].some(o=>o.value===suggested.slice(0,10)))return
   dates.value=suggested.slice(0,10);dates.onchange()
   const option=$$('#calendar input').find(x=>x.value===suggested)
   if(option)option.click()
  })
 }
 $('#booking').onsubmit=e=>{
  e.preventDefault()
  const details={doctor:doc.value,slot:new FormData(e.target).get('slot')}
  async function save(){
   $('#confirm').disabled=true
   try{
    await api('book',details);await dashboard()
    location.hash='randevularim';$('#randevularim').scrollIntoView()
    notify(t('Randevunuz oluşturuldu.','Visit booked.'))
   }catch(err){fail(err)}
   await refreshSlots()
  }
  if(!user.name)auth(false,save);else save()
 }
}
const msg=t('Mesajlar','Messages')
async function dashboard(){
 const box=$('#randevularim')
 if(!box)return
 $('#randevu').hidden=!!user.role
 if(!user.name){
  box.innerHTML=`<h2>${t('Randevularım','My visits')}</h2><button class="pill">${signin} ↗</button>`
  box.querySelector('button').onclick=()=>auth();return
 }
 state=await api('panel')
 if(user.role==='admin')return adminView(box)
 const staff=!!user.role
 if(staff){
  $$('.profile').forEach(b=>b.href='#randevularim')
  $$('.bio b').forEach(b=>b.textContent=t('Takvim ↗','Schedule ↗'))
 }
 box.innerHTML=`<small>${staff?t('DOKTOR PANELİ','DOCTOR DASHBOARD'):t('HASTA PANELİ','PATIENT DASHBOARD')}　 /　 ${staff?nameOf(user.name):esc(user.name)}</small>
 <div class="row"><h2>${staff?t('Görüşmeler','Visits'):t('Randevularım','My visits')}</h2><button id="logout" class="under">${t('Çıkış','Sign out')}</button></div>
 <div class="filters"><button aria-pressed="true">${t('Tümü','All')}</button><button>${t('Takip takvimi','Follow-up calendar')}</button><button>${msg}</button><button>↻ ${t('Yenile','Refresh')}</button></div>
 <div id="daily"></div><div id="visits"></div>`
 $('#logout').onclick=async()=>{await api('logout');location.replace('index.html')}
 const tabs=$$('#randevularim .filters button')
 tabs[2].onclick=()=>chat();tabs[3].onclick=dashboard
 function render(only){
  tabs.slice(0,2).forEach((b,i)=>b.setAttribute('aria-pressed',Number(only)===i))
  dailySummary();liveBoard()
  const visits=state.visits.filter(v=>!only||v.kind==='follow')
  $('#month')?.remove()
  if(only) monthGrid(visits.filter(v=>v.status==='active'))
  $('#visits').innerHTML=visits.map(v=>{
   const active=v.status==='active'
   const action=(a,s)=>`<button data-id="${v.id}" data-action="${a}">${s}</button>`
   return `<article><div><small>${v.kind==='follow'?follow:t('Görüşme','Consultation')} · ${active?t('Planlandı','Scheduled'):v.status==='done'?t('Tamamlandı','Completed'):t('İptal edildi','Cancelled')}</small>
   <h3>${dateText(v.slot)} · ${v.slot.slice(11)}</h3>${staff?esc(v.patient):nameOf(v.doctor)} · ${label(docs.find(d=>d.id===v.doctor).dep)}</div>
   <div class="actions">${visitActions(v)}${active?action('move',change)+action('cancel',cancel):''}${staff&&active?action('done',t('Tamamla','Complete')):''}${staff&&v.status!=='cancelled'?action('follow',t('Kontrol planla','Schedule follow-up')):''}${action('chat',msg)}</div></article>`
  }).join('')||`<p>${only?t('Doktorunuzun planladığı kontroller burada görünür.','Your doctor’s scheduled follow-ups will appear here.'):t('Henüz randevu yok.','No appointments yet.')}</p>`
  $$('#visits button').forEach(b=>b.onclick=()=>manage(b.dataset.action,state.visits.find(v=>v.id===+b.dataset.id)))
 }
 tabs[0].onclick=()=>render(false);tabs[1].onclick=()=>render(true);render(false)
}
async function manage(a,v){
 if(['pass','call','care','queue','remind'].includes(a))return smartAction(a,v)
 if(a==='chat')return chat(user.role?v.patient:v.doctor)
 const pick=a==='move'||a==='follow'
 show(`<h2>${a==='cancel'?t('Randevu iptal edilsin mi?','Cancel visit?'):a==='done'?t('Görüşme bitti mi?','Complete visit?'):a==='follow'?follow:change}</h2>
 <p>${nameOf(v.doctor)} · ${dateText(v.slot)} · ${v.slot.slice(11)}</p>
 <form id="edit"><div id="picker"></div><button class="pill">${t('Onayla','Confirm')} →</button></form>`)
 if(pick)await calendar($('#picker'),v.doctor,v.patient,$('#edit button'))
 $('#edit').onsubmit=async e=>{
  e.preventDefault()
  try{await api(a,{id:v.id,slot:new FormData(e.target).get('slot')});modal.close();await dashboard();await refreshSlots();notify(t('Takvim güncellendi.','Calendar updated.'))}
  catch(err){modal.querySelector('[role=alert]').textContent=err.message}
 }
}
const support=$('#support')
$('#help').ariaLabel=t('Destek','Support')
$('#help').onclick=()=>{if(support.hidden)help();else{support.hidden=true;$('#help').setAttribute('aria-expanded',false)}}
let poll
async function chat(person){
 clearInterval(poll)
 support.hidden=false
 const staff=user.role
 $('#help').setAttribute('aria-expanded',true)
 const load=async()=>{state=await api('panel')}
 await load()
 const options=staff?[...new Set([...state.messages,...state.visits].map(v=>v.patient))]:docs.map(d=>d.id)
 support.innerHTML=`<small>${t('DOĞRUDAN MESAJ · DEMO','DIRECT MESSAGES · DEMO')}</small><p>${t('Yanıt için diğer hesabın çevrimiçi olması gerekir. Sağlık verisi yazmayın.','Replies require the other account to be active. Do not share health data.')}</p>
 ${options.length?`<select aria-label="${t('Alıcı','Recipient')}">${options.map(id=>`<option value="${esc(id)}">${staff?esc(id):nameOf(id)}</option>`).join('')}</select><div id="thread" role="log"></div>
 <form><input required maxlength="500" aria-label="${msg}" placeholder="${t('Mesaj yazın','Write a message')}"><button class="pill">${t('Gönder','Send')}</button></form>`:t('Henüz görüşme yok.','No conversations yet.')}`
 if(!options.length){
  poll=setInterval(async()=>{
   if(support.hidden||!support.querySelector('small')||support.querySelector('#answer'))return clearInterval(poll)
   await load()
   if(state.messages.length||state.visits.length)chat()
  },4000)
  return
 }
 const sel=support.querySelector('select'),thread=$('#thread')
 if(person)sel.value=person
 function draw(){
  const html=state.messages.filter(m=>(staff?m.patient:m.doctor)===sel.value).map(m=>`<p class="${m.sender===user.name?'mine':''}">${esc(m.body)}</p>`).join('')
  if(thread.innerHTML!==html){thread.innerHTML=html;thread.scrollTop=thread.scrollHeight}
 }
 sel.onchange=draw;draw()
 support.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const input=e.target.querySelector('input')
  await api('message',{[staff?'patient':'doctor']:sel.value,body:input.value});input.value='';await load();draw()
 }
 poll=setInterval(async()=>{if(support.hidden||!thread.isConnected)return clearInterval(poll);await load()
  if(staff&&state.messages.some(m=>!options.includes(m.patient))){
    for(const m of state.messages)if(!options.includes(m.patient)){
     options.push(m.patient);sel.add(new Option(m.patient,m.patient))
    }
  }
  draw()},3500)
}
async function boot(){
 document.documentElement.lang=en?'en':'tr'
 main.tabIndex=-1
 document.body.insertAdjacentHTML('afterbegin',`<a class="skip-link" href="#main">${t('İçeriğe geç','Skip to content')}</a>`)
 $('.skip-link').onclick=event=>{event.preventDefault();main.focus();main.scrollIntoView()}
 if(en&&contactPage)document.title='Nova Klinik | Contact'
 else if(en&&missingPage)document.title='Nova Klinik | Page not found'
 else if(en&&smartPage)document.title='Nova Klinik | Digital clinic'
 else if(en)document.title='Nova Klinik | '+(facePage?'3D facial aesthetics':'Facial aesthetics & appointments')
 deps=await fetch('clinic.json').then(r=>r.json())
 docs=deps.flatMap(dep=>dep.doctors.map(d=>({...d,dep}))).map((d,i)=>({...d,i}))
 try{user=await api('me')}catch(err){fail(err)}
 header()
 initSmart()
 if(contactPage||missingPage)return secondaryPage()
 if(smartPage)return clinicTour()
 if(facePage) return journey()
 landing();booking();comparison()
 const observer=new IntersectionObserver(entries=>{
  if(!entries.some(entry=>entry.isIntersecting))return
  observer.disconnect()
  panorama()
 },{rootMargin:'220px'})
 observer.observe($('#tur'))
 await dashboard()
 if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})
}
addEventListener('DOMContentLoaded',boot)
function monthGrid(events){
 const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'})
 const start=events.find(e=>e.slot>=today)?.slot.slice(0,10)||today
 let date=new Date(start.slice(0,7)+'-01T12:00')
 const el=document.createElement('div')
 el.id='month';$('#visits').before(el)
 function paint(){
  const y=date.getFullYear(),m=date.getMonth(),offset=(date.getDay()+6)%7
  const count=new Date(y,m+1,0).getDate()
  const title=date.toLocaleDateString(en?'en-GB':'tr-TR',{month:'long',year:'numeric'})
  const days=t('Pt Sa Ça Pe Cu Ct Pa','Mo Tu We Th Fr Sa Su').split(' ')
  el.innerHTML=`<div class="row"><button aria-label="${t('Önceki ay','Previous month')}">←</button><h3>${title}</h3><button aria-label="${t('Sonraki ay','Next month')}">→</button></div>
  <div class="days">${days.map(d=>'<small>'+d+'</small>').join('')}${'<span></span>'.repeat(offset)}${Array.from({length:count},(_,i)=>{
   const key=[y,String(m+1).padStart(2,'0'),String(i+1).padStart(2,'0')].join('-')
   const visits=events.filter(e=>e.slot.startsWith(key))
   return visits.length?`<button data-day="${key}">${i+1}</button>`:`<span class="${key===today?'today':''}">${i+1}</span>`
  }).join('')}</div><p aria-live="polite">${t('İşaretli günler planlanan kontrolleri gösterir.','Highlighted dates show scheduled follow-ups.')}</p>`
  el.querySelectorAll('.row button').forEach((b,i)=>b.onclick=()=>{date.setMonth(m+(i?1:-1));paint()})
  el.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{
   el.querySelector('p').textContent=dateText(b.dataset.day)+' · '+events.filter(e=>e.slot.startsWith(b.dataset.day)).map(e=>e.slot.slice(11)+' '+(user.role?e.patient:nameOf(e.doctor))).join(' / ')
  })
 }
 paint()
}
