/* Yüklenecek dosyalar, sırayla. Olmayan dosya oyunu durdurmaz. Sahibi: motor. */
(function () {
  var L = ['src/goruntu.js', 'src/hiz.js', 'src/kamera.js', 'src/sarkilar.js', 'src/muzik.js', 'src/piyano.js', 'src/yol.js', 'src/porte.js', 'src/calgi.js',
    'src/kar_feza.js', 'src/kar_kuzu.js', 'src/kar_penguen.js', 'src/kar_tavsan.js', 'src/kar_kurbaga.js', 'src/kar_ayicik.js', 'src/kar_ari.js', 'src/kar_ceviz.js', 'src/kar_baykus.js', 'src/kar_inek.js', 'src/kar_kaplumbaga.js',
    'src/sahnele.js', 'src/sahne_0.js', 'src/sahne_1.js', 'src/sahne_2.js', 'src/sahne_3.js', 'src/sahne_4.js', 'src/sahne_5.js', 'src/sahne_6.js', 'src/sahne_7.js', 'src/sahne_8.js', 'src/sahne_9.js', 'src/sahne_10.js',
    'src/orkestra.js', 'src/anlat.js', 'src/tanis.js', 'src/oyun.js', 'src/arayuz.js'], n = 0;
  if (!MV.sessiz || MV.sesDene) L.splice(5, 0, 'lib/upright.js');
  function bitti() { n++; MV.yuk(.05 + .3 * n / L.length); if (n === L.length) MV.kurulumBitir().then(MV.baslat); }
  L.forEach(function (u) { var s = document.createElement('script'); s.async = false; s.src = u; s.onload = bitti; s.onerror = function () { MV.eksik.push(u.split('/').pop()); bitti(); }; document.body.appendChild(s); });
})();
