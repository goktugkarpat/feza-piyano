/* ==========================================================================
   Feza'nın Piyano Sahnesi — Tam Ekran Canlı Konser Dünyası (Canvas 60fps)
   Kalın konturlu masal kitabı (storybook) stili + gerçek Feza görseli.
   window.FPO.MenuScene — ES module yok, file:// uyumlu.
   ========================================================================== */
(function (global) {
  'use strict';

  var FPO = (global.FPO = global.FPO || {});

  var OUTLINE = '#24324E';

  var PALETTE = {
    // Sıcak alacakaranlık gökyüzü
    skyTop: '#1E3A6E',
    skyMid: '#344E8C',
    skyBot: '#242B5A',

    // Kalın koyu kontur
    outline: OUTLINE,

    // Maskot ve tuş renkleri
    left: '#8B5CF6',
    leftLight: '#C4B5FD',
    leftDark: '#6D28D9',
    gold: '#F59E0B',
    goldLight: '#FDE68A',
    goldDark: '#B45309',
    right: '#34D399',
    rightMid: '#10B981',
    rightLight: '#A7F3D0',
    rightDark: '#059669',

    // Bal-ahşap sahne zemini
    floorTop: '#E5A95C',
    floorMid: '#C9833C',
    floorBot: '#9B5B23',
    floorLipTop: '#F9D689',
    floorLipBot: '#C9832B',

    // Maun-ceviz piyano
    pianoTop: '#B8693E',
    pianoMid: '#7E4123',
    pianoDark: '#4D2310',
    pianoHighlight: '#D99362',

    // Kadife kırmızı-bordo perde
    curtainLight: '#B42E4B',
    curtainMid: '#8C1E38',
    curtainDark: '#591124',

    // Maskot detay
    cheek: 'rgba(255, 118, 150, 0.58)'
  };

  var canvas = null;
  var ctx = null;
  var width = 1024;
  var height = 640;
  var dpr = 1;

  var rafId = null;
  var running = false;
  var lastTs = 0;
  var time = 0;

  // Gerçek Feza görselleri (file:// uyumlu)
  var fezaIdleImg = new Image();
  var fezaHappyImg = new Image();
  var fezaIdleReady = false;
  var fezaHappyReady = false;
  fezaIdleImg.onload = function () {
    fezaIdleReady = true;
  };
  fezaHappyImg.onload = function () {
    fezaHappyReady = true;
  };
  fezaIdleImg.src = 'resim/feza_bekle.png';
  fezaHappyImg.src = 'resim/feza_sevin.png';

  // Feza hareket & neşeli zıplama durumu
  var fezaState = {
    jumpTimer: 3.0,
    jumpProgress: -1, // >= 0 iken zıplıyor
    jumpDuration: 0.72,
    happyHold: 0
  };

  var stars = [];
  var clouds = [];
  var dust = [];
  var floatingNotes = [];
  var keySparks = [];
  var noteSpawnAcc = 0;

  // 14 beyaz tuş (0..13), orta DO ≈ index 6
  var WHITE_KEYS = 14;
  var BLACK_PATTERN = [1, 1, 0, 1, 1, 1, 0];
  var keyPress = new Array(WHITE_KEYS);
  var keyHand = new Array(WHITE_KEYS);
  for (var k = 0; k < WHITE_KEYS; k++) {
    keyPress[k] = 0;
    keyHand[k] = null;
  }

  // Orkestra Maskotları (Lila: Mor Müzik Baykuşu, Riko: Zümrüt Müzik Kurbağası)
  var leftMascot = {
    label: 'Sİ',
    color: PALETTE.left,
    mid: '#7C3AED',
    light: PALETTE.leftLight,
    dark: PALETTE.leftDark,
    blinkTimer: 1.8,
    blinkDur: 0,
    hop: 0,
    waveBoost: 0
  };
  var rightMascot = {
    label: 'RE',
    color: PALETTE.right,
    mid: PALETTE.rightMid,
    light: PALETTE.rightLight,
    dark: PALETTE.rightDark,
    blinkTimer: 2.9,
    blinkDur: 0,
    hop: 0,
    waveBoost: 0
  };

  // Nota kitabı ve tuşlar seçilen şarkının ezgisini sessizce canlandırır.
  var scoreNotes = [];
  var scoreBpm = 80;
  var litNote = -1;
  var scorePitch = ['C3','D3','E3','F3','G3','A3','B3','C4','D4','E4','F4','G4','A4','B4'];
  var songSkies = {
    'minik-adimlar':'#2b798d', 'damla-damla':'#416e9b',
    'yildiz-tozu':'#643c94', 'korsan-dansi':'#276394','uzay-treni':'#383684',
    'tren':'#344e8c', 'gel-keyfim-gel':'#684e92',
    'yasli-cucelerin-marsi':'#543978', 'ari-viz-viz':'#276689','ceviz-adam':'#685577'
  };
  var melodyIdx = 0;
  var melodyTimer = 0.2;

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function hexToRgba(hex, alpha) {
    var h = hex.replace('#', '');
    var n = parseInt(h, 16);
    var r = (n >> 16) & 255;
    var g = (n >> 8) & 255;
    var b = n & 255;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha.toFixed(3) + ')';
  }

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

  function drawFourPointStar(c, cx, cy, outerR, innerR, rot) {
    c.save();
    c.translate(cx, cy);
    if (rot) c.rotate(rot);
    c.beginPath();
    for (var i = 0; i < 8; i++) {
      var r = i % 2 === 0 ? outerR : innerR;
      var a = (i * Math.PI) / 4;
      var px = Math.cos(a) * r;
      var py = Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
    c.restore();
  }

  // ---- BAŞLATMA ----

  function initBackdropParticles() {
    stars = [];
    for (var i = 0; i < 58; i++) {
      stars.push({
        x: Math.random(),
        y: rand(0.03, 0.56),
        r: rand(1.1, 3.0),
        phase: rand(0, Math.PI * 2),
        speed: rand(1.0, 2.5),
        gold: Math.random() < 0.52,
        sparkle: Math.random() < 0.28
      });
    }

    clouds = [
      { x: 0.14, y: 0.34, s: 1.05, speed: 0.0045 },
      { x: 0.36, y: 0.43, s: 0.85, speed: 0.0032 },
      { x: 0.68, y: 0.33, s: 1.12, speed: 0.0038 },
      { x: 0.88, y: 0.46, s: 0.92, speed: 0.0042 }
    ];

    dust = [];
    for (var d = 0; d < 24; d++) {
      dust.push({
        x: Math.random(),
        y: rand(0.14, 0.72),
        r: rand(1.4, 3.0),
        vx: rand(-0.004, 0.004),
        vy: rand(-0.009, -0.003),
        phase: rand(0, Math.PI * 2),
        alpha: rand(0.24, 0.58)
      });
    }
  }

  function getLayout() {
    var centerX = width * 0.5;
    // Alt ~%30 şarkı madalyonları + oyna butonu için geniş, temiz bal-ahşap zemin
    var stageY = height * (height <= 770 ? .66 : .675);
    // Üst %22 logo alanı ferah kalsın; orta %22–%68 Feza + Piyano + Cüceler kocaman dursun
    var baseScale = Math.min((width * 0.90) / 565, (stageY - height * .233) / 252);
    var scale = clamp(baseScale, 0.46, 1.42);

    return {
      centerX: centerX,
      stageY: stageY,
      scale: scale
    };
  }

  // Açılıştaki piyano çiziminin tuşları da çalınır. Üst yarıda siyah
  // tuşlar beyazların önündedir. Tek bir dokunuş kısa, sonlu bir ses üretir.
  var noteNames = ['DO','RE','Mİ','FA','SOL','LA','Sİ'];
  var notePaint = ['#ff786b','#ffb257','#ffd95d','#5de0a6','#6fdaf6','#b5a5ff','#ff98c8'];
  var contacts = new Map();
  var menuVoices = [];
  var lastTouch = null;
  function getToyAt(e) {
    var rect = canvas.getBoundingClientRect();
    var layout = getLayout();
    var x = ((e.clientX - rect.left) * width / rect.width - layout.centerX) / layout.scale;
    var y = ((e.clientY - rect.top) * height / rect.height - layout.stageY) / layout.scale;
    var px = (x - 68) / 1.02, py = (y - 2) / 1.02;
    if (px >= -100 && px <= 100 && py >= -108 && py <= -51) {
      var pos = (px + 98) * WHITE_KEYS / 196;
      var b = Math.round(pos) - 1;
      if (py < -79 && b >= 0 && b < WHITE_KEYS - 1 && BLACK_PATTERN[b % 7] && Math.abs(b + 1 - pos) < .31) {
        return {id: 'b'+b, key: b, sharp:true};
      }
      var i = clamp(Math.floor(pos),0,WHITE_KEYS-1);
      return {id:'w'+i, key:i};
    }
    if (x > -144 && x < -30 && y < 14 && y > -215) return {id:'feza', key:7};
    if (Math.abs(x+216) < 60 && y <= 8 && y > -123) return {id:'owl', key:6};
    if (Math.abs(x-232) < 60 && y <= 8 && y > -123) return {id:'frog', key:8};
    return null;
  }

  var marqueeKeys = [];
  function popMarquee(key) {
    var letter = marqueeKeys[key % 7];
    if (!letter || !letter.animate || (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    if (letter.popMotion) letter.popMotion.cancel();
    letter.popMotion = letter.animate([
      {transform:'translateY(0)'},
      {transform:'translateY(-5px)',offset:.32},
      {transform:'translateY(1px)',offset:.71},
      {transform:'translateY(0)'}
    ], {duration:370,easing:'ease-out'});
  }

  function playToy(toy) {
    popMarquee(toy.key);
    var key = toy.key;
    var hand = key < 7 ? 'left' : key === 7 ? 'center' : 'right';
    melodyTimer = 1.35;
    if (toy.id === 'feza' && fezaState.jumpProgress < 0) fezaState.jumpProgress = 0;
    if (toy.sharp) {
      spawnKeySpark(key + .5, hand);
      spawnFloatingNote(hand, key + .5);
    } else triggerMelodyEvent({key:key, hand:hand});
    var pitch = toy.sharp ? scorePitch[key].replace(/(\d)/, '#$1') : scorePitch[key];
    lastTouch = {name:noteNames[key % 7] + (toy.sharp ? '♯' : ''), key:key, sharp:toy.sharp, start:time};
    if (!FPO.Audio || FPO.Audio.isMuted() || (FPO.Game && FPO.Game.getState().muted)) return;
    FPO.Audio.init();
    var voice = FPO.Audio.playPiano(pitch,.55,.76);
    if (voice) menuVoices.push(voice);
    while (menuVoices.length > 10) menuVoices.shift().stop(.07);
  }

  function toyDown(e) {
    if (!running || e.button !== 0) return;
    var toy = getToyAt(e);
    if (!toy) return;
    e.preventDefault();
    contacts.set(e.pointerId, toy.id);
    if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
    playToy(toy);
  }

  function toyMove(e) {
    if (!running) return;
    var toy = getToyAt(e);
    if (e.pointerType === 'mouse') canvas.style.cursor = toy ? 'pointer' : '';
    if (!contacts.has(e.pointerId) || !toy || !/^[bw]/.test(toy.id)) return;
    if (contacts.get(e.pointerId) !== toy.id) {
      contacts.set(e.pointerId, toy.id);
      playToy(toy);
    }
  }

  function toyUp(e) {
    contacts.delete(e.pointerId);
  }

  function triggerMelodyEvent(ev) {
    keyPress[ev.key] = 1.0;
    keyHand[ev.key] = ev.hand;

    if (ev.hand === 'left') {
      leftMascot.hop = 1.0;
      leftMascot.waveBoost = 1.0;
    } else if (ev.hand === 'right') {
      rightMascot.hop = 1.0;
      rightMascot.waveBoost = 1.0;
    } else {
      leftMascot.hop = 0.75;
      rightMascot.hop = 0.75;
      leftMascot.waveBoost = 0.7;
      rightMascot.waveBoost = 0.7;
      fezaState.happyHold = 0.55;
    }

    spawnKeySpark(ev.key, ev.hand);
    spawnFloatingNote(ev.hand, ev.key);
  }

  function spawnKeySpark(keyIdx, hand) {
    var col =
      hand === 'left'
        ? PALETTE.leftLight
        : hand === 'right'
        ? PALETTE.rightLight
        : PALETTE.goldLight;
    var core =
      hand === 'left'
        ? PALETTE.left
        : hand === 'right'
        ? PALETTE.right
        : PALETTE.gold;
    if (keySparks.length >= 12) keySparks.shift();
    keySparks.push({
      keyIdx: keyIdx,
      color: col,
      core: core,
      life: 0.72,
      maxLife: 0.72,
      r: rand(12, 18)
    });
  }

  function spawnFloatingNote(hand, keyIdx) {
    var glyphs = ['♩', '♪', '♫', '★'];
    var glyph = Math.random() < 0.25 ? '★' : glyphs[Math.floor(Math.random() * 3)];
    var col =
      hand === 'left'
        ? '#C4B5FD'
        : hand === 'right'
        ? '#6EE7B7'
        : '#FDE047';

    // Piyano lokal koordinatında doğar
    var localX = ((keyIdx !== undefined ? keyIdx : rand(1, 12)) - 6.5) * 14.5 + rand(-18, 18);
    if (floatingNotes.length >= 22) floatingNotes.shift();
    floatingNotes.push({
      x: localX,
      y: rand(-148, -116),
      vx: rand(-18, 18),
      vy: rand(-58, -34),
      swayAmp: rand(12, 24),
      swayFreq: rand(1.6, 2.8),
      swayPhase: rand(0, Math.PI * 2),
      size: glyph === '★' ? rand(17, 24) : rand(23, 33),
      glyph: glyph,
      color: col,
      rot: rand(-0.28, 0.28),
      vRot: rand(-0.6, 0.6),
      life: rand(2.6, 3.8),
      maxLife: 3.8
    });
  }

  // ---- GÜNCELLEME ----

  var songKey = '', songTime = 0;
  function update(dt) {
    var state = FPO.Game && FPO.Game.getState ? FPO.Game.getState() : null;
    var song = state ? state.songId : 'tren';
    var sheet = state && state.song;
    if (sheet && sheet.notes !== scoreNotes) {
      scoreNotes = sheet.notes;
      scoreBpm = sheet.bpmDefault || 80;
      melodyIdx = 0;
      litNote = -1;
      melodyTimer = .2;
      lastTouch = null;
    }
    if (songKey !== song) {
      if (songKey) {
        fezaState.jumpProgress = 0;
        fezaState.happyHold = 0.95;
        leftMascot.hop = rightMascot.hop = 1;
        spawnFloatingNote('left', 3);
        spawnFloatingNote('right', 10);
      }
      songKey = song;
      songTime = 0;
    }
    songTime += dt;
    time += dt;

    // Melodi zamanlayıcısı
    melodyTimer -= dt;
    if (melodyTimer <= 0 && scoreNotes.length) {
      var note = scoreNotes[melodyIdx];
      var keyIndex = scorePitch.indexOf(note.key);
      litNote = melodyIdx;
      if (keyIndex >= 0) {
        triggerMelodyEvent({key:keyIndex, hand:keyIndex<7?'left':keyIndex===7?'center':'right'});
      }
      var next = scoreNotes[melodyIdx+1];
      var beats = next ? next.beat - note.beat : note.duration;
      melodyTimer = Math.max(.12, beats * 60 / scoreBpm);
      melodyIdx = (melodyIdx+1) % scoreNotes.length;
    }

    // Ekstra uçuşan notalar
    noteSpawnAcc += dt;
    if (noteSpawnAcc >= 1.15 && floatingNotes.length < 18) {
      noteSpawnAcc = 0;
      var hands = ['left', 'right', 'center'];
      spawnFloatingNote(hands[Math.floor(Math.random() * hands.length)]);
    }

    // Tuş basış sönümü
    for (var k = 0; k < WHITE_KEYS; k++) {
      if (keyPress[k] > 0) {
        keyPress[k] = Math.max(0, keyPress[k] - dt * 1.9);
      }
      if (keyPress[k] === 0) {
        keyHand[k] = null;
      }
    }

    // Bulutların yumuşak süzülüşü
    for (var c = 0; c < clouds.length; c++) {
      clouds[c].x += clouds[c].speed * dt;
      if (clouds[c].x > 1.18) clouds[c].x = -0.18;
    }

    // Feza neşeli zıplama
    if (fezaState.jumpProgress >= 0) {
      fezaState.jumpProgress += dt / fezaState.jumpDuration;
      if (fezaState.jumpProgress >= 1) {
        fezaState.jumpProgress = -1;
        fezaState.jumpTimer = rand(3.2, 5.2);
      }
    } else {
      fezaState.jumpTimer -= dt;
      if (fezaState.jumpTimer <= 0) {
        fezaState.jumpProgress = 0;
        fezaState.happyHold = Math.max(fezaState.happyHold, 0.95);
        // Zıpladığında ekstra neşeli yıldız/nota
        spawnFloatingNote('center', 6.5);
      }
    }
    if (fezaState.happyHold > 0) {
      fezaState.happyHold = Math.max(0, fezaState.happyHold - dt);
    }

    // Orkestra maskotları
    updateMascot(leftMascot, dt);
    updateMascot(rightMascot, dt);

    // Toz taneleri
    for (var d = 0; d < dust.length; d++) {
      var pt = dust[d];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.y < 0.08) {
        pt.y = 0.72;
        pt.x = Math.random();
      }
      if (pt.x < -0.02) pt.x = 1.02;
      if (pt.x > 1.02) pt.x = -0.02;
    }

    // Tuş kıvılcımları
    for (var s = keySparks.length - 1; s >= 0; s--) {
      var sp = keySparks[s];
      sp.life -= dt;
      if (sp.life <= 0) keySparks.splice(s, 1);
    }

    // Uçuşan notalar
    for (var i = floatingNotes.length - 1; i >= 0; i--) {
      var n = floatingNotes[i];
      n.life -= dt;
      n.y += n.vy * dt;
      n.x += n.vx * dt * 0.45;
      n.rot += n.vRot * dt;
      if (n.life <= 0) {
        floatingNotes.splice(i, 1);
      }
    }
  }

  function updateMascot(m, dt) {
    m.hop = Math.max(0, m.hop - dt * 2.5);
    m.waveBoost = Math.max(0, m.waveBoost - dt * 1.8);
    m.blinkTimer -= dt;
    if (m.blinkTimer <= 0) {
      m.blinkDur = 0.14;
      m.blinkTimer = rand(2.3, 4.4);
    }
    if (m.blinkDur > 0) m.blinkDur = Math.max(0, m.blinkDur - dt);
  }

  // ---- ÇİZİM: GÖKYÜZÜ, BULUTLAR, AY, YILDIZLAR, TEPELER ----

  function drawSkyAndDecor(layout) {
    var stageY = layout.stageY;

    // 1. Sıcak alacakaranlık gökyüzü gradyanı
    var sky = ctx.createLinearGradient(0, 0, 0, stageY + 10);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, songSkies[songKey] || PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, stageY + 12);

    // 2. Sahne arkasında sıcak büyülü yıldız çemberi (halo)
    var haloX = layout.centerX;
    var haloY = stageY - 95 * layout.scale;
    var haloR = Math.max(220, 310 * layout.scale);
    var halo = ctx.createRadialGradient(haloX, haloY, 24, haloX, haloY, haloR);
    halo.addColorStop(0, 'rgba(255, 232, 160, 0.28)');
    halo.addColorStop(0.45, 'rgba(139, 92, 246, 0.14)');
    halo.addColorStop(1, 'rgba(36, 43, 90, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, stageY + 12);

    // Dekoratif yıldız çemberi kemeri (kalın yumuşak çizgi + küçük altın noktalar)
    ctx.save();
    var archR = 235 * layout.scale;
    var archY = stageY + 28 * layout.scale;
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.22)';
    ctx.lineWidth = 4 * layout.scale;
    ctx.setLineDash([12 * layout.scale, 12 * layout.scale]);
    ctx.beginPath();
    ctx.arc(layout.centerX, archY, archR, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 3. Parlayan sarı hilal ay (üst sol kenar, logo alanını kapatmadan)
    var moonX = width * 0.13;
    var moonY = height * 0.21;
    var moonR = clamp(Math.min(width, height) * 0.048, 22, 42);
    var moonGlow = ctx.createRadialGradient(moonX, moonY, moonR * 0.3, moonX, moonY, moonR * 3.4);
    moonGlow.addColorStop(0, 'rgba(255, 242, 180, 0.36)');
    moonGlow.addColorStop(0.45, 'rgba(253, 224, 120, 0.12)');
    moonGlow.addColorStop(1, 'rgba(253, 224, 120, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR * 3.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.fillStyle = '#FFE57F';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    // İki yayın kesişimi gerçek bir hilal bırakır. Arkadaki gök görünür.
    ctx.translate(moonX,moonY);
    ctx.rotate(-.35);
    var outer = Math.acos((1 + .44*.44 - .86*.86) / .88);
    var inner = Math.acos((Math.cos(outer)-.44)/.86);
    ctx.arc(0,0,moonR,outer,Math.PI*2-outer);
    ctx.arc(moonR*.44,0,moonR*.86,-inner,-Math.PI*2+inner,true);
    ctx.closePath();
    var moonGold = ctx.createLinearGradient(0,-moonR,0,moonR);
    moonGold.addColorStop(0,'#fff8ce');
    moonGold.addColorStop(.68,'#ffe474');
    moonGold.addColorStop(1,'#ffbc58');
    ctx.fillStyle = moonGold;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff4a4';
    var pulse = .85 + Math.sin(time*3.2)*.13;
    drawFourPointStar(ctx,moonR*.24,-moonR*.18,moonR*.24*pulse,moonR*.068,.25);
    drawFourPointStar(ctx,moonR*.68,moonR*.22,moonR*.14,moonR*.04,-.28);

    ctx.restore();

    // 4. Kırpışan beyaz ve altın yıldızlar
    for (var i = 0; i < stars.length; i++) {
      var st = stars[i];
      var tw = 0.42 + 0.58 * Math.sin(time * st.speed + st.phase);
      var sx = st.x * width;
      var sy = st.y * height;
      ctx.globalAlpha = 0.32 + tw * 0.68;
      ctx.fillStyle = st.gold ? '#FDE68A' : '#FFFFFF';
      if (st.sparkle) {
        drawFourPointStar(ctx, sx, sy, st.r * (2.0 + tw * 1.1), st.r * 0.52, 0);
      } else {
        ctx.beginPath();
        ctx.arc(sx, sy, st.r * (0.85 + tw * 0.25), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // 5. Yumuşak pofuduk masal kitabı bulutları
    for (var c = 0; c < clouds.length; c++) {
      var cl = clouds[c];
      drawCloud(cl.x * width, cl.y * height, cl.s * clamp(layout.scale, 0.72, 1.18));
    }

    // 6. Sahne arkasında yumuşak tepeler
    drawToyTown(layout);
    drawBackgroundHills(layout);

    // 7. 2 sıcak hareketli sahne spot hüzmesi
    drawSpotlight(
      layout.centerX - 210 * layout.scale,
      -20,
      layout.centerX - 68 * layout.scale + Math.sin(time * 0.55) * 18,
      stageY + 24,
      155 * layout.scale,
      'rgba(255, 238, 178, 0.22)',
      'rgba(255, 212, 128, 0.06)'
    );
    drawSpotlight(
      layout.centerX + 215 * layout.scale,
      -20,
      layout.centerX + 68 * layout.scale + Math.sin(time * 0.48 + 1.9) * 18,
      stageY + 24,
      150 * layout.scale,
      'rgba(255, 234, 170, 0.19)',
      'rgba(196, 181, 253, 0.07)'
    );

    // 8. Yanlarda kıvrımlı kadife kırmızı-bordo sahne perdeleri
    drawVelvetCurtains(layout);

    // 9. Üstten sarkan sıcak peri ışıkları
    drawFairyLights(
      -20, height * 0.06,
      width * 0.30, height * 0.16,
      width * 0.62, height * 0.03,
      10
    );
    drawFairyLights(
      width * 0.42, height * 0.03,
      width * 0.74, height * 0.15,
      width + 20, height * 0.06,
      9
    );

    // 10. Havada süzülen sıcak ışık tozları
    for (var j = 0; j < dust.length; j++) {
      var pt = dust[j];
      var a = pt.alpha * (0.65 + 0.35 * Math.sin(time * 2.1 + pt.phase));
      ctx.fillStyle = 'rgba(255, 240, 186, ' + a.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(pt.x * width, pt.y * height, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCloud(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.globalAlpha = 0.88;
    ctx.fillStyle = '#4B63A6';
    ctx.strokeStyle = 'rgba(36, 50, 78, 0.55)';
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(-48, 12);
    ctx.bezierCurveTo(-56, -8, -32, -24, -14, -16);
    ctx.bezierCurveTo(-4, -36, 28, -34, 34, -12);
    ctx.bezierCurveTo(56, -12, 62, 10, 44, 14);
    ctx.lineTo(-42, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Yumuşak üst aydınlık kıvrımı
    ctx.fillStyle = 'rgba(196, 214, 255, 0.25)';
    ctx.beginPath();
    ctx.ellipse(6, -10, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Minyatür kasaba sahne dekorunun bir parçası. Kamera sabit, oyuncaklar ray boyunca hareket eder.
  var toyPictures = Object.create(null);
  function drawSongPuppet(w, rail) {
    var art = toyPictures[songKey];
    if (!art) {
      var tile = document.querySelector('[data-song-id="' + songKey + '"] .step-art svg');
      if (!tile) return;
      var svg = tile.cloneNode(true);
      svg.setAttribute('width', '176');
      svg.setAttribute('height', '152');
      art = toyPictures[songKey] = new Image();
      art.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    }
    if (!art.complete || !art.naturalWidth) return;
    var bee = songKey === 'ari-viz-viz';
    var march = songKey === 'yasli-cucelerin-marsi';
    var t = songTime;
    var swing = Math.cos(t * 2.7) * Math.exp(-t * .8);
    var x = w * .234 + (bee ? 43 * Math.sin(t*1.7) : 14 * swing);
    var y = rail - 47 + (bee ? 14 * Math.sin(t*3.4) : 7 * Math.sin(t*2));
    if (drawGuest(art,w,rail,t)) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(bee ? Math.cos(t*1.7)*.17 : .18 * swing + .075 * Math.sin(t*2));
    if (!bee) {
      ctx.strokeStyle = '#deb076';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(0, -23);
      ctx.lineTo(0, -rail);
      ctx.stroke();
      ctx.fillStyle = '#ffe28a';
      ctx.strokeStyle = '#302555';
      ctx.beginPath(); ctx.arc(0,-26,5,0,Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffefd2';
      ctx.beginPath(); ctx.arc(0,0,26,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#ffc965';
      ctx.lineWidth = 3; ctx.stroke();
    }
    var pop = march ? .94 + .1 * Math.abs(Math.cos(t*4)) : 1;
    ctx.scale(1,pop);
    ctx.drawImage(art,-26,-22,52,45);
    ctx.restore();
  }

  function drawGuest(art,w,rail,t) {
    var chick = songKey==='minik-adimlar', rain = songKey==='damla-damla';
    var star = songKey==='yildiz-tozu', rocket = songKey==='uzay-treni';
    var ship = songKey==='korsan-dansi';
    if (!(chick || rain || star || rocket || ship)) return false;
    ctx.save();
    var x=w*.209, y=rail-52;
    var turn = Math.sin(t*2)*.11;
    var jump = lastTouch ? Math.sin(Math.min(1,(time-lastTouch.start)/.42)*Math.PI) : 0;
    y-=jump*9;
    turn+=jump*.1;
    if (chick) {
      ctx.strokeStyle='#392839';ctx.lineWidth=4;
      ctx.beginPath();
      ctx.moveTo(x-68,y+26);ctx.quadraticCurveTo(x,y+38,x+68,y+26);
      ctx.lineTo(x+51,y+44);ctx.quadraticCurveTo(x,y+54,x-51,y+44);ctx.closePath();
      ctx.fillStyle='#c37f48';ctx.fill();ctx.stroke();
      for (var i=0;i<10;i++) {
        ctx.fillStyle=i%2?'#82cb69':'#4bb488';
        ctx.beginPath();
        ctx.ellipse(x-59+i*13,y+27+5*Math.sin(i/3),11,6,.46*Math.sin(i),0,Math.PI*2);
        ctx.fill();ctx.strokeStyle='#234052';ctx.lineWidth=2;ctx.stroke();
      }
      x+=Math.sin(t*2.4)*19;
      y-=Math.abs(Math.sin(t*3.5))*16;
    } else if (rain) {
      x+=15*Math.sin(t*1.4);
      for(var k=0;k<13;k++) {
        var f=(k*.33 + t*.7)%1;
        ctx.globalAlpha=Math.sin(f*Math.PI);
        ctx.fillStyle='#8be4ff';ctx.beginPath();
        ctx.ellipse(x+((k*23)%75)-34-10*f,y+12+42*f,2,5,.36,0,Math.PI*2);
        ctx.fill();
      }
      ctx.globalAlpha=1;
    } else if (ship) {
      y += Math.sin(t*2.4)*4;
      x += Math.cos(t*.91)*13;
      for (var j=0; j<3;j++) {
        ctx.beginPath();
        ctx.moveTo(x-75+j*10,y+17+j*10);
        for (var z=0;z<5;z++) {
          var ww=30-j*4;
          ctx.quadraticCurveTo(x-75+j*10+ww*(z+.5),y+18+j*10+12*Math.sin(t*3+z),x-75+j*10+ww*(z+1),y+17+j*10);
        }
        ctx.strokeStyle=['#c6ffff','#69d6ff','#288fca'][j];ctx.lineWidth=5;ctx.stroke();
      }
    } else {
      x+=w*.045*Math.sin(t*.91);
      y+=Math.cos(t*1.85)*17;
      for(var a=0; a<9; a++) {
        var pt = (a/9+t*.66)%1;
        ctx.globalAlpha=1-pt;
        ctx.fillStyle=rocket ? '#ff9959':'#ffd651';
        drawFourPointStar(ctx,x-15-60*pt,y+10+27*pt+7*Math.sin(a*4.3+t),6,2.4,t);
      }
      ctx.globalAlpha=1;
    }
    ctx.translate(x,y);ctx.rotate(turn);
    ctx.drawImage(art,-34,-29,68,58);
    ctx.restore();
    return true;
  }

  function drawToyTown(layout) {
    var s = Math.min(width / 960, height / 635);
    var w = width / s, h = layout.stageY / s;
    var rail = h * 0.655;
    ctx.save();
    ctx.scale(s, s);
    ctx.lineJoin = 'round';
    var twilight = ctx.createLinearGradient(0, rail - 74, 0, h);
    twilight.addColorStop(0, 'rgba(216,133,250,0)');
    twilight.addColorStop(0.53, 'rgba(245,161,193,.45)');
    twilight.addColorStop(1, 'rgba(249,184,93,0)');
    ctx.fillStyle = twilight;
    ctx.fillRect(0, rail - 74, w, h - rail + 74);

    // Gecenin içinde şarkı temposunda parlayan pencereler
    for (var i = 0; i < w / 31; i++) {
      var x = 31 * i;
      var y = rail + 29 + Math.sin(i * 1.16) * 21;
      ctx.fillStyle = ['#47467e', '#525185', '#424078'][i % 3];
      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.lineTo(x, y);
      ctx.lineTo(x + 16, y - (i % 4 === 0 ? 29 : 13));
      ctx.lineTo(x + 32, y);
      ctx.lineTo(x + 32, h);
      ctx.fill();
      ctx.fillStyle = '#ffce83';
      ctx.globalAlpha = .55 + .24 * Math.sin(i + time * 2);
      ctx.fillRect(x + 7, y + 7, 5, 8);
      if (i % 3 !== 1) ctx.fillRect(x + 19, y + 7, 5, 8);
      ctx.globalAlpha = 1;
    }
    if (songKey === 'tren') {
      ctx.fillStyle = '#303067';
      ctx.fillRect(0, rail, w, 5);
      ctx.fillStyle = '#9270a2';
      ctx.fillRect(0, rail, w, 1.5);
      ctx.strokeStyle = '#303067';
      ctx.lineWidth = 7;
      ctx.beginPath();
      for (var j = 0; j < w; j += 54) {
        ctx.moveTo(j, h);
        ctx.lineTo(j, rail + 29);
        ctx.arc(j + 27, rail + 29, 27, Math.PI, Math.PI * 2);
        ctx.lineTo(j + 54, h);
      }
      ctx.stroke();
      var nose = ((songTime * 63 + w * .23) % (w + 140)) - 12;
      ctx.translate(nose, rail);
      ctx.strokeStyle = '#25234c';
      ctx.lineWidth = 2;
      for (var a = 0; a < 3; a++) {
        ctx.save();
        ctx.translate(-a * 40, 0);
        ctx.fillStyle = ['#ef7159','#62bebc','#d79056'][a];
        roundRect(ctx, -34, -20, 36, 15, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillRect(-32,-29,14,14);
        ctx.strokeRect(-32,-29,14,11);
        ctx.fillStyle = '#ffd27e';
        ctx.fillRect(-29,-26,8,6);
        if (a === 0) {
          ctx.fillStyle = '#352855';
          ctx.fillRect(-10, -29, 7, 9);
          ctx.fillRect(-12, -30, 11, 3);
          ctx.fillStyle = '#fff1ab';
          ctx.fillRect(0,-16,4,6);
        } else ctx.fillRect(-15,-17,12,7);
        ctx.fillStyle = '#302755';
        ctx.fillRect(-35,-31,19,4);
        for (var b = 0; b < 2; b++) {
          ctx.beginPath(); ctx.arc(-26 + b*20, -5, 5, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = '#ffcf7b';
          ctx.fillRect(-28 + b*20 + Math.sin(time*12), -7 + Math.cos(time*12), 4, 4);
          ctx.fillStyle = '#302755';
        }
        ctx.restore();
      }
      for (var p = 0; p < 5; p++) {
        var t = (songTime * .6 + p * .2) % 1;
        ctx.fillStyle = '#fbf6f6';
        ctx.globalAlpha = (1-t)*.6;
        ctx.beginPath(); ctx.arc(-6 - t * 50, -33 - 27 * t, 3 + t * 9, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // Gök fenerleri
      for (var n = 0; n < 6; n++) {
        var f = (songTime * .09 + n * .17) % 1;
        ctx.save();
        ctx.translate(w * ([.15,.27,.82,.86,.19,.79][n]) + Math.sin(time + n) * 12,rail + 4 - f * 108);
        ctx.rotate(.16 * Math.sin(time + n));
        ctx.globalAlpha = Math.sin(f * Math.PI) * .94;
        ctx.fillStyle = ({'gel-keyfim-gel':'#b69afa','yasli-cucelerin-marsi':'#fa8154','ari-viz-viz':'#ffc144','ceviz-adam':'#f79f75'})[songKey] || '#ffa652';
        ctx.beginPath();ctx.ellipse(0,0,9,12,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle = '#fff4ae';
        ctx.beginPath();ctx.ellipse(0,2,4,9,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle = '#452b55';ctx.fillRect(-5,10,10,3);
        ctx.restore();
      }
      drawSongPuppet(w, rail);
    }
    ctx.restore();
  }

  function drawBackgroundHills(layout) {
    var sy = layout.stageY;

    // Arka morumsu tepe
    ctx.save();
    ctx.fillStyle = '#334680';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, sy + 6);
    ctx.quadraticCurveTo(width * 0.20, sy - 110 * layout.scale, width * 0.48, sy - 38 * layout.scale);
    ctx.quadraticCurveTo(width * 0.78, sy - 122 * layout.scale, width + 10, sy - 20 * layout.scale);
    ctx.lineTo(width + 10, sy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ön sıcak lacivert-yeşilimsi tepe
    ctx.fillStyle = '#2B5B78';
    ctx.beginPath();
    ctx.moveTo(-10, sy + 8);
    ctx.quadraticCurveTo(width * 0.14, sy - 74 * layout.scale, width * 0.38, sy - 14 * layout.scale);
    ctx.quadraticCurveTo(width * 0.64, sy - 76 * layout.scale, width + 10, sy - 46 * layout.scale);
    ctx.lineTo(width + 10, sy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawSpotlight(topX, topY, botX, botY, halfSpread, cTop, cMid) {
    var grad = ctx.createLinearGradient(topX, topY, botX, botY);
    grad.addColorStop(0, cTop);
    grad.addColorStop(0.6, cMid);
    grad.addColorStop(1, 'rgba(255, 224, 150, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(topX - 22, topY);
    ctx.lineTo(topX + 22, topY);
    ctx.lineTo(botX + halfSpread, botY);
    ctx.lineTo(botX - halfSpread, botY);
    ctx.closePath();
    ctx.fill();
  }

  function drawVelvetCurtains(layout) {
    var cw = clamp(width * 0.115, 54, 138);
    var sy = layout.stageY;

    // Sol perde
    ctx.save();
    var lg = ctx.createLinearGradient(0, 0, cw, 0);
    lg.addColorStop(0, PALETTE.curtainDark);
    lg.addColorStop(0.45, PALETTE.curtainMid);
    lg.addColorStop(1, PALETTE.curtainLight);
    ctx.fillStyle = lg;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -4);
    ctx.lineTo(cw * 1.08, -4);
    ctx.quadraticCurveTo(cw * 0.56, sy * 0.34, cw * 0.38, sy * 0.58);
    ctx.quadraticCurveTo(cw * 0.58, sy * 0.80, cw * 0.68, sy + 6);
    ctx.lineTo(-4, sy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sol perde kıvrım çizgisi
    ctx.strokeStyle = 'rgba(255, 196, 210, 0.25)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cw * 0.42, 0);
    ctx.quadraticCurveTo(cw * 0.24, sy * 0.32, cw * 0.20, sy * 0.56);
    ctx.stroke();

    // Sol altın perde kordonu + püskül
    ctx.strokeStyle = '#FCD34D';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, sy * 0.54);
    ctx.quadraticCurveTo(cw * 0.22, sy * 0.63, cw * 0.40, sy * 0.57);
    ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cw * 0.39, sy * 0.57, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sağ perde
    var rg = ctx.createLinearGradient(width, 0, width - cw, 0);
    rg.addColorStop(0, PALETTE.curtainDark);
    rg.addColorStop(0.45, PALETTE.curtainMid);
    rg.addColorStop(1, PALETTE.curtainLight);
    ctx.fillStyle = rg;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(width + 4, -4);
    ctx.lineTo(width - cw * 1.08, -4);
    ctx.quadraticCurveTo(width - cw * 0.56, sy * 0.34, width - cw * 0.38, sy * 0.58);
    ctx.quadraticCurveTo(width - cw * 0.58, sy * 0.80, width - cw * 0.68, sy + 6);
    ctx.lineTo(width + 4, sy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 196, 210, 0.25)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(width - cw * 0.42, 0);
    ctx.quadraticCurveTo(width - cw * 0.24, sy * 0.32, width - cw * 0.20, sy * 0.56);
    ctx.stroke();

    // Sağ altın perde kordonu
    ctx.strokeStyle = '#FCD34D';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(width + 2, sy * 0.54);
    ctx.quadraticCurveTo(width - cw * 0.22, sy * 0.63, width - cw * 0.40, sy * 0.57);
    ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(width - cw * 0.39, sy * 0.57, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawFairyLights(x0, y0, cx, cy, x1, y1, count) {
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 232, 168, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();

    for (var i = 1; i < count; i++) {
      var t = i / count;
      var inv = 1 - t;
      var bx = inv * inv * x0 + 2 * inv * t * cx + t * t * x1;
      var by = inv * inv * y0 + 2 * inv * t * cy + t * t * y1;
      var pulse = 0.78 + 0.22 * Math.sin(time * 2.5 + i * 1.1);

      var glowR = 20 * (0.9 + pulse * 0.16);
      var glow = ctx.createRadialGradient(bx, by + 7, 1, bx, by + 7, glowR);
      glow.addColorStop(0, 'rgba(255, 240, 178, ' + (0.68 * pulse).toFixed(3) + ')');
      glow.addColorStop(0.45, 'rgba(245, 184, 72, ' + (0.28 * pulse).toFixed(3) + ')');
      glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, by + 7, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Duy
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(bx - 2.6, by, 5.2, 4.5);

      // Parlak sıcak ampul
      ctx.fillStyle = i % 3 === 0 ? '#FFE57F' : '#FFF8D6';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(bx, by + 7.5, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---- ÇİZİM: BAL-AHŞAP SAHNE ZEMİNİ & ALTIN SAHNE LAMBALARI ----

  function drawStageFloor(layout) {
    var sy = layout.stageY;
    var s = layout.scale;

    // Sıcak bal-ahşap zemin
    var wood = ctx.createLinearGradient(0, sy - 4, 0, height);
    wood.addColorStop(0, PALETTE.floorTop);
    wood.addColorStop(0.48, PALETTE.floorMid);
    wood.addColorStop(1, PALETTE.floorBot);
    ctx.fillStyle = wood;
    ctx.fillRect(0, sy - 2, width, height - sy + 4);

    // Perspektif sıcak parke çizgileri (sade ve temiz — alttaki madalyonlarla yarışmaz)
    ctx.strokeStyle = 'rgba(110, 58, 18, 0.22)';
    ctx.lineWidth = 2;
    var plankCount = 12;
    for (var i = 1; i < plankCount; i++) {
      var xTop = (i / plankCount) * width;
      var xBot = layout.centerX + (xTop - layout.centerX) * 1.28;
      ctx.beginPath();
      ctx.moveTo(xTop, sy);
      ctx.lineTo(xBot, height);
      ctx.stroke();
    }

    // Sahne üst kenarındaki kalın konturlu altın çıta
    var lipGrad = ctx.createLinearGradient(0, sy - 5, 0, sy + 5);
    lipGrad.addColorStop(0, PALETTE.floorLipTop);
    lipGrad.addColorStop(1, PALETTE.floorLipBot);
    ctx.fillStyle = lipGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.fillRect(-4, sy - 4, width + 8, 9);
    ctx.strokeRect(-4, sy - 4, width + 8, 9);

    // Sahne ortasında yumuşak sıcak ışık havuzu (Feza & piyano altında)
    var pool = ctx.createRadialGradient(
      layout.centerX,
      sy + 26 * s,
      12,
      layout.centerX,
      sy + 30 * s,
      275 * s
    );
    pool.addColorStop(0, 'rgba(255, 240, 185, 0.34)');
    pool.addColorStop(0.55, 'rgba(255, 214, 128, 0.12)');
    pool.addColorStop(1, 'rgba(255, 214, 128, 0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(layout.centerX, sy + 30 * s, 275 * s, 52 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sahne kenarı boyunca yuvarlak altın sahne lambaları
    var lampCount = width < 640 ? 5 : 7;
    var margin = clamp(width * 0.1, 48, 120);
    var usableW = width - margin * 2;
    for (var l = 0; l < lampCount; l++) {
      var lx = margin + (usableW * l) / Math.max(1, lampCount - 1);
      var ly = sy + 2;
      var pulse = 0.8 + 0.2 * Math.sin(time * 2.2 + l * 0.9);

      // Yumuşak altın ışık halesi
      var lg = ctx.createRadialGradient(lx, ly - 2, 2, lx, ly - 2, 24);
      lg.addColorStop(0, 'rgba(255, 242, 178, ' + (0.62 * pulse).toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(255, 200, 90, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly - 2, 24, 0, Math.PI * 2);
      ctx.fill();

      // Altın lamba kubbesi
      ctx.fillStyle = '#FFE074';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(lx, ly + 1, 7.5, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Parlak yansıma
      ctx.fillStyle = '#FFFDF0';
      ctx.beginPath();
      ctx.arc(lx - 2.4, ly - 2.2, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ---- ÇİZİM: CILALI MAUN-CEVİZ PİYANO (AHŞAP DOKULU, PARLAK TUŞLU) ----

  function getKeyCenterX(keyIdx) {
    var kbLeft = -98;
    var kbWidth = 196;
    var kw = kbWidth / WHITE_KEYS;
    return kbLeft + (keyIdx + 0.5) * kw;
  }

  function drawWoodGrainLines(c, x, y, w, h, alpha) {
    c.save();
    c.strokeStyle = 'rgba(56, 22, 8, ' + alpha.toFixed(3) + ')';
    c.lineWidth = 1.6;
    c.lineCap = 'round';
    var rows = 6;
    for (var i = 0; i < rows; i++) {
      var gy = y + (h * (i + 0.5)) / rows;
      var wave = (i % 2 === 0 ? 1 : -1) * 4.5;
      c.beginPath();
      c.moveTo(x - 4, gy);
      c.bezierCurveTo(
        x + w * 0.28, gy + wave,
        x + w * 0.68, gy - wave * 0.9,
        x + w + 4, gy + wave * 0.3
      );
      c.stroke();
    }
    // İnce sıcak altın-kahve damar parıltısı
    c.strokeStyle = 'rgba(255, 206, 150, ' + (alpha * 0.48).toFixed(3) + ')';
    c.lineWidth = 1.1;
    for (var j = 0; j < 4; j++) {
      var hy = y + (h * (j + 0.8)) / 4.2;
      c.beginPath();
      c.moveTo(x + 6, hy);
      c.quadraticCurveTo(x + w * 0.45, hy - 3.5, x + w - 8, hy + 2);
      c.stroke();
    }
    c.restore();
  }

  function drawPiano(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    // Zemin temas gölgesi (çift katmanlı yumuşak derinlik)
    var floorSh = ctx.createRadialGradient(0, 6, 14, 0, 6, 142);
    floorSh.addColorStop(0, 'rgba(30, 38, 62, 0.36)');
    floorSh.addColorStop(0.65, 'rgba(36, 50, 78, 0.16)');
    floorSh.addColorStop(1, 'rgba(36, 50, 78, 0)');
    ctx.fillStyle = floorSh;
    ctx.beginPath();
    ctx.ellipse(0, 7, 144, 19, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = OUTLINE;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Yan ayaklar (derinlik gradyanı + zarif pirinç papuç)
    var legPositions = [-108, 88];
    for (var lp = 0; lp < legPositions.length; lp++) {
      var lx = legPositions[lp];
      var legGrad = ctx.createLinearGradient(lx, -74, lx + 20, 4);
      legGrad.addColorStop(0, PALETTE.pianoMid);
      legGrad.addColorStop(0.45, PALETTE.pianoDark);
      legGrad.addColorStop(1, '#36180A');
      ctx.fillStyle = legGrad;
      ctx.lineWidth = 3.5;
      roundRect(ctx, lx, -74, 20, 78, 7);
      ctx.fill();
      ctx.stroke();

      // Ayak içi sıcak kenar parlaması
      ctx.fillStyle = 'rgba(255, 205, 155, 0.22)';
      roundRect(ctx, lx + 3.5, -62, 4.5, 52, 2);
      ctx.fill();

      // Pirinç ayak ucu
      var footBrass = ctx.createLinearGradient(lx, -5, lx + 20, 4);
      footBrass.addColorStop(0, '#FDE68A');
      footBrass.addColorStop(0.55, '#F59E0B');
      footBrass.addColorStop(1, '#B45309');
      ctx.fillStyle = footBrass;
      ctx.lineWidth = 2.2;
      roundRect(ctx, lx + 1.5, -4, 17, 7.5, 3);
      ctx.fill();
      ctx.stroke();
    }

    // Pedal kutusu ve 3 cilalı pirinç pedal
    var pedalBoxGrad = ctx.createLinearGradient(-42, -20, 42, 4);
    pedalBoxGrad.addColorStop(0, PALETTE.pianoMid);
    pedalBoxGrad.addColorStop(0.5, PALETTE.pianoDark);
    pedalBoxGrad.addColorStop(1, '#36180A');
    ctx.fillStyle = pedalBoxGrad;
    ctx.lineWidth = 3.2;
    roundRect(ctx, -42, -20, 84, 23, 7);
    ctx.fill();
    ctx.stroke();

    for (var p = -1; p <= 1; p++) {
      var px = p * 18 - 5.5;
      var pGrad = ctx.createLinearGradient(px, -12, px + 11, 0);
      pGrad.addColorStop(0, '#FFF3B0');
      pGrad.addColorStop(0.5, '#F59E0B');
      pGrad.addColorStop(1, '#B45309');
      ctx.fillStyle = pGrad;
      ctx.lineWidth = 2.2;
      roundRect(ctx, px, -12, 11, 12, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.ellipse(px + 4, -8.5, 2, 1.3, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ana maun-ceviz gövde
    var bodyGrad = ctx.createLinearGradient(-116, -202, 116, -54);
    bodyGrad.addColorStop(0, PALETTE.pianoTop);
    bodyGrad.addColorStop(0.42, PALETTE.pianoMid);
    bodyGrad.addColorStop(0.84, PALETTE.pianoDark);
    bodyGrad.addColorStop(1, '#3D1A0B');
    ctx.fillStyle = bodyGrad;
    ctx.lineWidth = 4;
    roundRect(ctx, -116, -196, 232, 134, 22);
    ctx.fill();

    // Gövde içi ahşap doku + yan derinlik gölgeleri + cilalı ışık yansıması
    ctx.save();
    roundRect(ctx, -116, -196, 232, 134, 22);
    ctx.clip();

    drawWoodGrainLines(ctx, -116, -196, 232, 134, 0.24);

    // Sol-sağ yan derinlik gölgesi (hacim hissi)
    var leftSideSh = ctx.createLinearGradient(-116, 0, -82, 0);
    leftSideSh.addColorStop(0, 'rgba(28, 12, 6, 0.44)');
    leftSideSh.addColorStop(1, 'rgba(28, 12, 6, 0)');
    ctx.fillStyle = leftSideSh;
    ctx.fillRect(-116, -196, 36, 134);

    var rightSideSh = ctx.createLinearGradient(82, 0, 116, 0);
    rightSideSh.addColorStop(0, 'rgba(28, 12, 6, 0)');
    rightSideSh.addColorStop(1, 'rgba(28, 12, 6, 0.50)');
    ctx.fillStyle = rightSideSh;
    ctx.fillRect(80, -196, 38, 134);

    // Yumuşak diyagonal cila yansıması (gloss sheen)
    ctx.fillStyle = 'rgba(255, 228, 196, 0.12)';
    ctx.beginPath();
    ctx.moveTo(-104, -196);
    ctx.lineTo(-42, -196);
    ctx.lineTo(-12, -62);
    ctx.lineTo(-76, -62);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 236, 210, 0.08)';
    ctx.beginPath();
    ctx.moveTo(-24, -196);
    ctx.lineTo(-2, -196);
    ctx.lineTo(28, -62);
    ctx.lineTo(6, -62);
    ctx.closePath();
    ctx.fill();

    // Üst kapak altında zarif gölge şeridi
    var underLidSh = ctx.createLinearGradient(0, -189, 0, -172);
    underLidSh.addColorStop(0, 'rgba(24, 10, 4, 0.45)');
    underLidSh.addColorStop(1, 'rgba(24, 10, 4, 0)');
    ctx.fillStyle = underLidSh;
    ctx.fillRect(-116, -189, 232, 18);

    ctx.restore();

    // Gövde dış konturu
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    roundRect(ctx, -116, -196, 232, 134, 22);
    ctx.stroke();

    // Parlak cilalı üst kapak
    var lidGrad = ctx.createLinearGradient(-124, -206, 124, -187);
    lidGrad.addColorStop(0, '#E3A474');
    lidGrad.addColorStop(0.38, PALETTE.pianoHighlight);
    lidGrad.addColorStop(0.75, PALETTE.pianoTop);
    lidGrad.addColorStop(1, PALETTE.pianoMid);
    ctx.fillStyle = lidGrad;
    ctx.lineWidth = 3.8;
    roundRect(ctx, -125, -206, 250, 19, 9.5);
    ctx.fill();

    // Kapak üstünde cilalı ışık yansıma şeridi (gloss sheen)
    ctx.save();
    roundRect(ctx, -125, -206, 250, 19, 9.5);
    ctx.clip();
    drawWoodGrainLines(ctx, -125, -206, 250, 19, 0.16);
    var lidGloss = ctx.createLinearGradient(0, -206, 0, -195);
    lidGloss.addColorStop(0, 'rgba(255, 246, 230, 0.56)');
    lidGloss.addColorStop(1, 'rgba(255, 246, 230, 0)');
    ctx.fillStyle = lidGloss;
    roundRect(ctx, -112, -204, 192, 7.5, 4);
    ctx.fill();
    // Parlak küçük yansıma damlası
    ctx.fillStyle = 'rgba(255, 252, 240, 0.48)';
    ctx.beginPath();
    ctx.ellipse(-68, -200, 26, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.8;
    roundRect(ctx, -125, -206, 250, 19, 9.5);
    ctx.stroke();

    // Ön panel dekoratif çerçevesi (ince gölgeli + altın çizgi)
    var panelGrad = ctx.createLinearGradient(-96, -176, 96, -114);
    panelGrad.addColorStop(0, 'rgba(255, 224, 184, 0.18)');
    panelGrad.addColorStop(0.5, 'rgba(255, 212, 160, 0.06)');
    panelGrad.addColorStop(1, 'rgba(40, 16, 6, 0.22)');
    ctx.fillStyle = panelGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    roundRect(ctx, -96, -176, 192, 62, 12);
    ctx.fill();
    ctx.stroke();

    // İnce iç altın çerçeve çizgisi
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.48)';
    ctx.lineWidth = 1.4;
    roundRect(ctx, -91, -171, 182, 52, 9);
    ctx.stroke();

    // Ön panel altın yıldız arması ve dekoratif süsler
    ctx.fillStyle = '#FDE047';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    drawFourPointStar(ctx, 0, -145, 12.5, 4.8, 0);
    // Yıldız ortası parlak nokta
    ctx.fillStyle = '#FFFDF0';
    ctx.beginPath();
    ctx.arc(0, -145, 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FCD34D';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-58, -145, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(58, -145, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Minik süs çizgileri
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-46, -145);
    ctx.lineTo(-22, -145);
    ctx.moveTo(22, -145);
    ctx.lineTo(46, -145);
    ctx.stroke();

    if (lastTouch && time - lastTouch.start < 1.1) {
      var age = time - lastTouch.start;
      var ink = notePaint[lastTouch.key % 7];
      ctx.save();
      ctx.translate(0,-145 - Math.sin(Math.min(1, age * 3.4) * Math.PI) * 4);
      ctx.globalAlpha = Math.min(1,(1.1-age)*4);
      roundRect(ctx,-37,-18,74,36,15);
      ctx.fillStyle = ink;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 22px system-ui,sans-serif';
      ctx.fillText(lastTouch.name,0,1,62);
      ctx.restore();
    }
    // Açık nota kitabı (merkez üst)
    drawSheetMusic(0, -205);

    // Sevimli pirinç piyano lambası (sağ üst)
    drawPianoLamp(74, -206);

    // Klavye kutusu (yan derinlikli + üstü yumuşak gölgeli)
    var kbBoxGrad = ctx.createLinearGradient(-114, -110, 114, -56);
    kbBoxGrad.addColorStop(0, PALETTE.pianoTop);
    kbBoxGrad.addColorStop(0.5, PALETTE.pianoMid);
    kbBoxGrad.addColorStop(1, PALETTE.pianoDark);
    ctx.fillStyle = kbBoxGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    roundRect(ctx, -114, -110, 228, 52, 12);
    ctx.fill();
    ctx.stroke();

    // Kırmızı keçe şerit (klasik piyano zarafeti)
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(-98, -104, 196, 4);

    // Beyaz tuşlar (parlak fildişi gradyan + yumuşak dokunma halesi)
    var kbLeft = -98;
    var kbTop = -101;
    var kbWidth = 196;
    var kbHeight = 38;
    var kw = kbWidth / WHITE_KEYS;

    for (var i = 0; i < WHITE_KEYS; i++) {
      var press = keyPress[i];
      var hand = keyHand[i];
      var kx = kbLeft + i * kw;
      var ky = kbTop + press * 3.8;
      var kh = kbHeight - press * 2.2;

      var glowCol =
        hand === 'left'
          ? PALETTE.left
          : hand === 'right'
          ? PALETTE.rightMid
          : PALETTE.gold;
      var keyTopCol = '#FFFFFF';
      var keyBotCol = '#EFECE4';
      if (press > 0.04) {
        if (hand === 'left') {
          keyTopCol = '#EDE9FE';
          keyBotCol = '#A78BFA';
        } else if (hand === 'right') {
          keyTopCol = '#D1FAE5';
          keyBotCol = '#34D399';
        } else {
          keyTopCol = '#FEF9C3';
          keyBotCol = '#FBBF24';
        }
      }

      if (press > 0.04 && lastTouch && !lastTouch.sharp && i===lastTouch.key && time-lastTouch.start<.65) {
        glowCol = keyBotCol = notePaint[i % 7];
        keyTopCol = '#fffaf8';
      }
      var kGrad = ctx.createLinearGradient(kx, ky, kx, ky + kh);
      kGrad.addColorStop(0, keyTopCol);
      kGrad.addColorStop(0.75, keyTopCol);
      kGrad.addColorStop(1, keyBotCol);

      ctx.fillStyle = kGrad;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      roundRect(ctx, kx + 0.5, ky, kw - 1.0, kh, 3.2);
      ctx.fill();
      ctx.stroke();

      // Tuş alt ön kenar kalınlığı (3D parlak fildişi derinliği)
      if (press < 0.7) {
        ctx.fillStyle = press > 0.04 ? glowCol : '#D6CFC0';
        ctx.fillRect(kx + 1.8, ky + kh - 3.6, kw - 3.6, 2.6);
      }

      // Dokunulan tuşta yumuşak altın/mor/yeşil yayılan hale
      if (press > 0.08) {
        ctx.save();
        var haloR = kw * 1.45 + press * 10;
        var kHalo = ctx.createRadialGradient(
          kx + kw * 0.5,
          ky + kh * 0.55,
          2,
          kx + kw * 0.5,
          ky + kh * 0.55,
          haloR
        );
        kHalo.addColorStop(0, hexToRgba(glowCol, 0.55 * press));
        kHalo.addColorStop(0.55, hexToRgba(glowCol, 0.20 * press));
        kHalo.addColorStop(1, hexToRgba(glowCol, 0));
        ctx.fillStyle = kHalo;
        ctx.beginPath();
        ctx.arc(kx + kw * 0.5, ky + kh * 0.55, haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Siyah tuşlar (parlak abanoz gradyan + üst yansıma)
    for (var b = 0; b < WHITE_KEYS - 1; b++) {
      if (!BLACK_PATTERN[b % 7]) continue;
      var bx = kbLeft + (b + 1) * kw - kw * 0.31;
      var bw = kw * 0.62;
      var bh = kbHeight * 0.58;
      var sharp = lastTouch && lastTouch.sharp && lastTouch.key === b && time - lastTouch.start < .34;

      // Tuşun beyaz tuşa düşürdüğü yumuşak gölge
      ctx.fillStyle = 'rgba(20, 30, 50, 0.22)';
      roundRect(ctx, bx + 1.2, kbTop + 1.5, bw, bh, 2.4);
      ctx.fill();

      var blkGrad = ctx.createLinearGradient(bx, kbTop - 1, bx + bw, kbTop + bh);
      blkGrad.addColorStop(0, sharp ? notePaint[b % 7] : '#3D4F73');
      blkGrad.addColorStop(0.45, sharp ? notePaint[b % 7] : '#1E2A42');
      blkGrad.addColorStop(1, '#111827');
      ctx.fillStyle = blkGrad;
      ctx.strokeStyle = '#0E1525';
      ctx.lineWidth = 1.4;
      roundRect(ctx, bx, kbTop - 1, bw, bh, 2.6);
      ctx.fill();
      ctx.stroke();

      // Abanoz parlak üst kenar çizgisi
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      roundRect(ctx, bx + 1.4, kbTop + 0.6, bw - 2.8, bh * 0.42, 1.4);
      ctx.fill();
    }

    // Tuş kıvılcımları
    for (var spIdx = 0; spIdx < keySparks.length; spIdx++) {
      var sp = keySparks[spIdx];
      var t = 1 - sp.life / sp.maxLife;
      var sx = getKeyCenterX(sp.keyIdx);
      var sy = kbTop - 4 - t * 26;
      var alpha = (1 - t) * 0.95;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = sp.color;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      var sr = sp.r * (0.45 + (1 - t) * 0.42);
      ctx.beginPath();
      ctx.moveTo(sx, sy - sr);
      ctx.lineTo(sx + sr * 0.36, sy - sr * 0.36);
      ctx.lineTo(sx + sr, sy);
      ctx.lineTo(sx + sr * 0.36, sy + sr * 0.36);
      ctx.lineTo(sx, sy + sr);
      ctx.lineTo(sx - sr * 0.36, sy + sr * 0.36);
      ctx.lineTo(sx - sr, sy);
      ctx.lineTo(sx - sr * 0.36, sy - sr * 0.36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawSheetMusic(cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';

    // Sol sayfa
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(-18, -10, -40, -5);
    ctx.lineTo(-42, -46);
    ctx.quadraticCurveTo(-18, -50, 0, -43);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sağ sayfa
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(18, -10, 40, -5);
    ctx.lineTo(42, -46);
    ctx.quadraticCurveTo(18, -50, 0, -43);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sol anahtarı için alt çizgi Mİ, alt ek çizgi orta DO.
    ctx.strokeStyle = 'rgba(36, 50, 78, 0.4)';
    ctx.lineWidth = 1;
    for (var l = 0; l < 5; l++) {
      var ly = -37.5 + l * 4.25;
      ctx.beginPath();
      ctx.moveTo(-35, ly);
      ctx.lineTo(-5, ly);
      ctx.moveTo(5, ly);
      ctx.lineTo(35, ly);
      ctx.stroke();
    }
    var page = Math.floor(Math.max(0,litNote)/6)*6;
    for (var i=0;i<6 && page+i<scoreNotes.length;i++) {
      var pitch = scorePitch.indexOf(scoreNotes[page+i].key);
      if (pitch < 0) continue;
      var x = i<3 ? -31 + i*10 : 9+(i-3)*10;
      var y = -16.25 - (pitch-7)*2.125;
      if (pitch <= 7) {
        ctx.lineWidth = 1; ctx.strokeStyle = '#79675c';
        ctx.beginPath();ctx.moveTo(x-4.5,-16.25);ctx.lineTo(x+4.5,-16.25);ctx.stroke();
      }
      var active = page+i===litNote;
      if (active) {
        ctx.fillStyle = '#ffe48e';
        ctx.beginPath();ctx.arc(x,y,5.4,0,Math.PI*2);ctx.fill();
      }
      ctx.fillStyle = notePaint[pitch%7];
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = active ? 1.5 : 1;
      ctx.beginPath();
      ctx.ellipse(x,y,active?3.8:3,active?2.9:2.25,-.4,0,Math.PI*2);
      ctx.fill();ctx.stroke();
      if (scoreNotes[page+i].duration >= 2) {
        ctx.fillStyle = '#fffdeb';
        ctx.beginPath();ctx.ellipse(x,y,1.7,1.05,-.4,0,Math.PI*2);ctx.fill();
      }
      if (scoreNotes[page+i].duration < 4) {
        ctx.beginPath();
        ctx.moveTo(x+2.5,y);ctx.lineTo(x+2.5,y-13);ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawPianoLamp(cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';

    // Yumuşak ışık halesi
    var glow = ctx.createRadialGradient(-8, -24, 3, -8, -12, 46);
    glow.addColorStop(0, 'rgba(255, 240, 170, 0.42)');
    glow.addColorStop(1, 'rgba(255, 210, 100, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(-8, -18, 46, 0, Math.PI * 2);
    ctx.fill();

    // Kaide
    ctx.fillStyle = '#F5C451';
    roundRect(ctx, -11, -7, 22, 7, 3);
    ctx.fill();
    ctx.stroke();

    // Pirinç boyun
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.quadraticCurveTo(4, -36, -12, -32);
    ctx.stroke();
    ctx.strokeStyle = '#FCD34D';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Şapka
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-12, -29, 13, 6.5, -0.35, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // ---- ÇİZİM: GERÇEK FEZA (resim/feza_bekle.png & resim/feza_sevin.png) ----

  function drawRealFeza(x, y, s) {
    var img = fezaIdleImg;
    var ready = fezaIdleReady;

    var isJumping = fezaState.jumpProgress >= 0;
    var showHappy = isJumping || fezaState.happyHold > 0;
    if (showHappy && fezaHappyReady) {
      img = fezaHappyImg;
      ready = true;
    }

    if (!ready) return;

    // Zıplama yüksekliği (sinüs yayı)
    var jumpArc = isJumping ? Math.sin(fezaState.jumpProgress * Math.PI) : 0;
    var jumpOffset = jumpArc * 38 * s;

    // Yumuşak ritmik nefes ve hafif sallanma
    var breathe = Math.sin(time * 2.9);
    var sway = Math.sin(time * 2.05) * 0.032;
    var scaleY = 1 + breathe * 0.02 + jumpArc * 0.03;
    var scaleX = 1 - breathe * 0.012 - jumpArc * 0.02;

    var drawH = 228 * s;
    var ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 305 / 520;
    var drawW = drawH * ratio;

    // Yerde yumuşak elips gölge (zıpladıkça küçülür)
    var shadowScale = 1 - jumpArc * 0.28;
    ctx.save();
    ctx.fillStyle = 'rgba(36, 50, 78, ' + (0.28 * shadowScale).toFixed(3) + ')';
    ctx.beginPath();
    ctx.ellipse(x, y + 4 * s, drawW * 0.44 * shadowScale, 12 * s * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Gerçek Feza görseli
    ctx.save();
    ctx.translate(x, y - jumpOffset);
    ctx.rotate(sway);
    ctx.scale(scaleX, scaleY);
    ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
    ctx.restore();
  }

  // ---- ÇİZİM: ORKESTRA MASKOTLARI (LİLA: Sİ BAYKUŞU & RİKO: RE KURBAĞASI) ----

  function drawBowtie(c, cx, cy, mainCol, darkCol, centerCol, scale) {
    c.save();
    c.translate(cx, cy);
    if (scale) c.scale(scale, scale);

    c.strokeStyle = OUTLINE;
    c.lineWidth = 2.4;
    c.lineJoin = 'round';

    // Sol kanat
    var bowGradL = c.createLinearGradient(-15, -6, 0, 7);
    bowGradL.addColorStop(0, mainCol);
    bowGradL.addColorStop(1, darkCol);
    c.fillStyle = bowGradL;
    c.beginPath();
    c.moveTo(-2, 0);
    c.quadraticCurveTo(-13, -10, -16, -4);
    c.quadraticCurveTo(-18, 0, -16, 4);
    c.quadraticCurveTo(-13, 10, -2, 0);
    c.closePath();
    c.fill();
    c.stroke();

    // Sağ kanat
    var bowGradR = c.createLinearGradient(0, -6, 15, 7);
    bowGradR.addColorStop(0, mainCol);
    bowGradR.addColorStop(1, darkCol);
    c.fillStyle = bowGradR;
    c.beginPath();
    c.moveTo(2, 0);
    c.quadraticCurveTo(13, -10, 16, -4);
    c.quadraticCurveTo(18, 0, 16, 4);
    c.quadraticCurveTo(13, 10, 2, 0);
    c.closePath();
    c.fill();
    c.stroke();

    // Küçük parıltılar
    c.fillStyle = 'rgba(255,255,255,0.42)';
    c.beginPath();
    c.ellipse(-10, -2.5, 3, 1.4, -0.35, 0, Math.PI * 2);
    c.ellipse(10, -2.5, 3, 1.4, 0.35, 0, Math.PI * 2);
    c.fill();

    // Orta düğüm
    c.fillStyle = centerCol;
    c.beginPath();
    c.arc(0, 0, 4.6, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    c.restore();
  }

  function drawMascotFlag(c, label, mainColor, lightColor, darkColor, sideDir, poleX, poleBotY, poleTopY, inward) {
    var flagWave = Math.sin(time * 5.2 + (sideDir < 0 ? 0 : 1.5)) * 4;

    // Direk (sıcak ahşap/altın gölgeli)
    c.strokeStyle = OUTLINE;
    c.lineWidth = 6.8;
    c.beginPath();
    c.moveTo(poleX, poleBotY);
    c.lineTo(poleX + sideDir * 4, poleTopY);
    c.stroke();
    c.strokeStyle = '#E5B165';
    c.lineWidth = 3.2;
    c.stroke();

    var fx = poleX + sideDir * 4;
    var fy = poleTopY + 2;
    var fw = sideDir * (inward ? -56 : 56);
    var fh = 37;

    // Bayrak kumaşı gradyanı
    var fGrad = c.createLinearGradient(fx, fy, fx + fw, fy + fh);
    fGrad.addColorStop(0, lightColor);
    fGrad.addColorStop(0.28, mainColor);
    fGrad.addColorStop(1, darkColor);

    c.fillStyle = fGrad;
    c.strokeStyle = OUTLINE;
    c.lineWidth = 3.2;
    c.beginPath();
    c.moveTo(fx, fy);
    c.quadraticCurveTo(fx + fw * 0.5, fy - 4.5 + flagWave, fx + fw, fy + 2 - flagWave * 0.45);
    c.lineTo(fx + fw * 0.83, fy + fh * 0.5);
    c.lineTo(fx + fw, fy + fh - 1 + flagWave * 0.45);
    c.quadraticCurveTo(fx + fw * 0.5, fy + fh + 3.5 - flagWave, fx, fy + fh - 1);
    c.closePath();
    c.fill();
    c.stroke();

    // İnce altın üst-alt dikiş parıltısı
    c.strokeStyle = 'rgba(253, 230, 138, 0.65)';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(fx + sideDir * 4, fy + 4.5);
    c.quadraticCurveTo(fx + fw * 0.46, fy + 1.5 + flagWave * 0.65, fx + fw * 0.82, fy + 5.5);
    c.stroke();

    // Bayrak üstü parlak yazı (Sİ / RE)
    var tx = fx + fw * 0.44;
    var ty = fy + fh * 0.52;
    c.font = '900 18.5px system-ui, -apple-system, "Segoe UI", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 3.6;
    c.strokeStyle = OUTLINE;
    c.strokeText(label, tx, ty);
    c.fillStyle = '#FFFFFF';
    c.fillText(label, tx, ty);

    // Direk üstü altın küre
    var ballGrad = c.createRadialGradient(fx - 1.5, fy - 3.5, 1, fx, fy - 2, 5.5);
    ballGrad.addColorStop(0, '#FFFBEB');
    ballGrad.addColorStop(0.5, '#FCD34D');
    ballGrad.addColorStop(1, '#D97706');
    c.fillStyle = ballGrad;
    c.strokeStyle = OUTLINE;
    c.lineWidth = 2.2;
    c.beginPath();
    c.arc(fx, fy - 2, 5.4, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }

  // Sol Maskot: Lila — Tombul Mor Müzik Baykuşu (Sİ bayraklı)
  function drawOwlMascot(m, x, y, s) {
    var hopY = m.hop * 14 + Math.abs(Math.sin(time * 2.8)) * 6;
    var sway = Math.sin(time * 2.3 + 0.2) * 0.05;
    var wave = Math.sin(time * 3.8) * (0.22 + m.waveBoost * 0.20);
    var footTap = Math.sin(time * 5.6) * 2.4;

    // Zemin gölgesi
    ctx.save();
    var shScale = clamp(1 - hopY / 95, 0.72, 1);
    ctx.fillStyle = 'rgba(36, 50, 78, ' + (0.26 * shScale).toFixed(3) + ')';
    ctx.beginPath();
    ctx.ellipse(x, y + 4 * s, 38 * s * shScale, 10.5 * s * shScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(x, y - hopY * s);
    ctx.scale(s, s);
    ctx.rotate(sway);
    ctx.strokeStyle = OUTLINE;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 1. Bayrak tutan sol kanat (arkada omuzdan çıkar) + mor Sİ bayrağı
    ctx.save();
    ctx.translate(-26, -34);
    var inward = x < 165 * s;
    ctx.rotate(inward ? -.055 - wave * .24 : -(0.26 + wave));
    // Direk ve Sİ bayrağı
    drawMascotFlag(ctx, m.label, '#8B5CF6', '#C4B5FD', '#6D28D9', -1, -16, -12, inward ? -109 : -98, inward);
    // Sol kanat (kalın yumuşak tüylü)
    var lWingGrad = ctx.createRadialGradient(-10, -14, 3, -10, -12, 22);
    lWingGrad.addColorStop(0, '#A78BFA');
    lWingGrad.addColorStop(0.65, '#8B5CF6');
    lWingGrad.addColorStop(1, '#5B21B6');
    ctx.fillStyle = lWingGrad;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(-10, -14, 13.5, 19, -0.58, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 2. Minik turuncu ayaklar (ritimle oynar)
    ctx.fillStyle = '#F59E0B';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(-13, -3 + Math.max(0, footTap), 10.5, 5.8, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(13, -3 + Math.max(0, -footTap), 10.5, 5.8, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3. Kulak püskülleri (sevimli mor kulaklar)
    var tuftGrad = ctx.createLinearGradient(0, -96, 0, -68);
    tuftGrad.addColorStop(0, '#A78BFA');
    tuftGrad.addColorStop(1, '#6D28D9');
    ctx.fillStyle = tuftGrad;
    ctx.lineWidth = 3.2;
    // Sol püskül
    ctx.beginPath();
    ctx.moveTo(-25, -69);
    ctx.quadraticCurveTo(-36, -92, -16, -96);
    ctx.quadraticCurveTo(-12, -83, -10, -76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Sağ püskül
    ctx.beginPath();
    ctx.moveTo(25, -69);
    ctx.quadraticCurveTo(36, -92, 16, -96);
    ctx.quadraticCurveTo(12, -83, 10, -76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Tombul, pofuduk mor-lavanta baykuş gövdesi
    var owlGrad = ctx.createRadialGradient(-12, -62, 6, 0, -42, 46);
    owlGrad.addColorStop(0, '#B59CFF');
    owlGrad.addColorStop(0.45, '#8B5CF6');
    owlGrad.addColorStop(1, '#6D28D9');
    ctx.fillStyle = owlGrad;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(0, -82);
    ctx.bezierCurveTo(32, -82, 37, -54, 34, -28);
    ctx.bezierCurveTo(31, -6, 17, -4, 0, -4);
    ctx.bezierCurveTo(-17, -4, -31, -6, -34, -28);
    ctx.bezierCurveTo(-37, -54, -32, -82, 0, -82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tepe parlama (pofuduk ışık)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.beginPath();
    ctx.ellipse(-9, -73, 14, 5.5, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // 5. Açık krem-lila karın tüyleri
    var bellyGrad = ctx.createRadialGradient(-4, -30, 4, 0, -24, 28);
    bellyGrad.addColorStop(0, '#FFFDF9');
    bellyGrad.addColorStop(0.65, '#F3ECFF');
    bellyGrad.addColorStop(1, '#E2D4FA');
    ctx.fillStyle = bellyGrad;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -25, 22, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Karında minik dantel gibi V desenleri
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.50)';
    ctx.lineWidth = 2.2;
    var vRows = [
      { y: -29, xs: [-9, 0, 9] },
      { y: -21, xs: [-11, -3.5, 3.5, 11] },
      { y: -13, xs: [-6, 0, 6] }
    ];
    for (var r = 0; r < vRows.length; r++) {
      var row = vRows[r];
      for (var c = 0; c < row.xs.length; c++) {
        var vx = row.xs[c];
        ctx.beginPath();
        ctx.moveTo(vx - 3.6, row.y);
        ctx.quadraticCurveTo(vx, row.y + 4.2, vx + 3.6, row.y);
        ctx.stroke();
      }
    }

    // 6. Selam veren sağ kanat
    ctx.save();
    ctx.translate(28, -38);
    ctx.rotate(-(0.55 + wave * 0.85));
    var rWingGrad = ctx.createRadialGradient(8, -10, 2, 8, -10, 18);
    rWingGrad.addColorStop(0, '#A78BFA');
    rWingGrad.addColorStop(0.65, '#8B5CF6');
    rWingGrad.addColorStop(1, '#5B21B6');
    ctx.fillStyle = rWingGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(9, -11, 10.5, 17, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 7. Yüz maskesi (kalp biçimli açık krem-lavanta yüz)
    var faceGrad = ctx.createRadialGradient(0, -56, 4, 0, -54, 28);
    faceGrad.addColorStop(0, '#FFFFFF');
    faceGrad.addColorStop(1, '#EDE5FF');
    ctx.fillStyle = faceGrad;
    ctx.strokeStyle = 'rgba(109, 40, 217, 0.28)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(-11.5, -56, 13.5, 12.5, 0.1, 0, Math.PI * 2);
    ctx.ellipse(11.5, -56, 13.5, 12.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 8. İri parlak altın-amber gözler (kırpıyor!)
    var eyeY = -57;
    var lookShift = 1.4;
    if (m.blinkDur > 0) {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(-11.5, eyeY + 1, 7, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(11.5, eyeY + 1, 7, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.stroke();
    } else {
      var eyeXs = [-11.5, 11.5];
      for (var e = 0; e < 2; e++) {
        var ex = eyeXs[e];
        // Dış beyaz
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(ex, eyeY, 9.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Altın-amber iris
        var irisGrad = ctx.createRadialGradient(ex + lookShift, eyeY - 1, 1, ex + lookShift, eyeY, 6.4);
        irisGrad.addColorStop(0, '#FDE68A');
        irisGrad.addColorStop(0.55, '#F59E0B');
        irisGrad.addColorStop(1, '#B45309');
        ctx.fillStyle = irisGrad;
        ctx.beginPath();
        ctx.arc(ex + lookShift, eyeY, 6.2, 0, Math.PI * 2);
        ctx.fill();

        // Koyu göz bebeği
        ctx.fillStyle = OUTLINE;
        ctx.beginPath();
        ctx.arc(ex + lookShift + 0.5, eyeY, 3.6, 0, Math.PI * 2);
        ctx.fill();

        // Çift parlak beyaz ışıltı
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex + lookShift - 2.0, eyeY - 2.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ex + lookShift + 2.2, eyeY + 2.0, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 9. Küçük turuncu gaga
    var beakGrad = ctx.createLinearGradient(0, -53, 0, -44);
    beakGrad.addColorStop(0, '#FDBA74');
    beakGrad.addColorStop(0.6, '#F97316');
    beakGrad.addColorStop(1, '#C2410C');
    ctx.fillStyle = beakGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-5.5, -51);
    ctx.quadraticCurveTo(0, -53.5, 5.5, -51);
    ctx.quadraticCurveTo(0, -42, 0, -42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 10. Pembe yanaklar
    ctx.fillStyle = PALETTE.cheek;
    ctx.beginPath();
    ctx.ellipse(-20, -48.5, 5.4, 3.4, 0, 0, Math.PI * 2);
    ctx.ellipse(20, -48.5, 5.4, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // 11. Boyunda küçük sarı papyon
    drawBowtie(ctx, 0, -37.5, '#FDE047', '#D97706', '#FFFBEB', 0.92);

    ctx.restore();
  }

  // Sağ Maskot: Riko — Sevimli Zümrüt Müzik Kurbağası (RE bayraklı)
  function drawFrogMascot(m, x, y, s) {
    var hopY = m.hop * 14 + Math.abs(Math.sin(time * 2.8 + 1.4)) * 6;
    var sway = Math.sin(time * 2.4 + 1.8) * 0.05;
    var wave = Math.sin(time * 3.8 + 1.1) * (0.22 + m.waveBoost * 0.20);
    var footTap = Math.sin(time * 5.6 + 1.2) * 2.8;

    // Zemin gölgesi
    ctx.save();
    var shScale = clamp(1 - hopY / 95, 0.72, 1);
    ctx.fillStyle = 'rgba(36, 50, 78, ' + (0.26 * shScale).toFixed(3) + ')';
    ctx.beginPath();
    ctx.ellipse(x, y + 4 * s, 39 * s * shScale, 10.5 * s * shScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(x, y - hopY * s);
    ctx.scale(s, s);
    ctx.rotate(sway);
    ctx.strokeStyle = OUTLINE;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 1. Bayrak tutan sağ kol + yeşil RE bayrağı
    ctx.save();
    ctx.translate(26, -34);
    var inward = width - x < 165 * s;
    ctx.rotate(inward ? .055 + wave * .24 : .26 + wave);
    drawMascotFlag(ctx, m.label, '#10B981', '#6EE7B7', '#047857', 1, 16, -12, inward ? -109 : -98, inward);

    // Sağ kol
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 14.5;
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(14, -20);
    ctx.stroke();
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 8.6;
    ctx.stroke();
    // El
    var rHandGrad = ctx.createRadialGradient(13, -22, 1, 14, -20, 8);
    rHandGrad.addColorStop(0, '#6EE7B7');
    rHandGrad.addColorStop(1, '#059669');
    ctx.fillStyle = rHandGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(14, -20, 7.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 2. Küçük sevimli ayaklar (ritimle oynar)
    var footGrad = ctx.createLinearGradient(0, -10, 0, 2);
    footGrad.addColorStop(0, '#34D399');
    footGrad.addColorStop(1, '#047857');
    ctx.fillStyle = footGrad;
    ctx.lineWidth = 3;
    // Sol ayak
    ctx.save();
    ctx.translate(-15, -4 - Math.max(0, footTap));
    ctx.rotate(-0.18);
    ctx.beginPath();
    ctx.ellipse(-2, 0, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    // Sağ ayak
    ctx.save();
    ctx.translate(15, -4 - Math.max(0, -footTap));
    ctx.rotate(0.18);
    ctx.beginPath();
    ctx.ellipse(2, 0, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 3. Tepede büyük sevimli göz küreleri (kurbağa kafa tümsekleri)
    var bumpGradL = ctx.createRadialGradient(-16, -77, 2, -14, -71, 16);
    bumpGradL.addColorStop(0, '#6EE7B7');
    bumpGradL.addColorStop(0.55, '#34D399');
    bumpGradL.addColorStop(1, '#059669');
    ctx.fillStyle = bumpGradL;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(-15, -72, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    var bumpGradR = ctx.createRadialGradient(14, -77, 2, 15, -71, 16);
    bumpGradR.addColorStop(0, '#6EE7B7');
    bumpGradR.addColorStop(0.55, '#34D399');
    bumpGradR.addColorStop(1, '#059669');
    ctx.fillStyle = bumpGradR;
    ctx.beginPath();
    ctx.arc(15, -72, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 4. Tombul zümrüt yeşili gövde & geniş sevimli kafa (tek pofuduk silüet)
    var frogGrad = ctx.createRadialGradient(-10, -56, 6, 0, -38, 46);
    frogGrad.addColorStop(0, '#6EE7B7');
    frogGrad.addColorStop(0.45, '#34D399');
    frogGrad.addColorStop(1, '#059669');
    ctx.fillStyle = frogGrad;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(0, -72);
    ctx.bezierCurveTo(33, -72, 37, -52, 31, -34);
    ctx.bezierCurveTo(36, -18, 28, -5, 0, -5);
    ctx.bezierCurveTo(-28, -5, -36, -18, -31, -34);
    ctx.bezierCurveTo(-37, -52, -33, -72, 0, -72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Kafa üstü parlama
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-6, -63, 14, 5, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // 5. Sıcak krem göbek
    var bellyGrad = ctx.createRadialGradient(-4, -26, 3, 0, -22, 26);
    bellyGrad.addColorStop(0, '#FFFDF7');
    bellyGrad.addColorStop(0.65, '#FEF3C7');
    bellyGrad.addColorStop(1, '#FDE68A');
    ctx.fillStyle = bellyGrad;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -22, 21, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 6. Selam veren sol el
    ctx.save();
    ctx.translate(-27, -36);
    ctx.rotate(-(0.38 + wave * 0.8));
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 13.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-14, -15);
    ctx.stroke();
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 8;
    ctx.stroke();
    var lHandGrad = ctx.createRadialGradient(-15, -17, 1, -14, -15, 7.5);
    lHandGrad.addColorStop(0, '#6EE7B7');
    lHandGrad.addColorStop(1, '#059669');
    ctx.fillStyle = lHandGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(-14, -15, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 7. Büyük sevimli parlak gözler (kırpıyor!)
    var eyeY = -72;
    var lookShift = -1.4;
    if (m.blinkDur > 0) {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(-15, eyeY + 1, 6.8, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(15, eyeY + 1, 6.8, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    } else {
      var frogEyes = [-15, 15];
      for (var fe = 0; fe < 2; fe++) {
        var fex = frogEyes[fe];
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(fex, eyeY, 9.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Koyu parlak iris/bebek
        ctx.fillStyle = OUTLINE;
        ctx.beginPath();
        ctx.arc(fex + lookShift, eyeY + 0.4, 5.2, 0, Math.PI * 2);
        ctx.fill();

        // Çift beyaz parıltı
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(fex + lookShift - 2.0, eyeY - 2.2, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(fex + lookShift + 2.0, eyeY + 2.1, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 8. Minik burun delikleri
    ctx.fillStyle = '#047857';
    ctx.beginPath();
    ctx.arc(-4.2, -57, 1.5, 0, Math.PI * 2);
    ctx.arc(4.2, -57, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // 9. Pembe yanaklar
    ctx.fillStyle = PALETTE.cheek;
    ctx.beginPath();
    ctx.ellipse(-20.5, -50, 5.8, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(20.5, -50, 5.8, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // 10. Geniş tatlı gülümseme
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, -56, 13.5, 0.16 * Math.PI, 0.84 * Math.PI);
    ctx.stroke();

    // 11. Boyunda küçük kırmızı-altın papyon
    drawBowtie(ctx, 0, -34, '#F87171', '#B91C1C', '#FDE047', 0.94);

    ctx.restore();
  }

  // ---- ÇİZİM: YUKARI UÇUŞAN RENKLİ NOTALAR ----

  function drawFloatingNotes(originX, originY, s) {
    ctx.save();
    ctx.translate(originX, originY);
    ctx.scale(s, s);

    for (var i = 0; i < floatingNotes.length; i++) {
      var n = floatingNotes[i];
      var progress = 1 - n.life / n.maxLife;
      var fadeIn = clamp(progress * 4.5, 0, 1);
      var fadeOut = clamp((n.life / n.maxLife) * 1.5, 0, 1);
      var alpha = fadeIn * fadeOut * 0.96;
      var swayX = Math.sin(time * n.swayFreq + n.swayPhase) * n.swayAmp * progress;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(n.x + swayX, n.y);
      ctx.rotate(n.rot);
      ctx.font = '900 ' + Math.round(n.size) + 'px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4.2;
      ctx.strokeStyle = OUTLINE;
      ctx.strokeText(n.glyph, 0, 0);
      ctx.fillStyle = n.color;
      ctx.fillText(n.glyph, 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }

  // ---- ANA ÇİZİM ----

  function render() {
    if (!ctx) return;

    var layout = getLayout();
    ctx.clearRect(0, 0, width, height);

    drawSkyAndDecor(layout);
    drawStageFloor(layout);

    var cx = layout.centerX;
    var sy = layout.stageY;
    var s = layout.scale;

    // 1. Piyanonun üstünden yükselen canlı notalar ve yıldızlar
    drawFloatingNotes(cx + 68 * s, sy - 68 * s, s);

    // 2. Sol ve sağ sevimli orkestra maskotları (Lila: mor Sİ baykuşu, Riko: zümrüt RE kurbağası)
    drawOwlMascot(leftMascot, cx - 216 * s, sy + 6 * s, s * 0.98);
    drawFrogMascot(rightMascot, cx + 232 * s, sy + 6 * s, s * 0.98);

    // 3. Sevimli maun-ceviz piyano (merkez-sağ)
    drawPiano(cx + 68 * s, sy + 2 * s, s * 1.02);

    // 4. Gerçek Feza görseli (piyanonun hemen sol yanında, biraz önünde!)
    drawRealFeza(cx - 84 * s, sy + 16 * s, s);
  }

  function frame(ts) {
    if (!running) return;
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    update(dt);
    render();
    rafId = global.requestAnimationFrame(frame);
  }

  // ---- DIŞ API ----

  function resize() {
    if (!canvas || !ctx) return;
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(1, Math.round(rect.width || global.innerWidth || 1024));
    var h = Math.max(1, Math.round(rect.height || global.innerHeight || 640));
    dpr = Math.min(2, global.devicePixelRatio || 1);

    width = w;
    height = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    render();
  }

  function start() {
    if (!canvas || running) return;
    running = true;
    lastTs = 0;
    rafId = global.requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    contacts.clear();
    lastTouch = null;
    while (menuVoices.length) menuVoices.pop().stop(.08);
    if (rafId !== null) {
      global.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTs = 0;
  }

  function isRunning() {
    return running;
  }

  // Ahşap tiyatro tabelası. Renkli nota çiftleri ve ampuller aynı SVG içinde;
  // yazıyı tuvale çevirmediğimizden yerel yazı tipi hazır olduğunda keskinleşir.
  function installMarquee() {
    var logo = document.querySelector('.menu-logo-svg');
    if (!logo) return;
    var border = 'M122 105 Q104 74 142 61 Q148 29 196 33 Q235 -3 300 12 Q390 -10 480 12 Q545 -3 584 33 Q632 29 638 61 Q676 74 658 105 L630 166 Q390 204 150 166 Z';
    var ribbon = 'M78 103 Q390 86 702 103 L689 188 Q390 171 91 188 Z';
    var bulbs = '';
    for (var side=0;side<2;side++) {
      var pts = [[137,83],[157,66],[178,50]];
      for (var i=0;i<pts.length;i++) {
        var x=side ? 780 - pts[i][0] : pts[i][0], y=pts[i][1];
        bulbs+='<circle cx="'+x+'" cy="'+y+'" r="7.2" fill="#dd8a43"/>'+
          '<circle cx="'+x+'" cy="'+(y-1)+'" r="5.1" fill="'+(i%2?'#fffad5':'#ffcc69')+'"/>';
      }
    }
    var top = '';
    var xs=[210,263,319,380,425,471,524,574];
    var ys=[86,82,79,81,79,82,81,85];
    var colors=['#ffac93','#ffe271','#7ce6d7','#ffb977','#fff3a7','#ffacc1','#fcdf7c','#8eeaff'];
    var letters = 'FEZA’NIN';
    for (var n=0;n<letters.length;n++) {
      var rot = [-6,-3,2,-3,4,2,-3,5][n];
      var text = '<text transform="translate('+xs[n]+' '+ys[n]+') rotate('+rot+')" text-anchor="middle" font-size="'+(n===4?75:89)+'"';
      top += '<g class="marquee-key">'+text + ' y="6" stroke="#171634" stroke-width="16" fill="#171634">'+letters[n]+'</text>';
      top += text + ' stroke="#fff8dc" stroke-width="6" fill="'+colors[n]+'">'+letters[n]+'</text></g>';
    }
    function note(x, flip, color, cls) {
      return '<g transform="translate('+x+' 82) scale('+flip+' 1)"><g class="logo-deco '+cls+'" stroke="#211c3b" stroke-width="6" stroke-linejoin="round">'+
        '<path d="M-9 23 V-59 Q38 -58 39 -22 Q21 -34 2 -32 V24Z" fill="'+color+'"/>'+
        '<ellipse cx="-26" cy="22" rx="30" ry="25" transform="rotate(-14 -26 22)" fill="'+color+'"/>'+
        '<path d="M-45 19 Q-42 10 -32 9 M1 -51 L16 -47" stroke="#fff7d8" stroke-width="5" stroke-linecap="round" fill="none"/>'+
        '<path d="M-34 23 v3 M-16 19 v3 M-28 29 Q-23 34 -19 27" stroke-width="4" stroke-linecap="round" fill="none"/></g></g>';
    }
    var subtitle='<text x="390" text-anchor="middle" font-size="67" font-weight="900" font-family="Nunito, system-ui, sans-serif" textLength="535" lengthAdjust="spacingAndGlyphs"';
    logo.setAttribute('viewBox','0 0 780 206');
    logo.innerHTML =
      '<defs><linearGradient id="theatre" x2="0" y2="1"><stop stop-color="#296f8d"/><stop offset=".62" stop-color="#27345f"/><stop offset="1" stop-color="#1e224a"/></linearGradient>'+
      '<linearGradient id="satin" x2="0" y2="1"><stop stop-color="#ff7860"/><stop offset=".26" stop-color="#e94756"/><stop offset="1" stop-color="#aa244b"/></linearGradient></defs>'+
      '<g stroke-linejoin="round" stroke-linecap="round" style="paint-order:stroke fill">'+
      '<path d="'+border+'" transform="translate(0 6)" stroke="#191638" stroke-width="24" fill="#9b513f"/>'+
      '<path d="'+border+'" stroke="#ffcd78" stroke-width="13" fill="url(#theatre)"/>'+bulbs+
      '<g font-family="Baloo 2, Nunito, system-ui, sans-serif" font-weight="800">'+top+'</g>'+
      '<path d="M103 127 L9 120 L37 159 L14 195 L110 181Z M677 127 L771 120 L743 159 L766 195 L670 181Z" stroke="#201c3c" stroke-width="12" fill="#a32751"/>'+
      '<path d="'+ribbon+'" transform="translate(0 6)" stroke="#1c193a" stroke-width="19" fill="#6c2046"/>'+
      '<path d="'+ribbon+'" fill="url(#satin)" stroke="#ffc36a" stroke-width="8"/>'+
      subtitle+' y="171" fill="#731738" stroke="#731738" stroke-width="7">PİYANO SAHNESİ</text>'+
      subtitle+' y="165" fill="#fff9da" stroke="#fff9da" stroke-width=".8">PİYANO SAHNESİ</text>'+
      note(70,1,'#69e3ce','logo-deco-c')+note(710,-1,'#ffc854','logo-deco-d')+
      '<path d="M55 146l4 10 10 4-10 4-4 10-4-10-10-4 10-4z M725 146l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#ffe594"/></g>';
    // Yedi nota, yedi harf. Kesme işareti sabit kalır.
    marqueeKeys = Array.from(logo.querySelectorAll('.marquee-key')).filter(function(_, i){ return i!==4; });
  }

  function init(canvasEl) {
    installMarquee();
    canvas = canvasEl || document.getElementById('menu-scene-canvas');
    if (!canvas) return null;
    ctx = canvas.getContext('2d');
    if (!ctx) return null;

    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', toyDown);
    canvas.addEventListener('pointermove', toyMove);
    canvas.addEventListener('pointerup', toyUp);
    canvas.addEventListener('lostpointercapture', toyUp);
    canvas.addEventListener('pointercancel', toyUp);
    if (!stars.length) {
      initBackdropParticles();
    }

    resize();

    if (floatingNotes.length === 0) {
      for (var i = 0; i < 6; i++) {
        spawnFloatingNote(i % 3 === 0 ? 'left' : i % 3 === 1 ? 'right' : 'center', 2 + i * 1.8);
        floatingNotes[floatingNotes.length - 1].y -= i * 22;
      }
    }

    start();
    return FPO.MenuScene;
  }

  FPO.MenuScene = {
    init: init,
    start: start,
    stop: stop,
    isRunning: isRunning,
    resize: resize
  };
})(window);
