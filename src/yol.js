/* Nota yolu: sahneden piyanoya inen kadife şerit; üstünde kayan şeker düğmeler. Ön katta, MV.piyano.yolGrup içinde. Sahibi: motor.
   MV.yol.kur({notalar, tuslar, vb, mod})  notalar: [{y, d, key, kim, durum, …}] y = yol vuruşu; aynı dizi sonradan uzatılabilir. vb: yolda görünen vuruş. kon: 1 → Konser'de yol kısa ve sönük (göz porteye geçsin). mod: 'ad' | 'nota' (konser: düğmede ad yerine nota işareti)
   durum: 0 bekliyor · 1 çalındı · 2 kaçtı. MV.yol.konum = o anki yol vuruşu (oyun.js her kare yazar). MV.yol.goster(k) 0..1 görünürlük. */
(function () {
  'use strict';
  const PI = Math.PI, kis = MV.kis, NN = 26, V = (x, y, z) => new THREE.Vector3(x, y, z), Yo = MV.yol = { konum: 0, N: [], vb: 6, a: 4, n: 5, mod: 'ad', kon: 0, gor: 0, hedefGor: 0, olcu: 4 };
  let G, serit, su, rulo, rm, seker, sekA, kuyruk, kuyA, isaret, golge, kenar = [], geoN = -1; const oz = (N) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); a.setUsage(THREE.DynamicDrawUsage); return a; };
  function kur() {
    G = new THREE.Group(); MV.piyano.yolGrup.add(G); const R = 'CDEFGAB'; su = { uK: { value: 0 }, uVB: { value: 6 }, uL: { value: 20 }, uA: { value: 0 }, uN: { value: 5 }, uOl: { value: 4 }, uRenk: { value: MV.BEYAZ.map(k => new THREE.Color(k.renk)) }, uPar: { value: new Float32Array(10) } };
    const bil = { ...su }; delete bil.uPar; bil.uPar = { value: su.uPar.value };
    const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-PI / 2); g.translate(0, 0, -.5);
    serit = new THREE.Mesh(g, MV.boya({ isl: 0, u: { uK: su.uK, uVB: su.uVB, uL: su.uL, uA: su.uA, uN: su.uN, uOl: su.uOl, uRenk: su.uRenk, uSon: { value: 0 }, uParA: { value: new THREE.Vector4() }, uParB: { value: new THREE.Vector4() }, uParC: { value: new THREE.Vector4() } }, bas: 'float par(float i){ return i<4.?uParA[int(i)]:i<8.?uParB[int(i)-4]:uParC[int(i)-8]; }', desen: `
      duz=1.; float W=uN+.56, X=(p.x)*W, s=-p.z*uL, b=-p.z*uVB+uK; float l=X+uN*.5, i=clamp(floor(l),0.,uN-1.), f=l-i-.5, k=uA+i; // l: şerit içi
      vec3 rn=uRenk[int(k+.5)]; float pr=par(k), uzak=-p.z;
      float tuy=gr(vec2(X*7.,b*9.)); vec3 z1=R(122.,84.,182.), z2=R(142.,102.,202.); c=mix(z1,z2,ks(.5,fract(i*.5+.01)*1.));                          // kadife: koyu mor, sırayla iki ton
      c=mix(c,rn*.75+.14,.42); c*=.93+.10*ks(.55,tuy);
      float orta=1.-smoothstep(.0,.5,abs(f)); c=mix(c,rn,.10*orta);
      vec2 yq=vec2(f,(fract(b)-.5)*.0+ (fract(b+.5)-.5)*uL/uVB); float ya=atan(yq.y,yq.x), yr=length(yq)*(1.+.5*cos(ya*4.)); c=mix(c,rn*.8+.16,(1.-ks(.10,yr))*.55);        // her vuruşta kadifeye işlenmiş küçük yıldız
      float ob=abs(fract(b/uOl+.5)-.5)*uOl*uL/uVB; c=mix(c,R(255.,214.,110.),(1.-ks(.07,ob))*.85);                                                     // ölçü şeridi: altın sırma
      float ay=abs(abs(f)-.5); float dik=step(.35,fract(b*3.)); c=mix(c,R(246.,196.,96.),(1.-ks(.030,ay))*dik*.9*step(abs(X),uN*.5-.1));                                  // altın dikiş
      c=mix(c,mix(rn,vec3(1.),.35),pr*(.75*(1.-smoothstep(.0,.55,uzak))+.10)*(.55+.45*orta));                                                            // tuşa basınca kulvar aydınlanır
      float ke=uN*.5+.28-abs(X); vec3 al=mix(R(255.,214.,96.),R(222.,146.,44.),ks(.5,fract(b*2.+X*.0))); c=mix(al,c,ks(.23,ke)); c=mix(MUR,c,ks(.045,ke)); c=mix(c,MUR,(1.-ks(.028,abs(ke-.245)))); c=mix(c,vec3(1.,.97,.8),(1.-ks(.022,abs(ke-.10)))*.7);
      c=mix(c,R(30.,14.,54.),(1.-smoothstep(.0,.05,uzak))*.55); c=mix(c,c*.72+R(120.,84.,190.)*.28,smoothstep(.55,1.,uzak)); { float gg=dot(c,vec3(.3,.59,.11)); c=mix(c,mix(vec3(gg),R(84.,62.,128.),.62)*.92,uSon*.78); }`.replace(/MUR/g, 'vec3(.024,.0075,.05)') })); serit.renderOrder = -5; G.add(serit); Yo.su = serit.material.userData.u;
    const kg = MV.piyano.kutu(1, .3, 1, .06, 2); kg.translate(0, -.17, -.5); const kal = new THREE.Mesh(kg, MV.boya({ isl: .2, desen: 'c=mix(R(214.,140.,44.),R(140.,78.,40.),ks(.4,fract(p.z*30.)));' })); G.add(kal); MV.konturEkle(kal, 7); Yo.kal = kal;
    /* uzakta sarılı duran rulo: notalar oradan açılır */
    const rg = new THREE.CylinderGeometry(.62, .62, 1, 26, 1); rg.rotateZ(PI / 2); rm = new THREE.Mesh(rg, MV.boya({ isl: .35, u: { uD: { value: 0 }, uW: { value: 5 } }, desen: `float u=atan(p.y,p.z)/6.2832+uD; if(abs(vNo.x)>.5){ float r=length(p.yz), sp=fract(r*5.5+u); c=mix(R(110.,66.,166.),R(255.,206.,96.),ks(.62,sp)); } else { c=mix(R(104.,62.,160.),R(80.,46.,130.),ks(.5,fract(u*6.))); float k=.5-abs(p.x); c=mix(R(250.,196.,84.),c,ks(.28/uW,k)); }` })); rulo = new THREE.Group(); rulo.add(rm); MV.konturEkle(rm, 8); G.add(rulo);
    /* şeker düğmeler */
    const sg = MV.piyano.kutu(.94, .40, .70, .195, 4); sekA = oz(NN); sg.setAttribute('ia', sekA); seker = new THREE.InstancedMesh(sg, MV.boya({ isl: 1, nit: ['ia'], desen: `
      vec3 r0=v_ia.rgb; float gu=v_ia.a, e=max(abs(p.x)-.27,0.); float kn=length(vec2(e,p.z)); c=mix(min(r0*1.12+.03,1.),r0*.80,ks(.265,kn)); c=mix(c,min(r0*1.35+.16,1.),(1.-ks(.020,abs(kn-.265)))*.9);      // jöle göbek + koyu kenar + ışık halkası
      c=mix(c,min(r0*1.4+.22,1.),ks(.5,1.-abs(p.x*.8+p.z+.17)*7.)*step(kn,.25)*.45); c=mix(c,vec3(1.),gu*.45);` }), NN); seker.frustumCulled = false; G.add(seker); MV.konturEkle(seker, 5.2);
    /* uzun nota kuyruğu */
    const tg = MV.piyano.kutu(.5, .16, 1, .075, 2); tg.translate(0, 0, -.5); kuyA = oz(NN); tg.setAttribute('ia', kuyA); kuyruk = new THREE.InstancedMesh(tg, MV.boya({ isl: .7, nit: ['ia'], desen: `float gu=v_ia.a; c=mix(v_ia.rgb*.78,min(v_ia.rgb*1.2+.1,1.),1.-ks(.12,abs(p.x))); c=mix(c,vec3(1.,.97,.8),gu*(.45+.45*ks(.5,fract(p.z*4.+${'uKz'}))));`.replace('uKz', '0.') }), NN); kuyruk.frustumCulled = false; G.add(kuyruk); MV.konturEkle(kuyruk, 4.4);
    const gg = new THREE.PlaneGeometry(1, 1); gg.rotateX(-PI / 2); golge = new THREE.InstancedMesh(gg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; void main(){ float a=(1.-smoothstep(.55,1.,length(u)))*.42; gl_FragColor=vec4(.02,.0,.06,a);\n#include <colorspace_fragment>\n}' }), NN); golge.frustumCulled = false; golge.renderOrder = 2; G.add(golge);
    isaret = MV.piyano.isaretler(NN, G, 22); G.visible = false;
  }
  Yo.kur = function (o) { Yo.N = o.notalar; Yo.kon = o.kon || 0; Yo.vb = (o.vb || 6) * (Yo.kon ? .56 : 1); Yo.mod = o.mod || 'ad'; Yo.olcu = o.olcu || 4; let a = 9, b = 0; o.tuslar.forEach(k => { const s = MV.TUS[k].sira; if (s !== undefined) { a = Math.min(a, s); b = Math.max(b, s); } }); Yo.a = a; Yo.n = b - a + 1; Yo.ilk = 0; boyut(); };
  function boyut() { if (!G) return; const L = Yo.L = (MV.piyano.yolBoy || 20) * (Yo.kon ? .56 : 1), W = Yo.n + .56, x = Yo.a - 5 + Yo.n / 2; Yo.x = x; serit.scale.set(W, 1, L); serit.position.x = x; Yo.kal.scale.set(W + .1, 1, L); Yo.kal.position.x = x; rm.scale.set(W + .5, 1, 1); rulo.children[0].children.forEach(() => { }); rulo.position.set(x, .30, -L - .2); rm.material.userData.u.uW.value = W; const u = Yo.su; u.uL.value = L; u.uVB.value = Yo.vb; u.uA.value = Yo.a; u.uN.value = Yo.n; u.uOl.value = Yo.olcu; u.uSon.value = Yo.kon; }
  Yo.goster = k => { Yo.hedefGor = k; };
  /* yol vuruşu farkı → yol üstünde z */
  Yo.z = d => -d / Yo.vb * Yo.L;
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), eu = new THREE.Euler(), po = V(), ol = V(), C = new THREE.Color(), BE = new THREE.Color('#ffffff'), SN = new THREE.Color('#9a86bd'); let ts = 0;
  Yo.guncelle = function () {
    if (!G) return; const dt = MV.ctx.dtGercek; ts += dt; Yo.gor = MV.yak(Yo.gor, Yo.hedefGor, 7, dt); if (Yo.gor < .01 && !Yo.hedefGor) { G.visible = false; return; } G.visible = true;
    const u = Yo.su, y = Yo.konum, L = Yo.L, vb = Yo.vb; u.uK.value = y; const pr = i => { const k = MV.BEYAZ[i]; return k && MV.piyano.basili(k.key) ? 1 : 0; }; ['uParA', 'uParB', 'uParC'].forEach((ad, j) => { for (let i = 0; i < 4; i++) { const o = j * 4 + i, h = o < 10 ? pr(o) : 0, v = u[ad].value.getComponent(i); u[ad].value.setComponent(i, MV.yak(v, h, h > v ? 30 : 6, dt)); } });
    const g = MV.yum(0, 1, Yo.gor); G.scale.set(1, 1, Math.max(.02, g)); G.position.y = 0; rm.rotation.x = 0; rm.material.userData.u.uD.value = -y * L / vb / (2 * PI * .62);
    let n = 0, kn = 0; isaret.basla(); const N = Yo.N; while (Yo.ilk < N.length && (N[Yo.ilk].durum && N[Yo.ilk].y + N[Yo.ilk].d < y - 1)) Yo.ilk++;
    const say = Math.min(N.length, Yo.ilk + NN); let ilkBek = null;
    for (let i = say - 1; i >= Yo.ilk; i--) if (!N[i].durum && N[i].kim === 'feza') ilkBek = N[i];
    for (let i = Yo.ilk; i < say; i++) {
      const o = N[i], k = MV.TUS[o.key], f = o.y - y; if (f > vb * 1.0) break; const ark = o.kim !== 'feza', x = k.x; let gel = MV.yum(vb, vb * .86, f); o.don = (o.don || 0);
      let z = Yo.z(Math.max(f, 0)), yy = .24, b = .55 + .45 * gel, gu = 0, kuy = o.d >= 1.9 ? o.d - .55 : 0, sek = 0;
      C.set(k.renk); if (ark) C.lerp(BE, .20); if (Yo.kon && !o.durum) C.lerp(SN, .62);
      if (o.durum === 1) { // çalındı: düğme patlar; uzunsa kuyruk erir
        o.ts = (o.ts || 0) + dt; b = o.ts < .05 ? 1 + o.ts * 5 : Math.max(0, 1.25 - (o.ts - .05) * 14); z = 0; yy += .25 * Math.min(1, o.ts * 9); gu = 1; if (kuy) { kuy = Math.max(0, o.y + o.d - .25 - Math.max(y, o.y)); if (b <= 0 && kuy <= .02) continue; } else if (b <= 0) continue;
      } else if (o.durum === 2) { o.ts = (o.ts || 0) + dt; const s = o.ts; b = Math.max(0, 1 - s * 2.2); z = .0; yy = .2 - s * .9; C.lerp(BE, .3); kuy = 0; if (b <= 0) continue; }
      else if (o === ilkBek && f < .35) { sek = Math.max(0, 1 - Math.max(0, f) / .35); const v = Math.abs(Math.sin(ts * 5.2)); yy += v * .20 * sek * Math.min(1, (y - o.y) * 6 + .15); gu = .18 * sek * v; b *= 1 + .05 * sek * v; }
      if (o.kay) { o.kay = Math.max(0, o.kay - dt * 4); }
      if (kuy > .02 && kn < NN) { const z0 = z - .1, uz = Math.max(.05, Math.min(kuy, vb - Math.max(f, 0)) / vb * L); m4.compose(po.set(x, .11, z0), q4.identity(), ol.set(o.durum === 1 ? 1 + .12 * Math.sin(ts * 30) * (o.tut ? 1 : 0) : 1, 1, uz)); kuyruk.setMatrixAt(kn, m4); const s = o.durum === 1 && !o.tut ? .5 : 1; kuyA.setXYZW(kn++, C.r * s + (1 - s) * .25, C.g * s + (1 - s) * .2, C.b * s + (1 - s) * .35, o.durum === 1 && o.tut ? .6 + .4 * Math.sin(ts * 22) : 0); }
      if (b > .01 && n < NN) { const eg = .62; eu.set(eg, 0, 0); q4.setFromEuler(eu); const by = b * (o.d < .8 ? .86 : 1) * (ark ? .84 : 1); m4.compose(po.set(x, yy, z), q4, ol.set(by, by, by)); seker.setMatrixAt(n, m4); sekA.setXYZW(n, C.r, C.g, C.b, gu); m4.compose(po.set(x, .03, z - .05), q4.identity(), ol.set(by * 1.15, 1, by * 1.0 * (1 - Math.min(.4, (yy - .24) * .8)))); golge.setMatrixAt(n, m4); n++;
        const h = ark ? '♪' : Yo.mod === 'nota' ? '♪' : k.ad; const nb = .62 * by; isaret.koy(h, x, yy + Math.cos(eg) * .215 * by, z + Math.sin(eg) * .215 * by, nb, eg - PI / 2, '#ffffff', ark ? .92 : 1, 1, 1); }
    }
    seker.count = golge.count = n; kuyruk.count = kn; for (const o of [seker, golge, kuyruk]) { o.visible = o.count > 0; o.instanceMatrix.needsUpdate = true; } sekA.needsUpdate = kuyA.needsUpdate = true; isaret.bitir();
  };
  MV.ekle({ ad: 'yol', sira: 42, kur, guncelle: Yo.guncelle, boyut() { boyut(); } });
})();
