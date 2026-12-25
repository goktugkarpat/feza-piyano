/* Penguen yavrusu: paytak, şakacı, soğuğu seven ama hep hapşıran atkılı tombul. Kar dünyasının arkadaşı. Model: model/penguen.js (uretim/penguen). Sahibi: penguen ajanı.
   const K = await MV.kar_penguen.yap() → { grup, durum(ad, veri), guncelle(dt, t), bak(x, y) | bak(null), el(v), boy, merkez, birak() }
   grup başlangıcı AYAK hizası; gövde ortası y = merkez. Dönüş/ölçek verme, yalnız konum ver.
   Durumlar: bekle · mahsur · dus · in · kos {yon:-1|1, hiz} (birkaç paytak adım, sonra göbeğinin üstünde kayar) · sevin · selam. el(v): şemsiyeyi tutan kanadın ucu.
   ORKESTRA (piyano oyunu, sahibi: orkestraci): K.calgi(true|false) çalgısını takar · K.cal(v) bir vuruş, sesin tam anında (v={guc,el:'L'|'R',sure,tus 0..1}) · K.ritim(beat, bpm) her kare (yoksa kendi sayar)
     yeni durumlar: cal (veri.vurus verilirse vurur) · dans · dinle (bak(x,y) ile döner) · hazir · uyu. Yeni durumda da dışarıdan yalnız konum (ve istersen ölçek) ver. */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, kis = MV.kis, yum = MV.yum, BOY = 1.36;
  const zarf = (p, a, b) => yum(0, a, p) * (1 - yum(b, 1, p));
  function yay(s, h, f, z, dt) { if (dt <= 0) return s.x; const w = 2 * PI * f, k = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = cos(k * dt), q = sin(k * dt) / k, x = s.x - h, v = s.v; s.x = h + e * (x * c + (v + z * w * x) * q); s.v = e * (v * c - (z * w * v + w * w * x) * q); return s.x; }
  /* kanal: [ad, sıklık, sönüm]. a: omuz, b: kanat ortası, c: kanat ucu; z yukarı kaldırma, x öne(-), y burma. Sağ kanat aynı işaretle aynalanır. f: ayak (x yana, y yukarı, z öne, p burun aşağı +). yat: yüzükoyun yatma */
  const KA = [['yy', 5, .5], ['ez', 5, .32], ['gx', 3.2, .6], ['gy', 3, .65], ['gz', 3.2, .5], ['ux', 3.4, .55], ['uy', 3, .6], ['uz', 3.2, .5], ['kx', 3.6, .6], ['ky', 3, .7], ['kz', 3, .55], ['dn', 2.4, .8], ['yat', 2.6, .72], ['cene', 7, .6], ['gulus', 6, .8], ['saskin', 7, .8], ['yanak', 6, .5], ['hava', 9, .9]];
  for (const y of 'LR') { for (const k of ['ax', 'ay', 'az']) KA.push([y + k, 3.8, .5]); for (const k of ['bx', 'by', 'bz']) KA.push([y + k, 3.3, .42]); for (const k of ['cx', 'cy', 'cz']) KA.push([y + k, 3, .34]); for (const k of ['fx', 'fy', 'fz', 'fp']) KA.push([y + k, 11, .8]); }
  const GOZ = `
    vec2 q=vU; float ya=q.x>0.?1.:-1.; q.x-=2.*ya; vec2 q0=q; vec2 b=uBak; b.x-=ya*.16; float bl=length(b); b*=min(1.,.40/max(bl,1e-4));
    c=mix(R(255.,254.,250.),R(192.,206.,244.),smoothstep(.34,1.,q.y)*.75);
    vec2 d=(q-b)*vec2(1.,1.05); float r=length(d), ir=.735*uIri.x;
    vec3 iris=mix(R(58.,24.,58.),R(196.,96.,60.),smoothstep(.20,-.62,d.y)); iris=mix(iris,R(255.,170.,92.),smoothstep(.60,.05,length(d-vec2(0.,-.50)))*.80);
    c=mix(iris,c,ks(ir,r)); c=mix(c,R(43.,21.,64.),ks(ir-.06,r)*(1.-ks(ir+.025,r))); c=mix(R(32.,14.,46.),c,ks(.50*uIri.y,r));
    vec2 h=q-b*.75; c=mix(vec3(1.),c,ks(1.,length((h-vec2(-.225,.30))/vec2(.205,.225)))); c=mix(vec3(1.),c,ks(.105,length(h-vec2(.235,-.24)))); c=mix(vec3(1.),c,1.-(1.-ks(.05,length(h-vec2(.03,-.47))))*.8);
    duz=.88;
    /* kapaklar göz yüzeyine çizilir: uGz = (üstten kapanma, alttan gülen kapanma). Yarım hâl bıkkın değil, gülümser */
    { vec2 gz=uGz; float xx=q0.x*q0.x, ka=mix(-.38,.46,smoothstep(.45,1.,gz.x)), kb=mix(-.30,.66,gz.y), yu=mix(1.45,-.40,gz.x)+ka*xx, yl=mix(-1.45,.26,gz.y)-kb*xx, su=step(.5,gz.y);
      float ort=mix(yu,yl,su), tam=smoothstep(.62,.93,max(gz.x,gz.y)); yu=mix(yu,mix(1.45,ort,tam),su); yl=mix(mix(yl,ort,tam*step(.3,gz.x)),yl,su);
      float kp=max(max(ks(yu,q0.y),1.-ks(yl,q0.y)),step(.97,tam)), d=mix(mix(9.,abs(q0.y-yu)/sqrt(1.+4.*ka*ka*xx),step(.02,gz.x)),abs(q0.y-yl)/sqrt(1.+4.*kb*kb*xx),step(.02,gz.y)*step(gz.x,.3));
      float ku=mix(1.,smoothstep(1.0,.35,abs(q0.x)),tam)*.085*smoothstep(.14,.30,max(gz.x,gz.y))+.004, cz=1.-ks(ku,d); c=mix(c,R(252.,251.,253.),kp); duz=mix(duz,mix(.5,.92,tam),kp); c=mix(c,R(43.,21.,64.),cz); duz=max(duz,cz); }`;
  /* göz çevresi, gaga köşesindeki gülümseme ve açık ağzın dibi yüzeye çizilir (her boyda keskin). uAg = (açıklık, gülüş, göz kapalılığı) */
  const DERI = `
    vec3 Q=vP-vec3(0.,.700,.020); Q.x=abs(Q.x); if(Q.z>.04&&vP.y>.54){
      vec3 e=Q-vec3(.110,.046,.160), gy=normalize(vec3(.36,.05,.93)), gx=normalize(cross(vec3(0.,1.,0.),gy)), gu=cross(gy,gx); vec3 G=vec3(dot(e,gx)/.070,dot(e,gu)/.090,dot(e,gy)/.060); float ge=length(G);
      float kal=1.055+.085*smoothstep(-.1,.95,G.y); if(ge<1.6) { float m=(1.-ks(kal,ge))*(1.-uAg.z); c=mix(c,R(43.,21.,64.),m); duz=max(duz,m); }
      float yd=Q.y+.093-4.6*Q.x*Q.x, sx=1.-.28*uAg.w; vec2 gu2=vec2(Q.x/(.0975*sx),(Q.y+.080)/.0575), ga2=vec2(Q.x/(.0885*sx),(Q.y+.090+.014*uAg.x)/(.0595+.010*uAg.x-.036*uKg));
      if(Q.z<.262){ float m=max((1.-ks(1.,length(gu2)))*step(-.006,yd),(1.-ks(1.,length(ga2)))*step(yd,0.)); if(vNo.z>.2||Q.z<.235) c=mix(c,R(43.,21.,64.),m*step(.25,c.b)); }
      if(Q.x<.074*(1.-.28*uAg.w)&&Q.z<.262&&yd<.012&&yd>-.008-.028*uAg.x) c=mix(c,R(96.,28.,72.),(1.-step(.22,c.r-c.b)));
      float x=Q.x-.083, L=.006+.014*uAg.y, t=clamp(x,0.,L), yy=-.0625+uAg.y*.008+t*t*uAg.y*26.; float s=length(vec2(x-t,Q.y-yy)); if(Q.z<.24&&x>-.02) c=mix(c,R(43.,21.,64.),(1.-ks(.0052,s))*smoothstep(.45,.70,uAg.y));
    }`;
  const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), m0 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), e0 = new THREE.Euler();
  let kalip = null;                                                  // model bir kez açılır; geometri, doku ve malzemeler paylaşılır
  function kalipAl() { return kalip || (kalip = MV.modelYukle('penguen')); }
  function deriKopya(kok) { // iskeletli ağı kopyala (kemikler kopyada yeniden bağlanır)
    const y = kok.clone(true), ada = {}; y.traverse(o => { ada[o.name] = o; }); const asil = []; kok.traverse(o => { if (o.isSkinnedMesh) asil.push(o); });
    asil.forEach(o => { const k = ada[o.name]; k.bind(new THREE.Skeleton(o.skeleton.bones.map(b => ada[b.name]), o.skeleton.boneInverses.map(m => m.clone())), o.bindMatrix.clone()); }); return y;
  }
  async function yap() {
    const gl = await kalipAl(); if (!gl) throw new Error('penguen modeli yok'); await MV.nefes();
    const kok = deriKopya(gl.scene), B = {}, P0 = {}, ag = {}, grup = new THREE.Group(), ic = new THREE.Group(); kok.traverse(o => { if (o.isMesh) ag[o.name.replace(/_ag$/, '')] = o; else if (o.name) { B[o.name] = o; P0[o.name] = o.position.clone(); } });
    const O = gl.ortak || (gl.ortak = { kapak: MV.boya({ isl: 0, yum: .2, desen: 'c=mix(R(252.,250.,247.),R(236.,232.,255.),.12); c=mix(c,R(43.,21.,64.),ks(.88,vU.y)*step(vU.x,.5)); duz=ks(.88,vU.y);' }) });
    const u = { uBak: { value: new THREE.Vector2() }, uIri: { value: new THREE.Vector2(1, 1) }, uGz: { value: new THREE.Vector2() } }, uD = { uKg: { value: 0 }, uAg: { value: new THREE.Vector4(0, 1, 0, 0) } };
    ag.deri.material = MV.boya({ map: ag.deri.material.map, isl: .03, yum: .11, desen: DERI, u: uD }); ag.goz.material = MV.boya({ isl: 0, yum: .3, desen: GOZ, u }); ag.kapak.material = O.kapak; for (const k in ag) ag[k].frustumCulled = false;
    const ge = ag.deri.geometry; if (!ge.attributes.dn) { MV.yumusakN(ge); const kd = ge.attributes._kd, dn = ge.attributes.dn, ck = new Float32Array(dn.count); for (let i = 0; i < dn.count; i++) { const k0 = kd.getX(i), k = k0 < .25 ? k0 * 2.8 : k0; dn.setXYZ(i, dn.getX(i) * k, dn.getY(i) * k, dn.getZ(i) * k); const x = ge.attributes.position.getX(i), y = ge.attributes.position.getY(i) - .7, z = ge.attributes.position.getZ(i) - .02; if (k0 < .2 && (y > -.108 + 4.6 * x * x || (x / .066) ** 2 + ((y + .076) / .038) ** 2 + ((z - .232) / .058) ** 2 < 1.12)) dn.setXYZ(i, dn.getX(i) * .02, dn.getY(i) * .02, dn.getZ(i) * .02); ck[i] = k0 < .25 ? -.45 : k0 < .4 ? -.28 : 0; } ge.setAttribute('ck', new THREE.BufferAttribute(ck, 1)); } // küçük parçada (gaga, atkı ucu, ayak) çizgi ince ve yüzeye yakın
    const cz = MV.konturEkle(ag.deri, 1.8, { geri: .05 }); cz.frustumCulled = false;
    ic.add(kok); ic.scale.setScalar(BOY); grup.add(ic); grup.name = 'penguen';
    ag.kapak.visible = false; /* kapaklar artık göz boyasında */ const S = {}, h = {}; KA.forEach(([k]) => { S[k] = { x: 0, v: 0 }; }); const md = ag.deri.morphTargetDictionary, mi = ag.deri.morphTargetInfluences, kd = ag.kapak.morphTargetDictionary, ki = ag.kapak.morphTargetInfluences, sy = () => ({ x: 0, v: 0 });
    const D = { ad: 'bekle', s: 0, veri: {}, is: null, isS: 0, isN: 0, ara: 1.2 + MV.rnd(), faz: MV.rnd() * 6, adim: 0, yon: -1, y: 0, vy: 0, kirpT: 1 + MV.rnd() * 2, kirpS: 9, kirp: 0, alt: 0, bak: null, gx: 0, gy: 0, ox: null, oy: 0, vx: 0, sag: 0, kay: 0, a1: sy(), a2: sy(), a3: sy(), s1: sy(), s2: sy(), s3: sy(), b1: sy(), b2: sy(), t1: sy(), t2: sy(), ku: sy(), kuy: sy(), pvy: 0, pvx: 0 };
    const kollar = (k, v) => { h['L' + k] += v; h['R' + k] += v; }, bir = (n, f) => { if (D.isN < n) { D.isN = n; f(); } };
    const hopla = v => { if (D.y <= 0 && D.vy <= 0) { D.vy = v; D.y = 1e-4; S.ez.v += 2.2; } };
    const INIK = .46; // model kanadı açık durur; inik duruş bu kadar aşağıda
    /* hazır kanat duruşları (uretim/penguen/t.py ters kinematikle buldu): ax ay az bx by bz cx cy cz */
    const DUZ = { alkis: [-0.41, -1.22, 0.21, -0.6, -0.43, -0.28, -0.15, -0.12, -0.03], gobek: [-0.93, -0.45, -0.52, -0.25, 0.4, -0.58, 0.03, 0.63, -0.13], gaga: [-0.5, -1.35, 0.4, -0.57, -0.23, 0.03, -0.38, -0.08, 0.25], cam: [-0.21, -0.95, 0.64, 0.24, -0.22, 0.47, 0.5, 0.06, 0.36] }, DA = ['ax', 'ay', 'az', 'bx', 'by', 'bz', 'cx', 'cy', 'cz'];
    const poz = (ad, a, y) => { for (let i = 0; i < 9; i++) { const v = (DUZ[ad][i] + (i === 2 ? INIK : 0)) * a; if (y !== 'R') h['L' + DA[i]] += v; if (y !== 'L') h['R' + DA[i]] += v; } };
    function elSalla(sag, s, z) { const y = sag ? 'R' : 'L', o = sag ? 'L' : 'R', w = s * 11.5; h[y + 'az'] += (1.72 + .16 * sin(w)) * z; h[y + 'ax'] -= .16 * z; h[y + 'bz'] += (.12 + .30 * sin(w - .5)) * z; h[y + 'cz'] += .36 * sin(w - 1.2) * z; h[o + 'az'] += .22 * z; h.uz += (sag ? .08 : -.08) * z; h.kz += (sag ? -.12 : .12) * z; }
    function adimla(s, hz, k, z = 1) { const w = s * hz * 2 * PI; h.Lfy += k * max(0, sin(w)) * z; h.Rfy += k * max(0, -sin(w)) * z; h.gz += -.13 * sin(w) * z; h.uz += .05 * sin(w) * z; h.kz += .10 * sin(w - .5) * z; } // ağırlık basan ayağa geçer

    /* ---------- küçük işler: f(p 0..1, s saniye, z zarf) ---------- */
    const IS = {
      hapsu: { L: 3.0, f(p, s) { // gagası kaşınır… ha… ha… hapşu! geriye seker
        const a = yum(0, .10, p) * (1 - yum(.52, .56, p)), n = max(0, sin(p * 6 * PI)) * a; if (p < .54) { h.kx -= (.16 + .34 * p / .54 + .10 * n) * a; h.ux -= .10 * a; h.ez += (.03 + .05 * p) * a; h.cene = max(h.cene, (.18 + .55 * n) * a); h.saskin = .8 * a; h.goz = p > .30 ? 1 : .35 * a; h.gulus = .2; kollar('az', .35 * a + .2 * n); }
        else if (p < .72) { const q = zarf((p - .54) / .18, .12, .5); bir(1, () => { S.ez.v -= 2.6; S.kx.v += 5; S.gx.v += 3; if (!havada()) hopla(.95); }); h.kx += .28 * q; h.gx += .18 * q; h.goz = 1; h.cene = max(h.cene, .7 * q); kollar('az', .9 * q); kollar('ax', .7 * q); }
        else { const q = zarf((p - .72) / .28, .2, .75); poz('gaga', q, 'R'); h.gulus = 1; h.kamera = 1; h.yanak = .6 * q; h.kz += .10 * sin(s * 9) * q; h.mutlu = q > .5 ? 1 : 0; } } },
      kartane: { L: 3.8, f(p, s) { // havadan inen kar tanesini gagasıyla kapar
        const a = zarf(min(1, p / .62), .18, .97), w = s * 2.6; if (p < .60) { h.kx -= .42 * a; h.kz += .20 * sin(w) * a; h.ky += .30 * sin(w * .7) * a; h.gzy = .9 * a; h.gzx = .7 * sin(w) * a; h.cene = max(h.cene, (.35 + .25 * p) * a); h.ac = a; kollar('az', (.30 + .15 * sin(s * 9)) * a); adimla(s, 1.6, .022, a); h.gulus = .6; }
        else if (p < .70) { bir(1, () => { S.kx.v -= 3; S.ez.v += 1.4; if (!havada()) hopla(1.1); }); h.kx -= .25; h.cene = 0; h.goz = 1; }
        else { const q = zarf((p - .70) / .30, .15, .8); h.yanak = 1.0 * q * (.6 + .4 * sin(s * 13)); h.gulus = 1; h.kamera = 1; h.mutlu = p < .9 ? 1 : 0; poz('gobek', q); h.uz += .07 * sin(s * 7) * q; h.kz -= .08 * sin(s * 7 - .5) * q; } } },
      dans: { L: 4.0, f(p, s, z) { // paytak dans: yan yan sallanır, kanat çırpar, bir tur atar
        const w = s * 2 * PI * 1.7; adimla(s, 1.7, .045, z); kollar('az', .75 * z); h.Laz += .35 * sin(w) * z; h.Raz -= .35 * sin(w) * z; kollar('cz', .25 * sin(w * 2) * z); h.ez += .025 * cos(w * 2) * z; h.gulus = 1; h.cene = max(h.cene, .30 * z); h.mutlu = p > .55 && p < .85 ? 1 : 0; h.tur = 2 * PI * yum(.56, .82, p); h.kamera = 1; } },
      silkin: { L: 2.3, f(p, s) { // tüylerini kabartıp silkinir, atkısı savrulur
        const a = zarf(min(1, p / .30), .5, .99), b = p > .28 ? zarf((p - .28) / .55, .10, .6) : 0; h.ez -= .10 * a * (1 - b); h.goz = p < .8 && p > .1 ? 1 : 0; const w = s * 30; h.uy += .38 * sin(w) * b; h.ky += .32 * sin(w - 1.1) * b; h.kz += .10 * sin(w - .5) * b; h.ez += .06 * b; D.savur = 1.2 * sin(w * .5) * b; kollar('az', .55 * b); h.Lcz += .3 * sin(w) * b; h.Rcz -= .3 * sin(w) * b; h.yanak = .4 * b; if (p > .8) { h.gulus = 1; h.kamera = 1; h.cene = max(h.cene, .4); } } },
      kay: { L: 4.2, f(p, s) { // göbeğinin üstüne yatıp topaç gibi döner
        const a = yum(.07, .20, p) * (1 - yum(.76, .88, p)); if (p < .08) { h.ez -= .10; kollar('az', .8); h.gulus = 1; } else { bir(1, () => hopla(1.15)); h.yat = a; h.tur = 4 * PI * yum(.20, .74, p); kollar('az', (1.0 + .25 * sin(s * 10)) * a); kollar('ax', .3 * a); h.Lfp += .5 * sin(s * 13) * a; h.Rfp -= .5 * sin(s * 13) * a; h.gulus = 1; h.cene = max(h.cene, .55 * a); h.mutlu = p > .3 && p < .7 ? 1 : 0; if (p > .86) { h.kamera = 1; bir(2, () => { S.ez.v += 1.2; }); } } } },
      selam: { L: 2.4, f(p, s, z) { elSalla(D.sag, s, z); h.kamera = 1; h.gulus = 1; h.cene = max(h.cene, .5 * z); } },
      gobek: { L: 2.6, f(p, s, z) { // göbeğini pat pat eder
        poz('gobek', z); const w = s * 15; h.Lax -= .10 * max(0, sin(w)) * z; h.Rax -= .10 * max(0, -sin(w)) * z; h.Laz += .16 * max(0, sin(w)) * z; h.Raz += .16 * max(0, -sin(w)) * z; h.ez += .022 * sin(w * 2) * z; h.gulus = 1; h.kx += .10 * z; h.gzy = -.5 * z; if (p > .5) { h.kamera = 1; h.mutlu = p < .85 ? 1 : 0; } } },
      cam: { L: 3.2, f(p, s, z) { // baloncuğa yaslanıp dışarı bakar
        h.gx += .16 * z; h.kx -= .06 * z; poz('cam', z); h.yanak = .9 * z; h.kamera = 1; h.gzx = .6 * sin(s * 2.6) * z; h.gulus = .9; h.kz += .10 * sin(s * 2.6 - .5) * z; h.ac = .6 * z; } },
      takla: { L: 3.0, f(p, s) { const q = yum(.12, .86, p); h.dongu = -2 * PI * q; const c = zarf(p, .15, .85); kollar('az', 1.0 * c); h.cene = max(h.cene, .6 * c); h.gulus = 1; h.mutlu = p > .3 && p < .75 ? 1 : 0; h.Lfy += .02 * c; h.Rfy += .02 * c; h.kamera = 1; } }
    };
    const SIRA = { bekle: ['hapsu', 'dans', 'kartane', 'kay', 'gobek', 'silkin', 'selam'], mahsur: ['selam', 'cam', 'selam', 'takla', 'selam', 'hapsu'] }; let sn = Math.floor(MV.rnd() * 7);
    const havada = () => D.ad === 'mahsur' || D.ad === 'dus' || D.ad === 'in';

    /* ---------- durumlar ---------- */
    const DUR = {
      bekle(s, t) { const n = sin(t * 2.2 + D.faz), w = t * 1.5 + D.faz; h.ez += .013 * n; kollar('az', .10 + .04 * n); h.gz += .035 * sin(w); h.kz -= .05 * sin(w - .5); h.gulus = .8; h.dn = -.26; isler(); },
      mahsur(s, t) { const w = t * 2.5 + D.faz; h.hava = 1; h.yy += .028 * sin(t * 1.7 + D.faz); h.gz += .07 * sin(t * 1.1 + D.faz); for (const [y, f] of [['L', 0], ['R', .7]]) { h[y + 'az'] += .55 + .32 * sin(w + f); h[y + 'bz'] += .16 * sin(w + f - .8); h[y + 'cz'] += .26 * sin(w + f - 1.5); }
        h.Lfz += .025 * sin(w * 1.2); h.Rfz -= .025 * sin(w * 1.2); h.Lfp += .25 + .2 * sin(w * 1.2 - .8); h.Rfp += .25 - .2 * sin(w * 1.2 - .8); h.gulus = .85; h.dn = -.20; isler(); },
      dus(s, t) { const w = s * 21; h.hava = 1; for (const [y, f] of [['L', 0], ['R', .4]]) { h[y + 'az'] += 1.35 + .55 * sin(w + f); h[y + 'bz'] += .28 * sin(w + f - .8); h[y + 'cz'] += .40 * sin(w + f - 1.6); } h.Lfz += .04 * sin(s * 16); h.Rfz -= .04 * sin(s * 16); h.Lfp += .4 * sin(s * 16 - .8); h.Rfp -= .4 * sin(s * 16 - .8); h.saskin = s < .5 ? 1 : .35; h.gulus = s < .5 ? .3 : 1; h.cene = .85; h.ac = 1; h.ez += .05; h.gzy = -.4; h.dn = -.1; },
      in(s, t) { const w = sin(t * 2.2 + D.faz); h.hava = 1; h.gz += .13 * w; h.Raz += 2.08 - .05 * w; h.Rax -= .10; h.Rbz += .18; h.Rcz += .10; h.uz += -.08 - .03 * w; h.kz -= .06 - .07 * sin(t * 2.2 + D.faz - .7); const k = sin(t * 5 + D.faz); h.Lfz += .035 * k; h.Rfz -= .035 * k; h.Lfp += .30 + .25 * k; h.Rfp += .30 - .25 * k; h.gulus = 1; h.cene = .3; h.dn = -.2;
        const p = (s % 3.2) / 1.9; if (p < 1 && s > .4) { const z = zarf(p, .2, .8), a = s * 11.5; h.Laz += (1.25 + .16 * sin(a)) * z; h.Lbz += .30 * sin(a - .5) * z; h.Lcz += .34 * sin(a - 1.2) * z; h.kamera = 1; h.cene = .5; } else { h.Laz += .55 + .2 * k; h.kx += .12; h.gzy = -.6; } },
      kos(s, t, dt) { // birkaç telaşlı paytak adım, hop!, göbeğinin üstünde kayar
        const hz = abs(D.vx) / BOY, yon = D.veri.yon || (abs(D.vx) > .15 ? Math.sign(D.vx) : D.yon); D.yon = yon; h.dn = yon * 1.12; h.gulus = 1; const T1 = .34; D.kay = s > T1 && hz > 1.2 ? 1 : hz < .6 ? 0 : D.kay;
        if (D.kay) { bir(5000, () => hopla(1.5)); h.yat = 1; const f = sin(t * 9); kollar('az', .62 + .10 * f); kollar('ax', .85); kollar('cz', .2 * sin(t * 9 - 1)); h.Lfp += .25 * sin(t * 15); h.Rfp -= .25 * sin(t * 15); h.gz += .05 * sin(t * 6); h.kz += .06 * sin(t * 6 - .6); h.cene = .55; h.mutlu = (s % 1.5) > 1.0 ? 1 : 0; h.kamera = 1; return; }
        const f = kis(hz / .30, 1.9, 5); D.adim += dt * f; const duy = min(.5, .17 * f / max(hz, .2)), adL = duy * hz / f; // duy: ayağın yerde kaldığı pay, adL: o sürede geriye kayması
        for (const [y, o] of [['L', 0], ['R', .5]]) { const p = (D.adim + o) % 1; let z, yk, bu; if (p < duy) { z = adL * (.5 - p / duy); yk = 0; bu = 0; } else { const q = (p - duy) / (1 - duy); z = adL * (-.5 + q * q * (3 - 2 * q)); yk = .07 * sin(PI * q); bu = .6 * sin(PI * q) * (1 - 1.6 * q); } D['z' + y] = z; D['y' + y] = yk; h[y + 'fp'] += bu; }
        const w = D.adim * 2 * PI; D.kosu = 1; h.yy += .020 * abs(sin(w)) - .006; h.gz += .20 * sin(w - .5); h.uz -= .10 * sin(w - .5); h.uy += .14 * sin(w); h.kz -= .10 * sin(w - .9); h.gx += .10; h.kx -= .06; for (const [y, o] of [['L', 0], ['R', PI]]) { h[y + 'az'] += .95 + .25 * sin(w + o); h[y + 'ax'] += .25; h[y + 'cz'] += .30 * sin(w * 2 + o - 1); } h.cene = .42 + .10 * sin(w * 2); h.kamera = 1; },
      sevin(s, t) { // hop hop kanat çırp, dön, alkış
        const T = 4.4, q = s % T; h.gulus = 1; h.cene = .62; h.dn = -.12; h.kamera = 1; if (q < 2.0) { const n = Math.floor(q / .62), f = (q % .62) / .62; if (f < .22) { h.ez -= .11; kollar('az', .25); } else bir(6000 + Math.floor(s / T) * 10 + n, () => n < 3 && hopla(1.95)); kollar('az', D.y > .02 ? 1.45 + .55 * sin(s * 34) : .7); kollar('cz', .3 * sin(s * 34 - 1)); h.mutlu = D.y > .05 ? 1 : 0; h.gz += .09 * (n % 2 ? 1 : -1); }
        else if (q < 3.0) { const p = (q - 2.0); h.tur = 2 * PI * yum(0, 1, p); kollar('az', 1.15); kollar('cz', .25 * sin(s * 22)); adimla(s, 3.2, .04); h.mutlu = 1; }
        else { const p = (q - 3.0) / 1.4, z = zarf(p, .15, .85), a = sin(s * 17); poz('alkis', z); kollar('ay', (.17 + .20 * a) * z); kollar('az', .10 * a * z); h.ez += .025 * a * z; h.uz += .09 * sin(s * 8.5) * z; h.kz -= .12 * sin(s * 8.5 - .4) * z; h.Lfp -= .3 * max(0, sin(s * 8.5)) * z; h.Rfp -= .3 * max(0, -sin(s * 8.5)) * z; } },
      /* --- orkestra --- */
      cal(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b), vu = Math.exp(-CL.s * 8) * CL.guc; h.dn = -.14; h.gulus = 1; h.cene = .10 + .42 * vu; h.ez += -.055 * vu + .012 * k; h.kx += .08 * vu; h.uz += .035 * sa; h.kz -= .05 * sin(b * PI - .5); h.kamera = b % 8 > 3 ? 1 : 0; h.mutlu = b % 16 > 12.5 && b % 16 < 15 ? 1 : 0; h.gz -= .12 * sa; h.uz += .05 * sa; h.Lfy += .035 * max(0, sa); h.Rfy += .035 * max(0, -sa); h.kz += .06 * sa; },
      dans(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b), q = b % 16; h.dn = -.10; h.gulus = 1; h.kamera = 1; h.cene = .38; h.mutlu = q > 4 && q < 8 ? 1 : 0; h.gz += .07 * sa; h.uz -= .10 * sa; h.kz += .10 * sin(b * PI - .5); h.ez -= .035 * k; h.Lfy += .030 * max(0, sa); h.Rfy += .030 * max(0, -sa); kollar('az', .55 + .30 * sa); if (q > 13 && q < 15) h.tur = 2 * PI * yum(13, 15, q); h.gz -= .12 * sa; h.kz += .05 * sa; h.ez += .02 * k; bir(4000 + Math.floor(b / 4), () => hopla(1.2)); },
      dinle(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b); h.dn = -.08; h.gulus = .9; h.kz += .15 + .05 * sa; h.kx += .06 * k; h.uz += .03 * sa; h.gz += .02 * sa; h.ez += .012 * k; h.saskin = s < .5 ? .5 : 0; h.mutlu = b % 12 > 8 && b % 12 < 11 ? 1 : 0; },
      hazir(s, t) { h.dn = -.10; h.gulus = 1; h.ez += .03 + .010 * sin(t * 5); h.kx -= .07; h.saskin = .3; h.cene = .28; h.kamera = 1; bir(2000, () => hopla(.9)); },
      uyu(s, t) { const n = sin(t * 1.7 + D.faz); h.dn = -.2; h.goz = 1; h.gulus = .6; h.kx += .30 + .03 * n; h.kz += .17; h.gx += .05; h.ez += .030 * n - .03; h.cene = .07 + .07 * n; },
      selam(s, t) { DUR.bekle(s, t); if (!D.is) { D.is = 'selam'; D.isS = D.isN = 0; } }
    };
    let dtS = 0;
    function isler() { // sıradaki şaka
      if (!D.is) { if ((D.ara -= dtS) > 0) return; const L = CL.acik ? ['silkin', 'kartane'] : SIRA[D.ad === 'mahsur' ? 'mahsur' : 'bekle']; D.is = L[sn++ % L.length]; D.isS = 0; D.isN = 0; D.sag = (sn >> 1) & 1; D.ara = 1.1 + MV.rnd() * 1.9; }
      const I = IS[D.is], p = (D.isS += dtS) / I.L; if (p >= 1) { D.is = null; return; } I.f(p, D.isS, zarf(p, .16, .82));
    }
    function durum(ad, veri) {
      if (!DUR[ad]) ad = 'bekle'; D.veri = veri || {}; if (ad === 'cal' && !CL.acik) CL.tak(); if (ad === 'cal' && D.veri.vurus !== undefined) CL.vurus(D.veri); if (ad === D.ad) return; const eski = D.ad; if ((eski === 'in' || eski === 'dus') && !(ad === 'in' || ad === 'dus')) { S.ez.v -= 2.4; S.yy.x = 0; } // yumuşacık konar
      if (eski === 'kos' && D.kay) hopla(1.3); D.ad = ad; D.s = 0; D.is = null; D.isN = 0; D.kay = 0; D.ara = .8 + MV.rnd() * .8; if (ad === 'dus') S.ez.v += 1.5; if (ad === 'kos') D.ox = null;
    }
    const eA = [.50, .86].map(a => [new THREE.Vector3(cos(a), 0, -sin(a)), new THREE.Vector3(sin(a), 0, cos(a))]); // atkı uçlarının ekseni: [dışa açılma ekseni, yana sallanma ekseni]
    function atkiKoy(b, e, dis, yan) { q0.setFromAxisAngle(e[0], -dis); q1.setFromAxisAngle(e[1], yan); b.quaternion.copy(q1).multiply(q0); }
    /* çalgı: kollar her şeyden sonra çalgıya uzanır */
    const gM = new THREE.Vector3(); for (let b = B.gogus; b && P0[b.name]; b = b.parent) gM.add(P0[b.name]); const CL = MV.calgi.sahip({ B, P0, kok: gM, ad: 'cingirak', tut: [.046, -.085, .002], pol: [.8, -.5, -.3], yer: [0, 0, 0, 0, 0, 0, 1], ayar: C => { C.yer = [.385, .470, .165]; } });
    function guncelle(dt, t) { guncelle0(dt, t); dt = min(dt, .05); CL.guncelle(dt, t === undefined ? MV.zaman.t : t, D.ad === 'sevin' ? 'kaldir' : D.ad === 'cal' || D.ad === 'hazir' || D.ad === 'dans' ? 'cal' : 'dinlen', 1); }
    function guncelle0(dt, t) {
      dt = min(dt, .05); if (t === undefined) t = MV.zaman.t; dtS = dt; D.s += dt; for (const k in S) h[k] = 0; h.goz = h.ac = h.mutlu = h.tur = h.dongu = h.kamera = h.gzx = h.gzy = 0; D.kosu = 0; D.savur = 0;
      grup.getWorldPosition(v0); if (D.ox !== null && dt > 0) D.vx += ((v0.x - D.ox) / dt - D.vx) * min(1, dt * 14); else D.vx = 0; const vy = D.ox !== null && dt > 0 ? (v0.y - D.oy) / dt : 0; D.ox = v0.x; D.oy = v0.y;
      DUR[D.ad](D.s, t, dt); if (h.yat > 0) { h.hava = 1; h.kx -= .95 * h.yat; h.Lfp += 1.0 * h.yat; h.Rfp += 1.0 * h.yat; }
      if (D.y > 0 || D.vy > 0) { D.vy -= 9.5 * dt; D.y += D.vy * dt; if (D.y <= 0) { S.ez.v -= min(3, abs(D.vy) * 1.25); D.y = 0; D.vy = 0; } } if (D.y > .015) { h.Lfp += .4; h.Rfp += .4; }
      /* bakış: hedef ya da kamera */
      let gx = h.gzx, gy = h.gzy; if (D.bak && !h.kamera) { v1.set(D.bak.x - v0.x, D.bak.y - v0.y - .95, 2.6); const L = v1.length(), yw = Math.atan2(v1.x, v1.z), ph = Math.asin(v1.y / L), a = kis(yw - S.dn.x, -1.25, 1.25); h.ky += a * .58; h.kx -= ph * .5; gx += a * .55; gy += ph * .9; }
      else { const a = kis(-S.dn.x, -1.1, 1.1) * (1 - .55 * kis(h.yat, 0, 1)); h.ky += a * (h.kamera ? .68 : .35); gx += a * (h.kamera ? .25 : .5); if (!h.kamera && D.ad !== 'dus') gx += .28 * sin(Math.floor(t * .55 + D.faz) * 2.4); }
      D.gx = MV.yak(D.gx, kis(gx, -1, 1), 13, dt); D.gy = MV.yak(D.gy, kis(gy, -1, 1), 13, dt); u.uBak.value.set(D.gx * .32, D.gy * .28);
      for (let i = 0; i < KA.length; i++) { const k = KA[i]; yay(S[k[0]], h[k[0]], k[1], k[2], dt); }
      const X = k => S[k].x, ez = kis(X('ez'), -.24, .24);
      /* göz kapakları */
      D.kirpS += dt; if ((D.kirpT -= dt) < 0) { D.kirpT = 1.6 + MV.rnd() * 3.2; D.kirpS = MV.rnd() < .2 ? -.22 : 0; } const kp = D.kirpS < .22 ? 1 - abs(D.kirpS * 2 / .19 - 1) : 0;
      D.kirp = MV.yak(D.kirp, h.goz, 20, dt); D.alt = MV.yak(D.alt, h.mutlu, 28, dt); const mk = yum(0, 1, D.alt), kk = kis(max(kp, D.kirp) * (1 - mk), 0, 1), al = kis(mk + .13 * X('gulus') * (1 - kk) * (1 - mk), 0, 1);
      u.uGz.value.set(kk, al); u.uIri.value.set(1 - .10 * X('saskin'), 1 - .16 * X('saskin') + .06 * D.alt);
      mi[md.gulus] = kis(X('gulus'), 0, 1.15); mi[md.saskin] = kis(X('saskin'), 0, 1.1); mi[md.yanak] = kis(X('yanak'), -.1, 1.1); const ac = kis(X('cene'), 0, 1.25); uD.uAg.value.set(ac, kis(X('gulus'), 0, 1), yum(.64, .78, max(kk, D.alt)), kis(X('saskin'), 0, 1));
      /* kemikler */
      const hv = kis(X('hava'), 0, 1), ya = kis(X('yat'), -.08, 1.08), th = ya * 1.36; ic.rotation.set(0, X('dn') + h.tur, 0); B.kok.position.set(0, D.y / BOY + .212 * sin(max(0, th)), -.33 * sin(th)); B.kok.rotation.set(th, 0, 0);
      uD.uKg.value = kis(max(ya, -(th + X('gx') + X('ux') + X('kx')) / .45), 0, 1); // baş arkaya yatınca gaganın altındaki çizgi incelir
      if (h.dongu) { const c = .48, a = h.dongu; B.kok.rotation.z = a; B.kok.position.x = sin(a) * c; B.kok.position.y = c - cos(a) * c; }
      const G = B.govde; G.position.copy(P0.govde); G.position.y += X('yy') + ez * .16; G.rotation.set(X('gx'), X('gy'), X('gz')); G.scale.set(1 - ez * .55, 1 + ez, 1 - ez * .55); G.updateMatrix();
      B.gogus.rotation.set(X('ux'), X('uy'), X('uz')); B.boyun.rotation.set(X('kx') * .25, X('ky') * .30, X('kz') * .30); B.kafa.rotation.set(X('kx') * .75, X('ky') * .70, X('kz') * .70); { const s = 1 / G.scale.y, r = 1 / G.scale.x; B.kafa.scale.set(1 + (r - 1) * .6, 1 + (s - 1) * .6, 1 + (r - 1) * .6); }
      B.cene.rotation.x = ac * .52;
      for (const y of ['L', 'R']) { const a = y === 'L' ? 1 : -1; B['kol_' + y].rotation.set(X(y + 'ax'), a * X(y + 'ay'), a * (X(y + 'az') - INIK)); B['kol_alt_' + y].rotation.set(X(y + 'bx'), a * X(y + 'by'), a * X(y + 'bz')); B['el_' + y].rotation.set(X(y + 'cx'), a * X(y + 'cy'), a * X(y + 'cz'));
        /* ayak: yerdeyken kök uzayında sabit, havadayken gövdeyi izler */
        const p = P0['ayak_' + y], pb = P0['bacak_' + y]; v0.copy(pb).add(p); v1.copy(v0).add(P0.govde); v1.x += a * X(y + 'fx'); const fp = X(y + 'fp'); v1.y += X(y + 'fy') + .016 + (fp > 0 ? .115 * sin(min(fp, 1.4)) : -.030 * sin(max(fp, -1.4))); v1.z += X(y + 'fz'); if (D.kosu) { v1.z += D['z' + y]; v1.y += D['y' + y]; }
        m0.copy(G.matrix).invert(); v1.applyMatrix4(m0); if (hv > 0) { v1.x += (v0.x + a * X(y + 'fx') - v1.x) * hv; v1.y += (v0.y + X(y + 'fy') - .008 - v1.y) * hv; v1.z += (v0.z + X(y + 'fz') - v1.z) * hv; }
        B['ayak_' + y].position.copy(v1).sub(pb); q0.setFromEuler(e0.set(X(y + 'fp'), 0, 0)); q1.copy(G.quaternion).invert().slerp(m1q, hv); B['ayak_' + y].quaternion.copy(q1).multiply(q0); B['ayak_' + y].scale.set(1 / G.scale.x, 1 / G.scale.y, 1 / G.scale.z); }
      /* gecikmeli parçalar: atkı uçları, tepe tüyü, kuyruk */
      const hx = D.vx / BOY, hy = (vy + D.vy) / BOY, ix = dt > 0 ? kis((hx - D.pvx) / dt, -30, 30) : 0, iy = dt > 0 ? kis((hy - D.pvy) / dt, -30, 30) : 0; D.pvx = hx; D.pvy = hy; const yaw = ic.rotation.y, wx = -hx * cos(yaw), wz = -hx * sin(yaw); // rüzgâr, gövde ekseninde
      const eg = X('gx') + X('ux') + X('kx') * .2, duz = 1 - kis(ya, 0, 1), don = (S.uy.v + S.ky.v * .3 + S.dn.v) * .06 + (D.savur || 0), es = .05 * sin(t * 2.6 + D.faz);
      const hiz = h.tur ? 1 : 0, dis = max(0, .04 + eg * .8 + kis(-hy * .34, 0, 1.7) + abs(don) * .35 + hiz * .55 + kis(wz * eA[0][1].z + wx * eA[0][1].x, 0, 5) * .22 + abs(es)) * duz + .10 * (1 - duz), yan = kis(-(X('gz') + X('uz')) * .9 + es + don + kis(wx * .16, -.5, .5) + hiz * .4, -.75, .95) * duz + 1.05 * (1 - duz);
      const alt = f => f.x < 0 && (f.x = 0, f.v = abs(f.v) * .2);
      yay(D.a1, min(dis, 1.75), 2.5, .30, dt); alt(D.a1); yay(D.a2, D.a1.x * .30 + iy * .004, 2.3, .22, dt); yay(D.a3, D.a2.x * .9 - D.a1.v * .035, 2.1, .2, dt); D.a2.x = max(D.a2.x, -.06 - D.a1.x); D.a3.x = max(D.a3.x, -.10 - D.a1.x);
      yay(D.s1, yan, 2.4, .28, dt); yay(D.s2, D.s1.x * .30 - D.s1.v * .03, 2.2, .24, dt); yay(D.s3, D.s2.x - D.s1.v * .04, 2, .22, dt); yay(D.b1, min(dis * .8, 1.3), 2.9, .3, dt); alt(D.b1); yay(D.b2, D.b1.x * .3, 2.6, .24, dt); D.b2.x = max(D.b2.x, -.05 - D.b1.x);
      atkiKoy(B.atki1, eA[0], D.a1.x, D.s1.x); atkiKoy(B.atki2, eA[0], D.a2.x, D.s2.x); atkiKoy(B.atki3, eA[0], D.a3.x, D.s3.x); atkiKoy(B.atkb1, eA[1], D.b1.x, D.s1.x * .55); atkiKoy(B.atkb2, eA[1], D.b2.x, D.s2.x * .8);
      yay(D.t1, kis(-iy * .010 - S.kx.v * .05 - wz * .05, -.38, .38), 4.2, .2, dt); yay(D.t2, kis(-S.kz.v * .06 - S.gz.v * .04 - wx * .04 + S.ky.v * .02, -.4, .4), 3.8, .2, dt); B.tepe.rotation.set(-D.t1.x, 0, D.t2.x);
      const nes = .3 + .7 * X('gulus'); yay(D.ku, sin(t * (D.ad === 'bekle' ? 8 : 13)) * .38 * nes, 5, .5, dt); yay(D.kuy, kis(-hy * .1, -.4, .4), 4, .3, dt); B.kuyruk1.rotation.set(-D.kuy.x, D.ku.x, 0);
      golge.x = 0; golge.z = 0;
    }
    const m1q = new THREE.Quaternion(), golge = { x: 0, z: 0 }, elv = new THREE.Vector3(.055, -.100, .003), boyT = 1.0 * BOY; elv.x *= -1;
    const K = { grup, durum, guncelle, calgi: v => CL.tak(v !== false), cal(v) { if (D.ad !== 'cal' && D.ad !== 'dans') durum('cal', {}); CL.cal(v); }, ritim: CL.ritim, CL, boy: boyT, merkez: .485 * BOY, golge, bak(x, y) { if (x === null || x === undefined) D.bak = null; else { D.bak = D.bak || { x: 0, y: 0 }; D.bak.x = x; D.bak.y = y; } }, el(v) { grup.updateWorldMatrix(true, true); return B.el_R.localToWorld((v || new THREE.Vector3()).copy(elv)); },
      is(ad) { if (IS[ad]) { D.is = ad; D.isS = D.isN = 0; } }, get suAn() { return D.is || D.ad; }, D, S, birak() { grup.removeFromParent(); for (const m of [ag.goz.material, ag.deri.material, cz.material]) { const i = MV.boyalar.indexOf(m); if (i >= 0) MV.boyalar.splice(i, 1); m.dispose(); } ag.deri.skeleton.dispose(); } };
    guncelle(0, MV.zaman.t); return K;
  }
  MV.kar_penguen = { yap, isler: ['hapsu', 'kartane', 'dans', 'silkin', 'kay', 'selam', 'gobek', 'cam', 'takla'] };
})();
