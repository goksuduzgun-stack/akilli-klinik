# Akıllı Klinik

Türkçe ve İngilizce yüz estetiği kliniği eğitim demosu. Yalnızca örnek hesaplar kullanın. Gerçek hastalar, tıbbi kararlar veya internet üzerinden hizmet vermek için hazırlanmadı.

## Başlatma

Python 3.10 veya daha yeni bir sürüm ve Europe/Istanbul saat dilimi verileri gerekir. macOS'ta proje klasöründen aşağıdaki komutu çalıştırın.

```sh
python3 server.py
```

Tarayıcıdan [yerel siteyi](http://127.0.0.1:49218/) açın. Sunucuyu kapatmak için Ctrl+C kullanın. Dosyayı doğrudan açmak ya da yalnızca statik dosya sunucusu kullanmak hesap ve randevu işlevlerini çalıştırmaz. PORT ortam değişkeniyle bağlantı noktası değiştirilebilir.

## Örnek sunum

1. **Kendini keşfet** ile yüzü sürükleyin, kaydırın veya bölge seçin. Doktor adına dokunarak dolu gelen formdan bir gün ve saat seçin.
2. **Randevuyu onayla** ile giriş yapın veya **Yeni hasta hesabı oluştur** üzerinden örnek hesap açın. Panelden randevuyu düzenleyin.
3. Farklı tarayıcı profili veya gizli pencerede aynı adresi açın. Sunucunun başlangıçta yazdığı doktorlar.txt dosyasından seçilen doktorun kullanıcı adı ve parolasını alın. Örnek olarak Dr. Elif Arın için kullanıcı adı elif-arin. Dosyayı paylaşmayın.
4. Doktor panelinde görüşmeyi tamamlayıp kontrol planlayın. Hasta panelinde Yenile ve Takip takvimi seçeneklerini kullanın. Mesajlar iki tarafın konuşma ekranında birkaç saniyede bir güncellenir. Destek bölümü ayrıca üç hazır soruyu otomatik yanıtlar.
5. Uygunluk İstanbul saatine göre 30 günlük pencerede hesaplanır. Sunucuda saklanan görüşmeler ve kontroller takvimi paylaşır. Eski tarayıcı demosundaki randevular hesaplara otomatik aktarılmaz.

Veriler proje klasörünün iki üst dizinindeki work/clinic-data klasöründe tutulur. Alternatif konum için CLINIC_HOME ortam değişkenini ayarlayın. Veritabanı, doktor erişim dosyası ve oturum bilgilerini dağıtmayın. Gerçek kullanım öncesinde güvenlik, veri koruma, erişim denetimleri ve işletim süreçleri ayrıca değerlendirilmelidir.

## Test

```sh
python3 test_clinic.py
```

Test geçici bir veritabanında çalışır.

## Tasarım ve kaynaklar

Ana video ve portre mevcut projeden alındı. Doktorlar kurgusaldır. Ekip portreleri ve 360° resepsiyon görseli OpenAI ImageGen ile üretildi. Profil karşılaştırması için aynı kadını iki farklı burun konturuyla gösteren temsili görseller OpenAI ImageGen ile üretildi. Tıbbi sonuç simülasyonu yapılmaz.

3D kadın modeli [Mint Young Woman Head](https://mint.gg/free-3d-models/young-woman-head) kaynağından CC0 kapsamında alınmıştır. GLB geometrisi bust.json dosyasına, renk ve normal dokuları albedo.jpg ile normal.jpg dosyalarına aktarıldı. Ana videodan alınan portre referansıyla ImageGen kullanılarak hazırlanan ön ve yan yüz dokuları (portrait-detail.jpg, portrait-side.jpg) 3D modele yansıtılır. Bu çalışma gerçek bir yüz taraması değildir. WebGL desteklenmezse temsili profil ve yatay panorama kullanılır.

Etkileşim referansları [Crisalix](https://www.crisalix.com/en), [RealSelf](https://www.realself.com/photos) ve [Cleveland Clinic MyChart](https://my.clevelandclinic.org/resources/mychart-appointment-and-scheduling-troubleshooting).
