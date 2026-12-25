/* Baykuş yavrusu: meraklı, uykucu, biraz sakar. Gece ormanının arkadaşı. Model: model/baykus.js (uretim/baykus). Sahibi: baykus ajanı.
   const K = await MV.kar_baykus.yap() → { grup, durum(ad, veri), guncelle(dt, t), bak(x, y) | bak(null), el(v), boy, merkez, birak() }
   grup başlangıcı AYAK hizası. Dönüş/ölçek verme, yalnız konum ver.
   Durumlar: bekle · mahsur · dus · in · kos {yon:-1|1} · sevin · selam. el(v): şemsiyeyi tutan kanadın dünya konumu ('in' durumunda).
   Kafa ayrı kapalı bir parçadır: gerçek baykuş gibi tam tur dönebilir.
   ORKESTRA (piyano oyunu, sahibi: orkestraci): K.calgi(true|false) çalgısını takar · K.cal(v) bir vuruş, sesin tam anında (v={guc,el:'L'|'R',sure,tus 0..1}) · K.ritim(beat, bpm) her kare (yoksa kendi sayar)
     yeni durumlar: cal (veri.vurus verilirse vurur) · dans · dinle (bak(x,y) ile döner) · hazir · uyu. Yeni durumda da dışarıdan yalnız konum (ve istersen ölçek) ver. */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, kis = MV.kis, yum = MV.yum, BOY = 1.44, CK = 5;
  const zarf = (p, a, b) => yum(0, a, p) * (1 - yum(b, 1, p)), kar = (a, b, t) => a + (b - a) * t;
  function yay(s, h, f, z, dt) { if (dt <= 0) return s.x; const w = 2 * PI * f, k = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = cos(k * dt), q = sin(k * dt) / k, x = s.x - h, v = s.v; s.x = h + e * (x * c + (v + z * w * x) * q); s.v = e * (v * c - (z * w * v + w * w * x) * q); return s.x; }
  /* kanat: e kaldırma (0 aşağı, PI/2 yana, PI yukarı), f öne savurma, b burma (0 yüzü kameraya, 1.4 gövdeye yatık), c/g dirsek ve uç kıvrımı (+ öne/içe), d/i düzlem içi bükülme (+ yukarı) */
  const KP = ['e', 'f', 'b', 'c', 'd', 'g', 'i'], KAPALI = { e: .36, f: -.05, b: 1.32, c: .16, d: 0, g: .10, i: 0 };
  const KA = [['yy', 5, .5], ['ez', 5.2, .34], ['gx', 3.2, .6], ['gy', 3, .65], ['gz', 3.2, .5], ['ux', 3.4, .55], ['uy', 3, .6], ['uz', 3.2, .5], ['kx', 3.8, .58], ['ky', 3.2, .7], ['kz', 3.2, .55], ['bo', 4, .5], ['dn', 2.2, .75], ['cene', 8, .6], ['gulus', 6, .8], ['saskin', 7, .8], ['yanak', 6, .5], ['kabar', 6, .38], ['kul', 3.4, .3], ['hava', 9, .9]];
  for (const y of 'LR') { for (const [k, f, z] of [['e', 4.2, .55], ['f', 4, .6], ['b', 4, .7], ['c', 3.6, .42], ['d', 3.6, .42], ['g', 3.2, .34], ['i', 3.2, .34]]) KA.push([y + k, f, z]); for (const k of ['fx', 'fy', 'fz', 'fp']) KA.push([y + k, 11, .8]); }
  const GOZ = `
    vec2 q=vU; float ya=q.x>0.?1.:-1.; q.x-=2.*ya; vec2 q0=q; vec2 b=uBak; b.x-=ya*.07; float bl=length(b); b*=min(1.,.24/max(bl,1e-4));
    c=mix(R(255.,252.,244.),R(196.,186.,240.),smoothstep(.35,1.,q.y)*.8);
    vec2 d=(q-b)*vec2(1.,1.04); float r=length(d), ir=.85*uIri.x, pr=.51*uIri.y, an=atan(d.y,d.x);
    vec3 iris=mix(R(238.,142.,18.),R(255.,204.,40.),smoothstep(.45,-.55,d.y)); iris=mix(iris,R(255.,232.,120.),smoothstep(.70,.05,length(d-vec2(0.,-.50)))*.85); iris=mix(iris,R(255.,222.,92.),smoothstep(.55,.95,sin(an*22.+sin(an*7.)))*smoothstep(ir,pr,r)*.35); iris=mix(iris,R(176.,74.,14.),smoothstep(ir-.17,ir-.02,r)*.55);
    c=mix(iris,c,ks(ir,r)); c=mix(c,R(43.,21.,64.),ks(ir-.050,r)*(1.-ks(ir+.022,r))); c=mix(R(34.,15.,56.),c,ks(pr,r)); c=mix(c,R(86.,52.,150.),(1.-ks(pr-.05,r))*smoothstep(-.10,-.42,d.y)*.8);
    vec2 h=q-b*.8; c=mix(vec3(1.),c,ks(1.,length((h-vec2(-.225,.270))/vec2(.185,.210)))); c=mix(vec3(1.),c,ks(.095,length(h-vec2(.235,-.215)))); c=mix(vec3(1.),c,1.-(1.-ks(.050,length(h-vec2(.06,-.36))))*.8);
    duz=.86;
    /* kapaklar göz yüzeyine çizilir: uGz = (üstten kapanma, alttan gülen kapanma). Yarım hâl bıkkın değil, gülümser */
    { vec2 gz=vec2(uGz.x,max(uGz.y,uTek*step(0.,ya))); float xx=q0.x*q0.x, ka=mix(-.38,.46,smoothstep(.45,1.,gz.x)), kb=mix(-.30,.66,gz.y), yu=mix(1.45,-.40,gz.x)+ka*xx, yl=mix(-1.45,.26,gz.y)-kb*xx, su=step(.5,gz.y);
      float ort=mix(yu,yl,su), tam=smoothstep(.62,.93,max(gz.x,gz.y)); yu=mix(yu,mix(1.45,ort,tam),su); yl=mix(mix(yl,ort,tam*step(.3,gz.x)),yl,su);
      float kp=max(max(ks(yu,q0.y),1.-ks(yl,q0.y)),step(.97,tam)), d=mix(mix(9.,abs(q0.y-yu)/sqrt(1.+4.*ka*ka*xx),step(.02,gz.x)),abs(q0.y-yl)/sqrt(1.+4.*kb*kb*xx),step(.02,gz.y)*step(gz.x,.3));
      float ku=mix(1.,smoothstep(1.0,.35,abs(q0.x)),tam)*.066*smoothstep(.14,.30,max(gz.x,gz.y))+.004, cz=1.-ks(ku,d); c=mix(c,R(206.,194.,255.),kp); duz=mix(duz,mix(.5,.92,tam),kp); c=mix(c,R(43.,21.,64.),cz); duz=max(duz,cz); }`;
  /* gaga kapalıyken ağız içinin koyu rengi görünmesin (kenardan sızan kızıl leke olmasın) */
  const DERI = `if(vP.z>.08&&vP.y>.46){ vec3 k=vec3(abs(vP.x),vP.yz)-vec3(0.12600,0.61600,0.18400); float kk=vP.x>0.?max(uKap.x,uKap.y):uKap.x, l=length(vec3(dot(k,vec3(0.95358,0.00000,-0.30113))/.110,dot(k,vec3(-0.00906,0.99955,-0.02870))/.118,dot(k,vec3(0.30099,0.03010,0.95315))/.064)), ht=(1.-smoothstep(1.24,1.36,l))*kk*step(vP.y-.612-.15,0.); if(c.r<c.b*1.02) { c=mix(c,R(206.,194.,255.),ht); duz=max(duz,ht*.92); } }
  if(vP.z>.12&&vP.y>.44&&vP.y<.60&&abs(vP.x)<.08){ float m=smoothstep(.22,.10,c.g)*smoothstep(.06,.12,c.r), n=smoothstep(1.15,1.,length(vec2(vP.x/.052,(vP.y-.530)/.042))); c=mix(c,vP.z>.230?R(240.,146.,44.):R(222.,206.,255.),(vP.z>.230?m:n)*(1.-uAc)); }`;
  const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), m0 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e0 = new THREE.Euler();
  const KE = -38 * PI / 180, KD = new THREE.Vector3(cos(KE), sin(KE), 0), KW = new THREE.Vector3(-sin(KE), cos(KE), 0), YY = new THREE.Vector3(0, 1, 0), ZZ = new THREE.Vector3(0, 0, 1), E0 = PI / 2 + KE;
  const ayna = q => { q.y = -q.y; q.z = -q.z; return q; };
  let kalip = null; const kalipAl = () => kalip || (kalip = MV.modelYukle('baykus'));   // model bir kez açılır; geometri, doku ve malzemeler paylaşılır
  function deriKopya(kok) { // iskeletli ağı kopyala (kemikler kopyada yeniden bağlanır)
    const y = kok.clone(true), ada = {}; y.traverse(o => { ada[o.name] = o; }); const asil = []; kok.traverse(o => { if (o.isSkinnedMesh) asil.push(o); });
    asil.forEach(o => { const k = ada[o.name]; k.bind(new THREE.Skeleton(o.skeleton.bones.map(b => ada[b.name]), o.skeleton.boneInverses.map(m => m.clone())), o.bindMatrix.clone()); }); return y;
  }
  async function yap() {
    const gl = await kalipAl(); if (!gl) throw new Error('baykus modeli yok'); await MV.nefes();
    const kok = deriKopya(gl.scene), B = {}, P0 = {}, ag = {}, grup = new THREE.Group(), ic = new THREE.Group(); kok.traverse(o => { if (o.isMesh) ag[o.name.replace(/_ag$/, '')] = o; else if (o.name) { B[o.name] = o; P0[o.name] = o.position.clone(); } });
    const O = gl.ortak || (gl.ortak = { harita: ag.deri.material.map, kapak: MV.boya({ isl: 0, yum: .2, desen: 'c=mix(R(104.,94.,222.),R(172.,158.,255.),smoothstep(.35,1.,vU.y)*.75); c=mix(c,R(43.,21.,64.),ks(.93,vU.y));' }) });
    const uD = { uAc: { value: 0 }, uKap: { value: new THREE.Vector2() } }, u = { uBak: { value: new THREE.Vector2() }, uIri: { value: new THREE.Vector2(1, 1) }, uGz: { value: new THREE.Vector2() }, uTek: { value: 0 } };
    O.harita.anisotropy = 8; ag.deri.material = MV.boya({ map: O.harita, isl: 0, yum: .11, u: uD, desen: DERI }); ag.goz.material = MV.boya({ isl: 0, yum: .3, desen: GOZ, u }); ag.kapak.material = O.kapak; for (const k in ag) ag[k].frustumCulled = false;
    if (!ag.deri.geometry.attributes.dn) { // alt gaganın çizgisi biraz geride dursun: gaga kapalıyken köşede kırıntı olmasın
      const g = ag.deri.geometry; MV.yumusakN(g); const c = ag.deri.skeleton.bones.findIndex(b => b.name === 'cene'), d = g.attributes.dn, si = g.attributes.skinIndex; for (let i = 0; i < d.count; i++) if (si.getX(i) === c) d.setXYZ(i, d.getX(i) * CK, d.getY(i) * CK, d.getZ(i) * CK); }
    const cz = MV.konturEkle(ag.deri, 1.6, { geri: .035 }); cz.frustumCulled = false;
    ic.add(kok); ic.scale.setScalar(BOY); grup.add(ic); grup.name = 'baykus';
    ag.kapak.visible = false; /* kapaklar artık göz boyasında */ const S = {}, h = {}; KA.forEach(([k]) => { S[k] = { x: 0, v: 0 }; }); for (const y of 'LR') for (const k of KP) S[y + k].x = KAPALI[k]; const md = ag.deri.morphTargetDictionary, mi = ag.deri.morphTargetInfluences, kd = ag.kapak.morphTargetDictionary, ki = ag.kapak.morphTargetInfluences;
    const D = { ad: 'bekle', s: 0, veri: {}, is: null, isS: 0, isN: 0, ara: 1.2 + MV.rnd(), faz: MV.rnd() * 6, adim: 0, yon: -1, y: 0, vy: 0, kirpT: 1 + MV.rnd() * 2, kirpS: 9, kirp: 0, alt: 0, bak: null, gx: 0, gy: 0, ox: null, oy: 0, vx: 0, t1: { x: 0, v: 0 }, t2: { x: 0, v: 0 }, ku: { x: 0, v: 0 }, kv: { x: 0, v: 0 }, sag: 0, tekGoz: 0 };
    /* kanadı z ağırlığıyla verilen duruşa götür (yazılmayan eksen olduğu gibi kalır) */
    const kan = (y, z, o) => { for (const k in o) h[y + k] = kar(h[y + k], o[k], z); }, kanlar = (z, o) => { kan('L', z, o); kan('R', z, o); };
    const bir = (n, f) => { if (D.isN < n) { D.isN = n; f(); } };
    const hopla = v => { if (D.y <= 0 && D.vy <= 0) { D.vy = v; D.y = 1e-4; S.ez.v += 2.2; } };
    const havada = () => D.ad === 'mahsur' || D.ad === 'dus' || D.ad === 'in';

    /* ---------- şakalar: f(p 0..1, s saniye, z zarf) ---------- */
    const IS = {
      fircik: { L: 4.2, f(p, s) { // kafası döner… döner… tam tur! Sonra başı hoş olur
        const yon = D.sag ? 1 : -1; if (p < .16) { const a = yum(0, .16, p); h.ky += .9 * a * yon; h.gzx = .9 * yon * a; h.gulus = .4; }
        else if (p < .56) { const q = (p - .16) / .40; h.tamTur = yon * (.9 + (2 * PI - .9) * q * q * (3 - 2 * q)); h.gzx = .8 * yon; h.saskin = .5; h.kul -= .3; kanlar(1, { e: .55 }); }
        else { bir(1, () => { S.ky.x = 0; S.ky.v = 5 * yon; S.kz.v += 2.5; }); const z = 1 - yum(.72, 1, p), w = (s - 2.35) * 6; h.kz += .20 * sin(w) * z; h.kx += .10 * cos(w) * z; h.gz += .07 * sin(w - .8) * z; h.gzx = .9 * cos(w * 1.3) * z; h.gzy = .9 * sin(w * 1.3) * z; h.kamera = 1; h.gulus = 1; h.cene = .35 * z; kanlar(z, { e: .85, b: .7, c: .2 }); if (p > .86) { h.mutlu = 1; h.cene = .5 * (1 - yum(.94, 1, p)); } } } },
      uyku: { L: 5.0, f(p, s) { // gündüz uykusu: içi geçer, başı düşer… hop, uyumuyordum ki!
        if (p < .62) { const a = yum(0, .40, p), n = .5 + .5 * sin(s * 2.6); h.yari = .25 + .75 * yum(.06, .34, p); h.kx += .34 * a + .05 * n * a; h.kz += .16 * a; h.bo += .012 * a; h.gz += .05 * a; h.ez -= .04 * a - .025 * n * a; h.kul -= .5 * a; h.gulus = .4; h.cene = .16 * n * a; h.kabar = .25 * a * n; }
        else { bir(1, () => { S.ez.v += 2.6; S.kabar.v += 9; if (!havada()) hopla(1.0); }); const q = (p - .62) / .38; if (q < .28) { h.saskin = 1; h.ac = 1; h.kul += .5; h.kx -= .12; h.kamera = 1; kanlar(1, { e: 1.25, b: .5 }); h.cene = .4; h.kabar = .8; } else { const w = (q - .28) / .72; h.gzx = sin(w * PI * 2) * 1.0; h.ky += .55 * sin(w * PI * 2); h.gulus = 1; h.kul += .1; if (w > .75) { h.kamera = 1; h.mutlu = 1; } } } } },
      kabar: { L: 2.6, f(p, s) { // tüylerini pofuduk yapıp silkelenir
        const a = zarf(p, .22, .62), q = zarf(kis((p - .22) / .5, 0, 1), .12, .7); h.kabar = 1.25 * a; h.ez += .05 * a; h.mutlu = a > .5 ? 1 : 0; h.kz += .24 * sin(s * 30) * q; h.uz -= .06 * sin(s * 30 - .9) * q; h.ky += .14 * sin(s * 30 + 1) * q; kanlar(a, { e: .74 + .14 * sin(s * 30 - 1.2) * q, b: 1.0 }); h.gulus = 1; h.kul -= .2 * a; if (p > .75) { h.mutlu = 1; h.kamera = 1; } } },
      tuy: { L: 3.6, f(p, s) { // kanadını kaldırıp altını gagasıyla düzeltir, gıdıklanır
        const y = D.sag ? 'R' : 'L', m = D.sag ? -1 : 1, a = p < .7 ? yum(0, .16, p) : 1 - yum(.70, .80, p), t = max(0, sin(s * 15)) * a; kan(y, a, { e: 1.72, b: .20, f: .30, c: .30, g: .25 }); h.ky += .95 * m * a; h.kx += (.30 + .07 * t) * a; h.kz -= .22 * m * a; h.uz += .10 * m * a; h.cene = .30 * t; h.mutlu = a > .4 ? 1 : 0; h.gzx = .7 * m * a; h.gzy = -.6 * a; if (p > .72) { const q = zarf((p - .72) / .28, .2, .75); h.mutlu = q > .3 ? 1 : 0; h.cene = .6 * q; h.ez += .05 * sin(s * 22) * q; h.kamera = 1; h.gulus = 1; kanlar(q, { e: .6 + .1 * sin(s * 22) }); } } },
      egil: { L: 3.4, f(p, s) { // merak: başını bir yana, öbür yana yatırır (baykuş işi, çok yatırır)
        const a = zarf(kis(p / .5, 0, 1), .22, .82), b = zarf(kis((p - .48) / .5, 0, 1), .2, .80); h.kz += 1.02 * a - 1.12 * b; h.ky += .0; h.bo -= .012 * (a + b); h.gz += -.05 * a + .05 * b; h.saskin = .45 * (a + b); h.ac = .8 * (a + b); h.kamera = 1; h.gulus = .8; h.kul += .30 * (a + b); if (p > .60 && p < .86) { h.cene = .32 * zarf((p - .60) / .26, .3, .6); } } },
      uhu: { L: 2.9, f(p, s) { // göğsünü şişirir: u-huu!
        const a = yum(0, .2, p) * (1 - yum(.84, 1, p)), v = zarf(kis((p - .22) / .13, 0, 1), .3, .6), v2 = zarf(kis((p - .40) / .36, 0, 1), .15, .75), k = max(v, v2); h.ez += .05 * a + .07 * k; h.kabar = .55 * a + .4 * k; h.ux -= .10 * a; h.kx -= .16 * a - .10 * k; h.cene = .85 * k; h.saskin = .4 * k; h.yari = .35 * k; kanlar(a, { e: .62 + .55 * k, b: 1.0 - .4 * k }); h.kul += .2 * k; h.kamera = 1; h.gulus = 1; if (p > .86) h.mutlu = 1; } },
      selam: { L: 2.5, f(p, s, z) { elSalla(D.sag, s, z); h.kamera = 1; h.gulus = 1; h.cene = max(h.cene, .42 * z * (.7 + .3 * sin(s * 9))); h.kz += (D.sag ? .20 : -.20) * z; } },
      goz: { L: 1.5, f(p, s) { h.tek = zarf(p, .25, .65); h.kz += .20 * zarf(p, .2, .7); h.kamera = 1; h.gulus = 1; h.cene = .22 * zarf(p, .2, .7); } },
      cam: { L: 3.4, f(p, s, z) { // baloncuğa yaslanıp dışarı bakar, gagasıyla tıklatır
        h.gx += .16 * z; kanlar(z, { e: 1.86, f: .62, b: .1, c: .15, d: .15, g: -.25 }); const t = max(0, sin(s * 9)) * (p > .35 && p < .7 ? 1 : 0); h.kx += .12 * z + .16 * t; h.kamera = 1; h.gzx = .5 * sin(s * 2.4) * z; h.ky += .22 * sin(s * 2.4 - .4) * z; h.ac = .7 * z; h.gulus = .9; h.yanak = .5 * z; } },
      takla: { L: 3.2, f(p, s) { const q = yum(.10, .88, p); h.dongu = (D.sag ? 1 : -1) * 2 * PI * q; const c = zarf(p, .15, .85); kanlar(c, { e: 1.45 + .15 * sin(s * 12), b: .15 }); h.cene = .5 * c; h.gulus = 1; h.mutlu = p > .3 && p < .75 ? 1 : 0; h.kamera = 1; h.Lfy += .03 * c; h.Rfy += .03 * c; } }
    };
    const SIRA = { bekle: ['egil', 'uyku', 'uhu', 'fircik', 'goz', 'tuy', 'selam', 'kabar'], mahsur: ['selam', 'egil', 'selam', 'cam', 'uhu', 'selam', 'takla', 'fircik'] }; let sn = Math.floor(MV.rnd() * 8);
    function elSalla(sag, s, z) { const y = sag ? 'R' : 'L', o = sag ? 'L' : 'R', w = s * 11; kan(y, z, { e: 1.88 + .17 * sin(w), f: .16, b: .0, c: .06, d: .26 + .26 * sin(w - .6), g: .05, i: .30 * sin(w - 1.3) }); kan(o, z * .6, { e: .62 }); h.uz += (sag ? .06 : -.06) * z; }
    function adimla(s, hz, k) { const w = s * hz * 2 * PI; h.Lfy += k * max(0, sin(w)); h.Rfy += k * max(0, -sin(w)); h.uz += .05 * sin(w); h.gz -= .04 * sin(w); }
    const cirp = (s, hz, o, g) => { for (const y of 'LR') { const w = s * hz; kan(y, 1, { e: o + g * sin(w), f: .10 + .12 * cos(w), b: .10 - .22 * cos(w), c: .10, d: g * .45 * sin(w - .9), g: 0, i: g * .60 * sin(w - 1.7) }); } };   // gerçek çırpış: uçlar geriden gelir

    /* ---------- durumlar ---------- */
    const DUR = {
      bekle(s, t) { const n = sin(t * 2.0 + D.faz); h.ez += .013 * n; kanlar(1, { e: KAPALI.e + .025 * n }); h.uz += .022 * sin(t * .9 + D.faz); h.kz -= .03 * sin(t * .9 + D.faz - .6); h.gulus = .75; h.dn = -.26; isler(); },
      mahsur(s, t) { const w = t * 2.5 + D.faz; h.hava = 1; h.yy += .025 * sin(t * 1.6 + D.faz); h.gz += .07 * sin(t * 1.1 + D.faz); h.ux += .03 * sin(w); for (const [y, f] of [['L', 0], ['R', .5]]) kan(y, 1, { e: 1.02 + .26 * sin(w + f), b: .55 - .15 * cos(w + f), c: .12, d: .16 * sin(w + f - .9), i: .24 * sin(w + f - 1.6) });
        h.Lfz += .025 * sin(w * 1.2); h.Rfz -= .025 * sin(w * 1.2); h.Lfp += .30 + .2 * sin(w * 1.2 - .8); h.Rfp += .30 - .2 * sin(w * 1.2 - .8); h.gulus = .8; h.dn = -.20; isler(); },
      dus(s, t) { h.hava = 1; cirp(s, 26, 1.75, .62); h.Lfz += .04 * sin(s * 14); h.Rfz -= .04 * sin(s * 14); h.Lfp += .3 + .4 * sin(s * 14 - .8); h.Rfp += .3 - .4 * sin(s * 14 - .8); h.saskin = s < .5 ? 1 : .35; h.gulus = s < .5 ? .3 : 1; h.cene = .75; h.ac = 1; h.ez += .05; h.kul += .7; h.gzy = -.4; h.kabar = .35; h.dn = -.1; },
      in(s, t) { const w = sin(t * 2.2 + D.faz), k = sin(t * 5 + D.faz); h.hava = 1; h.gz += .13 * w; kan('R', 1, { e: 2.42 - .05 * w, f: .12, b: .0, c: .05, d: .18, g: .1, i: .12 }); h.uz += -.09 - .03 * w; h.kz -= .06 - .07 * sin(t * 2.2 + D.faz - .7); h.Lfz += .035 * k; h.Rfz -= .035 * k; h.Lfp += .32 + .25 * k; h.Rfp += .32 - .25 * k; h.gulus = 1; h.cene = .22; h.dn = -.18; h.kul += .15;
        const p = (s % 3.2) / 1.9; if (p < 1 && s > .5) { const z = zarf(p, .2, .8), a = s * 11; kan('L', z, { e: 1.72 + .2 * sin(a), b: .05, d: .24 * sin(a - .6), i: .28 * sin(a - 1.3) }); h.kamera = 1; h.cene = .42; } else { kan('L', 1, { e: 1.15 + .22 * k, b: .3, d: .15 * sin(t * 5 - 1), i: .2 * sin(t * 5 - 1.6) }); h.kx += .10; h.gzy = -.6; } },
      kos(s, t, dt) { // paytak ve telaşlı: ayak yerdeyken yerle kayar, kanatlar açık çırpınır, baş dengede kalır
        const hz = abs(D.vx) / BOY, f = kis(hz / .30, 2.0, 4.6); D.adim += dt * f; const yon = D.veri.yon || (abs(D.vx) > .15 ? Math.sign(D.vx) : D.yon); D.yon = yon; h.dn = yon * 1.02; const duy = min(.5, .18 * f / max(hz, .2)), adL = duy * hz / f;
        for (const [y, o] of [['L', 0], ['R', .5]]) { const p = (D.adim + o) % 1; let z, yk, bu; if (p < duy) { z = adL * (.5 - p / duy); yk = 0; bu = 0; } else { const q = (p - duy) / (1 - duy); z = adL * (-.5 + q * q * (3 - 2 * q)); yk = .065 * sin(PI * q); bu = .75 * sin(PI * q) * (1 - 1.6 * q); } D['z' + y] = z; D['y' + y] = yk; h[y + 'fp'] += bu; h[y + 'fx'] -= .02; }
        const w = D.adim * 2 * PI; D.kosu = 1; h.yy += .024 * abs(sin(w)) - .006; h.gz += .13 * sin(w - .5); h.uz -= .10 * sin(w - .5); h.kz -= .05 * sin(w - .9); h.gx += .14; h.kx -= .11; for (const [y, o] of [['L', 0], ['R', .5]]) { const a = w * .98 + o; kan(y, 1, { e: 1.50 + .42 * sin(a), f: -.42, b: .30, c: -.05, d: .22 * sin(a - .9), g: -.1, i: .32 * sin(a - 1.6) }); } h.gulus = 1; h.cene = .36 + .10 * sin(w * 2); h.kul -= .25; h.kamera = (s % 2.4) < 1.0 ? 1 : 0; },
      sevin(s, t) { // hop hop kanat çırp → fırıl fırıl dön → alkış
        const T = 4.4, q = s % T; h.gulus = 1; h.cene = .55; h.dn = -.12; h.kamera = 1; h.kul += .25;
        if (q < 2.0) { const n = Math.floor(q / .62), f = (q % .62) / .62; if (f < .22) { h.ez -= .10; kanlar(1, { e: 1.95, b: .1 }); } else { bir(1000 + Math.floor(s / T) * 10 + n, () => n < 3 && hopla(2.05)); cirp(q, 30, 1.65, .62); } h.mutlu = D.y > .05 ? 1 : 0; h.gz += .08 * (n % 2 ? 1 : -1); h.Lfp += D.y > .02 ? .2 : 0; }
        else if (q < 2.9) { const p = (q - 2.0) / .9; h.tur = 2 * PI * yum(0, 1, p); kanlar(1, { e: 1.62 + .1 * sin(q * 20), b: .1, i: .2 }); adimla(s, 4, .03); h.mutlu = 1; }
        else { const p = (q - 2.9) / 1.5, z = zarf(p, .15, .85), a = .5 + .5 * sin(s * 16); kanlar(z, { e: 1.40, f: 1.22 + .28 * a, b: -.1, c: .56 + .14 * a, d: .1, g: .22, i: 0 }); h.ez += .03 * a * z; h.uz += .10 * sin(s * 8) * z; h.kz -= .14 * sin(s * 8 - .4) * z; adimla(s, 1.27, .025 * z); h.mutlu = p > .5 ? 1 : 0; } },
      /* --- orkestra --- */
      cal(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b), vu = Math.exp(-CL.s * 8) * CL.guc; h.dn = -.14; h.gulus = 1; h.cene = .10 + .42 * vu; h.ez += -.055 * vu + .012 * k; h.kx += .08 * vu; h.uz += .035 * sa; h.kz -= .05 * sin(b * PI - .5); h.kamera = b % 8 > 3 ? 1 : 0; h.mutlu = b % 16 > 12.5 && b % 16 < 15 ? 1 : 0; const tx = CL.C ? (CL.C.ix[CL.el] - 5.5) / 5.5 : 0; h.kz -= .10 * tx; h.ky += .22 * tx; h.kx += .10; h.gzx = .7 * tx; h.gzy = -.55; h.uz -= .05 * tx; h.kul += .5 * vu; h.kabar = .3 * vu; if (b % 16 > 11 && b % 16 < 14) { h.gzx = h.gzy = 0; h.kx -= .16; } },
      dans(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b), q = b % 16; h.dn = -.10; h.gulus = 1; h.kamera = 1; h.cene = .38; h.mutlu = q > 4 && q < 8 ? 1 : 0; h.gz += .07 * sa; h.uz -= .10 * sa; h.kz += .10 * sin(b * PI - .5); h.ez -= .035 * k; h.Lfy += .030 * max(0, sa); h.Rfy += .030 * max(0, -sa); kanlar(1, { e: 1.1 + .5 * (.55 + .30 * sa), b: .3 }); if (q > 13 && q < 15) h.tur = 2 * PI * yum(13, 15, q); h.kz += .24 * sa; h.kul += .4 * k; h.kabar = .5 * k; bir(4000 + Math.floor(b / 2), () => hopla(1.0)); },
      dinle(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b); h.dn = -.08; h.gulus = .9; h.kul += .5 * 1; h.kz += .15 + .05 * sa; h.kx += .06 * k; h.uz += .03 * sa; h.gz += .02 * sa; h.ez += .012 * k; h.saskin = s < .5 ? .5 : 0; h.mutlu = b % 12 > 8 && b % 12 < 11 ? 1 : 0; },
      hazir(s, t) { h.dn = -.10; h.gulus = 1; h.kul += .5 * .6; h.ez += .03 + .010 * sin(t * 5); h.kx -= .07; h.saskin = .3; h.cene = .28; h.kamera = 1; bir(2000, () => hopla(.9)); },
      uyu(s, t) { const n = sin(t * 1.7 + D.faz); h.dn = -.2; h.yari = 1; h.gulus = .5; h.kx += .30 + .03 * n; h.kz += .17; h.gx += .05; h.ez += .030 * n - .03; h.cene = .07 + .07 * n; },
      selam(s, t) { DUR.bekle(s, t); if (!D.is) { D.is = 'selam'; D.isS = D.isN = 0; } }
    };
    let dtS = 0;
    function isler() { // sıradaki şaka
      if (!D.is) { if ((D.ara -= dtS) > 0) return; const L = CL.acik ? ['egil', 'uhu', 'goz'] : SIRA[D.ad === 'mahsur' ? 'mahsur' : 'bekle']; D.is = L[sn++ % L.length]; D.isS = 0; D.isN = 0; D.sag = (sn >> 1) & 1; D.ara = 1.0 + MV.rnd() * 1.8; }
      const I = IS[D.is], p = (D.isS += dtS) / I.L; if (p >= 1) { D.is = null; return; } I.f(p, D.isS, zarf(p, .16, .82));
    }
    function durum(ad, veri) {
      if (!DUR[ad]) ad = 'bekle'; D.veri = veri || {}; if (ad === 'cal' && !CL.acik) CL.tak(); if (ad === 'cal' && D.veri.vurus !== undefined) CL.vurus(D.veri); if (ad === D.ad) return; const eski = D.ad; if ((eski === 'in' || eski === 'dus') && !(ad === 'in' || ad === 'dus')) { S.ez.v -= 2.4; S.yy.x = 0; S.kabar.v += 5; } // yumuşacık konar, tüyleri kabarır
      D.ad = ad; D.s = 0; D.is = null; D.isN = 0; D.ara = .8 + MV.rnd() * .8; if (ad === 'dus') { S.ez.v += 1.5; S.kabar.v += 8; } if (ad === 'kos') D.ox = null;
    }
    let tab = null; const TB = .115; // çelestaya boyu yetsin diye minik tabure
    function tabureKoy(dt) { const w = D.tb = MV.yak(D.tb || 0, CL.acik ? 1 : 0, 10, dt); if (CL.acik && !tab) { tab = MV.calgi.tabure(.185, TB); ic.add(tab); } if (tab) { tab.visible = w > .02; tab.scale.set(1, max(w, .01), 1); } B.kok.position.y += TB * w; }
    /* çalgı: kollar her şeyden sonra çalgıya uzanır */
    const gM = new THREE.Vector3(); for (let b = B.gogus; b && P0[b.name]; b = b.parent) gM.add(P0[b.name]); const CL = MV.calgi.sahip({ B, P0, kok: gM, ad: 'celesta', tut: [.062, -.056, .006], pol: [.8, .15, -.6], ust: ic, kok: new THREE.Vector3(), yer: [0, 0, .365, 0, 0, 0, 1] });
    function guncelle(dt, t) { guncelle0(dt, t); dt = min(dt, .05); tabureKoy(dt); CL.guncelle(dt, t === undefined ? MV.zaman.t : t, D.ad === 'sevin' ? 'kaldir' : D.ad === 'cal' || D.ad === 'hazir' || D.ad === 'dans' ? 'cal' : 'dinlen', D.ad === 'cal' || D.ad === 'hazir' || CL.s < .6 ? 1 : 0); }
    function guncelle0(dt, t) {
      dt = min(dt, .05); if (t === undefined) t = MV.zaman.t; dtS = dt; D.s += dt; for (const k in S) h[k] = 0; for (const y of 'LR') for (const k of KP) h[y + k] = KAPALI[k]; h.goz = h.yari = h.tek = h.ac = h.mutlu = h.tur = h.tamTur = h.dongu = h.kamera = h.gzx = h.gzy = 0; D.kosu = 0;
      grup.getWorldPosition(v0); if (D.ox !== null && dt > 0) D.vx += ((v0.x - D.ox) / dt - D.vx) * min(1, dt * 14); else D.vx = 0; const vy = D.ox !== null && dt > 0 ? (v0.y - D.oy) / dt : 0; D.ox = v0.x; D.oy = v0.y;
      DUR[D.ad](D.s, t, dt);
      if (D.y > 0 || D.vy > 0) { D.vy -= 9.5 * dt; D.y += D.vy * dt; if (D.y <= 0) { S.ez.v -= min(3, abs(D.vy) * 1.25); D.y = 0; D.vy = 0; } } if (D.y > .015) { h.Lfp += .5; h.Rfp += .5; h.Lfy -= .012; h.Rfy -= .012; }
      /* bakış: hedef ya da kamera */
      let gx = h.gzx, gy = h.gzy; if (h.tamTur) { /* kafa kendi turunda */ } else if (D.bak && !h.kamera) { v1.set(D.bak.x - v0.x, D.bak.y - v0.y - .9, 2.6); const a = kis(Math.atan2(v1.x, v1.z) - S.dn.x, -1.6, 1.6), ph = Math.asin(v1.y / v1.length()); h.ky += a * .72; h.kx -= ph * .55; gx += a * .45; gy += ph * .9; }
      else { const a = kis(-S.dn.x, -1.1, 1.1); h.ky += a * (h.kamera ? .80 : .35); gx += a * (h.kamera ? .2 : .5); if (!h.kamera && D.ad !== 'dus' && !D.is) gx += .30 * sin(Math.floor(t * .55 + D.faz) * 2.4); }
      D.gx = MV.yak(D.gx, kis(gx, -1, 1), 14, dt); D.gy = MV.yak(D.gy, kis(gy, -1, 1), 14, dt); u.uBak.value.set(D.gx * .22, D.gy * .20);
      for (let i = 0; i < KA.length; i++) { const k = KA[i]; yay(S[k[0]], h[k[0]], k[1], k[2], dt); }
      const X = k => S[k].x, ez = kis(X('ez'), -.24, .24), kb = kis(X('kabar'), -.25, 1.5);
      /* göz kapakları */
      D.kirpS += dt; if ((D.kirpT -= dt) < 0) { D.kirpT = 1.8 + MV.rnd() * 3.2; D.kirpS = MV.rnd() < .22 ? -.24 : 0; } const kp = D.kirpS < .22 ? 1 - abs(D.kirpS * 2 / .20 - 1) : D.kirpS < 0 ? 1 - abs((D.kirpS + .24) * 2 / .20 - 1) : 0;
      D.kirp = MV.yak(D.kirp, max(h.goz, h.yari), 16, dt); D.alt = MV.yak(D.alt, h.mutlu, 16, dt); const mk = yum(0, 1, D.alt), kk = kis(max(kp, D.kirp) * (1 - mk), 0, 1), al = kis(mk + .0 * X('gulus') * (1 - kk) * (1 - mk), 0, 1);
      D.tekGoz = MV.yak(D.tekGoz, h.tek, 18, dt); u.uGz.value.set(kk, al); u.uTek.value = yum(0, 1, D.tekGoz); uD.uKap.value.set(yum(.64, .78, max(kk, mk)), yum(.64, .78, D.tekGoz)); u.uIri.value.set(1 - .07 * X('saskin'), 1 - .16 * X('saskin') + .07 * D.alt);
      mi[md.gulus] = kis(X('gulus'), 0, 1.15); mi[md.saskin] = kis(X('saskin'), 0, 1.1); mi[md.yanak] = kis(X('yanak') + .55 * D.alt, -.1, 1.1); mi[md.kabar] = kb;
      /* gövde ve baş */
      const hv = kis(X('hava'), 0, 1); B.kok.position.set(0, D.y / BOY, 0); B.kok.rotation.z = 0; ic.rotation.set(0, X('dn') + h.tur, 0);
      if (h.dongu) { const c = .48, a = h.dongu; B.kok.rotation.z = a; B.kok.position.x = sin(a) * c; B.kok.position.y = c - cos(a) * c; }
      const G = B.govde; G.position.copy(P0.govde); G.position.y += X('yy') + ez * .15; G.rotation.set(X('gx'), X('gy'), X('gz')); G.scale.set(1 - ez * .55, 1 + ez, 1 - ez * .55); G.updateMatrix();
      B.gogus.rotation.set(X('ux'), X('uy'), X('uz')); B.boyun.position.copy(P0.boyun); B.boyun.position.y -= X('bo') - .012 * max(0, kb); B.boyun.rotation.set(X('kx') * .3, h.tamTur ? 0 : X('ky') * .25, X('kz') * .3); if (h.tamTur) { S.ky.x = h.tamTur; S.ky.v = 0; }
      B.kafa.rotation.set(X('kx') * .7, h.tamTur ? h.tamTur : X('ky') * .75, X('kz') * .7, 'ZYX'); { const s = 1 / G.scale.y, r = 1 / G.scale.x; B.kafa.scale.set(1 + (r - 1) * .6, 1 + (s - 1) * .6, 1 + (r - 1) * .6); }
      const ac = kis(X('cene'), 0, 1.2); uD.uAc.value = yum(.02, .12, ac); B.cene.rotation.x = ac * .78; B.cene.position.copy(P0.cene); B.cene.position.y -= ac * .006; B.cene.scale.setScalar(.93 + .07 * yum(0, .12, ac));
      /* kanatlar */
      for (const y of ['L', 'R']) { const k1 = B['kol_' + y].quaternion, k2 = B['kol_alt_' + y].quaternion, k3 = B['el_' + y].quaternion; const e = X(y + 'e');
        k1.setFromAxisAngle(YY, -X(y + 'f')).multiply(q0.setFromAxisAngle(ZZ, e - E0)).multiply(q0.setFromAxisAngle(KD, X(y + 'b'))); k2.setFromAxisAngle(ZZ, X(y + 'd')).multiply(q0.setFromAxisAngle(KW, -X(y + 'c'))); k3.setFromAxisAngle(ZZ, X(y + 'i')).multiply(q0.setFromAxisAngle(KW, -X(y + 'g')));
        if (y === 'R') { ayna(k1); ayna(k2); ayna(k3); }
        const a = y === 'L' ? 1 : -1; B['kol_' + y].position.copy(P0['kol_' + y]); B['kol_' + y].position.x += a * (.012 * max(0, kb) + .010 * yum(1.4, 2.4, e)); B['kol_' + y].position.y += .012 * yum(1.2, 2.4, e);
        /* ayak: yerdeyken kok uzayında sabit, havadayken gövdeyi izler */
        const p = P0['ayak_' + y], pa = P0['bacak_alt_' + y], pb = P0['bacak_' + y]; v0.copy(pb).add(pa).add(p); v1.copy(v0).add(P0.govde); v1.x += a * X(y + 'fx'); v1.y += X(y + 'fy'); v1.z += X(y + 'fz'); if (D.kosu) { const q = X('dn'); v1.z += D['z' + y] * abs(sin(q)); v1.x += D['z' + y] * cos(q) * D.yon; v1.y += D['y' + y]; }
        m0.copy(G.matrix).invert(); v1.applyMatrix4(m0); if (hv > 0) { v1.x += (v0.x + a * X(y + 'fx') - v1.x) * hv; v1.y += (v0.y + X(y + 'fy') - .010 - v1.y) * hv; v1.z += (v0.z + X(y + 'fz') - v1.z) * hv; }
        v1.sub(v0); B['bacak_alt_' + y].position.copy(pa).addScaledVector(v1, .5); B['ayak_' + y].position.copy(p).addScaledVector(v1, .5); q0.setFromEuler(e0.set(X(y + 'fp'), 0, 0)); q1.copy(G.quaternion).invert().slerp(q2.identity(), hv); B['ayak_' + y].quaternion.copy(q1).multiply(q0); B['ayak_' + y].scale.set(1 / G.scale.x, 1 / G.scale.y, 1 / G.scale.z); }
      /* gecikmeli kulak püskülleri, perçem, kuyruk */
      const ivme = kis((D.vy + vy) * .06, -.4, .4); yay(D.ku, -S.ez.x * 1.6 - ivme + S.kx.v * -.02, 4.2, .20, dt); yay(D.kv, -S.kz.v * .05 - S.gz.v * .03, 3.8, .24, dt); const kul = X('kul');
      for (const y of ['L', 'R']) { const a = y === 'L' ? 1 : -1; B['kulak_' + y].rotation.set(kis(D.ku.x * .3, -.3, .3), 0, a * kis(kul * .55 + D.ku.x * .5, -.62, .5) + kis(D.kv.x, -.35, .35)); } B.percem.rotation.set(kis(D.ku.x * .5, -.4, .4), 0, kis(D.kv.x * 1.3, -.4, .4));
      const sal = sin(t * (D.ad === 'bekle' ? 5 : 11)) * .22 * (.25 + .75 * X('gulus')); yay(D.t1, sal - S.gz.x * .4, 5, .45, dt); yay(D.t2, D.t1.x * 1.3, 4, .32, dt); B.kuyruk1.rotation.set(.05 + ivme * .5, D.t1.x, 0); B.kuyruk2.rotation.set(ivme * .6, D.t2.x, 0);
    }
    const elv = KD.clone().multiplyScalar(.092); elv.x = -elv.x; elv.z = .012;
    const K = { grup, durum, guncelle, calgi: v => CL.tak(v !== false), cal(v) { if (D.ad !== 'cal' && D.ad !== 'dans') durum('cal', {}); CL.cal(v); }, ritim: CL.ritim, CL, boy: .97 * BOY, merkez: .465 * BOY, bak(x, y) { if (x === null || x === undefined) D.bak = null; else { D.bak = D.bak || { x: 0, y: 0 }; D.bak.x = x; D.bak.y = y; } }, el(v) { grup.updateWorldMatrix(true, true); return B.el_R.localToWorld((v || new THREE.Vector3()).copy(elv)); },
      is(ad, sag) { if (IS[ad]) { D.is = ad; D.isS = D.isN = 0; if (sag !== undefined) D.sag = sag; } }, golge: { x: 0, z: 0 }, get suAn() { return D.is || D.ad; }, D, birak() { grup.removeFromParent(); for (const m of [ag.goz.material, ag.deri.material]) { const i = MV.boyalar.indexOf(m); if (i >= 0) MV.boyalar.splice(i, 1); m.dispose(); } ag.deri.skeleton.dispose(); } };
    guncelle(0, MV.zaman.t); return K;
  }
  MV.kar_baykus = { yap, isler: ['fircik', 'uyku', 'kabar', 'tuy', 'egil', 'uhu', 'selam', 'goz', 'cam', 'takla'] };
})();
