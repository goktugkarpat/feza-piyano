/* Sahne yöneticisi: o şarkının sahnesini, Feza'yı, arkadaşı ve orkestrayı kurar, müzik olaylarını dağıtır. Sahibi: motor.
   MV.sahnele.ac(no) → Promise · .no · .modul (MV.sahne.<no>) · .feza · .arkadas · .uyeler [{ad, no, kar}]  ·  .ARK[no] = {ad, x, y …}
   Sahne modülü sözleşmesi MOTOR.md'de. Modül yoksa sade bir çayır durur (geçici). */
(function () {
  'use strict';
  const ARK = [null, 'kuzu', 'penguen', 'tavsan', 'kurbaga', 'ayicik', 'ari', 'ceviz', 'baykus', 'inek', 'kaplumbaga'], S = MV.sahnele = { ARK, no: 0, modul: null, ctx: null, feza: null, arkadas: null, uyeler: [], suan: null };
  MV.sahne = MV.sahne || {}; const kars = {}; let is = 0, kur0 = Promise.resolve();
  S.kar = function (ad) { return kars[ad] || (kars[ad] = (async () => { const m = MV['kar_' + ad]; if (!m) return null; try { const k = await m.yap(); if (!k) return null; k.ad = ad; k.grup.visible = false; MV.ctx.sahne.add(k.grup); if (MV.hiz.karakter) await MV.hiz.karakter(k, ad).catch(() => { }); await MV.isitParca(k.grup); return k; } catch (e) { MV.hata(e, 'karakter ' + ad); return null; } })()); };
  /* orkestra üyelerinin olağan yerleri (dünya birimi, z arkada). Sahne modülü `orkestraYer` ile değiştirebilir */
  S.YER = [[5.9, .55, -2.6], [-3.6, .75, -3.2], [3.6, .85, -3.4], [-6.6, .6, -3.4], [7.4, .7, -3.6], [1.6, 1, -4.2], [-1.4, 1, -4.2], [5, 1.1, -4.6], [-5.1, 1.1, -4.6]];
  function gecici() { // sahne modülü gelene dek
    const g = new THREE.Group(), zemin = new THREE.Mesh(new THREE.PlaneGeometry(90, 40, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, -12), MV.boya({ isl: 0, desen: 'duz=1.; c=mix(R(142.,216.,104.),R(116.,196.,96.),ks(.5,gr(p.xz*vec2(.25,.9)))); c=mix(c,R(176.,232.,120.),ks(.72,gr(p.xz*vec2(.6,2.2)+9.))*.7);' }));
    const gok = new THREE.Mesh(new THREE.PlaneGeometry(160, 70).translate(0, 22, -60), MV.boya({ isl: 0, ortam: false, desen: 'duz=1.; float h=(p.y+13.)/70.; c=mix(R(206.,240.,252.),R(98.,186.,244.),smoothstep(.1,.6,h)); float t=8.+2.2*sin(p.x*.09)+1.2*sin(p.x*.23+1.); c=mix(c,R(150.,190.,226.),1.-ks(t,p.y)); c=mix(c,R(128.,206.,150.),1.-ks(t*.45+1.2*sin(p.x*.15+2.),p.y));' }));
    g.add(zemin, gok); const tas = []; for (let i = 0; i < 9; i++) { const t = MV.parca(new THREE.SphereGeometry(.42, 16, 8).scale(1.25, .32, .8), MV.boya({ isl: .3, desen: 'c=mix(R(210.,196.,226.),R(180.,160.,204.),ks(.5,gr(p.xz*4.)));' }), 6); t.position.set(5.6 - i * 1.4, 4, -4); g.add(t); tas.push(t); }
    let p = 0, hp = 0; return { gecici: true, tek: true, grup: g, kur() { return g; }, guncelle(dt) { hp = MV.yak(hp, p, 6, dt); const k = S.arkadas; if (k && k.grup) { const x = 5.6 - hp * 8 * 1.4, u = (hp * 8) % 1; k.grup.position.set(x, 4.15 + Math.sin(u * Math.PI) * .7, -4); } }, olay(ad, v) { if (ad === 'ilerleme') p = v.p; if (ad === 'sarki') { p = hp = 0; } }, sok() { } };
  }
  /* dik ekranda Feza kadrajın dışında kalmasın */
  const dikYer = () => { const F = S.feza; if (F && S.no) F.grup.position.x = MV.en < MV.boy ? Math.max(S.fezaX, -6 * MV.en / MV.boy + 1.0) : S.fezaX; }; MV.ekle({ ad: 'dikyer', sira: 95, boyut: dikYer });
  /* dik ekran, her kare sahneden sonra: Feza içeride kalır; Yankı, Hangi tuş ve serbest sahnede karşılıklı oynanan arkadaş öne, Feza'nın yanına, iri gelir */
  let dikArk = null; const DY = MV.q.has('dy') ? MV.q.get('dy').split(',').map(Number) : [2.35, -.25, .6, 1.55];
  function dikKare() {
    const dik = MV.en < MV.boy && S.no > 0, F = S.feza, k = S.arkadas; if (dik && F && Math.abs(F.grup.position.x - S.fezaX) < .01) dikYer();
    const oyn = dik && k && S.no !== 5 /* uyuyan ayıcık yatağında kalır, zaten kadrajda */ && /yanki|hangi|serbest/.test(MV.durum.kip || '') && MV.durum.mod !== 'menu'; if (!oyn) { if (dikArk) { const d = dikArk; dikArk = null; if (d.k === k) { k.grup.position.copy(d.p); k.grup.scale.copy(d.s); k.grup.rotation.copy(d.r); } } return; }
    if (!dikArk || dikArk.k !== k) { dikArk = { k, p: k.grup.position.clone(), s: k.grup.scale.clone(), r: k.grup.rotation.clone() }; if (S.modul && S.modul.arkadasBende) { sar(k, 'bekle'); if (k.calgi) k.calgi(true); } } k.grup.visible = true; k.grup.position.set(DY[0], DY[1], DY[2]); k.grup.rotation.set(0, -.25, 0); k.grup.scale.setScalar(DY[3]);
  }
  /* dik ekranda final: kadraj kahramanın (arkadaş ile Feza, ikisi sığmazsa arkadaş) üstüne kayar; sahne geniş boyandığı için kenar görünmez */
  let kx = 0, sonFin = false; MV.on('sonuc', () => { sonFin = true; }); ['secildi', 'basla', 'menu', 'sarki'].forEach(a => MV.on(a, () => { sonFin = false; }));
  function dikFinal() {
    const K = MV.kamera, dik = MV.en < MV.boy && S.no > 0 && sonFin && (MV.durum.mod === 'oyun' || MV.durum.mod === 'kutlama') && MV.durum.kip === 'sarki', yer = k => k && k.grup.visible ? k.grup.getWorldPosition(new THREE.Vector3()) : null; let h = 0;
    if (dik) { const w = MV.alan.w, D = MV.ctx.kamera.position.z, X = p => p.x * D / Math.max(4, D - p.z), a = yer(S.arkadas), f = yer(S.feza); let xa = a && Math.abs(a.x) < 11 ? X(a) : null, xf = f ? X(f) : 0; if (xa === null) h = xf; else h = Math.abs(xa - xf) < w - 3 ? (xa + xf) / 2 : xa; const s = Math.max(0, 8.6 - w / 2); h = Math.max(-s, Math.min(s, h)); }
    if (dik || Math.abs(kx) > .001) { kx = dik ? MV.yak(kx, h, 2.6, MV.ctx.dtGercek) : 0; K.git({ x: kx, y: 1.7, h: 12 }, 9); if (!dik) K.otur({ x: 0, y: 1.7, h: 12 }); }
  }
  let gec = null;
  S.ac = function (no) { if (S.no === no && S.suan) return S.suan; S.no = no; const j = ++is; return S.suan = kur0 = kur0.then(() => ac(no, j)); };
  async function ac(no, j) {
    if (j !== is) return; const c = MV.ctx, eski = S.modul, F = S.feza || (S.feza = await S.kar('feza')); const ark = no ? await S.kar(ARK[no]) : null; let m = MV.sahne[no] || gec || (gec = gecici());
    if (eski && eski !== m) { try { eski.sok && eski.sok(); } catch (e) { MV.hata(e, 'sahne sök'); } if (S.kok) { c.sahne.remove(S.kok); if (!eski.gecici) S.kok.traverse(o => { if (o.geometry && !o.geometry.userData.kalici) o.geometry.dispose(); }); } }
    for (const k in kars) kars[k].then(q => { if (q && q !== F && q !== ark) q.grup.visible = false; });
    S.arkadas = ark; if (F) { F.grup.visible = true; S.fezaX = (m.fezaYer || [-6.7])[0]; F.grup.position.set(...(m.fezaYer || [-6.7, .55, -1.2])); if (F.piyano && m.fezaPiyano !== false) F.piyano({ yon: m.fezaYon || 2.35 }); F.grup.scale.setScalar(1); F.grup.rotation.set(0, 0, 0); } if (ark) { ark.grup.visible = true; ark.grup.position.set(6.4, .35, -.6); ark.grup.scale.setScalar(1); ark.grup.rotation.set(0, 0, 0); }
    const x = S.ctx = { ...c, no, feza: F, arkadas: ark, kok: S.kok = new THREE.Group(), uyeler: S.uyeler }; MV.ortam.value.set(1, 1, 1); MV.kamera.otur({ x: 0, y: 1.7, h: 12 });
    if (eski !== m || !m.tek) try { const g = await m.kur(x); if (g && g.isObject3D && g !== x.kok) x.kok.add(g); } catch (e) { MV.hata(e, 'sahne ' + no); } else x.kok.add(m.grup);
    if (m.gecici) x.kok.add(m.grup); c.sahne.add(x.kok); await MV.isitParca(x.kok); S.modul = m; if (F && no) { S.fezaX = F.grup.position.x; dikYer(); } /* sahne Feza'yı kendi yerine koyar; dikte içeri alınır */ yayila(); await uyeKur(no); await calgiIsit();
  }
  const UYE9 = { 1: 9, 2: 9, 3: 9, 4: 9, 5: 9, 6: 9, 7: 9, 8: 9, 9: 9, 10: 6 }; // iPad: şarkının taşıyabildiği üye sayısı (uretim/birlestir/uye9.py ile ölçülür; sınır 180 bin üçgen, 120 çizim)
  async function uyeKur(no) {
    const v = MV.kayit.v.orkestra.filter(n => n !== no && !(no === 10 && !MV.pc && !MV.durum.buyuk && n === 6)), /* arı 6 çizim ister; pastada iPad sınırı için sahne dışında */ ek = !no || MV.durum.buyuk ? 10 : MV.pc ? 9 : UYE9[no] || 5; S.uyeler.length = 0; const yer = S.modul.orkestraYer || S.YER;
    for (const n of v.slice(-ek)) { const k = await S.kar(ARK[n]); if (!k) continue; const y = yer[S.uyeler.length % yer.length]; k.grup.position.set(y[0], y[1], y[2]); k.grup.scale.setScalar(y[3] || .8); k.grup.visible = true; S.uyeler.push({ ad: ARK[n], no: n, kar: k }); await MV.nefes(); }
    S.uyeler.forEach(u => sar(u.kar, 'bekle')); if (MV.orkestra && MV.orkestra.kur) try { await MV.orkestra.kur(MV.kayit.v.orkestra.slice()); } catch (e) { MV.hata(e, 'orkestra'); } MV.olay('orkestra', { uyeler: MV.kayit.v.orkestra.slice() });
  }
  /* çalgılar perde arkasında takılıp hazırlanır; yoksa ilk notada oyun bir an duruyordu (iPad'de toplu ağın dizini o anda hesaplanıyordu) */
  async function calgiIsit() {
    const ben = S.modul && S.modul.arkadasBende, H = [S.arkadas, ...S.uyeler.map(u => u.kar)].filter(k => k && k.calgi);
    for (const k of H) { try { k.calgi(true); } catch (e) { MV.hata(e, 'çalgı ' + k.ad); } await MV.nefes(); }
    const C = MV.calgi, T = C && C.toplu; if (C && C.TOPLU && T) { MV.ctx.sahne.updateMatrixWorld(true); const es = T.esik; try { for (const q of [1e9, -1, es]) { T.esik = q; C.topluKare(); await MV.nefes(); } } catch (e) { MV.hata(e, 'çalgı ısıtma'); } finally { T.esik = es; } if (T.ag) await MV.isitParca(T.ag); }
    if (ben && S.arkadas && S.arkadas.calgi) S.arkadas.calgi(false);
  }
  S.uyeKur = () => uyeKur(S.no);
  function sar(k, ad, v) { if (k) try { k.durum(ad, v); } catch (e) { MV.hata(e, 'durum ' + ad); } }
  S.durum = (kim, ad, v) => sar(S[kim], ad, v); let sonAd = null, sonV = null;
  function yayila() { if (sonAd) S.olay('ekran', sonAd); }
  S.olay = function (ad, v) { const m = S.modul; if (ad === 'ekran') sonAd = v; if (m && m.olay) try { m.olay(ad, v); } catch (e) { MV.hata(e, 'sahne olay ' + ad); } };
  ['sarki', 'sayim', 'vurus', 'cumle', 'nota', 'yanlis', 'tus', 'bekle', 'ilerleme', 'sonuc', 'orkestra', 'ekran', 'uzun', 'demo', 'isikvardi', 'sahnedokun', 'calgi', 'kayitbitti'].forEach(a => MV.on(a, v => S.olay(a, v)));
  /* arkadaş ve üyelerin olağan davranışı; sahne `arkadasBende` derse arkadaşa dokunulmaz */
  const ark = (ad, v) => { if (S.arkadas && !(S.modul && S.modul.arkadasBende)) sar(S.arkadas, ad, v); };
  const topla = ad => { S.uyeler.forEach(u => sar(u.kar, ad)); };
  MV.on('sarki', () => topla('hazir'));
  MV.on('cumle', v => { ark(v.kim === 'arkadas' ? 'cal' : 'dinle', { vurus: 0 }); sar(S.feza, v.kim === 'arkadas' ? 'dinle' : 'cal', { vurus: 0 }); topla('cal'); });
  MV.on('sonuc', () => { ark('sevin'); sar(S.feza, 'sevin'); S.uyeler.forEach(u => sar(u.kar, 'sevin')); });
  MV.on('ekran', v => { if (v.ad === 'menu') { ark('bekle'); sar(S.feza, 'bekle'); S.uyeler.forEach(u => sar(u.kar, 'bekle')); } });
  MV.ekle({ ad: 'sahnele', sira: 30, kur() { }, guncelle(dt, t) { const T = MV.muzik.T, vb = T.calisir ? T.sarki(T.y) : t * 1.5, bp = T.calisir ? T.vps(T.y) * 60 * Math.max(.2, T.hiz) : 90; for (const k of [S.feza, S.arkadas, ...S.uyeler.map(u => u.kar)]) if (k && k.ritim) try { k.ritim(vb, bp); } catch (e) { MV.hata(e, k.ad); } for (const k of [S.feza, S.arkadas]) if (k && k.grup.visible) try { k.guncelle(dt, t); } catch (e) { MV.hata(e, k.ad); } for (const u of S.uyeler) try { u.kar.guncelle(dt, t); } catch (e) { MV.hata(e, u.ad); } if (S.modul && S.modul.guncelle) try { S.modul.guncelle(dt, t, { beat: T.calisir ? T.sarki(T.y) : t * 1.5, bpm: T.calisir ? T.vps(T.y) * 60 : 90, hiz: T.hiz, calisir: T.calisir }); } catch (e) { MV.hata(e, 'sahne'); } dikKare(); dikFinal(); } });
})();
