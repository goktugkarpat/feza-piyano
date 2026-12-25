/* Ses saati, piyano (gerçek kayıt: lib/upright.js), taşıyıcı (müziğin akışı). Sahibi: motor.
   MV.muzik.simdi()            sürekli akan saat (sn). Ses açıkken ses saatine kilitlidir; sessiz denemede ve ses yokken kendi akar; MV.elle iken MV.adim(dt) sürer.
   MV.muzik.sesZamani(t)       simdi() zamanını AudioContext zamanına çevirir (source.start(...) için)
   MV.muzik.ctx                AudioContext | null (ilk dokunuşa kadar ve sessizde null) · .ana (bütün ses) · .yanki (oda yankısı girişi) · .orkestraYolu (orkestra buraya bağlanır; yavaşça açılır kapanır) · .sesHazir (söz)
   MV.muzik.bas(key, guc) / birak(key)   parmak · .cal(key, t, sure, guc)  ileri zamanlı nota (t: simdi() ölçeğinde)
   MV.muzik.efekt(ad)          patla · isik · tik · tok · sayim · acil · yanlis(yumuşak tahta)
   Taşıyıcı T = MV.muzik.T: tek "yol vuruşu" ekseni. parça listesi: [{y0, uzun, bpm, s0 (şarkı vuruşu) , kim, eslik}] */
