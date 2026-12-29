# Nova Klinik tasarım rehberi

## Referans

Grafik Animasyon 1 dersi alınmadığı için [Lokomax Studio’nun Dental Clinic Preview tasarımı](https://lokomax.com/lokomax-dental-clinic-website/) karşılaştırma kaynağı olarak seçildi. [Figma Final UI](https://www.figma.com/design/O6F7w8OGgivZFEY3IwXpz9/Dental-Clinic-Preview?node-id=506-6006) bölümündeki ana sayfa, hizmetler, randevu ve iletişim ekranları projedeki işlevlerle karşılaştırıldı. Video, etkileşimli yüz ve klinik turu Nova Klinik’e özgü uyarlamalardır.

| Referans ekranı | Nova Klinik’teki uygulama |
| --- | --- |
| Home | Video açılışı, görünür randevu bağlantısı, hekimler ve klinik hizmetleri |
| Service Overview ve Service Details | Branş seçici, 3D portre ve hekim yönlendirmesi |
| Appointment Booking | Branş, hekim, tarih ve saat seçimi, örnek hasta hesabıyla onay |
| Contact Page | Açıklama ve formun masaüstünde ayrılması, mobilde tek sütun |
 
## Arayüz değerleri

- Ana metin laciverti `#132943`, vurgu mavisi `#284e79`, açık yüzey rengi `#e7eff6` ve ayırıcı rengi `#cdd9e2`.
- Başlıklarda Georgia, gövde metninde Avenir Next ve Arial geri dönüşü. Temel yazı boyutu 16 px, gövde satır yüksekliği 1.55.
- Kart köşeleri 18 px, panel köşeleri 24 px ve form köşeleri 12 px. Renk, font ve ölçüler `style.css` dosyasının kök değişkenlerinde tanımlıdır.
- İletişim formu masaüstünde 12 kolonlu ızgaraya oturur. Daha dar ekranlarda açıklama ve form alt alta gelir.
- Klavye odağı belirgin halka ile gösterilir. Buton durumları hover, focus ve disabled stilleriyle ayrılır. Hareket azaltma tercihi dikkate alınır.
- Mobilde 3D yüz ve tur önce hafif önizleme gösterir. Kullanıcı 3D modeli açtığında çizim ve döndürme kontrolleri devreye girer.
