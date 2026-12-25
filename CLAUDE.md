# Feza'nın Piyano Sahnesi – bu oyuna özel kurallar

Üst klasördeki ortak kurallar geçerlidir. 25 Aralık 2026'da baştan yapıldı ("Feza'nın Orkestrası" fikri); eski oyunun kodu yalnız git geçmişindedir.

## Ebeveynin istekleri (bozma)
- "Feza oyunu oynamak istemeli, zevk almalı ve piyanoyu öğrenmeli." Hem grafik hem oynanış hem eğlence iyi olmalı.
- Feza 5 yaşında, okuma bilmez: oyunun adı, rakamlar ve nota adları dışında yazı yok; resim, ses ve gösterme var. Ceza, kaybetme, üzgün yüz, korku yok; bebeksi de değil. Övgü seyrek ve çeşitli.
- Her şey boyalı ve dolgun; düz vektör, çıkartma görünüşü yok. Çocuğun gerçek fotoğrafı kullanılmaz.
- On şarkı kalır. Parmak numarası yalnız portede; nota adları Do Re Mi; mikrofon yok; piyano sesi gerçek kayıt; ilk açılışta kazanılmış yıldız yok.
- Büyük konserde Feza seyirci değil oyuncudur: dokunduğu arkadaş solo atar, seyirci onu çağırır. Dokunmasa da 45–60 sn'de kendisi biter. Konfeti ve arkadaşlar yüzleri örtmez, on arkadaşın onu da tam görünür.
- Şarkı sonunda madalyon ve yıldızlar tuşların üstünde durur, hikâyenin finalini örtmez; dokununca beklenmez.

## Tanış (basamak 1) kuralları – ebeveyn: "hızlı birden geçiyor, Feza ne yapacağını anlamıyor"
- Önce dinle → şimdi sen → iki parçayı birleştir → sonunda eşlikle, yine bekleyerek. Sıra Feza'dayken zaman DURUR: akan yol, sayım, metronom, süre sınırı yok.
- Parça 2–4 nota (`sarkilar.js` `ders`), sondaki çalış `prova` (sayfa başına en çok 8 nota, yalnız öğrenilen ezgi). Arkadaşın hızı bütün şarkılarda aynı (`tanis.js` `ARA`, en az 0,75 sn); hiçbir yerde artmaz.
- Yanlışta ceza yok (tuş kısık çalar, doğru tuş parlar). Üç yanlışta yalnız zorlandığı iki nota bir kez daha gösterilir. Sıra sözle ilk iki parçada, sonra yalnız yüz resimleri ve ışıkla anlaşılır. Rahat bir çocukta 1,5–2,5 dakika.
- Çal (basamak 2) bunun ardından birden hızlanmasın: ilk iki ölçü %72 hızda, ölçü başına en çok %6 artar; `T.ust` yetişme hızını sınırlar.

## Dosyalar
Klasik `<script>`, ad alanı `MV`. Sıra: `index.html` → `lib/three.js`, `src/cekirdek.js`, `src/yukle.js` (gerisinin listesi).
- **Motor:** `cekirdek`, `goruntu` (boya, mürekkep çizgisi), `kamera`, `hiz` (yalnız iPad'de hafifletme), `muzik` (piyano + saat), `piyano` (tuşlar), `yol` (akan notalar), `porte`, `tanis` (basamak 1), `oyun` (akış, kayıt), `sarkilar` (notalar), `sahnele`.
- **Sahneler:** `sahne_1`…`sahne_10`; `sahne_0` konser salonudur (menü, "arkadaş katıldı", büyük konser). **Arkadaşlar:** `kar_<ad>.js` + `model/<ad>.js`; çalgılar `calgi.js`.
- **Ses:** `orkestra.js` (eşlik), `anlat.js` (anlatıcı), `sesler/` (üretimi `sesler/uretim/`).
  Piyano kaydı (`lib/upright.js`, 1,4 MB) yavaş bağlantıda geç gelir: `muzik.js` onu bekler, gelmezse yeniden ister, o ana dek yedek tını çalar. Bir kez bakıp vazgeçme (25 Aralık 2026: ebeveynde bütün tuşlar sessiz kalmıştı).
- **Arayüz:** `arayuz.js`, `arayuz.css`, `resim/`, `icons/`. Biçem dosyasının adı bilerek `arayuz.css`: eski sürüm `style.css`'i kendi önbelleğinden verirdi.

## Sınırlar
iPad'de en çok 180 bin üçgen, 120 çizim. `sahnele.js` içindeki `UYE9` şarkı başına kaç arkadaşın görüneceğini söyler; sahne ağırlaşırsa yeniden ölç.

## Kayıt ve internetsiz çalışma
`localStorage`: `feza-piyano:konser:3` (eski oyunla ortak; yıldızlar korunur), `feza-piyano:ayar`, `anlat_goruldu`. `?sessiz` iken kaydedilmez.
Dosya değişince `python3 tools/sw_uret.py` (`yayinla.command` kendisi yapar). Önek `feza-piyano-`; öteki oyunların önbelleğine dokunulmaz.

## Denemek
Her zaman `index.html?sessiz&sw0`. `&sarki=1..10 &basamak=1..3`, `&oto` (`iyi|cocuk|yanlis`) kendi çalar, `&hepsi` bütün arkadaşlar, `&uyeler=1,4,8`, `&serbest`, `&yanki`, `&hangi`, `&ipad` / `&pc` ayarı zorlar, `&tohum=N`, `&denetle` gölgelendirici hataları, `&kayit` sessizken de kaydeder.
Boylar: 1366×1024 (esas), 1194×834, 1024×768.
Görünüş değişince `ekran/` resimlerini yenile. Yayın yalnız ebeveyn "yükle" deyince: `yayinla.command` (depo `goktugkarpat/feza-piyano`, doğrudan `main`).
