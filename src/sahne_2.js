/* ORTAK araçlar (sahne 2, 3, 7): köşe renkli yığın, boya, parça havuzu, ekran→dünya, dokunma. Sahibi: sahne2. */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, V3 = (x, y, z) => new THREE.Vector3(x, y, z), F = (a, n) => new THREE.Float32BufferAttribute(a, n), GOZ = 3.49, UZ = 22.39, L = MV.s2 = {};
  /* ekranda (z=0 birimiyle) X,Y'de görünsün diye z derinliğindeki dünya noktası; k(z): o derinlikte büyütme */
  L.k = z => (UZ - z) / UZ; L.x = (X, z) => X * L.k(z); L.y = (Y, z) => GOZ + (Y - GOZ) * L.k(z); L.nk = (X, Y, z) => V3(L.x(X, z), L.y(Y, z), z);
  L.D = function (x, y, z, s, ry, rz, rx) { const v = Array.isArray(s) ? V3(s[0], s[1], s[2]) : V3(s || 1, s || 1, s || 1); return new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')), v); };
  /* yığın: ekle(geo, '#renk' | (x,y,z)=>'#renk', matris, tür, ek) ; tür desende okunur (vU.x), ek → vU.y */
  L.Yigin = class {
    constructor() { this.P = []; this.N = []; this.U = []; this.C = []; this.I = []; this.m = null; }
    ekle(g, renk, m, tur, ek) {
      if (m) g.applyMatrix4(m); if (this.m) g.applyMatrix4(this.m); if (!g.attributes.normal) g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, b = this.P.length / 3, c = new THREE.Color(), f = typeof renk === 'function'; if (!f) c.set(renk);
      for (let i = 0; i < p.count; i++) { this.P.push(p.getX(i), p.getY(i), p.getZ(i)); this.N.push(n.getX(i), n.getY(i), n.getZ(i)); if (f) c.set(renk(p.getX(i), p.getY(i), p.getZ(i), u ? u.getX(i) : 0, u ? u.getY(i) : 0)); this.C.push(c.r, c.g, c.b); this.U.push(tur || 0, ek === undefined ? (u ? u.getY(i) : 0) : ek); }
      const x = g.index, k = x ? x.count : p.count; for (let i = 0; i < k; i++) this.I.push(b + (x ? x.getX(i) : i)); g.dispose(); return this;
    }
    geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', F(this.P, 3)); g.setAttribute('normal', F(this.N, 3)); g.setAttribute('uv', F(this.U, 2)); g.setAttribute('color', F(this.C, 3)); g.setIndex(this.I); g.computeBoundingSphere(); return g; }
  };
  /* türler: 0 düz · 1 ahşap (boyuna x) · 2 kar · 3 şeker şerit · 4 metal · 5 ışık (gölgesiz) · 6 ahşap (boyuna y) · 7 kumaş · 8 yaprak kümesi · 9 taş */
  L.DESEN = `int tu=int(vU.x+.5); vec3 nn=normalize(vN); if(!gl_FrontFacing) nn=-nn; float br=gr(p.xy*2.6+p.z*1.7)*.6+gr(p.xy*7.3-p.z*3.)*.4-.5;
    if(tu==0) c*=1.+br*.16;
    else if(tu==1||tu==6){ vec2 q=tu==1?p.xy:p.yx; float n=gr(vec2(q.x*1.6+3.,q.y*13.+p.z*5.)); c*=.90+.22*n; c=mix(c,c*vec3(.62,.48,.52),(1.-sb(.10,abs(fract(q.y*4.6+p.z*2.+.25*gr(q*vec2(1.4,2.)))-.5)))*.55); }
    else if(tu==2){ float d1=dot(nn,vec3(-.50,.72,.48))+br*.09; vec3 k=mix(R(150.,172.,232.),R(205.,220.,252.),ks(-.18,d1)); k=mix(k,R(255.,252.,250.),ks(.28,d1)); c=k*c; duz=1.; isl=0.; }
    else if(tu==3){ float s=fract((p.y*2.3+atan(nn.x,nn.z)*.32)); c=mix(R(255.,250.,246.),c,ks(.5,s)*(1.-ks(.985,s))); }
    else if(tu==4){ float m=nn.y*.55+nn.x*-.35+br*.10; c=mix(c*vec3(.80,.60,.52),c,ks(-.12,m)); c=mix(c,min(c*1.25+vec3(.10,.09,.03),1.),ks(.42,m)); isl=.9; }
    else if(tu==5){ duz=1.; isl=0.; c=mix(c,min(c*1.25+.08,1.),smoothstep(-.4,.7,br+nn.y*.4)); }
    else if(tu==7){ c*=.93+.14*gr(p.xy*22.); c=mix(c,c*vec3(.72,.60,.78),(1.-sb(.13,abs(fract(p.y*7.)-.5)))*.25); isl=.05; }
    else if(tu==8){ float n=gr(p.xy*3.4+p.z*2.)*.6+gr(p.xy*8.+4.)*.4; c=mix(c*vec3(.80,.66,.70),c,ks(.42,n)); c=mix(c,min(c*1.16+vec3(.06,.05,.0),1.),ks(.64,n)); isl=0.; }
    else if(tu==9){ float n=gr(p.xy*1.7+p.z)*.6+gr(p.xy*5.)*.4; c=mix(c*vec3(.86,.80,.94),c,ks(.45,n)); c=mix(c,min(c*1.10+.03,1.),ks(.66,n)); isl=.1; }`;
  L.boya = function (o) { const m = MV.boya(Object.assign({ isl: .35, desen: L.DESEN }, o)); m.vertexColors = true; return m; };
  L.ag = function (y, o) { o = o || {}; const m = new THREE.Mesh(y.geo ? y.geo() : y, o.mat || L.boya(o.boya)); m.renderOrder = o.sira || 0; if (o.kalin !== 0) MV.konturEkle(m, o.kalin || 6, o.cizgi ? { renk: new THREE.Color(o.cizgi), geri: o.geri === undefined ? .02 : o.geri } : undefined); return m; };
  L.torna = (N, n, a0, a1) => new THREE.LatheGeometry(N.map(p => new THREE.Vector2(Math.max(p[0], 1e-4), p[1])), n || 18, a0 || 0, a1 || 2 * PI);
  L.boru = (N, r, n, d) => { const e = new THREE.CatmullRomCurve3(N.map(p => V3(p[0], p[1], p[2] || 0))), f = typeof r === 'function' ? r : () => r; return MV.supur(n || 14, d || 8, t => e.getPoint(t), f, f, t => { const T = e.getTangent(t), a = Math.abs(T.z) > .9 ? V3(0, 1, 0) : V3(0, 0, 1), x = a.clone().cross(T).normalize(); return { x, y: T.clone().cross(x).normalize() }; }); };
  L.sekil = (K, kal, pah) => { const s = new THREE.Shape(K.map(p => new THREE.Vector2(p[0], p[1]))), b = pah === undefined ? .03 : pah; return new THREE.ExtrudeGeometry(s, { depth: kal, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2 }).translate(0, 0, -kal / 2); };
  L.yildiz = (r, ic, n) => { const K = []; for (let i = 0; i < 2 * (n || 5); i++) { const a = PI / 2 + i * PI / (n || 5), q = i % 2 ? r * (ic || .48) : r; K.push([cos(a) * q, sin(a) * q]); } return K; };
  /* yay: {x, v} */
  L.yay = function (s, h, f, z, dt) { if (dt <= 0) return s.x; const n = Math.ceil(dt * 120), e = dt / n, w = 2 * PI * f; for (let i = 0; i < n; i++) { s.v += (w * w * (h - s.x) - 2 * z * w * s.v) * e; s.x += s.v * e; } return s.x; };

  /* ---------- parça havuzu: tek çizim. tür: 0 kar/duman yumağı · 1 dört uçlu parıltı · 2 yıldız · 3 halka · 4 yaprak · 5 nota · 6 kalp · 7 kar tanesi · 8 konfeti · 9 yumuşak ışık ---------- */
  L.Havuz = class {
    constructor(n, sira) {
      this.n = n; this.L = []; const g = new THREE.PlaneGeometry(2, 2); this.a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.c = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); [this.a, this.b, this.c].forEach((q, i) => { q.setUsage(THREE.DynamicDrawUsage); g.setAttribute('i' + 'abc'[i], q); });
      const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, vertexShader: 'attribute vec4 ia,ib,ic; varying vec2 vU; varying vec4 vC,vK; void main(){ vU=position.xy; vC=ib; vK=ic; float c=cos(ic.y),s=sin(ic.y); vec2 q=position.xy; q.x*=ic.w; q=vec2(c*q.x-s*q.y,s*q.x+c*q.y)*ia.w; gl_Position=projectionMatrix*viewMatrix*vec4(ia.xyz+vec3(q,0.),1.); }',
        fragmentShader: MV.GLSL + `varying vec2 vU; varying vec4 vC,vK;
        float yl(vec2 p,float r,float n,float ic){ float a=atan(p.x,p.y), b=3.14159/n, l=length(p); a=abs(mod(a+b,2.*b)-b); vec2 q=l*vec2(sin(a),cos(a)); vec2 A=vec2(0.,r), B=vec2(sin(b),cos(b))*r*ic, e=B-A, w=q-A; return (e.x*w.y-e.y*w.x)/length(e); }
        void main(){ int t=int(vK.x+.5); vec2 p=vU; float l=length(p), d=9., a=1.; vec3 c=vC.rgb, k=c;
          if(t==0){ d=l+(gr(p*2.6+vK.z*9.)-.5)*.22-.82; float q=dot(p,vec2(-.55,.75))+(gr(p*3.+vK.z)-.5)*.3; k=mix(c*vec3(.72,.78,.94),c*vec3(.88,.91,.99),ks(-.38,q)); k=mix(k,c,ks(.05,q)); k=mix(k,R(116.,128.,206.),smoothstep(-.10,-.05,d)*.75); }
          else if(t==9){ a=pow(max(0.,1.-l),2.); gl_FragColor=vec4(c,a*vC.a);
        #include <colorspace_fragment>
          return; }
          else if(t==3){ d=abs(l-.80)-.13*(1.-vK.z)-.02; }
          else if(t==7){ float u=atan(p.y,p.x),e=1.0472; u=abs(mod(u+e*.5,e)-e*.5); vec2 q=l*vec2(cos(u),sin(u)); d=max(q.y-.07,q.x-.92); vec2 h=q-vec2(.52,0.); h=vec2(h.x*.5+h.y*.866,-h.x*.866+h.y*.5); d=min(d,max(abs(h.y)-.06,abs(h.x-.15)-.17)); }
          else { if(t==1) d=yl(p,.88,4.,.42); else if(t==2) d=yl(p,.86,5.,.50); else if(t==4){ vec2 q=vec2(abs(p.x),p.y); d=length(q+vec2(.52,0.))-1.; d=max(d,abs(p.y)-.86); } else if(t==5){ d=length((p-vec2(-.22,-.52))*mat2(.9,.35,-.35,.9)*vec2(.8,1.1))-.28; d=min(d,max(abs(p.x-.13)-.07,abs(p.y-.12)-.66)); d=min(d,max(max(p.y-.80+.35*(p.x-.1),.38-p.y-.55*(p.x-.1)),max(p.x-.62,.06-p.x))); }
            else if(t==6){ vec2 q=vec2(abs(p.x),p.y*.95+.12); q.y-=.62*sqrt(q.x+.02)*.95; d=length(q)-.66; } else d=max(abs(p.x)-.55,abs(p.y)-.80);
            float g=dot(p,vec2(-.55,.75)); k=mix(c*vec3(.74,.60,.80),c,ks(-.22,g+(gr(p*3.+vK.z)-.5)*.2)); k=mix(k,min(c*1.2+.18,1.),ks(.30,g)); if(t==4) k=mix(k,c*vec3(.62,.46,.52),(1.-ks(.035,abs(p.x)))*step(abs(p.y),.7)); float w0=max(fwidth(d),.02); k=mix(k,R(43.,21.,64.),smoothstep(-.13-w0,-.13+w0,d)); }
          float w=fwidth(d)*.9+.004; a*=1.-smoothstep(-w,w,d); if(a<.01) discard; gl_FragColor=vec4(k,a*vC.a);
        #include <colorspace_fragment>
        }` });
      const o = this.ag = new THREE.InstancedMesh(g, m, n); const I = new THREE.Matrix4(); for (let i = 0; i < n; i++) o.setMatrixAt(i, I); o.count = 0; o.frustumCulled = false; o.renderOrder = sira === undefined ? 45 : sira; o.name = 'parca'; this.K = new THREE.Color();
    }
    /* o: {tur,x,y,z,vx,vy,g,r,r2 (son boy),renk,omur,don (dönüş hızı),aci,sur (sürtünme),alf,gec (gecikme),sal (yana salınım),yas (yassı 3B dönüş)} */
    at(o) { if (this.L.length >= this.n) this.L.shift(); const c = this.K.set(o.renk || '#ffffff'); this.L.push(Object.assign({ tur: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, g: 0, r: .2, omur: 1, don: 0, aci: 0, sur: 0, alf: 1, sal: 0, t: -(o.gec || 0), f: Math.random() }, o, { C: [c.r, c.g, c.b] })); }
    patla(n, x, y, z, o) { for (let i = 0; i < n; i++) { const a = o.a0 === undefined ? i / n * 6.283 + Math.random() * .5 : o.a0 + (o.a1 - o.a0) * Math.random(), h = (o.hiz || 3) * (.55 + .7 * Math.random()), R = o.renkler; this.at(Object.assign({}, o, { x: x + (o.sac || 0) * (Math.random() - .5), y: y + (o.sac || 0) * .5 * (Math.random() - .5), z, vx: cos(a) * h + (o.ex || 0), vy: sin(a) * h + (o.ey || 0), r: (o.r || .2) * (.7 + .6 * Math.random()), omur: (o.omur || 1) * (.75 + .5 * Math.random()), aci: Math.random() * 6, don: (o.don || 0) * (Math.random() - .5) * 2, renk: R ? R[Math.floor(Math.random() * R.length)] : o.renk })); } }
    guncelle(dt) {
      let n = 0; const A = this.a.array, B = this.b.array, C = this.c.array; for (let i = 0; i < this.L.length; i++) { const p = this.L[i]; p.t += dt; if (p.t > p.omur) { this.L.splice(i--, 1); continue; } if (p.t < 0) continue; p.vy += p.g * dt; const s = Math.exp(-p.sur * dt); p.vx *= s; p.vy *= s; p.x += (p.vx + p.sal * cos(p.t * 2.6 + p.f * 9)) * dt; p.y += p.vy * dt; p.aci += p.don * dt; if (p.zemin !== undefined && p.y < p.zemin) { p.y = p.zemin; p.vx *= .8; p.vy = 0; p.don *= .8; }
        const u = p.t / p.omur, bas = Math.min(1, p.t / .09), r = p.r2 !== undefined ? p.r + (p.r2 - p.r) * (1 - (1 - u) * (1 - u)) : p.r * (.3 + .7 * bas) * (p.tur === 9 ? 1 : 1 - MV.yum(.72, 1, u)), al = p.alf * (p.r2 !== undefined || p.tur === 9 || p.tur === 7 ? 1 - MV.yum(.45, 1, u) : 1), j = n * 4; A[j] = p.x; A[j + 1] = p.y; A[j + 2] = p.z; A[j + 3] = r; B[j] = p.C[0]; B[j + 1] = p.C[1]; B[j + 2] = p.C[2]; B[j + 3] = al; C[j] = p.tur; C[j + 1] = p.aci; C[j + 2] = p.tur === 3 ? u : p.f; C[j + 3] = p.yas ? cos(p.t * p.yas + p.f * 6) : 1; n++; }
      this.ag.count = n; this.ag.visible = n > 0; if (n) this.a.needsUpdate = this.b.needsUpdate = this.c.needsUpdate = true;
    }
    sil() { this.L.length = 0; }
  };
  /* Boyalı yaprak kümeleri (öteki dünyalar da kullanır). MV.yaprakBoya.tac(c, W, r, renk, tur): W×W karenin içine dolgun bir taç çizer.
     renk: {murekkep, koyu, orta, acik, isik, cicek?}. tur: 'agac' | 'cali' | 'top' */
  const YB = MV.yaprakBoya = MV.yaprakBoya || {
    dilim(c, x, y, r, r2, faz) { const n = Math.max(7, Math.round(r / r2 * 2.5)); for (let i = 0; i <= n; i++) { const a = i / n * 2 * PI + faz, a0 = a - PI / n, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r, k = r * 1.17; i ? c.quadraticCurveTo(x + Math.cos(a0) * k * 1.10, y + Math.sin(a0) * k * 1.10, X, Y) : c.moveTo(X, Y); } c.closePath(); },
    yaprak(c, x, y, l, a, dolgu, murek, en) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(l * .2, -l * .42, l * .72, -l * .36, l, 0); c.bezierCurveTo(l * .72, l * .36, l * .2, l * .42, 0, 0); if (murek) { c.strokeStyle = murek; c.lineWidth = en * 2; c.stroke(); } c.fillStyle = dolgu; c.fill(); if (murek) { c.strokeStyle = murek; c.globalAlpha *= .4; c.lineWidth = en * .6; c.beginPath(); c.moveTo(l * .1, 0); c.lineTo(l * .75, 0); c.stroke(); } c.restore(); },
    TUR: { agac: [[.50, .30, .19], [.30, .38, .16], [.70, .38, .16], [.17, .56, .125], [.83, .56, .125], [.35, .60, .16], [.66, .60, .16], [.50, .48, .19], [.24, .70, .10], [.76, .70, .10], [.50, .70, .13]],
      genis: [[.34, .36, .16], [.62, .31, .18], [.17, .52, .13], [.82, .48, .14], [.48, .47, .18], [.30, .62, .14], [.70, .62, .15], [.50, .67, .13], [.14, .66, .08], [.87, .64, .08]],
      cali: [[.50, .50, .22], [.27, .62, .17], [.74, .61, .18], [.13, .76, .11], [.88, .76, .10], [.38, .76, .15], [.62, .76, .15]],
      top: [[.50, .27, .17], [.30, .38, .17], [.70, .38, .17], [.22, .57, .15], [.78, .57, .15], [.35, .72, .16], [.65, .72, .16], [.50, .53, .22], [.50, .78, .13]] },
    tac(c, W, r, k, tur) {
      const L = YB.TUR[tur || 'agac'].map(([x, y, q]) => [x * W, y * W, q * W, r() * 6]), R2 = W * .052, EN = W * .011; c.lineJoin = c.lineCap = 'round';
      for (const [x, y, q] of L) for (let i = 0; i < 2; i++) { const a = Math.atan2(y - W * .52, x - W * .5) + (r() - .5) * 1.6; YB.yaprak(c, x + Math.cos(a) * q * .96, y + Math.sin(a) * q * .96, W * (.046 + .024 * r()), a + (r() - .5) * 1.5 + (Math.cos(a) > 0 ? .5 : -.5), Math.sin(a) < 0 ? k.acik : k.orta, k.murekkep, EN * .8); } // kenardan taşan yapraklar
      c.beginPath(); for (const [x, y, q, f] of L) YB.dilim(c, x, y, q, R2, f); c.strokeStyle = k.murekkep; c.lineWidth = EN * 2; c.stroke();
      for (const [x, y, q, f] of L) {
        const ust = 1 - y / W; c.save(); c.beginPath(); YB.dilim(c, x, y, q, R2, f); c.strokeStyle = k.koyu; c.lineWidth = EN * 1.1; c.stroke(); c.clip(); const g = c.createLinearGradient(x - q * .5, y - q, x + q * .5, y + q); g.addColorStop(0, ust > .45 ? k.acik : k.orta); g.addColorStop(.45, k.orta); g.addColorStop(1, k.koyu); c.fillStyle = g; c.fillRect(x - q * 1.4, y - q * 1.4, q * 2.8, q * 2.8);
        c.beginPath(); YB.dilim(c, x - q * .20, y - q * .26, q * .74, R2, f + 1); c.fillStyle = k.acik; c.globalAlpha = .30 + .55 * ust; c.fill(); c.beginPath(); YB.dilim(c, x - q * .32, y - q * .42, q * .44, R2, f + 2); c.fillStyle = k.isik; c.globalAlpha = .18 + .72 * ust; c.fill(); c.globalAlpha = 1;
        const n = Math.round(q / W * 95); for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * q * .92, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, is = -(Math.cos(a) * .6 + Math.sin(a) * .8) * d / q; c.globalAlpha = .55 + .35 * r(); YB.yaprak(c, X, Y, W * (.026 + .016 * r()), 1.1 + (r() - .5) * 1.7 + (X < x ? 1.1 : 0), is > .15 ? k.isik : is > -.25 ? k.acik : k.murekkep2 || k.koyu); } c.globalAlpha = 1; c.restore();
      }
      if (k.cicek) for (let i = 0; i < 30; i++) { const [x, y, q] = L[i % L.length], a = r() * 6.28, d = Math.sqrt(r()) * q * .85, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, z = W * (.011 + .006 * r()); c.fillStyle = k.cicek; for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(X + Math.cos(j * 1.257) * z, Y + Math.sin(j * 1.257) * z, z * .72, 0, 7); c.fill(); } c.fillStyle = '#ffd36a'; c.beginPath(); c.arc(X, Y, z * .55, 0, 7); c.fill(); }
    },
    /* taç levhası: L: [x, y, z, hücre, en, ayna, ton] → bitkiAg ile aynı biçim */
  };
  /* sahneden çıkarken: malzemeler ve dokular bırakılır (geometriyi motor siler) */
  L.birak = function (g) { if (g) g.traverse(o => { if (!o.material) return; const i = MV.boyalar.indexOf(o.material); if (i >= 0) MV.boyalar.splice(i, 1); if (o.name === 'kontur') return; const u = o.material.uniforms; for (const k in u || {}) if (u[k] && u[k].value && u[k].value.isTexture) u[k].value.dispose(); o.material.dispose(); if (o.isInstancedMesh) o.dispose(); }); };
  /* dokunma: liste {n: () => Vector3-benzeri {x,y,z}, r (dünya), f(yer)}; sahne açıkken MV.on('sahnedokun') buradan geçer */
  L.dokun = null; const cik = {}; MV.on('sahnedokun', v => { const T = L.dokun && L.dokun(); if (!T) return; const bir = MV.boy / 12; let en = null, eu = 1e9; for (const q of T) { const n = q.n(), e = MV.ekran(n.x, n.y, cik, n.z || 0), u = Math.hypot(e.x - v.x, e.y - v.y) / (q.r * bir / L.k(n.z || 0)); if (u < 1 && u < eu) { eu = u; en = q; } } if (en) en.f(v); });
  L.ses = ad => { try { if (MV.muzik && MV.muzik.efekt) MV.muzik.efekt(ad); } catch (e) { } };
})();
/* SAHNE 2 — Kar tepesi: penguen kızakla çanlı tepeyi iner. Her nota kızağı bir adım götürür, bir çanı çaldırır, çelenkte o notanın renginde bir lamba yakar.
   Arkadan yuvarlanan kar topu her notada büyür; yoldaki havucu, atkıyı, şapkayı toplar ve sonda kardan adam olur. Final: kızak rampadan uçar, büyük çam ışıl ışıl yanar.
   Dünya (gök, kuzey ışığı, dağ, köy, çam) Pırıl'ın kar dünyasından uyarlandı. Kaynak: uretim/sahne2/ (kur2.py). Sahibi: sahne2. */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, kis = MV.kis, yum = MV.yum, yak = MV.yak, C3 = h => new THREE.Color(h), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const MU = '#2b1540', ORTA = '#4a4c98', UZ = '#7a88cc', F = (a, n) => new THREE.Float32BufferAttribute(a, n);
  const gur = (() => { const h = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }; return (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }; })();

  /* ---------- arazi biçimi ---------- */
  const kiyi1 = x => -7.6 + 1.1 * sin(x * .19 + 1) + .5 * sin(x * .43), kiyi2 = x => -27.5 + 1.8 * sin(x * .11 + .6) + .8 * sin(x * .31), solK = -22, sagK = 62;
  function yuk(x, z) {
    const yn = yum(3, 7, Math.abs(z + .5)) , a = .34 * yn * (sin(x * .37 + z * .2) * .6 + sin(x * .9 - z * .5) * .25 + .5); let y = a * (z > 0 ? -.8 : .8);
    if (z > 5) y -= (z - 5) * .05;
    const g1 = kiyi1(x), g2 = kiyi2(x), ic = Math.min(yum(g1 + 1.1, g1 - .9, z), yum(g2 - 1.3, g2 + .9, z), yum(solK - 3, solK + 2, x), yum(sagK + 3, sagK - 2, x)); y = y * (1 - ic) - 1.0 * ic;
    if (z < g2 + 2) { const d = g2 - z; y += 1.7 * yum(-.5, 4.5, d) + .115 * Math.max(0, d - 4) + (.9 * sin(x * .13 + 2) + .5 * sin(x * .29 + z * .1)) * yum(4, 14, d);
      const t = yum(12, 34, d); y += t * (4.4 * Math.exp(-Math.pow((x + 34) / 17, 2)) + 5.6 * Math.exp(-Math.pow((x - 57) / 18, 2)) + 3.2 * Math.exp(-Math.pow((x - 3) / 13, 2)) + 2.0 * Math.exp(-Math.pow((x - 30) / 10, 2)) + 5 * Math.exp(-Math.pow((x - 96) / 22, 2)) + 4 * Math.exp(-Math.pow((x + 72) / 20, 2))); }
    return y;
  }

  /* ---------- parça birleştirici: uv.x = renk sırası, uv.y = koyuluk payı ---------- */
  const PAL = ['#ffffff', '#87584f', '#ffffff', '#d29a6a', '#b97a58', '#dd4a62', '#949abf', '#ffd873', '#f6e2c8', '#3f9f7c', '#f05c6c', '#ffc94d', '#46a798', '#8d6478', '#b4e4fa', '#5fabc0', '#df8f8c', '#2b1540', '#ff9640', '#7d5fd6', '#ffffff', '#e9b354', '#ffffff', '#ffffff'];
  class Yigin {
    constructor() { this.P = []; this.N = []; this.U = []; this.I = []; this.m = null; }
    yer(x, y, z, s, ry, rz) { this.m = D(x, y, z, s, ry, rz); return this; }
    ekle(g, r, m, ao) { if (m) g.applyMatrix4(m); if (this.m) g.applyMatrix4(this.m); if (!g.attributes.normal) g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, b = this.P.length / 3; for (let i = 0; i < p.count; i++) { this.P.push(p.getX(i), p.getY(i), p.getZ(i)); this.N.push(n.getX(i), n.getY(i), n.getZ(i)); this.U.push(r, ao === undefined ? 1 : ao < 0 ? g.attributes.uv.getY(i) : ao); } const x = g.index, c = x ? x.count : p.count; for (let i = 0; i < c; i++) this.I.push(b + (x ? x.getX(i) : i)); g.dispose(); return this; }
    geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', F(this.P, 3)); g.setAttribute('normal', F(this.N, 3)); g.setAttribute('uv', F(this.U, 2)); g.setIndex(this.I); g.computeBoundingSphere(); return g; }
  }
  function D(x, y, z, s, ry, rz, rx) { const v = Array.isArray(s) ? V3(s[0], s[1], s[2]) : V3(s || 1, s || 1, s || 1); return new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')), v); }
  function egri(P, k) { const L = [], n = P.length; for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n], t1 = b[2] ? [0, 0] : [(c[0] - a[0]) / 2, (c[1] - a[1]) / 2], t2 = c[2] ? [0, 0] : [(d[0] - b[0]) / 2, (d[1] - b[1]) / 2]; for (let j = 0; j < k; j++) { const t = j / k, u = t * t, v = u * t, h1 = 2 * v - 3 * u + 1, h2 = v - 2 * u + t, h3 = 3 * u - 2 * v, h4 = v - u; L.push([b[0] * h1 + t1[0] * h2 + c[0] * h3 + t2[0] * h4, b[1] * h1 + t1[1] * h2 + c[1] * h3 + t2[1] * h4]); } } return L; }
  const sekil = L => { const s = new THREE.Shape(); L.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); return s; };
  const kati = (L, z0, dr, pah, adim) => new THREE.ExtrudeGeometry(sekil(L), { depth: dr - 2 * pah, bevelEnabled: pah > 0, bevelThickness: pah, bevelSize: pah, bevelOffset: -pah, bevelSegments: MV.pc ? 3 : 1, steps: adim || 1 }).translate(0, 0, z0 + pah);
  const kutu = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  function kivir(g, f) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = f(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, q[0], q[1], q[2]); } g.computeVertexNormals(); return g; }
  function donel(H, n, yay) { // yay: yalnız önden ±yay (iPad'de arka yüz kurulmaz)
    if (yay) { const P = [], I = [], m = H.length; H.forEach(f => { for (let j = 0; j <= n; j++) { const a = -yay + 2 * yay * j / n, q = f(a); P.push(sin(a) * q[0], q[1], cos(a) * q[0]); } }); for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + 1, c = a + n + 1; I.push(a, c, b, b, c, c + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', F(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
    // halkalar yukarıdan aşağı: [(açı) → [yarıçap, y]]
    const P = [], I = [], m = H.length; H.forEach(f => { for (let j = 0; j < n; j++) { const a = 2 * PI * j / n, q = f(a); P.push(sin(a) * q[0], q[1], cos(a) * q[0]); } });
    for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, e = b + n; I.push(a, c, b, b, c, e); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', F(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  const tumsek = (r, k, d) => new THREE.SphereGeometry(1, MV.pc ? 18 : 8, MV.pc ? 9 : 4, 0, 2 * PI, 0, PI * .56).scale(r, k, d || r * .8);

  /* ---------- boya: sis (uzaklık) desenin içinde ---------- */
  const uZ = { uT: { value: 0 } }, uPal = { value: PAL.map(C3) };
  const DESEN = `int i=int(vU.x+.5); if(i>0) c=uPal[i]; vec3 nn=normalize(vN); if(!gl_FrontFacing) nn=-nn; float br=gr(p.xy*2.3+p.z*1.7)*.6+gr(p.xy*7.1-p.z*3.)*.4-.5;
    float d1=dot(nn,vec3(-.50,.72,.48))+br*(i==2?.07:.16), a1=ks(-.18,d1), b1=ks(.30,d1), fr1=1.-max(dot(nn,normalize(-vG)),0.);
    if(i==2){ vec3 k=mix(R(150.,172.,232.),R(205.,220.,252.),a1); k=mix(k,R(255.,251.,248.),b1); c=mix(k,R(255.,226.,222.),ks(.62,d1)*(1.-ks(.92,d1))*.35); }
    else if(i==22){ float s=dot(nn,normalize(vec3(-.42,.88,.12)))+br*.10; c=mix(R(166.,186.,240.),R(203.,218.,252.),ks(.50,s)); c=mix(c,R(233.,240.,255.),ks(.72,s)); c=mix(c,R(253.,251.,255.),ks(.88,s)); }
    else if(i==23){ c=mix(R(70.,140.,170.),R(150.,208.,224.),clamp(vU.y+br*.3,0.,1.)); c=mix(c,R(240.,250.,255.),ks(.55,vU.y+br*.5)); }
    else if(i==7){ c=mix(R(255.,168.,84.),R(255.,232.,150.),smoothstep(-.5,.7,br+nn.y+.35)); }
    else if(i==14){ c=mix(R(108.,160.,226.),R(176.,222.,250.),a1); c=mix(c,R(232.,250.,255.),b1); c=mix(c,vec3(1.),ks(.62,gr(vec2(p.x*4.+p.y*2.,p.y*.7+p.z)))*.35); }
    else { if(i==4||i==15||i==16||i==3||i==1){ float s=(i==4||i==15||i==16)?p.y*2.6:(p.x+p.z*.7)*2.4, q=abs(fract(s)-.5); c*=.90+.16*hs(vec2(floor(s),3.))+.10*(gr(vec2(p.x*(i>3?.8:5.),p.y*(i>3?9.:1.2)))-.5); if(i!=3&&i!=1) c*=1.-.30*ks(.43,q); }
      if(i==6){ vec2 q=p.xy*vec2(1.6,2.6); q.x+=floor(q.y)*.5; vec2 e=abs(fract(q)-.5); c*=.88+.22*hs(floor(q)); c*=1.-.25*max(ks(.43,e.x),ks(.42,e.y)); }
      if(i==12){ c=mix(R(38.,122.,128.),R(98.,200.,168.),clamp(vU.y+br*.35,0.,1.)); c*=1.-.16*ks(.70,gr(vec2(atan(p.x,p.z)*9.,p.y*3.))); }
      vec3 g1=doy(c,1.15)*vec3(.50,.50,.80)+vec3(.0,.005,.04), o1=doy(c,1.08)*vec3(.82,.83,.96); c=mix(mix(g1,o1,a1),c,b1); c=mix(c,min(c*1.2+.05,1.),ks(.80,d1)*.7); if(i==10||i==5||i==18||i==0||i==19) c=mix(c,vec3(1.),ks(.955,dot(nn,normalize(vec3(-.4834,.6961,.5317)+normalize(-vG))))*.85); }
    if(i!=7) c*=mix(.72,1.,vU.y>1.?1.:(i==12||i==23?1.:vU.y)); c=mix(c,uSisR,uSis); duz=1.;`;
  const boya = (sis, ek) => MV.boya(Object.assign({ isl: 0, desen: DESEN, u: { uPal, uSis: { value: sis }, uSisR: { value: C3('#c6d5f6') } } }, ek));
  const cizgi = (ag, kalin, renk, geri) => { ag.geometry.computeBoundingBox(); const b = ag.geometry.boundingBox, q = b.max.clone().sub(b.min), boy = Math.max(q.x, q.y, q.z) / 2; const k = MV.konturEkle(ag, kalin, { renk: C3(renk), geri: (geri === undefined ? .05 : geri) / boy }); k.frustumCulled = false; return k; };
  const ORT = `float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
  float ks(float e,float x){ float w=fwidth(x)*.8+1e-5; return smoothstep(e-w,e+w,x); }
  vec3 R(float r,float g,float b){ vec3 v=vec3(r,g,b)/255.; return mix(v/12.92,pow((v+.055)/1.055,vec3(2.4)),step(.04045,v)); }
  float dit(){ return (fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/200.; }
  vec3 kuzey(vec2 q,float t,float g){ // perde perde kuzey ışığı; q.x yatay, q.y 0 (ufuk) .. 1 (üst)
    vec3 r=vec3(0.); for(int i=0;i<2;i++){ float f=float(i), x=q.x*(1.+f*.35)+f*3.7, m=.47+f*.19+.15*sin(x*1.15+t*.05+f*2.)+.06*sin(x*2.9-t*.08+f), h=q.y-m, y=h+.05*(gr(vec2(x*5.+t*.05,f))-.5);
      float isin=.50+.50*gr(vec2(x*15.+t*.16+f*9.,t*.07))*gr(vec2(x*5.-t*.10,4.+f))*1.9, a=smoothstep(-.035,.03,y)*exp(-max(y,0.)*(4.2-f*.6))*isin*(.55+.45*sin(x*.9+t*.06+f*4.));
      vec3 k=mix(R(96.,248.,176.),R(206.,130.,250.),smoothstep(.03,.30,y)); r+=k*max(a,0.)*(.95-f*.3); } return r*g*1.25; }
  `;
  const gerec = (v, f, u, ek) => new THREE.ShaderMaterial(Object.assign({ uniforms: Object.assign({ uT: uZ.uT, uGuc: uGuc }, u), vertexShader: v, fragmentShader: 'precision highp float; uniform float uT,uGuc;\n' + ORT + f, toneMapped: false }, ek)), uGuc = { value: .85 };

  /* ---------- gök ---------- */
  function gokKur(g) {
    const m = gerec(`varying vec3 vD; varying float vX; void main(){ vec4 q=inverse(projectionMatrix)*vec4(position.xy,1.,1.); vD=(inverse(viewMatrix)*vec4(q.xyz/q.w,0.)).xyz; vX=cameraPosition.x; gl_Position=vec4(position.xy,.99999,1.); }`,
      `varying vec3 vD; varying float vX; void main(){ float k=max(-vD.z,.001); vec2 e=vec2(vD.x/k+vX*.0035,vD.y/k); float y=clamp(e.y/.25,-.2,1.5);
        float fz=(gr(vec2(e.x*5.,e.y*26.))-.5)*.07+(gr(vec2(e.x*13.+3.,e.y*60.))-.5)*.03; float v=y+fz;
        vec3 c=mix(R(255.,214.,205.),R(226.,221.,250.),smoothstep(.02,.24,v)); c=mix(c,R(158.,202.,246.),smoothstep(.18,.50,v)); c=mix(c,R(98.,150.,226.),smoothstep(.46,.86,v)); c=mix(c,R(66.,104.,196.),smoothstep(.82,1.3,v));
        float sg=exp(-dot(vec2((e.x+.20)*1.1,e.y*2.6),vec2((e.x+.20)*1.1,e.y*2.6))*18.); c=mix(c,R(255.,226.,190.),sg*.6);
        vec2 s=e*62.; vec2 i=floor(s); float h=hs(i); vec2 o=fract(s)-.5-(vec2(hs(i+3.),hs(i+7.))-.5)*.6; float r=length(o), yl=step(.90,h)*smoothstep(.62,.95,y)*(.6+.4*sin(uT*(1.+h*2.)+h*80.)); c=mix(c,vec3(1.),yl*(1.-smoothstep(.03,.03+.05*fract(h*37.),r)));
        vec3 a=kuzey(vec2(e.x*4.,y),uT,uGuc); float ag=clamp(max(a.g,a.b)*.95,0.,.80); c=mix(c,min(a/max(max(a.g,max(a.r,a.b)),.001)*1.02,1.),ag*.78); gl_FragColor=vec4(c+dit(),1.);
        #include <colorspace_fragment>
      }`, {}, { depthWrite: false, depthTest: false });
    const q = new THREE.BufferGeometry(); q.setAttribute('position', F([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const o = new THREE.Mesh(q, m); o.frustumCulled = false; o.renderOrder = -100; o.name = 'gok'; g.add(o);
  }
  /* ---------- bulutlar: yassı, fırça kenarlı, altı mor ---------- */
  let bulut = null; const BL = [[-52, 34, 20, 5.2, 1], [8, 40, 15, 3.6, 2], [46, 31, 18, 4.4, 3], [92, 37, 21, 5.4, 4], [-92, 28, 18, 4.6, 5], [132, 30, 18, 4.6, 6]];
  function bulutKur(g) {
    const m = gerec(`varying vec2 vU; varying float vFh; void main(){ vU=uv; vFh=floor(instanceMatrix[2][2]+.5); mat4 k=instanceMatrix; k[2][2]=1.; gl_Position=projectionMatrix*modelViewMatrix*k*vec4(position,1.); }`,
      `varying vec2 vU; varying float vFh; void main(){ float vF=floor(vFh+.5); vec2 q=(vU-.5)*vec2(4.4,2.45); float d=9., ds=9., di=9.; for(int i=0;i<9;i++){ float f=float(i), u=(f-4.)/4., x=u*1.62+(hs(vec2(f,vF))-.5)*.20, r=.24+.40*(1.-u*u)*(.72+.5*hs(vec2(f+4.,vF))); vec2 o=q-vec2(x,-.62+r*.80); float l=length(o)-r; d=min(d,l); ds=min(ds,length(o-vec2(-.09,.13)*r*2.)-r*.86); di=min(di,length(o-vec2(-.16,.22)*r*1.6)-r*.52); }
        d=max(d,-.86-q.y+.03*sin(q.x*5.+vF)); float w=fwidth(d)*1.2; float fz=(gr(q*5.+vF)-.5)*.08; float a=1.-smoothstep(-w,w,d); if(a<.01) discard;
        vec3 c=mix(R(252.,246.,252.),R(208.,214.,248.),smoothstep(-.04,.05,ds+fz)); c=mix(c,vec3(1.),(1.-smoothstep(-.02,.03,di+fz))*.9); c=mix(c,R(186.,194.,240.),smoothstep(-.35,-.85,q.y)*.55); c=mix(c,R(128.,146.,216.),smoothstep(-.045,-.02,d)*.75); gl_FragColor=vec4(c,a*.92);
        #include <colorspace_fragment>
      }`, {}, { transparent: true, depthWrite: false });
    bulut = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), m, BL.length); bulut.frustumCulled = false; bulut.renderOrder = -90; bulut.name = 'bulut'; g.add(bulut);
  }
  /* ---------- sivri dağlar ---------- */
  function dagKur(g) {
    const P = [], K = [], I = [], rnd = MV.rasgele(5);
    const dag = (x, z, h, R, egim, tohum) => { const r0 = MV.rasgele(tohum), n = 16, m = 9, A = []; for (let j = 0; j < n; j++) A.push([2 * PI * (j + (r0() - .5) * .5) / n, j % 2 ? .70 + .12 * r0() : 1.02 + .24 * r0()]);
      const b = P.length / 3; P.push(x + egim, h, z); K.push(h); for (let i = 1; i <= m; i++) { const t = i / m, u = Math.pow(t, 1.22); for (let j = 0; j < n; j++) { const [a, k] = A[j], q = R * u * (1 + (k - 1) * yum(0, .35, t)) * (1 + (r0() - .5) * .16), y = h * (1 - t) + (r0() - .5) * h * .055 + (j % 2 ? -1 : 1) * h * .02 * sin(t * PI); P.push(x + egim * (1 - t) * (1 - t) + sin(a) * q, y, z + cos(a) * q * .75); K.push(h); } }
      for (let j = 0; j < n; j++) { const q = (j + 1) % n; I.push(b, b + 1 + j, b + 1 + q); for (let i = 0; i < m - 1; i++) { const u = b + 1 + i * n + j, v = b + 1 + i * n + q; I.push(u, u + n, v, v, u + n, v + n); } } };
    [[-15, -100, 33, 27, 3, 11], [-37, -108, 25, 24, -2, 12], [-62, -100, 29, 28, 3, 13], [-95, -106, 27, 30, -3, 14], [8, -112, 24, 22, 2, 15], [31, -108, 20, 24, -2, 16], [52, -112, 25, 23, 2, 17], [75, -101, 31, 27, -4, 18], [101, -108, 25, 26, 3, 19], [128, -101, 30, 30, -2, 20]].forEach(q => dag(...q));
    const o = new THREE.BufferGeometry(); o.setAttribute('position', F(P, 3)); o.setAttribute('boy', F(K, 1)); o.setIndex(I); o.computeVertexNormals(); void rnd;
    const m = gerec(`attribute float boy; varying vec3 vP,vG; varying float vB; void main(){ vP=position; vB=boy; vec4 q=modelViewMatrix*vec4(position,1.); vG=q.xyz; gl_Position=projectionMatrix*q; }`,
      `varying vec3 vP,vG; varying float vB; void main(){ vec3 n=normalize(cross(dFdx(vP),dFdy(vP))); if(dot(n,vG)>0.&&n.z<0.) n=-n; if(n.z<0.) n=-n; float t=vP.y/vB;
        float f1=gr(vec2(vP.x*.55+vP.y*.32,vP.y*.20))-.5, f2=gr(vec2(vP.x*1.7-vP.y*.8,vP.y*.55))-.5, f3=gr(vP.xy*3.1)-.5;
        float d=dot(n,vec3(-.72,.46,.52))+f1*.26+f2*.14; float a=ks(.10,d), b=ks(.50,d);
        vec3 kar=mix(R(142.,160.,226.),R(190.,206.,248.),a); kar=mix(kar,R(255.,242.,238.),b); kar=mix(kar,R(255.,214.,210.),ks(.80,d+f3*.1)*.55);
        vec3 kaya=mix(R(108.,118.,192.),R(142.,146.,212.),a); kaya=mix(kaya,R(196.,180.,216.),b); kaya*=.95+.16*f3+.12*f2;
        float dam=gr(vec2(vP.x*.75+vP.y*.25*sign(n.x+.001),vP.y*.16+3.))-.5, tir=gr(vec2(vP.x*2.6+vP.y*.9*sign(n.x+.001),vP.y*.42))-.5;
        float k=dam*1.5+tir*.75+(1.-b)*.10-.95*smoothstep(.44,.62,t+dam*.22)+.10*smoothstep(.62,.35,t)-.30*smoothstep(.34,.10,t); float kk=ks(.17,k); vec3 c=mix(kar,kaya,kk*.72); c=mix(c,R(122.,132.,204.),(kk-ks(.215,k))*.6); c=mix(c,R(255.,250.,250.),(ks(.115,k)-kk)*b*.8);
        c=mix(c,R(206.,219.,250.),.16+.74*smoothstep(.55,.05,t)); gl_FragColor=vec4(c+dit(),1.);
        #include <colorspace_fragment>
      }`.replace('c1:; ', ''), {}, {});
    const a = new THREE.Mesh(o, m); a.frustumCulled = false; a.renderOrder = -80; a.name = 'dag'; cizgi(a, 9, '#8493d6', .5); g.add(a);
  }

  /* ---------- arazi: ön kar, kıyılar, köy yamacı, tepeler (tek ağ) ---------- */
  const uIz = { value: 1 };
  function araziKur(g) {
    const P = [], N = [], I = [], nx = MV.pc ? 230 : 44, Z = []; for (let z = -11; z > -23; z -= 3) Z.push(z); for (let z = -23; z > -40; z -= MV.pc ? .6 : 1) Z.push(z); for (let z = -40; z > -80; z -= MV.pc ? 1.6 : 2.6) Z.push(z);
    Z.forEach(z => { const yv = 46 + Math.max(0, 12 - z) * .95; for (let i = 0; i <= nx; i++) { const x = 16 + (i / nx * 2 - 1) * yv * 1.12, e = .12, y = yuk(x, z); P.push(x, y, z); const q = V3(yuk(x - e, z) - yuk(x + e, z), 2 * e, yuk(x, z - e) - yuk(x, z + e)).normalize(); N.push(q.x, q.y, q.z); } });
    for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', F(P, 3)); o.setAttribute('normal', F(N, 3)); o.setIndex(I);
    const m = gerec(`varying vec3 vP,vN; void main(){ vP=position; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      `varying vec3 vP,vN; float iz(vec2 q,float s){ return 1.-smoothstep(s*.6,s,abs(q.y)); }
      void main(){ vec3 n=normalize(vN); float uz=clamp((-vP.z-24.)/52.,0.,1.), on=smoothstep(-6.,-1.,vP.z); vec2 q=vP.xz;
        float f1=gr(q*vec2(.22,.55))-.5, f2=gr(q*vec2(.75,2.2)+7.)-.5, f3=gr(q*vec2(3.2,8.))-.5;
        float d=dot(n,normalize(vec3(-.60,.62,.30)))-.70+f1*.20+f2*.07+f3*.03+.03; // düz karda ~0
        vec3 k=R(250.,250.,255.); k=mix(k,R(220.,231.,254.),1.-ks(-.045,d)); k=mix(k,R(188.,206.,249.),1.-ks(-.155,d)); k=mix(k,R(154.,176.,236.),1.-ks(-.30,d)); k=mix(k,R(255.,240.,236.),ks(.085,d)*.8);
        k=mix(k,R(214.,226.,253.),smoothstep(2.,15.,vP.z)*.75);                                                             // ekranın altı sakin mavi
        float yol=vP.x-(-3.+5.*sin(vP.z*.07+1.)); 
        if(vP.z<-27.){ float s=vP.x*.7+vP.z*1.0+4.*sin(vP.z*.12+vP.x*.02); float c1=abs(fract(s/23.)-.5)*23.; float ka=(1.-ks(.16,abs(c1-.55)))*smoothstep(-34.,-42.,vP.z)*step(.35,gr(vec2(s*.02,vP.z*.05))); k=mix(k,R(170.,190.,242.),ka*.55); } // kayak izleri
        float p1=hs(floor(q*3.1)); vec2 o=fract(q*3.1)-.5; float pr=step(.972,p1)*(1.-smoothstep(.04,.13,abs(o.x)+abs(o.y)*.6))*pow(max(0.,sin(uT*1.3+p1*400.)),4.); k=mix(k,vec3(1.),pr*on); k=mix(k,R(150.,190.,255.),step(.985,hs(floor(q*2.3+9.)))*(1.-smoothstep(.05,.10,length(fract(q*2.3+9.)-.5)))*on*.5);
        k=mix(k,R(206.,219.,250.),uz*.72); gl_FragColor=vec4(k+dit(),1.);
        #include <colorspace_fragment>
      }`, {});
    const a = new THREE.Mesh(o, m); a.frustumCulled = false; a.renderOrder = -70; a.name = 'arazi'; g.add(a);
  }
  /* ---------- çam: üst üste karlı dal katları ---------- */
  function camGeo(kat, ince, pc) {
    const h = new Yigin(), yy = MV.pc ? 0 : 1.75, n = yy ? (pc === 2 ? 24 : 8) : pc ? 40 : 18, m = yy ? 6 : pc ? 8 : 6; h.ekle(new THREE.CylinderGeometry(.035, .06, .22, 7, 1).translate(0, .06, 0), 13);
    for (let i = 0; i < kat; i++) { const t = i / kat, a = .12 + .80 * t, w = ince * (1 - .80 * t) + .035, y = (.80 / kat) * 1.75, f = i * 1.9 + .4, u = Math.min(a + y, 1.02), YH = u - a, dal = (q, f1) => 2 * Math.pow(.5 + .5 * cos(q * m + f1), .6) - 1, L = q => dal(q, f), K = q => dal(q, f + .35);
      h.ekle(donel([() => [.01, u - YH * .15], q => [w * .52, a + YH * .42], q => [w * (.93 + .10 * L(q)), a + .02 - .026 * L(q)], q => [w * (.86 + .09 * L(q)), a - .022 - .030 * L(q)], () => [w * .34, a + .012]], n, yy), 12, null, .30 + .55 * t);
      h.ekle(donel([() => [.002, u + .035], () => [w * .24, a + YH * .78], q => [w * (.50 + .04 * K(q)), a + YH * .52], q => [w * (.80 + .10 * K(q)), a + YH * .25 - .034 * K(q)], q => [w * (.74 + .09 * K(q)), a + YH * .15 - .040 * K(q)], () => [w * .40, a + YH * .34]], n, yy), 2); }
    return h.geo();
  }
  const LEKE = [];                                                   // yumuşak yer gölgeleri [x, z, en, der, koyuluk]
  function camlar(g, geo, L, sis, kalin, renk, ad) {
    const a = new THREE.InstancedMesh(geo, boya(sis, !kalin && { desen: DESEN.replace('c=mix(c,uSisR', 'c=mix(c,R(74.,86.,160.),smoothstep(.62,.86,fr1)); c=mix(c,uSisR') }), L.length), m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), rnd = MV.rasgele(77); a.name = ad;
    L.forEach(([x, z, b, w], i) => { q.setFromEuler(e.set(0, MV.pc ? rnd() * 6 : (rnd() - .5) * .5, (rnd() - .5) * .05)); m.compose(V3(x, yuk(x, z) - .05 * b * .3, z), q, V3(b * (w || 1), b, b * (w || 1))); a.setMatrixAt(i, m); if (b > 2.5) LEKE.push([x + .12 * b, z + .02 * b, .34 * b, .15 * b, .55]); });
    a.frustumCulled = false; a.renderOrder = -60; if (kalin) cizgi(a, kalin, renk, .02); g.add(a); return a;
  }

  /* ---------- köy evleri ---------- */
  const N3 = () => MV.pc ? 4 : 2;
  function sacak(w, y0, tepe, dr) { // kalın, dalgalı kar çatı + saçak tahtası
    const eg = (tepe - .06 - y0 + .10) / (w * .98), vo = .21 * Math.hypot(1, eg), Y = u => y0 - .10 + eg * (w * .98 - u * w); // kar kalınlığı çatıya dik ölçülür
    const L = egri([[-w * 1.10, y0 - .02], [-w * .98, y0 - .10, 1], [-w * .70, Y(.70), 1], [0, tepe - .06, 1], [w * .70, Y(.70), 1], [w * .98, y0 - .10, 1], [w * 1.10, y0 - .02], [w * 1.0, Y(1) + vo * .9], [w * .52, Y(.52) + vo], [w * .13, Y(.13) + vo * .86], [-w * .13, Y(.13) + vo * .86], [-w * .52, Y(.52) + vo], [-w * 1.0, Y(1) + vo * .9]], N3());
    return kivir(kati(L, -dr, 2 * dr, .10, MV.pc ? 7 : 4), (x, y, z) => { const k = 1 - Math.abs(x) / (w * 1.15); return [x * (1 + .03 * cos(z * 6 + 1)), y - .055 * cos(z * 6 + x) * (1 - k) + .035 * cos(z * 3.3), z]; });
  }
  function pencere(h, m, w, b, renk) { h.ekle(new THREE.PlaneGeometry(w, b).translate(0, 0, .02), 7, m.clone()); const t = .055; [[w + .1, t, 0, b / 2], [w + .1, t, 0, -b / 2], [t, b, -w / 2, 0], [t, b, w / 2, 0], [t * .7, b, 0, 0], [w, t * .7, 0, 0]].forEach(q => h.ekle(kutu(q[0], q[1], .07, q[2], q[3], .035), renk || 8, m.clone())); h.ekle(tumsek(w * .62, .10, .13).translate(0, -b / 2 + .02, .06), 2, m.clone()); }
  function ev(h, o) { // o: {x, z, s, ry, w, kat, tepe, dr, duvar}
    const y = yuk(o.x, o.z) - .12; h.yer(o.x, y, o.z, o.s, o.ry); const w = o.w || 1, k = o.kat || 1.1, t = o.tepe || k + 1.05, dr = o.dr || .95, du = o.duvar || 4;
    h.ekle(kutu(2 * w + .12, .34, 2 * dr + .12, 0, .10, 0), 6); h.ekle(kati([[-w, .2], [w, .2], [w, k], [0, t - .08], [-w, k]], -dr, 2 * dr, .02), du);
    [-1, 1].forEach(q => h.ekle(kutu(.13, k - .15, .13, q * w * .97, .2 + (k - .15) / 2, dr), 1)); h.ekle(kutu(2 * w + .1, .11, .12, 0, k, dr + .02), 1);
    [-1, 1].forEach(q => { const dx = w * 1.02, dy = t - k + .06, l = Math.hypot(dx, dy); h.ekle(new THREE.BoxGeometry(l, .13, .10), 3, D(q * dx / 2, k + dy / 2 - .06, dr + .17, 1, 0, -q * Math.atan2(dy, dx))); });
    h.ekle(sacak(w * 1.12, k - .06, t, dr + .26), 2);
    if (o.balkon) { h.ekle(kutu(2 * w + .2, .09, .42, 0, k * .62, dr + .2), 1); h.ekle(kutu(2 * w + .2, .07, .06, 0, k * .62 + .34, dr + .39), 3); for (let i = -4; i <= 4; i++) h.ekle(kutu(.07, .30, .05, i * w * .25, k * .62 + .18, dr + .39), 3); h.ekle(tumsek(w * 1.05, .07, .10).translate(0, k * .62 + .38, dr + .39), 2); pencere(h, D(-w * .45, k * .62 + .42, dr), .34, .46, 8); pencere(h, D(w * .45, k * .62 + .42, dr), .34, .46, 8); }
    pencere(h, D(0, k + (t - k) * .30, dr), .36, .36); if (!o.balkon) pencere(h, D(w * .48, k * .60, dr), .44, .44);
    if (o.balkon) { h.ekle(kutu(.42, .52, .07, 0, .44, dr + .03), 5); pencere(h, D(-w * .6, .44, dr), .3, .3); pencere(h, D(w * .6, .44, dr), .3, .3); }
    else { h.ekle(kati(egri([[-.21, 0, 1], [-.21, .42], [0, .60], [.21, .42], [.21, 0, 1]], 3), 0, .08, .015), o.kapi || 5, D(-w * .42, .18, dr)); h.ekle(new THREE.TorusGeometry(.095, .038, MV.pc ? 6 : 4, 10), 9, D(-w * .42, .56, dr + .10)); h.ekle(new THREE.OctahedronGeometry(.045), 10, D(-w * .42, .465, dr + .14)); }
    for (let i = 1; i < 4; i++) pencere(h, D(o.ry > 0 ? -w : w, k * .62, -dr + i * dr * .5, 1, o.ry > 0 ? -PI / 2 : PI / 2), .26, .34);
    if (o.baca !== 0) { const bx = o.baca || w * .5; h.ekle(kutu(.30, .85, .30, bx, t - .10, -.2), 6); h.ekle(tumsek(.24, .16, .24).translate(bx, t + .30, -.2), 2); BACA.push([o.x + (bx * cos(o.ry || 0) - .2 * sin(o.ry || 0)) * o.s, y + (t + .5) * o.s, o.z - .2 * o.s, o.s]); }
    for (let i = 0; i < 7; i += MV.pc ? 1 : 2) { const x = -w * 1.12 + 2.24 * w * i / 6, u = 1 - Math.abs(x) / (w * 1.12); h.ekle(new THREE.ConeGeometry(.035, .16 + .10 * ((i * 7) % 3), 5).rotateX(PI), 14, D(x, k - .16 + u * (t - k) * .82, dr + .27)); }
    [[-w * 1.05, dr * .9, .5], [w * 1.0, dr, .55], [w * 1.1, -.2, .5], [w * .2, dr + .35, .38], [-w * 1.1, -.3, .45]].forEach(q => h.ekle(tumsek(q[2], q[2] * .42).translate(q[0], .06, q[1]), 2));
    LEKE.push([o.x + .3 * o.s, o.z + 1.1 * o.s, 1.9 * o.s, .8 * o.s, .5]); h.m = null;
  }
  function fener(h, x, z, s) { const y = yuk(x, z); h.yer(x, y, z, s); h.ekle(new THREE.CylinderGeometry(.05, .075, 1.7, 8).translate(0, .85, 0), 19); h.ekle(new THREE.CylinderGeometry(.17, .11, .32, 6).translate(0, 1.86, 0), 7); h.ekle(new THREE.CylinderGeometry(.06, .22, .13, 6).translate(0, 2.08, 0), 19); h.ekle(tumsek(.20, .13, .20).translate(0, 2.10, 0), 2); h.ekle(tumsek(.26, .13).translate(0, 0, 0), 2); h.m = null; ISIK.push([x, y + 1.86 * s, z, .9 * s]); }
  const BACA = [], ISIK = [];
  /* ---------- kar gölgeleri, ışık haleleri, duman, taneler ---------- */
  function lekeKur(g) {
    const n = LEKE.length + ISIK.length, a = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), gerec('varying vec2 vU; varying float vK; void main(){ vU=position.xy; vK=instanceColor.x; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', `varying vec2 vU; varying float vK; void main(){ float l=length(vU); float a=vK>1.5?pow(max(0.,1.-l),2.)*.75:(1.-smoothstep(.45,1.,l+(gr(vU*5.)-.5)*.3))*vK; gl_FragColor=vec4(vK>1.5?R(255.,214.,140.):R(126.,150.,222.),a);
        #include <colorspace_fragment>
      }`, {}, { transparent: true, depthWrite: false }), n), m = new THREE.Matrix4(), c = new THREE.Color();
    LEKE.forEach(([x, z, w, d, k], i) => { const e = .4, y = yuk(x, z), ez = (yuk(x, z - e) - yuk(x, z + e)) / (2 * e), ex = (yuk(x + e, z) - yuk(x - e, z)) / (2 * e); m.set(w, 0, 0, x, w * ex, d * ez, 0, y + .10, 0, -d, 0, z, 0, 0, 0, 1); a.setMatrixAt(i, m); a.setColorAt(i, c.setRGB(k, 0, 0)); });
    ISIK.forEach(([x, y, z, r], i) => { m.compose(V3(x, y, z + .5), new THREE.Quaternion(), V3(r * 1.9, r * 1.9, 1)); a.setMatrixAt(LEKE.length + i, m); a.setColorAt(LEKE.length + i, c.setRGB(2, 0, 0)); });
    a.frustumCulled = false; a.renderOrder = -55; a.name = 'leke'; g.add(a);
  }
  const ND = 7; let duman = null;
  function dumanKur(g) {
    duman = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), gerec('varying vec2 vU; varying float vF; void main(){ vU=position.xy; vF=instanceMatrix[2][2]; vec4 o=instanceMatrix*vec4(0.,0.,0.,1.); gl_Position=projectionMatrix*modelViewMatrix*vec4(o.xyz+vec3(position.xy*instanceMatrix[0][0],0.),1.); }',
      `varying vec2 vU; varying float vF; void main(){ float l=length(vU)+(gr(vU*2.6+vF*9.)-.5)*.16, w=fwidth(l); if(l>1.) discard; vec3 n=vec3(vU,sqrt(max(0.,1.-dot(vU,vU)))); float d=dot(n,vec3(-.50,.72,.48))+(gr(vU*3.+vF)-.5)*.25; vec3 c=mix(R(186.,196.,240.),R(222.,226.,252.),ks(-.05,d)); c=mix(c,R(255.,246.,242.),ks(.40,d)); c=mix(c,R(150.,160.,216.),smoothstep(.86-w,.86+w,l)*.6); float a=(1.-smoothstep(1.-w*2.,1.,l))*.9*(1.-smoothstep(.55,1.,fract(vF))); gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
      }`, {}, { transparent: true, depthWrite: false }), BACA.length * ND); duman.instanceMatrix.setUsage(THREE.DynamicDrawUsage); duman.frustumCulled = false; duman.renderOrder = -54; duman.name = 'duman'; g.add(duman);
  }
  const uRuz = { value: 0 }, uYer = { value: new THREE.Vector4() };
  function taneKur(g) {
    const N = MV.pc ? 170 : 110, q = new THREE.PlaneGeometry(2, 2), A = new Float32Array(N * 4), rnd = MV.rasgele(9); for (let i = 0; i < N; i++) { A[i * 4] = rnd(); A[i * 4 + 1] = rnd(); A[i * 4 + 2] = rnd(); A[i * 4 + 3] = i % 7 === 0 ? 1 : 0; } q.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4));
    const m = gerec(`attribute vec4 aA; uniform vec4 uYer; uniform float uT,uRuz; varying vec2 vU; varying vec2 vO; void main(){ float dz=mix(.40,1.55,aA.z), z=uYer.z*(1.-dz), H=uYer.w*dz*1.12, W=H*projectionMatrix[1][1]/projectionMatrix[0][0]*1.05, h=.9+.9*aA.z;
        float y=mod(aA.y*H*3.-uT*h*1.5-uYer.y*(1.-.0),H)-H*.5, x=mod(aA.x*W*3.+uRuz*h+sin(uT*.6+aA.x*40.)*.8-uYer.x,W)-W*.5; float r=(aA.w>.5?.20:.055+.10*fract(aA.x*17.))*mix(1.,1.15,dz), a=uT*(aA.y-.5)*1.4+aA.x*9., c=cos(a), s=sin(a); vec2 q=position.xy; vU=q; q=vec2(c*q.x-s*q.y,s*q.x+c*q.y)*r;
        vec4 v=vec4(x+q.x,y+q.y,-uYer.z*dz,1.); gl_Position=projectionMatrix*v; vec2 n=gl_Position.xy/gl_Position.w; vO=vec2(aA.w,(.30+.55*smoothstep(.35,1.1,length(n*vec2(.8,1.))))); }`,
      `varying vec2 vU,vO; void main(){ float l=length(vU), a; if(vO.x<.5) a=1.-smoothstep(.40,1.,l); else { float t=atan(vU.y,vU.x), k=1.0472; t=abs(mod(t+k*.5,k)-k*.5); vec2 p=l*vec2(cos(t),sin(t)); float w=fwidth(l)+.02, d=max(p.y-.075,p.x-.92); vec2 e=p-vec2(.52,0.); e=vec2(e.x*.5+e.y*.866,-e.x*.866+e.y*.5); d=min(d,max(abs(e.y)-.06,abs(e.x-.15)-.17)); a=max(1.-smoothstep(-w,w,d),(1.-smoothstep(.2,1.,l))*.25); } a*=vO.y; if(a<.01) discard; gl_FragColor=vec4(1.,1.,1.,a); }`, { uRuz, uYer }, { transparent: true, depthWrite: false });
    m.vertexShader = m.vertexShader.replace('uniform float uT,uRuz;', 'uniform float uT,uRuz;'); const a = new THREE.InstancedMesh(q, m, N), I = new THREE.Matrix4(); for (let i = 0; i < N; i++) a.setMatrixAt(i, I); a.frustumCulled = false; a.renderOrder = 40; a.name = 'tane'; g.add(a);
  }

  /* ---------- ön: uçuş okulu düzlüğü, iglo, rüzgâr çorabı, çit, kar kümeleri ---------- */
  /* ---------- kardan adam: gövdesi tek parça şişkin kar, şapkasını kaldırıp selam verir ---------- */
  let kar = null;
  function kardanKur(g) {
    const pc2 = MV.pc, K = new THREE.Group(), M = boya(0), x = 8.6, z = -5.3, y = yuk(x, z), n = MV.pc ? 44 : 20, pr = (L, eg) => donel(new THREE.SplineCurve(L.map(q => new THREE.Vector2(q[0], q[1]))).getPoints(pc2 ? 34 : 18).map(q => [Math.max(q.x, .01), q.y]).map(q => a => [q[0] * (1 + (eg || .02) * sin(a * 3 + q[1] * 4)), q[1]]), n);
    const ag = (h, ad, M2) => { const m = new THREE.Mesh(h.geo(), M2 || M); m.renderOrder = -37; cizgi(m, 6.2, MU, .02); m.name = 'kardan_' + ad; const k = new THREE.Group(); k.add(m); return k; };
    const g1 = new Yigin(); g1.ekle(pr([[.01, 2.28], [.42, 2.22], [.62, 2.02], [.80, 1.86], [.90, 1.62], [.88, 1.38], [.86, 1.24], [1.10, 1.04], [1.24, .72], [1.20, .36], [1.02, .08], [.7, -.06], [.01, -.08]]), 2);
    g1.ekle(new THREE.TorusGeometry(.60, .20, MV.pc ? 10 : 6, n).scale(1, 1, .8).rotateX(PI / 2 + .08).translate(0, 2.08, .03), 19); g1.ekle(kati(egri([[-.17, 0], [.17, .02], [.24, -.92], [-.12, -.96]], 4), -.09, .18, .05), 19, D(.34, 2.02, .72, 1, .25, .14, -.10)); for (let i = 0; i < 3; i++) g1.ekle(kutu(.085, .20, .10, -.10 + i * .11, 0, 0), 11, D(.50, 1.06, .93, 1, .25, .14));
    [[1.72, .86], [1.38, .87], [.92, 1.15]].forEach(q => g1.ekle(new THREE.SphereGeometry(.10, 12, 8).scale(1, 1, .5), 17, D(-.10, q[0], q[1]))); const govde = ag(g1, 'govde');
    const g2 = new Yigin(); g2.ekle(pr([[.01, 1.30], [.34, 1.24], [.62, 1.04], [.76, .74], [.76, .46], [.60, .18], [.36, .04], [.01, 0]], .012), 2);
    [[-.25, .02], [.27, .02]].forEach(q => { g2.ekle(new THREE.SphereGeometry(.135, 14, 10).scale(.82, 1.15, .45), 17, D(q[0], .80, .70, 1, q[0] * .9)); g2.ekle(new THREE.SphereGeometry(.048, 8, 6).scale(1, 1.2, .5), 20, D(q[0] - .035, .87, .765)); g2.ekle(new THREE.SphereGeometry(.024, 6, 5), 20, D(q[0] + .04, .74, .77)); g2.ekle(MV.supur(6, 6, t => V3((t - .5) * .17, .05 * sin(PI * t), 0), () => .010, () => .010, () => ({ x: V3(0, 1, 0), y: V3(0, 0, 1) })), 17, D(q[0], 1.08, .575, 1, q[0] * .9, q[0] * -.6)); });
    g2.ekle(MV.supur(10, MV.pc ? 12 : 8, t => V3(.10 * t, .02 + .05 * sin(t * 3), .70 * t), t => .135 * (1 - t * .86) * (1 + .06 * sin(t * 26)), t => .135 * (1 - t * .86) * (1 + .06 * sin(t * 26)), () => ({ x: V3(1, 0, 0), y: V3(0, 1, 0) })), 18, D(0, .60, .68)); g2.ekle(MV.supur(12, 6, t => { const a = (t - .5) * 1.25; const u = .40 - .13 * cos(a * 2.3); return V3(sin(a) * .735, u, cos(a) * (.725 - .10 * (.40 - u))); }, t => .012 * (.4 + .6 * sin(PI * t)), t => .012 * (.4 + .6 * sin(PI * t)), () => ({ x: V3(0, 1, 0), y: V3(0, 0, 1) })), 17); const kafa = ag(g2, 'kafa', boya(0, { desen: DESEN.replace('if(i==2){', 'if(i==2){ float yk=1.-smoothstep(.55,1.,length((vec2(abs(p.x),p.y)-vec2(.47,.55))/vec2(.17,.115))); yk*=step(0.,p.z);').replace('if(i!=7) c*=', 'if(i==2) c=mix(c,c*vec3(1.,.50,.56)+vec3(.05,0.,0.),(1.-smoothstep(.45,1.,length((vec2(abs(p.x),p.y)-vec2(.47,.55))/vec2(.17,.115))))*step(0.,p.z)*.8); if(i!=7) c*=').replace('float yk=1.-smoothstep(.55,1.,length((vec2(abs(p.x),p.y)-vec2(.47,.55))/vec2(.17,.115))); yk*=step(0.,p.z);', '') }));
    const g3 = new Yigin(); g3.ekle(donel([() => [.01, .78], () => [.40, .77], () => [.47, .72], () => [.44, .40], () => [.42, .14], () => [.70, .13], () => [.76, .08], () => [.72, .02], () => [.01, 0]], n), 19); g3.ekle(donel([() => [.40, .33], () => [.455, .33], () => [.45, .15], () => [.40, .15]], n), 10); g3.ekle(tumsek(.40, .13, .38).translate(-.05, .74, 0), 2); g3.ekle(new THREE.OctahedronGeometry(.13).scale(1, 1, .4).translate(.22, .25, .42), 11); const sapka = ag(g3, 'sapka');
    const kolG = q => { const h = new Yigin(), dal = (L, r) => h.ekle(MV.supur(8, 7, t => { const k = t * (L.length - 1), i = Math.min(L.length - 2, Math.floor(k)); return V3(...L[i]).lerp(V3(...L[i + 1]), k - i); }, t => r * (1 - .35 * t), t => r * (1 - .35 * t), () => ({ x: V3(0, 1, 0), y: V3(0, 0, 1) })), 1); dal([[0, 0, 0], [q * .34, .05, .03], [q * .66, .02, .05], [q * .98, .10, .06]], .068); dal([[q * .5, .03, .04], [q * .62, .20, .04], [q * .66, .30, .02]], .038); h.ekle(new THREE.SphereGeometry(.21, 14, 10).scale(1.12, .98, .72).translate(q * 1.10, .13, .06), 5); h.ekle(new THREE.SphereGeometry(.095, 10, 8).scale(.8, 1.3, .8).translate(q * 1.03, .32, .09), 5); h.ekle(new THREE.TorusGeometry(.125, .055, 7, 14).rotateY(PI / 2).translate(q * .93, .10, .06), 8); return ag(h, q < 0 ? 'sol' : 'sag'); };
    const sol = kolG(-1), sag = kolG(1); sol.position.set(-.72, 1.66, .12); sag.position.set(.72, 1.66, .12); kafa.position.y = 2.14; sapka.position.set(0, 1.12, 0); sapka.rotation.z = .10; kafa.add(sapka); govde.add(kafa, sol, sag); K.add(govde); K.position.set(x, y, z); K.scale.setScalar(1.08); K.rotation.y = -.14; g.add(K); LEKE.push([x + .5, z + .3, 1.9, .75, .7]);
    kar = { K, govde, kafa, sapka, sol, sag, is: null, t: 0, bos: 2.5, ez: 0, ev: 0, bx: 0, by: 0 };
  }
  function kardanYap(is) { if (kar && (!kar.is || is === 'sevin')) { kar.is = is; kar.t = 0; } }
  function kardanYuru(dt, t) {
    const q = kar, p = (a, b, c, d) => yum(a, b, q.t) * (1 - yum(c, d, q.t)); q.t += dt; let sl = .30, sr = .30, eg = .035 * sin(t * .9), hy = 0, sk = 0, sh = 0, kz = .05 * sin(t * .9 - .7), ez = .012 * sin(t * 2.1);
    if (!q.is) { q.bos -= dt; if (q.bos < 0) { q.bos = 5 + 4 * MV.rnd(); kardanYap(['selam', 'gerin', 'salla'][Math.floor(MV.rnd() * 3)]); } }
    if (q.is === 'selam') { const k = p(.1, .55, 1.9, 2.4), u = p(.5, .85, 1.5, 1.9); sr = .3 + .95 * k; sk = u; kz += -.12 * u; eg -= .05 * k; if (q.t > 2.5) q.is = null; }
    else if (q.is === 'gerin') { const k = p(.1, .7, 1.5, 1.8); sl = sr = .3 + .75 * k + .08 * sin(q.t * 30) * k * p(1, 1.2, 1.4, 1.5); ez += .07 * k - .10 * p(1.7, 1.82, 1.9, 2.15); if (q.t > 2.3) q.is = null; }
    else if (q.is === 'salla') { const k = p(.1, .4, 1.7, 2.1); sl = .3 + k * (.62 + .30 * sin(q.t * 11)); kz += .12 * k; if (q.t > 2.2) q.is = null; }
    else if (q.is === 'sevin') { const f = q.t * 2.1 % 1, k = 1 - yum(2.4, 2.8, q.t); hy = k * 4 * f * (1 - f) * .55; ez += k * (f < .16 ? -.13 * (1 - f / .16) : .05); sl = .3 + .6 * k + .26 * k * sin(q.t * 13); sr = .3 + .6 * k - .26 * k * sin(q.t * 13); kz += .14 * k * sin(q.t * 6.6); sh = k * .45 * f * (1 - f) * 4; if (q.t > 2.8) q.is = null; }
    q.ev += ((ez - q.ez) * 210 - q.ev * 13) * dt; q.ez += q.ev * dt; const s = kis(1 + q.ez, .75, 1.25), c = MV.ctx && MV.ctx.kamera, w = 1 / Math.sqrt(s); q.bx = yak(q.bx, HEDEF.on ? kis((HEDEF.x - 8.6) * .06, -.7, .7) : .25 * sin(t * .37), 5, dt); q.by = yak(q.by, HEDEF.on ? kis((HEDEF.y - 3) * .04, -.1, .35) : 0, 5, dt); void c;
    q.govde.scale.set(w, s, w); q.govde.rotation.z = eg; q.govde.position.y = hy; q.kafa.rotation.set(-q.by, q.bx, kz); q.sol.rotation.z = -sl; q.sag.rotation.z = sr; q.sag.scale.setScalar(1 + .18 * sk); q.sapka.position.set(.60 * sk, 1.12 + .16 * sk + .30 * sin(PI * sk) * .5 + sh + Math.max(0, q.ez) * .8, .10 * sk); q.sapka.rotation.z = .10 - .55 * sk;
  }
  const HEDEF = { x: 0, y: 0, on: false };
  const LL = MV.s2, HZ = -4, HK = LL.k(HZ), K2 = X => X * HK, Y2 = Y => LL.y(Y, HZ), D2 = LL.D;
  /* sırt çizgisi: ekran birimi X → Y */
  const XB = -6.5, XS = 4.35;
  const sY = X => X < 4.0 ? 3.22 - .012 * X + .055 * sin(X * 1.5 + .5) * yum(4.2, 2.6, X) + .62 * yum(-4.4, -7.2, X) + .3 * yum(-7, -10, X) : 3.172 + .42 * yum(4.0, 4.95, X) - 1.95 * yum(4.93, 6.15, X) + .25 * yum(7.4, 9.6, X);
  const NC = 8, CX = i => -3.85 + i * 1.1, RK = ['#f2384a', '#ff8a1e', '#ffcf1f', '#2fc46a', '#22b4f2', '#5b6cf5', '#b552ee'];
  let G = null, kiz, pen, top, canAg, canA, lamAg, lamA, isikAg, isikA, agac, hv, esya = [], S = null, C = null, ipler = []; const NL = 35, NS = 34;

  /* ---------- tepe: önü boyalı kar, sırtında mürekkep çizgisi, kızak izi ---------- */
  const uTep = { uKiz: { value: -20 }, uIsi: { value: 0 } };
  function tepeKur(g) {
    const P = [], A = [], I = [], nx = MV.pc ? 260 : 110, S0 = [0, .05, .12, .22, .4, .7, 1.1, 1.6, 2.3, 3.1, 4.2];
    for (let i = 0; i <= nx; i++) { const X = -14 + 28 * i / nx, y = sY(X); S0.forEach(s => { const z = HZ + 3.6 * Math.pow(s / 4.2, .8), Y = y - s; P.push(LL.x(X, z), LL.y(Y, z), z); A.push(X, s, Y); }); }
    const m = S0.length; for (let i = 0; i < nx; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', F(P, 3)); o.setAttribute('aS', F(A, 3)); o.setIndex(I);
    const mt = gerec(`attribute vec3 aS; varying vec3 vS; void main(){ vS=aS; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, `uniform float uKiz,uIsi; varying vec3 vS;
      void main(){ float X=vS.x, s=vS.y, Y=vS.z; float e=dFdx(Y+s)/max(dFdx(X),1e-5); // sırtın eğimi
        float f1=gr(vec2(X*.55+s*.4,s*1.5))-.5, f2=gr(vec2(X*1.9-s,s*4.5+7.))-.5, f3=gr(vec2(X*7.,s*16.))-.5;
        vec3 k=mix(R(252.,252.,255.),R(226.,235.,255.),ks(.42,s*.62+f1*.9+f2*.25)); k=mix(k,R(196.,212.,251.),ks(.95,s*.55+f1*1.1+f2*.3)); k=mix(k,R(255.,241.,236.),(1.-ks(.20,s+f1*.35))*ks(.02,.2-e*.3)*.8);
        float dal=sin(X*.8+1.4*sin(X*.31)+s*1.1)+f1*1.4; k=mix(k,R(176.,195.,246.),(1.-ks(.10,abs(dal-.55)))*ks(.35,s)*(1.-smoothstep(1.4,2.8,s))*.55); // rüzgâr çizgileri
        float gec=1.-ks(uKiz,X); float iz=max(1.-ks(.022,abs(s-.125+.01*f3)),1.-ks(.026,abs(s-.235+.01*f3))); k=mix(k,R(150.,174.,238.),iz*gec*step(X,5.05)*.9); // kızak izi
        k=mix(k,R(255.,232.,190.),uIsi*(1.-smoothstep(.2,1.9,s))*.45);
        float p1=hs(floor(vec2(X,Y)*5.)); vec2 o=fract(vec2(X,Y)*5.)-.5; k=mix(k,vec3(1.),step(.965,p1)*(1.-smoothstep(.05,.16,abs(o.x)+abs(o.y)*.6))*pow(max(0.,sin(uT*1.6+p1*400.)),3.));
        k=mix(k,R(206.,220.,252.),smoothstep(1.6,3.4,s)*.55); vec2 gf=(vec2(X,Y)-vec2(-5.55,.72))/vec2(1.75,.24); k=mix(k,R(138.,160.,226.),(1.-ks(1.,length(gf)+f2*.5))*.8); k=mix(k,R(43.,21.,64.),1.-ks(.043+.008*f3,s)); gl_FragColor=vec4(k+dit(),1.);
        #include <colorspace_fragment>
      }`, uTep), a = new THREE.Mesh(o, mt); a.frustumCulled = false; a.renderOrder = -45; a.name = 'tepe'; g.add(a);
  }
  /* ---------- şeker direkler + çelenk ipi ---------- */
  const uc = i => LL.nk(CX(i), sY(CX(i)) + .13, HZ + .75), sark = (i, u) => { const a = uc(i), b = uc(i + 1), v = a.clone().lerp(b, u); v.y -= .30 * 4 * u * (1 - u); v.z += .06; return v; };
  function celenkKur(g) {
    const y = new LL.Yigin();
    for (let i = 0; i < NC; i++) { const u = uc(i), b = LL.nk(CX(i), sY(CX(i)) - 1.15, HZ + .75), h = u.y - b.y; y.ekle(new THREE.CylinderGeometry(.085, .10, h, MV.pc ? 12 : 8, 1).translate(0, h / 2, 0), i % 2 ? '#f0475c' : '#2fb58a', D2(b.x, b.y, b.z), 3); y.ekle(new THREE.SphereGeometry(.17, MV.pc ? 14 : 10, MV.pc ? 10 : 7), '#ffc838', D2(u.x, u.y + .10, u.z), 4); y.ekle(tumsek(.42, .24, .3), '#ffffff', D2(b.x, b.y - .04, b.z + .05), 2); y.ekle(tumsek(.13, .10, .13), '#ffffff', D2(u.x, u.y + .20, u.z), 2);
      y.ekle(LL.boru([[0, 0, 0], [0, .02, .16], [0, -.06, .24]], .035, 6, 6), '#c98a2e', D2(u.x, u.y - .22, u.z), 4); }
    const n = MV.pc ? 26 : 10; for (let i = 0; i < NC - 1; i++) { y.ekle(MV.supur(n, MV.pc ? 7 : 5, t => sark(i, t), t => .062 * (1 + .28 * sin(t * 80)), t => .062 * (1 + .28 * sin(t * 80 + 1)), () => ({ x: V3(0, 1, 0), y: V3(0, 0, 1) })), '#2f9c78', null, 8); }
    g.add(LL.ag(y, { kalin: 5.5, sira: -20 }));
  }
  const lamYer = [];
  function lambaKur(g) {
    lamYer.length = 0; for (let i = 0; i < NC - 1; i++) for (let j = 0; j < 5; j++) { const v = sark(i, (j + .5) / 5); v.y -= .12; v.z += .10; lamYer.push(v); }
    const q = LL.torna([[0, -.17], [.07, -.13], [.105, -.04], [.09, .05], [.045, .10], [.05, .11], [.05, .16], [0, .165]], MV.pc ? 10 : 6); lamA = new THREE.InstancedBufferAttribute(new Float32Array(NL * 4), 4); q.setAttribute('ia', lamA);
    lamAg = new THREE.InstancedMesh(q, MV.boya({ isl: 1, nit: ['ia'], desen: 'vec3 r=v_ia.rgb; float y=v_ia.a; if(p.y>.09) c=R(120.,96.,150.); else { c=mix(mix(r,R(150.,160.,206.),.62)*.86,min(r*1.25+.12,1.),y); duz=y*.8; c=mix(c,vec3(1.,1.,.93),y*(1.-smoothstep(.0,.085,length(p.xy+vec2(0.,.04))))*.85); }' }), NL); const m = new THREE.Matrix4();
    lamYer.forEach((v, i) => { m.compose(v, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, .35 * sin(i * 2.3))), V3(1.12, 1.12, 1.12)); lamAg.setMatrixAt(i, m); }); lamAg.frustumCulled = false; lamAg.renderOrder = -15; MV.konturEkle(lamAg, 4); g.add(lamAg);
    const h = new THREE.PlaneGeometry(2, 2); isikA = new THREE.InstancedBufferAttribute(new Float32Array((NL + NC + 1) * 4), 4); h.setAttribute('ia', isikA); isikAg = new THREE.InstancedMesh(h, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, vertexShader: 'attribute vec4 ia; varying vec2 vU; varying vec4 vC; void main(){ vU=position.xy; vC=ia; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position*step(.01,ia.a),1.); }', fragmentShader: 'varying vec2 vU; varying vec4 vC; void main(){ float l=max(0.,1.-length(vU)); gl_FragColor=vec4(vC.rgb*l*l*vC.a,1.);\n#include <colorspace_fragment>\n}' }), NL + NC + 1);
    for (let i = 0; i < NL; i++) isikAg.setMatrixAt(i, D2(lamYer[i].x, lamYer[i].y - .04, lamYer[i].z + .15, .42)); for (let i = 0; i < NC; i++) { const u = uc(i); isikAg.setMatrixAt(NL + i, D2(u.x, u.y - .55, u.z - .1, .95)); } isikAg.setMatrixAt(NL + NC, D2(LL.x(7.0, -6.5), LL.y(5.6, -6.5), -6.2, 1.7)); isikAg.frustumCulled = false; isikAg.renderOrder = 6; g.add(isikAg);
  }
  /* ---------- iri çanlar ---------- */
  function canKur(g) {
    const pc = MV.pc, n = pc ? 26 : 12, y = new LL.Yigin(); y.ekle(LL.torna([[.0, -.02], [.10, -.03], [.20, -.08], [.27, -.20], [.31, -.38], [.37, -.52], [.45, -.62], [.45, -.68], [.38, -.69], [.30, -.60], [0, -.52]].reverse(), n), '#ffffff', null, 0); y.ekle(new THREE.SphereGeometry(.115, pc ? 12 : 9, pc ? 8 : 5), '#ffffff', D2(0, -.72, 0), 2); y.ekle(new THREE.TorusGeometry(.07, .025, pc ? 6 : 4, pc ? 12 : 8), '#ffffff', D2(0, .03, 0), 0);
    [-1, 1].forEach(q => { y.ekle(new THREE.SphereGeometry(.15, pc ? 12 : 9, pc ? 8 : 6).scale(1.15, .72, .6), '#ffffff', D2(q * .165, .02, .17, 1, 0, q * .35), 1); y.ekle(new THREE.SphereGeometry(.10, pc ? 8 : 6, pc ? 6 : 4).scale(.6, 1.5, .4), '#ffffff', D2(q * .10, -.17, .23, 1, 0, q * .4), 1); }); y.ekle(new THREE.SphereGeometry(.075, pc ? 10 : 7, pc ? 8 : 5), '#ffffff', D2(0, .02, .25), 1);
    const o = y.geo(); canA = new THREE.InstancedBufferAttribute(new Float32Array(NC * 4), 4); o.setAttribute('ia', canA);
    canAg = new THREE.InstancedMesh(o, MV.boya({ isl: .9, nit: ['ia'], desen: `float y=v_ia.a; if(vU.x>1.5) c=mix(R(130.,140.,190.),R(196.,110.,48.),y); else if(vU.x>.5) c=mix(mix(v_ia.rgb,R(170.,184.,226.),.45),v_ia.rgb,y); else { vec3 n1=normalize(vN); float m=n1.y*.5-n1.x*.4;
        vec3 al=mix(R(226.,134.,34.),R(255.,196.,40.),ks(-.18,m)); al=mix(al,R(255.,236.,120.),ks(.34,m)); vec3 bu=mix(R(142.,164.,220.),R(186.,206.,244.),ks(-.18,m)); bu=mix(bu,R(236.,246.,255.),ks(.30,m)); bu=mix(bu,vec3(1.),ks(.66,gr(vec2(atan(p.x,p.z)*4.,p.y*9.)))*.7); float cz=gr(vec2(atan(p.x,p.z)*2.,p.y*5.+3.)); c=mix(bu,al,smoothstep(cz-.12,cz+.02,y*1.2-.05)); c=mix(c,c*vec3(.72,.56,.52),(1.-ks(.016,abs(p.y+.50)))*.9); c=mix(c,vec3(1.),(1.-ks(.09,-p.y))*(1.-y)); }` }), NC);
    canAg.instanceMatrix.setUsage(THREE.DynamicDrawUsage); canAg.frustumCulled = false; canAg.renderOrder = -10; MV.konturEkle(canAg, 6); g.add(canAg);
  }
  /* ---------- kızak ---------- */
  function kizakKur(g) {
    kiz = new THREE.Group(); const y = new LL.Yigin(), KR = '#ef3f58', KK = '#c42a56';
    [-1, 1].forEach(q => { y.ekle(LL.boru([[-1.02, .10, 0], [-.6, .055, 0], [.4, .055, 0], [.95, .09, 0], [1.24, .30, 0], [1.26, .58, 0], [1.08, .70, 0], [.98, .60, 0]], .055, MV.pc ? 30 : 22, MV.pc ? 8 : 6), '#ffc233', D2(0, 0, q * .42), 4); [-.62, 0, .62].forEach(x => y.ekle(LL.boru([[x, .08, q * .42], [x * .96, .24, q * .40], [x * .92, .40, q * .34]], .045, 6, 6), '#ffc233', null, 4)); });
    const yan = [[-1.02, .38], [-1.16, .95], [-1.10, 1.22], [-.96, 1.26], [-.80, 1.02], [-.55, .80], [-.1, .70], [.45, .72], [.78, .92], [1.0, 1.0], [1.10, .88], [1.0, .56], [.84, .38]], Y1 = egri(yan, MV.pc ? 5 : 3).reverse();
    y.ekle(LL.sekil(Y1, .12, .04), KR, D2(0, 0, .40)); y.ekle(LL.sekil(Y1, .12, .04), KK, D2(0, 0, -.40)); y.ekle(new THREE.BoxGeometry(1.9, .12, .8), '#d58a48', D2(-.05, .40, 0), 1); y.ekle(new THREE.BoxGeometry(.12, .62, .8), KK, D2(-1.02, .82, 0, 1, 0, .16), 0); y.ekle(new THREE.BoxGeometry(.12, .5, .8), KK, D2(.98, .68, 0, 1, 0, -.2), 0);
    y.ekle(LL.boru([[-1.13, 1.0, .49], [-1.05, 1.17, .49], [-.92, 1.12, .49], [-.72, .88, .49], [-.45, .74, .49], [0, .63, .49], [.45, .65, .49], [.8, .84, .49], [1.0, .91, .49]], .032, 26, 6), '#ffd75a', null, 4); y.ekle(LL.sekil(LL.yildiz(.17, .5), .05, .02), '#ffd75a', D2(-.02, .47, .49), 4);
    y.ekle(tumsek(.42, .20, .34), '#8c5ad8', D2(-.35, .46, 0), 7); kiz.add(LL.ag(y, { kalin: 6, sira: 1 }));
    const b = new LL.Yigin(); [-.62, -.34, .32, .60].forEach((x, i) => { b.ekle(new THREE.SphereGeometry(.10, 12, 9), '#ffc531', D2(x, .565 + (i % 3 ? 0 : .03), .53), 4); b.ekle(new THREE.BoxGeometry(.11, .022, .03), '#6a3a2a', D2(x, .535, .62), 0); }); kiz.ziller = LL.ag(b, { kalin: 4, sira: 2 }); kiz.add(kiz.ziller); g.add(kiz);
  }
  /* ---------- kar topu ve topladığı eşyalar ---------- */
  function topKur(g) {
    top = new THREE.Group(); const o = new THREE.IcosahedronGeometry(1, MV.pc ? 6 : 4), p = o.attributes.position, v = V3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .10 * (gur(v.x * 2.2 + 5, v.y * 2.2 + v.z * 1.7) - .5) + .05 * (gur(v.x * 5 + 9, v.y * 5 - v.z * 4) - .5); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } o.deleteAttribute('normal'); o.deleteAttribute('uv'); const gg = duzNormal(o);
    const y = new LL.Yigin(); y.ekle(gg, '#ffffff', null, 2); top.govde = LL.ag(y, { kalin: 6, sira: 1, mat: L2() }); top.don = new THREE.Group(); top.don.add(top.govde); top.add(top.don); g.add(top);
    const h = f => { const y = new LL.Yigin(); f(y); const m = LL.ag(y, { kalin: 5, sira: 2 }), k = new THREE.Group(); k.add(m); g.add(k); return k; };
    esya = [
      { X: -2.22, k: h(y => { y.ekle(LL.boru([[-.45, 0, 0], [0, .03, 0], [.5, 0, 0]], t => .16 * (1 - t * .86) * (1 + .05 * sin(t * 30)), 14, 12), '#ff8a2a', null, 0); [-.5, 0, .5].forEach(a => y.ekle(LL.boru([[-.44, 0, 0], [-.62, .04 + a * .1, a * .1], [-.80, .12 + a * .28, a * .1]], t => .045 * (1 - t * .6), 6, 6), '#46b86c', null, 0)); }), yon: [.0, .1, 1] },
      { X: -.02, k: h(y => { y.ekle(LL.boru([[0, -.12, 0], [.05, .22, 0], [-.02, .55, 0]], t => .055 * (1 - t * .3), 8, 7), '#9a6548', null, 6); y.ekle(LL.boru([[.03, .25, 0], [.18, .40, 0], [.24, .52, 0]], t => .036 * (1 - t * .4), 6, 6), '#9a6548', null, 6); y.ekle(new THREE.TorusGeometry(.11, .05, 7, 14), '#ffffff', D2(-.02, .57, 0, 1, 0, 0, PI / 2), 7); y.ekle(new THREE.SphereGeometry(.20, 14, 10).scale(.95, 1.15, .7), '#f2415c', D2(-.03, .77, 0), 7); y.ekle(new THREE.SphereGeometry(.09, 10, 8).scale(.8, 1.3, .8), '#f2415c', D2(-.21, .74, .04, 1, 0, .7), 7); }), yon: [.3, -.9, .5] },
      { X: 2.18, k: h(y => { y.ekle(new THREE.CylinderGeometry(.50, .50, .07, 22), '#6a45c8', D2(0, .04, 0), 7); y.ekle(LL.torna([[0, .56], [.31, .55], [.33, .5], [.29, .28], [.28, .05], [0, .05]].reverse(), 22), '#6a45c8', null, 7); y.ekle(new THREE.CylinderGeometry(.305, .305, .13, 22), '#ff5f6e', D2(0, .15, 0), 0); y.ekle(tumsek(.25, .09, .25), '#ffffff', D2(0, .55, 0), 2); }), yon: [-.5, .85, .4] }];
    const goz = new LL.Yigin(); [-.28, .28].forEach(x => { goz.ekle(new THREE.SphereGeometry(.13, 12, 9).scale(.85, 1.15, .5), '#2b1540', D2(x, .22, .93, 1, x), 5); goz.ekle(new THREE.SphereGeometry(.04, 7, 5), '#ffffff', D2(x - .03, .29, 1.0), 5); }); top.goz = LL.ag(goz, { kalin: 0, sira: 3 }); top.don.add(top.goz);
  }
  const L2 = () => LL.boya({ isl: 0 });
  function duzNormal(o) { const p = o.attributes.position, M = new Map(), N = [], I = []; const idx = []; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(q => Math.round(q * 1e4)).join(); let v = M.get(k); if (v === undefined) { M.set(k, v = N.length / 3); N.push(p.getX(i), p.getY(i), p.getZ(i)); } idx.push(v); } for (let i = 0; i < idx.length; i += 3) if (idx[i] !== idx[i + 1] && idx[i + 1] !== idx[i + 2] && idx[i] !== idx[i + 2]) I.push(idx[i], idx[i + 1], idx[i + 2]); const g = new THREE.BufferGeometry(); g.setAttribute('position', F(N, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }

  /* ---------- büyük çam: karlı durur, finalde karı dökülür, süsleri alttan yukarı yanar ---------- */
  function agacKur(g) {
    agac = new THREE.Group(); const X = 7.05, z = -6.5, k = LL.k(z), by = LL.y(1.75, z), H = 3.75 * k; agac.position.set(LL.x(X, z), by, z);
    const m = new THREE.Mesh(camGeo(6, .33, MV.pc), boya(0)); m.scale.set(H, H, H); m.renderOrder = -30; cizgi(m, 6.5, MU, .02); agac.add(m); agac.govde = m;
    const o = new THREE.SphereGeometry(1, MV.pc ? 12 : 9, MV.pc ? 9 : 6), N = MV.pc ? 38 : 30; agac.sa = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); o.setAttribute('ia', agac.sa); agac.sus = new THREE.InstancedMesh(o, MV.boya({ isl: 1, nit: ['ia'], desen: 'float y=v_ia.a; c=mix(v_ia.rgb*vec3(.55,.55,.72),min(v_ia.rgb*1.15+.06,1.),y); duz=y*.45; c=mix(c,vec3(1.,1.,.9),y*(1.-ks(.35,length(p.xy)))*.6);' }), N);
    agac.L = []; const a = new THREE.Matrix4(); for (let i = 0; i < N; i++) { const t = i / N, y = .12 + .78 * t, kat = Math.floor((y - .12) / .80 * 6), w = .33 * (1 - .80 * kat / 6) + .035, yk = (y - .12) / .80 * 6 - kat, an = -1.25 + 2.5 * ((i * .618) % 1), r = w * (.98 - .5 * yk); a.compose(V3(sin(an) * r * H, (y - .012) * H, cos(an) * r * H + .06), new THREE.Quaternion(), V3(.125, .125, .125)); agac.sus.setMatrixAt(i, a); agac.L.push(y); const c = C3(RK[i % 7]); agac.sa.setXYZW(i, c.r, c.g, c.b, 0); }
    agac.sus.frustumCulled = false; agac.sus.renderOrder = -28; MV.konturEkle(agac.sus, 4); agac.add(agac.sus);
    const y = new LL.Yigin(); y.ekle(LL.sekil(LL.yildiz(.52, .52), .14, .06), '#ffd23e', null, 4); agac.yildiz = LL.ag(y, { kalin: 6.5, sira: -27 }); agac.yildiz.position.set(0, H * 1.075, .1); agac.add(agac.yildiz); g.add(agac); LEKE.length = 0;
  }
  /* ---------- önde: kar kümeleri, küçük çamlar, çobanpüskülü ---------- */
  function onKur2(g) {
    const y = new LL.Yigin(); [[-8.4, .55, 1.5, .55, -1.3], [-6.6, .30, 1.4, .42, -.4], [-3.4, .28, 1.7, .40, -1], [6.7, .30, 1.6, .42, -.8], [8.6, .55, 1.6, .60, -1.2], [-2.0, 1.6, 1.0, .22, -2.6], [7.7, 1.25, 1.2, .30, -2.8]].forEach(q => y.ekle(tumsek(q[2], q[3], q[2] * .5), '#ffffff', D2(LL.x(q[0], q[4]), LL.y(q[1], q[4]), q[4]), 2)); SN.orkestraYer.forEach(q => y.ekle(tumsek(.62 * q[3], .17, .42), '#ffffff', D2(q[0], q[1] - .06, q[2] - .02), 2)); g.add(LL.ag(y, { kalin: 5.5, sira: -12, cizgi: '#4b4691' }));
    const og = camGeo(5, .30, MV.pc || 2), L = [[-8.3, .9, -3.2, 3.1], [-9.6, 1.1, -3.6, 4], [8.75, 1.2, -4.6, 3.6], [10, 1.2, -4, 4.2]].filter(q => gorunur(LL.x(q[0], q[2]), q[2], q[3] * LL.k(q[2]) * .33)), m = new THREE.InstancedMesh(og, boya(0), L.length); L.forEach((q, i) => m.setMatrixAt(i, D2(LL.x(q[0], q[2]), LL.y(q[1], q[2]), q[2], q[3] * LL.k(q[2]), MV.pc ? i * 1.3 : .3 * sin(i * 2 + 1)))); m.frustumCulled = false; m.renderOrder = -14; cizgi(m, 6, MU, .02); g.add(m); agacOn = m; onL = L;
  }
  let agacOn = null, onL = [];
  /* ---------- uzak dünya (Pırıl kar dünyasından), bir küme olarak kaydırılmış ---------- */
  let uzak = null;
  /* iPad: ekranın dışında kalan ağaç ve ev hiç kurulmaz (geniş ekranda sınır kendiliğinden açılır) */
  const gorunur = (x, z, r) => { if (MV.pc) return true; const e = Math.max(innerWidth, innerHeight) / Math.min(innerWidth, innerHeight), k = LL.k(z); return Math.abs(x) / k - r / k < 6 * e + .45; };
  function* uzakKur(G0) {
    const g = uzak = new THREE.Group(); g.position.set(0, .9, 0); G0.add(g); LEKE.length = BACA.length = ISIK.length = 0; const rnd = MV.rasgele(3), pc = MV.pc;
    gokKur(g); bulutKur(g); yield; dagKur(g); yield; araziKur(g); yield;
    const h = new Yigin(); [{ x: -18.6, z: -34, s: 2.15, ry: .30, w: 1.2, kat: 1.7, tepe: 2.75, balkon: 1, duvar: 4 }, { x: -13.2, z: -36.5, s: 1.9, ry: .2, duvar: 15, w: .95, kapi: 21 }, { x: -24.5, z: -38, s: 2.1, ry: .4, duvar: 16, w: 1 }, { x: 14.6, z: -38.5, s: 1.75, ry: -.3, duvar: 21, w: .95 }].filter(q => gorunur(q.x, q.z, 1.6 * q.s)).forEach(q => ev(h, q)); fener(h, -15.8, -31, 1.45); const a = new THREE.Mesh(h.geo(), boya(.20)); a.renderOrder = -59; a.name = 'koy'; cizgi(a, 5, ORTA, .05); g.add(a); yield;
    const uz = [], or = [[-28, -36, 7], [-21.7, -40, 6.4], [-10.4, -35, 4.6], [-9, -38, 5.6], [10.6, -36, 4.8], [12.2, -39, 6], [18, -36, 6.6], [21.5, -38, 7.4], [25, -36, 6.4], [-32, -38, 7.6]].filter(q => gorunur(q[0], q[1], q[2] * .3)); for (let i = 0; i < (pc ? 90 : 26); i++) { const x = -48 + 96 * ((i * .618034) % 1), z = -44 - 26 * rnd(); if (gur(x * .06 + 3, z * .1) < .38) continue; const q = [x, z, 2.4 + 2.2 * rnd(), .9]; if (gorunur(x, z, q[2] * .28)) uz.push(q); }
    camlar(g, camGeo(pc ? 4 : 3, .26, false), uz, .45, pc ? 3.4 : 0, UZ, 'camUzak'); yield; camlar(g, camGeo(pc ? 5 : 4, .27, pc), or, .2, 5, ORTA, 'camOrta'); yield; dumanKur(g); lekeKur(g); taneKur(g); yield;
  }
  const BRENK = i => RK[i % 7];
  function sifirla() { S = Object.assign(S || {}, { p: 0, x: XB, xv: 0, hop: 0, hv: 0, i: 0, lam: new Float32Array(NL), lamH: new Float32Array(NL), lamR: S && S.lamR || [], can: Array.from({ length: NC }, () => ({ x: 0, v: 0, y: 0, h: 0 })), topR: { x: 0, v: 0 }, topD: 0, topX: XB - 2.2, topH: 0, fin: 0, ft: 0, al: 0, eg: { x: 0, v: 0 }, son: 0, bas: 0, ug: 0, puf: 0, idle: false }); esya.forEach(e => { e.al = 0; e.t = 0; }); if (top) { top.visible = true; } if (kar) { kar.K.visible = false; kar.is = null; } }
  const kizY = X => { return sY(X); };
  function finalBasla() { if (S.fin) return; S.fin = 1; S.ft = 0; if (C.arkadas) C.arkadas.durum('sevin'); }
  function canCal(i, guc, renk) { const c = S.can[i]; if (!c) return; c.v += (i % 2 ? 1 : -1) * guc * 9; c.h = 1; if (renk) c.renk = renk; const u = uc(i); hv.at({ tur: 3, x: u.x, y: u.y - .72, z: u.z + .5, r: .35, r2: 1.25 * guc, omur: .5, renk: '#fff3b0', alf: .8 }); hv.patla(5, u.x, u.y - .7, u.z + .55, { tur: 1, hiz: 2.6, a0: 3.4, a1: 6.0, r: .17, omur: .6, renkler: ['#ffe27a', '#ffffff', c.renk || '#ffe27a'], don: 4, sur: 2 }); }

  /* iPad: kamera hep karşıdan baktığı için hiç görünmeyen üçgenler atılır (boyada arka yüz, çizgide ön yüz). DUR: denenecek duruşlar (cisim kıpırdıyorsa birkaç tane), pay: güvenlik payı. Görüntü değişmez. */
  function gorunmezSil(a, DUR, pay) {
    if (MV.pc || !a) return; const g0 = a.geometry, p = g0.attributes.position, m = new THREE.Matrix4(), M = []; a.updateWorldMatrix(true, false); const son = [new THREE.Matrix4()].concat(DUR || []);
    for (let i = 0; i < (a.isInstancedMesh ? a.instanceMatrix.count : 1); i++) { a.isInstancedMesh ? a.getMatrixAt(i, m) : m.identity(); for (const d of son) M.push(new THREE.Matrix4().multiplyMatrices(a.matrixWorld, m).multiply(d)); }
    const goz = M.map(q => V3(0, 3.49, 22.39).applyMatrix4(q.clone().invert())), A = V3(), B = V3(), D1 = V3(), n = V3(), e = V3();
    const kes = (g, yon) => { const I = g.index, K = []; for (let i = 0; i < I.count; i += 3) { const x = I.getX(i), y = I.getX(i + 1), z = I.getX(i + 2); A.fromBufferAttribute(p, x); B.fromBufferAttribute(p, y); D1.fromBufferAttribute(p, z); n.copy(B).sub(A).cross(e.copy(D1).sub(A)); const l = n.length(); if (l < 1e-12) continue; n.divideScalar(l); if (goz.some(q => yon * n.dot(e.copy(q).sub(A).normalize()) > -pay)) K.push(x, y, z); }
      const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(K); o.boundingBox = g.boundingBox; o.boundingSphere = g.boundingSphere; return o; };
    const c = a.children.find(q => q.name === 'kontur'), cg = c && kes(c.geometry, -1); if (a.material.side === THREE.FrontSide) a.geometry = kes(g0, 1); if (cg) c.geometry = cg;
  }
  async function hafiflet(g) {
    if (MV.sadeBekle) await MV.sadeBekle();
    kar.K.traverse(o => { if (o.name !== 'kontur') return; const q = o.geometry, I = q.index, U = q.attributes.uv, K = []; for (let i = 0; i < I.count; i += 3) { const r = Math.round(U.getX(I.getX(i))); if (r !== 17 && r !== 20) K.push(I.getX(i), I.getX(i + 1), I.getX(i + 2)); } const y = new THREE.BufferGeometry(); for (const k in q.attributes) y.setAttribute(k, q.attributes[k]); y.setIndex(K); y.boundingSphere = q.boundingSphere; o.geometry = y; }); // kardan adamın gözü, ağzı ve düğmeleri zaten mürekkep: ikinci çizgi onları lekelemesin
    if (MV.pc) return; g.updateMatrixWorld(true); const don = L => L.map(z => new THREE.Matrix4().makeRotationZ(z)), L = [];
    g.traverse(o => { if (o.isMesh && o.name !== 'kontur' && o.geometry.index && o.geometry.index.count > 150 && (o.children.some(q => q.name === 'kontur') || o.name === 'camUzak')) L.push(o); });
    for (const o of L) { let ust = null; for (let q = o; q && !ust; q = q.parent) if (q === top || q === kiz || q === kar.K || q === agac.yildiz || esya.some(x => x.k === q)) ust = q; if (ust === top || ust === agac.yildiz || ust && ust !== kiz && ust !== kar.K) continue;
      if (ust === kiz) { const T = []; for (const X of [-6, 1, 8]) for (const z of [0, .7, -.7, 2.1, 3.14, -2.1]) T.push(new THREE.Matrix4().makeTranslation(X, 1, 0).multiply(new THREE.Matrix4().makeRotationZ(z))); gorunmezSil(o, T, .12); }
      else if (ust === kar.K) gorunmezSil(o, don([.3, -.3]).concat([.6, -.6].map(z => new THREE.Matrix4().makeRotationY(z))), .2); else gorunmezSil(o, o === canAg ? don([.6, -.6]) : null, .12); await MV.nefes(); }
  }
  const SN = MV.sahne[2] = {
    orkestraYer: [[-3.25, .62, .84], [6.0, .42, .84], [-2.05, 1.72, .70], [7.25, .46, .84], [-3.3, 1.92, .70], [-2.1, .60, .74], [4.75, 1.35, .66], [8.4, .6, .8], [-7.6, .5, .8]].map(q => { const z = HZ + 3.6 * Math.pow(Math.max(.05, sY(q[0]) - q[1]) / 4.2, .8) + .12, v = LL.nk(q[0], q[1], z); return [v.x, v.y, v.z, q[2] * LL.k(z)]; }),
    async kur(ctx) {
      C = ctx; const g = G = new THREE.Group(); g.name = 'sahne_2'; for (const i = uzakKur(g); !i.next().done;) await MV.nefes(); tepeKur(g); celenkKur(g); await MV.nefes(); lambaKur(g); canKur(g); await MV.nefes(); kizakKur(g); topKur(g); await MV.nefes(); agacKur(g); onKur2(g); await MV.nefes(); kardanKur(g); kar.K.renderOrder = 1; await MV.nefes(); hv = new LL.Havuz(150, 45); g.add(hv.ag);
      const kp = LL.nk(3.55, sY(3.55) - .04, HZ - .1); kar.K.position.copy(kp); kar.ks = .50; kar.K.traverse(o => { if (o.isMesh) o.renderOrder = 1; });
      if (ctx.arkadas) { ctx.arkadas.grup.scale.setScalar(1.26); if (ctx.arkadas.calgi) ctx.arkadas.calgi(true); } await hafiflet(g); sifirla(); S.idle = MV.durum.mod === 'menu'; LL.dokun = () => G ? DOK : null; return g;
    },
    hedef() { const X = S ? Math.min(S.x + .2, 5) : 0; return { x: X, y: sY(Math.min(X, 4)) - .25 }; },
    async giris() { if (!S) return; S.gir = 0; await new Promise(t => { S.girT = t; setTimeout(t, 2600); }); if (S) S.girT = null; },
    olay(ad, v) {
      if (!S || !G) return;
      if (ad === 'sarki') { sifirla(); S.idle = false; S.bas = v.basamak; }
      else if (ad === 'ekran') { if (v.ad === 'menu') { sifirla(); S.idle = true; S.x = -1.6; S.topX = -20; } }
      else if (ad === 'ilerleme') {
        if (MV.durum.kip !== 'sarki' && v.p < .02) sifirla(); S.idle = false; const a = Math.round(S.p * NL), b = Math.round(v.p * NL); for (let i = a; i < b; i++) { S.lamH[i] = 1; S.lamR[i] = S.renk || BRENK(i); const q = lamYer[i]; hv.at({ tur: 9, x: q.x, y: q.y, z: q.z + .3, r: .2, r2: .9, omur: .45, renk: S.lamR[i], alf: .9 }); } S.p = Math.max(S.p, v.p); if (v.p >= .999) finalBasla();
      }
      else if (ad === 'nota') { S.renk = MV.TUS[v.key] ? MV.TUS[v.key].renk : '#ffd23e'; S.i++; const guc = v.kalite === 'tam' ? 1.05 : .85; if (S.hop < .05) S.hv = 2.45 * guc; S.pufla = 1; let en = 0; for (let i = 1; i < NC; i++) if (Math.abs(CX(i) - S.x) < Math.abs(CX(en) - S.x)) en = i; canCal(en, guc, S.renk); if (v.sure >= 1.9) canCal(Math.min(NC - 1, en + 1), .7, S.renk); }
      else if (ad === 'demo') { if (S.hop < .04) S.hv = 1.5; let en = 0; for (let i = 1; i < NC; i++) if (Math.abs(CX(i) - S.x) < Math.abs(CX(en) - S.x)) en = i; S.can[en].v += 3.5 * (S.i++ % 2 ? 1 : -1); }
      else if (ad === 'uzun') { const X = Math.min(S.x, 4.6); hv.patla(9, K2(X), Y2(sY(X) + .9), HZ - 1.2, { tur: 7, hiz: 3, r: .20, omur: 1.2, renk: '#ffffff', don: 2, sur: 1.5, g: -1 }); }
      else if (ad === 'yanlis') { S.yan = 1; }
      else if (ad === 'vurus') { S.vur = v.guclu ? 1 : .6; }
      else if (ad === 'sonuc') finalBasla();
    },
    sok() { LL.dokun = null; LL.birak(G); G = null; hv = null; kar = null; duman = bulut = null; S = null; },
    guncelle(dt, t, mz) {
      if (!G || !S) return; const k = MV.ctx.kamera; uZ.uT.value = t; uRuz.value += dt * .7; uYer.value.set(k.position.x, k.position.y - uzak.position.y, 22.4, 12); uGuc.value = yak(uGuc.value, .85 + (S.fin ? .75 : 0) + .10 * sin(t * .3), 2, dt);
      BL.forEach((b, i) => { const x = ((b[0] + t * .4 + 190) % 250 + 250) % 250 - 125; m4.makeScale(b[2] * 1.45, b[3] * 3.1, 1); m4.elements[10] = b[4]; m4.setPosition(x, b[1] - 6, -122); bulut.setMatrixAt(i, m4); }); bulut.instanceMatrix.needsUpdate = true;
      BACA.forEach((b, i) => { for (let j = 0; j < ND; j++) { const u = (t * .085 + j / ND + i * .13) % 1, r = b[3] * (.10 + .24 * Math.pow(u, .7)) * yum(0, .06, u); m4.makeScale(r, r, 1); m4.elements[10] = Math.floor(j + i * 3 + 1) + Math.min(u, .995); m4.setPosition(b[0] + (1.6 * u * u + .18 * sin(u * 9 + i + t * .3) * u) * b[3], b[1] + 2.5 * u * b[3], b[2] - .2 * j / ND); duman.setMatrixAt(i * ND + j, m4); } }); duman.instanceMatrix.needsUpdate = true;
      hikaye(dt, t, mz); hv.guncelle(dt); kardanYuru(dt, t);
    }
  };
  const yd = { x: 0, y: 0, z: 0 }, KZ = 1.06;                              // KZ: kızak ölçeği (dünya)
  const DOK = [
    { n: () => kiz.position, r: 1.1, f() { if (S.fin && S.ft < 2) return; S.hv = 4.2; S.takla = S.takla || .001; LL.ses('isik'); hv.patla(8, kiz.position.x, kiz.position.y + .2, HZ + .8, { hiz: 2.5, a0: .3, a1: 2.8, r: .2, omur: .7, g: -5, renk: '#fff' }); if (C.arkadas && C.arkadas.is) C.arkadas.is(['hapsu', 'selam', 'kartane'][Math.floor(MV.rnd() * 3)]); } },
    ...Array.from({ length: NC }, (_, i) => ({ n: () => { const u = uc(i); yd.x = u.x; yd.y = u.y - .7; yd.z = u.z; return yd; }, r: .6, f() { canCal(i, 1.3); LL.ses('isik'); } })),
    { n: () => { yd.x = agac.position.x; yd.y = agac.position.y + 1.8; yd.z = agac.position.z; return yd; }, r: 1.5, f() { S.silk = 1; LL.ses('tik'); for (let i = 0; i < 16; i++) hv.at({ x: agac.position.x + (MV.rnd() - .5) * 2, y: agac.position.y + .8 + MV.rnd() * 3, z: agac.position.z + 1.6, vy: .5, g: -7, r: .16 + .22 * MV.rnd(), omur: 1.1, renk: '#fff', gec: MV.rnd() * .3, zemin: agac.position.y - .2 }); } },
    { n: () => { yd.x = -18.6; yd.y = yuk(-18.6, -34) + 3.6; yd.z = -34; return yd; }, r: 3.2, f() { LL.ses('tok'); const b = BACA[0]; if (b) for (let i = 0; i < 7; i++) hv.at({ tur: i % 2 ? 6 : 0, x: b[0] + .4 * i, y: b[1] + .9 + .5, z: b[2] + 3, vx: 1.2 + MV.rnd(), vy: 3 + MV.rnd() * 2, g: -.8, r: .62 + .3 * MV.rnd(), omur: 1.9, gec: i * .13, renk: i % 2 ? '#ff6f8e' : '#ffffff', don: .5 }); } },
    { n: () => { const e = kar.K.position; yd.x = e.x; yd.y = e.y + 1; yd.z = e.z; return yd; }, r: 1, f() { if (kar.K.visible) { kardanYap(MV.rnd() < .5 ? 'selam' : 'sevin'); LL.ses('tik'); } } }];
  function hikaye(dt, t, mz) {
    const A = C.arkadas; S.bekle = mz.calisir && mz.hiz < .15 ? yak(S.bekle || 0, 1, 3, dt) : yak(S.bekle || 0, 0, 8, dt);
    /* kızak: hedefe yaylı kayar, notada zıplar */
    let X = S.x, Yek = 0, ac = 0; const hd = S.idle ? -1.6 : kar_(XB, XS, S.p) + (S.gir !== undefined && S.gir < 1 ? -3.6 * (1 - yum(0, 1, S.gir)) : 0); if (S.gir !== undefined && S.gir < 1) { S.gir += dt / 1.3; S.x = hd; S.xv = 0; if (S.gir >= 1) { S.gir = 1; S.hv = 3; if (S.girT) S.girT(); } if (MV.rnd() < dt * 26) hv.at({ x: K2(S.x - .9), y: Y2(sY(S.x)) + .1, z: HZ + .9, vx: -1.5, vy: 1.6, g: -4, r: .2, omur: .6, renk: '#fff' }); }
    if (!S.fin) { const n = Math.ceil(dt * 120) || 1, e = dt / n; for (let i = 0; i < n; i++) { S.xv += ((hd - S.x) * 34 - S.xv * 9.5) * e; S.x += S.xv * e; S.hv -= 17 * e; S.hop += S.hv * e; if (S.hop < 0) { if (S.hv < -1.6) { S.ezv = -2.2; for (let j = 0; j < 5; j++) hv.at({ x: K2(S.x + (j - 2) * .28), y: Y2(sY(S.x)) + .05, z: HZ + .9, vx: (j - 2.6) * .9, vy: 1.4 + MV.rnd(), g: -5, r: .15 + .10 * MV.rnd(), omur: .55, renk: '#ffffff' }); } S.hop = 0; S.hv = 0; } } X = S.x; Yek = S.hop; if (S.pufla) { S.pufla = 0; for (let j = 0; j < 4; j++) hv.at({ x: K2(X - .95), y: Y2(sY(X - .9)) + .1, z: HZ + .9, vx: -1.6 - MV.rnd() * 1.4, vy: 1.2 + 1.2 * MV.rnd(), g: -4, r: .16 + .12 * MV.rnd(), omur: .6, renk: '#ffffff', gec: j * .03 }); } }
    let eg = Math.atan2(sY(X + .45) - sY(X - .45), .9);
    if (S.fin) { // rampa → uçuş → çamın dibine iniş
      S.ft += dt; const f = S.ft, x0 = S.fx === undefined || S.ft <= dt ? (S.fx = S.x) : S.fx, a = kis(f / .55, 0, 1), u = kis((f - .55) / .85, 0, 1); if (u <= 0) { X = kar_(x0, 4.95, a * a); eg = Math.atan2(sY(X + .3) - sY(X - .5), .8); } else { X = kar_(4.95, 6.35, u); Yek = kar_(sY(4.95), sY(6.35), u) - sY(X) + 1.55 * 4 * u * (1 - u) * .5; eg = .35 - .5 * u; ac = -2 * PI * yum(.05, .92, u); if (u >= 1) { ac = 0; eg = 0; Yek = 0; if (!S.indi) { S.indi = 1; S.ezv = -4.5; const q = LL.nk(6.35, sY(6.35), HZ); for (let j = 0; j < 22; j++) { const w = j / 21 * PI; hv.at({ x: q.x + cos(w) * .6, y: q.y + .15, z: HZ + 1, vx: cos(w) * (3 + 2 * MV.rnd()), vy: 1 + sin(w) * 3.4 * MV.rnd() + 1, g: -6, r: .22 + .2 * MV.rnd(), omur: .9, renk: '#ffffff' }); } MV.kamera.sars(.35); LL.ses('patla'); } } }
      S.x = X; if (S.indi) { S.hv -= 17 * dt; S.hop += S.hv * dt; if (S.hop < 0) { S.hop = 0; S.hv = mz.calisir || S.ft < 9 ? 2.6 : 0; } Yek = S.hop * .6; } } else S.indi = 0;
    S.ez = S.ez || { x: 0, v: 0 }; if (S.ezv) { S.ez.v += S.ezv; S.ezv = 0; } LL.yay(S.ez, 0, 3.4, .28, dt); if (S.takla) { S.takla += dt / .7; ac = -2 * PI * yum(0, 1, S.takla); if (S.takla >= 1) S.takla = 0; }
    LL.yay(S.eg, eg + S.xv * .012, 4, .5, dt); const e = kis(S.ez.x, -.22, .22), px = K2(X), py = Y2(sY(X) + Yek * (S.fin || X < -5.1 ? .8 : .26)) - .02, ns = KZ * (1 + .012 * sin(t * 2.4)); kiz.position.set(px, py, HZ); kiz.rotation.z = S.eg.x + ac; kiz.scale.set(ns * (1 - e * .5), ns * (1 + e), ns); kiz.ziller.rotation.z = .02 * sin(t * 30) * Math.min(1, Math.abs(S.xv)); kiz.ziller.position.y = .012 * Math.abs(sin(t * 22)) * Math.min(1, Math.abs(S.xv) + S.hop * 3);
    if (A) { const h = .36 * ns * (1 + e), r = S.eg.x + ac, ox = -.22 * ns; A.grup.position.set(px + ox * cos(r) - h * sin(r), py + h * cos(r) + ox * sin(r) + Math.max(0, S.hv) * .012, HZ - .02); A.grup.rotation.z = r; if (A.bak) { const geri = !S.fin && S.topH && Math.sin(t * .9) > .72 && S.topR.x > .3; if (geri !== S.geri) { S.geri = geri; geri ? A.bak(top.position.x, top.position.y) : A.bak(null); } } }
    if (C.feza && C.feza.bak && !S.idle && MV.durum.sira === 'arkadas') { }
    /* kar topu: p>.12'de tepeden iner, ardından yuvarlanır, büyür */
    const rH = S.p > .10 && !S.idle ? .24 + .50 * Math.min(1, S.p * 1.05) : 0; LL.yay(S.topR, rH, 2.6, .35, dt); S.topH = rH > 0; let r = Math.max(.001, S.topR.x);
    const bx = S.fin ? kar_(S.bx0 === undefined ? S.topX : S.bx0, 3.55, yum(.35, 1.15, S.ft)) : S.x - 1.52 - r * .9 - .14 * sin(t * 1.3); if (!S.fin) { S.topX = rH ? yak(S.topX, Math.max(bx, -8.6), 4.2, dt) : S.idle ? -20 : -9; S.bx0 = S.topX; } else S.topX = bx;
    const dx = S.topX - (S.tx0 === undefined ? S.topX : S.tx0); S.tx0 = S.topX; S.topD -= dx * HK / (r * HK) * 1.0; const ty = Y2(sY(S.topX)) + r * HK * .96 + Math.abs(sin(t * 5)) * .02; top.position.set(K2(S.topX), ty, HZ - .1); const tit = S.dok ? 1 : 0; void tit; top.scale.setScalar(r * HK); top.don.rotation.z = S.topD; top.goz.visible = S.p > .45; if (dx > .004 && r > .2 && MV.rnd() < dt * 14) hv.at({ x: K2(S.topX - r * .7), y: Y2(sY(S.topX)) + .08, z: HZ + .9, vx: -.6, vy: 1.2, g: -4, r: .13, omur: .5, renk: '#ffffff' });
    /* eşyalar: yerde bekler, kızak üstünden atlar, top toplar */
    esya.forEach((q, i) => { const gor = !S.idle; q.k.visible = gor && !(S.fin && S.kd); if (!gor) return; if (!q.al && !S.fin && S.x > q.X - 1.0 && !q.atla) { q.atla = 1; S.hv = Math.max(S.hv, 3.4); } if (S.x < q.X - 2) q.atla = 0; if (!q.al && S.topX + r * .8 > q.X) { q.al = 1; q.d0 = S.topD; q.a0 = -PI / 2 + .5; S.topR.v += 1.1; hv.patla(6, K2(q.X), Y2(sY(q.X) + .3), HZ + 1, { tur: 1, hiz: 2.4, r: .16, omur: .5, renk: '#ffffff', sur: 2 }); LL.ses('tik'); }
      if (!q.al) { const v = LL.nk(q.X, sY(q.X), HZ); q.k.position.set(v.x, v.y + (i ? .02 : .13) + .05 * Math.abs(sin(t * 2.2 + i)), v.z + .15); q.k.rotation.set(0, i === 0 ? .2 : 0, Math.atan2(sY(q.X + .2) - sY(q.X - .2), .4) + .05 * sin(t * 2 + i)); q.k.scale.setScalar(i === 0 ? .85 : .95); }
      else { q.t += dt; const an = q.a0 + (S.topD - q.d0), R = r * HK * (i === 2 ? .93 : 1.0), zz = .42; q.k.position.set(top.position.x + Math.cos(an) * R * .93, top.position.y + Math.sin(an) * R * .93, HZ - .1 + zz * r * HK); q.k.rotation.set(0, 0, an - PI / 2 + (i === 0 ? PI / 2 : 0)); q.k.scale.setScalar(.95); } });
    /* kar topu → kardan adam */
    if (S.fin && S.ft > 1.2 && !S.kd) { S.kd = 1; top.visible = false; const v = kar.K.position; kar.K.visible = true; kar.is = null; kardanYap('sevin'); S.kt = 0; for (let j = 0; j < 20; j++) { const w = MV.rnd() * 6.28; hv.at({ x: v.x + cos(w) * .4, y: v.y + .8 + sin(w) * .4, z: v.z + 1.3, vx: cos(w) * 3.6, vy: sin(w) * 3 + 1, g: -5, r: .2 + .26 * MV.rnd(), omur: .85, renk: '#ffffff' }); } LL.ses('patla'); } if (!S.fin) S.kd = 0;
    if (S.kd) { S.kt += dt; const q = S.kt, o = q < .25 ? 1.18 * yum(0, .25, q) + .2 * (1 - yum(0, .25, q)) : 1 + .18 * Math.exp(-(q - .25) * 6) * cos((q - .25) * 20); kar.K.scale.set(kar.ks * (2 - o) * 1.0, kar.ks * o, kar.ks); kar.K.rotation.y = -.1; if (S.kt > 3.2 && !kar.is && S.ft < 14) kardanYap('sevin'); }
    /* çanlar */
    const cc = C2; for (let i = 0; i < NC; i++) { const c = S.can[i], u = uc(i), g0 = S.idle || S.fin && S.ft > .5 + i * .07 ? 1 : c.h; if (S.fin && S.ft > .5 + i * .07 && !c.fin) { c.fin = 1; canCal(i, 1.1, BRENK(i)); } LL.yay(c, (S.fin && S.ft < 12 ? .42 * sin(t * 9 + i) : 0) + (S.vur || 0) * .03 * (i % 2 ? 1 : -1), 1.9, .10, dt); c.y = yak(c.y, g0, 5, dt); m4.compose(po.set(u.x, u.y - .11, u.z + .22), qu.setFromEuler(eu.set(0, .15 * c.x, kis(c.x, -.9, .9))), ol.set(.70, .70 * (1 + .05 * Math.abs(c.x)), .70)); canAg.setMatrixAt(i, m4); cc.set(c.renk || BRENK(i)); canA.setXYZW(i, cc.r, cc.g, cc.b, c.y); const w = .20 * c.y + .5 * Math.min(1, Math.abs(c.v) * .12); isikA.setXYZW(NL + i, 1, .78, .32, w * .8); } canAg.instanceMatrix.needsUpdate = canA.needsUpdate = true; S.vur = yak(S.vur || 0, 0, 6, dt);
    /* lambalar */
    for (let i = 0; i < NL; i++) { const h = S.idle ? 1 : S.lamH[i]; S.lam[i] = yak(S.lam[i], h, 9, dt); cc.set(S.idle || !S.lamR[i] ? BRENK(i) : S.lamR[i]); const kp = S.lam[i] * (S.fin ? .72 + .28 * sin(t * 9 + i * 2.1) : .88 + .12 * sin(t * 2.6 + i * 1.7)); lamA.setXYZW(i, cc.r, cc.g, cc.b, kp); isikA.setXYZW(i, cc.r, cc.g, cc.b, kp * .75); } lamA.needsUpdate = true;
    /* çam */
    const ay = S.fin ? kis((S.ft - 1.35) / 1.5, 0, 1) : 0; agac.L.forEach((y, i) => agac.sa.setW(i, yum(y - .12, y, ay * 1.1) * (.8 + .2 * sin(t * 6 + i)))); agac.sa.needsUpdate = true; agac.sus.visible = S.fin && S.ft > 1.2 || false; const yk = yum(.86, 1, ay), yb = yk * (1 + .10 * sin(t * 5)); agac.yildiz.visible = yk > .01; agac.yildiz.scale.setScalar(Math.max(.01, yb)); agac.yildiz.rotation.z = .12 * sin(t * 2.3); isikA.setXYZW(NL + NC, 1, .72, .30, yk * .42); isikA.needsUpdate = true;
    if (S.fin && ay > 0 && ay < 1 && MV.rnd() < dt * 26) hv.at({ x: agac.position.x + (MV.rnd() - .5) * 2.4 * (1 - ay), y: agac.position.y + ay * 4.4, z: agac.position.z + 1.8, vy: -.5, g: -6, r: .16 + .16 * MV.rnd(), omur: .8, renk: '#ffffff' });
    S.silk = yak(S.silk || 0, 0, 3, dt); agac.rotation.z = .02 * sin(t * 1.1) + .06 * S.silk * sin(t * 24);
    uTep.uKiz.value = S.idle ? X - .4 : S.fin ? 5.1 : X - .5; uTep.uIsi.value = yak(uTep.uIsi.value, S.fin ? 1 : S.p * .55, 2, dt);
    /* finalde gökte kar tanesi fişekleri */
    if (S.fin && S.ft > 1.7 && S.ft < 14) { S.fis = (S.fis || 0) - dt; if (S.fis < 0) { S.fis = .42 + MV.rnd() * .3; const L = [[-6.4, 6.2], [6.0, 6.5], [-5.3, 5.2], [-7.2, 5.0], [2.2, 5.1], [-1.5, 5.2], [7.3, 6.7]][Math.floor(MV.rnd() * 7)], q = LL.nk(L[0], L[1], -6), R = RK[Math.floor(MV.rnd() * 7)]; hv.at({ tur: 9, x: q.x, y: q.y, z: -6, r: .4, r2: 2.2, omur: .5, renk: R, alf: .8 }); hv.patla(12, q.x, q.y, -5.9, { tur: 2, hiz: 4.6, r: .24, omur: 1, renkler: [R, '#fff3c0'], don: 3, sur: 2.4, g: -1.6 }); } }
  }
  const kar_ = MV.kar, m4 = new THREE.Matrix4(), qu = new THREE.Quaternion(), eu = new THREE.Euler(), po = V3(), ol = V3(), C2 = new THREE.Color();
})();
