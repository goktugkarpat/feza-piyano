/* ==========================================================================
   Feza'nın Piyano Sahnesi — Cücelerin Marş Sahnesi (Canvas 60fps)
   window.FPO.Characters
   ES module yok — file:// uyumlu.
   ========================================================================== */
(function (global) {
  'use strict';

  var FPO = (global.FPO = global.FPO || {});

  var PALETTE = {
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

  var lastWholeBeat = -1;
  var takeId = null;
  var celebrateTimer = 0;
  var drumPulse = 0;
  var crownGlow = 0;

  // 3 sevimli cüce
  var dwarfs = [
    {
      id: 'left',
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
      flashText: '',
      flashUntil: 0
    },
    {
      id: 'center',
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
      flashText: '',
      flashUntil: 0
    },
    {
      id: 'right',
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
      flashText: '',
      flashUntil: 0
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

  function actorScale() {
    return Math.max(0.22, Math.min(1.08, width / 482, height / 215));
  }

  function spawnHitParticles(dwarf, count) {
    var cx = width * dwarf.xFrac;
    var baseY = height * 0.77 + dwarf.yOffset;
    var cy = baseY - 46 * actorScale();
    if (particles.length + count > 96) particles.splice(0, particles.length + count - 96);
    var glyphs = ['♪', '♫', '★', '✦'];

    for (var i = 0; i < count; i++) {
      var dir = i % 2 ? 1 : -1;
      var angle = rand(-Math.PI * .4, -Math.PI * .1);
      var speed = rand(65, 165);
      var isGold = Math.random() < 0.45;
      particles.push({
        x: cx + dir * rand(20,34) * actorScale(),
        y: cy + rand(-12, 12),
        vx: dir * Math.cos(angle) * speed,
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

  var skies = {
    'minik-adimlar':['#2a527f','#3c87a6','#72bd95'],
    'damla-damla':['#162951','#2f5073','#528694'],
    'yildiz-tozu':['#201744','#4f3488','#ad65a6'],
    'korsan-dansi':['#342454','#ce677a','#ffc36d'],
    'uzay-treni':['#110e3c','#202a68','#4363a4'],
    'tren': ['#161839','#39376e','#945684'],
    'gel-keyfim-gel': ['#303470','#654498','#f28b9b'],
    'yasli-cucelerin-marsi': ['#2c1c49','#46366e','#bc615b'],
    'ari-viz-viz': ['#143363','#20647d','#54a799'],
    'ceviz-adam': ['#24355c','#4f5268','#df9867'],
    'free': ['#151634','#2a2363','#5c3889']
  };
  function drawBackground(stageY, s) {
    var tones = skies[s.mode === 'free' ? 'free' : s.song && s.song.id] || skies.free;
    // Yıldızlı lacivert-mor gökyüzü
    var sky = ctx.createLinearGradient(0, 0, 0, stageY);
    sky.addColorStop(0, tones[0]);
    sky.addColorStop(0.58, tones[1]);
    sky.addColorStop(1, tones[2]);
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
    var performing = s.mode === 'play' && s.song && s.song.notes.length;
    var earned = performing && s.score ? 1 + Math.floor(7 * s.score / performing) : 0;
    var lightScale = Math.min(1, width/340, height/165);
    for (var b = 1; b < bulbCount; b++) {
      // Ampuller yan perdelerin üzerinde kalmasın.
      var t = .138 + (b - 1) * .724 / 7;
      var bx = -10 + t * (width + 20);
      var by = (1 - t) * (1 - t) * (height * 0.08) + 2 * (1 - t) * t * (height * 0.22) + t * t * (height * 0.08);
      if (b <= earned) {
        var pop = b === earned ? Math.max(0, 1 - (s.nowMs-s.lastHitMs)/420) : 0;
        ctx.globalAlpha = .21 + .18 * pop;
        dot(bx, by+3, lightScale * (9 + 6*pop), '#ffcc54');
        ctx.globalAlpha = 1;
        twinkle(bx, by+3, lightScale * (7.5 + 4*pop), '#ffdc5a');
        dot(bx, by+3, lightScale * 2.2, '#fff8de');
        continue;
      }
      var bulbCol = ['#FDE68A', '#C4B5FD', '#A7F3D0'][b % 3];
      ctx.fillStyle = bulbCol;
      var pulse = performing ? 0 : dwarfs[Math.floor(t * 3)].glow;
      ctx.globalAlpha = Math.min(1, 0.6 + 0.25 * Math.sin(time * 3 + b) + pulse * 0.55);
      if (performing) ctx.globalAlpha = .46;
      if (pulse > 0.1) {
        ctx.globalAlpha *= 0.3 * pulse;
        ctx.beginPath();
        ctx.arc(bx, by + 3, lightScale * (5 + pulse * 5), 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.beginPath();
      ctx.arc(bx, by + 3, lightScale * 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Açılış perdesi küçük sahnede de devam eder. Kordonların uçları bayrak alanının dışında.
  function dot(x, y, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function box(x, y, w, h, r, fill, ink) {
    roundRect(ctx, x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    if (ink) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }

  // Perdenin ardındaki oyuncak tren, ezgiyle birlikte son istasyona gider.
  function trainPosition(beat) {
    // 4 vuruş kalkış, 16 sabit, “hızlı gider” ile ivme, “durduk”ta istasyon.
    if (beat < 4) return beat*beat / 8 / 31.4;
    if (beat < 20) return (2 + beat - 4) / 31.4;
    if (beat < 26) {
      var t = beat - 20;
      return (18 + t + t*t * 1.6 / 12) / 31.4;
    }
    if (beat < 28) return 1 - .65 * (28-beat) * (28-beat) / 31.4;
    return 1;
  }

  function drawJourneyTrain(w, h, beat, bounce) {
    var progress = trainPosition(beat);
    var ink = '#242044';
    var railY = h * .325;
    ctx.save();
    ctx.translate(0, railY);
    ctx.strokeStyle = '#514474';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (var j = 0; j < w; j += 40) {
      ctx.moveTo(j,h);
      ctx.lineTo(j,22);
      ctx.arc(j+20,22,20,Math.PI,2*Math.PI);
      ctx.lineTo(j+40,h);
    }
    ctx.stroke();
    ctx.fillStyle = '#827aa5';
    ctx.fillRect(0,0,w,2);
    var end = w * .84;
    var travel = 66 + (end - 78) * progress;
    // Küçük istasyon, çatı saati ve varış feneri.
    box(end + 2,-21,28,22,2,'#b56875',ink);
    box(end + 9,-13,11,14,1,'#4b3963',ink);
    ctx.fillStyle='#ffb858';
    ctx.beginPath();
    ctx.moveTo(end-4,-20);
    ctx.lineTo(end+16,-35);
    ctx.lineTo(end+35,-20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    dot(end+16,-23,5,ink);
    dot(end+16,-23,3.5,progress > .88 ? '#98ffe4' : '#fff1b2');
    ctx.translate(travel,0);
    for (var i = 0; i < 3; i++) {
      var offset = -i * 25;
      ctx.save();
      ctx.translate(offset,0);
      ctx.fillStyle=ink;
      ctx.fillRect(-15,-6,28,3);
      var bob = beat > 0 && beat < 28 ? bounce * (1 + i * .35) : 0;
      box(-12,-16-bob,24,11,3,['#ff704b','#41cabd','#ffc153'][i],ink);
      if (i===0) {
        box(-11,-24-bob,12,11,1,'#ff704b',ink);
        box(-13,-26-bob,16,4,1,'#5daaf2',ink);
        box(-8,-21-bob,6,5,1,'#fff2b4');
        box(5,-23-bob,5,8,1,'#ae7280',ink);
        box(3,-24-bob,9,3,1,'#fdce6b',ink);
        dot(11,-10-bob,2.5,'#fff1a9');
      } else {
        box(-8,-13-bob,6,5,1,'#fff3bf');
        box(2,-13-bob,6,5,1,'#fff3bf');
      }
      for (var l=-7;l<=7;l+=14) {
        dot(l,-4,4,ink);
        dot(l,-4,2,'#ffce72');
        dot(l+Math.cos(travel*.25),-4+Math.sin(travel*.25),1,ink);
      }
      ctx.restore();
    }
    for (var p=0;p<5;p++) {
      var t=(time*.82 + p*.2)%1;
      ctx.globalAlpha=.72*(1-t)*(1-.8*ease(beat-28));
      dot(7-29*t, -27-t*21-bounce, 2+4*t,'#f1e4fb');
    }
    ctx.globalAlpha = 1;
    if (beat >= 28) {
      var finish = ease(beat - 28);
      for (var a=0; a<6; a++) {
        twinkle(-60 + a * 16, -29 - 9 * Math.sin(time*2+a),finish*(3+bounce*2),'#ffed98');
      }
    }
    ctx.restore();
  }

  function oval(x, y, rx, ry, angle, fill, outline) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI*2);
    ctx.fill();
    if (outline) {
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = outline;
      ctx.stroke();
    }
  }

  function twinkle(x, y, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x, y-r);
    ctx.quadraticCurveTo(x+r*.12,y-r*.12,x+r,y);
    ctx.quadraticCurveTo(x+r*.12,y+r*.12,x,y+r);
    ctx.quadraticCurveTo(x-r*.12,y+r*.12,x-r,y);
    ctx.quadraticCurveTo(x-r*.12,y-r*.12,x,y-r);
    ctx.fill();
  }

  function drawBalloon(w, h, progress, bounce) {
    for (var i=0; i<6; i++) {
      var cx = ((i/6+.5-progress*.24)%1)*w;
      var cy = h*(.32 + .12 * Math.cos(i*1.3));
      ctx.globalAlpha = .43;
      box(cx-27,cy,52,12,6,'#d1b6ee');
      oval(cx-6,cy,12,8,0,'#d1b6ee');
      oval(cx+7,cy,9,6,.1,'#d1b6ee');
    }
    ctx.globalAlpha = 1;
    var x = w * (.185 + .43 * ease(progress * 2.3) - .31 * ease((progress-.44)*5) + .48*ease((progress-.64)*3));
    var y = h * (.231 - .07 * Math.sin(progress * Math.PI)) + Math.sin(time*2)*3 - bounce;
    for (var j = 0; j < 8; j++) {
      var f = (time*.53 + j/8)%1;
      ctx.globalAlpha = .9*(1-f);
      twinkle(x-9-47*f, y + 8 + f*9 + Math.sin(j*6.5+f*4)*4, 5-f*3, '#ffec86');
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(.09 * Math.sin(time*1.8));
    var ink = '#2c1c50';
    ctx.fillStyle = '#eab779';
    ctx.fillRect(-6,8,2,14);
    ctx.fillRect(4,8,2,14);
    oval(0,-5,20,20,0,'#ee82aa',ink);
    oval(0,-5,13,20,0,'#ffe09a',ink);
    oval(0,-5,6,20,0,'#a95de5',ink);
    oval(-10,-14,2,5,.54,'#fff2db');
    box(-8,12,16,4,2,'#ffc566',ink);
    box(-8,20,16,10,3,'#d88751',ink);
    box(-9,19,18,4,1,'#ffcc77',ink);
    dot(-3,26,1.3,ink); dot(3,26,1.3,ink);
    ctx.restore();
  }

  function ease(t) {
    t = Math.min(1, Math.max(0, t));
    return t * t * (3 - 2 * t);
  }

  function strokePath(points, color, size) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    if (points.length === 4) ctx.lineTo(points[2], points[3]);
    else if (points.length === 6) ctx.quadraticCurveTo(points[2], points[3], points[4], points[5]);
    else ctx.bezierCurveTo(points[2], points[3], points[4], points[5], points[6], points[7]);
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function leaf(x, y, turn, color) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(turn);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.quadraticCurveTo(-1,-15,22,-8);
    ctx.quadraticCurveTo(11,6,0,0);
    ctx.fill();
    ctx.strokeStyle = '#203644';
    ctx.lineWidth = 1.65;
    ctx.stroke();
    strokePath([1,0,8,-5,14,-6],'#cde898',1.2);
    ctx.restore();
  }

  // Ceviz Adam: şip şap şop, burnu uzun, kaşları yay, gözler fıl, saçları rüzgârda.
  function drawWalnut(w, h, beat, bounce) {
    var ink = '#412237';
    var wind = ease((beat-24)/3);
    var wag = Math.sin(beat*Math.PI) * (1 + 3*wind);
    for (var side=-1; side<=1; side+=2) {
      ctx.save();
      ctx.translate(side < 0 ? 0 : w, h*.35);
      ctx.scale(-side,1);
      strokePath([0,5,54,-46,120,-14],ink,9);
      strokePath([0,5,54,-46,120,-14],'#a96641',5);
      for (var i=0; i<5; i++) {
        leaf(42+i*17,-16-(i % 2)*5, (i%2 ? -.75 : 1.37) + wag * .04,
          ['#95cc54','#34b29a','#f5b140'][(i+1+side)%3]);
      }
      ctx.restore();
    }
    ctx.save();
    ctx.translate(w*.5 + 4 * Math.sin(beat*.55), h*.244 - bounce * 2);
    ctx.rotate(.055 * wag);
    oval(0,0,25,23,0,'#be6b3e',ink);
    oval(0,-2,22,20,0,'#eda65e');
    oval(-8,-10,8,3,-.61,'#ffcf85');
    strokePath([-21,3,-18,1,-17,9,-13,10],'#a35035',2);
    strokePath([19,-11,15,-8,21,-7,19,-4],'#a35035',2);
    strokePath([0,-22,-5,-18,2,-17,-1,-12],'#9e4e39',2);
    // Saç tutamları başlangıçta küçük, son iki ölçüde rüzgârla açılır.
    ctx.save();
    ctx.translate(-1,-21);
    ctx.scale(.4 + .5*wind,.4 + .5*wind);
    leaf(0,0,3.39+wag*.055,'#89c547');
    leaf(1,0,-.32+wag*.09,'#44c888');
    ctx.restore();

    var brows=ease((beat-16)/2.7);
    var spin=ease((beat-20)/2.8)*Math.PI*4;
    for (var q=-1; q<=1; q+=2) {
      var x = q*9;
      oval(x,-3,5.8,6.8,0,'#fffce6',ink);
      dot(x+1.8*Math.sin(spin),-3+1.8*Math.cos(spin),3.3,ink);
      dot(x-1+1.8*Math.sin(spin),-4+1.8*Math.cos(spin),1.1,'#fff');
      strokePath([x-5,-11,x,-13-7*brows,x+5,-11],ink,2.4);
      oval(q*15,6,4.5,2.8,0,'#ff7762');
    }
    strokePath([-6,10,0,17+bounce*4,7,10],ink,2.4);
    var nose = 5+23*ease((beat-8)/3.2) + (beat>=12 && beat<16 ? bounce*4 : 0);
    ctx.save();
    ctx.rotate(-.18);
    box(-3,1,nose+3,7,3.4,'#ff9062',ink);
    dot(nose,4,4.2,ink);
    dot(nose,4,3.2,'#fe754f');
    dot(nose-1,3,1.2,'#ffd4a3');
    ctx.restore();
    var clap = beat>=4 && beat<7 ? 1-ease((beat%1)*1.65) : 0;
    for (var hand=-1; hand<=1; hand+=2) {
      var hx=hand*(28-22*clap);
      var hy=16 + 3*clap - bounce*2;
      strokePath([hand*21,13,hand*22,21,hx,hy],ink,3);
      oval(hx,hy,6.1,6.6,hand*.25,'#ffe8a2',ink);
    }
    if (clap > .45) twinkle(0,22,clap*9,'#fff2a2');
    ctx.restore();
  }

  function flower(x, y, scale, tint) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    for (var i=0; i<6; i++) {
      ctx.rotate(Math.PI/3);
      oval(0,-7,4,6,0,tint,'#443250');
    }
    dot(0,0,5.6,'#603151');
    dot(0,0,4.3,'#ffc755');
    dot(-1,-1,1.5,'#fff4a8');
    ctx.restore();
  }

  function littleBee(x, y, wing, tilt, dir) {
    var ink = '#39233f';
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(dir,1);
    ctx.rotate(tilt);
    oval(-1,-11,6,11, .34 + .22*wing,'#bdedff',ink);
    oval(-10,-10,6,11,-.52 + .33*wing,'#e1fcff',ink);
    strokePath([-22,2,-12,1],ink,3);
    oval(-4,1,15,11,0,'#ffd74f',ink);
    strokePath([-9,-8,-13,1,-9,10],ink,4);
    strokePath([-1,-8,-4,1,-1,10],ink,4);
    strokePath([9,-6,9,-16,15,-16],ink,1.9);
    dot(15,-16,2.4,ink);
    dot(9,0,12,ink);
    dot(9,0,10.3,'#ffcb46');
    dot(8,-2,2.5,ink);
    dot(15,-2,2.1,ink);
    dot(8,-3,.9,'#fff');
    dot(5,2,2.4,'#ff8967');
    strokePath([10,3,13,6,15,3],ink,1.55);
    ctx.restore();
  }

  function drawBeeGarden(w, h, beat, bounce) {
    var ink='#48304b';
    var colors=['#fff3c2','#fb9ebe','#ffeabb','#cdacff','#ffe49a'];
    for (var q=0; q<2; q++) {
      ctx.fillStyle = q===0 ? '#30676d' : '#225266';
      ctx.beginPath();
      ctx.moveTo(0,h);
      for (var z=0;z<=16;z++) {
        var hill = .58 + q*.08 + .062*Math.sin(z*1.2 + q);
        ctx.lineTo(w*z/16,h*hill);
      }
      ctx.lineTo(w,h); ctx.fill();
    }
    var move = ease(beat/14)*.57 - ease((beat-15)/6)*.38 + ease((beat-21)/8)*.42;
    var by = h * (.243 - .052*Math.sin(beat*1.07)) - 2*bounce;
    var bx = w*(.185+move);
    for (var n=0; n<5; n++) {
      var x=w*(.166+n*.161);
      var grow=ease((beat-2.5-n*1.35)/2.8);
      var y=h*(.47-.129*grow + .024*Math.sin(n*3.5)) + Math.sin(beat*1.2+n)*2;
      var sway=Math.sin(time*1.6+n)*4;
      strokePath([x,h*.69,x-9,y+17,x+sway,y],'#143d46',5);
      strokePath([x,h*.69,x-9,y+17,x+sway,y],'#7cc76e',2.5);
      leaf(x-3,y+29,n%2 ? 4.08 : -.46,'#68c779');
      flower(x+sway,y,.53+.45*grow + bounce*.09,colors[n]);
      if (beat>8 && beat<24 && Math.abs(bx-x)<w*.12) {
        var f=(beat*.98)%1;
        var fx=(x+sway)*(1-f)+bx*f;
        var fy=y*(1-f)+by*f-12*Math.sin(f*Math.PI);
        twinkle(fx,fy,4+f*2,'#fff0a1');
      }
    }
    // Arı kovana döndükçe bal gözenekleri sırayla dolar.
    ctx.save();
    ctx.translate(w*.842,h*.37);
    for (var row=0;row<4;row++) {
      var rw = 19-row*2;
      var honey = beat >= 16 + row * 2;
      box(-rw,-row*8,rw*2,11,5,honey ? '#ffc64c' : '#c7854e',ink);
    }
    oval(0,1,5,7,0,ink);
    ctx.restore();
    var lift = ease((beat-27.7)/2.8);
    littleBee(bx,by-lift*9,Math.sin(time*24),-.08+.17*Math.cos(beat),beat>=14 && beat<21 ? -1 : 1);
  }

  function drawPennant(x, y, dir, tint, raised) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir,1);
    strokePath([0,0,0,-28],'#ffe5ad',2);
    dot(0,-28,2.5,'#ffc95c');
    ctx.translate(0,-26+(1-raised)*11);
    var billow = 2*Math.sin(time*4);
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.quadraticCurveTo(8,-3,23,billow);
    ctx.lineTo(17,5+billow);
    ctx.lineTo(23,11+billow);
    ctx.quadraticCurveTo(9,8,0,12);
    ctx.closePath();
    ctx.fill(); ctx.strokeStyle='#231c46';ctx.lineWidth=1.4;ctx.stroke();
    twinkle(8,5,4,'#fff4b0');
    ctx.restore();
  }

  // Marşın "dur" anında yürüyüş durur. Sol, sağ ve finalde iki kule birden yanar.
  function drawMarch(w,h,beat,bounce) {
    var ink='#282046';
    var lip=h*.31;
    var left = ease((beat-16)*1.5);
    var right = ease((beat-20)*1.5);
    var both = ease((beat-24)/3);
    ctx.save();
    ctx.translate(0,lip);
    box(-4,0,w+8,h,2,'#524c7d',ink);
    for (var i=0; i<18; i++) {
      var x=i*w/18;
      box(x,-9,w/30,12,2,'#8175a7',ink);
      box(x+3,9,6,13,3,beat>i*1.5 ? '#ffce6b' : '#363256',ink);
      ctx.fillStyle = '#6f6893';
      ctx.fillRect(x,29+i%2*9,w/22,5);
    }
    box(-3,0,w+6,6,1,'#afa0c4',ink);
    for (var side=0;side<=1;side++) {
      var tx=w*(side ? .82 : .18);
      var raised = side ? right : left;
      drawPennant(tx,-16,side?-1:1,side?'#24d8a2':'#b786ff',raised);
      box(tx-16,-17,32,76,2,'#746696',ink);
      box(tx-19,-21,38,7,2,'#a997cb',ink);
      for (var n=-1;n<=1;n++) box(tx-4+n*14,-27,8,8,1.3,'#a997cb',ink);
      box(tx-5,-10,10,17,5,raised ? '#fff097' : '#353061',ink);
      box(tx-10,10,20,6,2,side?'#39c4a3':'#bc8af3',ink);
      if (raised > .1) {
        twinkle(tx+18,-5,3+bounce*3,'#fff084');
        twinkle(tx-20,-11,4+bounce*2,'#ffe4a9');
      }
    }
    ctx.translate(w*.5,0);
    box(-28,-14,56,57,8,'#8a75a7',ink);
    box(-22,-10,44,64,14,'#3e294d',ink);
    box(-18,-6,36,49,12,'#ae5560',ink);
    for (var k=-1;k<=1;k++) strokePath([k*9,3,k*9,40-23*both],ink,2);
    ctx.translate(0,-17-13*both-bounce*2);
    var bob=Math.sin(beat*Math.PI)*(beat>14 && beat<24?0:1);
    ctx.rotate(.09*bob);
    ctx.beginPath();
    ctx.moveTo(-14,7);ctx.lineTo(-18,-9);ctx.lineTo(-8,-3);
    ctx.lineTo(0,-13);ctx.lineTo(8,-3);ctx.lineTo(18,-9);
    ctx.lineTo(14,7);ctx.closePath();
    ctx.fillStyle = '#ffcf53'; ctx.fill(); ctx.strokeStyle=ink; ctx.lineWidth=2;ctx.stroke();
    box(-16,5,32,5,2,'#ed9748',ink);
    dot(0,0,3.6,'#ab395a'); dot(-1,-1,1.3,'#ffe4ad');
    for (var b=-1;b<=1;b++) dot(18*b,b ? -9 : -13,2.3,'#ffe8af');
    if (both > 0) {
      for (var a=0; a<8; a++) {
        var angle = a*Math.PI/4+time*.4;
        twinkle(Math.cos(angle)*30,Math.sin(angle)*21,3+2*bounce,'#fff7bb');
      }
    }
    ctx.restore();
  }

  var starKeys = ['F3','F#3','G3','G#3','A3','A#3','B3','C4','C#4','D4','D#4','E4','F4','F#4','G4','G#4','A4'];
  var starTints = {C:'#ff9680',D:'#ffbf64',E:'#ffff7c',F:'#7effc3',G:'#7cd8ff',A:'#b8b2ff',B:'#ffadef'};

  // Çalınan dizinin her notası gökte bir yıldız. Tekrar dinlerken o yıldız yanar.
  function drawConstellation(w,h,s) {
    var phrase = s.freePhrase || [];
    var playing = typeof s.previewIndex === 'number';
    var now = playing ? s.previewIndex : phrase.length-1;
    var prevX,prevY;
    var dx = w*.70 / Math.max(7,phrase.length-1);
    var start = (w - (phrase.length-1)*dx) / 2;
    if (!phrase.length) {
      for (var i=0; i<5; i++) {
        twinkle(w*(.28+i*.11),h*(.29+.03*Math.sin(time+i)),4+2*Math.sin(time*2+i),'#ffe799');
      }
      return;
    }
    // Klavyedeki perde yükseldikçe çizgi de yükselir.
    for (var j=0;j<phrase.length;j++) {
      var note = phrase[j];
      var key = note.key;
      var x = start+j*dx;
      var y = h*(.36-.165*Math.max(0,starKeys.indexOf(key))/16);
      if (j) strokePath([prevX,prevY,x,y],playing && j>now?'#7f76b6':'#e1d3fe',1.6);
      prevX=x; prevY=y;
      var tint = starTints[key[0]] || '#fff';
      var r = Math.min(6,dx*.37);
      if (j===now) {
        var pop = Math.max(0,1-(s.nowMs - s.lastHitMs)/280);
        if (playing || !isFinite(pop)) pop=.5;
        r += 2 + 3*pop;
        ctx.globalAlpha = .32;
        dot(x,y,r*1.42,tint);
        ctx.globalAlpha = 1;
      }
      dot(x,y,r*.62,'#34245c');
      twinkle(x,y,r,tint);
      dot(x,y,r*.23,'#fff');
    }
  }

  function polygon(points, color, edge) {
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.moveTo(points[0],points[1]);
    for(var p=2;p<points.length;p+=2) ctx.lineTo(points[p],points[p+1]);
    ctx.closePath(); ctx.fill();
    if(edge) {
      ctx.strokeStyle=edge;ctx.lineWidth=1.8;ctx.lineJoin='round';ctx.stroke();
    }
  }

  // Civciv ilk üç cik'te kanat çırpar. Tıp tıp bölümünde her iki vuruşta bir yaprağa basar.
  function drawChick(w,h,beat,bounce) {
    var ink='#432636';
    var ground=h*.278;
    var step=Math.max(0,Math.min(7,(beat-14)/2));
    var landing=Math.floor(step), t=step-landing;
    var travel=(landing+ease(t))/7;
    var hop=Math.sin(t*Math.PI);
    strokePath([0,ground-20,w*.16,ground+11,w*.83,ground+12,w,ground-22],ink,9);
    strokePath([0,ground-20,w*.16,ground+11,w*.83,ground+12,w,ground-22],'#ad714c',5);
    for(var i=0;i<8;i++) {
      var lx=w*(.195+i*.61/7);
      var ly=ground+5+3*Math.sin(i*.7);
      var on=i===Math.round(step);
      oval(lx,ly+(on ? bounce*2:0),15,5,.16*Math.cos(i),i<=landing?'#a8e368':'#46ae93','#223e45');
      strokePath([lx-7,ly+1,lx+7,ly-1],'#d7e99e',1.2);
      if(i<landing) flower(lx,ly-5,.5,'#fff3c8');
      else if(i>landing) leaf(lx-4,ly+6,1.85,'#2e9986');
    }
    ctx.save();
    ctx.translate(w*(.195+travel*.61),ground-15-16*hop-2*bounce);
    ctx.rotate(.13*Math.sin(beat*1.57));
    for (var a=-1;a<=1;a+=2) {
      var foot=16+2*a*Math.sin(step*Math.PI*2);
      strokePath([a*6,11,a*7,foot,a*10,foot+1],'#f4a254',3.4);
    }
    oval(0,0,19,16,0,'#ffdb4c',ink);
    oval(0,9,11,5,0,'#fff3aa');
    for(var side=-1;side<=1;side+=2) {
      oval(side*17,5-6*bounce,8,4,side*(-.2-.63*bounce),'#ffac35',ink);
      dot(side*8,-3,2.8,ink);
      dot(side*8-.7,-4,.85,'#fff');
      oval(side*11,2,3,1.8,0,'#fc8a5d');
    }
    polygon([-5,1,0,-2,5,1,0,5+4*bounce],'#ff883a',ink);
    strokePath([-2,-15,-6,-23,4,-16],'#fece4f',4);
    if(beat<8 || beat>27) {
      twinkle(24,-10,3+4*bounce,'#fff4b2');
      twinkle(30,-17,2+2*bounce,'#ffcc56');
    }
    ctx.restore();
  }

  function drawRain(w,h,beat,bounce) {
    var ink='#1e2850';
    var y=h*.235;
    // Camdaki iki ışıklı pencere, son kıtada su halkaları.
    for (var side=-1;side<=1;side+=2) {
      var x=w*(.5+.245*side);
      box(x-25,y-19,50,47,5,'#765168',ink);
      for(var k=0;k<4;k++){
        box(x-20+(k%2)*21,y-14+Math.floor(k/2)*20,18,17,2,beat>=8+k?'#ffe588':'#6095be',ink);
      }
      box(x-30,y+26,60,6,2,'#df9b64',ink);
    }
    for(var i=0;i<22;i++) {
      var t=(beat*.62+i*.394)%1;
      var dx=w*(.09+.82*((i*.641)%1)) - t*10;
      var dy=h*(.18+t*.42);
      ctx.globalAlpha = t*.75;
      strokePath([dx,dy,dx-2,dy+7],'#a0eeff',1.9);
    }
    ctx.globalAlpha=1;
    ctx.save();
    ctx.translate(w*.5 + 15*Math.sin(beat*.56),y-7+2.4*Math.cos(beat*1.6));
    for(var q=0;q<2;q++) {
      var col=q?'#e5fbff':ink;
      var extra=q?0:2;
      dot(-17,-2,11+extra,col);
      dot(-4,-10,15+extra,col);
      dot(13,-6,12+extra,col);
      box(-29-extra,-5-extra,58+2*extra,16+2*extra,8,col);
    }
    for(var l=-1;l<=1;l+=2) strokePath([l*9-3,-3,l*9,-7,l*9+3,-3],ink,2);
    strokePath([-4,2,0,6,4,2],ink,1.8);
    ctx.restore();
    for(var p=0;p<3;p++) {
      var f=(beat*.5+p*.34)%1;
      var xx=w*(.335+p*.165), yy=h*(.32+(p%2)*.02);
      ctx.globalAlpha=.43+.42*bounce;
      oval(xx,yy,17,3,0,'#66d1fa',ink);
      if(beat>=16) {
        ctx.globalAlpha=1-f;
        oval(xx,yy,7+f*23,3+f*5,0,'rgba(116,209,255,.17)','#e5ffff');
      }
      ctx.globalAlpha=1;
    }
  }

  function littleStar(x,y,size,turn,color,face) {
    var edge='#3d2455', pts=[];
    ctx.save();ctx.translate(x,y);ctx.rotate(turn);
    for (var i=0;i<10;i++) {
      var a=i*Math.PI/5-Math.PI*.5;
      var r=size*(i%2 ? .54 : 1);
      pts.push(Math.cos(a)*r,Math.sin(a)*r);
    }
    polygon(pts,color,edge);
    if (face) {
      dot(-size*.23,0,size*.099,edge); dot(size*.23,0,size*.099,edge);
      dot(-size*.35,size*.12,size*.084,'#ff9e68');
      dot(size*.35,size*.12,size*.084,'#ff9e68');
      strokePath([-size*.12,size*.14,0,size*.28,size*.12,size*.14],edge,1.7);
    }
    ctx.restore();
  }

  function drawStardust(w,h,beat,bounce) {
    // İki kayan yıldız aynı yay üzerinde renkli bir iz bırakır.
    var second=beat>=16, phase=second?beat-16:beat;
    var f=ease((phase-1.5)/11);
    var colors=['#ff84a3','#ffcf6e','#72e7c7','#82caff'];
    ctx.save();
    if(second) {ctx.translate(w,0);ctx.scale(-1,1);}
    var start=w*.17, path=w*.66;
    var y=h*.245;
    for (var i=0;i<4;i++) {
      var yy=y+i*4.5-3;
      ctx.globalAlpha=.88;
      ctx.beginPath();ctx.moveTo(start,yy);
      for (var n=1; n<=22; n++) {
        var z=f*n/22;
        ctx.lineTo(start+path*z,yy-23*Math.sin(z*Math.PI));
      }
      ctx.strokeStyle=colors[i];ctx.lineWidth=4;ctx.lineCap='round';ctx.stroke();
    }
    for (var k=0;k<18;k++) {
      var t=k/18;
      if (t>f) break;
      ctx.globalAlpha=.66+.31*Math.sin(time*4+k*2);
      twinkle(start+t*path,y-20*Math.sin(t*Math.PI)+14*Math.cos(k*4.75),
        3.5+2*Math.sin(time*2+k), '#fff5b4');
    }
    ctx.globalAlpha=1;
    littleStar(start+path*f,y-23*Math.sin(f*Math.PI)+3,23+2*bounce,.13*Math.sin(time*2.4),'#ffdb55',true);
    if(beat>=24) {
      for (var j=0;j<3;j++){
        var u=ease((beat-24-j*.7)/2);
        if(u>0) littleStar(w*(.34+j*.16),h*.24,11*u,.15*Math.sin(j+time*2),colors[j],false);
      }
    }
    ctx.restore();
  }

  function drawPirate(w,h,beat,bounce) {
    var edge='#251d42', water=h*.30;
    // Ufuk, güneş ve dalgalar.
    dot(w*.76,water-11,20,'#ffb45a');dot(w*.76,water-11,16,'#ffe197');
    ctx.fillStyle='#3c6f8c';ctx.fillRect(0,water,w,h);
    for (var i=0;i<3;i++) {
      var y=water+i*h*.116;
      ctx.beginPath();ctx.moveTo(0,y);
      for (var j=0;j<=22;j++) ctx.lineTo(j*w/22,y+5*Math.sin(j*1.65+time*1.8+i));
      ctx.strokeStyle=['#97ecf2','#86d4dd','#74b8cf'][i];ctx.lineWidth=3;ctx.stroke();
      ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();
      ctx.fillStyle=['#246287','#244e78','#253f65'][i];ctx.fill();
    }
    var progress=ease((beat-3)/15)-.68*ease((beat-19)/6)+.27*ease((beat-25)/5);
    var xx=w*(.195+.59*progress);
    var hop=Math.abs(Math.sin(beat*Math.PI*.5))*(beat>27 ? 10 : 4);
    ctx.save();
    ctx.translate(xx,water-hop+1);
    ctx.rotate(.14*Math.sin(beat*1.95));
    var face=1-2*ease((beat-18)/1.3)+2*ease((beat-24)/1);
    ctx.scale(face<0?-1:1,1);
    strokePath([0,0,0,-46],edge,4);
    polygon([-1,-44,-19,-47,-14,-41,-20,-35,0,-37],'#f55177',edge);
    var sail=.16 + .84*ease((beat-2)/2);
    ctx.save();ctx.translate(0,-33);ctx.scale(1,sail);
    ctx.beginPath();ctx.moveTo(-18,0);ctx.quadraticCurveTo(-12,13,-20,24);
    ctx.lineTo(18,24);ctx.quadraticCurveTo(26,9,17,0);ctx.closePath();
    ctx.fillStyle='#fff1c8';ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=2;ctx.stroke();
    littleStar(2,12,8,.1,'#fe835c',false);
    ctx.restore();
    polygon([-31,-8,32,-8,19,9,-18,9],'#af532e',edge);
    box(-32,-9,64,5,2,'#ffd171',edge);
    for(var a=-1;a<=1;a++) {dot(12*a,2,4,edge);dot(12*a,2,2.4,'#7feafa');}
    for(var side=-1;side<=1;side+=2){
      for(var n=0;n<3;n++){
        dot(side*(22+n*5),8+3*Math.cos(n+time*4)-bounce*5,2.9-n*.55,'#bcfaff');
      }
    }
    ctx.restore();
  }

  function drawPlanet(x,y,r,col,ring) {
    ctx.save();ctx.translate(x,y);ctx.rotate(-.34);
    dot(0,0,r+2,'#271c49');
    dot(0,0,r,col);
    dot(-.3*r,-.31*r,.26*r,'rgba(255,255,255,.33)');
    dot(.37*r,.19*r,.19*r,'rgba(63,20,85,.25)');
    if(ring) strokePath([-1.6*r,0,-1.6*r,.69*r,1.6*r,.69*r,1.6*r,0],'#ffdd79',3);
    ctx.restore();
  }

  function drawRocket(w,h,beat,bounce) {
    var ink='#281d4b';
    drawPlanet(w*.205,h*.255,14,'#58a3ea',false);
    drawPlanet(w*.808,h*.205,18,'#d686ed',true);
    for(var j=0;j<9;j++){
      var z=j/9;
      twinkle(w*(.26+z*.52),h*(.28+.057*Math.cos(j)),3+2*Math.sin(time*2+j),'#ffd783');
    }
    // Geri sayım üç ışıkla anlatılır. 12. vuruşta kalkış, 24'te eve dönüş.
    var go=ease((beat-12)/10), back=ease((beat-24)/7);
    var x=w*(.322+.38*go-.38*back);
    var y=h*(.225-.07*Math.sin((go+back)*Math.PI*2));
    if (beat>=8 && beat<12) {
      for(var i=0;i<3;i++)dot(w*.47+i*13,h*.18,4.6,i<Math.floor(beat-7)?'#ffdb65':'#6e6d99');
    }
    ctx.save();ctx.translate(x,y);
    ctx.rotate(-1.57+1.57*ease((beat-10)/2)-Math.PI*ease((beat-22)/2)+1.57*ease((beat-30)/2));
    var launch=ease((beat-4)/5)*(1-back);
    var jet=5+launch*11+2*bounce;
    polygon([-12,-7,-12-jet,0,-12,7],'#ff7a38',ink);
    polygon([-12,-4,-10-jet*.75,0,-12,4],'#ffea63');
    polygon([-2,0,-16,-15,-12,0,-16,15],'#ff617f',ink);
    oval(0,0,19,10,0,'#fffae2',ink);
    polygon([9,-9,23,0,9,9],'#ef5671',ink);
    dot(1,0,7,ink);dot(1,0,5.5,'#6eebf1');dot(3,-2,1.9,'#fff');
    ctx.restore();
  }

  function drawStoryScene(s) {
    if (!s.song) return;
    var k = Math.min(width/375, height/252);
    var w = width/k, h = height/k;
    var beat = Math.max(0,s.beat || 0)+(s.song.practiceStart || 0);
    var progress = Math.min(1, beat / 32);
    var bounce = Math.max(drumPulse, crownGlow);
    ctx.save();
    ctx.scale(k,k);
    if (s.mode === 'free') {
      drawConstellation(w,h,s);
      ctx.restore();
      return;
    }
    if (s.song.id === 'minik-adimlar') drawChick(w,h,beat,bounce);
    if (s.song.id === 'yildiz-tozu') drawStardust(w,h,beat,bounce);
    if (s.song.id === 'korsan-dansi') drawPirate(w,h,beat,bounce);
    if (s.song.id === 'uzay-treni') drawRocket(w,h,beat,bounce);
    if (s.song.id === 'damla-damla') drawRain(w,h,beat,bounce);
    if (s.song.id === 'tren') drawJourneyTrain(w,h,beat,bounce);
    if (s.song.id === 'gel-keyfim-gel') drawBalloon(w,h,progress,bounce);
    if (s.song.id === 'ceviz-adam') drawWalnut(w,h,beat,bounce);
    if (s.song.id === 'ari-viz-viz') drawBeeGarden(w,h,beat,bounce);
    if (s.song.id === 'yasli-cucelerin-marsi') drawMarch(w,h,beat,bounce);
    ctx.restore();
  }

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
    var trimScale = Math.min(width/365, height/196, 1);
    ctx.save();
    ctx.scale(trimScale,trimScale);
    drawGrassTufts(0,stageY/trimScale + 6,1);
    drawGrassTufts(width/trimScale,stageY/trimScale + 6,-1);
    ctx.restore();

    // Ön sahne ışıkları (footlights)
    var lights = 7;
    for (var l = 0; l < lights; l++) {
      var lx = width * (0.1 + (l / (lights - 1)) * 0.8);
      var ly = height - 8*trimScale;
      var lit = dwarfs[Math.floor(l * 3 / lights)];
      var g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 14*trimScale);
      if (lit.glow > 0.25) g.addColorStop(.34, hexToRgba(lit.light, lit.glow * .7));
      g.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
      g.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, 14*trimScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = lit.glow > .25 ? lit.light : '#ffe7a8';
      ctx.beginPath();
      ctx.arc(lx, ly, (2.5 + lit.glow * 1.6)*trimScale, 0, Math.PI*2);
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

  function drawDwarf(d, stageY, s) {
    var cx = width * d.xFrac;
    var baseY = stageY + 6 * actorScale();
    var scaleFactor = actorScale();

    // Yerde yumuşak gölge
    var shadowScale = Math.max(0.55, 1 + d.yOffset / 110);
    ctx.fillStyle = 'rgba(20, 10, 4, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 2, 34 * scaleFactor * shadowScale, 8 * scaleFactor * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Nota vurgusuyla ayak ışığı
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

    // Marşın ilk adımları ve durakları şarkının ölçülerini takip eder.
    var beat = (s.song && s.song.practiceStart || 0) + Math.max(0, s.beat || 0);
    var marching = s.song && s.song.id === 'yasli-cucelerin-marsi' && s.mode !== 'free';
    var stepping = marching && (beat < 14 || beat >= 24);
    var stride = stepping ? Math.sin(Math.PI * beat) : Math.sin(time * 5.5 + d.xFrac * 9);
    var lift = celebrateTimer > 0 ? 9 : stepping ? 7 : marching ? 0 : 2;
    for (var shoe = -1; shoe<=1; shoe+=2) {
      var toe = 16*shoe;
      var rise = Math.max(0, stride*shoe) * lift;
      oval(toe, -5-rise, 12, 7, .06*rise*shoe, d.dark, '#2e213f');
      strokePath([toe-7,-5-rise,toe,-3-rise,toe+7,-5-rise],d.light,1.7);
    }

    // Sol/Sağ bayrak tutan kol & bayrak
    var isLeft = d.id === 'left';
    var isRight = d.id === 'right';
    var isCenter = d.id === 'center';
    var keys = s.mode !== 'free' && s.song && s.song.activeKeys;
    var lMark = keys && keys.indexOf('B3') === -1 ? '♪' : 'Sİ';
    var rMark = keys && keys.indexOf('D4') === -1 ? '♫' : 'RE';

    if (isLeft) {
      var lAngle = -0.35 - Math.sin(d.wave) * (0.22 + d.waveBoost * 0.45) - d.armRaise * 0.35;
      drawFlag(-31, -38 - d.armRaise * 12, lAngle, d.flagLabel || lMark, d.color, d.light, d.dark, -1);
    } else if (isRight) {
      var rAngle = 0.35 + Math.sin(d.wave) * (0.22 + d.waveBoost * 0.45) + d.armRaise * 0.35;
      drawFlag(31, -38 - d.armRaise * 12, rAngle, d.flagLabel || rMark, d.color, d.light, d.dark, 1);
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

    // Müzisyenlerin papyonu, düğmesi ve şapka ponponları.
    if (!isCenter) {
      var ribbon = isLeft ? '#ffb74c' : '#fe7d78';
      oval(-6,-25,6,4,.38,ribbon,'#6b374b');
      oval(6,-25,6,4,-.38,ribbon,'#6b374b');
      dot(0,-25,3.7,'#743045');
      dot(0,-25,2.2,'#ffec92');
      dot(0,-15,1.9,d.dark);
    }
    // Küçük pofuduk eller
    ctx.fillStyle = d.color;
    ctx.strokeStyle = d.dark;
    ctx.lineWidth = 2;
    var leftArmY = isLeft ? -42 - d.armRaise * 14 : -34 - Math.sin(time * 4) * 2 - d.armRaise * 16;
    var rightArmY = isRight ? -42 - d.armRaise * 14 : -34 + Math.sin(time * 4) * 2 - d.armRaise * 16;

    if (isCenter) {
      // Bir vuruş sağ, bir vuruş sol. Saplar ellerden ayrılmaz.
      var down = lastWholeBeat % 2 === 0 ? -1 : 1;
      leftArmY = -34 - (down < 0 ? 0 : 4) + (down < 0 ? drumPulse*7 : 0);
      rightArmY = -34 - (down > 0 ? 0 : 4) + (down > 0 ? drumPulse*7 : 0);
      for (var stick=-1;stick<=1;stick+=2) {
        var ty = -32 + (down===stick ? 10*drumPulse : -1);
        var tx = stick*12;
        strokePath([stick*32, stick<0 ? leftArmY : rightArmY, tx, ty], '#633649', 4);
        strokePath([stick*32, stick<0 ? leftArmY : rightArmY, tx, ty], '#ffdb9d', 1.8);
        dot(tx, ty, 4.5, '#673448'); dot(tx, ty, 3.1, '#fff3bf');
      }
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
      var look = Math.sin(time*1.6) * 1.2;
      for (var side=-1; side<=1;side+=2) {
        var ex = side*11;
        dot(ex,eyeY,8.4,'#fffdf5');
        dot(ex+look,eyeY+1,4.7,'#291d3a');
        dot(ex+look-1.8,eyeY-1.3,1.9,'#fff');
        dot(ex+look+1.3,eyeY+3,1,'#edceff');
      }
    }
    oval(-20,eyeY+10,5.8,3.8,0,PALETTE.cheek);
    oval(20,eyeY+10,5.8,3.8,0,PALETTE.cheek);

    // Tatlı gülümseme
    ctx.strokeStyle = '#2B1B12';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, eyeY + 8, 7.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    if (d.glow>.35 || celebrateTimer > 0) {
      var open = Math.max(d.glow, celebrateTimer > 0 ? 1 : 0);
      oval(0,-37,5.7,4.6*open,0,'#532239');
      oval(0,-37+open*2,3.6,1.85*open,0,'#ff7e8f');
    }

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
    var jump = Math.min(36, height * (d.id === 'center' ? .087 : .13));
    d.vy = -Math.min(215 * qBoost, Math.sqrt(1520 * Math.max(0, jump + d.yOffset)));
    d.flashText = stageName(key);
    d.flashUntil = time+.4;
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
    if (!ctx || (FPO.MenuScene && FPO.MenuScene.isRunning())) return;
    var safeDt = Math.min(0.05, Math.max(0.001, Number(dt) || 0.016));
    var s = state || {};
    if (s.paused) safeDt = 0;
    time += safeDt;
    // Şarkı / prova yenilenince bir önceki finalin konfetisi yeni ezgiye taşmasın.
    if (s.hitMap && s.hitMap !== takeId) {
      if (takeId) {
        celebrateTimer = 0;
        crownGlow = drumPulse = 0;
        particles.length = confetti.length = 0;
        for (var a=0;a<dwarfs.length;a++) {
          var old = dwarfs[a];
          old.yOffset = old.vy = old.glow = old.waveBoost = old.armRaise = old.flashUntil = 0;
          old.scaleX = old.scaleY = 1;
        }
      }
      takeId = s.hitMap;
      lastWholeBeat = -1;
    }
    var pressed = s.pressedKeys || [];
    var auto = s.autoPressedKeys || [];
    if ((!s.playing && !s.paused) || s.beat < 0) lastWholeBeat = -1;

    // Ölçü değişse bile davul her vuruşta nabız gibi atsın.
    if (s.playing && s.beat >= 0 && Math.floor(s.beat) !== lastWholeBeat) {
      lastWholeBeat = Math.floor(s.beat);
      drumPulse = .9;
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
      var isActive = false;
      d.flagLabel = d.flashUntil > time ? d.flashText : '';
      for (var k = 0; k < pressed.length + auto.length; k++) {
        var activeKey = k < pressed.length ? pressed[k] : auto[k - pressed.length];
        if (resolveDwarfFromNote(activeKey) === d) {
          isActive = true;
          d.flagLabel = stageName(activeKey);
        }
      }

      // Göz kırpma
      d.blinkTimer -= safeDt;
      if (d.blinkTimer <= 0) {
        d.isBlinking = !d.isBlinking;
        d.blinkTimer = d.isBlinking ? 0.13 : rand(2.2, 4.4);
      }

      d.armRaise += ((isActive ? .5 : 0) - d.armRaise) * Math.min(1, safeDt * 8);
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
    drawBackground(stageY, s);
    drawStoryScene(s);
    drawWings(stageY);
    drawStage(stageY);

    // Yıldızlar ve notalar oyuncuların arkasından yükselsin.
    drawParticles();
    // Önce yan cüceler, en önde orta davulcu
    drawDwarf(dwarfs[0], stageY, s);
    drawDwarf(dwarfs[2], stageY, s);
    drawDwarf(dwarfs[1], stageY, s);
  }

  FPO.Characters = {
    init: init,
    update: update,
    triggerHit: triggerHit,
    triggerCelebrate: triggerCelebrate,
    resize: resize
  };
})(window);
