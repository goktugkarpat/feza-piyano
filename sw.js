/* Feza'nın Piyano Sahnesi — internetsiz çalışma (service worker). tools/sw_uret.py yazar; elle değiştirme.
   index.html önce ağdan (güncel kalsın), diğer dosyalar önce önbellekten.
   Eski önbellekleri silerken YALNIZ 'feza-piyano-' ile başlayanları siler (aynı sitedeki diğer oyunlara dokunmaz). */
'use strict';
const PREFIX = 'feza-piyano-';
const CACHE = PREFIX + 'vccff9c4582';
const DOSYALAR = [
  './',
  'arayuz.css',
  'index.html',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-192.png',
  'icons/icon-maskable-512.png',
  'lib/Baloo2.ttf',
  'lib/baloo2-OFL.txt',
  'lib/three.js',
  'lib/upright.js',
  'model/ari.js',
  'model/ayicik.js',
  'model/baykus.js',
  'model/ceviz.js',
  'model/feza.js',
  'model/inek.js',
  'model/kaplumbaga.js',
  'model/kurbaga.js',
  'model/kuzu.js',
  'model/penguen.js',
  'model/tavsan.js',
  'resim/adim_1.webp',
  'resim/adim_2.webp',
  'resim/adim_3.webp',
  'resim/cal_ari.webp',
  'resim/cal_ayicik.webp',
  'resim/cal_baykus.webp',
  'resim/cal_ceviz.webp',
  'resim/cal_inek.webp',
  'resim/cal_kaplumbaga.webp',
  'resim/cal_kurbaga.webp',
  'resim/cal_kuzu.webp',
  'resim/cal_penguen.webp',
  'resim/cal_tavsan.webp',
  'resim/calgi_1.webp',
  'resim/calgi_10.webp',
  'resim/calgi_2.webp',
  'resim/calgi_3.webp',
  'resim/calgi_4.webp',
  'resim/calgi_5.webp',
  'resim/calgi_6.webp',
  'resim/calgi_7.webp',
  'resim/calgi_8.webp',
  'resim/calgi_9.webp',
  'resim/cerceve.webp',
  'resim/cerceveKart.webp',
  'resim/d_ayar.webp',
  'resim/d_devam.webp',
  'resim/d_dinle.webp',
  'resim/d_dur.webp',
  'resim/d_ev.webp',
  'resim/d_geri.webp',
  'resim/d_hangi.webp',
  'resim/d_ileri.webp',
  'resim/d_konser.webp',
  'resim/d_oynat.webp',
  'resim/d_sarki.webp',
  'resim/d_serbest.webp',
  'resim/d_tekrar.webp',
  'resim/d_yanki.webp',
  'resim/el.webp',
  'resim/feza_dinle.webp',
  'resim/feza_piyano.webp',
  'resim/feza_sevin.webp',
  'resim/isilti.webp',
  'resim/kart_1.webp',
  'resim/kart_10.webp',
  'resim/kart_2.webp',
  'resim/kart_3.webp',
  'resim/kart_4.webp',
  'resim/kart_5.webp',
  'resim/kart_6.webp',
  'resim/kart_7.webp',
  'resim/kart_8.webp',
  'resim/kart_9.webp',
  'resim/kurdele.webp',
  'resim/nota1.webp',
  'resim/nota2.webp',
  'resim/nota3.webp',
  'resim/nota4.webp',
  'resim/perde.webp',
  'resim/rozet.webp',
  'resim/selam_ari.webp',
  'resim/selam_ayicik.webp',
  'resim/selam_baykus.webp',
  'resim/selam_ceviz.webp',
  'resim/selam_inek.webp',
  'resim/selam_kaplumbaga.webp',
  'resim/selam_kurbaga.webp',
  'resim/selam_kuzu.webp',
  'resim/selam_penguen.webp',
  'resim/selam_tavsan.webp',
  'resim/tik.webp',
  'resim/yildiz.webp',
  'resim/yuz_ari.webp',
  'resim/yuz_ayicik.webp',
  'resim/yuz_baykus.webp',
  'resim/yuz_ceviz.webp',
  'resim/yuz_feza.webp',
  'resim/yuz_inek.webp',
  'resim/yuz_kaplumbaga.webp',
  'resim/yuz_kurbaga.webp',
  'resim/yuz_kuzu.webp',
  'resim/yuz_penguen.webp',
  'resim/yuz_tavsan.webp',
  'sesler/anlatici.js',
  'sesler/calgilar.js',
  'sesler/nota_adi.js',
  'sesler/nota_duz.js',
  'src/anlat.js',
  'src/arayuz.js',
  'src/calgi.js',
  'src/cekirdek.js',
  'src/goruntu.js',
  'src/hiz.js',
  'src/kamera.js',
  'src/kar_ari.js',
  'src/kar_ayicik.js',
  'src/kar_baykus.js',
  'src/kar_ceviz.js',
  'src/kar_feza.js',
  'src/kar_inek.js',
  'src/kar_kaplumbaga.js',
  'src/kar_kurbaga.js',
  'src/kar_kuzu.js',
  'src/kar_penguen.js',
  'src/kar_tavsan.js',
  'src/muzik.js',
  'src/orkestra.js',
  'src/oyun.js',
  'src/piyano.js',
  'src/porte.js',
  'src/sahne_0.js',
  'src/sahne_1.js',
  'src/sahne_10.js',
  'src/sahne_2.js',
  'src/sahne_3.js',
  'src/sahne_4.js',
  'src/sahne_5.js',
  'src/sahne_6.js',
  'src/sahne_7.js',
  'src/sahne_8.js',
  'src/sahne_9.js',
  'src/sahnele.js',
  'src/sarkilar.js',
  'src/tanis.js',
  'src/yol.js',
  'src/yukle.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    var eksik = 0;
    return Promise.all(DOSYALAR.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () { eksik++; }); })).then(function () {
      if (!eksik) return;
      // Yarım inen güncelleme eskiyle karışmasın: çalışan eski sürüm varsa o kalsın, sonraki açılışta yeniden denensin. İlk kurulumda eksikler oynarken tamamlanır.
      if (self.registration.active) return caches.delete(CACHE).then(function () { throw new Error(eksik + ' dosya inmedi'); });
    });
  }));
});
// Yeni sürüm, sayfa bütün dosyalarını yükleyip haber verince etkinleşir (yükleme ortasında sürüm değişmesin).
self.addEventListener('message', function (e) { if (e.data === 'gec') self.skipWaiting(); });

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.startsWith(PREFIX) && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function sayfaMi(req) {
  if (req.mode === 'navigate') return true;
  var p = new URL(req.url).pathname;
  return /\/$/.test(p) || /\/index\.html$/.test(p);
}

