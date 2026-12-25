/* Ayıcık: bal rengi, papyonlu ayı yavrusu. Obur, kibar, dansa bayılır. Şeker dünyasının arkadaşı. Model: model/ayicik.js (uretim/ayicik). Sahibi: ayicik ajanı.
   const K = await MV.kar_ayicik.yap() → { grup, durum(ad, veri), guncelle(dt, t), bak(x, y) | bak(null), el(v), boy, merkez, golge, birak() }
   grup başlangıcı AYAK hizası; dışarıdan yalnız konum verilir. Durumlar: bekle · mahsur · dus · in · kos {yon, hiz} · sevin · selam. el(v): şemsiyeyi tutan elin dünya konumu.
   Göz, kaş, ağız deri yüzeyine gölgelendiricide çizilir (her boyda pürüzsüz, kapak ağı yok). Kollar hedefe uzanan iki kemik; el gövdenin ve başın içine giremez.
   ORKESTRA (piyano oyunu, sahibi: orkestraci): K.calgi(true|false) çalgısını takar · K.cal(v) bir vuruş, sesin tam anında (v={guc,el:'L'|'R',sure,tus 0..1}) · K.ritim(beat, bpm) her kare (yoksa kendi sayar)
     PİJAMA: durum('uyan', {p}) p 0 → 1 (her çağrıda p'yi yenile; baştan uyutmak için önce başka duruma geç) · uyurken K.cal() onu sıçratır · p>.9'da uyanır, çanlarını alır · boyu enine yatar (başı solda), yatağın üstüne koyman yeter
     yeni durumlar: cal (veri.vurus verilirse vurur) · dans · dinle (bak(x,y) ile döner) · hazir · uyu. Yeni durumda da dışarıdan yalnız konum (ve istersen ölçek) ver. */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, kis = MV.kis, yum = MV.yum, BOY = 1.56, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const zarf = (p, a, b) => yum(0, a, p) * (1 - yum(b, 1, p));
  function yay(s, h, f, z, dt) { if (dt <= 0) return s.x; const w = 2 * PI * f, k = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = cos(k * dt), q = sin(k * dt) / k, x = s.x - h, v = s.v; s.x = h + e * (x * c + (v + z * w * x) * q); s.v = e * (v * c - (z * w * v + w * w * x) * q); return s.x; }
  /* kanal: [ad, sıklık, sönüm]. El: ex dışa, ey yukarı, ez öne (model birimi, gövde dik dururken); eb avuç burması, ew bilek yatması; po dirseğin dışa açıklığı. Ayak: fx yana, fy yukarı, fz öne, fp burun aşağı + */
  const KA = [['yy', 5, .5], ['ez', 4.6, .34], ['gx', 3.2, .6], ['gy', 3, .65], ['gz', 3.2, .5], ['ux', 3.4, .55], ['uy', 3, .6], ['uz', 3.2, .5], ['kx', 3.6, .6], ['ky', 3, .7], ['kz', 3, .5], ['dn', 2.2, .75], ['cene', 7, .6], ['gulus', 6, .8], ['saskin', 7, .8], ['yanak', 6, .5], ['hava', 9, .9], ['kasy', 6, .6], ['kasz', 6, .7], ['kul', 4, .5]];
  for (const y of 'LR') { for (const k of ['ex', 'ey', 'ez']) KA.push([y + k, 4.4, .56]); KA.push([y + 'eb', 4, .7], [y + 'ew', 3.4, .4], [y + 'po', 4, .8]); for (const k of ['fx', 'fy', 'fz', 'fp']) KA.push([y + k, 11, .8]); }
  const YUZ = `
    if(uPij>.01&&vP.y<.468&&vP.y>.095&&abs(vP.x)<.262&&!(vP.z>.150&&abs(vP.x)<.112&&abs(vP.y-.428)<.056)){ float l=dot(c,vec3(.33)); float s=smoothstep(.44,.5,abs(fract(vP.x*17.+.5)-.5)*1.0+.22); vec3 k=mix(R(255.,246.,230.),R(79.,141.,240.),s); float yk=max(smoothstep(.452,.458,vP.y),1.-smoothstep(.118,.124,vP.y)); yk=max(yk,smoothstep(.244,.248,abs(vP.x))); k=mix(k,R(255.,210.,74.),yk); if(vP.z>.05&&abs(vP.x)<.02&&abs(fract(vP.y*11.)-.5)<.17) k=R(255.,210.,74.); c=mix(c,k*(.80+.20*smoothstep(.2,.6,l)),uPij); }
    vec3 Q=vP-vec3(0.,.665,.020);
    if(Q.z>.07&&Q.y>-.17&&Q.y<.235&&abs(Q.x)<.215){
      /* burun */ { float bn=length((Q-vec3(0.,.012,.285))/vec3(.0450,.0340,.0310)), be=fwidth(bn)*.7+1e-5; vec3 bu=mix(R(74.,28.,52.),R(140.,66.,92.),smoothstep(.008,.040,Q.y)); bu=mix(bu,R(255.,232.,238.),1.-smoothstep(.85,1.1,length(vec2(Q.x/.0165,(Q.y-.0285)/.0058)))); c=mix(bu,c,smoothstep(1.-be,1.+be,bn)); }
      /* göz + kaş */
      float ya=Q.x>0.?1.:-1.; vec3 q=vec3(abs(Q.x),Q.yz)-vec3(.100,.068,.188); vec3 gx=vec3(.990,0.,-.140), gu=vec3(0.,1.,-.02);
      vec2 g=vec2(dot(q,gx),dot(q,gu))/vec2(.0560,.0690); float e=length(g), pu=length(vec2(length(dFdx(vP)),length(dFdy(vP))))*.45/.065+1e-5;
      vec3 deri=c;
      if(e<1.5){
        float ce=mix(-.34+.40*g.x*g.x,.30-.62*g.x*g.x,uGz.y), ka=1.-uGz.x, up=mix(sqrt(max(0.,1.-g.x*g.x))+.10+.5*ka*ka,ce,uGz.x)+uGz.x*ka*(.95*(1.-g.x*g.x)-.62*g.x), lo=mix(-1.3,ce,smoothstep(.25,1.,uGz.x));
        float s=max(e-1.,max((g.y-up)*.95,(lo-g.y)*.95));
        vec2 b=vec2(uBak.x*ya,uBak.y); vec2 d=(g-b)*vec2(1.,1.12); float r=length(d), ir=(.77+.09*smoothstep(.055,.10,pu))*uIri.x;
        vec3 ak=mix(R(255.,252.,246.),R(205.,205.,238.),smoothstep(.10,.95,g.y)*.75);
        vec3 iris=mix(R(92.,40.,26.),R(226.,128.,44.),smoothstep(.15,-.68,d.y)); iris=mix(iris,R(255.,196.,96.),smoothstep(.52,.02,length(d-vec2(0.,-.46)))*.70);
        float iy=1.-smoothstep(.055,.10,pu); vec3 go=mix(ak,iris,1.-smoothstep(ir-pu,ir+pu,r)); go=mix(go,R(43.,21.,64.),(1.-smoothstep(ir+.01-pu,ir+.01+pu,r))*smoothstep(ir-.075-pu,ir-.075+pu,r)); float gb=(.52+.10*(1.-iy))*uIri.y; go=mix(go,R(36.,16.,50.),1.-smoothstep(gb-pu,gb+pu,r));
        vec2 h=vec2(g.x*ya,g.y)-vec2(b.x*ya,b.y)*.75; go=mix(go,vec3(1.),1.-smoothstep(1.-min(pu*6.,.32),1.+min(pu*6.,.32),length((h-vec2(-.22,.30))/vec2(.215,.24)))); go=mix(go,vec3(1.),(1.-smoothstep(.105-pu,.105+pu,length(h-vec2(.25,-.24))))*iy); go=mix(go,vec3(1.),(1.-smoothstep(.055-pu,.055+pu,length(h-vec2(.06,-.44))))*.8*iy);
        float ic=1.-smoothstep(-pu,pu,s); c=mix(c,go,ic); duz=max(duz,ic*.88);
        float w=.055+.045*smoothstep(-.1,.8,g.y); float kon=(1.-smoothstep(w-pu,w+pu,abs(s))); 
        float lw=.075*sqrt(max(0.,1.-g.x*g.x*.86)); float kap=smoothstep(.02,.12,uGz.x)*(1.-smoothstep(lw-pu,lw+pu,abs(g.y-up)*.93))*(1.-smoothstep(1.03,1.03+pu*2.,mix(e,abs(g.x),smoothstep(.75,1.,uGz.x))));
        float ink=max(kon*(1.-smoothstep(.93,1.,uGz.x)),kap); c=mix(c,R(43.,21.,64.),ink); duz=max(duz,ink);
      }
      { vec2 k=g-vec2(.02,1.46+uKas.x); k.y-=uKas.y*k.x*.55-.20*k.x*k.x; float t=clamp(k.x,-.44,.44), kw=.105*(1.-.45*smoothstep(.0,.5,k.x)); float s=length(vec2(k.x-t,k.y))-kw; c=mix(c,R(132.,62.,30.),1.-smoothstep(-pu,pu,s)); }
      /* ağız: uAg=(açıklık, gülüş, 'o' büzülmesi) */
      c=c; vec2 m=vec2(Q.x,Q.y); if(Q.y<.0&&Q.z>.20){
        float gen=mix(.036+.030*uAg.y,.028,uAg.z)+.006*uAg.x*(1.-uAg.z), t=clamp(m.x/gen,-1.,1.), at=abs(t), kv=(.022*uAg.y+.003)*(1.-uAg.z), ka=sqrt(max(0.,1.-t*t));
        float ort=-.056-.006*uAg.y, ust=ort+kv*(at-.42)*(at-.42)*2.9*(1.-.0*uAg.x)+uAg.z*.016*ka*uAg.x, alt=ort+kv*.976*at*at-uAg.x*mix(.046,.040,uAg.z)*pow(ka,mix(.75,1.,uAg.z)), uc=ort+kv*.976;
        float ep=pu*.075, w=.0042, s=max(m.y-ust,alt-m.y), ds=abs(m.x)>gen?length(vec2(abs(m.x)-gen,m.y-uc)):s; if(uAg.x<.02) ds=abs(m.x)>gen?ds:abs(m.y-ust)*.85;
        float icte=(1.-smoothstep(-ep,ep,ds))*step(.02,uAg.x)*step(abs(m.x),gen), dis=1.-smoothstep(w-ep,w+ep,ds);
        float ci=1.-smoothstep(.0032-ep,.0032+ep,max(abs(m.x),0.)); ci*=step(ort+kv*.5*(1.-uAg.z)+uAg.z*.016*uAg.x,m.y)*(1.-uAg.z*.6)*step(m.y,-.008);
        vec2 dk=vec2(m.x/(gen*.68),(m.y-(alt+.003))/max(.026*uAg.x,.003)); float dil=1.-smoothstep(.93,1.07,length(dk));
        vec3 ag=mix(R(140.,34.,78.),R(98.,22.,66.),smoothstep(0.,-.03,m.y-ust)); ag=mix(ag,R(255.,128.,146.),dil);
        c=mix(c,R(43.,21.,64.),max(dis,ci)); c=mix(c,ag,icte*smoothstep(0.,ep*2.,-ds-w*.4)); duz=max(duz,max(max(dis,ci),icte)); }
    }`;
  const v0 = V(), v1 = V(), v2 = V(), v3 = V(), d1 = V(), d2 = V(), po = V(), m0 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), e0 = new THREE.Euler(), ZZ = V(0, 0, 1);
  let kalip = null; const kalipAl = () => kalip || (kalip = MV.modelYukle('ayicik'));
  function deriKopya(kok) { const y = kok.clone(true), ada = {}; y.traverse(o => { ada[o.name] = o; }); const asil = []; kok.traverse(o => { if (o.isSkinnedMesh) asil.push(o); });
    asil.forEach(o => { const k = ada[o.name]; k.bind(new THREE.Skeleton(o.skeleton.bones.map(b => ada[b.name]), o.skeleton.boneInverses.map(m => m.clone())), o.bindMatrix.clone()); }); return y; }
  async function yap() {
    const gl = await kalipAl(); if (!gl) throw new Error('ayıcık modeli yok'); await MV.nefes();
    const kok = deriKopya(gl.scene), B = {}, P0 = {}, M0 = {}, grup = new THREE.Group(), ic = new THREE.Group(); let deri; kok.traverse(o => { if (o.isMesh) deri = o; else if (o.name) { B[o.name] = o; P0[o.name] = o.position.clone(); } });
    for (const k in P0) { const v = V(); for (let b = B[k]; b && P0[b.name]; b = b.parent) v.add(P0[b.name]); M0[k] = v; }
    const u = { uBak: { value: new THREE.Vector2() }, uIri: { value: new THREE.Vector2(1, 1) }, uGz: { value: new THREE.Vector2() }, uKas: { value: new THREE.Vector2() }, uAg: { value: new THREE.Vector3(0, 1, 0) }, uPij: { value: 0 } };
    const hm = deri.material.map; hm.anisotropy = 8; deri.material = MV.boya({ map: hm, isl: .10, yum: .11, desen: YUZ, u }); deri.frustumCulled = false; const cz = MV.konturEkle(deri, 1.55, { geri: .36 }); if (gl.cizgi) { const i = MV.boyalar.indexOf(cz.material); if (i >= 0) MV.boyalar.splice(i, 1); cz.material.dispose(); cz.material = gl.cizgi; } else gl.cizgi = cz.material; cz.frustumCulled = false;
    ic.add(kok); ic.scale.setScalar(BOY); grup.add(ic); grup.name = 'ayicik';
    const S = {}, h = {}; KA.forEach(([k]) => { S[k] = { x: 0, v: 0 }; }); const md = deri.morphTargetDictionary, mi = deri.morphTargetInfluences;
    const D = { ad: 'bekle', s: 0, veri: {}, is: null, isS: 0, isN: 0, ara: 1.2 + MV.rnd(), faz: MV.rnd() * 6, adim: 0, yon: -1, y: 0, vy: 0, kirpT: 1 + MV.rnd() * 2, kirpS: 9, goz: 0, mutlu: 0, bak: null, gx: 0, gy: 0, ox: null, oy: 0, vx: 0, sag: 0, pap: { x: 0, v: 0 }, papx: { x: 0, v: 0 }, gob: { x: 0, v: 0 }, kL: { x: 0, v: 0 }, kR: { x: 0, v: 0 }, tut: { x: 0, v: 0 }, kuy: { x: 0, v: 0 }, kosu: 0, zL: 0, yL: 0, zR: 0, yR: 0 };
    const A1 = {}; for (const y of 'LR') { const a = M0['kol_' + y], b = M0['kol_alt_' + y], c = M0['el_' + y]; A1[y] = { s: a.clone().sub(M0.gogus), l1: b.distanceTo(a), l2: c.distanceTo(b), r1: b.clone().sub(a).normalize(), r2: c.clone().sub(b).normalize() }; }
    /* el hedefi: poz(ad, güç, 'L'|'R'|yok) duruşu karıştırır */
    const E = {}; const POZ = { // ex, ey, ez, eb, ew, po
      dinlen: [.285, .205, .060, .9, 0, .6], yukari: [.350, .535, .075, 0, 0, .9], yan: [.395, .385, .050, .2, 0, .3], gobek: [.095, .262, .235, -.9, 0, 1.2], papyon: [.160, .418, .235, -.8, 0, 1.3], cam: [.225, .440, .245, -.1, 0, .9], agiz: [.045, .500, .345, -.4, 0, 1.2], alkis: [.075, .375, .270, -1.1, 0, 1.3], ayak: [.150, .165, .260, -.2, 0, .8], arka: [.250, .200, -.105, 1.6, 0, .9], kucak: [.330, .400, .190, -.3, 0, .7], semsiye: [.360, .510, .110, 0, 0, .9] }, KE = ['ex', 'ey', 'ez', 'eb', 'ew', 'po'];
    const poz = (ad, a, y) => { const P = POZ[ad]; for (const k of 'LR') if (!y || y === k) for (let i = 0; i < 6; i++) { const n = k + KE[i]; h[n] += (P[i] - h[n]) * a; } };
    const iki = (k, v) => { h['L' + k] += v; h['R' + k] += v; }, bir = (n, f) => { if (D.isN < n) { D.isN = n; f(); } };
    const hopla = v => { if (D.y <= 0 && D.vy <= 0) { D.vy = v; D.y = 1e-4; S.ez.v += 2.2; } }, otur = a => { h.yy -= .066 * a; h.gx -= .10 * a; iki('fz', .125 * a); iki('fx', .040 * a); iki('fy', .040 * a); iki('fp', -1.15 * a); };
    const ses = (ad, o) => { if (MV.ses && MV.ses.cal && grup.visible) MV.ses.cal(ad, Object.assign({ x: D.ox || 0 }, o)); };
    function elSalla(sag, s, z) { const y = sag ? 'R' : 'L', w = s * 11.5; poz('yukari', z, y); h[y + 'ex'] += .045 * sin(w) * z; h[y + 'ey'] += .012 * cos(w * 2) * z; h[y + 'ew'] += .42 * sin(w - .7) * z; h.uz += (sag ? .07 : -.07) * z; }
    function adimla(s, hz, k) { const w = s * hz * 2 * PI; h.Lfy += k * max(0, sin(w)); h.Rfy += k * max(0, -sin(w)); }

    /* ---------- şakalar: f(p 0..1, s saniye, z zarf) ---------- */
    const IS = {
      papyon: { L: 3.0, f(p, s, z) { // papyonunu düzeltir, gururla kabarır
        const a = zarf(p, .16, .56); poz('papyon', a); h.dn = -.08; const w = sin(s * 13) * a * (p < .5 ? 1 : 0); h.Lex += .012 * w; h.Rex -= .012 * w; h.Ley += .010 * w; h.Rey -= .010 * w; D.papH = .22 * w; h.kx += .16 * a; h.gzy = -.8 * a; h.kasy += .12 * a; h.gulus = .7;
        if (p > .56) { const q = zarf((p - .56) / .44, .22, .72); bir(1, () => { S.ez.v += 1.3; }); poz('gobek', 0); poz('arka', q * .45); h.ez += .05 * q; h.ux -= .16 * q; h.kx -= .13 * q; h.kz += .10 * q; h.kamera = 1; h.gulus = 1; h.mutlu = q > .5 ? 1 : 0; h.kasy += .2 * q; } } },
      gobek: { L: 3.6, f(p, s) { // karnı guruldar: şaşırır, bakar, ovar, kıkırdar
        if (p < .34) { const q = zarf(p / .34, .2, .95); D.gobH = .30 * sin(s * 31) * q; h.saskin = .95 * q; h.cene = .45 * q; h.kasy += .35 * q; h.kx += .34 * q; h.gzy = -1 * q; iki('ex', .05 * q); iki('ey', .06 * q); h.kul += .25 * q; h.ac = .5; }
        else { const q = zarf((p - .34) / .66, .16, .82), w = s * 7; poz('gobek', q); h.Lex += .038 * cos(w) * q; h.Ley += .034 * sin(w) * q; h.Rex -= .038 * cos(w) * q; h.Rey += .034 * sin(w) * q; D.gobH = .10 * sin(w) * q; h.kz += .10 * sin(w * .5) * q; h.uz += .05 * sin(w * .5 - .6) * q; h.gulus = 1; h.cene = .35 * q; h.mutlu = p > .55 && p < .86 ? 1 : 0; h.kamera = 1; } } },
      sirt: { L: 3.6, f(p, s) { // ayı usulü sırt kaşıma: görünmez ağaca sürtünür
        const c = zarf(p, .14, .84), w = s * 9.5; h.yy += (-.030 + .022 * sin(w)) * c; h.gx -= .10 * c; h.gz += .10 * sin(w * .5) * c; h.uz -= .12 * sin(w * .5 - .4) * c; h.uy += .10 * sin(w * .5) * c; h.ez += .025 * sin(w + .5) * c; h.kx -= .16 * c; h.kz -= .08 * sin(w * .5 - .9) * c; iki('ex', .03 * c); iki('ey', (.08 + .02 * sin(w - .6)) * c); iki('ez', .05 * c); h.mutlu = p > .18 && p < .82 ? 1 : 0; h.gulus = 1; h.cene = .30 * c; h.kul += .2 * sin(w) * c; } },
      uyku: { L: 4.6, f(p, s) { // kış uykusu gelir: esner, sallanır, içi geçer, "hı!" diye uyanır
        if (p < .32) { const c = zarf(p / .32, .35, .75); poz('agiz', c, 'R'); h.Rex += .03 * c; h.kx -= .20 * c; h.cene = 1.1 * c; h.saskin = .9 * c; h.gz2 = .95 * c; h.ez += .05 * c; h.ux -= .08 * c; h.kasy += .25 * c; h.gulus = .4; }
        else if (p < .70) { const q = (p - .32) / .38, c = yum(0, .3, q); h.gz2 = .55 + .45 * yum(.1, .45, q); h.gz += .15 * sin(q * 7.5) * c; h.kz += .24 * sin(q * 7.5 - .5) * c; h.kx += .30 * c * (.7 + .3 * sin(q * 13)); h.ez -= .04 * c; h.gulus = .6; h.kul -= .35 * c; }
        else { bir(1, () => { S.ez.v += 2.6; hopla(1.1); S.kul.v += 6; }); const q = (p - .70) / .30, c = zarf(q, .06, .35); h.saskin = c; h.cene = .5 * c; h.kasy += .55 * c; h.ac = c; iki('ex', .07 * c); iki('ey', .12 * c); h.kamera = 1; if (q > .45) { const r = zarf((q - .45) / .55, .3, .7); h.gulus = 1; h.mutlu = r > .5 ? 1 : 0; h.kz += .14 * r; h.kasy += .1; } } } },
      dans: { L: 4.2, f(p, s) { // popo sallama dansı
        const c = zarf(p, .10, .90), w = s * 2 * PI * 1.65; h.gz += .15 * sin(w) * c; h.uz -= .26 * sin(w) * c; h.kz += .17 * sin(w - .5) * c; h.yy -= (.012 + .012 * cos(w * 2)) * c; h.uy += .16 * sin(w * .5) * c; h.ez += .028 * cos(w * 2 + .6) * c;
        const n = Math.floor(s * 1.65 / 2) % 2; poz(n ? 'kucak' : 'yukari', c, 'L'); poz(n ? 'yukari' : 'kucak', c, 'R'); iki('ey', .030 * cos(w * 2) * c); h.Lew += .3 * sin(w * 2) * c; h.Rew += .3 * sin(w * 2) * c; h.Lfy += .022 * max(0, sin(w)) * c; h.Rfy += .022 * max(0, -sin(w)) * c; h.Lfp += .4 * max(0, sin(w)) * c; h.Rfp += .4 * max(0, -sin(w)) * c; h.gulus = 1; h.cene = .40 * c; h.mutlu = p > .45 && p < .7 ? 1 : 0; h.kamera = 1; h.kasy += .15 * c; } },
      otur: { L: 5.0, f(p, s) { // pat diye oturur, ayaklarını sallar, kalkar
        const c = yum(.03, .13, p) * (1 - yum(.84, .94, p)); if (p > .10) bir(1, () => { S.ez.v -= 3.0; D.gob.v += 5; }); otur(c); const w = s * 5.5; iki('fp', .0); h.Lfp += .30 * sin(w) * c; h.Rfp -= .30 * sin(w) * c; h.kz += .13 * sin(w * .5) * c; h.uz += .05 * sin(w * .5 - .5) * c; poz('ayak', c * .9); h.Ley += .02 * sin(w) * c; h.Rey -= .02 * sin(w) * c; if (p > .86) h.ux += .10 * zarf((p - .86) / .14, .3, .6); h.gulus = 1; h.cene = p > .3 && p < .6 ? .35 : .1; h.kamera = p > .25 && p < .8 ? 1 : 0; h.mutlu = p > .52 && p < .66 ? 1 : 0; } },
      selam: { L: 2.4, f(p, s, z) { elSalla(D.sag, s, z); h.kamera = 1; h.gulus = 1; h.cene = .40 * z; h.kz += (D.sag ? -.14 : .14) * z; h.kasy += .15 * z; } },
      cam: { L: 3.2, f(p, s, z) { // baloncuğa patilerini dayayıp dışarı bakar
        h.gx += .13 * z; h.kx -= .04 * z; poz('cam', z); const w = s * 5; h.Ley += .035 * max(0, sin(w)) * z; h.Rey += .035 * max(0, -sin(w)) * z; h.yanak = z; h.kamera = 1; h.gzx = .5 * sin(s * 2.4) * z; h.kz += .11 * sin(s * 2.4 - .5) * z; h.kasy += .25 * z; h.ac = .5 * z; h.gulus = .85; h.cene = .2 * z; } },
      takla: { L: 3.0, f(p, s) { h.dongu = -2 * PI * yum(.12, .86, p); const c = zarf(p, .15, .85); poz('yan', c); h.cene = .55 * c; h.gulus = 1; h.mutlu = p > .3 && p < .75 ? 1 : 0; iki('fy', .03 * c); iki('fx', .02 * c); h.kamera = 1; } }
    };
    const SIRA = { bekle: ['papyon', 'gobek', 'dans', 'sirt', 'selam', 'otur', 'uyku'], mahsur: ['selam', 'cam', 'gobek', 'selam', 'takla', 'papyon'] }; let sn = Math.floor(MV.rnd() * 6);

    /* ---------- durumlar ---------- */
    const DUR = {
      bekle(s, t) { const n = sin(t * 2.0 + D.faz); h.ez += .012 * n; iki('ey', .006 * n); iki('ex', .004 * n); h.uz += .030 * sin(t * .85 + D.faz); h.gz -= .016 * sin(t * .85 + D.faz); h.kz -= .040 * sin(t * .85 + D.faz - .6); h.gulus = .8; h.dn = -.26; isler(); },
      mahsur(s, t) { const w = t * 2.1 + D.faz; h.hava = 1; h.yy += .026 * sin(t * 1.6 + D.faz); h.gz += .06 * sin(t * 1.1 + D.faz); poz('yan', .62); h.Ley += .045 * sin(w); h.Rey += .045 * sin(w + .8); h.Lew += .25 * sin(w - .8); h.Rew += .25 * sin(w); h.Lez += .03 * cos(w); h.Rez += .03 * cos(w + .8); h.Lfz += .028 * sin(w * 1.2); h.Rfz -= .028 * sin(w * 1.2); h.Lfp += .20 + .2 * sin(w * 1.2 - .8); h.Rfp += .20 - .2 * sin(w * 1.2 - .8); h.gulus = .85; h.dn = -.20; isler(); },
      dus(s, t) { const w = s * 19; h.hava = 1; poz('yukari', 1); h.Lex += .05 * cos(w); h.Ley += .07 * sin(w) - .04; h.Rex += .05 * cos(w + 1); h.Rey += .07 * sin(w + 1) - .04; h.Lew += .35 * sin(w - .8); h.Rew += .35 * sin(w); h.Lfz += .05 * sin(s * 15); h.Rfz -= .05 * sin(s * 15); h.Lfp += .4 * sin(s * 15 - .8); h.Rfp -= .4 * sin(s * 15 - .8); h.saskin = s < .5 ? 1 : .3; h.gulus = s < .5 ? .4 : 1; h.cene = .8; h.ac = 1; h.ez += .05; h.gzy = -.4; h.kasy += .5; h.kul += .5; h.dn = -.1; },
      in(s, t) { const a = t * 2.2 + D.faz, w = sin(a), k = sin(a * 2 - .6); h.hava = 1; h.gz += .13 * w; poz('semsiye', 1, 'R'); h.uz += -.06 - .03 * w; h.kz -= .08 - .07 * sin(a - .7); poz('yan', .55, 'L'); h.Ley += .035 * k; h.Lfz += .04 * k; h.Rfz -= .04 * k; h.Lfp += .30 + .25 * k; h.Rfp += .30 - .25 * k; h.gulus = 1; h.cene = .25; h.dn = -.18; h.kasy += .15;
        const p = ((s + 2.7) % 3.2) / 1.9; if (p < 1 && s > .4) { elSalla(0, s, zarf(p, .2, .8)); h.kamera = 1; h.cene = .45; } else { h.kx += .10; h.gzy = -.6; } },
      kos(s, t) { // yuvarlana yuvarlana koşar: basan ayak yerle birlikte kayar
        const hz = abs(D.veri.hiz !== undefined && abs(D.vx) < .05 ? 0 : D.vx) / BOY, f = kis(hz / .52, 1.7, 4.6); D.adim += dtS * f; const yon = D.veri.yon || (abs(D.vx) > .15 ? Math.sign(D.vx) : D.yon); D.yon = yon; h.dn = yon * 1.06; const duy = min(.5, .24 * f / max(hz, .2)), adL = duy * hz / f;
        for (const [y, o] of [['L', 0], ['R', .5]]) { const p = (D.adim + o) % 1; let z, yk, bu; if (p < duy) { z = adL * (.5 - p / duy); yk = 0; bu = 0; } else { const q = (p - duy) / (1 - duy); z = adL * (-.5 + q * q * (3 - 2 * q)); yk = .070 * sin(PI * q); bu = .85 * sin(PI * q) * (1 - 1.6 * q); } D['z' + y] = z; D['y' + y] = yk; h[y + 'fp'] += bu; h[y + 'fx'] -= .014; }
        const w = D.adim * 2 * PI; D.kosu = 1; h.yy += .026 * abs(sin(w)) - .010; h.gz += .10 * sin(w - .5); h.uz -= .12 * sin(w - .5); h.uy += .18 * sin(w); h.ky -= .10 * sin(w); h.kz -= .05 * sin(w - .9); h.gx += .17; h.kx -= .12; h.ez += .022 * cos(w * 2); D.gobH = .10 * sin(w * 2);
        poz('kucak', .75); for (const [y, o] of [['L', PI], ['R', 0]]) { h[y + 'ez'] += .115 * sin(w + o) - .05; h[y + 'ey'] += .035 * sin(w + o) - .02; h[y + 'ew'] += .25 * sin(w + o - .8); } h.gulus = 1; h.cene = .42 + .10 * sin(w * 2); h.kamera = (s % 2.4) < 1 ? 1 : 0; h.kul += -.18 + .12 * sin(w * 2); },
      sevin(s, t) { // hop hop hop, döner, alkışlar, dans eder
        const T = 5.6, q = s % T; h.gulus = 1; h.dn = -.10; h.kamera = 1; h.kasy += .25; h.cene = .58; if (q < 2.0) { const n = Math.floor(q / .62), f = (q % .62) / .62; if (f < .22) h.ez -= .10; else bir(1000 + Math.floor(s / T) * 10 + n, () => n < 3 && hopla(1.95)); poz('yukari', D.y > .02 ? 1 : .45); if (D.y > .02) iki('ey', .03); iki('ew', .3 * sin(s * 21)); h.mutlu = D.y > .05 ? 1 : 0; h.gz += .08 * (n % 2 ? 1 : -1); }
        else if (q < 2.9) { const p = (q - 2) / .9; h.tur = 2 * PI * yum(0, 1, p); poz('yan', 1); iki('ew', .25 * sin(s * 20)); adimla(s, 4, .035); h.mutlu = 1; }
        else if (q < 4.1) { const p = (q - 2.9) / 1.2, z = zarf(p, .15, .85), a = sin(s * 16); poz('alkis', z); iki('ex', .055 * (.5 + .5 * a) * z); h.ez += .025 * a * z; h.uz += .09 * sin(s * 8) * z; h.kz -= .11 * sin(s * 8 - .4) * z; }
        else IS.dans.f((q - 4.1) / 1.5, s, 1); },
      /* --- orkestra --- */
      cal(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b), vu = Math.exp(-CL.s * 8) * CL.guc; h.dn = -.14; h.gulus = 1; h.cene = .10 + .42 * vu; h.ez += -.055 * vu + .012 * k; h.kx += .08 * vu; h.uz += .035 * sa; h.kz -= .05 * sin(b * PI - .5); h.kamera = b % 8 > 3 ? 1 : 0; h.mutlu = b % 16 > 12.5 && b % 16 < 15 ? 1 : 0; h.gz += .07 * sa; h.uz -= .13 * sa; h.yy -= .012 * k; D.gobH += .16 * vu; h.kz += (CL.el === 'L' ? -.10 : .10) * vu; h.kasy += .2 * vu; h.gzx = (CL.el === 'L' ? .5 : -.5) * vu; },
      dans(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b), q = b % 16; h.dn = -.10; h.gulus = 1; h.kamera = 1; h.cene = .38; h.mutlu = q > 4 && q < 8 ? 1 : 0; h.gz += .07 * sa; h.uz -= .10 * sa; h.kz += .10 * sin(b * PI - .5); h.ez -= .035 * k; h.Lfy += .030 * max(0, sa); h.Rfy += .030 * max(0, -sa); poz('kucak', 1); iki('ey', .10 * (.55 + .30 * sa) - .05); if (q > 13 && q < 15) h.tur = 2 * PI * yum(13, 15, q); h.gz += .06 * sa; h.uz -= .16 * sa; h.yy -= .016 * k; D.gobH += .18 * k; h.kasy += .2; },
      dinle(s, t) { const b = CL.b, sa = sin(b * PI), k = MV.calgi.sek(b); h.dn = -.08; h.gulus = .9; h.kul += .45 * 1; h.kz += .15 + .05 * sa; h.kx += .06 * k; h.uz += .03 * sa; h.gz += .02 * sa; h.ez += .012 * k; h.saskin = s < .5 ? .5 : 0; h.mutlu = b % 12 > 8 && b % 12 < 11 ? 1 : 0; },
      hazir(s, t) { h.dn = -.10; h.gulus = 1; h.kul += .45 * .6; h.ez += .03 + .010 * sin(t * 5); h.kx -= .07; h.saskin = .3; h.cene = .28; h.kamera = 1; bir(2000, () => hopla(.9)); },
      /* pijamalı ayının komik uyanışı: veri.p 0 → 1 (hedefe yumuşak gider). Yatar, her vuruşta (K.cal) sıçrar, doğrulup geri devrilir, sallanır, esner, zıplayıp uyanır */
      uyan(s, t) { const P = D.up = MV.yak(D.up === undefined ? 0 : D.up, kis(D.veri.p || 0, 0, 1), 3.2, dtS), j = Math.exp(-D.sic * 3.2), n = sin(t * 1.7); D.gec = 1; h.dn = 0;
        const dog = yum(.26, .42, P) * (1 - yum(.46, .54, P)) * .55 + yum(.60, .72, P); D.yatH = 1.42 * (1 - dog) - .22 * j * (P < .7 ? 1 : 0); const yt = kis(D.yat / 1.42, 0, 1);
        h.gz2 = P > .93 ? 0 : 1 - .75 * j * (.3 + P) - .35 * yum(.7, .9, P); h.gulus = .5 + .5 * P; h.ez += (.030 * n - .02) * (1 - P) + .10 * j; h.kul += .5 * j; h.saskin = .8 * j; h.kasy += .3 * j; h.cene = P < .3 ? .10 + .10 * n + .3 * j : .1 + .4 * j; h.kz += .10 * yt; iki('ey', .20 * j * yt); iki('fy', .03 * j); D.gobH += .2 * j;
        if (P > .62 && P <= .93) { const f = sin(s * 2.1); h.gz += .16 * f; h.uz -= .10 * f; h.kz += .22 * sin(s * 2.1 - .7); h.kx += .22 + .06 * n; if (P > .74) { const z = zarf(kis((P - .74) / .19, 0, 1), .25, .8); poz('agiz', z, 'R'); h.cene = 1.1 * z; h.kx -= .4 * z; h.gz2 = max(h.gz2, .9 * z); h.saskin = .8 * z; } }
        if (P > .93) { D.yatH = 0; h.kamera = 1; h.gulus = 1; h.cene = .6; h.mutlu = s % 3 < .8 ? 1 : 0; poz('yukari', D.y > .02 ? 1 : .35); bir(5000, () => hopla(2.1)); } },
      uyu(s, t) { const n = sin(t * 1.7 + D.faz); h.dn = -.2; h.gz2 = 1; h.gulus = .6; h.kx += .30 + .03 * n; h.kz += .17; h.gx += .05; h.ez += .030 * n - .03; h.cene = .07 + .07 * n; },
      selam(s, t) { DUR.bekle(s, t); if (!D.is) { D.is = 'selam'; D.isS = D.isN = 0; } }
    };
    let dtS = 0;
    function isler() { if (!D.is) { if ((D.ara -= dtS) > 0) return; const L = CL.acik ? ['sirt', 'dans'] : SIRA[D.ad === 'mahsur' ? 'mahsur' : 'bekle']; D.is = L[sn++ % L.length]; D.isS = 0; D.isN = 0; D.sag = (sn >> 1) & 1; D.ara = 1 + MV.rnd() * 1.8; }
      const I = IS[D.is], p = (D.isS += dtS) / I.L; if (p >= 1) { D.is = null; return; } I.f(p, D.isS, zarf(p, .16, .82)); }
    function durum(ad, veri) { if (!DUR[ad]) ad = 'bekle'; D.veri = veri || {}; if (ad === 'cal' && !CL.acik) CL.tak(); if (ad === 'cal' && D.veri.vurus !== undefined) CL.vurus(D.veri); if (ad === D.ad) return; const eski = D.ad; if ((eski === 'in' || eski === 'dus') && ad !== 'in' && ad !== 'dus') { S.ez.v -= 2.4; D.gob.v += 4; } if (ad === 'uyan') { CL.tak(false); D.up = 0; D.gec = D.gecA = 1; D.yat = D.yatH = 1.42; } D.ad = ad; D.s = 0; D.is = null; D.isN = 0; D.ara = .8 + MV.rnd() * .8; if (ad === 'dus') S.ez.v += 1.5; if (ad === 'kos') D.ox = null; }
    const it = (v, cx, cy, cz, rx, ry, rz) => { const x = (v.x - cx) / rx, y = (v.y - cy) / ry, z = (v.z - cz) / rz, L = Math.sqrt(x * x + y * y + z * z); if (L < 1 && L > 1e-4) v.set(cx + x / L * rx, cy + y / L * ry, cz + z / L * rz); };

    /* çalgı: kollar her şeyden sonra çalgıya uzanır */
    const gM = new THREE.Vector3(); for (let b = B.gogus; b && P0[b.name]; b = b.parent) gM.add(P0[b.name]); const CL = MV.calgi.sahip({ B, P0, kok: gM, ad: 'can', tut: [.030, -.022, .014], pol: [.8, -.55, -.2], yer: [0, 0, 0, 0, 0, 0, 1], ayar: C => { C.yer = [.292, .438, .180]; } });
    function guncelle(dt, t) { guncelle0(dt, t); dt = min(dt, .05); CL.guncelle(dt, t === undefined ? MV.zaman.t : t, D.ad === 'sevin' ? 'kaldir' : D.ad === 'cal' || D.ad === 'hazir' || D.ad === 'dans' ? 'cal' : 'dinlen', 1); }
    /* gecelik: takke (kafayı izler, ucu sallanır) + pijama çizgileri (gölgelendirici) */
    let tk = null; const TK = []; D.sic = 9; D.gec = 0; D.gecA = 0; D.yat = D.yatH = 0; D.tkx = { x: 0, v: 0 };
    function takke() { const C_ = MV.calgi, mv = new THREE.Color('#4f8df0'), be = new THREE.Color('#fff6e6'), sa = new THREE.Color('#ffd24a'); tk = new THREE.Group(); let ust = tk; const cz = y => (Math.floor(y / .034 + 100) % 2 ? be : mv);
      const Y = C_.yapici(); Y.ekle(C_.torna([[.110, -.012], [.150, -.020], [.164, 0], [.158, .022], [.138, .030], [.110, .028]], 30), 4, be); Y.ekle(C_.torna([[.142, .020], [.140, .050], [.124, .088], [.096, .118], [.050, .132], [0, .134]], 30), 4, (x, y) => cz(y)); tk.add(C_.ag(Y.bitir(2)));
      const r = [.094, .074, .052, .030], L = [.080, .078, .072]; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.y = i ? L[i - 1] : .094; const y = C_.yapici(), a = i * .080 + .1; y.ekle(C_.torna([[0, -r[i] * .55], [r[i] * .8, -r[i] * .3], [r[i], 0], [(r[i] + r[i + 1]) / 2 + .003, L[i] * .5], [r[i + 1], L[i]], [r[i + 1] * .7, L[i] + r[i + 1] * .5], [0, L[i] + r[i + 1] * .7]], 20), 4, (x, y_) => cz(y_ + a)); if (i === 2) y.ekle(C_.kure(.046, 16, 12), 4, sa, new THREE.Matrix4().makeTranslation(0, L[2] + .035, 0)); g.add(C_.ag(y.bitir(2))); ust.add(g); ust = g; TK.push(g); }
      tk.position.set(.006, .872, -.012).sub(M0.kafa); B.kafa.add(tk); }
    function gecelik(dt) { D.gecA = MV.yak(D.gecA, D.gec, 9, dt); u.uPij.value = D.gecA; if (D.gecA > .02 && !tk) takke(); if (!tk) return; tk.visible = D.gecA > .02; tk.scale.setScalar(max(.001, D.gecA)); yay(D.tkx, S.kz.v * -.05 - S.gz.v * .05 + D.yat * .25, 2.6, .22, dt); TK.forEach((g, i) => { g.rotation.set(.10 - S.ez.v * .03, 0, -.42 - i * .12 + D.tkx.x); }); }
    function guncelle0(dt, t) {
      dt = min(dt, .05); if (t === undefined) t = MV.zaman.t; dtS = dt; D.s += dt; for (const k in S) h[k] = 0; h.gz2 = h.ac = h.mutlu = h.tur = h.dongu = h.kamera = h.gzx = h.gzy = 0; D.kosu = 0; D.papH = D.gobH = 0; for (const y of 'LR') for (let i = 0; i < 6; i++) h[y + KE[i]] = POZ.dinlen[i];
      grup.getWorldPosition(v0); if (D.ox !== null && dt > 0) D.vx += ((v0.x - D.ox) / dt - D.vx) * min(1, dt * 14); else D.vx = 0; const vy = D.ox !== null && dt > 0 ? kis((v0.y - D.oy) / dt, -9, 9) : 0; D.ox = v0.x; D.oy = v0.y;
      D.sic = CL.s; if (D.ad !== 'uyan') { D.yatH = 0; if (D.ad !== 'uyu') D.gec = 0; } DUR[D.ad](D.s, t); D.yat = MV.yak(D.yat, D.yatH, 9, dt); gecelik(dt);
      if (D.y > 0 || D.vy > 0) { D.vy -= 9.5 * dt; D.y += D.vy * dt; if (D.y <= 0) { S.ez.v -= min(3, abs(D.vy) * 1.25); D.gob.v -= D.vy * 2; D.y = 0; D.vy = 0; } } if (D.y > .015) { iki('fp', D.y > .07 && D.vy > -1.2 ? .5 : -.12); iki('fy', -.006); }
      /* bakış */
      let gx = h.gzx, gy = h.gzy; if (D.bak && !h.kamera) { v1.set(D.bak.x - v0.x, D.bak.y - v0.y - .95, 2.6); const L = v1.length(), a = kis(Math.atan2(v1.x, v1.z) - S.dn.x, -1.2, 1.2), ph = Math.asin(v1.y / L); h.ky += a * .6; h.kx -= ph * .5; gx += a * .55; gy += ph * .9; }
      else { const a = kis(-S.dn.x, -1.1, 1.1); h.ky += a * (h.kamera ? .74 : .35); gx += a * (h.kamera ? .22 : .5); if (!h.kamera && D.ad !== 'dus') gx += .28 * sin(Math.floor(t * .55 + D.faz) * 2.4); }
      D.gx = MV.yak(D.gx, kis(gx, -1, 1), 13, dt); D.gy = MV.yak(D.gy, kis(gy, -1, 1), 13, dt); u.uBak.value.set(D.gx * .21, D.gy * .20);
      if (D.ilk === undefined) { D.ilk = 1; KA.forEach(([k]) => { S[k].x = h[k]; }); }
      for (let i = 0; i < KA.length; i++) { const k = KA[i]; yay(S[k[0]], h[k[0]], k[1], k[2], dt); }
      const X = k => S[k].x, ez = kis(X('ez'), -.24, .24), gul = kis(X('gulus'), 0, 1.1), sas = kis(X('saskin'), 0, 1.1);
      /* yüz */
      D.kirpS += dt; if ((D.kirpT -= dt) < 0) { D.kirpT = 1.6 + MV.rnd() * 3.2; D.kirpS = MV.rnd() < .2 ? -.24 : 0; } const ks = D.kirpS < 0 ? D.kirpS + .24 : D.kirpS, kp = ks < .20 ? min(1, 1.6 - abs(ks / .10 - 1) * 1.6) : 0;
      D.goz = MV.yak(D.goz, h.gz2, 16, dt); D.mutlu = MV.yak(D.mutlu, h.mutlu, 17, dt); u.uGz.value.set(kis(max(kp, D.goz, D.mutlu * 1.02), 0, 1), D.mutlu > .02 ? kis(D.mutlu * 1.6, 0, 1) : 0);
      u.uIri.value.set(1 - .10 * sas, 1 - .20 * sas); u.uKas.value.set(kis(X('kasy') + .30 * sas, -.2, .7) - .16 * max(kp * .5, D.goz) + .10 * D.mutlu, X('kasz') - .35 * D.mutlu - .2 * sas);
      mi[md.kirp] = u.uGz.value.x; mi[md.gulus] = gul; mi[md.saskin] = sas; mi[md.yanak] = kis(X('yanak') + .35 * D.mutlu, -.1, 1.1);
      const ac = kis(X('cene'), 0, 1.2); B.cene.rotation.x = ac * .16; B.cene.position.copy(P0.cene); B.cene.position.y -= ac * .010; u.uAg.value.set(ac < .04 ? 0 : ac, gul, kis(sas * 1.15 - .1, 0, 1));
      /* gövde */
      const hv = kis(X('hava'), 0, 1); B.kok.position.set(0, D.y / BOY, 0); B.kok.rotation.z = 0; ic.rotation.set(0, X('dn') + h.tur, 0); ic.position.y = .020 * (1 - hv); if (D.yat > .002) { const a = -D.yat, c = .50; B.kok.rotation.z = -a; B.kok.position.set(sin(-a) * c, c + (.262 - c) * sin(D.yat) - cos(a) * c + D.y / BOY, 0); }
      if (h.dongu) { const c = .50, a = h.dongu; B.kok.rotation.z = a; B.kok.position.set(sin(a) * c, c - cos(a) * c, 0); }
      const G = B.govde; G.position.copy(P0.govde); G.position.y += X('yy') + ez * .17; G.rotation.set(X('gx'), X('gy'), X('gz')); G.scale.set(1 - ez * .55, 1 + ez, 1 - ez * .55); G.updateMatrix(); B.gogus.rotation.set(X('ux'), X('uy'), X('uz'));
      B.boyun.rotation.set(X('kx') * .3, X('ky') * .30, X('kz') * .3); B.kafa.rotation.set(X('kx') * .7, X('ky') * .70, X('kz') * .7); { const s = 1 / G.scale.y, r = 1 / G.scale.x; B.kafa.scale.set(1 + (r - 1) * .6, 1 + (s - 1) * .6, 1 + (r - 1) * .6); }
      /* kollar */
      for (const y of ['L', 'R']) { const a = y === 'L' ? 1 : -1, A_ = A1[y];
        v1.set(X(y + 'ex'), X(y + 'ey'), X(y + 'ez')); it(v1, 0, .280, .0, .232, .260, .222); it(v1, 0, .665, .030, .300, .245, .290); v1.x = max(v1.x, .058); v1.x *= a; v1.y -= M0.gogus.y; v1.sub(A_.s); // omuzdan hedefe
        const L0 = A_.l1 + A_.l2; let d = v1.length(), st = kis(d / (L0 * .985), 1, 1.30); if (d < 1e-4) d = 1e-4; v1.multiplyScalar(1 / d); d = min(d, L0 * .999 * st); const l1 = A_.l1 * st, l2 = A_.l2 * st, ca = kis((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca), p_ = X(y + 'po');
        po.set(a * (.35 + .65 * p_), -.55, -.55 + .1 * p_); po.addScaledVector(v1, -po.dot(v1)).normalize(); d1.copy(v1).multiplyScalar(ca).addScaledVector(po, sa); v2.copy(v1).multiplyScalar(d).addScaledVector(d1, -l1).normalize(); d2.copy(v2);
        q1.setFromUnitVectors(A_.r1, d1); q2.setFromUnitVectors(A_.r2, d2); const bu = a * X(y + 'eb'); q0.setFromAxisAngle(d2, bu * .45); q3.setFromAxisAngle(d2, bu); q3.multiply(q2); q2.premultiply(q0);
        q0.setFromAxisAngle(ZZ, -a * kis(X(y + 'ew'), -.7, .7)); q3.premultiply(q0); // bilek
        B['kol_' + y].quaternion.copy(q1); q1.invert(); B['kol_alt_' + y].quaternion.copy(q1).multiply(q2); q2.invert(); B['el_' + y].quaternion.copy(q2).multiply(q3); B['kol_alt_' + y].position.copy(P0['kol_alt_' + y]).multiplyScalar(st); B['el_' + y].position.copy(P0['el_' + y]).multiplyScalar(st);
        /* bacak: ayak yerdeyken kök uzayında sabit, havadayken gövdeyi izler; bacak ayağa doğru döner ve uzar */
        const pb = P0['bacak_' + y], pd = P0['bacak_alt_' + y], pf = P0['ayak_' + y]; v2.copy(pb).add(pd).add(pf); v3.copy(v2); v0.copy(v2).add(P0.govde); v0.x += a * X(y + 'fx'); v0.y += X(y + 'fy'); v0.z += X(y + 'fz'); if (D.kosu) { const dn = S.dn.x, w = D.yon * D['z' + y]; v0.x += w * cos(dn); v0.z += w * sin(dn); v0.y += D['y' + y]; }
        m0.copy(G.matrix).invert(); v0.applyMatrix4(m0); if (hv > 0) { v3.x += a * X(y + 'fx'); v3.y += X(y + 'fy') - .010; v3.z += X(y + 'fz'); v0.lerp(v3, hv); }
        v3.copy(pd).add(pf); const l0 = v3.length(); v3.normalize(); v0.sub(pb); const l = max(v0.length(), .045); v0.normalize(); q1.setFromUnitVectors(v3, v0); q0.identity().slerp(q1, .62); B['bacak_' + y].quaternion.copy(q0); // kalan kısmı alt bacak alır
        const sr = l / l0; v0.multiplyScalar(l); q2.copy(q0).invert(); v0.applyQuaternion(q2); v3.copy(pd).add(pf); B['bacak_alt_' + y].position.copy(pd).addScaledVector(v1.copy(v0).sub(v3), .42); B['ayak_' + y].position.copy(v0).sub(B['bacak_alt_' + y].position); B['bacak_alt_' + y].quaternion.identity();
        q3.copy(G.quaternion).invert().slerp(q1.identity(), hv); q1.setFromEuler(e0.set(X(y + 'fp'), 0, 0)); q3.multiply(q1); B['ayak_' + y].quaternion.copy(q2).multiply(q3); B['ayak_' + y].scale.set(1 / G.scale.x, 1 / G.scale.y, 1 / G.scale.z); }
      /* gecikmeli parçalar: papyon, göbek, kulaklar, perçem, kuyruk */
      const iv = kis((D.vy + vy) * .06, -.30, .30); yay(D.pap, D.papH + S.uz.v * .05 - S.kz.v * .02, 4.6, .20, dt); yay(D.papx, -iv * .9 - S.ez.v * .04, 5, .22, dt); B.papyon.rotation.set(kis(D.papx.x, -.22, .30), 0, kis(D.pap.x, -.30, .30));
      yay(D.gob, D.gobH - iv * .5 - S.ez.v * .05, 5.2, .18, dt); const gb = kis(D.gob.x, -.28, .28); B.gobek.position.copy(P0.gobek); B.gobek.position.y += gb * .045; B.gobek.scale.set(1 + gb * .10, 1 - gb * .08, 1 + gb * .12);
      yay(D.kL, X('kul') - iv * 1.1 - S.kz.v * .035, 4.4, .26, dt); yay(D.kR, X('kul') - iv * 1.1 + S.kz.v * .035, 4.1, .26, dt); const kf = ((t + D.faz) % 3.7), kc = kf < .32 ? .30 * sin(kf / .32 * PI * 3) * (1 - kf / .32) : 0; B.kulak_L.rotation.set(-S.kx.v * .02, 0, kis(D.kL.x + kc, -.42, .34)); B.kulak_R.rotation.set(-S.kx.v * .02, 0, -kis(D.kR.x, -.42, .34));
      yay(D.tut, -iv * 1.3 - S.kz.v * .06, 4.8, .18, dt); B.tutam.rotation.set(kis(-iv * 1.2 - S.kx.v * .05, -.45, .45), 0, kis(D.tut.x, -.45, .45)); yay(D.kuy, sin(t * (D.ad === 'bekle' ? 6 : 13)) * .30 * gul - S.gz.v * .05, 5, .4, dt); B.kuyruk1.rotation.set(-iv * .6, D.kuy.x, 0);
      K.golge.x = 0; if (D.ad === 'uyan' && D.up > .9 && !CL.acik) CL.tak();
    }
    const K = { grup, durum, guncelle, calgi: v => CL.tak(v !== false), cal(v) { if (D.ad === 'uyan' && !CL.acik) { CL.s = 0; CL.guc = 1; return; } if (D.ad !== 'cal' && D.ad !== 'dans' && D.ad !== 'uyan') durum('cal', {}); CL.cal(v); }, ritim: CL.ritim, CL, boy: .96 * BOY, merkez: .49 * BOY, bak(x, y) { if (x === null || x === undefined) D.bak = null; else { D.bak = D.bak || { x: 0, y: 0 }; D.bak.x = x; D.bak.y = y; } }, el(v) { grup.updateWorldMatrix(true, true); return B.el_R.getWorldPosition(v || V()); },
      is(ad) { if (IS[ad]) { D.is = ad; D.isS = D.isN = 0; } }, golge: { x: 0, z: 0 }, get suAn() { return D.is || D.ad; }, D, B, u, birak() { grup.removeFromParent(); const i = MV.boyalar.indexOf(deri.material); if (i >= 0) MV.boyalar.splice(i, 1); deri.material.dispose(); deri.skeleton.dispose(); } };
    guncelle(0, MV.zaman.t); return K;
  }
  MV.kar_ayicik = { yap, isler: ['papyon', 'gobek', 'sirt', 'uyku', 'dans', 'otur', 'selam', 'cam', 'takla'] };
})();
