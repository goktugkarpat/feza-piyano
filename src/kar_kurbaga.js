/* Kurbağa: tombul, hoplayan, gırtlağını balon gibi şişiren tahta blok ustası. Model: model/kurbaga.js. Kaynak: uretim/karakter/js/kurbaga.js (kur.py birleştirir). Sahibi: karakter.
   const K = await MV.kar_kurbaga.yap() → ortak API için uretim/karakter/API.md
   Durumlar: bekle dinle cal dans sevin uyu selam kos git · zipla {x,y,z,sure,yuk,bitti} (nilüferden nilüfere) · vrakla */
/* ---------- MV.karTemel: dört arkadaşın (kurbağa, inek, ceviz, arı) ortak iskelet, yay, göz, ağız ve durum motoru.
   Kaynak: uretim/karakter/js/_temel.js; her kar_*.js dosyasına aynen konur (dosyalar tek başına da çalışsın diye), ilk yüklenen kullanılır. ---------- */
(function () {
  'use strict'; if (MV.karTemel) return;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, flo = Math.floor, kis = MV.kis, yum = MV.yum, T3 = THREE;
  const zarf = (p, a, b) => yum(0, a, p) * (1 - yum(b, 1, p));
  function yay(s, h, f, z, dt) { if (dt <= 0) return s.x; const w = 2 * PI * f, k = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = cos(k * dt), q = sin(k * dt) / k, x = s.x - h, v = s.v; s.x = h + e * (x * c + (v + z * w * x) * q); s.v = e * (v * c - (z * w * v + w * w * x) * q); return s.x; }
  const KA0 = [['yy', 5, .5], ['ez', 5.2, .34], ['gx', 3.6, .55], ['gy', 3.4, .6], ['gz', 3.6, .5], ['ux', 3.8, .5], ['uy', 3.4, .55], ['uz', 3.6, .5], ['kx', 4, .5], ['ky', 3.2, .65], ['kz', 3.4, .5], ['bo', 4, .6], ['dn', 2.4, .75], ['cene', 8, .6], ['gulus', 6, .8], ['saskin', 7, .8], ['yanak', 7, .42], ['hava', 9, .9]];
  for (const y of 'LR') { for (const k of ['ax', 'ay', 'az']) KA0.push([y + k, 3.8, .5]); for (const k of ['bx', 'by', 'bz']) KA0.push([y + k, 3.4, .42]); for (const k of ['cx', 'cy', 'cz']) KA0.push([y + k, 3.2, .36]); for (const k of ['fx', 'fy', 'fz', 'fp']) KA0.push([y + k, 11, .8]); for (const k of ['ix', 'iy', 'iz']) KA0.push([y + k, 8.5, .62]); KA0.push([y + 'iw', 6, .9]); }
  const n4 = v => (+v).toFixed(5), v3 = a => `vec3(${a.map(n4)})`, rgb = a => `R(${a.map(v => (+v).toFixed(1))})`;
  const gozGLSL = G => `
    vec2 q=vU; float ya=q.x>0.?1.:-1.; q.x-=2.*ya; vec2 q0=q; vec2 b=uBak; b.x-=ya*.12; float bl=length(b); b*=min(1.,.42/max(bl,1e-4));
    c=mix(R(255.,253.,247.),R(196.,210.,240.),smoothstep(.30,1.,q.y)*.8);
    vec2 d=(q-b)*vec2(1.,1.07); float r=length(d), ir=${n4(G.ir || .665)}*uIri.x;
    vec3 iris=mix(${rgb(G.i1)},${rgb(G.i2)},smoothstep(.25,-.62,d.y)); iris=mix(iris,${rgb(G.i3)},smoothstep(.62,.05,length(d-vec2(0.,-.42)))*.75); { float an=atan(d.y,d.x); iris*=1.+.10*sin(an*15.+sin(an*7.)*2.)*smoothstep(.40,.60,r); }
    c=mix(iris,c,ks(ir,r)); c=mix(c,R(43.,21.,64.),ks(ir-.055,r)*(1.-ks(ir+.025,r)));
    { float pr=${G.yatay ? 'length(d*vec2(.86,1.12))' : 'r'}; c=mix(R(34.,15.,50.),c,ks(${n4(G.pr || .425)}*uIri.y,pr)); }
    vec2 h=q-b*.75; c=mix(vec3(1.),c,ks(1.,length((h-vec2(-.215,.285))/vec2(.185,.215)))); c=mix(vec3(1.),c,ks(.092,length(h-vec2(.215,-.235)))); c=mix(vec3(1.),c,1.-(1.-ks(.05,length(h-vec2(.02,-.40))))*.8);
    duz=.86;
    { vec2 gz=uGz; float xx=q0.x*q0.x, ka=mix(-.38,.46,smoothstep(.45,1.,gz.x)), kb=mix(-.30,.66,gz.y), yu=mix(1.45,-.40,gz.x)+ka*xx, yl=mix(-1.45,.26,gz.y)-kb*xx, su=step(.5,gz.y);
      float ort=mix(yu,yl,su), tam=smoothstep(.62,.93,max(gz.x,gz.y)); yu=mix(yu,mix(1.45,ort,tam),su); yl=mix(mix(yl,ort,tam*step(.3,gz.x)),yl,su);
      float kp=max(max(ks(yu,q0.y),1.-ks(yl,q0.y)),step(.97,tam)), d=mix(mix(9.,abs(q0.y-yu)/sqrt(1.+4.*ka*ka*xx),step(.02,gz.x)),abs(q0.y-yl)/sqrt(1.+4.*kb*kb*xx),step(.02,gz.y)*step(gz.x,.3));
      float ku=mix(1.,smoothstep(1.0,.35,abs(q0.x)),tam)*.085*smoothstep(.14,.30,max(gz.x,gz.y))+.004, cz=1.-ks(ku,d); c=mix(c,${rgb(G.kapak)}*mix(.86,1.12,smoothstep(-.9,.9,q0.y)),kp); duz=mix(duz,mix(.5,.92,tam),kp); c=mix(c,R(43.,21.,64.),cz); duz=max(duz,cz); }`;
  const deriGLSL = o => { const G = o.goz, A = o.agiz, Z = o.gozOlcu; return `
    ${o.once || ''}
    { vec3 k=vP; k.x=abs(k.x); k-=${v3(Z.c)}; vec3 kl=vec3(dot(k,${v3(Z.m[0])}),dot(k,${v3(Z.m[1])}),dot(k,${v3(Z.m[2])}))/${v3(Z.r)}; float l=length(kl), e=fwidth(l)*.8+1e-5; if(kl.z>-.75${o.gozKosul ? '&&' + o.gozKosul : ''}){ c=mix(c,${rgb(G.halka)},(1.-smoothstep(1.105-e,1.105+e,l))*(1.-uKap)); float ht=(1.-smoothstep(1.10,1.50,l))*uKap; c=mix(c,${rgb(G.kapak)},ht); duz=max(duz,ht*.92); } }
    { vec3 kn=normalize(vN), kg=normalize(-vG); float kf=1.-max(dot(kn,kg),0.), ku=dot(kn,vec3(-.45,.80,.10)); c=mix(c,min(c*1.25+${o.isik || 'vec3(.10,.09,.05)'},1.),smoothstep(.42,.80,kf)*smoothstep(.05,.65,ku)*.85); c=mix(c,c*vec3(.70,.74,1.04)+vec3(.0,.005,.045),smoothstep(.35,.85,kf)*smoothstep(.1,.8,-ku)*.4); }
    { vec3 Q=vP-${v3(o.bas)}; float al=atan(Q.x,Q.z+${n4(A.oz || 0)}); Q.x=al*${n4(A.R)}; if(Q.z>${n4(A.z0)}&&Q.z<${n4(A.z1 || 9)}&&Q.y<${n4(A.y + (A.ust || .09))}&&Q.y>${n4(A.y - (A.alt || .13))}&&abs(Q.x)<${n4(A.enc || A.g1 * 1.5)}${A.kosul ? '&&' + A.kosul : ''}){
      float gen=mix(${n4(A.g0)}+${n4(A.g1 - A.g0)}*uAg.y,${n4(A.go || A.g0)},uAg.z)+${n4(A.ga || .010)}*uAg.x*(1.-uAg.z), t=clamp(Q.x/gen,-1.,1.), kv=(${n4(A.kv)}*uAg.y+.003)*(1.-uAg.z), ka=sqrt(max(0.,1.-t*t));
      float ort=${n4(A.y)}-${n4(A.in || .008)}*uAg.y-.004*uAg.z*uAg.x, ust=ort+kv*t*t+uAg.z*${n4((A.ac || .055) * .46)}*ka*uAg.x${A.dudak ? `+${n4(A.dudak)}*(1.-uAg.z)*exp(-Q.x*Q.x/.00012)` : ''}, alt=ort+kv*t*t-uAg.x*mix(${n4(A.ac || .055)},${n4((A.ac || .055) * .65)},uAg.z)*pow(ka,mix(.85,1.,uAg.z));
      float s=max(Q.y-ust,alt-Q.y); s=max(s,(abs(Q.x)-gen)*.6); float e=length(vec2(length(dFdx(vP)),length(dFdy(vP))))*.7071+1e-7, w=${n4(A.w || .0054)};
      float ds=abs(Q.x)>gen?length(vec2(abs(Q.x)-gen,Q.y-ort-kv)):uAg.x<.02?abs(Q.y-ust)*.9:s;
      float icte=(1.-smoothstep(-e,e,ds))*step(.02,uAg.x), dis=1.-smoothstep(w-e,w+e,ds);
      vec2 dk=vec2(Q.x/(gen*.64),(Q.y-(alt+.003))/max(${n4((A.ac || .055) * .55)}*uAg.x+.003,.003)); float dil=1.-ks(1.,length(dk));
      vec3 ag=mix(R(168.,44.,88.),R(104.,22.,68.),smoothstep(.0,-.05,Q.y-ust)); vec3 dr=mix(R(255.,120.,142.),R(255.,164.,176.),smoothstep(1.,.2,length(dk))); dr*=1.-.22*(1.-smoothstep(.0,.004,abs(Q.x)))*step(length(dk),.75); ag=mix(ag,dr,dil);
      ${A.dis ? `{ float dt=ust-Q.y, dg=${n4(A.dis[0])}, dh=${n4(A.dis[1])}*min(1.,uAg.x*1.6)*(1.-uAg.z*.8); float ts=max(abs(abs(Q.x)-dg*.5)-dg*.5+.0004,dt-dh); ts=max(ts,-(dh-dt)-.05); float dd=(1.-smoothstep(-e,e,ts))*step(-.02,dt); vec3 dc=mix(R(255.,252.,240.),R(214.,204.,232.),smoothstep(.25,0.,dt/max(dh,.001))); dc=mix(dc,R(43.,21.,64.),(1.-smoothstep(.0011-e*.5,.0011+e*.5,abs(Q.x)))*.75); ag=mix(ag,R(43.,21.,64.),(1.-smoothstep(.0028-e,.0028+e,ts))*step(-.02,dt)); ag=mix(ag,dc,dd); }` : ''}
      c=mix(c,R(43.,21.,64.),dis); c=mix(c,ag,icte*smoothstep(0.,e*2.,-ds-w*.35)); duz=max(duz,max(dis,icte)); } }
    ${o.sonra || ''}`; };
  const v0 = new T3.Vector3(), v1 = new T3.Vector3(), vA = new T3.Vector3(), vB = new T3.Vector3(), vC = new T3.Vector3(), vD = new T3.Vector3(), m0 = new T3.Matrix4(), q0 = new T3.Quaternion(), q1 = new T3.Quaternion(), qa = new T3.Quaternion(), qb = new T3.Quaternion(), qc = new T3.Quaternion(), e0 = new T3.Euler();
  function deriKopya(kok) { const y = kok.clone(true), ada = {}; y.traverse(o => { ada[o.name] = o; }); const asil = []; kok.traverse(o => { if (o.isSkinnedMesh) asil.push(o); }); asil.forEach(o => { const k = ada[o.name]; k.bind(new T3.Skeleton(o.skeleton.bones.map(b => ada[b.name]), o.skeleton.boneInverses.map(m => m.clone())), o.bindMatrix.clone()); }); return y; }
  /* o: tanım (bkz. js/<ad>.js). Dönen: MV.kar_<ad> */
  function tanim(o) {
    const BOY = o.BOY, KA = KA0.map(k => o.yaylar && o.yaylar[k[0]] ? [k[0], ...o.yaylar[k[0]]] : k).concat(o.kanal || []); let kalip = null; const kalipAl = () => kalip || (kalip = MV.modelYukle(o.ad)); let gd = null, dd = null;
    async function yap() {
      const gl = await kalipAl(); if (!gl) throw new Error(o.ad + ' modeli yok'); await MV.nefes(); gd = gd || gozGLSL(o.goz); dd = dd || deriGLSL(o);
      const kok = deriKopya(gl.scene), B = {}, P0 = {}, ag = {}, grup = new T3.Group(), ic = new T3.Group(); kok.traverse(q => { if (q.isMesh) ag[q.name.replace(/_ag$/, '')] = q; else if (q.name) { B[q.name] = q; P0[q.name] = q.position.clone(); } });
      const u = { uBak: { value: new T3.Vector2() }, uIri: { value: new T3.Vector2(1, 1) }, uGz: { value: new T3.Vector2() } }, uD = Object.assign({ uKap: { value: 0 }, uAg: { value: new T3.Vector3(0, 1, 0) } }, o.uni ? o.uni() : {});
      ag.deri.material = MV.boya({ map: ag.deri.material.map, isl: o.isl ?? .14, yum: .11, desen: dd, u: uD }); ag.goz.material = MV.boya({ isl: 0, yum: .3, desen: gd, u }); for (const k in ag) ag[k].frustumCulled = false;
      { const g = ag.deri.geometry, c = g.attributes._ciz; if (c && !g.attributes.ck) { MV.yumusakN(g); const dn = g.attributes.dn, n = dn.count, ck = new Float32Array(n); for (let i = 0; i < n; i++) { const x = dn.getX(i), y = dn.getY(i), z = dn.getZ(i), l = .56 * c.getY(i) / (Math.hypot(x, y, z) || 1); dn.setXYZ(i, x * l, y * l, z * l); ck[i] = c.getX(i); } g.setAttribute('ck', new T3.BufferAttribute(ck, 1)); g.deleteAttribute('_ciz'); } }
      const cz = MV.konturEkle(ag.deri, o.cizgi || 2.8, { geri: .10 }); cz.frustumCulled = false; ic.add(kok); ic.scale.setScalar(BOY); grup.add(ic); grup.name = o.ad;
      const S = {}, h = {}; KA.forEach(([k]) => { S[k] = { x: 0, v: 0 }; h[k] = 0; }); const md = ag.deri.morphTargetDictionary, mi = ag.deri.morphTargetInfluences;
      const D = { ad: 'bekle', s: 0, veri: {}, is: null, isS: 0, isN: 0, ara: 1 + MV.rnd() * 1.5, faz: MV.rnd() * 6, adim: 0, yon: 1, y: 0, vy: 0, kirpT: 1 + MV.rnd() * 2, kirpS: 9, kirp: 0, alt: 0, bak: null, gx: 0, gy: 0, ox: null, oy: 0, oz: 0, vx: 0, sag: 0, vurus: 0, bpm: 100, vZ: -1, aci: 0, yol: null, sn: flo(MV.rnd() * 8), kapali: 0 };
      /* gövde uzayında (gogus kemiği) kol uzunlukları: çalışma anında ters kinematik */
      const KOL = {}; for (const y of 'LR') { const a = P0['kol_alt_' + y].clone(), b = P0['el_' + y].clone(); KOL[y] = { s: P0['kol_' + y].clone(), a, b, la: a.length(), lb: b.length(), an: a.clone().normalize(), bn: b.clone().normalize() }; }
      const K = { grup, ic, B, P0, S, h, D, uD, ag, mi, md, boy: (o.boy || 1) * BOY, merkez: (o.merkez || .5) * BOY, BOY, golge: { x: 0, z: 0 } };
      const kollar = (k, v) => { h['L' + k] += v; h['R' + k] += v; }, bir = (n, f) => { if (D.isN < n) { D.isN = n; f(); } }, hopla = v => { if (D.y <= 0 && D.vy <= 0) { D.vy = v; D.y = 1e-4; S.ez.v += 2.2; } };
      /* el(y, x, yu, z, w): eli gövdeye göre noktaya götür (x: kendi yanına doğru +, model birimi) */
      const el = (y, x, yu, z, w = 1) => { const f = 1; h[y + 'iw'] = max(h[y + 'iw'], w * f); D.hed[y][0] = x; D.hed[y][1] = yu; D.hed[y][2] = z; }; D.hed = { L: [.2, .3, .2], R: [.2, .3, .2] };
      const eller = (x, yu, z, w) => { el('L', x, yu, z, w); el('R', x, yu, z, w); };
      const adimla = (w, k) => { h.Lfy += k * max(0, sin(w)); h.Rfy += k * max(0, -sin(w)); h.Lfp += k * 6 * max(0, sin(w)); h.Rfp += k * 6 * max(0, -sin(w)); };
      Object.assign(K, { kollar, bir, hopla, el, eller, adimla, zarf, yayla: yay });
      const X = K.X = k => S[k].x; const sal = K.sal = (y, s, z) => { const w = s * 12, p = o.salla || [.30, .62, .12]; el(y, p[0] + .045 * sin(w), p[1] + .012 * cos(w * 2), p[2], z); h[y + 'cz'] += .45 * sin(w - .6) * z; };
      const IS = Object.assign({
        selam: { L: 2.3, f(p, s, z) { sal(D.sag ? 'R' : 'L', s, z); h.kamera = 1; h.gulus = 1; h.cene = max(h.cene, .5 * z); h.kz += (D.sag ? -.13 : .13) * z; } },
        esne: { L: 3.1, f(p, s) { const c = zarf(p, .42, .70); kollar('az', .9 * c); h.kx -= .22 * c; h.ux -= .10 * c; h.ez += .06 * c; h.cene = max(h.cene, 1.1 * c); h.goz = p > .2 && p < .74 ? 1 : 0; h.saskin = .8 * c; h.gulus = .5 * (1 - c); if (p > .78) { const q = zarf((p - .78) / .22, .2, .7); h.kz += .2 * sin(s * 19) * q; h.gulus = 1; } } },
        hop: { L: 2.3, f(p, s) { const n = flo(s / .62), f = (s % .62) / .62; h.gulus = 1; h.cene = .45; h.kamera = 1; if (n < 3) { if (f < .20) { h.ez -= .12; } else bir(n + 1, () => hopla(1.8)); if (D.y > .02) { h.gz += n % 2 ? .13 : -.13; kollar('az', .8); h.mutlu = 1; } } } }
      }, o.isler ? o.isler(K) : {});
      const nefes = (t, a = .012) => { const n = sin(t * 2.1 + D.faz); h.ez += a * n; h.gz += .03 * sin(t * .9 + D.faz); h.uz += .028 * sin(t * .9 + D.faz); h.kz -= .035 * sin(t * .9 + D.faz - .6); return n; }; K.nefes = nefes;
      const kolDur = K.kolDur = t => { const n = sin(t * 2.1 + D.faz), k = o.kolDur || { az: .10, ax: -.12, bz: -.25, cz: .2 }; for (const q in k) kollar(q, k[q]); kollar('az', .04 * n); kollar('cz', .05 * sin(t * 2.1 + D.faz - 1.2)); };
      const DUR = {
        bekle(s, t) { nefes(t); kolDur(t); h.gulus = .75; isler(); },
        dinle(s, t) { // başını hafif yana eğip müziği dinler; vuruşta ufak ufak sallanır
          const b = D.vurus * PI; nefes(t, .008); kolDur(t); h.gulus = .9; h.kz += .13 * sin(b * .5) ; h.kx += .05 * cos(b * 2); h.uz += .035 * sin(b * .5 - .4); h.gzx = .25 * sin(t * .7 + D.faz); h.alt = .12; h.Lfp -= .22 * max(0, cos(b * 2)) * (o.ayakVur ?? 1); },
        cal(s, t, dt) { kolDur(t); h.gulus = 1; }, dans(s, t, dt) { kolDur(t); h.gulus = 1; h.ez += .05 * cos(D.vurus * 2 * PI); },
        sevin(s, t) { const f = (s % .62) / .62, n = flo(s / .62); h.gulus = 1; h.cene = .7; h.kamera = 1; if (f < .2) h.ez -= .1; else bir(1000 + n, () => hopla(2.2)); kollar('az', D.y > .02 ? 1.4 : .6); h.mutlu = D.y > .05 ? 1 : 0; },
        uyu(s, t) { const n = sin(t * 1.5 + D.faz); h.goz = 1; h.gulus = .35; h.kx += .30 + .05 * n; h.kz += .16; h.ux += .08; h.ez += .03 * n; kollar('az', -.05); h.cene = max(0, n) * .16; h.saskin = .7 * max(0, n); h.uyku = 1; },
        selam(s, t) { DUR.bekle(s, t); if (!D.is) { D.is = 'selam'; D.isS = D.isN = 0; } },
        kos(s, t, dt) { yuru(dt, D.veri.yon); h.gulus = 1; h.cene = .3 + .1 * sin(D.adim * 4 * PI); },
        git(s, t, dt) { if (!D.yol) { D.ad = 'bekle'; return DUR.bekle(s, t); } DUR.kos(s, t, dt); }
      };
      /* yürüyüş: basan ayak yerle birlikte kayar */
      function yuru(dt, yon) { const Y = o.yuru || {}, hz = Math.hypot(D.vx, D.vz || 0) / BOY, f = kis(hz / (Y.adim || .34), 1.7, 4.2); D.adim += dt * f; const duy = min(.5, .20 * f / max(hz, .2)), adL = duy * hz / f; if (hz > .1) D.yonA = Math.atan2(D.vx, D.vz || 0); else if (yon) D.yonA = yon * 1.05; const dn = kis(D.yonA || 0, -1.25, 1.25); h.dn = dn - D.aci; D.kosu = 1; D.kosA = D.yonA || 0;
        for (const [y, q] of [['L', 0], ['R', .5]]) { const p = (D.adim + q) % 1; let z, yk, bu; if (p < duy) { z = adL * (.5 - p / duy); yk = 0; bu = 0; } else { const r = (p - duy) / (1 - duy); z = adL * (-.5 + r * r * (3 - 2 * r)); yk = (Y.yuk || .09) * sin(PI * r); bu = .75 * sin(PI * r) * (1 - 1.6 * r); } D['z' + y] = z; D['y' + y] = yk; h[y + 'fp'] += bu; h[y + 'fx'] -= .015; }
        const w = D.adim * 2 * PI, k = Y.sal || 1; h.yy += .045 * abs(sin(w)) - .010; h.ez += .05 * abs(sin(w)) - .03; h.gz += .13 * sin(w - .5) * k; h.uz -= .10 * sin(w - .5) * k; h.uy += .16 * sin(w) * k; h.kz -= .05 * sin(w - .9); h.gx += .10; h.kx -= .08; for (const [y, q] of [['L', 0], ['R', PI]]) { h[y + 'az'] += .30 + .15 * sin(w + q); h[y + 'ax'] += -.1 + .7 * sin(w + q); h[y + 'bx'] -= .5; h[y + 'cz'] += .3 * sin(w + q - 1.5); } return w; }
      /* çalgı (src/calgi.js varsa): eller çalgıya CL ile gider; K.vu(b,k) = çalınan sesin vuruşu, çalgı yoksa sayaçtan */
      let CL = null; K.vu = (b, k = 7) => CL && CL.acik ? Math.exp(-CL.s * k * .9) * (.45 + .55 * (CL.guc || 1)) : Math.exp(-(b - flo(b)) * k);
      DUR.hazir = (s, t) => { DUR.dinle(s, t); h.kamera = s % 5 > 3.4 ? 1 : 0; };
      K.yuru = yuru; Object.assign(DUR, o.durumlar ? o.durumlar(K, DUR, IS) : {}); K.DUR = DUR; K.IS = IS;
      let dtS = 0; const SIRA0 = o.sira || ['selam', 'hop', 'esne'];
      function isler() { if (!D.is) { if ((D.ara -= dtS) > 0) return; const SIRA = CL && CL.acik && o.siraC ? o.siraC : SIRA0; D.is = SIRA[D.sn++ % SIRA.length]; D.isS = 0; D.isN = 0; D.sag = (D.sn >> 1) & 1; D.ara = 1.2 + MV.rnd() * 2.2; } const I = IS[D.is]; if (!I) { D.is = null; return; } const p = (D.isS += dtS) / I.L; if (p >= 1) { D.is = null; return; } I.f(p, D.isS, zarf(p, .16, .82)); }
      K.isler = isler;
      /* ad: durum; veri.vurus: müziğin sürekli vuruş sayacı (0, .5, 1 …). Her karede cal/dans/dinle ile yenilenmesi yeter; verilmezse son hızla kendi sayar */
      function vurusVer(v) { if (typeof v !== 'number' || !isFinite(v)) return; const g = performance.now(); if (D.vZ > 0 && v > D.vSon && g > D.vZ + 4) { const b = (v - D.vSon) / (g - D.vZ) * 60000; if (b > 30 && b < 260) D.bpm += (b - D.bpm) * .15; } D.vZ = g; D.vSon = v; D.vurus = v; D.vYeni = 1; }
      function durum(ad, veri) {
        if (typeof veri === 'number') veri = { vurus: veri }; if (ad === 'calgi') { if (CL) CL.tak(!(veri && veri.var === false)); return; } if (!DUR[ad]) return; D.veri = veri || {}; if (veri && veri.bpm) D.bpm = veri.bpm; if (veri && !(CL && ad === 'cal')) vurusVer(veri.vurus);
        if (ad === 'cal' && CL) { if (!CL.acik) CL.tak(); if (veri && veri.vurus !== undefined) CL.vurus(veri); }
        const gez = ad === 'git' || (o.yolcu && o.yolcu.includes(ad)); if (gez && veri && (veri.x !== undefined || veri.y !== undefined || veri.z !== undefined)) { const p = grup.position; D.yol = { a: p.clone(), b: new T3.Vector3(veri.x ?? p.x, veri.y ?? p.y, veri.z ?? p.z), s: 0, L: veri.sure || .6, yuk: veri.yuk, bitti: veri.bitti }; D.s = 0; D.isN = 0; if (o.yolBasla) o.yolBasla(K, ad); D.ad = ad; D.is = null; return; }
        if (ad === D.ad) return; const eski = D.ad; D.ad = ad; D.s = 0; D.is = null; D.isN = 0; D.ara = .8 + MV.rnd() * .8; if (o.gecis) o.gecis(K, eski, ad); }
      function guncelle(dt, t) {
        dt = min(dt, .05); if (t === undefined) t = MV.zaman.t; dtS = dt; D.s += dt; D.t = t; if (D.vYeni) D.vYeni = 0; else if (CL && !(o.elleSay && D.vZ > performance.now() - 200)) D.vurus = CL.b; else D.vurus += dt * D.bpm / 60; for (const k in S) h[k] = 0; h.goz = h.ac = h.mutlu = h.tur = h.kamera = h.gzx = h.gzy = h.alt = h.uyku = 0; h.serbest = 0; D.kosu = 0;
        if (D.yol) { const y = D.yol; y.s += dt; const p = min(1, y.s / y.L); (o.yolAl || yolDuz)(K, y, p); if (p >= 1) { const b = y.bitti; D.yol = null; if (o.yolBitti) o.yolBitti(K); if (b) b(); } }
        grup.getWorldPosition(v0); if (D.ox !== null && dt > 0) { D.vx += ((v0.x - D.ox) / dt - D.vx) * min(1, dt * 14); D.vz = (D.vz || 0) + ((v0.z - D.oz) / dt - (D.vz || 0)) * min(1, dt * 14); } else D.vx = D.vz = 0; const vy = D.ox !== null && dt > 0 ? kis((v0.y - D.oy) / dt, -12, 12) : 0; D.ox = v0.x; D.oy = v0.y; D.oz = v0.z; D.wy = vy;
        (DUR[D.ad] || DUR.bekle)(D.s, t, dt); if (o.her) o.her(K, dt, t);
        if (D.y > 0 || D.vy > 0) { D.vy -= 9.5 * dt; D.y += D.vy * dt; if (D.y <= 0) { S.ez.v -= min(3, abs(D.vy) * 1.25); D.y = 0; D.vy = 0; } } if (D.y > .015) { h.Lfp += .5; h.Rfp += .5; h.Lfy -= .012; h.Rfy -= .012; }
        let gx = h.gzx, gy = h.gzy; const top = S.dn.x + D.aci;
        if (D.bak && !h.kamera) { v1.set(D.bak.x - v0.x, D.bak.y - v0.y - K.boy * .65, D.bak.z === undefined ? 2.6 : max(.3, D.bak.z - v0.z)); const L = v1.length(), yw = Math.atan2(v1.x, v1.z), ph = Math.asin(v1.y / L), a = kis(yw - top, -1.25, 1.25); h.ky += a * .62; h.kx -= ph * .55; gx += a * .55; gy += ph * .9; }
        else if (!h.uyku) { const a = kis(-top, -1.1, 1.1); h.ky += a * (h.kamera ? .72 : .35); gx += a * (h.kamera ? .22 : .5); if (!h.kamera) gx += .24 * sin(flo(t * .55 + D.faz) * 2.4); }
        D.gx = MV.yak(D.gx, kis(gx, -1, 1), 13, dt); D.gy = MV.yak(D.gy, kis(gy, -1, 1), 13, dt); u.uBak.value.set(D.gx * .34, D.gy * .32);
        for (const y of 'LR') { const e = D.hed[y], w = h[y + 'iw']; if (w > .001) { h[y + 'ix'] = e[0]; h[y + 'iy'] = e[1]; h[y + 'iz'] = e[2]; if (S[y + 'iw'].x < .02) { S[y + 'ix'].x = e[0]; S[y + 'iy'].x = e[1]; S[y + 'iz'].x = e[2]; S[y + 'ix'].v = S[y + 'iy'].v = S[y + 'iz'].v = 0; } } else { h[y + 'ix'] = S[y + 'ix'].x; h[y + 'iy'] = S[y + 'iy'].x; h[y + 'iz'] = S[y + 'iz'].x; } }
        for (let i = 0; i < KA.length; i++) { const k = KA[i]; yay(S[k[0]], h[k[0]], k[1], k[2], dt); }
        const ez = kis(X('ez'), -.26, .26);
        D.kirpS += dt; if ((D.kirpT -= dt) < 0) { D.kirpT = 1.6 + MV.rnd() * 3.2; D.kirpS = MV.rnd() < .2 ? -.22 : 0; } const kp = D.kirpS >= 0 && D.kirpS < .22 ? 1 - abs(D.kirpS * 2 / .19 - 1) : D.kirpS < 0 ? 1 - abs((D.kirpS + .22) * 2 / .19 - 1) : 0;
        D.kirp = MV.yak(D.kirp, h.goz, h.uyku ? 6 : 20, dt); D.alt = MV.yak(D.alt, h.mutlu, 16, dt); const mk = yum(0, 1, D.alt), kk = kis(max(kp, D.kirp) * (1 - mk), 0, 1), al = kis(mk + (.13 * X('gulus') + h.alt) * (1 - kk) * (1 - mk), 0, 1);
        u.uGz.value.set(kk, al); uD.uKap.value = yum(.64, .78, max(kk, mk)); u.uIri.value.set(1 - .10 * X('saskin'), 1 - .16 * X('saskin') + .06 * D.alt);
        for (const k in md) if (S[k]) mi[md[k]] = kis(X(k), -.15, (o.sinir && o.sinir[k]) || 1.15);
        const hv = kis(X('hava'), 0, 1); B.kok.position.set(0, D.y / BOY, 0); B.kok.rotation.set(0, 0, 0); ic.rotation.set(0, S.dn.x + D.aci + h.tur, 0);
        const G = B.govde; G.position.copy(P0.govde); G.position.y += X('yy') + ez * (o.ezY || .17); G.rotation.set(X('gx'), X('gy'), X('gz')); G.scale.set(1 - ez * .55, 1 + ez, 1 - ez * .55); G.updateMatrix();
        B.gogus.rotation.set(X('ux'), X('uy'), X('uz')); B.boyun.position.copy(P0.boyun); B.boyun.position.y -= X('bo'); B.boyun.rotation.set(X('kx') * .3, X('ky') * .35, X('kz') * .35); B.kafa.rotation.set(X('kx') * .7, X('ky') * .65, X('kz') * .65); { const s = 1 / G.scale.y, r = 1 / G.scale.x; B.kafa.scale.set(1 + (r - 1) * .6, 1 + (s - 1) * .6, 1 + (r - 1) * .6); }
        const ac = kis(X('cene'), 0, 1.25); B.cene.rotation.x = ac * (o.cene || .20); B.cene.position.copy(P0.cene); B.cene.position.y -= ac * .012; uD.uAg.value.set(ac < .04 ? 0 : ac, kis(X('gulus'), 0, 1.1), kis(X('saskin') * 1.1 - .1, 0, 1));
        for (const y of 'LR') { const a = y === 'L' ? 1 : -1, ko = B['kol_' + y], ka = B['kol_alt_' + y], ke = B['el_' + y], w = kis(X(y + 'iw'), 0, 1); ko.quaternion.setFromEuler(e0.set(X(y + 'ax'), a * X(y + 'ay'), a * X(y + 'az'))); ka.quaternion.setFromEuler(e0.set(X(y + 'bx'), a * X(y + 'by'), a * X(y + 'bz'))); ke.rotation.set(X(y + 'cx'), a * X(y + 'cy'), a * X(y + 'cz'));
          if (w > .002) { const C = KOL[y]; vA.set(a * X(y + 'ix'), X(y + 'iy'), X(y + 'iz')).sub(K.gog0).sub(C.s); let d = vA.length(); const en = (C.la + C.lb) * .985; if (d > en) { vA.multiplyScalar(en / d); d = en; } const az = abs(C.la - C.lb) + .02; if (d < az) { vA.multiplyScalar(az / max(d, 1e-4)); d = az; } vB.copy(vA).normalize(); const c1 = (C.la * C.la + d * d - C.lb * C.lb) / (2 * d), hh = Math.sqrt(max(0, C.la * C.la - c1 * c1)); vC.set(a * .75, -.75, -.35); vC.addScaledVector(vB, -vC.dot(vB)).normalize(); vD.copy(vB).multiplyScalar(c1).addScaledVector(vC, hh); vC.copy(vA).sub(vD).normalize(); vD.normalize();
            qa.setFromUnitVectors(C.an, vD); qb.setFromUnitVectors(v1.copy(C.bn).applyQuaternion(qa), vC).multiply(qa); qc.copy(qa).invert().multiply(qb); ko.quaternion.slerp(qa, w); ka.quaternion.slerp(qc, w); }
          const p = P0['ayak_' + y], pa = P0['bacak_alt_' + y], pb = P0['bacak_' + y]; v0.copy(pb).add(pa).add(p); v1.copy(v0).add(P0.govde); v1.x += a * X(y + 'fx'); v1.y += X(y + 'fy'); v1.z += X(y + 'fz'); if (D.kosu) { const dy = kis(D.kosA - S.dn.x - D.aci, -1.6, 1.6); v1.x += sin(dy) * D['z' + y]; v1.z += cos(dy) * D['z' + y]; v1.y += D['y' + y]; }
          m0.copy(G.matrix).invert(); v1.applyMatrix4(m0); if (hv > 0) { v1.x += (v0.x + a * X(y + 'fx') - v1.x) * hv; v1.y += (v0.y + X(y + 'fy') - .012 - v1.y) * hv; v1.z += (v0.z + X(y + 'fz') - v1.z) * hv; }
          v1.sub(v0); B['bacak_alt_' + y].position.copy(pa).addScaledVector(v1, .5); B['ayak_' + y].position.copy(p).addScaledVector(v1, .5); q0.setFromEuler(e0.set(X(y + 'fp'), 0, 0)); q1.copy(G.quaternion).invert().slerp(qa.identity(), hv); B['ayak_' + y].quaternion.copy(q1).multiply(q0); B['ayak_' + y].scale.set(1 / G.scale.x, 1 / G.scale.y, 1 / G.scale.z); }
        K.ivme = kis((D.vy + vy) * .05, -.30, .30); if (o.son) o.son(K, dt, t); if (CL) CL.guncelle(dt, t, D.ad === 'sevin' ? 'kaldir' : D.ad === 'cal' || D.ad === 'hazir' || D.ad === 'dans' ? 'cal' : 'dinlen', 1); K.yuk = D.y;
      }
      function yolDuz(K, y, p) { grup.position.lerpVectors(y.a, y.b, p); }
      const top0 = k => { const v = new T3.Vector3(); for (let b = B[k]; b && P0[b.name]; b = b.parent) v.add(P0[b.name]); return v; }; K.top0 = top0; K.gog0 = top0('gogus');
      /* çalgı yuvaları: buraya takılan nesne DÜNYA biriminde (ölçek 1) ve modelin eksenlerinde durur. L/R: avuç içi, gogus: göğüs önü, agiz: ağız */
      K.yuva = {}; const yuva = (ad, kemik, nokta) => { const g = new T3.Group(), p = nokta.clone().sub(top0(kemik)); g.position.copy(p); g.scale.setScalar(1 / BOY); g.name = 'yuva_' + ad; B[kemik].add(g); K.yuva[ad] = g; };
      const av = new T3.Vector3(...o.avuc); yuva('L', 'el_L', av); yuva('R', 'el_R', av.clone().setX(-av.x)); yuva('gogus', 'gogus', new T3.Vector3(...o.onu)); yuva('agiz', 'kafa', new T3.Vector3(...o.agizYer));
      Object.assign(K, { durum, guncelle, bak(x, y, z) { if (x === null || x === undefined) D.bak = null; else { D.bak = D.bak || {}; D.bak.x = x; D.bak.y = y; D.bak.z = z; } }, cal(v) { if (typeof v === 'number') return durum('cal', { vurus: v }); if (D.ad !== 'cal' && D.ad !== 'dans') durum('cal', {}); if (CL) CL.cal(v); }, ritim(b, bpm) { if (CL) CL.ritim(b, bpm); else { D.bpm = bpm || D.bpm; vurusVer(b); } }, calgi(v) { if (CL) CL.tak(v !== false); }, dans(v, veri) { durum('dans', Object.assign({ vurus: v }, veri)); }, dinle(v) { durum('dinle', { vurus: v }); }, vurus: vurusVer,
        aci(a) { D.aci = a || 0; }, is(ad) { if (IS[ad]) { D.is = ad; D.isS = D.isN = 0; } }, get isler() { return Object.keys(IS); }, get suAn() { return D.is || D.ad; }, get mesgul() { return !!D.yol; },
        birak() { grup.removeFromParent(); for (const m of [ag.goz.material, ag.deri.material, cz.material]) { const i = MV.boyalar.indexOf(m); if (i >= 0) MV.boyalar.splice(i, 1); m.dispose(); } ag.deri.skeleton.dispose(); if (o.birak) o.birak(K); } });
      if (o.calgi && MV.calgi) { const c = o.calgi, e = top0('el_L'); CL = MV.calgi.sahip(Object.assign({ B, P0 }, c, { ust: c.ust ? B[c.ust] : B.gogus, kok: top0(c.ust || 'gogus'), tut: c.tut || [av.x - e.x, av.y - e.y, av.z - e.z] })); K.CL = CL; } if (o.kur) o.kur(K); guncelle(0, MV.zaman.t); return K;
    }
    return { yap };
  }
  MV.karTemel = tanim; MV.karTemel.zarf = zarf; MV.karTemel.yay = yay;
})();
(function () {
  'use strict'; const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, flo = Math.floor, kis = MV.kis, yum = MV.yum, zarf = MV.karTemel.zarf, yay = MV.karTemel.yay;
  const vur = (b, k = 7) => { const f = b - flo(b); return Math.exp(-f * k); };                        // vuruşta 1, sonra söner
  MV.kar_kurbaga = MV.karTemel({
    ad: 'kurbaga', BOY: 1.42, boy: .90, merkez: .46, bas: [0, .60, .02], isl: .17, isik: 'vec3(.10,.13,.04)', cizgi: 2.3,
    gozOlcu: { c: [.128, .772, .08], r: [.08, .088, .066], m: [[.98058, 0, -.19612], [-.01152, .99827, -.05759], [.19578, .05873, .97889]] },
    goz: { i1: [150, 70, 20], i2: [255, 186, 50], i3: [255, 226, 120], kapak: [150, 226, 76], halka: [31, 100, 70], yatay: 1, pr: .44 },
    agiz: { y: -.012, g0: .085, g1: .165, go: .055, kv: .050, in: .020, ac: .085, R: .205, z0: .02, z1: .35, w: .0062, ust: .10, alt: .16, enc: .23 },
    calgi: { ad: 'blok', pol: [.75, -.55, -.2], yer: [.035, .325, .285, .10, 0, 0, 1] }, siraC: ['dil', 'hop'],
    avuc: [.312, .232, .100], onu: [0, .36, .19], agizYer: [0, .575, .235], salla: [.33, .60, .12], cene: .16, yuru: { adim: .32, yuk: .10, sal: 1.2 },
    kolDur: { az: .12, ax: -.10, bz: -.30, cz: .15 }, kanal: [['kese', 6.5, .34], ['sp', 4, .3]], sinir: { yanak: 1.3 }, yolcu: ['zipla'], sira: ['vrak', 'dil', 'hop', 'sapka', 'selam', 'sis', 'esne'],
    isler: K => { const { h, S, D, kollar, bir, hopla, el, eller } = K; return {
      vrak: { L: 2.6, f(p, s) { for (let i = 0; i < 3; i++) { const q = kis((s - .25 - i * .72) / .60, 0, 1), a = zarf(q, .35, .55); h.kese += 1.15 * a; h.ez += .05 * a; h.kx -= .10 * a; if (q > .55 && q < 1) { h.cene = max(h.cene, .75 * zarf((q - .55) / .45, .2, .6)); h.kx -= .06; } } h.gulus = 1; h.kamera = 1; h.alt = .15; } },
      dil: { L: 3.0, f(p, s) { // uzun pembe dilini şlap diye uzatır, ucu sallanır, geri çeker, keyifle yutkunur
        const u = yum(.16, .20, p) * (1 - yum(.56, .60, p)); h.kamera = 1; h.gulus = 1; h.kx -= .16 * yum(.04, .14, p) * (1 - yum(.16, .19, p)); h.kx += .05 * u; h.cene = .85 * yum(.10, .16, p) * (1 - yum(.60, .66, p)); h.saskin = .25 * u; h.gzy = .5 * u; K.D.dilH = u; h.ez -= .03 * u; if (p > .58) { bir(1, () => { S.ez.v += 1.6; S.sp.v += 4; }); h.mutlu = p < .92 ? 1 : 0; h.yanak = .7 * zarf((p - .60) / .22, .3, .6); h.kz += .07 * sin(s * 9) * (1 - p); } } },
      sapka: { L: 2.6, f(p, s, z) { el('L', .275, .86, .10, z); h.kz += .10 * z; h.sp += .10 * sin(s * 11) * z; if (p > .5) { h.kamera = 1; h.mutlu = p < .8 ? 1 : 0; h.gulus = 1; } h.uz -= .05 * z; } },
      sis: { L: 3.0, f(p, s) { // gırtlağını kocaman şişirir, ayakları yerden kesilecek gibi olur, püff
        const a = yum(.05, .58, p) * (1 - yum(.62, .70, p)); h.kese += 1.35 * a; h.yanak = .9 * a; h.ez += .07 * a; h.saskin = p > .3 && p < .64 ? .6 : 0; kollar('az', .55 * a); h.gz += .03 * sin(s * 30) * a * a; if (p > .64) { bir(1, () => { S.ez.v -= 2.4; S.sp.v += 7; S.kese.v -= 6; }); const q = zarf((p - .64) / .36, .1, .7); h.kz += .15 * sin(s * 13) * q; h.gulus = 1; h.cene = .5 * q; h.kamera = 1; } } }
    }; },
    durumlar: (K, DUR) => { const { h, S, D, kollar, bir, hopla, el, eller, adimla } = K; return {
      vrakla(s, t) { DUR.bekle(s, t); if (!D.is) K.is('vrak'); },
      zipla(s, t) { // çök, uzan, süzül, yumuşak kon
        if (!D.yol) { if (D.s > .5) { D.ad = 'bekle'; D.s = 0; } K.nefes(t); K.kolDur(t); h.gulus = 1; h.kamera = 1; h.cene = .3 * (1 - D.s * 2); return; }
        const p = D.yol.s / D.yol.L; h.gulus = 1; h.dn = kis(Math.atan2(D.yol.b.x - D.yol.a.x, D.yol.b.z - D.yol.a.z || .5), -1.05, 1.05) - D.aci; if (p < .22) { h.ez -= .24; h.gx += .20; kollar('ax', .8); h.yy -= .04; h.kx -= .15; }
        else if (p < .90) { const q = (p - .22) / .68; h.hava = 1; h.ez += .16 * (1 - q); h.gx += .25 - .35 * q; kollar('az', 1.3 - .5 * q); kollar('ax', -.7); for (const y of 'LR') { h[y + 'fz'] -= .11 * (1 - q * 1.5); h[y + 'fy'] -= .05 * (1 - q); h[y + 'fp'] += 1.0 * (1 - q * 1.4); h[y + 'fx'] += .02; } h.cene = .75; h.mutlu = q > .15 && q < .75 ? 1 : 0; }
        else { kollar('az', .7); h.cene = .4; } },
      cal(s, t) { // sol elde blok, sağ elde tokmak: vuruşta tok! aralarda gırtlak şişer
        const b = D.vurus + .035 * D.bpm / 60, f = b - flo(b), n = flo(b), v = K.vu(b, 6), kal = yum(.35, .85, f) * (1 - yum(.88, 1, f)); el('L', .070, .300 - .012 * v, .250); el('R', .060 + .10 * kal, .385 + .110 * kal - .016 * v, .250); h.Rcx = -.9 * kal + .35 * v; h.Lcx = -.2;
        h.kx += .13 * v - .05; h.kz += .10 * sin(b * PI); h.uz += .05 * sin(b * PI); h.ez -= .045 * v; h.gulus = 1; h.Lfp -= .35 * kal; h[K.CL && K.CL.acik ? 'yanak' : 'kese'] = 1.05 * zarf(kis((f - .4) / .5, 0, 1), .4, .6) * (n % 2); h.gzy = -.35; h.gzx = .1; if (n % 8 === 7) { h.kamera = 1; h.mutlu = f > .3 ? 1 : 0; h.cene = .5 * v; } },
      dans(s, t) { // çök kalk, sağa sola bacak uzat, dört vuruşta bir kocaman hop
        const b = D.vurus + .04 * D.bpm / 60, f = b - flo(b), n = flo(b) & 7, v = vur(b, 5), yan = n % 2 ? 1 : -1, A = yan > 0 ? 'L' : 'R', C = yan > 0 ? 'R' : 'L'; h.gulus = 1; h.cene = .35 + .3 * v;
        if (n === 3 || n === 7) { if (f < .25) h.ez -= .18; else bir(10 + flo(b), () => hopla(2.1)); if (D.y > .02) { kollar('az', 1.6); for (const y of 'LR') { h[y + 'fx'] += .09; h[y + 'fy'] += .03; } h.mutlu = 1; h[K.CL && K.CL.acik ? 'yanak' : 'kese'] = .9; } else kollar('az', .5); if (n === 7) h.tur = 2 * PI * yum(.25, .95, f); }
        else { h.ez -= .15 * v - .04; h.yy -= .025 * v; h.gz += .14 * yan * (1 - f * .5); h.uz += .08 * yan; h.kz -= .20 * yan; h[A + 'fx'] += .075 * zarf(f, .15, .7); h[A + 'fp'] -= .5 * zarf(f, .15, .7); el(A, .33, .60 + .03 * v, .10); el(C, .24, .30, .14); h[K.CL && K.CL.acik ? 'yanak' : 'kese'] = .7 * v; } h.sp += .05 * yan; h.kamera = n > 3 ? 1 : 0; }
    }; },
    yolAl(K, y, p) { const q = kis((p - .22) / .68, 0, 1), g = K.grup.position; g.lerpVectors(y.a, y.b, q); g.y += (y.yuk ?? .55) * 4 * q * (1 - q); if (p > .90) K.bir(1, () => { K.S.ez.v -= 2.6; K.S.sp.v -= 3; }); },
    kur(K) { // dil: ağızdan çıkan, ucu yuvarlak, yukarı kıvrık pembe şerit
      const T3 = THREE, e = new T3.CatmullRomCurve3([[0, 0, -.06], [0, -.005, .10], [0, .015, .24], [0, .075, .36], [0, .150, .41]].map(a => new T3.Vector3(...a))), ge = new T3.TubeGeometry(e, 26, .034, 12, false), P = ge.attributes.position, q = new T3.Vector3(), c = new T3.Vector3(); ge.scale(1, 1, 1);
      for (let i = 0; i < P.count; i++) { const u = Math.floor(i / 13) / 26; e.getPointAt(u, c); q.fromBufferAttribute(P, i).sub(c); const r = .72 + .28 * u + .55 * yum(.72, .92, u), k2 = u > .92 ? Math.sqrt(max(0, 1 - Math.pow((u - .92) / .08, 2))) : 1; q.multiplyScalar(r * k2); q.x *= 1.25; P.setXYZ(i, c.x + q.x, c.y + q.y, c.z + q.z); } ge.computeVertexNormals();
      const g = new T3.Group(), m = MV.parca(ge, MV.boya({ isl: .35, desen: 'c=mix(R(255.,128.,150.),R(226.,78.,116.),ks(.012,abs(p.x))*.0+(1.-smoothstep(.0,.010,abs(p.x)))*.55);' }), 2); g.add(m); g.position.set(0, 0, -.02); g.visible = false; K.yuva.agiz.add(g); K.D.dil = { g, x: 0, v: 0 }; },
    son(K, dt, t) { const { S, B, P0, D } = K; { const l = D.dil; if (l) { yay(l, D.dilH || 0, l.x > (D.dilH || 0) + .3 ? 7 : 5, .32, dt); D.dilH = 0; const x = max(0, l.x); l.g.visible = x > .03; l.g.scale.set(.6 + .4 * min(1, x), max(.05, x), max(.02, x) * .95); l.g.rotation.set(-l.v * .012, kis(-S.ky.x * .2, -.2, .2), 0); } } K.kaf0 = K.kaf0 || K.top0('kafa'); { const k = kis(S.kese.x, 0, 1.5), a = max(.001, k * .70); B.kese.scale.set(a * (1 + .05 * kis(S.kese.v * .1, -1, 1)), a * .96, a); B.kese.position.set(0, .432 - .034 * k, .035 + .125 * min(k, 1.2)).sub(K.gog0); B.kese.visible = k > .02; } B.boyun.position.y -= .028; const s = kis(S.sp.x - K.ivme * .8, -.5, .5); B.sapka.rotation.set(.10 + s * .5 + kis(-S.kx.v * .02, -.1, .1), 2.6, -.30 + s * .4 + kis(-S.kz.v * .02, -.12, .12)); B.sapka.position.set(.140, .894 + max(0, -K.ivme * .06) + abs(s) * .012, .016).sub(K.kaf0); D.tm = D.tm || { x: 0, v: 0 }; yay(D.tm, -S.kz.x * .8 - S.gz.x, 2.6, .16, dt); B.tom.rotation.set(kis(-K.ivme, -.3, .3), 0, kis(D.tm.x, -.4, .4)); }
  });
})();
