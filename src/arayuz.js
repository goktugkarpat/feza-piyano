/* Arayüz: açılış, şarkı kartları, üç basamak, duraklatma, kutlama, "yeni arkadaş" gösterisi, büyük konser. Yazı yok; resim, hareket, ses. Sahibi: arayuz.
   Resimler resim/*.webp (uretim/arayuz/pisir.py oyunun kendi modellerinden ve sahnelerinden pişirir). Canlı salon: src/sahne_0.js. Perde: bütün geçişler kadife perdenin arkasında olur; sahne o sırada kurulur.
   Verir: basla menu durdur devam yeniden dinle. Dinler: ekran sarki sonuc durdu devametti kayitbitti. Deneme: ?kartlar (açılışta şarkı kartları) · ?acilis (yükleme perdesi) */
(function () {
  'use strict';
  var INK = '#2b1540', ARK = [null, 'kuzu', 'penguen', 'tavsan', 'kurbaga', 'ayicik', 'ari', 'ceviz', 'baykus', 'inek', 'kaplumbaga'], el = {}, kok, W = 0, H = 0, b = 1, hazir = false, ekr = '', O = {};
  var kis = MV.kis, dr = MV.durum, res = function (a) { return 'resim/' + a + '.webp'; }, bekle = function (sn) { return new Promise(function (t) { setTimeout(t, sn * 1000); }); };
  var K = function () { return MV.kayit; }, katildi = function (no) { return K().v.orkestra.indexOf(no) >= 0; }, basamak = function (no) { return K().basamak(no); };
  var siradaki = function () { for (var i = 1; i <= 10; i++) if (!katildi(i)) return i; for (i = 1; i <= 10; i++) if (basamak(i) < 3) return i; var q = MV.SARKI.findIndex(function (x) { return x && x.id === K().v.last; }); return q > 0 ? q : 1; };

  /* ---------- başlık harfleri: kalın çizgi iskeletleri · taban y=100 ---------- */
  var HARF = {
    F: [60, 'M12 100V14H51M12 57H43'], e: [62, 'M10 66H52C52 44 44 32 31 32C17 32 9 46 9 66C9 88 18 100 33 100C42 100 48 97 53 91'], z: [56, 'M10 34H46L10 100H48'], a: [64, 'M52 34V100M52 66C52 44 44 32 31 32C17 32 9 46 9 66C9 88 17 100 31 100C44 100 52 88 52 66'],
    "'": [20, 'M12 9L9 27'], n: [64, 'M11 100V32M11 62C13 42 22 31 35 31C48 31 54 41 54 57V100'], 'ı': [24, 'M12 34V100'], P: [64, 'M12 100V14H32C60 14 60 58 32 58H14'], i: [24, 'M12 38V100M12 7V7.1'], y: [60, 'M9 33L31 84M52 33L31 86C26 102 21 117 7 116'],
    o: [64, 'M32 32C17 32 9 46 9 66C9 86 17 100 32 100C47 100 55 86 55 66C55 46 47 32 32 32Z'], S: [66, 'M55 26C49 17 41 13 32 13C18 13 10 22 10 34C10 60 56 52 56 78C56 92 46 101 32 101C21 101 13 96 8 87'], h: [63, 'M11 10V100M11 62C13 42 22 32 34 32C47 32 53 42 53 57V100'], s: [57, 'M49 42C44 34 38 31 31 31C18 31 10 37 10 47C10 66 49 61 49 82C49 94 41 100 30 100C20 100 12 97 7 90'], ' ': [32, '']
  };
  var R = { kirmizi: ['#ff4f6e', '#c9265a', '#ff97a4'], turuncu: ['#ff9f1c', '#de6a0a', '#ffd07a'], sari: ['#ffdc34', '#f0a312', '#fff3a0'], yesil: ['#86d83a', '#3f9f30', '#c9f58a'], deniz: ['#31cfc8', '#128d9e', '#98f3e6'], mavi: ['#45aefc', '#2470d6', '#a8dcff'], mor: ['#b07cf8', '#7440cc', '#dcc0ff'], pembe: ['#ff79b8', '#d8408c', '#ffbede'] };
  function svg(vb, ic) { return '<svg viewBox="' + vb + '" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ic + '</svg>'; }
  function harfCiz(h, renk) { // mürekkep + gölge + ana renk + açık üst + parıltı
    var g = HARF[h], d = g[1], r = R[renk], kal = 23, p = function (c, w, x, y, e) { return '<path d="' + d + '" stroke="' + c + '" stroke-width="' + w + '"' + (x || y ? ' transform="translate(' + x + ' ' + y + ')"' : '') + (e || '') + '/>'; };
    return svg('-10 -20 ' + (g[0] + 20) + ' 165', p(INK, kal + 13, 0, 7) + p(INK, kal + 12, 0, 0) + p(r[1], kal, 0, 0) + p(r[0], kal - 6, -1.2, -2.4) + p(r[2], kal * .3, -3.2, -4.6, ' opacity=".75"') + p('#fff', 4.8, -4.6, -5.6, ' stroke-dasharray="17 9 .1 900" stroke-dashoffset="-4" opacity=".95"'));
  }
  var SATIR = [["Feza'nın Piyano Sahnesi"], ["Feza'nın", 'Piyano Sahnesi'], ["Feza'nın", 'Piyano', 'Sahnesi']], RENK = 'kirmizi turuncu sari yesil mavi mor pembe sari deniz kirmizi yesil turuncu mavi pembe yesil mor sari kirmizi deniz turuncu pembe'.split(' '), kurulu = -1;
  var gen = function (s) { var t = 0; for (var i = 0; i < s.length; i++) t += HARF[s[i]][0] + 4; return (t + 16) / 100; };
  function baslikKur(j) {
    if (j === kurulu) return; kurulu = j; el.baslik.innerHTML = ''; var n = 0; el.hf = [];
    SATIR[j].forEach(function (s, si) { var d = yap(null, 'st' + (si || SATIR[j].length < 2 ? '' : ' ilk'), el.baslik), top = gen(s) * 100, x = 8; s.split('').forEach(function (h) { var g = HARF[h][0]; if (h !== ' ') { var o = (x + g / 2) / top * 2 - 1, q = yap(null, 'hf', d, harfCiz(h, RENK[n % RENK.length])), u = s.length > 8 ? .17 : .06; q.style.width = (g + 20) / 100 + 'em'; q.style.left = (x - 10) / 100 + 'em'; q.style.setProperty('--y', (o * o * u).toFixed(3) + 'em'); q.style.setProperty('--a', (o * 6 + (n % 2 ? 2 : -2)).toFixed(1) + 'deg'); q.style.setProperty('--g', (n * .045).toFixed(3) + 's'); q.style.zIndex = n; el.hf.push(q); n++; } x += g + 4; }); d.style.width = top / 100 + 'em'; });
  }

  /* ---------- yardımcılar ---------- */
  function yap(ad, sinif, ana, ic) { var d = document.createElement('div'); d.className = sinif || ''; if (ic) d.innerHTML = ic; (ana || kok).appendChild(d); if (ad) el[ad] = d; return d; }
  function resim(ad, sinif) { return '<img class="' + (sinif || '') + '" src="' + res(ad) + '" alt="" draggable="false">'; }
  function oynat(d, Kr, sure, ek) { if (!d || !d.animate) return { finished: Promise.resolve(), cancel: function () { } }; return d.animate(Kr, Object.assign({ duration: sure, easing: 'ease-out' }, ek || {})); }
  function zipla(d, g) { oynat(d, [{ transform: 'none' }, { transform: 'scale(' + (1 + g) + ',' + (1 + g * 1.2) + ')', offset: .3 }, { transform: 'scale(' + (1 + g * .3) + ',' + (1 - g * .4) + ')', offset: .62 }, { transform: 'none' }], 380); }
  function ef(ad) { try { MV.muzik.efekt(ad); } catch (e) { } }
  function cal(no) { try { MV.orkestra && MV.orkestra.tek && MV.orkestra.tek(no); } catch (e) { } }
  var kilitT = 0; function kilitle(s) { kilitT = Math.max(kilitT, performance.now() + s * 1000); } function kilitli() { return performance.now() < kilitT; }
  var BIRAK = [];
  function dugme(ana, sinif, ic, etiket, is, sesi) {
    var d = document.createElement('button'), id = null, son = 0; d.type = 'button'; d.className = 'dg ' + sinif; d.setAttribute('aria-label', etiket); d.innerHTML = '<i>' + ic + '</i>'; ana.appendChild(d);
    function birak() { id = null; d.classList.remove('bas'); } BIRAK.push(birak); function calis() { var t = performance.now(); if (t - son < 350 || kilitli()) return; son = t; zipla(d.firstChild, .09); if (sesi !== 0) ef(sesi || 'tik'); is(d); }
    d.addEventListener('pointerdown', function (e) { e.stopPropagation(); if (id !== null || kilitli()) return; id = e.pointerId; try { d.setPointerCapture(id); } catch (x) { } d.classList.add('bas'); });
    d.addEventListener('pointerup', function (e) { if (e.pointerId !== id) return; birak(); var k = d.getBoundingClientRect(), p = 30; if (e.clientX > k.left - p && e.clientX < k.right + p && e.clientY > k.top - p && e.clientY < k.bottom + p) calis(); });
    ['pointercancel', 'lostpointercapture'].forEach(function (a) { d.addEventListener(a, function (e) { if (e.pointerId === id) birak(); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) calis(); } }); return d;
  }
  /* oynayan resim şeridi: cal_ (8 kare) / selam_ (10 kare) */
  function serit(ad, n, sinif) { return '<div class="sp ' + (sinif || '') + '" style="background-image:url(' + res(ad) + ');background-size:' + n * 100 + '% 100%;animation-timing-function:steps(' + n + ',jump-none);animation-duration:' + (n === 8 ? .5 : .85) + 's"></div>'; }
  function canli(no) { return katildi(no) ? serit('cal_' + ARK[no], 8) : serit('selam_' + ARK[no], 10); }
  /* basamak madalyonu. hal: 'bitti' | 'acik' | 'sonra' (perdesi henüz kapalı) */
  function hali(no, i) { var v = basamak(no); return i <= v ? 'bitti' : i === v + 1 ? 'acik' : 'sonra'; }
  function madalyon(no, i, hal) { return '<div class="mic' + (i === 1 ? ' m1' : '') + '" style="background-image:url(' + res('adim_' + i) + ')">' + (i === 1 ? '<span class="y1">' + resim('yuz_' + ARK[no]) + '</span><span class="y2">' + resim('yuz_feza') + '</span>' : '') + '<b class="mp"></b><b class="mp sag"></b></div>' + resim('cerceve', 'cr') + (hal === 'bitti' ? resim('yildiz', 'yl') : ''); }

  /* ---------- perde ---------- */
  var P = { kapali: true, soz: Promise.resolve() };
  function perde(kapat, sure) {
    if (P.kapali === kapat) return P.soz; P.kapali = kapat; sure = MV.sessiz && MV.q.has('hizli') ? 1 : sure || (kapat ? 520 : 760); el.perde.style.visibility = 'visible'; ef(kapat ? 'tok' : 'isik'); if (!kapat) MV.arayuz.ortuyor = false;
    var a = [[el.pSol, -1], [el.pSag, 1]].map(function (q) { var k = 'translate3d(' + q[1] * 104 + '%,0,0) scaleX(.55)', ac = q[1] < 0 ? 'none' : 'scaleX(-1)'; if (q[1] > 0) k = 'translate3d(104%,0,0) scaleX(-.55)'; var A = kapat ? [{ transform: k }, { transform: ac }] : [{ transform: ac }, { transform: k }]; q[0].style.transform = kapat ? ac : k; return oynat(q[0], A, sure, { easing: kapat ? 'cubic-bezier(.3,.1,.3,1)' : 'cubic-bezier(.55,.05,.5,1)' }).finished; });
    return P.soz = Promise.all(a).catch(function () { }).then(function () { if (P.kapali) { MV.arayuz.ortuyor = ekr === 'sarkilar' || ekr === 'adim'; } else el.perde.style.visibility = 'hidden'; });
  }
  /* perde kapalıyken bekleyen küçük dansçı */
  function bekleyen(no) { el.bek.innerHTML = no ? '<div class="bi">' + resim('isilti') + '</div>' + serit(katildi(no) ? 'cal_' + ARK[no] : 'selam_' + ARK[no], katildi(no) ? 8 : 10) : ''; el.bek.classList.toggle('acik', !!no); }

  /* ---------- ekranlar ---------- */
  var EK = ['menu', 'sarkilar', 'adim', 'durak', 'kutlama'];
  function ekran(ad) { if (ekr === ad) return; var o = ekr; ekr = ad; BIRAK.forEach(function (f) { f(); }); kok.dataset.ekran = document.documentElement.dataset.ekran = ad; EK.forEach(function (q) { var a = q === ad; el[q].classList.toggle('acik', a); el[q].inert = !a; }); if (ad !== 'adim') elGoster(null); idle = 0; return o; }
  /* gösteren el: uzun süre dokunulmazsa sıradaki düğmeyi gösterir */
  var idle = 0, elAna = null; function elGoster(d) { if (elAna === d) return; if (elAna && el.el.parentNode) el.el.remove(); elAna = d; if (d) d.appendChild(el.el); }
  function elKare(dt) { idle += dt; var h = ekr === 'menu' ? el.oynat : ekr === 'adim' ? el.adimlar && el.adimlar.querySelector('.acik1') : null, y = K().v.orkestra.length ? 14 : 5; if (P.kapali && ekr === 'menu') idle = 0; elGoster(h && idle > y ? h : null); }

  /* menü: canlı salon */
  var gelis = null, menuIs = 0;
  async function menuGel() { // motor 'menu' olayından sonra: salon kurulur
    var j = ++menuIs; await MV.sahnele.ac(0); if (j !== menuIs) return; var m = MV.sahne[0]; m.sessizMenu = gelis === 'sarkilar'; m.kip('menu');
    if (gelis === 'sarkilar') { return; } ekran('menu'); menuYaz(); boyut(); await bekle(.12); if (j === menuIs && ekr === 'menu') { document.documentElement.classList.add('hazir'); perde(false); }
  }
  function menuYaz() { el.konser.style.display = K().v.orkestra.length >= 10 ? '' : 'none'; }
  async function sarkilaraGit() { kilitle(.5); await perde(true); ekran('sarkilar'); kartYaz(); kartGit(siradaki(), true); kartGir(); MV.sahne[0].sessizMenu = true; if (MV.sahnele.no === 0 && dr.mod === 'menu') MV.sahne[0].kip('menu'); if (MV.anlat) MV.anlat('sec1', { onem: 1, omur: 3 }); }
  async function eveDon() { kilitle(.6); gelis = null; if (dr.mod !== 'menu' || MV.sahnele.no !== 0) { await perde(true); ekran(''); MV.olay('menu'); return; } var m = MV.sahne[0]; m.sessizMenu = false; m.kip('menu'); ekran('menu'); menuYaz(); boyut(); await bekle(.1); perde(false); }

  /* ---------- şarkı kartları ---------- */
  var C = { L: [], s: 0, h: null, v: 0, tut: null, cw: 300, ar: 330 };
  function kartKur() {
    var s = yap('serit', 'serit', el.sarkilar); for (var no = 1; no <= 10; no++) { var d = yap(null, 'kart', s, '<div class="ip"></div><div class="kic"></div>'); d.dataset.no = no; d.setAttribute('role', 'button'); d.setAttribute('aria-label', MV.SARKI[no].ad); C.L.push({ e: d, no: no, im: '' }); }
    var t = el.sarkilar; t.addEventListener('pointerdown', function (e) { if (C.tut || kilitli() || e.target.closest('.dg')) return; var k = e.target.closest('.kart'); C.tut = { id: e.pointerId, x0: e.clientX, son: e.clientX, t: performance.now(), s0: C.s, v: 0, kay: false, k: k }; C.h = null; C.v = 0; idle = 0; try { t.setPointerCapture(e.pointerId); } catch (x) { } if (k) k.classList.add('bas'); });
    t.addEventListener('pointermove', function (e) { var q = C.tut; if (!q || q.id !== e.pointerId) return; if (!q.kay && Math.abs(e.clientX - q.x0) > 12) { q.kay = true; if (q.k) q.k.classList.remove('bas'); } if (!q.kay) return; var z = performance.now(), dt = Math.max(1, z - q.t); q.v = q.v * .6 + (q.son - e.clientX) / dt * 1000 / C.ar * .4; q.son = e.clientX; q.t = z; C.s = q.s0 + (q.x0 - e.clientX) / C.ar; if (C.s < 0) C.s *= .35; if (C.s > 9) C.s = 9 + (C.s - 9) * .35; });
    ['pointerup', 'pointercancel'].forEach(function (a) { t.addEventListener(a, function (e) { var q = C.tut; if (!q || q.id !== e.pointerId) return; C.tut = null; if (q.k) q.k.classList.remove('bas'); if (q.kay || a === 'pointercancel') { var v = performance.now() - q.t > 90 ? 0 : kis(q.v, -9, 9); C.h = kis(Math.round(C.s + v * .22), 0, 9); return; } if (q.k && !kilitli()) kartSec(+q.k.dataset.no); }); });
    t.addEventListener('wheel', function (e) { C.h = kis((C.h === null ? C.s : C.h) + (e.deltaX + e.deltaY) / 400, 0, 9); clearTimeout(C.w); C.w = setTimeout(function () { C.h = Math.round(C.h); }, 160); }, { passive: true });
  }
  function kartIc(no) {
    var K_ = katildi(no), m = ''; for (var i = 1; i <= 3; i++) m += '<div class="md ' + hali(no, i) + '">' + madalyon(no, i, hali(no, i)) + '</div>';
    return '<div class="pen">' + resim('kart_' + no, 'fon') + (K_ ? '' : '<div class="is">' + resim('isilti') + '</div>') + '<div class="ys"></div>' + canli(no) + (K_ ? '<img class="nt n1" src="' + res('nota1') + '" alt=""><img class="nt n2" src="' + res('nota3') + '" alt="">' : '') + '</div>' + resim('cerceveKart', 'cer') + '<div class="raf">' + m + '</div><div class="cg ' + (K_ ? 'var' : 'yok') + '">' + (K_ ? resim('rozet') : '') + '<span>' + resim('calgi_' + no) + '</span></div>';
  }
  function kartYaz() { C.L.forEach(function (q) { var im = [katildi(q.no), basamak(q.no)].join(); if (q.im === im) return; q.im = im; q.e.classList.toggle('katildi', katildi(q.no)); q.e.querySelector('.kic').innerHTML = kartIc(q.no); }); var v = K().v.orkestra; el.dizi.innerHTML = v.map(function (n) { return '<span class="yuz">' + resim('yuz_' + ARK[n]) + '</span>'; }).join(''); kartKoy(); }
  function kartGit(no, hemen) { if (hemen) { C.s = no - 1; C.h = null; kartKoy(); } else C.h = no - 1; }
  function kartGir() { C.L.forEach(function (q, i) { var u = Math.abs(i - C.s); if (u > 2.6) return; oynat(q.e.lastChild, [{ transform: 'translateY(-' + (H * .9 | 0) + 'px) rotate(-3deg)' }, { transform: 'translateY(2.5%) rotate(1.2deg)', offset: .6 }, { transform: 'translateY(-1%) rotate(-.5deg)', offset: .82 }, { transform: 'none' }], 760, { delay: 60 + (i - C.s + 2) * 70, fill: 'backwards' }); }); }
  function kartKoy() { for (var i = 0; i < 10; i++) { var q = C.L[i], u = i - C.s, a = Math.min(1, Math.abs(u)), s = 1 - .13 * a, g = Math.abs(u) < W / C.ar / 2 + .75; if (g !== q.g) { q.g = g; q.e.style.visibility = g ? 'visible' : 'hidden'; q.e.classList.toggle('gor', g); } if (g) { q.e.style.transform = 'translate3d(' + (u * C.ar).toFixed(1) + 'px,' + (a * 2).toFixed(1) + '%,0) scale(' + s.toFixed(3) + ') rotate(' + kis(u * .8 - C.v * .5, -4, 4).toFixed(2) + 'deg)'; q.e.style.zIndex = 20 - Math.round(Math.abs(u) * 2); } } }
  function kartKare(dt) { if (ekr !== 'sarkilar') return; if (!C.tut) { var o = C.s; if (C.h !== null) { C.s += (C.h - C.s) * (1 - Math.exp(-9 * dt)); if (Math.abs(C.h - C.s) < .002) { C.s = C.h; C.h = null; } C.v = (C.s - o) / Math.max(dt, .001) * .5; } else { if (C.s !== Math.round(kis(C.s, 0, 9))) C.h = Math.round(kis(C.s, 0, 9)); C.v *= Math.exp(-6 * dt); } } if (C.sonS !== C.s || Math.abs(C.v) > .01) { C.sonS = C.s; kartKoy(); } }

  /* ---------- üç basamak ---------- */
  var A = { no: 1 };
  function kartSec(no) { kilitle(.45); A.no = no; ef('isik'); kartGit(no); var k = C.L[no - 1].e.lastChild; zipla(k, .06); setTimeout(function () { if (ekr === 'sarkilar') adimAc(no); }, 230); }
  function adimAc(no) {
    A.no = no; el.aKart.innerHTML = '<div class="ip"></div><div class="kic">' + kartIc(no) + '</div>'; el.aKart.classList.toggle('katildi', katildi(no)); el.adimlar.innerHTML = '';
    for (var i = 1; i <= 3; i++) (function (i) { var h = hali(no, i), d = dugme(el.adimlar, 'ad a' + i + ' ' + (h === 'acik' ? 'acik1' : h), (h === 'acik' ? '<span class="is">' + resim('isilti') + '</span>' : '') + '<div class="md ' + h + '">' + madalyon(no, i, h) + '</div>', 'Basamak ' + i, function () { if (h === 'sonra') { ef('tok'); oynat(d.querySelector('.md'), [{ transform: 'none' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'none' }], 420); var y = el.adimlar.querySelector('.acik1'); if (y) zipla(y.firstChild, .2); return; } basla({ no: no, basamak: i }); }, 'isik'); oynat(d, [{ transform: 'scale(.2) translateY(60%)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .7 }, { transform: 'none' }], 420, { delay: 90 + i * 110, fill: 'backwards' }); })(i);
    ekran('adim'); boyut(); oynat(el.aKart, [{ transform: 'translateX(' + (O.yatay ? 40 : 0) + '%) scale(.8)', opacity: .4 }, { transform: 'none', opacity: 1 }], 380, { easing: 'cubic-bezier(.3,1.4,.5,1)' }); try { if (MV.orkestra && MV.orkestra.tanit && MV.muzik.ctx) MV.orkestra.tanit(no); } catch (e) { } if (MV.anlat) MV.anlat('tan_' + no, { onem: 1, omur: 3, gecik: 2.2 });
  }

  /* ---------- oyuna giriş ---------- */
  var bas_ = null;
  async function basla(v) { kilitle(1.2); bas_ = v; gelis = null; menuIs++; var no = v.no || K_son(); MV.olay('secildi', v); await perde(true); if (bas_ !== v) return; ekran(''); bekleyen(no); kilitle(.4); MV.olay('basla', v); }
  function K_son() { var q = MV.SARKI.findIndex(function (x) { return x && x.id === K().v.last; }); return q > 0 ? q : 1; }
  function sahneAc() { if (!hazir) return; MV.arayuz.ortuyor = false; requestAnimationFrame(function () { setTimeout(function () { bekleyen(0); if (dr.mod === 'oyun' || dr.mod === 'serbest') { ekran('oyun'); perde(false); } }, 60); }); }
  MV.on('sarki', sahneAc); MV.on('basla', function (v) { bas_ = v; menuIs++; });
  MV.on('ekran', function (v) { if (!hazir) return; if (v.ad === 'serbest' || v.ad === 'oyun' && dr.kip !== 'sarki') { el.dinle.classList.remove('var'); sahneAc(); } else if (v.ad === 'kutlama') kutla(); });
  MV.on('menu', function () { if (hazir) menuGel(); else bekMenu = true; }); var bekMenu = false; MV.on('yukle', function (v) { if (window.acilisDol) acilisDol(v.k); });

  /* ---------- duraklatma ---------- */
  MV.on('durdu', function () { if (!hazir) return; duY(); ekran('durak'); kilitle(.2); }); MV.on('devametti', function () { if (hazir) ekran('oyun'); });
  function duY() { el.dKart.innerHTML = resim('yuz_' + (dr.kip === 'sarki' || dr.kip === 'yanki' ? ARK[dr.no] || 'feza' : 'feza')); }
  async function kartlara() { kilitle(.8); gelis = 'sarkilar'; var no = dr.no || siradaki(); await perde(true); ekran('sarkilar'); kartYaz(); kartGit(no, true); kartGir(); MV.olay('menu'); }
  var AY = { orkestra: .7, ses: 1 }, AYK = 'feza-piyano:ayar'; try { var o_ = JSON.parse(localStorage.getItem(AYK) || 'null'); if (o_ && !MV.sessiz) ['orkestra', 'ses'].forEach(function (a) { if (typeof o_[a] === 'number') AY[a] = kis(o_[a], 0, 1); }); } catch (e) { }
  function ayarUygula(yaz) { MV.ayar.ses = AY.ses; MV.ayar.muzik = AY.orkestra; var M = MV.muzik; if (M && M.ctx && M.orkestraYolu) M.orkestraYolu.gain.setTargetAtTime(AY.orkestra / .7, M.ctx.currentTime, .05); if (yaz && !MV.sessiz) try { localStorage.setItem(AYK, JSON.stringify(AY)); } catch (e) { } }
  MV.on('sesacildi', function () { ayarUygula(); });
  function surgu(ana, ad, renk, etiket, im) {
    var s = yap(null, 'sg', ana, '<div class="im">' + im + '</div><div class="yol"><div class="dol"></div><div class="top"></div></div>'), yol = s.querySelector('.yol'), id = null; s.setAttribute('role', 'slider'); s.setAttribute('aria-label', etiket); s.style.setProperty('--r', renk);
    function goster() { s.style.setProperty('--k', AY[ad]); s.classList.toggle('kapali', AY[ad] < .02); } function ayarla(e) { var k = yol.getBoundingClientRect(), y = k.height / 2, v = kis((e.clientX - k.left - y) / (k.width - 2 * y), 0, 1); AY[ad] = v < .04 ? 0 : v > .97 ? 1 : v; goster(); ayarUygula(); }
    s.addEventListener('pointerdown', function (e) { e.stopPropagation(); if (id !== null) return; if (e.target.closest('.im')) { AY[ad] = AY[ad] > .02 ? 0 : .7; goster(); ayarUygula(true); return; } id = e.pointerId; try { s.setPointerCapture(id); } catch (x) { } s.classList.add('tut'); ayarla(e); });
    s.addEventListener('pointermove', function (e) { if (e.pointerId === id) ayarla(e); }); function bit(e) { if (e.pointerId !== id) return; id = null; s.classList.remove('tut'); ayarUygula(true); if (ad === 'orkestra') cal(K().v.orkestra[0] || 1); } ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (a) { s.addEventListener(a, bit); }); goster();
  }

  /* ---------- kutlama ---------- */
  var S = null, kutIs = 0, gecK = null, beklK = function (sn) { return gecK && gecK.b ? Promise.resolve() : Promise.race([bekle(sn), gecK ? gecK.p : bekle(sn)]); }; /* dokununca bekleme biter */
  MV.on('sahnedokun', function () { if (ekr === 'kutlama' && gecK && !gecK.b && !el.kutlama.classList.contains('gosteri')) { gecK.b = true; gecK.c(); } }); MV.on('sonuc', function (v) { S = v; }); MV.on('basla', function () { kutIs++; });
  async function kutla() {
    var j = ++kutIs, v = S || { no: dr.no, basamak: dr.basamak, parlak: 1 }, d = el.kutlama; gecK = {}; gecK.p = new Promise(function (t) { gecK.c = t; }); var sur = function () { return j === kutIs && dr.mod === 'kutlama'; }; d.classList.remove('dugmeli', 'gosteri'); el.kDug.innerHTML = ''; el.kMad.innerHTML = '<span class="is">' + resim('isilti') + '</span>' + (v.oyun ? '<div class="md oyunR">' + resim('d_' + v.oyun) + '</div>' : '<div class="md bitti">' + madalyon(v.no, v.basamak, 'yok') + '</div>'); el.kYil.innerHTML = ''; el.kMad.style.visibility = '';
    ekran('kutlama'); kilitle(.3); oynat(el.kMad, [{ transform: 'scale(.1) rotate(-140deg)', opacity: 0 }, { transform: 'scale(1.18) rotate(8deg)', opacity: 1, offset: .62 }, { transform: 'scale(.96) rotate(-2deg)', offset: .82 }, { transform: 'none' }], 760); ef('isik'); await beklK(.42); if (!sur()) return;
    for (var i = 0; i < (v.parlak || 1); i++) { var y = yap(null, 'ky', el.kYil, resim('yildiz')); oynat(y.firstChild, [{ transform: 'scale(3) rotate(-90deg) translateY(-60%)', opacity: 0 }, { opacity: 1, offset: .5 }, { transform: 'scale(.86) rotate(8deg)', offset: .76 }, { transform: 'none' }], 480); try { MV.muzik.cal(['C4', 'E4', 'G4'][i], MV.muzik.simdi() + .24, .9, .7); } catch (e) { } await beklK(.22); if (!sur()) return; }
    await beklK(.25); if (!sur()) return;
    if (v.yeniArkadas) { await beklK(.8); if (!sur()) return; await gosteri(v, sur); if (!sur()) return; }
    dugmeler(v);
  }
  /* yeni arkadaş çalgısıyla orkestraya katılır (canlı salon, sahne_0 'katil'); on arkadaş olunca ardından büyük konser */
  async function gosteri(v, sur) {
    await perde(true); if (!sur()) return; el.kutlama.classList.add('gosteri'); bekleyen(0); MV.on2.gizli = true; await MV.sahnele.ac(0); if (!sur()) return; MV.on2.gizli = true; var m = MV.sahne[0], p = m.kip('katil', { no: v.yeniArkadas }); await bekle(.1); perde(false); await p; if (!sur()) return; if (v.tamOrkestra) await konserVer(sur, m);
  }
  var gosteriBit = false; MV.on('gosteri', function (v) { if (!hazir) return; if (v.ad === 'alkis') { gosteriBit = true; el.kGec.classList.remove('var'); } if (v.ad === 'cagir') { el.cag.style.left = v.x + 'px'; el.cag.style.top = v.y + 'px'; el.cag.classList.add('var'); } if (v.ad === 'cagirbit' || v.ad === 'alkis') el.cag.classList.remove('var'); }); // alkış başlayınca ileri düğmesi gider
  async function konserVer(sur, m) { await perde(true); if (!sur()) return; var p = m.kip('konser'); await bekle(.25); if (!sur()) return; perde(false); el.kGec.classList.remove('var'); gosteriBit = false; setTimeout(function () { if (sur() && !gosteriBit) el.kGec.classList.add('var'); }, 9000); await p; el.kGec.classList.remove('var'); }
  async function buyukKonser() { kilitle(1); gelis = null; menuIs++; var j = ++kutIs, sur = function () { return j === kutIs; }, m = MV.sahne[0]; await perde(true); ekran('kutlama'); el.kutlama.classList.remove('dugmeli'); el.kutlama.classList.add('gosteri'); el.kDug.innerHTML = ''; await konserVer(sur, m); if (!sur()) return; await perde(true); if (!sur()) return; await bekle(.35); if (sur()) eveDon(); }
  function dugmeler(v) {
    var d = el.kDug; d.innerHTML = ''; el.kGec.classList.remove('var'); if (v.oyun) { dugme(d, 'kck', resim('d_ev'), 'Ana ekran', eveDon); dugme(d, 'ile', resim('d_tekrar'), 'Yeniden', function () { basla({ oyun: v.oyun, no: v.no }); }); dugme(d, 'kck', resim('d_sarki'), 'Şarkılar', kartlara); }
    else { var b_ = v.basamak < 3 && v.yildiz >= v.basamak ? v.basamak + 1 : v.basamak === 3 && v.oran < .45 ? 2 : 0, /* Konser bu kez olmadıysa ortada Çal parlar; öteki düğmeler yerinde */ sn = 0; if (!b_) for (var i = 1; i <= 10; i++) { var n = (v.no - 1 + i) % 10 + 1; if (!katildi(n)) { sn = n; break; } } if (!b_ && !sn) sn = v.no % 10 + 1;
      dugme(d, 'kck', resim('d_tekrar'), 'Yeniden', function () { basla({ no: v.no, basamak: v.basamak }); }); // ortadaki iri düğme sıradakini gösterir: aynı şarkının yeni basamağı ya da el sallayan yeni arkadaş
      dugme(d, 'ile', '<span class="is">' + resim('isilti') + '</span><div class="md acik">' + (b_ ? madalyon(v.no, b_, 'acik') : '<div class="mic ark" style="background-image:url(' + res('kart_' + sn) + ')">' + canli(sn) + '</div>' + resim('cerceve', 'cr')) + '</div><span class="ok">' + resim('d_ileri') + '</span>', 'Sonraki', function () { if (b_) basla({ no: v.no, basamak: b_ }); else { gelis = 'sarkilar'; perde(true).then(function () { MV.olay('menu'); adimAc(sn); C.s = sn - 1; }); } }, 'isik'); dugme(d, 'kck', resim('d_sarki'), 'Şarkılar', kartlara); }
    el.kutlama.classList.add('dugmeli'); kilitle(.35);
  }

  /* ---------- kurulum ---------- */
  function olc() { var gv = MV.guvenli; W = MV.en || innerWidth; H = MV.boy || innerHeight; O.ust = Math.ceil(gv.ustPx); O.alt = Math.ceil(gv.altPx); O.yatay = W >= H; O.kisa = H < 560; b = O.yatay ? kis(Math.min(W / 1366 * 1.02, H / 1024), .5, 1.25) : kis(W / 900, .5, 1.15); }
  function boyut() {
    if (!hazir) return; olc(); var st = kok.style, en = Math.min(W * .86, 1180 * b), yer = O.yatay ? H * .275 : H * .26, eb = 0, ej = 0; var kalabalik = K().v.orkestra.length >= 7; SATIR.forEach(function (s, j) { if (kalabalik && O.yatay && j) return; var f = Math.min(en / Math.max.apply(0, s.map(gen)), yer / (s.length * 1.10)); if (f > eb * 1.04) { eb = f; ej = j; } }); baslikKur(ej); el.baslik.style.fontSize = eb.toFixed(1) + 'px';
    st.setProperty('--b', b.toFixed(3)); st.setProperty('--ust', O.ust + 'px'); st.setProperty('--alt', O.alt + 'px'); kok.classList.toggle('yatay', O.yatay); kok.classList.toggle('dik', !O.yatay); kok.classList.toggle('kisa', O.kisa);
    var kh = H - O.ust - O.alt - 112 * b, cw = Math.min(kh / 680 * 440, W * (O.yatay ? .36 : .76)); C.cw = cw; C.ar = cw * 1.04; st.setProperty('--cw', cw.toFixed(1) + 'px'); st.setProperty('--cw2', Math.min((H - O.ust - O.alt) * (O.yatay ? .96 : .58) / 680 * 440, W * (O.yatay ? .40 : .72)).toFixed(1) + 'px'); kartKoy();
  }
  var NOTAIM = '<img src="' + res('nota1') + '" alt="">';
  async function kur() {
    if (!MV.sahne || !MV.sahne[0]) await new Promise(function (t) { var e = document.createElement('script'); e.src = 'src/sahne_0.js'; e.onload = e.onerror = t; document.body.appendChild(e); });
    kok = document.getElementById('arayuz'); kok.innerHTML = ''; olc();
    yap('perde', 'perdeler', kok); yap('pSol', 'pr', el.perde).style.backgroundImage = yap('pSag', 'pr sag', el.perde).style.backgroundImage = 'url(' + res('perde') + ')'; el.pSag.style.transform = 'scaleX(-1)'; yap(null, 'pyer', el.perde); yap('bek', 'bek', kok); await MV.nefes();
    yap('oyunUst', 'oust', kok); el.dinle = dugme(el.oyunUst, 'dnl', resim('d_dinle'), 'Dinle', function () { MV.olay('dinle'); el.dinle.classList.add('calar'); }); dugme(el.oyunUst, 'dur', resim('d_dur'), 'Durdur', function () { if (P.kapali) return; MV.olay('durdur'); });
    yap('menu', 'ek menu', kok); yap('baslik', 'baslik', el.menu); el.baslik.setAttribute('role', 'heading'); el.baslik.setAttribute('aria-label', "Feza'nın Piyano Sahnesi"); var o_o = yap(null, 'orta', el.menu), o = yap(null, 'gr', o_o); dugme(o, 'yan', resim('d_yanki'), 'Yankı', function () { basla({ oyun: 'yanki', no: 1 }); }, 'isik'); dugme(o, 'yan', resim('d_hangi'), 'Hangi tuş', function () { basla({ oyun: 'hangi', no: K_son() }); }, 'isik'); el.oynat = dugme(o_o, 'oynat', resim('d_oynat'), 'Oyna', sarkilaraGit, 'isik'); o = yap(null, 'gr', o_o); dugme(o, 'yan', resim('d_serbest'), 'Serbest sahne', function () { basla({ oyun: 'serbest', no: K_son() }); }, 'isik'); el.konser = dugme(o, 'yan', resim('d_konser'), 'Büyük konser', buyukKonser, 'isik'); await MV.nefes();
    el.menu.addEventListener('pointerdown', function (e) { if (ekr !== 'menu' || kilitli() || e.target.closest('.dg')) return; idle = 0; MV.sahne[0].dokun(e.clientX, e.clientY); });
    yap('sarkilar', 'ek sarkilar', kok); kartKur(); var u = yap(null, 'sust', el.sarkilar); dugme(u, 'evd', resim('d_ev'), 'Ana ekran', eveDon); yap('dizi', 'dizi', u); yap(null, 'evd', u); await MV.nefes();
    yap('adim', 'ek adim', kok); dugme(el.adim, 'evd geri', resim('d_geri'), 'Geri', function () { ekran('sarkilar'); kartYaz(); kartGit(A.no, true); }); yap('aKart', 'kart buyuk gor', el.adim); yap('adimlar', 'adimlar', el.adim); el.aKart.addEventListener('pointerdown', function () { if (kilitli()) return; zipla(el.aKart, .04); cal(A.no); });
    yap('durak', 'ek durak', kok); var p = yap(null, 'panel', el.durak); yap('dKart', 'dyuz', p); dugme(p, 'devam', resim('d_devam'), 'Devam', function () { MV.olay('devam'); }); var ik = yap(null, 'ikili', p); dugme(ik, 'kck', resim('d_tekrar'), 'Yeniden', function () { basla(dr.kip === 'sarki' ? { no: dr.no, basamak: dr.basamak } : { oyun: dr.kip, no: dr.no }); }); dugme(ik, 'kck', resim('d_sarki'), 'Şarkılar', kartlara); dugme(ik, 'kck', resim('d_ev'), 'Ana ekran', eveDon); var sg = yap(null, 'sag', p); surgu(sg, 'orkestra', '#a26cf2', 'Orkestra', resim('calgi_10')); surgu(sg, 'ses', '#ff5a7d', 'Anlatıcı', '<svg viewBox="0 0 100 100"><path d="M50 12C76 12 93 26 93 46S76 80 52 80L30 94L33 76C16 71 7 60 7 46C7 26 24 12 50 12Z" fill="#fff" stroke="' + INK + '" stroke-width="7"/><path d="M28 40C40 46 60 46 72 40C70 58 62 66 50 66S30 58 28 40Z" fill="#d42a5c" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/></svg>'); await MV.nefes();
    yap('kutlama', 'ek kutlama', kok); yap('kYil', 'kYil', el.kutlama); yap('kMad', 'kMad', el.kutlama); yap('kDug', 'kDug', el.kutlama); yap('cag', 'cag', el.kutlama, '<b></b><b></b>' + resim('el', 'cel')); el.kGec = dugme(el.kutlama, 'gec', resim('d_ileri'), 'İleri', function () { MV.sahne[0].gec(); el.kGec.classList.remove('var'); });
    el.el = yap(null, 'el', kok, resim('el')); el.el.remove(); EK.forEach(function (a) { el[a].inert = true; });
    hazir = true; boyut(); ayarUygula(); if (bekMenu) MV.on('hazir', menuGel); addEventListener('pointerdown', function () { idle = 0; }, true);
    addEventListener('keydown', function (e) { if (e.key !== 'Escape' || e.repeat) return; if (dr.mod === 'oyun' || dr.mod === 'serbest') MV.olay('durdur'); else if (dr.mod === 'durdu') MV.olay('devam'); else if (ekr === 'adim') { ekran('sarkilar'); kartYaz(); } else if (ekr === 'sarkilar') eveDon(); });
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); }); document.addEventListener('touchmove', function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false }); document.addEventListener('dblclick', function (e) { e.preventDefault(); });
    var L = ['yildiz', 'cerceve', 'cerceveKart', 'isilti', 'rozet', 'adim_1', 'adim_2', 'adim_3', 'yuz_feza', 'd_ileri', 'd_tekrar', 'd_geri', 'd_ev', 'nota1', 'nota3']; for (var i = 1; i <= 10; i++) L.push('kart_' + i, 'yuz_' + ARK[i], (katildi(i) ? 'cal_' : 'selam_') + ARK[i], 'calgi_' + i); (function f() { var x = L.shift(); if (!x) return; var i = new Image(); i.onload = i.onerror = function () { setTimeout(f, 25); }; i.src = res(x); on.push(i); })();
    if (MV.q.has('kartlar')) MV.on('acildi', function () { setTimeout(sarkilaraGit, 900); });
  }
  var on = [];
  MV.arayuz = { ortuyor: false, perde: perde, git: { sarkilar: sarkilaraGit, ev: eveDon, adim: adimAc, basla: basla, konser: buyukKonser }, get ekran() { return ekr; }, kart: C };
  MV.on('kayitbitti', function () { el.dinle && el.dinle.classList.remove('calar'); });
  MV.on('vurus', function () { }); var sonV = -1;
  MV.ekle({ ad: 'arayuz', sira: 95, kur: kur, boyut: function () { boyut(); if (MV.sahnele && MV.sahnele.no === 0 && MV.sahne[0]) MV.sahne[0].boyut(); }, guncelle: function () {
    if (!hazir) return; var dt = MV.ctx.dtGercek; kartKare(dt); elKare(dt); if (dr.mod === 'serbest' && dr.serbest) el.dinle.classList.toggle('var', dr.serbest.kayit > 3); else el.dinle.classList.remove('var');
    if (ekr === 'menu' && el.hf) { var T = MV.muzik.T; if (T.calisir) { var v = Math.floor(T.y); if (v !== sonV) { sonV = v; var q = el.hf[v % el.hf.length]; if (q) oynat(q.firstChild, [{ transform: 'none' }, { transform: 'translateY(-16%) scale(.95,1.08)', offset: .35 }, { transform: 'scale(1.06,.94)', offset: .75 }, { transform: 'none' }], 460); } } } // başlık harfleri şarkının vuruşlarında sırayla zıplar
  } });
})();
