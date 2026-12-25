/* Kamera. Duruş k = {x, y, h, a}: x,y = kadraj ortasının z=0 düzlemini kestiği yer, h = o uzaklıkta görünen yükseklik, a = yana dönüş (radyan; + iken sapandan kuleye doğru bakar).
   a sayesinde sapan kameraya yakın, kule uzakta kalır: Feza ile Pırıl büyür, kule yine kadraja sığar.
   s = dikey kaydırma (kayık izdüşüm): mercek hiç eğilmez, dik çizgiler dik kalır; kamera yere ne kadar yakınsa zemin çizgisi o kadar yatay görünür (s büyüdükçe kamera alçalır, kadraj değişmez). Yalnız oyun.js hedef verir. Sahibi: motor. */
(function () {
  'use strict';
  const TAN = Math.tan(15 * Math.PI / 180), ZEMIN = .17, KAY = MV.q.has('kay') ? +MV.q.get('kay') : .11, KAYDUZ = -.08, ALAN = ['x', 'y', 'h', 'a', 's'];
  const T = { f: [0, 0, 0], r: [0, 0, 0], u: [0, 0, 0] };
  function eksen(a) { const s = Math.sin(a), c = Math.cos(a); T.f[0] = s; T.f[1] = 0; T.f[2] = -c; T.r[0] = c; T.r[1] = 0; T.r[2] = s; T.u[0] = 0; T.u[1] = 1; T.u[2] = 0; return T; } // bakış, sağ, yukarı
  const oran = () => MV.ctx ? MV.ctx.kamera.aspect : 4 / 3;
  /* kameranın yerinden (z=0 önünde) duruş üretir */
  function durus(cx, cy, cz, a, cik) { const d = cz / -T.f[2]; cik.x = cx + T.f[0] * d; cik.y = cy + KAY * d; cik.h = d * 2 * TAN; cik.a = a; cik.s = KAY; return cik; }
  const K = MV.kamera = {
    k: { x: 0, y: 1.7, h: 12, a: 0, s: KAYDUZ }, hd: { x: 0, y: 1.7, h: 12, a: 0, s: KAYDUZ }, v: { x: 0, y: 0, h: 0, a: 0, s: 0 }, hv: { x: 0, y: 0, h: 0, a: 0, s: 0 }, hiz: 3, sar: 0, sf: 0, yak: 1, zemin: ZEMIN,
    /* düz bakışta x0..x1 aralığını ve `ust` yüksekliğini gösteren kadraj; zemin alttan `zemin` payında */
    kadraj(x0, x1, ust, cik, zemin) { const o = oran(), z = zemin === undefined ? ZEMIN : zemin, h = Math.max((x1 - x0) / o, ust / (.87 - z)); cik = cik || {}; cik.x = (x0 + x1) / 2; cik.h = h; cik.y = h * (.5 - z); cik.a = 0; cik.s = KAYDUZ; return cik; },
    /* P = [x,y, x,y, …] noktalarının (z=0) hepsini gösteren EN YAKIN duruş. pay = {l,r,t,b}: ekran ortasından kenara doğru kullanılabilen oran (0..1). enAz: en küçük kadraj yüksekliği. yer: artan yer solda mı kalsın (0) ortalansın mı (.5). arka {n, z}: P'nin son n sayısı z derinliğinde (piknik) */
    sigdir(P, pay, a, cik, enAz, yer, arka) {
      eksen(a); const { f, r, u } = T, o = oran(), l = TAN * o * pay.l, g = TAN * o * pay.r, t = TAN * pay.t + KAY, b = TAN * pay.b - KAY; let a1 = -1e9, a2 = 1e9, b1 = -1e9, b2 = 1e9;
      for (let i = 0; i < P.length; i += 2) { const X = P[i], Y = P[i + 1], Z = arka && i >= P.length - arka.n ? arka.z : 0, x = X * r[0] + Z * r[2], y = Y, z = X * f[0] + Z * f[2]; a1 = Math.max(a1, x - g * z); a2 = Math.min(a2, x + l * z); b1 = Math.max(b1, y - t * z); b2 = Math.min(b2, y + b * z); }
      let d = Math.max((a1 - a2) / (l + g), (b1 - b2) / (t + b)); if (enAz) { const s = (P[0] * f[0] + P[1] * f[1]) + d, e = enAz / 2 / TAN; if (s < e) d += e - s; }
      const q = yer === undefined ? .5 : yer, sag = a1 - g * d, sol = a2 + l * d, cx = sol + (sag - sol) * q, cy = b2 + b * d;
      durus(r[0] * cx + u[0] * cy - f[0] * d, u[1] * cy - f[1] * d, r[2] * cx + u[2] * cy - f[2] * d, a, cik = cik || {});
      const D = cik.h / 2 / TAN, m = Math.min(.42 * ((t + b) * d - (b1 - b2)), .085 * cik.h); if (m > 0) { cik.y -= m; cik.s -= m / D; } return cik; // yukarıda artan boşluğun bir kısmı alta kayar (yalnız mercek kayar, kamera yerinde): boş gök azalır
    },
    /* (px,py) noktası ekranda (nx,ny) yerinde (-1..1) dursun, orada görünen yükseklik H olsun */
    izle(px, py, H, a, nx, ny, cik) { eksen(a); const { f, r, u } = T, d = H / 2 / TAN, x = nx * TAN * oran(), y = ny * TAN + KAY; return durus(px - d * (f[0] + x * r[0] + y * u[0]), py - d * (f[1] + y * u[1]), -d * (f[2] + x * r[2] + y * u[2]), a, cik || {}); },
    /* bu duruşta (px,py) noktasındaki `boy` birimlik şey ekran yüksekliğinin kaçta kaçı */
    pay(k, px, py, boy) { eksen(k.a); const d = k.h / 2 / TAN + (px - k.x) * T.f[0] + (py - k.y) * T.f[1]; return boy / (2 * TAN * d); },
    git(o, hiz, vx, vy) { const d = K.hd; d.x = o.x; d.y = o.y; d.h = o.h; d.a = o.a || 0; d.s = o.s === undefined ? KAYDUZ : o.s; K.hv.x = vx || 0; K.hv.y = vy || 0; if (hiz) K.hiz = hiz; }, // vx,vy: hedefin kendi hızı (uçan Pırıl) → kamera geride kalmaz
    otur(o) { if (o) K.git(o); Object.assign(K.k, K.hd); K.v.x = K.v.y = K.v.h = K.v.a = K.v.s = 0; K.koy(); },
    sars(g) { K.sar = Math.min(1, Math.max(K.sar, g)); },
    koy() {
      if (!MV.ctx) return; const c = MV.ctx.kamera, k = K.k, h = k.h * K.yak, d = h / 2 / TAN, s = K.sar * K.sar * h * .008, x = k.x + Math.sin(K.sf * 47) * s, y = k.y + Math.sin(K.sf * 61 + 1) * s, f = eksen(k.a).f;
      const cy = y - k.s * d; c.position.set(x - f[0] * d, cy, -f[2] * d); c.lookAt(x, cy, 0); c.updateMatrixWorld(); c.projectionMatrix.elements[9] = k.s / TAN; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); const a = MV.alan; a.h = h; a.w = h * c.aspect; a.x0 = x - a.w / 2; a.x1 = x + a.w / 2; a.y0 = y - h / 2; a.y1 = y + h / 2; const g = MV.guvenli, b = MV.boy || innerHeight; g.ust = a.y1 - g.ustPx / b * h; g.alt = a.y0 + g.altPx / b * h;
    },
    kur() { K.koy(); },
    guncelle() { // kritik sönümlü yay: yumuşak kalkar, yumuşak durur, hiç titremez; hareketli hedefte hıza göre yaylanır
      const dt = MV.durum.mod === 'durdu' ? 0 : MV.ctx.dtGercek, w = K.hiz, u = Math.exp(-w * dt);
      for (const e of ALAN) { const m = K.hv[e], f = K.k[e] - K.hd[e] + m * dt, v = K.v[e] - m, q = (v + w * f) * dt; K.v[e] = (v - w * q) * u + m; K.k[e] = K.hd[e] + (f + q) * u; }
      K.sf += dt; K.sar = Math.max(0, K.sar - dt * 2.4); K.koy();
    }
  };
  MV.ekle({ ad: 'kamera', sira: 70, kur: K.kur, guncelle: K.guncelle });
})();
