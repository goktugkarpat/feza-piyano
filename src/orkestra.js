/* Orkestra: on arkadaşın çalgısı + arp ve kontrbas. Örnekler sesler/calgilar.js (kaynak ve lisans: sesler/KAYNAKLAR.md). Sahibi: ses.
   MV.orkestra.kur(uyeler, {basamak})      uyeler: [1,4,…] (1 üçgen zil, 2 çıngırak, 3 keman, 4 tahta blok, 5 çan, 6 kazoo, 7 marakas, 8 çelesta, 9 tuba, 10 davul). basamak 1 sade · 2 orta · 3 dolu
   MV.orkestra.planla(no, a, b, zamanFn, {guc, basamak})   şarkının [a,b) vuruşlarını bir kez planlar; zamanFn(vuruş) → AudioContext zamanı
   MV.orkestra.dur(kuyruk=.12)             planlanmış bütün sesleri temiz keser (şarkıdan çıkış, başa dönüş). Bekleme için gerekmez: planlama durunca son sesler kendiliğinden söner.
   MV.orkestra.tek(uye, guc, key)          arkadaşa dokununca tek ses · .tanit(uye) kendi çalgısıyla iki ölçülük solo, süresini (sn) döndürür
   MV.orkestra.kis(k, sn)                  söz sırasında kısma (anlat.js kullanır)
   MV.orkestra.serbest(akor, a, b, zamanFn)  serbest sahne eşliği, 4/4
   Olay: 'calgi' {uye, guc, key}           o çalgı duyulduğu an (arkadaş o vuruşta kıpırdasın diye); sessizde de gelir
   Veri: AKOR[no] = [[vuruş, akor]…] · CUMLE[no] · YARI[no] */
