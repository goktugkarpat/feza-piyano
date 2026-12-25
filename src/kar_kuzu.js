/* Kuzu yavrusu: pamuk gibi, meraklı, hoplayıp zıplayan. Çayırın arkadaşı. Model: model/kuzu.js (uretim/kuzu). Sahibi: kuzu ajanı.
   const K = await MV.kar_kuzu.yap() → { grup, durum(ad, veri), guncelle(dt, t), bak(x, y) | bak(null), el(v), boy, merkez, birak() }
   grup başlangıcı AYAK hizası; boy 1.5 birim, gövde ortası y = merkez. Dönüş/ölçek verme, yalnız konum ver.
   Durumlar: bekle · mahsur · dus · in · kos {yon:-1|1} (yön verilmezse hareketten bulur) · sevin · selam. el(v): şemsiyeyi tutan tırnağın dünya konumu ('in' durumunda).
   ORKESTRA (piyano oyunu, sahibi: orkestraci): K.calgi(true|false) çalgısını takar · K.cal(v) bir vuruş, sesin tam anında (v={guc,el:'L'|'R',sure,tus 0..1}) · K.ritim(beat, bpm) her kare (yoksa kendi sayar)
     yeni durumlar: cal (veri.vurus verilirse vurur) · dans · dinle (bak(x,y) ile döner) · hazir · uyu. Yeni durumda da dışarıdan yalnız konum (ve istersen ölçek) ver. */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, kis = MV.kis, yum = MV.yum, BOY = 1.48;
  const zarf = (p, a, b) => yum(0, a, p) * (1 - yum(b, 1, p));
  function yay(s, h, f, z, dt) { if (dt <= 0) return s.x; const w = 2 * PI * f, k = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = cos(k * dt), q = sin(k * dt) / k, x = s.x - h, v = s.v; s.x = h + e * (x * c + (v + z * w * x) * q); s.v = e * (v * c - (z * w * v + w * w * x) * q); return s.x; }
  /* kanal: [ad, sıklık, sönüm]. a: üst kol, b: ön kol, c: tırnak; z yukarı kaldırma, x öne(-)/arkaya(+), y burma. Sağ kol aynı işaretle aynalanır. f: ayak (x yana, y yukarı, z öne, p burun aşağı +) */
  const KA = [['yy', 5, .5], ['ez', 5.2, .34], ['gx', 3.2, .6], ['gy', 3, .65], ['gz', 3.2, .5], ['ux', 3.4, .55], ['uy', 3, .6], ['uz', 3.2, .5], ['kx', 3.6, .6], ['ky', 3, .7], ['kz', 3, .55], ['bo', 4, .6], ['dn', 2.2, .75], ['cene', 7, .6], ['gulus', 6, .8], ['saskin', 7, .8], ['yanak', 6, .5], ['hava', 9, .9], ['ku', 3.6, .32], ['kf', 3.4, .32], ['pe', 6, .42], ['kab', 5, .42]];
  for (const y of 'LR') { for (const k of ['ax', 'ay', 'az']) KA.push([y + k, 3.6, .5]); for (const k of ['bx', 'by', 'bz']) KA.push([y + k, 3.2, .42]); for (const k of ['cx', 'cy', 'cz']) KA.push([y + k, 2.9, .34]); for (const k of ['fx', 'fy', 'fz', 'fp']) KA.push([y + k, 11, .8]); }
  const GOZ = `
    vec2 q=vU; float ya=q.x>0.?1.:-1.; q.x-=2.*ya; vec2 q0=q; vec2 b=uBak; b.x-=ya*.13; float bl=length(b); b*=min(1.,.42/max(bl,1e-4));
    c=mix(R(255.,253.,247.),R(196.,210.,240.),smoothstep(.30,1.,q.y)*.8);
    vec2 d=(q-b)*vec2(1.,1.07); float r=length(d), ir=.665*uIri.x;
    vec3 iris=mix(R(28.,52.,140.),R(66.,170.,250.),smoothstep(.25,-.62,d.y)); iris=mix(iris,R(150.,232.,255.),smoothstep(.62,.05,length(d-vec2(0.,-.42)))*.75);
    c=mix(iris,c,ks(ir,r)); c=mix(c,R(43.,21.,64.),ks(ir-.055,r)*(1.-ks(ir+.025,r))); c=mix(R(34.,15.,50.),c,ks(.425*uIri.y,r));
    vec2 h=q-b*.75; c=mix(vec3(1.),c,ks(1.,length((h-vec2(-.215,.285))/vec2(.185,.215)))); c=mix(vec3(1.),c,ks(.092,length(h-vec2(.215,-.235)))); c=mix(vec3(1.),c,1.-(1.-ks(.05,length(h-vec2(.02,-.40))))*.8);
    duz=.86;
    /* kapaklar göz yüzeyine çizilir: uGz = (üstten kapanma, alttan gülen kapanma). Yarım hâl bıkkın değil, gülümser */
    { vec2 gz=uGz; float xx=q0.x*q0.x, ka=mix(-.38,.46,smoothstep(.45,1.,gz.x)), kb=mix(-.30,.66,gz.y), yu=mix(1.45,-.40,gz.x)+ka*xx, yl=mix(-1.45,.26,gz.y)-kb*xx, su=step(.5,gz.y);
      float ort=mix(yu,yl,su), tam=smoothstep(.62,.93,max(gz.x,gz.y)); yu=mix(yu,mix(1.45,ort,tam),su); yl=mix(mix(yl,ort,tam*step(.3,gz.x)),yl,su);
      float kp=max(max(ks(yu,q0.y),1.-ks(yl,q0.y)),step(.97,tam)), d=mix(mix(9.,abs(q0.y-yu)/sqrt(1.+4.*ka*ka*xx),step(.02,gz.x)),abs(q0.y-yl)/sqrt(1.+4.*kb*kb*xx),step(.02,gz.y)*step(gz.x,.3));
      float ku=mix(1.,smoothstep(1.0,.35,abs(q0.x)),tam)*.085*smoothstep(.14,.30,max(gz.x,gz.y))+.004, cz=1.-ks(ku,d); c=mix(c,R(255.,206.,162.),kp); duz=mix(duz,mix(.5,.92,tam),kp); c=mix(c,R(43.,21.,64.),cz); duz=max(duz,cz); }`;
  /* ağız yüzeye çizilir (her boyda keskin): uAg = (açıklık, gülüş, büzülme 'o') ; çene kemiği yüzeyi ayrıca aşağı çeker */
  const DERI = `
    { vec3 k=vP-vec3(0.,.712,.035); k.x=abs(k.x); k-=vec3(0.09900,0.04000,0.11600); float l=length(vec3(dot(k,vec3(0.93920,0.00000,-0.34336)),dot(k,vec3(-0.01732,0.99873,-0.04736)),dot(k,vec3(0.34293,0.05043,0.93801)))/vec3(0.07100,0.08700,0.06000)), e=fwidth(l)*.8+1e-5; if(vP.z>.09&&vP.y>.60&&c.r>c.b*1.25) c=mix(c,R(84.,40.,63.),(1.-smoothstep(1.105-e,1.105+e,l))*(1.-uKap)); float ht=(1.-smoothstep(1.10,1.55,l))*uKap*step(.09,vP.z)*step(c.b*1.25,c.r); c=mix(c,R(255.,206.,162.),ht); duz=max(duz,ht*.92); } // göz çevresi: açıkken ince halka
    { vec3 kn=normalize(vN), kg=normalize(-vG); float kf=1.-max(dot(kn,kg),0.), ku=dot(kn,vec3(-.45,.80,.10)); c=mix(c,min(c*1.22+vec3(.10,.08,.04),1.),smoothstep(.42,.80,kf)*smoothstep(.05,.65,ku)*.8); c=mix(c,c*vec3(.86,.84,1.02)+vec3(.0,.0,.04),smoothstep(.35,.85,kf)*smoothstep(.1,.8,-ku)*.5); } // ışık kenarı
    vec3 Q=vP-vec3(0.,.712,.035); if(Q.y<-.045&&Q.y>-.21&&Q.z>.06&&abs(Q.x)<.17){
      float gen=mix(.036+.046*uAg.y,.030,uAg.z)+.010*uAg.x*(1.-uAg.z), t=clamp(Q.x/gen,-1.,1.), kv=(.026*uAg.y+.003)*(1.-uAg.z), ka=sqrt(max(0.,1.-t*t));
      float ort=-.090-.008*uAg.y-.004*uAg.z*uAg.x, ust=ort+kv*t*t+uAg.z*.024*ka*uAg.x+.006*(1.-uAg.z)*exp(-Q.x*Q.x/.00012), alt=ort+kv*t*t-uAg.x*mix(.052,.034,uAg.z)*pow(ka,mix(.85,1.,uAg.z));
      float s=max(Q.y-ust,alt-Q.y); s=max(s,(abs(Q.x)-gen)*.6); float e=length(vec2(length(dFdx(vP)),length(dFdy(vP))))*.7071+1e-7, w=.0052;
      float ds=abs(Q.x)>gen?length(vec2(abs(Q.x)-gen,Q.y-ort-kv)):uAg.x<.02?abs(Q.y-ust)*.9:s;
      float icte=(1.-smoothstep(-e,e,ds))*step(.02,uAg.x), dis=1.-smoothstep(w-e,w+e,ds);
      dis=max(dis,(1.-smoothstep(w*.7-e,w*.7+e,abs(Q.x)))*step(Q.y,-.047)*step(ust,Q.y));
      vec2 dk=vec2(Q.x/(gen*.66),(Q.y-(alt+.003))/max(.029*uAg.x+.003,.003)); float dil=1.-ks(1.,length(dk));
      vec3 ag=mix(R(160.,42.,86.),R(112.,26.,72.),smoothstep(.0,-.04,Q.y-ust)); ag=mix(ag,R(255.,134.,152.),dil);
      c=mix(c,R(43.,21.,64.),dis); c=mix(c,ag,icte*smoothstep(0.,e*2.,-ds-w*.35)); duz=max(duz,max(dis,icte)); }`;
  const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), m0 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), e0 = new THREE.Euler();
  /* perçemdeki çiçek: beş yuvarlak yapraklı, bombeli */
  const CICEK = `float r=length(vU), a=atan(vU.y,vU.x), k=.5+.5*cos(a*5.); c=mix(R(255.,150.,190.),R(255.,206.,224.),smoothstep(.35,1.,r)); c=mix(c,R(226.,84.,140.),(1.-smoothstep(.02,.10,k))*smoothstep(.95,.5,r)*step(.36,r)*.9); c=mix(R(43.,21.,64.),c,ks(.40,r)); c=mix(mix(R(255.,226.,110.),R(255.,176.,40.),smoothstep(.0,.36,r)),c,ks(.345,r));`;
  function cicekGeo() { const P = [0, 0, .42], U = [0, 0], I = [], n = 50, m = 6; for (let i = 1; i <= m + 2; i++) for (let j = 0; j < n; j++) { const a = j / n * 2 * PI, k = i > m ? 1 : i / m, d = 1 - .30 * k * Math.pow(1 - abs(cos(a * 2.5)), 1.6), r = k * d * (i > m + 1 ? .5 : 1); P.push(cos(a) * r, sin(a) * r, i > m ? (i > m + 1 ? -.16 : -.06) : k < .36 ? .42 - k * .4 : .22 + .10 * sin((k - .36) / .64 * PI) - .14 * k); U.push(cos(a) * k, sin(a) * k); }
    for (let j = 0; j < n; j++) I.push(0, 1 + j, 1 + (j + 1) % n); for (let i = 0; i < m + 1; i++) for (let j = 0; j < n; j++) { const a = 1 + i * n + j, b = 1 + i * n + (j + 1) % n; I.push(a, a + n, b + n, a, b + n, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
  let kalip = null;                                                  // model bir kez açılır; geometri, doku ve malzemeler paylaşılır
  function kalipAl() { return kalip || (kalip = MV.modelYukle('kuzu')); }
  function deriKopya(kok) { // iskeletli ağı kopyala (kemikler kopyada yeniden bağlanır)
    const y = kok.clone(true), ada = {}; y.traverse(o => { ada[o.name] = o; }); const asil = []; kok.traverse(o => { if (o.isSkinnedMesh) asil.push(o); });
    asil.forEach(o => { const k = ada[o.name]; k.bind(new THREE.Skeleton(o.skeleton.bones.map(b => ada[b.name]), o.skeleton.boneInverses.map(m => m.clone())), o.bindMatrix.clone()); }); return y;
  }
  async function yap() {
    const gl = await kalipAl(); if (!gl) throw new Error('kuzu modeli yok'); await MV.nefes();
    const kok = deriKopya(gl.scene), B = {}, P0 = {}, ag = {}, grup = new THREE.Group(), ic = new THREE.Group(); kok.traverse(o => { if (o.isMesh) ag[o.name.replace(/_ag$/, '')] = o; else if (o.name) { B[o.name] = o; P0[o.name] = o.position.clone(); } });
    const O = gl.ortak || (gl.ortak = { kapak: MV.boya({ isl: 0, yum: .2, bas: '', desen: 'c=mix(R(255.,190.,140.),R(255.,214.,172.),vU.y*.6); c=mix(c,R(43.,21.,64.),ks(.90,vU.y));' }) });
    const u = { uBak: { value: new THREE.Vector2() }, uIri: { value: new THREE.Vector2(1, 1) }, uGz: { value: new THREE.Vector2() } }, uD = { uKap: { value: 0 }, uAg: { value: new THREE.Vector3(0, 1, 0) } };
    ag.deri.material = MV.boya({ map: ag.deri.material.map, isl: .12, yum: .11, desen: DERI, u: uD }); ag.goz.material = MV.boya({ isl: 0, yum: .3, desen: GOZ, u }); ag.kapak.material = O.kapak; for (const k in ag) ag[k].frustumCulled = false;
    { const g = ag.deri.geometry, c = g.attributes._ciz; if (c && !g.attributes.ck) { MV.yumusakN(g); const dn = g.attributes.dn, n = dn.count, ck = new Float32Array(n); for (let i = 0; i < n; i++) { const x = dn.getX(i), y = dn.getY(i), z = dn.getZ(i), l = .56 * c.getY(i) / (Math.hypot(x, y, z) || 1); dn.setXYZ(i, x * l, y * l, z * l); ck[i] = c.getX(i); } g.setAttribute('ck', new THREE.BufferAttribute(ck, 1)); g.deleteAttribute('_ciz'); } }
    const cz = MV.konturEkle(ag.deri, 2.8, { geri: .11 }), ck = MV.konturEkle(ag.kapak, 1.3); cz.frustumCulled = ck.frustumCulled = false;
    const cicek = new THREE.Mesh(O.cicekG || (O.cicekG = cicekGeo()), O.cicekM || (O.cicekM = MV.boya({ isl: .1, yum: .15, desen: CICEK }))), cicekY = new THREE.Vector3(.140, -.013, .092); if (!O.cicekG.attributes.dn) MV.yumusakN(O.cicekG);
    cicek.add(new THREE.Mesh(O.cicekG, O.cicekK || (O.cicekK = MV.kontur(1.4, { geri: .30 })))); cicek.rotation.set(-.35, .55, -.25); cicek.scale.setScalar(.062); B.percem.add(cicek); cicek.traverse(o => { o.frustumCulled = false; });
    ic.add(kok); ic.scale.setScalar(BOY); grup.add(ic); grup.name = 'kuzu';
    ag.kapak.visible = false; /* kapaklar artık göz boyasında */ const S = {}, h = {}; KA.forEach(([k]) => { S[k] = { x: 0, v: 0 }; }); const md = ag.deri.morphTargetDictionary, mi = ag.deri.morphTargetInfluences, kd = ag.kapak.morphTargetDictionary, ki = ag.kapak.morphTargetInfluences;
    const D = { ad: 'bekle', s: 0, veri: {}, is: null, isS: 0, isN: 0, ara: 1.2 + MV.rnd(), son: null, faz: MV.rnd() * 6, adim: 0, yon: -1, tur: 0, y: 0, vy: 0, kirpT: 1 + MV.rnd() * 2, kirpS: 9, kirp: 0, alt: 0, bak: null, gx: 0, gy: 0, ox: null, oy: 0, vx: 0, ka: { x: 0, v: 0 }, cn: { x: 0, v: 0 }, cx: { x: 0, v: 0 }, k2: { x: 0, v: 0 }, t1: { x: 0, v: 0 }, t2: { x: 0, v: 0 }, sag: 0, inis: 0 };
    const kollar = (k, v) => { h['L' + k] += v; h['R' + k] += v; }, bir = (n, f) => { if (D.isN < n) { D.isN = n; f(); } };
    const hopla = v => { if (D.y <= 0 && D.vy <= 0) { D.vy = v; D.y = 1e-4; S.ez.v += 2.2; } };

    /* ---------- küçük işler (bekleme ve baloncuk şakaları): f(p 0..1, s saniye, z zarf) ---------- */
    const IS = {
      percem: { L: 3.7, f(p, s) { // perçemi gözüne düşer… püff! üfleyip kaldırır
        const a = p < .60 ? yum(.03, .12, p) : 0; h.pe = a; h.saskin = p < .3 ? .5 * a : 0;
        if (p < .42) { h.kz += .16 * sin(s * 7) * a; h.ku += .30 * a; h.ky += .22 * sin(s * 3.2) * a; h.gulus = .4; h.kamera = 1; }
        else if (p < .60) { const q = (p - .42) / .18; h.kx -= .10 * q; h.yanak = q < .75 ? 1 : 0; h.gulus = .3; h.kamera = 1; h.ez += .03 * q; }
        else { bir(1, () => { S.pe.v -= 9; S.ku.v += 5; S.ez.v += 1.0; }); const q = zarf((p - .60) / .40, .04, .4); h.saskin = q; h.cene = max(h.cene, .55 * q); h.kamera = 1; h.gulus = 1; h.kx -= .12 * q; h.ac = q; h.mutlu = p > .82 ? 1 : 0; h.kz += .14 * zarf((p - .80) / .20, .3, .7); } } },
      mee: { L: 2.4, f(p, s, z) { // başını kaldırıp meeler
        const a = zarf(p, .25, .8), tit = sin(s * 38) * a; h.kx -= .20 * a; h.cene = max(h.cene, (.85 + .15 * sin(s * 38)) * a); h.saskin = .35 * a; h.gulus = 1; h.goz = p > .24 && p < .72 ? 1 : 0; h.ku -= .25 * a; h.ez += .035 * a + .006 * tit; kollar('az', .55 * a); kollar('ax', .25 * a); h.kamera = 1; } },
      silkin: { L: 2.7, f(p, s) { // silkinir: yünü pofuduk olur, sonra iner
        const a = zarf(p, .10, .50), w = s * 30; h.gy += .20 * sin(w) * a; h.uy += .16 * sin(w - .7) * a; h.kz += .22 * sin(w - 1.3) * a; h.kf += .55 * sin(w - 2.0) * a; h.goz = a > .4 ? 1 : 0; kollar('az', .55 * a); h.gulus = 1; h.yy -= .012 * a;
        h.kab = p < .42 ? .55 * a : 1.25 * (1 - yum(.78, .96, p)); if (p > .44) { bir(1, () => { S.kab.v += 9; S.ez.v += 1.5; }); const q = zarf((p - .44) / .56, .12, .75); h.saskin = .65 * q * (p < .68 ? 1 : 0); h.ac = p < .68 ? q : 0; h.kamera = 1; kollar('az', .75 * q); h.ky += .3 * sin((p - .44) * 14) * q; h.mutlu = p > .74 ? 1 : 0; } } },
      kuyruk: { L: 3.3, f(p, s) { // sallanan kuyruğunu yakalamaya çalışır, döner döner
        if (p < .28) { const a = zarf(p / .28, .3, .9); h.ky += .75 * a; h.uy += .30 * a; h.kx += .10 * a; h.saskin = .5 * a; h.gzx = .8 * a; h.kuy = 1; } else if (p < .74) { const q = (p - .28) / .46; h.tur = 2 * PI * 2 * q * q * (3 - 2 * q); h.ky += .42; h.uy += .2; h.gulus = 1; h.gzx = .8; h.cene = .35; h.kuy = 1; adimla(s, 4.2, .040); kollar('az', .75); kollar('bx', -.4); h.kf += .5; h.ku += .3; }
        else { const q = zarf((p - .74) / .26, .15, .75); h.kamera = 1; h.gulus = 1; h.kz += .16 * sin(s * 5) * q; h.ux += .06 * sin(s * 5 + 1) * q; h.goz = 0; h.saskin = .3 * q; kollar('az', .35 * q); h.mutlu = q > .6 ? 1 : 0; } } },
      can: { L: 2.9, f(p, s, z) { // çanına dokunur, çın! kulak kabartıp dinler
        const a = zarf(p, .16, .62); poz('can', a, 'R'); h.kx += .20 * a; h.gzy = -.7 * a; h.gulus = .9; if (p > .27) { bir(1, () => { D.cn.v += 9; }); } if (p > .42) bir(2, () => { D.cn.v += 11; S.ku.v += 6; }); if (p > .45) { const q = zarf((p - .45) / .55, .12, .8); h.ku += .75 * q; h.kz += .20 * q; h.kx -= .18 * q; h.kamera = 1; h.mutlu = p > .6 ? 1 : 0; h.gzy = 0; h.cene = .25 * q; } } },
      hop: { L: 2.6, f(p, s) { // kuzu zıplayışı: yerinde hop hop
        const n = Math.floor(s / .62), f = (s % .62) / .62; h.gulus = 1; h.cene = .45; h.kamera = 1; if (n < 3) { if (f < .20) { h.ez -= .12; kollar('ax', .3); } else bir(n + 1, () => hopla(1.75)); if (D.y > .02) { h.gz += (n % 2 ? .14 : -.14); h.uy += (n % 2 ? .3 : -.3); h.Lfz -= .05; h.Rfz -= .05; kollar('az', .9); h.mutlu = 1; } } else { h.gz += .05 * sin(s * 9) * (1 - p) * 4; } } },
      esne: { L: 3.2, f(p, s) { const c = zarf(p, .42, .70); kollar('az', 1.15 * c); kollar('ax', .25 * c); h.kx -= .26 * c; h.ux -= .10 * c; h.ez += .06 * c; h.cene = max(h.cene, 1.1 * c); h.goz = p > .20 && p < .74 ? 1 : 0; h.saskin = .8 * c; h.gulus = .5 * (1 - c); h.ku -= .45 * c; if (p > .78) { const q = zarf((p - .78) / .22, .2, .7); h.kz += .22 * sin(s * 19) * q; h.kf += .5 * sin(s * 19 - 1) * q; h.gulus = 1; } } },
      selam: { L: 2.4, f(p, s, z) { elSalla(D.sag, s, z); h.kamera = 1; h.gulus = 1; h.cene = max(h.cene, .5 * z); h.kz += (D.sag ? -.13 : .13) * z; } },
      cam: { L: 3.2, f(p, s, z) { // baloncuğa yaslanıp dışarı bakar
        h.gx += .16 * z; h.kx -= .08 * z; poz('cam', z); h.yanak = .8 * z; h.kamera = 1; h.gzx = .5 * sin(s * 2.6) * z; h.gulus = .8; h.kz += .10 * sin(s * 2.6 - .5) * z; h.ac = .6 * z; h.ku += .3 * z; } },
      takla: { L: 3.0, f(p, s) { const q = yum(.12, .86, p); h.dongu = -2 * PI * q; const c = zarf(p, .15, .85); kollar('az', .85 * c); h.cene = max(h.cene, .6 * c); h.gulus = 1; h.mutlu = p > .3 && p < .75 ? 1 : 0; h.Lfy += .03 * c; h.Rfy += .03 * c; h.Lfx += .02 * c; h.Rfx += .02 * c; h.kamera = 1; } }
    };
    const SIRA = { bekle: ['percem', 'hop', 'can', 'kuyruk', 'mee', 'silkin', 'selam', 'esne'], mahsur: ['selam', 'cam', 'selam', 'takla', 'selam', 'percem'] }; let sn = Math.floor(MV.rnd() * 8);
    const havada = () => D.ad === 'mahsur' || D.ad === 'dus' || D.ad === 'in';
    /* hazır kol duruşları (uretim/kuzu/ik.py ters kinematikle buldu): ax ay az bx by bz cx cy cz */
    const DUZ = { alkis: [-.66, -1.05, .22, -.48, -.13, -.33, -.45, -.15, -.1], can: [-.68, -1.01, .22, -.48, -.13, -.36, -.33, -.1, -.18], cam: [-.64, -.5, .67, -.28, -.17, -.04, -.3, -.16, .56], salla: [-.64, -.31, .86, -.25, -.07, .12, -.35, -.18, .7], sems: [-.67, -.43, .86, -.28, -.14, .15, -.34, -.2, .52] }, DA = ['ax', 'ay', 'az', 'bx', 'by', 'bz', 'cx', 'cy', 'cz'];
    const poz = (ad, a, y) => { for (let i = 0; i < 9; i++) { const v = DUZ[ad][i] * a; if (y !== 'R') h['L' + DA[i]] += v; if (y !== 'L') h['R' + DA[i]] += v; } };
    function elSalla(sag, s, z) { const y = sag ? 'R' : 'L', o = sag ? 'L' : 'R', w = s * 12; poz('salla', z, y); h[y + 'az'] += .16 * sin(w) * z; h[y + 'bz'] += (.05 + .30 * sin(w - .5)) * z; h[y + 'cz'] += .28 * sin(w - 1.2) * z; h[o + 'az'] += .12 * z; h.uz += (sag ? .07 : -.07) * z; h.ku += .10 * sin(w - .8) * z; }
    function adimla(s, hz, k) { const w = s * hz * 2 * PI; h.Lfy += k * max(0, sin(w)); h.Rfy += k * max(0, -sin(w)); h.uz += .05 * sin(w); h.gz -= .035 * sin(w); }

    /* ---------- durumlar ---------- */
    const DUR = {
      bekle(s, t) { const n = sin(t * 2.1 + D.faz); h.ez += .012 * n; kollar('az', .22 + .04 * n); kollar('ax', -.16); kollar('bz', -.42 + .03 * sin(t * 2.1 + D.faz - .6)); kollar('cz', .38 + .05 * sin(t * 2.1 + D.faz - 1.2)); h.gz += .03 * sin(t * .9 + D.faz); h.uz += .028 * sin(t * .9 + D.faz); h.kz -= .035 * sin(t * .9 + D.faz - .6); h.gulus = .75; h.dn = -.30; h.ku += .05 * sin(t * 2.1 + D.faz - 1); if ((t * .37 + D.faz) % 1 < .07) h.kf += .4 * sin(t * 30); isler(); },
      mahsur(s, t) { const w = t * 2.3 + D.faz; h.hava = 1; h.yy += .030 * sin(t * 1.6 + D.faz); h.gz += .07 * sin(t * 1.1 + D.faz); h.ux += .03 * sin(w); for (const [y, f] of [['L', 0], ['R', .7]]) { h[y + 'az'] += .46 + .34 * sin(w + f); h[y + 'ax'] -= .24 + .16 * cos(w + f); h[y + 'bz'] += .20 * sin(w + f - .8); h[y + 'cz'] += .30 * sin(w + f - 1.5); }
        h.Lfz += .030 * sin(w * 1.2); h.Rfz -= .030 * sin(w * 1.2); h.Lfp += .25 + .2 * sin(w * 1.2 - .8); h.Rfp += .25 - .2 * sin(w * 1.2 - .8); h.gulus = .8; h.dn = -.22; isler(); },
      dus(s, t) { const w = s * 17; h.hava = 1; for (const [y, f] of [['L', 0], ['R', 1.1]]) { h[y + 'az'] += 1.45 + .55 * sin(w + f); h[y + 'bz'] += .30 * sin(w + f - .8); h[y + 'cz'] += .45 * sin(w + f - 1.6); h[y + 'ax'] -= .15; } h.Lfz += .05 * sin(s * 14); h.Rfz -= .05 * sin(s * 14); h.Lfy += .03; h.Rfy += .03; h.Lfp += .4 * sin(s * 14 - .8); h.Rfp -= .4 * sin(s * 14 - .8); h.saskin = s < .5 ? 1 : .35; h.gulus = s < .5 ? .3 : 1; h.cene = .85; h.ac = 1; h.ez += .05; h.ku += .9; h.kab = .5; h.gzy = -.4; h.dn = -.1; },
      in(s, t) { const w = sin(t * 2.2 + D.faz); h.hava = 1; h.gz += .15 * w; poz('sems', 1, 'R'); h.Raz -= .04 * w; h.ku += .25; h.uz += -.10 - .03 * w; h.kz -= .10 - .07 * sin(t * 2.2 + D.faz - .7); const k = sin(t * 5 + D.faz); h.Lfz += .04 * k; h.Rfz -= .04 * k; h.Lfp += .30 + .25 * k; h.Rfp += .30 - .25 * k; h.gulus = 1; h.cene = .22; h.dn = -.2;
        const p = (s % 3.2) / 1.9; if (p < 1 && s > .5) { const z = zarf(p, .2, .8), a = s * 11; poz('salla', z, 'L'); h.Laz += .15 * sin(a) * z; h.Lbz += .30 * sin(a - .5) * z; h.Lcz += .3 * sin(a - 1.2) * z; h.kamera = 1; h.cene = .45; } else { h.Laz += .55 + .2 * k; h.Lcz += .2 * sin(t * 5 - 1); h.kx += .12; h.gzy = -.6; } },
      kos(s, t, dt) { // paytak ama telaşlı: ayak yerdeyken yerle birlikte kayar, kollar sallanır
        const hz = abs(D.vx) / BOY, f = kis(hz / .34, 1.9, 4.3); D.adim += dt * f; const yon = D.veri.yon || (abs(D.vx) > .15 ? Math.sign(D.vx) : D.yon); D.yon = yon; h.dn = yon * 1.02; const duy = min(.5, .20 * f / max(hz, .2)), adL = duy * hz / f; // duy: ayağın yerde kaldığı pay, adL: o sürede geriye kayması
        for (const [y, o] of [['L', 0], ['R', .5]]) { const p = (D.adim + o) % 1; let z, yk, bu; if (p < duy) { z = adL * (.5 - p / duy); yk = 0; bu = 0; } else { const q = (p - duy) / (1 - duy); z = adL * (-.5 + q * q * (3 - 2 * q)); yk = .10 * sin(PI * q); bu = .75 * sin(PI * q) * (1 - 1.6 * q); } D['z' + y] = z; D['y' + y] = yk; h[y + 'fp'] += bu; h[y + 'fx'] -= .02; }
        const w = D.adim * 2 * PI; D.kosu = 1; h.yy += .050 * abs(sin(w)) - .012; h.ez += .05 * abs(sin(w)) - .03; h.ku += .28 + .30 * sin(w * 2 - 1.2); h.kf += -.25 + .15 * sin(w * 2 - 1.6); h.kuy = 1; h.gz += .13 * sin(w - .5); h.uz -= .10 * sin(w - .5); h.uy += .16 * sin(w); h.kz -= .05 * sin(w - .9); h.gx += .13; h.kx -= .10; for (const [y, o] of [['L', 0], ['R', PI]]) { h[y + 'az'] += .78 + .22 * sin(w + o); h[y + 'ax'] += -.15 + .75 * sin(w + o); h[y + 'bz'] += .25 * sin(w + o - .7); h[y + 'cz'] += .38 * sin(w + o - 1.5); h[y + 'bx'] -= .5; } h.gulus = 1; h.cene = .38 + .10 * sin(w * 2); h.kamera = (s % 2.4) < 1.0 ? 1 : 0; },
      sevin(s, t) { // hop hop, dön, el çırpıp çanını çınlat
        const T = 4.2, q = s % T; h.gulus = 1; h.cene = .62; h.dn = -.12; h.kamera = 1; if (q < 2.0) { const n = Math.floor(q / .62), f = (q % .62) / .62; if (f < .22) { h.ez -= .10; kollar('az', .15); } else bir(1000 + Math.floor(s / T) * 10 + n, () => n < 3 && hopla(2.25)); kollar('az', D.y > .02 ? 1.65 : .7); kollar('cz', .35 * sin(s * 20)); h.mutlu = D.y > .05 ? 1 : 0; h.ku += D.y > .02 ? .5 : 0; h.gz += .08 * (n % 2 ? 1 : -1); }
        else if (q < 2.9) { const p = (q - 2.0) / .9; h.tur = 2 * PI * yum(0, 1, p); kollar('az', 1.05); kollar('bz', .15); kollar('cz', .2 * sin(s * 22)); adimla(s, 4, .035); h.mutlu = 1; }
        else { const p = (q - 2.9) / 1.3, z = zarf(p, .15, .85), a = sin(s * 15); poz('alkis', z); if (a > .92) D.cn.v += 1.6; kollar('ay', (.02 + .22 * a) * z); kollar('az', .06 * a * z); h.ez += .03 * a * z; h.uz += .11 * sin(s * 7.5) * z; h.kz -= .12 * sin(s * 7.5 - .4) * z; h.Lfp -= .3 * max(0, sin(s * 7.5)) * z; h.Rfp -= .3 * max(0, -sin(s * 7.5)) * z; } },
      /* --- orkestra --- */
      cal(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b), vu = Math.exp(-CL.s * 8) * CL.guc; h.dn = -.14; h.gulus = 1; h.cene = .10 + .42 * vu; h.ez += -.055 * vu + .012 * k; h.kx += .08 * vu; h.uz += .035 * sa; h.kz -= .05 * sin(b * PI - .5); h.kamera = b % 8 > 3 ? 1 : 0; h.mutlu = b % 16 > 12.5 && b % 16 < 15 ? 1 : 0; h.ku += .55 * vu + .10 * sa; h.kz += .14 * vu; h.saskin = .35 * vu; h.gz += .05 * sa; if (b % 8 < .12 && s > 1) bir(3000 + Math.floor(b / 8), () => hopla(.95)); D.cn.v += vu > .95 ? 2.2 : 0; },
      dans(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b), q = b % 16; h.dn = -.10; h.gulus = 1; h.kamera = 1; h.cene = .38; h.mutlu = q > 4 && q < 8 ? 1 : 0; h.gz += .07 * sa; h.uz -= .10 * sa; h.kz += .10 * sin(b * PI - .5); h.ez -= .035 * k; h.Lfy += .030 * max(0, sa); h.Rfy += .030 * max(0, -sa); kollar('az', .55 + .30 * sa); if (q > 13 && q < 15) h.tur = 2 * PI * yum(13, 15, q); h.ku += .35 * k; h.kf += .3 * sa; bir(4000 + Math.floor(b), () => hopla(Math.floor(b) % 4 === 3 ? 1.7 : 1.0)); h.kuy = 1; },
      dinle(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b); h.dn = -.08; h.gulus = .9; h.ku += 1; h.kz += .15 + .05 * sa; h.kx += .06 * k; h.uz += .03 * sa; h.gz += .02 * sa; h.ez += .012 * k; h.saskin = s < .5 ? .5 : 0; h.mutlu = b % 12 > 8 && b % 12 < 11 ? 1 : 0; },
      hazir(s, t) { h.dn = -.10; h.gulus = 1; h.ku += .6; h.ez += .03 + .010 * sin(t * 5); h.kx -= .07; h.saskin = .3; h.cene = .28; h.kamera = 1; bir(2000, () => hopla(.9)); },
      uyu(s, t) { const n = sin(t * 1.7 + D.faz); h.dn = -.2; h.goz = 1; h.gulus = .5; h.kx += .30 + .03 * n; h.kz += .17; h.gx += .05; h.ez += .030 * n - .03; h.cene = .07 + .07 * n; },
      selam(s, t) { DUR.bekle(s, t); if (!D.is) { D.is = 'selam'; D.isS = D.isN = 0; } }
    };
    let dtS = 0;
    function isler() { // sıradaki şaka
      if (!D.is) { if ((D.ara -= dtS) > 0) return; const L = CL.acik ? ['mee', 'silkin', 'hop'] : SIRA[D.ad === 'mahsur' ? 'mahsur' : 'bekle']; D.is = L[sn++ % L.length]; D.isS = 0; D.isN = 0; D.sag = (sn >> 1) & 1; D.ara = 1.1 + MV.rnd() * 1.9; }
      const I = IS[D.is], p = (D.isS += dtS) / I.L; if (p >= 1) { D.is = null; return; } I.f(p, D.isS, zarf(p, .16, .82));
    }
    function durum(ad, veri) {
      if (!DUR[ad]) ad = 'bekle'; D.veri = veri || {}; if (ad === 'cal' && !CL.acik) CL.tak(); if (ad === 'cal' && D.veri.vurus !== undefined) CL.vurus(D.veri); if (ad === D.ad) return; const eski = D.ad; if (eski === 'in' || eski === 'dus') if (!(ad === 'in' || ad === 'dus')) { S.ez.v -= 2.4; S.yy.x = 0; } // yumuşacık konar
      D.ad = ad; D.s = 0; D.is = null; D.isN = 0; D.ara = .8 + MV.rnd() * .8; if (ad === 'mahsur') { D.kolb = -.08; D.kuc = .92; } if (ad === 'dus') S.ez.v += 1.5; if (ad === 'kos') D.ox = null;
    }
    /* çalgı: kollar her şeyden sonra çalgıya uzanır */
    const gM = new THREE.Vector3(); for (let b = B.gogus; b && P0[b.name]; b = b.parent) gM.add(P0[b.name]); const CL = MV.calgi.sahip({ B, P0, kok: gM, ad: 'ucgen', tut: [.030, -.072, .012], pol: [.75, -.6, -.25], yer: [.245, .500, .275, 0, 0, 0, 1] });
    function guncelle(dt, t) { guncelle0(dt, t); dt = min(dt, .05); CL.guncelle(dt, t === undefined ? MV.zaman.t : t, D.ad === 'sevin' ? 'kaldir' : D.ad === 'cal' || D.ad === 'hazir' || D.ad === 'dans' ? 'cal' : 'dinlen', 1); }
    function guncelle0(dt, t) {
      dt = min(dt, .05); if (t === undefined) t = MV.zaman.t; dtS = dt; D.s += dt; for (const k in S) h[k] = 0; h.kolb = h.goz = h.ac = h.mutlu = h.tur = h.dongu = h.kamera = h.gzx = h.gzy = h.kuy = 0; D.kosu = 0;
      grup.getWorldPosition(v0); if (D.ox !== null && dt > 0) D.vx += ((v0.x - D.ox) / dt - D.vx) * min(1, dt * 14); else D.vx = 0; const vy = D.ox !== null && dt > 0 ? (v0.y - D.oy) / dt : 0; D.ox = v0.x; D.oy = v0.y;
      DUR[D.ad](D.s, t, dt);
      if (D.y > 0 || D.vy > 0) { D.vy -= 9.5 * dt; D.y += D.vy * dt; if (D.y <= 0) { S.ez.v -= min(3, abs(D.vy) * 1.25); D.y = 0; D.vy = 0; } } const zip = D.y > .015; if (zip) { h.Lfp += .5; h.Rfp += .5; h.Lfy -= .012; h.Rfy -= .012; }
      /* bakış: hedef ya da kamera */
      let gx = h.gzx, gy = h.gzy, w = 0; if (D.bak && !h.kamera) { v1.set(D.bak.x - v0.x, D.bak.y - v0.y - .95, 2.6); const L = v1.length(); const yw = Math.atan2(v1.x, v1.z), ph = Math.asin(v1.y / L); w = 1; const dn = S.dn.x; const a = kis(yw - dn, -1.25, 1.25); h.ky += a * .62; h.kx -= ph * .55; gx += a * .55; gy += ph * .9; }
      else { const a = kis(-S.dn.x, -1.1, 1.1); h.ky += a * (h.kamera ? .72 : .35); gx += a * (h.kamera ? .22 : .5); if (!h.kamera && D.ad !== 'dus') gx += .28 * sin(Math.floor(t * .55 + D.faz) * 2.4); }
      D.gx = MV.yak(D.gx, kis(gx, -1, 1), 13, dt); D.gy = MV.yak(D.gy, kis(gy, -1, 1), 13, dt); u.uBak.value.set(D.gx * .34, D.gy * .32);
      for (let i = 0; i < KA.length; i++) { const k = KA[i]; yay(S[k[0]], h[k[0]], k[1], k[2], dt); }
      const X = k => S[k].x, ez = kis(X('ez'), -.24, .24);
      /* göz kapakları */
      D.kirpS += dt; if ((D.kirpT -= dt) < 0) { D.kirpT = 1.6 + MV.rnd() * 3.2; D.kirpS = MV.rnd() < .2 ? -.22 : 0; } const kp = D.kirpS < .22 ? 1 - abs(D.kirpS * 2 / .19 - 1) : D.kirpS < 0 ? 1 - abs((D.kirpS + .22) * 2 / .19 - 1) : 0;
      D.kolb = MV.yak(D.kolb || 0, h.kolb, 14, dt); D.kirp = MV.yak(D.kirp, h.goz, 20, dt); D.alt = MV.yak(D.alt, h.mutlu, 16, dt); const mk = yum(0, 1, D.alt), kk = kis(max(kp, D.kirp) * (1 - mk), 0, 1), al = kis(mk + .13 * X('gulus') * (1 - kk) * (1 - mk), 0, 1);
      u.uGz.value.set(kk, al); uD.uKap.value = yum(.64, .78, max(kk, mk)); u.uIri.value.set(1 - .10 * X('saskin'), 1 - .16 * X('saskin') + .06 * D.alt);
      mi[md.gulus] = kis(X('gulus'), 0, 1.15); mi[md.saskin] = kis(X('saskin'), 0, 1.1); mi[md.yanak] = kis(X('yanak'), -.1, 1.1); { const kb = mi[md.kabar] = kis(X('kab') + 1.2 * ez, -.5, 1.5); cicek.position.set(cicekY.x + .012 * kb, cicekY.y + .010 * kb, cicekY.z + .014 * kb); }
      /* kemikler */
      const hv = kis(X('hava'), 0, 1); B.kok.position.y = D.y / BOY * 1; ic.rotation.set(0, X('dn') + h.tur, 0); D.kuc = MV.yak(D.kuc === undefined ? 1 : D.kuc, D.ad === 'mahsur' ? .92 : 1, 8, dt); ic.scale.setScalar(BOY * D.kuc); ic.position.y = .47 * BOY * (1 - D.kuc); B.kok.rotation.z = 0; B.kok.position.x = 0;
      if (h.dongu) { const c = .48, a = h.dongu; B.kok.rotation.z = a; B.kok.position.x = sin(a) * c; B.kok.position.y = c - cos(a) * c; }
      const G = B.govde; G.position.copy(P0.govde); G.position.y += X('yy') + ez * .17 - .0; G.rotation.set(X('gx'), X('gy'), X('gz')); G.scale.set(1 - ez * .55, 1 + ez, 1 - ez * .55); G.updateMatrix();
      B.gogus.rotation.set(X('ux'), X('uy'), X('uz')); B.boyun.position.copy(P0.boyun); B.boyun.position.y -= X('bo'); B.boyun.position.z -= max(0, D.kolb) * .30; B.boyun.rotation.set(X('kx') * .3, X('ky') * .35, X('kz') * .35); B.kafa.rotation.set(X('kx') * .7, X('ky') * .65, X('kz') * .65); { const s = 1 / G.scale.y, r = 1 / G.scale.x; B.kafa.scale.set(1 + (r - 1) * .6, 1 + (s - 1) * .6, 1 + (r - 1) * .6); }
      const ac = kis(X('cene'), 0, 1.25); B.cene.rotation.x = ac * .20; B.cene.position.copy(P0.cene); B.cene.position.y -= ac * .012; uD.uAg.value.set(ac < .04 ? 0 : ac, kis(X('gulus'), 0, 1.1), kis(X('saskin') * 1.1 - .1, 0, 1));
      for (const y of ['L', 'R']) { const a = y === 'L' ? 1 : -1; B['kol_' + y].rotation.set(X(y + 'ax'), a * X(y + 'ay'), a * X(y + 'az')); B['kol_' + y].scale.setScalar(1 + D.kolb); B['kol_alt_' + y].rotation.set(X(y + 'bx'), a * X(y + 'by'), a * X(y + 'bz')); B['el_' + y].rotation.set(X(y + 'cx'), a * X(y + 'cy'), a * X(y + 'cz')); 
        /* ayak: yerdeyken kok uzayında sabit, havadayken gövdeyi izler */
        const p = P0['ayak_' + y], pa = P0['bacak_alt_' + y], pb = P0['bacak_' + y]; v0.copy(pb).add(pa).add(p); v1.copy(v0).add(P0.govde); v1.x += a * X(y + 'fx'); v1.y += X(y + 'fy'); v1.z += X(y + 'fz'); if (D.kosu) { const dy = S.dn.x; v1.x += D.yon * cos(dy) * D['z' + y]; v1.z += D.yon * sin(dy) * D['z' + y]; v1.y += D['y' + y]; }
        m0.copy(G.matrix).invert(); v1.applyMatrix4(m0); if (hv > 0) { v1.x += (v0.x + a * X(y + 'fx') - v1.x) * hv; v1.y += (v0.y + X(y + 'fy') - .012 - v1.y) * hv; v1.z += (v0.z + X(y + 'fz') - v1.z) * hv; }
        v1.sub(v0); B['bacak_alt_' + y].position.copy(pa).addScaledVector(v1, .5); B['ayak_' + y].position.copy(p).addScaledVector(v1, .5); q0.setFromEuler(e0.set(X(y + 'fp'), 0, 0)); q1.copy(G.quaternion).invert().slerp(q0.identity(), hv); q0.setFromEuler(e0); B['ayak_' + y].quaternion.copy(q1).multiply(q0); B['ayak_' + y].scale.set(1 / G.scale.x, 1 / G.scale.y, 1 / G.scale.z); }
      /* gecikmeli kulak, perçem, çan, kuyruk */
      const ivme = kis((D.vy + vy) * .05, -.30, .30), don = kis(D.vx * .05, -.25, .25) * (D.ad === 'kos' ? 0 : 1); D.vyO = D.vyO || 0;
      yay(D.ka, X('ku') - ivme * 2.2 - X('kx') * .5, 3.6, .24, dt); yay(D.k2, D.ka.x * .9, 2.9, .22, dt);
      for (const y of ['L', 'R']) { const a = y === 'L' ? 1 : -1, r = kis(D.ka.x, -.75, .95), q = kis(D.k2.x, -.8, 1.0); B['kulak_' + y].rotation.set(0, -a * kis(X('kf'), -.6, .6) * .6, a * (r + kis(X('kz') * -a * .35, -.2, .2))); B['kulak_alt_' + y].rotation.set(0, -a * kis(X('kf'), -.7, .7) * .7, a * (q * .85)); }
      const pe = X('pe'), pk = kis(pe, 0, 1.05); B.percem.position.copy(P0.percem); B.percem.position.y += -.108 * pk + (pe < 0 ? -pe * .10 : 0) - ivme * .05 + ez * .05; B.percem.position.z += .092 * sin(min(pk, 1) * PI * .62); B.percem.rotation.set(kis(-ivme * .3 + (pe < 0 ? pe * .5 : pk * .16), -.35, .3), 0, kis(-S.kz.v * .018, -.10, .10)); B.percem.scale.set(1 + .10 * pk, 1 + .34 * pk, 1 + .10 * pk);
      yay(D.cn, -S.uz.x * 1.1 - S.gz.x * 1.2 - don, 2.6, .10, dt); yay(D.cx, -ivme * 1.2 - S.gx.x * .8, 2.8, .14, dt); B.can.rotation.set(-.26 + kis(D.cx.x, -.30, .12), 0, kis(D.cn.x, -.6, .6));
      const nese = .25 + .75 * X('gulus'), sal = sin(t * (h.kuy ? 26 : D.ad === 'bekle' ? 11 : 17)) * (h.kuy ? .55 : .38) * nese; yay(D.t1, sal, 7, .5, dt); yay(D.t2, D.t1.x * 1.25, 5.5, .35, dt); B.kuyruk1.rotation.set(.12 - ivme, D.t1.x, 0); B.kuyruk2.rotation.set(.10 - ivme, D.t2.x, 0);
    }
    const elv = new THREE.Vector3(.300, .246, .096).sub(P0Top('el')); elv.x *= -1; elv.y -= .02;
    function P0Top(k) { const v = new THREE.Vector3(); for (let n = k + '_L', b = B[n]; b && P0[b.name]; b = b.parent) v.add(P0[b.name]); return v; }
    const K = { grup, durum, guncelle, calgi: v => CL.tak(v !== false), cal(v) { if (D.ad !== 'cal' && D.ad !== 'dans') durum('cal', {}); CL.cal(v); }, ritim: CL.ritim, CL, boy: 1.02 * BOY, merkez: .50 * BOY, bak(x, y) { if (x === null || x === undefined) D.bak = null; else { D.bak = D.bak || { x: 0, y: 0 }; D.bak.x = x; D.bak.y = y; } }, el(v) { grup.updateWorldMatrix(true, true); return B.el_R.localToWorld((v || new THREE.Vector3()).copy(elv)); },
      is(ad) { if (IS[ad]) { D.is = ad; D.isS = D.isN = 0; } }, golge: { x: 0, z: 0 }, get suAn() { return D.is || D.ad; }, D, birak() { grup.removeFromParent(); for (const m of [ag.goz.material, ag.deri.material, cz.material]) { const i = MV.boyalar.indexOf(m); if (i >= 0) MV.boyalar.splice(i, 1); m.dispose(); } ag.deri.skeleton.dispose(); } };
    guncelle(0, MV.zaman.t); return K;
  }
  MV.kar_kuzu = { yap, isler: ['percem', 'mee', 'silkin', 'kuyruk', 'can', 'hop', 'esne', 'selam', 'cam', 'takla'] };
})();
