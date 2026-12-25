/* Ortak sahne takımı (sahne1: şarkı 1, 4, 8). Pırıl'ın çayır dünyasından uyarlandı: parça birleştirici, boya, gök, dağ, bulut, ağaç, boyalı bitkiler, ördek, kuş, saçılan parçacıklar, yer gölgeleri.
   MV.s1 = { bas(), ... }. Aynı anda tek sahne kurulu olur: bas() yeni malzemeleri açar, birak(grup) hepsini kapatır. Kaynak: uretim/sahne1/kit.js + s1.js → python uretim/sahne1/birlestir.py */
(function () {
  'use strict';
  const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), K = (a, b, t) => a + (b - a) * t, sik = (x, a, b) => x < a ? a : x > b ? b : x, yum = (a, b, x) => { x = sik((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const uAc = { value: 0 }, uT = { value: 0 }, uEs = { value: 1 }, MU = '#2b1540', PUS = 'R(196.,226.,246.)';
  let D = null, TON = null; const TON0 = { pus: PUS, v: 'vec3(.55,.76,.92)', gok: null, ad: '' }; TON = TON0;

  /* ---------- parça birleştirici: her parça {konum, dikme, uv(desen no*100+u, v), renk, salınım, çizgi} ---------- */
  function Yigin(k0) {
    const P = [], N = [], U = [], C = [], S = [], Dn = [], Ck = [], I = [], m3 = new THREE.Matrix3(), v = V(0, 0, 0), c = new THREE.Color(), c2 = new THREE.Color();
    return {
      /* o: {id, renk, renk2 (yukarı doğru), uv:(x,y,z,u,v)→[u,v], M: Matrix4, sal: sayı|(x,y,z)→sayı, kalin} */
      ekle(g, o) {
        if (o.kalin !== 0 && !g.attributes.dn) MV.yumusakN(g); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, d = g.attributes.dn, b = P.length / 3, M = o.M || new THREE.Matrix4(); m3.getNormalMatrix(M); const ol = Math.cbrt(Math.abs(M.determinant()));
        g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y; c.set(o.renk); if (o.renk2) c2.set(o.renk2);
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = o.uv ? o.uv(x, y, z, u ? u.getX(i) : 0, u ? u.getY(i) : 0) : [u ? u.getX(i) : 0, u ? u.getY(i) : 0];
          U.push((o.id || 0) * 100 + 50 + q[0], q[1]); const s = o.sal ? (typeof o.sal === 'number' ? o.sal : o.sal(x, y, z)) : 0; S.push(s);
          if (o.renk2) { const t = (y - y0) / (y1 - y0 || 1); C.push(K(c.r, c2.r, t), K(c.g, c2.g, t), K(c.b, c2.b, t)); } else C.push(c.r, c.g, c.b);
          v.set(x, y, z).applyMatrix4(M); P.push(v.x, v.y, v.z); v.set(n.getX(i), n.getY(i), n.getZ(i)).applyMatrix3(m3).normalize(); N.push(v.x, v.y, v.z);
          if (d) { v.set(d.getX(i), d.getY(i), d.getZ(i)); const l = v.length() * ol; v.applyMatrix3(m3).normalize().multiplyScalar(l); Dn.push(v.x, v.y, v.z); } else Dn.push(0, 0, 0); Ck.push((o.kalin ?? k0) / k0 - 1);
        }
        const x = g.index, ters = M.determinant() < 0; const m = x ? x.count : p.count; for (let i = 0; i < m; i += 3) { const a = b + (x ? x.getX(i) : i), e = b + (x ? x.getX(i + 1) : i + 1), f = b + (x ? x.getX(i + 2) : i + 2); ters ? I.push(a, f, e) : I.push(a, e, f); }
        return this;
      },
      bit() { const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(N, 3)); g.setAttribute('uv', F(U, 2)); g.setAttribute('color', F(C, 3)); g.setAttribute('sal', F(S, 1)); g.setAttribute('dn', F(Dn, 3)); g.setAttribute('ck', F(Ck, 1)); g.setIndex(I); g.computeBoundingSphere(); return g; }
    };
  }
  const mat = (x, y, z, rx, ry, rz, s, sy, sz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(s ?? 1, sy ?? s ?? 1, sz ?? s ?? 1));
  const carp = (...a) => a.reduce((p, q) => p.clone().multiply(q));

  /* ---------- boya: tek gölgelendirici, desen numarasıyla ---------- */
  const DESEN = `
    float id=floor(vU.x/100.); vec2 u=vec2(vU.x-id*100.-50.,vU.y); vec3 ko=c*vec3(.42,.34,.48); isl=.0;
    float lk=gr(p.xy*1.7+p.z*1.3)*.6+gr(p.xy*4.3-p.z*2.1)*.4;
    if(id<.5){ c*=.95+.10*ks(.5,lk); }
    else if(id<1.5){                                            // balık pulu kiremit
      vec2 q=u; float sr=floor(q.y); q.x+=.5*mod(sr,2.); vec2 h=vec2(floor(q.x),sr), f=vec2(fract(q.x)-.5,fract(q.y)); float e=f.y<.5?length(vec2(f.x,(.5-f.y)*.95)):abs(f.x);
      float ic=1.-ks(.5,e); if(f.y<.5&&e>.5) h=vec2(floor(q.x+(f.x>0.?.5:-.5)),sr-1.);
      c*=.86+.26*hs(h+3.); c=mix(c,c*1.18+.02,ic*ks(.30,f.y)*(1.-ks(.62,f.y))*.6); c=mix(c,ko*1.15,(1.-ks(.055,abs(e-.5)))*step(f.y,.98)*.85); c*=mix(1.,.80,(1.-ic)*.9); }
    else if(id<2.5){                                            // tahta
      float t=floor(u.x), f=fract(u.x); c*=.90+.18*hs(vec2(t,2.)); float da=gr(vec2(u.x*7.,u.y*.9+t*7.)); c=mix(c,c*.80,ks(.66,da)*.7); c=mix(c,c*1.12,ks(.70,1.-da)*.6); c=mix(c,ko,1.-ks(.05,min(f,1.-f))); }
    else if(id<3.5){                                            // sıva: el boyası lekeler, seyrek tuğla
      c=mix(c,c*vec3(.93,.90,.90),ks(.56,lk)); vec2 q=u*vec2(1.1,2.2); float sr=floor(q.y); q.x+=.5*mod(sr,2.); vec2 h=floor(q), f=abs(fract(q)-.5)-vec2(.36,.28); float e=length(max(f,0.))+min(max(f.x,f.y),0.)-.08;
      float var=step(.86,hs(h+9.)); c=mix(c,R(238.,178.,142.),var*(1.-ks(0.,e))); c=mix(c,ko*1.5,var*(1.-ks(.035,abs(e)))*.8); }
    else if(id<4.5){                                            // yuvarlak taş
      vec2 q=u*1.6; float sr=floor(q.y); q.x+=.37*sr+.3*hs(vec2(sr,1.)); vec2 h=floor(q), f=abs(fract(q)-.5)-vec2(.24,.22); float e=length(max(f,0.))-.20; c*=.86+.24*hs(h); c=mix(c,ko*1.2,ks(0.,e)); c=mix(c,c*1.16,(1.-ks(-.10,e))*ks(.1,fract(q.y)-.5)); }
    else if(id<5.5){                                            // cam
      c=mix(R(96.,176.,232.),R(196.,238.,252.),ks(.55,u.y+u.x*.18)); float s=u.x*.8+u.y; c=mix(c,vec3(1.),(ks(.30,fract(s))-ks(.46,fract(s))+ks(.54,fract(s))-ks(.60,fract(s)))*.75); duz=.7; }
    else if(id<6.5){                                            // çizgili kumaş
      float s=step(.5,fract(u.x*.5)); c=mix(c,R(255.,248.,236.),s); float k=abs(fract(u.x)-.5); c=mix(c,ko*1.6,ks(.465,k)*.55); }
    else if(id<7.5){                                            // yaprak: orta damar, ışıklı uç
      c=mix(c*.86,c*1.12+vec3(.02,.03,.0),ks(.46,u.y)); c=mix(c,c*.72,(1.-ks(.07,abs(u.x)))*step(u.y,.86)*.8); }
    else if(id<8.5){                                            // kabuk
      float da=gr(vec2(u.x*9.+gr(p.xy*2.)*1.2,u.y*2.2)); c=mix(c,c*.66,ks(.60,da)); c=mix(c,c*1.2,ks(.72,1.-da)); }
    else if(id<9.5){ c=mix(c*.88,min(c*1.1+.03,1.),ks(.45,u.y)); duz=.55; }   // çiçek yaprağı
    else if(id<10.5){ duz=1.; }                                   // düz mürekkep / göz
    else if(id<11.5){ isl=.75; c=mix(c,c*1.1,ks(.5,lk)*.5); }      // parlak (göz, cila)
    else if(id<12.5){ c=mix(c,c*.90,ks(.55,gr(u*5.))); vec2 q=u*vec2(9.,7.); q.x+=.5*mod(floor(q.y),2.); vec2 f=fract(q)-.5; float e=abs(length(f-vec2(0.,.25))-.36); c=mix(c,c*.72,(1.-ks(.05,e))*step(f.y,.2)*step(.42,hs(floor(q)))*.8); } // tüy
    else if(id<13.5){ float t=(u.y); c=mix(c*.82,c*1.10+vec3(.03,.04,.0),smoothstep(.0,.9,t)); c=mix(c,c*.84,ks(.05,u.x)); duz=.8; } // ot
    else if(id<14.5){                                           // ağaç tacı: ışık alan üstte açık, altta koyu fırça yaprakları
      float ust=dot(normalize(vNo),vec3(-.42,.80,.30)); c=mix(c*vec3(.80,.86,.90),c,ks(-.10,ust+(gr(u*3.)-.5)*.55)); c=mix(c,min(c*1.20+vec3(.05,.05,.0),1.),ks(.52,ust+(gr(u*2.6+4.)-.5)*.6));
      for(int k=0;k<2;k++){ vec2 q=u*(k==0?vec2(1.7,2.1):vec2(2.3,2.7))+float(k)*7.3; q.x+=.5*mod(floor(q.y),2.); vec2 h=floor(q), f=fract(q)-.5-(vec2(hs(h),hs(h+3.))-.5)*.34; float an=(hs(h+6.)-.5)*1.5+.5, r=hs(h+1.); f=vec2(f.x*cos(an)-f.y*sin(an),f.x*sin(an)+f.y*cos(an));
        float w=.17*(1.-pow(abs(f.x)/.34,1.7)), e=abs(f.y)-w, v=step(k==0?.34:.50,r)*step(abs(f.x),.34); vec3 y=ust>.15?min(c*1.26+.035,1.):c*vec3(.70,.84,.80);
        c=mix(c,y,v*(1.-ks(0.,e))); c=mix(c,ko*1.25,v*step(f.y,.0)*(1.-ks(.030,abs(e)))*.62); c=mix(c,ko*1.6,v*(1.-ks(.016,abs(f.y)))*step(abs(f.x),.22)*.35); } }
    else if(id<15.5){ c=mix(R(255.,206.,70.),R(255.,236.,150.),ks(.0,vNo.y*.6-vNo.x*.4)); duz=.4; }   // çiçek göbeği: örnek rengini almaz
    else if(id<16.5){ c=mix(R(60.,150.,70.),R(130.,210.,84.),ks(.5,u.y)); }
    else if(id<17.5){ float r=length(u*vec2(1.,1.4)); c=mix(c*.90,min(c*1.10+.02,1.),ks(.45,gr(u*3.+vW.xz))); vec2 q=u*3.2; vec2 i2=floor(q),f=fract(q)-.5-(vec2(hs(i2+1.),hs(i2+4.))-.5)*.5; c=mix(c,c*.82,(1.-ks(.10+.08*hs(i2),length(f)))*step(.45,hs(i2+7.))); c=mix(c,vec3(1.),(1.-ks(.025,abs(r-.52)))*.45*step(.5,vNo.y)); isl=.15; }   // zıplama taşı
    else if(id<18.5){ float a=atan(u.y,u.x), r=length(u), da=abs(fract(a*1.592)-.5); c=mix(c*.86,c*1.10,ks(.5,gr(u*2.4+vW.xz)*.6+r*.4)); c=mix(c,min(c*1.30+.04,1.),(1.-ks(.035/max(r,.12)*.35,da))*step(r,.93)*.75); c=mix(c,min(c*1.24+.05,1.),(1.-ks(.028,abs(r-.90)))*.8); isl=.25; }   // nilüfer yaprağı
    else if(id<19.5){ float q=u.y; c=mix(R(255.,250.,240.),c,smoothstep(.05,.85,q)); c=mix(c,c*.86,(1.-ks(.05,abs(fract(u.x*2.5)-.5)))*.5); duz=.45; }   // nilüfer çiçeği
    else if(id<20.5){ float ug=u.x*14.+.55*sin(u.y*.9)+.8*gr(vec2(u.x*6.,u.y)); float l=abs(fract(ug)-.5), y=gr(vec2(floor(ug)*5.3,u.y*1.1)); vec3 k0=c; c=mix(k0*.80,k0*1.18,ks(.42,gr(vec2(ug*.8,u.y*.7)))); c=mix(c,k0*.48,(1.-ks(.03+.10*y,l))*step(.30,y)); c=mix(c,k0*1.4+R(20.,40.,60.),(1.-ks(.05,abs(l-.24)))*step(.62,y)*.7); float yo=ks(.52,vNo.y*.5+.75*gr(vec2(u.x*17.,u.y*3.))-.10*u.y+.12); c=mix(c,mix(R(62.,150.,140.),R(112.,204.,166.),ks(.5,gr(vec2(u.x*30.,u.y*6.)))),yo*.85); }   // gece kabuğu, yosunlu
    else if(id<21.5){ float alt=step(vNo.y,-.10)*step(u.y,.995); vec3 k0=c; c=mix(k0*vec3(.72,.62,.92),k0*1.06,smoothstep(1.05,.45,u.y)); vec2 q=vec2(u.x*7.,(1.-u.y)*2.9+.15); float sr=floor(q.y); q.x+=.5*mod(sr,2.); vec2 h=vec2(floor(q.x),sr); vec2 f=fract(q)-.5; float w=.27+.10*hs(h+2.); f.x*=2.0*max(u.y,.3); float be=length(f)+.015*sin(atan(f.y,f.x)*4.+hs(h)*6.); if(u.y<.24) be=1.; float bn=(1.-ks(w,be))*(1.-alt); c=mix(c,k0*.66,(1.-ks(w+.045,be))*(1.-alt)); c=mix(c,mix(R(236.,226.,255.),R(255.,250.,224.),ks(0.,f.y)),bn); duz=max(duz,bn*.7+.18); vec3 is=mix(R(255.,240.,190.),k0,.42)*(.55+.55*smoothstep(1.,.2,u.y)); is*=mix(1.,.70,ks(.36,abs(fract(u.x*34.)-.5))); c=mix(c,is,alt); duz=max(duz,alt*.8); }   // mantar şapkası, altı ışıklı
    else if(id<22.5){ c=mix(R(150.,140.,206.),R(244.,232.,240.),smoothstep(.0,.55,u.y)); c=mix(c,c*.82,(1.-ks(.07,abs(fract(u.x*9.+.12*sin(u.y*9.))-.5)))*.6); c=mix(c,R(86.,176.,150.),1.-ks(.12+.08*gr(vec2(u.x*12.,1.)),u.y)); }   // mantar sapı   // yeşil: örnek rengini almaz
    float pu=clamp((-vW.z-5.)/78.,0.,.62); c=mix(c,${PUS},pu); duz=max(duz,pu*.9); if(id>9.5&&id<10.5&&pu<.01) c=c;`;
  const RUZ = `#include <begin_vertex>
    { vec3 k=transformed;
      #ifdef USE_INSTANCING
        k=(instanceMatrix*vec4(transformed,1.)).xyz;
      #endif
      transformed.x+=sal*(sin(uT*1.25-k.x*.38+k.z*.2)*.62+sin(uT*2.7-k.x*1.1+k.y*.7)*.26+.18)*uEs; transformed.y+=sal*sin(uT*2.1+k.x*.8)*.10*uEs; }`;
  /* oyunun boyasına dünya konumu, köşe rengi ve rüzgâr ekler */
  function boyaM(o = {}) {
    const m = MV.boya({ isl: 0, yum: o.yum || 0, cift: o.cift, ortam: true, desen: ((o.on || '') + (o.desen || DESEN)).split(PUS).join(TON.pus), bas: 'varying vec3 vW;' }); m.vertexColors = o.renkli !== false; const es = m.onBeforeCompile, ak = m.customProgramCacheKey();
    m.onBeforeCompile = s => { es(s); s.uniforms.uT = uT; s.uniforms.uEs = uEs; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uT,uEs; attribute float sal;' + (o.vbas || '')).replace('#include <begin_vertex>', o.hareket || RUZ).replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 k=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        k=instanceMatrix*k;
      #endif
      vW=(modelMatrix*k).xyz; }`); };
    m.customProgramCacheKey = () => 's1c' + ak + (o.hareket || ''); return m;
  }
  function cizgiM(kalin, o = {}) {
    const m = MV.kontur(kalin, { geri: o.geri }); const es = m.onBeforeCompile;
    m.onBeforeCompile = s => { es(s); s.uniforms.uT = uT; s.uniforms.uEs = uEs;
      s.vertexShader = s.vertexShader.replace('attribute float ck;', 'attribute float ck; attribute float sal; attribute vec3 color; varying vec4 vR; uniform float uT,uEs;' + (o.vbas || '')).replace('#include <begin_vertex>', (o.hareket || RUZ) + `
        { vec4 w=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          w=instanceMatrix*w;
        #endif
        w=modelMatrix*w; float pu=clamp((-w.z-5.)/78.,0.,.62); vR=vec4(mix(mix(diffuse0,color*vec3(.30,.24,.36),.45),${TON.v},pu*1.05),1.); }`).replace('uniform float uK', 'const vec3 diffuse0=vec3(.024,.0075,.051); uniform float uK');
      s.fragmentShader = 'varying vec4 vR;\n' + s.fragmentShader.replace('vec4(diffuse,opacity)', 'vec4(vR.rgb,opacity)'); };
    m.customProgramCacheKey = () => 's1K' + TON.ad + (o.hareket || ''); return m;
  }
  let BM, CM; const agla = g => { const o = new THREE.Group(); o.add(new THREE.Mesh(g, BM), new THREE.Mesh(MV.sadeGeo(g, .45), CM)); return o; };
  const COK = MV.pc ? 1 : 0;

  function araziGeo(f, x0, x1, nx, Z) {
    const P = [], N = [], I = [], S = [], C = [], nz = Z.length; for (let j = 0; j < nz; j++) for (let i = 0; i <= nx; i++) { const x = K(x0, x1, i / nx), z = Z[j], e = .15, a = f(x + e, z) - f(x - e, z), b = f(x, z + e) - f(x, z - e); P.push(x, f(x, z), z); const l = Math.hypot(a, 2 * e, b); N.push(-a / l, 2 * e / l, -b / l); S.push(0); C.push(.10, .28, .10); }
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } // Z küçülür: yüz yukarı
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(P.length / 3 * 2).fill(0), 2)); g.setAttribute('sal', new THREE.Float32BufferAttribute(S, 1)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
  }
  const aralik = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => K(a, b, i / n));
  /* tepelerdeki tarla yorganı: kıvrımlı çitlerle ayrılmış çiçek ve ekin sıraları */
  const TARLA = (ol, pus) => `vec2 q=vW.xz*${ol}; q.x+=sin(q.y*.35)*1.6; q.y+=sin(q.x*.22+1.)*1.3; vec2 H=vec2(9.,6.5), t=q/H; t.x+=.37*floor(t.y); vec2 i=floor(t), f=fract(t); float r=hs(i+2.), e=min(min(f.x,1.-f.x)*H.x,min(f.y,1.-f.y)*H.y);
      vec3 ye=mix(R(150.,212.,112.),R(186.,226.,124.),hs(i+5.)); c=ye; float yo=hs(i+7.)*2.-1.; float s=(q.x*.8+q.y*yo)*1.05, k=abs(fract(s)-.5);
      vec3 ci=r<.24?R(255.,168.,198.):r<.44?R(255.,222.,110.):r<.60?R(190.,170.,246.):r<.70?R(255.,188.,140.):ye*1.1; float bo=gr(vec2(s*2.,(q.y-q.x*yo)*2.6));
      c=mix(c,ci,(1.-ks(.27+.12*(bo-.5),k))*.92); c=mix(c,ye*.80,(1.-ks(.03,abs(k-.33)))*.35);
      float bx=min(f.x,1.-f.x)*H.x, by=min(f.y,1.-f.y)*H.y, bo2=bx<by?q.y:q.x, ce=e-.13*abs(sin(bo2*2.7)); // yuvarlak çalılardan çit
      c=mix(c,ye*.86,1.-ks(.52,ce)); c=mix(c,R(112.,186.,108.),1.-ks(.34,ce)); c=mix(c,R(152.,212.,124.),1.-ks(.17,ce+.05*sin(bo2*5.4))); c=mix(c,R(78.,138.,100.),(1.-ks(.04,abs(ce-.34)))*.55);
      float sak=smoothstep(8.,15.,vW.x)*(1.-smoothstep(31.,40.,vW.x)); c=mix(c,mix(ye,R(196.,226.,190.),.55),sak*.50); // kulenin ardı sakin
      c=mix(c,${PUS},${pus}); duz=.45;`;

  /* ---------- gökyüzü ---------- */
  function gok() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const m = new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, toneMapped: false, uniforms: { uT, uTers: { value: new THREE.Matrix4() }, uOrtam: MV.ortam }, vertexShader: 'varying vec3 vY; uniform mat4 uTers; void main(){ vec4 a=uTers*vec4(position.xy,1.,1.); vY=a.xyz/a.w-cameraPosition; gl_Position=vec4(position.xy,.99999,1.); }',
      fragmentShader: `varying vec3 vY; uniform float uT; uniform vec3 uOrtam; ${TON.glsl ? MV.GLSL : 'vec3 R(float r,float g,float b){ return pow(vec3(r,g,b)/255.,vec3(2.2)); }'}
      void main(){ vec3 d=normalize(vY); float h=d.y; ${TON.gok ? TON.gok + ' c+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.; gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n }' : `vec3 c=mix(R(236.,249.,246.),R(166.,222.,252.),smoothstep(.0,.13,h)); c=mix(c,R(94.,188.,246.),smoothstep(.10,.36,h)); c=mix(c,R(66.,158.,238.),smoothstep(.34,.80,h));
        vec2 g=vec2(d.x/-d.z+.34,h/length(d.xz)-.30); float r=length(g), a=atan(g.y,g.x); float is=.5+.5*sin(a*12.+uT*.10); is=smoothstep(.42,.58,is)*smoothstep(.9,.08,r)*smoothstep(.05,.09,r);
        c=mix(c,R(255.,250.,214.),is*.13); c=mix(c,R(255.,246.,196.),exp(-r*r*22.)*.62); c=mix(c,R(255.,252.,230.),smoothstep(.062,.058,r)); c+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.;
        gl_FragColor=vec4(c*uOrtam,1.);
        #include <colorspace_fragment>
      }`}` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -100; const c = new THREE.Matrix4(); o.onBeforeRender = (r, s, k) => { c.multiplyMatrices(k.matrixWorld, k.projectionMatrixInverse); m.uniforms.uTers.value.copy(c); m.uniformsNeedUpdate = true; }; return o;
  }
  function daglar() { // çok uzak, soluk iki sırt
    const P = [], K2 = [], I = []; [[-86, 17, 0], [-80, 12, 1]].forEach(([z, y0, k]) => { const f = x => y0 + 3.6 * Math.sin(x * .045 + 1 + k * 2.2) + 2.2 * Math.sin(x * .11 + k * 4) + 1.0 * Math.sin(x * .23 + 1.) + .4 * Math.sin(x * .6); const n = 300; for (let i = 0; i <= n; i++) { const x = K(-110, 190, i / n), y = f(x), b = P.length / 3; const eg = (f(x + 1.6) - f(x - 1.6)) / 3.2; P.push(x, y, z, x, -6, z); K2.push(k + eg * .1, 0, k + eg * .1, y + 6); if (i) I.push(b - 2, b - 1, b, b, b - 1, b + 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(K2, 2)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ uniforms: { uOrtam: MV.ortam }, side: THREE.DoubleSide, vertexShader: 'varying vec2 vU; varying vec3 vP; void main(){ vU=uv; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vU; varying vec3 vP; uniform vec3 uOrtam; ${MV.GLSL}
      void main(){ float k=floor(vU.x+.5), eg=(vU.x-k)*10., d=vU.y; vec3 a=mix(R(172.,196.,240.),R(160.,216.,216.),k), b=mix(R(204.,220.,250.),R(194.,234.,222.),k);
        float n=gr(vec2(vP.x*.34+d*.22,d*.10+k*9.))-.5, n2=gr(vec2(vP.x*1.1+d*.5,d*.35+k*5.))-.5; float g=-eg*1.5+n*.9+n2*.35-d*.055; vec3 c=mix(b,a,ks(.06,g)); c=mix(c,a*.93,ks(.42,g)); // güneş solda: sağ yamaç gölgeli
        c=mix(c,mix(R(236.,242.,255.),R(220.,246.,230.),k),(1.-ks(1.1+n*1.6+n2*.9,d))*(1.-ks(.02,g+.1))*.38); c=mix(c,R(222.,242.,248.),smoothstep(3.,13.,d)); c=mix(R(126.,158.,212.),c,ks(.13,d)*.8+.2); gl_FragColor=vec4(c*uOrtam,1.);
      #include <colorspace_fragment>
      }` }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
  }
  /* boyalı bulutlar: tek doku (4 biçim), tek ağ */
  const BL = [ // hücre [x, y, w, h]; toplar [x, y, r] hücreye göre 0..1 (r genişliğe göre)
    [[0, 0, 1024, 440], [[.10, .74, .070], [.19, .62, .092], [.31, .50, .112], [.45, .40, .135], [.59, .47, .118], [.71, .58, .100], [.82, .68, .078], [.90, .77, .058], [.26, .74, .09], [.42, .74, .10], [.58, .75, .10], [.72, .77, .08]]],
    [[0, 444, 560, 300], [[.12, .74, .085], [.26, .58, .125], [.46, .44, .150], [.66, .56, .125], [.82, .70, .095], [.35, .72, .11], [.58, .72, .11]]],
    [[564, 444, 460, 300], [[.14, .76, .090], [.30, .60, .125], [.52, .42, .165], [.72, .60, .130], [.86, .76, .085], [.42, .72, .12], [.62, .72, .12]]],
    [[0, 750, 512, 270], [[.14, .73, .100], [.29, .60, .135], [.49, .50, .165], [.70, .61, .140], [.86, .73, .098], [.38, .68, .13], [.60, .68, .13]]],
    [[512, 750, 512, 270], [[.14, .74, .098], [.31, .54, .155], [.50, .60, .140], [.67, .52, .150], [.85, .73, .100], [.32, .68, .12], [.50, .68, .13], [.68, .68, .12]]]];
  function bulutDoku() {
    const t = document.createElement('canvas'); t.width = t.height = 1024; const c = t.getContext('2d'), r = MV.rasgele(3); c.lineCap = 'round';
    for (const [[X, Y, W, H], L] of BL) {
      const q0 = W * .11, T = L.map(([x, y, q]) => [X + x * W, Y + y * H, q * W]), hep = (e, dx, dy) => { c.beginPath(); T.forEach(([x, y, q]) => { c.moveTo(x + dx + q + e, y + dy); c.arc(x + dx, y + dy, Math.max(1, q + e), 0, 7); }); };
      c.save(); c.beginPath(); c.rect(X + 2, Y + 2, W - 4, H - 4); c.clip(); hep(5, 0, 0); c.fillStyle = '#8fabdd'; c.fill(); hep(0, 0, 0); c.fillStyle = '#c0d0f5'; c.fill(); hep(0, 0, 0); c.clip();
      const g = c.createLinearGradient(0, Y + H * .3, 0, Y + H); g.addColorStop(0, '#eef4ff'); g.addColorStop(.55, '#dbe6fd'); g.addColorStop(1, '#b4c7f2'); c.fillStyle = g; c.fillRect(X, Y, W, H);
      /* her top kendi ışığını alır: arkadan öne, sol üstten aydınlık */
      hep(-q0 * .10, -q0 * .16, -q0 * .26); c.fillStyle = '#ffffff'; c.fill();
      T.forEach(([x, y, q]) => { if (y > Y + H * .70) return; const a = c.createRadialGradient(x - q * .28, y - q * .34, q * .2, x - q * .1, y - q * .1, q * .98); a.addColorStop(0, '#ffffff'); a.addColorStop(.70, '#ffffff'); a.addColorStop(.86, 'rgba(255,255,255,.75)'); a.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = a; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); });
      T.forEach(([x, y, q], i) => { if (q < W * .095) return; const b = -.25 + r() * .5; c.strokeStyle = 'rgba(150,176,230,.62)'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, q * .80, b, b + 1.0); c.stroke(); c.lineWidth = 3.5; c.strokeStyle = 'rgba(150,176,230,.38)'; c.beginPath(); c.arc(x, y, q * .60, b + .25, b + .9); c.stroke(); });
      if (0) T.forEach(([x, y, q], i) => { const a = c.createRadialGradient(x - q * .30, y - q * .42, q * .15, x, y, q); a.addColorStop(0, '#ffffff'); a.addColorStop(.62, '#fdfeff'); a.addColorStop(.80, 'rgba(236,243,255,.95)'); a.addColorStop(1, 'rgba(206,220,250,0)'); c.fillStyle = a; c.beginPath(); c.arc(x, y, q * 1.0, 0, 7); c.fill();
        c.strokeStyle = 'rgba(158,180,228,.75)'; c.lineWidth = 4.5; const b = .15 + r() * .5; c.beginPath(); c.arc(x, y, q * .84, b, b + .85); c.stroke(); c.lineWidth = 3; c.strokeStyle = 'rgba(158,180,228,.45)'; c.beginPath(); c.arc(x - q * .05, y, q * .62, b + .3, b + .85); c.stroke(); });
      c.restore();
    }
    const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4; return d;
  }
  function bulutlar(LI) {
    const P = [], U = [], F = [], I = []; const r = MV.rasgele(4);
    (LI || [[0, -34, 36, -84, 36], [0, 55, 42, -84, 38], [1, 9, 33, -82, 18], [2, 34, 28, -80, 15], [3, -8, 26, -79, 10], [4, 84, 28, -82, 20], [2, -60, 26, -82, 20], [4, 21, 45, -82, 13], [0, 8, 60, -84, 40], [2, 62, 62, -84, 26], [1, -40, 60, -84, 26], [0, 32, 80, -84, 44], [4, -18, 76, -84, 28], [3, 60, 33, -78, 10]]).forEach(([k, x, y, z, w]) => { const [X, Y, W, H] = BL[k][0], h = w * H / W, n = P.length / 3, f = r() * 6.28; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { P.push(x + (i - .5) * w, y + (j - .5) * h, z); U.push((X + 3 + i * (W - 6)) / 1024, 1 - (Y + 3 + (1 - j) * (H - 6)) / 1024); F.push(f); } I.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('faz', new THREE.Float32BufferAttribute(F, 1)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT, uD: { value: bulutDoku() }, uOrtam: MV.ortam }, vertexShader: 'attribute float faz; varying vec2 vU; uniform float uT; void main(){ vU=uv; vec3 p=position; p.x+=sin(uT*.021+faz)*7.; p.y+=sin(uT*.3+faz)*.25; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: `varying vec2 vU; uniform sampler2D uD; uniform vec3 uOrtam; void main(){ gl_FragColor=texture2D(uD,vU); if(gl_FragColor.a<.01) discard; gl_FragColor.rgb*=uOrtam;
      #include <colorspace_fragment>
      }` }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -30; return o;
  }

  /* ---------- biçimler ---------- */
  const sekil = L => { const s = new THREE.Shape(); L.forEach((n, i) => n.length === 2 ? (i ? s.lineTo(...n) : s.moveTo(...n)) : n.length === 4 ? s.quadraticCurveTo(...n) : s.bezierCurveTo(...n)); return s; };
  const kalip = (s, d, pah = .08, seg = 8) => { const g = new THREE.ExtrudeGeometry(s, { depth: d - pah * 2, bevelEnabled: pah > 0, bevelThickness: pah, bevelSize: pah, bevelOffset: -pah, bevelSegments: 1 + COK, curveSegments: COK ? seg : Math.max(1, Math.floor(seg * .6)) }); g.translate(0, 0, -(d - pah * 2) / 2); return g; };
  const kutu = (w, h, d, pah = .08) => { const a = w / 2, b = h / 2, r = Math.min(pah * 1.6, a * .8, b * .8); return kalip(sekil([[-a + r, -b], [a - r, -b], [a, -b, a, -b + r], [a, b - r], [a, b, a - r, b], [-a + r, b], [-a, b, -a, b - r], [-a, -b + r], [-a, -b, -a + r, -b]]), d, Math.min(pah, d * .4), 3); };
  const torna = (L, n = 24) => new THREE.LatheGeometry(L.map(a => new THREE.Vector2(a[0], a[1])), COK || n < 10 ? n : Math.round(n * .72));
  const boru = (N, r, kes = 7, n = 12) => { const e = new THREE.CatmullRomCurve3(N.map(a => V(...a))), F = e.computeFrenetFrames(n), R = typeof r === 'function' ? r : () => r; return MV.supur(n, kes, t => e.getPoint(t), t => R(t), t => R(t), t => { const i = Math.round(t * n); return { x: F.normals[i], y: F.binormals[i] }; }); };
  const yuva = (r, rx, ry, rz, w = 14, h = 10) => { const g = COK || w < 10 ? new THREE.SphereGeometry(r, w, h) : new THREE.SphereGeometry(r, Math.round(w * .75), Math.round(h * .7)); g.scale(rx || 1, ry || 1, rz || 1); return g; };
  const yildizS = (R, r, n = 5) => { const s = new THREE.Shape(); for (let i = 0; i <= n * 2; i++) { const a = i * PI / n + PI / 2, k = i % 2 ? r : R; i ? s.lineTo(Math.cos(a) * k, Math.sin(a) * k) : s.moveTo(Math.cos(a) * k, Math.sin(a) * k); } return s; };
  const kemerS = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, PI, false); s.lineTo(-w / 2, 0); return s; };

  /* ---------- ağaç: kıvrık gövde, üst üste binen yaprak pullarından yastık taçlar ---------- */
  /* Boyalı yaprak kümeleri (öteki dünyalar da kullanır). MV.yaprakBoya.tac(c, W, r, renk, tur): W×W karenin içine dolgun bir taç çizer.
     renk: {murekkep, koyu, orta, acik, isik, cicek?}. tur: 'agac' | 'cali' | 'top' */
  const YB = MV.yaprakBoya = {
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
  const TAC = [{ tur: 'agac', murekkep: '#1f4a45', koyu: '#2f8250', orta: '#4fae58', acik: '#83d05e', isik: '#c4ec74' }, { tur: 'agac', murekkep: '#7d2f68', koyu: '#cf649f', orta: '#f28fbd', acik: '#ffb9d6', isik: '#ffe2ee', cicek: '#fff4f8' }, { tur: 'genis', murekkep: '#3b5a35', koyu: '#5e9e3f', orta: '#8cc74c', acik: '#bfe364', isik: '#ecf79a' }, { tur: 'genis', murekkep: '#1f4a45', koyu: '#33885a', orta: '#58b662', acik: '#90d868', isik: '#d2f080' }];
  function tacDoku() { const t = document.createElement('canvas'); t.width = t.height = 1024; const c = t.getContext('2d'), r = MV.rasgele(31); TAC.forEach((k, i) => { c.save(); c.translate((i % 2) * 512 + 8, (i >> 1) * 512 + 8); YB.tac(c, 496, r, k, k.tur); c.restore(); }); const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4; return d; }
  let TL = [];
  function agac(Y, x, y, z, ol, r, R, govde, sade, tur) {
    const B = mat(x, y, z, 0, 0, 0, ol), eg = (r() - .5) * .6, d1 = sade ? 5 : 8 + COK * 2;
    Y.ekle(boru([[0, -.2, 0], [.05 + eg * .1, 1, 0], [eg * .5, 2.1, 0], [eg, 3.4, 0]], t => K(.36, .17, t) + .24 * Math.pow(1 - t, 6), d1, sade ? 5 : 9), { id: 8, renk: govde, uv: (a, b, c, u) => [u, b], M: B });
    if (!sade) for (const s of [-1, 1]) { Y.ekle(boru([[eg * .45, 1.9, 0], [eg * .5 + s * .55, 2.5, .1], [eg * .6 + s * 1.15, 3.1, .1]], t => K(.17, .08, t), 6, 6), { id: 8, renk: govde, uv: (a, b, c, u) => [u, b], M: B }); Y.ekle(boru([[s * .16, .25, .1], [s * .42, .04, .2], [s * .72, -.1, .22]], t => K(.17, .05, t), 6, 5), { id: 8, renk: govde, uv: (a, b, c, u) => [u, b], M: B }); }
    TL.push([x + eg * ol, y + 4.05 * ol, z + .45 * ol, tur, 6.3 * ol, r() < .5 ? -1 : 1, 1]);
  }
  function tacAg(doku) {
    TL.sort((a, b) => a[2] - b[2]); const P = [], U = [], S = [], F = [], I = []; for (const [x, y, z, k, w, ay] of TL) { const n = 4, b = P.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / n; P.push(x + (u - .5) * w, y + (v - .5) * w, z + .10 * w * (1 - 4 * (u - .5) * (u - .5))); U.push(((k % 2) * 512 + 3 + (ay > 0 ? u : 1 - u) * 506) / 1024, 1 - ((k >> 1) * 512 + 3 + (1 - v) * 506) / 1024); S.push(.018 * w * v, .010 * w * Math.abs(u - .5)); F.push(x); if (i && j) { const q = b + j * (n + 1) + i; I.push(q - n - 2, q - n - 1, q - 1, q - 1, q - n - 1, q); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('sal', new THREE.Float32BufferAttribute(S, 2)); g.setAttribute('faz', new THREE.Float32BufferAttribute(F, 1)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, uniforms: { uT, uEs, uD: { value: doku }, uOrtam: MV.ortam }, vertexShader: 'attribute vec2 sal; attribute float faz; varying vec2 vU; varying float vS; uniform float uT,uEs; void main(){ vU=uv; vec3 p=position; p.x+=sal.x*(.5+sin(uT*1.2+faz))*uEs+sal.y*sin(uT*2.6+faz+position.y*1.7)*uEs; p.y+=sal.y*sin(uT*2.1+position.x*1.3)*uEs; vS=clamp((-position.z-8.)/75.,0.,.55); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader: `varying vec2 vU; varying float vS; uniform sampler2D uD; uniform vec3 uOrtam; void main(){ vec4 c=texture2D(uD,vU,-.7); if(c.a<.35) discard; c.rgb=mix(c.rgb/max(c.a,.5)*mix(c.a,1.,.0)+0.,${TON.v},vS); gl_FragColor=vec4(c.rgb*uOrtam*${TON.tac || 'vec3(1.)'},smoothstep(.35,.75,c.a));
        #include <colorspace_fragment>
      }` }); const o = new THREE.Mesh(g, m); o.name = 'tac'; o.renderOrder = -11; o.frustumCulled = false; TL = []; return o;
  }
  const K2 = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

  /* ---------- otlar ve çiçekler: 16 elle boyanmış resim (tek doku), rüzgârda eğilen levhalar; arkadan öne sıralı tek ağ ---------- */
  const HU = 1.6; // bir resmin dünyadaki eni
  function bitkiDoku() {
    const t = document.createElement('canvas'); t.width = t.height = 1024; const c = t.getContext('2d'), r = MV.rasgele(21); c.lineJoin = c.lineCap = 'round'; const MK = '#3a1c52', IN = 5.2;
    const gec = (y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    /* yol önce mürekkeple çizilir, sonra boyanır; `ic` boyanın içine kırpılıp çalışır */
    const sekil2 = (yol, dolgu, ic, en = IN, mu = MK) => { c.beginPath(); yol(); c.strokeStyle = mu; c.lineWidth = en * 2; c.stroke(); c.fillStyle = dolgu; c.fill(); if (ic) { c.save(); c.clip(); ic(); c.restore(); } };
    const yaprak = (x, y, L, w, a, k1, k2, kiv = .35) => { const X = q => x + Math.sin(a + kiv * a * q) * L * q, Y = q => y - Math.cos(a + kiv * a * q) * L * q, px = Math.cos(a), py = Math.sin(a), yol = () => { c.moveTo(x - w * .6, y); c.quadraticCurveTo(X(.45) - px * w * 1.25, Y(.45) - py * w * 1.25, X(1), Y(1)); c.quadraticCurveTo(X(.5) + px * w * 1.05, Y(.5) + py * w * 1.05, x + w * .6, y); c.closePath(); };
      c.save(); sekil2(yol, gec(y - L, y, k1, k2), () => { c.fillStyle = 'rgba(255,255,190,.34)'; c.beginPath(); c.moveTo(x - w * .6, y); c.quadraticCurveTo(X(.45) - px * w * 1.25, Y(.45) - py * w * 1.25, X(1), Y(1)); c.quadraticCurveTo(X(.5) - px * w * .1, Y(.5) - py * w * .1, x, y); c.fill(); }, 4.2, '#235440'); c.restore(); };
    const G = [['#a8e05c', '#3f9a48'], ['#c4ec6c', '#56ad4a'], ['#7fcf52', '#2f8748']];
    const sap = (x0, y0, x1, y1, k = 5) => { const yol = () => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + (x1 - x0) * .2, (y0 + y1) / 2, x1, y1); }; yol(); c.strokeStyle = '#235440'; c.lineWidth = k + 8; c.stroke(); yol(); c.strokeStyle = '#4fa848'; c.lineWidth = k; c.stroke(); c.save(); c.translate(-k * .22, 0); yol(); c.strokeStyle = '#9bdc62'; c.lineWidth = k * .4; c.stroke(); c.restore(); };
    const papatya = (x, y, R, a, b, n = 11, eg = .82) => { c.save(); c.translate(x, y); c.scale(1, eg); const ta = i => { const q = i / n * 2 * PI + .2, X = Math.cos(q), Y = Math.sin(q), l = R * (.94 + .12 * ((i * 7) % 3) / 2); return () => { c.moveTo(X * R * .2, Y * R * .2); c.bezierCurveTo((X * .7 - Y * .36) * l, (Y * .7 + X * .36) * l, (X * 1.05 - Y * .22) * l, (Y * 1.05 + X * .22) * l, X * l, Y * l); c.bezierCurveTo((X * 1.05 + Y * .22) * l, (Y * 1.05 - X * .22) * l, (X * .7 + Y * .36) * l, (Y * .7 - X * .36) * l, X * R * .2, Y * R * .2); }; };
      for (const m of [1, 0]) for (let i = 0; i < n; i++) if (i % 2 === m) sekil2(ta(i), (() => { const g = c.createRadialGradient(0, 0, R * .2, 0, 0, R); g.addColorStop(0, b); g.addColorStop(.55, a); g.addColorStop(1, a); return g; })(), () => { const q = i / n * 2 * PI + .2; c.strokeStyle = b; c.lineWidth = 2.6; c.beginPath(); c.moveTo(Math.cos(q) * R * .4, Math.sin(q) * R * .4); c.lineTo(Math.cos(q) * R * .76, Math.sin(q) * R * .76); c.stroke(); }, IN * .72);
      sekil2(() => c.arc(0, 0, R * .36, 0, 7), '#ffc437', () => { c.fillStyle = '#f0973a'; c.beginPath(); c.arc(R * .10, R * .14, R * .34, 0, 7); c.fill(); c.fillStyle = '#ffce46'; c.beginPath(); c.arc(-R * .04, -R * .05, R * .30, 0, 7); c.fill(); c.fillStyle = '#fff0a6'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(Math.cos(i * 2.4) * R * .055 * i * .8 - R * .06, Math.sin(i * 2.4) * R * .055 * i * .8 - R * .08, R * .035, 0, 7); c.fill(); } }, IN * .72); c.restore(); };
    const lale = (x, y, R, a, b, k, eg = 0) => { c.save(); c.translate(x, y); c.rotate(eg); const yan = s => () => { c.moveTo(0, R * .9); c.bezierCurveTo(s * R * 1.05, R * .85, s * R * .98, -R * .15, s * R * .74, -R * 1.02); c.bezierCurveTo(s * R * .3, -R * .7, 0, -R * .3, 0, R * .9); };
      sekil2(() => { c.moveTo(-R * .5, 0); c.quadraticCurveTo(-R * .45, -R * .8, -R * .22, -R * 1.08); c.quadraticCurveTo(0, -R * .8, R * .22, -R * 1.08); c.quadraticCurveTo(R * .45, -R * .8, R * .5, 0); c.closePath(); }, k); sekil2(yan(1), gec(-R, R, b, k)); sekil2(yan(-1), gec(-R, R, a, b), () => { c.fillStyle = 'rgba(255,255,255,.42)'; c.beginPath(); c.ellipse(-R * .56, -R * .1, R * .10, R * .42, .12, 0, 7); c.fill(); });
      sekil2(() => { c.moveTo(0, R * .95); c.bezierCurveTo(-R * .82, R * .5, -R * .5, -R * .4, 0, -R * .84); c.bezierCurveTo(R * .5, -R * .4, R * .82, R * .5, 0, R * .95); }, gec(-R * .8, R, a, b), () => { c.strokeStyle = k; c.lineWidth = 2.6; for (const s of [-.2, 0, .2]) { c.beginPath(); c.moveTo(s * R * .5, R * .7); c.quadraticCurveTo(s * R * 1.4, 0, s * R * .7, -R * .4); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.40)'; c.beginPath(); c.ellipse(-R * .22, -R * .05, R * .07, R * .3, .15, 0, 7); c.fill(); }); c.restore(); };
    const cik = (x, y, R, a, b, q) => { c.save(); c.translate(x, y); c.rotate(q); const yol = () => { for (let i = 0; i < 5; i++) { const w = i / 5 * 2 * PI; c.moveTo(0, 0); c.ellipse(Math.cos(w) * R * .52, Math.sin(w) * R * .52, R * .52, R * .40, w, 0, 7); } }; c.beginPath(); yol(); c.strokeStyle = MK; c.lineWidth = IN * 1.5; c.stroke(); for (let i = 0; i < 5; i++) { const w = i / 5 * 2 * PI; c.beginPath(); c.ellipse(Math.cos(w) * R * .52, Math.sin(w) * R * .52, R * .52, R * .40, w, 0, 7); c.fillStyle = Math.sin(w + q) > .2 ? b : a; c.fill(); c.strokeStyle = 'rgba(43,21,64,.28)'; c.lineWidth = 2; c.stroke(); } c.fillStyle = '#fff3b0'; c.beginPath(); c.arc(0, 0, R * .22, 0, 7); c.fill(); c.restore(); };
    /* basamak (acı bakla): sarmal dizilmiş minik çiçekler, üstte tomurcuk */
    const bakla = (x, y0, y1, a, b, k) => { for (let j = 9; j >= 0; j--) { const q = j / 9, y = y0 + (y1 - y0) * q, w = 25 * (1 - q * .80) + 3; if (q > .82) { sekil2(() => c.ellipse(x + (j % 2 ? 2 : -2), y, 6, 8, 0, 0, 7), k, null, 4); continue; } for (const s of (j % 2 ? [-1, 1, 0] : [-.62, .62])) cik(x + s * w, y + Math.abs(s) * 6, 13 * (1 - q * .38), a, b, s * .7 + j); } };
    const hucre = (i, f) => { c.save(); c.translate((i % 4) * 256, Math.floor(i / 4) * 256); c.beginPath(); c.rect(2, 2, 252, 252); c.clip(); const g = c.createRadialGradient(128, 0, 4, 128, 0, 74); g.addColorStop(0, 'rgba(34,96,62,.55)'); g.addColorStop(1, 'rgba(34,96,62,0)'); c.save(); c.translate(0, 238); c.scale(1, .17); c.fillStyle = g; c.fillRect(20, -90, 216, 180); c.restore(); f(); c.restore(); };
    const ot = (L, dx = 0) => L.forEach(([x, l, w, a, k]) => yaprak(128 + dx + x, 238, l, w, a, G[k][0], G[k][1]));
    hucre(0, () => ot([[-20, 96, 9, -.62, 2], [22, 104, 9, .60, 2], [-8, 142, 10, -.24, 0], [12, 132, 10, .30, 0], [2, 112, 10, .04, 1], [-26, 60, 8, -.9, 0], [28, 58, 8, .95, 1]]));
    hucre(1, () => ot([[-34, 74, 10, -.7, 0], [-14, 98, 11, -.3, 2], [30, 80, 10, .72, 0], [12, 92, 11, .26, 2], [-2, 74, 11, -.04, 1], [-22, 48, 9, -.75, 1], [20, 46, 9, .62, 1]]));
    hucre(2, () => { for (const [x, y, q] of [[104, 66, -.2], [150, 50, .15], [172, 92, .4]]) { sap(128, 236, x, y + 20, 3); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) sekil2(() => c.ellipse(x + s * 6 + q * i * -4, y + i * 9, 5, 8, s * -.5, 0, 7), i < 3 ? '#fff0ba' : '#eccb74', null, 3.6); } ot([[-20, 90, 9, -.6, 2], [20, 86, 9, .66, 0], [-6, 108, 9, -.2, 0], [8, 84, 9, .18, 1]]); });
    hucre(3, () => { for (const [x, y, R, k] of [[78, 206, 30, 0], [176, 208, 30, 0], [104, 176, 32, 1], [152, 178, 32, 1], [128, 206, 34, 2]]) for (let i = 0; i < 6; i++) { const q = i / 6 * 2 * PI + k; yaprak(x + Math.cos(q) * 5, y + Math.sin(q) * 5, R, 9, q, ['#7ecb52', '#93d858', '#b4e66a'][k], ['#2f8748', '#429a48', '#58ae4a'][k], 0); } cik(104, 160, 13, '#fff', '#ffe3ef', 0); cik(154, 168, 12, '#fff', '#ffe3ef', 1); cik(128, 196, 13, '#fff', '#ffe3ef', 2); });
    const alt = () => ot([[-16, 74, 9, -.72, 2], [16, 78, 9, .70, 0], [2, 56, 9, .1, 1]]);
    hucre(4, () => { sap(126, 236, 98, 78); sap(130, 236, 174, 120); alt(); papatya(174, 116, 35, '#ffffff', '#dfe2fa'); papatya(96, 72, 44, '#ffffff', '#dfe2fa', 12); });
    hucre(5, () => { sap(126, 236, 158, 74); sap(130, 236, 78, 128); alt(); papatya(78, 124, 33, '#ffd3e6', '#ff9cc6'); papatya(160, 68, 42, '#ffd9ea', '#ff9cc6', 12); });
    hucre(6, () => { sap(126, 236, 104, 104, 6); sap(130, 236, 178, 138, 5); ot([[-18, 118, 13, -.52, 2], [22, 112, 13, .56, 0]]); lale(182, 112, 29, '#ff9a8a', '#f2606c', '#c93c62', .16); lale(100, 72, 37, '#ff9f8c', '#f5626c', '#c93c62', -.10); });
    hucre(7, () => { sap(126, 236, 152, 92, 6); sap(130, 236, 80, 140, 5); ot([[-20, 104, 13, -.60, 0], [18, 120, 13, .50, 2]]); lale(76, 114, 28, '#ffe07a', '#ffb13e', '#e07a38', -.18); lale(155, 62, 37, '#ffe07a', '#ffb13e', '#e07a38', .10); });
    hucre(8, () => { sap(126, 236, 124, 96, 6); ot([[-18, 122, 14, -.44, 0], [20, 100, 13, .62, 2]]); lale(124, 64, 39, '#ffc6e2', '#ff86ba', '#d4558e', .04); });
    hucre(9, () => { sap(128, 236, 92, 120, 5); sap(130, 236, 162, 90, 5); alt(); bakla(90, 176, 84, '#c9b0ff', '#9470ec', '#7a55d2'); bakla(163, 168, 30, '#c9b0ff', '#9470ec', '#7a55d2'); });
    hucre(10, () => { sap(130, 236, 118, 90, 5); ot([[-18, 92, 10, -.66, 2], [18, 86, 10, .7, 0]]); bakla(120, 182, 30, '#a8d8ff', '#5f9ff0', '#4478d2'); });
    hucre(11, () => { for (const [x, y, R] of [[70, 118, 21], [186, 126, 20], [104, 72, 24], [156, 80, 23], [130, 130, 24]]) { sap(128, 236, x, y, 3.5); cik(x, y, R, '#ffe768', '#ffc53a', x); } alt(); });
    hucre(12, () => { const gel = (x, y, R, q) => { c.save(); c.translate(x, y); c.rotate(q); for (const [ax, ay, w, h, k1, k2] of [[0, -.30, 1, .72, '#ff8a6a', '#e4505a'], [-.42, .05, .72, .66, '#ff9474', '#ef5c5c'], [.42, .05, .72, .66, '#fb7862', '#dc4a58'], [0, .30, .92, .58, '#ffa684', '#f2645e']]) sekil2(() => c.ellipse(ax * R, ay * R, w * R, h * R, 0, 0, 7), gec((ay - h) * R, (ay + h) * R, k1, k2), null, 5); c.fillStyle = '#5a2a5e'; c.beginPath(); c.ellipse(0, -R * .02, R * .26, R * .2, 0, 0, 7); c.fill(); c.fillStyle = '#ffe08a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(Math.cos(i * .7) * R * .36, Math.sin(i * .7) * R * .28, 2.6, 0, 7); c.fill(); } c.restore(); }; sap(126, 236, 96, 84, 4); sap(130, 236, 172, 118, 4); alt(); gel(174, 112, 30, .2); gel(94, 76, 38, -.12); });
    hucre(13, () => { for (const [x, y, R, a, b] of [[62, 206, 17, '#fff', '#dfe2fa'], [104, 192, 19, '#fff', '#dfe2fa'], [150, 206, 18, '#fff', '#dfe2fa'], [192, 194, 16, '#ffd9ea', '#ff9cc6'], [126, 222, 15, '#ffd9ea', '#ff9cc6']]) { yaprak(x - 6, y + 22, 26, 7, -.9, G[1][0], G[1][1]); yaprak(x + 6, y + 22, 26, 7, .9, G[0][0], G[0][1]); papatya(x, y, R, a, b, 8, .7); } });
    hucre(14, () => ot([[-40, 40, 8, -.6, 1], [-22, 54, 8, -.25, 0], [-4, 44, 8, .2, 1], [16, 56, 8, .2, 0], [34, 42, 8, .55, 1]]));
    hucre(15, () => { const puf = (x, y, R) => { const g = c.createRadialGradient(x - R * .3, y - R * .3, 2, x, y, R); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dbe6fb'); c.beginPath(); for (let i = 0; i < 16; i++) { const q = i / 16 * 2 * PI; c.moveTo(x + Math.cos(q) * R * .88 + R * .17, y + Math.sin(q) * R * .88); c.arc(x + Math.cos(q) * R * .88, y + Math.sin(q) * R * .88, R * .17, 0, 7); } c.strokeStyle = MK; c.lineWidth = IN * 1.6; c.stroke(); c.fillStyle = '#f1f5ff'; c.fill(); c.beginPath(); c.arc(x, y, R * .95, 0, 7); c.fillStyle = g; c.fill(); c.strokeStyle = '#a9bde6'; c.lineWidth = 2; for (let i = 0; i < 18; i++) { const q = i / 18 * 2 * PI, l = R * (i % 2 ? .82 : .62); c.beginPath(); c.moveTo(x + Math.cos(q) * R * .2, y + Math.sin(q) * R * .2); c.lineTo(x + Math.cos(q) * l, y + Math.sin(q) * l); c.stroke(); c.beginPath(); c.arc(x + Math.cos(q) * l, y + Math.sin(q) * l, 3, 0, 7); c.stroke(); } c.fillStyle = '#c79a5e'; c.beginPath(); c.arc(x, y, R * .18, 0, 7); c.fill(); }; sap(126, 236, 98, 82, 4); sap(130, 236, 172, 130, 4); alt(); puf(174, 118, 25); puf(96, 74, 33); });
    const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4; return d;
  }
  /* L: [x, y, z, resim, boy, ayna(±1), ton] arkadan öne sıralanır */
  function bitkiAg(L, doku, sira) {
    L.sort((a, b) => a[2] - b[2]); const P = [], U = [], S = [], T = [], I = [], KK = [];
    for (const [x, y, z, k, s, ay, to, fz] of L) { const w = HU * s, b = P.length / 3; for (let j = 0; j < 8; j++) KK.push(x, y, fz ?? -1); for (let j = 0; j < 4; j++) { const q = j / 3; for (const i of [0, 1]) { P.push(x + (i - .5) * w, y + (q - .07) * w, z); const u = ay > 0 ? i : 1 - i; U.push(((k % 4) * 256 + 3 + u * 250) / 1024, 1 - (Math.floor(k / 4) * 256 + 3 + (1 - q) * 250) / 1024); S.push(Math.max(0, q - .07) ** 1.6 * .30 * w); T.push(to); } if (j) { const a = b + j * 2 - 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('sal', new THREE.Float32BufferAttribute(S, 1)); g.setAttribute('ton', new THREE.Float32BufferAttribute(T, 1)); g.setAttribute('kok', new THREE.Float32BufferAttribute(KK, 3)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT, uEs, uAc, uD: { value: doku }, uOrtam: MV.ortam }, vertexShader: `uniform float uAc; attribute vec3 kok; attribute float sal,ton; varying vec2 vU; varying float vT,vS; uniform float uT,uEs; void main(){ vec3 transformed=position; ${RUZ.replace('#include <begin_vertex>', '')} if(kok.z>=0.){ float q=clamp((uAc-kok.z)*14.,0.,1.); q=q*q*(3.-2.*q)+sin(q*3.1416)*.22*q; transformed.xy=kok.xy+(transformed.xy-kok.xy)*q; } vU=uv; vT=ton; vS=clamp((-position.z-3.)/46.,0.,.42); gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.); }`,
      fragmentShader: `varying vec2 vU; varying float vT,vS; uniform sampler2D uD; uniform vec3 uOrtam; void main(){ vec4 c=texture2D(uD,vU,-.6); if(c.a<.02) discard; c.rgb*=vT*${TON.ot || 'vec3(1.)'}; c.rgb=mix(c.rgb,${TON.bit || 'vec3(.50,.78,.62)'},vS); gl_FragColor=vec4(c.rgb*uOrtam,c.a);
        #include <colorspace_fragment>
      }` }); const o = new THREE.Mesh(g, m); o.name = 'bitki'; o.renderOrder = sira; o.frustumCulled = false; return o;
  }

  /* ---------- canlılar ---------- */
  const ORDEK = `#include <begin_vertex>
    { float f=instanceMatrix[3].x*3.2, a=abs(sal)>1.5?0.:1.; if(abs(sal)>.5&&abs(sal)<1.5){ float q=fract(f/6.2832+(sal>0.?0.:.5)); float yo=q<.5?1.-4.*q:-1.+4.*(q-.5); transformed.x+=yo*.245*a; transformed.y+=q<.5?0.:sin((q-.5)*6.2832)*.13; } }`; // ayak basarken yerde sabit kalır
  function ordekGeo() {
    const Y = Yigin(4.5), S = '#fff3cf', y = (g, o) => Y.ekle(g, o);
    y(MV.supur(COK ? 14 : 10, COK ? 12 : 9, t => V(K(-.72, .52, t), .52 + .20 * Math.pow(1 - t, 3) + .04 * t, 0), t => .03 + .37 * Math.pow(Math.sin(PI * Math.min(.94, .05 + t * .9)), .75), t => .03 + .34 * Math.pow(Math.sin(PI * Math.min(.94, .05 + t * .9)), .75), () => ({ x: V(0, 1, 0), y: V(0, 0, 1) })), { id: 12, renk: S });
    y(boru([[.30, .62, 0], [.46, .86, 0], [.44, 1.10, 0]], t => K(.22, .17, t), 10, 6), { id: 0, renk: S }); y(yuva(.29, 1.03, .95, .95, 16, 12), { id: 0, renk: S, M: mat(.48, 1.27, 0) });
    y(MV.supur(8, 10, t => V(.70 + t * .27, 1.21 - .02 * t, 0), t => K(.09, .045, t), t => .13 + .05 * Math.sin(t * PI) - .04 * t, () => ({ x: V(0, 1, 0), y: V(0, 0, 1) })), { id: 11, renk: '#ff9d3c' });
    for (const s of [-1, 1]) { y(MV.supur(9, 8, t => V(K(.26, -.52, t), .60 + .08 * t, s * (.33 - .05 * t)), t => .02 + .19 * Math.pow(Math.sin(PI * Math.min(.95, .1 + t * .86)), .7), t => .05, () => ({ x: V(0, 1, 0), y: V(0, 0, 1) })), { id: 12, renk: '#ffd88a' }); y(yuva(.085, .9, 1.2, .5, 12, 9), { id: 11, renk: '#33204d', M: mat(.60, 1.34, s * .235, 0, s * .5), kalin: 0 }); y(yuva(.032, 1, 1, .6, 7, 5), { id: 10, renk: '#ffffff', M: mat(.605, 1.385, s * .285), kalin: 0 });
      y(boru([[.02, .30, s * .15], [.03, .05, s * .16]], .035, 6, 3), { id: 0, renk: '#ff9d3c', sal: s }); y(kalip(sekil([[-.08, -.05], [.20, -.14], [.17, -.04], [.25, 0], [.17, .04], [.20, .14], [-.08, .05]]), .06, .015, 3), { id: 0, renk: '#ff9d3c', sal: s, M: mat(.03, .035, s * .16, -PI / 2) }); }
    y(boru([[.40, 1.50, 0], [.34, 1.62, 0], [.24, 1.66, 0]], t => K(.05, .02, t), 6, 5), { id: 0, renk: S }); return Y.bit();
  }
  function balonGeo() {
    const Y = Yigin(9), n = 44; Y.ekle(torna([[.55, -2.9], [.75, -2.6], [1.7, -1.3], [2.45, .1], [2.7, 1.2], [2.45, 2.35], [1.7, 3.2], [.8, 3.62], [0, 3.7]], n), { id: 6, renk: '#ff8f7a', uv: (x, y, z, u) => [u * 14, y] }); Y.ekle(torna([[2.74, .8], [2.78, 1.2], [2.70, 1.6]], n), { id: 0, renk: '#ffd05a', kalin: 5 });
    Y.ekle(torna([[0, -4.9], [.5, -4.9], [.62, -4.1], [.7, -4.05], [.62, -3.95], [0, -4.0]], 14), { id: 2, renk: '#d79a5c', uv: (x, y, z, u) => [u * 12, y] }); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .6; Y.ekle(boru([[Math.cos(a) * .55, -4.05, Math.sin(a) * .55], [Math.cos(a) * .58, -2.8, Math.sin(a) * .58]], .03, 5, 2), { id: 0, renk: '#8a6a9a', kalin: 3 }); } return Y.bit();
  }
  /* minik mavi kuşlar: çatıda, fıçıda, taşta, çitte oturur; sekip başka yere uçar. ucs (örnek başına): 0 kanat kapalı, 1 uçuyor */
  const KUS = `#include <begin_vertex>
    { if(abs(sal)>.5){ float l=abs(transformed.z)-.12, y=sign(transformed.z), a=mix(-1.32,.15+sin(uT*21.+instanceMatrix[3].x)*.95,ucs); if(l>0.){ transformed.x-=l*mix(.88,.12,ucs); transformed.y+=sin(a)*l*mix(.42,1.,ucs); transformed.z=y*(.12+cos(a)*l+(1.-ucs)*.10); } } }`;
  function kusGeo() {
    const Y = Yigin(4.5), M1 = '#74bdf7', y = (g, o) => Y.ekle(g, o);
    y(MV.supur(9, 10, t => V(K(-.34, .30, t), .30 + .16 * t * t, 0), t => .02 + .235 * Math.pow(Math.sin(PI * Math.min(.96, .04 + t * .84)), .8), t => .02 + .22 * Math.pow(Math.sin(PI * Math.min(.96, .04 + t * .84)), .8), () => ({ x: V(0, 1, 0), y: V(0, 0, 1) })), { id: 12, renk: '#fff0d2', renk2: M1 }); y(yuva(.215, 1.02, 1, 1, 14, 10), { id: 0, renk: M1, M: mat(.24, .60, 0) }); y(yuva(.13, .7, .9, 1.1, 10, 8), { id: 0, renk: '#fff0d2', M: mat(.36, .54, 0), kalin: 0 });
    y(MV.supur(4, 6, t => V(.42 + t * .16, .60 - t * .02, 0), t => K(.055, .006, t), t => K(.06, .006, t), () => ({ x: V(0, 1, 0), y: V(0, 0, 1) })), { id: 11, renk: '#ffa23c', kalin: 3.5 });
    y(kalip(sekil([[0, -.07], [-.36, -.13], [-.30, 0], [-.36, .13], [0, .07]]), .05, .015, 3), { id: 7, renk: '#4b93e0', uv: (a, b) => [b * 6, -a * 2.4], M: mat(-.24, .31, 0, PI / 2, 0, 0) }); y(boru([[.20, .79, 0], [.14, .90, 0], [.05, .93, 0]], t => K(.035, .012, t), 5, 4), { id: 0, renk: M1, kalin: 3.5 });
    for (const s of [-1, 1]) { y(yuva(.058, .9, 1.15, .5, 10, 8), { id: 11, renk: '#33204d', M: mat(.345, .645, s * .165, 0, s * .6), kalin: 0 }); y(yuva(.022, 1, 1, .6, 7, 5), { id: 10, renk: '#ffffff', M: mat(.352, .672, s * .196), kalin: 0 }); y(boru([[.02, .14, s * .07], [.05, 0, s * .08]], .018, 5, 2), { id: 0, renk: '#ffa23c', kalin: 3 });
      const g = kalip(sekil([[.17, 0], [.20, .34, -.02, .62], [-.10, .56, -.10, .48], [-.20, .46, -.17, .34], [-.25, .26, -.17, 0]]), .045, .014, 6); y(g, { id: 7, renk: '#4b93e0', uv: (a, b) => [a * 5, b * 1.5], sal: s, M: s > 0 ? mat(0, .40, .10, PI / 2) : carp(mat(0, .40, -.10, PI / 2), mat(0, 0, 0, 0, 0, 0, 1, -1, 1)) }); }
    return Y.bit();
  }
  function kusKur(e, TU) { // TU: [[tünekler], ...] kuş başına
    const g = kusGeo(), n = TU.length; D.ucs = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); D.ucs.setUsage(THREE.DynamicDrawUsage); g.setAttribute('ucs', D.ucs); const o = { hareket: KUS, vbas: '\nattribute float ucs;' };
    D.kus = new THREE.InstancedMesh(g, boyaM(o), n); const k = new THREE.InstancedMesh(MV.sadeGeo(g, .4), cizgiM(4.5, o), n); k.instanceMatrix = D.kus.instanceMatrix; D.kus.instanceMatrix.setUsage(THREE.DynamicDrawUsage); D.kus.frustumCulled = k.frustumCulled = false; e(D.kus); e(k);
    D.K = TU.map((T, i) => ({ T, i: 0, a: T[0], b: T[0], q: 1, sure: 1, bek: 3 + i * 2.6, yon: 1, hy: 1, sek: 9, no: i, say: i }));
  }
  function kusYur(dt, t) {
    for (const k of D.K) {
      if (k.q < 1) { k.q = Math.min(1, k.q + dt / k.sure); if (k.q >= 1) { k.bek = 4.5 + 3.5 * Math.abs(Math.sin(++k.say * 2.3)); k.sek = 0; } }
      else if ((k.bek -= dt) <= 0) { k.i = (k.i + 1) % k.T.length; k.a = k.b; k.b = k.T[k.i]; k.q = 0; k.sure = 1.1 + Math.abs(k.a.x - k.b.x) * .13; k.hy = k.b.x > k.a.x ? 1 : -1; }
      k.sek += dt; k.yon += (k.hy - k.yon) * (1 - Math.exp(-9 * dt)); const q = k.q * k.q * (3 - 2 * k.q), ha = k.q < 1 ? 1 : 0, u = D.ucs.array; u[k.no] += ((k.q > .93 ? 0 : ha) - u[k.no]) * (1 - Math.exp(-16 * dt));
      const s3 = t * .55 + k.no * 2, bakis = ha ? 0 : .55 * Math.sign(Math.sin(s3)) * yum(.2, .5, Math.abs(Math.sin(s3))), hop = ha ? 0 : Math.max(0, Math.sin(k.sek * 9)) * (k.sek < 1.05 ? .10 : 0) + (Math.sin(t * .8 + k.no * 3) > .93 ? Math.abs(Math.sin(t * 9)) * .09 : 0), nef = ha ? 0 : .025 * Math.sin(t * 3.1 + k.no);
      _p.set(K(k.a.x, k.b.x, q), K(k.a.y, k.b.y, q) + Math.sin(PI * q) * (ha ? 1.7 : 0) + hop, K(k.a.z, k.b.z, q)); _e.set(0, (1 - k.yon) * PI / 2 - .35 * k.yon + bakis, ha ? .45 * Math.cos(PI * q) : .06 * Math.sin(t * 2.3 + k.no)); _q.setFromEuler(_e); _s.set(1.15 * (1 - nef), 1.15 * (1 + nef), 1.15); _m.compose(_p, _q, _s); D.kus.setMatrixAt(k.no, _m);
    } D.kus.instanceMatrix.needsUpdate = true; D.ucs.needsUpdate = true;
  }
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  /* uçuşan karahindiba tüyleri ve taç yaprakları */
  function ucusan() {
    const n = 34, P = [], A = [], I = [], r = MV.rasgele(9); for (let i = 0; i < n; i++) { const a = [r(), r(), r(), i % 3 ? 1 : 0], b = P.length / 3; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { P.push(x, y, 0); A.push(...a); } I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT, uOrtam: MV.ortam }, vertexShader: `attribute vec4 a; varying vec2 vU; varying vec4 vA; uniform float uT; void main(){ vU=position.xy; vA=a; float h=.9+.7*a.x, x=mod(a.x*62.+uT*h*1.3,62.)-14., y=.9+a.y*11.+sin(uT*.7+a.z*20.)*.9, z=-9.+a.z*7.; float q=uT*(.5+a.y)+a.z*9.; q=a.w>.5?q:.35*sin(q); vec2 k=position.xy*(a.w>.5?vec2(.15,.15*(.45+.55*abs(sin(q*1.3)))):vec2(.30)); k=mat2(cos(q),sin(q),-sin(q),cos(q))*k; gl_Position=projectionMatrix*modelViewMatrix*vec4(vec3(x,y,z)+vec3(k,0.),1.); }`,
      fragmentShader: `varying vec2 vU; varying vec4 vA; uniform vec3 uOrtam; ${MV.GLSL} void main(){ vec2 q=vU; vec3 c; float a; if(vA.w>.5){ float e=length(q*vec2(1.,1.+.35*q.x))-.72; vec3 t=vA.y<.5?R(255.,170.,204.):R(255.,240.,250.); c=mix(R(150.,84.,140.),mix(t*.86,t,ks(0.,q.y+q.x*.4)),1.-ks(-.20,e)); a=1.-ks(0.,e); }
        else { float an=atan(q.x,q.y-.05), r=length(q-vec2(0.,.05)); float s=1.-ks(.30,abs(fract(an*1.91+.5)-.5)*r*2.4+.10); a=step(-1.25,an)*step(an,1.25)*(1.-ks(.92,r))*max(s*.85,ks(.80,r)*.9)+(1.-ks(.05,abs(q.x)))*step(q.y,.05)*step(-.75,q.y); float to=1.-ks(.0,length((q+vec2(0.,.8))*vec2(1.5,1.))-.17); c=mix(vec3(1.),R(140.,96.,90.),to); a=clamp(max(a,to),0.,1.); }
        gl_FragColor=vec4(c*uOrtam,a*.95); if(a<.01) discard;
        #include <colorspace_fragment>
      }` }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 3; return o;
  }
  /* ---------- perspektif: göz (0, GY, GZ). ekr: dünya → z=0 düzleminde görünen yer; dun: görünen yer + derinlik → dünya ---------- */
  const GY = 3.49, GZ = 22.39, ekr = (x, y, z) => { const f = GZ / (GZ - z); return { x: x * f, y: GY + (y - GY) * f }; }, dunX = (X, z) => X * (GZ - z) / GZ, dunY = (Y, z) => GY + (Y - GY) * (GZ - z) / GZ;

  /* ---------- yer haritası: R gölge, G toprak yol, B su. x -28..28, z -28..12 ---------- */
  const HX = -28, HW = 56, HZ = -28, HD = 40;
  function yerHaritasi(golge, yollar, sular) {
    const t = document.createElement('canvas'); t.width = 1024; t.height = 512; const c = t.getContext('2d'), X = x => (x - HX) / HW * 1024, Z = z => (z - HZ) / HD * 512; c.fillStyle = '#000'; c.fillRect(0, 0, 1024, 512); c.globalCompositeOperation = 'lighter'; c.lineCap = c.lineJoin = 'round';
    c.filter = 'blur(5px)'; c.strokeStyle = c.fillStyle = '#0f0'; (yollar || []).forEach(([w, L]) => { c.lineWidth = w / HW * 1024; c.beginPath(); c.moveTo(X(L[0][0]), Z(L[0][1])); for (let i = 1; i < L.length - 1; i++) c.quadraticCurveTo(X(L[i][0]), Z(L[i][1]), X((L[i][0] + L[i + 1][0]) / 2), Z((L[i][1] + L[i + 1][1]) / 2)); const s = L[L.length - 1]; c.lineTo(X(s[0]), Z(s[1])); c.stroke(); });
    c.fillStyle = '#00f'; (sular || []).forEach(f => f(c, X, Z)); c.filter = 'blur(2.5px)'; c.fillStyle = '#f00'; golge.forEach(([x, z, r, r2, uz]) => { c.beginPath(); c.ellipse(X(x + (uz || 0) * .75), Z(z - (uz || 0) * .28), r / HW * 1024, (r2 || r * .6) / HD * 512, 0, 0, 7); c.fill(); });
    const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.NoColorSpace; d.flipY = false; d.anisotropy = 4; D.dokular.push(d); return d;
  }
  /* çim: Pırıl çayırının fırça lekeleri; `ek`: sona eklenen desen (h: harita, q: x,z) */
  function zeminMat(harita, o = {}) {
    const m = MV.boya({ isl: 0, yum: .12, u: Object.assign({ uH: { value: harita } }, o.u), bas: 'varying vec3 vW;' + (o.bas || ''), desen: `
      vec2 q=vW.xz; vec4 h=texture2D(uH,(q-vec2(${HX}.,${HZ}.))/vec2(${HW}.,${HD}.)); h*=step(abs(q.x),27.5)*step(abs(q.y+8.),19.8);
      float uz=clamp((-q.y-2.)/24.,0.,1.); vec2 k=q*vec2(.22,.55); float a=gr(k+gr(k*2.7)*.7), b=gr(k*2.3+7.);
      c=mix(R(140.,210.,84.),R(178.,232.,114.),clamp(uz*2.4,0.,1.));
      c=mix(c,R(118.,196.,78.),ks(.54,a)*.85); c=mix(c,R(196.,236.,112.),ks(.62,1.-a)*.75);
      c=mix(c,R(100.,180.,76.),ks(.70,a*.6+b*.4)*.7);
      { vec2 t=q*vec2(2.1,3.2), i=floor(t), f=fract(t)-.5; float r=hs(i); f-=vec2(hs(i+3.)-.5,hs(i+5.)-.5)*.5; float w=.10*(1.-f.y*2.6); float ot=step(.72,r)*(1.-ks(.028,abs(abs(f.x)-w*.9)))*step(abs(f.y),.16); c=mix(c,R(78.,158.,70.),ot*.75*(1.-h.g)*(1.-uz*.6)); }
      float y=h.g+(gr(q*vec2(1.3,2.6))-.5)*.30, yo=ks(.42,y); vec3 to=mix(R(246.,214.,150.),R(232.,190.,122.),ks(.55,gr(q*vec2(.8,2.2)+3.)));
      { vec2 t=q*vec2(1.5,2.6), i=floor(t), f=fract(t)-.5-vec2(hs(i)-.5,hs(i+2.)-.5)*.4; float r=.10+.12*hs(i+8.), e=length(f)-r, v=step(.70,hs(i+4.)); to=mix(to,R(255.,236.,196.),v*(1.-ks(0.,e))); to=mix(to,R(176.,126.,92.),v*(1.-ks(.030,abs(e)))*.8); }
      c=mix(c,R(92.,164.,66.),ks(.30,y)*(1.-yo)); c=mix(c,to,yo); c=mix(c,R(150.,104.,78.),yo*(1.-ks(.045,abs(y-.445)))*.8);
      ${o.ek || ''}
      float g=ks(.42,h.r); c=mix(c,doy(c,1.15)*vec3(.62,.66,.80),g*.72); duz=max(duz,.35);` }); const es = m.onBeforeCompile, ak = m.customProgramCacheKey();
    m.onBeforeCompile = s => { es(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;'); }; m.customProgramCacheKey = () => 's1Z' + ak; return m;
  }

  /* ---------- saçılan parçacıklar: 0 taç yaprağı, 1 yıldız, 2 su damlası, 3 pul/konfeti, 4 parıltı. Tek çizim ---------- */
  const SN = 130;
  function sacmaKur(e, on) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    const A = new THREE.InstancedBufferAttribute(new Float32Array(SN * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(SN * 4), 4), C = new THREE.InstancedBufferAttribute(new Float32Array(SN), 1); [A, B, C].forEach(a => a.setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aA', A); g.setAttribute('aB', B); g.setAttribute('aC', C); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: !on, vertexShader: 'attribute vec4 aA,aB; attribute float aC; varying vec2 vU; varying vec4 vB; varying float vC; void main(){ vU=position.xy; vB=aB; vC=aC; float tip=floor(aB.a), a=fract(aB.a)*6.2832; vec2 k=position.xy*aA.w; if(tip<.5||abs(tip-3.)<.5) k.y*=.35+.65*abs(sin(a*2.+aA.x)); k=mat2(cos(a),sin(a),-sin(a),cos(a))*k; gl_Position=projectionMatrix*modelViewMatrix*vec4(aA.xyz+vec3(k,0.),1.); }',
      fragmentShader: `varying vec2 vU; varying vec4 vB; varying float vC; ${MV.GLSL} void main(){ float tip=floor(vB.a+.0001), e; vec2 q=vU; vec3 c=vB.rgb;
        if(tip<.5) e=length(q*vec2(1.,1.+.35*q.x))-.72; else if(tip<1.5){ float a=atan(q.x,q.y), s=6.2832/5.; a=abs(mod(a+s*.5,s)-s*.5); float r=length(q); vec2 p=vec2(sin(a),cos(a))*r; vec2 u=vec2(0.,.86), v=vec2(sin(s*.5),cos(s*.5))*.44, d=v-u; vec2 w=p-u; e=(w.x*d.y-w.y*d.x)/length(d); e=-e; }
        else if(tip<2.5){ vec2 p=q; e=length(vec2(p.x*(1.15+.75*max(p.y,0.)),p.y))-.70; } else if(tip<3.5){ vec2 d=abs(q)-vec2(.62,.42); e=max(d.x,d.y); } else { e=pow(abs(q.x),.5)+pow(abs(q.y),.5)-.9; e*=.6; }
        float a=1.-ks(0.,e); vec3 k=mix(c*.80,min(c*1.12+.04,1.),ks(0.,q.y*.8-q.x*.5)); if(tip>1.5&&tip<2.5) k=mix(k,vec3(1.),1.-ks(.20,length(q-vec2(-.24,.02)))); if(tip>3.5) k=c; k=mix(k,tip>3.5?c:R(43.,21.,64.),ks(-.17,e)); gl_FragColor=vec4(k,a*vC); if(a<.02) discard;
        #include <colorspace_fragment>
      }` }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = on ? 55 : 20; o.visible = false; e(o); const P = [], c = new THREE.Color();
    return {
      /* tip, x, y, z, adet, {renk:[…], hiz, yuk (yukarı itiş), yer (çekim), boy, omur, yay (başlangıç yarıçapı)} */
      at(tip, x, y, z, n, v = {}) { const R = v.renk || ['#ffffff']; for (let i = 0; i < n && P.length < SN; i++) { const a = MV.rnd() * 6.283, h = (v.hiz ?? 1.6) * (.4 + .6 * MV.rnd()), q = (v.yay || 0) * Math.sqrt(MV.rnd()); c.set(R[(MV.rnd() * R.length) | 0]); P.push({ tip, x: x + Math.cos(a) * q, y: y + Math.sin(a) * q * .5, z: z + .1, vx: Math.cos(a) * h, vy: Math.sin(a) * h * .6 + (v.yuk ?? 2.2) * (.5 + .5 * MV.rnd()), a: MV.rnd(), va: (MV.rnd() - .5) * 1.4, g: v.yer ?? 5, s: (v.boy ?? .13) * (.7 + .6 * MV.rnd()), t: 0, L: (v.omur ?? 1.1) * (.7 + .5 * MV.rnd()), r: c.r, k: c.g, b: c.b, su: v.surt ?? 1.2 }); } },
      guncelle(dt) { let n = 0; for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t >= p.L) { P.splice(i, 1); continue; } const f = Math.exp(-p.su * dt); p.vx *= f; p.vy = p.vy * f - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; const u = p.t / p.L, s = p.s * Math.min(1, u * 9) * (u > .75 ? (1 - u) * 4 : 1); A.setXYZW(n, p.x, p.y, p.z, s); B.setXYZW(n, p.r, p.k, p.b, p.tip + ((p.a % 1) + 1) % 1 * .999); C.setX(n, 1); n++; } g.instanceCount = n; o.visible = n > 0; if (n) A.needsUpdate = B.needsUpdate = C.needsUpdate = true; },
      sil() { P.length = 0; }
    };
  }
  /* ---------- karakterlerin yerdeki yumuşak gölgesi: tek çizim. koy(i, x, y, z, r, guc) ---------- */
  function golgeKur(e, n, renk) {
    const g = new THREE.PlaneGeometry(2, 2), a = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('guc', a);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, uniforms: { uR: { value: new THREE.Color(renk || '#2f5a4a') } }, vertexShader: 'attribute float guc; varying vec2 vU; varying float vG; void main(){ vU=position.xy; vG=guc; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vU; varying float vG; uniform vec3 uR; void main(){ float d=length(vU); gl_FragColor=vec4(uR,(1.-smoothstep(.80,.94,d))*vG); if(gl_FragColor.a<.01) discard;
      #include <colorspace_fragment>
    }` }), o = new THREE.InstancedMesh(g, m, n); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.instanceMatrix.array.fill(0); o.frustumCulled = false; o.renderOrder = -12; e(o);
    return { koy(i, x, y, z, r, guc = .42, eg = -.95) { _e.set(eg, 0, 0); _q.setFromEuler(_e); _s.set(r, r * .55, r); _p.set(x, y, z); _m.compose(_p, _q, _s); o.setMatrixAt(i, _m); a.setX(i, guc); o.instanceMatrix.needsUpdate = a.needsUpdate = true; } };
  }

  /* ---------- kuzu evi (küçük ağıl) ve yel değirmeni ---------- */
  function ev(Y, B) {
    const e = (g, o) => Y.ekle(g, Object.assign({}, o, { M: o.M ? carp(B, o.M) : B })), xy = k => (x, y) => [x * k, y * k];
    e(kalip(sekil([[-3.5, 0], [3.5, 0], [3.72, 1.6, 3.5, 3.1], [2.4, 4.3, 0, 5.15], [-2.4, 4.3, -3.5, 3.1], [-3.72, 1.6, -3.5, 0]]), 5, .10, 10), { id: 3, renk: '#ffeccb', uv: xy(1.1) });
    e(kutu(7.5, .85, 5.3, .16), { id: 4, renk: '#c9c0d6', uv: xy(1.2), M: mat(0, .38, 0) });
    e(kalip(sekil([[-4.55, 2.62], [-3.3, 3.15, -2.6, 4.05], [-1.6, 5.35, 0, 5.72], [1.6, 5.35, 2.6, 4.05], [3.3, 3.15, 4.55, 2.62], [4.72, 2.86, 4.55, 3.1], [3.7, 3.6, 3.05, 4.5], [1.9, 6.0, 0, 6.42], [-1.9, 6.0, -3.05, 4.5], [-3.7, 3.6, -4.55, 3.1], [-4.72, 2.86, -4.55, 2.62]]), 6, .12, 12), { id: 1, renk: '#ff7d6b', uv: (x, y, z) => [z * 1.25 + (Math.abs(z) > 2.8 ? x * 1.25 : 0), (6.4 - y) * -1.35 + 20] });
    e(kalip(sekil([[-4.62, 2.50], [-3.3, 3.05, -2.55, 4.0], [-1.55, 5.25, 0, 5.62], [1.55, 5.25, 2.55, 4.0], [3.3, 3.05, 4.62, 2.50], [4.7, 2.72, 4.6, 2.9], [3.5, 3.4, 2.85, 4.3], [1.75, 5.65, 0, 6.05], [-1.75, 5.65, -2.85, 4.3], [-3.5, 3.4, -4.6, 2.9], [-4.7, 2.72, -4.62, 2.50]]), .34, .08, 12), { id: 0, renk: '#fff6e2', M: mat(0, 0, 3.08) });
    e(kalip(kemerS(3.7, 3.55), .3, .08, 14), { id: 4, renk: '#e8b58a', uv: xy(1.5), M: mat(0, .05, 2.52) }); e(kalip(kemerS(3.0, 3.2), .2, .02, 14), { id: 10, renk: '#6b4a80', renk2: '#8d6394', M: mat(0, .05, 2.62), kalin: 5 });
    for (const s of [-1, 1]) { const kan = new THREE.Shape(); kan.moveTo(0, 0); kan.lineTo(1.5, 0); kan.lineTo(1.5, 3.15); kan.quadraticCurveTo(.25, 3.0, 0, 1.75); kan.lineTo(0, 0); e(kalip(kan, .16, .04, 8), { id: 2, renk: '#45c4bd', uv: (x, y) => [x * 2.6, y], M: carp(mat(s * -1.62, .08, 2.75, 0, s * -.95), mat(0, 0, 0, 0, 0, 0, s, 1, 1)) }); }
    e(yuva(1.25, 1, .42, .5, 14, 9), { id: 13, renk: '#f2c75a', uv: (x, y) => [x * 3, y + .5], M: mat(0, .35, 2.7) }); // saman
    { const k = new THREE.Shape(); k.moveTo(0, -.55); k.bezierCurveTo(-.95, .10, -.62, .72, 0, .30); k.bezierCurveTo(.62, .72, .95, .10, 0, -.55); e(kalip(k, .24, .06, 8), { id: 11, renk: '#ff6f91', M: mat(0, 4.42, 2.74) }); }
    for (const s of [-1, 1]) { const M = mat(s * 2.62, 1.55, 2.55); e(kalip(kemerS(1.02, 1.42), .22, .05, 10), { id: 0, renk: '#fff6e2', M }); e(kalip(kemerS(.74, 1.18), .1, .02, 10), { id: 5, renk: '#ffffff', uv: xy(.9), M: carp(M, mat(0, .11, .12)), kalin: 5 }); e(kutu(1.3, .3, .42, .07), { id: 2, renk: '#c98a55', uv: (x, y) => [x * 3, y], M: carp(M, mat(0, -.12, .22)) }); for (let i = 0; i < 5; i++) e(yuva(.15, 1, .9, .9, 7, 5), { id: 9, renk: ['#ff9cc4', '#ffe07a', '#ffffff'][i % 3], uv: (x, y) => [x, y * 3 + .5], M: carp(M, mat(-.5 + i * .25, .13 + .05 * (i % 2), .28)), kalin: 5 }); }
  }
  function degirmen(Y, B) { // gövde 1 birim ≈ Pırıl kulesi; göbek (0, 8.1, 2.35)
    const t = (g, o) => Y.ekle(g, Object.assign({}, o, { M: o.M ? carp(B, o.M) : B })), xy = k => (x, y) => [x * k, y * k], cev = k => (x, y, z, u) => [u * k, y];
    t(torna([[0, 0], [2.35, 0], [2.4, .4], [2.24, .95], [2.1, 1.0]], 26), { id: 4, renk: '#c9c0d6', uv: cev(9) }); t(torna([[2.1, .9], [1.78, 3], [1.56, 5], [1.42, 6.6], [1.5, 6.95], [1.7, 7.1]], 26), { id: 3, renk: '#ffeccb', uv: cev(8) });
    t(torna([[1.93, 2.5], [2.0, 2.55], [1.9, 3.3], [1.80, 3.35]], 26), { id: 0, renk: '#8f7bf0', kalin: 6 }); t(torna([[1.2, 6.95], [2.0, 7.0], [2.08, 7.14], [2.0, 7.3], [1.2, 7.35]], 26), { id: 2, renk: '#c98a55', uv: (x, y, z, u) => [u * 24, y] });
    t(torna([[1.95, 7.2], [2.05, 7.35], [1.9, 8.2], [1.45, 9.2], [.85, 9.95], [.3, 10.3], [0, 10.35]], 26), { id: 1, renk: '#9a78ee', uv: (x, y, z, u) => [u * 14, (y - 7) * 1.35] }); t(yuva(.28), { id: 11, renk: '#ffd05a', M: mat(0, 10.5, 0) });
    t(kutu(.5, .5, 1.6, .1), { id: 2, renk: '#a8704a', uv: xy(3), M: mat(0, 8.1, 1.7) });
    { const M = mat(.1, 0, 1.98, -.1); t(kalip(kemerS(1.45, 2.1), .3, .06, 10), { id: 4, renk: '#e8b58a', uv: xy(1.6), M }); t(kalip(kemerS(1.08, 1.85), .12, .03, 10), { id: 2, renk: '#45c4bd', uv: (x, y) => [x * 3.3, y], M: carp(M, mat(0, 0, .2)), kalin: 5 }); t(yuva(.09), { id: 11, renk: '#ffd05a', M: carp(M, mat(.32, .85, .32)), kalin: 4 }); }
    for (const [y, r] of [[4.3, 1.62], [6.05, 1.44]]) { t(new THREE.TorusGeometry(.38, .1, 8, 20), { id: 0, renk: '#fff6e2', M: mat(.05, y, r + .02), kalin: 6 }); t(torna([[.38, 0], [0, 0]], 18), { id: 5, renk: '#ffffff', uv: (x, y2, z) => [x + .2, -z + .3], M: mat(.05, y, r + .06, PI / 2), kalin: 0 }); }
  }
  function kanatGeo() { // dört yelken; z ekseninde döner
    const Y = Yigin(7), R = ['#ff8fb4', '#ffd45e', '#7fd8f0', '#b79bff']; Y.ekle(yuva(.42, 1, 1, .7), { id: 11, renk: '#ffd05a', M: mat(0, 0, .15) });
    for (let i = 0; i < 4; i++) { const M = mat(0, 0, 0, 0, 0, i * PI / 2), a = (g, o) => Y.ekle(g, Object.assign({}, o, { M: carp(M, o.M || mat(0, 0, 0)) })); a(kutu(.2, 4.3, .16, .06), { id: 2, renk: '#a8704a', uv: (x, y) => [x * 3 + .5, y], M: mat(0, 2.2, 0) }); a(kalip(sekil([[.16, .95], [1.25, 1.05], [1.45, 2.6, 1.3, 4.1], [.7, 4.35, .16, 4.2]]), .12, .04, 5), { id: 6, renk: R[i], uv: (x, y) => [y * 1.15, x], M: mat(0, 0, .02) }); for (const y of [1.55, 2.6, 3.65]) a(kutu(1.35, .10, .1, .03), { id: 0, renk: '#c98a55', M: mat(.74, y, .10), kalin: 4 }); }
    return Y.bit();
  }
  /* iPad hafifletmesi: istekler birikir; çizgi ağları (MV.sadeGeo) bitmeden başlarsa biri ötekini ezer, o yüzden kur() sonunda hafifBitir() ile topluca yapılır */
  let HF = []; const hafif = (g, o) => { HF.push([g, o]); }; async function hafifBitir() { const L = HF; HF = []; if (COK || !L.length) return; if (MV.sadeBekle) await MV.sadeBekle(); for (const [g, o] of L) MV.hiz.cisim(g, o); await MV.hiz.bekle(); }
  const kus = (g, n, k = 6, sade = .5, bm, cm) => { const a = new THREE.InstancedMesh(g, bm || BM, n), b = new THREE.InstancedMesh(MV.sadeGeo(g, sade), cm || CM, n); if (!COK && n > 1) hafif(b.geometry, { oran: n > 40 ? .32 : .38, sinir: 3e-4, cizgi: true }); b.instanceMatrix = a.instanceMatrix; if (!COK && n > 1) hafif(g, { oran: n > 40 ? .38 : .46, sinir: 1e-4 }); a.instanceMatrix.setUsage(THREE.DynamicDrawUsage); a.instanceMatrix.array.fill(0); a.frustumCulled = b.frustumCulled = false; b.name = 'cizgi'; a.add(b); return a; }; // çoğaltma + çizgisi
  const koy = (o, i, x, y, z, rx, ry, rz, s, sy, sz) => { _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(s ?? 1, sy ?? s ?? 1, sz ?? s ?? 1); _m.compose(_p, _q, _s); o.setMatrixAt(i, _m); o.instanceMatrix.needsUpdate = true; };
  /* tek kanallı yay: {x, v}; h hedef, f sıklık (Hz), z sönüm */
  const yay = (s, h, f, z, dt) => { const w = 2 * PI * f; for (let k = 0, n = Math.max(1, Math.ceil(dt * 120)); k < n; k++) { const d = dt / n; s.v += (w * w * (h - s.x) - 2 * z * w * s.v) * d; s.x += s.v * d; } return s.x; };
  function bas(kalin = 8, ton) { HF = []; TON = Object.assign({}, TON0, ton || {}); BM = boyaM(); CM = cizgiM(kalin); D = { dokular: [], ucs: null }; TL = []; uAc.value = 0; uEs.value = 1; return D; }
  function birak(grup) {
    if (!grup) return; const L = new Set(); grup.traverse(o => { if (o.geometry) L.add(o.geometry); if (o.material) { L.add(o.material); const u = o.material.uniforms; if (u && u.uD) L.add(u.uD.value); } if (o.isInstancedMesh) L.add(o); }); if (D) D.dokular.forEach(d => L.add(d)); L.forEach(o => { if (o && o.dispose) { o.dispose(); const i = MV.boyalar.indexOf(o); if (i >= 0) MV.boyalar.splice(i, 1); } }); D = null;
  }
  /* kendi sahnesi açıkken olay dinler; motor sahneye dağıtmasa da gelir */
  const dinle = (no, ad, f) => MV.on(ad, v => { if (MV.sahnele && MV.sahnele.no === no && MV.sahnele.modul === MV.sahne[no]) try { f(v || {}); } catch (e) { MV.hata(e, 'sahne ' + no + ' ' + ad); } });
  MV.s1 = { PI, V, K, sik, yum, uT, uEs, uAc, MU, PUS, Yigin, mat, carp, DESEN, RUZ, boyaM, cizgiM, agla, COK, araziGeo, aralik, TARLA, gok, daglar, bulutlar, sekil, kalip, kutu, torna, boru, yuva, yildizS, kemerS, TAC, tacDoku, agac, tacAg, K2, bitkiDoku, bitkiAg, ORDEK, ordekGeo, balonGeo, kusKur, kusYur, ucusan, ekr, dunX, dunY, GY, GZ, yerHaritasi, zeminMat, sacmaKur, golgeKur, ev, degirmen, kanatGeo, kus, koy, yay, bas, birak, dinle, hafif, hafifBitir, malz: () => [BM, CM], D: () => D };
})();

