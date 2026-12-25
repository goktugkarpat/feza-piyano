/* Kaplumbağa yavrusu: sakin, utangaç, komik. Kumsalın arkadaşı. Model: model/kaplumbaga.js (uretim/kaplumbaga). Sahibi: kaplumbaga ajanı.
   const K = await MV.kar_kaplumbaga.yap() → { grup, durum(ad, veri), guncelle(dt, t), bak(x, y) | bak(null), el(v) , boy, merkez, birak() }
   grup başlangıcı AYAK hizası; boy 1.35 birim, gövde ortası y = merkez. Dönüş/ölçek verme, yalnız konum ver.
   Durumlar: bekle · mahsur · dus · in · kos {yon:-1|1} (yön verilmezse hareketten bulur) · sevin · selam. el(v): şemsiyeyi tutan yüzgecin dünya konumu ('in' durumunda).
   ORKESTRA (piyano oyunu, sahibi: orkestraci): K.calgi(true|false) çalgısını takar · K.cal(v) bir vuruş, sesin tam anında (v={guc,el:'L'|'R',sure,tus 0..1}) · K.ritim(beat, bpm) her kare (yoksa kendi sayar)
     yeni durumlar: cal (veri.vurus verilirse vurur) · dans · dinle (bak(x,y) ile döner) · hazir · uyu. Yeni durumda da dışarıdan yalnız konum (ve istersen ölçek) ver. */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, kis = MV.kis, yum = MV.yum, BAS = 1.19, BOY = 1.42;
  const zarf = (p, a, b) => yum(0, a, p) * (1 - yum(b, 1, p));
  function yay(s, h, f, z, dt) { if (dt <= 0) return s.x; const w = 2 * PI * f, k = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = cos(k * dt), q = sin(k * dt) / k, x = s.x - h, v = s.v; s.x = h + e * (x * c + (v + z * w * x) * q); s.v = e * (v * c - (z * w * v + w * w * x) * q); return s.x; }
  /* kanal: [ad, sıklık, sönüm]. a: üst kol, b: ön kol, c: yüzgeç ucu; z yukarı kaldırma, x öne(-)/arkaya(+), y burma. Sağ kol aynı işaretle aynalanır. f: ayak (x yana, y yukarı, z öne, p burun aşağı +) */
  const KA = [['yy', 5, .5], ['ez', 5.2, .34], ['gx', 3.2, .6], ['gy', 3, .65], ['gz', 3.2, .5], ['ux', 3.4, .55], ['uy', 3, .6], ['uz', 3.2, .5], ['kx', 3.6, .6], ['ky', 3, .7], ['kz', 3, .55], ['bo', 4, .6], ['dn', 2.2, .75], ['cene', 7, .6], ['gulus', 6, .8], ['saskin', 7, .8], ['yanak', 6, .5], ['hava', 9, .9]];
  for (const y of 'LR') { for (const k of ['ax', 'ay', 'az']) KA.push([y + k, 3.6, .5]); for (const k of ['bx', 'by', 'bz']) KA.push([y + k, 3.2, .42]); for (const k of ['cx', 'cy', 'cz']) KA.push([y + k, 2.9, .34]); for (const k of ['fx', 'fy', 'fz', 'fp']) KA.push([y + k, 11, .8]); }
  const GOZ = `
    vec2 q=vU; float ya=q.x>0.?1.:-1.; q.x-=2.*ya; vec2 q0=q; vec2 b=uBak; b.x-=ya*.13; float bl=length(b); b*=min(1.,.42/max(bl,1e-4));
    c=mix(R(255.,253.,247.),R(196.,210.,240.),smoothstep(.30,1.,q.y)*.8);
    vec2 d=(q-b)*vec2(1.,1.07); float r=length(d), ir=.665*uIri.x;
    vec3 iris=mix(R(94.,44.,20.),R(255.,168.,50.),smoothstep(.25,-.62,d.y)); iris=mix(iris,R(255.,214.,104.),smoothstep(.62,.05,length(d-vec2(0.,-.42)))*.75);
    c=mix(iris,c,ks(ir,r)); c=mix(c,R(43.,21.,64.),ks(ir-.055,r)*(1.-ks(ir+.025,r))); c=mix(R(34.,15.,50.),c,ks(.425*uIri.y,r));
    vec2 h=q-b*.75; c=mix(vec3(1.),c,ks(1.,length((h-vec2(-.215,.285))/vec2(.185,.215)))); c=mix(vec3(1.),c,ks(.092,length(h-vec2(.215,-.235)))); c=mix(vec3(1.),c,1.-(1.-ks(.05,length(h-vec2(.02,-.40))))*.8);
    duz=.86;
    /* kapaklar göz yüzeyine çizilir: uGz = (üstten kapanma, alttan gülen kapanma). Yarım hâl bıkkın değil, gülümser */
    { vec2 gz=uGz; float xx=q0.x*q0.x, ka=mix(-.38,.46,smoothstep(.45,1.,gz.x)), kb=mix(-.30,.66,gz.y), yu=mix(1.45,-.40,gz.x)+ka*xx, yl=mix(-1.45,.26,gz.y)-kb*xx, su=step(.5,gz.y);
      float ort=mix(yu,yl,su), tam=smoothstep(.62,.93,max(gz.x,gz.y)); yu=mix(yu,mix(1.45,ort,tam),su); yl=mix(mix(yl,ort,tam*step(.3,gz.x)),yl,su);
      float kp=max(max(ks(yu,q0.y),1.-ks(yl,q0.y)),step(.97,tam)), d=mix(mix(9.,abs(q0.y-yu)/sqrt(1.+4.*ka*ka*xx),step(.02,gz.x)),abs(q0.y-yl)/sqrt(1.+4.*kb*kb*xx),step(.02,gz.y)*step(gz.x,.3));
      float ku=mix(1.,smoothstep(1.0,.35,abs(q0.x)),tam)*.085*smoothstep(.14,.30,max(gz.x,gz.y))+.004, cz=1.-ks(ku,d); c=mix(c,R(112.,232.,198.),kp); duz=mix(duz,mix(.5,.92,tam),kp); c=mix(c,R(43.,21.,64.),cz); duz=max(duz,cz); }`;
  /* ağız yüzeye çizilir (her boyda keskin): uAg = (açıklık, gülüş, büzülme 'o') ; çene kemiği yüzeyi ayrıca aşağı çeker */
  const DERI = `
    c=min(c*1.12+.006,1.);
    { vec3 k=vP-vec3(0.,.715,.070); k.x=abs(k.x); k-=vec3(0.10300,0.05200,0.15600); float l=length(vec3(dot(k,vec3(0.93257,0.00000,-0.36099)),dot(k,vec3(-0.02168,0.99819,-0.05601)),dot(k,vec3(0.36034,0.06006,0.93088)))/vec3(0.07700,0.09400,0.06600)), e=fwidth(l)*.8+1e-5; if(vP.z>.12&&vP.y>.52) c=mix(c,mix(R(23.,53.,95.),R(30.,150.,160.),uKap),(1.-smoothstep(1.105-e,1.105+e,l))*(1.-uKap)); float ht=(1.-smoothstep(1.10,1.62,l))*uKap*step(.05,vP.z); c=mix(c,R(112.,232.,198.),ht); duz=max(duz,ht*.92); } // göz çevresi: açıkken koyu ince halka
    { vec3 kn=normalize(vN), kg=normalize(-vG); float kf=1.-max(dot(kn,kg),0.), ku=dot(kn,vec3(-.45,.80,.10)); c=mix(c,min(c*1.30+vec3(.10,.17,.10),1.),smoothstep(.42,.80,kf)*smoothstep(.05,.65,ku)*.85); c=mix(c,c*vec3(.55,.74,1.05)+vec3(.0,.01,.05),smoothstep(.35,.85,kf)*smoothstep(.1,.8,-ku)*.28); } // ışık kenarı: üstte sıcak nane, altta serin yansıma
    vec3 Q=vP-vec3(0.,.715,.070); if(Q.y<.10&&Q.y>-.20&&Q.z>.03&&abs(Q.x)<.21&&vP.y>.52){
      float gen=mix(.050+.074*uAg.y,.044,uAg.z)+.012*uAg.x*(1.-uAg.z), t=clamp(Q.x/gen,-1.,1.), kv=(.040*uAg.y+.004)*(1.-uAg.z), ka=sqrt(max(0.,1.-t*t));
      float ort=-.070-.016*uAg.y-.012*uAg.z*uAg.x, ust=ort+kv*t*t+uAg.z*.040*ka*uAg.x, alt=ort+kv*t*t-uAg.x*mix(.074,.052,uAg.z)*pow(ka,mix(.85,1.,uAg.z));
      float s=max(Q.y-ust,alt-Q.y); s=max(s,(abs(Q.x)-gen)*.6); vec2 gs=vec2(dFdx(s),dFdy(s)); float e=length(vec2(length(dFdx(vP)),length(dFdy(vP))))*.7071+1e-7, w=.0062;
      float yan=abs(Q.x)>gen?length(vec2(abs(Q.x)-gen,Q.y-ort-kv)):s, ds=abs(Q.x)>gen?yan:s; ds=uAg.x<.02?length(vec2(max(abs(Q.x)-gen,0.),Q.y-ust))*(abs(Q.x)>gen?1.:.86):ds;
      float icte=(1.-smoothstep(-e,e,ds))*step(.02,uAg.x), dis=1.-smoothstep(w-e,w+e,ds);
      vec2 dk=vec2(Q.x/(gen*.66),(Q.y-(alt+.004))/max(.040*uAg.x+.004,.004)); float dil=1.-ks(1.,length(dk));
      vec3 ag=mix(R(150.,38.,82.),R(108.,24.,70.),smoothstep(.0,-.05,Q.y-ust)); ag=mix(ag,R(255.,134.,152.),dil);
      float kos=length(vec2(abs(Q.x)-gen-.001,(Q.y-ort-kv-.001))); 
      c=mix(c,R(43.,21.,64.),dis); c=mix(c,ag,icte*smoothstep(0.,e*2.,-ds-w*.35)); duz=max(duz,max(dis,icte)); }`;
  const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), m0 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), e0 = new THREE.Euler();
  let kalip = null;                                                  // model bir kez açılır; geometri, doku ve malzemeler paylaşılır
  function kalipAl() { return kalip || (kalip = MV.modelYukle('kaplumbaga')); }
  function deriKopya(kok) { // iskeletli ağı kopyala (kemikler kopyada yeniden bağlanır)
    const y = kok.clone(true), ada = {}; y.traverse(o => { ada[o.name] = o; }); const asil = []; kok.traverse(o => { if (o.isSkinnedMesh) asil.push(o); });
    asil.forEach(o => { const k = ada[o.name]; k.bind(new THREE.Skeleton(o.skeleton.bones.map(b => ada[b.name]), o.skeleton.boneInverses.map(m => m.clone())), o.bindMatrix.clone()); }); return y;
  }
  async function yap() {
    const gl = await kalipAl(); if (!gl) throw new Error('kaplumbaga modeli yok'); await MV.nefes();
    const kok = deriKopya(gl.scene), B = {}, P0 = {}, ag = {}, grup = new THREE.Group(), ic = new THREE.Group(); kok.traverse(o => { if (o.isMesh) ag[o.name.replace(/_ag$/, '')] = o; else if (o.name) { B[o.name] = o; P0[o.name] = o.position.clone(); } });
    const O = gl.ortak || (gl.ortak = { kapak: MV.boya({ isl: 0, yum: .2, bas: '', desen: 'c=mix(R(72.,216.,188.),R(142.,242.,206.),smoothstep(0.,.8,vU.y)); c=mix(c,R(23.,53.,95.),ks(.92,vU.y));' }) });
    const u = { uBak: { value: new THREE.Vector2() }, uIri: { value: new THREE.Vector2(1, 1) }, uGz: { value: new THREE.Vector2() } }, uD = { uKap: { value: 0 }, uAg: { value: new THREE.Vector3(0, 1, 0) } };
    ag.deri.material = MV.boya({ map: ag.deri.material.map, isl: .12, yum: .11, desen: DERI, u: uD }); ag.goz.material = MV.boya({ isl: 0, yum: .3, desen: GOZ, u }); ag.kapak.material = O.kapak; for (const k in ag) ag[k].frustumCulled = false;
    { const g = ag.deri.geometry, c = g.attributes._ciz; if (c && !g.attributes.ck) { MV.yumusakN(g); const dn = g.attributes.dn, n = dn.count, ck = new Float32Array(n); for (let i = 0; i < n; i++) { const x = dn.getX(i), y = dn.getY(i), z = dn.getZ(i), l = c.getY(i); dn.setXYZ(i, x * l, y * l, z * l); ck[i] = c.getX(i); } g.setAttribute('ck', new THREE.BufferAttribute(ck, 1)); g.deleteAttribute('_ciz'); } }
    const cz = MV.konturEkle(ag.deri, 2.7, { geri: .075 }), ck = MV.konturEkle(ag.kapak, .9); cz.frustumCulled = ck.frustumCulled = false;
    ic.add(kok); ic.scale.setScalar(BOY); grup.add(ic); grup.name = 'kaplumbaga';
    ag.kapak.visible = false; /* kapaklar artık göz boyasında */ const S = {}, h = {}; KA.forEach(([k]) => { S[k] = { x: 0, v: 0 }; }); const md = ag.deri.morphTargetDictionary, mi = ag.deri.morphTargetInfluences, kd = ag.kapak.morphTargetDictionary, ki = ag.kapak.morphTargetInfluences;
    const D = { ad: 'bekle', s: 0, veri: {}, is: null, isS: 0, isN: 0, ara: 1.2 + MV.rnd(), son: null, faz: MV.rnd() * 6, adim: 0, yon: -1, tur: 0, y: 0, vy: 0, kirpT: 1 + MV.rnd() * 2, kirpS: 9, kirp: 0, alt: 0, bak: null, gx: 0, gy: 0, ox: null, oy: 0, vx: 0, ka: { x: 0, v: 0 }, kz: { x: 0, v: 0 }, t1: { x: 0, v: 0 }, t2: { x: 0, v: 0 }, sag: 0, inis: 0 };
    const kollar = (k, v) => { h['L' + k] += v; h['R' + k] += v; }, bir = (n, f) => { if (D.isN < n) { D.isN = n; f(); } };
    const hopla = v => { if (D.y <= 0 && D.vy <= 0) { D.vy = v; D.y = 1e-4; S.ez.v += 2.2; } };

    /* ---------- küçük işler (bekleme ve baloncuk şakaları): f(p 0..1, s saniye, z zarf) ---------- */
    const IS = {
      cee: { L: 3.0, f(p, s, z) { // yüzgeçleriyle gözünü kapatır… ce-e!
        const a = p < .60 ? yum(0, .14, p) : 1 - yum(.60, .655, p); kapat(a); h.kolb = .58 * a; h.bo += .045 * a; h.ez -= .03 * a; h.goz = a > .5 ? 1 : 0; h.gulus = 1; h.kamera = 1; h.kx += .10 * a; h.kz += .05 * sin(s * 7) * a;
        if (p > .60) { bir(1, () => { S.ez.v += 1.6; if (!havada()) hopla(1.15); }); const b = zarf((p - .60) / .40, .1, .7); kollar('az', 1.25 * b); kollar('ax', -.45 * b); kollar('bz', .25 * b); kollar('cz', .25 * sin(s * 15) * b); h.cene = max(h.cene, .85 * b); h.ac = b; h.saskin = .15 * b; h.kx -= .12 * b; } } },
      esne: { L: 3.2, f(p, s) { // ağır ağır esner, gerinir
        const c = zarf(p, .42, .70); kollar('az', 1.55 * c); kollar('ax', .25 * c); kollar('bz', .35 * c); kollar('cz', .15 * c); h.kx -= .34 * c; h.ux -= .12 * c; h.ez += .07 * c; h.cene = max(h.cene, 1.15 * c); h.goz = p > .20 && p < .74 ? 1 : 0; h.saskin = .95 * c; h.gulus = .5 * (1 - c); if (p > .78) { const q = zarf((p - .78) / .22, .2, .7); h.kz += .22 * sin(s * 17) * q; h.uz += .05 * sin(s * 17 - 1) * q; h.gulus = 1; } } },
      kabuk: { L: 3.6, f(p, s, z) { // sırtındaki kabuğa bakmaya çalışır, döner döner bulamaz
        if (p < .30) { const a = zarf(p / .30, .3, .9); h.ky += .75 * a; h.uy += .30 * a; h.kx -= .06 * a; h.saskin = .7 * a; h.gzx = .8 * a; } else if (p < .74) { const q = (p - .30) / .44; h.tur = 2 * PI * q * q * (3 - 2 * q); h.ky += .42; h.uy += .2; h.gulus = 1; h.gzx = .8; adimla(s, 3.4, .030); kollar('az', .55); kollar('cz', .25 * sin(s * 14)); }
        else { const q = zarf((p - .74) / .26, .2, .75); h.kamera = 1; h.gulus = 1; h.kz += .24 * q; kollar('az', .55 * q); kollar('ax', -.55 * q); kollar('by', .5 * q); kollar('bo', 0); h.bo += .02 * q; h.mutlu = q; } } },
      yuzus: { L: 3.4, f(p, s) { // denizi özlemiş: tek ayak üstünde havada yüzer
        const c = zarf(p, .18, .84), w = s * 5.2; h.gx += .42 * c; h.kx -= .40 * c; h.yy -= .012 * c; for (const [y, f] of [['L', 0], ['R', PI]]) { h[y + 'az'] += (1.05 + .62 * sin(w + f)) * c; h[y + 'ax'] += (-.55 + .55 * cos(w + f)) * c; h[y + 'bz'] += .30 * sin(w + f - .7) * c; h[y + 'cz'] += .42 * sin(w + f - 1.4) * c; } h.uz += .10 * sin(w) * c; h.Lfy += .085 * c; h.Lfz -= (.10 + .025 * sin(w * 2)) * c; h.Lfp += .9 * c; h.gz -= .10 * c; h.gulus = 1; h.mutlu = p > .35 && p < .7 ? 1 : 0; h.kamera = p > .7 ? 1 : 0; } },
      selam: { L: 2.4, f(p, s, z) { elSalla(D.sag, s, z); h.kamera = 1; h.gulus = 1; h.cene = max(h.cene, .45 * z); h.kz += (D.sag ? -.13 : .13) * z; } },
      ayak: { L: 1.7, f(p, s, z) { h.Rfp -= (.40 + .32 * sin(s * 12)) * z; h.uz += .05 * sin(s * 6) * z; h.kz += .10 * sin(s * 6 - .6) * z; h.gulus = .9; } },
      cam: { L: 3.2, f(p, s, z) { // baloncuğa yaslanıp dışarı bakar
        h.gx += .20 * z; h.kx -= .10 * z; poz('cam', z); h.yanak = z; h.kamera = 1; h.gzx = .5 * sin(s * 2.6) * z; h.gulus = .8; h.kz += .10 * sin(s * 2.6 - .5) * z; h.ac = .6 * z; } },
      takla: { L: 3.0, f(p, s) { const q = yum(.12, .86, p); h.dongu = -2 * PI * q; const c = zarf(p, .15, .85); kollar('az', .85 * c); kollar('bz', .2 * c); h.cene = max(h.cene, .6 * c); h.gulus = 1; h.mutlu = p > .3 && p < .75 ? 1 : 0; h.Lfy += .03 * c; h.Rfy += .03 * c; h.Lfx += .02 * c; h.Rfx += .02 * c; h.kamera = 1; } }
    };
    const SIRA = { bekle: ['cee', 'yuzus', 'kabuk', 'esne', 'selam', 'ayak'], mahsur: ['selam', 'cam', 'selam', 'takla', 'selam', 'cee'] }; let sn = Math.floor(MV.rnd() * 6);
    const havada = () => D.ad === 'mahsur' || D.ad === 'dus' || D.ad === 'in';
    /* hazır kol duruşları (uretim/kaplumbaga/t.py ters kinematikle buldu): ax ay az bx by bz cx cy cz */
    const DUZ = { kapat: [.68, -.19, 2.09, .24, -.08, .5, .25, .03, .6], alkis: [-.2, -1.54, .18, -.17, -.36, .36, .02, -.2, .74], cam: [-.09, -.77, 1.0, .45, -.21, .56, .29, .01, .63] }, DA = ['ax', 'ay', 'az', 'bx', 'by', 'bz', 'cx', 'cy', 'cz'];
    const poz = (ad, a, y) => { for (let i = 0; i < 9; i++) { const v = DUZ[ad][i] * a, l = 'L' + DA[i], r = 'R' + DA[i]; if (y !== 'R') h[l] = h[l] * (1 - a) + v; if (y !== 'L') h[r] = h[r] * (1 - a) + v; } }, kapat = a => poz('kapat', a);
    function elSalla(sag, s, z) { const y = sag ? 'R' : 'L', o = sag ? 'L' : 'R', w = s * 11; h[y + 'az'] += (1.36 + .14 * sin(w)) * z; h[y + 'ax'] -= .20 * z; h[y + 'bz'] += (.12 + .34 * sin(w - .5)) * z; h[y + 'cz'] += .40 * sin(w - 1.2) * z; h[o + 'az'] += .12 * z; h.uz += (sag ? .07 : -.07) * z; }
    function adimla(s, hz, k) { const w = s * hz * 2 * PI; h.Lfy += k * max(0, sin(w)); h.Rfy += k * max(0, -sin(w)); h.uz += .05 * sin(w); h.gz -= .035 * sin(w); }

    /* ---------- durumlar ---------- */
    const DUR = {
      bekle(s, t) { const n = sin(t * 2.1 + D.faz); h.ez += .012 * n; kollar('az', .04 + .04 * n); kollar('ax', -.16); kollar('bz', -.42 + .03 * sin(t * 2.1 + D.faz - .6)); kollar('cz', .38 + .05 * sin(t * 2.1 + D.faz - 1.2)); h.gz += .03 * sin(t * .9 + D.faz); h.uz += .028 * sin(t * .9 + D.faz); h.kz -= .035 * sin(t * .9 + D.faz - .6); h.gulus = .75; h.dn = -.28; isler(); },
      mahsur(s, t) { const w = t * 2.3 + D.faz; h.hava = 1; h.kolb = max(h.kolb, 0) - .06; /* yüzgeçler baloncuğa sığsın */ h.yy += .030 * sin(t * 1.6 + D.faz); h.gz += .07 * sin(t * 1.1 + D.faz); h.ux += .03 * sin(w); for (const [y, f] of [['L', 0], ['R', .7]]) { h[y + 'az'] += .46 + .34 * sin(w + f); h[y + 'ax'] -= .24 + .16 * cos(w + f); h[y + 'bz'] += .20 * sin(w + f - .8); h[y + 'cz'] += .30 * sin(w + f - 1.5); }
        h.Lfz += .030 * sin(w * 1.2); h.Rfz -= .030 * sin(w * 1.2); h.Lfp += .25 + .2 * sin(w * 1.2 - .8); h.Rfp += .25 - .2 * sin(w * 1.2 - .8); h.gulus = .8; h.dn = -.22; isler(); },
      dus(s, t) { const w = s * 17; h.hava = 1; for (const [y, f] of [['L', 0], ['R', 1.1]]) { h[y + 'az'] += 1.45 + .55 * sin(w + f); h[y + 'bz'] += .30 * sin(w + f - .8); h[y + 'cz'] += .45 * sin(w + f - 1.6); h[y + 'ax'] -= .15; } h.Lfz += .05 * sin(s * 14); h.Rfz -= .05 * sin(s * 14); h.Lfy += .03; h.Rfy += .03; h.Lfp += .4 * sin(s * 14 - .8); h.Rfp -= .4 * sin(s * 14 - .8); h.saskin = s < .5 ? 1 : .35; h.gulus = s < .5 ? .3 : 1; h.cene = .85; h.ac = 1; h.ez += .05; h.gzy = -.4; h.dn = -.1; },
      in(s, t) { const w = sin(t * 2.2 + D.faz); h.hava = 1; h.gz += .15 * w; h.Raz += 1.92 - .05 * w; h.Rax -= .12; h.Rbz += .30; h.Rcz += .20; h.uz += -.10 - .03 * w; h.kz -= .10 - .07 * sin(t * 2.2 + D.faz - .7); const k = sin(t * 5 + D.faz); h.Lfz += .04 * k; h.Rfz -= .04 * k; h.Lfp += .30 + .25 * k; h.Rfp += .30 - .25 * k; h.gulus = 1; h.cene = .22; h.dn = -.2;
        const p = (s % 3.2) / 1.9; if (p < 1 && s > .5) { const z = zarf(p, .2, .8), a = s * 11; h.Laz += (.85 + .15 * sin(a)) * z; h.Lbz += .34 * sin(a - .5) * z; h.Lcz += .4 * sin(a - 1.2) * z; h.kamera = 1; h.cene = .45; } else { h.Laz += .55 + .2 * k; h.Lcz += .2 * sin(t * 5 - 1); h.kx += .12; h.gzy = -.6; } },
      kos(s, t, dt) { // paytak ama telaşlı: ayak yerdeyken yerle birlikte kayar, yüzgeçler kürek çeker
        const hz = abs(D.vx) / BOY, f = kis(hz / .34, 1.9, 4.3); D.adim += dt * f; const yon = D.veri.yon || (abs(D.vx) > .15 ? Math.sign(D.vx) : D.yon); D.yon = yon; h.dn = yon * 1.02; const duy = min(.5, .20 * f / max(hz, .2)), adL = duy * hz / f; // duy: ayağın yerde kaldığı pay, adL: o sürede geriye kayması
        for (const [y, o] of [['L', 0], ['R', .5]]) { const p = (D.adim + o) % 1; let z, yk, bu; if (p < duy) { z = adL * (.5 - p / duy); yk = 0; bu = 0; } else { const q = (p - duy) / (1 - duy); z = adL * (-.5 + q * q * (3 - 2 * q)); yk = .10 * sin(PI * q); bu = .75 * sin(PI * q) * (1 - 1.6 * q); } D['z' + y] = z; D['y' + y] = yk; h[y + 'fp'] += bu; h[y + 'fx'] -= .02; }
        const w = D.adim * 2 * PI; D.kosu = 1; h.yy += .022 * abs(sin(w)) - .008; h.gz += .13 * sin(w - .5); h.uz -= .10 * sin(w - .5); h.uy += .16 * sin(w); h.kz -= .05 * sin(w - .9); h.gx += .13; h.kx -= .10; for (const [y, o] of [['L', 0], ['R', PI]]) { h[y + 'az'] += .78 + .22 * sin(w + o); h[y + 'ax'] += -.15 + .75 * sin(w + o); h[y + 'bz'] += .25 * sin(w + o - .7); h[y + 'cz'] += .38 * sin(w + o - 1.5); } h.gulus = 1; h.cene = .38 + .10 * sin(w * 2); h.kamera = (s % 2.4) < 1.0 ? 1 : 0; },
      sevin(s, t) { // hop hop, dön, yüzgeç çırp
        const T = 4.2, q = s % T; h.gulus = 1; h.cene = .62; h.dn = -.12; h.kamera = 1; if (q < 2.0) { const n = Math.floor(q / .62), f = (q % .62) / .62; if (f < .22) { h.ez -= .10; kollar('az', .15); } else bir(1000 + Math.floor(s / T) * 10 + n, () => n < 3 && hopla(2.05)); kollar('az', D.y > .02 ? 1.65 : .7); kollar('cz', .35 * sin(s * 20)); h.mutlu = D.y > .05 ? 1 : 0; h.gz += .08 * (n % 2 ? 1 : -1); }
        else if (q < 2.9) { const p = (q - 2.0) / .9; h.tur = 2 * PI * yum(0, 1, p); kollar('az', 1.05); kollar('bz', .15); kollar('cz', .2 * sin(s * 22)); adimla(s, 4, .035); h.mutlu = 1; }
        else { const p = (q - 2.9) / 1.3, z = zarf(p, .15, .85), a = sin(s * 15); poz('alkis', z); kollar('ay', (.02 + .22 * a) * z); kollar('az', .06 * a * z); h.ez += .03 * a * z; h.uz += .11 * sin(s * 7.5) * z; h.kz -= .12 * sin(s * 7.5 - .4) * z; h.Lfp -= .3 * max(0, sin(s * 7.5)) * z; h.Rfp -= .3 * max(0, -sin(s * 7.5)) * z; } },
      /* --- orkestra --- */
      cal(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b), vu = Math.exp(-CL.s * 8) * CL.guc; h.dn = -.14; h.gulus = 1; h.cene = .10 + .42 * vu; h.ez += -.055 * vu + .012 * k; h.kx += .08 * vu; h.uz += .035 * sa; h.kz -= .05 * sin(b * PI - .5); h.kamera = b % 8 > 3 ? 1 : 0; h.mutlu = b % 16 > 12.5 && b % 16 < 15 ? 1 : 0; h.bo += .035 * k - .01; h.kx += .10 * k; h.ky += (CL.el === 'L' ? .10 : -.10) * vu; h.gz += .04 * sa; h.kz += .06 * sa; h.Lfp -= .32 * k; h.yanak = .25 * vu; },
      dans(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b), q = b % 16; h.dn = -.10; h.gulus = 1; h.kamera = 1; h.cene = .38; h.mutlu = q > 4 && q < 8 ? 1 : 0; h.gz += .07 * sa; h.uz -= .10 * sa; h.kz += .10 * sin(b * PI - .5); h.ez -= .035 * k; h.Lfy += .030 * max(0, sa); h.Rfy += .030 * max(0, -sa); kollar('az', .55 + .30 * sa); if (q > 13 && q < 15) h.tur = 2 * PI * yum(13, 15, q); h.bo += .03 * k; h.gz += .05 * sa; h.kz += .10 * sa; bir(4000 + Math.floor(b / 4), () => hopla(1.35)); },
      dinle(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b); h.dn = -.08; h.gulus = .9; h.kz += .15 + .05 * sa; h.kx += .06 * k; h.uz += .03 * sa; h.gz += .02 * sa; h.ez += .012 * k; h.saskin = s < .5 ? .5 : 0; h.mutlu = b % 12 > 8 && b % 12 < 11 ? 1 : 0; },
      hazir(s, t) { h.dn = -.10; h.gulus = 1; h.ez += .03 + .010 * sin(t * 5); h.kx -= .07; h.saskin = .3; h.cene = .28; h.kamera = 1; bir(2000, () => hopla(.9)); },
      uyu(s, t) { const n = sin(t * 1.7 + D.faz); h.dn = -.2; h.goz = 1; h.gulus = .5; h.kx += .30 + .03 * n; h.kz += .17; h.gx += .05; h.ez += .030 * n - .03; h.cene = .07 + .07 * n; },
      selam(s, t) { DUR.bekle(s, t); if (!D.is) { D.is = 'selam'; D.isS = D.isN = 0; } }
    };
    let dtS = 0;
    function isler() { // sıradaki şaka
      if (!D.is) { if ((D.ara -= dtS) > 0) return; const L = CL.acik ? ['ayak'] : SIRA[D.ad === 'mahsur' ? 'mahsur' : 'bekle']; D.is = L[sn++ % L.length]; D.isS = 0; D.isN = 0; D.sag = (sn >> 1) & 1; D.ara = 1.1 + MV.rnd() * 1.9; }
      const I = IS[D.is], p = (D.isS += dtS) / I.L; if (p >= 1) { D.is = null; return; } I.f(p, D.isS, zarf(p, .16, .82));
    }
    function durum(ad, veri) {
      if (!DUR[ad]) ad = 'bekle'; D.veri = veri || {}; if (ad === 'cal' && !CL.acik) CL.tak(); if (ad === 'cal' && D.veri.vurus !== undefined) CL.vurus(D.veri); if (ad === D.ad) return; const eski = D.ad; if (eski === 'in' || eski === 'dus') if (!(ad === 'in' || ad === 'dus')) { S.ez.v -= 2.4; S.yy.x = 0; } // yumuşacık konar
      D.ad = ad; D.s = 0; D.is = null; D.isN = 0; D.ara = .8 + MV.rnd() * .8; if (ad === 'mahsur') { D.kolb = -.06; D.kuc = .92; } if (ad === 'dus') S.ez.v += 1.5; if (ad === 'kos') D.ox = null;
    }
    /* çalgı: kollar her şeyden sonra çalgıya uzanır */
    const gM = new THREE.Vector3(); for (let b = B.gogus; b && P0[b.name]; b = b.parent) gM.add(P0[b.name]); const CL = MV.calgi.sahip({ B, P0, kok: gM, ad: 'davul', tut: [.040, -.088, .002], pol: [.95, -.35, -.35], yer: [0, .222, .385, .34, 0, 0, .98] });
    function guncelle(dt, t) { guncelle0(dt, t); dt = min(dt, .05); CL.guncelle(dt, t === undefined ? MV.zaman.t : t, D.ad === 'sevin' ? 'kaldir' : D.ad === 'cal' || D.ad === 'hazir' || D.ad === 'dans' ? 'cal' : 'dinlen', 1); }
    function guncelle0(dt, t) {
      dt = min(dt, .05); if (t === undefined) t = MV.zaman.t; dtS = dt; D.s += dt; for (const k in S) h[k] = 0; h.kolb = h.goz = h.ac = h.mutlu = h.tur = h.dongu = h.kamera = h.gzx = h.gzy = 0; D.kosu = 0;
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
      mi[md.gulus] = kis(X('gulus'), 0, 1.15); mi[md.saskin] = kis(X('saskin'), 0, 1.1); mi[md.yanak] = kis(X('yanak'), -.1, 1.1);
      /* kemikler */
      const hv = kis(X('hava'), 0, 1); B.kok.position.y = D.y / BOY * 1; ic.rotation.set(0, X('dn') + h.tur, 0); D.kuc = MV.yak(D.kuc === undefined ? 1 : D.kuc, D.ad === 'mahsur' ? .92 : 1, 8, dt); ic.scale.setScalar(BOY * D.kuc); ic.position.y = .47 * BOY * (1 - D.kuc); B.kok.rotation.z = 0; B.kok.position.x = 0;
      if (h.dongu) { const c = .48, a = h.dongu; B.kok.rotation.z = a; B.kok.position.x = sin(a) * c; B.kok.position.y = c - cos(a) * c; }
      const G = B.govde; G.position.copy(P0.govde); G.position.y += X('yy') + ez * .17 - .0; G.rotation.set(X('gx'), X('gy'), X('gz')); G.scale.set(1 - ez * .55, 1 + ez, 1 - ez * .55); G.updateMatrix();
      B.gogus.rotation.set(X('ux'), X('uy'), X('uz')); B.boyun.position.copy(P0.boyun); B.boyun.position.y -= X('bo'); B.boyun.position.z -= max(0, D.kolb) * .30; B.boyun.rotation.set(X('kx') * .3, X('ky') * .35, X('kz') * .35); B.kafa.rotation.set(X('kx') * .7, X('ky') * .65, X('kz') * .65); { const s = 1 / G.scale.y, r = 1 / G.scale.x; B.kafa.scale.set(BAS * (1 + (r - 1) * .6), BAS * (1 + (s - 1) * .6), BAS * (1 + (r - 1) * .6)); }
      const ac = kis(X('cene'), 0, 1.25); B.cene.rotation.x = ac * .20; B.cene.position.copy(P0.cene); B.cene.position.y -= ac * .012; uD.uAg.value.set(ac < .04 ? 0 : ac, kis(X('gulus'), 0, 1.1), kis(X('saskin') * 1.1 - .1, 0, 1));
      for (const y of ['L', 'R']) { const a = y === 'L' ? 1 : -1; B['kol_' + y].rotation.set(X(y + 'ax'), a * X(y + 'ay'), a * X(y + 'az')); B['kol_' + y].scale.setScalar(.88 + D.kolb); B['kol_alt_' + y].rotation.set(X(y + 'bx'), a * X(y + 'by'), a * X(y + 'bz')); B['el_' + y].rotation.set(X(y + 'cx'), a * X(y + 'cy'), a * X(y + 'cz')); 
        /* ayak: yerdeyken kok uzayında sabit, havadayken gövdeyi izler */
        const p = P0['ayak_' + y], pa = P0['bacak_alt_' + y], pb = P0['bacak_' + y]; v0.copy(pb).add(pa).add(p); v1.copy(v0).add(P0.govde); v1.x += a * X(y + 'fx'); v1.y += X(y + 'fy'); v1.z += X(y + 'fz'); if (D.kosu) { const dy = S.dn.x; v1.x += D.yon * cos(dy) * D['z' + y]; v1.z += D.yon * sin(dy) * D['z' + y]; v1.y += D['y' + y]; }
        m0.copy(G.matrix).invert(); v1.applyMatrix4(m0); if (hv > 0) { v1.x += (v0.x + a * X(y + 'fx') - v1.x) * hv; v1.y += (v0.y + X(y + 'fy') - .012 - v1.y) * hv; v1.z += (v0.z + X(y + 'fz') - v1.z) * hv; }
        v1.sub(v0); B['bacak_alt_' + y].position.copy(pa).addScaledVector(v1, .5); B['ayak_' + y].position.copy(p).addScaledVector(v1, .5); q0.setFromEuler(e0.set(X(y + 'fp'), 0, 0)); q1.copy(G.quaternion).invert().slerp(q0.identity(), hv); q0.setFromEuler(e0); B['ayak_' + y].quaternion.copy(q1).multiply(q0); B['ayak_' + y].scale.set(1 / G.scale.x, 1 / G.scale.y, 1 / G.scale.z); }
      /* gecikmeli kabuk ve kuyruk */
      const ivme = kis((D.vy + vy) * .05, -.25, .25); yay(D.ka, S.ez.x * .5 - ivme * .2, 4.2, .22, dt); yay(D.kz, -S.uz.x * .5 - S.gz.x * .3, 3.6, .25, dt); B.kabuk.position.copy(P0.kabuk); B.kabuk.position.y += kis(D.ka.x, -.03, .03); B.kabuk.rotation.set(kis(D.ka.x * .9, -.06, .06), 0, kis(D.kz.x * .35, -.07, .07));
      const neşe = .25 + .75 * X('gulus'), sal = sin(t * (D.ad === 'bekle' ? 7 : 11)) * .42 * neşe; yay(D.t1, sal, 5, .5, dt); yay(D.t2, D.t1.x * 1.3, 4, .35, dt); B.kuyruk1.rotation.set(-.1 - ivme, D.t1.x, 0); B.kuyruk2.rotation.set(-.15 - ivme, D.t2.x, 0);
    }
    const elv = new THREE.Vector3(-(.370 - P0Top('el').x), .170 - P0Top('el').y, .088 - P0Top('el').z);
    function P0Top(k) { const v = new THREE.Vector3(); for (let n = k + '_L', b = B[n]; b && P0[b.name]; b = b.parent) v.add(P0[b.name]); return v; }
    const K = { grup, durum, guncelle, calgi: v => CL.tak(v !== false), cal(v) { if (D.ad !== 'cal' && D.ad !== 'dans') durum('cal', {}); CL.cal(v); }, ritim: CL.ritim, CL, boy: 1.02 * BOY, merkez: .47 * BOY, bak(x, y) { if (x === null || x === undefined) D.bak = null; else { D.bak = D.bak || { x: 0, y: 0 }; D.bak.x = x; D.bak.y = y; } }, el(v) { grup.updateWorldMatrix(true, true); return B.el_R.localToWorld((v || new THREE.Vector3()).copy(elv)); },
      is(ad) { if (IS[ad]) { D.is = ad; D.isS = D.isN = 0; } }, golge: { x: 0, z: 0 }, get suAn() { return D.is || D.ad; }, D, birak() { grup.removeFromParent(); for (const m of [ag.goz.material, ag.deri.material, cz.material]) { const i = MV.boyalar.indexOf(m); if (i >= 0) MV.boyalar.splice(i, 1); m.dispose(); } ag.deri.skeleton.dispose(); } };
    guncelle(0, MV.zaman.t); return K;
  }
  MV.kar_kaplumbaga = { yap, isler: ['cee', 'esne', 'kabuk', 'yuzus', 'selam', 'ayak', 'cam', 'takla'] };
})();
