/* Piyano: boyalı 3B tuşlar, gövde, parmak girişi, tuş ışığı ve patlama efektleri. Ön katta durur (MV.on2.sahne). Sahibi: motor.
   MV.piyano.isik(key, renk|null, k)   tuş ipucu ışığı (0..1; her kare yeniden verilir, sönümlenir) · .ad  0..1 tuşlardaki ad ve renk bandı (yardımın azalması)
   MV.piyano.goster(key, k, nabiz)     beklenen/çalınan tuş: tuşun tamamı kendi renginde dolar, öbür renkler solar; nabiz: atar ve hafifçe iner kalkar (her kare yeniden) · .el(key) gösteren el (her kare yeniden)
   MV.piyano.kendi(key, sn)            tuş kendi kendine çalınmış gibi iner (arkadaş çalarken) · .basili(key)
   MV.piyano.patla(key, guc)           doğru nota: halka + yıldızlar + ışık · .nokta(key) → tuşun ekrandaki yeri {x,y} (px) · .beklenen = key (parmak payı bu tuşa kayar)
   .gucu = key => ses gücü | undefined (Tanış: yanlış tuş kısık çalar)
   Olay: 'tus' {key, basili, parmak:true}. Tuş koordinatı: x beyaz tuş birimi (-5..5), z = -LK (arka) .. 0 (ön), y yukarı. */
