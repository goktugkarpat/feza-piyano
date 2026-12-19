/* ==========================================================================
   Feza'nın Piyano Sahnesi — Cücelerin Marş Sahnesi (Canvas 60fps)
   window.FPO.Characters
   ES module yok — file:// uyumlu.
   ========================================================================== */
(function (global) {
  'use strict';

  var FPO = (global.FPO = global.FPO || {});

  var PALETTE = {
    skyTop: '#161333',
    skyMid: '#261D54',
    skyBot: '#3A2866',
    left: '#8B5CF6',
    leftLight: '#C4B5FD',
    leftDark: '#5B21B6',
    gold: '#F59E0B',
    goldLight: '#FDE68A',
    goldDark: '#B45309',
    right: '#10B981',
    rightLight: '#A7F3D0',
    rightDark: '#047857',
    woodTop: '#8C5835',
    woodMid: '#6E4124',
    woodBot: '#4E2C17',
    trim: '#D99E4E',
    grass: '#2D6A4F',
    grassLight: '#40916C',
    cheek: 'rgba(255, 130, 160, 0.55)',
    confetti: ['#F59E0B', '#10B981', '#8B5CF6', '#EC4899', '#38BDF8', '#FDE047', '#FB7185']
  };

  var canvas = null;
  var ctx = null;
  var width = 800;
  var height = 260;
  var dpr = 1;
  var time = 0;

  var stars = [];
  var particles = [];
  var confetti = [];
  var beatBubbles = [];

  var lastWholeBeat = -1;
  var celebrateTimer = 0;
  var drumPulse = 0;
  var crownGlow = 0;

  // 3 sevimli cüce
  var dwarfs = [
    {
      id: 'left',
      label: 'Sİ',
      handLabel: 'Sol',
      color: PALETTE.left,
      light: PALETTE.leftLight,
      dark: PALETTE.leftDark,
      xFrac: 0.23,
      yOffset: 0,
      vy: 0,
      scaleX: 1,
      scaleY: 1,
      tilt: 0,
      wave: 0,
      waveBoost: 0,
      blinkTimer: 2.3,
      isBlinking: false,
      glow: 0,
      armRaise: 0,
      bubbleText: ''
    },
    {
      id: 'center',
      label: 'DO',
      handLabel: 'Orta',
      color: PALETTE.gold,
      light: PALETTE.goldLight,
      dark: PALETTE.goldDark,
      xFrac: 0.5,
      yOffset: 0,
      vy: 0,
      scaleX: 1,
      scaleY: 1,
      tilt: 0,
      wave: 0,
      waveBoost: 0,
      blinkTimer: 3.1,
      isBlinking: false,
      glow: 0,
      armRaise: 0,
      bubbleText: ''
    },
    {
      id: 'right',
      label: 'RE',
      handLabel: 'Sağ',
      color: PALETTE.right,
      light: PALETTE.rightLight,
      dark: PALETTE.rightDark,
      xFrac: 0.77,
      yOffset: 0,
      vy: 0,
      scaleX: 1,
      scaleY: 1,
      tilt: 0,
      wave: 0,
      waveBoost: 0,
      blinkTimer: 1.7,
      isBlinking: false,
      glow: 0,
      armRaise: 0,
      bubbleText: ''
    }
  ];

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function initStars() {
    stars = [];
    for (var i = 0; i < 48; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random() * 0.66,
        r: rand(0.9, 2.5),
        phase: rand(0, Math.PI * 2),
        speed: rand(1.1, 2.8),
        gold: Math.random() < 0.25
      });
    }
  }

  function getDwarf(key) {
    if (key === 'lh') return dwarfs[0];
    if (key === 'rh') return dwarfs[2];
    if (key === 'left' || key === 'bass' || key === 'L' || key === 'sol' || key === 'Sİ' || key === 'B3') {
      return dwarfs[0];
    }
    if (key === 'right' || key === 'treble' || key === 'R' || key === 'sag' || key === 'sağ' || key === 'RE' || key === 'D4') {
      return dwarfs[2];
    }
    return dwarfs[1];
  }

  var keyNames = { C: 'DO', D: 'RE', E: 'Mİ', F: 'FA', G: 'SOL', A: 'LA', B: 'Sİ' };
  function stageName(key) {
    if (!key || !keyNames[key[0]]) return '';
    return keyNames[key[0]] + (key[1] === '#' ? '♯' : '');
  }
  function resolveDwarfFromNote(note) {
    if (!note) return null;
    if (typeof note === 'string') {
      var u = note.toUpperCase();
      if (/^[F-GAB]#?3$/.test(u)) return dwarfs[0];
      if (/^[A-G]#?4$/.test(u) && u !== 'C4') return dwarfs[2];
      if (u.indexOf('C4') !== -1 || u === 'DO' || u === 'CENTER' || u === 'BOTH') return dwarfs[1];
      if (u.indexOf('B3') !== -1 || u === 'Sİ' || u === 'SI' || u === 'LEFT' || u === 'SOL') return dwarfs[0];
      if (u.indexOf('D4') !== -1 || u === 'RE' || u === 'RIGHT' || u === 'SAG' || u === 'SAĞ') return dwarfs[2];
      return dwarfs[1];
    }
    if (typeof note === 'object') {
      if (note.key) return resolveDwarfFromNote(note.key);
      if (note.midi === 60 || note.isMiddleC || note.note === 'C4' || note.pitch === 'C4') return dwarfs[1];
      if (note.hand === 'left' || note.hand === 'L' || note.clef === 'bass' || note.midi === 59 || note.note === 'B3') return dwarfs[0];
      if (note.hand === 'right' || note.hand === 'R' || note.clef === 'treble' || note.midi === 62 || note.note === 'D4') return dwarfs[2];
      return dwarfs[1];
    }
    return null;
  }

  function formatBubbleText(note, dwarf) {
    if (!note || typeof note !== 'object') {
      return dwarf.label + (dwarf.id === 'center' ? ' · 1' : ' · ' + dwarf.handLabel + ' 2');
    }
    var name = stageName(note.key) || note.trName || note.solfege || note.label || '';
    if (!name || /^[A-Ga-g][#b]?-?\d$/.test(String(name))) {
      name = dwarf.label;
    }
    name = String(name).toUpperCase();
    var finger = note.finger !== undefined && note.finger !== null ? String(note.finger) : (dwarf.id === 'center' ? '1' : '2');
    var hText = note.hand === 'lh' || note.hand === 'left' || note.clef === 'bass' ? 'Sol' : 'Sağ';
    return name + ' · ' + hText + ' ' + finger;
  }

  function actorScale() {
    return Math.max(0.35, Math.min(1.08, width / 478, height / 215));
  }

  function spawnBeatBubble(numText) {
    var d = dwarfs[1];
    var cx = width * d.xFrac;
    var stageY = height * 0.77;
    beatBubbles.push({
      x: cx + rand(-24, 24),
      y: Math.max(22, stageY - 130 * actorScale()),
      vx: rand(-14, 14),
      vy: rand(-58, -42),
      text: String(numText),
      life: 1.0,
      maxLife: 1.0,
      scale: 0.5
    });
  }

  function spawnHitParticles(dwarf, count) {
    var cx = width * dwarf.xFrac;
    var baseY = height * 0.77 + dwarf.yOffset;
    var cy = baseY - 52;
    var glyphs = ['♪', '♫', '★', '✦'];

    for (var i = 0; i < count; i++) {
      var angle = rand(-Math.PI * 0.92, -Math.PI * 0.08);
      var speed = rand(65, 165);
      var isGold = Math.random() < 0.45;
      particles.push({
        x: cx + rand(-18, 18),
        y: cy + rand(-12, 12),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: rand(140, 220),
        size: rand(11, 18),
        color: isGold ? PALETTE.goldLight : dwarf.light,
        glyph: glyphs[Math.floor(Math.random() * glyphs.length)],
        life: rand(0.65, 1.15),
        maxLife: 1.15,
        rot: rand(-0.4, 0.4),
        vRot: rand(-2.5, 2.5)
      });
    }
  }

  function spawnConfettiBurst(count) {
    for (var i = 0; i < count; i++) {
      confetti.push({
        x: rand(width * 0.05, width * 0.95),
        y: rand(-height * 0.35, -10),
        vx: rand(-45, 45),
        vy: rand(75, 175),
        w: rand(6, 12),
        h: rand(4, 8),
        color: PALETTE.confetti[Math.floor(Math.random() * PALETTE.confetti.length)],
        rot: rand(0, Math.PI * 2),
        vRot: rand(-7, 7),
        swayPhase: rand(0, Math.PI * 2),
        life: rand(2.8, 4.4)
      });
    }
  }

  // ---- ÇİZİM YARDIMCILARI ----

  function roundRect(c, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.lineTo(x + w - rad, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rad);
    c.lineTo(x + w, y + h - rad);
    c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    c.lineTo(x + rad, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rad);
    c.lineTo(x, y + rad);
    c.quadraticCurveTo(x, y, x + rad, y);
    c.closePath();
  }

  function drawBackground(stageY) {
    // Yıldızlı lacivert-mor gökyüzü
    var sky = ctx.createLinearGradient(0, 0, 0, stageY);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.58, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, stageY + 2);

    // Kırpışan yıldızlar
    for (var i = 0; i < stars.length; i++) {
      var st = stars[i];
      var twinkle = 0.45 + 0.55 * Math.sin(time * st.speed + st.phase);
      ctx.globalAlpha = 0.25 + twinkle * 0.7;
      ctx.fillStyle = st.gold ? '#FDE68A' : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(st.x * width, st.y * height, st.r * (0.85 + twinkle * 0.25), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 3 sıcak sahne spot hüzmesi
    for (var s = 0; s < dwarfs.length; s++) {
      var d = dwarfs[s];
      var tx = width * d.xFrac + Math.sin(time * 0.7 + s * 2.1) * 10;
      var topX = width * d.xFrac;
      var beamHalfW = Math.max(58, width * 0.115) * (1 + d.glow * 0.22);
      var beamAlpha = 0.08 + d.glow * 0.16 + (celebrateTimer > 0 ? 0.07 : 0);

      var grad = ctx.createLinearGradient(topX, 0, tx, stageY + 10);
      grad.addColorStop(0, 'rgba(255, 248, 220, ' + (beamAlpha * 1.4).toFixed(3) + ')');
      grad.addColorStop(0.55, hexToRgba(d.light, beamAlpha));
      grad.addColorStop(1, hexToRgba(d.color, 0));

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(topX - 18, -10);
      ctx.lineTo(topX + 18, -10);
      ctx.lineTo(tx + beamHalfW, stageY + 12);
      ctx.lineTo(tx - beamHalfW, stageY + 12);
      ctx.closePath();
      ctx.fill();
    }

    // Üst sahne dekoratif bayrak/ışık ipi (çok hafif sıcaklık)
    ctx.strokeStyle = 'rgba(255, 232, 180, 0.28)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, height * 0.08);
    ctx.quadraticCurveTo(width * 0.5, height * 0.22, width + 10, height * 0.08);
    ctx.stroke();

    var bulbCount = 9;
    for (var b = 1; b < bulbCount; b++) {
      var t = b / bulbCount;
      var bx = -10 + t * (width + 20);
      var by = (1 - t) * (1 - t) * (height * 0.08) + 2 * (1 - t) * t * (height * 0.22) + t * t * (height * 0.08);
      var bulbCol = ['#FDE68A', '#C4B5FD', '#A7F3D0'][b % 3];
      ctx.fillStyle = bulbCol;
      var pulse = dwarfs[Math.floor(t * 3)].glow;
      ctx.globalAlpha = Math.min(1, 0.6 + 0.25 * Math.sin(time * 3 + b) + pulse * 0.55);
      if (pulse > 0.1) {
        ctx.globalAlpha *= 0.3 * pulse;
        ctx.beginPath();
        ctx.arc(bx, by + 3, 5 + pulse * 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.beginPath();
      ctx.arc(bx, by + 3, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Açılış perdesi küçük sahnede de devam eder. Kordonların uçları bayrak alanının dışında.
  function drawWings(stageY) {
    for (var side = 0; side < 2; side++) {
      ctx.save();
      ctx.translate(side ? width : 0, 0);
      if (side) ctx.scale(-1,1);
      var w = width * .126;
      var tie = w * (.24 + .025 * Math.sin(time * 1.7 + side));
      var velvet = ctx.createLinearGradient(0,0,w,0);
      velvet.addColorStop(0,'#661236');
      velvet.addColorStop(.24,'#b52551');
      velvet.addColorStop(.42,'#8e1645');
      velvet.addColorStop(.68,'#da385c');
      velvet.addColorStop(1,'#93204a');
      ctx.beginPath();
      ctx.moveTo(-3,-2);
      ctx.lineTo(w,-2);
      ctx.quadraticCurveTo(w * .79, stageY * .29, tie, stageY * .55);
      ctx.quadraticCurveTo(tie * 1.65,stageY * .79,w * .51,stageY);
      ctx.lineTo(-3,stageY);
      ctx.fillStyle = velvet;
      ctx.fill();
      ctx.strokeStyle = '#241533';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = '#ffd47c';
      ctx.beginPath();
      ctx.moveTo(0,stageY * .51);
      ctx.quadraticCurveTo(tie * .4,stageY * .56,tie + 2,stageY * .545);
      ctx.stroke();
      ctx.fillStyle = '#ffe5a2';
      ctx.beginPath();
      ctx.arc(tie+1,stageY * .545,2.6,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawStage(stageY) {
    // Yumuşak ahşap sahne zemini
    var wood = ctx.createLinearGradient(0, stageY - 6, 0, height);
    wood.addColorStop(0, PALETTE.woodTop);
    wood.addColorStop(0.55, PALETTE.woodMid);
    wood.addColorStop(1, PALETTE.woodBot);
    ctx.fillStyle = wood;
    ctx.fillRect(0, stageY - 4, width, height - stageY + 6);

    // Altın sahne ön çıtası
    ctx.fillStyle = PALETTE.trim;
    ctx.fillRect(0, stageY - 5, width, 4.5);

    // Ahşap parke çizgileri (hafif perspektif)
    ctx.strokeStyle = 'rgba(42, 22, 10, 0.28)';
    ctx.lineWidth = 1.4;
    var plankCount = 10;
    for (var i = 1; i < plankCount; i++) {
      var xTop = (i / plankCount) * width;
      var xBot = width * 0.5 + (xTop - width * 0.5) * 1.18;
      ctx.beginPath();
      ctx.moveTo(xTop, stageY);
      ctx.lineTo(xBot, height);
      ctx.stroke();
    }

    // Sahne kenarı yumuşak çimen/halı kümeleri
    drawGrassTufts(0, stageY + 6, 1);
    drawGrassTufts(width, stageY + 6, -1);

    // Ön sahne ışıkları (footlights)
    var lights = 7;
    for (var l = 0; l < lights; l++) {
      var lx = width * (0.1 + (l / (lights - 1)) * 0.8);
      var ly = height - 8;
      var lit = dwarfs[Math.floor(l * 3 / lights)];
      var g = ctx.createRadialGradient(lx, ly, 1, lx, ly, 14);
      if (lit.glow > 0.25) g.addColorStop(.34, hexToRgba(lit.light, lit.glow * .7));
      g.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
      g.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = lit.glow > .25 ? lit.light : '#ffe7a8';
      ctx.beginPath();
      ctx.arc(lx, ly, 2.5 + lit.glow * 1.6, 0, Math.PI*2);
      ctx.fill();
    }
  }

  function drawGrassTufts(originX, baseY, dir) {
    ctx.fillStyle = PALETTE.grass;
    for (var i = 0; i < 4; i++) {
      var rx = originX + dir * (i * 22 + 12);
      var r = 18 - i * 2.5;
      ctx.beginPath();
      ctx.arc(rx, baseY + 12, r, Math.PI, 0, false);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.grassLight;
    for (var j = 0; j < 3; j++) {
      var lx = originX + dir * (j * 20 + 8);
      var lr = 12 - j * 2;
      ctx.beginPath();
      ctx.arc(lx, baseY + 16, lr, Math.PI, 0, false);
      ctx.fill();
    }
  }

  function hexToRgba(hex, alpha) {
    var h = hex.replace('#', '');
    var n = parseInt(h, 16);
    var r = (n >> 16) & 255;
    var g = (n >> 8) & 255;
    var b = n & 255;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha.toFixed(3) + ')';
  }

  function drawFlag(x, y, angle, label, color, lightColor, darkColor, sideDir) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Bayrak sopası
    ctx.strokeStyle = '#6B4226';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(0, -54);
    ctx.stroke();

    // Altın topuz
    ctx.fillStyle = '#FCD34D';
    ctx.beginPath();
    ctx.arc(0, -56, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Dalgalanan bayrak kumaşı
    var flutter = Math.sin(time * 7 + (sideDir > 0 ? 0 : 1.5)) * 4;
    var fw = 44 * sideDir;
    ctx.fillStyle = color;
    ctx.strokeStyle = darkColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.quadraticCurveTo(fw * 0.55, -56 + flutter, fw, -44 + flutter * 0.8);
    ctx.quadraticCurveTo(fw * 0.55, -24 + flutter, 0, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // İç parlak kenar
    ctx.fillStyle = lightColor;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.moveTo(2 * sideDir, -48);
    ctx.quadraticCurveTo(fw * 0.45, -51 + flutter, fw * 0.72, -43 + flutter * 0.6);
    ctx.quadraticCurveTo(fw * 0.4, -36 + flutter * 0.5, 2 * sideDir, -38);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // Bayrak yazısı ("Sİ" veya "RE")
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 13px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, fw * 0.42, -38 + flutter * 0.45, 30);

    ctx.restore();
  }

  function drawCrown(cx, cy, glowAmt) {
    ctx.save();
    ctx.translate(cx, cy);

    if (glowAmt > 0.05) {
      var halo = ctx.createRadialGradient(0, -6, 3, 0, -6, 34 + glowAmt * 14);
      halo.addColorStop(0, 'rgba(253, 224, 71, ' + (0.65 * glowAmt).toFixed(3) + ')');
      halo.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, -6, 34 + glowAmt * 14, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#FBBF24';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-20, 6);
    ctx.lineTo(-22, -12);
    ctx.lineTo(-9, -2);
    ctx.lineTo(0, -20);
    ctx.lineTo(9, -2);
    ctx.lineTo(22, -12);
    ctx.lineTo(20, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Taç incileri
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.arc(-22, -12, 3, 0, Math.PI * 2);
    ctx.arc(0, -20, 3.6, 0, Math.PI * 2);
    ctx.arc(22, -12, 3, 0, Math.PI * 2);
    ctx.fill();

    // Renkli taşlar
    ctx.fillStyle = PALETTE.left;
    ctx.beginPath();
    ctx.arc(-9, 1, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.right;
    ctx.beginPath();
    ctx.arc(9, 1, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawPointedHat(cx, cy, color, darkColor, lightColor, tiltDir) {
    ctx.save();
    ctx.translate(cx, cy);

    // Külah şapka
    ctx.fillStyle = color;
    ctx.strokeStyle = darkColor;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, 4);
    ctx.quadraticCurveTo(-8, -28, 12 * tiltDir, -34);
    ctx.quadraticCurveTo(10 * tiltDir, -10, 26, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Şapka şeridi
    ctx.fillStyle = lightColor;
    roundRect(ctx, -28, 0, 56, 8, 4);
    ctx.fill();
    ctx.stroke();

    // Ponpon
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.arc(12 * tiltDir, -34, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawDrum(cx, cy, pulse) {
    ctx.save();
    ctx.translate(cx, cy);
    var sc = 1 + pulse * 0.14;
    ctx.scale(sc, 1 - pulse * 0.08);

    // Davul gövdesi (kırmızı + krem şeritler)
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#7F1D1D';
    ctx.lineWidth = 2.2;
    roundRect(ctx, -25, -10, 50, 24, 6);
    ctx.fill();
    ctx.stroke();

    // Zigzag altın bağcıklar
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-22, -6);
    ctx.lineTo(-12, 11);
    ctx.lineTo(-2, -6);
    ctx.lineTo(8, 11);
    ctx.lineTo(18, -6);
    ctx.stroke();

    // Üst davul derisi
    ctx.fillStyle = '#FFFBEB';
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -10, 25, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawSpeechBubble(cx, cy, text, accentColor) {
    ctx.save();
    ctx.font = '800 13px system-ui, -apple-system, sans-serif';
    var tw = ctx.measureText(text).width;
    var bw = Math.max(76, tw + 24);
    var bh = 30;
    cx = Math.max(bw / 2 + 4, Math.min(cx, width - bw / 2 - 4));
    cy = Math.max(cy, bh + 4);
    var bx = cx - bw / 2;
    var by = cy - bh;

    // Gölge
    ctx.fillStyle = 'rgba(15, 10, 30, 0.25)';
    roundRect(ctx, bx + 2, by + 3, bw, bh, 14);
    ctx.fill();

    // Balon gövdesi
    ctx.fillStyle = '#FFFDF7';
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2.8;
    roundRect(ctx, bx, by, bw, bh, 14);
    ctx.fill();
    ctx.stroke();

    // Kuyruk
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath();
    ctx.moveTo(cx - 7, by + bh - 1);
    ctx.lineTo(cx, by + bh + 9);
    ctx.lineTo(cx + 7, by + bh - 1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(cx - 7, by + bh - 1);
    ctx.lineTo(cx, by + bh + 9);
    ctx.lineTo(cx + 7, by + bh - 1);
    ctx.stroke();

    // Yazı
    ctx.fillStyle = '#2E1F14';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, by + bh / 2 + 0.5);

    ctx.restore();
  }

  function drawDwarf(d, stageY, s) {
    var cx = width * d.xFrac;
    var baseY = stageY + 6;
    var scaleFactor = actorScale();

    // Yerde yumuşak gölge
    var shadowScale = Math.max(0.55, 1 + d.yOffset / 110);
    ctx.fillStyle = 'rgba(20, 10, 4, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 2, 34 * scaleFactor * shadowScale, 8 * scaleFactor * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Öğrenme modu parlak halka
    if (d.glow > 0.08) {
      ctx.strokeStyle = hexToRgba(d.light, 0.65 * d.glow);
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(cx, baseY + 2, (42 + Math.sin(time * 7) * 4) * scaleFactor, 11 * scaleFactor, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(cx, baseY + d.yOffset);
    ctx.scale(d.scaleX * scaleFactor, d.scaleY * scaleFactor);
    ctx.rotate(d.tilt);

    // Zıplayan minik botlar
    var bootBounce = Math.sin(time * 6 + d.xFrac * 10) * (celebrateTimer > 0 ? 5 : 1.8);
    ctx.fillStyle = d.dark;
    ctx.beginPath();
    ctx.ellipse(-15, -6 + bootBounce, 11, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(15, -6 - bootBounce, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sol/Sağ bayrak tutan kol & bayrak
    var isLeft = d.id === 'left';
    var isRight = d.id === 'right';
    var isCenter = d.id === 'center';

    if (isLeft) {
      var lAngle = -0.35 - Math.sin(d.wave) * (0.22 + d.waveBoost * 0.45) - d.armRaise * 0.35;
      drawFlag(-31, -38 - d.armRaise * 12, lAngle, d.flagLabel || 'Sİ', d.color, d.light, d.dark, -1);
    } else if (isRight) {
      var rAngle = 0.35 + Math.sin(d.wave) * (0.22 + d.waveBoost * 0.45) + d.armRaise * 0.35;
      drawFlag(31, -38 - d.armRaise * 12, rAngle, d.flagLabel || 'RE', d.color, d.light, d.dark, 1);
    }

    // Pofuduk yuvarlak gövde
    var bodyGrad = ctx.createRadialGradient(-10, -56, 8, 0, -40, 44);
    bodyGrad.addColorStop(0, d.light);
    bodyGrad.addColorStop(0.5, d.color);
    bodyGrad.addColorStop(1, d.dark);
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = d.dark;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -40, 34, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sevimli krem göbek lekesi
    ctx.fillStyle = 'rgba(255, 251, 235, 0.5)';
    ctx.beginPath();
    ctx.ellipse(0, -30, 18, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    // Küçük pofuduk eller
    ctx.fillStyle = d.color;
    ctx.strokeStyle = d.dark;
    ctx.lineWidth = 2;
    var leftArmY = isLeft ? -42 - d.armRaise * 14 : -34 - Math.sin(time * 4) * 2 - d.armRaise * 16;
    var rightArmY = isRight ? -42 - d.armRaise * 14 : -34 + Math.sin(time * 4) * 2 - d.armRaise * 16;

    if (isCenter) {
      // Davul çubuğu tutan kollar
      var beatSwing = drumPulse * 14;
      ctx.strokeStyle = '#6B4226';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-28, -34);
      ctx.lineTo(-10, -26 + beatSwing * 0.5);
      ctx.moveTo(28, -34);
      ctx.lineTo(10, -26 - beatSwing * 0.4 + 4);
      ctx.stroke();

      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.arc(-10, -26 + beatSwing * 0.5, 4, 0, Math.PI * 2);
      ctx.arc(10, -26 - beatSwing * 0.4 + 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = d.color;
    ctx.strokeStyle = d.dark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-33, leftArmY, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(33, rightArmY, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Yüz: Büyük gülen gözler
    var eyeY = -50;
    if (celebrateTimer > 0) {
      // Mutlu ^ ^ gözler
      ctx.strokeStyle = '#1E1B2E';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-11, eyeY + 2, 5.5, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(11, eyeY + 2, 5.5, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (d.isBlinking) {
      ctx.strokeStyle = '#1E1B2E';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-16, eyeY);
      ctx.lineTo(-6, eyeY);
      ctx.moveTo(6, eyeY);
      ctx.lineTo(16, eyeY);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-11, eyeY, 8, 0, Math.PI * 2);
      ctx.arc(11, eyeY, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1E1B2E';
      ctx.beginPath();
      ctx.arc(-10, eyeY + 1, 4.3, 0, Math.PI * 2);
      ctx.arc(10, eyeY + 1, 4.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-12, eyeY - 1.5, 1.8, 0, Math.PI * 2);
      ctx.arc(8, eyeY - 1.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pembe yanaklar
    ctx.fillStyle = PALETTE.cheek;
    ctx.beginPath();
    ctx.ellipse(-20, eyeY + 10, 6, 3.8, 0, 0, Math.PI * 2);
    ctx.ellipse(20, eyeY + 10, 6, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tatlı gülümseme
    ctx.strokeStyle = '#2B1B12';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, eyeY + 8, 7.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Orta DO davulcu için davul
    if (isCenter) {
      drawDrum(0, -14, drumPulse);
      drawCrown(0, -78, Math.max(crownGlow, d.glow));
    } else if (isLeft) {
      drawPointedHat(0, -72, d.color, d.dark, d.light, -1);
    } else {
      drawPointedHat(0, -72, d.color, d.dark, d.light, 1);
    }

    ctx.restore();

    // Konuşma balonu (Öğren modu beklenen nota)
    if (d.bubbleText) {
      var bob = Math.sin(time * 5.5) * 3;
      drawSpeechBubble(
        cx,
        baseY + d.yOffset - 118 * scaleFactor + bob,
        d.bubbleText,
        d.color
      );
    }
  }

  function drawParticles() {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.font = 'bold ' + p.size.toFixed(0) + 'px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.glyph, 0, 0);
      ctx.restore();
    }

    // "1" ve "2" vuruş balonları
    for (var b = 0; b < beatBubbles.length; b++) {
      var bb = beatBubbles[b];
      var ba = Math.max(0, Math.min(1, bb.life / bb.maxLife));
      ctx.save();
      ctx.globalAlpha = ba;
      ctx.translate(bb.x, bb.y);
      ctx.scale(bb.scale, bb.scale);
      ctx.fillStyle = '#FFFDF7';
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = PALETTE.goldDark;
      ctx.font = '800 15px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bb.text, 0, 1);
      ctx.restore();
    }

    // Konfeti yağmuru
    for (var c = 0; c < confetti.length; c++) {
      var cf = confetti[c];
      ctx.save();
      ctx.translate(cf.x, cf.y);
      ctx.rotate(cf.rot);
      ctx.fillStyle = cf.color;
      ctx.fillRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h);
      ctx.restore();
    }
  }

  // ---- PUBLIC API ----

  function resize() {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    var w = rect.width || (canvas.parentElement ? canvas.parentElement.clientWidth : 800) || 800;
    var h = rect.height || (canvas.parentElement ? canvas.parentElement.clientHeight : 260) || 260;
    dpr = Math.min(global.devicePixelRatio || 1, 2);
    width = w;
    height = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function init(canvasEl) {
    if (!canvasEl) return;
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    initStars();
    resize();
  }

  function triggerHit(hand, quality, key) {
    var d = resolveDwarfFromNote(key) || getDwarf(hand);
    if (!d) return;
    var qBoost = 1;
    if (quality === 'perfect' || quality === 'great' || (typeof quality === 'number' && quality >= 0.85)) {
      qBoost = 1.25;
    }
    d.vy = -Math.min(215 * qBoost, Math.sqrt(1520 * Math.max(0, Math.min(42, height * 0.16) + d.yOffset)));
    d.scaleX = 0.84;
    d.scaleY = 1.22;
    d.waveBoost = 1.0;
    d.glow = 1.0;
    if (d.id === 'center') {
      drumPulse = 1.0;
      crownGlow = 1.2;
    }
    spawnHitParticles(d, Math.round(8 * qBoost));
  }

  function triggerCelebrate() {
    celebrateTimer = 3.8;
    spawnConfettiBurst(90);
    for (var i = 0; i < dwarfs.length; i++) {
      dwarfs[i].vy = -230 - i * 20;
      dwarfs[i].waveBoost = 1.2;
      dwarfs[i].glow = 1.0;
      spawnHitParticles(dwarfs[i], 10);
    }
    crownGlow = 1.5;
  }

  function update(dt, state) {
    if (!ctx) return;
    var safeDt = Math.min(0.05, Math.max(0.001, Number(dt) || 0.016));
    time += safeDt;

    var s = state || {};
    var waiting = s.waiting && s.waitingNotes ? s.waitingNotes : [];
    var pressed = s.pressedKeys || [];
    var auto = s.autoPressedKeys || [];
    var beatsPerMeasure = Number(s.song && s.song.timeSig && s.song.timeSig[0]) || 4;
    if (!s.playing || s.beat < 0) lastWholeBeat = -1;

    // Her "1" ve "2" vuruşunda davulcu minik sayı balonu çıkarır
    if (typeof s.beat === 'number' && !isNaN(s.beat) && s.playing && !s.paused) {
      var whole = Math.floor(s.beat);
      if (whole !== lastWholeBeat && whole >= 0) {
        if (lastWholeBeat >= 0 || s.beat > 0.01) {
          var beatNum = (whole % beatsPerMeasure) + 1;
          drumPulse = 0.9;
          spawnBeatBubble(beatNum);
        }
        lastWholeBeat = whole;
      }
    }

    if (drumPulse > 0) drumPulse = Math.max(0, drumPulse - safeDt * 4.2);
    if (crownGlow > 0) crownGlow = Math.max(0, crownGlow - safeDt * 1.4);
    if (celebrateTimer > 0) {
      celebrateTimer = Math.max(0, celebrateTimer - safeDt);
      if (Math.random() < safeDt * 12) {
        spawnConfettiBurst(1);
      }
    }

    // Cüce fizik ve animasyon güncellemesi
    for (var i = 0; i < dwarfs.length; i++) {
      var d = dwarfs[i];
      var target = null;
      for (var n = 0; n < waiting.length; n++) {
        if (resolveDwarfFromNote(waiting[n]) === d) target = waiting[n];
      }
      var isWaiting = !!target && !s.paused && !s.finished && s.guides !== false;
      var isActive = false;
      d.flagLabel = isWaiting ? stageName(target.key) : '';
      for (var k = 0; k < pressed.length + auto.length; k++) {
        var activeKey = k < pressed.length ? pressed[k] : auto[k - pressed.length];
        if (resolveDwarfFromNote(activeKey) === d) {
          isActive = true;
          if (!isWaiting) d.flagLabel = stageName(activeKey);
        }
      }

      // Göz kırpma
      d.blinkTimer -= safeDt;
      if (d.blinkTimer <= 0) {
        d.isBlinking = !d.isBlinking;
        d.blinkTimer = d.isBlinking ? 0.13 : rand(2.2, 4.4);
      }

      // Bekleyen notada konuşma balonu & el kaldırma
      if (isWaiting) {
        d.bubbleText = formatBubbleText(target, d);
        d.armRaise += (1 - d.armRaise) * Math.min(1, safeDt * 8);
        d.glow = Math.max(d.glow, 0.72 + Math.sin(time * 6) * 0.18);
        if (d.yOffset >= -1 && d.vy >= 0 && Math.sin(time * 4.5) > 0.85) {
          d.vy = -85;
        }
      } else {
        d.bubbleText = '';
        d.armRaise += (0 - d.armRaise) * Math.min(1, safeDt * 6);
      }

      if (isActive) {
        d.glow = Math.max(d.glow, 0.85);
        d.waveBoost = Math.max(d.waveBoost, 0.65);
      }

      if (celebrateTimer > 0) {
        if (d.yOffset >= -1 && d.vy >= 0) {
          d.vy = -145 - (i === 1 ? 30 : 0);
        }
        d.tilt = Math.sin(time * 9 + i * 1.4) * 0.16;
        d.waveBoost = 1.0;
      } else {
        d.tilt = Math.sin(time * 2.2 + i * 2) * 0.035;
      }

      // Zıplama yerçekimi
      d.vy += 760 * safeDt;
      d.yOffset += d.vy * safeDt;
      if (d.yOffset > 0) {
        if (d.vy > 120) {
          d.scaleX = 1.16;
          d.scaleY = 0.86;
        }
        d.yOffset = 0;
        d.vy = 0;
      }

      // Squash & stretch yaylanması
      d.scaleX += (1 - d.scaleX) * Math.min(1, safeDt * 12);
      d.scaleY += (1 - d.scaleY) * Math.min(1, safeDt * 12);

      // Bayrak sallama
      d.wave += safeDt * (3.2 + d.waveBoost * 7.5);
      d.waveBoost = Math.max(0, d.waveBoost - safeDt * 1.8);
      d.glow = Math.max(0, d.glow - safeDt * 1.6);
    }

    // Parçacık güncelleme
    for (var p = particles.length - 1; p >= 0; p--) {
      var pt = particles[p];
      pt.life -= safeDt;
      pt.x += pt.vx * safeDt;
      pt.y += pt.vy * safeDt;
      pt.vy += pt.gravity * safeDt;
      pt.rot += pt.vRot * safeDt;
      if (pt.life <= 0) particles.splice(p, 1);
    }

    // Vuruş balonları güncelleme
    for (var b = beatBubbles.length - 1; b >= 0; b--) {
      var bb = beatBubbles[b];
      bb.life -= safeDt;
      bb.x += bb.vx * safeDt;
      bb.y += bb.vy * safeDt;
      bb.vy *= 0.96;
      bb.scale += (1 - bb.scale) * Math.min(1, safeDt * 14);
      if (bb.life <= 0) beatBubbles.splice(b, 1);
    }

    // Konfeti güncelleme
    for (var c = confetti.length - 1; c >= 0; c--) {
      var cf = confetti[c];
      cf.life -= safeDt;
      cf.x += (cf.vx + Math.sin(time * 4 + cf.swayPhase) * 32) * safeDt;
      cf.y += cf.vy * safeDt;
      cf.rot += cf.vRot * safeDt;
      if (cf.life <= 0 || cf.y > height + 30) confetti.splice(c, 1);
    }

    // ---- RENDER ----
    var stageY = height * 0.77;
    ctx.clearRect(0, 0, width, height);
    drawBackground(stageY);
    drawWings(stageY);
    drawStage(stageY);

    // Önce yan cüceler, en önde orta davulcu
    drawDwarf(dwarfs[0], stageY, s);
    drawDwarf(dwarfs[2], stageY, s);
    drawDwarf(dwarfs[1], stageY, s);

    if (dwarfs[1].bubbleText) beatBubbles.length = 0;
    drawParticles();
  }

  FPO.Characters = {
    init: init,
    update: update,
    triggerHit: triggerHit,
    triggerCelebrate: triggerCelebrate,
    resize: resize
  };
})(window);
