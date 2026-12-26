# Popeye Galaxy 0.01

720 × 1280 dikey • com.jawk.popeyegalaxy • Phaser 4 • Capacitor Android

## Kontroller

Oklar veya A/D ile hareket et. Ateş için boşluk tuşunu basılı tut.
P oyunu duraklatır. O tarayıcıda tam ekranı değiştirir. Telefonun alt şeridinde iki parmakla yön ve ateş kullanılabilir. Ayarlarda sürüklemeyi ve otomatik ateşi açabilirsin.

## Puan ve dalgalar

Dalıştaki hedef iki kat puan verir. Aynı dalışta turkuaz halkalı iki eskortu altın halkalı kaptandan önce indirirsen 3000 ek puan alırsın. 15000 puanda oyun başına bir ek can kazanırsın.
Her dört dalgada bir ateşsiz bonus geçişi var. Hiç kaçırmazsan 5000 puan alırsın.
Her beş dalgada gökyüzü değişir ve boss gelir. 20'nin katlarında bonus geçişinden sonra aynı dalgada boss belirir.

Ispanak 8 saniye delici atış sağlar ve yumruk dalgasıyla düşman mermilerini temizler.
Altınlarla gemi görünüşü, can, atış hızı, kalkan ve güç süresi satın alabilirsin.
Kayıtlar cihazda pg. önekiyle saklanır.

## Test ve dağıtım

`npm ci` ardından `npm test`. Playwright için Chromium gerekir. `CHROMIUM_PATH` ile kurulu tarayıcı seçilebilir.
Android hazırlığı için derle.yml dosyasındaki sırayı izle. Tarayıcı ve debug sürümü reklam çağırmaz. Release sürümünde AdMob Teen ayarı kullanılır.
Fiziksel cihazda çentik, yön kilidi, geri tuşu ve reklam dönüşleri ayrıca kontrol edilmeli.
