/* Anlatıcı: sesler/anlatici.js (sözler, gen_voice.py) ve sesler/nota_duz.js (düz söylenen do-re-mi, varsayılan); sesler/nota_adi.js (perdede söylenen; kapalı seçenek: ?sarkili ya da MV.ayar.sarkili). Sahibi: ses.
   MV.anlat(anahtar | [anahtarlar], {onem, omur, gecik, ara, mudahale})  → söz bitince çözülen söz (Promise): söylendiyse true, atlandıysa false
       anahtar listesi: içinden son söylenmeyen seçilir. onem 1 seyrek süs · 2 normal · 3 mutlaka. omur: bu kadar sn içinde sıra gelmezse vazgeçilir (varsayılan 6; onem 3: 25)
       Sözler üst üste gelmez; müzik akarken bekler (iki cümle arasında, 'ara' parçasında, akış durunca ya da mudahale:true ile söylenir); söz sürerken orkestra kısılır.
   MV.anlat.bitsin(enCok=8)   süren ve sıradaki önemli sözler bitince çözülür; motor cümleye başlamadan bunu bekler · .konusuyor · .kalan (sn) · .sus()
   MV.anlat.nota(key)         nota adını düz söyler; yalnız Tanış'ta, ezgiyi bastırmayacak kadar kısık
   Kısa adlar (seyreklik içeride): dinle, sira, birdaha, yanki, hangi, serbest. Olaylardan kendisi söyler: ekran(menu), sarki, yanlis, bekle, ilerleme, sonuc.
   Dışarıdan çağrılabilir: yanki2, yanki3, hangi2, hangi3, serbest2, uzun1, do_yeri, sag_ince, sol_kalin, buyuk2, buyuk3, sec1, tan_<no>.
   ?sessiz: ses yok; söz 60 ms sürmüş sayılır, MV.anlat.gunluk listesine yazılır. */