/* Safari ses dosyalarını parça parça (Range) ister; önbellekteki tam dosyadan o parçayı ver */
function parca(req, r) {
  var a = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!a || r.status !== 200) return r;
  return r.arrayBuffer().then(function (b) {
    var n = b.byteLength, i = +a[1], j = a[2] ? Math.min(+a[2], n - 1) : n - 1;
    if (i >= n) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
    return new Response(b.slice(i, j + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') || '', 'Content-Range': 'bytes ' + i + '-' + j + '/' + n, 'Content-Length': String(j - i + 1), 'Accept-Ranges': 'bytes' } });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (sayfaMi(req)) {
    // index.html: önce ağ; ağ yoksa, hata verirse ya da 3 saniyede yanıt gelmezse (zayıf internet) önbellek
    var eldeki = function () { return caches.open(CACHE).then(function (c) { return c.match('index.html').then(function (r) { return r || c.match('./'); }); }); };
    var ag = fetch(req);
    e.respondWith(Promise.race([ag, new Promise(function (_, yok) { setTimeout(yok, 3000); })]).then(function (r) { return r.ok ? r : eldeki().then(function (k) { return k || r; }); })
      .catch(function () { return eldeki().then(function (k) { return k || ag; }); }));
    return;
  }
  // diğerleri: önce önbellek, yoksa ağ (ve önbelleğe koy)
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return parca(req, hit);
      return fetch(req).then(function (r) {
        if (r && r.status === 200 && r.type === 'basic') c.put(req, r.clone());
        return r;
      });
    });
  }));
});