(function () {
  'use strict';
  const kis = MV.kis, M = MV.muzik = { ctx: null, T: null, gunluk: [], hazir: false };
  /* ---------- saat ---------- */
  let saat = 0, sonP = 0, fark = 0, farkVar = false;
  function ilerlet() {
    if (MV.elle) { sonP = 0; return; } const p = performance.now() / 1000; let d = sonP ? p - sonP : 0; sonP = p; if (d <= 0) return; if (d > .3) d = MV.durum.mod === 'durdu' || document.hidden ? 0 : .3; // sekme arkadan dönünce şarkı atlamasın
    const c = M.ctx; if (c && c.state === 'running') { const f = c.currentTime - (saat + d); if (!farkVar || Math.abs(f - fark) > .06) { fark = f; farkVar = true; } else { const e = f - fark; /* saat ses saatine yavaşça kilitlenir: titreme yok, kayma yok */ d += kis(e * .04, -.0015, .0015); } }
    saat += d;
  }
  M.simdi = () => { ilerlet(); return saat; };
  M.sesZamani = t => t + fark;
  /* ---------- ses yolu ---------- */
  const PIYANO_DUZ = 1.03;
  const calan = new Set(), basili = {}; let ornek = { H: [], L: [] }, gurultu = null;
  function yankiYap(c) { const n = Math.floor(c.sampleRate * 1.1), b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let l = 0; for (let i = 0; i < n; i++) { const e = Math.pow(1 - i / n, 3.2); l = l * .7 + (Math.random() * 2 - 1) * .3; d[i] = l * e; } } return b; }
  M.kurSes = function (c, cikis) { // başka bağlamda (OfflineAudioContext) deneme için de kullanılır
    const s = c.createDynamicsCompressor(); s.threshold.value = -13; s.knee.value = 16; s.ratio.value = 3.6; s.attack.value = .004; s.release.value = .16;
    /* yumuşak sınırlayıcı: .62'ye kadar dokunmaz, tepe en çok .88 (-1,1 dB). İkinci sıkıştırıcı değil: o her sese 6 ms gecikme ekler ve hızlı vuruşta taşar */
    const k = c.createWaveShaper(), e = new Float32Array(8193), D = .62, U = .88; for (let i = 0; i < 8193; i++) { const x = (i / 4096 - 1) * 4, a = Math.abs(x); e[i] = a <= D ? x : Math.sign(x) * (D + (U - D) * Math.tanh((a - D) / (U - D))); }
    const kg = c.createGain(); kg.gain.value = .25; k.curve = e; s.connect(kg); kg.connect(k); k.connect(cikis || c.destination); M.sonKat = k; M.sikistir = s;
    const ana = M.ana = c.createGain(); ana.gain.value = .9; ana.connect(s); const govde = c.createBiquadFilter(); govde.type = 'lowshelf'; govde.frequency.value = 230; govde.gain.value = 2.5; const dg = c.createGain(); dg.gain.value = PIYANO_DUZ; govde.connect(dg); dg.connect(kg); M.piyanoYolu = govde; // piyano sıkıştırıcıdan geçmez: onun 6 ms'lik ileri bakışı tuşu geciktirirdi
    M.orkestraYolu = c.createGain(); M.orkestraYolu.connect(ana); const y = c.createConvolver(); y.buffer = yankiYap(c); const yg = c.createGain(); yg.gain.value = .5; y.connect(yg); yg.connect(ana); M.yanki = c.createGain(); M.yanki.gain.value = 1; M.yanki.connect(y);
    gurultu = c.createBuffer(1, c.sampleRate * .2, c.sampleRate); const d = gurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; M.ctx = c;
  };
  M.uyan = function () {
    if (MV.sessiz && !MV.sesDene) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    if (!M.ctx) try { const c = new A({ latencyHint: 'interactive' }); let cik; if (MV.sesDene) { cik = c.createGain(); cik.gain.value = 0; cik.connect(c.destination); } M.kurSes(c, cik); MV.olay('sesacildi', c); } catch (e) { MV.hata(e, 'ses'); return; }
    if (M.ctx.state !== 'running' && M.ctx.resume) { const s = M.ctx.resume(); if (s && s.catch) s.catch(() => { }); }
  };
  ['pointerdown', 'touchend', 'keydown', 'click'].forEach(o => addEventListener(o, M.uyan, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { sonP = 0; const c = M.ctx; if (!c) return; if (document.hidden) { M.sus(); c.suspend && c.suspend().catch(() => { }); } else M.uyan(); });
  /* ---------- piyano ---------- */
  const AYAR = { 39: 13, 42: 22, 45: 17, 47: 9, 48: 6, 51: 12, 54: 13, 57: 5, 59: 6, 60: 5, 63: 5, 66: 1, 69: 3 }; // kayıtların küçük akort farkları (yüzde perde)
  M.ornekYukle = async function (P) {
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, K = window.FPO && FPO.upright; if (!K || !O) return 0; const c = P || new O(2, 1, 44100);
    for (const id of Object.keys(K)) try { const u = await MV.b64(K[id]), b = await new Promise((t, r) => { const s = c.decodeAudioData(u.buffer, t, r); if (s && s.then) s.then(t, r); }), L = b.getChannelData(0), R = b.numberOfChannels > 1 ? b.getChannelData(1) : L; let i = 0; while (i < b.sampleRate / 8 && Math.max(Math.abs(L[i]), Math.abs(R[i])) < .005) i++; ornek[id.slice(-1)].push({ kok: parseInt(id), b, bas: Math.max(0, i / b.sampleRate - .0015) }); } catch (e) { MV.hata(e, 'piyano sesi ' + id); }
    return ornek.H.length;
  };
  /* Kayıt dosyası büyüktür (1,4 MB) ve yavaş bağlantıda bu koddan SONRA gelir: gelene kadar beklenir, gelmezse yeniden istenir. Bir kez bakıp vazgeçmek bütün tuşları sessiz bırakıyordu. */
  M.sesHazir = MV.sessiz && !MV.sesDene ? Promise.resolve(0) : (async () => {
    const uyu = ms => new Promise(t => setTimeout(t, ms)), var_ = () => window.FPO && FPO.upright; let bek = 0, ara = 20;
    for (; ;) {
      while (!var_()) { await uyu(100); bek += .1; if (bek > ara || MV.eksik.includes('upright.js')) { MV.eksik = MV.eksik.filter(x => x !== 'upright.js'); bek = 0; ara = 30; const s = document.createElement('script'); s.src = 'lib/upright.js'; const r = await new Promise(t => { s.onload = () => t(1); s.onerror = () => t(0); document.body.appendChild(s); }); if (!r) await uyu(3000); } }
      const n = await M.ornekYukle(); if (n) return n; ornek = { H: [], L: [] }; await uyu(1500);
    }
  })();
  /* gerçek kayıt henüz inmediyse tuş yine ses verir: yumuşak, sönen bir tını; kayıt gelince kendiliğinden ona geçilir */
  function yedekSes(key, m, at, guc, sure, tut) {
    const c = M.ctx, g = c.createGain(), f = 440 * Math.pow(2, (m - 69) / 12), O = []; g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(.34 * guc, at + .006); g.gain.setTargetAtTime(.0001, at + .02, .55); g.connect(M.piyanoYolu);
    [[1, 1, 'triangle'], [2, .32, 'sine'], [3, .14, 'sine'], [4, .06, 'sine']].forEach(([k, q, tip]) => { const o = c.createOscillator(), a = c.createGain(); o.type = tip; o.frequency.value = f * k; a.gain.value = q; o.connect(a); a.connect(g); o.start(at); o.stop(at + 4); O.push(o); });
    const v = { key, at, bitir(t, kuyruk) { if (v.bitti) return; v.bitti = true; try { g.gain.setTargetAtTime(0, t, kuyruk / 4); O.forEach(o => o.stop(t + kuyruk * 1.6)); } catch (e) { } } }; O[0].onended = () => { calan.delete(v); g.disconnect(); }; calan.add(v); if (!tut) v.bitir(at + Math.max(.12, sure), .3); return v;
  }
  function ses(key, at, guc, sure, tut) { // at: ses bağlamı zamanı; sure yoksa tutulur
    const c = M.ctx; if (!c) return null; const m = MV.midi(key); let L = ornek[guc >= .6 ? 'H' : 'L']; if (!L.length) L = ornek[guc >= .6 ? 'L' : 'H']; if (!L.length) return yedekSes(key, m, at, guc, sure, tut); let o = L[0]; for (const x of L) if (Math.abs(x.kok - m) < Math.abs(o.kok - m)) o = x;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = o.b; s.playbackRate.value = Math.pow(2, (m - o.kok + (AYAR[o.kok] || 0) / 100) / 12); g.gain.setValueAtTime(.9 * guc, at); g.gain.setTargetAtTime(1.3 * guc, at + .02, .07); s.connect(g); /* vuruş yumuşar, gövde dolgun kalır: sıkıştırıcının işi, gecikmesiz */ g.connect(M.piyanoYolu); const y = c.createGain(); y.gain.value = .22; g.connect(y); y.connect(M.yanki);
    const v = { key, at, bitir(t, kuyruk) { if (v.bitti) return; v.bitti = true; try { g.gain.setTargetAtTime(0, t, kuyruk / 4); s.stop(t + kuyruk * 1.6); } catch (e) { } } }; s.onended = () => { calan.delete(v); s.disconnect(); g.disconnect(); y.disconnect(); }; s.start(at, o.bas); calan.add(v);
    if (calan.size > 28) { const e = calan.values().next().value; if (e !== v) e.bitir(c.currentTime, .06); } if (!tut) v.bitir(at + Math.max(.12, sure), .3); return v;
  }
  M.bas = function (key, guc = .86) { M.gunluk.push(['bas', key, +saat.toFixed(3)]); if (M.gunluk.length > 4000) M.gunluk.splice(0, 2000); if (!M.ctx) return; if (basili[key]) basili[key].bitir(M.ctx.currentTime, .05); basili[key] = ses(key, M.ctx.currentTime, guc, 0, true); };
  M.birak = function (key, enAz = .32) { const v = basili[key]; if (!v) return; basili[key] = null; v.bitir(Math.max(M.ctx.currentTime, v.at + enAz), .26); }; // çok kısa dokunuş da dolgun tınlar
  M.cal = function (key, t, sure, guc = .7) { M.gunluk.push(['cal', key, +t.toFixed(3), +sure.toFixed(3)]); if (M.ctx) ses(key, Math.max(M.ctx.currentTime, M.sesZamani(t)), guc, sure); };
  M.sus = function () { const c = M.ctx; if (c) calan.forEach(v => { v.bitti = false; v.bitir(c.currentTime, .08); }); for (const k in basili) basili[k] = null; };
  /* ---------- küçük sesler: hepsi yumuşak, ezgiyle çarpışmaz (perdesiz ya da çok tiz pırıltı) ---------- */
  M.efekt = function (ad, t) {
    const c = M.ctx; M.gunluk.push(['efekt', ad, +(t === undefined ? saat : t).toFixed(3)]); if (!c) return; const z = Math.max(c.currentTime, t === undefined ? 0 : M.sesZamani(t));
    const ton = (f, g, s, at = z, tip = 'sine', f2) => { const o = c.createOscillator(), a = c.createGain(); o.type = tip; o.frequency.setValueAtTime(f, at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + s); a.gain.setValueAtTime(.0001, at); a.gain.linearRampToValueAtTime(g, at + .004); a.gain.exponentialRampToValueAtTime(.0001, at + s); o.connect(a); a.connect(M.ana); o.start(at); o.stop(at + s + .02); };
    const his = (f, g, s, q = 1.4, at = z) => { const n = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); n.buffer = gurultu; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; a.gain.setValueAtTime(g, at); a.gain.exponentialRampToValueAtTime(.0001, at + s); n.connect(b); b.connect(a); a.connect(M.ana); n.start(at); n.stop(at + s + .02); };
    if (ad === 'patla') { his(1900, .16, .05); ton(420, .07, .07, z, 'sine', 900); }
    else if (ad === 'isik') { [3136, 3951, 4699, 6272].forEach((f, i) => ton(f, .014, .32, z + i * .035)); }
    else if (ad === 'tik') { ton(980, .05, .05, z, 'triangle'); his(2600, .03, .02); }
    else if (ad === 'sayim' || ad === 'tok') { ton(ad === "tok" ? 560 : 760, .09, .09, z, 'sine'); ton(ad === 'tok' ? 834 : 1130, .035, .05, z, 'triangle'); his(1500, .05, .02); }
    else if (ad === 'yanlis') { his(420, .10, .05, .9); ton(150, .06, .08, z, 'sine', 110); }
    else if (ad === 'acil') { [1046, 1318, 1568, 2093].forEach((f, i) => { ton(f, .05, .5, z + i * .09, 'triangle'); ton(f * 2, .012, .5, z + i * .09); }); }
  };
  /* ---------- salonun alkışı: yirmi altı çift el, her birinin kendi tınısı, yeri ve hızı var; bir kez hesaplanır ----------
     await M.alkisHazirla() · M.alkis(sure, guc) → {bitir(sn)} */
  let alkisB = null, alkisS = null;
  M.alkisHazirla = () => alkisS || (alkisS = (async () => {
    const c = M.ctx; if (!c) { alkisS = null; return; } const hz = c.sampleRate, sn = 5, n = hz * sn | 0, b = c.createBuffer(2, n, hz), L = b.getChannelData(0), R = b.getChannelData(1);
    for (let i = 0; i < 26; i++) { const f = 700 + 1500 * Math.random(), q = .955 + .02 * Math.random(), w = 2 * Math.PI * f / hz, a1 = 2 * q * Math.cos(w), a2 = -q * q, yer = Math.random(), uz = .35 + .65 * Math.random(), ara = 1 / (3.6 + 1.7 * Math.random()), g = .16 * uz * (1 - q * q) * 7; let t = Math.random() * ara; await MV.nefes();
      for (; t < sn; t += ara * (.88 + .24 * Math.random())) { const s = t * hz | 0, u = hz * .045 | 0, e = Math.exp(-1 / (hz * (.004 + .003 * Math.random()))), gg = g * (.7 + .5 * Math.random()); let y1 = 0, y2 = 0, z = 1; for (let k = 0; k < u; k++) { const y = (Math.random() * 2 - 1) * z + a1 * y1 + a2 * y2; y2 = y1; y1 = y; z *= e; const j = (s + k) % n; L[j] += y * gg * (1 - yer * .75); R[j] += y * gg * (.25 + yer * .75); } } } // uç ile baş birleşir: döngü duyulmaz
    alkisB = b;
  })());
  M.alkis = function (sure = 5, guc = .5) { const c = M.ctx; M.gunluk.push(['efekt', 'alkis', +saat.toFixed(3)]); if (!c || !alkisB) return { bitir() { } }; const s = c.createBufferSource(), g = c.createGain(), z = c.currentTime; s.buffer = alkisB; s.loop = true; g.gain.setValueAtTime(.0001, z); g.gain.linearRampToValueAtTime(guc, z + .7); s.connect(g); g.connect(M.ana); const y = c.createGain(); y.gain.value = .35; g.connect(y); y.connect(M.yanki); s.start(z, Math.random() * 3); s.onended = () => { s.disconnect(); g.disconnect(); y.disconnect(); };
    let b = false; const bitir = (sn = 1.6) => { if (b) return; b = true; const t = c.currentTime; try { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, sn / 3.5); s.stop(t + sn * 1.6); } catch (e) { } }; g.gain.setTargetAtTime(0, z + Math.max(.8, sure), .55); s.stop(z + sure + 3.2); return { bitir }; };
  /* ---------- taşıyıcı ----------
     P: parçalar; her biri yol ekseninde ardışık: {y0, uzun, s0, bpm, kim:'arkadas'|'feza'|'ara'|'sayim'|'bitis', eslik:0..1, dongu}. s0: o parçanın şarkıdaki başı (ara: gelecek cümlenin ilk ölçüsü döner).
     kapi(): sıradaki beklenen nota {y} | null. Akış kapıdan `pay` vuruş sonra yumuşakça yavaşlayıp durur; nota erken çalınırsa hızlanıp yetişir. Asla geri gitmez, asla sıçramaz. */
  const T = M.T = {
    calisir: false, y: 0, hiz: 1, bpm: 90, P: [], kapi: null, onde: 0, pay: .1, dus: .35, bakis: .11, planY: 0, t0: 0, bekleme: 0, sabit: false, ust: 2.6,
    kur(o) { Object.assign(T, { P: [], kapi: null, onde: 0, y: 0, hiz: 1, planY: 0, bekleme: 0, sabit: false, ust: 2.6, pay: .1, dus: .35, calisir: false, planla: null }, o); T.t0 = M.simdi(); },
    basla() { T.t0 = M.simdi(); T.calisir = true; }, dur() { T.calisir = false; },
    ekle(p) { const s = T.P[T.P.length - 1]; p.y0 = s ? s.y0 + s.uzun : 0; T.P.push(p); return p; },
    parca(y) { const P = T.P; for (let i = P.length - 1; i > 0; i--) if (y >= P[i].y0 - 1e-6) return P[i]; return P[0]; },
    son() { const s = T.P[T.P.length - 1]; return s ? s.y0 + s.uzun : 0; },
    /* yol vuruşu → şarkı vuruşu */
    sarki(y) { const p = T.parca(y); return p ? p.s0 + (y - p.y0) : 0; },
    vps(y) { const p = T.parca(y); return (p ? p.bpm : T.bpm) / 60; },
    /* gelecekteki vuruşun tahminî zamanı */
    zaman(y) { let d = y - T.y; if (d <= 0) return T.t0 + d / T.vps(y); let t = 0, a = T.y, p = T.parca(a); const h = kis(T.hiz, .5, 4); while (d > 0) { const s = p.y0 + p.uzun, k = Math.min(d, Math.max(1e-6, s - a)); t += k / (p.bpm / 60); a += k; d -= k; if (d <= 1e-9) break; const n = T.parca(a + 1e-5); if (n === p) { t += d / (p.bpm / 60); break; } p = n; } return T.t0 + t / h; },
    ilerle() {
      const t = M.simdi(); let dt = t - T.t0; T.t0 = t; if (!T.calisir || dt <= 0) return; if (MV.durum.mod === 'durdu') return;
      while (dt > 0) {
        const h = Math.min(dt, .004); dt -= h; let r = 1;
        if (!T.sabit) { const k = T.kapi ? T.kapi() : null; if (T.onde > T.y) { const f = T.onde - T.y; r = 1 + Math.min(f * 3.2, T.ust) + (T.ust < 1 ? kis((f - .9) * 2.5, 0, 2.3) : 0); /* ust küçükse yalnız çok öne geçen çocuğa yetişir */ } else if (k) { const x = T.y - k.y - T.pay; if (x > 0) r = Math.max(0, 1 - x / T.dus); if (x > -.02 && k.y <= T.y) T.bekleme += h; } }
        T.hiz = r < T.hiz ? r : Math.min(r, T.hiz + h * 14); T.y += T.hiz * T.vps(T.y) * h; if (T.y > T.son()) T.y = T.son();
      }
      T.planEt();
    },
    /* `bakis` sn ilerisine kadar ses olaylarını bir kez planlar; kapının ötesine geçmez */
    planEt() {
      if (!T.planla || !T.calisir) return; let u = T.y + T.bakis * T.vps(T.y) * Math.max(T.hiz, .3); if (!T.sabit && T.kapi) { const k = T.kapi(); if (k) u = Math.min(u, k.y + T.pay); } u = Math.min(u, T.son()); if (u <= T.planY + 1e-6) return;
      let a = T.planY; while (a < u - 1e-9) { const p = T.parca(a + 1e-7), b = Math.min(u, p.y0 + p.uzun); if (b <= a) break; try { T.planla(p, a, b); } catch (e) { MV.hata(e, 'planla'); } a = b; } T.planY = u;
    }
  };
  setInterval(() => { if (!MV.elle && T.calisir) T.ilerle(); }, 20); // kare takılsa da müzik sürer
  MV.ekle({ ad: 'muzik', sira: 5, guncelle() { if (MV.elle) saat += MV.ctx.dtGercek; T.ilerle(); } });
})();