(function () {
  'use strict';
  const MV = window.MV, SESSIZ = MV.sessiz && !MV.sesDene, sira = [], son = [], bellek = new Map(), gunluk = [];
  const SARKILI = () => !!(MV.ayar.sarkili || MV.q.has('sarkili')), HECE = { C: 'do', D: 're', E: 'mi', F: 'fa', G: 'sol', A: 'la', B: 'si' }; let denendi = false, P = null, N = null, yukleniyor = null, calan = null, sonBitis = -99, no = 0, basamak = 1, S = { ad: {} }, zam = 0;
  const saat = () => performance.now() / 1000, rs = () => Math.random();
  /* motorun kısa adları: durum ve seyreklik burada */
  const TAKMA = {
    dinle: () => { S.dinle = (S.dinle | 0) + 1; if (S.dinle > 1 && rs() < .5) return anlat(['dinle3', 'dinle4', 'dinle5'], { onem: 1, omur: 1 }); },
    sira: () => { S.sen = (S.sen | 0) + 1; if (S.sen === 1) return anlat(ilk('sen') ? 'sen1' : ['sen1', 'sen2', 'sen3'], { onem: 3, omur: 1.6 }); if (rs() < .45) return anlat(['sen1', 'sen2', 'sen3', 'sen4'], { onem: 1, omur: 1 }); },
    birdaha: () => anlat(['yavas1', 'yavas2'], { onem: 3, omur: 3, mudahale: true }), yanki: () => anlat('yanki1', { onem: 3 }), hangi: () => anlat('hangi1', { onem: 3 }), serbest: () => { if (ilk('serbest') || rs() < .35) return anlat('serbest1', { onem: 3 }); }
  };
  function anlat(k, a) {
    if (typeof k === 'string' && TAKMA[k]) return TAKMA[k]() || Promise.resolve(false); a = a || {}; let ad = k; if (Array.isArray(k)) { const L = k.filter(x => !son.includes(x)); ad = (L.length ? L : k)[Math.floor(rs() * (L.length || k.length))]; }
    if (P && /^tan_\d+$/.test(ad)) getir('sarki_' + ad.slice(4), P).catch(() => { }); /* kart açılınca şarkının sözü önceden çözülür: basamağa dokununca hemen başlar */
    const o = a.onem || 2; return new Promise(bit => { if (sira.some(v => v.ad === ad) || calan && calan.ad === ad) return bit(false); sira.push({ ad, onem: o, z: saat() + (a.gecik || 0), son: saat() + (a.gecik || 0) + (a.omur || (o >= 3 ? 25 : 6)), ara: a.ara || 0, mud: !!a.mudahale, bit }); yurut(); });
  }
  MV.anlat = anlat; anlat.gunluk = gunluk; anlat.konusuyor = false;
  Object.defineProperty(anlat, 'kalan', { get: () => calan ? Math.max(0, calan.biter - saat()) : 0 });
  anlat.bitsin = (en = 8, once = 0) => new Promise(t => { const b = saat() + en, f = () => { if (saat() > b || !SESSIZ && !calan && (denendi && !P || !MV.muzik.ctx || MV.muzik.ctx.state !== 'running') || (!calan || once && anlat.kalan <= once) && !sira.some(v => v.onem >= 2 && v.z <= saat() + .3)) return t(); /* once: bitmesine bu kadar sn kala çözülür */ setTimeout(f, 40); }; f(); });
  anlat.sus = () => { while (sira.length) sira.pop().bit(false); if (calan) bitir(false, .1); };
  function mesgul() { const M = MV.muzik, T = M && M.T; if (!T || !T.calisir || MV.durum.mod === 'durdu') return false; const p = T.parca && T.P && T.P.length ? T.parca(T.y) : null; if (p && (p.kim === 'ara' || p.kim === 'bitis') || T.son && T.y >= T.son() - .02) return false; return T.hiz > .05; }
  /* ---------- yükleme ---------- */
  anlat.yukle = () => yukleniyor || (yukleniyor = (async () => { const b = MV.orkestra.betik; if (!window.SES_ANLATICI) await b('anlatici'); await MV.nefes(0); P = window.SES_ANLATICI || null; denendi = true; anlat.hazir = !!P; yurut(); const sk = SARKILI(), ad = sk ? 'SES_NOTA' : 'SES_NOTA_DUZ'; if (!window[ad]) await b(sk ? 'nota_adi' : 'nota_duz'); N = window[ad] || null; for (const k in N || {}) { await MV.nefes(0); const c = await MV.orkestra.coz(N[k].b, 24000); if (c) NB[k] = c; } if (!P) yukleniyor = null; // nota adları önceden çözülür: basınca beklemez
    })());
  async function getir(ad, K) { let b = bellek.get(ad); if (b) return b; if (!K || !K[ad]) return null; b = await MV.orkestra.coz(K[ad].b, 24000); if (b) { bellek.set(ad, b); if (bellek.size > 26) bellek.delete(bellek.keys().next().value); } return b; }
  function bas(b) { const x = b.getChannelData(0), n = Math.min(x.length, b.sampleRate * .12 | 0); for (let i = 0; i < n; i++) if (Math.abs(x[i]) > .006) return Math.max(0, i / b.sampleRate - .015); return 0; }
  /* ---------- sıra ---------- */
  function yurut() {
    if (calan) return; const t = saat(); for (let i = sira.length - 1; i >= 0; i--) if (t > sira[i].son) sira.splice(i, 1)[0].bit(false);
    const bos = !mesgul(), v = sira.filter(v => v.z <= t && (bos || v.mud) && t - sonBitis >= Math.max(.35, v.ara)).sort((a, b) => b.onem - a.onem || a.z - b.z)[0]; if (!v) return;
    if (!SESSIZ && (!P || !MV.muzik.ctx || MV.muzik.ctx.state !== 'running')) return; // ses ilk dokunuşta açılır; söz o zamana kadar bekler
    sira.splice(sira.indexOf(v), 1); calan = v; v.biter = t + 4; anlat.konusuyor = true; gunluk.push(v.ad); if (gunluk.length > 300) gunluk.shift(); son.push(v.ad); if (son.length > 4) son.shift(); soyle(v);
  }
  async function soyle(v) {
    if (SESSIZ) { v.biter = saat() + .06; setTimeout(() => calan === v && bitir(true), 60); MV.olay('soz', { ad: v.ad, basla: true, sure: .06 }); return; }
    const b = await getir(v.ad, P); if (calan !== v) return; const M = MV.muzik, c = M.ctx; if (!b || !c) return bitir(false);
    const s = c.createBufferSource(), g = c.createGain(), o = bas(b), sure = b.duration - o; s.buffer = b; g.gain.value = 1.12 * MV.ayar.ses; s.connect(g); g.connect(M.ana); v.s = s; v.g = g; v.biter = saat() + sure; if (MV.orkestra) MV.orkestra.kis(.4, .25);
    s.onended = () => { s.disconnect(); g.disconnect(); if (calan === v) bitir(true); }; s.start(c.currentTime + .01, o); clearTimeout(zam); zam = setTimeout(() => calan === v && bitir(true), sure * 1000 + 700); MV.olay('soz', { ad: v.ad, basla: true, sure });
  }
  function bitir(tam, ku) {
    const v = calan; if (!v) return; calan = null; anlat.konusuyor = false; sonBitis = saat(); if (v.s && !tam) try { const c = MV.muzik.ctx; v.g.gain.setTargetAtTime(0, c.currentTime, (ku || .1) / 3); v.s.stop(c.currentTime + (ku || .1) * 1.5); } catch (e) { }
    if (MV.orkestra) MV.orkestra.kis(1, .5); MV.olay('soz', { ad: v.ad, basla: false }); v.bit(!!tam); setTimeout(yurut, 20);
  }
  setInterval(() => { if (sira.length) yurut(); }, 60);
  document.addEventListener('visibilitychange', () => { if (document.hidden) anlat.sus(); });
  /* ---------- nota adı ---------- */
  const NB = {};
  anlat.nota = function (key, guc) { gunluk.push('nota ' + key); if (SESSIZ || calan || key.length > 2) return; const b = NB[key] || NB[HECE[key[0]]], M = MV.muzik, c = M.ctx; if (!b || !c) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = (guc || .42) * MV.ayar.ses; s.connect(g); g.connect(M.ana); s.onended = () => { s.disconnect(); g.disconnect(); }; s.start(0, bas(b)); };
  /* ---------- olaylardan ---------- */
  const OV = ['ovgu1', 'ovgu2', 'ovgu3', 'ovgu4', 'ovgu6', 'ovgu7'], KY = 'anlat_goruldu'; let G = {}; try { G = JSON.parse(localStorage.getItem(KY) || '{}'); } catch (e) { }
  const ilk = k => { if (G[k]) return false; G[k] = 1; try { localStorage.setItem(KY, JSON.stringify(G)); } catch (e) { } return true; };
  const ozel = () => MV.durum.kip && /yanki|hangi/.test(MV.durum.kip);
  let menuye = 0, ovguT = -99, acildi = false, aferin = 0;
  function menu() { menuye++; if (menuye > 1) { if (menuye % 3 === 0) anlat('sec1', { onem: 1, omur: 4, gecik: .8 }); return; } if (ilk('hos')) { anlat('menu1', { onem: 3, omur: 60 }); anlat('hikaye1', { onem: 3, omur: 70 }); anlat('hikaye2', { onem: 3, omur: 80 }); } else anlat('menu2', { onem: 3, omur: 60 }); }
  const on = MV.on || (() => { });
  on('hazir', () => { acildi = true; if (!SESSIZ) setTimeout(() => MV.orkestra.yukle().then(() => anlat.yukle()).catch(e => MV.hata(e, 'anlat')), 250); });
  on('ekran', v => { if (v.ad === 'menu') { anlat.sus(); menu(); } });
  /* şarkı seçildi: o an süren tanıtma (tan_N) sözü bitirilir, sıradakiler ve menü sözleri susar; şarkının sözü hemen, perde kapanırken başlar */
  function secim(v) { while (sira.length) sira.pop().bit(false); if (calan && !/^tan_/.test(calan.ad)) { bitir(false, .1); sonBitis = -99; } /* ara verme: sahne kurulurken zamanlayıcı gecikir, söz hemen başlamalı */ }
  let secildi = null; on('secildi', v => { secim(v); if (!v.oyun && v.no && v.basamak) { secildi = v.no + '/' + v.basamak; sarkiSoz(v); } }); on('basla', v => { if (v && v.oyun) secim(v); }); on('sarkisoz', v => { if (secildi !== v.no + '/' + v.basamak) { secim(v); sarkiSoz(v); } secildi = null; });
  const sarkiSoz = v => {
    no = v.no; basamak = v.basamak || 1; S = { dinle: 0, sen: 0, yanlis: 0, orta: false, bekT: 0, bek: 0, ad: {}, yT: -99 }; const k = 's' + no, yeni = !S0[k]; S0[k] = 1; 
    if (basamak === 1) { anlat(yeni ? 'sarki_' + no : 'dinle2', { onem: 3, omur: 10 }); } // tek söz: çocuk çabuk çalmaya başlasın
    else if (basamak === 2) anlat('basamak2', { onem: 3, omur: 8 }); else anlat('basamak3', { onem: 3, omur: 8 });
  }; const S0 = {};
  on('yanlis', () => { S.yanlis = (S.yanlis | 0) + 1; if (basamak < 3 && S.yanlis >= 3 && saat() - S.yT > [0, 8, 10, 14][Math.min(3, S.ipN | 0)]) { S.yT = saat(); S.yanlis = 0; const L = ozel() ? ['ip2'] : ['ip1', 'ip2', 'bekle2']; anlat(L[(S.ipN | 0) % L.length], { onem: 2, omur: 3, mudahale: true }); S.ipN = (S.ipN | 0) + 1; } }); // ısrarlı yanlışta her seferinde başka kısa söz
  on('nota', v => {
    S.yanlis = 0; S.bekT = 0; if (basamak === 1 && MV.durum.mod !== 'serbest' && v && v.key && !ozel()) { const k = v.key, n = S.ad[k] = (S.ad[k] | 0) + 1; if (n === 1 || n === 6 && Object.keys(S.ad).length < 5) anlat.nota(k); } // her tuşun adı şarkıda bir iki kez
  });
  on('bekle', () => { if (basamak === 3 || S.bekT) return; const im = S.bekT = saat(); [[7000, 'bekle1'], [14000, 'bekle2'], [32000, 'ip1']].forEach(([ms, ad]) => setTimeout(() => { if (S.bekT !== im || MV.durum.mod !== 'oyun' || ad === 'bekle1' && S.bek >= 2 || saat() - S.yT < 5) return; if (ad === 'bekle1') S.bek++; anlat(ad, { onem: 2, omur: 3, mudahale: true }); }, ms)); });
  on('ilerleme', v => { if (!S.orta && v.p >= .5 && v.p < .9) { S.orta = true; if (basamak === 1 && !ozel()) anlat('orta_' + no, { onem: 2, omur: 9 }); } });
  on('sonuc', v => {
    if (ozel()) return; const t = saat(), y = v && v.yeniArkadas, uye = y ? (typeof y === 'number' ? y : y.no || no) : 0; for (let i = sira.length - 1; i >= 0; i--) if (sira[i].onem < 3) sira.splice(i, 1)[0].bit(false);
    anlat('bitti_' + no, { onem: 3, gecik: .7, omur: 12 }); if (uye) { anlat('katil_' + uye, { onem: 3, gecik: .9, omur: 20 }); const n = MV.orkestra ? new Set([...MV.orkestra.uyeler, uye]).size : 0; if (n === 5) anlat('ork_5', { onem: 3, gecik: 1.1, omur: 26 }); if (n === 9) anlat('ork_9', { onem: 3, gecik: 1.1, omur: 26 }); /* onuncuda sözü konserin kendisi söyler (sahne_0 konser: buyuk1..3) */ }
    else if (t - ovguT > 150) { ovguT = t; anlat(v && v.yildiz >= 3 && ++aferin % 4 === 0 ? 'ovgu5' : v && v.yildiz >= 3 ? OV.concat('ovgu8') : ['ovgu1', 'ovgu3', 'ovgu6'], { onem: 2, gecik: 1, omur: 14 }); }
  });
})();
