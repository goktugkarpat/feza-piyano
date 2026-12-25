/* Oyunun akışı: Tanış, Çal, Konser, Yankı, Hangi tuş, serbest sahne, kayıt, yardımın azalması, &oto oynayışları. Sahibi: motor. Komutlar ve olaylar MOTOR.md'de. */
(function () {
  'use strict';
  const M = MV.muzik, T = M.T, Q = MV.q, OTO = Q.has('oto') ? (Q.get('oto') || 'iyi') : null, kis = MV.kis;
  const O = MV.oyun = { S: null, son: null };
  /* ---------- kayıt: eski oyunun anahtarı; best[id] = açılan en yüksek basamak (1..3) ---------- */
  const ANAH = 'feza-piyano:konser:3', KD = MV.kayit = { v: { last: 'kucuk-kuzu', best: {}, orkestra: [], parlak: {}, yanki: 0, hangi: 0 }, yaz() { if (MV.sessiz && !Q.has('kayit')) return; try { localStorage.setItem(ANAH, JSON.stringify(KD.v)); } catch (e) { } } };
  try { const s = MV.sessiz && !Q.has('kayit') ? null : JSON.parse(localStorage.getItem(ANAH) || 'null'); if (s) { KD.v.last = s.last || KD.v.last; for (const q of MV.SARKI) if (q && [1, 2, 3].includes(s.best && s.best[q.id])) KD.v.best[q.id] = s.best[q.id]; if (Array.isArray(s.orkestra)) KD.v.orkestra = s.orkestra.filter(n => n >= 1 && n <= 10); KD.v.parlak = s.parlak || {}; KD.v.yanki = s.yanki | 0; KD.v.hangi = s.hangi | 0; KD.v.doyer = s.doyer | 0; KD.v.uzun = s.uzun | 0; } } catch (e) { }
  if (Q.has('hepsi')) { MV.SARKI.forEach(q => { if (q) KD.v.best[q.id] = 3; }); KD.v.orkestra = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; } if (Q.has('uyeler')) KD.v.orkestra = Q.get('uyeler').split(',').map(Number).filter(Boolean);
  KD.basamak = no => KD.v.best[MV.SARKI[no].id] || 0; KD.acik = (no, b) => b <= KD.basamak(no) + 1;      // basamak sırayla açılır; bütün şarkılar açıktır
  const anlat = (a, v) => { if (MV.anlat) try { return MV.anlat(a, v); } catch (e) { MV.hata(e, 'anlat'); } };
  /* şarkı başı: söz bitene kadar bekle; ekrana dokununca söz kesilir, hemen başlar */
  const sozYaDaDokunus = (sn, once) => { if (MV.elle) return Promise.resolve(); let f; const d = new Promise(t => { f = e => { if (e.target && e.target.closest && e.target.closest('button')) return; if (MV.anlat && MV.anlat.sus) MV.anlat.sus(); t(); }; addEventListener('pointerdown', f, true); }); return Promise.race([sozBitsin(sn, once), d]).then(() => removeEventListener('pointerdown', f, true)); };
  const sozBitsin = (sn, once) => !MV.elle && MV.anlat && MV.anlat.bitsin ? Promise.race([Promise.resolve(MV.anlat.bitsin(sn, once)).catch(() => { }), new Promise(t => setTimeout(t, sn * 1000 + 500))]) : Promise.resolve();
  const ekran = ad => { MV.durum.mod = ad === 'menu' ? 'menu' : ad === 'kutlama' ? 'kutlama' : ad; MV.on2.gizli = ad === 'menu'; MV.olay('ekran', { ad }); };
  const bekle = sn => new Promise(t => { const b = MV.zaman.gercek + sn, i = is; bek.push({ b, t, i }); }), bek = []; let is = 0;
  function temizle() { is++; T.dur(); T.planla = null; T.kapi = null; M.sus(); MV.piyano.beklenen = null; MV.piyano.birakHepsi(); bek.length = 0; MV.durum.sira = null; O.S = null; MV.tanis.dur(); MV.yol.goster(0); MV.porte.goster(false); }
  /* ---------- şarkı ---------- */
  MV.on('basla', async v => {
    v = v || {}; if (v.oyun) return kipBasla(v); const no = kis(v.no | 0 || 1, 1, 10), bas = kis(v.basamak | 0 || Math.min(3, KD.basamak(no) + 1), 1, 3); temizle(); const j = is, s = MV.SARKI[no]; O.son = { no, basamak: bas }; KD.v.last = s.id; KD.yaz(); MV.olay('sarkisoz', { no, basamak: bas }); /* söz perde kapalıyken başlar: kurulum süresi boşa gitmez */
    Object.assign(MV.durum, { no, basamak: bas, kip: 'sarki' }); await MV.sahnele.ac(no); if (j !== is) return; ekran('oyun'); M.uyan(); if (!MV.sessiz) await Promise.race([M.sesHazir, new Promise(t => setTimeout(t, 4000))]); if (j !== is) return;
    MV.olay('sarki', { no, id: s.id, basamak: bas }); sarkiKur(s, bas); await bekle(.3); if (j !== is) return; if (MV.sahnele.modul && MV.sahnele.modul.giris) await Promise.race([Promise.resolve(MV.sahnele.modul.giris()).catch(e => MV.hata(e, 'giriş')), bekle(.3)]); /* arkadaş gelirken sayım başlar */ if (j !== is) return; await sozYaDaDokunus(25, bas === 1 ? 0 : 60 / (s.bpm[bas - 1] * (bas === 2 ? AGIR : 1)) * Math.min(2, s.olcu) * .8); /* sayım sözün son hecesine biner */ if (j === is) { if (bas === 1) MV.tanis.basla(); else T.basla(); if (O.S) O.S.t0 = M.simdi(); }
  });
  function sayfalar(s, b0, b1) { const u = s.olcu * 2, R = []; for (let b = Math.floor(b0 / s.olcu) * s.olcu; b < b1; b += u) R.push([b, b + u]); return R; }
  const AGIR = .72; // Çal'ın ilk iki ölçüsünün hızı (payı)
  function sarkiKur(s, bas) {
    const S = O.S = { s, bas, N: [], no: s.no, vurulan: 0, toplam: 0, kac: 0, yanlis: 0, seri: 0, tam: 0, sonVurus: -99, bekO: null, ci: 0, tekrar: 0, tut: null, bit: false, sonKacan: 0, tekSay: 0 }; ezSil(); T.kur({ kapi, planla }); let sf = null;
    MV.piyano.kullan = new Set(s.tuslar);
    if (bas === 1) {
      sf = MV.tanis.hazirla(S, { ucur, bitir, KD }); MV.piyano.ad = 1; MV.piyano.ipucuAd = 1; // akış yok: src/tanis.js yürütür
    } else {
      const k = bas === 3; S.toplam = s.notalar.length; T.pay = .30; T.dus = .42; T.bakis = k ? .16 : .1; T.sabit = k; const b1 = s.bpm[bas - 1], y0 = s.olcu; T.ekle({ uzun: s.olcu, bpm: b1 * (k ? 1 : AGIR), s0: 0, kim: 'sayim', eslik: 0 });
      if (k) T.ekle({ uzun: s.son, bpm: b1, s0: 0, kim: 'feza', eslik: 1 });
      else { T.pay = .10; T.dus = .30; T.ust = .3; for (let b = 0, h = AGIR; b < s.son; h = b >= s.olcu * 2 ? Math.min(1, h * 1.056) : h) { const u = h >= 1 ? s.son - b : Math.min(s.olcu, s.son - b); T.ekle({ uzun: u, bpm: b1 * h, s0: b, kim: 'feza', eslik: 1 }); b += u; } } /* Çal: yavaş başlar, ölçü ölçü fark edilmeden kendi hızına varır; geç kalınınca notanın hemen ardında durur (sonraki nota sıkışmaz) */
      T.ekle({ uzun: 1.5, bpm: b1, s0: 0, kim: 'bitis', eslik: 0 });
      s.notalar.forEach(n => S.N.push({ ...n, y: y0 + n.b, kim: 'feza', durum: 0 })); MV.piyano.ad = k ? .0 : .6; MV.piyano.ipucuAd = k ? 0 : 1;
    }
    const vb = s.notalar.some(n => n.d < 1) ? 4 : s.notalar.filter(n => n.d >= 2).length > s.notalar.length * .7 ? 8 : 5.4; MV.yol.kur({ notalar: S.N, tuslar: s.tuslar, vb, mod: bas === 3 ? 'nota' : 'ad', kon: bas === 3 ? 1 : 0, olcu: s.olcu }); MV.yol.konum = 0; MV.yol.goster(bas === 1 ? 0 : 1);
    MV.porte.kur({ notalar: s.notalar, olcu: s.olcu, sayfa: sf || sayfalar(s, 0, s.son), ad: bas < 3, parmak: true, vurgu: bas === 3 }); MV.porte.goster(true); S.vurusTam = -99;
  }
  function kapi() { const S = O.S; if (!S) return null; for (let i = S.kap || 0; i < S.N.length; i++) { const n = S.N[i]; if (n.kim === 'feza' && !n.durum) { S.kap = i; return n; } if (n.durum || n.kim !== 'feza') { if (i === (S.kap || 0) && n.durum) S.kap = i + 1; } } return null; }
  /* sesleri ileri zamanlar */
  function planla(p, a, b) {
    const S = O.S; if (!S) return; const zf = sb => M.sesZamani(T.zaman(p.y0 + (sb - p.s0))), sa = p.s0 + (a - p.y0), sb = p.s0 + (b - p.y0);
    if (p.kim === 'sayim') { for (let i = Math.ceil(a - 1e-6); i < b - 1e-6; i++) M.efekt(i === p.y0 ? 'tok' : 'sayim', T.zaman(i)); }
    if (p.eslik && MV.orkestra && MV.orkestra.planla) { MV.orkestra.planla(S.no, sa, sb, zf, { guc: p.eslik, basamak: S.bas, kim: p.kim }); } else if (p.eslik) yedekEslik(S.s, sa, sb, p);
    for (const n of S.N) if (n.y >= a - 1e-6 && n.y < b - 1e-6) { if (T.sabit && S.sonKacan >= 2 && !n.durum) M.cal(n.key, T.zaman(n.y), n.d / T.vps(n.y) * .9, .3); } // konserde iki nota kaçarsa ezgi hafifçe yol gösterir
  }
  const AK = { C: ['C3', 'E3', 'G3'], G7: ['G2', 'B2', 'F3'], F: ['F2', 'A2', 'C3'], Dm: ['D2', 'A2', 'F3'], G5: ['G2', 'D3', 'G3'], Am: ['A2', 'C3', 'E3'] };
  function yedekEslik(s, a, b, p) { for (const k of s.akorlar) if (k.b >= a - 1e-6 && k.b < b - 1e-6) { const N = AK[k.ad] || AK.C, y = p.y0 + k.b - p.s0; N.forEach((n, i) => M.cal(n, T.zaman(y + (i ? 1 : 0)), 1.2, .2)); } }
  /* ---------- parmak bastı ---------- */
  MV.on('tus', v => { if (v.basili) bastı(v.key); else bitti(v.key); });
  /* tuşları ezmek: 1 sn'de 4'ten çok BAŞKA tuşa basış, aynı anda 3 tuş ya da art arda 6 başka yanlış → o basış sayılmaz (ses yine çıkar, ceza yok). Yarım saniye durunca silinir. Aynı tuşa üst üste basmak ezme değildir: doğru tuşta ısrar eden çocuğun ikinci basışı (çok hızlıysa üçüncüsü) hep sayılır */
  const EZ = { L: [], Y: [], B: {}, son: -9, sonK: null, ust: 0, bas: 0 }; function ezSil() { EZ.L.length = EZ.Y.length = 0; EZ.B = {}; EZ.son = -9; EZ.ust = 0; EZ.sonK = null; }
  function ezme(key, dogru) {
    const t = M.simdi(), ar = t - EZ.son, yakin = EZ.sonK && MV.midi && Math.abs(MV.midi(EZ.sonK) - MV.midi(key)) <= 2 && EZ.sonK !== key; if (ar > .5) EZ.L.length = EZ.Y.length = 0; EZ.B[key] = t; const ayni = EZ.sonK === key; if (ayni) EZ.ust++; else { EZ.ust = 1; EZ.bas = t; EZ.tek = ar > .1; /* avuçla birlikte inen parmak ısrar sayılmaz */ } if (!ayni && !(yakin && ar < .06)) EZ.L.push(t); /* iki parmak birden komşu tuşlara: tek basış */ EZ.son = t; EZ.sonK = key;
    while (EZ.L.length && t - EZ.L[0] > 1) EZ.L.shift(); while (EZ.Y.length && t - EZ.Y[0] > 3) EZ.Y.shift(); let ay = 0; for (const k in EZ.B) if (MV.piyano.basili(k) && t - EZ.B[k] < 1.5) ay++;
    const e = EZ.L.length > 4 || ay >= 3 || EZ.Y.length >= 6; if (!dogru) EZ.Y.push(t); if (e && dogru && ay < 3 && EZ.tek && EZ.ust >= 2 && t - EZ.bas > .22) return false; return e;
  }
  function bastı(key) {
    if (K) { const b = K.bekle && K.bekle(); if (b && ezme(key, key === b)) { MV.piyano.titre(key); return; } return K.bas(key); } const S = O.S; if (S && S.bas === 1) return MV.tanis.bas(key); if (!S || !T.calisir || S.bit) return; const y = T.y;
    if (T.sabit) { // konser: zaman penceresindeki en yakın nota
      const kb = kapi(); if (ezme(key, S.N.some(n => !n.durum && n.key === key && Math.abs(n.y - y) / T.vps(y) < .42))) { if (kb && kb.y - y < 1) S.yanlis++; return; } const v = T.vps(y); let en = null, ef = 9; for (const n of S.N) if (!n.durum && n.key === key) { const f = Math.abs(n.y - y) / v; if (f < ef) { ef = f; en = n; } } const pen = Math.min(.42, .62 / v); if (en && ef < pen) vur(en, ef < .17 ? 'tam' : 'iyi'); else { const k = kapi(); if (k && k.y - y < 1) { S.yanlis++; MV.olay('yanlis', { key, beklenen: k.key }); } } return;
    }
    const k = kapi(); if (!k) return; const sinir = 2.1; if (k.y - y > sinir) return; if (ezme(key, k.key === key)) { S.yanlis++; S.bekYan = (S.bekYan || 0) + 1; MV.piyano.titre(key); return; }
    if (k.key === key) return vur(k, Math.abs(k.y - y) < .3 ? 'tam' : 'iyi');
    if (S.sonKey === key && M.simdi() - S.sonT < .35) return;                                           // aynı tuşa titreyen parmak yanlış sayılmaz
    S.yanlis++; S.bekYan = (S.bekYan || 0) + 1; S.cy = (S.cy || 0) + 1; if (M.simdi() - (S.sonYan || -9) > .18) M.efekt('yanlis'); S.sonYan = M.simdi(); MV.piyano.titre(key); MV.olay('yanlis', { key, beklenen: k.key });
  }
  function vur(n, kalite) {
    const S = O.S; n.durum = 1; n.ts = 0; S.vurulan++; S.sonKacan = 0; S.bekYan = 0; S.seri++; if (kalite === 'tam') S.tam++; S.sonKey = n.key; S.sonT = M.simdi(); if (!T.sabit && n.y > T.y) T.onde = n.y; T.bekleme = 0; S.bekO = null;
    const uz = n.d >= 1.9; if (uz) { n.tut = true; S.tut = n; n.tutT = 0; } MV.piyano.patla(n.key, uz || kalite === 'tam' ? 1.12 : .95); if (S.seri % 8 === 0) M.efekt('isik'); MV.porte.cal(n.i); ucur(n);
    MV.olay('nota', { i: n.i, toplam: S.toplam, key: n.key, kalite, sure: n.d, seri: S.seri }); ilerleme();
  }
  function ilerleme() { const S = O.S, g = T.sabit ? S.vurulan + S.kac : S.vurulan; MV.olay('ilerleme', { p: kis(g / S.toplam, 0, 1), i: g, toplam: S.toplam }); }
  function bitti(key) { if (K && K.kalk) K.kalk(key); const S = O.S; if (S && S.tut && S.tut.key === key) { S.tut.tut = false; S.tut = null; } }
  /* nota sahneye uçar: tuştan arkadaşa giden ışık yıldızı */
  const UC = []; function ucur(n) { const h = MV.sahnele.modul && MV.sahnele.modul.hedef ? MV.sahnele.modul.hedef() : MV.sahnele.arkadas ? { x: MV.sahnele.arkadas.grup.position.x, y: MV.sahnele.arkadas.grup.position.y + .9 } : null; if (h) UC.push({ t: 0, a: MV.piyano.nokta(n.key, -MV.piyano.LK - .4), h, r: MV.TUS[n.key].renk, s: MV.rnd() - .5 }); }
  /* ---------- her kare ---------- */
  function guncelle() {
    const dt = MV.ctx.dtGercek; for (let i = bek.length - 1; i >= 0; i--) if (MV.zaman.gercek >= bek[i].b) { const b = bek.splice(i, 1)[0]; b.t(); } ucGuncelle(dt); if (K && K.guncelle) K.guncelle(dt); if (OTO && MV.durum.mod !== 'durdu') oto(dt); const S = O.S; if (!S) return; MV.yol.konum = T.y; if (!T.calisir || MV.durum.mod === 'durdu') return;
    const y = T.y, p = T.parca(y), sb = T.sarki(y);
    for (let v = Math.floor(y + 1e-4); S.vurusTam < v;) { S.vurusTam = Math.max(S.vurusTam + 1, v); const q = T.parca(v), b = Math.round(q.s0 + v - q.y0); if (q.kim === 'sayim') MV.olay('sayim', { vurus: v - q.y0 + 1 }); MV.olay('vurus', { beat: b, olcu: Math.floor(b / S.s.olcu), kim: q.kim, guclu: b % S.s.olcu === 0 }); }
    if (S.parca !== p) { const o = S.parca; S.parca = p; MV.durum.sira = p.kim; if (p.kim === 'feza' && (!o || o.kim !== 'feza')) MV.olay('cumle', { no: 0, kim: 'feza' }); if (p.kim === 'bitis') bitir(); }
    const k = kapi(); let sir = null;
    if (T.sabit) { const v = T.vps(y); for (const n of S.N) if (!n.durum && (y - n.y) / v > Math.min(.42, .62 / v)) { n.durum = 2; n.ts = 0; S.kac++; S.sonKacan++; S.seri = 0; ilerleme(); } sir = k; if (k && S.sonKacan >= 2 && k.y - y < .6) MV.piyano.goster(k.key, .6); }
    else if (k) { // ipucu: beklenen tuş; sıkıştıkça belirgin
      const fark = k.y - y, z = T.bekleme; sir = k; let g = 0; const yan = S.bekYan || 0; if (T.bekleme > .05) k.bek = (k.bek || 0) + dt; if (fark < 1.2) { g = fark < .9 ? Math.min(1, .42 + MV.yum(.5, 2, k.bek || 0) * .58 + (yan >= 2 ? .58 : yan * .3)) : 0; if (yan >= 2 || (k.bek || 0) > 6) MV.piyano.el(k.key); }
      if (g > 0) MV.piyano.goster(k.key, g); MV.piyano.beklenen = fark < 1.2 ? k.key : null; if (z > .25 && S.bekO !== k) { S.bekO = k; MV.olay('bekle', { key: k.key }); MV.durum.bekliyor = k.key; } O.yardim = g; if (z > 7 && (k.fis = k.fis || 0) < 3) { k.fis++; M.cal(k.key, M.simdi() + .02, .7, .4); MV.piyano.kendi(k.key, .35); MV.piyano.efekt(0, MV.TUS[k.key].x, .3, -1, .9, .5, '#fff0b0'); T.bekleme = 1; } // uzun beklerse tuş kendini bir kez fısıldar
    }
    MV.porte.sira(sir ? sir.i : -1);
    { const b = sir ? sir.b : sb; const i = MV.porte.S.findIndex(q => b >= q[0] && b < q[1]); if (i >= 0 && i !== MV.porte.s && (sir || p.kim === 'feza')) MV.porte.sayfa(i); }
    if (S.tut) { const n = S.tut; n.tutT += dt; if (MV.piyano.basili(n.key)) { if ((S.pir = (S.pir || 0) + dt) > .07) { S.pir = 0; MV.piyano.yildizlar(1, MV.TUS[n.key].x, .5, MV.piyano.dudak.z, MV.TUS[n.key].renk, .7, .8); } if (y >= n.y + n.d - .3) { n.tut = false; S.tut = null; MV.piyano.efekt(3, MV.TUS[n.key].x, .5, MV.piyano.dudak.z, 1.5, .4, MV.TUS[n.key].renk); MV.piyano.yildizlar(8, MV.TUS[n.key].x, .5, MV.piyano.dudak.z, '#ffe27a', 1.1); M.efekt('isik'); MV.olay('uzun', { i: n.i, key: n.key }); } } else { n.tut = false; S.tut = null; } }
  }
  async function bitir() {
    const S = O.S; if (S.bit) return; S.bit = true; const j = is, oran = Math.max(0, S.vurulan - (S.bas === 3 ? Math.min(S.yanlis * .2, S.toplam * .2) : 0)) / S.toplam, no = S.no, id = S.s.id; MV.piyano.beklenen = null; MV.olay('ilerleme', { p: 1, i: S.toplam, toplam: S.toplam });
    const parlak = S.bas === 3 ? (oran > .9 && S.tam > S.toplam * .55 ? 3 : oran > .65 ? 2 : 1) : S.yanlis <= S.toplam * .12 ? 3 : S.yanlis <= S.toplam * .4 ? 2 : 1, gecti = S.bas < 3 || oran >= .45, once = KD.v.best[id] || 0, yeni = !KD.v.orkestra.includes(no);
    if (gecti) KD.v.best[id] = Math.max(once, S.bas); const pk = id + ':' + S.bas; KD.v.parlak[pk] = Math.max(KD.v.parlak[pk] || 0, parlak); if (yeni) KD.v.orkestra.push(no); KD.yaz();
    M.efekt('acil', M.simdi() + .25); for (let i = 0; i < 10; i++) MV.piyano.yildizlar(3, i - 4.5, .5, MV.piyano.dudak.z, MV.BEYAZ[i].renk, 1.5, 1.2);
    MV.olay('sonuc', { no, basamak: S.bas, yildiz: KD.v.best[id] || 0, parlak, yeniArkadas: yeni ? no : 0, oran, tamOrkestra: KD.v.orkestra.length === 10 }); await bekle(.9); if (j !== is) return; MV.yol.goster(0); MV.porte.goster(false); const b = MV.sahnele.modul && MV.sahnele.modul.bitis; if (b) { let f; const atla = new Promise(t => { const z = performance.now() + 900; f = e => { if (performance.now() > z && e.clientY < (MV.piyano.yer.ust || MV.boy * .6)) t(); }; addEventListener('pointerdown', f, true); }); await Promise.race([Promise.resolve(b.call(MV.sahnele.modul)).catch(e => MV.hata(e, 'bitiş')), bekle(5.5), atla]); removeEventListener('pointerdown', f, true); if (j !== is) return; } /* gösteri sahneye dokununca geçilir; tuşa basan parmak geçirmez */ else await bekle(.4); ekran('kutlama'); await bekle(MV.arayuz ? 1e9 : 3.5); if (j === is && !MV.arayuz) MV.olay('sonraki');
  }
  MV.on('sonraki', () => { const s = O.son || { no: 1, basamak: 0 }; if (s.basamak < 3) MV.olay('basla', { no: s.no, basamak: s.basamak + 1 }); else MV.olay('basla', { no: s.no % 10 + 1 }); });
  MV.on('yeniden', () => { if (kipSon) MV.olay('basla', kipSon); else if (O.son) MV.olay('basla', O.son); });
  let onceMod = null; MV.on('durdur', () => { if (!['oyun', 'serbest'].includes(MV.durum.mod)) return; onceMod = MV.durum.mod; MV.durum.mod = 'durdu'; M.sus(); MV.piyano.birakHepsi(); MV.olay('durdu', {}); }); MV.on('devam', () => { if (MV.durum.mod !== 'durdu') return; MV.durum.mod = onceMod || 'oyun'; T.t0 = M.simdi(); MV.olay('devametti', {}); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && MV.durum.mod === 'oyun') MV.olay('durdur'); });
  MV.on('menu', async () => { temizle(); K = null; kipSon = null; MV.durum.kip = ''; ekran('menu'); const q = MV.SARKI.findIndex(x => x && x.id === KD.v.last); await MV.sahnele.ac(MV.sahne[0] ? 0 : q > 0 ? q : 1); });
  /* ---------- uçan ışık (sahne katında, tek küme) ---------- */
  let ucM = null, ucA; const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), a1 = new THREE.Vector3(), a2 = new THREE.Vector3(), eu = new THREE.Euler();
  function ucKur() { const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const r = i % 2 ? .36 : 1, a = i * Math.PI / 4; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelSize: .16, bevelThickness: .12, bevelSegments: 2 }); ucA = new THREE.InstancedBufferAttribute(new Float32Array(48 * 4), 4); g.setAttribute('ia', ucA); ucM = new THREE.InstancedMesh(g, MV.boya({ isl: .6, ortam: false, nit: ['ia'], desen: 'duz=1.; c=mix(v_ia.rgb,vec3(1.,.98,.82),v_ia.a+(1.-v_ia.a)*(1.-ks(.45,length(p.xy))));' }), 48); ucM.frustumCulled = false; ucM.count = 0; ucM.renderOrder = 60; MV.konturEkle(ucM, 4); MV.ctx.sahne.add(ucM); }
  function ucGuncelle(dt) {
    let n = 0; for (let i = UC.length - 1; i >= 0; i--) { UC[i].t += dt / .46; if (UC[i].t >= 1.25) UC.splice(i, 1); else if (!UC[i].vardi && UC[i].t >= 1) { UC[i].vardi = 1; MV.olay('isikvardi', {}); } }
    for (const u of UC) { const d = MV.dunya(u.a.x, u.a.y); for (let k = 0; k < 4 && n < 48; k++) { const t = kis(u.t - k * .055, 0, 1); if (u.t - k * .055 < 0 || u.t > 1 && k * .055 + 1 < u.t) continue; const e = t * t * (3 - 2 * t), x = MV.kar(d.x, u.h.x, e), y = MV.kar(d.y, u.h.y, e) + Math.sin(Math.PI * t) * 1.5, b = (k ? .11 - k * .02 : .19) * (u.t > 1 ? Math.max(0, 1 + (u.t - 1) * 3) : 1); eu.set(0, 0, u.t * 7 + k); q4.setFromEuler(eu); m4.compose(a1.set(x + u.s * Math.sin(Math.PI * t) * .8, y, 2.2), q4, a2.set(b, b, b)); ucM.setMatrixAt(n, m4); const c = C.set(u.r); ucA.setXYZW(n++, c.r, c.g, c.b, k ? .2 : .55); } }
    ucM.count = n; ucM.visible = n > 0; ucM.instanceMatrix.needsUpdate = ucA.needsUpdate = true;
  } const C = new THREE.Color();
  /* ================= küçük oyunlar ve serbest sahne ================= */
  let K = null, kipSon = null;
  async function kipBasla(v) {
    const no = v.no || (O.son && O.son.no) || Math.max(1, MV.SARKI.findIndex(x => x && x.id === KD.v.last)); temizle(); K = null; kipSon = { ...v, no }; const j = is; Object.assign(MV.durum, { no, basamak: 0, kip: v.oyun }); await MV.sahnele.ac(no); if (j !== is) return; ekran(v.oyun === 'serbest' ? 'serbest' : 'oyun'); M.uyan(); MV.piyano.kullan = null; MV.piyano.ad = 1; MV.piyano.ipucuAd = 1; await bekle(.6); if (j !== is) return; KIP[v.oyun](v, no);
  }
  const temizK = () => { K = null; }; ['basla', 'menu'].forEach(a => MV.on(a, () => { temizK(); if (a === 'basla') return; })); 
  /* basla dinleyicisi sırası: yukarıdaki 'basla' önce çalışır ve K'yı kendisi kurar; bu yüzden şarkı başlarken K'yı sıfırlamak yeter */
  const cal = (key, sn, guc = .8) => { M.cal(key, M.simdi() + .02, sn, guc); MV.piyano.kendi(key, sn * .7); };
  const KIP = {
    /* Yankı: arkadaş 2–4 nota çalar, Feza kulakla tekrarlar. İlk iki turda tuşlar yanar, sonra yalnız ses */
    async yanki(v, no) {
      const j = is, TU = ['C4', 'D4', 'E4', 'F4', 'G4'], k = K = { tur: 0, dizi: [], i: 0, sira: false, yan: 0, hata: 0, bekT: 0 }; MV.piyano.kullan = new Set(TU); MV.durum.sira = 'arkadas'; anlat('yanki');
      const cald = async (yavas, isik) => { k.sira = false; MV.durum.sira = 'arkadas'; MV.olay('cumle', { no: k.tur, kim: 'arkadas' }); for (const n of k.dizi) { if (j !== is) return; const sn = yavas ? .72 : .54; cal(n, sn); if (isik) MV.piyano.isik(n, null, 1); MV.piyano.efekt(0, MV.TUS[n].x, .5, MV.piyano.dudak.z, isik ? 1 : .01, .34, MV.TUS[n].renk); k.demo = isik ? { key: n, t: sn * .7 } : null; MV.olay('demo', { i: 0, key: n, sure: 1 }); await bekle(sn); } k.demo = null; await bekle(.15); if (j !== is) return; k.sira = true; k.bekT = 0; k.i = 0; MV.durum.sira = 'feza'; MV.olay('cumle', { no: k.tur, kim: 'feza' }); };
      const tur = async () => { const uz = k.tur < 2 ? 2 : k.tur < 4 ? 3 : 4, onc = k.dizi.join(); do { k.dizi = []; let a = Math.floor(MV.rnd() * 5); for (let i = 0; i < uz; i++) { k.dizi.push(TU[a]); a = kis(a + [-2, -1, -1, 1, 1, 2, 0][Math.floor(MV.rnd() * 7)], 0, 4); } } while (k.dizi.join() === onc || new Set(k.dizi).size < 2); k.hata = 0; await sozBitsin(3); if (j !== is) return; await cald(false, k.tur < 2); };
      k.bas = async key => { if (!k.sira) return; k.bekT = 0; const b = k.dizi[k.i]; if (key !== b) { k.yan++; k.hata++; MV.piyano.titre(key); MV.olay('yanlis', { key, beklenen: b }); if (k.hata === 2 || k.hata === 5) { k.sira = false; await bekle(.5); anlat('yanki3'); await sozBitsin(4); if (j === is) cald(true, true); } return; } MV.piyano.patla(key); MV.olay('nota', { i: k.i, toplam: k.dizi.length, key, kalite: 'tam', sure: 1 }); ucur({ key }); if (++k.i < k.dizi.length) return; k.sira = false; k.tur++; MV.olay('ilerleme', { p: k.tur / 6, i: k.tur, toplam: 6 }); M.efekt('isik'); await bekle(.8); if (j !== is) return; if (k.tur % 3 === 2) { anlat('yanki2'); await sozBitsin(4); if (j !== is) return; } if (k.tur < 6) tur(); else kucukBitti('yanki'); };
      k.guncelle = dt => { if (k.demo) { k.demo.t -= dt; if (k.demo.t > 0) MV.piyano.goster(k.demo.key, 1, false); } if (k.sira) { k.bekT += dt; if (k.hata >= 2 || k.bekT > 6) { MV.piyano.goster(k.dizi[k.i], k.hata >= 4 || k.bekT > 9 ? 1 : .6); if (k.hata >= 4 || k.bekT > 9) MV.piyano.el(k.dizi[k.i]); } if (k.bekT > 12) { k.bekT = 0; cald(true, true); } } }; k.bekle = () => k.sira ? k.dizi[k.i] : null; await bekle(.3); await sozBitsin(9); if (j === is) tur();
    },
    /* Hangi tuş?: balonun kâğıdındaki notanın tuşunu bul; balon patlar */
    async hangi(v, no) {
      const j = is, TU = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4'], k = K = { tur: 0, key: null, hata: 0, t: 0 }; MV.piyano.kullan = new Set(TU); MV.piyano.ad = .55; anlat('hangi'); balonKur(); const siras = ['C4', 'G4', 'E4', 'D4', 'F4', 'A4', 'C4', 'E4'];
      const yeni = () => { k.key = k.tur < 2 ? siras[k.tur] : TU.filter(q => q !== k.key)[Math.floor(MV.rnd() * 5)]; k.hata = 0; k.t = 0; MV.piyano.ad = Math.max(0, .55 - k.tur * .1); balonAc(k.key); MV.durum.sira = 'feza'; MV.olay('cumle', { no: k.tur, kim: 'feza' }); };
      k.bas = async key => { if (!k.key || k.kap) return; if (key !== k.key) { k.hata++; MV.piyano.titre(key); balon.salla = 1; MV.olay('yanlis', { key, beklenen: k.key }); return; } k.kap = true; MV.piyano.patla(key, 1.2); balonPatla(); M.efekt('patla'); MV.olay('nota', { i: k.tur, toplam: 8, key, kalite: 'tam', sure: 1 }); k.tur++; MV.olay('ilerleme', { p: k.tur / 8, i: k.tur, toplam: 8 }); await bekle(1.1); if (j !== is) return; if (k.tur % 4 === 2) { anlat('hangi2'); await sozBitsin(4); if (j !== is) return; } k.kap = false; if (k.tur < 8) yeni(); else kucukBitti('hangi'); };
      k.guncelle = dt => { k.t += dt; if (k.key && !k.kap && (k.hata >= 2 || k.t > 7)) { const c = k.hata >= 3 || k.t > 11; MV.piyano.goster(k.key, c ? 1 : .55); if (c) MV.piyano.el(k.key); } }; k.bekle = () => k.key && !k.kap ? k.key : null; await bekle(.3); await sozBitsin(6); if (j === is) yeni();
    },
    /* Serbest sahne: orkestra Feza'nın hızına uyar */
    serbest() {
      const KA = [], k = K = { olay: [], bpm: 92, son: -9, ezgi: [], calan: false, kayit: KA, oynat: null }; MV.durum.sira = 'feza'; const AKR = { C: [0, 4, 7], F: [5, 9, 0], G7: [7, 11, 2, 5], Am: [9, 0, 4] }; let akor = 'C', faz = 0; anlat('serbest'); T.kur({}); T.sabit = true; MV.durum.serbest = { calan: false, bpm: 92, kayit: 0 };
      const planla = (p, a, b) => { const zf = y => M.sesZamani(T.zaman(y)); if (MV.orkestra && MV.orkestra.serbest) MV.orkestra.serbest(akor, a, b, zf); else for (let i = Math.ceil(a - 1e-6); i < b - 1e-6; i++) { const N = AK[akor]; if (i % 2 === 0) M.cal(N[0], T.zaman(i), .7, .26); else N.slice(1).forEach(n => M.cal(n, T.zaman(i), .5, .17)); } };
      k.bas = key => { const t = M.simdi(); if (k.oynat) return; if (!KA.length) k.t0 = t; if (KA.length < 600) KA.push({ t: t - k.t0, key, d: .3 }); MV.durum.serbest.kayit = KA.length; k.acik = k.acik || {}; k.acik[key] = KA[KA.length - 1]; MV.piyano.patla(key, .9); ucur({ key }); MV.olay('nota', { i: KA.length - 1, toplam: 0, key, kalite: 'tam', sure: 1 }); k.ezgi.push(MV.midi(key) % 12); if (k.ezgi.length > 5) k.ezgi.shift();
        const ar = t - k.son; k.son = t; if (ar > .16 && ar < 1.6) { k.olay.push(ar); if (k.olay.length > 7) k.olay.shift(); let en = k.bpm, ef = 1e9; for (let b = 66; b <= 132; b += 1) { const v = 60 / b; let f = Math.abs(b - k.bpm) * .0016 + Math.abs(b - 96) * .0004; for (const a of k.olay) { const q = a / v, m = [.5, 1, 1.5, 2, 3].reduce((x, y) => Math.abs(y - q) < Math.abs(x - q) ? y : x); f += Math.abs(q - m) / m / k.olay.length; } if (f < ef) { ef = f; en = b; } } k.bpm = en; }
        if (!k.calan && KA.length >= 3 && k.olay.length >= 2) { k.calan = true; T.kur({ sabit: true, bakis: .12, planla }); T.ekle({ uzun: 1e6, bpm: k.bpm, s0: 0, kim: 'feza', eslik: 1 }); T.basla(); } else if (k.calan) { const f = T.y - Math.round(T.y * 2) / 2; T.hizi = 1 - kis(f, -.2, .2) * .35; } }; // orkestranın vuruşu parmağa doğru hafifçe kayar
      k.kalk = key => { const o = k.acik && k.acik[key]; if (o) { o.d = Math.max(.15, M.simdi() - k.t0 - o.t); k.acik[key] = null; } };
      k.guncelle = dt => { MV.durum.serbest.calan = k.calan; MV.durum.serbest.bpm = k.bpm; if (k.calan) { const p = T.P[0]; if (p) { const yb = p.bpm + (k.bpm - p.bpm) * Math.min(1, dt * 2); p.bpm = yb; } const v = Math.floor(T.y); if (v !== faz) { faz = v; MV.olay('vurus', { beat: v, olcu: v >> 2, kim: 'feza', guclu: v % 4 === 0 }); if (v % 2 === 1) { let en = -1; for (const a in AKR) { let q = a === akor ? .3 : 0; if (v % 8 === 7 && a === 'C') q += .4; k.ezgi.forEach((n, i) => { if (AKR[a].includes(n)) q += .4 + i * .25; }); if (q > en) { en = q; k.sonraki = a; } } } if (v % 2 === 0 && k.sonraki) akor = k.sonraki; } if (M.simdi() - k.son > 3 && !k.oynat) { k.calan = false; T.dur(); k.olay.length = 0; } }
        if (k.oynat) { const o = k.oynat; o.t += dt; while (o.i < KA.length && KA[o.i].t <= o.t) { const n = KA[o.i++]; cal(n.key, n.d, .82); MV.piyano.patla(n.key, .8); MV.olay('demo', { i: o.i - 1, key: n.key, sure: 1 }); } if (o.i >= KA.length && o.t > KA[KA.length - 1].t + 1.2) { k.oynat = null; MV.olay('kayitbitti', {}); } } };
      O.serbest = { dinle() { if (!KA.length) return false; M.sus(); k.calan = false; T.dur(); k.oynat = { t: -.3, i: 0 }; anlat('serbest2'); return true; }, sil() { KA.length = 0; k.oynat = null; MV.durum.serbest.kayit = 0; }, dur() { k.oynat = null; M.sus(); }, get uzunluk() { return KA.length; } };
    }
  };
  MV.on('dinle', () => O.serbest && O.serbest.dinle()); MV.on('kayitsil', () => O.serbest && O.serbest.sil());
  async function kucukBitti(ad) { const j = is; KD.v[ad]++; KD.yaz(); K = null; MV.olay('sonuc', { oyun: ad, no: MV.durum.no, basamak: 0, yildiz: 0, parlak: 3, yeniArkadas: 0 }); M.efekt('acil'); await bekle(1.2); if (j !== is) return; ekran('kutlama'); await bekle(MV.arayuz ? 1e9 : 3); if (j === is && !MV.arayuz) MV.olay('menu'); }
  /* ---------- balon (Hangi tuş) ---------- */
  let balon = null; function balonKur() { if (balon) return; const g = new THREE.Group(), t = document.createElement('canvas'); t.width = 512; t.height = 384; const dk = new THREE.CanvasTexture(t); dk.colorSpace = THREE.SRGBColorSpace; const bg = new THREE.SphereGeometry(1.75, 40, 28); { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) { const k = 1 - .22 * Math.pow(-y / 1.75, 2); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } p.setY(i, y * 1.08); } bg.computeVertexNormals(); }
    const bm = MV.boya({ isl: 1, desen: 'c=mix(c,c*1.18+.05,ks(.5,gr(p.xy*1.4+3.))*.5);' }), b = MV.parca(bg, bm, 8), dg = MV.parca(new THREE.ConeGeometry(.24, .34, 14).translate(0, -2.02, 0), bm, 7), kg = MV.piyano.kutu(2.55, 1.95, .10, .05, 3), ka = MV.parca(kg, MV.boya({ isl: 0, desen: 'duz=1.; c=R(255.,214.,96.);' }), 8), kp = new THREE.Mesh(new THREE.PlaneGeometry(2.36, 1.77), new THREE.MeshBasicMaterial({ map: dk, transparent: true })); ka.position.set(0, .1, 1.72); kp.position.set(0, .1, 1.79);
    const ip = MV.parca(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -2.1, 0], [.18, -2.7, .1], [-.12, -3.3, 0], [.1, -3.9, 0]].map(a => new THREE.Vector3(...a))), 24, .035, 6), MV.boya({ renk: '#fff0d0' }), 3); g.add(b, dg, ka, kp, ip); g.traverse(o => { o.renderOrder += 300; }); /* yorgan gibi boyalı levhaların önünde */ g.visible = false; MV.ctx.sahne.add(g); balon = { g, t, dk, bm, a: 0, hedef: 0, salla: 0, ts: 0 }; }
  function balonAc(key) { const b = balon, x = b.t.getContext('2d'), k = MV.TUS[key]; b.bm.color.set(k.renk).lerp(new THREE.Color('#ffffff'), .06); b.bm.color.set(['#ff6b8a', '#5cc8ff', '#ffb648', '#8f7bff', '#58d68a'][Math.floor(MV.rnd() * 5)]); MV.porte.tek(x, 512, 384, key); b.dk.needsUpdate = true; b.a = 0; b.ol = 0; b.hedef = 1; b.g.visible = true; }
  function balonPatla() { const b = balon; b.hedef = 0; b.g.visible = false; const e = MV.ekran(b.g.position.x, b.g.position.y); for (let i = 0; i < 9; i++) UC.push({ t: 0, a: { x: e.x, y: e.y }, h: { x: b.g.position.x + Math.cos(i * .7) * 3.4, y: b.g.position.y + Math.sin(i * .7) * 2.6 }, r: ['#ff6b8a', '#5cc8ff', '#ffcf1f'][i % 3], s: 0 }); }
  MV.on('ekran', () => { if (balon) { balon.g.visible = false; balon.hedef = 0; } });
  /* balon arkadaşın üstüne gelmez: yatayda ondan en az bir balon boyu uzakta, Feza'nın piyanosuyla arkadaş arasında ya da arkadaşın öteki yanında durur */
  const bYuk = () => MV.en < MV.boy ? 5.85 : 3.55, bOl = () => MV.en < MV.boy ? .82 : 1; /* dikte gökyüzü boş: balon yukarıda, arkadaş altında */ const bKut = new THREE.Box3(), bKose = new THREE.Vector3(); function balonYer(b) {
    const k = MV.sahnele.arkadas; if (!k || !k.grup.visible) return 0; bKut.setFromObject(k.grup); let sol = 1e9, sag = -1e9, ust = 1e9; for (let i = 0; i < 8; i++) { bKose.set(i & 1 ? bKut.max.x : bKut.min.x, i & 2 ? bKut.max.y : bKut.min.y, i & 4 ? bKut.max.z : bKut.min.z); const e = MV.ekran(bKose.x, bKose.y, null, bKose.z); sol = Math.min(sol, e.x); sag = Math.max(sag, e.x); ust = Math.min(ust, e.y); }
    const Y = bYuk(), p = MV.ekran(b.g.position.x, Y, null, .5), bir = (MV.ekran(b.g.position.x + 1, Y, null, .5).x - p.x) * bOl(), sagK = MV.en < MV.boy ? MV.en * .87 : MV.en, orta = MV.ekran(0, Y, null, .5).x, r = 1.75 * bir * 1.12 + 14, alt = p.y + 2.3 * bir; if (ust > alt) return 0; if (orta + r < sol || orta - r > sag) return 0;
    const bb = bir / bOl(), L = (sol - r - orta) / bb, Rr = (sag + r - orta) / bb, enSag = (sagK - r - orta) / bb; const solSinir = MV.en < MV.boy ? -(orta - r) / bb : -2.3; return L >= solSinir ? L : Rr <= enSag ? Rr : -L < Rr ? Math.max(L, solSinir) : enSag;
  }
  function balonGuncelle(dt) { const b = balon; if (!b || !b.g.visible) return; b.ts += dt; if ((b.ol = (b.ol || 0) - dt) <= 0) { b.ol = .2; b.xh = balonYer(b); if (b.a < .02) b.x = b.xh; } b.x = MV.yak(b.x || 0, b.xh, 5, dt); b.a = MV.yak(b.a, 1, 6, dt); b.salla = Math.max(0, b.salla - dt * 2); b.g.position.set(b.x + Math.sin(b.ts * .7) * .12 + Math.sin(b.ts * 24) * .10 * b.salla, bYuk() + (1 - b.a) * -4 + Math.sin(b.ts * 1.3) * .12, .5); b.g.rotation.z = Math.sin(b.ts * .9) * .05; b.g.scale.setScalar(bOl()); }
  /* ---------- kendi oynayan parmak: &oto=iyi | cocuk (geç, erken, ara sıra yanlış) | yanlis (çok yanlış) ---------- */
  const EZT = { ez: .05, ez4: .25, avuc: .45 }; /* denetim: bütün tuşları ezen, saniyede dört tuş tarayan, avuçla basan */
  const OT = { b: 0, n: null, t: 0, kalk: [] };
  function otoTanis(dt, bas, r) { // Tanış: beklenen tuş yanınca basar. cocuk: 0,8–1,7 sn düşünür, ara sıra dalar ya da yanılır
    const b = MV.tanis.bekle(); if (!b) { OT.t = 0; OT.b = 0; return; } if (!OT.b) OT.b = OTO === 'iyi' ? .75 : .8 + r() * .9 + (r() < .06 ? 3 : 0); if ((OT.t += dt) < OT.b) return; OT.t = OT.b = 0; bas(r() < (OTO === 'yanlis' ? .5 : OTO === 'cocuk' ? .07 : 0) ? MV.BEYAZ[kis(MV.TUS[b].sira + (r() < .5 ? -1 : 1), 0, 9)].key : b, .35);
  }
  function oto(dt) {
    for (let i = OT.kalk.length - 1; i >= 0; i--) if ((OT.kalk[i].t -= dt) <= 0) { MV.piyano.kalk(OT.kalk[i].key); OT.kalk.splice(i, 1); } const bas = (key, sn) => { MV.piyano.bas(key); OT.kalk.push({ key, t: sn }); }, r = MV.rnd;
    if (EZT[OTO]) { if ((T.calisir || MV.tanis.acik) && (OT.t += dt) >= EZT[OTO]) { OT.t = 0; OT.sr = (OT.sr | 0) + 1; for (let i = 0; i < (OTO === 'avuc' ? 4 : 1); i++) bas(MV.BEYAZ[(OT.sr * (OTO === 'avuc' ? 3 : 1) + i) % 10].key, OTO === 'avuc' ? .3 : .04); } return; }
    if (K) { if (K.bekle) { const b = K.bekle(); if (b && (OT.t += dt) > .5) { OT.t = 0; bas(OTO === 'yanlis' && r() < .5 ? 'A4' : b, .25); } } else if (!K.oynat && (OT.t += dt) > .5) { OT.t = 0; OT.sr = (OT.sr || 0) + 1; bas(['C4', 'E4', 'G4', 'E4', 'F4', 'D4', 'E4', 'C4'][OT.sr % 8], .35); if (OT.sr === 40) MV.olay('dinle'); } return; }
    const S = O.S; if (S && S.bas === 1) return otoTanis(dt, bas, r); if (!S || !T.calisir || S.bit) return; const k = kapi(); if (!k) return; if (OT.n !== k) { OT.n = k; const v = OTO === 'cocuk' ? 1 : OTO === 'yanlis' ? 1.6 : 0; OT.b = k.y + (v ? (r() - .35) * .55 * v : (r() - .5) * .06) + (v && r() < .1 ? 1.2 : 0); OT.y = v && r() < (OTO === 'yanlis' ? .45 : .08) ? 1 : 0; OT.t = 0; OT.w = 0; OT.at = OTO === 'cocuk' && T.sabit && r() < .1; }
    OT.w += dt; const gel = T.y >= OT.b || T.bekleme > (OTO === 'iyi' ? 0 : .25 + (OT.b - k.y) * .5); if (!gel || OT.at) return;
    if (OT.y && OT.t <= 0) { OT.y = OTO === 'yanlis' && r() < .4 ? 1 : 0; OT.t = .3; const q = MV.BEYAZ[kis(MV.TUS[k.key].sira + (r() < .5 ? -1 : 1), 0, 9)].key; bas(q, .16); return; } if ((OT.t -= dt) > 0) return; bas(k.key, Math.min(2.6, k.d / T.vps(T.y)) * (OTO === 'iyi' ? .92 : .5 + r() * .5));
  }
  MV.ekle({ ad: 'oyun', sira: 20, kur() { ucKur(); M.uyan(); }, guncelle() { guncelle(); balonGuncelle(MV.ctx.dtGercek); } });
})();
