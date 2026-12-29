# Nova Klinik

Türkçe ve İngilizce yüz estetiği kliniği eğitim demosu. Yalnızca örnek hesaplar kullanın. Gerçek hastalar ve tıbbi kararlar için tasarlanmamıştır.

[Canlı site](https://nova-klinik.onrender.com/)

## Başlatma

Python 3.10 veya daha yeni bir sürüm ve Europe/Istanbul saat dilimi verileri gerekir. macOS'ta proje klasöründen aşağıdaki komutu çalıştırın.

```sh
npm ci
sh build.sh
python3 server.py
```

Tarayıcıdan [yerel siteyi](http://127.0.0.1:49218/) açın. Sunucuyu kapatmak için Ctrl+C kullanın. Dosyayı doğrudan açmak ya da yalnızca statik dosya sunucusu kullanmak hesap ve randevu işlevlerini çalıştırmaz. PORT ortam değişkeniyle bağlantı noktası değiştirilebilir.

## Örnek sunum

1. **Kendini keşfet** ile yüzü sürükleyin, kaydırın veya bölge seçin. Doktor adına dokunarak dolu gelen formdan bir gün ve saat seçin.
2. **Randevuyu onayla** ile giriş yapın veya **Yeni hasta hesabı oluştur** üzerinden örnek hesap açın. Panelden randevuyu düzenleyin.
3. Farklı tarayıcı profili veya gizli pencerede aynı adresi açın. Sunucunun başlangıçta yazdığı doktorlar.txt dosyasından seçilen doktorun kullanıcı adı ve parolasını alın. Örnek olarak Dr. Elif Arın için kullanıcı adı elif-arin. Dosyayı paylaşmayın.
4. Doktor panelinde görüşmeyi tamamlayıp kontrol planlayın. Hasta panelinde Yenile ve Takip takvimi seçeneklerini kullanın. Mesajlar iki tarafın konuşma ekranında birkaç saniyede bir güncellenir. AYA, branş ve ziyaret sorularına kural tabanlı yanıt verir.
5. Uygunluk İstanbul saatine göre 30 günlük pencerede hesaplanır. Sunucuda saklanan görüşmeler ve kontroller takvimi paylaşır. Eski tarayıcı demosundaki randevular hesaplara otomatik aktarılmaz.

Veriler proje klasörünün iki üst dizinindeki work/clinic-data klasöründe tutulur. Alternatif konum için CLINIC_HOME ortam değişkenini ayarlayın. Veritabanı, doktor erişim dosyası ve oturum bilgilerini dağıtmayın. Gerçek kullanım öncesinde güvenlik, veri koruma, erişim denetimleri ve işletim süreçleri ayrıca değerlendirilmelidir.

## Test

```sh
python3 -m unittest -v
```

Test geçici bir veritabanında çalışır.

## Tasarım ve kaynaklar

Tasarım referansı ve gerçek farklar [TASARIM.md](TASARIM.md) dosyasında belgelenmiştir. Grafik Animasyon 1 dersi alınmadığı için UI Fry’ın [Dental Medical Website Kit](https://www.figma.com/design/YYEnVzMzvqBqlMKor53CCv/Dental-Medical-Website-Kit--Community-?node-id=201-4784) dosyası referans alınmıştır.

Ana video ve portre mevcut projeden alındı. Doktorlar kurgusaldır. Ekip portreleri ve 360° resepsiyon görseli OpenAI ImageGen ile üretildi. Profil karşılaştırması için aynı kadını iki farklı burun konturuyla gösteren temsili görseller OpenAI ImageGen ile üretildi. Tıbbi sonuç simülasyonu yapılmaz.

3D kadın modeli [Mint Young Woman Head](https://mint.gg/free-3d-models/young-woman-head) kaynağından CC0 kapsamında alınmıştır. GLB geometrisi bust.json dosyasına, renk ve normal dokuları albedo.jpg ile normal.jpg dosyalarına aktarıldı. Ana videodan alınan portre referansıyla ImageGen kullanılarak hazırlanan ön ve yan yüz dokuları (portrait-detail.jpg, portrait-side.jpg) 3D modele yansıtılır. Bu çalışma gerçek bir yüz taraması değildir. WebGL desteklenmezse temsili profil ve yatay panorama kullanılır.

Etkileşim referansları [Crisalix](https://www.crisalix.com/en), [RealSelf](https://www.realself.com/photos) ve [Cleveland Clinic MyChart](https://my.clevelandclinic.org/resources/mychart-appointment-and-scheduling-troubleshooting).

## Nova Klinik sunum rotası

1. [Dijital Klinik](http://127.0.0.1:49218/klinik.html) ekranında 3D katı döndürün. 01, 02 ve 03 noktalarına tıklayın. WebGL 2 desteği yoksa sanal tur bağlantısını kullanın.
2. **Aynayı aç → Yüzü tara** ile örnek portreyi tarayın. Tek yüz içeren başka bir fotoğraf veya izin verilen kamera da kullanılabilir. Burun, dudak, çene veya elmacığı seçin. Kaydırıcıyı hareket ettirin ve **Orijinali göster** ile karşılaştırın. Ayna dosyayı sunucuya göndermez. Yüzün eni ve boyu, ağız genişliği ve dış göz köşeleri ile burun ucu arasındaki mesafeler piksel cinsinden ölçülüp oranlanır. Poz ve perspektif sonucu değiştirir. Görüntüdeki yerel deformasyonlar estetik işlem sonucu öngörmez.
3. **AYA → Burun estetiği → İlk uygun görüşme** seçin. Doktor ve saat doldurulur. Onay verip kurgusal bir hasta hesabı açın. AYA kurallarla çalışır. Tanı koymaz ve kendiliğinden randevu oluşturmaz.
4. Hasta panelinde **Hasta kartı → QR indir** ile kodu kaydedin. Sunucu verileri varsayılan olarak proje klasörünün iki üstündeki work/clinic-data içindedir. Buradaki yonetici.txt yönetici, doktorlar.txt hekim girişlerini içerir. Bunlar ilk çalıştırmada oluşturulur. Paylaşmayın. Her eşzamanlı rol için farklı tarayıcı profili kullanın.
5. Yönetici hesabıyla **QR ile giriş** üzerinden kodun görselini yükleyin veya kamerayla okutun. Tek ekranda sunum için hastanın **Girişi canlandır** düğmesi de aynı sıraya ekler. Yalnızca bir yöntem kullanın. Kod tek kullanımlıktır. Saat değişikliği girişi sıfırlar. Yönetici panelinde randevu tarihini seçerek yoğunluğu, boş saatleri ve kontrol planı bekleyen kişi sayılarını gösterin.
6. Gelecek günlere ait randevular o günün sırasını canlandırır. Aynı tarih ve doktor için giriş sırası kullanılır. Bekleme tahmini kişi başına 30 dakikadır. Doktor **Odaya çağır** dediğinde hastanın açık kartı birkaç saniye içinde güncellenir. **Tamamla** ile sıradaki kişiye geçilir.
7. Doktor tamamlanmış görüşmeden **Bakım planı** ile tarihli görev ekler. **Kontrol planla** ile yeni kontrol oluşturur. Hasta **İyileşme günlüğü** üzerinden görevi işaretler, doktoruna yazabilir ve günlük örnek fotoğraf kaydedebilir. Günlük fotoğrafları yerel SQLite veritabanında şifrelenmeden saklanır. Hastaya özel görüntüleme ve silme sunulur. Yalnızca temsili görseller ekleyin.
8. Site görünürken giriş yapan hastaya son 24 saat ve son 1 saat içinde yaklaşan görüşme bildirimi gösterilir. **Takvime ekle** ile iki alarm içeren ICS dosyasını takvim uygulamasına aktarabilirsiniz. İptal veya değişiklik halinde dış takvimdeki kaydı elle güncelleyin. SMS, e-posta ve arka plan bildirimi bağlı değildir.

## Yerel bileşenler ve test

Teslim paketinde tarayıcı bileşenleri assets içinde hazırdır. GitHub kopyasında npm ve build.sh ile oluşturulur. Geliştirme sırasında bağımlılıkları yeniden paketlemek için proje dizininde `npm ci` ve `sh build.sh` kullanılır. Three.js sahnesinin kaynağı rooms.js, QR kod bileşenlerinin kaynağı vendor.js dosyasıdır. Paket sürümleri package-lock.json içinde sabitlenmiştir. Three.js, qrcode, dijkstrajs ve jsQR lisansları assets/vendor-LICENSE.txt içindedir. MediaPipe Tasks Vision, WebAssembly ve [Face Landmarker float16 modelinin 1. sürümü](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task) yerel çalışır. MediaPipe lisansı assets/MediaPipe-LICENSE.txt içindedir.

`python3 -m unittest -v` geçici veritabanlarında rezervasyon çakışmalarını, rol sınırlarını, tek kullanımlık kodları, sıra geçişlerini, görevleri ve günlük fotoğrafı erişimini denetler. Bu sistem yalnızca eğitim demosudur. Gerçek hasta bilgisiyle kullanmayın.

## Nova deneyimi

- Ana sayfadaki **Nova deneyimini başlat** düğmesi giriş gerektirmez. Örnek Deniz A. portresi üzerinde yerel yüz taraması yapılır. Saati seçin, örnek kartın QR kodunu okutun, canlı sıra ve doktor çağrısı adımlarını geçip üç örnek görevi tamamlayın. Sunumda saatler ve yoğunluk kurgusaldır. Örnek QR, yönetici panelinde geçmez. Bu akış veritabanına yazmaz.
- **Nova Vision** kamera önizlemesinde yüz işaretlerini takip eder. Fotoğraf çekince analiz sabitlenir. Bölgeyi seçin, ayarı değiştirin ve **Karşılaştır** ile çizgiyi sürükleyin. **Raporu indir** ile portre içermeyen, çevrimdışı açılıp yazdırılabilen HTML raporu alın. Yüz analizi yapıldığı bilgisi açık hasta hesabı için o sekmenin oturumunda tutulur. Model görüntüden derinlik tahmini yapar.
- **Nova ID** hesabın hasta numarasını gösterir. Kod randevuya özeldir. Kodu yenilemek önceki QR görselini geçersiz kılar. **Nova Live** ekranında doluluk, seçilen günün iptal edilmemiş randevularının tüm hekimlerin planlı saatlerine oranıdır. Işıklı güzergâh temsili katın sol veya sağ kanadına yönlendirir. Oda numarası hekime göre değişir.
- **Nova Care** panelinde doktor, tamamlanan ilk görüşmenin bakım planından işlem ve değerlendirme aşamalarını ayrıca işaretler. Hasta iki ayrı tarihe örnek fotoğraf ekledikten sonra **İki günü karşılaştır** seçeneğini kullanabilir. Görev yüzdesi tamamlanma oranıdır, tıbbi iyileşme puanı değildir.
- **AYA** için “Burun için ilk boş saat”, “Sıram” veya “Randevumu hatırlat” ifadelerini deneyin. Sesli komutlar tarayıcının konuşma tanımasına, sesli yanıtlar yüklü konuşma seslerine bağlıdır. Tarayıcı ses tanıma için ağ hizmeti kullanabilir. Mikrofon isteğe bağlıdır. Gerçek sağlık bilgisi kullanmayın.


## Teknolojiler ve yayımlama

HTML5, CSS, JavaScript, Python, SQLite, Three.js ve MediaPipe kullanılır. Türkçe ve İngilizce sayfalar aynı navigasyonla çalışır. Mobilde ilk yüklemede 3D sahnelerin hafif önizlemeleri gösterilir. 3D düğmeleri gerçek modelleri açar. İletişim formu yerel olarak doğrulanır ve ekranda onay gösterir.

Render Python Web Service için build komutu `npm ci && sh build.sh`, başlangıç komutu `python3 server.py` ve sağlık yolu `/healthz` değeridir. Render adresi `RENDER_EXTERNAL_URL` üzerinden alınır. Ücretsiz yayında geçici SQLite kullanılır. Sunucu yeniden başladığında örnek hesap ve randevular sıfırlanabilir. Canlı sitede de yalnızca kurgusal mesajlar ve temsili fotoğraflar kullanın. Nova Deneyimi örnek bakım sürecini hesap açmadan gösterir.
