/* SAHNE 3 — Gökteki konser salonu: bulutların üstünde perdeli bir sahne ve beş kişilik bulut korosu (Do Re Mi Fa Sol soldan sağa, alçaktan yükseğe). Her nota kendi bulutunu söyletir,
   perdeyi biraz daha açar, sahne kenarında o notanın renginde bir lamba yakar ve kemancı tavşanı bulut merdivende bir basamak çıkarır. Ortada bir bulut hapşırır. Final: tavşan sahneye uçar, gökkuşağı doğar, balina zıplar.
   Gök, adalar, balonlar, balina Pırıl'ın gök dünyasından uyarlandı. Kaynak: uretim/sahne2/ (kur3.py). Sahibi: sahne2. */
(function () {
  'use strict';
  const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), kar = (a, b, t) => a + (b - a) * t, rgb = s => { const n = parseInt(s, 16); return new THREE.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); }, L3 = s => new THREE.Color('#' + s);
  const u = { uT: { value: 0 }, uZ: { value: 0 }, uSev: { value: 0 }, uSuru: { value: new THREE.Vector3() }, uKuyruk: { value: 0 } };
  let grup = null, atik = [], balina = null, sev = 0, balT = 6, kamera = null, atlas = null;

  /* ---------- gökyüzü: bakış yönüne bağlı (kamera kayınca durur, en uzak katman) ---------- */
  const GUNES = new THREE.Vector2(-.15, .055);
  function gokyuzu() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const m = new THREE.ShaderMaterial({
      uniforms: { uT: u.uT, uSev: u.uSev, uTers: { value: new THREE.Matrix4() }, uGun: { value: GUNES } }, depthTest: false, depthWrite: false, toneMapped: false,
      vertexShader: 'uniform mat4 uTers; varying vec3 vD; void main(){ vec4 a=uTers*vec4(position.xy,1.,1.); vec4 b=uTers*vec4(position.xy,-1.,1.); vD=a.xyz/a.w-b.xyz/b.w; gl_Position=vec4(position.xy,.9999,1.); }',
      fragmentShader: `precision highp float; varying vec3 vD; uniform float uT,uSev; uniform vec2 uGun;
      float hs(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      float fb(vec2 p){ return gr(p)*.55+gr(p*2.1+7.)*.29+gr(p*4.3+3.)*.16; }
      void main(){
        vec2 q=vD.xy/max(-vD.z,1e-3); float e=q.y;
        vec3 c=mix(vec3(1.,.78,.60),vec3(1.,.895,.71),smoothstep(-.07,.045,e)); c=mix(c,vec3(.80,.925,.93),smoothstep(.03,.13,e)); c=mix(c,vec3(.56,.83,.955),smoothstep(.10,.23,e)); c=mix(c,vec3(.41,.70,.93),smoothstep(.20,.42,e));
        vec2 d=q-uGun; float r=length(d), a=atan(d.x,d.y);
        float is=.5+.5*sin(a*13.+.6*sin(a*5.)+uT*.045); is=smoothstep(.42,.62,is)*smoothstep(.03,.12,r)*exp(-r*5.2); c+=vec3(1.,.80,.48)*is*(.13+.12*uSev);
        c=mix(c,vec3(1.,.95,.74),exp(-r*r*58.)*.72); c=mix(c,vec3(1.,.985,.87),exp(-r*r*420.)*.55);
        /* ince tül bulutlar: fırça izi gibi, iki basamak */
        vec2 p=vec2(q.x*5.+e*4.-uT*.006,e*34.-q.x*3.); float n=fb(p+vec2(fb(p*.6)*1.6,0.)), ma=smoothstep(.06,.11,e)*(1.-smoothstep(.26,.36,e)), w=fwidth(n)+.012;
        float t1=smoothstep(.60-w,.60+w,n), t2=smoothstep(.69-w,.69+w,n); c=mix(c,vec3(1.,.90,.84),t1*ma*.42); c=mix(c,vec3(1.,.97,.90),t2*ma*.55);
        c=mix(c,vec3(1.,.985,.90),smoothstep(.0290,.0278,r)*.97);
        c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.; gl_FragColor=vec4(c,1.); }` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -100; o.onBeforeRender = (r, s, k) => { m.uniforms.uTers.value.copy(k.matrixWorld).setPosition(0, 0, 0).multiply(k.projectionMatrixInverse); }; return o;
  }

  /* ---------- bulut çizimleri: bir kez çizilir. R: kenara uzaklık, G: ışık, B: öndeki tomurcuğun kıvrım çizgisi ----------
     0-3 göğde gezen bulutlar, 4-7 bulut denizinin sırtları (altı yok, dolguya karışır) */
  const BUL = [
    [[-1.15, -.14, .30], [-.62, .16, .42], [.06, .34, .52], [.66, .12, .42], [1.18, -.14, .32], [-.80, -.20, .34], [.92, -.24, .30], [-.22, -.12, .44], [.42, -.20, .38]],
    [[-1.30, -.24, .22], [-.92, -.04, .33], [-.36, .10, .40], [.30, .34, .48], [.86, .06, .38], [1.28, -.20, .26], [-.55, -.22, .32], [.10, -.12, .42], [.66, -.24, .34]],
    [[-.80, -.14, .28], [-.26, .12, .38], [.30, .02, .34], [.76, -.18, .26], [-.42, -.22, .28], [.12, -.20, .32]],
    [[-1.34, -.22, .26], [-.96, .04, .36], [-.40, .30, .46], [.24, .16, .42], [.76, .22, .40], [1.24, -.12, .32], [-.66, -.16, .38], [-.02, -.18, .40], [.56, -.20, .38], [1.0, -.28, .24]],
    [[-1.10, -.34, .55], [-.70, .06, .46], [-.16, .36, .50], [.40, .10, .50], [.92, -.18, .50], [-.42, -.14, .44], [.10, -.10, .42], [1.30, -.52, .48], [-1.32, -.62, .45], [.60, -.42, .46], [-.80, -.50, .46], [-.10, -.56, .52]],
    [[-1.20, -.50, .50], [-.76, -.18, .44], [-.30, -.02, .40], [.16, .24, .46], [.62, .38, .42], [1.02, -.04, .48], [1.34, -.50, .44], [.40, -.14, .42], [-.52, -.52, .46], [.05, -.52, .50], [.78, -.50, .48]],
    [[-1.34, -.44, .42], [-.88, -.18, .44], [-.36, -.06, .46], [.18, -.20, .42], [.62, -.02, .44], [1.10, -.24, .44], [1.42, -.50, .36], [-.62, -.50, .44], [-.05, -.52, .46], [.48, -.50, .44], [.98, -.58, .42]],
    [[-1.38, -.52, .38], [-.98, -.22, .42], [-.46, -.26, .38], [.02, -.02, .48], [.56, -.24, .40], [1.02, -.16, .42], [1.40, -.48, .38], [-.72, -.58, .40], [-.20, -.54, .42], [.34, -.56, .42], [.84, -.60, .42]]];
  function bulutAtlasi(cizici) {
    const h = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    let g = ''; BUL.forEach((b, i) => { g += (i ? 'else ' : '') + `if(n<${i}.5){ ${b.map(p => `top(${p.map(x => x.toFixed(3)).join(',')});`).join(' ')} }\n`; });
    const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `precision highp float; varying vec2 vU; vec2 A; float D,G,C;
      void top(float x,float y,float r){ vec2 p=A-vec2(x,y); float an=atan(p.y,p.x), rr=r*(1.+.030*sin(an*3.+x*9.)+.016*sin(an*7.+y*17.)), d=length(p)-rr;
        float sh=clamp(dot(p/r,normalize(vec2(-.62,.78)))*.5+.50,0.,1.), o=smoothstep(.015,-.07,d); sh=mix(sh,clamp(.60+(A.y+.05)*.58-A.x*.12,0.,1.),.46);
        float ust=smoothstep(-.25,.35,p.y/r-.35*abs(p.x/r+.15)), ic=smoothstep(.02,-.05,D);
        C*=smoothstep(-.03,.0,d); C=max(C,smoothstep(.030,.010,abs(d+.004))*ust*ic);
        G=mix(G,sh,o); { float a=D,k=.07,q=max(k-abs(a-d),0.)/k; D=min(a,d)-q*q*k*.25; } }
      void main(){ vec2 k=floor(vU*vec2(2.,4.)), f=fract(vU*vec2(2.,4.)); float n=k.x+2.*k.y; A=(f-.5)*vec2(4.,2.); D=9.; G=0.; C=0.;
        ${g} if(n<3.5){ float tb=A.y+.46+.035*sin(A.x*4.+n), a=D,b=-tb,q=max(.18-abs(a-b),0.)/.18; D=max(a,b)+q*q*.045; G*=smoothstep(-.05,.42,tb)*.70+.30; } else G*=smoothstep(-.80,-.05,A.y);
        gl_FragColor=vec4(clamp(.5-D*1.6,0.,1.),G,C,1.); }` });
    const s = new THREE.Scene(), geo = new THREE.PlaneGeometry(2, 2), o = new THREE.Mesh(geo, m); o.frustumCulled = false; s.add(o);
    const e = cizici.getRenderTarget(); cizici.setRenderTarget(h); cizici.render(s, new THREE.Camera()); cizici.setRenderTarget(e); geo.dispose(); m.dispose(); return h;
  }
  /* L: [{h: hücre, x, y, z, b: boy, en, t: ters, hiz, ort}] veya {dolgu, y, z}. renk: [ışık, orta, gölge, dip, çizgi] */
  function bulutKatmani(L, renk, sira, o) {
    o = o || {}; const P = [], A = [], B = [], I = [], rnd = MV.rasgele(31 - sira);
    for (const b of L) { const n = P.length / 3; for (let j = 0; j < 4; j++) { const sx = j % 2 ? 1 : -1, sy = j > 1 ? 1 : -1; if (b.dolgu) { P.push(sx * 400, sy > 0 ? b.y : b.y - 90, b.z); A.push(0, 0, 0, 0); B.push(9, 0, 1, 0); } else { P.push(b.x, b.y, b.z); A.push(sx * b.b * (b.en || 1) * 2, sy * b.b, (b.t ? -sx : sx), sy); B.push(b.h, b.hiz || 0, b.ort || 1, rnd() * 6.28); } } I.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 4)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({
      uniforms: { uT: u.uT, uSev: u.uSev, uTx: { value: atlas.texture }, uC: { value: renk.map(rgb) }, uDon: { value: new THREE.Vector2(o.x0 || -90, o.x1 || 120) }, uDip: { value: new THREE.Vector2(o.dip0 || -20, o.dip1 || -60) }, uSal: { value: o.sal || 0 }, uKal: { value: o.kal || 1 } }, toneMapped: false, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 aA,aB; uniform float uT,uSev,uSal; uniform vec2 uDon; varying vec2 vU,vS; varying vec4 vB; varying float vY;
      void main(){ vec3 p=position; if(aB.y!=0.) p.x=mod(p.x-uDon.x+uT*aB.y,uDon.y-uDon.x)+uDon.x; if(aB.x<8.5){ float s=1.+.012*sin(uT*.5+aB.w); p.y+=(uSal+.0)*sin(uT*.32+aB.w)+uSev*uSal*1.5*abs(sin(uT*3.+aB.w)); p.xy+=aA.xy*s; }
        vS=aA.zw; vU=(vec2(aA.z,aA.w)*.494+.5+vec2(mod(aB.x,2.),floor(aB.x*.5)))/vec2(2.,4.); vB=aB; vY=p.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
      fragmentShader: `precision highp float; uniform sampler2D uTx; uniform vec3 uC[5]; uniform vec2 uDip; uniform float uKal; varying vec2 vU,vS; varying vec4 vB; varying float vY;
      void main(){ vec3 dip=mix(uC[2],uC[3],smoothstep(uDip.x,uDip.y,vY)); if(vB.x>8.5){ gl_FragColor=vec4(dip,1.); return; }
        vec4 t=texture2D(uTx,vU); float w=clamp(fwidth(t.r)*.8,.004,.25), a=smoothstep(.5-w,.5+w,t.r)*vB.z; float srt=step(3.5,vB.x); a*=mix(1.,smoothstep(-.80,-.42,vS.y),srt); if(a<.004) discard;
        float n=t.g, wg=fwidth(n)*.8+.006; vec3 c=mix(uC[2],uC[1],smoothstep(.27-wg-.02,.27+wg+.02,n)); c=mix(c,uC[0],smoothstep(.535-wg,.535+wg,n));
        c=mix(c,min(uC[0]*1.05+.03,1.),smoothstep(.80-wg,.80+wg,n)*.8);
        c=mix(c,mix(uC[2],uC[4],.45),t.b*.55*mix(1.,smoothstep(-.45,-.1,vS.y),srt));
        float cz=(1.-smoothstep(.5+w+(w*1.1+.010)*uKal,.5+w+(w*2.4+.016)*uKal,t.r)); c=mix(c,uC[4],cz*mix(1.,smoothstep(-.55,-.15,vS.y),srt));
        c=mix(c,dip,srt*(1.-smoothstep(-.62,-.22,vS.y))); gl_FragColor=vec4(c,a); }` });
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = sira; return e;
  }

  /* sırt sırası: dolgunun üst kenarını örten, üst üste binen alçak bulutlar */
  const sira = (x0, x1, y, b, z, tohum) => { const r = MV.rasgele(tohum), L = []; for (let x = x0, i = 0; x < x1; x += b * (1.75 + .5 * r()), i++) L.push({ h: 4 + (i * 3 + tohum) % 4, x, y: y + b * .22 * (r() - .5), b: b * (.88 + .28 * r()), t: r() < .5 ? 1 : 0, z }); return L; };

  /* ---------- 3B parçalar: tek ağda toplanır, hareketi köşe bilgisi taşır ----------
     aO: (tür, ağırlık, faz, hız/boy) 1 bayrak · 2 dönen · 4 kanat · 5 balon · 6 kuyruk; aV: (eksen xyz, süzülme fazı) */
  const HB = 'attribute vec4 aO,aV; uniform float uT,uZ,uSev,uKuyruk; uniform vec3 uSuru; vec2 dn2(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(c*p.x-s*p.y,s*p.x+c*p.y); }\n';
  const HK = `{ vec3 q=transformed; float n=aO.x, w=aO.y;
    if(n>.5){
      if(n<1.5){ float f=uZ*4.2-w*5.+aO.z; q.y+=w*aO.w*(.22*sin(f)-.10*w); q.z+=w*aO.w*.35*sin(f+1.); }
      else if(n<2.5) q.xy=aV.xy+dn2(q.xy-aV.xy,uZ*aO.w+aO.z);
      else if(n<4.5){ float f=uT*aO.w+aO.z, a=.30+.62*sin(f)*smoothstep(-.35,.25,sin(uT*.55+aO.z*.7)); a+=.35*abs(w)*.25*cos(f); float l=abs(w); q.y+=l*sin(a); q.z=aV.z+(q.z-aV.z)*cos(a); q+=uSuru+vec3(.7*sin(uT*.5+aO.z),.35*sin(uT*.8+aO.z*1.7)-.12*sin(f),0.); }
      else if(n<5.5){ q.xy=aV.xy+dn2(q.xy-aV.xy,.045*sin(uT*.6+aO.z)*(1.+uSev*2.)); q.x+=aO.w*sin(uT*.055+aO.z); q.y+=.9*sin(uT*.33+aO.z*2.)+uSev*1.2*sin(uT*1.6+aO.z); }
      else q.y+=w*w*uKuyruk*aO.w;
    }
    if(aV.w>0.) q.y+=.55*sin(uT*.42+aV.w*3.7); transformed=q; }
    `;
  function hareket(m, ek) { const e = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = s => { e(s); Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace(/void main\(\)\s*\{/, HB + 'void main(){').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + HK).replace('#include <defaultnormal_vertex>', 'if(aO.x>1.5&&aO.x<2.5) objectNormal.xy=dn2(objectNormal.xy,uZ*aO.w+aO.z);\n#include <defaultnormal_vertex>'); if (ek) ek(s); }; m.customProgramCacheKey = () => k() + 'gok' + (ek ? 'p' : ''); return m; }
  /* uv.x = tür*2 + u(0..1), uv.y = v */
  const DESEN = `float tu=floor(vU.x*.5+.001), a=vU.x-tu*2., b=vU.y; vec3 c0=c; float lek=gr(p.xy*.55+p.z)*.6+gr(p.xy*1.7+3.)*.4;
    if(tu<.5){ c=mix(c,c*vec3(.93,.89,.96),smoothstep(.45,.62,lek)*.7); }
    else if(tu<1.5){ vec2 q=vec2(a*uTas.x,b*1.15); float s=floor(q.y); q.x+=.5*mod(s,2.)+hs(vec2(s,2.))*.3; vec2 i=vec2(floor(q.x),s), f=fract(q); float h=hs(i+4.);
      vec2 g2=min(f,1.-f)/vec2(1.,1.15); float ke=1.-sb(.085,min(g2.x,g2.y)); c=mix(c,c*(h>.5?vec3(.95,.90,.95):vec3(1.05,1.03,.98)),step(.62,abs(h-.5)*2.)); c=mix(c,c0*vec3(.80,.66,.80),ke*step(.40,hs(i+9.))*.75); }
    else if(tu<2.5){ vec2 q=vec2(a*uTas.y,b*1.5); float s=floor(q.y); q.x+=.5*mod(s,2.); vec2 f=fract(q)-vec2(.5,.95); float h=hs(vec2(floor(q.x),s)); float r=length(f*vec2(1.,.92)); c=mix(c*vec3(.70,.66,.82),c*(1.+.10*(h-.5)),1.-sb(.60,r)); c=mix(c,min(c*1.18+.02,1.),(1.-sb(.40,r))*sb(.28,r)*.35); }
    else if(tu<3.5){ float n=gr(p.xz*1.3)*.6+gr(p.xz*3.1)*.4; c=mix(c,c*vec3(.80,.93,.82),ks(.55,n)*.6); c=mix(c,min(c*vec3(1.16,1.08,.95),1.),ks(.66,gr(p.xz*2.2+9.))*.6); c=mix(c,c0*vec3(.72,.86,.78),ks(.55,b)*.55); }
    else if(tu<4.5){ float s=p.y*.50+.30*sin(p.x*.55+p.z)+.13*sin(p.x*1.7+2.); float i=floor(s); c*=mix(.93,1.07,hs(vec2(i,1.))); c=mix(c,c0*vec3(.74,.62,.76),(1.-sb(.09,fract(s)))*step(.52,gr(vec2(p.x*.8+i*3.,i)))*.75); c=mix(c,min(c*1.12+.03,1.),(1.-sb(.30,abs(fract(s)-.26)))*step(.60,gr(vec2(p.x*.6+i*5.,i+7.)))*.55); c=mix(c,c0*vec3(.70,.66,.80),(1.-smoothstep(.02,.16,b))*.75); }
    else if(tu<5.5){ duz=1.; isl=0.; vec2 q=vec2(a,b)*2.-1.; c=mix(c,c*vec3(1.,.80,.62),smoothstep(-.4,1.,-q.y)); }
    else if(tu<6.5){ float k=a*12., i=floor(k), f=fract(k); c=mix(c,R(255.,244.,222.),mod(i,2.)); float z=abs(fract(a*24.)-.5)*.10; float ba=ks(.50+z,b)*(1.-ks(.66-z,b)); c=mix(c,mix(c0*vec3(.62,.52,.80),R(255.,214.,96.),ks(.545+z,b)*(1.-ks(.615-z,b))),ba); c=mix(c,c*vec3(.78,.68,.84),(1.-sb(.06,min(f,1.-f)))*.7); }
    else if(tu<7.5){ duz=.75; isl=0.; float k=clamp(a,0.,.999)*6.; int i=int(k); c=i==0?R(255.,138.,146.):i==1?R(255.,186.,122.):i==2?R(255.,232.,140.):i==3?R(158.,228.,160.):i==4?R(132.,208.,250.):R(190.,166.,248.); float f=fract(k); c=mix(c,min(c*1.12+.05,1.),(1.-ks(.34,f))*.55); c=mix(c,c*vec3(.86,.80,.92),ks(.84,f)*.6); }
    else if(tu<8.5){ duz=.8; isl=0.; float s=a*9.+.5*gr(vec2(a*9.,b*2.-uAk*1.2)); float n=gr(vec2(s*1.3,b*2.2+uAk*2.6)); c=mix(R(150.,214.,244.),R(214.,242.,252.),ks(.46,n)); c=mix(c,vec3(1.),ks(.64,n)); c=mix(c,vec3(1.),smoothstep(.80,1.,b)*.9); }
    else if(tu<9.5){ vec2 q=vec2(a*26.,b*13.); float s=floor(q.y); q.x+=.5*mod(s,2.); vec2 i=vec2(floor(q.x),s), f=fract(q)-vec2(.5,.10); float h=hs(i); float r=length(f*vec2(1.05,.95)); c=mix(c,c*vec3(.80,.74,.88),sb(.50,r)*(1.-sb(.60,r))*step(.50,h)*.9); c=mix(c,min(c*1.15+.03,1.),step(.82,h)*(1.-sb(.44,r))*.6); }
    else if(tu<10.5){ vec2 q=vec2(a*22.,b*7.); float s=floor(q.y); q.x+=.5*mod(s,2.); vec2 f=abs(fract(q)-.5); c=mix(c,c*vec3(.66,.52,.56),sb(.40,max(f.x,f.y))*.8); }
    else { float k=dot(vNo,vec3(0.,-1.,.12)); c=mix(c,R(255.,246.,236.),ks(.18+.05*sin(p.x*3.),k)); float bn=step(.78,hs(floor(p.xy*1.5)+2.)); vec2 f=fract(p.xy*1.5)-.5; c=mix(c,R(238.,246.,255.),bn*(1.-ks(.15,length(f)))*(1.-ks(.05,k))*step(-.2,vNo.y)*.8); float ol=abs(fract(p.x*1.6)-.5); c=mix(c,R(226.,196.,220.),(1.-sb(.07,ol))*ks(.42,k)*.8); }
    `;
  function malzeme(pus, renk, alt) { // pus: uzaklık tülü gücü; alt: [y0, y1, güç] dibi bulut rengine karışır
    const m = MV.boya({ isl: .22, yum: .035, ortam: false, desen: DESEN, u: { uTas: { value: new THREE.Vector2(16, 18) }, uAk: u.uT } }); m.vertexColors = true;
    const P = { value: new THREE.Vector4(pus, alt[0], alt[1], alt[2]) }, C = { value: L3(renk) }; m.userData.yerel = 1;
    return hareket(m, s => { s.uniforms.uPus = P; s.uniforms.uPusC = C; s.fragmentShader = s.fragmentShader.replace('varying vec3 vP,', 'uniform vec4 uPus; uniform vec3 uPusC; varying vec3 vP,').replace('outgoingLight=r;', 'outgoingLight=mix(r,uPusC,clamp(uPus.x+uPus.w*(1.-smoothstep(uPus.y,uPus.z,vP.y)),0.,1.));'); });
  }
  const mat4 = (x, y, z, s, rx, ry, rz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), Array.isArray(s) ? V(...s) : V(s || 1, s || 1, s || 1));
  function Yigin() {
    const L = [], o = { L, ust: null, ek: null }; // ust: ortak dönüşüm, ek: ortak hareket
    o.koy = (g, renk, k) => { k = Object.assign({}, o.ek, k); if (k.w) { const p = g.attributes.position, W = []; for (let i = 0; i < p.count; i++) W.push(k.w(p.getX(i), p.getY(i), p.getZ(i))); g.setAttribute('aW', new THREE.Float32BufferAttribute(W, 1)); } if (k.m) g.applyMatrix4(k.m); if (o.ust) g.applyMatrix4(o.ust); if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); MV.yumusakN(g); L.push([g, renk, k]); };
    o.geo = async (L) => { let n = 0, q = 0; L.forEach(a => { n += a[0].attributes.position.count; q += a[0].index.count; }); const F = b => new Float32Array(n * b), P = F(3), N = F(3), D = F(3), C = F(3), U = F(2), O = F(4), W = F(4), I = new Uint32Array(q), c = new THREE.Color(); let b = 0, j = 0;
      for (const [g, renk, k] of L) { const A = g.attributes, m = A.position.count, h = k.o || [0, 0, 0, 0], v = k.v || [0, 0, 0], tu = (k.tur || 0) * 2, vs = k.vs || 1, sabit = typeof renk === 'string' ? L3(renk) : null; P.set(A.position.array, b * 3); N.set(A.normal.array, b * 3); D.set(A.dn.array, b * 3); if (k.ince) for (let i = b * 3; i < (b + m) * 3; i++) D[i] *= k.ince;
        for (let i = 0; i < m; i++) { if (sabit) c.copy(sabit); else c.set('#' + renk(A.position.getX(i), A.position.getY(i), A.position.getZ(i))); C.set([c.r, c.g, c.b], (b + i) * 3); U.set([tu + (A.uv ? MV.kis(A.uv.getX(i), 0, 1) : .5), A.uv ? A.uv.getY(i) * vs : 0], (b + i) * 2); O.set([h[0], A.aW ? A.aW.getX(i) : h[1], h[2], h[3]], (b + i) * 4); W.set([v[0], v[1], v[2], k.sal || 0], (b + i) * 4); }
        for (let i = 0; i < g.index.count; i++) I[j++] = g.index.getX(i) + b; b += m; g.dispose(); if (MV.nefes) await MV.nefes(); }
      const g = new THREE.BufferGeometry(); [['position', P, 3], ['normal', N, 3], ['dn', D, 3], ['color', C, 3], ['uv', U, 2], ['aO', O, 4], ['aV', W, 4]].forEach(a => g.setAttribute(a[0], new THREE.BufferAttribute(a[1], a[2]))); g.setIndex(new THREE.BufferAttribute(I, 1)); return g; };
    return o;
  }
  /* bol: [x...] verilirse ağ o çizgilerden parçalanır, kadraj dışındaki parça çizilmez; sürü (tür 4) hep çizilir, bayrakların (tür 1) çizgisi sadeleşmez */
  async function ag3(Y, mat, cizgi, kalin, sira, bol) {
    const o = new THREE.Group(), B = new Map(), cm = hareket(MV.kontur(kalin, { renk: L3(cizgi) })); for (const q of Y.L) { let j = 0; if (q[2].o && q[2].o[0] === 4) j = -1; else if (q[2].o && q[2].o[0] === 1) j = 99; else if (bol) { q[0].computeBoundingBox(); const x = (q[0].boundingBox.min.x + q[0].boundingBox.max.x) / 2; while (j < bol.length && x > bol[j]) j++; } if (!B.has(j)) B.set(j, []); B.get(j).push(q); }
    for (const [j, L] of B) { const g = await Y.geo(L), c = j === 99 ? g : MV.sadeGeo(g, .38), a = new THREE.Mesh(g, mat), k = new THREE.Mesh(c, cm); a.renderOrder = k.renderOrder = sira; g.computeBoundingSphere(); g.boundingSphere.radius += 7; c.boundingSphere = g.boundingSphere; a.frustumCulled = k.frustumCulled = !!bol && j >= 0; o.add(a, k); } return o; }
  const torna = (N, d) => new THREE.LatheGeometry(N.map(p => new THREE.Vector2(Math.max(p[0], 1e-4), p[1])), d);
  const boru = (N, r, d, n) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(N.map(p => V(p[0], p[1], p[2] || 0))), n || 10, r, d || 6);
  function levha(K, kal) { const s = new THREE.Shape(K.map(p => new THREE.Vector2(p[0], p[1]))), g = new THREE.ExtrudeGeometry(s, { depth: kal, bevelEnabled: false }); g.translate(0, 0, -kal / 2); let y0 = 1e9, y1 = -1e9; K.forEach(p => { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); const p = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < p.count; i++) U.setXY(i, .5, (p.getY(i) - y0) / (y1 - y0)); return g; }
  const kemer = (w, h) => { const K = [[-w, 0]]; for (let i = 0; i <= 10; i++) { const a = PI - i / 10 * PI; K.push([Math.cos(a) * w, h - w + Math.sin(a) * w * 1.25]); } K.push([w, 0]); return K.reverse(); };
  /* taç: tek kapalı kabuk, çok tomurcuklu (küre yığını değil) */
  function tac(tohum, n, d) { const r = MV.rasgele(tohum), T = []; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996 + r(), k = Math.sqrt(1 - y * y); T.push(V(Math.cos(a) * k, y, Math.sin(a) * k)); } const g = new THREE.SphereGeometry(1, d, Math.round(d * .62)), p = g.attributes.position, v = V(0, 0, 0);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let m = 0; for (const t of T) m = Math.max(m, v.dot(t)); const k = .70 + .32 * Math.sqrt(MV.kis((m - .80) / .20, 0, 1)); p.setXYZ(i, v.x * k, v.y * k * (v.y < 0 ? .72 : 1), v.z * k); } g.computeVertexNormals(); return g; }
  const ton = (h, k) => { const c = parseInt(h, 16), f = i => MV.kis(Math.round((c >> i & 255) * k + (k > 1 ? 10 * (k - 1) * 10 : 0)), 0, 255); return (1 << 24 | f(16) << 16 | f(8) << 8 | f(0)).toString(16).slice(1); };
  /* boyalı bitkiler: pembe ve şeftali taç, sarmaşıklar, saksılar; kameraya döner. BL: [x, y, z, hücre, en, süzülme fazı, ayna] */
  let BL = []; const HB2 = [[0, 0, 512, 512, .5, .5], [512, 0, 512, 512, .5, .5], [0, 512, 256, 512, .5, .97], [256, 512, 256, 512, .5, .97], [512, 512, 256, 256, .5, .04], [768, 512, 256, 256, .5, .04], [512, 768, 256, 256, .5, .04], [768, 768, 256, 256, .5, .04]];
  function bitkiDoku() {
    const t = document.createElement('canvas'); t.width = t.height = 1024; const c = t.getContext('2d'), r = MV.rasgele(19), YB = MV.yaprakBoya, MK = '#5a3560'; c.lineJoin = c.lineCap = 'round';
    const hucre = (i, f) => { const [x, y, w, h] = HB2[i]; c.save(); c.translate(x, y); c.beginPath(); c.rect(1, 1, w - 2, h - 2); c.clip(); f(); c.restore(); };
    hucre(0, () => { c.translate(6, 6); YB.tac(c, 500, r, { murekkep: '#7a3a6c', koyu: '#d3709f', orta: '#f497bd', acik: '#ffbdd4', isik: '#ffe6ee', cicek: '#fffafa' }, 'top'); });
    hucre(1, () => { c.translate(6, 6); YB.tac(c, 500, r, { murekkep: '#8a4a5c', koyu: '#e08a7c', orta: '#fbae94', acik: '#ffcfae', isik: '#fff0d2', cicek: '#fffaf2' }, 'top'); });
    const cic = (x, y, q, a, b) => { for (const e of [4, 0]) for (let j = 0; j < 5; j++) { c.fillStyle = e ? MK : a; c.beginPath(); c.arc(x + Math.cos(j * 1.257 - 1.57) * q * .62, y + Math.sin(j * 1.257 - 1.57) * q * .62, q * .52 + e, 0, 7); c.fill(); } c.fillStyle = b; c.beginPath(); c.arc(x, y, q * .34, 0, 7); c.fill(); };
    const sar = cc => { const T = [[60, 300, .3], [104, 430, 1.4], [150, 480, 2.2], [196, 360, 3]]; for (const [x, boy, f] of T) { const nok = t => [x + 16 * Math.sin(f + t * 5) * t, 14 + (boy - 40) * t], L = [], n = Math.round(boy / 21); c.beginPath(); for (let i = 0; i <= 20; i++) { const p = nok(i / 20); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.strokeStyle = '#3f6a5a'; c.lineWidth = 5; c.stroke(); for (let i = n; i >= 0; i--) { const u = i / n, p = nok(u), sx = i % 2 ? 1 : -1; L.push([p[0], p[1], 46 * (1 - .42 * u) * (.9 + .2 * r()), 1.57 - sx * (.75 + .3 * r()), ['#6fc184', '#92d98a', '#57ab7e'][i % 3]]); } L.forEach(q => { YB.yaprak(c, q[0], q[1], q[2], q[3], q[4], '#2f5a56', 3.2); c.save(); c.globalAlpha = .45; YB.yaprak(c, q[0] - 2, q[1] + 1, q[2] * .7, q[3], '#c9f2a4'); c.restore(); }); }
      if (cc) [[70, 90, 0], [128, 50, 1], [176, 140, 2], [108, 230, 1], [160, 300, 0]].forEach(q => cic(q[0], q[1], 19, ['#ffb8cc', '#fffdf8', '#ffdf96'][q[2]], ['#ffd25e', '#ffc94f', '#ff9a7a'][q[2]])); };
    hucre(2, () => sar(0)); hucre(3, () => sar(1));
    const saksi = (r1, r2) => { c.beginPath(); c.moveTo(78, 176); c.quadraticCurveTo(80, 236, 104, 244); c.lineTo(152, 244); c.quadraticCurveTo(176, 236, 178, 176); c.closePath(); c.lineWidth = 9; c.strokeStyle = MK; c.stroke(); const g = c.createLinearGradient(78, 0, 178, 0); g.addColorStop(0, '#fffaf0'); g.addColorStop(.45, r1); g.addColorStop(1, r2); c.fillStyle = g; c.fill(); c.beginPath(); c.roundRect(68, 162, 120, 22, 11); c.lineWidth = 9; c.stroke(); const k = c.createLinearGradient(0, 162, 0, 184); k.addColorStop(0, '#fff0b8'); k.addColorStop(.5, '#ffcf68'); k.addColorStop(1, '#e09a52'); c.fillStyle = k; c.fill(); c.fillStyle = '#fff8ea'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, q = i % 2 ? 7 : 15; c.lineTo(128 + Math.cos(a) * q, 213 + Math.sin(a) * q); } c.fill(); };
    const yes = L => L.forEach(q => YB.yaprak(c, 128 + q[0], 168, q[1], -q[2], q[3] ? '#6fc184' : '#8fd98c', '#2f5a56', 3.6)), sap = (x, y) => { [['#2f5a56', 9], ['#79c98a', 4]].forEach(q => { c.beginPath(); c.moveTo(128, 170); c.quadraticCurveTo(128 + (x - 128) * .3, y + 40, x, y); c.strokeStyle = q[0]; c.lineWidth = q[1]; c.stroke(); }); };
    hucre(4, () => { [[78, 82], [178, 88], [128, 50]].forEach(q => sap(q[0], q[1])); yes([[-14, 74, 2.6, 1], [14, 74, .55, 0], [-4, 62, 2.0, 0], [6, 62, 1.1, 1]]); cic(78, 82, 33, '#ffb3c8', '#ffd25e'); cic(178, 88, 33, '#fffdf8', '#ffc24f'); cic(128, 50, 36, '#ffd58c', '#f58f78'); saksi('#ffd9d6', '#e9a7b4'); });
    hucre(5, () => { for (let i = 0; i < 7; i++) { const x = 60 + i * 23, y = 44 + 22 * Math.abs(i - 3) * .7; sap(x, y + 40); for (let j = 5; j >= 0; j--) for (const e of [3.5, 0]) { c.fillStyle = e ? MK : ['#a78cf0', '#c4aefb', '#8f78e0'][j % 3]; c.beginPath(); c.ellipse(x + (j % 2 ? 6 : -6) * (1 - j * .08), y + j * 12, 9 + e, 8 + e, 0, 0, 7); c.fill(); } } yes([[-14, 66, 2.7, 1], [14, 66, .45, 0]]); saksi('#d4eef2', '#8fc4d8'); });
    hucre(6, () => { const L = [[70, 186, 40], [118, 160, 50], [172, 176, 44], [206, 206, 28], [40, 210, 26], [128, 208, 44]]; c.fillStyle = '#a980b4'; L.forEach(q => { c.beginPath(); c.arc(q[0], q[1], q[2] + 5, 0, 7); c.fill(); }); L.forEach(q => { const g = c.createRadialGradient(q[0] - q[2] * .35, q[1] - q[2] * .45, 2, q[0], q[1], q[2] * 1.1); g.addColorStop(0, '#ffffff'); g.addColorStop(.6, '#fff2ee'); g.addColorStop(1, '#f1c8d8'); c.fillStyle = g; c.beginPath(); c.arc(q[0], q[1], q[2], 0, 7); c.fill(); }); c.clearRect(0, 236, 256, 20); });
    hucre(7, () => { c.translate(8, 14); c.scale(.94, .94); YB.tac(c, 256, r, { murekkep: '#3f6a5a', koyu: '#5bb084', orta: '#7fcf8e', acik: '#a8e498', isik: '#dcf7b0' }, 'cali'); [[70, 176, 0], [118, 128, 1], [170, 168, 2], [206, 206, 0], [120, 206, 1]].forEach(q => cic(q[0], q[1], 19, ['#ffb8cc', '#fffdf8', '#cdb8ff'][q[2]], '#ffd25e')); });
    const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4; return d;
  }
  let bDoku = null;
  function bitkiAg(pus, renk, sira) {
    if (!bDoku) atik.push(bDoku = bitkiDoku()); BL.sort((a, b) => a[2] - b[2]); const P = [], U = [], M = [], I = []; for (const [x, y, z, k, w, sal, ay] of BL) { const [X, Y, W, H, ax, ae] = HB2[k], n = P.length / 3, h = w * H / W; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(q => { P.push(x + (q[0] - ax) * w, y + (q[1] - ae) * h, z); U.push((X + 2 + (ay ? 1 - q[0] : q[0]) * (W - 4)) / 1024, 1 - (Y + 2 + (1 - q[1]) * (H - 4)) / 1024); M.push(x, sal || 0, k < 2 ? (q[1] - .5) * .02 * w : k < 4 ? (1 - q[1]) * .05 * h : k === 6 ? 0 : q[1] * .025 * w); }); I.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); } BL = [];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aM', new THREE.Float32BufferAttribute(M, 3)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, toneMapped: false, uniforms: { uT: u.uT, uZ: u.uZ, uD: { value: bDoku }, uP: { value: pus }, uC: { value: L3(renk) } }, vertexShader: 'attribute vec3 aM; uniform float uT,uZ; varying vec2 vU; void main(){ vU=uv; vec3 p=position; p.x+=aM.z*sin(uZ*1.3+aM.x); p.xz+=(p.x-aM.x)*(normalize(vec2(viewMatrix[0][0],viewMatrix[2][0]))-vec2(1.,0.)); if(aM.y>0.) p.y+=.55*sin(uT*.42+aM.y*3.7); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader: `uniform sampler2D uD; uniform float uP; uniform vec3 uC; varying vec2 vU; void main(){ vec4 c=texture2D(uD,vU,-.6); if(c.a<.35) discard; gl_FragColor=vec4(mix(c.rgb,uC,uP),smoothstep(.35,.75,c.a));
        #include <colorspace_fragment>
      }` }), o = new THREE.Mesh(g, m); o.name = 'bitki'; o.frustumCulled = false; o.renderOrder = sira; return o;
  }
  function tacli(Y, x, y, z, rx, ry, rz, tohum, renk, sal) { BL.push([x, y - .06 * ry, z + rz * .5, renk === 'ffb3c4' || renk === 'ffb0bf' || renk === 'ffb0c2' ? 0 : 1, 2.75 * rx, sal, tohum % 2]); }
  const CICEK = (() => { const K = []; for (let i = 0; i < 5; i++) for (const [o, q] of [[-.36, .86], [0, 1], [.36, .86], [PI / 5, .50]]) { const a = i * PI * .4 + o; K.push([Math.cos(a) * q, Math.sin(a) * q]); } return K; })();
  function cicek(Y, x, y, z, b, renk, k) { Y.koy(levha(CICEK, .16), renk, Object.assign({ m: mat4(x, y, z, b, -.25, 0, x * 7), ince: .7 }, k)); const g = new THREE.SphereGeometry(.30, 6, 4); g.deleteAttribute('uv'); Y.koy(g, 'ffd05e', Object.assign({ m: mat4(x, y + .02, z + .10 * b, b), ince: .4 }, k)); }
  /* kenardan sarkan sarmaşık */
  function sarmasik(Y, x, y, z, boy, b, tohum, renk, cic, k) { BL.push([x, y + .04, z + .12, cic ? 3 : 2, boy * .62, k && k.sal, tohum % 2]); }
  const bayrak = (Y, x, y, z, b, renk, faz, yon) => { const K = [[0, .5], [.35, .42], [.7, .36], [1.05, .28], [.80, .03], [1.0, -.30], [.65, -.36], [.32, -.44], [0, -.5]]; const g = levha(K, .05); Y.koy(boru([[0, -1.6 * b, 0], [0, .62 * b, 0]], .06 * b, 6, 2), 'e8b45a', { m: mat4(x, y, z) }); Y.koy(g, renk, { m: mat4(x, y, z, [b * (yon || 1), b, b]), o: [1, 0, faz, b], w: X => Math.max(0, X), ince: .6 }); };

  /* ---------- bulut şatosu ---------- */
  const DUVAR = 'ffeedd', DUVAR2 = 'fbdfe2', ALTIN = 'ffd06a', MERCAN = 'ff9a8c', TURKUAZ = '6fcfd6', LILA = 'b7a2f2', PENC = 'ffcf6e';
  function sato(Y, X, y0, z, s) {
    Y.ust = mat4(X, y0, z, s);
    const D = MV.pc ? 32 : 16;
    const cati = (x, y, zz, r, h, renk, tepe) => { const N = []; for (let i = 0; i <= 12; i++) { const t = i / 12; N.push([r * 1.30 * (Math.pow(1 - t, 1.28) * .94 + .06 * (1 - t)), y + h * t - .10 * r * Math.sin(PI * Math.min(1, t * 6))]); } Y.koy(torna([[r * .9, y - .05 * r], ...N], D), renk, { tur: 2, vs: h * 1.1, m: mat4(x, 0, zz) });
      Y.koy(torna([[0, -.1], [.20, 0], [.10, .22], [.30, .46], [.24, .72], [.07, .92], [0, 1.25]].map(p => [p[0] * r * .55, p[1] * r * .7]), 10), ALTIN, { m: mat4(x, y + h - .12 * r, zz) }); if (tepe) bayrak(Y, x, y + h + r * 1.45, zz, r * .92, tepe, x, 1); };
    const pencere = (x, y, zz, w, h) => { Y.koy(levha(kemer(w * 1.38, h * 1.22), .22), 'ffffff', { m: mat4(x, y - .12, zz) }); Y.koy(levha(kemer(w, h), .22), PENC, { tur: 5, m: mat4(x, y, zz + .10), ince: .4 }); Y.koy(boru([[0, .05], [0, h * .98]], w * .09, 4, 1), 'e59a6a', { m: mat4(x, y, zz + .24), ince: .2 }); };
    const kule = (x, zz, r, h, renk, bay, pen, duv) => { const g = r * 1.18;
      Y.koy(torna([[r * 1.10, -6], [r * 1.06, 0], [r, h * .3], [r * .96, h * .86], [r * .98, h * .88]], D), duv || DUVAR, { tur: 1, vs: (h + 6) * .82, m: mat4(x, 0, zz) });
      Y.koy(torna([[r * .94, h * .86], [g, h * .925], [g * 1.06, h * .94], [g * 1.06, h * .965], [g, h * .975], [g, h * 1.0], [g * .98, h * 1.0 + .5 * r], [r * .8, h + .5 * r]], D), DUVAR2, { m: mat4(x, 0, zz) });
      Y.koy(torna([[g * 1.0, h + .02 * r], [g * 1.10, h + .06 * r], [g * 1.10, h + .15 * r], [g * 1.0, h + .19 * r]], D), ALTIN, { m: mat4(x, 0, zz) });
      cati(x, h + .5 * r, zz, r, r * 2.75, renk, bay); (pen || []).forEach(q => pencere(x + (q[0] || 0) * r, q[1] * h, zz + r * (Math.sqrt(1 - (q[0] || 0) ** 2)) * .98, r * .26, r * .95)); };
    const duvar = (x0, x1, zz, h) => { const w = x1 - x0, g = new THREE.BoxGeometry(w, h + 6, 1.4); g.translate((x0 + x1) / 2, h / 2 - 3, zz); const p = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < p.count; i++) U.setXY(i, (p.getX(i) - x0) / 34, (p.getY(i) + 6) * .82); Y.koy(g, DUVAR, { tur: 1 }); const n = Math.max(2, Math.round(w / 1.15)); for (let i = 0; i < n; i++) { const b = new THREE.BoxGeometry(w / n * .60, .95, 1.6); b.deleteAttribute('uv'); Y.koy(b, DUVAR2, { m: mat4(x0 + (i + .5) * w / n, h + .42, zz) }); } const c = new THREE.BoxGeometry(w, .32, 1.75); c.deleteAttribute('uv'); Y.koy(c, ALTIN, { m: mat4((x0 + x1) / 2, h - .18, zz) }); };
    // arkadan öne
    kule(-4.6, -4, 1.35, 15.5, LILA, null, [[0, .62]]); kule(5.0, -4, 1.25, 13.2, MERCAN, null, [[0, .6]]);
    kule(0, -2.6, 2.75, 16.5, TURKUAZ, MERCAN, [[-.45, .66], [.45, .66], [0, .40]]);
    kule(-2.9, -.6, 1.05, 11.2, MERCAN, null, [[0, .66]], 'fff3e6'); kule(3.1, -.6, 1.15, 12.4, LILA, ALTIN, [[0, .68]], 'fff3e6');
    duvar(-9.6, -5.2, 0, 4.6); duvar(5.2, 10.4, 0, 4.2); kule(-5.6, .2, 1.45, 8.6, TURKUAZ, null, [[0, .55]]); kule(5.7, .2, 1.5, 7.8, MERCAN, null, [[0, .52]]);
    kule(-10.2, .3, 1.55, 6.6, MERCAN, LILA, [[0, .5]]); kule(10.9, .3, 1.45, 5.8, TURKUAZ, ALTIN, [[0, .48]]);
    duvar(-4.4, 4.4, .7, 5.6); Y.koy(levha(kemer(2.05, 4.75), .7), 'ffffff', { m: mat4(0, -.5, 1.5) }); Y.koy(levha(kemer(1.55, 4.1), .7), 'c98a68', { tur: 10, m: mat4(0, -.5, 1.75) });
    { const K = []; for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * PI; K.push([Math.pow(Math.sin(a), 3) * .80, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 * .78]); } Y.koy(levha(K.reverse(), .5), 'ff8fa8', { m: mat4(0, 5.0, 1.7) }); }
    pencere(-3.05, 2.2, 1.45, .42, 1.4); pencere(3.05, 2.2, 1.45, .42, 1.4); Y.ust = null;
  }

  /* ---------- gökkuşağı köprüsü: uçları A ve B, tepe yüksekliği h ---------- */
  function kopru(Y, A, B, h, kal, der, k) {
    const N = 44, P = [], U = [], I = [], m = t => V(kar(A[0], B[0], t), kar(A[1], B[1], t) + h * 4 * t * (1 - t), kar(A[2], B[2], t));
    for (let i = 0; i <= N; i++) { const t = i / N, a = m(Math.max(0, t - .01)), b = m(Math.min(1, t + .01)), d = b.sub(a).normalize(), n = V(-d.y, d.x, 0).normalize(), c = m(t); [[.5, .5, 0], [-.5, .5, 1], [-.5, .5, 1], [-.5, -.5, 1], [-.5, -.5, 1], [.5, -.5, 0], [.5, -.5, 0], [.5, .5, 0]].forEach(q => { P.push(c.x + n.x * q[0] * kal, c.y + n.y * q[0] * kal, c.z + q[1] * der); U.push(q[2], t); }); }
    for (let i = 0; i < N; i++) for (let j = 0; j < 8; j += 2) { const a = i * 8 + j, b = a + 8; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); Y.koy(g, 'ffffff', Object.assign({ tur: 7 }, k));
  }

  /* ---------- yüzen ada ---------- */
  function ada(Y, x, y, z, R, H, tohum, sal, cim) {
    const r = MV.rasgele(tohum), s1 = r() * 6, s2 = r() * 6, n = MV.pc ? 72 : 40, dis = a => 1 + .10 * Math.sin(2 * a + s1) + .05 * Math.sin(5 * a + s2), k = { sal };
    const kur = (S, tur, renk, vs) => { const P = [], U = [], I = []; S.forEach(f => { for (let j = 0; j <= n; j++) { const a = j / n * 2 * PI, q = f(a); P.push(x + Math.cos(a) * q[0] * R, y + q[1], z + Math.sin(a) * q[0] * R * .62); U.push(j / n, q[2]); } }); for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); Y.koy(g, renk, Object.assign({ tur, vs }, k)); };
    const sark = a => .075 * R * (.55 + .75 * Math.pow(Math.abs(Math.sin(a * 6.5 + s1)), .7) + .35 * Math.sin(a * 3 + s2));
    kur([() => [1e-3, .10 * R, 0], a => [.45 * dis(a), .085 * R, 0], a => [.82 * dis(a), .04 * R, 0], a => [.98 * dis(a), -.01 * R, .2], a => [1.04 * dis(a), -.05 * R, .5], a => [1.03 * dis(a), -.06 * R - sark(a), 1], a => [.94 * dis(a), -.05 * R - sark(a) * .9, 1]], 3, cim || '9fdc8a');
    /* kaya: ortada uzun, kenarda kısa, köşeli sarkıtlar; her yüz ayrı gölge basamağı alır */
    const sarkit = (cx, cz, q, h, f) => { const y0 = y - .05 * R, L = [[.96, -.005], [1.04, -.16], [.80, -.38], [.74, -.50], [.44, -.76], [0, -1]], m = 7, P = [], U = [], I = [], dn = r() * 6; L.forEach((e, i) => { for (let j = 0; j < m; j++) { const a = j / m * 2 * PI + dn, w = q * e[0] * (.86 + .28 * Math.abs(Math.sin(j * 2.3 + dn + i * .35))); P.push(x + cx + Math.cos(a) * w + (i > 3 ? q * .18 * f : 0) * e[1], y0 + h * e[1] * (i && i < 5 ? .94 + .12 * r() : 1), z + cz + Math.sin(a) * w * .85); U.push(j / m, -Math.min(0, e[1])); } }); for (let i = 0; i < L.length - 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; I.push(a, b, a + m, b, b + m, a + m); }
      let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g = g.toNonIndexed(); g.computeVertexNormals(); const n = g.attributes.normal; if (n.getX(0) * Math.cos(dn) + n.getZ(0) * Math.sin(dn) < 0) { const p = g.attributes.position, uu = g.attributes.uv; for (let i = 0; i < p.count; i += 3) for (const [t, c] of [[p, 3], [uu, 2]]) for (let j = 0; j < c; j++) { const o = t.array[(i + 1) * c + j]; t.array[(i + 1) * c + j] = t.array[(i + 2) * c + j]; t.array[(i + 2) * c + j] = o; } g.computeVertexNormals(); }
      Y.koy(g, (X, YY) => YY > y - H * .22 ? 'edbd98' : YY > y - H * .55 ? 'd9a59a' : 'bd93b4', { tur: 4, sal, ince: .8 }); };
    sarkit(0, -.05 * R, .50 * R, H, s1 > 3 ? 1 : -1); for (const q of [[-.40, .10, .36, .66], [.42, .08, .38, .58], [-.70, 0, .27, .36], [.72, -.02, .26, .40], [-.16, .26, .30, .50], [.20, .28, .27, .74], [-.80, .02, .13, .18], [.80, .02, .12, .20]]) sarkit(q[0] * R, q[1] * R, q[2] * R, H * q[3] * (.88 + .24 * r()), q[0] < 0 ? 1 : -1);
    for (let i = 0; i < 4; i++) { const a = [.18, .36, .62, .85][i] * PI, q = R * 1.0 * dis(a); sarmasik(Y, x + Math.cos(a) * q, y - .04 * R, z + Math.sin(a) * q * .62 + .1, H * (.16 + .16 * r()), R * .075, tohum + i, '7cc47e', i % 2 ? 'ffb3c4' : 0, k); }
    for (let i = 0; i < 9; i++) { const a = (.08 + .84 * r()) * PI, q = R * (.45 + .5 * r()); cicek(Y, x + Math.cos(a) * q, y + .06 * R, z + Math.sin(a) * q * .60, R * .035, ['ffffff', 'ffb3c4', 'ffe08a'][i % 3], k); }
    for (const q of [[-.62, .78, .10], [.66, .72, .08], [.40, 1.0, .06]]) { const g = new THREE.DodecahedronGeometry(1, 0); g.deleteAttribute('uv'); Y.koy(g, 'c79bb0', { m: mat4(x + q[0] * R, y - H * q[1], z, [q[2] * R, q[2] * R * .8, q[2] * R * .8], s1, s2), o: [5, 0, s1 + q[0] * 5, .25], v: [x + q[0] * R, y - H * q[1], z] }); }
  }
  const agac = (Y, x, y, z, s, tohum, renk, sal) => { Y.koy(MV.supur(8, 8, t => V(Math.sin(t * 2.2 + tohum) * .10 * t, t * 1.5, 0), t => .20 * (1 - t * .5) + .12 * Math.pow(1 - t, 5), t => .20 * (1 - t * .5) + .12 * Math.pow(1 - t, 5), () => ({ x: V(1, 0, 0), y: V(0, 0, 1) })), 'b98078', { m: mat4(x, y, z, s), sal }); tacli(Y, x + .05 * s, y + 2.10 * s, z, 1.12 * s, .98 * s, .9 * s, tohum, renk, sal); };
  const selvi = (Y, x, y, z, s, sal, renk) => { const N = [[0, 0]]; for (let i = 0; i < 5; i++) { const w = .52 * Math.pow(1 - i / 5.6, .8); N.push([w * .72, .35 + i * .52], [w, .42 + i * .52], [w * .96, .55 + i * .52], [w * .62, .83 + i * .52]); } N.push([0, 3.35]); Y.koy(torna(N, 16), renk || '79c39a', { tur: 9, m: mat4(x, y, z, s), sal }); };
  function selale(Y, x, y, z, w, h, sal) { const P = [], U = [], I = [], N = 16; for (let i = 0; i <= N; i++) { const t = i / N, X = t < .12 ? 0 : 1, yy = y + .25 - h * Math.pow(t, 1.5), zz = z + Math.min(1, t * 5) * 1.1, g = w * (1 + .30 * t); for (let j = 0; j <= 6; j++) { const a = j / 6; P.push(x + (a - .5) * g + .06 * w * Math.sin(t * 9 + j) * t, yy, zz + .35 * Math.sin(a * PI)); U.push(a, t); } } for (let i = 0; i < N; i++) for (let j = 0; j < 6; j++) { const a = i * 7 + j, b = a + 7; I.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); Y.koy(g, 'ffffff', { tur: 8, sal, ince: .5 }); }
  function ev(Y, x, y, z, s, sal, cati) { Y.ust = mat4(x, y, z, s, 0, -.35); Y.ek = { sal }; const g = new THREE.BoxGeometry(2.2, 1.7, 1.8); g.translate(0, .8, 0); g.deleteAttribute('uv'); Y.koy(g, 'fff0dc'); const K = [[-1.62, -.12], [-.8, .62], [0, 1.42], [.8, .62], [1.62, -.12], [1.3, -.12], [0, 1.02], [-1.3, -.12]].reverse(); Y.koy(levha([[-1.55, 0], [1.55, 0], [.75, .72], [0, 1.45], [-.75, .72]], 2.25), cati, { m: mat4(0, 1.55, 0) }); Y.koy(levha([[-1.05, 0], [1.05, 0], [0, .98]], 2.40), 'fff0dc', { m: mat4(0, 1.52, 0), ince: .5 });
    Y.koy(levha(kemer(.34, 1.05), .16), 'b9785c', { m: mat4(-.42, 0, .92) }); Y.koy(levha(kemer(.27, .62), .16), PENC, { tur: 5, m: mat4(.52, .55, .92) }); const b = new THREE.BoxGeometry(.38, .9, .38); b.deleteAttribute('uv'); Y.koy(b, 'e9a48e', { m: mat4(.75, 2.6, -.2) }); Y.ust = Y.ek = null; }
  function degirmen(Y, x, y, z, s, sal) { Y.ust = mat4(x, y, z, s); Y.ek = { sal }; Y.koy(torna([[1.15, -.1], [1.12, 0], [.98, 1.2], [.80, 3.0], [.86, 3.1]], 22), 'fff0dc', { tur: 1, vs: 3.4 }); Y.koy(torna([[.80, 3.02], [1.08, 3.05], [1.05, 3.22], [.80, 3.75], [.42, 4.35], [0, 4.75]], 22), 'ff9a8c', { tur: 2, vs: 2.4 }); Y.koy(levha(kemer(.34, 1.0), .2), 'b9785c', { m: mat4(0, 0, 1.08, 1, -.12) }); Y.koy(levha(kemer(.24, .6), .2), PENC, { tur: 5, m: mat4(0, 1.75, .93, 1, -.1) });
    const pv = V(0, 3.15, 1.25).applyMatrix4(Y.ust), D = { o: [2, 0, tohumFaz++, .55], v: [pv.x, pv.y, pv.z] }; for (let i = 0; i < 4; i++) { const M = mat4(0, 3.15, 1.25, 1, 0, 0, i * PI / 2 + .3); Y.koy(boru([[0, 0], [0, 2.5]], .07, 6, 2), 'c98a68', Object.assign({ m: M }, D)); Y.koy(levha([[.08, .55], [.72, .62], [.80, 1.5], [.70, 2.42], [.08, 2.46]], .07), i % 2 ? 'ffffff' : 'ffd98a', Object.assign({ m: M, ince: .6 }, D)); for (const h of [.98, 1.50, 2.02]) Y.koy(boru([[.04, h, .06], [.76, h + .03, .06]], .035, 4, 1), 'c98a68', Object.assign({ m: M, ince: .2 }, D)); } Y.koy(torna([[0, .2], [.18, .14], [.24, 0], [.2, -.2], [0, -.2]].reverse(), 12), ALTIN, Object.assign({ m: mat4(0, 3.15, 1.3, 1, PI / 2) }, D)); Y.ust = Y.ek = null; }
  let tohumFaz = 0;

  /* ---------- sıcak hava balonu ---------- */
  function balon(Y, x, y, z, s, renk, faz, gez) {
    Y.ust = mat4(x, y, z, s, 0, faz); Y.ek = { o: [5, 0, faz, gez], v: [x, y + 2 * s, z] };
    const N = []; for (let i = 0; i <= 22; i++) { const t = i / 22, a = -PI / 2 + t * PI, c = Math.cos(a); N.push([2.5 * (t < .5 ? Math.pow(c, .5) * (1 - .30 * Math.pow(1 - t * 2, 2)) * (.22 + .78 * MV.yum(0, .46, t)) + .0 : c), 3.6 + (t < .5 ? 3.5 : 2.45) * Math.sin(a)]); } N[0] = [.50, .10]; Y.koy(torna(N, MV.pc ? 36 : 24), renk, { tur: 6 });
    Y.koy(torna([[.50, .12], [.62, -.08], [.55, -.12], [.45, .1]], 18), ALTIN); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .78; Y.koy(boru([[Math.cos(a) * .52, 0, Math.sin(a) * .52], [Math.cos(a) * .46, -1.15, Math.sin(a) * .46]], .03, 5, 1), 'b98058'); }
    Y.koy(torna([[0, -2.0], [.40, -2.0], [.48, -1.9], [.55, -1.2], [.62, -1.18], [.62, -1.05], [.5, -1.05], [.46, -1.2], [0, -1.2]], 18), 'e0a468', { tur: 10 }); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; Y.koy(tac(i + 3, 7, 10), i % 2 ? 'fff0d8' : renk, { m: mat4(Math.cos(a) * .60, -1.42, Math.sin(a) * .60, .13), ince: .5 }); } Y.ust = Y.ek = null;
  }
  /* ---------- kuş (turna gibi, beyaz) ---------- */
  function kusYap(Y, x, y, z, s, faz) {
    Y.ust = mat4(x, y, z, s); const h = 5.2, hr = (w) => ({ o: [4, 0, faz, h], v: [x, y, z], w });
    const M = t => V(kar(-1.15, 1.75, t), .10 * Math.sin(t * 5) + .30 * Math.pow(Math.max(0, t - .55) / .45, 1.5), 0), en = t => t < .62 ? .06 + .30 * Math.pow(Math.sin(PI * Math.min(1, t / .66)), .8) : t < .90 ? .115 + .05 * MV.yum(.78, .88, t) : .16 * Math.sqrt(Math.max(0, 1 - Math.pow((t - .90) / .10, 2))) + .01;
    Y.koy(MV.supur(22, 10, M, en, en, () => ({ x: V(0, 0, 1), y: V(0, 1, 0) })), 'fffaf4', hr(() => 0)); Y.koy(new THREE.ConeGeometry(.075, .42, 8), 'ffb45e', Object.assign(hr(() => 0), { m: mat4(1.90, .33, 0, 1, 0, 0, -PI / 2 - .1) })); { const e = new THREE.SphereGeometry(.045, 8, 6); e.translate(1.62, .40, .13); Y.koy(e, '3a2450', Object.assign(hr(() => 0), { ince: .1 })); }
    for (const yn of [1, -1]) { const K = [], n = 12, P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n, w = .52 * Math.pow(Math.max(0, 1 - Math.pow(t, 2.6)), .6) + .03, ox = .32 - .55 * t * t + .22 * Math.sin(t * PI); for (const q of [[-.62, 0], [-.2, .055], [.38, 0], [-.2, -.03]]) { P.push(ox + q[0] * w * 1.5, .08 + q[1] * (1 - t * .7), yn * (.06 + 2.15 * t)); U.push(.5, t); } } for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4; yn > 0 ? I.push(a, a + 4, b, b, a + 4, b + 4) : I.push(a, b, a + 4, b, b + 4, a + 4); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); Y.koy(g, (X, YY, Z) => Math.abs(Z - z) > 1.5 * s ? 'f2a9b4' : 'ffffff', hr((X, YY, Z) => Z * s)); } Y.ust = null;
  }
  /* ---------- bulut balinası ---------- */
  async function balinaYap() {
    const Y = Yigin(), kuy = X => Math.max(0, (-X - 1) / 4), H6 = { o: [6, 0, 0, 1], w: kuy }, B = 'a9c2f2';
    Y.koy(MV.supur(MV.pc ? 34 : 26, MV.pc ? 22 : 16, t => V(kar(-5.6, 4.6, t), .35 * Math.pow(1 - t, 2) * 2.0 - .1, 0), t => { const g = t < .62 ? .26 + 1.60 * MV.yum(0, .62, t) : 1.86 * Math.pow(Math.max(0, 1 - Math.pow((t - .62) / .38, 2.5)), .5); return Math.max(.02, g); }, t => { const g = t < .62 ? .24 + 1.52 * MV.yum(0, .62, t) : 1.76 * Math.pow(Math.max(0, 1 - Math.pow((t - .62) / .38, 2.5)), .5); return Math.max(.02, g); }, () => ({ x: V(0, 0, 1), y: V(0, 1, 0) })), B, Object.assign({ tur: 11 }, H6));
    for (const yn of [1, -1]) { Y.koy(MV.yaprak(2.3, .62, .5, .13), B, Object.assign({}, H6, { w: () => 1.10, m: mat4(-5.3, .58, 0, 1, yn * 1.15, 0, 1.0 + .2) })); Y.koy(MV.yaprak(2.2, .52, .6, .14), '94aee8', { m: mat4(1.6, -.9, yn * 1.45, 1, yn * 1.9, 0, .75) }); const e = new THREE.SphereGeometry(.17, 14, 10); Y.koy(e, '3a2450', { m: mat4(3.35, .10, yn * 1.42), ince: .3 }); const f = new THREE.SphereGeometry(.06, 8, 6); f.deleteAttribute('uv'); Y.koy(f, 'ffffff', { m: mat4(3.42, .18, yn * 1.575), ince: .05 }); Y.koy(boru([[4.25, -.30, yn * .82], [3.75, -.52, yn * 1.22], [3.15, -.45, yn * 1.60], [2.85, -.22, yn * 1.70]], .035, 5, 10), '6a5a9c', { ince: .1 }); }
    const m = malzeme(.30, 'ffdccf', [-900, -899, 0]); const o = await ag3(Y, m, '8f7fb8', 7, -62); o.scale.setScalar(1.55); return o;
  }

  /* ---------- ışıltılar: havada süzülen altın yıldız tozu ---------- */
  function isilti() {
    const n = 46, P = [], A = [], I = [], r = MV.rasgele(8); for (let i = 0; i < n; i++) { const x = -45 + 125 * r(), y = -3 + 30 * r(), z = -30 + 24 * r(), s = .16 + .24 * r(), f = r() * 6.28; for (let j = 0; j < 4; j++) { P.push(x, y, z); A.push(j % 2 ? 1 : -1, j > 1 ? 1 : -1, s, f); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ uniforms: u, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 aA; uniform float uT,uSev; varying vec3 vA; void main(){ vec3 p=position; p.x+=1.6*sin(uT*.21+aA.w)+uT*.0; p.y+=1.1*sin(uT*.33+aA.w*2.); float k=pow(max(0.,sin(uT*.9+aA.w*5.)),3.); vA=vec3(aA.xy,k); p.xy+=aA.xy*aA.z*(.5+k)*(1.+uSev); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader: 'varying vec3 vA; void main(){ vec2 p=abs(vA.xy); float q=pow(p.x,.55)+pow(p.y,.55), w=fwidth(q); float a=1.-smoothstep(.92-w,.92+w,q); a*=smoothstep(.02,.25,vA.z); if(a<.01) discard; gl_FragColor=vec4(1.,.97,.80,a*.9); }' });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -26; return o;
  }

  /* ---------- rüzgârda uçuşan çiçek yaprakları ---------- */
  function ucusan() {
    const n = 30, P = [], A = [], I = [], r = MV.rasgele(41); for (let i = 0; i < n; i++) { const x = 90 * r(), y = 26 * r(), z = -22 + 17 * r(), s = .20 + .12 * r(), f = r() * 6.28; for (let j = 0; j < 4; j++) { P.push(x, y, z); A.push(j % 2 ? 1 : -1, j > 1 ? 1 : -1, s, f); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 aA; uniform float uZ; varying vec3 vA; void main(){ vec3 p=position; float f=aA.w; p.x=mod(p.x+uZ*(1.1+.12*f),90.)-34.; p.y=mod(p.y-uZ*(.42+.05*f)+1.1*sin(uZ*.5+f)+1.2,27.)-1.2; float a=f*3.+uZ*(.5+.1*f)+.8*sin(uZ*1.1+f), c=cos(a), s=sin(a), k=.45+.55*abs(sin(uZ*.9+f*2.)); vec2 q=vec2(aA.x*k,aA.y)*aA.z; p.xy+=vec2(c*q.x-s*q.y,s*q.x+c*q.y); vA=vec3(aA.xy,mod(f*7.,3.)); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader: 'varying vec3 vA; void main(){ vec2 p=vA.xy; float en=.80*sqrt(max(0.,1.-p.y*p.y*.98))*(.62+.38*p.y)+.02; float d=abs(p.x)-en*step(abs(p.y),.97)-.0; d=max(d,p.y-.86+.20*(1.-smoothstep(0.,.34,abs(p.x)))); float w=fwidth(p.x)+.02, a=1.-smoothstep(-w,w,d); if(a<.02) discard; vec3 c=vA.z<1.?vec3(1.,.70,.78):vA.z<2.?vec3(1.,.86,.84):vec3(1.,.78,.66); c=mix(c,c*vec3(.88,.74,.86),step(.10,p.x)); c=mix(c,min(c*1.12+.04,1.),step(p.x,-.22)*step(-.1,p.y)); c=mix(c,vec3(.74,.48,.62),smoothstep(-.17-w,-.17+w,d)); gl_FragColor=vec4(c,a); }' });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -25; return o;
  }

  const LL = MV.s2, kis = MV.kis, yum = MV.yum, yak = MV.yak, sin = Math.sin, cos = Math.cos, D2 = LL.D, F = (a, n) => new THREE.Float32BufferAttribute(a, n), ZS = -5, NK = 5, NB = 8, NL = 25;
  const REN = ['#f2384a', '#ff8a1e', '#ffcf1f', '#2fc46a', '#22b4f2', '#5b6cf5', '#b552ee'], WS = 4.05, YT = 3.02, TB = 1.78; // TB: tavşanın ölçeği (kahraman iri)
  const KX = i => -2.72 + i * 1.36, KY = i => 3.60 + i * .085, BX = i => 6.95 - i * .155, BY = i => .72 + i * .285;
  let G = null, C = null, S = null, hv, perde = [], koro, kA, kB, bas, bA, lam, lA, isik, iA, gk, spot = [], ON;
  const uP = { uGuc: { value: 0 }, uT: u.uT, uRenk: { value: new THREE.Vector3(1, .8, .3) } }, uGk = { uP: { value: 0 }, uT: u.uT };

  /* ---------- dünya: Pırıl göğünden bu kadraja ---------- */
  async function dunyaKur(ctx) {
    kamera = ctx.kamera; grup = new THREE.Group(); const G0 = grup, nf = MV.nefes; tohumFaz = 0; sev = 0; bDoku = null; BL = []; atlas = bulutAtlasi(ctx.cizici); G0.add(gokyuzu()); await nf(0);
    const E = (h, X, Y, z, b, t, ek) => Object.assign({ h, x: LL.x(X, z), y: LL.y(Y, z), z, b: b * LL.k(z), t: t || 0 }, ek), sr = (X0, X1, Y, b, z, th) => sira(LL.x(X0, z), LL.x(X1, z), LL.y(Y, z), b * LL.k(z), z, th);
    G0.add(bulutKatmani([{ dolgu: 1, y: LL.y(1.4, -128), z: -128 }, E(4, -9.5, 3.1, -128, 2.3), E(5, -5, 3.2, -128, 2.4), E(6, 4.6, 3.1, -128, 2.2), E(5, 8.6, 3.4, -128, 2.6, 1), E(7, 13, 3.2, -128, 2.4), E(4, -14, 3.2, -128, 2.6, 1), ...sr(-16, 16, 1.8, 1, -128, 3)], ['fff1d9', 'ffdcca', 'f6c3c4', 'eab4c6', 'dfa3b4'], -96, { dip0: -14, dip1: -40, kal: .7 }));
    G0.add(bulutKatmani([E(0, -8, 6.9, -110, 1.1, 0, { hiz: .3, ort: .95 }), E(3, 6.4, 7.3, -112, 1.1, 1, { hiz: .34, ort: .95 }), E(1, 11, 6.2, -108, 1, 0, { hiz: .28, ort: .95 }), E(2, -3, 7.4, -106, .7, 0, { hiz: .22, ort: .9 })], ['fffaf0', 'ffeadd', 'f3cfd6', 'f3cfd6', 'd8a9c0'], -95, { x0: -90, x1: 90, kal: .8 })); await nf(0);
    { const Y = Yigin(), z = -48, a = (X, YY) => [LL.x(X, z), LL.y(YY, z)]; let q = a(7.7, 5.5); ada(Y, q[0], q[1], z, 4.2, 6, 11, .6, '9bd98c'); degirmen(Y, q[0] + .6, q[1] + .3, z, 1.15, .6); agac(Y, q[0] - 2.4, q[1] + .3, z - .5, 1.15, 9, 'ffb0bf', .6);
      q = a(-7.6, 4.75); ada(Y, q[0], q[1], z, 4.4, 7, 31, 1.4, '9bd98c'); ev(Y, q[0] - .4, q[1] + .3, z, 1.2, 1.4, '7fcfd6'); agac(Y, q[0] + 2.5, q[1] + .3, z, 1.35, 21, 'ffbfae', 1.4); selvi(Y, q[0] - 3, q[1] + .2, z, .9, 1.4);
      q = a(-5.45, 5.9); balon(Y, q[0], q[1], -44, 1.0, 'ff9d92', 1.0, 1.4); q = a(11.2, 5.0); balon(Y, q[0], q[1], -44, .9, '8fd3dc', 2.7, 1);
      G0.add(await ag3(Y, malzeme(.22, 'ffe2d0', [-60, -59, 0]), '94648f', 7, -70, [])); G0.add(bitkiAg(.20, 'ffe2d0', -69)); } await nf(0);
    balina = await balinaYap(); balina.visible = false; balina.traverse(o => { if (o.isMesh) o.renderOrder = -45 + (o.name === 'kontur' ? 0 : .1); }); G0.add(balina); await nf(0);
    G0.add(bulutKatmani([{ dolgu: 1, y: LL.y(1.0, -42), z: -42 }, E(7, -8.6, 1.9, -42, 1.9), E(5, -5.2, 2.2, -42, 1.7), E(6, 5.6, 2.1, -42, 1.7, 1), E(4, 9.2, 2.0, -42, 2), ...sr(-14, 14, 1.3, .9, -42, 6)], ['fffaf0', 'ffeadc', 'f7d2d4', 'e4b6d0', 'c78fb2'], -60, { dip0: -8, dip1: -26, sal: .12, kal: .85 }));
    /* sahnenin oturduğu kabarık bulut */
    const z = -5.4; G0.add(bulutKatmani([E(4, 0, 2.05, z, 1.75), E(5, -3.0, 2.1, z, 1.5), E(6, 3.1, 2.15, z, 1.5, 1), E(5, 4.6, 1.85, z, 1.2), E(7, -4.7, 1.8, z, 1.2, 1), { dolgu: 1, y: LL.y(-1, z), z }], ['ffffff', 'fff0ea', 'f6d8e2', 'dfb4d8', '9a6aa8'], -40, { dip0: -1, dip1: -9, sal: .02 }));
    G0.add(bulutKatmani([...sr(-13, 13, 1.35, .78, -4.0, 4), { dolgu: 1, y: LL.y(.9, -4), z: -4.0 }], ['ffffff', 'fff0ea', 'f6d8e2', 'dfb4d8', 'a878b4'], -38, { dip0: 1, dip1: -7, sal: .03 }));
    G0.add(bulutKatmani([...sr(-13, 13, .42, .62, -1.7, 9), { dolgu: 1, y: LL.y(.12, -1.7), z: -1.7 }], ['ffffff', 'fff3ee', 'f8dde6', 'e4bcdc', '8a5a98'], -24, { dip0: 0, dip1: -5, sal: .02 }));
    G0.add(ucusan()); return G0;
  }

  /* ---------- sahne: altın çerçeve, saçak, zemin, perde arkası ---------- */
  function sahneKur(g) {
    const k = LL.k(ZS), y = new LL.Yigin(), n = MV.pc ? 22 : 12, AL = '#ffc53a', KR = '#fff0d6'; ON = new THREE.Group(); ON.position.set(0, LL.y(0, ZS), ZS); ON.scale.setScalar(k); g.add(ON); // içeride ekran birimi
    [-1, 1].forEach(q => { const x = q * (WS + .24); y.ekle(LL.torna([[0, 0], [.34, 0], [.36, .10], [.28, .18], [.24, .26], [.205, .34], [.19, 1.1], [.175, 1.95], [.23, 2.03], [.33, 2.18], [.33, 2.28], [0, 2.28]], n), (X, Y) => Y > 4.94 || Y < 3.33 ? AL : KR, D2(x, YT - .02, .25), 4); for (let i = 0; i < 5; i++) y.ekle(new THREE.TorusGeometry(.205, .035, 6, n), '#ff9db0', D2(x, YT + .52 + i * .30, .25, 1, 0, .28 * q, PI / 2), 0); });
    /* sahne tahtası + altın kenar */
    y.ekle(new THREE.BoxGeometry(2 * WS + 1.3, .16, 1.5), '#e29a56', D2(0, YT - .09, .1), 1); y.ekle(new THREE.BoxGeometry(2 * WS + 1.5, .20, .16), AL, D2(0, YT - .10, .90), 4); y.ekle(new THREE.BoxGeometry(2 * WS + 1.3, .34, .1), '#c3486e', D2(0, YT - .32, .84), 7);
    /* üst kiriş + alınlık (porte çekilince görünür) */
    y.ekle(new THREE.BoxGeometry(2 * WS + 1.35, .34, .5), AL, D2(0, 5.45, .2), 4); { const K = []; for (let i = 0; i <= 24; i++) { const a = PI * i / 24; K.push([cos(a) * 3.1, 5.6 + sin(a) * 1.25]); } y.ekle(LL.sekil(K, .3, .06), KR, D2(0, 0, .15), 0); y.ekle(LL.sekil(K.map(p => [p[0] * .86, 5.62 + (p[1] - 5.6) * .82]), .3, .04), '#8f6be0', D2(0, 0, .22), 0); const e = []; for (let i = 0; i <= 24; i++) { const a = PI * i / 24; e.push([cos(a) * 3.12, 5.6 + sin(a) * 1.27, .32]); } y.ekle(LL.boru(e, .10, 40, 8), AL, null, 4); y.ekle(LL.sekil(LL.yildiz(.50, .5), .14, .05), '#ffd84a', D2(0, 6.16, .50), 4); [-1, 1].forEach(q => [1.05, 1.85].forEach((x, i) => y.ekle(LL.sekil(LL.yildiz(.24 - i * .06, .5), .1, .03), '#fff0b0', D2(q * x, 6.03 - i * .14, .46), 4))); }
    ON.add(LL.ag(y, { kalin: 6.5, sira: -20 }));
    /* saçak: kırmızı fistolu kumaş */
    { const P = [], U = [], I = [], nx = 96; for (let i = 0; i <= nx; i++) { const t = i / nx, f = t * 8, d = Math.abs(sin(f * PI)), x = -WS - .05 + (2 * WS + .1) * t; for (let j = 0; j <= 4; j++) { const v = j / 4; P.push(x, 5.34 - v * (.16 + .24 * Math.pow(d, .7)), .28 + .10 * v * d + .03 * sin(f * PI * 6) * v); U.push(f, v); } } for (let i = 0; i < nx; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; I.push(a, a + 1, a + 5, a + 5, a + 1, a + 6); } const o = new THREE.BufferGeometry(); o.setAttribute('position', F(P, 3)); o.setAttribute('uv', F(U, 2)); o.setIndex(I); o.computeVertexNormals();
      const m = new THREE.Mesh(o, MV.boya({ isl: .1, cift: true, desen: 'float f=fract(vU.x), s=sin(vU.x*3.14159*6.); c=mix(R(178.,28.,70.),R(232.,54.,84.),ks(-.1,s)); c=mix(c,R(255.,110.,118.),ks(.72,s)*.7); c=mix(c,R(255.,200.,64.),ks(.74,vU.y)); c=mix(c,R(200.,120.,40.),(1.-ks(.02,abs(vU.y-.76)))); c=mix(c,vec3(.024,.0075,.05),max(ks(.955,vU.y),1.-ks(.02,min(f,1.-f)))); duz=.7;' })); m.renderOrder = -12; ON.add(m); }
    /* perde arkası: gece mavisi, yıldızlı, müzikle parlayan ışınlar */
    const a = new THREE.Mesh(new THREE.PlaneGeometry(2 * WS + .4, 2.6), MV.boya({ isl: 0, ortam: false, u: uP, desen: `duz=1.; vec2 q=vec2(p.x,p.y+.35); float r=length(q*vec2(.8,1.)), a=atan(q.x,q.y), is=ks(.5,.5+.5*sin(a*14.+uT*.12)); c=mix(R(92.,74.,190.),R(46.,40.,128.),clamp(r*.42+gr(p.xy*2.)*.15,0.,1.)); c=mix(c,R(126.,96.,220.),is*(.32+.35*uGuc)*(1.-smoothstep(.4,3.6,r)));
      c=mix(c,uRenk,uGuc*.30*(1.-smoothstep(.0,2.6,r))); vec2 g=p.xy*2.6, i=floor(g), f=fract(g)-.5-(vec2(hs(i),hs(i+4.))-.5)*.6; float h=hs(i+9.), y=pow(abs(f.x),.6)+pow(abs(f.y),.6); c=mix(c,R(255.,240.,180.),(1.-ks(.22+.16*h,y))*step(.45,h)*(.55+.45*sin(uT*(1.+h*2.)+h*40.))); float b=gr(vec2(p.x*1.4+3.,p.y*3.)); c=mix(c,R(120.,104.,214.),ks(.62,b)*smoothstep(-.3,-1.1,p.y)*.8);` })); a.position.set(0, 4.25, -1.1); a.renderOrder = -30; ON.add(a);
  }
  /* ---------- perde: kıvrımlı kadife; w: kapladığı en ---------- */
  function perdeKur(g) {
    const nx = MV.pc ? 72 : 44, ny = 7; for (const q of [-1, 1]) { const o = new THREE.BufferGeometry(), U = [], I = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) U.push(i / nx, j / ny); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = i * (ny + 1) + j, b = a + ny + 1; q < 0 ? I.push(a, a + 1, b, b, a + 1, b + 1) : I.push(a, b, a + 1, b, b + 1, a + 1); } o.setAttribute('position', F(new Array((nx + 1) * (ny + 1) * 3).fill(0), 3)); o.setAttribute('normal', F(new Array((nx + 1) * (ny + 1) * 3).fill(0), 3)); o.setAttribute('uv', F(U, 2)); o.setIndex(I); o.attributes.position.setUsage(THREE.DynamicDrawUsage); o.attributes.normal.setUsage(THREE.DynamicDrawUsage);
      const m = new THREE.Mesh(o, MV.boya({ isl: .12, cift: true, desen: 'float s=sin(vU.x*6.28318*7.); c=mix(R(160.,22.,66.),R(226.,46.,80.),ks(-.25,s)); c=mix(c,R(255.,98.,112.),ks(.62,s)*.75); c*=.94+.10*gr(vec2(vU.x*60.,vU.y*8.)); c=mix(c,R(118.,16.,64.),(1.-ks(-.93,s))*.8); float al=ks(.925,vU.y); c=mix(c,R(255.,200.,64.),al); c=mix(c,R(206.,124.,44.),al*ks(.45,fract(vU.x*42.))*.7); c=mix(c,R(255.,200.,64.),ks(.972,vU.x)); c=mix(c,vec3(.024,.0075,.05),max(1.-ks(.006,abs(vU.y-.92)),max(ks(.985,vU.y),ks(.9935,vU.x)))); c*=mix(.70,1.,smoothstep(.0,.22,vU.y)); duz=1.;' })); m.frustumCulled = false; m.renderOrder = -14; m.q = q; m.nx = nx; m.ny = ny; ON.add(m); perde.push({ m, w: { x: WS, v: 0 }, sal: { x: 0, v: 0 } }); }
  }
  function perdeCiz(p, t) { const { m } = p, P = m.geometry.attributes.position, N = m.geometry.attributes.normal, w = p.w.x, a = 6.28318 * 7, der = .05 + .11 * (1 - w / WS); let n = 0; for (let i = 0; i <= m.nx; i++) { const uu = i / m.nx, s = sin(uu * a), c = cos(uu * a) * a * der / w; for (let j = 0; j <= m.ny; j++) { const v = j / m.ny, bel = 1 - .22 * (1 - w / WS) * sin(PI * Math.min(1, v * 1.25)), sal = p.sal.x * v * v * uu, L = Math.hypot(1, c); P.setXYZ(n, m.q * (WS - uu * w * bel + sal * .3 + .02 * sin(t * 1.3 + uu * 5) * v), 5.36 - v * (5.36 - YT - .02) - .015 * Math.abs(s) * v, s * der * (.4 + .6 * v) + .22); N.setXYZ(n, m.q * c / L, 0, 1 / L); n++; } } P.needsUpdate = N.needsUpdate = true; }
  /* ---------- bulut korosu ---------- */
  function bulutGeo(nu, nv) { // yüzü pürüzsüz, kenarı yedi kabarcıklı bulut
    const P = [], I = [], U = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = 6.28318 * i / nu, f = PI * j / nv, s = sin(f), z = cos(f), kb = Math.pow(Math.abs(sin(a * 3.5 + .55 * sin(a) - .22)), .8), b = 1 + (.20 * kb - .07) * Math.pow(s, 5), ta = sin(a) < 0 ? .84 : 1; P.push(cos(a) * s * b * .60, sin(a) * s * b * .50 * ta, z * .40); U.push(0, 0); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i, w = q + nu + 1; I.push(q, w, q + 1, w, w + 1, q + 1); } const o = new THREE.BufferGeometry(); o.setAttribute('position', F(P, 3)); o.setAttribute('uv', F(U, 2)); o.setIndex(I); o.computeVertexNormals(); const N = o.attributes.normal; for (let j = 0; j <= nv; j++) { const q = j * (nu + 1), w = q + nu, x = N.getX(q) + N.getX(w), y = N.getY(q) + N.getY(w), z = N.getZ(q) + N.getZ(w), l = Math.hypot(x, y, z) || 1; N.setXYZ(q, x / l, y / l, z / l); N.setXYZ(w, x / l, y / l, z / l); } return o;
  }
  function koroKur() {
    const y = new LL.Yigin(), g0 = bulutGeo(MV.pc ? 84 : 49, MV.pc ? 22 : 12); y.ekle(g0, '#ffffff', null, 0); [-1, 1].forEach(q => y.ekle(new THREE.SphereGeometry(.135, 12, 8).scale(1.2, .8, .5), '#ffffff', D2(q * .15, -.40, .42, 1, 0, q * -.25), 1)); y.ekle(new THREE.SphereGeometry(.065, 10, 7), '#ffffff', D2(0, -.40, .49), 1);
    const o = y.geo(); kA = new THREE.InstancedBufferAttribute(new Float32Array(NK * 4), 4); kB = new THREE.InstancedBufferAttribute(new Float32Array(NK * 4), 4); o.setAttribute('ia', kA); o.setAttribute('ib', kB);
    koro = new THREE.InstancedMesh(o, MV.boya({ isl: 0, nit: ['ia', 'ib'], desen: `float sg=v_ia.a, uy=v_ib.x; if(vU.x>.5){ c=v_ia.rgb; c=mix(c,min(c*1.2+.1,1.),ks(.5,fract(p.x*9.+p.y*5.))*.35); } else { duz=1.; vec3 nn=normalize(vN); float br=gr(p.xy*3.2)-.5, d=dot(nn,vec3(-.42,.76,.48))+br*.16; float pf=gr(p.xy*2.1+7.)-.5; c=mix(R(178.,168.,232.),R(224.,216.,250.),smoothstep(-.50,-.08,d)); c=mix(c,R(255.,252.,250.),smoothstep(-.02,.34,d)); c=mix(c,R(232.,224.,252.),smoothstep(.05,.30,pf)*.55*smoothstep(.12,-.30,p.y)); c=mix(c,mix(vec3(1.),v_ia.rgb,.35),sg*.35);
        if(p.z>0.){ vec2 q=p.xy-vec2(v_ib.y*.03,.05+v_ib.z*.02); vec2 e=vec2(abs(q.x)-.20,q.y-.06); vec3 mu=vec3(.024,.0075,.05); float ya=1.-ks(1.,length((q-vec2(sign(q.x)*.33,-.07))/vec2(.085,.055))); c=mix(c,R(255.,132.,150.),ya*.65);
          float ac=clamp(uy,0.,1.), ke=length(e/vec2(.082,.112*max(ac,.02))); if(ac>.12){ c=mix(c,mu,1.-ks(1.,ke)); vec2 h=(q-vec2(sign(q.x)*.20-.022,.105))/vec2(.032,.040); c=mix(c,vec3(1.),(1.-ks(1.,length(h)))*step(.5,ac)); c=mix(c,R(120.,90.,210.),(1.-ks(1.,length((e+vec2(0.,.045))/vec2(.050,.035))))*step(.5,ac)*.8); } else { float k=abs(length(e+vec2(0.,-.055))-.085)-.014; c=mix(c,mu,(1.-ks(0.,k))*step(e.y,.055)); }
          vec2 m=q-vec2(0.,-.145); float op=sg; float ag=length(m/vec2(.055+.055*op,.012+.105*op)); if(op>.12){ c=mix(c,mu,1.-ks(1.22,ag)); c=mix(c,R(150.,30.,66.),1.-ks(.90,ag)); c=mix(c,R(255.,120.,130.),(1.-ks(.9,ag))*(1.-ks(-.045*op,m.y))); } else { float k=abs(length(m-vec2(0.,.055))-.088)-.013; c=mix(c,mu,(1.-ks(0.,k))*step(m.y,.0)); } } }` }), NK); koro.instanceMatrix.setUsage(THREE.DynamicDrawUsage); koro.frustumCulled = false; koro.renderOrder = -18; MV.konturEkle(koro, 6); ON.add(koro);
    const s = new LL.Yigin(); for (let i = 0; i < NK; i++) { const h = KY(i) - .46 - YT; s.ekle(new THREE.CylinderGeometry(.36, .42, h, MV.pc ? 22 : 14), '#fff0d6', D2(KX(i), YT + h / 2, -.62), 0); s.ekle(new THREE.TorusGeometry(.37, .045, 7, MV.pc ? 24 : 14), '#ffc53a', D2(KX(i), YT + h, -.62, 1, 0, 0, PI / 2), 4); } ON.add(LL.ag(s, { kalin: 5, sira: -19 }));
  }
  /* ---------- bulut merdiven + sahne lambaları + ışık haleleri ---------- */
  function merdivenKur(g) {
    const y = new LL.Yigin(), kl = [[0, 0, .30], [-.30, -.02, .22], [.30, -.02, .23], [-.50, -.05, .14], [.50, -.05, .14]]; kl.forEach(q => y.ekle(new THREE.SphereGeometry(q[2], MV.pc ? 16 : 9, MV.pc ? 10 : 6).scale(1, .72, .9), '#ffffff', D2(q[0], q[1] - .16, 0), 0)); y.ekle(MV.piyano && MV.piyano.kutu ? MV.piyano.kutu(1.02, .13, .55, .05, 2) : new THREE.BoxGeometry(1.02, .13, .55), '#ffffff', D2(0, .0, .05), 1);
    const o = y.geo(); bA = new THREE.InstancedBufferAttribute(new Float32Array((NB + 9) * 4), 4); o.setAttribute('ia', bA); bas = new THREE.InstancedMesh(o, MV.boya({ isl: .25, nit: ['ia'], desen: 'float y=v_ia.a; if(vU.x>.5){ c=mix(R(255.,236.,206.),mix(v_ia.rgb,vec3(1.),.12),y); c=mix(c,min(c*1.2+.1,1.),y*(1.-ks(.36,abs(p.x)))*.6); duz=y*.6; } else { duz=1.; isl=0.; float d=dot(normalize(vN),vec3(-.42,.76,.48))+(gr(p.xy*4.)-.5)*.2; c=mix(R(196.,176.,230.),R(238.,222.,246.),ks(-.25,d)); c=mix(c,R(255.,252.,250.),ks(.25,d)); c=mix(c,v_ia.rgb,y*.22); }' }), NB + 9); bas.instanceMatrix.setUsage(THREE.DynamicDrawUsage); bas.frustumCulled = false; bas.renderOrder = -16; MV.konturEkle(bas, 5.5); g.add(bas);
    const q = LL.torna([[0, 0], [.13, 0], [.15, .04], [.13, .12], [.075, .185], [0, .205]], MV.pc ? 16 : 9); lA = new THREE.InstancedBufferAttribute(new Float32Array(NL * 4), 4); q.setAttribute('ia', lA); lam = new THREE.InstancedMesh(q, MV.boya({ isl: 1, nit: ['ia'], desen: 'float y=v_ia.a; c=mix(R(214.,190.,232.),min(v_ia.rgb*1.2+.1,1.),y); if(p.y<.04) c=R(255.,196.,64.); else { duz=y*.8; c=mix(c,vec3(1.,1.,.93),y*(1.-ks(.07,length(p.xy-vec2(0.,.10))))*.85); }' }), NL); for (let i = 0; i < NL; i++) lam.setMatrixAt(i, D2(LX(i), YT, .92)); lam.frustumCulled = false; lam.renderOrder = -10; MV.konturEkle(lam, 4); ON.add(lam);
    const h = new THREE.PlaneGeometry(2, 2); iA = new THREE.InstancedBufferAttribute(new Float32Array((NL + NK) * 4), 4); h.setAttribute('ia', iA); isik = new THREE.InstancedMesh(h, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, vertexShader: 'attribute vec4 ia; varying vec2 vU; varying vec4 vC; void main(){ vU=position.xy; vC=ia; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position*step(.01,ia.a),1.); }', fragmentShader: 'varying vec2 vU; varying vec4 vC; void main(){ float l=max(0.,1.-length(vU)); gl_FragColor=vec4(vC.rgb*l*l*vC.a,1.);\n#include <colorspace_fragment>\n}' }), NL + NK); for (let i = 0; i < NL; i++) isik.setMatrixAt(i, D2(LX(i), YT + .12, 1.02, .42)); for (let i = 0; i < NK; i++) isik.setMatrixAt(NL + i, D2(KX(i), KY(i), -.95, 1.15)); isik.frustumCulled = false; isik.renderOrder = 6; ON.add(isik);
  }
  const LX = i => -WS - .3 + (2 * WS + .6) * i / (NL - 1);
  /* ---------- gökkuşağı (final) ve spot ışıkları ---------- */
  function gokKusagi(g) {
    const z = -34, a = new THREE.Mesh(new THREE.PlaneGeometry(2, 1).translate(0, .5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: uGk, vertexShader: 'varying vec2 vU; void main(){ vU=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: MV.GLSL + `uniform float uP; varying vec2 vU; void main(){ float r=length(vU), a=atan(vU.y,-vU.x)/3.14159, k=(r-.70)/.29; if(k<0.||k>1.||uP<.01) discard; float w=fwidth(r)*1.2; k=1.-k; float j=clamp(k,0.,.999)*7.+(gr(vec2(a*26.,k*7.))-.5)*.12; int i=int(j); vec3 c=i==0?R(250.,92.,110.):i==1?R(255.,150.,74.):i==2?R(255.,218.,90.):i==3?R(120.,214.,120.):i==4?R(92.,192.,250.):i==5?R(124.,128.,246.):R(196.,124.,244.); float f=fract(j); c=mix(c,min(c*1.15+.08,1.),(1.-ks(.36,f))*.6); c=mix(c,c*vec3(.84,.78,.92),ks(.86,f)*.6); float e=min(r-.70,.99-r); c=mix(R(150.,90.,170.),c,smoothstep(.0,.0+w*2.2,e-.002)); float al=(1.-smoothstep(uP-.03,uP,a))*smoothstep(0.,.05,a)*(1.-smoothstep(.95,1.,a)); gl_FragColor=vec4(c,al*.96);
      #include <colorspace_fragment>
      }` })); a.position.set(0, LL.y(1.5, z), z); a.scale.set(LL.x(8.0, z), LL.k(z) * 6.2, 1); a.renderOrder = -55; gk = a; g.add(a);
    for (const q of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, -.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { uG: { value: 0 } }, vertexShader: 'varying vec2 vU; void main(){ vU=vec2(position.x*2.,-position.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x*mix(.16,1.,-position.y),position.y,position.z,1.); }', fragmentShader: 'uniform float uG; varying vec2 vU; void main(){ float a=(1.-smoothstep(.72,1.,abs(vU.x)))*mix(.9,.12,vU.y)*uG; gl_FragColor=vec4(vec3(1.,.90,.62)*a*.40,1.); }' })); m.position.set(q * 3.7, 5.2, .1); m.renderOrder = 7; m.q = q; ON.add(m); spot.push(m); }
  }
  const TR = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 4, B: 3 }, tus = key => TR[key[0]];
  function sifirla() { S = Object.assign(S || {}, { p: 0, i: 0, b: 0, lamH: new Float32Array(NL), lam: new Float32Array(NL), lamR: [], ko: Array.from({ length: NK }, (_, i) => ({ y: { x: 0, v: 0 }, ez: { x: 0, v: 0 }, uy: 0, uyH: 0, sg: 0, sT: 0, goz: 0, kir: i })), basH: new Float32Array(NB), basY: new Float32Array(NB), basR: [], tj: 1, tjO: 1, bo: undefined, fin: 0, ft: 0, hap: 0, hapO: 0, hapB: 0, hapT: 0, idle: false, spX: 0, balK: 0, indi: 0, one: 0 }); if (balina) balina.visible = false; uGk.uP.value = 0; }
  const adY = i => LL.nk(BX(i), BY(i), -3.4 - i * .12);
  function soyle(i, renk, sure, guc) { const k = S.ko[i]; if (!k) return; k.uyH = 1; k.sT = Math.max(.32, sure * .5); k.y.v += 3.4 * guc; k.ez.v += 2.2 * guc; S.spH = KX(i); const X = LL.x(KX(i), ZS), Y = LL.y(KY(i), ZS); hv.at({ tur: 5, x: X + .55, y: Y + .5, z: ZS + 1.6, vx: .5 + MV.rnd() * .5, vy: 1.3, r: .28, omur: .9, renk, sal: .6, sur: .8 }); if (guc > .8) hv.at({ tur: 3, x: X, y: Y, z: ZS + .2, r: .5, r2: 1.3, omur: .45, renk: '#fff6c8', alf: .7 }); const c = new THREE.Color(renk); uP.uRenk.value.set(c.r, c.g, c.b); S.parH = 1; }
  function finalBasla() { if (S.fin) return; S.fin = 1; S.ft = 0; const A = C.arkadas; if (A) A.durum('sevin'); sev = 2; }
  function hapsir(i) { if (S.hap) return; S.hap = 1; S.hapT = 0; S.hapI = i; }
  MV.sahne[3] = {
    orkestraYer: [[-3.25, .55, .84], [-2.05, 1.62, .68], [-3.35, 1.85, .68], [5.95, .10, .78], [-2.1, .42, .74], [4.6, 1.45, .62], [-7.7, .5, .8], [8.6, 1.9, .7], [4.95, .35, .6]].map(q => { const z = -1.9 - (q[1] > 1.2 ? 1.6 : 0), v = LL.nk(q[0], q[1], z); return [v.x, v.y, v.z, q[2] * LL.k(z)]; }),
    async kur(ctx) {
      C = ctx; perde = []; spot = []; const g = G = new THREE.Group(); g.name = 'sahne_3'; g.add(await dunyaKur(ctx)); await MV.nefes(); sahneKur(g); perdeKur(g); await MV.nefes(); koroKur(); merdivenKur(g); gokKusagi(g); hv = new LL.Havuz(160, 45); g.add(hv.ag);
      if (ctx.arkadas) { ctx.arkadas.grup.scale.setScalar(TB); if (ctx.arkadas.calgi) ctx.arkadas.calgi(true); } sifirla(); S.idle = MV.durum.mod === 'menu'; LL.dokun = () => G ? DOK : null; return g;
    },
    hedef() { return { x: S && S.hx !== undefined ? S.hx : 0, y: YT - .15 }; },
    async giris() { if (!S) return; S.gir = .001; await new Promise(t => { S.girT = t; setTimeout(t, 2600); }); if (S) S.girT = null; },
    olay(ad, v) {
      if (!S || !G) return;
      if (ad === 'sarki') { sifirla(); }
      else if (ad === 'ekran') { if (v.ad === 'kutlama' && S.fin) S.one = .001; if (v.ad === 'menu') { sifirla(); S.idle = true; S.p = .55; S.b = 4; S.ko.forEach(k => { k.uyH = 1; }); } }
      else if (ad === 'ilerleme') {
        S.idle = false; if (MV.durum.kip !== 'sarki' && v.p < .2 && S.p > .9) sifirla(); const a = Math.round(S.p * NL), b = Math.round(v.p * NL); for (let i = a; i < b; i++) { const j = dz(i); S.lamH[j] = 1; S.lamR[j] = S.renk || REN[i % 7]; hv.at({ tur: 9, x: LL.x(LX(j), ZS), y: LL.y(YT + .1, ZS), z: ZS + 1.5, r: .2, r2: .9, omur: .4, renk: S.lamR[j], alf: .9 }); }
        const h = Math.min(NB - 1, Math.floor(v.p * NB)); if (h > S.b) { S.bo = S.b; S.b = h; S.tj = 0; S.basH[h] = 1; S.basR[h] = S.renk; } if (S.p < .5 && v.p >= .5) S.hapB = 1; S.p = Math.max(S.p, v.p); S.perV = 1; if (v.p >= .999) finalBasla();
      }
      else if (ad === 'nota') { S.renk = MV.TUS[v.key] ? MV.TUS[v.key].renk : '#ffd23e'; S.i++; const i = tus(v.key); S.hx = KX(i); soyle(i, S.renk, v.sure, v.kalite === 'tam' ? 1.05 : .85); if (S.tj >= 1) S.tzip = 1; S.basH[S.b] = 1; S.basR[S.b] = S.renk; }
      else if (ad === 'demo') { soyle(tus(v.key), MV.TUS[v.key].renk, v.sure * .8, .55); }
      else if (ad === 'uzun') { const X = LL.x(S.hx || 0, ZS), Y = LL.y(4.0, ZS); for (let j = 0; j < 3; j++) hv.at({ tur: 5, x: X + .5, y: Y, z: ZS - .2, vx: (j - 1) * .9, vy: 2, r: .24, omur: 1.1, renk: S.renk || '#ffe27a', sal: .8, sur: .8, gec: j * .12 }); }
      else if (ad === 'vurus') { S.vur = v.guclu ? 1 : .55; }
      else if (ad === 'sonuc') finalBasla();
    },
    sok() { LL.dokun = null; LL.birak(G); atik.forEach(a => a.dispose()); atik = []; if (atlas) atlas.dispose(); G = grup = balina = atlas = null; S = null; bDoku = null; },
    guncelle(dt, t, mz) {
      if (!G || !S) return; u.uT.value += dt; sev = Math.max(0, sev - dt * .3); const sv = Math.min(1, sev); u.uSev.value += (sv - u.uSev.value) * (1 - Math.exp(-4 * dt)); u.uZ.value += dt * (1 + 2.5 * u.uSev.value); hikaye(dt, t, mz); hv.guncelle(dt);
    }
  };
  const dz = i => { const o = (NL - 1) / 2; return kis(Math.round(o + (i % 2 ? 1 : -1) * Math.ceil(i / 2)), 0, NL - 1); }; // lambalar ortadan yanlara yanar
  const yd = { x: 0, y: 0, z: 0 }, yer = (X, Y, z) => { yd.x = LL.x(X, z); yd.y = LL.y(Y, z); yd.z = z; return yd; };
  const DOK = [...Array.from({ length: NK }, (_, i) => ({ n: () => yer(KX(i), KY(i), ZS), r: .85, f() { if (Math.abs(KX(i)) > WS - perde[0].w.x * .9) { perde.forEach(p => { p.sal.v += 5; }); LL.ses('tik'); return; } if (MV.rnd() < .4) hapsir(i); else { soyle(i, REN[i], 1, 1); LL.ses('isik'); } } })),
    { n: () => { const n = C.arkadas ? C.arkadas.grup.position : { x: 99, y: 0, z: 0 }; yd.x = n.x; yd.y = n.y + 1; yd.z = n.z; return yd; }, r: 1.1, f() { if (C.arkadas && C.arkadas.is) C.arkadas.is(['kahraman', 'kulagim', 'takla', 'ziplayan'][Math.floor(MV.rnd() * 4)]); LL.ses('isik'); } },
    { n: () => yer(-5.45, 6.3, -44), r: 3.6, f() { LL.ses('patla'); const q = LL.nk(-5.45, 6.3, -20); hv.patla(14, q.x, q.y, -20, { tur: 6, hiz: 7, r: .55, omur: 1.4, renkler: ['#ff7d9a', '#ffd05e', '#8fd3dc'], don: 2, sur: 1.5, g: -2 }); sev = 1; } },
    { n: () => yer(7.7, 6, -48), r: 4.5, f() { sev = 2; LL.ses('tok'); balinaZipla(-1); } }];
  function balinaZipla(yon) { if (S.balK > 0) return; S.balK = .001; S.balY = yon; }
  const m4 = new THREE.Matrix4(), qu = new THREE.Quaternion(), eu = new THREE.Euler(), po = V(0, 0, 0), ol = V(1, 1, 1), cc = new THREE.Color();
  function hikaye(dt, t, mz) {
    const A = C.arkadas;
    if (S.gir > 0 && S.gir < 1) { const g0 = S.gir; S.gir += dt / 1.2; if (g0 < .35 && S.gir >= .35) { perde.forEach(p => { p.sal.v += 9; }); S.ko[2].y.v = 3; LL.ses('tik'); } if (S.gir >= 1 && S.girT) S.girT(); }
    /* perde: başta aralık (ortadaki buluttan bir göz), sonra notayla açılır */
    const ac = S.fin ? 1 : S.idle ? .8 : yum(-.03, .62, S.p) * .87 + .13, hw = WS - ac * (WS - .62); perde.forEach(p => { LL.yay(p.w, hw, 1.7, .42, dt); p.w.x = kis(p.w.x, .5, WS + .02); LL.yay(p.sal, 0, 1.4, .12, dt); if (S.perV) p.sal.v += 1.2; perdeCiz(p, t); }); S.perV = 0;
    /* koro */
    S.parH = yak(S.parH || 0, 0, 3.2, dt); uP.uGuc.value = Math.max(S.parH, S.fin ? .6 + .3 * sin(t * 6) : .1); const hep = S.fin && S.ft < 12;
    if (S.hapB && S.ko[4].sT <= 0) { S.hapB = 0; hapsir(MV.rnd() < .5 ? 0 : 4); } let hE = 0; if (S.hap) { S.hapT += dt; const h = S.hapT; if (h < .8) hE = .30 * yum(0, .75, h) + .02 * sin(h * 40); else { if (!S.hapO) { S.hapO = 1; const i = S.hapI, yn = i < 2 ? 1 : -1, X = LL.x(KX(i), ZS), Y = LL.y(KY(i) - .15, ZS); for (let j = 0; j < 18; j++) hv.at({ tur: [8, 1, 0, 2][j % 4], x: X + yn * .3, y: Y, z: ZS + 1.5, vx: yn * (3 + 5 * MV.rnd()), vy: (MV.rnd() - .6) * 3, g: -2.5, r: .14 + .12 * MV.rnd(), omur: 1.0, renk: ['#ff7d9a', '#ffd05e', '#ffffff', '#8fd3dc', '#a98cf0'][j % 5], don: 6, sur: 1.2 }); S.ko.forEach((k, m) => { if (m !== i) { k.y.v += 2 + MV.rnd() * 1.5; k.ez.v -= 2; k.uyH = 1; } else { k.ez.v = -7; k.y.v = 2; } }); perde.forEach(p => { p.sal.v += 7; }); LL.ses('patla'); if (A && A.is && !S.fin) A.is('kulagim'); } if (h > 1.4) { S.hap = 0; S.hapO = 0; } } }
    S.ko.forEach((k, i) => { k.sT -= dt; const sg = k.sT > 0 || hep && sin(t * 8 + i * 1.4) > -.2 ? 1 : 0; k.sg = yak(k.sg, S.hap && S.hapI === i ? (S.hapT < .8 ? .55 : S.hapT < 1 ? 1.1 : 0) : sg * (.72 + .22 * sin(t * 17 + i)), 18, dt); if (S.idle || S.fin) k.uyH = 1; k.goz -= dt; if (k.goz < -.12) k.goz = 1.6 + 3 * MV.rnd(); const gz = k.goz < 0 || S.hap && S.hapI === i && S.hapT > .45 && S.hapT < 1.1 ? 0 : 1; k.uy = yak(k.uy, k.uyH * gz, 20, dt); if (hep && k.y.x < .02 && Math.abs(k.y.v) < .8 && MV.rnd() < dt * 7) k.y.v = 2.6; LL.yay(k.y, 0, 2.3, .22, dt); LL.yay(k.ez, 0, 3.6, .22, dt); const hp = S.hap && S.hapI === i ? hE : 0, e = kis(k.ez.x, -.3, .3) + .018 * sin(t * 2 + i * 1.3) + (S.vur || 0) * .035, sx = .98 * (1 - e * .6 + hp), sy = .98 * (1 + e + hp); m4.compose(po.set(KX(i), KY(i) + k.y.x * .55 - (k.uyH ? 0 : .03), -.52 + k.sg * .1), qu.setFromEuler(eu.set(hp * -.8, .10 * sin(t * .7 + i), .06 * sin(t * 1.9 + i * 2) * (k.uyH ? 1 : .3))), ol.set(sx, sy, 1)); koro.setMatrixAt(i, m4); cc.set(REN[i]); kA.setXYZW(i, cc.r, cc.g, cc.b, Math.max(0, k.sg)); kB.setXYZW(i, k.uy, sin(t * .5 + i), cos(t * .43 + i), 0); iA.setXYZW(NL + i, cc.r, cc.g, cc.b, kis(k.sg, 0, 1) * .7); }); koro.instanceMatrix.needsUpdate = kA.needsUpdate = kB.needsUpdate = true; S.vur = yak(S.vur || 0, 0, 7, dt);
    /* lambalar */
    for (let i = 0; i < NL; i++) { S.lam[i] = yak(S.lam[i], S.idle ? 1 : S.lamH[i], 9, dt); cc.set(S.lamR[i] || REN[i % 7]); const kp = S.lam[i] * (S.fin ? .7 + .3 * sin(t * 9 - Math.abs(i - 12) * .8) : .9 + .1 * sin(t * 3 + i)); lA.setXYZW(i, cc.r, cc.g, cc.b, kp); iA.setXYZW(i, cc.r, cc.g, cc.b, kp * .8); } lA.needsUpdate = iA.needsUpdate = true;
    /* spotlar söyleyen buluta döner */
    S.spX = yak(S.spX, S.fin ? 0 : S.spH || 0, 4, dt); spot.forEach(m => { const dx = S.spX - m.position.x + (S.fin ? 1.2 * m.q * sin(t * 2.4) : 0), dy = 2.1; m.rotation.z = Math.atan2(dx, dy); m.scale.set(1.35, Math.hypot(dx, dy), 1); m.material.uniforms.uG.value = yak(m.material.uniforms.uG.value, S.idle ? .5 : ac > .35 ? 1 : 0, 2, dt); });
    /* merdiven: basılan basamak notanın renginde yanar */
    S.cok = yak(S.cok || 0, 0, 6, dt);
    for (let i = 0; i < NB; i++) { S.basY[i] = yak(S.basY[i], S.basH[i] || S.idle && i <= S.b ? 1 : 0, 8, dt); const n = adY(i), c = i === S.b && S.tj >= 1 ? -.05 * S.cok : 0, b = 1.0 * LL.k(n.z) * yum(-.1 + i * .06, .25 + i * .06, S.gir === undefined ? 1 : S.gir); m4.compose(po.set(n.x, n.y + .02 * sin(t * 1.3 + i * .9) + c, n.z), qu.identity(), ol.set(b, b, b)); bas.setMatrixAt(i, m4); cc.set(S.basR[i] || REN[i % 7]); bA.setXYZW(i, cc.r, cc.g, cc.b, S.basY[i] * (S.fin ? .75 + .25 * sin(t * 8 + i) : 1)); }
    /* orkestra üyelerinin bulutları */
    let m = 0; for (const U of C.uyeler) { if (m >= 9) break; const n = U.kar.grup.position, b = 1.02 * U.kar.grup.scale.x; m4.compose(po.set(n.x, n.y - .07 * b, n.z - .02), qu.identity(), ol.set(b, b, b)); bas.setMatrixAt(NB + m, m4); bA.setXYZW(NB + m, 1, .82, .4, .25); m++; } bas.count = NB + m; bas.instanceMatrix.needsUpdate = bA.needsUpdate = true;
    /* tavşan */
    if (A && A.grup) {
      if (S.fin) { S.ft += dt; const a0 = adY(S.b), a1 = LL.nk(0, YT - .02, ZS + 1.25), w = yum(.15, 1.25, S.ft); po.copy(a0).lerp(a1, w); po.y += 1.0 * 4 * w * (1 - w); if (S.ft < 1.3 && MV.rnd() < dt * 40) hv.at({ tur: 1, x: po.x + .3, y: po.y + .3, z: po.z - .3, vy: -.6, r: .22, omur: .7, renk: REN[Math.floor(MV.rnd() * 7)], don: 3 }); if (w >= 1) { if (!S.indi) { S.indi = 1; S.ko.forEach(k => { k.y.v += 4; }); hv.patla(16, a1.x, a1.y + .2, a1.z - .1, { tur: 2, hiz: 4.5, r: .22, omur: 1, renkler: REN, don: 4, sur: 1.4, g: -2 }); LL.ses('isik'); balinaZipla(-1); } po.y += .10 * Math.abs(sin(t * 5)); } let bo = kar(TB, 1.18, w); if (S.one) { const e = S.one; S.one += dt / 1.0; const q = yum(0, 1, S.one), b = LL.nk(3.0, .62, -1.4); if (e < 1 && S.one >= 1) { hv.patla(14, b.x, b.y + .1, b.z - .3, { hiz: 4, a0: -.3, a1: 3.4, r: .34, omur: .9, renkler: ['#ffffff', '#ffe3ee'], g: -4, sur: 1.4 }); MV.kamera.sars(.25); if (A.is) A.is('takla'); } po.lerp(b, q); po.y += 1.1 * 4 * q * (1 - q); bo = kar(bo, 2.05, q); if (S.one > 3 && Math.floor(S.one / 3.4) !== Math.floor((S.one - dt) / 3.4) && A.is && S.one < 30) A.is(['ziplayan', 'kahraman', 'dans'][Math.floor(S.one / 3.4) % 3]); } A.grup.position.copy(po); A.grup.scale.setScalar(bo); }
      else { S.tj = Math.min(1, S.tj + dt / .42); const n = adY(S.b), o = S.tj < 1 && S.bo !== undefined ? adY(S.bo) : n, w = yum(0, 1, S.tj); if (S.tj >= 1 && S.tjO < 1) S.cok = 1; S.tjO = S.tj; if (S.tzip) { S.tzip = 0; S.tz = .001; S.cok = .8; } let z = 0; if (S.tz) { S.tz += dt / .30; z = .16 * 4 * S.tz * (1 - S.tz); if (S.tz >= 1) { S.tz = 0; z = 0; } } po.copy(o).lerp(n, w); po.y += .40 * 4 * w * (1 - w) + Math.max(0, z) + .065 - .05 * S.cok; po.z += .14; A.grup.position.copy(po); A.grup.scale.setScalar(TB); if (A.bak) A.bak(po.x - .25, po.y + 1.5); }
    }
    /* final: gökkuşağı, balina, konfeti */
    uGk.uP.value = S.fin ? yum(.4, 2.1, S.ft) * 1.03 : yak(uGk.uP.value, 0, 4, dt);
    if (S.balK > 0) { S.balK += dt / 4.2; const k = S.balK, a = k * 2 - 1; if (k >= 1) { S.balK = 0; balina.visible = false; } else { balina.visible = true; const X = 5.1 + 2.3 * k; balina.position.set(LL.x(X, -26), LL.y(-.2 + 5.0 * (1 - a * a), -26), -26); balina.rotation.set(0, -.28, -a * .75); balina.scale.setScalar(.62); u.uKuyruk.value = .75 * sin(t * 2.4) - a * .5; if (k > .1 && k < .5 && MV.rnd() < dt * 18) hv.at({ x: LL.x(X, -8), y: LL.y(2.2, -8), z: -8, vx: (MV.rnd() - .5) * 5, vy: 3 + 3 * MV.rnd(), g: -5, r: .5, omur: 1, renk: '#fff4f4' }); } }
    if (S.one > 1 && !S.balK && (S.balA = (S.balA || 0) - dt) < 0) { S.balA = 5; balinaZipla(-1); }
    if (S.fin && S.ft > 1.1 && S.ft < 14) { S.fis = (S.fis || 0) - dt; if (S.fis < 0) { S.fis = .16; const X = -7.4 + 14.8 * MV.rnd(), q = LL.nk(X, 7.6, ZS - 1.6); hv.at({ tur: [8, 6, 8, 4, 2][Math.floor(MV.rnd() * 5)], x: q.x, y: q.y, z: q.z, vy: -1.5, g: -.4, sal: 1.4, r: .15 + .08 * MV.rnd(), omur: 4, renk: REN[Math.floor(MV.rnd() * 7)], don: 3, yas: 4, sur: .2 }); } }
  }
})();
