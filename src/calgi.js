/* Çalgılar: on arkadaşın çalgısı + Feza'nın duvar piyanosu ve taburesi. Sahibi: orkestraci.
   const C = MV.calgi.yap('ucgen'|'cingirak'|'keman'|'blok'|'can'|'kazoo'|'marakas'|'celesta'|'tuba'|'davul')
     C.grup          çalgının tamamı. Ölçü: 1 = arkadaşın boyu (karakter 'ic' ölçeğinin içine, çoğunlukla B.gogus'a eklenir; konum/dönüş senin)
     C.el.L, C.el.R  Object3D: sol/sağ elin tuttuğu nokta (çalgıyla birlikte oynar). C.agiz: varsa ağza değen nokta (kazoo, tuba)
     C.cal(v)        BİR vuruş, sesin tam anında çağrılır. v = {guc 0..1, el 'L'|'R' (yoksa sırayla), sure sn, tus 0..1 (çelesta)}
     C.hal(ad)       'cal' hazır tutar · 'dinlen' indirir · 'kaldir' sevinçle havaya
     C.guncelle(dt, t)
   MV.calgi.kol({B, P0, tut, po}) → { uzan('L'|'R', C.el.L, w) }: iki kemikli kol, eli o noktaya götürür (kemikler: gogus, kol_, kol_alt_, el_ + L/R; dinlenme dönüşleri birim)
   MV.calgi.sahip(...) arkadaş dosyalarındaki ortak bağ. MV.calgi.piyano() → aşağıda. */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, kis = MV.kis, yum = MV.yum, kar = MV.kar;
  const V = (x, y, z) => new THREE.Vector3(x, y, z), RG = (r, g, b) => new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace), kr = (a, b, t) => a.clone().lerp(b, t);
  const M4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === 'number' ? V(s, s, s) : s);
  const R = { altin: RG(255, 196, 58), altin2: RG(214, 128, 34), gumus: RG(206, 218, 240), celik: RG(150, 166, 206), kirmizi: RG(232, 62, 72), krem: RG(255, 243, 214), beyaz: RG(255, 252, 246), kara: RG(52, 32, 66), mor: RG(122, 84, 214), lac: RG(58, 58, 150), turkuaz: RG(48, 190, 190), yesil: RG(104, 190, 78), mese: RG(222, 158, 92), ceviz: RG(164, 84, 50), koyu: RG(104, 48, 40), keman: RG(224, 112, 40), pembe: RG(255, 138, 170), mavi: RG(74, 150, 240) };

  /* ---------- boya: malzeme numarası uv.x'in tam kısmında. 0 cila 1 ahşap 2 maden 3 davul derisi 4 kumaş 5 ışık 6 çıngırak topu 7 keman kapağı 8 ekose yok, düz mat ---------- */
  const DESEN = `
    float id=floor(vU.x+.001), u=fract(vU.x), v=vU.y; vec3 n0=normalize(vN); if(!gl_FrontFacing) n0=-n0; vec3 INK=R(43.,21.,64.);
    if(id<.5){ isl=.60; c=mix(c,c*1.10+.012,smoothstep(.35,.8,gr(vP.xy*34.+vP.z*21.))*.5); }
    else if(id<1.5||id>6.5&&id<7.5){ float d0=id>6.?1.:0.; vec2 q=mix(vec2(u*9.,v*7.),vec2(u*15.,v*2.6),d0); float w=gr(vec2(q.x*.8,q.y*.6))*2.4, g1=gr(vec2(q.x*2.6+w,q.y)), g2=gr(vec2(q.x*8.+w*2.,q.y*1.6));
      c=mix(c,c*vec3(.66,.52,.50),smoothstep(.46,.70,g1)*(1.-smoothstep(.72,.90,g1)*.5)*mix(.60,.34,d0)); c=mix(c,min(c*1.28+.02,1.),smoothstep(.60,.82,g2)*.38); isl=mix(.42,.70,d0);
      if(d0>.5){ vec2 k=vec2((u/.95-.5)*.150,v); float ak=abs(k.x); float yy=(k.y-.076)/.030; float sx=.0315-.0060*sin(yy*2.4)*1.; float fd=max(abs(ak-sx)-.0017*(1.25-yy*yy*.6),abs(yy)-1.); fd=min(fd,length(vec2(ak-.0265,k.y-.107))-.0036); fd=min(fd,length(vec2(ak-.0370,k.y-.045))-.0042); fd=min(fd,max(abs(k.y-.076)-.0011,abs(ak-sx)-.0052)); float m=1.-ks(0.,fd); if(vNo.z>.5) { c=mix(c,INK,m); duz=max(duz,m); } }
    }
    else if(id<2.5){ float h=n0.y*.82-n0.x*.30; vec3 kk=c; c=mix(c,c*vec3(.60,.40,.46),(1.-ks(-.42,h))*.72); c=mix(c,c*vec3(.74,.60,.62),ks(-.10,h)*(1.-ks(.06,h))*.75); c=mix(c,min(kk*1.35+vec3(.16,.14,.10),1.),ks(.20,h)*(1.-ks(.44,h))*.80); isl=.95; }
    else if(id<3.5){ isl=.10; float r=length(vP.xz)/.165; c=mix(c,c*vec3(.90,.80,.76),smoothstep(.35,.75,gr(vP.xz*26.))*.35); c=mix(c,c*vec3(.93,.80,.70),(1.-smoothstep(.10,.55,r))*.75); c=mix(c,c*vec3(.78,.62,.62),smoothstep(.84,.98,r)); }
    else if(id<4.5){ isl=.06; float k=1.-max(dot(n0,normalize(-vG)),0.); c=mix(c,min(c*1.35+.05,1.),smoothstep(.45,.95,k)*.7); c*=.94+.10*gr(vP.xy*150.); }
    else if(id<5.5){ duz=.94; c=min(c*1.05,1.); isl=0.; }
    else if(id<6.5){ float h=n0.y*.82-n0.x*.30; c=mix(c,c*vec3(.62,.42,.46),(1.-ks(-.40,h))*.65); c=mix(c,min(c*1.3+vec3(.14,.12,.08),1.),ks(.18,h)*(1.-ks(.42,h))*.75); isl=.95; float a=u/.95; float ay=abs(fract(a*4.+.5)-.5)/4.; float m=1.-ks(.022*(.6+v),max(ay*sin(v*3.14159)*3.0,(v-.36)*.9)*1.); m=max(m,(1.-ks(.0,abs(v-.50)-.014))*1.); c=mix(c,INK,m*.95); duz=max(duz,m); }
    else { isl=.12; }`;
  let mat = null; const boyaM = () => { if (!mat) { mat = MV.boya({ isl: .5, yum: .09, desen: DESEN }); mat.vertexColors = true; } return mat; };

  /* ---------- parça yapıcı: hepsi tek ağda birleşir (1 boya + 1 çizgi çizimi) ---------- */
  function yapici() {
    const L = []; const Y = {
      ekle(g, id, renk, m, o = {}) { // renk: Color ya da f(x,y,z,u,v)→Color (parçanın kendi uzayı)
        if (!g.index) { const n = g.attributes.position.count, I = []; for (let i = 0; i < n; i++) I.push(i); g.setIndex(I); } if (!g.attributes.normal) g.computeVertexNormals();
        const p = g.attributes.position, uv = g.attributes.uv, n = p.count, C = new Float32Array(n * 3), U = new Float32Array(n * 2), c = new THREE.Color();
        for (let i = 0; i < n; i++) { const a = uv ? uv.getX(i) : 0, b = uv ? uv.getY(i) : 0; c.copy(typeof renk === 'function' ? renk(p.getX(i), p.getY(i), p.getZ(i), a, b) : renk); C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; U[i * 2] = id + kis(a, 0, 1) * .95; U[i * 2 + 1] = b * (o.uz || 1); }
        g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); for (const k in g.attributes) if (!/^(position|normal|uv|color)$/.test(k)) g.deleteAttribute(k);
        if (m) g.applyMatrix4(m); MV.yumusakN(g); if (o.cizgi !== undefined) { const d = g.attributes.dn; for (let i = 0; i < d.count; i++) d.setXYZ(i, d.getX(i) * o.cizgi, d.getY(i) * o.cizgi, d.getZ(i) * o.cizgi); } L.push(g); return Y;
      },
      bitir(kalin = 2) {
        let n = 0, m = 0; for (const g of L) { n += g.attributes.position.count; m += g.index.count; } const O = { position: 3, normal: 3, uv: 2, color: 3, dn: 3 }, g = new THREE.BufferGeometry(), I = new Uint32Array(m);
        for (const k in O) { const A = new Float32Array(n * O[k]); let y = 0; for (const p of L) { A.set(p.attributes[k].array, y); y += p.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(A, O[k])); }
        let y = 0, b = 0; for (const p of L) { const ix = p.index; for (let i = 0; i < ix.count; i++) I[y++] = ix.getX(i) + b; b += p.attributes.position.count; } g.setIndex(new THREE.BufferAttribute(I, 1)); g.kalin = kalin; return g;
      }
    }; return Y;
  }
  const TOPLU = !MV.pc && !(MV.q && MV.q.has('toplu0'));
  const ag = g => { if (TOPLU) return dugum(g); const o = MV.parca(g, boyaM(), g.kalin); o.traverse(x => { x.frustumCulled = false; }); return o; };
  /* yuvarlak köşeli kutu */
  let UZ_ = false, AZ = MV.pc ? .72 : .55; const az = (n, e) => max(e, Math.round(n * AZ)); // iPad payı: yuvarlak parçalar göze görünmeyecek kadar seyrek
  function kutu(w, h, d, r, k = 2) { if (min(w, h, d) < .07) k = 1; if (!MV.pc && (UZ_ || min(w, h, d) < .024)) return new THREE.BoxGeometry(w, h, d);
    const n = 2 * k + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, N = g.attributes.normal, S = [w / 2, h / 2, d / 2]; r = min(r, ...S);
    for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)], c = [], e = []; let l = 0; for (let j = 0; j < 3; j++) { const m = Math.round((q[j] + .5) * n), t = m <= k ? -S[j] + r * m / k : S[j] - r * (n - m) / k; c[j] = kis(t, -S[j] + r, S[j] - r); e[j] = t - c[j]; l += e[j] * e[j]; } l = Math.sqrt(l) || 1; p.setXYZ(i, c[0] + e[0] / l * r, c[1] + e[1] / l * r, c[2] + e[2] / l * r); N.setXYZ(i, e[0] / l, e[1] / l, e[2] / l); } return g;
  }
  /* torna: [[yarıçap, y], …] alttan üste; uçlar r=0 ile kapanır */
  function torna(P, k = 24) { const g = new THREE.LatheGeometry(P.map(a => new THREE.Vector2(a[0], a[1])), az(k, UZ_ ? 8 : 10)); return g; }
  /* boru: noktalardan geçen eğri; r sayı ya da f(t) ; uçlar yuvarlak kapanır */
  function boru(P, r, n = 30, k = 8, kapali = false) { n = az(n, UZ_ ? 4 : 5); k = az(k, UZ_ ? 4 : 6);
    const c = new THREE.CatmullRomCurve3(P.map(a => a.isVector3 ? a : V(...a)), kapali, 'centripetal'), F = c.computeFrenetFrames(n, kapali), W = [], U = [], I = [], f = typeof r === 'function' ? r : () => r, halka = (o, a, rr, t) => { for (let j = 0; j <= k; j++) { const b = j / k * 2 * PI, x = cos(b) * rr, y = sin(b) * rr; W.push(o.x + F.normals[a].x * x + F.binormals[a].x * y, o.y + F.normals[a].y * x + F.binormals[a].y * y, o.z + F.normals[a].z * x + F.binormals[a].z * y); U.push(j / k, t); } };
    const uc = (a, s, t) => { const o = c.getPointAt(t), T = F.tangents[a], rr = f(t); const L = s < 0 ? [.02, .6, .9] : [.9, .6, .02]; for (const q of L) halka(o.clone().addScaledVector(T, s * rr * Math.sqrt(1 - q * q) * .8), a, rr * q, t); };
    if (!kapali) uc(0, -1, 0); for (let i = 0; i <= n; i++) halka(c.getPointAt(i / n), i, f(i / n), i / n); if (!kapali) uc(n, 1, 1);
    const m = W.length / 3 / (k + 1); for (let i = 0; i < m - 1; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(W, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    { const N = g.attributes.normal, p = g.attributes.position, o = c.getPointAt(.5), i = Math.floor(m / 2) * (k + 1); if ((p.getX(i) - o.x) * N.getX(i) + (p.getY(i) - o.y) * N.getY(i) + (p.getZ(i) - o.z) * N.getZ(i) < 0) { const J = g.index.array; for (let q = 0; q < J.length; q += 3) { const a = J[q + 1]; J[q + 1] = J[q + 2]; J[q + 2] = a; } g.computeVertexNormals(); } }
    return g;
  }
  const kure = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, az(a, UZ_ ? 6 : 8), az(b, UZ_ ? 5 : 6));
  function sekil(S, kal, pah, seg = 2) { const g = new THREE.ExtrudeGeometry(S, { depth: kal, bevelEnabled: true, bevelThickness: pah, bevelSize: pah, bevelSegments: seg, curveSegments: 9 }); return g; }
  function yildizS(r, ic = .5, uc = 5) { const S = new THREE.Shape(); for (let i = 0; i < uc * 2; i++) { const a = PI / 2 + i * PI / uc, q = i % 2 ? r * ic : r; i ? S.lineTo(cos(a) * q, sin(a) * q) : S.moveTo(cos(a) * q, sin(a) * q); } S.closePath(); return S; }
  /* fiyonk: kurdele */
  function fiyonk(Y, x, y, z, s, renk, rz = 0) { for (const a of [-1, 1]) Y.ekle(kutu(1, .72, .34, .17), 4, (px, py) => kr(renk, R.koyu, .30 * yum(.25, -.5, px * a)), new THREE.Matrix4().multiplyMatrices(M4(x, y, z, 0, 0, rz), M4(a * .56 * s, .06 * s, 0, 0, 0, a * .35, s))); Y.ekle(kure(.26, 12, 8), 4, renk, M4(x, y, z + .06 * s, 0, 0, 0, s)); }
  const isaret = (u, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); u.add(o); return o; };

  /* ---------- hareket araçları ---------- */
  const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), eA = new THREE.Euler();
  const poz = (o, A, B, k) => { o.position.set(kar(A[0], B[0], k), kar(A[1], B[1], k), kar(A[2], B[2], k)); qA.setFromEuler(eA.set(A[3], A[4], A[5])); qB.setFromEuler(eA.set(B[3], B[4], B[5])); o.quaternion.copy(qA).slerp(qB, k); };
  /* vuruş eğrisi: s = vuruştan beri geçen süre → 1 değdi … 0 kalkık. Değme sesle aynı anda sayılır: ilk 2 karede iner, seker, geri kalkar */
  const vur = s => s < 0 || s > 3 ? 0 : s < .034 ? yum(0, .034, s) : s < .06 ? 1 : 1 - yum(.06, .30, s) * 1.0;
  const son = (s, f, d) => s > 4 ? 0 : sin(s * f * 2 * PI) * Math.exp(-s * d);
  /* ortak gövde: hal karışımı ve vuruş saati. f(C, dt, t): parçaları yerleştirir. C.sL, C.sR: el başına vuruştan beri süre; C.w cal, C.k kaldir, C.d dinlen (toplam 1) */
  function calgi(ad, kur) {
    const C = { ad, grup: new THREE.Group(), el: {}, agiz: null, sL: 9, sR: 9, s: 9, guc: .8, n: 0, son: 'L', sure: .4, tus: .5, w: 0, k: 0, d: 1, haller: 'dinlen', t: 0 }; C.grup.name = 'calgi_' + ad; const f = kur(C);
    C.hal = a => { C.haller = a; }; C.cal = (v = {}) => { if (typeof v === 'number') v = { guc: v }; C.n++; const e = v.el || (C.son === 'L' ? 'R' : 'L'); C.son = e; C['s' + e] = 0; if (v.iki) C.sL = C.sR = 0; C.s = 0; C.guc = v.guc ?? .8; C.sure = v.sure || .4; if (v.tus !== undefined) C.tus = v.tus; if (C.vurdu) C.vurdu(e); };
    C.guncelle = (dt, t) => { dt = min(dt, .05); C.t += dt; C.sL += dt; C.sR += dt; C.s += dt; const h = C.s < 1.2 && C.haller !== 'kaldir' ? 'cal' : C.haller; C.w = MV.yak(C.w, h === 'cal' ? 1 : 0, h === 'cal' && C.s < .1 ? 40 : 9, dt); C.k = MV.yak(C.k, h === 'kaldir' ? 1 : 0, 9, dt); C.d = max(0, 1 - C.w - C.k); f(C, dt, t); };
    C.hemen = () => { C.w = C.haller === 'cal' ? 1 : 0; C.k = C.haller === 'kaldir' ? 1 : 0; }; C.guncelle(0, 0); return C;
  }
  const O = {}, geo = (ad, f) => { if (!O[ad]) { O[ad] = f(); O[ad].uret = f; } return O[ad]; };                 // geometri bir kez üretilir

  const K = MV.calgi = { R, kutu, torna, boru, kure, sekil, yildizS, yapici, ag, boyaM, fiyonk, vur, son, poz };
  const TUR = {
    /* 1 — üçgen zil: başlangıç = sol elin tuttuğu kurdele */
    ucgen(C) {
      const u = new THREE.Group(), to = new THREE.Group(); C.grup.add(u, to);
      u.add(ag(geo('ucgen', () => { const Y = yapici(), A = [[-.098, -.238], [.098, -.238], [0, -.060]], P = [], rr = .030; // köşeleri yuvarlak, sol altı açık
        const ko = (a, o, b) => { const x = V(...a, 0).sub(V(...o, 0)).normalize(), y = V(...b, 0).sub(V(...o, 0)).normalize(), p = V(...o, 0); for (let i = 0; i <= 5; i++) { const t = i / 5, q = p.clone().addScaledVector(x, rr * (1 - t) ** 1.6).addScaledVector(y, rr * t ** 1.6); P.push(q); } };
        P.push(V(-.066, -.238, 0), V(0, -.238, 0)); ko(A[0], A[1], A[2]); P.push(V(.049, -.149, 0)); ko(A[1], A[2], A[0]); P.push(V(-.049, -.149, 0)); ko(A[2], A[0], [-.098 + .02, -.238]); P.pop(); P.pop();
        Y.ekle(boru(P, t => .0125 * (t < .02 || t > .98 ? .92 : 1), 46, 9), 2, R.gumus); Y.ekle(boru([[-.012, .004, 0], [-.017, -.040, 0], [0, -.080, 0], [.017, -.040, 0], [.012, .004, 0]], .0052, 24, 8), 4, R.kirmizi); fiyonk(Y, 0, .012, .018, .058, R.kirmizi); return Y.bitir(1.7); })));
      to.add(ag(geo('ucgenTok', () => { const Y = yapici(); Y.ekle(boru([[.0, 0, 0], [.1, 0, 0], [.205, 0, 0]], .0078, 12, 10), 2, R.gumus); Y.ekle(kure(.0165), 2, R.gumus, M4(.210, 0, 0)); Y.ekle(boru([[-.045, 0, 0], [0, 0, 0], [.045, 0, 0]], t => .0165 - .004 * abs(t - .5), 12, 12), 0, R.kirmizi); return Y.bitir(1.7); })));
      C.el.L = isaret(C.grup, 0, 0, 0); C.el.R = isaret(to, 0, 0, 0); const A = [-.315, -.175, .035, 0, .10, .62], B = [-.262, -.172, .030, 0, .10, .10], DN = [-.300, -.235, .010, 0, .1, -.55], KL = [-.60, -.02, .02, 0, .1, 1.75];
      return C => { const k = max(vur(C.sR), vur(C.sL)), q = C.guc; const T = .5 * C.w; poz(to, DN, A, max(C.w, .0)); if (C.k > .01) { const p = to.position.clone(), r = to.quaternion.clone(); poz(to, KL, KL, 0); to.position.lerp(p, 1 - C.k); to.quaternion.slerp(r, 1 - C.k); } if (k > 0) { qA.setFromEuler(eA.set(B[3], B[4], B[5])); to.position.lerp(V0.set(B[0], B[1], B[2]), k); to.quaternion.slerp(qA, k); }
        const s = min(C.sR, C.sL); u.rotation.set(son(s, 2.1, 2.2) * .10 * q, son(s, 2.6, 1.6) * .42 * q, son(s + .02, 1.7, 1.8) * .20 * q + .03 * sin(C.t * 1.7) + .10 * C.k * sin(C.t * 9)); };
    },
    /* 2 — çıngırak: şeker bastonu saplı iki çıngırak; başlangıç göğüs ortası */
    cingirak(C) {
      const g = geo('cingirak', () => { const Y = yapici(), L = []; Y.ekle(boru([[0, -.055, 0], [0, 0, 0], [0, .070, 0]], t => .0185 + .003 * cos(t * PI * 2), 30, 9), 0, (x, y, z, a, b) => ((b * 5 + a) % 1) < .5 ? R.kirmizi : R.beyaz); Y.ekle(kure(.024, 14, 10), 2, R.altin, M4(0, -.066, 0)); Y.ekle(boru([[-.080, .150, 0], [-.066, .098, 0], [0, .074, 0], [.066, .098, 0], [.080, .150, 0]], .0125, 30, 10), 4, R.kirmizi);
        [[-.084, .162, 0, 1], [-.052, .120, .034, .95], [.0, .112, .044, 1.08], [.052, .120, .034, .95], [.084, .162, 0, 1], [0, .098, -.034, .9]].forEach(([x, y, z, s], i) => { Y.ekle(kure(.037 * s, 14, 10), 6, R.altin, M4(x, y, z, i % 2 ? .5 : .35, i * .7, (x < 0 ? .4 : x > 0 ? -.4 : 0))); }); return Y.bitir(1.9); });
      const L = new THREE.Group(), S = new THREE.Group(); L.add(ag(g)); S.add(ag(g)); C.grup.add(L, S); C.el.L = isaret(L, 0, 0, 0); C.el.R = isaret(S, 0, 0, 0); C.yer = [.400, .455, .150];
      return C => { for (const [o, a, s] of [[L, 1, C.sL], [S, -1, C.sR]]) { const q = C.guc, y = C.yer, k = vur(s), t = son(s, 6.5, 5.5) * q; o.position.set(a * (y[0] - .03 * C.d + .01 * C.k), y[1] + .020 * C.w - .060 * k * q + .012 * t - .165 * C.d + .20 * C.k, y[2] + .03 * k * q); o.rotation.set(.18 + .45 * k * q + .16 * t - .1 * C.k, 0, -a * (.30 + .10 * C.d - .32 * k * q + .42 * t + .3 * C.k * sin(C.t * 22 + a))); } };
    },
    /* 3 — keman: başlangıç = çene altı ucu; sap +y, kapak +z */
    keman(C) {
      const u = new THREE.Group(), y = new THREE.Group(); C.grup.add(u); u.add(y);
      u.add(ag(geo('keman', () => { const Y = yapici(), S = new THREE.Shape(); const N = [[0, 0], [.036, .004], [.0635, .030], [.0625, .062], [.0465, .076], [.0385, .098], [.0470, .122], [.0545, .140], [.0480, .172], [.0220, .193], [0, .196]]; const c = new THREE.SplineCurve(N.map(a => new THREE.Vector2(...a))).getPoints(26), H = c.concat(c.slice(1, -1).reverse().map(a => new THREE.Vector2(-a.x, a.y))); S.setFromPoints(H.map(a => new THREE.Vector2(a.x * .93, .004 + a.y * .965)));
        const G = sekil(S, .022, .0075, 3); { const p = G.attributes.position, q = G.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), yy = p.getY(i), z = p.getZ(i); q.setXY(i, kis(x / .150 + .5, 0, 1), yy); if (z > .022) p.setZ(i, z + .010 * max(0, 1 - (x / .066) ** 2) * sin(PI * kis(yy / .2, 0, 1))); } G.computeVertexNormals(); }
        Y.ekle(G, 7, (x, yy, z) => { const e = z < .0255 && z > -.002 ? 1 : 0; return kr(kr(R.keman, RG(255, 168, 72), .75 * max(0, 1 - ((x / .05) ** 2 + ((yy - .1) / .10) ** 2))), RG(150, 58, 34), e * .75); });
        Y.ekle(kutu(.024, .165, .012, .005), 0, R.kara, M4(0, .222, .046, -.03)); Y.ekle(kutu(.022, .115, .020, .009), 1, R.keman, M4(0, .245, .028)); // tuş ve sap
        Y.ekle(boru([[0, .296, .034], [0, .325, .036], [0, .352, .024], [0, .350, .004], [0, .334, .006], [0, .336, .017]], t => .0135 - .006 * t, 30, 12), 1, R.keman); for (const [a, b] of [[-1, .305], [1, .312], [-1, .325], [1, .332]]) { Y.ekle(boru([[a * .008, b, .032], [a * .032, b, .032]], .0036, 6, 8), 0, R.kara); Y.ekle(kure(.0085, 10, 8), 0, R.kara, M4(a * .036, b, .032)); }
        Y.ekle(kutu(.046, .007, .024, .003), 1, R.mese, M4(0, .080, .046)); Y.ekle(kutu(.026, .058, .009, .004), 0, R.kara, M4(0, .034, .047, .05)); Y.ekle(kutu(.050, .030, .018, .008), 0, R.kara, M4(-.030, .012, .044)); // köprü, kuyruk, çenelik
        for (const x of [-.0085, -.0028, .0028, .0085]) Y.ekle(boru([[x * .9, .058, .053], [x * 1.4, .080, .0595], [x * .8, .300, .0505]], .0011, 6, 5), 5, R.krem, null, { cizgi: .02 }); return Y.bitir(1.7); })));
      y.add(ag(geo('yay', () => { const Y = yapici(); Y.ekle(boru([[0, 0, 0], [.10, .004, 0], [.20, .004, 0], [.32, .010, 0], [.332, -.010, 0]], t => .0066 - .0022 * t, 30, 8), 1, R.ceviz); Y.ekle(kutu(.312, .0035, .012, .0016), 8, R.beyaz, M4(.170, -.0165, 0)); Y.ekle(kutu(.030, .024, .015, .005), 0, R.kara, M4(.018, -.010, 0)); Y.ekle(kure(.0085, 10, 8), 2, R.gumus, M4(-.006, 0, 0)); return Y.bitir(1.5); })));
      C.el.L = isaret(u, 0, .262, .022); C.el.R = isaret(y, .016, -.004, 0); C.yayAci = .42; C.x = -.12; C.yon = 1; C.vurdu = () => { C.yon = -C.yon; }; // her vuruşta yay yön değiştirir
      return (C, dt) => { const L = .055; const h = C.w > .3 && C.s < C.sure + .1 ? C.yon * L : 0; C.x += kis((h * 1 - C.x) * min(1, dt / max(.05, C.sure * .35)), -.05, .05); const up = .030 * C.d + .0 * C.w, z = .0815 + up; // yay teli .06'da, kılı -.0165: değme z = .0625+.0185 (yay x ekseni boyunca, kılı -y → kapağa bakar)
        y.position.set(-.160 + C.x, .108, .0800 + up + .06 * C.k); y.rotation.set(PI / 2, 0, 0); qA.setFromEuler(eA.set(0, 0, C.yayAci)); y.position.sub(V0.set(0, .108, 0)).applyQuaternion(qA).add(V0); y.quaternion.premultiply(qA); u.rotation.set(0, 0, .020 * sin(C.t * 5) * C.w); };
    },
    /* 4 — tahta blok ve tokmak: başlangıç = bloğun ortası; sol el alttaki sapı tutar */
    blok(C) {
      const u = new THREE.Group(), to = new THREE.Group(); C.grup.add(u, to);
      u.add(ag(geo('blok', () => { const Y = yapici(); Y.ekle(kutu(.205, .100, .105, .030, 4), 1, (x, y) => kr(RG(240, 150, 74), RG(196, 88, 48), yum(.02, -.05, y))); Y.ekle(kutu(.160, .017, .016, .008), 8, R.kara, M4(.0, .012, .0465), { cizgi: .4 }); Y.ekle(torna([[0, -.146], [.018, -.144], [.021, -.12], [.015, -.09], [.019, -.052], [0, -.046]], 16), 1, R.mese); for (const a of [-1, 1]) Y.ekle(kutu(.013, .106, .111, .032, 4), 0, R.turkuaz, M4(a * .072, 0, 0)); return Y.bitir(2); })));
      to.add(ag(geo('tokmak', () => { const Y = yapici(); Y.ekle(boru([[-.04, 0, 0], [.08, 0, 0], [.175, 0, 0]], .0095, 10, 10), 1, R.mese); Y.ekle(kure(.034, 18, 14), 0, R.kirmizi, M4(.190, 0, 0)); Y.ekle(boru([[-.05, 0, 0], [-.01, 0, 0]], .0135, 6, 10), 0, R.turkuaz); return Y.bitir(2); })));
      C.el.L = isaret(u, 0, -.105, 0); C.el.R = isaret(to, 0, 0, 0); const A = [-.225, .150, .045, 0, .2, .55], B = [-.195, .088, .040, 0, .2, .00], D = [-.215, -.02, .045, 0, .2, -.6];
      return C => { const s = min(C.sL, C.sR), k = vur(s), q = son(s, 5, 7) * C.guc; poz(to, D, A, max(C.w, C.k)); qA.setFromEuler(eA.set(B[3], B[4], B[5])); to.position.lerp(V0.set(B[0], B[1], B[2]), k); to.quaternion.slerp(qA, k); to.position.y += .10 * C.k; u.position.y = -.018 * k * C.guc + .006 * q + .10 * C.k; u.scale.set(1 + .06 * q, 1 - .09 * k * C.guc + .04 * q, 1 + .06 * q); u.rotation.z = .05 * q; };
    },
    /* 5 — el çanları (iki tane): başlangıç göğüs ortası; sap elde, çan altta */
    can(C) {
      const g = geo('can', () => { const Y = yapici(); Y.ekle(torna([[0, -.018], [.020, -.014], [.026, .010], [.022, .034], [.028, .052], [.020, .066], [0, .070]].map(a => [a[0], a[1] - .012]), 18), 1, (x, y) => R.ceviz); Y.ekle(torna([[0, -.036], [.026, -.040], [.030, -.032], [.016, -.026], [0, -.026]], 18), 2, R.altin2);
        Y.ekle(torna([[0, -.118], [.058, -.122], [.068, -.150], [.078, -.158], [.092, -.166], [.0935, -.155], [.080, -.136], [.069, -.112], [.063, -.080], [.054, -.056], [.036, -.041], [0, -.037]], 34), 2, (x, y, z, a, b) => y > -.082 && y < -.073 && x * x + z * z > .0033 ? R.altin2 : x * x + z * z < .0045 && y < -.11 ? RG(130, 62, 40) : R.altin); return Y.bitir(2); });
      const gd = geo('canD', () => { const Y = yapici(); Y.ekle(boru([[0, 0, 0], [0, -.065, 0]], .006, 6, 8), 2, R.altin2); Y.ekle(kure(.0235, 14, 10), 2, R.altin2, M4(0, -.082, 0)); return Y.bitir(1.8); });
      const L = new THREE.Group(), S = new THREE.Group(), dL = new THREE.Group(), dS = new THREE.Group(); L.add(ag(g), dL); S.add(ag(g), dS); dL.add(ag(gd)); dS.add(ag(gd)); dL.position.y = dS.position.y = -.090; S.scale.setScalar(.86); C.grup.add(L, S); C.el.L = isaret(L, 0, .012, 0); C.el.R = isaret(S, 0, .012, 0); C.yer = [.310, .440, .175];
      return C => { for (const [o, d, a, s] of [[L, dL, 1, C.sL], [S, dS, -1, C.sR]]) { const y = C.yer, q = C.guc, k = vur(s), r = son(s, 2.4, 3.2) * q; o.position.set(a * (y[0] + .02 * C.w), y[1] + .045 * C.w - .035 * k * q - .015 * C.d + .13 * C.k, y[2] + .020 * k * q); const e = .30 * C.w - .62 * k * q + .20 * r + C.k * .45 * sin(C.t * 15 + a) + .04 * sin(C.t * 1.9 + a); o.rotation.set(-.12 - .10 * k, 0, a * e); d.rotation.set(0, 0, -a * e * .8 + son(s + .03, 3.1, 2.2) * .55 * q * a + C.k * .4 * sin(C.t * 15 + a + 1.2)); } };
    },
    /* 6 — kazoo: başlangıç = ağza giren uç; +z öne uzar */
    kazoo(C) {
      const u = new THREE.Group(), d = new THREE.Group(); C.grup.add(u); C.agiz = isaret(u, 0, 0, 0);
      u.add(ag(geo('kazoo', () => { const Y = yapici(), P = [[0, -.016], [.017, -.016], [.021, 0], [.030, .040], [.036, .085], [.031, .135], [.022, .175], [.020, .200], [.025, .208], [.021, .214], [.014, .206], [0, .200]]; Y.ekle(torna(P, 26), 0, (x, y) => y > .19 ? R.altin : y < .012 ? R.altin : y > .148 && y < .162 ? R.beyaz : RG(255, 112, 72), M4(0, 0, 0, PI / 2)); Y.ekle(torna([[0, 0], [.026, 0], [.026, .022], [.031, .026], [.031, .038], [.022, .042], [0, .040]], 22), 2, R.altin, M4(0, .026, .086)); Y.ekle(torna([[0, .0405], [.0205, .0405], [.018, .046], [0, .047]], 18), 5, RG(150, 230, 255), M4(0, .026, .086), { cizgi: .3 }); return Y.bitir(1.8); }))); u.add(d);
      C.el.L = isaret(u, .034, -.012, .120); C.el.R = isaret(u, -.034, -.012, .095);
      return C => { const c = C.s < C.sure ? 1 : 0, t = sin(C.t * 95) * c * C.guc, k = vur(C.s); u.rotation.set(-.10 * k * C.guc + .22 * C.d - .35 * C.k, 0, .05 * t); u.scale.set(1 + .05 * k + .02 * t, 1 + .05 * k - .02 * t, 1 - .04 * k); };
    },
    /* 7 — marakaslar: başlangıç göğüs ortası */
    marakas(C) {
      const g = renk => geo('marakas' + renk, () => { const A = renk ? R.turkuaz : R.kirmizi, B = renk ? R.kirmizi : R.turkuaz, Y = yapici(); Y.ekle(boru([[0, -.075, 0], [0, 0, 0], [0, .065, 0]], t => .0165 - .004 * sin(t * PI), 14, 12), 1, R.mese); Y.ekle(kure(.0235, 14, 10), 0, A, M4(0, -.080, 0));
        Y.ekle(torna([...Array(23)].map((_, i) => { const t = i / 22, a = t * PI; return [sin(a) * (.064 + .010 * -cos(a)), .055 + .078 * (1 - cos(a))]; }), 30), 0, (x, y, z, a) => { const t = (y - .055) / .156, d = abs(((a * 9) % 1) - .5); return t > .40 && t < .62 ? (abs(t - .51) < .085 * (1 - d * 1.9) + .012 ? R.altin : R.beyaz) : t > .34 && t < .68 ? R.kara : t > .86 ? R.altin : t < .12 ? R.altin : t > .5 ? A : A; }); return Y.bitir(2); });
      const L = new THREE.Group(), S = new THREE.Group(); L.add(ag(g(0))); S.add(ag(g(1))); C.grup.add(L, S); C.el.L = isaret(L, 0, -.01, 0); C.el.R = isaret(S, 0, -.01, 0); C.yer = [.330, .420, .170];
      return C => { for (const [o, a, s] of [[L, 1, C.sL], [S, -1, C.sR]]) { const q = C.guc, y = C.yer, k = vur(s), t = son(s, 6, 6) * q; o.position.set(a * y[0], y[1] + .025 * C.w - .060 * k * q + .010 * t - .11 * C.d + .20 * C.k, y[2] + .035 * k * q); o.rotation.set(.12 + .55 * k * q + .14 * t, 0, -a * (.36 + .12 * t - .15 * k + .35 * C.k * sin(C.t * 20 + a))); } };
    },
    /* 8 — çelesta: küçük tuşlu yıldız dolabı; yerde durur. Çalan arkada (-z) durur, tuşlar ona bakar; öne bakan yüzü boyalı, üstü açık, çelik çubuklar parlar */
    celesta(C) {
      const u = new THREE.Group(); C.grup.add(u); const W = .66;
      u.add(ag(geo('celesta', () => { const Y = yapici(), gv = (x, y) => kr(RG(96, 88, 214), RG(58, 48, 150), yum(.10, -.12, y)); Y.ekle(kutu(W, .235, .150, .026, 3), 0, gv, M4(0, .185, .02)); Y.ekle(kutu(W + .030, .026, .185, .012), 1, R.mese, M4(0, .306, .012)); Y.ekle(kutu(W + .024, .028, .180, .012), 1, R.mese, M4(0, .066, .02)); Y.ekle(kutu(W - .02, .040, .115, .014), 1, R.mese, M4(0, .235, -.095)); // gövde, kapak, taban, tuşluk
        for (const a of [-1, 1]) for (const z of [-.05, .085]) Y.ekle(torna([[0, 0], [.022, .002], [.020, .014], [.012, .024], [.020, .040], [.017, .056], [0, .058]], 14), 2, R.altin, M4(a * (W / 2 - .045), 0, z));
        const on = .096; Y.ekle(sekil(yildizS(.040), .004, .005), 2, R.altin, M4(0, .188, on)); { const S = new THREE.Shape(); S.absarc(0, 0, .040, .9, 2 * PI - .9, false); S.absarc(.022, 0, .032, 2 * PI - 1.25, 1.25, true); Y.ekle(sekil(S, .004, .004), 2, RG(255, 226, 130), M4(-.175, .19, on)); } Y.ekle(sekil(yildizS(.024), .004, .004), 2, RG(255, 226, 130), M4(.150, .215, on, 0, 0, .3)); Y.ekle(sekil(yildizS(.018), .003, .003), 5, R.krem, M4(.225, .160, on, 0, 0, .1), { cizgi: .5 }); Y.ekle(sekil(yildizS(.015), .003, .003), 5, R.krem, M4(-.085, .150, on), { cizgi: .5 }); Y.ekle(sekil(yildizS(.013), .003, .003), 5, R.krem, M4(.085, .235, on), { cizgi: .5 }); Y.ekle(sekil(yildizS(.016), .003, .003), 5, R.krem, M4(-.265, .235, on), { cizgi: .5 });
        return Y.bitir(2); }))); // üstteki çubuklar ve tuşlar tek tek oynar
      const N = 12, m = new THREE.Matrix4(), aralik = (W - .08) / N; const bg = geo('celCubuk', () => { const Y = yapici(); Y.ekle(kutu(aralik * .70, .012, .105, .004, 1), 2, R.gumus); return Y.bitir(1.3); }), tg = geo('celTus', () => { const Y = yapici(); Y.ekle(kutu(aralik * .88, .020, .085, .004, 1), 0, R.beyaz); return Y.bitir(1.2); });
      const cu = cok(u, bg, N, 1.2), tu = cok(u, tg, N, 1.1); const T = new Float32Array(N).fill(9), c0 = new THREE.Color();
      C.xi = i => -W / 2 + .04 + aralik * (i + .5); C.el.L = isaret(C.grup, .10, .285, -.10); C.el.R = isaret(C.grup, -.10, .285, -.10); C.ix = { L: 2, R: 8 }; C.boy = N;
      C.vurdu = e => { const i = kis(Math.round((1 - C.tus) * (N - 1)), 0, N - 1); const y = C.xi(i) >= 0 ? 'L' : 'R'; if (y !== e) { C['s' + e] = 9; C['s' + y] = 0; C.son = y; } C.ix[y] = i; T[i] = 0; }; C.xL = .1; C.xR = -.1;
      return (C, dt) => { for (let i = 0; i < N; i++) { T[i] += dt; const a = T[i], p = vur(a), s = son(a, 7, 5); m.makeRotationX(p * .10); m.setPosition(C.xi(i), .262 - .012 * p, -.112); tu.setMatrixAt(i, m); const bu = 1 - i / N * .0; m.makeRotationX(0); m.setPosition(C.xi(i), .327 + .014 * p + .006 * s, .012); cu.setMatrixAt(i, m); const q = Math.exp(-a * 3); c0.setRGB(1 + 1.3 * q, 1 + 1.0 * q, 1 + .1 * q); cu.setColorAt(i, c0); } tu.instanceMatrix.needsUpdate = cu.instanceMatrix.needsUpdate = true; cu.instanceColor.needsUpdate = true;
        for (const y of 'LR') { const x = C.xi(C.ix[y]); C['x' + y] = C['s' + y] < .06 ? x : MV.yak(C['x' + y], x, 14, dt); const k = vur(C['s' + y]); C.el[y].position.set(C['x' + y], .345 - .060 * k + .03 * C.k, -.125 - .02 * (1 - k)); } };
    },
    /* 9 — tuba: başlangıç = gövdenin ortası; ağızlık C.agiz (sol üst arka). Çan yukarı bakar */
    tuba(C) {
      const u = new THREE.Group(), kl = new THREE.Group(), h = new THREE.Group(); C.grup.add(u); u.add(h, kl);
      h.add(ag(geo('tubaCan', () => { const Y = yapici(); Y.ekle(torna([[0, .02], [.036, .020], [.044, .10], [.056, .19], [.082, .255], [.128, .300], [.178, .325], [.186, .335], [.178, .342], [.120, .318], [.072, .268], [.044, .20], [.030, .13], [0, .11]], 28), 2, (x, y, z, a, b) => { const r = Math.hypot(x, z); return b > .55 ? kr(R.altin2, RG(120, 54, 36), yum(.14, .03, r)) : R.altin; }); return Y.bitir(2.2); })));
      u.add(ag(geo('tuba', () => { const Y = yapici(); Y.ekle(boru([[.0, .05, 0], [.0, -.10, 0], [-.012, -.175, 0], [-.075, -.215, 0], [-.140, -.175, 0], [-.152, -.06, 0], [-.150, .06, 0], [-.118, .125, .0], [-.080, .115, .02], [-.066, .03, .045]], t => .040 - .016 * t, 44, 11), 2, R.altin); Y.ekle(boru([[-.066, .03, .045], [-.066, -.06, .050], [-.045, -.105, .050], [-.02, -.06, .052], [-.02, .04, .052], [-.030, .09, .04], [-.075, .150, -.0], [-.100, .195, -.060], [-.095, .205, -.110]], t => .0185 - .006 * t, 36, 8), 2, R.altin); Y.ekle(torna([[0, 0], [.013, 0], [.013, .015], [.027, .032], [.027, .040], [.018, .040], [0, .030]], 18), 2, R.gumus, M4(-.095, .205, -.105, -PI / 2 + .1));
        for (let i = 0; i < 3; i++) Y.ekle(torna([[0, -.05], [.018, -.05], [.021, -.044], [.0185, -.036], [.0185, .034], [.0215, .040], [.018, .048], [0, .048]], 16), 2, R.gumus, M4(-.066 + i * .046 - .0, -.02, .075)); return Y.bitir(2.2); })));
      const P = [0, 1, 2].map(i => { const o = new THREE.Group(); o.add(ag(geo('piston', () => { const Y = yapici(); Y.ekle(boru([[0, .02, 0], [0, .062, 0]], .0055, 4, 8), 2, R.gumus); Y.ekle(torna([[0, .060], [.015, .061], [.016, .068], [.011, .073], [0, .074]], 14), 0, R.krem); return Y.bitir(1.5); }))); o.position.set(-.066 + i * .046, -.02, .075); kl.add(o); return o; });
      C.agiz = isaret(u, -.095, .205, -.143); C.el.R = isaret(u, -.015, .055, .098); C.el.L = isaret(u, .050, -.09, .030);
      return C => { const k = vur(C.s), s = son(C.s, 4, 5) * C.guc, u_ = C.s < C.sure ? 1 : 0, t = sin(C.t * 60) * .006 * u_; h.scale.set(1 + .13 * k * C.guc + .05 * s + t, 1 + .05 * k * C.guc - .03 * s, 1 + .13 * k * C.guc + .05 * s + t); u.rotation.z = .03 * s + .10 * C.k * sin(C.t * 8); P.forEach((o, i) => { o.position.y = -.02 - .022 * (((C.n * 5 + 2) >> i) & 1 ? k : 0); }); };
    },
    /* 10 — trampet: başlangıç = davulun ortası, eksen +y; askıyla göbekte durur */
    davul(C) {
      const u = new THREE.Group(), L = new THREE.Group(), S = new THREE.Group(); C.grup.add(u, L, S); const H = .078, r = .172;
      u.add(ag(geo('davul', () => { const Y = yapici(); Y.ekle(torna([[0, -H + .004], [r * .97, -H + .004], [r * .975, -H * .4], [r * .975, H * .4], [r * .97, H - .004], [r * .8, H - .004]], 40), 0, (x, y) => kr(RG(238, 66, 76), RG(170, 32, 70), yum(.02, -.07, y)));
        for (const a of [-1, 1]) Y.ekle(torna([[r * .90, -.016], [r + .010, -.018], [r + .017, -.010], [r + .017, .010], [r + .010, .018], [r * .90, .016], [r * .90, -.016]], 32), 0, RG(255, 200, 66), M4(0, a * H, 0)); Y.ekle(torna([[r * .80, H], [r * .95, H], [r * .93, H + .011], [r * .5, H + .013], [0, H + .013]], 32), 3, R.krem, null, { cizgi: .05 });
        const Z = []; const n = 10; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * 2 * PI + .16; Z.push([cos(a) * (r + .010), (i % 2 ? 1 : -1) * (H - .018), sin(a) * (r + .010)]); } for (let i = 0; i < n * 2; i++) { const p = V(...Z[i]), q = V(...Z[(i + 1) % (n * 2)]), o = p.clone().add(q).multiplyScalar(.5), d = Math.hypot(o.x, o.z), e = (r + .010) / d; o.x *= e; o.z *= e; Y.ekle(boru([p, o, q], .0048, 6, 6), 8, R.krem, null, { cizgi: .7 }); }
        return Y.bitir(2.1); }))); for (const o of [L, S]) o.add(ag(geo('baget', () => { const Y = yapici(); Y.ekle(boru([[-.050, 0, 0], [.05, 0, 0], [.175, 0, 0]], t => .0118 - .004 * t, 12, 10), 1, RG(246, 196, 120)); Y.ekle(kure(.0165, 14, 10), 1, RG(246, 196, 120), M4(.185, 0, 0)); return Y.bitir(1.8); })));
      C.deri = u; C.el.L = isaret(L, 0, 0, 0); C.el.R = isaret(S, 0, 0, 0); C.bA = [.200, .210, -.02, 0, 0, 0]; const q1 = new THREE.Quaternion(), X = V(1, 0, 0);
      return C => { for (const [o, a, s] of [[L, 1, C.sL], [S, -1, C.sR]]) { const k = vur(s) * (.6 + .4 * C.guc), kk = (1 - k) * C.w; V0.set(a * .062, H + .030, .045); V1.set(a * (.205 + .01 * kk + .10 * C.k), H + .075 + .050 * kk - .030 * C.d + .20 * C.k, .035 - .01 * kk); /* uç: değince deri, kalkınca yukarı */ V2.copy(V0).sub(V1); V2.x += a * .34 * C.k; V2.y += .12 * kk + .03 * C.d + .30 * C.k + .10 * C.k * sin(C.t * 14 + a); V2.normalize(); o.quaternion.setFromUnitVectors(X, V2); if (k > .02) V1.copy(V0).addScaledVector(V2, -.185); o.position.lerpVectors(o.position, V1, C.s < .1 ? 1 : .4); } const s = min(C.sL, C.sR), k = vur(s), q = son(s, 6, 7) * C.guc; u.scale.set(1 + .035 * k + .015 * q, 1 - .06 * k + .03 * q, 1 + .035 * k + .015 * q); };
    }
  };
  const V0 = V(), V1 = V(), V2 = V();
  K.yap = ad => calgi(ad, TUR[ad]); K.adlar = Object.keys(TUR);

  /* ---------- Feza'nın duvar piyanosu ve taburesi ----------
     const P = MV.calgi.piyano()  Ölçü: 1 = Feza'nın boyu (F.ic ölçeğinde). Başlangıç: taburenin altı, yer. Çalan +z'ye bakar; piyano +z'dedir, tuşlar ona bakar. Pesler çalanın sağında kalmasın diye: +x = pes (sol el), -x = tiz.
     P.tus(p, basili, siyah)  p 0..1 (soldan sağa, çalanın gözünden) → {x,y,z} tuşun üstü (P.grup uzayı) · P.nokta(p, siyah, cik) · P.OTUR oturma yüksekliği · P.guncelle(dt,t) · P.yaprak() nota yaprağını çevirir */
  K.piyano = function () {
    const grup = new THREE.Group(), u = new THREE.Group(); grup.name = 'piyano'; grup.add(u); const EN = 1.12, KY = .515, KZ = .200, N = 22, OTUR = .375, ar = (EN - .15) / N;
    u.add(ag(geo('piyanoG', () => { const Y = yapici(), CE = RG(188, 84, 50), CK = RG(150, 60, 46), ac = RG(222, 122, 66), dik = (x, y) => kr(CE, CK, yum(.3, -.45, y));
      Y.ekle(kutu(EN, .93, .230, .026, 3), 1, dik, M4(0, .475, .430)); Y.ekle(kutu(EN + .07, .040, .300, .018), 1, ac, M4(0, .955, .420)); Y.ekle(kutu(EN + .035, .024, .265, .011), 1, CK, M4(0, .925, .425)); // gövde, kapak
      Y.ekle(kutu(EN - .02, .060, .200, .016), 1, CE, M4(0, KY - .055, .225)); Y.ekle(kutu(EN - .10, .012, .130, .004), 8, R.kara, M4(0, KY - .019, .215), { cizgi: .1 }); Y.ekle(kutu(EN - .10, .030, .022, .008), 4, R.kirmizi, M4(0, KY + .006, .300), { cizgi: .5 }); // tuşluk, keçe
      for (const a of [-1, 1]) { Y.ekle(kutu(.056, .098, .205, .022, 3), 1, ac, M4(a * (EN / 2 - .028), KY - .014, .225)); // yanaklar
        Y.ekle(torna([[0, 0], [.030, .002], [.032, .016], [.020, .034], [.026, .060], [.030, .110], [.022, .190], [.017, .270], [.022, .330], [.032, .350], [.030, .372], [0, .374]], 16), 1, ac, M4(a * (EN / 2 - .035), .072, .165)); Y.ekle(kutu(.066, .072, .44, .020, 3), 1, CK, M4(a * (EN / 2 - .025), .036, .345)); // ayaklar
        Y.ekle(kutu(.014, .300, .130, .010), 1, ac, M4(a * (EN / 2 + .002), .700, .432)); Y.ekle(kutu(.014, .280, .130, .010), 1, ac, M4(a * (EN / 2 + .002), .290, .432)); Y.ekle(sekil(yildizS(.036), .006, .005), 2, R.altin, M4(a * (EN / 2 + (a > 0 ? .008 : -.014)), .700, .432, 0, PI / 2, 0));
        Y.ekle(boru([[a * .43, .775, .300], [a * .43, .750, .262], [a * .43, .775, .238]], .0075, 10, 8), 2, R.altin); Y.ekle(torna([[0, 0], [.022, .002], [.026, .012], [.014, .016], [0, .016]], 14), 2, R.altin, M4(a * .43, .772, .238)); Y.ekle(torna([[0, 0], [.0125, 0], [.0125, .062], [.009, .068], [0, .068]], 12), 8, R.krem, M4(a * .43, .786, .238)); Y.ekle(torna([[0, 0], [.009, .012], [.006, .028], [0, .042]], 10), 5, RG(255, 206, 80), M4(a * .43, .856, .238), { cizgi: .5 }); } // şamdanlar
      Y.ekle(kutu(.40, .205, .014, .010), 1, ac, M4(-.235, .735, .312)); Y.ekle(kutu(.40, .205, .014, .010), 1, ac, M4(.235, .735, .312)); Y.ekle(kutu(EN - .12, .27, .012, .010), 1, ac, M4(0, .245, .312)); // panolar
      Y.ekle(kutu(.50, .020, .060, .008), 1, ac, M4(0, .632, .285)); for (const a of [-1, 1]) Y.ekle(kutu(.178, .200, .006, .003), 8, R.beyaz, M4(a * .091, .742, .278, .14, a * .05, 0), { cizgi: .5 }); // nota yaprağı
      for (let s = 0; s < 6; s++) for (const a of [-1, 1]) Y.ekle(kutu(.140, .0026, .003, .001, 1), 8, RG(150, 120, 170), M4(a * .091, .682 + s * .0235, .2745 + (s - 2.5) * .0033, .14, a * .05, 0), { cizgi: .02 }); [[-.13, 1, 0], [-.095, 3, 1], [-.055, 2, 2], [.05, 4, 3], [.09, 2, 0], [.13, 3, 1]].forEach(([x, s, c]) => { Y.ekle(kure(.0100, 10, 8), 8, [R.kirmizi, R.mavi, R.yesil, R.mor][c], M4(x, .689 + s * .0235, .271 + (s - 2.5) * .0033, 0, 0, 0, V(1.25, 1, .4)), { cizgi: .4 }); Y.ekle(kutu(.0032, .036, .003, .001, 1), 8, [R.kirmizi, R.mavi, R.yesil, R.mor][c], M4(x + .0105, .706 + s * .0235, .271 + (s - 2) * .0033, .14), { cizgi: .1 }); });
      for (const x of [-.045, .045]) Y.ekle(boru([[x, .055, .33], [x, .050, .27], [x, .038, .225]], t => .010 + .010 * t, 10, 8), 2, R.altin); return Y.bitir(3.2); }))); // pedallar
    const tg = geo('piyBeyaz', () => { const Y = yapici(); Y.ekle(MV.pc ? kutu(ar * .93, .026, .118, .005, 1) : new THREE.BoxGeometry(ar * .93, .026, .118), 0, (x, y, z) => y < -.005 ? RG(214, 200, 210) : R.beyaz); return Y.bitir(1); }), sg = geo('piySiyah', () => { const Y = yapici(); Y.ekle(kutu(ar * .56, .028, .074, .006, 1), 0, R.kara); return Y.bitir(1); });
    const SI = []; for (let i = 0; i < N - 1; i++) if (![3, 6].includes(i % 7)) SI.push(i); const be = cok(u, tg, N, .8), si = cok(u, sg, SI.length, 0), m = new THREE.Matrix4(), c0 = new THREE.Color();
    const X = i => (EN - .15) / 2 - ar * (i + .5), D = new Float32Array(N), H = new Float32Array(N), Dk = new Float32Array(SI.length), Hk = new Float32Array(SI.length), PK = new Float32Array(N), renk = RG(255, 214, 90), bey = new THREE.Color(1, 1, 1);
    const ts = new THREE.Group(); grup.add(ts); ts.add(ag(geo('tabure', () => { const Y = yapici(); Y.ekle(torna([[0, OTUR - .058], [.150, OTUR - .058], [.170, OTUR - .046], [.172, OTUR - .022], [.150, OTUR - .004], [.09, OTUR + .001], [0, OTUR + .002]], 30), 4, (x, y) => kr(RG(236, 62, 84), RG(150, 28, 70), yum(OTUR - .01, OTUR - .055, y))); Y.ekle(torna([[.120, OTUR - .078], [.166, OTUR - .078], [.172, OTUR - .066], [.166, OTUR - .054], [.120, OTUR - .054]], 30), 2, R.altin); Y.ekle(torna([[0, .06], [.024, .06], [.022, .13], [.034, .16], [.022, .19], [.020, .27], [.040, .300], [0, .302]], 14), 1, RG(222, 122, 66));
      for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, c = cos(a), s = sin(a); Y.ekle(boru([[c * .015, .115, s * .015], [c * .080, .085, s * .080], [c * .135, .022, s * .135], [c * .160, .020, s * .160]], t => .020 - .004 * t, 14, 8), 1, RG(188, 84, 50)); } return Y.bitir(3); })));
    const sira = p => kis(p, 0, .9999) * N, P = {
      grup, govde: u, tabure: ts, OTUR, N, EN, nokta(p, siyah, cik) { cik = cik || V(); if (siyah) { const k = SI[yak(p)]; return cik.set(X(k + .5), KY + .030, KZ + .040); } return cik.set(X(Math.floor(sira(p))), KY + .012, KZ - .012); },
      tus(p, basili, siyah) { if (siyah) Hk[yak(p)] = basili ? 1 : 0; else { const i = Math.floor(sira(p)); H[i] = basili ? 1 : 0; if (basili) PK[i] = 1; } }, birak() { H.fill(0); Hk.fill(0); },
      guncelle(dt) { for (let i = 0; i < N; i++) { D[i] = MV.yak(D[i], H[i], H[i] > D[i] ? 60 : 24, dt); PK[i] = MV.yak(PK[i], H[i] * .8, 6, dt); m.makeRotationX(-D[i] * .11); m.setPosition(X(i), KY - .001 - D[i] * .011, KZ + .014); be.setMatrixAt(i, m); be.setColorAt(i, c0.copy(bey).lerp(renk, PK[i])); } be.instanceMatrix.needsUpdate = be.instanceColor.needsUpdate = true; for (let i = 0; i < SI.length; i++) { Dk[i] = MV.yak(Dk[i], Hk[i], Hk[i] > Dk[i] ? 60 : 24, dt); m.makeTranslation(X(SI[i] + .5), KY + .017 - Dk[i] * .013, KZ + .036); si.setMatrixAt(i, m); } si.instanceMatrix.needsUpdate = true; }
    };
    function yak(p) { const q = kis(p, 0, 1) * N - .5; let e = 0; for (let i = 1; i < SI.length; i++) if (abs(SI[i] + .5 - q) < abs(SI[e] + .5 - q)) e = i; return e; }
    P.guncelle(0); return P;
  };

  /* ---------- kol: iki kemikli uzanma ---------- */
  const s0 = V(), g0 = V(), po = V(), d1 = V(), d2 = V(), r1 = V(), r2 = V(), a1 = new THREE.Quaternion(), a2 = new THREE.Quaternion(), a3 = new THREE.Quaternion(), m0 = new THREE.Matrix4();
  K.kol = function ({ B, P0, tut, pol, esne = 1.5, don = 0 }) { // tut: sol avucun dinlenmedeki model konumu [x,y,z] (kemik uzayı el_L'den fark); pol: dirseğin baktığı yön (sol için)
    const D1 = {}; for (const y of 'LR') { const a = y === 'L' ? 1 : -1; D1[y] = { p2: P0['kol_alt_' + y], p3: P0['el_' + y], t: V(tut[0] * a, tut[1], tut[2]) }; D1[y].v2 = D1[y].p3.clone().add(D1[y].t); }
    return {
      uzan(y, hedef, w = 1, o = {}) {
        const a = y === 'L' ? 1 : -1, k0 = B['kol_' + y], k1 = B['kol_alt_' + y], k2 = B['el_' + y], d = D1[y]; if (w <= .001) { k1.position.copy(d.p2); k2.position.copy(d.p3); return; }
        const go = k0.parent; go.updateWorldMatrix(true, false); m0.copy(go.matrixWorld).invert(); if (hedef.isObject3D) { hedef.updateWorldMatrix(true, false); g0.setFromMatrixPosition(hedef.matrixWorld).applyMatrix4(m0); } else g0.copy(hedef);
        const sc = k0.scale.x || 1; s0.copy(k0.position); g0.sub(s0).multiplyScalar(1 / sc); const l1 = d.p2.length(), l2 = d.v2.length(); let L = g0.length(); const st = kis(L / ((l1 + l2) * .985), 1, esne); g0.multiplyScalar(1 / max(L, 1e-4)); L = kis(L, abs(l1 - l2) * 1.05 + .004, (l1 + l2) * st * .999); const A = l1 * st, Bb = l2 * st, ca = kis((A * A + L * L - Bb * Bb) / (2 * A * L), -1, 1), sa = Math.sqrt(1 - ca * ca), P = o.pol || pol || [.6, -.6, -.4];
        po.set(P[0] * a, P[1], P[2]); po.addScaledVector(g0, -po.dot(g0)).normalize(); d1.copy(g0).multiplyScalar(ca).addScaledVector(po, sa); d2.copy(g0).multiplyScalar(L).addScaledVector(d1, -A).normalize(); r1.copy(d.p2).normalize(); r2.copy(d.v2).normalize();
        a1.setFromUnitVectors(r1, d1); a2.setFromUnitVectors(r2, d2); const bu = (o.don ?? don) * a; if (bu) { a3.setFromAxisAngle(d1, bu * .4); a1.premultiply(a3); a3.setFromAxisAngle(d2, bu); a2.premultiply(a3); }
        k0.quaternion.slerp(a1, w); k1.quaternion.slerp(a3.copy(a1).invert().multiply(a2), w); a3.identity(); k2.quaternion.slerp(a3, w); const e = kar(1, st, w); k1.position.copy(d.p2).multiplyScalar(e); k2.position.copy(d.p3).multiplyScalar(e);
      }
    };
  };
  /* minik yuvarlak minder tabure: yarıçap, yükseklik */
  K.tabure = (r, h) => ag(geo('minder' + r, () => { const Y = yapici(); Y.ekle(torna([[0, 0], [r * .86, 0], [r * .96, h * .12], [r * .92, h * .5], [r * .84, h * .62], [0, h * .62]], 28), 1, R.mese); Y.ekle(torna([[0, h * .5], [r * .90, h * .5], [r, h * .62], [r * 1.0, h * .84], [r * .88, h], [0, h * 1.0]], 28), 4, (x, y) => kr(R.pembe, RG(196, 70, 130), yum(h * .9, h * .55, y))); return Y.bitir(2); })); // TB
  /* n kopya: InstancedMesh gibi kullanılır (setMatrixAt, setColorAt); iPad'de her biri toplu ağın bir düğümüdür */
  function cok(ust, g, n, kalin) { if (!TOPLU) { const o = new THREE.InstancedMesh(g, boyaM(), n); o.frustumCulled = false; ust.add(o); if (kalin) MV.konturEkle(o, kalin); return o; }
    g.kalin = kalin || 0; const D = []; for (let i = 0; i < n; i++) { const d = dugum(g); d.matrixAutoUpdate = false; ust.add(d); D.push(d); } return { instanceMatrix: {}, instanceColor: {}, setMatrixAt(i, m) { D[i].matrix.copy(m); D[i].matrixWorldNeedsUpdate = true; }, setColorAt(i, c) { const q = D[i].userData.renk || (D[i].userData.renk = [0, 0, 0]); q[0] = c.r - 1; q[1] = c.g - 1; q[2] = c.b - 1; } }; }

  /* ---------- iPad: bütün çalgılar tek çağrıda ----------
     Sahnedeki her çalgı parçası (piyano, tuşlar, Feza'nın papyonu, takke de) tek deri ağında birleşir; parçanın düğümü (Group) o ağın bir kemiğidir. Toplam 2 çizim: boya + çizgi.
     Görünmeyen parçanın üçgeni dizine girmez; ekranda küçük duranın yerine hafif biçimi girer (aynı üretici, daha az kesit). PC'de kapalı; iPad'de karşılaştırmak için &toplu0. */
  const TP = { L: [], ag: null, cz: null, n: 0, kirli: false, esik: .17, G: new Map() };
  function dugum(g) { const o = new THREE.Group(); TP.L.push({ o, g, d: 0, yer: null }); return o; }
  function hafif(g) { if (g.uzak !== undefined) return g.uzak; if (!g.uret) return g.uzak = g; const a = AZ, k = g.kalin; AZ = .34; UZ_ = true; try { const y = g.uret(); y.kalin = k; g.uzak = y.index.count < g.index.count ? y : g; } finally { AZ = a; UZ_ = false; } return g.uzak; }
  const czDizin = (g, uzak) => g.czI || (g.czI = MV.hiz && MV.hiz.acik && g.index.count > 100 && MV.hiz.blokDizin(g, true, uzak ? .25 : .32, uzak ? 6e-5 : 3e-6) || g.index.array);
  const boyaDizin = (g, uzak) => g.byI || (g.byI = MV.hiz && MV.hiz.acik && g.index.count > 100 && MV.hiz.blokDizin(g, false, uzak ? .34 : .45, uzak ? 6e-5 : 4e-7) || g.index.array); // düz yüzlerin içindeki gereksiz üçgenler gider
  function topluKur() { // yeni parça gelince nokta tamponları baştan kurulur (yükleme sırasında)
    const E = [], O = { position: 3, normal: 3, uv: 2, color: 3, dn: 3 }; let n = 0; for (const e of TP.L) { e.yer = []; for (const g of [e.g, hafif(e.g)]) { if (e.yer.length && g === e.g) { e.yer.push(e.yer[0]); continue; } e.yer.push([n, g]); n += g.attributes.position.count; } }
    const g = new THREE.BufferGeometry(), si = new Uint16Array(n * 4), sw = new Uint8Array(n * 4), ck = new Float32Array(n), A = {}; for (const k in O) { A[k] = new Float32Array(n * O[k]); g.setAttribute(k, new THREE.BufferAttribute(A[k], O[k])); }
    TP.L.forEach((e, i) => { e.yer.forEach(([b, q], j) => { if (j && e.yer[1] === e.yer[0]) return; const m = q.attributes.position.count; for (const k in O) A[k].set(q.attributes[k].array, b * O[k]); for (let v = b; v < b + m; v++) { si[v * 4] = i; sw[v * 4] = 255; ck[v] = (q.kalin || 0) / 2 - 1; } }); });
    g.setAttribute('ck', new THREE.BufferAttribute(ck, 1)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true));
    const c = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'dn', 'ck', 'skinIndex', 'skinWeight']) c.setAttribute(k, g.attributes[k]);
    if (!TP.ag) { const m = boyaM().clone(); m.vertexColors = true; const f = m.onBeforeCompile, k = m.customProgramCacheKey(); m.customProgramCacheKey = () => k + '|toplu'; m.onBeforeCompile = (s, r) => { f(s, r); s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n{ mat4 tb=getBoneMatrix(skinIndex.x); vColor.rgb*=1.+vec3(tb[0][3],tb[1][3],tb[2][3]); }'); }; // kemik dizeyinin boş satırında parçanın ışıması taşınır
      TP.ag = new THREE.SkinnedMesh(g, m); TP.cz = new THREE.SkinnedMesh(c, MV.kontur(2, { geri: .035 })); TP.ag.name = 'calgilar'; TP.cz.name = 'kontur'; for (const x of [TP.ag, TP.cz]) { x.frustumCulled = false; x.matrixAutoUpdate = false; } }
    else { TP.ag.geometry.dispose(); TP.cz.geometry.dispose(); TP.sk.dispose(); TP.ag.geometry = g; TP.cz.geometry = c; }
    const sk = TP.sk = new THREE.Skeleton(TP.L.map(e => e.o), TP.L.map(() => new THREE.Matrix4())), up = sk.update; sk.update = function () { up.call(sk); const B = sk.boneMatrices; for (let i = 0; i < TP.L.length; i++) { const q = TP.L[i].o.userData.renk; if (q) { B[i * 16 + 3] = q[0]; B[i * 16 + 7] = q[1]; B[i * 16 + 11] = q[2]; } } };
    const I = new THREE.Matrix4(); TP.ag.bind(sk, I); TP.cz.bind(sk, I); TP.nv = n; TP.n = TP.L.length; TP.im = ''; const c0 = MV.ctx && MV.ctx.sahne; if (c0 && TP.ag.parent !== c0) c0.add(TP.cz, TP.ag);
  }
  function topluDizin() { const F = [], C = []; for (const e of TP.L) { if (!e.d) continue; const [b, g] = e.yer[e.d - 1], I = boyaDizin(g, e.d === 2), J = g.kalin ? czDizin(g, e.d === 2) : []; for (let i = 0; i < I.length; i++) F.push(I[i] + b); for (let i = 0; i < J.length; i++) C.push(J[i] + b); } const T = TP.nv > 65535 ? Uint32Array : Uint16Array; TP.ag.geometry.setIndex(new THREE.BufferAttribute(new T(F), 1)); TP.cz.geometry.setIndex(new THREE.BufferAttribute(new T(C), 1)); TP.ag.visible = TP.cz.visible = F.length > 0; TP.ucgen = [F.length / 3, C.length / 3]; }
  const kY = V(), kE = V();
  K.topluKare = function () {
    if (!TOPLU || !TP.L.length || !MV.ctx || !MV.ctx.sahne) return; const c = MV.ctx.kamera, ta = 2 * Math.tan(c.fov * PI / 360) / c.zoom; c.updateMatrixWorld(); if (TP.n !== TP.L.length) { TP.L = TP.L.filter(e => !e.o.userData.bitti); topluKur(); } if (TP.ag.parent !== MV.ctx.sahne) MV.ctx.sahne.add(TP.cz, TP.ag); let z = '';
    for (const e of TP.L) { let o = e.o, v = true; while (o.parent) { if (!o.visible) { v = false; break; } o = o.parent; } if (!v || !o.isScene) e.d = 0; else { kY.setFromMatrixPosition(e.o.matrixWorld); const w = e.o.matrixWorld.elements, b = Math.hypot(w[4], w[5], w[6]), s = b / (max(.1, -kE.copy(kY).applyMatrix4(c.matrixWorldInverse).z) * ta); e.d = s > TP.esik * (e.d === 1 ? .92 : 1.08) ? 1 : 2; } z += e.d; }
    if (z !== TP.im) { TP.im = z; topluDizin(); }
  };
  K.toplu = TP; if (TOPLU && MV.ekle) MV.ekle({ ad: 'calgilar', sira: 98, guncelle() { K.topluKare(); } });
  /* aynı biçimden n düğüm (Group) → 2 çizim (arı kanadı): kaynat(düğümler, geo, [{mat, sira}]) → ağlar (birinin üstüne eklenir) */
  K.kaynat = function (D, g, M) { const J = MV.hiz && MV.hiz.acik && MV.hiz.blokDizin(g, true, .16, 1e-4) || g.index.array, n = g.attributes.position.count, y = new THREE.BufferGeometry(), I = []; for (const k in g.attributes) { const a = g.attributes[k], A = new Float32Array(a.array.length * D.length); D.forEach((_, i) => A.set(a.array, i * a.array.length)); y.setAttribute(k, new THREE.BufferAttribute(A, a.itemSize)); } const si = new Uint16Array(n * D.length * 4), sw = new Uint8Array(n * D.length * 4); D.forEach((_, i) => { for (let v = 0; v < n; v++) { si[(i * n + v) * 4] = i; sw[(i * n + v) * 4] = 255; } for (let q = 0; q < J.length; q++) I.push(J[q] + i * n); });
    y.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); y.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); y.setIndex(I); const sk = new THREE.Skeleton(D, D.map(() => new THREE.Matrix4())); return M.map(({ mat, sira }) => { const o = new THREE.SkinnedMesh(y, mat); o.bind(sk, new THREE.Matrix4()); o.frustumCulled = false; o.renderOrder = sira || 0; return o; }); };
  K.TOPLU = TOPLU;

  /* ---------- arkadaşın çalgıyla bağı ----------
     const CL = MV.calgi.sahip({ad:'ucgen', B, P0, tut, pol, don, ust: B.gogus, yer:[x,y,z,rx,ry,rz,ölçek] (model uzayı), wDinlen})
     CL.tak(true|false) · CL.cal(v) · CL.guncelle(dt, t, hal, w) (kemikler yazıldıktan SONRA) · CL.ritim(beat, bpm) · CL.b (vuruş sayacı, kesirli) · CL.s (son vuruştan beri) */
  /* şarkının vuruşuna uyum: müzik yürürken faz kayarak eşitlenir, kapıda beklerken kendi sayar */
  K.vurusAl = function (S, dt) { S.b += dt * S.bpm / 60; const T = MV.muzik && MV.muzik.T; if (S.dis < .12 || !T || !T.calisir || !(T.hiz > .05)) return; S.bpm = T.vps(T.y) * 60; let e = (T.sarki(T.y) - S.b) % 2; if (e > 1) e -= 2; if (e < -1) e += 2; S.b += e * min(1, dt * 8); };
  const SIRA = ['ucgen', 'cingirak', 'keman', 'blok', 'can', 'kazoo', 'marakas', 'celesta', 'tuba', 'davul'];
  K.sahip = function (o) {
    let C = null, kl = null; const S = { acik: false, w: 0, b: 0, bpm: 100, dis: 9, s: 9, olay: 9, guc: .8, el: 'L', n: 0, C: null,
      kur() { if (C) return C; C = S.C = K.yap(o.ad); if (o.ayar) o.ayar(C); const y = o.yer || [0, 0, 0, 0, 0, 0, 1], ust = o.ust || o.B.gogus; C.grup.position.set(y[0], y[1], y[2]); C.grup.rotation.set(y[3] || 0, y[4] || 0, y[5] || 0); C.grup.scale.setScalar(y[6] || 1); if (o.kok) C.grup.position.sub(o.kok); ust.add(C.grup); C.grup.visible = false; kl = K.kol(o); return C; },
      vurus(v) { if (S.olay > 1.4) S.cal(v); }, // sahnele'nin her vuruştaki 'cal'ı: orkestra kendi 'calgi' olaylarını yolluyorsa sayılmaz
      tak(v = true) { if (v) S.kur(); S.acik = !!v; if (C) C.grup.visible = v || S.w > .02; }, cal(v) { v = typeof v === 'number' ? { guc: .8 } : v || {}; if (!S.acik) S.tak(); C.cal(v); S.s = 0; S.n++; S.guc = C.guc; S.el = C.son; },
      ritim(b, bpm) { S.b = b; if (bpm) S.bpm = bpm; S.dis = 0; },
      guncelle(dt, t, hal, w = 1, el) { S.s += dt; S.dis += dt; S.olay += dt; K.vurusAl(S, dt); if (!C) return; S.w = MV.yak(S.w, S.acik ? 1 : 0, 12, dt); const sc = (o.yer && o.yer[6] || 1) * (S.acik ? yum(0, 1, S.w) : S.w); C.grup.visible = S.w > .03; C.grup.scale.setScalar(max(sc, .001)); C.hal(hal); C.guncelle(dt, t); const ww = S.w * w; S.ww = S.ww === undefined ? ww : MV.yak(S.ww, ww, 14, dt); const k = S.s < .08 && S.acik ? 1 : S.ww; for (const y of 'LR') kl.uzan(y, C.el[y], el && el[y] !== undefined ? el[y] * k : k); } }; const no = SIRA.indexOf(o.ad) + 1;
    if (MV.on) MV.on('calgi', v => { if (v && (v.uye === no || v.uye === o.ad) && S.acik && C && gorunur(C.grup)) { S.olay = 0; S.cal({ guc: v.guc === undefined ? .8 : kis(.45 + v.guc * .55, .3, 1), tus: v.key ? kis((v.key - 60) / 24, 0, 1) : undefined }); } }); return S;
  };
  function gorunur(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
  /* aynı ritim için küçük araçlar: b kesirli vuruş */
  K.sal = b => sin(b * PI); K.sek = b => { const f = ((b % 1) + 1) % 1; return Math.pow(abs(cos(f * PI)), 3); };   // sal: sağa sola (2 vuruşta bir tur) · sek: her vuruşta tepe
})();
