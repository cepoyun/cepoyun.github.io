# STRIKEBOUND MOBILE · SBM

[Tarayıcıda oyna](https://cepoyun.github.io/sbm/) · 0.8.0

Botlarla oynanan üç mod var. Frekans Hattı’nda dört kişilik takımınla sırayla yer değiştiren vericileri savun. Veri Tahliyesi’nde iki terminali ele geçirip kuzeyden çık. Son Sinyal’de daralan çemberde hayatta kal.

| Harita | Öne çıkan yerler |
| --- | --- |
| 01 · Sarp Ada | Radar ve kıyı rıhtımları |
| 02 · Kızıl Vadi | Köprü, maden ve su kulesi |
| 03 · Neon Merkez | Yağmurlu kavşak, metro ve pasaj |
| 04 · Kayıp Tapınak | Sunak, şelale ve taç kapı |
| 05 · Buz Limanı | Tersane, yük vinci ve silo |
| 06 · Safran | Meydan, çarşı ve kemer |
| 07 · Çam Sırtı | Kereste sahası, bıçkıhane ve gözetleme kulesi |
| 08 · Güneş Santrali | Alıcı kule, güneş panelleri ve trafo |

Operatör menüsünde Atlas, Rook, Onyx, Vega, Baron, Kaya, Flint, Ash ve Frost arasından seçim yapabilirsin. **3B Model** düğmesine basıp parmağınla sürükleyerek karakteri döndür. **Tam Boy** görünümünde karakteri döndürerek yürüyüşünü, koşusunu ve deparını karşılaştır. Seçimin görünüşü değiştirir. Her operatör aynı sağlık ve silah değerleriyle başlar. Frekans Hattı’nda sekiz farklı operatör sahaya çıkar. Yeniden doğan oyuncular aynı görünümü korur.

Yüzler ve başlıklar için dossier.jpg, kıyafet ve teçhizat için weave.jpg kullanılır. Uzakta daha az ayrıntılı modeller çizilir. Eski üç operatörün kayıt sırası korunur.

Karakter dururken yön değiştirince sırasıyla ayaklarını kaldırarak döner. Yürürken basan ayağın konumu kısa süreyle zemine sabitlenir. Depara kalkarken bir elle silahı taşır, diğer kolunu adımlarıyla birlikte sallar. Ateşe geçerken iki el yeniden kabzaya ve el kundağına yerleşir. Birinci şahıs görünümünde her silahın ağırlığı, nişan hareketi, kovan çıkışı ve şarjör animasyonu farklıdır.

Menüde silahı da üç boyutlu olarak döndürüp seçebilirsin. TPS ile operatörün omzundan bakarsın. Nişan alınca kamera silah hizasına geçer. FPS seçeneği birinci şahıs görüşünü korur. Maçta kamerayı duraklatma menüsündeki Ayarlar’dan ya da V ile değiştirebilirsin.

Dokunmatik çubuğu hafifçe iterek yürü. Tam ileri iterek koş, üst sınırını geçerek depar at. Koşucu düğmesiyle otomatik deparı aç. Durdurmak için tekrar dokun, çubuğu geri çek veya nişan al. Klavyede W tuşuna çift basarak otomatik deparı açabilir, S ile durdurabilir ve X tuşuna basılı tutarak yavaş yürüyebilirsin.

Ayarlar → Kendi adım sesin ile yürüyüş, koşu, iniş ve kayma sesini değiştirebilirsin. Başlangıç değeri %60. Sıfırda kendi hareket seslerin kapanır. Seçim aynı tarayıcıya kaydedilir.

Sağ tarafta sürükleyerek etrafına bak. Kayma ve zıplama düğmelerini kullan. Alçak sipere yaklaşırken zıplarsan uygun bir iniş alanı olduğunda üzerinden atlarsın. Klavye ile hareket için WASD, koşmak için Shift, kaymak için C ve zıplamak için boşluk tuşunu kullan. Q ile son dört saniyedeki hareketlerini tekrar eden bir kopya oluştur. G ile sis bombası at.

Sekiz haritanın her birinde duvar yüzlerinin yarısında küçük OA işaretleri var. Bazı tabelaların sağ kenarında ve ahşap kasalarda da aynı işaret yer alıyor. Konumları maçtan maça değişmiyor.

## Geliştirme

Node.js 22.12 veya üzeri ve zip komutu ile bu dizinde çalıştır.

```sh
npm ci
npm run build
npm test
```

Tarayıcı sürümü ve bağımsız çevrimdışı ZIP dosyası dist dizininde oluşur. GitHub Pages için dist içeriğini deponun kökündeki sbm dizinine kopyala. Eski yanki ve veyra bağlantıları bu dizine yönlendirir. Sürüm parametreleri index.tpl, theme.css, build.cjs ve test.cjs içinde eşleşmeli.

- arena.js sekiz ortamı, çarpışma sınırlarını ve hedef konumlarını üretir.
- footsteps.js içindeki 12 özgün bot sesi Sound ile üretildi. Tek tek kesilen, seviyesi dengelenen ve sıkıştırılan örnekleri sound.js zemine göre filtreler. Oyuncunun gerçek yer değiştirmesi, ayak temasları ve kamera salınımı aynı adım döngüsünü kullanır.
- engine.js, combat.js, mode.js ve traversal.js hareket, görüş ve maç kurallarını yönetir.
- soldiers.js ve weapon.js karakterleri ve ekipmanları modeller. shoulder.js operatör seçimini ve kamera geçişlerini yönetir.
- ui.js, lobby.js, hud.js ve control.js menüyü, bilgi ekranını ve dokunmatik kontrolleri yönetir.
- WebGL 2 ile ayrıntılı yüzeyler ve hava efektleri gösterilir. software.js donanım hızlandırması olmayan tarayıcılar için daha basit bir görünüm sağlar. Görüntü ayarlarında Akıcı seçeneği gölge belleğini ve çizim çözünürlüğünü azaltır.

İlerleme ve kontrol yerleşimi aynı cihazdaki tarayıcıda sbm_5 anahtarıyla saklanır. Önceki yanki_3 profilindeki istatistikler, tercihler ve harita seçimi ilk açılışta okunur. Kariyer kodu, ayarlar ve düğme yerleşimi dışındaki istatistikleri başka tarayıcıya taşır.

test.cjs çevrimdışı dosyayı, harita erişimini, dokuz operatörün yüz kaplaması koordinatlarını, iki ayrıntı düzeyini, dört silahla toplam 36 kombinasyonu, yön değiştirirken ayakların yere basmasını, kamera çarpışmasını, silahları, siper aşmayı, yürüyüş ve depar hızlarını, adım zamanlamasını, ses örneklerini, kayıt geçişini, kontrol yerleşimini ve 24 maç simülasyonunu sınar. Gerçek cihaz performansını ölçmez.