/* SAHNE 1 — Küçük Kuzu: güneşli çiçekli yamaç. Kuzu evinden çıkar, her notada taştan taşa zıplaya zıplaya Feza'nın yanına gelir; bastığı taşın çiçekleri o notanın renginde açar,
   ardından yamaç çiçeklenir, ördekler kuyruğa girer. Ortadaki taşın altından köstebek çıkar. Sonda gökkuşağı. Dokununca: kuzu takla, ördekler hop, değirmen fırıl, köstebek şapka değiştirir, kuşlar uçar. Sahibi: sahne1. */
(function () {
  'use strict';
  const S = MV.s1, { PI, V, K, sik, yum, uT, uEs, uAc, Yigin, mat, carp, COK, ekr, dunX, dunY, koy, yay } = S, sin = Math.sin, abs = Math.abs;
  let D = null, G = null, ctx = null, aktif = false;
  const { GZ } = S, TAVAN = 4.84, BOY_K = 1.50; // TAVAN: portenin altı (görünen birim); kuzunun kulağı bunu geçmez
  const zemin = (x, z) => { const s = sik((-1.2 - z) / 7.8, 0, 1), e = s * .62 + s * s * (3 - 2 * s) * .38; return e * (2.52 + .14 * sin(x * .33 + .9) + .06 * sin(x * .85 + 2) + .20 * Math.exp(-((x - 1.5) ** 2) / 12)) - yum(-14.5, -24, z) * 7 - Math.max(0, z - 7) * .035; };
  /* taşlar: [görünen x, z]; 0 evin önü, sonuncusu Feza'nın piyanosunun üstü */
  const YOL = [[5.35, -7.6], [4.47, -7.1], [3.56, -7.5], [2.66, -7.0], [1.76, -7.5], [.86, -7.1], [-.05, -7.5], [-.95, -7.0], [-1.85, -7.4], [-2.72, -6.9], [-4.3, -.75]], N = YOL.length, M = N - 1, ADIM = M * 2, KOS = 8;
  const TAS = YOL.map(([X, z], i) => { const x = dunX(X, z); return { x, z, y: i === M ? 3.30 : zemin(x, z) + .10, r: 1 - .012 * abs(z), s: { x: 0, v: 0 }, kal: 0, kv: 0, ac: [{ x: 0, v: 0, h: 0 }, { x: 0, v: 0, h: 0 }] }; });
  const DELIK = [[5.15, -4.6], [-1.85, -5.2]].map(([X, z]) => ({ x: dunX(X, z), z })), SAPKA = ['papatya', 'havuc', 'fincan'];
  const EV = [dunX(6.95, -11), -11, .46], DEG = [dunX(-6.75, -13), -13, .60];
  const RENK = ['#ff9cc6', '#ffd45e', '#ffffff', '#b79bff', '#7fd8f0'];

  function kostebekGeo() { // başlangıç: deliğin ağzı; boyu ~1.5
    const Y = Yigin(5), K1 = '#8a6fae', y = (g, o) => Y.ekle(g, o);
    y(MV.supur(12, 14, t => V(0, K(-.9, 1.42, t), .02 * t), t => .06 + .50 * Math.pow(sin(PI * Math.min(.97, .30 + t * .66)), .62), t => .06 + .46 * Math.pow(sin(PI * Math.min(.97, .30 + t * .66)), .62), () => ({ x: V(1, 0, 0), y: V(0, 0, 1) })), { id: 12, renk: K1, uv: (a, b, c, u, v) => [u * 2, v * 2] });
    y(S.yuva(.36, 1, 1.15, .5, 14, 10), { id: 0, renk: '#e9d9f2', M: mat(0, .30, .30) }); // göbek
    y(S.yuva(.30, 1.05, .74, .95, 14, 10), { id: 0, renk: '#e9d9f2', M: mat(0, .86, .40) }); y(S.yuva(.125, 1.15, .85, .9, 12, 9), { id: 11, renk: '#ff7fa0', M: mat(0, .97, .69) });
    for (const s of [-1, 1]) { y(S.yuva(.088, 1, 1.15, .5, 12, 9), { id: 11, renk: '#33204d', M: mat(s * .20, 1.12, .42, -.2, s * .35), kalin: 0 }); y(S.yuva(.03, 1, 1, .6, 7, 5), { id: 10, renk: '#ffffff', M: mat(s * .20 - .02, 1.155, .468), kalin: 0 }); y(S.yuva(.07, 1.2, .7, .4, 10, 7), { id: 0, renk: '#ff9db4', M: mat(s * .33, .90, .50), kalin: 0 });
      y(S.boru([[s * .40, .52, .10], [s * .56, .36, .36], [s * .42, .16, .54]], t => K(.13, .12, t), 8, 6), { id: 12, renk: K1 }); y(S.yuva(.17, 1.1, .62, 1, 12, 8), { id: 0, renk: '#ffb0b8', M: mat(s * .40, .10, .60) }); for (const j of [-1, 0, 1]) y(S.yuva(.05, .8, .8, 1.5, 7, 5), { id: 0, renk: '#fff3e6', M: mat(s * .40 + j * .085, .09, .77), kalin: 3 }); // pençeler deliğin kenarında
      for (const j of [0, 1]) y(S.boru([[s * .22, .87 - j * .07, .62], [s * .52, .92 - j * .15, .60]], .011, 4, 3), { id: 10, renk: '#4a3566', kalin: 0 }); }
    y(S.kalip(S.sekil([[-.075, 0], [.075, 0], [.07, -.15], [0, -.17, -.07, -.15]]), .05, .012, 3), { id: 0, renk: '#ffffff', M: mat(0, .72, .64), kalin: 3 }); return Y.bit();
  }
  function sapkaGeo(k) {
    const Y = Yigin(5), y = (g, o) => Y.ekle(g, o);
    if (k === 0) { y(S.boru([[0, 0, 0], [.05, .28, 0], [0, .52, .05]], .04, 6, 5), { id: 16, renk: '#fff' }); for (let i = 0; i < 9; i++) y(S.yuva(.15, .55, 1.1, .3, 9, 7), { id: 9, renk: '#ffffff', uv: (a, b) => [a, .5 + b * 3], M: carp(mat(0, .58, .08, .15), mat(0, 0, 0, 0, 0, i / 9 * 2 * PI), mat(0, .21, 0)) }); y(S.yuva(.13, 1, 1, .6, 12, 8), { id: 15, renk: '#fff', M: mat(0, .58, .13) }); }
    else if (k === 1) { y(S.torna([[0, .62], [.10, .56], [.26, .12], [.27, 0], [.18, -.06], [0, -.08]].reverse(), 18), { id: 0, renk: '#ff9438', M: mat(.05, .1, 0, 0, 0, -.35) }); for (const a of [-.5, 0, .5]) y(MV.yaprak(.34, .07, .5), { id: 16, renk: '#fff', M: carp(mat(.05, .1, 0, 0, 0, -.35), mat(0, .56, 0, 0, 0, a)) }); }
    else { y(S.torna([[0, .02], [.20, .02], [.30, .34], [.33, .40], [.28, .40], [.18, .10], [0, .08]].slice().reverse(), 20), { id: 11, renk: '#7fd8f0', M: mat(0, .42, 0, 0, 0, PI) }); y(new THREE.TorusGeometry(.11, .035, 7, 14), { id: 11, renk: '#7fd8f0', M: mat(.36, .20, 0) }); } return Y.bit();
  }
  function tasGeo() { const Y = Yigin(7), g = new THREE.SphereGeometry(1, 26, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x), k = 1 + .05 * sin(a * 3 + 1) + .035 * sin(a * 5); y = y > .30 ? .30 + (y - .30) * .22 : y; p.setXYZ(i, x * k * .74, y * .46, z * k * .52); } g.computeVertexNormals(); Y.ekle(g, { id: 17, renk: '#cfc4ea', uv: (x, y, z) => [x, z] }); return Y.bit(); }
  function cicekGeo() { // örnek rengi taç yapraklarına; göbek ve sap kendi renginde
    const Y = Yigin(4.5); Y.ekle(S.boru([[0, -.05, 0], [.02, .16, .03], [0, .34, .08]], .035, 5, 3), { id: 16, renk: '#fff', kalin: 3.5 }); for (const s of [-1, 1]) Y.ekle(S.yuva(.13, .38, 1, .22, 6, 4), { id: 16, renk: '#fff', M: carp(mat(0, .02, 0, .3, 0, s * .9), mat(0, .13, 0)), kalin: 3.5 });
    for (let i = 0; i < 7; i++) Y.ekle(S.yuva(.15, .62, 1.05, .30, COK ? 9 : 6, COK ? 7 : 4), { id: 9, renk: '#ffffff', uv: (a, b) => [a, .5 + b * 3], M: carp(mat(0, .36, .11, -.30), mat(0, 0, 0, 0, 0, i / 7 * 2 * PI), mat(0, .175, 0)) }); Y.ekle(S.yuva(.11, 1, 1, .7, COK ? 10 : 8, COK ? 8 : 5), { id: 15, renk: '#fff', M: mat(0, .36, .16), kalin: 3.5 }); return Y.bit();
  }
  function gokkusagi() {
    const n = 90, P = [], U = [], I = [], z = -58, R0 = 27.5, R1 = 22.5, cx = -1, cy = -4.5; for (let i = 0; i <= n; i++) { const a = PI * i / n; for (const r of [R0, R1]) { P.push(cx + Math.cos(a) * r * 1.08, cy + sin(a) * r, z); U.push(i / n, r === R0 ? 1 : 0); } if (i) { const b = i * 2; I.push(b - 2, b, b - 1, b, b + 1, b - 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uG: { value: 0 }, uT }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vU; uniform float uG,uT; ${MV.GLSL} void main(){ float y=vU.y*6.; float i=floor(min(y,5.99)); vec3 c=i<.5?R(182.,112.,246.):i<1.5?R(92.,148.,250.):i<2.5?R(76.,206.,150.):i<3.5?R(255.,226.,92.):i<4.5?R(255.,164.,74.):R(255.,104.,122.); float f=fract(y); c=mix(c,vec3(1.),.22*(1.-ks(.34,abs(f-.62)))); c=mix(c,vec3(1.),.20+.08*sin(vU.x*60.-uT*3.)*step(.8,uG));
      float k=smoothstep(0.,.02,vU.y)*smoothstep(1.,.98,vU.y), u=smoothstep(uG,uG-.03,vU.x); float par=exp(-abs(vU.x-uG)*60.)*step(.01,uG)*step(uG,.99); c=mix(c,vec3(1.),par); gl_FragColor=vec4(c,k*u*.88); if(gl_FragColor.a<.01) discard;
      #include <colorspace_fragment>
    }` }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -25; o.visible = false; return o;
  }

  async function kur(c) {
    ctx = c; G = new THREE.Group(); G.name = 'sahne1'; const T = S.bas(8); D = T; const e = o => { G.add(o); return o; }, nef = MV.nefes, r = MV.rasgele(12), [BM, CM] = S.malz();
    e(S.gok()); e(S.daglar()); await nef(); e(S.bulutlar([[0, -31, 24.5, -84, 20], [1, 33, 24, -82, 17], [4, 12, 17.5, -82, 11], [3, -14, 18.5, -80, 9], [2, -52, 19, -84, 17], [0, 56, 21, -84, 20], [2, 2, 27, -84, 15]])); await nef();
    const tm = (o, p) => S.boyaM({ desen: S.TARLA(o, p).replace(/float sak=[^\n]*/, ''), renkli: false, yum: .14 });
    const tepe1 = (x, z) => Math.exp(-((z + 40 + 2.5 * sin(x * .07)) ** 2) / 90) * (7.4 + 1.5 * sin(x * .115 + 2.2) + .7 * sin(x * .26 + .6)) - 2, tepe2 = (x, z) => Math.exp(-((z + 66) ** 2) / 120) * (13.6 + 2.2 * sin(x * .078 + .4) + 1.2 * sin(x * .16 + 2.)) - 3;
    [[tepe2, -70, 70, 60 + COK * 40, S.aralik(-48, -72, 9 + COK * 8), tm('.62', '.46')], [tepe1, -50, 50, 60 + COK * 40, S.aralik(-25, -48, 10 + COK * 8), tm('.86', '.24')]].forEach(([f, a, b, n, Z, m]) => { const g = S.araziGeo(f, a, b, n, Z); MV.yumusakN(g); g.setAttribute('ck', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(.6), 1)); e(new THREE.Mesh(g, m)); e(new THREE.Mesh(g, CM)); }); await nef();
    /* duran süsler */
    const Y = Yigin(8), YA = Yigin(8); S.ev(Y, mat(EV[0], zemin(EV[0], EV[1] + 1) - .15, EV[1], 0, -.22, 0, EV[2])); await nef(); S.degirmen(Y, mat(DEG[0], zemin(DEG[0], DEG[1] + 1) - .15, DEG[1], 0, .16, 0, DEG[2])); await nef();
    const AG = [[12.6, -12.2, .92, 1], [15.4, -10.5, 1.15, 0], [-15.2, -11.4, 1.1, 0], [-18.6, -9.5, 1.3, 1], [18.8, -8.6, 1.3, 2], [-13.4, -15.5, .8, 2]]; for (const [x, z, s, k] of AG) { S.agac(YA, x, zemin(x, z) - .1, z, s, r, 0, k === 1 ? '#a8736a' : '#b07a50', false, k); await nef(); }
    for (const [x, z, s, k] of [[-21, -36, 1.4, 0], [-16.6, -37, 1.15, 2], [-3.5, -38, .95, 0], [7.5, -37, 1.0, 2], [21, -36, 1.4, 0], [26, -37, 1.5, 2]]) { S.agac(YA, x, tepe1(x, z) - .1, z, s, r, 0, '#a87e6a', true, k); await nef(); }
    for (let i = 0; i < 7; i++) { const x = 5.2 - i * 1.62, z = -11.6 + .3 * sin(i * .9), y = zemin(x, z), y2 = zemin(x - 1.62, z); Y.ekle(S.kutu(.27, 1.15, .22, .09), { id: 2, renk: '#f6e3c4', uv: (a, b) => [a * 1.2 + .5, b], M: mat(x, y + .42, z, 0, 0, (r() - .5) * .14), kalin: 6 }); if (i < 6) for (const h of [.30, .70]) Y.ekle(S.kutu(1.8, .15, .11, .05), { id: 2, renk: '#ecd3ad', uv: (a, b) => [b * 2 + .5, a], M: mat(x - .81, (y + y2) / 2 + h, z + .05, 0, 0, Math.atan2(y - y2, 1.62) + (r() - .5) * .06), kalin: 6 }); }
    /* köstebek yuvaları: toprak halka + karanlık ağız */
    for (const d of DELIK) { d.y = zemin(d.x, d.z); d.e = Math.atan2(zemin(d.x, d.z - .4) - zemin(d.x, d.z + .4), .8); }
    const yuv = (x, y, z, s) => { for (let i = 0; i < 11; i++) { const a = i / 11 * 2 * PI, q = .20 + .05 * sin(i * 2.7); Y.ekle(S.yuva(q, 1.2, .82, 1.05, 9, 7), { id: 0, renk: i % 3 ? '#b98a63' : '#a5764f', M: mat(x + Math.cos(a) * .66 * s, y + .04 - sin(a) * .20 * s, z + sin(a) * .46 * s, 0, a, 0, s), kalin: 6 }); } Y.ekle(S.yuva(.60, 1, .10, .70, 16, 8), { id: 10, renk: '#4a2f4a', M: mat(x, y + .02, z, .42, 0, 0, s), kalin: 0 }); };
    for (const d of DELIK) yuv(d.x, d.y, d.z, 1);
    { const t = TAS[KOS]; for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; Y.ekle(S.yuva(.19 + .04 * sin(i * 3), 1.25, .8, 1, 9, 7), { id: 0, renk: i % 2 ? '#b98a63' : '#a5764f', M: mat(t.x + Math.cos(a) * .86, t.y - .16 - sin(a) * .12, t.z + sin(a) * .50 - .05), kalin: 6 }); } Y.ekle(S.yuva(.80, 1, .12, .60, 16, 8), { id: 10, renk: '#4a2f4a', M: mat(t.x, t.y - .16, t.z, .3), kalin: 0 }); }
    await nef(); for (const [y, o] of [[Y, .5], [YA, .36]]) { const g = y.bit(); if (!COK) S.hafif(g, { oran: .5, sinir: 3e-5 }); e(new THREE.Mesh(g, BM)); { const q = MV.sadeGeo(g, o); if (!COK) S.hafif(q, { oran: .45, sinir: 6e-4, cizgi: true }); e(new THREE.Mesh(q, CM)); } await nef(); }
    /* yer */
    const GL = AG.map(([x, z, s]) => [x, z, 1.9 * s, 1.0 * s, 1.5 * s]).concat([[EV[0] + .5, EV[1] + 1.4, 2.6, 1.1, 0], [DEG[0] + .5, DEG[1] + 1.2, 1.9, .9, 0]], TAS.slice(0, M).map(t => [t.x + .12, t.z - .02, .86, .52, 0])), yol = [.62, [[EV[0] - .3, EV[1] + 1.5], [TAS[0].x + 1.2, -8.4]].concat(TAS.slice(0, M).map(t => [t.x, t.z + .05]), [[-4.6, -5.2], [-5.2, -2.4]])], H = S.yerHaritasi(GL, [yol]);
    const zg = S.araziGeo(zemin, -30, 30, 60 + COK * 50, S.aralik(10, 0, 3).concat(S.aralik(-1, -14.5, 14 + COK * 12), S.aralik(-16, -25, 6))); MV.yumusakN(zg); zg.setAttribute('ck', new THREE.Float32BufferAttribute(new Float32Array(zg.attributes.position.count).fill(.1), 1)); e(new THREE.Mesh(zg, S.zeminMat(H))); { const q = COK ? zg : zg.clone(); if (!COK) S.hafif(q, { oran: .45, sinir: 1e-4, cizgi: true }); e(new THREE.Mesh(q, CM)); }; await nef();
    /* bitkiler: otlar hep var; çiçekler kuzunun ardından açar (faz = kuzunun oraya vardığı an) */
    const BA = [], X1 = YOL[0][0], X2 = -4.4, yakin = (x, z) => TAS.some((t, i) => i < M && abs(t.x - x) < 1.15 && z - t.z > -.55 && z - t.z < 1.25) || DELIK.some(d => abs(d.x - x) < 1.1 && abs(d.z - z) < 1.2), ko = (x, z, k, s, cic) => { const p = ekr(x, zemin(x, z), z); if (yakin(x, z) || p.x < -3.2 && z > -3.2 && p.x > -7.4) return; if (cic && p.x > -1.7 && p.x < 4.6 && z > -5.4) return; BA.push([x, zemin(x, z), z, k, s, r() < .5 ? -1 : 1, .94 + .10 * r(), cic ? sik((X1 - p.x) / (X1 - X2), 0, 1) * .90 + .05 * r() + .02 : -1]); };
    for (let i = 0; i < 150; i++) { const z = -1.8 - 11.5 * r(), x = dunX(-10.5 + 21 * r(), z); ko(x, z, [0, 1, 14, 14, 3, 1][i % 6], .42 + .30 * r()); }
    const TUR = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15]; for (let o = 0; o < 40; o++) { const z = -1.9 - 10.8 * ((o * .618) % 1), X = -10.2 + 20.4 * ((o * .3819 + .13 * r()) % 1), a = TUR[o % 11], b = TUR[(o * 5 + 3) % 11]; for (let i = 0; i < 6; i++) { const q = i * 2.4 + r(), d = Math.sqrt((i + .4) / 6) * 1.35; ko(dunX(X, z) + Math.cos(q) * d * 1.3, Math.min(-1.7, z + sin(q) * d * .55), i % 3 === 2 ? b : a, (.50 + .22 * r()) * (z < -8 ? 1.05 : 1), true); } }
    for (let i = 0; i < 90; i++) { const z = -1.9 - 3.6 * ((i * .618) % 1), X = -1.6 + 6.0 * ((i * .7549) % 1); BA.push([dunX(X, z), zemin(dunX(X, z), z), z, TUR[(i / 6 | 0) * 3 % 11], .44 + .2 * r(), i % 2 ? 1 : -1, 1, 1.0 + .10 * abs(X - 1.4) / 3]); } // finalde nota yolunun yeri de çiçeklenir
    const bd = S.bitkiDoku(); D.dokular.push(bd); await nef(); const td = S.tacDoku(); D.dokular.push(td); e(S.tacAg(td)); await nef(); e(S.bitkiAg(BA, bd, -10)); await nef();
    /* taşlar ve çiçekleri */
    D.tas = e(S.kus(tasGeo(), M)); D.cic = e(S.kus(cicekGeo(), M * 6)); for (let i = 0; i < M * 6; i++) D.cic.setColorAt(i, new THREE.Color('#ffffff')); D.cic.instanceColor.setUsage(THREE.DynamicDrawUsage); for (const t of TAS) t.ref = new THREE.Color('#fff');
    /* canlılar */
    D.kos = e(S.kus(kostebekGeo(), 1)); D.sap = [0, 1, 2].map(k => e(S.agla(sapkaGeo(k)))); D.KO = { yer: -1, h: { x: -1.7, v: 0 }, hedef: -1.7, sap: 0, bek: 0, sall: 0, sasir: 0 };
    { const og = S.ordekGeo(), o = { hareket: S.ORDEK }; D.ordek = e(S.kus(og, 5, 0, .45, S.boyaM(o), S.cizgiM(4.5, o))); D.O = [0, 1, 2, 3, 4].map(i => ({ i: -1.2 - i * .62, a: -1.2 - i * .62, t: 1, L: .35, gec: 0, zip: 0, zv: 0 })); }
    D.kanat = e(S.agla(S.kanatGeo())); D.kanat.scale.setScalar(DEG[2]); D.kh = { a: .4, v: .5 }; { const c = Math.cos(.16), s = sin(.16), z = 2.62 * DEG[2]; D.kanat.position.set(DEG[0] + s * z, zemin(DEG[0], DEG[1] + 1) - .15 + 8.1 * DEG[2], DEG[1] + c * z); D.kanat.rotation.y = .16; }
    D.balon = e(S.agla(S.balonGeo())); D.balon.scale.setScalar(.72);
    { const P = (x, y, z) => ({ x, y, z }), ey = zemin(EV[0], EV[1] + 1) - .15, ci = i => { const x = 5.2 - i * 1.62; return P(x, zemin(x, -11.6) + .98, -11.55); }; S.kusKur(e, [[P(EV[0], ey + 6.3 * EV[2], EV[1] + .9), ci(1), ci(4)], [ci(5), P(DEG[0] + .1, zemin(DEG[0], DEG[1]) + 10.9 * DEG[2], DEG[1]), ci(3)]]); }
    D.gk = e(gokkusagi()); D.sac = S.sacmaKur(e); D.gol = S.golgeKur(e, 16); e(S.ucusan()); await nef();
    D.z = 0; D.gorY = { x: 1, v: 0 }; await S.hafifBitir(); basla(1); aktif = true; if (c.feza) { c.feza.grup.position.set(-6.15, .35, -.6); } guncelle(0, 0, { beat: 0, bpm: 80, hiz: 1 }); return G;
  }
  /* ---------- hikâye ---------- */
  function basla(bas) {
    D.bas = bas; D.st = 0; D.k = { i: 0, a: TAS[0], b: TAS[0], t: 1, L: .4, yuk: .9, takla: 0, bek: 0, sek: { x: 1, v: 0 }, yon: -1, ad: '' }; D.sure = 1; D.renk = '#ffcf1f'; D.fin = 0; D.gkh = 0; uAc.value = 0; D.ach = 0; D.sir = []; D.bekA = 0; D.kim = 'feza';
    TAS.forEach(t => { t.ac.forEach(a => { a.x = a.v = a.h = 0; }); }); D.O.forEach((o, i) => { o.i = o.a = o.b = -1.2 - i * .62; o.t = 1; o.gec = 0; }); D.nO = bas >= 3 ? 5 : bas === 2 ? 3 : 1; Object.assign(D.KO, { yer: -1, hedef: -1.7, bek: 0, kaldir: 0, gordu: 0 }); if (D.sac) D.sac.sil();
  }
  const tasYer = s => { // sürekli taş sırası → yer (taşlar arası düz, eksi değer: evin önü)
    if (s <= 0) return { x: TAS[0].x - s * .95 * 1.18, y: 0, z: TAS[0].z - .25 }; const i = Math.min(M - 2, Math.floor(s)), u = s - i, a = TAS[i], b = TAS[i + 1]; return { x: K(a.x, b.x, u), y: 0, z: K(a.z, b.z, u) }; };
  const ust = t => t.y + .16 + t.kal;
  function zipla(hed, L, yuk) { const k = D.k; k.a = { x: k.x ?? TAS[0].x, y: k.y ?? ust(TAS[0]), z: k.z ?? TAS[0].z, sabit: 1 }; k.b = TAS[hed]; k.i = hed; k.t = 0; k.L = L; k.yuk = yuk; k.indi = 0; k.sek.v += 3; }
  function adim(p, i) {
    const st = Math.round(p * ADIM), once = D.st; if (st === once && p < 1) { zipla(D.k.i, .3, .26); D.k.cic = [D.k.i, st & 1, D.renk]; return; } D.st = st; const hed = Math.min(N - 1, st >> 1), uz = sik(D.sure, .5, 4), L = sik(.30 + .10 * uz, .32, .62); D.ach = p;
    if (hed !== D.k.i) { const ek = TAS[D.k.i]; ek.s.v += 1.6; zipla(hed, hed === M ? .6 : L, .24 + .07 * uz + (hed === M ? .5 : 0)); if (D.KO.kaldir && hed > KOS) { D.KO.kaldir = 0; D.KO.bek = .9; } }
    else zipla(hed, L * .92, D.KO.kaldir ? .02 : .18 + .06 * uz);
    D.k.cic = [hed, st & 1 ? 1 : 0, D.renk, st - once > 1]; if (uz >= 2 && D.k.i !== KOS) D.k.takla = 1;
    D.O.forEach((o, j) => { const h = Math.max(-1.2 - j * .62, D.k.i - 1 - j * .8); if (h > o.i + .3) { o.gec = .10 + .09 * j; o.h = Math.min(h, M - 1 - j * .8); } });
  }
  function indi() { // kuzu taşa kondu
    const k = D.k, t = TAS[k.i]; t.s.v -= 5.2; k.sek.v -= 7; if (k.cic) { const [i, y, renk, iki] = k.cic; k.cic = null; ac(i, y, renk); if (iki) ac(i, 1 - y, renk); D.sac.at(0, t.x, t.y + .35, t.z + .35, 7, { renk: [renk, '#ffffff', renk], hiz: 1.7, yuk: 2.6, yay: .5, boy: .15 }); }
    if (k.i === KOS && !D.KO.gordu && !D.fin) { D.KO.gordu = 1; D.KO.kaldir = 1; D.KO.yer = 2; D.KO.sap = 0; D.KO.gec = .10; }
    k.takla = 0;
  }
  function ac(i, y, renk) { if (i >= M) return; const a = TAS[i].ac[y]; a.h = 1; a.v += 4; a.renk = renk; for (let j = 0; j < 3; j++) { D.cic.setColorAt(i * 6 + y * 3 + j, TAS[i].ref.set(renk).lerp(BEYAZ, .10 + .10 * j)); } D.cic.instanceColor.needsUpdate = true; }
  const BEYAZ = new THREE.Color('#ffffff');
  function kostebek(yer) { const k = D.KO; if (k.kaldir) return; if (k.hedef > -1 && k.yer >= 0) { k.hedef = -1.7; k.sonra = yer; return; } k.yer = yer; k.sap = (k.sap + 1) % 3; k.hedef = 0; k.dur = 4.5; k.h.v += 2; const d = DELIK[yer]; D.sac.at(3, d.x, d.y + .2, d.z + .4, 8, { renk: ['#b98a63', '#a5764f', '#8a5f42'], hiz: 1.6, yuk: 3, yay: .4, boy: .10 }); }
  function final() {
    D.fin = .001; uAc.value = Math.max(uAc.value, .98); D.ach = 1.25; D.gkh = 1; D.nO = Math.max(D.nO, 3); for (let i = 0; i < M; i++) D.sir.push([.10 * i, () => { const t = TAS[M - 1 - i]; t.s.v -= 5; for (const a of t.ac) { if (!a.h) ac(M - 1 - i, t.ac.indexOf(a), RENK[i % 5]); a.v += 6; } D.sac.at(i % 2, t.x, t.y + .5, t.z + .3, 6, { renk: RENK, hiz: 2.4, yuk: 4.4, yay: .4, boy: .17, omur: 1.6 }); }]);
    D.sir.push([1.6, () => { D.k.ttk = .001; }], [.5, () => { D.KO.kaldir = 0; kostebek(1); }], [.7, () => { D.kh.v += 9; }], [.3, () => D.O.forEach((o, i) => o.gz = .13 * i + .05)]);
  }
  function kuzuDurum(ad, v) { const c = ctx.arkadas; if (c) try { c.durum(ad, v); } catch (e) { MV.hata(e, 'kuzu'); } }

  const pB = { x: 0, y: 0 };
  function guncelle(dt, t, m) {
    if (!D || !D.O) return; dt = Math.min(dt, .05); uT.value = t; D.z += dt; const vur = m.beat || 0, sa = sin(vur * PI), nab = Math.pow(1 - (vur - Math.floor(vur)), 3); uEs.value = 1 + .22 * sin(t * .37) + .22 * nab;
    if (D.ach > uAc.value) uAc.value = Math.min(D.ach, uAc.value + dt * (D.fin ? .9 : .30)); for (let i = D.sir.length - 1; i >= 0; i--) { const s = D.sir[i]; if ((s[0] -= dt) <= 0) { D.sir.splice(i, 1); s[1](); } }
    /* köstebek */
    const Q = D.KO; if (Q.gec > 0) { Q.gec -= dt; if (Q.gec <= 0) { Q.hedef = -.5; Q.h.v += 3; D.sac.at(3, TAS[KOS].x, TAS[KOS].y, TAS[KOS].z + .4, 9, { renk: ['#b98a63', '#a5764f'], hiz: 1.8, yuk: 2.6, yay: .6, boy: .10 }); if (ctx.arkadas) { D.k.sas = .8; } } }
    if (Q.yer === 2 && !Q.kaldir && !(Q.gec > 0)) { Q.hedef = -1.9; if (Q.h.x < -1.5) Q.yer = -1; } if (Q.bek > 0) { Q.bek -= dt; if (Q.bek <= 0) kostebek(0); }
    if (Q.yer >= 0 && Q.yer < 2) { Q.dur -= dt; if (Q.dur < 0 && Q.hedef > -1 && !D.fin) Q.hedef = -1.7; if (Q.hedef < -1 && Q.h.x < -1.5) { Q.yer = -1; if (Q.sonra !== undefined) { const s = Q.sonra; Q.sonra = undefined; kostebek(s); } } }
    yay(Q.h, Q.hedef, 2.6, .42, dt); const kal = Q.yer === 2 ? sik((Q.h.x * .8 + .89) * .6, 0, .30) : 0; TAS[KOS].kal = kal; { const y = Q.yer === 2 ? { x: TAS[KOS].x, y: TAS[KOS].y - .10, z: TAS[KOS].z + .55 } : DELIK[Math.max(0, Q.yer)], s = Q.yer === 2 ? .8 : 1.06, gor = Q.yer >= 0 ? 1 : .0001, w = .10 * sin(t * 5) * (Q.yer < 2 ? 1 : .2), nf = 1 + .03 * sin(vur * PI * 2); koy(D.kos, 0, y.x, y.y + Q.h.x * s, y.z - .12, .04, w * 1.6, w, s * gor * (2 - nf), s * gor * nf, s * gor); D.sap.forEach((o, i) => { o.visible = Q.yer >= 0 && Q.yer < 2 && Q.sap === i; if (o.visible) { o.position.set(y.x - sin(w) * 1.42, y.y + (Q.h.x + 1.40 * nf) * s, y.z - .06); o.rotation.set(0, w * 1.6, w * 1.8); o.scale.setScalar(s); } }); }
    /* taşlar ve taş çiçekleri */
    for (let i = 0; i < M; i++) { const a = TAS[i]; yay(a.s, 0, 3.4, .30, dt); const tit = i === KOS && !Q.gordu && D.k.i > 2 && D.k.i < KOS ? .045 * sin(t * 34) * yum(.3, .9, sin(t * 2.4)) : 0, y = a.y + a.s.x * .16 + a.kal + abs(tit); koy(D.tas, i, a.x, y, a.z, .26, 0, tit + .03 * sin(i * 7), a.r, a.r * (1 + a.s.x * .10), a.r);
      for (let j = 0; j < 6; j++) { const c = a.ac[j < 3 ? 0 : 1], u = j % 3; if (!u) yay(c, c.h, 2.8, .36, dt); const an = (j < 3 ? -1 : 1) * (i === KOS ? .92 + u * .34 : .36 + u * .42), q = Math.max(.0001, c.x) * (1 - .10 * u) * .92; koy(D.cic, i * 6 + j, a.x + sin(an) * .84 * a.r, y - .10 - .12 * Math.cos(an) + .10 * u, a.z + Math.cos(an) * .60 * a.r, .10 + .05 * sa, 0, -an * .42 + .09 * sin(t * 1.9 + i + j) + .05 * sa, q); } }
    { let n = 0; for (let i = 0; i < M; i++) if (TAS[i].ac[0].h || TAS[i].ac[1].h) n = i + 1; D.cic.count = n * 6; D.cic.children[0].count = n * 6; D.cic.visible = n > 0; }
    /* kuzu */
    const k = D.k; if (k.t < 1) { k.t = Math.min(1, k.t + dt / k.L); } const u = k.t, ey = u * u * (3 - 2 * u), b = k.b, B = { x: b.x, y: b.sabit ? b.y : ust(b) + b.s.x * .16, z: b.z }, f0 = GZ / (GZ - Math.min(k.a.z, B.z)), tep = Math.max(ekr(0, k.a.y + BOY_K * (k.ol || 1.6), k.a.z).y, ekr(0, B.y + BOY_K * (k.i === M ? .90 : 1.62), B.z).y), izin = Math.max(.04, (D.fin > 1.3 ? 7 : TAVAN) - tep) / f0, hop = 4 * u * (1 - u) * Math.min(k.yuk * 1.35, izin), on = k.t >= 1; const ol = k.i === M ? (D.fin > 1.4 ? 1.30 : .90) : 1.62; k.oi = MV.yak(k.oi ?? 0, k.i, 6, dt); k.ol = MV.yak(k.ol ?? ol, ol, 4, dt);
    if (on && !k.indi && k.a !== k.b) { k.indi = 1; indi(); } k.x = K(k.a.x, B.x, ey); k.y = K(k.a.sabit ? k.a.y : B.y, B.y, ey) + hop; k.z = K(k.a.z, B.z, ey) + .04; if (on) k.y = B.y;
    yay(k.sek, 1, 4.2, .34, dt); const sq = sik(k.sek.x, .72, 1.28), c = ctx.arkadas; if (c) {
      const g = c.grup, th = k.takla ? 2 * PI * ey : k.ttk ? 2 * PI * yum(0, 1, k.ttk) : 0, h = 1.48 * k.ol * .5; if (k.ttk) { k.ttk += dt / .55; if (k.ttk >= 1) k.ttk = 0; } const ek = k.ttk ? sin(PI * k.ttk) * (D.fin > 1.2 ? 1.7 : .35) : 0;
      g.position.set(k.x + sin(th) * h, k.y + ek + h - Math.cos(th) * h, k.z); g.rotation.z = th; g.scale.set(k.ol / Math.sqrt(sq), k.ol * sq, k.ol / Math.sqrt(sq)); k.sas = Math.max(0, (k.sas || 0) - dt);
      if (D.fin) { if (D.fin < 3.6) kuzuDurum('sevin'); else kuzuDurum('dans', { vurus: vur }); } else if (k.t < 1 && k.a.x !== b.x) kuzuDurum('kos', { yon: -1 }); else if (D.kim === 'arkadas') { /* cal: demo olayında */ } else { kuzuDurum('dinle'); }
      if (c.bak && !D.fin) { const s = TAS[Math.min(N - 1, k.i + 1)]; k.i === M ? c.bak(-6, 2.6) : D.kim === 'feza' && sin(t * .7) > -.2 ? c.bak(s.x, s.y + .6) : c.bak(null); }
      const gy = on ? ust(b) + .02 : (k.i === M && k.t > .5 ? -9 : zemin(k.x, k.z) + .06); D.gol.koy(0, k.x, gy, k.z + .10, .62 * k.ol * (on ? 1 : .8), .34, -1.15); }
    if (ctx.feza) { const p = ctx.feza.grup.position; D.gol.koy(1, p.x, zemin(p.x, p.z) + .03, p.z, .0001); }
    ctx.uyeler.forEach((o, i) => { const p = o.kar.grup.position; D.gol.koy(2 + i, p.x, p.y + .02, p.z + .05, .55 * o.kar.grup.scale.x); });
    /* ördekler: kuzunun ardında kuyruk */
    for (let i = 0; i < 5; i++) { const o = D.O[i], gz = i < D.nO ? 1 : 0; if (o.gec > 0) { o.gec -= dt; if (o.gec <= 0 && o.h !== undefined) { o.a = o.s ?? o.i; o.b = o.i = o.h; o.t = 0; o.L = .34; } } if (o.gz > 0) { o.gz -= dt; if (o.gz <= 0) { o.zv = 4.4; o.gz = D.fin ? .9 + .1 * i : 0; } } o.zv -= 14 * dt; o.zip += o.zv * dt; if (o.zip <= 0) { o.zip = 0; if (o.zv < 0) o.zv = 0; }
      if (o.t < 1) o.t = Math.min(1, o.t + dt / o.L); o.s = K(o.a, o.b, o.t * o.t * (3 - 2 * o.t)); const p = tasYer(o.s), s = (i ? .52 : .66) * 1 * gz, dy = zemin(p.x, p.z + .8), h = 4 * o.t * (1 - o.t) * .55 + o.zip, son = D.fin ? 1 : 0; koy(D.ordek, i, p.x, dy + .05 + h, p.z + .92, 0, PI + .35 - son * .6, .05 * sin(vur * PI + i) + (o.t < 1 ? .18 * sin(o.t * 12) : 0), s * (1 - .03 * nab), s * (1 + .05 * nab), s); D.gol.koy(8 + i, p.x, dy + .04, p.z + .92, .42 * s + .0001); }
    /* değirmen, balon, kuşlar, gökkuşağı */
    D.kh.v += ((D.k.t < 1 || m.hiz ? .75 : .22) - D.kh.v) * (1 - Math.exp(-dt * .9)); D.kh.a -= D.kh.v * dt; D.kanat.rotation.z = D.kh.a; { const z = -50; D.balon.position.set(dunX(6.35, z) + 1.2 * sin(t * .13), dunY(6.15, z) + .7 * sin(t * .32), z); D.balon.rotation.set(0, t * .08, .04 * sin(t * .6)); }
    S.kusYur(dt, t); const gu = D.gk.material.uniforms.uG; if (D.gkh !== undefined) { gu.value = MV.yak(gu.value, D.gkh ? 1.05 : 0, D.gkh ? 1.6 : 6, dt); D.gk.visible = gu.value > .01; }
    if (D.fin) { D.fin += dt; if (D.coz && D.fin > 4.3) { D.coz(); D.coz = null; } if ((D.fk = (D.fk || 0) - dt) < 0 && D.fin < 9) { D.fk = .35; D.sac.at((D.fin * 3 | 0) % 2, -4 + 8 * MV.rnd(), 5.2, -5, 5, { renk: RENK, hiz: 2, yuk: 1, yer: 1.6, surt: .8, yay: 2.5, boy: .17, omur: 2.6 }); } }
    D.sac.guncelle(dt);
  }
  function olay(ad, v) {
    if (!D || !D.O) return;
    if (ad === 'sarki') basla(v.basamak || 1);
    else if (ad === 'nota') { D.sure = v.sure || 1; D.renk = MV.TUS[v.key] ? MV.TUS[v.key].renk : '#ffcf1f'; D.kh.v += .35; }
    else if (ad === 'ilerleme') { if (v.p > 0 && !D.fin) adim(v.p, v.i); }
    else if (ad === 'cumle') D.kim = v.kim;
    else if (ad === 'demo') { D.kim = 'arkadas'; kuzuDurum('cal', { vurus: 1 }); D.k.sek.v += 2.2; const t = TAS[D.k.i]; D.sac.at(4, t.x + .5, t.y + 1.5, t.z + .5, 3, { renk: [MV.TUS[v.key].renk, '#fff7c8'], hiz: 1.2, yuk: 1.4, yer: .6, boy: .20, omur: .8 }); }
    else if (ad === 'uzun') { D.sac.at(1, D.k.x, D.k.y + 1.4, D.k.z + .3, 6, { renk: [D.renk, '#fff2a0'], hiz: 1.8, yuk: 2.4, boy: .17 }); }
    else if (ad === 'yanlis') { D.k.kaf = 1; }
    else if (ad === 'sonuc') final(); else if (ad === 'ekran' && v.ad === 'menu') { basla(2); D.k.i = 0; }
  }
  /* dokununca tepki */
  S.dinle(1, 'sahnedokun', v => {
    const p = MV.dunya(v.x, v.y, pB), k = D.k, a = ekr(k.x, k.y + 1, k.z), yk = (x, y, z, r) => { const q = ekr(x, y, z); return Math.hypot(q.x - p.x, q.y - p.y) < r; };
    if (Math.hypot(a.x - p.x, a.y - p.y) < 1.1) { if (!k.ttk && k.t >= 1) { k.ttk = .001; k.sek.v += 5; D.sac.at(0, k.x, k.y + 1, k.z + .4, 6, { renk: RENK, hiz: 1.8 }); } return; }
    if (Math.abs(p.x + 6.75) < 1.7 && p.y > 3.8) { D.kh.v += 7; D.sac.at(0, D.kanat.position.x, D.kanat.position.y, D.kanat.position.z + .6, 9, { renk: RENK, hiz: 5, yuk: 2, yer: 2, boy: .24, omur: 1.6 }); return; }
    if (D.O.some((o, i) => { const q = tasYer(o.s); return i < D.nO && yk(q.x, zemin(q.x, q.z) + .5, q.z, .75); })) { D.O.forEach((o, i) => o.gz = .02 + .08 * i); return; }
    if (D.K && D.K.some(q => yk(q.b.x, q.b.y + .3, q.b.z, .7))) { D.K.forEach((q, i) => { if (q.q >= 1) q.bek = .05 + .15 * i; }); return; }
    const d = DELIK.findIndex(q => yk(q.x, q.y + .5, q.z, 1.0)); if (d >= 0 || p.y > .6 && p.y < 3) { kostebek(d >= 0 ? (D.KO.yer === d ? 1 - d : d) : p.x > 1.5 ? 0 : 1); return; }
    D.sac.at(0, dunX(p.x, -4), dunY(p.y, -4), -4, 6, { renk: RENK, hiz: 1.6, yer: 2 });
  });
  const oy = (X, z, s) => { const x = dunX(X, z); return [x, zemin(x, z) + .06, z, s]; };
  (MV.sahne = MV.sahne || {})[1] = { arkadasBende: true, kur, guncelle, olay, orkestraYer: [oy(6.0, -2.0, .92), oy(-2.7, -2.1, .85), oy(7.35, -2.6, .92), oy(6.75, -5.4, .9), oy(-3.0, -3.7, .8), oy(-7.6, -4.0, .9), oy(7.9, -5.4, .85), oy(-5.0, -6.4, .85), oy(-1.7, -3.2, .75)],
    olc() { const k = D.k, o = ctx.arkadas.grup; return { ust: ekr(0, o.position.y + BOY_K * o.scale.y, k.z).y, alt: ekr(0, o.position.y, k.z).y, i: k.i }; }, bitti: () => D && D.fin > 1, hedef() { const k = D && D.k; if (!k) return { x: 0, y: 4 }; const b = TAS[Math.min(N - 1, k.i)]; return ekr(b.x, b.y + .3, b.z); }, bitis() { return new Promise(t => { if (D) D.coz = t; else t(); }); }, sok() { if (D && D.coz) D.coz(); aktif = false; S.birak(G); D = G = null; } };
})();
