/* Tanış (basamak 1): şarkıyı küçük parçalarla, zamanı DURDURARAK öğretir. Akan yol, sayım, metronom yoktur. Sahibi: motor.
   Sıra: önce dinle (arkadaş 2–4 notayı hep aynı yavaş hızda çalar) → şimdi sen (yalnız sıradaki tuş yanar, oyun istediği kadar bekler) → iki parça olunca birleştir → en sonda öğrenilenler eşlikle, yine bekleyerek.
   Parçalar sarkilar.js'te: s.ders [[parça,parça]…] (her cümle; 4 notadan uzun tek parça = bilinenleri birleştirme), s.prova [[baş,son]…] (sondaki eşlikli çalış; en çok 8'er nota).
   MV.tanis.hazirla(S, ic) · basla() · dur() · bas(key) · .acik · .caliyor (arkadaş çalıyor: anlatıcı susar) · .bekle() sıradaki tuş | null */
(function () {
  'use strict';
  const M = MV.muzik, P = MV.piyano, kis = MV.kis, X = MV.tanis = { acik: false, caliyor: false, gunluk: [] };
  /* nota arası (sn): bütün şarkılarda aynı tablo; kısa nota da en az 0,75 sn. Hız hiçbir yerde artmaz */
  const ARA = d => d < 1 ? .75 : d < 2 ? .85 : d < 3 ? 1.25 : d < 4 ? 1.5 : 1.6;
  let S = null, ic = null, A = [], ai = 0, D = null, asama = '', t = 0, i = 0, soz = false, turNo = 0, Y = [], sonK = null, sonT = -9, bek = 0, tut = null, E = null, tekrar = 0, saat = 0;
  const nota = (a, b) => S.s.notalar.filter(n => n.b >= a - 1e-6 && n.b < b - 1e-6);
  X.hazirla = function (s, c) {
    S = s; ic = c; A = []; const L = S.s; let sf = 0; const sayfa = [];
    L.ders.forEach(c => { const u = [c[0][0], c[c.length - 1][1]]; sayfa.push(u); c.forEach((p, k) => { const N = nota(p[0], p[1]); A.push({ tur: N.length > 4 ? 'birles' : 'parca', n: N, sf, son: c.length === 1 }); if (k) A.push({ tur: 'birles', n: nota(c[0][0], p[1]), sf, son: k === c.length - 1 }); }); sf++; });
    L.prova.forEach((p, k) => { sayfa.push(p); A.push({ tur: 'prova', n: nota(p[0], p[1]), sf: sf++, b0: p[0], b1: p[1], ilk: k === 0, son: k === L.prova.length - 1 }); });
    S.toplam = A.reduce((q, a) => q + a.n.length, 0); X.gunluk = []; return sayfa;
  };
  X.basla = function () { X.acik = true; ai = -1; turNo = 0; tekrar = 0; Y = []; sonK = null; saat = 0; tut = E = null; kur(); sonraki(); };
  X.dur = function () { X.acik = X.caliyor = false; asama = ''; D = E = tut = null; P.gucu = null; if (kok) { kok.classList.remove('acik'); isik.style.opacity = 0; } };
  X.bekle = () => X.acik && D && (asama === 'sen' || asama === 'gecis') ? D.n[asama === 'sen' ? i : 0].key : null;
  const yaz = a => X.gunluk.push([+saat.toFixed(2), a]);
  function gec(a) { asama = a; t = 0; X.sozde = a === 'soz'; }
  function soyle(ad, enCok, a) { if (!MV.anlat) return; MV.anlat(ad, { onem: 3, omur: 4, ...a }); if (MV.elle) return; soz = true; const d = D; MV.anlat.bitsin(enCok || 5).then(() => { if (D === d) soz = false; }); }
  /* ---------- adımlar ---------- */
  function sonraki() {
    D = A[++ai]; if (!D) { gec('bitti'); return; } D.yan = D.n.map(() => 0); i = 0; soz = false; diz(); MV.porte.temizle(); MV.porte.sayfa(D.sf); MV.porte.sira(-1);
    if (D.tur === 'parca') { // önce dinle
      const kv = ic.KD.v; sira('arkadas'); P.ad = .3; P.beklenen = null; MV.olay('cumle', { no: D.sf, kim: 'arkadas' });
      if (D.yeniden) soyle(['yavas1', 'yavas2']); else if (turNo === 0) soyle('dinle2'); else if (turNo === 1) soyle('dinle3');
      else if (!X.bilgi && !kv.doyer && D.n.some(n => n.key === 'C4')) { X.bilgi = 1; for (let k = 0; k < 3; k++) P.efekt(0, MV.TUS.C4.x, .1, -1.5, .5 + k * .3, .7 + k * .3, '#ffd23f'); soyle('do_yeri'); kv.doyer = 1; ic.KD.yaz(); }
      else if (!X.bilgi && !kv.uzun && D.n.some(n => n.d >= 2)) { X.bilgi = 1; soyle('uzun1'); kv.uzun = 1; ic.KD.yaz(); }
      gec('soz');
    } else { if (D.tur === 'birles' && !X.birles) { X.birles = 1; soyle('birles1'); } if (D.tur === 'prova' && D.ilk) { soyle('hepsi1'); M.efekt('acil'); E = null; } feza(); }
  }
  function feza() { // sıra Feza'da: zaman durur
    X.caliyor = false; i = 0; bek = 0; sira('feza'); P.ad = 1; diz(); MV.porte.temizle(); MV.olay('cumle', { no: D.sf, kim: 'feza' }); gec('sen'); yaz('sen ' + D.tur + ' ' + D.n.length);
    if (D.tur === 'parca') { if (!D.yeniden) { if (turNo === 0) soyle('sen1'); else if (turNo === 1) soyle('sen2'); turNo++; } M.efekt('isik'); }
  }
  function sira(kim) { MV.durum.sira = kim; X.caliyor = kim === 'arkadas'; if (!kok) return; kok.classList.toggle('dinle', kim === 'arkadas'); kok.classList.toggle('sen', kim === 'feza'); isikYer(); isik.style.opacity = kim === 'arkadas' ? 1 : 0; }
  /* ---------- parmak ---------- */
  const guc = key => { if (!X.acik) return undefined; const b = X.bekle() || bitiyor(); return b ? (key === b ? undefined : .36) : .3; };
  const bitiyor = () => D && asama === 'dinle' && i >= D.n.length && t > .35 ? D.n[0].key : null;                          // son nota duyulduktan sonra sabırsız parmak beklemez, hemen başlar
  X.bas = function (key) {
    if (!D || asama === 'bitti') return; if (bitiyor() === key || asama === 'gecis' && key === D.n[0].key) feza(); if (asama !== 'sen') return; const n = D.n[i], z = M.simdi();
    while (Y.length && z - Y[0] > .8) Y.shift(); let ay = 0; for (const k in MV.TUS) if (P.basili(k)) ay++;
    if (key === n.key) { if (Y.length >= 3 || ay >= 4) { P.efekt(1, MV.TUS[key].x, .1, -1.1, .9, .4, '#fff6d0', .8); return; } return dogru(n, z); }           // tuşları ezerken rastgele denk gelen basış sayılmaz; yarım saniye durunca silinir
    if (key === sonK && z - sonT < .5) return;                                                                                     // çift basış yanlış değildir
    const yeni = !Y.length || z - Y[Y.length - 1] > .18; Y.push(z); if (!yeni) return; D.yan[i]++; S.yanlis++; P.titre(key); P.efekt(1, MV.TUS[n.key].x, .1, -1.1, 1, .5, '#fff6d0', .8); MV.olay('yanlis', { key, beklenen: n.key });
  };
  function dogru(n, z) {
    Y.length = 0; sonK = n.key; sonT = z; bek = 0; X.gunluk.push([+saat.toFixed(2), 'n', n.key]); S.seri++; P.beklenen = null; P.patla(n.key, n.d >= 1.9 ? 1.12 : 1); if (S.seri % 8 === 0) M.efekt('isik'); MV.porte.cal(n.i); ic.ucur(n); tut = n.d >= 1.9 ? { n, t: 0 } : null;
    if (!D.yeniden) S.vurulan++; MV.olay('nota', { i: n.i, toplam: S.toplam, key: n.key, kalite: 'tam', sure: n.d, seri: S.seri }); if (!D.yeniden) MV.olay('ilerleme', { p: kis(S.vurulan / S.toplam, 0, 1), i: S.vurulan, toplam: S.toplam });
    if (D.tur === 'prova') esBas(n); dolu(i, true); i++; if (i < D.n.length) { isaretle(i); return; }
    if (D.tur === 'prova') { if (D.son) { gec('kapanis'); isaretle(-1); } else sonraki(); return; }
    const y = D.yan.reduce((a, b) => a + b, 0); D.zor = D.tur === 'parca' && !D.yeniden && y >= 3 && tekrar < 3; isaretle(-1); gec(D.son && !D.zor ? 'sevin' : 'nefes'); if (asama === 'sevin') sevin();
  }
  function sevin() { M.efekt('isik'); const k = MV.sahnele, a = k.arkadas; if (a && !(k.modul && k.modul.arkadasBende)) try { a.durum('sevin'); } catch (e) { MV.hata(e, 'tanış'); } for (let q = 0; q < 6; q++) P.yildizlar(3, (q - 2.5) * 1.6, .5, P.dudak.z, MV.BEYAZ[q + 2].renk, 1.2, 1.1); if (kok) { kok.classList.add('sevin'); } }
  /* ---------- eşlik: Feza'nın bastığı notadan bir sonrakine kadar yürür ve orada bekler; onu zorlamaz ---------- */
  function esBas(n) { const s = S.s, sb = kis(60 / s.bpm[0] * 1.1, .55, .85); E = { y: n.b, plan: n.b, son: i + 1 < D.n.length ? D.n[i + 1].b : D.son ? n.b + n.d : D.b1, sb, z: M.simdi(), b: n.b, v: Math.ceil(n.b - 1e-6) }; es(); }
  function es() {
    if (!E) return; const y = E.b + (M.simdi() - E.z) / E.sb, u = Math.min(E.son, y + .1 / E.sb); if (u > E.plan + 1e-6) { const q = E, zf = b => M.sesZamani(q.z + (b - q.b) * q.sb); if (MV.orkestra) MV.orkestra.planla(S.no, E.plan, u, zf, { guc: 1, basamak: 1, kim: 'feza' }); E.plan = u; }
    if (y >= E.v && E.v < E.son) { const o = S.s.olcu; MV.olay('vurus', { beat: E.v, olcu: Math.floor(E.v / o), kim: 'feza', guclu: E.v % o === 0 }); E.v++; }
  }
  /* ---------- her kare ---------- */
  function guncelle() {
    if (!X.acik || MV.durum.mod === 'durdu') return; const dt = MV.ctx.dtGercek; t += dt; saat += dt; es(); if ((isT -= dt) < 0) { isT = .2; if (X.caliyor) isikYer(); }
    if (tut) { const n = tut.n; if (!P.basili(n.key)) tut = null; else { const o = tut.t; tut.t += dt; if (Math.floor(o / .08) !== Math.floor(tut.t / .08)) P.yildizlar(1, MV.TUS[n.key].x, .5, P.dudak.z, MV.TUS[n.key].renk, .7, .8); if (tut.t > .9) { tut = null; P.efekt(3, MV.TUS[n.key].x, .5, P.dudak.z, 1.5, .4, MV.TUS[n.key].renk); P.yildizlar(8, MV.TUS[n.key].x, .5, P.dudak.z, '#ffe27a', 1.1); MV.olay('uzun', { i: n.i, key: n.key }); } } }
    if (asama === 'soz') { if (t > (ai ? .55 : .8) && !soz) { gec('dinle'); i = 0; X.ara = 0; } }
    if (asama === 'dinle') {
      if (i < D.n.length && t >= X.ara) { const n = D.n[i], a = ARA(n.d); t = 0; X.ara = a; X.son = n; M.cal(n.key, M.simdi() + .01, a * .95, .72); if (MV.orkestra && MV.orkestra.tek) MV.orkestra.tek(S.no, .45, n.key); P.kendi(n.key, a * .62); P.efekt(0, MV.TUS[n.key].x, .5, P.dudak.z, .9, .4, MV.TUS[n.key].renk); MV.porte.sira(n.i); MV.porte.cal(n.i); MV.olay('demo', { i: n.i, key: n.key, sure: n.d }); isaretle(i); dolu(i); yaz('demo ' + n.key); if (kok) zipla(yA); i++; }
      if (X.son && t < X.ara * .74) P.goster(X.son.key, 1, false);                                                              // çalınan tuş nota boyunca yanar, iki nota arasında söner: aynı nota iki kez çalınınca da ayrılır
      if (i >= D.n.length && t >= X.ara) { X.son = null; MV.porte.sira(-1); isaretle(-1); gec('gecis'); }
    } else if (asama === 'gecis') { if (t > .35) feza(); }
    else if (asama === 'sen') {
      const n = D.n[i], y = D.yan[i]; bek += dt; P.beklenen = n.key; P.goster(n.key, kis(.74 + y * .13 + (bek > 5.5 ? .26 : 0), 0, 1)); MV.porte.sira(n.i); if (bek > (turNo === 1 && ai === 0 && !i ? 2.5 : 5.5) || y >= 2) P.el(n.key);
      if (n.bk !== turNo + '/' + ai + '/' + i && bek > 2.5) { n.bk = turNo + '/' + ai + '/' + i; n.fis = 0; MV.olay('bekle', { key: n.key }); }
      if (bek > 11 + 10 * (n.fis || 0) && n.fis < 3) { n.fis++; M.cal(n.key, M.simdi() + .02, .7, .4); P.kendi(n.key, .35); P.efekt(0, MV.TUS[n.key].x, .3, -1, .9, .5, '#fff0b0'); }      // çok beklerse tuş kendini fısıldar
    } else if (asama === 'nefes' && t > .75 || asama === 'sevin' && t > 1.5) {
      if (kok) kok.classList.remove('sevin'); if (D.zor) { tekrar++; let e = 0; D.yan.forEach((v, k) => { if (v > D.yan[e]) e = k; }); e = Math.max(1, e); A.splice(ai + 1, 0, { tur: 'parca', yeniden: true, sf: D.sf, n: D.n.slice(e - 1, e + 1), son: D.son }); } sonraki();   // yalnız zorlandığı iki nota, bir kez daha
    } else if (asama === 'kapanis' && t > 1.5) { const f = ic.bitir; yaz('bitti'); X.dur(); f(); }
    if (asama !== 'sen') P.beklenen = null; P.gucu = guc;
  }
  /* ---------- nota dizisi: solda çalan arkadaş, sağda Feza, arada sıradaki notalar; sahne ışığı ---------- */
  let kok = null, isik, sir, yA, yF, SE = [], isT = 0, yuz = 0;
  function kur() {
    if (!kok) { isik = document.body.appendChild(document.createElement('div')); isik.id = 'tanisisik'; kok = document.body.appendChild(document.createElement('div')); kok.id = 'tanis'; kok.setAttribute('aria-hidden', 'true'); kok.innerHTML = '<div class="ty ta"><i></i><img alt=""><b><img src="resim/nota1.webp" alt=""></b></div><div class="ts"></div><div class="ty tf"><i></i><img src="resim/yuz_feza.webp" alt=""><b><img src="resim/el.webp" alt=""></b></div>'; yA = kok.children[0]; sir = kok.children[1]; yF = kok.children[2]; }
    if (yuz !== S.no) { yuz = S.no; yA.children[1].src = 'resim/yuz_' + MV.sahnele.ARK[S.no] + '.webp'; } X.bilgi = X.birles = 0; boyut(); kok.classList.remove('sevin'); kok.classList.add('acik');
  }
  function boyut() { if (!kok) return; const h = MV.boy, w = MV.en, b = Math.min(h * .112, w * .082); kok.style.setProperty('--n', b.toFixed(1) + 'px'); kok.style.bottom = (h - (P.yer.ust || h * .62) + h * .03).toFixed(0) + 'px'; isik.style.height = (P.yer.ust || h * .62) + 'px'; }
  function diz() { if (!kok) return; sir.textContent = ''; SE = D.n.map(n => { const e = document.createElement('div'), k = MV.TUS[n.key]; e.className = 'tn' + (n.d >= 2 ? ' uz' : ''); e.style.setProperty('--r', k.renk); e.innerHTML = '<u></u><s>' + k.ad + '</s>'; sir.appendChild(e); return e; }); kok.classList.toggle('kal', D.n.length > 6); if (asama !== 'dinle' && (D.tur !== 'parca' || MV.durum.sira === 'feza')) isaretle(0); }
  function isaretle(k) { SE.forEach((e, j) => e.classList.toggle('si', j === k)); }
  function dolu(k, f) { const e = SE[k]; if (e) { e.classList.add('do'); if (f) e.classList.add('fe'); } }
  function zipla(e) { if (e.animate) e.children[1].animate([{ transform: 'none' }, { transform: 'translateY(-9%) scale(.97,1.05)', offset: .35 }, { transform: 'none' }], { duration: 380 }); }
  const kt = new THREE.Vector3(); function isikYer() { const a = MV.sahnele.arkadas; if (!a || !isik) return; let x = MV.en * .5, y = MV.boy * .4; if (a.grup.visible) { a.grup.getWorldPosition(kt); const e = MV.ekran(kt.x, kt.y + (a.boy || 1.5) * .5 * a.grup.scale.y, null, kt.z); x = kis(e.x, MV.en * .08, MV.en * .92); y = kis(e.y, MV.boy * .25, MV.boy * .58); } isik.style.setProperty('--x', x.toFixed(0) + 'px'); isik.style.setProperty('--y', y.toFixed(0) + 'px'); }
  MV.ekle({ ad: 'tanis', sira: 21, guncelle, boyut });
})();
