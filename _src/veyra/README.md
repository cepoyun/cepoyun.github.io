# VEYRA · Kırılma Hattı

[Tarayıcıda oyna](https://cepoyun.github.io/veyra/) · 0.4.0

Dört bölgede üç tek oyunculu oyun modu bulunur. Frekans Hattı'nda takımlarla vericileri kontrol et. Veri Tahliyesi'nde iki terminali ele geçirip kuzeyden çık. Son Sinyal'de çember daralırken botlara karşı hayatta kal.

## Geliştirme

Node.js 22.12 veya üstü ve zip komutuyla bu dizinde çalıştır.

```sh
npm ci
npm run build
npm test
```

Tarayıcı sürümü ve bağımsız çevrimdışı kopya dist dizininde oluşur. GitHub Pages yayını için dist içeriğini deponun kökündeki veyra dizinine kopyala. Eski yanki bağlantısı bu dizine yönlendirir. Önbellek sürüm parametreleri index.tpl, theme.css, build.cjs ve test.cjs içinde eşleşmeli.

- arena.js ortamı, çarpışma sınırlarını ve hedef konumlarını üretir.
- engine.js, combat.js, mode.js ve traversal.js hareket, görüş ve maç kurallarını uygular.
- soldiers.js ve weapon.js karakter ve ekipman geometrisini ve hareketlerini oluşturur.
- ui.js, lobby.js, hud.js ve control.js menü, bilgi ekranı ve dokunmatik denetimleri yönetir.
- software.js WebGL 2 bulunmayan cihazlarda basit görüntüleme sağlar. Efektler ve hız cihaza göre değişir.

Kariyer ve kontrol düzeni aynı tarayıcıda yanki_3 anahtarıyla saklanır. Kariyer kodu, ayarlar ve tuş yerleşimi dışındaki istatistikleri taşır.

test.cjs çevrimdışı dosyayı, harita erişimini, sayısal model verilerini, silahları, siper aşmayı, kontrol yerleşimini ve 12 maç simülasyonunu sınar. Gerçek cihaz performansını ölçmez.
