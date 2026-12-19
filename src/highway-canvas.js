/* Feza'nın Piyano Sahnesi - Guitar Hero Nota Şelalesi Canvas
 * ES module yok, file:// uyumlu. Global: window.FPO.Highway
 */
(function (global) {
  'use strict';

  global.FPO = global.FPO || {};

  var NOTE_LABELS = {
    'F3': 'FA', 'G3': 'SOL', 'A3': 'LA', 'B3': 'Sİ',
    'C4': 'DO', 'D4': 'RE', 'E4': 'Mİ', 'F4': 'FA', 'G4': 'SOL', 'A4': 'LA',
    'F#3': 'FA♯', 'G#3': 'SOL♯', 'A#3': 'LA♯',
    'C#4': 'DO♯', 'D#4': 'RE♯', 'F#4': 'FA♯', 'G#4': 'SOL♯'
  };

  var DEFAULT_WHITE_ORDER = ['F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'];

  var NOTE_COLORS = {
    C: {
      top: '#fca5a5',
      mid: '#ef4444',
      bot: '#b91c1c',
      glow: 'rgba(239,68,68,0.72)',
      tail: 'rgba(248,113,113,0.48)',
      lane: 'rgba(239,68,68,0.14)',
      border: '#fee2e2',
      trailA: 'rgba(252,165,165,0.62)',
      trailB: 'rgba(251,113,133,0.34)',
      ringAccent: '#fda4af',
      labelColor: '#ffffff',
      labelStroke: '#7f1d1d'
    },
    D: {
      top: '#fdba74',
      mid: '#f97316',
      bot: '#c2410c',
      glow: 'rgba(249,115,22,0.72)',
      tail: 'rgba(251,146,60,0.48)',
      lane: 'rgba(249,115,22,0.14)',
      border: '#ffedd5',
      trailA: 'rgba(253,186,116,0.62)',
      trailB: 'rgba(251,191,36,0.34)',
      ringAccent: '#fcd34d',
      labelColor: '#ffffff',
      labelStroke: '#7c2d12'
    },
    E: {
      top: '#fef08a',
      mid: '#eab308',
      bot: '#a16207',
      glow: 'rgba(234,179,8,0.74)',
      tail: 'rgba(250,204,21,0.50)',
      lane: 'rgba(234,179,8,0.14)',
      border: '#fef9c3',
      trailA: 'rgba(254,240,138,0.66)',
      trailB: 'rgba(251,191,36,0.36)',
      ringAccent: '#fde047',
      labelColor: '#422006',
      labelStroke: 'rgba(254,249,195,0.78)'
    },
    F: {
      top: '#6ee7b7',
      mid: '#10b981',
      bot: '#047857',
      glow: 'rgba(16,185,129,0.72)',
      tail: 'rgba(52,211,153,0.48)',
      lane: 'rgba(16,185,129,0.13)',
      border: '#d1fae5',
      trailA: 'rgba(110,231,183,0.62)',
      trailB: 'rgba(34,211,238,0.34)',
      ringAccent: '#5eead4',
      labelColor: '#ffffff',
      labelStroke: '#064e3b'
    },
    G: {
      top: '#7dd3fc',
      mid: '#0ea5e9',
      bot: '#0369a1',
      glow: 'rgba(14,165,233,0.72)',
      tail: 'rgba(56,189,248,0.48)',
      lane: 'rgba(14,165,233,0.14)',
      border: '#e0f2fe',
      trailA: 'rgba(125,211,252,0.62)',
      trailB: 'rgba(103,232,249,0.34)',
      ringAccent: '#67e8f9',
      labelColor: '#ffffff',
      labelStroke: '#0c4a6e'
    },
    A: {
      top: '#a5b4fc',
      mid: '#6366f1',
      bot: '#4338ca',
      glow: 'rgba(99,102,241,0.72)',
      tail: 'rgba(129,140,248,0.48)',
      lane: 'rgba(99,102,241,0.14)',
      border: '#e0e7ff',
      trailA: 'rgba(165,180,252,0.62)',
      trailB: 'rgba(192,132,252,0.34)',
      ringAccent: '#c4b5fd',
      labelColor: '#ffffff',
      labelStroke: '#312e81'
    },
    B: {
      top: '#d8b4fe',
      mid: '#a855f7',
      bot: '#7e22ce',
      glow: 'rgba(168,85,247,0.72)',
      tail: 'rgba(192,132,252,0.48)',
      lane: 'rgba(168,85,247,0.14)',
      border: '#f3e8ff',
      trailA: 'rgba(216,180,254,0.62)',
      trailB: 'rgba(244,114,182,0.34)',
      ringAccent: '#f472b6',
      labelColor: '#ffffff',
      labelStroke: '#581c87'
    }
  };

  function getNoteLetter(keyId) {
    var m = /^([A-Ga-g])/.exec(String(keyId || '').trim());
    return m ? m[1].toUpperCase() : 'C';
  }

  function hexToRgba(hex, alpha) {
    var h = String(hex || '').replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return 'rgba(16,185,129,' + alpha + ')';
    var r = parseInt(h.slice(0, 2), 16);
    var g = parseInt(h.slice(2, 4), 16);
    var b = parseInt(h.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function getNotePalette(keyId) {
    var letter = getNoteLetter(keyId);
    var fallback = NOTE_COLORS[letter] || NOTE_COLORS.C;
    if (global.FPO && global.FPO.Theory && typeof global.FPO.Theory.getNoteColor === 'function') {
      var tc = global.FPO.Theory.getNoteColor(keyId);
      if (tc && typeof tc === 'object') {
        var mid = tc.mid || tc.main || tc.color || tc.fill || fallback.mid;
        var top = tc.top || tc.light || fallback.top;
        var bot = tc.bot || tc.dark || fallback.bot;
        return {
          top: top,
          mid: mid,
          bot: bot,
          glow: tc.glow || hexToRgba(mid, 0.72),
          tail: tc.tail || hexToRgba(mid, 0.48),
          lane: tc.lane || tc.soft || hexToRgba(mid, 0.14),
          border: tc.border || fallback.border,
          trailA: tc.trailA || hexToRgba(top, 0.62),
          trailB: tc.trailB || fallback.trailB,
          ringAccent: tc.ringAccent || fallback.ringAccent,
          labelColor: tc.labelColor || fallback.labelColor,
          labelStroke: tc.labelStroke || fallback.labelStroke
        };
      }
      if (typeof tc === 'string' && tc && tc.toLowerCase() !== fallback.mid.toLowerCase()) {
        return {
          top: fallback.top,
          mid: tc,
          bot: fallback.bot,
          glow: hexToRgba(tc, 0.72),
          tail: hexToRgba(tc, 0.48),
          lane: hexToRgba(tc, 0.14),
          border: fallback.border,
          trailA: fallback.trailA,
          trailB: fallback.trailB,
          ringAccent: fallback.ringAccent,
          labelColor: fallback.labelColor,
          labelStroke: fallback.labelStroke
        };
      }
    }
    return fallback;
  }

  var RAINBOW_PALETTE = [
    '#fde047', // altın
    '#f472b6', // pembe
    '#22d3ee', // turkuaz
    '#c084fc', // mor
    '#4ade80', // yeşil
    '#fb7185', // mercan pembe
    '#fbbf24', // sıcak sarı
    '#67e8f9'  // açık camgöbeği
  ];

  var MAX_PARTICLES = 180;
  var MAX_RINGS = 32;
  var MAX_BADGES = 16;
  var MAX_LANE_FLASHES = 28;
  var MAX_BUBBLES = 40;

  var visibleBeats = 4.5;
  var HIT_BOTTOM_OFFSET = 56;

  var canvas = null;
  var ctx = null;
  var getKeyRectsFn = null;
  var width = 0;
  var height = 0;
  var dpr = 1;
  var currentSong = null;
  var songKeyHands = {}; // keyId -> 'lh' | 'rh'
  var songNotes = [];
  var scoreKeys = new Set();
  var freeKeys = new Set();
  var timeElapsed = 0;

  var stars = [];
  var motes = [];
  var particles = [];
  var rings = [];
  var badges = [];
  var bubbles = [];
  var laneFlashes = [];
  var prevPressedKeys = {};
  var lastFreeSpawn = {};
  var lastMode = '';

  function normalizeHand(hand) {
    return (hand === 'lh' || hand === 'left') ? 'lh' : 'rh';
  }

  function initStars() {
    var starPalette = ['#fde68a', '#e9d5ff', '#fbcfe8', '#a5f3fc', '#bbf7d0', '#ffffff'];
    stars = [];
    for (var i = 0; i < 64; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.9 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 2.2,
        isSparkle: i % 5 === 0,
        hue: starPalette[i % starPalette.length]
      });
    }
  }

  function initMotes() {
    var palette = ['#fef08a', '#f472b6', '#22d3ee', '#c084fc', '#4ade80', '#fed7aa', '#fda4af', '#67e8f9'];
    motes = [];
    for (var i = 0; i < 30; i++) {
      var kind = i % 3; // 0: parlayan küre, 1: 4-uçlu elmas parıltı, 2: renkli konfeti
      motes.push({
        x: Math.random(),
        y: Math.random(),
        r: kind === 2 ? (2.6 + Math.random() * 3.0) : (2.0 + Math.random() * 3.2),
        vy: 0.035 + Math.random() * 0.055,
        drift: 0.012 + Math.random() * 0.022,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 3.2,
        kind: kind,
        alpha: 0.24 + Math.random() * 0.28,
        color: palette[i % palette.length]
      });
    }
  }

  function spawnLaneFlash(keyId, hand, intensity, isGreat) {
    if (!keyId) return;
    laneFlashes.push({
      keyId: keyId,
      hand: normalizeHand(hand),
      life: 1,
      speed: isGreat ? 2.0 : (intensity >= 0.9 ? 2.4 : 3.0),
      intensity: intensity || 0.85,
      isGreat: Boolean(isGreat)
    });
    if (laneFlashes.length > MAX_LANE_FLASHES) {
      laneFlashes.shift();
    }
  }

  function normalizeNotes(song) {
    songNotes = [];
    scoreKeys.clear();
    songKeyHands = {};
    if (!song || !Array.isArray(song.notes)) return;
    var previousByKey = Object.create(null);
    song.notes.forEach(function (n, idx) {
      if (!n) return;
      var keyId = n.keyId || n.key || n.note;
      if (!keyId) return;
      var hand = normalizeHand(n.hand);
      var startBeat = (typeof n.startBeat === 'number')
        ? n.startBeat
        : (typeof n.beat === 'number' ? n.beat : idx);
      var durationBeats = (typeof n.durationBeats === 'number')
        ? n.durationBeats
        : (typeof n.duration === 'number' ? n.duration : (typeof n.dur === 'number' ? n.dur : 1));
      scoreKeys.add(keyId);
      songNotes.push({
        id: n.id !== undefined ? n.id : idx,
        keyId: keyId,
        hand: hand,
        finger: n.finger !== undefined ? n.finger : (hand === 'lh' ? 2 : 1),
        startBeat: startBeat,
        durationBeats: Math.max(0.25, durationBeats),
        label: n.label || NOTE_LABELS[keyId] || keyId
      });
      // Reserve space for the next label once, when the score is loaded.
      var previous = previousByKey[keyId];
      if (previous) previous.nextGap = startBeat - previous.startBeat;
      previousByKey[keyId] = songNotes[songNotes.length - 1];
      if (!songKeyHands[keyId]) {
        songKeyHands[keyId] = hand;
      }
    });
  }

  function drawRoundedRect(c, x, y, w, h, r) {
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

  function drawCrownIcon(c, cx, cy, size) {
    var hw = size * 0.52;
    var hh = size * 0.36;
    c.save();
    c.translate(cx, cy);
    c.beginPath();
    c.moveTo(-hw, hh);
    c.lineTo(-hw * 1.1, -hh * 0.65);
    c.lineTo(-hw * 0.4, 0);
    c.lineTo(0, -hh * 1.15);
    c.lineTo(hw * 0.4, 0);
    c.lineTo(hw * 1.1, -hh * 0.65);
    c.lineTo(hw, hh);
    c.closePath();
    c.fillStyle = '#fbbf24';
    c.fill();
    c.lineWidth = 1.4;
    c.strokeStyle = '#92400e';
    c.stroke();
    c.restore();
  }

  function drawStar(c, cx, cy, outerR, innerR, color, rotation) {
    c.save();
    c.translate(cx, cy);
    if (rotation) c.rotate(rotation);
    c.beginPath();
    for (var i = 0; i < 10; i++) {
      var angle = -Math.PI / 2 + (i * Math.PI) / 5;
      var r = i % 2 === 0 ? outerR : innerR;
      var x = Math.cos(angle) * r;
      var y = Math.sin(angle) * r;
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.restore();
  }

  function drawHeart(c, cx, cy, size, color, rotation) {
    c.save();
    c.translate(cx, cy);
    if (rotation) c.rotate(rotation);
    var s = size * 0.9;
    c.beginPath();
    c.moveTo(0, s * 0.52);
    c.bezierCurveTo(-s * 1.15, -s * 0.1, -s * 0.65, -s * 1.05, 0, -s * 0.32);
    c.bezierCurveTo(s * 0.65, -s * 1.05, s * 1.15, -s * 0.1, 0, s * 0.52);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.restore();
  }

  function drawDiamond(c, cx, cy, size, color, rotation) {
    c.save();
    c.translate(cx, cy);
    if (rotation) c.rotate(rotation);
    var outer = size * 1.15;
    var inner = size * 0.3;
    c.beginPath();
    for (var i = 0; i < 8; i++) {
      var angle = (i * Math.PI) / 4;
      var r = i % 2 === 0 ? outer : inner;
      var x = Math.cos(angle) * r;
      var y = Math.sin(angle) * r;
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.restore();
  }

  function drawMusicNoteIcon(c, cx, cy, size, color, rotation) {
    c.save();
    c.translate(cx, cy);
    if (rotation) c.rotate(rotation);
    c.fillStyle = color;
    c.strokeStyle = color;
    // Nota başı
    c.beginPath();
    c.ellipse(-size * 0.16, size * 0.34, size * 0.36, size * 0.25, -0.35, 0, Math.PI * 2);
    c.fill();
    // Sap
    c.lineWidth = Math.max(1.8, size * 0.17);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(size * 0.12, size * 0.28);
    c.lineTo(size * 0.12, -size * 0.62);
    c.stroke();
    // Bayrak
    c.beginPath();
    c.moveTo(size * 0.12, -size * 0.62);
    c.quadraticCurveTo(size * 0.72, -size * 0.42, size * 0.48, -size * 0.02);
    c.stroke();
    c.restore();
  }

  function drawGlowingBadge(b) {
    var progress = 1 - b.life;
    // Esnek zıplayarak büyüme (pop-in bounce)
    var scale;
    if (progress < 0.22) {
      var t = progress / 0.22;
      scale = 0.25 + 1.12 * (1 - Math.pow(1 - t, 3)); // 0.25 -> 1.37
    } else if (progress < 0.42) {
      var t2 = (progress - 0.22) / 0.2;
      scale = 1.37 - 0.37 * t2; // 1.37 -> 1.0
    } else {
      scale = 1.0 + (progress - 0.42) * 0.22;
    }

    var alpha = b.life < 0.35 ? (b.life / 0.35) : 1;
    var r = b.size * scale;

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

    // Dış yumuşak gökkuşağı halo
    var haloGrad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.65);
    haloGrad.addColorStop(0, 'rgba(254,249,195,0.68)');
    haloGrad.addColorStop(0.45, b.isGreat ? 'rgba(244,114,182,0.34)' : 'rgba(34,211,238,0.28)');
    haloGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // 3D görünümlü büyük yıldız (dönüş)
    ctx.save();
    ctx.rotate(b.rot);

    // Arka kontur / derinlik yıldızı
    drawStar(ctx, 0, 2.5, r * 1.02, r * 0.48, b.isGreat ? '#b45309' : b.accent, 0);

    // Ana parlak altın/gökkuşağı yıldız
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var ang = -Math.PI / 2 + (i * Math.PI) / 5;
      var rad = i % 2 === 0 ? r : r * 0.46;
      var px = Math.cos(ang) * rad;
      var py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    var starGrad = ctx.createLinearGradient(0, -r, 0, r);
    starGrad.addColorStop(0, '#ffffff');
    starGrad.addColorStop(0.28, '#fef08a');
    starGrad.addColorStop(0.75, '#fbbf24');
    starGrad.addColorStop(1, b.isGreat ? '#f472b6' : '#f59e0b');
    ctx.fillStyle = starGrad;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    // İç parlak elmas çekirdek
    drawDiamond(ctx, 0, -r * 0.08, r * 0.34, '#ffffff', 0);
    ctx.restore();

    // Great vuruşlarında yıldızın tepesinde minik altın taç + yörüngede 2 kıvılcım
    if (b.isGreat) {
      drawCrownIcon(ctx, 0, -r * 0.92, Math.max(14, r * 0.62));
      for (var k = 0; k < 2; k++) {
        var orbitAng = timeElapsed * 5 + k * Math.PI + b.seed;
        var ox = Math.cos(orbitAng) * (r * 1.18);
        var oy = Math.sin(orbitAng) * (r * 0.68);
        drawDiamond(ctx, ox, oy, 5.5, k === 0 ? '#67e8f9' : '#f9a8d4', orbitAng);
      }
    }

    ctx.restore();
  }

  function getLocalRects() {
    if (!canvas) return {};
    var canvasRect = canvas.getBoundingClientRect();
    var raw = (typeof getKeyRectsFn === 'function') ? (getKeyRectsFn() || {}) : {};
    var local = {};
    var keys = Object.keys(raw);
    if (keys.length === 0) {
      // Fallback: 10 eşit şerit
      var laneW = width / DEFAULT_WHITE_ORDER.length;
      DEFAULT_WHITE_ORDER.forEach(function (k, i) {
        local[k] = { x: i * laneW, w: laneW, cx: i * laneW + laneW / 2 };
      });
      return local;
    }
    keys.forEach(function (k) {
      var r = raw[k];
      if (!r) return;
      var x = r.x - canvasRect.left;
      var w = r.w;
      local[k] = { x: x, w: w, cx: x + w / 2 };
    });
    return local;
  }

  function beatToY(beat, currentBeat, hitY) {
    var pxPerBeat = (hitY - 12) / visibleBeats;
    return hitY - (beat - currentBeat) * pxPerBeat;
  }

  function drawBackground(hitY) {
    var bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#0f1030');
    bg.addColorStop(0.5, '#1d1946');
    bg.addColorStop(1, '#2b1c54');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Yumuşak hareketli renkli aurora / bulut ışığı
    var driftX = Math.sin(timeElapsed * 0.35) * width * 0.14;
    var a1 = ctx.createRadialGradient(width * 0.25 + driftX, height * 0.35, 10, width * 0.25 + driftX, height * 0.35, width * 0.42);
    a1.addColorStop(0, 'rgba(192,132,252,0.16)');
    a1.addColorStop(0.5, 'rgba(244,114,182,0.08)');
    a1.addColorStop(1, 'rgba(15,16,48,0)');
    ctx.fillStyle = a1;
    ctx.fillRect(0, 0, width, height);

    var a2 = ctx.createRadialGradient(width * 0.78 - driftX, height * 0.45, 10, width * 0.78 - driftX, height * 0.45, width * 0.42);
    a2.addColorStop(0, 'rgba(34,211,238,0.14)');
    a2.addColorStop(0.5, 'rgba(74,222,128,0.08)');
    a2.addColorStop(1, 'rgba(15,16,48,0)');
    ctx.fillStyle = a2;
    ctx.fillRect(0, 0, width, height);

    // Yıldızlar ve minik parıltılar
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var alpha = 0.28 + 0.62 * (0.5 + 0.5 * Math.sin(timeElapsed * s.speed + s.phase));
      var sx = s.x * width;
      var sy = s.y * (hitY + 14);
      ctx.globalAlpha = alpha;
      if (s.isSparkle) {
        drawDiamond(ctx, sx, sy, s.r * 2.1, s.hue, timeElapsed * 0.4 + s.phase);
      } else {
        ctx.fillStyle = s.hue;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function updateAndDrawMotes(dt, hitY) {
    var spanH = Math.max(80, hitY + 20);
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i];
      m.y -= m.vy * dt;
      m.rot += m.vrot * dt;
      if (m.y < -0.05) {
        m.y = 1.05;
        m.x = Math.random();
      }
      var mx = (m.x + Math.sin(timeElapsed * 0.9 + m.phase) * m.drift) * width;
      var my = m.y * spanH;
      var twinkle = 0.65 + 0.35 * Math.sin(timeElapsed * 2.1 + m.phase);
      var a = m.alpha * twinkle;

      ctx.save();
      ctx.globalAlpha = a;
      if (m.kind === 1) {
        drawDiamond(ctx, mx, my, m.r * 1.65, m.color, m.rot * 0.5);
      } else if (m.kind === 2) {
        // Pastel dönen konfeti zerresi
        ctx.translate(mx, my);
        ctx.rotate(m.rot);
        ctx.fillStyle = m.color;
        ctx.fillRect(-m.r * 0.9, -m.r * 0.45, m.r * 1.8, m.r * 0.9);
      } else {
        // Yumuşak halolu yıldız tozu (shadowBlur olmadan hızlı çizim)
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(mx, my, m.r * 1.8, 0, Math.PI * 2);
        ctx.globalAlpha = a * 0.28;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.globalAlpha = a;
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function updateAndDrawLaneFlashes(dt, localRects, hitY) {
    for (var i = laneFlashes.length - 1; i >= 0; i--) {
      var fl = laneFlashes[i];
      fl.life -= dt * fl.speed;
      if (fl.life <= 0) {
        laneFlashes.splice(i, 1);
        continue;
      }
      var r = localRects[fl.keyId];
      if (!r) continue;
      var colors = getNotePalette(fl.keyId);
      var progress = 1 - fl.life;
      var maxH = fl.isGreat ? 0.96 : 0.72;
      var flashH = hitY * (0.58 + progress * (maxH - 0.58));
      var alpha = Math.pow(fl.life, 1.45) * (fl.isGreat ? 0.78 : 0.58) * fl.intensity;
      var laneW = Math.max(10, r.w - 2);

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      // Dış renkli ışık sütunu (gökkuşağı dokunuşlu)
      var grad = ctx.createLinearGradient(0, hitY, 0, hitY - flashH);
      grad.addColorStop(0, '#fef9c3');
      grad.addColorStop(0.22, colors.top);
      grad.addColorStop(0.55, fl.isGreat ? colors.ringAccent : colors.mid);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(r.x + 1, hitY - flashH, laneW, flashH);

      // İç parlak beyaz-altın çekirdek ışını
      var coreW = Math.max(6, laneW * 0.42);
      var coreGrad = ctx.createLinearGradient(0, hitY, 0, hitY - flashH * 0.78);
      coreGrad.addColorStop(0, 'rgba(255,255,255,0.92)');
      coreGrad.addColorStop(0.35, 'rgba(254,240,138,0.52)');
      coreGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = coreGrad;
      ctx.fillRect(r.cx - coreW / 2, hitY - flashH * 0.78, coreW, flashH * 0.78);

      // Vuruş çizgisi hizasında parıltı şeridi
      if (fl.life > 0.35) {
        ctx.globalAlpha = Math.min(1, fl.life * 0.85);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(r.x + 2, hitY - 4, laneW - 2, 8);
      }
      ctx.restore();
    }
  }

  function drawLanes(localRects, activeSet) {
    var whiteOrder = (global.FPO.Theory && Array.isArray(global.FPO.Theory.WHITE_KEYS))
      ? global.FPO.Theory.WHITE_KEYS.map(function (k) { return typeof k === 'string' ? k : (k.id || k.note); })
      : DEFAULT_WHITE_ORDER;

    whiteOrder.forEach(function (keyId) {
      var r = localRects[keyId];
      if (!r) return;
      var isActive = activeSet.has(keyId);
      if (isActive) {
        ctx.fillStyle = getNotePalette(keyId).lane;
        ctx.fillRect(r.x, 0, r.w, height);
      } else {
        ctx.fillStyle = 'rgba(15,23,42,0.16)';
        ctx.fillRect(r.x, 0, r.w, height);
      }

      // Orta DO için hafif sıcak altın aura şeridi
      if (keyId === 'C4') {
        var cGrad = ctx.createLinearGradient(r.x, 0, r.x, height);
        cGrad.addColorStop(0, 'rgba(251,191,36,0.02)');
        cGrad.addColorStop(1, 'rgba(251,191,36,0.11)');
        ctx.fillStyle = cGrad;
        ctx.fillRect(r.x, 0, r.w, height);
      }

      // İnce şerit ayracı
      ctx.strokeStyle = 'rgba(148,163,184,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(r.x, 0);
      ctx.lineTo(r.x, height);
      ctx.stroke();
    });
  }

  function drawBeatLines(currentBeat, hitY, beatsPerMeasure) {
    var firstBeat = Math.floor(currentBeat - 0.5);
    var lastBeat = Math.ceil(currentBeat + visibleBeats + 0.5);
    var bpm = Math.max(1, beatsPerMeasure || 2);

    for (var b = firstBeat; b <= lastBeat; b++) {
      if (b < 0) continue;
      var y = beatToY(b, currentBeat, hitY);
      if (y < -10 || y > hitY + 5) continue;

      var beatInMeasure = (b % bpm) + 1;
      var isMeasureStart = beatInMeasure === 1;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      if (isMeasureStart) {
        ctx.strokeStyle = 'rgba(251,191,36,0.46)';
        ctx.lineWidth = 2.2;
      } else {
        ctx.strokeStyle = 'rgba(226,232,240,0.16)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([6, 8]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Sağ ve sol kenarda minik 1 / 2 vuruş işareti
      ctx.font = '800 13px "Nunito","Trebuchet MS",system-ui,sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isMeasureStart ? 'rgba(253,224,71,0.9)' : 'rgba(203,213,225,0.58)';
      ctx.textAlign = 'left';
      ctx.fillText(String(beatInMeasure), 10, y - 9);
      ctx.textAlign = 'right';
      ctx.fillText(String(beatInMeasure), width - 10, y - 9);
      ctx.restore();
    }
  }

  function drawHitLine(currentBeat, hitY, localRects, activeSet, pressedSet) {
    var beatFrac = currentBeat - Math.floor(currentBeat);
    var pulse = Math.pow(Math.max(0, 1 - beatFrac * 2.5), 2);

    // Altın ışıklı vuruş çizgisi
    ctx.save();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 10 + pulse * 14;
    ctx.strokeStyle = 'rgba(251,191,36,' + (0.68 + pulse * 0.3).toFixed(3) + ')';
    ctx.lineWidth = 3.5 + pulse * 2;
    ctx.beginPath();
    ctx.moveTo(0, hitY);
    ctx.lineTo(width, hitY);
    ctx.stroke();
    ctx.restore();

    // Her tuş için küçük hedef yuva
    Object.keys(localRects).forEach(function (keyId) {
      var r = localRects[keyId];
      if (keyId.indexOf('#') >= 0) return;
      var isSong = activeSet.has(keyId);
      var isPressed = pressedSet.has(keyId);
      var colors = getNotePalette(keyId);
      var slotW = Math.max(18, r.w - 14);
      var slotH = isSong ? 16 : 10;

      ctx.save();
      drawRoundedRect(ctx, r.cx - slotW / 2, hitY - slotH / 2, slotW, slotH, 8);
      if (isPressed) {
        ctx.fillStyle = colors.top;
        ctx.shadowColor = colors.glow;
        ctx.shadowBlur = 16;
      } else if (isSong) {
        ctx.fillStyle = 'rgba(254,243,199,0.22)';
        ctx.strokeStyle = colors.mid;
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(148,163,184,0.16)';
      }
      ctx.fill();
      ctx.restore();
    });
  }

  function drawCounters(st, localRects, hitY) {
    var counters = [];
    (st.autoPressedKeys || []).forEach(function (key) {
      var note = st.sustained[key], box = localRects[key];
      if (!box || !note || (note.beats !== 2 && note.beats !== 4)) return;
      var step = Math.min(25, Math.max(19, (box.w - 2) / note.beats), (height - hitY) * .425);
      var halfWidth = step * note.beats / 2 + 5;
      counters.push({ key:key, note:note, step:step, x:box.cx, w:halfWidth });
    });
    // Keep adjacent counts readable even if a child starts the next key early.
    if (!counters.length) return;
    counters.sort(function (a,b) { return a.x - b.x; });
    var edge = 1;
    counters.forEach(function (item) {
      item.x = Math.max(edge + item.w, item.x);
      edge = item.x + item.w;
    });
    edge = width - 1;
    for (var j = counters.length - 1; j >= 0; j--) {
      var item = counters[j];
      item.x = Math.min(edge - item.w, item.x);
      edge = item.x - item.w;
      drawBeatPearls(localRects[item.key], item.key, item.note, st.nowMs, hitY, item.step, item.x);
    }
  }

  function drawBeatPearls(r, key, note, now, hitY, step, cx) {
    var palette = getNotePalette(key);
    var beats = note.beats;
    var elapsed = Math.min(1, Math.max(0, 1 - (note.releaseAtMs - now) / note.durationMs));
    var beat = Math.min(beats - 1, Math.floor(elapsed * beats));
    var pulse = Math.pow(1 - (elapsed * beats - beat), 3);
    var cy = height - step * .78;
    var w = step * beats + 2;
    var h = step * 1.28;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(r.cx, hitY + 7);
    ctx.lineTo(cx, cy - h / 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = palette.top;
    ctx.stroke();
    drawRoundedRect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2);
    ctx.fillStyle = '#241c40';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = palette.top;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var i = 0; i < beats; i++) {
      var active = i === beat;
      var x = cx + (i - (beats - 1) / 2) * step;
      var y = cy - (active ? step * (.09 + pulse * .12) : 0);
      if (active || i < beat) {
        ctx.beginPath();
        ctx.arc(x, y, step * (active ? .51 : .40), 0, Math.PI * 2);
        ctx.fillStyle = active ? '#ffe07a' : palette.bot;
        ctx.fill();
        if (active) {
          ctx.strokeStyle = '#fff9dc';
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
      }
      ctx.font = '900 ' + Math.round(step * (active ? .85 : .71)) + 'px "Nunito",system-ui,sans-serif';
      ctx.fillStyle = active ? '#3c2442' : '#fff';
      ctx.fillText(String(i + 1), x, y + .7);
    }
    ctx.restore();
  }

  function drawNoteBlock(note, currentBeat, hitY, localRects) {
    var r = localRects[note.keyId];
    if (!r) return;

    var colors = getNotePalette(note.keyId);
    var blockW = Math.max(30, r.w - 10);
    var blockH = Math.max(24, Math.min(44, Math.max(32, r.w * 0.56), (hitY - 12) / visibleBeats - 8));
    var yHead = beatToY(note.startBeat, currentBeat, hitY);
    var isHalf = note.durationBeats > 1.01;
    var pxPerBeat = (hitY - 12) / visibleBeats;

    // Ekran dışı kontrolü
    var tailTopY = isHalf ? (yHead - note.durationBeats * pxPerBeat + blockH * 0.45) : (yHead - blockH / 2);
    var nextEdge = note.nextGap === undefined ? -Infinity : yHead - note.nextGap * pxPerBeat + blockH / 2 + 4;
    if (isHalf) tailTopY = Math.max(tailTopY, nextEdge);
    if (yHead - blockH / 2 > height + 40) return;
    if (tailTopY < -140 && yHead < -blockH) return;

    // Akan notanın arkasında parlak kuyruklu yıldız izi (comet trail)
    var cometBaseY = isHalf ? (tailTopY + 12) : (yHead - blockH * 0.35);
    var cometLen = Math.min(130, Math.max(70, pxPerBeat * 1.15), cometBaseY - nextEdge);
    if (yHead > -blockH * 0.5 && cometLen > 12) {
      var cometTopY = cometBaseY - cometLen;
      var cometW = blockW * 0.72;
      var seed = (typeof note.startBeat === 'number' ? note.startBeat : 1) * 3.17;

      ctx.save();
      var cometGrad = ctx.createLinearGradient(0, cometBaseY, 0, cometTopY);
      cometGrad.addColorStop(0, colors.trailA);
      cometGrad.addColorStop(0.38, colors.trailB);
      cometGrad.addColorStop(0.75, 'rgba(253,224,71,0.16)');
      cometGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cometGrad;
      ctx.beginPath();
      ctx.moveTo(r.cx - cometW * 0.5, cometBaseY);
      ctx.quadraticCurveTo(r.cx - cometW * 0.18, cometBaseY - cometLen * 0.55, r.cx, cometTopY);
      ctx.quadraticCurveTo(r.cx + cometW * 0.18, cometBaseY - cometLen * 0.55, r.cx + cometW * 0.5, cometBaseY);
      ctx.closePath();
      ctx.fill();

      // Kuyruğun ortasında parıldayan ince yıldız çizgisi
      var innerGrad = ctx.createLinearGradient(0, cometBaseY, 0, cometTopY + cometLen * 0.2);
      innerGrad.addColorStop(0, 'rgba(255,255,255,0.68)');
      innerGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = innerGrad;
      ctx.beginPath();
      ctx.moveTo(r.cx - cometW * 0.16, cometBaseY);
      ctx.lineTo(r.cx, cometTopY + cometLen * 0.18);
      ctx.lineTo(r.cx + cometW * 0.16, cometBaseY);
      ctx.closePath();
      ctx.fill();

      // İz boyunca yukarı kayan 4 minik sihirli kıvılcım
      for (var ti = 0; ti < 4; ti++) {
        var frac = ((timeElapsed * 1.45 + ti * 0.25 + seed * 0.1) % 1);
        var sy = cometBaseY - frac * cometLen * 0.88;
        var sx = r.cx + Math.sin(frac * Math.PI * 2.5 + seed + ti * 2.1) * (cometW * 0.34 * (1 - frac * 0.45));
        var sAlpha = (1 - frac) * 0.82;
        var sSize = (1 - frac * 0.5) * (ti % 2 === 0 ? 4.2 : 2.8);
        ctx.globalAlpha = sAlpha;
        if (ti % 2 === 0) {
          drawDiamond(ctx, sx, sy, sSize, ti === 0 ? '#fef08a' : '#ffffff', timeElapsed * 3 + ti);
        } else {
          ctx.fillStyle = colors.top;
          ctx.beginPath();
          ctx.arc(sx, sy, sSize, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // İkilik nota kuyruğu (yukarı doğru uzanan parlak, şeffaf süre kuyruğu)
    if (isHalf) {
      var tailW = Math.max(20, blockW * 0.62);
      var tailH = Math.max(22, yHead - tailTopY);
      ctx.save();
      drawRoundedRect(ctx, r.cx - tailW / 2, tailTopY, tailW, tailH, tailW / 2);
      var tGrad = ctx.createLinearGradient(0, tailTopY, 0, yHead);
      tGrad.addColorStop(0, 'rgba(255,255,255,0.10)');
      tGrad.addColorStop(1, colors.tail);
      ctx.fillStyle = tGrad;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = colors.top;
      ctx.stroke();

      // Kuyruk ortasından geçen ışıklı çizgi
      ctx.beginPath();
      ctx.moveTo(r.cx, tailTopY + 10);
      ctx.lineTo(r.cx, yHead - blockH * 0.45);
      ctx.strokeStyle = 'rgba(255,255,255,0.32)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // A pearl on each continuation beat keeps long notes easy to count.
    if (isHalf) {
      ctx.save();
      for (var k = 1; k < note.durationBeats; k++) {
        var dotY = yHead - k * pxPerBeat;
        if (dotY < -8 || dotY > hitY) continue;
        ctx.beginPath();
        ctx.arc(r.cx, dotY, Math.min(6, pxPerBeat * .15), 0, Math.PI * 2);
        ctx.fillStyle = colors.bot;
        ctx.fill();
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = '#fff8d9';
        ctx.stroke();
      }
      ctx.restore();
    }

    var beatsAway = note.startBeat - currentBeat;
    var anticipation = 0;
    if (beatsAway >= -0.05 && beatsAway <= 1.2) {
      var clampedAway = Math.max(0, beatsAway);
      anticipation = Math.pow(1 - (clampedAway / 1.2), 1.6);
    }

    if (anticipation > 0.02) {
      var glowPad = 4 + anticipation * 8;
      ctx.save();
      drawRoundedRect(
        ctx,
        r.cx - blockW / 2 - glowPad,
        yHead - blockH / 2 - glowPad,
        blockW + glowPad * 2,
        blockH + glowPad * 2,
        18
      );
      ctx.fillStyle = 'rgba(254,240,138,' + (anticipation * 0.24).toFixed(3) + ')';
      ctx.strokeStyle = 'rgba(253,224,71,' + (anticipation * 0.65).toFixed(3) + ')';
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Ana nota bloğu (yumuşak derinlik gölgesi + parlak gövde + cam yansıması)
    var bx0 = r.cx - blockW / 2;
    var by0 = yHead - blockH / 2;
    var blockRad = 15;

    ctx.save();
    drawRoundedRect(ctx, bx0, by0 + 4, blockW, blockH, blockRad);
    ctx.fillStyle = 'rgba(9,10,28,0.42)';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.shadowColor = anticipation > 0.35 ? '#fde047' : colors.glow;
    ctx.shadowBlur = 12 + anticipation * 14;
    drawRoundedRect(ctx, bx0, by0, blockW, blockH, blockRad);
    var grad = ctx.createLinearGradient(0, by0, 0, by0 + blockH);
    grad.addColorStop(0, colors.top);
    grad.addColorStop(0.52, colors.mid);
    grad.addColorStop(1, colors.bot);
    ctx.fillStyle = grad;
    ctx.fill();

    // Üstte parlak cam yansıması (specular highlight)
    ctx.save();
    drawRoundedRect(ctx, bx0 + 2, by0 + 2, blockW - 4, blockH - 4, blockRad - 2);
    ctx.clip();
    var specH = blockH * 0.44;
    var specGrad = ctx.createLinearGradient(0, by0 + 2, 0, by0 + 2 + specH);
    specGrad.addColorStop(0, 'rgba(255,255,255,' + (0.48 + anticipation * 0.16).toFixed(3) + ')');
    specGrad.addColorStop(1, 'rgba(255,255,255,0.03)');
    ctx.fillStyle = specGrad;
    ctx.fillRect(bx0 + 2, by0 + 2, blockW - 4, specH);

    // İnce alt iç parıltı
    var rimGrad = ctx.createLinearGradient(0, by0 + blockH - 8, 0, by0 + blockH);
    rimGrad.addColorStop(0, 'rgba(255,255,255,0)');
    rimGrad.addColorStop(1, 'rgba(255,255,255,0.18)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(bx0 + 4, by0 + blockH - 8, blockW - 8, 8);
    ctx.restore();

    drawRoundedRect(ctx, bx0, by0, blockW, blockH, blockRad);
    ctx.lineWidth = anticipation > 0.25 ? 2.8 : 2.3;
    ctx.strokeStyle = anticipation > 0.45 ? '#fef9c3' : colors.border;
    ctx.stroke();
    ctx.restore();

    // Nota adı (DO / RE / Mİ ...) — sarı blokta yüksek kontrastlı koyu kahve yazı
    ctx.save();
    ctx.font = '900 ' + Math.round(Math.min(24, blockH * .63, Math.max(14, blockW * 0.30))) + 'px "Nunito","Trebuchet MS",system-ui,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var textX = r.cx;
    var labelStr = note.label || NOTE_LABELS[note.keyId] || note.keyId;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = colors.labelStroke;
    ctx.strokeText(labelStr, textX, yHead + 1, blockW - 5);
    ctx.fillStyle = colors.labelColor;
    ctx.fillText(labelStr, textX, yHead + 1, blockW - 5);
    ctx.restore();

    // Orta DO (C4) için küçük altın taç ikonu
    if (note.keyId === 'C4' && blockW >= 60 && !isHalf) {
      drawCrownIcon(ctx, r.cx - blockW * 0.30, yHead - blockH * 0.50, 18);
    }

    // Sağ üst köşede yuvarlak parmak no rozeti (1 / 2)
    if (note.finger !== undefined && note.finger !== null && note.finger !== '') {
      var bx = r.cx + blockW * (blockW < 48 ? .27 : .36);
      var by = yHead - blockH * (blockW < 48 ? .59 : .41);
      ctx.save();
      ctx.beginPath();
      ctx.arc(bx, by, blockW < 60 || blockH < 29 ? 8 : 11, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = colors.bot;
      ctx.stroke();

      ctx.font = '900 ' + (blockW < 60 || blockH < 29 ? 11 : 15) + 'px "Nunito",system-ui,sans-serif';
      ctx.fillStyle = colors.bot;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(note.finger), bx, by + 0.5);
      ctx.restore();
    }
  }

  function updateAndDrawFreeBubbles(dt, pressedSet, localRects, hitY) {
    // Basılı tuşlardan yukarı doğru baloncuk ve ışık sütunu çıkar
    pressedSet.forEach(function (keyId) {
      var r = localRects[keyId];
      if (!r) return;
      var colors = getNotePalette(keyId);

      // Yumuşak ışık sütunu
      var beam = ctx.createLinearGradient(0, hitY, 0, hitY - height * 0.72);
      beam.addColorStop(0, colors.glow);
      beam.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = beam;
      ctx.fillRect(r.x + 2, hitY - height * 0.72, Math.max(8, r.w - 4), height * 0.72);

      var last = lastFreeSpawn[keyId] || 0;
      if (timeElapsed - last > 0.13) {
        lastFreeSpawn[keyId] = timeElapsed;
        var bKinds = ['star', 'heart', 'note', 'diamond'];
        var bColor = RAINBOW_PALETTE[Math.floor(Math.random() * RAINBOW_PALETTE.length)];
        bubbles.push({
          x: r.cx + (Math.random() - 0.5) * r.w * 0.45,
          y: hitY - 6,
          vy: -105 - Math.random() * 75,
          r: 13 + Math.random() * 10,
          kind: bKinds[Math.floor(Math.random() * bKinds.length)],
          color: bColor,
          stroke: '#ffffff',
          life: 1,
          wobble: Math.random() * Math.PI * 2,
          rot: (Math.random() - 0.5) * 0.6
        });
        if (bubbles.length > MAX_BUBBLES) {
          bubbles.shift();
        }
      }
    });

    for (var i = bubbles.length - 1; i >= 0; i--) {
      var b = bubbles[i];
      b.y += b.vy * dt;
      b.x += Math.sin(timeElapsed * 4.5 + b.wobble) * 22 * dt;
      b.life -= dt * 0.55;
      if (b.life <= 0 || b.y < -40) {
        bubbles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, b.life * 1.25);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.globalAlpha = Math.min(0.45, b.life * 0.52);
      ctx.fill();
      ctx.globalAlpha = Math.min(1, b.life * 1.15);
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = b.stroke;
      ctx.stroke();

      // Baloncuk içi parlak yansıma
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, b.r * 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Yazı yerine tatlı ikon
      var iconSize = b.r * 0.68;
      if (b.kind === 'heart') {
        drawHeart(ctx, b.x, b.y + 1, iconSize, '#ffffff', b.rot);
      } else if (b.kind === 'note') {
        drawMusicNoteIcon(ctx, b.x, b.y, iconSize * 0.95, '#ffffff', b.rot);
      } else if (b.kind === 'diamond') {
        drawDiamond(ctx, b.x, b.y, iconSize, '#ffffff', timeElapsed * 2 + b.wobble);
      } else {
        drawStar(ctx, b.x, b.y, iconSize, iconSize * 0.45, '#ffffff', timeElapsed * 2 + b.wobble);
      }
      ctx.restore();
    }
  }

  function updateAndDrawEffects(dt) {
    // Genişleyen çift / üçlü gökkuşağı & altın şok dalgası halkaları
    for (var ri = rings.length - 1; ri >= 0; ri--) {
      var ring = rings[ri];
      ring.r += ring.vr * dt;
      ring.life -= dt * ring.decay;
      if (ring.life <= 0) {
        rings.splice(ri, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, ring.life));
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = Math.max(1.2, (ring.lineW || 5) * ring.life);
      ctx.stroke();
      ctx.restore();
    }

    // Yıldız, kalp, parıltı elması ve yukarı uçan minik nota parçacıkları
    for (var pi = particles.length - 1; pi >= 0; pi--) {
      var p = particles[pi];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      p.rot += p.vrot * dt;
      p.life -= dt * p.decay;
      if (p.life <= 0) {
        particles.splice(pi, 1);
        continue;
      }
      var swayX = p.shape === 'note' ? Math.sin(timeElapsed * 7 + p.seed) * 1.4 : 0;
      var px = p.x + swayX;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.15));
      if (p.shape === 'star') {
        drawStar(ctx, px, p.y, p.size, p.size * 0.44, p.color, p.rot);
      } else if (p.shape === 'heart') {
        drawHeart(ctx, px, p.y, p.size * 0.92, p.color, p.rot * 0.4);
      } else if (p.shape === 'diamond') {
        drawDiamond(ctx, px, p.y, p.size * 0.9, p.color, p.rot * 0.6);
      } else if (p.shape === 'note') {
        drawMusicNoteIcon(ctx, px, p.y, p.size * 0.95, p.color, Math.sin(timeElapsed * 5 + p.seed) * 0.25);
      } else {
        ctx.beginPath();
        ctx.arc(px, p.y, p.size * 0.72, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      ctx.restore();
    }

    // Zıplayan dev parlayan 3D yıldız / taç rozetleri (yazısız!)
    for (var bi = badges.length - 1; bi >= 0; bi--) {
      var badge = badges[bi];
      badge.y += badge.vy * dt;
      badge.vy *= Math.pow(0.25, dt); // yukarı süzülüp yavaşça asılı kal
      badge.rot += badge.vrot * dt;
      badge.life -= dt * badge.decay;
      if (badge.life <= 0) {
        badges.splice(bi, 1);
        continue;
      }
      drawGlowingBadge(badge);
    }
  }

  function drawCountIn(countInText, progress, localRects, hitY) {
    if (!countInText) return;
    var count = (currentSong && currentSong.countInBeats) || 4;
    var current = Math.min(count - 1, Math.max(0, Number(countInText) - 1));
    var p = Math.max(0, Math.min(1, progress || 0));
    // Put the count on the roomier side, away from the first falling notes.
    var left = width, right = 0;
    for (var n = 0; n < songNotes.length; n++) {
      var note = songNotes[n];
      if (note.startBeat > visibleBeats) continue;
      var lane = localRects[note.keyId];
      if (!lane) continue;
      left = Math.min(left, lane.x);
      right = Math.max(right, lane.x + lane.w);
    }
    var onLeft = left >= width - right;
    var room = Math.max(left, width - right);
    var step = Math.min(72, Math.max(23, (room - 34) / count), hitY * .53);
    var cx = onLeft ? room * .54 : width - room * .54;
    var cy = hitY * .53;
    var startX = cx - step * (count - 1) * .5;
    var arc = Math.PI * 2;
    ctx.save();
    ctx.globalAlpha = current === count - 1 ? Math.min(1, (1 - p) * 6) : 1;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(startX, cy);
    ctx.lineTo(startX + step * (count - 1), cy);
    ctx.strokeStyle = '#d6b56d';
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var i = 0; i < count; i++) {
      var x = startX + i * step;
      var active = i === current;
      var radius = step * (active ? .46 + .08 * Math.pow(1 - p, 4) : .315);
      ctx.save();
      if (active) {
        ctx.shadowColor = 'rgba(255,183,69,.72)';
        ctx.shadowBlur = 18;
      }
      var face = ctx.createLinearGradient(0, cy - radius, 0, cy + radius);
      face.addColorStop(0, active ? '#fff9ce' : i < current ? '#785abd' : '#44376b');
      face.addColorStop(1, active ? '#ffba34' : '#241943');
      ctx.beginPath();
      ctx.arc(x, cy, radius, 0, arc);
      ctx.fillStyle = face;
      ctx.fill();
      ctx.lineWidth = active ? 3 : 1.8;
      ctx.strokeStyle = active ? '#fffde7' : i < current ? '#ffdb78' : '#aca3d3';
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.font = '900 ' + Math.round(radius * 1.32) + 'px "Nunito",system-ui,sans-serif';
      ctx.fillStyle = active ? '#38214c' : i < current ? '#ffdf85' : '#f6efff';
      ctx.fillText(String(i + 1), x, cy + radius * .05);
      if (active) {
        var angle = p * arc - Math.PI * .5;
        drawDiamond(ctx, x + radius * Math.cos(angle), cy + radius * Math.sin(angle), radius * .24, '#fff', 0);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  var Highway = {
    init: function (canvasEl, keyRectsGetter) {
      canvas = canvasEl;
      ctx = canvas ? canvas.getContext('2d') : null;
      getKeyRectsFn = keyRectsGetter || null;
      particles = [];
      rings = [];
      badges = [];
      bubbles = [];
      laneFlashes = [];
      prevPressedKeys = {};
      lastFreeSpawn = {};
      timeElapsed = 0;
      initStars();
      initMotes();
      Highway.resize();
    },

    setSong: function (song) {
      currentSong = song || null;
      normalizeNotes(currentSong);
    },

    resize: function () {
      if (!canvas || !ctx) return;
      var rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width || canvas.clientWidth || 800);
      height = Math.max(1, rect.height || canvas.clientHeight || 360);
      // Keep repeated keys separated when the stage is short.
      HIT_BOTTOM_OFFSET = Math.min(46, Math.max(40, height * 0.22));
      // Keep repeated notes separated while fitting five counts on a landscape tablet.
      var room = height - HIT_BOTTOM_OFFSET - 12;
      visibleBeats = Math.min(5.35, Math.max(1.5, room / (width >= 890 ? 44 : 47)));
      dpr = Math.min(2, global.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },

    spawnHitEffect: function (keyId, hand, qualityOrLabel) {
      if (!canvas) return;
      var localRects = getLocalRects();
      var r = localRects[keyId];
      var cx = r ? r.cx : width / 2;
      var cy = height - HIT_BOTTOM_OFFSET;
      var handKey = normalizeHand(hand);
      var colors = getNotePalette(keyId);
      var isGreat = qualityOrLabel === 'great' || qualityOrLabel === true;
      var isPlayOrListen = lastMode !== 'free';

      spawnLaneFlash(keyId, handKey, isGreat ? 1.15 : 0.95, isGreat);

      // Çift (great'te üçlü) genişleyen gökkuşağı / altın şok dalgası halkaları
      rings.push({
        x: cx,
        y: cy,
        r: 10,
        vr: isGreat ? 230 : 190,
        color: '#fef08a',
        lineW: isGreat ? 6.5 : 5,
        life: 1,
        decay: 1.8
      });
      rings.push({
        x: cx,
        y: cy,
        r: 16,
        vr: isGreat ? 175 : 145,
        color: colors.top,
        lineW: isGreat ? 5.5 : 4.2,
        life: 1,
        decay: 1.45
      });
      if (isGreat) {
        rings.push({
          x: cx,
          y: cy,
          r: 22,
          vr: 135,
          color: colors.ringAccent,
          lineW: 4.5,
          life: 1,
          decay: 1.25
        });
      }
      while (rings.length > MAX_RINGS) {
        rings.shift();
      }

      // Büyük renkli parçacık patlaması: yıldız, kalp, elmas ve yukarı uçan minik nota
      var palette = [
        colors.top,
        colors.mid,
        '#fde047',
        '#fbbf24',
        '#f472b6',
        '#22d3ee',
        '#ffffff'
      ];
      var shapes = ['star', 'heart', 'diamond', 'note', 'star', 'diamond', 'dot'];
      var count = isGreat ? 24 : 16;

      for (var i = 0; i < count; i++) {
        var shape = shapes[i % shapes.length];
        var angle = -Math.PI * (0.08 + Math.random() * 0.84);
        var baseSpeed = shape === 'note' ? (105 + Math.random() * 85) : (120 + Math.random() * 210);
        particles.push({
          x: cx + (Math.random() - 0.5) * 24,
          y: cy - Math.random() * 8,
          vx: Math.cos(angle) * baseSpeed,
          vy: Math.sin(angle) * baseSpeed - (shape === 'note' ? 45 : 28),
          gravity: shape === 'note' ? -30 : (shape === 'heart' ? 75 : 220),
          size: shape === 'star' ? (8 + Math.random() * 5.5)
            : shape === 'heart' ? (7 + Math.random() * 4.5)
            : shape === 'note' ? (8.5 + Math.random() * 4)
            : shape === 'diamond' ? (6.5 + Math.random() * 4.5)
            : (4 + Math.random() * 3),
          color: palette[Math.floor(Math.random() * palette.length)],
          shape: shape,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * (shape === 'star' ? 6.5 : 3.2),
          seed: Math.random() * 10,
          life: 1,
          decay: shape === 'note' ? (0.78 + Math.random() * 0.28) : (0.95 + Math.random() * 0.5)
        });
      }
      while (particles.length > MAX_PARTICLES) {
        particles.shift();
      }

      // Yazı yerine zıplayan dev parlayan 3D yıldız / taç rozeti
      if (isGreat || isPlayOrListen) {
        badges.push({
          x: cx,
          y: cy - (isGreat ? 44 : 34),
          vy: isGreat ? -78 : -58,
          size: isGreat ? 28 : 19,
          rot: (Math.random() - 0.5) * 0.35,
          vrot: (Math.random() - 0.5) * 0.65,
          accent: colors.mid,
          isGreat: isGreat,
          seed: Math.random() * Math.PI * 2,
          life: 1,
          decay: isGreat ? 1.05 : 1.35
        });
        while (badges.length > MAX_BADGES) {
          badges.shift();
        }
      }
    },

    render: function (dt, renderState) {
      if (!canvas || !ctx) return;
      var safeDt = (typeof dt === 'number' && dt > 0 && dt < 0.25) ? dt : 1 / 60;
      timeElapsed += safeDt;

      var st = renderState || {};
      var mode = st.mode || 'play';
      if (mode !== lastMode) {
        lastMode = mode;
        particles.length = 0;
        rings.length = 0;
        badges.length = 0;
        bubbles.length = 0;
        laneFlashes.length = 0;
        prevPressedKeys = {};
        lastFreeSpawn = {};
      }
      var currentBeat = typeof st.beat === 'number' ? st.beat : 0;
      var hitY = height - HIT_BOTTOM_OFFSET;
      var localRects = getLocalRects();
      var activeSet = mode === 'free' ? freeKeys : scoreKeys;
      var pressedSet = new Set(Array.isArray(st.pressedKeys) ? st.pressedKeys : []);
      (st.autoPressedKeys || []).forEach(function (key) { pressedSet.add(key); });
      var beatsPerMeasure = st.beatsPerMeasure || (currentSong && (currentSong.beatsPerMeasure || (currentSong.timeSig && currentSong.timeSig[0]))) || 2;

      // Yeni basılan tuşlar için yumuşak şerit flaşı
      var nextPressedMap = {};
      pressedSet.forEach(function (keyId) {
        nextPressedMap[keyId] = true;
        if (!prevPressedKeys[keyId]) {
          var pHand = songKeyHands[keyId] || ((keyId === 'B3' || keyId === 'A3' || keyId === 'G3' || keyId === 'F3') ? 'lh' : 'rh');
          spawnLaneFlash(keyId, pHand, 0.65);
        }
      });
      prevPressedKeys = nextPressedMap;

      drawBackground(hitY);
      updateAndDrawMotes(safeDt, hitY);
      drawLanes(localRects, activeSet);
      updateAndDrawLaneFlashes(safeDt, localRects, hitY);

      if (mode !== 'free') {
        drawBeatLines(currentBeat, hitY, beatsPerMeasure);
      }

      // Basılı tuşlardan yukarı hafif vuruş ışığı
      if (mode !== 'free') {
        pressedSet.forEach(function (keyId) {
          var r = localRects[keyId];
          if (!r) return;
          var pGrad = ctx.createLinearGradient(0, hitY, 0, hitY - 90);
          pGrad.addColorStop(0, getNotePalette(keyId).glow);
          pGrad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = pGrad;
          ctx.fillRect(r.x + 2, hitY - 90, Math.max(8, r.w - 4), 90);
        });
      }

      updateAndDrawEffects(safeDt);

      drawHitLine(currentBeat, hitY, localRects, activeSet, pressedSet);

      if (mode === 'free') {
        updateAndDrawFreeBubbles(safeDt, pressedSet, localRects, hitY);
      } else {
        // Draw distant notes first. Nothing should cover an approaching target.
        for (var i = songNotes.length - 1; i >= 0; i--) {
          var note = songNotes[i];
          if (st.hitMap && st.hitMap[note.id]) continue;
          if (note.startBeat - currentBeat > visibleBeats + 1) continue;
          drawNoteBlock(note, currentBeat, hitY, localRects);
        }
      }

      // A dedicated strip below the target keeps the next repeated pitch readable.
      if (mode !== 'free' && st.sustained && st.autoPressedKeys && st.autoPressedKeys.length) {
        drawCounters(st, localRects, hitY);
      }

      if (st.countInText) {
        drawCountIn(st.countInText, st.countInProgress, localRects, hitY);
      }
    }
  };

  global.FPO.Highway = Highway;
})(window);