(function () {
  'use strict';
  const MV = window.MV, O = MV.orkestra = { hazir: false, uyeler: [], basamak: 2 }, kis = (x, a, b) => x < a ? a : x > b ? b : x;
  const C4 = b => { const o = []; for (let i = 0; i < b.length; i += 2) o.push([+b[i], b[i + 1]]); return o; }, A = s => C4(s.split(' '));
  O.AKOR = [null,
    A('0 C 8 G7 12 C 24 G7 28 C'),
    A('0 C 16 F 20 C 24 Dm 28 G7 32 C 48 F 52 C 56 G7 60 C'),
    A('0 C 4 G7 8 C 12 G7 16 C 22 Am 24 C 28 G7 32 C 36 G7 40 C 44 G7 48 C 54 Am 56 G7 59 C'),
    A('0 C 12 G7 28 C'),
    A('0 C 18 F 20 C 26 F 28 C 50 G7 52 C 58 G7 60 C'),
    A('0 C 4 Dm 8 G7 12 C 20 Dm 24 G7 28 C'),
    A('0 F 4 C 6 F 10 Dm 12 C 14 F 20 C 22 F 26 Dm 28 C 30 F'),
    A('0 C 4 F 6 C 8 F 10 C 12 G7 14 C 18 F 20 C 22 G7 24 C 26 F 28 C 30 G7 32 C 36 F 38 C 40 F 42 C 44 G7 46 C'),
    A('0 G7 4 C 12 G7 20 Dm 24 G7 28 C 44 F 46 C 48 Dm 52 F 56 G7 60 C 62 G7 64 C'),
    A('0 G7 3 C 6 G7 12 C 18 F 21 C 23 G7 24 C')];
  const c4 = (a, s, n) => Array.from({ length: n }, (_, i) => [a + i * s, a + i * s + s]);
  O.CUMLE = [null, c4(0, 8, 4), c4(0, 16, 4), c4(0, 16, 4), c4(0, 8, 4), c4(0, 16, 4), c4(0, 8, 4), c4(0, 8, 4), c4(0, 16, 3), [[3, 20], [20, 36], [36, 52], [52, 68]], [[2, 8], [8, 14], [14, 20], [20, 27]]];
  O.YARI = { 2: c4(0, 8, 8), 3: c4(0, 8, 8), 5: c4(0, 8, 8), 8: c4(0, 8, 6), 9: [[3, 12], [12, 20], [20, 28], [28, 36], [36, 44], [44, 52], [52, 60], [60, 68]] };
  /* ---------- düzenlemeler: yarım vuruşluk adımlar; rakam = güç. 5 ve üstü hep, 4 basamak 2'den, 1-3 yalnız konserde ---------- */
  const DZ = [null,
    /* 1 çayır, hoplayan   */ { sal: .06, bas: '6...5...', arp: '..5...5.', u: '5.......', c: '......4.', b: '..5...42', m: '..5.2.5.', d: '6.......', r: '......4.', t: '6...5...', k: 'kesik', K: '..5...5.', ca: '5.......', ce: '..4.5.4.', ka: 1 },
    /* 2 kızak             */ { sal: 0, bas: '6...5...', arp: '..5...5.', u: '....5...', c: '63536353', b: '..4...4.', m: '..5...5.', d: '6...4...', r: '..4...5.', t: '6...5...', k: 'kesik', K: '4.5.4.5.', ca: '6.......', ce: '....5.4.', ka: 1 },
    /* 3 bulut konseri     */ { sal: 0, bas: '6.......', arp: '5.4.5.4.', u: '5.......', c: '......2.', b: '....2...', m: '....5...', d: '5.......', r: '......3.', t: '5.......', k: 'uzun', K: '', ca: '5.......', ce: '..5...4.', ka: 1 },
    /* 4 gölet, salınan    */ { sal: .10, bas: '6..45...', arp: '..5...5.', u: '......5.', c: '..4...4.', b: '5.34.54.', m: '3.5.3.5.', d: '6...4...', r: '..4...4.', t: '6...5...', k: 'kesik', K: '..5...5.', ca: '5.......', ce: '....5.4.', ka: 1 },
    /* 5 sabah, çalar saat */ { sal: 0, bas: '6.......', arp: '5...4...', u: '....5...', c: '......4.', b: '5.2.5.2.', m: '..4...5.', d: '5.......', r: '......3.', t: '6...4...', k: 'uzun', K: '', ca: '6...5...', ce: '..4...5.', ka: 1 },
    /* 6 bal bahçesi       */ { sal: 0, bas: '6...5...', arp: '..5.4.5.', u: '5.......', c: '....4...', b: '...4..5.', m: '53435343', d: '5...3...', r: '..4...4.', t: '6...5...', k: 'kesik', K: '....5.4.', ca: '5.......', ce: '..5...4.', ka: 2 },
    /* 7 ceviz dansı       */ { sal: .05, bas: '6..5.5..', arp: '..5..5..', u: '....5...', c: '..4...4.', b: '6..5..5.', b2: '..5.5...', m: '53545354', d: '6.....4.', r: '..4...5.', t: '6..5....', k: 'kesik', K: '..5..5..', ca: '5.......', ce: '....4.5.', ka: 1 },
    /* 8 gece              */ { sal: 0, bas: '5.......', arp: '5...4...', u: '......5.', c: '......2.', b: '....3...', m: '....5...', d: '5.......', r: '......2.', t: '5.......', k: 'uzun', K: '', ca: '5.......', ce: '5.4.5.4.', ka: 1 },
    /* 9 çiftlik bandosu   */ { sal: .04, bas: '6...5...', arp: '..5...5.', u: '......5.', c: '..4...4.', b: '..4..45.', m: '..5...5.', d: '6...5...', r: '..5...5.', t: '7...6...', k: 'kesik', K: '..5...5.', ca: '5.......', ce: '....5.4.', ka: 1 },
    /* 10 vals             */ { sal: 0, bas: '6.....', arp: '..5.5.', u: '5.....', c: '..4.4.', b: '....5.', m: '..5.4.', d: '6.....', r: '..4.4.', t: '6.....', k: 'uzun', K: '', ca: '5.....', ce: '..4.5.', ka: 1 }];
  const SRB = { sal: .03, bas: '6...5...', arp: '..5...5.', u: '5.......', c: '..4...4.', b: '..5...4.', m: '..5...5.', d: '6...4...', r: '..4...5.', t: '6...5...', k: 'uzun', K: '', ca: '5.......', ce: '....5.4.', ka: 1 }; // serbest sahne
  /* çalgı: güç, yer (sol-sağ), yankı payı, önden başlama (yavaş giren çalgı vuruşta duyulsun) */
  const CG = { ucgen: [.50, .5, .35, 0], cingirak: [.44, -.5, .2, 0], keman: [.46, -.35, .45, .05], kesik: [.50, -.35, .35, .012], blok: [.56, .4, .15, 0], can: [.54, .3, .4, 0], kazoo: [.52, .2, .25, .02], marakas: [.54, .55, .1, .004], celesta: [.42, -.2, .45, 0], tuba: [.54, .12, .15, .02], davul: [.66, 0, .08, 0], trampet: [.42, .1, .15, 0], bas: [.52, 0, .06, .004], arp: [.44, -.12, .3, 0] };
  const UYE = { ucgen: 1, cingirak: 2, keman: 3, kesik: 3, blok: 4, can: 5, kazoo: 6, marakas: 7, celesta: 8, tuba: 9, davul: 10, trampet: 10 };
  /* ---------- örnekler ---------- */
  const T = {}; let ctx = null, cik = null, duy = null, kisik = 1, canli = new Set(), sira = [], sonK = {};
  const SESSIZ = MV.sessiz && !MV.sesDene;
  function betik(ad) { return new Promise(t => { const e = document.createElement('script'); e.async = true; e.src = 'sesler/' + ad + '.js'; e.onload = () => t(true); e.onerror = () => t(false); document.body.appendChild(e); }); }
  O.betik = betik;
  O.coz = async function (b64, hz) { const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new OAC(1, 1, hz || 44100), u = await MV.b64(b64); return new Promise(t => { const p = c.decodeAudioData(u.buffer, t, () => t(null)); if (p && p.catch) p.catch(() => t(null)); }); };
  function bas(b) { const x = b.getChannelData(0), n = Math.min(x.length, b.sampleRate * .12 | 0); let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(x[i])); m = Math.max(.002, m * .03); for (let i = 0; i < n; i++) if (Math.abs(x[i]) > m) return Math.max(0, i / b.sampleRate - .001); return 0; } // mp3 başındaki boşluk atlanır
  let yukleniyor = null;
  O.yukle = () => yukleniyor || (yukleniyor = (async () => {
    if (!(window.OfflineAudioContext || window.webkitOfflineAudioContext)) return; if (!window.SES_CALGI && !await betik('calgilar')) { yukleniyor = null; return; } const E = window.SES_CALGI;
    for (const k of Object.keys(E)) { const [ad, n] = k.split('_'), b = await O.coz(E[k]); E[k] = null; if (b) (T[ad] = T[ad] || []).push({ n: +n, b, bas: bas(b) }); await MV.nefes(0); }
    delete window.SES_CALGI; for (const k in T) T[k].sort((a, b) => a.n - b.n); O.hazir = true;
  })());
  function bagla() { // motorun ses yolu; bağlam değişirse yeniden bağlanır
    const M = MV.muzik; if (!M || !M.ctx) return false; if (ctx === M.ctx && cik) return true; ctx = M.ctx; canli.clear(); cik = ctx.createGain(); cik.gain.value = duzey(); duy = ctx.createGain(); duy.gain.value = kisik; cik.connect(duy); duy.connect(M.orkestraYolu || M.ana || ctx.destination); return true;
  }
  function duzey() { const n = O.uyeler.length; return [0, .66, .86, 1][O.basamak] / (1 + .035 * Math.max(0, n - 3)); }
  /* ---------- tek ses ---------- */
  const TONLU = { keman: 1, kesik: 1, can: 1, kazoo: 1, celesta: 1, tuba: 1, bas: 1, arp: 1 };
  function vur(ad, t, guc, midi, sure, yer) { // t: simdi() ölçeği; guc 0..1
    const uye = UYE[ad]; if (uye) { sira.push({ t, uye, guc, midi }); if (sira.length > 400) sira.splice(0, 200); }
    if (!O.hazir || !bagla()) return; const L = T[ad]; if (!L) return; let o;
    if (TONLU[ad]) { o = L[0]; for (const x of L) if (Math.abs(x.n - midi) < Math.abs(o.n - midi)) o = x; } else { if (ad === 'blok') { const u = L.filter(x => (x.n >> 1) === (midi ? 1 : 0)); o = u[(sonK.blok = (sonK.blok | 0) + 1) % u.length]; } else if (ad === 'ucgen') o = L[midi === 2 ? 2 : (sonK.u = (sonK.u | 0) + 1) % 2]; else { const s = sonK[ad] = ((sonK[ad] | 0) + 1) % L.length; o = L[s]; } if (!o) return; }
    const K = CG[ad], s = ctx.createBufferSource(), g = ctx.createGain(), z = Math.max(ctx.currentTime + .002, MV.muzik.sesZamani(t) - K[3]), h = TONLU[ad] ? Math.pow(2, (midi - o.n) / 12) : 1, G = K[0] * Math.pow(guc, 1.25) * 1.5 * carp;
    s.buffer = o.b; s.playbackRate.value = h; g.gain.setValueAtTime(ad === 'keman' || ad === 'kazoo' ? .0001 : G, z); if (ad === 'keman' || ad === 'kazoo') g.gain.linearRampToValueAtTime(G, z + (ad === 'keman' ? .09 : .04)); s.connect(g);
    let son = g; if (ctx.createStereoPanner) { son = ctx.createStereoPanner(); son.pan.value = yer === undefined ? K[1] : yer; g.connect(son); } son.connect(cik);
    let y = null; if (MV.muzik.yanki) { y = ctx.createGain(); y.gain.value = K[2] * .5 * cik.gain.value * kisik; son.connect(y); y.connect(MV.muzik.yanki); }
    const uz = (o.b.duration - o.bas) / h, v = { z, s, g, bit(an, ku) { if (v.b && v.b <= an) return; v.b = an; try { if (an <= v.z) { s.stop(0); return; } g.gain.cancelScheduledValues(an); g.gain.setTargetAtTime(0, an, ku / 4); s.stop(an + ku * 1.5); } catch (e) { } } };
    s.onended = () => { canli.delete(v); s.disconnect(); g.disconnect(); son.disconnect(); if (y) y.disconnect(); }; s.start(z, o.bas); canli.add(v);
    if (sure && sure < uz) { const an = z + Math.max(.05, sure), ku = ad === 'keman' ? .22 : ad === 'arp' || ad === 'celesta' || ad === 'can' ? .3 : .12; g.gain.setTargetAtTime(0, an, ku / 4); try { s.stop(an + ku * 1.5); } catch (e) { } v.b = 0; }
    if (canli.size > 40) { const e = canli.values().next().value; if (e !== v) e.bit(ctx.currentTime, .05); }
  }
  /* ---------- akor ---------- */
  const KOK = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const sesler = {}; function akorSes(a) { if (sesler[a]) return sesler[a]; const r = KOK[a[0]], m = a[1] === 'm'; return sesler[a] = { r, p: [r, (r + (m ? 3 : 4)) % 12, (r + 7) % 12], y: a.endsWith('7') ? (r + 10) % 12 : -1 }; }
  function yakin(p, m) { let e = m, k = 99; for (let d = -6; d <= 6; d++) if (((m + d - p) % 12 + 12) % 12 === 0 && Math.abs(d) < k) { k = Math.abs(d); e = m + d; } return e; }
  function sec(P, m) { return P.map(p => yakin(p, m)).sort((a, b) => Math.abs(a - m) - Math.abs(b - m))[0]; }
  function kokBas(pc, alt) { let m = alt; while (((m - pc) % 12 + 12) % 12) m++; return m; }
  function akorda(L, b) { let o = L[0], i = 0; for (; i < L.length && L[i][0] <= b + 1e-6; i++) o = L[i]; return { ad: o[1], bas: o[0], son: i < L.length ? L[i][0] : 1e9 }; }
  function sac(b, k) { const s = Math.sin(b * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); } // aynı vuruş hep aynı küçük oynama
  /* ---------- düzenleme ---------- */
  function adim(D, L, V, b, son, basta, ezgi, zf, U, y) {
    const st = Math.round((b % V) * 2), i = Math.floor(b / V + 1e-6), sal = st % 2 ? D.sal : 0, t = zf(b + sal), bv = Math.max(.12, zf(b + sal + .5) - t) * 2; if (!isFinite(t)) return; // bv: bir vuruşun süresi
    const ak = akorda(L, b), P = akorSes(ak.ad), bitis = b >= son - 1e-6, x = k => t + (sac(b, k) - .5) * .010, g = (n, k) => kis(n / 9 * (.94 + .12 * sac(b, k + 50)), 0, 1);
    if (bitis) { if (b > son + 1e-6) return; // son uzun nota: hep birlikte bir vuruş, sonra çınlasın
      vur('bas', t, .72, kokBas(P.r, 36), 3 * bv); [0, 1, 2, 3, 4].forEach(j => vur('arp', t + j * .05, .6 - j * .05, kokBas(P.p[j % 3], 52 + j * 4), 4 * bv));
      if (U[1]) vur('ucgen', x(1), .8); if (U[2]) vur('cingirak', x(2), .8); if (U[3]) { vur('keman', t, .62, sec(P.p, 67), 2.6 * bv); vur('keman', t, .5, sec(P.p, 60), 2.6 * bv, .1); } if (U[4]) { vur('blok', x(4), .7); vur('blok', zf(b + 1), .7, 1); } if (U[5]) vur('can', x(5), .7, yakin(P.r, 72)); if (U[6]) vur('kazoo', t, .5, sec(P.p, 64), 1.8 * bv); if (U[7]) vur('marakas', x(7), .75); if (U[8]) [0, 1, 2, 3].forEach(j => vur('celesta', t + .12 + j * .09, .6, kokBas(P.p[j % 3], 74 + j * 4))); if (U[9]) vur('tuba', x(9), .8, kokBas(P.r, 36), 1.6 * bv); if (U[10]) vur('davul', t, .85); return; }
    const oku = s => { const n = s ? +s[st] || 0 : 0; return n >= 5 || n >= 4 && y >= 2 || n && y >= 3 ? n : 0; }; let n;
    /* temel: kontrbas ve arp hep var */
    const besli = st >= D.bas.length / 2 && ak.bas < i * V + 1e-6; if (n = oku(D.bas)) vur('bas', x(11), g(n, 11) * (U[9] ? .6 : 1), kokBas(besli ? P.p[2] : P.r, 38), 1.2 * bv);
    if (n = oku(D.arp)) { const q = P.y >= 0 ? [P.r, P.p[1], P.y] : P.p, m = 57; if (D.k === 'uzun') vur('arp', x(12), g(n, 12), yakin(q[(st >> 1) % 3], m + (st >> 1) * 2), 1.6 * bv); else q.forEach((p, j) => vur('arp', x(12) + j * .012, g(n, 12) * .72, yakin(p, m), .9 * bv)); }
    /* arkadaşlar */
    if (U[10]) { if (n = oku(D.d)) vur('davul', x(10), g(n, 10)); if (n = oku(D.r)) vur('trampet', x(13), g(n, 13)); if (y >= 3 && i % 4 === 3 && st >= V * 2 - 3 && !(n = oku(D.r))) vur('trampet', x(13), .3 + .08 * (st - V * 2 + 3)); }
    if (U[9] && (n = oku(D.t))) vur('tuba', x(9), g(n, 9), kokBas(besli ? P.p[2] : P.r, 36), (D.k === 'uzun' ? 2.2 : .7) * bv);
    if (U[7] && (n = oku(D.m))) vur('marakas', x(7), g(n, 7));
    if (U[4] && (n = oku(D.b2 && i % 2 ? D.b2 : D.b))) vur('blok', x(4), g(n, 4), (st >> 1) % 2);
    if (U[2] && (n = oku(D.c))) vur('cingirak', x(2), g(n, 2));
    if (U[1] && (n = oku(D.u)) && (y >= 3 || i % 2 === 0 || O.uyeler.length < 3)) vur('ucgen', x(1), g(n, 1));
    if (U[5] && (n = oku(D.ca)) && (i % 2 === 0 || y >= 3 && D === DZ[5])) vur('can', x(5), g(n, 5), yakin(st ? P.p[2] : P.r, 72), 2.5 * bv);
    if (U[8] && (n = oku(D.ce))) vur('celesta', x(8), g(n, 8), yakin(P.p[(st + i) % 3], 79 + (st >> 1) * 2), 1.6 * bv);
    if (U[3]) {
      if (D.k === 'uzun') { const bs = Math.max(ak.bas, i * V); if (Math.abs(b - bs) < 1e-6) { const s = (Math.min(ak.son, (i + 1) * V) - b) * bv; sonK.k = sec(P.p, sonK.k ? kis(sonK.k, 62, 69) : 65); vur('keman', t, .52, sonK.k, s * .97); if (y >= 3) vur('keman', t, .42, sec(P.p.filter(p => (sonK.k - p) % 12), 59), s * .97, .05); } }
      else if (n = oku(D.K)) { const m = sec(P.p, 65); vur('kesik', x(3), g(n, 3), m, .4); if (y >= 3) vur('kesik', x(3) + .006, g(n, 3) * .8, sec(P.p.filter(p => (m - p) % 12), 60), .4, .05); }
    }
    if (U[6] && st % 2 === 0) { const h = st >> 1, m = sec(P.p.slice(1), 63); if (D.ka === 2 ? h % 2 === 0 : h === V - 2 && (i % 2 || y >= 3)) vur('kazoo', x(6), D.ka === 2 ? .55 : .5, m, Math.min(D.ka === 2 ? 1.5 : 1.6, ak.son - b) * bv * .92); }
    /* uzun notada küçük cevap: ezgi susarken çelesta ya da çan */
    if (ezgi && y >= 2 && (U[8] || U[5])) for (const q of ezgi) if (q.d >= 3 && b > q.b + 1 && b < q.b + q.d - .4 && (b - q.b) * 2 % 1 < .01 && st % 2 === 0) { const j = Math.round(b - q.b); if (U[8]) vur('celesta', x(14), .5, yakin(P.p[(j + 1) % 3], 84 - j * 2), bv); else vur('can', x(14), .4, yakin(P.p[j % 3], 74), bv); }
  }
  function secUye(b, y) { // Tanış'ta kalabalık olmasın: her sekiz vuruşta sıradaki üç arkadaş çalar, herkese sıra gelir
    const L = O.uyeler, U = {}, blok = Math.floor(b / 8); if (y >= 2 || L.length <= 3) L.forEach(u => U[u] = 1); else for (let i = 0; i < 3; i++) U[L[(blok * 3 + i) % L.length]] = 1; return U;
  }
  O.kur = function (uyeler, a) { O.uyeler = [...new Set((uyeler || []).map(Number))].filter(u => u >= 1 && u <= 10); if (a && a.basamak) O.basamak = kis(a.basamak | 0, 1, 3); sonK = {}; if (cik) cik.gain.setTargetAtTime(duzey(), ctx.currentTime, .05); };
  const cevir = zf => { const k = MV.muzik.sesZamani(0); return b => zf(b) - k; }; let carp = 1; // zf ses bağlamı zamanı verir; içeride simdi() ölçeği kullanılır
  O.planla = function (no, a, b, zf, v) {
    if (v && v.basamak && v.basamak !== O.basamak) O.kur(O.uyeler, { basamak: v.basamak }); zf = cevir(zf); carp = v && v.guc || 1; const S = MV.SARKI && MV.SARKI[no], D = DZ[no]; if (!S || !D || !(b > a)) return; const V = S.olcu, e = S.notalar, sonN = e[e.length - 1].b;
    for (let k = Math.ceil(a * 2 - 1e-6); k / 2 < b - 1e-6; k++) adim(D, O.AKOR[no], V, k / 2, sonN, e[0].b, e, zf, secUye(k / 2, O.basamak), O.basamak); carp = 1;
  };
  O.dur = function (ku) { sira.length = 0; if (ctx) canli.forEach(v => v.bit(ctx.currentTime, ku || .12)); };
  O.kis = function (k, sn) { kisik = k; if (duy) duy.gain.setTargetAtTime(k, ctx.currentTime, (sn || .25) / 3); };
  const TEK = { 1: ['ucgen'], 2: ['cingirak'], 3: ['kesik', 67], 4: ['blok'], 5: ['can', 72], 6: ['kazoo', 64, .5], 7: ['marakas'], 8: ['celesta', 79], 9: ['tuba', 43, .45], 10: ['davul'] };
  O.tek = function (uye, guc, key, t) { const a = TEK[uye]; if (!a) return; if (cik) cik.gain.setTargetAtTime(Math.max(duzey(), .8), ctx.currentTime, .01); vur(a[0], t === undefined ? MV.muzik.simdi() : t, guc || .75, key ? MV.midi(key) : a[1], a[2]); };
  /* solo: [vuruş, güç, midi, süre, çalgı] */
  const SOLO = { 1: [[0, 7], [1, 5], [2, 7], [2.5, 5], [3, 8]], 2: [[0, 7], [.5, 5], [1, 7], [1.5, 5], [2, 7], [2.5, 5], [3, 8]], 3: [[0, 7, 67, .9, 'keman'], [1, 7, 72, .9, 'keman'], [2, 7, 71, .9, 'keman'], [3, 8, 72, 1.8, 'keman']], 4: [[0, 7], [.5, 5, 1], [1, 7], [1.75, 5, 1], [2, 7], [2.5, 6, 1], [3, 8]], 5: [[0, 7, 72], [1, 7, 67], [2, 8, 72]], 6: [[0, 7, 64, .4], [.5, 7, 65, .4], [1, 7, 67, .9], [2, 7, 65, .4], [2.5, 7, 62, .4], [3, 8, 60, 1.4]], 7: [[0, 7], [.5, 5], [.75, 5], [1, 7], [1.5, 6], [2, 7], [2.5, 5], [2.75, 5], [3, 8]], 8: [[0, 7, 72], [.5, 7, 76], [1, 7, 79], [1.5, 7, 84], [2, 6, 83], [2.5, 6, 79], [3, 8, 84]], 9: [[0, 8, 36, .5], [1, 7, 43, .5], [2, 8, 36, .5], [2.5, 7, 40, .3], [3, 8, 36, 1.2]], 10: [[0, 8], [1, 7, 0, 0, 'trampet'], [1.5, 6, 0, 0, 'trampet'], [2, 8], [2.5, 6, 0, 0, 'trampet'], [2.75, 6, 0, 0, 'trampet'], [3, 9]] };
  O.tanit = function (uye, bpm) { const L = SOLO[uye]; if (!L) return 0; const h = 60 / (bpm || 112), t0 = MV.muzik.simdi() + .08; if (cik) cik.gain.setTargetAtTime(.95, ctx.currentTime, .01); L.forEach(([b, g, m, s, ad]) => vur(ad || TEK[uye][0], t0 + b * h, g / 9, m || TEK[uye][1], s ? s * h : 0)); return .08 + 5 * h; };
  /* serbest sahne: hızı ve akoru motor bulur ('C','F','G7','Am'…); 4/4, süresiz */
  O.serbest = function (akor, a, b, zf, v) { const f = cevir(zf); carp = v && v.guc || 1; for (let k = Math.ceil(a * 2 - 1e-6); k / 2 < b - 1e-6; k++) adim(SRB, [[0, akor]], 4, k / 2, 1e9, 0, null, f, secUye(k / 2, 2), 2); carp = 1; };
  /* ---------- döngü ve olaylar ---------- */
  O.guncelle = function () { if (!sira.length) return; const t = MV.muzik.simdi(), g = {}; let k = 0; for (const v of sira) if (v.t <= t) { if (t - v.t < .3 && !g[v.uye]) { g[v.uye] = 1; MV.olay('calgi', { uye: v.uye, guc: v.guc, key: v.midi }); } } else sira[k++] = v; sira.length = k; };
  if (MV.ekle) MV.ekle({ ad: 'orkestra', sira: 8, guncelle: O.guncelle });
  if (MV.on) {
    MV.on('orkestra', v => { if (v && v.uyeler) O.kur(v.uyeler); }); MV.on('sarki', v => O.kur(O.uyeler, { basamak: v && v.basamak || 2 })); MV.on('ekran', v => { if (v && v.ad === 'serbest') O.kur(O.uyeler, { basamak: 2 }); }); ['menu', 'basla', 'durdur'].forEach(o => MV.on(o, () => O.dur()));
    MV.on('hazir', () => { if (!SESSIZ) setTimeout(() => O.yukle().catch(e => MV.hata && MV.hata(e, 'orkestra')), 150); });
  }
  O._dz = DZ; O._T = T;
})();
