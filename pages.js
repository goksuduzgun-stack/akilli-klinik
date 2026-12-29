'use strict'

function siteFooter(){
 return `<footer><a class="logo" href="/"><i aria-hidden="true">✳</i> Nova Klinik</a>
 <span>${t('Web Tasarımının Temelleri · Eğitim projesi','Web Design Fundamentals · Student project')}</span>
 <a href="/iletisim.html">${t('İletişim','Contact')}</a></footer>`
}

function secondaryPage(){
 if(!contactPage){
  main.innerHTML=`<section class="section missing"><small>404</small><h1>${t('Bu sayfa bulunamadı.','This page could not be found.')}</h1>
  <p>${t('Ana sayfadan devam edebilir veya klinik branşlarını inceleyebilirsiniz.','Continue from the home page or explore the clinic’s treatments.')}</p>
  <div class="page-actions">${link('/',t('Ana sayfa','Home'))}${link('/branslar.html',t('Branşlarımız','Treatments'))}</div></section>${siteFooter()}`
  return
 }
 main.innerHTML=`<section class="section contact-layout">
 <div><h1>${t('İletişim','Contact')}</h1><p>${t('Klinik ve dijital hizmetlerle ilgili bir örnek mesaj hazırlayın. Kişisel veya sağlık bilgisi girmeyin.','Prepare a sample message about the clinic or its digital services. Leave out personal and health details.')}</p>
 <p class="fine">${t('Bu eğitim formu, mesajınızı doğrulayıp ekranda onay gösterir.','This course demo validates your message and displays a confirmation.')}</p></div>
 <form id="contact-form" novalidate><h2>${t('Mesajınız','Your message')}</h2>
 <label for="contact-name">${t('Örnek ad','Sample name')}</label>
 <input id="contact-name" name="sampleName" required minlength="2" maxlength="60" placeholder="${t('Örn. Deniz','E.g. Deniz')}" aria-describedby="contact-name-error">
 <small class="field-error" id="contact-name-error"></small>
 <label for="contact-topic">${t('Konu','Topic')}</label>
 <select id="contact-topic" name="topic" required aria-describedby="contact-topic-error">
 <option value="">${t('Bir konu seçin','Choose a topic')}</option>
 <option value="booking">${t('Randevu','Appointments')}</option>
 <option value="services">${t('Dijital hizmetler','Digital services')}</option>
 <option value="general">${t('Genel bilgi','General information')}</option></select>
 <small class="field-error" id="contact-topic-error"></small>
 <label for="contact-message">${t('Mesaj','Message')}</label>
 <textarea id="contact-message" name="message" rows="5" required minlength="10" maxlength="500" aria-describedby="contact-message-error"></textarea>
 <small class="field-error" id="contact-message-error"></small>
 <button class="pill" type="submit">${t('Örnek mesajı gönder','Submit sample message')} ↗</button>
 <p role="status" id="contact-status"></p></form></section>${siteFooter()}`
 const form=$('#contact-form')
 const status=$('#contact-status')
 function checkField(field){
  const errors={
   'contact-name':t('En az 2 karakterli bir örnek ad yazın.','Enter a sample name of at least 2 characters.'),
   'contact-topic':t('Bir konu seçin.','Choose a topic.'),
   'contact-message':t('Mesaj 10–500 karakter arasında olmalı.','Enter a message with 10–500 characters.')
  }
  const valid=field.validity.valid&&field.value.trim().length>=Math.max(1,field.minLength??0)
  field.setAttribute('aria-invalid',String(!valid))
  document.getElementById(field.id+'-error').textContent=valid?'':errors[field.id]
  return valid
 }
 form.addEventListener('input',event=>{
  status.textContent=''
  if(event.target.hasAttribute('aria-invalid'))checkField(event.target)
 })
 form.addEventListener('submit',event=>{
  event.preventDefault()
  const invalid=[...form.querySelectorAll('input,select,textarea')].filter(field=>!checkField(field))
  if(invalid.length){
   status.textContent=t('İşaretli alanları kontrol edin.','Check the marked fields.')
   invalid[0].focus()
   return
  }
  form.reset()
  status.textContent=t('Örnek mesaj başarıyla gönderildi.','Sample message submitted successfully.')
 })
}