(function () {
  'use strict';
  const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), kis = MV.kis, TAN = Math.tan(15 * PI / 180), LK = 2.95, EGIM = 33 * PI / 180, DUS = .17;
  const P = MV.piyano = { ad: 1, beklenen: null, LK, grup: null, yolGrup: null, dudak: { y: .16, z: -LK - .42 }, acik: true };
  /* yuvarlak köşeli kutu; merkez ortada */
  const kutu = P.kutu = function (w, h, d, r, n = 3) {
    const g = new THREE.BoxGeometry(1, 1, 1, n * 2 + 1, n * 2 + 1, n * 2 + 1), p = g.attributes.position, N = g.attributes.normal, b = V(w / 2 - r, h / 2 - r, d / 2 - r), v = V(), i = V(), m = n * 2 + 1;
    const es = (t, y) => { const k = Math.round((t + .5) * m); if (k <= n) return [-y, -Math.cos(k / n * PI / 2)]; return [y, Math.sin((k - n - 1) / n * PI / 2)]; };
    for (let j = 0; j < p.count; j++) { const [ax, dx] = es(p.getX(j), b.x), [ay, dy] = es(p.getY(j), b.y), [az, dz] = es(p.getZ(j), b.z); i.set(ax, ay, az); v.set(dx, dy, dz); const l = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)); v.normalize(); if (!l) v.set(N.getX(j), N.getY(j), N.getZ(j)); p.setXYZ(j, i.x + v.x * r, i.y + v.y * r, i.z + v.z * r); N.setXYZ(j, v.x, v.y, v.z); }
    g.computeBoundingSphere(); return g;
  };
  /* ---------- yazı ve işaret atlası: kırmızı = dolgu, yeşil = mürekkep kenarı ---------- */
  const HUC = ['DO', 'RE', 'Mİ', 'FA', 'SOL', 'LA', 'Sİ', '♪', '★', '1', '2', '3', '4', '5', '●', '♛']; let atlas = null; P.HUC = HUC;
  async function atlasYap() {
    try { await document.fonts.load("800 100px 'Baloo 2'"); } catch (e) { }
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.globalCompositeOperation = 'lighter';
    HUC.forEach((t, i) => {
      const cx = (i % 4) * 256 + 128, cy = (i >> 2) * 256 + 128; x.save(); x.translate(cx, cy);
      const yol = f => { if (t === '★') { x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 44 : 92, a = k * PI / 5 - PI / 2; x[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r + 6); } x.closePath(); x[f](); } else if (t === '●') { x.beginPath(); x.arc(0, 0, 70, 0, 7); x[f](); }
        else if (t === '♪') { x.beginPath(); x.ellipse(-26, 58, 44, 33, -.4, 0, 7); x.rect(4, -84, 15, 142); x.moveTo(19, -84); x.bezierCurveTo(26, -44, 78, -40, 66, 18); x.bezierCurveTo(62, -14, 40, -24, 19, -26); x.closePath(); x[f](); }
        else if (t === '♛') { x.beginPath(); x.moveTo(-84, 52); x.lineTo(-92, -40); x.lineTo(-44, 2); x.lineTo(0, -72); x.lineTo(44, 2); x.lineTo(92, -40); x.lineTo(84, 52); x.closePath(); x[f](); }
        else { x.font = `800 ${t.length > 2 ? 112 : t.length > 1 ? 142 : 176}px 'Baloo 2', 'Arial Rounded MT Bold', sans-serif`; x[f + 'Text'](t, 0, t.length > 2 ? 38 : t.length > 1 ? 46 : 56); } };
      x.strokeStyle = '#0f0'; x.lineWidth = 34; yol('stroke'); x.strokeStyle = '#f00'; x.lineWidth = t.length < 4 && !'♪★●♛'.includes(t) ? 5 : 1; yol('stroke'); x.fillStyle = '#ff0'; yol('fill'); x.restore();
    });
    atlas = new THREE.CanvasTexture(c); atlas.anisotropy = 8; atlas.generateMipmaps = true; atlas.minFilter = THREE.LinearMipmapLinearFilter; return atlas;
  }
  /* işaret kümesi: çok sayıda yazı/işaret tek çizimde */
  P.isaretler = function (N, ana, sira) {
    const g = new THREE.PlaneGeometry(1, 1), A = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), R = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); A.setUsage(THREE.DynamicDrawUsage); R.setUsage(THREE.DynamicDrawUsage); g.setAttribute('hc', A); g.setAttribute('rk', R);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: atlas } }, vertexShader: 'attribute vec4 hc; attribute vec3 rk; varying vec2 u; varying vec4 vH; varying vec3 vR; void main(){ vH=hc; vR=rk; u=(vec2(mod(hc.x,4.),3.-floor(hc.x/4.))+uv)/4.; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform sampler2D t; varying vec2 u; varying vec4 vH; varying vec3 vR; void main(){ vec4 q=texture2D(t,u,-.6); float f=smoothstep(.40,.62,q.r), k=smoothstep(.35,.6,q.g)*vH.z; float a=max(f,k)*vH.y; if(a<.01) discard; gl_FragColor=vec4(mix(vec3(.024,.0075,.05),vR,f),a);\n#include <colorspace_fragment>\n}' });
    const o = new THREE.InstancedMesh(g, m, N); o.frustumCulled = false; o.renderOrder = sira || 20; o.count = 0; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); ana.add(o); const q = new THREE.Quaternion(), e = new THREE.Euler(), M4 = new THREE.Matrix4(), pp = V(), ss = V(), C = new THREE.Color(); let n = 0;
    return { ag: o, basla() { n = 0; }, koy(h, x, y, z, boy, egim, renk, a = 1, kenar = 1, en = 1, don = 0) { if (n >= N || a <= .01) return; e.set(egim, 0, don); q.setFromEuler(e); M4.compose(pp.set(x, y, z), q, ss.set(boy * en, boy, boy)); o.setMatrixAt(n, M4); A.setXYZW(n, typeof h === 'number' ? h : Math.max(0, HUC.indexOf(h)), a, kenar, 0); C.set(renk); R.setXYZ(n, C.r, C.g, C.b); n++; }, bitir() { o.count = n; o.visible = n > 0; o.instanceMatrix.needsUpdate = A.needsUpdate = R.needsUpdate = true; } };
  };
  /* ---------- kurulum ---------- */
  const T = MV.TUS, durum = {}, parmak = new Map(); let bey, siy, beyA, beyB, siyA, isaret, tas, tasA, efk, yil, G;
  const oz = (N, k = 4) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k); a.setUsage(THREE.DynamicDrawUsage); return a; };
  const AHSAP = (acik, koyu, ek = '') => `float dd=p.x*.55+p.z*1.7+gr(vec2(p.x*.7,p.z*2.+p.y))*1.3; float da=abs(fract(dd)-.5)*2.; c=mix(${acik},${koyu},ks(.76,da)*.55+gr(vec2(p.x*1.4,p.z*14.+p.y*9.))*.32); ${ek}`;
  async function kur(ctx) {
    await atlasYap(); G = P.grup = new THREE.Group(); G.rotation.x = EGIM; MV.on2.sahne.add(G); P.yolGrup = new THREE.Group(); MV.on2.sahne.add(P.yolGrup); for (const k in T) durum[k] = { in: 0, hiz: 0, isik: 0, hedef: 0, renk: new THREE.Color(T[k].renk), ir: new THREE.Color(T[k].renk), parmak: 0, kendi: 0, sarsil: 0, parla: 0 };
    /* beyaz tuşlar */
    const bg = kutu(.955, .62, LK, .085, 3); bg.translate(0, -.31, -LK / 2); beyA = oz(10); beyB = oz(10); bg.setAttribute('ia', beyA); bg.setAttribute('ib', beyB);
    bey = new THREE.InstancedMesh(bg, MV.boya({ isl: .28, nit: ['ia', 'ib'], desen: `
      float zz=p.z/${LK.toFixed(2)}+1.; vec3 rn=v_ia.rgb; float ip=v_ia.a, bs=v_ib.x, bant=v_ib.y, parla=v_ib.z;
      c=mix(R(255.,250.,238.),R(246.,236.,226.),ks(.5,gr(vec2(p.x*2.+v_ib.w*7.,p.z*.8))));                      // fildişi: iki ton boya
      c=mix(c,R(214.,196.,214.),(1.-smoothstep(.0,.26,zz))*.75);                                                      // kapağın gölgesi
      float ince=abs(fract(p.x*9.+p.z*.6+v_ib.w*.37)-.5); c=mix(c,R(222.,205.,205.),(1.-ks(.05,ince))*step(.30,p.x)*step(.30,zz)*.8);  // sağ kenarda tarama
      float dal=p.z+.60+.05*sin(p.x*7.+v_ib.w*3.)+.03*sin(p.x*17.);                                                          // önde fırçayla sürülmüş nota rengi
      if(vNo.y>-.5){ float bb=ks(0.,dal)*bant; vec3 br=mix(rn,min(rn*1.3+.05,1.),ks(.35,gr(p.xz*vec2(2.,9.)+v_ib.w))); c=mix(c,br,bb*.95); c=mix(c,vec3(1.),(1.-ks(.022,abs(dal-.045)))*bant*.55); }
      float ic=1.-smoothstep(.0,.62,length(vec2(p.x*1.15,(p.z+1.05)*.42)));                                                     // ipucu: tuşun içinden ışık
      vec3 dl=mix(rn*.94,min(rn*1.18+.07,1.),ks(.45,gr(vec2(p.x*2.2,p.z*2.4)+v_ib.w*3.)*.6+ic*.5)); c=mix(c,dl,clamp(ip,0.,1.)*.97); c=mix(c,vec3(1.,.985,.86),clamp(ip-.45,0.,1.)*ks(.62,ic)*.42); // beklenen tuş baştan sona kendi renginde
      c=mix(c,mix(min(rn*1.12+.02,1.),vec3(1.,.97,.80),ic*.55),parla*(.72+.28*ic));
      c=mix(c,R(43.,21.,64.),max(ks(.440,abs(p.x))*step(-.2,p.y)*step(vNo.z,.6),ks(.80,abs(vNo.x)))*.95*step(-2.85,p.z)); isl*=1.-.6*max(ip,parla);` }), 10); bey.frustumCulled = false; G.add(bey); MV.konturEkle(bey, 5.4);
    /* siyah tuşlar */
    const sg = kutu(.58, .62, 1.86, .10, 3); { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { p.setX(i, p.getX(i) * .84); if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) - .16); } } sg.computeVertexNormals(); } sg.translate(0, .13, -LK + .90); siyA = oz(7); sg.setAttribute('ia', siyA);
    siy = new THREE.InstancedMesh(sg, MV.boya({ isl: .75, nit: ['ia'], desen: `c=mix(R(62.,44.,92.),R(44.,28.,68.),ks(.5,gr(vec2(p.x*3.,p.z*1.2)))); float ku=abs(p.x+.13)-.028; c=mix(c,R(150.,128.,200.),(1.-ks(0.,ku))*step(.3,p.y)*step(-1.9,p.z)*ks(.25,fract(p.z*.9+.2))*.8); c=mix(c,v_ia.rgb,v_ia.a*.8);` }), 7); siy.frustumCulled = false; G.add(siy); MV.konturEkle(siy, 4.6);
    /* gövde: koyu kiraz ağacı, altın şerit, kırmızı çuha */
    const KIR = AHSAP('R(196.,84.,58.)', 'R(150.,52.,52.)');
    const parca = (w, h, d, r, x, y, z, m, k = 6) => { const g = kutu(w, h, d, r, 3); g.translate(x, y, z); const o = new THREE.Mesh(g, m); G.add(o); if (k) MV.konturEkle(o, k); return o; };
    const ahsap = MV.boya({ isl: .5, desen: KIR + `if(p.y>-.45&&p.z>.0){ float s=abs(p.y+.62)-.05; }` });
    const on = MV.boya({ isl: .45, desen: KIR + `
      float yy=p.y+1.02; vec3 al=R(255.,206.,84.), al2=R(214.,140.,40.);                                                            // ön kiriş: altın kordon ve oyma yıldızlar
      float kr=abs(yy-.20)-.035; c=mix(c,mix(al2,al,ks(.35,fract(p.x*4.+yy*3.))),1.-ks(0.,kr));
      vec2 h=vec2(fract(p.x*.5+.5)*2.-1.,yy+.12); float an=atan(h.y,h.x), yr=length(h)*(1.+.42*cos(an*5.-1.57)); c=mix(c,al2,1.-ks(.215,yr)); c=mix(c,al,1.-ks(.165,yr));
      vec2 k=vec2(fract(p.x*.5)*2.-1.,yy+.12); float kk=abs(k.x)*.6+abs(k.y); c=mix(c,al,(1.-ks(.10,kk)));` });
    parca(30, 1.5, .8, .16, 0, -1.45, .26, on, 6);                                                             // ön kiriş
    for (const s of [-1, 1]) { parca(9, 1.1, LK + 1.3, .18, s * 9.53, -.14, -LK / 2 - .22, ahsap, 6); }                // yan yanaklar
    parca(10.1, .3, .16, .05, 0, -.02, -LK - .02, MV.boya({ isl: 0, desen: 'c=mix(R(226.,44.,72.),R(178.,24.,64.),ks(.5,hs(floor(p.xy*vec2(26.,30.)))));' }), 0); // çuha
    const dudak = MV.boya({ isl: .6, desen: KIR + `float s=abs(p.z+${(LK + .42).toFixed(2)})-.30; vec3 al=R(255.,206.,84.); c=mix(c,al,(1.-ks(.03,abs(s)))*step(.0,vNo.y)); ` }); parca(30, .5, .82, .2, 0, 0, -LK - .46, dudak, 6);  // kapak: ışıkların dizildiği yer
    /* nota taşları: her tuşun ucunda altın yuvada parlayan taş (vuruş çizgisi) */
    const tg = new THREE.SphereGeometry(.30, 18, 10, 0, 2 * PI, 0, PI / 2); tg.scale(1.12, .62, .82); tasA = oz(10); tg.setAttribute('ia', tasA); const yg = new THREE.TorusGeometry(.34, .062, 8, 26); yg.rotateX(PI / 2); yg.scale(1.1, 1, .84);
    tas = new THREE.InstancedMesh(tg, MV.boya({ isl: 1, nit: ['ia'], desen: 'float k=v_ia.a; c=mix(v_ia.rgb*.50+R(60.,34.,90.)*.35,min(v_ia.rgb*1.15+.06,1.),k); c=mix(c,vec3(1.,.98,.85),max(0.,k-.7)*1.6*(1.-ks(.55,length(p.xz)*3.)));' }), 10); const yuva = new THREE.InstancedMesh(yg, MV.boya({ isl: .9, desen: 'c=mix(R(255.,214.,92.),R(226.,150.,44.),ks(.0,p.x+p.z));' }), 10); const M4 = new THREE.Matrix4(); for (let i = 0; i < 10; i++) { M4.makeTranslation(i - 4.5, .24, P.dudak.z - .02); tas.setMatrixAt(i, M4); yuva.setMatrixAt(i, M4); } G.add(tas, yuva); MV.konturEkle(yuva, 3.6); tas.frustumCulled = yuva.frustumCulled = false;
    isaret = P.isaretler(40, G, 21);
    efkKur(); yilKur(); boyut();
  }
  /* ---------- yerleşim: tuşların ön kenarı ekranda sabit yerde durur ---------- */
  const Y = P.yer = {}; const m4 = new THREE.Matrix4(), ters = new THREE.Matrix4();
  function boyut() {
    if (!G) return; const w = MV.en, h = MV.boy, kw = Math.min(w / 10.44, h * .148), dF = h / (2 * TAN * kw), py = Math.min(h * .922, h - 72), n = k => 1 - 2 * k / h; Y.kw = kw;
    G.position.set(0, n(py) * TAN * dF, -dF); G.updateMatrixWorld(true); ters.copy(G.matrixWorld).invert();
    /* nota yolu: kapağın üstünden başlar, sahnenin içine doğru uzaklaşır */
    const B = V(0, P.dudak.y + .1, P.dudak.z).applyMatrix4(G.matrixWorld), d = -B.z, uz = d * 2.05, yU = n(h * (P.yolUst || .455)) * TAN * uz, e = V(0, yU - B.y, -(uz - d)), L = e.length(); P.yolBoy = L; const q = P.yolGrup; q.position.copy(B); q.rotation.set(Math.atan2(e.y, -e.z), 0, 0); q.updateMatrixWorld(true);
    Y.ust = (1 - (B.y / (TAN * d))) / 2 * h; MV.olay('yerlesim', Y);
  }
  P.boyut = boyut;
  const v1 = V(), v2 = V(), nk = {}; P.nokta = function (key, z = -.9) { const k = T[key]; v1.set(k.x, 0, z).applyMatrix4(G.matrixWorld).project(MV.on2.kamera); return { x: (v1.x + 1) / 2 * MV.en, y: (1 - v1.y) / 2 * MV.boy }; };
  /* ---------- parmak ---------- */
  function duzlem(px, py, yy) { v1.set(0, 0, 0).applyMatrix4(ters); v2.set((px / MV.en * 2 - 1) * TAN * MV.on2.kamera.aspect, (1 - py / MV.boy * 2) * TAN, -1).applyMatrix4(ters).sub(v1); const t = (yy - v1.y) / v2.y; nk.x = v1.x + v2.x * t; nk.z = v1.z + v2.z * t; return nk; }
  function tusBul(px, py, simdiki) {
    let q = duzlem(px, py, .42); const b = P.beklenen && T[P.beklenen]; let bul = null;
    if (q.z > -LK - .1 && q.z < -LK + 1.72) for (const k of MV.SIYAH) if (Math.abs(q.x - k.x) < .27) bul = k; q = duzlem(px, py, 0); if (q.z < -LK - .15 || q.z > .62 || Math.abs(q.x) > 5.12) return bul ? bul.key : null;
    if (b && !b.siyah && Math.abs(q.x - b.x) < .5 + (bul ? .02 : .13)) return b.key;                                             // parmak payı: beklenen tuşun az dışına değen parmak da onu bulur
    if (bul) return bul.key; if (simdiki && !T[simdiki].siyah && Math.abs(q.x - T[simdiki].x) < .64) return simdiki; return MV.BEYAZ[kis(Math.floor(q.x + 5), 0, 9)].key;
  }
  function bas(key, kim) { const d = durum[key]; d.parmak++; if (d.parmak > 1 && kim !== 'kay') { /* ikinci parmak aynı tuşta */ } d.in = Math.max(d.in, .82); d.hiz = 6; d.parla = 1; MV.muzik.bas(key, P.gucu ? P.gucu(key) : undefined); MV.olay('tus', { key, basili: true, parmak: true }); }
  function kalk(key) { const d = durum[key]; d.parmak = Math.max(0, d.parmak - 1); if (!d.parmak) { MV.muzik.birak(key); MV.olay('tus', { key, basili: false, parmak: true }); } }
  P.bas = key => bas(key); P.kalk = key => kalk(key);
  function giris() {
    const c = MV.ctx.cizici.domElement; c.style.touchAction = 'none'; const izin = () => P.acik && MV.durum.mod !== 'kutlama' && MV.durum.mod !== 'durdu' && MV.durum.mod !== 'menu' && !MV.on2.gizli;
    c.addEventListener('pointerdown', e => { if (!izin()) { if (['menu', 'kutlama'].includes(MV.durum.mod)) MV.olay('sahnedokun', { x: e.clientX, y: e.clientY }); return; } if (e.width > 190 && e.height > 190) return; const k = tusBul(e.clientX, e.clientY); if (!k) { MV.olay('sahnedokun', { x: e.clientX, y: e.clientY }); return; } e.preventDefault(); try { c.releasePointerCapture && c.hasPointerCapture && c.hasPointerCapture(e.pointerId) && c.releasePointerCapture(e.pointerId); } catch (x) { } parmak.set(e.pointerId, k); bas(k); }, { passive: false });
    addEventListener('pointermove', e => { const s = parmak.get(e.pointerId); if (!s) return; const k = tusBul(e.clientX, e.clientY, s); if (k && k !== s) { kalk(s); parmak.set(e.pointerId, k); bas(k, 'kay'); } });
    const bit = e => { const s = parmak.get(e.pointerId); if (s) { parmak.delete(e.pointerId); kalk(s); } }; addEventListener('pointerup', bit); addEventListener('pointercancel', bit); addEventListener('blur', () => { parmak.forEach(kalk); parmak.clear(); });
    ['touchstart', 'touchmove'].forEach(o => c.addEventListener(o, e => e.preventDefault(), { passive: false }));
    const H = { a: 'F3', s: 'G3', d: 'A3', f: 'B3', g: 'C4', h: 'D4', j: 'E4', k: 'F4', l: 'G4', 'ş': 'A4', ';': 'A4', w: 'F#3', e: 'G#3', r: 'A#3', y: 'C#4', u: 'D#4', o: 'F#4', p: 'G#4' }, B = {};
    addEventListener('keydown', e => { const k = H[e.key.toLowerCase()]; if (!k || e.repeat || B[k] || !izin() || e.ctrlKey || e.metaKey) return; B[k] = 1; bas(k); }); addEventListener('keyup', e => { const k = H[e.key.toLowerCase()]; if (k && B[k]) { B[k] = 0; kalk(k); } });
  }
  P.basili = key => durum[key].parmak > 0;
  P.isik = function (key, renk, k) { const d = durum[key]; if (!d) return; d.hedef = Math.max(d.hedef, k); if (renk) d.ir.set(renk); else d.ir.copy(d.renk); };
  let solH = 0, elH = null, elT = 0, elK = null, elG = 0, elI = null; P.sol = 0;
  P.goster = function (key, k, nabiz = true) { const d = durum[key]; if (!d) return; P.isik(key, null, k); if (nabiz) d.nabH = Math.max(d.nabH || 0, k); solH = Math.max(solH, k); };
  P.el = function (key) { elH = key; };
  function elGuncelle(dt) { // gösteren el: tuşun üstüne iner, dokunur, kalkar
    if (!elI) { elI = new Image(); elI.alt = ''; elI.src = 'resim/el.webp'; elI.id = 'piyanoel'; elI.style.cssText = 'position:fixed;left:0;top:0;z-index:3;pointer-events:none;opacity:0;transform-origin:42% 5%;will-change:transform'; document.body.appendChild(elI); }
    const h = elH && MV.durum.mod === 'oyun' ? elH : null; elH = null; if (h && h !== elK) { elK = h; elT = 0; } elG = MV.yak(elG, h ? 1 : 0, 10, dt); if (elG < .02) { if (elI.style.opacity !== '0') elI.style.opacity = '0'; if (!h) elK = null; return; }
    if (!elK) return; const on = elT; elT += dt; const u = (elT % 1.25) / 1.25, in_ = u < .30 ? MV.yum(0, .30, u) : u < .52 ? 1 : 1 - MV.yum(.52, .85, u), n = P.nokta(elK, -.68), b = MV.boy * .17, k = 1 - .05 * in_; if (h && Math.floor(on / 1.25 - .30) !== Math.floor(elT / 1.25 - .30)) { P.efekt(0, T[elK].x, .1, -.6, .8, .5, '#fff6d0'); }
    elI.style.height = b + 'px'; elI.style.opacity = elG.toFixed(2); elI.style.transform = `translate(${(n.x - b * .347 + (1 - in_) * b * .16).toFixed(1)}px,${(n.y - b * .05 + (1 - in_) * b * .20).toFixed(1)}px) rotate(${(-6 - 5 * (1 - in_)).toFixed(1)}deg) scale(${k.toFixed(3)})`;
  }
  P.kendi = function (key, sn) { const d = durum[key]; if (d) { d.kendi = Math.max(.1, sn); d.in = Math.max(d.in, .6); } };
  P.titre = key => { durum[key].sarsil = 1; };
  P.birakHepsi = () => { parmak.forEach(kalk); parmak.clear(); };
  /* ---------- efekt: halka, ışık, ışın (tek çizim) + mürekkepli yıldızlar ---------- */
  const EN = 40, E = []; let efA, efR;
  function efkKur() {
    const g = new THREE.PlaneGeometry(2, 2); efA = oz(EN); efR = oz(EN); g.setAttribute('ea', efA); g.setAttribute('er', efR);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, vertexShader: 'attribute vec4 ea,er; varying vec4 a,r; varying vec2 u; void main(){ a=ea; r=er; u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec4 a,r; varying vec2 u; void main(){ float d=length(u), t=a.y, w=fwidth(d)*1.2, k=0.; vec3 c=r.rgb;
        if(a.x<.5){ float ic=mix(.15,.92,t), ka=.26*(1.-t)+.015; k=smoothstep(ic-ka-w,ic-ka+w,d)*(1.-smoothstep(ic-w,ic+w,d)); float m=smoothstep(ic-ka-w-.05,ic-ka-.05,d)*(1.-smoothstep(ic+.03,ic+.03+w,d)); c=mix(vec3(.024,.0075,.05),mix(c,vec3(1.),.35),k); k=m*(1.-t*t); }
        else if(a.x<1.5){ k=max(0.,1.-d*d); k=k*k*r.a*(1.-t); c=mix(c,vec3(1.,.97,.85),k*.7); }
        else if(a.x<2.5){ float y=u.y*.5+.5; k=(1.-smoothstep(.25,1.,abs(u.x)))*(1.-y)*(1.-y)*r.a*(1.-t); c=mix(c,vec3(1.),.45*(1.-abs(u.x))); }
        else { float an=atan(u.y,u.x), rr=.5+.5*cos(an*9.+a.w*6.); float ic=.25+.75*t; k=smoothstep(.55,.6,rr)*(1.-smoothstep(ic*(.6+.4*rr),ic*(.6+.4*rr)+.03,d))*smoothstep(t*.9,t*.9+.03,d); c=mix(c,vec3(1.,.96,.8),.6); }
        if(k<.01) discard; gl_FragColor=vec4(c,k);\n#include <colorspace_fragment>\n}` });
    efk = new THREE.InstancedMesh(g, m, EN); efk.frustumCulled = false; efk.renderOrder = 30; efk.count = 0; G.add(efk);
  }
  P.efekt = function (tur, x, y, z, boy, sure, renk, guc = 1, egim = -EGIM, uzun = 1) { if (E.length >= EN) E.shift(); E.push({ tur, x, y, z, boy, sure, t: 0, r: new THREE.Color(renk), guc, egim, uzun, s: MV.rnd() }); };
  const YN = 70, S = []; let yilA;
  function yilKur() {
    const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .46 : 1, a = i * PI / 5 + PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .14, bevelThickness: .14, bevelSegments: 2 }); g.translate(0, 0, -.15); yilA = oz(YN); g.setAttribute('ia', yilA);
    yil = new THREE.InstancedMesh(g, MV.boya({ isl: .8, nit: ['ia'], desen: 'c=mix(v_ia.rgb,min(v_ia.rgb*1.25+.12,1.),1.-ks(.5,length(p.xy)));' }), YN); yil.frustumCulled = false; yil.count = 0; yil.renderOrder = 28; G.add(yil); MV.konturEkle(yil, 3.4);
  }
  P.yildizlar = function (n, x, y, z, renk, hiz = 1, boy = 1) { for (let i = 0; i < n && S.length < YN; i++) { const a = MV.rnd() * 2 * PI, v = (1.6 + MV.rnd() * 3) * hiz; S.push({ x, y, z, vx: Math.cos(a) * v * .75, vy: (2.2 + MV.rnd() * 3.4) * hiz, vz: Math.sin(a) * v * .5 - .6, b: (.075 + MV.rnd() * .10) * boy, t: 0, s: .5 + MV.rnd() * .35, d: MV.rnd() * 6, dh: (MV.rnd() - .5) * 14, r: new THREE.Color(MV.rnd() < .4 ? '#fff0b0' : renk) }); } };
  P.patla = function (key, guc = 1) {
    const k = T[key], d = durum[key], z = P.dudak.z; d.parla = 1.15; d.tas = 1.6; P.efekt(1, k.x, .5, z, 1.5 * guc, .34, k.renk, .95); P.efekt(0, k.x, .5, z, 1.05 * guc, .36, k.renk); P.efekt(3, k.x, .52, z, 1.25 * guc, .26, k.renk); P.efekt(1, k.x, .1, -1.1, .85, .3, '#fff6d0', .7);
    P.yildizlar(Math.round(7 * guc), k.x, .5, z, k.renk, 1);
  };
  /* ---------- her kare ---------- */
  const q4 = new THREE.Quaternion(), eu = new THREE.Euler(), po = V(), ol = V(), MU = '#3a1a58'; let ts = 0;
  function guncelle(dt, t) {
    if (!G || MV.on2.gizli) return; dt = MV.ctx.dtGercek; ts += dt; P.sol = MV.yak(P.sol, solH, 7, dt); solH = 0; elGuncelle(dt); isaret.basla();
    for (const key in durum) {
      const d = durum[key], k = T[key]; if (d.kendi > 0) d.kendi -= dt; const h = d.parmak || d.kendi > 0 ? 1 : (d.nab || 0) * .30 * (.5 - .5 * Math.cos(ts * 5.6));                      // tuş: anında iner, dibe vurup minicik sekerek oturur; bırakınca yaylanarak kalkar
      const kat = h === 1 ? 1500 : 620, son = h === 1 ? 46 : 30; for (let i = 0; i < 4; i++) { const s = dt / 4; d.hiz += ((h - d.in) * kat - d.hiz * son) * s; d.in += d.hiz * s; } if (d.in > 1.06) { d.in = 1.06; d.hiz *= -.2; } if (d.in < -.05) d.in = -.05;
      d.isik = MV.yak(d.isik, d.hedef, d.hedef > d.isik ? 34 : 12, dt); d.nab = MV.yak(d.nab || 0, d.nabH || 0, 8, dt); d.hedef = d.nabH = 0; d.parla = MV.yak(d.parla, d.parmak ? .55 : 0, 7, dt); d.tas = MV.yak(d.tas || 0, 0, 5, dt); d.sarsil = Math.max(0, d.sarsil - dt * 3.2);
      const a = d.in * DUS / (LK + .6), kx = k.x + Math.sin(ts * 46) * d.sarsil * .025; eu.set(a, 0, 0); q4.setFromEuler(eu);
      if (!k.siyah) {
        const i = k.sira, pz = -LK - .6; po.set(0, 0, -pz).applyQuaternion(q4); m4.compose(ol.set(kx, po.y - 0, po.z + pz), q4, po.set(1, 1, 1)); bey.setMatrixAt(i, m4);
        beyA.setXYZW(i, d.ir.r, d.ir.g, d.ir.b, d.isik * (1 - (d.nab || 0) * .30 * (.5 - .5 * Math.cos(ts * 5.6 + 2.6)))); const sol = 1 - P.sol * (1 - kis(d.isik * 1.6, 0, 1)); beyB.setXYZW(i, d.in, P.ad * (P.kullan && !P.kullan.has(key) ? 0 : 1) * (.16 + .84 * sol), kis(d.parla, 0, 1), i);
        tasA.setXYZW(i, d.renk.r, d.renk.g, d.renk.b, kis(.38 * (.35 + .65 * sol) + d.isik * .62 + d.tas + d.in * .3, 0, 1.6));
        const yy = -Math.sin(a) * (LK + .6 - .95) + .012, ad = Math.max(P.ad, d.isik * P.ipucuAd) * (P.kullan && !P.kullan.has(key) ? 0 : 1); if (ad > .02) isaret.koy(k.ad, kx, yy, -.98, .88, -PI / 2, MU, ad * (.34 + .66 * sol), 0, 1.0);
        if (key === 'C4') { const z = -1.62 + .02 * Math.sin(ts * 2.2); isaret.koy('★', kx, -Math.sin(a) * 2.0 + .014, z, .54 + d.parla * .1, -PI / 2, '#ffc62e', 1, 1); } // Do'nun yıldızı: hep durur
      } else { const i = MV.SIYAH.indexOf(k), pz = -LK - .6; po.set(0, 0, -pz).applyQuaternion(q4); m4.compose(ol.set(kx, po.y * .9, po.z + pz), q4, po.set(1, 1, 1)); siy.setMatrixAt(i, m4); siyA.setXYZW(i, d.renk.r, d.renk.g, d.renk.b, Math.max(d.isik, d.parla * .6)); }
    }
    bey.instanceMatrix.needsUpdate = siy.instanceMatrix.needsUpdate = beyA.needsUpdate = beyB.needsUpdate = siyA.needsUpdate = tasA.needsUpdate = true;
    if (P.ekIsaret) P.ekIsaret(isaret, ts); isaret.bitir();
    let n = 0; for (let i = E.length - 1; i >= 0; i--) { const e = E[i]; e.t += dt / e.sure; if (e.t >= 1) E.splice(i, 1); }
    for (const e of E) { eu.set(e.egim, 0, 0); q4.setFromEuler(eu); m4.compose(po.set(e.x, e.y, e.z), q4, ol.set(e.boy, e.boy * e.uzun, 1)); efk.setMatrixAt(n, m4); efA.setXYZW(n, e.tur, e.t, 0, e.s); efR.setXYZW(n, e.r.r, e.r.g, e.r.b, e.guc); n++; } efk.count = n; efk.visible = n > 0; efk.instanceMatrix.needsUpdate = efA.needsUpdate = efR.needsUpdate = true;
    n = 0; for (let i = S.length - 1; i >= 0; i--) if ((S[i].t += dt) > S[i].s) S.splice(i, 1);
    for (const s of S) { s.vy -= 13 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.d += s.dh * dt; const u = s.t / s.s, b = s.b * Math.min(1, u * 9 + .3) * (1 - Math.max(0, u - .6) / .4); eu.set(-EGIM, 0, s.d); q4.setFromEuler(eu); m4.compose(po.set(s.x, s.y, s.z), q4, ol.set(b, b, b)); yil.setMatrixAt(n, m4); yilA.setXYZW(n++, s.r.r, s.r.g, s.r.b, 1); } yil.count = n; yil.visible = n > 0; yil.instanceMatrix.needsUpdate = yilA.needsUpdate = true;
  }
  P.ipucuAd = 1; P.S = S;
  MV.ekle({ ad: 'piyano', sira: 40, kur: async c => { await kur(c); giris(); }, guncelle, boyut });
})();
