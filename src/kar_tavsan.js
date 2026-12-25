/* Tavşan: gök dünyasının arkadaşı. Pelerinli küçük kahraman: kıpır kıpır, burnu hep oynar, sol kulağının ucu hep düşer.
   Model: model/tavsan.js (uretim/tavsan). Gözler, burun ve ağız gölgelendiricide boyanır: her boyda keskin. Sahibi: tavsan ajanı.
   const T = await MV.kar_tavsan.yap() → { grup, durum(ad, veri), guncelle(dt, t), bak(x, y) | bak(null), el(v), boy, merkez, birak() }
   grup AYAK hizası, gövde ortası y = merkez; yalnız konum yazılır. Durumlar: bekle · mahsur · dus · in · kos{yon,hiz} · sevin · selam. el(v): şemsiyeyi tutan pati.
   ORKESTRA (piyano oyunu, sahibi: orkestraci): K.calgi(true|false) çalgısını takar · K.cal(v) bir vuruş, sesin tam anında (v={guc,el:'L'|'R',sure,tus 0..1}) · K.ritim(beat, bpm) her kare (yoksa kendi sayar)
     yeni durumlar: cal (veri.vurus verilirse vurur) · dans · dinle (bak(x,y) ile döner) · hazir · uyu. Yeni durumda da dışarıdan yalnız konum (ve istersen ölçek) ver. */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, kis = MV.kis, yum = MV.yum, BOY = 1.56;
  const zarf = (p, a, b) => yum(0, a, p) * (1 - yum(b, 1, p));
  function yay(s, h, f, z, dt) { if (dt <= 0) return s.x; const w = 2 * PI * f, k = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = cos(k * dt), q = sin(k * dt) / k, x = s.x - h, v = s.v; s.x = h + e * (x * c + (v + z * w * x) * q); s.v = e * (v * c - (z * w * v + w * w * x) * q); return s.x; }
  /* kanal: [ad, sıklık, sönüm]. g gövde, u göğüs, k baş; a omuz, b dirsek, c pati (sağ aynı işaretle aynalanır); f ayak; q kulak: x öne(+)/arkaya(-), z içe(+)/dışa(-) */
  const KA = [['yy', 5, .5], ['ez', 5.4, .34], ['gx', 3.4, .6], ['gy', 3.2, .65], ['gz', 3.4, .5], ['ux', 3.6, .55], ['uy', 3.2, .6], ['uz', 3.4, .5], ['kx', 4, .6], ['ky', 3.4, .7], ['kz', 3.4, .55], ['dn', 2.6, .8], ['cene', 7.5, .62], ['gulus', 6, .8], ['saskin', 7, .8], ['yanak', 6, .5], ['hava', 9, .9], ['kasy', 6, .6], ['kasz', 6, .7], ['pel', 2.6, .42], ['pelz', 2.4, .4], ['bur', 9, .5]];
  for (const y of 'LR') { for (const k of ['ax', 'ay', 'az']) KA.push([y + k, 4, .55]); for (const k of ['bx', 'by', 'bz']) KA.push([y + k, 3.7, .48]); KA.push([y + 'cz', 3.4, .4]); for (const k of ['fx', 'fy', 'fz', 'fp']) KA.push([y + k, 11, .8]); KA.push([y + 'qx', 3.3, .30], [y + 'qz', 3.2, .32], [y + 'q2', 2.8, .26], [y + 'q3', 2.5, .24]); }
  /* yarım elips yayına gerçek uzaklık: göz kapağı çizgisi her açıklıkta eşit kalınlıkta */
  const BAS = `float yayU(vec2 q,float k){ float b=max(abs(k),.03); vec2 p=vec2(abs(q.x),k<0.?-q.y:q.y); if(p.y<0.) return length(p-vec2(1.,0.)); vec2 t=vec2(.7071);
    for(int i=0;i<4;i++){ vec2 w=vec2(1.,b)*t, c=vec2(1.-b*b,b*b-1.)*t*t*t/vec2(1.,b), r=w-c, g=p-c; t=clamp((g*length(r)/max(length(g),1e-5)+c)/vec2(1.,b),0.,1.); t/=max(length(t),1e-5); } return length(p-vec2(1.,b)*t); }`;
  const DERI = `
    float pxm=max(length(dFdx(vP)),length(dFdy(vP)))*.62+1e-6; vec3 MU=R(43.,21.,64.);
    vec3 vK=vP+vec3(0.,.070,0.);                                          // yüz ölçüleri eğilmemiş modele göre
    if(vK.y>.47&&vK.y<.80&&vK.z>.02){
      float ya=vP.x>0.?1.:-1.; vec3 G=normalize(vec3(ya*.36,.10,.93)), E=normalize(vec3(G.z,0.,-G.x)), Y=cross(G,E), D=vK-vec3(ya*.0865,.637,.150);
      vec2 q=vec2(dot(D,E)/.0590,dot(D,Y)/.0770); float e=pxm/.066, x=clamp(q.x,-1.,1.), s=sqrt(max(1.-x*x,0.));
      float us=mix(1.+.07*uIri.z,-.42,uGoz.x), al=mix(-1.,.52,uGoz.y), u=s*max(us,al), a=s*al;
      float dU=yayU(q,max(us,al)), dA=yayU(q,al), d=min(dU,dA); bool ici=abs(q.x)<1.&&q.y<u&&q.y>a; if(ici) d=-d; dU=ici?-dU:dU;
      float acik=smoothstep(.04,.22,max(us,al)-al), kal=mix(.075,mix(.050,.105,smoothstep(-.25,.35,q.y-.5*(u+a)*(1.-acik))),acik);
      float mz=dot(D,G); float yer=step(-.09,mz)*step(length(q),2.1);
      if(yer>.5){
        vec3 g=mix(R(255.,253.,250.),R(203.,203.,240.),smoothstep(.10,.95,q.y)*.75);
        vec2 b=uBak; float bl=length(b); b*=min(1.,.36/max(bl,1e-4)); vec2 p2=(q-b)*vec2(1.,1.12); p2.x-=-ya*.07; float r=length(p2), ir=.70*uIri.x;
        vec3 iris=mix(R(28.,62.,168.),R(70.,190.,255.),smoothstep(.30,-.62,p2.y)); iris=mix(iris,R(168.,240.,255.),smoothstep(.55,.05,length(p2-vec2(0.,-.46)))*.85);
        g=mix(g,iris,1.-smoothstep(ir-e,ir+e,r)); g=mix(g,MU,(1.-smoothstep(ir+.01-e,ir+.01+e,r))*smoothstep(ir-.065-e,ir-.065+e,r)); g=mix(MU,g,smoothstep(.41*uIri.y-e,.41*uIri.y+e,r));
        vec2 h=q-b*.72; h.x+=ya*.06; g=mix(vec3(1.),g,smoothstep(1.-e*4.,1.+e*4.,length((h-vec2(-.23,.30))/vec2(.205,.225)))); g=mix(vec3(1.),g,smoothstep(.10-e,.10+e,length(h-vec2(.24,-.22)))); g=mix(vec3(1.),g,smoothstep(.055-e,.055+e,length(h-vec2(.06,-.44))));
        g*=mix(vec3(1.),vec3(.78,.74,.92),smoothstep(-.26,-.02,dU)*.75);
        float ic=1.-smoothstep(-e,e,d), dis=1.-smoothstep(kal-e,kal+e,d); c=mix(c,MU,dis); c=mix(c,g,ic*acik); duz=max(duz,max(dis,ic*acik*.92));
        vec2 k=q-vec2(ya*.06,1.36+uKas.x); k.x*=ya; k.y-=uKas.y*k.x-.22*k.x*k.x; float kd=length(vec2(max(abs(k.x)-.36,0.),k.y)); float kk=.066*(1.-.35*smoothstep(-.1,.45,k.x)); c=mix(c,R(150.,74.,122.),(1.-smoothstep(kk-e,kk+e,kd))*.95);
      }
      /* burun */
      if(vP.z>.12&&abs(vP.x)<.12){
        vec2 n=(vK.xy-vec2(0.,.5945)); vec2 nn=n; nn.x*=1.+smoothstep(.012,-.018,n.y)*.9; float nd=(length(nn/vec2(.0265,.0168))-1.)*.0168;
        /* ağız: uAg = açıklık, gülüş, 'o' */
        vec2 Q=vK.xy-vec2(0.,.5370); float o=uAg.z, gen=mix(.050+.012*uAg.y,.028,o), t=clamp(abs(Q.x)/gen,0.,1.), ka2=sqrt(max(0.,1.-t*t));
        float ust=mix(-.0105*sin(3.14159*min(t*1.12,1.))*(1.-.4*uAg.x)+(.006+.013*uAg.y)*t*t*t, .016*ka2*uAg.x,o), alt=ust-uAg.x*mix(.056,.040,o)*pow(ka2,mix(.80,1.,o))*(1.-.0*t);
        float ds=max(Q.y-ust,alt-Q.y); float eg=(-.0105*3.5*cos(3.14159*min(t*1.12,1.))+3.*(.006+.013*uAg.y)*t*t)/gen*(1.-o); ds/=sqrt(1.+min(eg*eg,4.)+uAg.x*2.2*t*t*step(ds,alt-Q.y+1e-6)); float yk=mix(.006+.013*uAg.y,0.,o); if(abs(Q.x)>gen) ds=length(vec2(abs(Q.x)-gen,Q.y-yk));
        float w=.0036; float f=max(abs(Q.x),max(Q.y-.045,-Q.y-.001+ust)); if(o<.6) ds=ds; float dis=1.-smoothstep(w-pxm,w+pxm,ds), ic=(1.-smoothstep(-pxm,pxm,ds))*smoothstep(.03,.10,uAg.x);
        float fl=(1.-smoothstep(.0026-pxm,.0026+pxm,abs(vP.x)))*step(Q.y,.045)*step(ust,Q.y)*(1.-smoothstep(.25,.6,o)); 
        vec3 ag=mix(R(168.,44.,92.),R(112.,24.,74.),smoothstep(-.028,-.004,Q.y-ust)); float dl=length(vec2(Q.x/(gen*.62),(Q.y-(alt+.004))/max(.030*uAg.x,.004))); ag=mix(R(255.,130.,156.),ag,smoothstep(1.-pxm*30.,1.+pxm*30.,dl));
        float db=.0165+.004*uAg.y, dy=-.021*smoothstep(.10,.45,uAg.x)*(1.-smoothstep(.35,.7,o)); float di=max(abs(vP.x)-db,(ust+dy)-Q.y)+.0; float dii=(1.-smoothstep(-pxm,pxm,di))*step(dy,-.002); vec3 dc=mix(R(255.,252.,246.),R(150.,62.,108.),max(1.-smoothstep(.0011-pxm,.0011+pxm,abs(vP.x)),smoothstep(-.0024-pxm,-.0024+pxm,di))*.75); ag=mix(ag,dc,dii);
        c=mix(c,MU,max(dis,fl)); c=mix(c,ag,ic); duz=max(duz,max(max(dis,fl),ic));
        float ni=1.-smoothstep(-pxm,pxm,nd), nk=1.-smoothstep(.0034-pxm,.0034+pxm,nd); vec3 nc=mix(R(236.,82.,134.),R(255.,138.,176.),smoothstep(-.008,.010,n.y)); nc=mix(nc,vec3(1.),1.-smoothstep(.7,1.,length((n-vec2(-.007,.0075))/vec2(.0085,.0038)))); c=mix(c,MU,nk); c=mix(c,nc,ni); duz=max(duz,nk*.9);
      }
    }`;
  const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), m0 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), qB = new THREE.Quaternion(), l0 = new THREE.Vector3(), l1 = new THREE.Vector3(), e0 = new THREE.Euler();
  let kalip = null; const kalipAl = () => kalip || (kalip = MV.modelYukle('tavsan'));      // model bir kez açılır; geometri ve doku paylaşılır
  function kopya(kok) { const y = kok.clone(true), ada = {}; y.traverse(o => { ada[o.name] = o; }); kok.traverse(o => { if (o.isSkinnedMesh) { const k = ada[o.name]; k.bind(new THREE.Skeleton(o.skeleton.bones.map(b => ada[b.name]), o.skeleton.boneInverses.map(m => m.clone())), o.bindMatrix.clone()); } }); return y; }
  /* kol duruşları (uretim/tavsan/ik.py): omuz xyz, dirsek xyz */
  const DUZ = { asagi: [.02, -.07, -.09, .02, -.23, -.51], cam: [-.07, -.84, .48, -.05, -.36, .45], alkis: [-.05, -1.12, .20, -.07, -.84, .23], kikir: [-.08, -1.21, .43, -.06, -.40, .53], one: [-.06, -1.12, .27, -.01, -.03, .22] }, DA = ['ax', 'ay', 'az', 'bx', 'by', 'bz'];

  async function yap() {
    const gl = await kalipAl(); if (!gl) throw new Error('tavsan modeli yok'); await MV.nefes();
    const kok = kopya(gl.scene), B = {}, P0 = {}, grup = new THREE.Group(), ic = new THREE.Group(); let deri; kok.traverse(o => { if (o.isMesh) deri = o; else if (o.name) { B[o.name] = o; P0[o.name] = o.position.clone(); } });
    const u = { uBak: { value: new THREE.Vector2() }, uGoz: { value: new THREE.Vector2() }, uIri: { value: new THREE.Vector3(1, 1, 0) }, uKas: { value: new THREE.Vector2() }, uAg: { value: new THREE.Vector3(0, 1, 0) } };
    deri.material = MV.boya({ map: deri.material.map, isl: .06, yum: .11, bas: BAS, desen: DERI, u }); deri.material.map.anisotropy = 8; const cz = MV.konturEkle(deri, 2.9, { geri: .24 }); deri.frustumCulled = cz.frustumCulled = false;
    ic.add(kok); ic.scale.setScalar(BOY); grup.add(ic); grup.name = 'tavsan';
    const S = {}, h = {}; KA.forEach(([k]) => { S[k] = { x: 0, v: 0 }; }); const md = deri.morphTargetDictionary, mi = deri.morphTargetInfluences, R = MV.rnd || Math.random;
    const D = { ad: 'bekle', s: 0, veri: {}, is: null, isS: 0, isN: 0, ara: 1 + R(), faz: R() * 6, adim: 0, yon: -1, y: 0, vy: 0, kirpT: 1 + R() * 2, kirpS: 9, ust: 0, alt: 0, bak: null, gx: 0, gy: 0, ox: null, oy: 0, vx: 0, wy: 0, kv: 0, kuT: 1, kuY: 'L', buT: 0, buS: 9, sag: 0 };
    const cift = (k, v) => { h['L' + k] += v; h['R' + k] += v; }, bir = (n, f) => { if (D.isN < n) { D.isN = n; f(); } }, hopla = v => { if (D.y <= 0 && D.vy <= 0) { D.vy = v; D.y = 1e-4; S.ez.v += 2.4; } };
    const poz = (ad, a, y) => { const p = DUZ[ad]; for (const s of 'LR') if (!y || y === s) { h[s + 'poz'] += a; for (let i = 0; i < 6; i++) h[s + DA[i]] += p[i] * a; } }; // 'asagi' duruşundan harmanlanır (guncelle sonunda kalan pay eklenir)
    const kulak = (x, z, y) => { for (const s of 'LR') if (!y || y === s) { h[s + 'qx'] += x; h[s + 'qz'] += z; } };

    /* ---------- şakalar: f(p 0..1, s saniye, z zarf) ---------- */
    const IS = {
      kahraman: { L: 3.2, f(p, s, z) { // kollarını sıkar, göğüs dışarı, pelerin dalgalanır; göz kırpar
        cift('poz', z); cift('az', (.46 + .05 * sin(s * 9)) * z); cift('ay', -.40 * z); cift('bz', (1.25 + .12 * sin(s * 9)) * z); h.gx -= .10 * z; h.ux -= .12 * z; h.kx -= .10 * z; h.ky += .30 * z; h.dn += .22 * z; h.ez += .05 * z; h.pel += (.55 + .12 * sin(s * 7)) * z; h.pelz += .28 * z; h.gulus = 1; h.kasz += .25 * z; h.kamera = 1; kulak(-.12 * z, .06 * z); h.tekgoz = p > .45 && p < .66 ? 1 : 0; if (p > .42) bir(1, () => { S.Lq3.v -= 5; S.Rq3.v -= 5; }); } },
      kulagim: { L: 3.6, f(p, s) { // kulağı gözünün önüne düşer, üfler, pat diye geri kalkar
        const a = p < .60 ? yum(.02, .16, p) : 0, uf = yum(.40, .47, p) * (1 - yum(.56, .60, p)); h.Lqx += 1.35 * a - .35 * uf; h.Lqz += .30 * a; h.Lq2 += .55 * a - .5 * uf * (1 + .4 * sin(s * 30)); h.kz += -.10 * a; h.gzy = p < .4 ? .7 * a : .4 * a; h.gzx = .5 * a; h.kasy += .25 * a; h.saskin = .5 * a * (1 - uf); h.gulus = 1 - .6 * a; if (uf > .1) { h.o = 1; h.cene = max(h.cene, .30 * uf); h.kx -= .16 * uf; h.yanak = uf; }
        if (p > .60) { bir(1, () => { S.Lqx.v -= 9; S.Lq2.v -= 8; S.ez.v += 1.4; }); const q = zarf((p - .60) / .40, .15, .75); h.cene = max(h.cene, .55 * q); h.mutlu = q > .4 ? 1 : 0; h.kz += .10 * sin(s * 7) * q; h.kamera = 1; poz('kikir', q * .9); h.gdy = .3 * sin(s * 26) * q; } } },
      dans: { L: 3.6, f(p, s, z) { // ayağını tıp tıp vurur, kulaklarıyla tempo tutar
        const w = s * 2 * PI * 1.9, a = sin(w), b = abs(sin(w)); h.gz += .11 * a * z; h.uz -= .14 * a * z; h.kz += .16 * a * z; h.ky += .10 * sin(w * .5) * z; h.ez -= .035 * b * z; h.Rfp -= .55 * max(0, sin(w * 2)) * z; for (const [y, o] of [['L', 1], ['R', -1]]) { h[y + 'poz'] += z; h[y + 'az'] += (.35 + .35 * a * o) * z; h[y + 'ay'] -= (.55 + .3 * a) * z; h[y + 'bz'] += (.7 + .2 * a * o) * z; } kulak(0, 0); h.Lqz += .30 * a * z; h.Rqz -= .30 * a * z; h.gulus = 1; h.cene = max(h.cene, .30 * z); h.mutlu = p > .3 && p < .75 ? 1 : 0; h.kamera = 1; h.pelz += .25 * a * z; } },
      kokla: { L: 2.8, f(p, s, z) { // havayı koklar, burnu fıldır fıldır, kulaklar dikilir
        h.ky += (p < .5 ? .5 : -.45) * z; h.kx -= .22 * z; h.gx += .08 * z; h.koku = 1; h.kasy += .30 * z; kulak(.10 * z, .06 * z); h.Lq3 -= 1.0 * z; h.gzx = (p < .5 ? .5 : -.5) * z; h.gzy = .4 * z; poz('kikir', .55 * z, 'R'); h.gulus = .6; h.ez += .05 * z; if (p > .8) h.kamera = 1; } },
      ziplayan: { L: 1.9, f(p, s) { // yerinde iki kıpır hop
        h.gulus = 1; if (p < .10 || (p > .46 && p < .54)) h.ez -= .12; if (p > .10) bir(1, () => hopla(1.75)); if (p > .54) bir(2, () => hopla(2.15)); const y = D.y > .02 ? 1 : 0; cift('poz', y); cift('az', .75 * y); cift('ay', -.3 * y); cift('bz', .5 * y); h.cene = max(h.cene, .45 * y); h.mutlu = y; h.kamera = 1; } },
      selam: { L: 2.2, f(p, s, z) { salla(D.sag ? 'R' : 'L', s, z); h.kamera = 1; h.gulus = 1; h.cene = max(h.cene, .55 * z); h.kz += (D.sag ? .12 : -.12) * z; } },
      cam: { L: 3.2, f(p, s, z) { // baloncuğa patilerini dayar, burnunu yapıştırıp dışarı bakar
        h.gx += .14 * z; poz('cam', z); h.yanak = .8 * z; h.gzx = .6 * sin(s * 2.4) * z; h.kasy += .25 * z; h.koku = 1; h.kz += .10 * sin(s * 2.4 - .5) * z; h.gulus = .8; kulak(.12 * z, -.05 * z); if (p > .65) h.kamera = 1; } },
      takla: { L: 2.6, f(p, s) { const c = zarf(p, .15, .85); h.dongu = -2 * PI * yum(.12, .86, p); h.Lpoz += c; h.Rpoz += c; cift('az', .55 * c); cift('bz', .3 * c); h.cene = max(h.cene, .7 * c); h.mutlu = p > .3 && p < .75 ? 1 : 0; cift('fy', .03 * c); kulak(-.35 * c, -.15 * c); h.pel += .5 * c; h.gulus = 1; h.kamera = 1; } }
    };
    const SIRA = { bekle: ['kahraman', 'kulagim', 'dans', 'kokla', 'selam', 'ziplayan'], mahsur: ['selam', 'cam', 'selam', 'takla', 'selam', 'kulagim'] }; let sn = Math.floor(R() * 6);
    function salla(y, s, z) { const w = s * 12; h[y + 'poz'] += z; h[y + 'az'] += (.76 + .10 * sin(w)) * z; h[y + 'ay'] -= .38 * z; h[y + 'bz'] += (.25 + .38 * sin(w - .4)) * z; h[y + 'cz'] += .30 * sin(w - 1.1) * z; h.uz += (y === 'R' ? -.06 : .06) * z; }

    const DUR = {
      bekle(s, t) { const n = sin(t * 2.4 + D.faz); h.ez += .012 * n; cift('az', .04 * n); h.uz += .03 * sin(t * 1.0 + D.faz); h.kz -= .04 * sin(t * 1.0 + D.faz - .6); h.gulus = .8; h.dn = -.26; h.pel += .06 + .05 * sin(t * 1.7); isler(); },
      mahsur(s, t) { const w = t * 2.5 + D.faz; h.hava = 1; h.yy += .025 * sin(t * 1.7 + D.faz); h.gz += .07 * sin(t * 1.15 + D.faz); cift('poz', .8); for (const [y, f] of [['L', 0], ['R', .8]]) { h[y + 'az'] += .20 + .24 * sin(w + f); h[y + 'ay'] -= .35 + .15 * cos(w + f); h[y + 'bz'] += .30 + .18 * sin(w + f - .8); } h.Lfz += .035 * sin(w * 1.2); h.Rfz -= .035 * sin(w * 1.2); h.Lfp += .30 + .22 * sin(w * 1.2 - .8); h.Rfp += .30 - .22 * sin(w * 1.2 - .8); kulak(-.22 + .06 * sin(w), -.04); h.pel += .40 + .10 * sin(t * 2); h.gulus = .85; h.dn = -.22; isler(); },
      dus(s, t) { const w = s * 19; h.hava = 1; cift('poz', 1); for (const [y, f] of [['L', 0], ['R', 1.1]]) { h[y + 'az'] += (.66 + .26 * sin(w + f)); h[y + 'ay'] -= .3; h[y + 'bz'] += .30 + .25 * sin(w + f - .8); } h.Lfz += .05 * sin(s * 15); h.Rfz -= .05 * sin(s * 15); cift('fy', .03); h.Lfp += .4 * sin(s * 15 - .8); h.Rfp -= .4 * sin(s * 15 - .8); h.saskin = s < .5 ? 1 : .3; h.o = s < .3 ? 1 : 0; h.gulus = 1; h.cene = .85; h.ez += .05; h.gzy = -.4; h.kasy += .4; h.dn = -.12; kulak(.05, .05); h.dik = 1; h.pel += 1.5; },
      in(s, t) { const w = sin(t * 2.2 + D.faz); h.hava = 1; h.gz += .13 * w; h.Rpoz += 1; h.Raz += .74 - .05 * w; h.Ray -= .42; h.Rbz += .42; h.kz += .10 + .06 * sin(t * 2.2 + D.faz - .7); const k = sin(t * 5 + D.faz); h.Lfz += .04 * k; h.Rfz -= .04 * k; h.Lfp += .35 + .25 * k; h.Rfp += .35 - .25 * k; h.gulus = 1; h.cene = .25; h.dn = -.2; h.pel += .85 + .12 * sin(t * 6); h.pelz += .15 * w; kulak(-.12, -.10);
        const p = (s % 2.9) / 1.8; if (p < 1 && s > .45) { salla('L', s, zarf(p, .2, .8)); h.kamera = 1; h.cene = .6; } else { h.Lpoz += .7; h.Laz += .15 + .15 * k; h.kx += .12; h.gzy = -.6; } },
      kos(s, t, dt) { // tavşan sıçrayışı: ayaklar basarken yerle birlikte kayar, havada toplanır ve öne uzanır
        const hz = abs(D.vx) > .3 ? abs(D.vx) : 0, v = hz / BOY, f = kis(v / 1.45, 1.9, 3.3), duy = .19; D.adim += dt * f * (hz ? 1 : 0); const yon = D.veri.yon || (hz ? Math.sign(D.vx) : D.yon); D.yon = yon; h.dn = yon * 1.12; D.kosu = hz ? 1 : 0; const sm = v * duy / f / sin(1.12), p = D.adim % 1, hv = p < duy ? 0 : (p - duy) / (1 - duy), yk = hz ? .20 + .03 * v / 5 : 0;
        for (const [y, o] of [['L', .0], ['R', -.022]]) { let z, fy; if (p < duy) { z = sm * (.5 - p / duy) + o; fy = 0; } else { const q = hv * hv * (3 - 2 * hv); z = sm * (-.5 + q) - .08 * sin(PI * min(1, hv * 1.5)) * (1 - hv) + .05 * sin(PI * hv) * hv + o; fy = .035 * sin(PI * hv); } D['z' + y] = z; D['y' + y] = fy; h[y + 'fp'] += p < duy ? (p > duy * .6 ? .35 * (p / duy - .6) / .4 : 0) : hv < .5 ? 1.0 * sin(PI * hv) : 1.0 * sin(PI * hv) - 1.3 * sin(PI * (hv - .5) * 2) * .6; }
        D.hop = 4 * hv * (1 - hv) * yk; const it = p < duy ? sin(PI * p / duy) : 0; h.ez += -.13 * it + .07 * sin(PI * hv) * (hv < .6 ? 1 : 0); h.gx += .26 + .20 * cos(PI * hv) * (p < duy ? .5 : 1); h.kx -= .20 + .16 * cos(PI * hv); cift('poz', 1); const kol = p < duy ? -1 + 2 * 0 : cos(PI * 2 * hv); h.Lay -= .55 - .75 * kol; h.Ray -= .55 - .75 * kol; cift('az', .05); cift('bz', .1); cift('by', -.7); kulak(-.62 + .42 * (hv - .3), -.05); h.pel += 1.02 + .16 * sin(D.adim * 2 * PI - 1); h.gulus = 1; h.cene = .45; h.mutlu = 0; h.kamera = (s % 2) < 1 ? 1 : 0; },
      sevin(s, t) { // üç hop, dönüş, alkış
        const T = 4.0, q = s % T; h.gulus = 1; h.cene = .75; h.dn = -.14; h.kamera = 1; if (q < 2.0) { const n = Math.floor(q / .64), f = (q % .64) / .64, y = D.y > .02; if (f < .16) h.ez -= .12; else bir(1000 + Math.floor(s / T) * 10 + n, () => n < 3 && hopla(2.55)); cift('poz', 1); cift('az', y ? .82 : .40); cift('ay', -.15); cift('bz', .30); cift('cz', .25 * sin(s * 22)); h.mutlu = y ? 1 : 0; h.gz += .07 * (n % 2 ? 1 : -1); h.pel += .3; }
        else if (q < 2.8) { const p = (q - 2.0) / .8; if (p < .08) h.ez -= .10; bir(1008 + Math.floor(s / T) * 10, () => hopla(2.7)); h.tur = 2 * PI * yum(.02, .80, p); cift('poz', 1); cift('az', .55); cift('ay', -.35); cift('bz', .2); h.pel += .9; kulak(0, -.35); h.mutlu = 1; }
        else { const z = zarf((q - 2.8) / 1.2, .15, .85), a = .5 + .5 * sin(s * 17); poz('alkis', z); cift('ay', .30 * a * z); h.ez += .03 * a * z; h.uz += .10 * sin(s * 8.5) * z; h.kz -= .12 * sin(s * 8.5 - .4) * z; h.Lqz += .2 * sin(s * 8.5) * z; h.Rqz -= .2 * sin(s * 8.5) * z; } },
      /* --- orkestra --- */
      cal(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b), vu = Math.exp(-CL.s * 8) * CL.guc; h.dn = -.14; h.gulus = 1; h.cene = .10 + .42 * vu; h.ez += -.055 * vu + .012 * k; h.kx += .08 * vu; h.uz += .035 * sa; h.kz -= .05 * sin(b * PI - .5); h.kamera = b % 8 > 3 ? 1 : 0; h.mutlu = b % 16 > 12.5 && b % 16 < 15 ? 1 : 0; const ya = sin(b * PI * .5); h.uz -= .04 * sa; h.uz += .07 * ya; h.gz += .05 * ya; h.uy += .10 * ya; h.kz += .10 + .08 * sin(b * PI * .5 - .5); h.kx -= .04; h.ky += .10; h.mutlu = b % 8 > 2.5 && b % 8 < 6.5 ? 1 : 0; h.kasy += .25; h.kasz += .3; h.Lqz += .16 * ya; h.Rqz -= .16 * ya; h.pel += .22 + .10 * ya; h.pelz += .18 * ya; h.dn = -.02; },
      dans(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b), q = b % 16; h.dn = -.10; h.gulus = 1; h.kamera = 1; h.cene = .38; h.mutlu = q > 4 && q < 8 ? 1 : 0; h.gz += .07 * sa; h.uz -= .10 * sa; h.kz += .10 * sin(b * PI - .5); h.ez -= .035 * k; h.Lfy += .030 * max(0, sa); h.Rfy += .030 * max(0, -sa); cift('poz', 1); cift('az', .55 + .30 * sa); cift('ay', -.35); cift('bz', .4); if (q > 13 && q < 15) h.tur = 2 * PI * yum(13, 15, q); kulak(.1 * k, 0); h.Lqz += .30 * sa; h.Rqz -= .30 * sa; h.pel += .3; h.pelz += .25 * sa; h.Rfp -= .5 * k; bir(4000 + Math.floor(b / 2), () => hopla(Math.floor(b / 2) % 4 === 3 ? 2.1 : 1.1)); },
      dinle(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b); h.dn = -.08; h.gulus = .9; kulak(.10 * 1, .16 * 1); h.kz += .15 + .05 * sa; h.kx += .06 * k; h.uz += .03 * sa; h.gz += .02 * sa; h.ez += .012 * k; h.saskin = s < .5 ? .5 : 0; h.mutlu = b % 12 > 8 && b % 12 < 11 ? 1 : 0; },
      hazir(s, t) { h.dn = -.10; h.gulus = 1; kulak(.10 * .6, .16 * .6); h.ez += .03 + .010 * sin(t * 5); h.kx -= .07; h.saskin = .3; h.cene = .28; h.kamera = 1; bir(2000, () => hopla(.9)); },
      uyu(s, t) { const n = sin(t * 1.7 + D.faz); h.dn = -.2; h.mutlu = 1; h.gulus = .7; h.kx += .30 + .03 * n; h.kz += .17; h.gx += .05; h.ez += .030 * n - .03; h.cene = .07 + .07 * n; },
      selam(s, t) { DUR.bekle(s, t); if (!D.is) { D.is = 'selam'; D.isS = D.isN = 0; } }
    };
    let dtS = 0;
    function isler() { if (!D.is) { if ((D.ara -= dtS) > 0) return; const L = CL.acik ? ['kokla', 'ziplayan'] : SIRA[D.ad === 'mahsur' ? 'mahsur' : 'bekle']; D.is = L[sn++ % L.length]; D.isS = 0; D.isN = 0; D.sag = (sn >> 1) & 1; D.ara = .9 + R() * 1.7; } const I = IS[D.is], p = (D.isS += dtS) / I.L; if (p >= 1) { D.is = null; return; } I.f(p, D.isS, zarf(p, .14, .84)); }
    function durum(ad, veri) {
      if (!DUR[ad]) ad = 'bekle'; D.veri = veri || {}; if (ad === 'cal' && !CL.acik) CL.tak(); if (ad === 'cal' && D.veri.vurus !== undefined) CL.vurus(D.veri); if (ad === D.ad) return; const e = D.ad; if ((e === 'in' || e === 'dus') && ad !== 'in' && ad !== 'dus') { S.ez.v -= 2.6; S.yy.x = 0; }
      if (e === 'kos') { D.y = D.hop || 0; D.vy = 0; if (D.y < .01) D.y = 0; } D.hop = 0; D.ad = ad; D.s = 0; D.is = null; D.isN = 0; D.ara = .6 + R() * .8; if (ad === 'dus') S.ez.v += 1.5; if (ad === 'kos') { D.ox = null; D.adim = 0; }
    }
    /* çalgı: kollar her şeyden sonra çalgıya uzanır */
    const gM = new THREE.Vector3(); for (let b = B.gogus; b && P0[b.name]; b = b.parent) gM.add(P0[b.name]); const CL = MV.calgi.sahip({ B, P0, kok: gM, ad: 'keman', tut: [.018, -.012, .008], pol: [.55, -.85, .10], esne: 1.5, yer: [-.020, .282, .176, -.10, -.30, -1.22, .98] });
    function guncelle(dt, t) { guncelle0(dt, t); dt = min(dt, .05); CL.guncelle(dt, t === undefined ? MV.zaman.t : t, D.ad === 'sevin' ? 'kaldir' : D.ad === 'cal' || D.ad === 'hazir' || D.ad === 'dans' ? 'cal' : 'dinlen', 1); }
    function guncelle0(dt, t) {
      dt = min(dt, .05); if (t === undefined) t = MV.zaman.t; dtS = dt; D.s += dt; for (const k in S) h[k] = 0; h.Lpoz = h.Rpoz = h.mutlu = h.tur = h.dongu = h.kamera = h.gzx = h.gzy = h.koku = h.tekgoz = h.o = h.gdy = h.dik = 0; D.kosu = 0;
      grup.getWorldPosition(v0); if (D.ox !== null && dt > 0) { const x = (v0.x - D.ox) / dt, y = (v0.y - D.oy) / dt; if (abs(x) < 40 && abs(y) < 40) { D.vx += (x - D.vx) * min(1, dt * 14); D.wy += (y - D.wy) * min(1, dt * 14); } } D.ox = v0.x; D.oy = v0.y;
      DUR[D.ad](D.s, t, dt); for (const y of 'LR') { const a = 1 - kis(h[y + 'poz'], 0, 1); for (let i = 0; i < 6; i++) h[y + DA[i]] += DUZ.asagi[i] * a; }
      if (D.ad !== 'kos' && (D.y > 0 || D.vy > 0)) { D.vy -= 11 * dt; D.y += D.vy * dt; if (D.y <= 0) { S.ez.v -= min(3.2, abs(D.vy) * 1.2); S.Lq2.v += 3; S.Rq2.v += 3; D.y = 0; D.vy = 0; } } if (D.ad !== 'kos' && D.y > .015) { cift('fp', .55); cift('fy', -.010); }
      const y = D.ad === 'kos' ? D.hop : D.y, vy = dt > 0 ? kis((y - (D.yo || 0)) / dt, -4, 4) : 0; D.yo = y; const dy = kis(vy * .10 + D.wy * .05, -.6, .6);          // düşey hız: kulak ve pelerin geç kalır
      cift('qx', -.10 * dy); cift('q2', -.55 * dy); cift('q3', -.75 * dy); h.pel -= (D.ad === 'kos' ? .5 : 1.5) * min(dy, 0) + .3 * max(dy, 0);
      /* bakış */
      let gx = h.gzx, gy = h.gzy; if (D.bak && !h.kamera) { v1.set(D.bak.x - v0.x, D.bak.y - v0.y - .95, 2.6); const L = v1.length(), ph = Math.asin(v1.y / L), a = kis(Math.atan2(v1.x, v1.z) - S.dn.x, -1.2, 1.2); h.ky += a * .6; h.kx -= ph * .5; gx += a * .55; gy += ph * .9; }
      else { const a = kis(-S.dn.x, -1.1, 1.1); h.ky += a * (h.kamera ? .70 : .35); gx += a * (h.kamera ? .25 : .5); if (!h.kamera && D.ad !== 'dus') { gx += .30 * sin(Math.floor(t * .6 + D.faz) * 2.4); gy += .12 * sin(Math.floor(t * .6 + D.faz) * 5.1); } }
      D.gx = MV.yak(D.gx, kis(gx, -1, 1), 14, dt); D.gy = MV.yak(D.gy, kis(gy, -1, 1), 14, dt); u.uBak.value.set(D.gx * .32, D.gy * .26);
      /* kulak seğirmesi ve koklayan burun */
      if ((D.kuT -= dt) < 0) { D.kuT = 1.2 + R() * 2.6; const k = R() < .5 ? 'L' : 'R'; S[k + 'qz'].v -= 3.2; S[k + 'q2'].v += 3; } if ((D.buT -= dt) < 0) { D.buT = .8 + R() * 1.6; D.buS = 0; } D.buS += dt; const bu = h.koku || D.buS < .42 ? sin(t * 46) * .7 : 0; h.bur = bu;
      for (let i = 0; i < KA.length; i++) { const k = KA[i]; yay(S[k[0]], h[k[0]], k[1], k[2], dt); }
      const X = k => S[k].x, ez = kis(X('ez'), -.24, .22);
      /* yüz */
      D.kirpS += dt; if ((D.kirpT -= dt) < 0) { D.kirpT = 1.5 + R() * 3; D.kirpS = R() < .2 ? -.22 : 0; } const kp = D.kirpS < .20 ? max(0, 1 - abs(D.kirpS * 2 / .18 - 1)) : 0, km = D.kirpS < 0 ? max(0, 1 - abs((D.kirpS + .22) * 2 / .18 - 1)) : kp; D.alt = MV.yak(D.alt, h.mutlu, 18, dt); D.tg = MV.yak(D.tg || 0, h.tekgoz, 18, dt); const kk = yum(0, .9, km) * (1 - D.alt);
      u.uGoz.value.set(kis(max(kk, D.alt * .36), 0, 1), kis(D.alt + .10 * X('gulus') * (1 - D.alt) * (1 - kk), 0, 1)); u.uIri.value.set(1 - .13 * X('saskin'), 1 - .22 * X('saskin'), X('saskin')); u.uKas.value.set(.20 * X('kasy') + .10 * X('saskin') + .06 * D.alt - .04 * kk, .5 * X('kasz')); D.o = MV.yak(D.o || 0, h.o, 16, dt);
      const ac = kis(X('cene'), 0, 1.15); u.uAg.value.set(ac < .03 ? 0 : ac, kis(X('gulus'), 0, 1.1), D.o); mi[md.kirp] = kis(kk + D.alt * .6, 0, 1); mi[md.gulus] = kis(X('gulus') * .8 + D.alt * .3, 0, 1.15); mi[md.saskin] = kis(X('saskin'), 0, 1.1); mi[md.yanak] = kis(X('yanak'), -.1, 1.1);
      /* gövde */
      const hv = kis(X('hava'), 0, 1); ic.rotation.set(0, X('dn') + h.tur, 0); B.kok.position.set(0, y / BOY, 0); B.kok.rotation.z = 0; if (h.dongu) { const c = .48, a = h.dongu; B.kok.rotation.z = a; B.kok.position.set(sin(a) * c, c - cos(a) * c, 0); }
      const G = B.govde; G.position.copy(P0.govde); G.position.y += X('yy') + ez * .15 + h.gdy * .012; G.rotation.set(X('gx'), X('gy'), X('gz')); G.scale.set(1 - ez * .5, 1 + ez, 1 - ez * .5); G.updateMatrix();
      B.gogus.rotation.set(X('ux'), X('uy'), X('uz')); B.boyun.rotation.set(X('kx') * .3, X('ky') * .3, X('kz') * .3); B.kafa.rotation.set(X('kx') * .7, X('ky') * .7, X('kz') * .7); { const s = 1 / G.scale.y, r = 1 / G.scale.x; B.kafa.scale.set(1 + (r - 1) * .7, 1 + (s - 1) * .7, 1 + (r - 1) * .7); }
      B.cene.rotation.x = ac * .10; B.cene.position.copy(P0.cene); B.cene.position.y -= ac * .010; B.burun.position.copy(P0.burun); B.burun.position.y += X('bur') * .0045; B.burun.rotation.z = X('bur') * .05;
      for (const y of 'LR') { const a = y === 'L' ? 1 : -1; B['kol_' + y].rotation.set(X(y + 'ax'), a * X(y + 'ay'), a * X(y + 'az')); B['kol_alt_' + y].rotation.set(X(y + 'bx'), a * X(y + 'by'), a * X(y + 'bz')); B['el_' + y].rotation.set(0, 0, a * X(y + 'cz'));
        const p = P0['ayak_' + y], pa = P0['bacak_alt_' + y], pb = P0['bacak_' + y]; v0.copy(pb).add(pa).add(p); v1.copy(v0).add(P0.govde); v1.x += a * X(y + 'fx'); v1.y += X(y + 'fy'); v1.z += X(y + 'fz'); if (D.kosu) { v1.z += D['z' + y]; v1.y += D['y' + y]; }
        m0.copy(G.matrix).invert(); v1.applyMatrix4(m0); if (hv > 0) { v1.x += (v0.x + a * X(y + 'fx') - v1.x) * hv; v1.y += (v0.y + X(y + 'fy') - .010 - v1.y) * hv; v1.z += (v0.z + X(y + 'fz') - v1.z) * hv; } // ayak yerdeyken yerinde, havadayken gövdeyi izler
        v1.sub(v0).add(l0.copy(pa).add(p)); const l = l0.length(), g = v1.length(); qB.setFromUnitVectors(l0.divideScalar(l), l1.copy(v1).divideScalar(g)); B['bacak_' + y].quaternion.copy(qB); B['bacak_alt_' + y].position.copy(pa).multiplyScalar(g / l); B['ayak_' + y].position.copy(p).multiplyScalar(g / l); // bacak ayağa doğru döner, kalan pay azıcık uzar
        q0.setFromEuler(e0.set(X(y + 'fp'), 0, 0)); q1.copy(G.quaternion).invert(); q1.slerp(v2q, hv).multiply(q0); B['ayak_' + y].quaternion.copy(qB).invert().multiply(q1); B['ayak_' + y].scale.set(1 / G.scale.x, 1 / G.scale.y, 1 / G.scale.z);
        /* kulak: kökten uca gecikir; sol kulağın ucu hep düşük */
        const dus = y === 'L' ? 1 - .9 * kis(h.dik, 0, 1) : 0, qx = X(y + 'qx') - .05, qz = X(y + 'qz'), q2 = X(y + 'q2'), q3 = X(y + 'q3'); D['d' + y] = MV.yak(D['d' + y] === undefined ? dus : D['d' + y], dus, 8, dt); const du = D['d' + y];
        B['kulak_' + y].rotation.set(kis(qx * .6, -.7, 1.3), 0, a * (qz * .7 - .02)); B['kulak2_' + y].rotation.set(kis(qx * .45 + q2 - S[y + 'qx'].v * .018 + .22 * du, -1, 1.2), 0, a * (qz * .4 - S[y + 'qz'].v * .02 - .10 * du)); B['kulak3_' + y].rotation.set(kis(qx * .3 + q3 + q2 * .5 - S[y + 'qx'].v * .026 + .95 * du, -1.1, 1.35), 0, a * (qz * .3 - S[y + 'qz'].v * .03 - .22 * du));
        /* pelerin: etek dalgası */
        const pe = max(X('pel') - .12 * X('gx') - S.gy.v * .0, -.04), w = t * (3 + 5 * kis(pe, 0, 1)), dl = .03 + .20 * kis(pe, 0, 1), o = a * .9; B['pel1_' + y].rotation.set(max(-.03, pe * .62 + X('gx') * .3 + dl * .4 * sin(w + o)), 0, X('pelz') * .35 - X('uz') * .4); B['pel2_' + y].rotation.set(max(-.05, pe * .30 + dl * sin(w - 1.1 + o)), 0, X('pelz') * .35 - S.uz.v * .02); B['pel3_' + y].rotation.set(kis(pe * .16 - S.pel.v * .02 + dl * 1.5 * sin(w - 2.2 + o), -.35, .7), 0, X('pelz') * .35 - S.pelz.v * .03 - S.gz.v * .02); }
      yay(D.t1 = D.t1 || { x: 0, v: 0 }, sin(t * (D.ad === 'bekle' ? 9 : 16)) * .34 * (D.ad === 'bekle' && sin(t * .8 + D.faz) < .1 ? 0 : 1), 6, .5, dt); B.kuyruk1.rotation.set(kis(-dy * .5, -.3, .3), D.t1.x, D.t1.x * .4);
    }
    const v2q = new THREE.Quaternion(), T = { grup, durum, guncelle, calgi: v => CL.tak(v !== false), cal(v) { if (D.ad !== 'cal' && D.ad !== 'dans') durum('cal', {}); CL.cal(v); }, ritim: CL.ritim, CL, boy: 1.02 * BOY, merkez: .48 * BOY, bak(x, y) { if (x === null || x === undefined) D.bak = null; else { D.bak = D.bak || { x: 0, y: 0 }; D.bak.x = x; D.bak.y = y; } }, el(v) { grup.updateWorldMatrix(true, true); return B.el_R.localToWorld((v || new THREE.Vector3()).set(-.034, -.006, -.018)); },
      is(ad) { if (IS[ad]) { D.is = ad; D.isS = D.isN = 0; } }, get suAn() { return D.is || D.ad; }, D, kemik: B, birak() { grup.removeFromParent(); const i = MV.boyalar.indexOf(deri.material); if (i >= 0) MV.boyalar.splice(i, 1); deri.material.dispose(); deri.skeleton.dispose(); } };
    guncelle(0, MV.zaman ? MV.zaman.t : 0); return T;
  }
  MV.kar_tavsan = { yap, isler: ['kahraman', 'kulagim', 'dans', 'kokla', 'selam', 'ziplayan', 'cam', 'takla'] };
})();
