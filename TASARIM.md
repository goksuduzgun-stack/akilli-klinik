# Nova Klinik tasarım rehberi

## Referans

Grafik Animasyon 1 dersi alınmadığı için UI Fry’ın Figma Community’de yayımladığı [Dental Medical Website Kit](https://www.figma.com/design/YYEnVzMzvqBqlMKor53CCv/Dental-Medical-Website-Kit--Community-?node-id=201-4784) dosyası karşılaştırma kaynağı olarak seçildi. Dosyanın dört sayfası (`Welcome`, `Style Guide`, `Wireframe & Design`, `UIFry Assets & License`) incelendi.

Kaynakta ayrı bir **açık hamburger menü** veya **mobil hizmet detayı** karesi bulunmamaktadır; bu iki mobil ekran aynı tasarım dili üzerinden **Nova Klinik uyarlaması** olarak hazırlanmıştır.

| Referans ekranı (`Wireframe & Design`) | Nova Klinik’teki uygulama |
| --- | --- |
| `Home - Desktop` / `Desktop - Mobile Shell` | Kaydırmalı video açılışı, belirgin randevu çağrısı, hekimler, öncesi/sonrası, 360° tur ve randevu |
| `Service - Desktop` / `Mobile Shell` | Branş seçici, isteğe bağlı 3D yüz modeli ve hekim yönlendirmesi |
| `Service - Desktop` (Request Appointment) | Dijital Klinik sayfasında görüşme öncesi, klinik içi ve sonrası akışı |
| `Contact - Desktop` / `Contact - Mobile Shell` | Masaüstünde 12 kolonlu bilgi/form ayrımı, mobilde tek sütunlu örnek iletişim formu |
| *(Kaynakta yok — Nova Klinik uyarlaması)* | Mobilde açılır hamburger menü (Escape ile kapanır) ve seçili branş detay ekranı |

## Renk, tipografi ve gerçek farklar

| Özellik | UI Fry · Style Guide | Nova Klinik · Uygulama (`style.css`) |
| --- | --- | --- |
| Koyu ana metin | `#011632` (Dark Blue Design) | `#132943` (`--ink`) |
| Vurgu mavisi | `#1376F8` / `#25B4F8` | `#284e79` (`--blue`) |
| Açık yüzey / kart zemini | `#E6F6FE` / `#FFFFFF` | `#e7eff6` (`--mist`) / `#fafbfc` |
| Gövde metin rengi | `#3C4959` | `#52657a` |
| Durum renkleri | Başarı `#17BF28`, Uyarı `#EC942C`, Hata `#E52323` | Ayırıcı `#cdd9e2`, form hatası `#8d2332` |
| Başlık / gövde fontu | `General Sans` (400/600), `Archivo` | `Georgia, serif` / `"Avenir Next", Arial, sans-serif` (16 px, satır 1.55) |
| Köşe yarıçapı | Yumuşak kart ve düğmeler | Kart `18px`, panel `24px`, form `12px`, birincil düğme `50px` |
| Bölüm sırası | Kahraman → hizmet kartları → hekim/yorum → SSS/iletişim | Video açılışı → hekimler → öncesi/sonrası → 360° tur → randevu → hasta paneli |

## Arayüz davranışları

- Renk, font, boşluk ve köşe yarıçapları `style.css` dosyasının `:root` değişkenlerinde tek yerde tanımlıdır.
- İletişim formu masaüstünde 12 kolonlu ızgaraya oturur; daha dar ekranlarda açıklama ve form alt alta gelir.
- Klavye odağı belirgin halka (`:focus-visible`) ile gösterilir. Butonlar normal, hover, focus ve disabled durumlarını destekler.
- Hareket azaltma (`prefers-reduced-motion: reduce`) açıkken geçiş ve animasyonlar durur; açılış başlığı ve çağrı düğmesi görünür kalır.
- Mobilde 3D yüz ve sanal tur ilk yüklemede hafif önizleme gösterir; kullanıcı düğmeye bastığında 3D sahneler yüklenir.
