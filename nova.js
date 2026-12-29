'use strict'
const visionUrl='klinik.html#ayna'
const startDemo=t('Nova deneyimini başlat','Start the Nova experience')
const freeScan=t('Ücretsiz yüz analizi başlat','Start free face analysis')
const demoButton=()=>`<button class="startNova" onclick="novaDemo()">▷　${startDemo}</button>`
const titles=t('İlk görüşme|Yüz analizi|İşlem|İyileşme takibi|Kontrol randevusu|Süreç değerlendirmesi','First visit|Face scan|Procedure|Recovery|Follow-up|Review').split('|')
function novaLanding(){
 const head=$('.headline')
 const chapters=[
 [t('Estetiğin geleceği,','The future of aesthetics,'),t('size özel.','made for you.'),'NOVA KLİNİK　 /　 İSTANBUL'],
 [t('Her yüz','Every face'),t('benzersizdir.','is unique.'),'NOVA VISION',t('Akıllı yüz analiziyle sizi keşfediyoruz.','Discover your features with digital face analysis.')],
 [t('İlk analizden','From the first scan'),t('iyileşmeye.','to recovery.'),'NOVA CARE',t('Her adımda size özel bir dijital deneyim.','A personal digital experience at every step.')]]
 head.innerHTML=chapters.map(([first,last,tag,sub],i)=>`<div class="chapter" ${i?'inert':''}><small>${tag}</small><${i?'h2':'h1'}>${first}<br><em>${last}</em></${i?'h2':'h1'}>${sub?'<p>'+sub+'</p>':''}<div class="filmActions">${link(visionUrl,i===2?freeScan:t('Yüz analizi','Face analysis'))}${i===2?link('#randevu',book):demoButton()}</div></div>`).join('')
 filmStage(0)
 $('#video-story').insertAdjacentHTML('afterend',`<section id="novaHub"><div><small>NOVA　 /　 ${t('DİJİTAL KLİNİK','DIGITAL CLINIC')}</small><h2>${t('Tek bir kimlik.<br><em>Her adımınızda.</em>','One identity.<br><em>At every step.</em>')}</h2><p>${t('Nova ID ile giriş yapın, sıranızı izleyin ve doktorunuzun hazırladığı bakım planına ulaşın.','Check in with Nova ID, follow your queue and open your personal care plan.')}</p>${demoButton()}</div><div id="showID"></div><div class="directory">${[['Vision',t('Yüz analizi','Face scan'),visionUrl],['ID',cardLabel,'#randevularim'],['Live',t('Giriş ve sıra','Check-in & queue'),'klinik.html?stage=2'],['Care',careLabel,'klinik.html?stage=3']].map(([name,text,url])=>`<a href="${url}"><strong>Nova ${name} ↗</strong>${text}</a>`).join('')}</div></section>`)
 mountID($('#showID'),{doctor:docs[0].id,slot:todayTR()+'T14:30'},true)
}
function filmStage(progress){
 const stage=Math.min(2,Math.floor(progress*3))
 const box=$('#video-story')
 if(box.dataset.chapter===String(stage))return
 box.dataset.chapter=stage
 $$('.chapter').forEach((el,i)=>{el.inert=i!==stage;el.classList.toggle('active',i===stage)})
}
function mountID(root,v,sample=false,qr=''){
 const identity=sample?'NV-000028':user.identity
 const owner=sample?'Deniz A.':user.name
 const status=v?.called?t('Odaya çağrıldınız','Called in'):v?.position?t('Giriş yapıldı','Checked in'):v?t('Planlandı','Scheduled'):t('Randevu yok','No visit')
 const last=sample?null:state.visits.filter(x=>x.status==='done'&&x.tasks).at(-1)
 root.innerHTML=`<div class="novaID"><div class="row"><strong>✳ Nova ID</strong><small>${sample?t('ÖRNEK','SAMPLE'):esc(identity)}</small></div>
 <div class="idBody"><div><h3>${esc(owner)}</h3><small>${sample?identity:status}</small>
 <div>${v?nameOf(v.doctor)+'<br>'+when(v):t('Görüşme planlayın','Plan your visit')}</div></div>
 ${qr?`<img src="${qr}" alt="${t('Randevu QR kodu','Appointment QR code')}">`:'<i>✳</i>'}</div>
 <div class="row idBase"><span>${v?t('Oda ','Room ')+roomOf(v):'Nova Klinik'}</span><span>${sample?status:last?'Nova Care · '+last.checked+'/'+last.tasks:t('Bakım planı yok','No care plan')}</span></div></div>`
 const card=root.firstElementChild
 card.onpointermove=e=>{
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
  const r=root.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
  card.style.transform='perspective(850px) rotateY('+((x-.5)*15)+'deg) rotateX('+((.5-y)*12)+'deg)'
  card.style.setProperty('--shine',x*100+'%')
 }
 card.onpointerleave=()=>{card.style.transform='';card.style.removeProperty('--shine')}
}
function patientOverview(active,next,completed){
 const v=active.find(x=>x.position)||next||active[0]
 const latest=completed.filter(x=>x.kind==='book').at(-1)
 const check=latest&&state.visits.find(x=>x.doctor===latest.doctor&&x.slot>latest.slot&&x.kind==='follow'&&x.status!=='cancelled')
 const steps=[latest?true:v?t('Planlandı','Scheduled'):false,sessionStorage['vision-'+user.name]==='1',!!latest?.procedure,!!latest?.tasks&&latest.tasks===latest.checked,check?.status==='done'?true:check?t('Planlandı','Scheduled'):false,!!latest?.reviewed]
 $('#daily').innerHTML=`<div class="overviewGrid"><div><div id="myID"></div><button class="pill" id="idAction">${v?v.position?'Nova Live →':t('QR kodunu aç','Show QR'):book} ↗</button></div>
 <div><small>NOVA CARE　 /　 ${t('KİŞİSEL SÜREÇ','YOUR JOURNEY')}</small>${timeline(steps)}
 <div class="choices"><a href="${visionUrl}">Nova Vision ↗</a>${latest?`<button id="careOpen">${careLabel} ↗</button>`:''}</div></div></div><p class="fine">${demo} ${t('Yüz analizi durumu bu sekmeye özeldir. Gelecek günlerin girişi simüle edilir.','Scan status is tab-specific. Future check-ins are simulated.')}</p>`
 mountID($('#myID'),v)
 $('#idAction').onclick=()=>v?smartAction(v.position?'queue':'pass',v):location.assign('#randevu')
 if(latest)$('#careOpen').onclick=()=>journal(latest)
}
function timeline(steps){
 return '<ol class="novaLine">'+titles.map((s,i)=>`<li class="${steps[i]===true?'reached':''}"><i>${steps[i]===true?'✓':'0'+(i+1)}</i>${s}${typeof steps[i]==='string'?' · '+steps[i]:''}</li>`).join('')+'</ol>'
}
let mapHandle
function closeMap(){mapHandle?.dispose();mapHandle=null}
modal.addEventListener('close',closeMap)
async function liveMap(el,v){
 closeMap()
 try{
  const {floorPlan}=await import('./assets/rooms.js')
  if(!el.isConnected||!modal.open)return
  mapHandle=floorPlan(el,()=>mapHandle?.(0.4),roomOf(v))
  drag(el.querySelector('canvas'),dx=>mapHandle?.(-dx*.009))
 }catch{el.hidden=true}
}
function liveMarkup(v){
 const ahead=v.position-1
 return `<small class="online">NOVA LIVE　 /　${t('KLİNİK AKTİF','CLINIC ACTIVE')}</small>
 <h2>${v.called?t('Sıra sizde','Come in'):t('Sıra','Position')+' '+v.position}</h2>
 <p>${nameOf(v.doctor)} · ${when(v)}</p><div class="stats">
 ${[[t('Önünüzde','Ahead'),ahead],[t('Tahmini süre','Est. wait'),v.called?'0':ahead*30+'–'+v.position*30+t(' dk',' min')],[t('Günlük doluluk','Daily bookings'),v.occupancy+'%']].map(([k,x])=>`<div>${k}<b>${x}</b></div>`).join('')}</div>
 <div class="route">${t('Danışma → 1. kat → ','Reception → Floor 1 → ')}${roomOf(v)<106?t('Sol','Left'):t('Sağ','Right')} → ${roomOf(v)}</div>
 <p>${v.called?t('Doktorunuz sizi çağırdı. Işıklı rotayı izleyin.','Follow the lit path to your doctor.'):t('Çağrınızı bekleyin. Süre kişi başı 30 dakika üzerinden hesaplanır.','Wait for your call. Estimate based on 30 minutes per person.')}</p>`
}
function careTools(v,tasks,days){
 const n=tasks.filter(r=>r.checked).length
 $('#tasks').insertAdjacentHTML('beforebegin',`<div class="meter"><span style="width:${tasks.length?100*n/tasks.length:0}%"></span></div><p>${tasks.length?Math.round(100*n/tasks.length)+'% '+t('görev tamamlandı','tasks done'):''}</p>`)
 if(user.role&&v.kind==='book'){
  $('#tasks').insertAdjacentHTML('beforebegin',`<div class="choices" id="milestones">${[t('İşlem tamamlandı','Procedure completed'),t('Süreç değerlendirildi','Review completed')].map((s,i)=>`<button aria-pressed="${!!v[i?'reviewed':'procedure']}">${s}</button>`).join('')}</div>`)
  $$('#milestones button').forEach((b,i)=>b.onclick=async()=>{
   await api('milestone',{id:v.id,key:i?'reviewed':'procedure'})
   await dashboard();journal(state.visits.find(x=>x.id===v.id))
  })
 }
 if(days.length<2)return
 const options=days.slice().reverse().map(day=>`<option value="${day}">${dateText(day)}</option>`).join('')
 $('#photos').insertAdjacentHTML('beforebegin',`<details id="compareDays"><summary>${t('İki günü karşılaştır','Compare dates')}</summary><div class="pairs">${[1,2].map(i=>`<div><select aria-label="${t('Gün','Day')} ${i}">${options}</select><img alt="${t('Karşılaştırma fotoğrafı','Comparison photo')} ${i}"></div>`).join('')}</div></details>`)
 const sels=$$('#compareDays select')
 sels[1].value=days[0]
 for(const s of sels)s.onchange=async()=>{
  const day=s.value,{photo}=await api('readPhoto',{id:v.id,day})
  if(s.value===day)s.nextElementSibling.src='data:image/jpeg;base64,'+photo
 }
 $('#compareDays').ontoggle=e=>{if(e.target.open)sels.forEach(s=>s.onchange())}
}
async function ayaPersonal(out){
 if(!user.name){out.innerHTML=link(home+'#randevularim',signin);return}
 const {visits}=await api('panel')
 const v=visits.find(x=>x.position)||visits.find(x=>x.status==='active'&&Date.parse(x.slot+':00+03:00')>=Date.now())
 if(!v){out.innerHTML=t('Yaklaşan görüşmeniz yok.','No upcoming visits.')+' '+link(home+'#randevu',book);return}
 out.innerHTML=`<b>${nameOf(v.doctor)}</b> · ${when(v)}<p>${t('Danışma → 1. kat → ','Reception → Floor 1 → ')}${roomOf(v)} · ${v.position?v.called?t('Sıra sizde','Come in'):t('Sıra ','Position ')+v.position:t('Giriş bekleniyor','Arrival pending')}</p><div class="choices"><button>${v.position?'Nova Live':'Nova ID'}</button><button>${t('Hatırlatıcı indir','Save reminder')}</button></div>`
 out.querySelector('button').onclick=()=>{support.hidden=true;smartAction(v.position?'queue':'pass',v)}
 out.querySelector('button:last-child').onclick=()=>downloadCalendar(v)
}
let recognition,voiceObserver
function voiceTools(out){
 recognition?.abort();voiceObserver?.disconnect()
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 const lang=en?'en-US':'tr-TR'
 const say=t('Yanıtı dinle','Read aloud')
 $('#voiceTools').innerHTML=`<button id="listen">${t('Sesli sor','Speak')}</button><button id="speak">${say}</button><button id="myAya">${t('Randevum ve sıram','My visit and queue')}</button><span id="voiceNote" role="status"></span>`
 if(user.role)$('#myAya').hidden=true
 $('#myAya').onclick=()=>ayaPersonal(out)
 const listen=$('#listen'),speak=$('#speak'),note=$('#voiceNote')
 if(!Speech){listen.disabled=true;note.textContent=t('Sesli komut bu tarayıcıda desteklenmiyor.','Voice input unavailable in this browser.')}
 else {
  note.textContent=t('Tarayıcı sesi çevrimiçi işleyebilir. Kişisel bilgi söylemeyin.','Browser may process audio online. Avoid personal data.')
  listen.onclick=()=>{
   window.speechSynthesis?.cancel()
   recognition=new Speech();recognition.lang=lang;recognition.interimResults=false
   recognition.onresult=e=>{
    if(!out.isConnected||support.hidden)return
    $('#ask input').value=e.results[0][0].transcript;$('#ask').requestSubmit()
   }
   recognition.onend=()=>{listen.disabled=false;listen.textContent=t('Sesli sor','Speak')}
   recognition.onerror=()=>{note.textContent=t('Ses alınamadı. Sorunuzu yazabilirsiniz.','No audio. Please type your question.')}
   listen.disabled=true;listen.textContent=t('Dinliyorum…','Listening…')
   recognition.start()
  }
 }
 speak.disabled=!window.speechSynthesis
 speak.onclick=()=>{
  if(speechSynthesis.speaking){speechSynthesis.cancel();speak.textContent=say;return}
  const line=new SpeechSynthesisUtterance(out.innerText||$('#support h3').innerText+' '+$('#support p').innerText)
  line.lang=lang;line.onend=()=>speak.textContent=say
  line.onerror=()=>{speak.textContent=say;note.textContent=t('Sesli okuma kullanılamıyor.','Speech unavailable.')}
  speak.textContent=t('Durdur','Stop');speechSynthesis.speak(line)
 }
 voiceObserver=new MutationObserver(()=>{
  if(!out.isConnected||support.hidden){recognition?.abort();window.speechSynthesis?.cancel();voiceObserver.disconnect()}
 })
 voiceObserver.observe(support,{childList:true,attributes:true,attributeFilter:['hidden']})
}
function novaDemo(){
 support.hidden=true
 const v={id:28,doctor:docs[0].id,slot:todayTR()+'T14:30',position:2,occupancy:42}
 const stages=t('Yüz analizi|Randevu|QR giriş|Canlı sıra|Doktor çağrısı|İyileşme takibi','Face scan|Appointment|QR arrival|Live queue|Doctor call|Recovery').split('|')
 const actions=t('Görüşme planla|Örnek saati onayla|QR kodunu okut|Doktor çağrısını canlandır|Görüşmeyi tamamla|Başa dön','Plan visit|Confirm sample time|Read QR code|Simulate doctor call|Complete visit|Restart').split('|')
 let step=0
 async function paintDemo(){
  v.called=step===4;v.position=step<3?0:v.called?1:2
  show(`<section id="walk"><small>NOVA　 /　 ${t('SUNUM MODU · ÖRNEK VERİ','DEMO MODE · SAMPLE DATA')}</small>
  <div class="walkRail">${stages.map((s,i)=>`<button ${i>step?'disabled':''} aria-current="${i===step}">0${i+1} ${s}</button>`).join('')}</div>
  <div class="walkGrid"><div id="illustration"></div><div id="walkText"><h2>${stages[step]}</h2><div id="lesson"></div>
  <button class="pill" id="advance">${actions[step]} →</button><p class="fine">${t('Örnek hasta Deniz A. · Hesabınıza kayıt yapılmaz.','Sample patient Deniz A. · No account changes.')}</p></div></div></section>`)
  const pic=$('#illustration'),lesson=$('#lesson'),go=$('#advance')
  $$('.walkRail button').forEach((b,i)=>b.onclick=()=>{step=i;paintDemo()})
  const activeTab=$('.walkRail [aria-current=true]');activeTab.parentElement.scrollLeft=activeTab.offsetLeft-activeTab.parentElement.offsetLeft-20
  go.onclick=()=>{step=(step+1)%6;paintDemo()}
  if(step===0){
   pic.innerHTML='<div class="scanDemo scanning"><img src="assets/portrait-detail.webp" loading="lazy" alt="Nova Vision için temsili portre"><canvas width="640" height="640"></canvas><div class="beam"></div></div>'
   lesson.textContent=t('Örnek portre taranıyor…','Scanning sample…')
   go.disabled=true
   try{
    const img=pic.querySelector('img'),canvas=pic.querySelector('canvas')
    await img.decode()
    detector??=faceModel()
    const model=await detector
    if(!pic.isConnected)return
    const pts=model.detect(img).faceLandmarks[0]
    const g=canvas.getContext('2d')
    g.lineWidth=.6;g.strokeStyle='#cfffffa1';g.beginPath()
    for(const {start,end} of edges){
     g.moveTo(pts[start].x*640,pts[start].y*640);g.lineTo(pts[end].x*640,pts[end].y*640)
    }
    g.stroke()
    const d=(a,b)=>Math.hypot(pts[a].x-pts[b].x,pts[a].y-pts[b].y)
    lesson.innerHTML=`<p>Nova Vision · ${pts.length} ${t('yüz noktası','landmarks')}</p><h3>${t('En / boy','Width / height')}　${(d(234,454)/d(10,152)).toFixed(2)}</h3><p>${t('Örnek hastamız burun bölgesini seçti. Ölçümler tanı amaçlı değildir.','Our sample patient selected the nose. Measurements are illustrative.')}</p>`
   }catch{lesson.textContent=t('Model açılamadı. Örnek görüşmeyle devam edin.','Model unavailable. Continue to sample booking.')}
   go.disabled=false
  }else if(step===1){
   pic.innerHTML='<div class="demoDoc"></div>'
   lesson.innerHTML=`<h3>${nameOf(v.doctor)}</h3><p>${label(deps[0])} · ${dateText(v.slot)}</p><div class="choices">${['10:00','14:30','16:00'].map(h=>`<button aria-pressed="${v.slot.endsWith(h)}">${h}</button>`).join('')}</div>`
   lesson.querySelectorAll('button').forEach(b=>b.onclick=()=>{v.slot=todayTR()+'T'+b.textContent;lesson.querySelectorAll('button').forEach(a=>a.setAttribute('aria-pressed',a===b))})
  }else if(step===2){
   go.disabled=true
   const {qr,decode}=await import('./assets/vendor.js')
   const example='NOVA-DEMO-'+v.slot
   const canvas=await qr.toCanvas(example,{width:256})
   mountID(pic,v,true,canvas.toDataURL())
   lesson.innerHTML=`<p>${t('Danışma rolünde örnek kartın QR kodunu okuyun. Bu kod klinik girişinde kullanılamaz.','Read the simulated pass at reception. It cannot check in a real visit.')}</p>`
   go.disabled=false;go.onclick=()=>{
    const {width,height}=canvas
    if(decode(canvas.getContext('2d').getImageData(0,0,width,height).data,width,height)?.data===example){step++;paintDemo()}
   }
  }else if(step<=4){
   pic.innerHTML='<div class="map3d"></div>'
   lesson.innerHTML=liveMarkup(v).replace(/<h2>.*?<\/h2>/,'')
   liveMap(pic.firstChild,v)
  }else{
   pic.innerHTML=timeline([true,true,true,false,false,false])
   lesson.innerHTML=`<p>Nova Care · ${t('Örnek görevleri tamamlayın.','Finish the sample tasks.')}</p><div class="choices">${t('Günlüğü aç|Kontrole katıl|Süreci değerlendir','Open diary|Attend review|Complete feedback').split('|').map((s,i)=>`<button aria-pressed="false" ${i?'disabled':''}>${s}</button>`).join('')}</div><p id="demoPct">0%</p>`
   const btns=lesson.querySelectorAll('button')
   btns.forEach((b,i)=>b.onclick=()=>{
    b.setAttribute('aria-pressed',true);b.disabled=true
    if(btns[i+1])btns[i+1].disabled=false
    pic.innerHTML=timeline(titles.map((_,j)=>j<=i+3));$('#demoPct').textContent=Math.round((i+1)*100/3)+'%'
   })
  }
 }
 paintDemo()
}
