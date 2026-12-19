/* ==========================================================================
   Feza'nın Piyano Sahnesi — Canlı Büyük Dizek (SVG Grand Staff Renderer)
   window.FPO.Staff
   ES module yok — file:// uyumlu.
   ========================================================================== */
(function (global) {
  'use strict';

  var FPO = (global.FPO = global.FPO || {});

  var SVG_NS = 'http://www.w3.org/2000/svg';

  // Renk paleti (sıcak krem parşömen + el renkleri)
  var COLORS = {
    parchment: '#FFF8EC',
    parchmentEdge: '#F2DEC0',
    ink: '#3B2C20',
    staffLine: '#8D735A',
    barLine: '#6B523B',
    right: '#10B981',       // Sağ El — Sol Anahtarı (Yeşil)
    rightDark: '#047857',
    rightSoft: '#D1FAE5',
    left: '#8B5CF6',        // Sol El — Fa Anahtarı (Mor)
    leftDark: '#5B21B6',
    leftSoft: '#EDE9FE',
    gold: '#F59E0B',        // Orta DO / Vurgu / İmleç (Altın)
    goldDark: '#B45309',
    goldSoft: '#FEF3C7',
    playedInk: '#B8893A',
    mutedText: '#9A8268'
  };

  // Gökkuşağı nota renkleri (parşömen üzerinde yüksek okunaklılık)
  var NOTE_COLORS = {
    C: { main: '#EF4444', dark: '#B91C1C', text: '#DC2626', badgeFill: '#EF4444', badgeText: '#FFFFFF' }, // DO — Kırmızı/Mercan
    D: { main: '#F97316', dark: '#C2410C', text: '#EA580C', badgeFill: '#F97316', badgeText: '#FFFFFF' }, // RE — Turuncu
    E: { main: '#EAB308', dark: '#A16207', text: '#92400E', badgeFill: '#FACC15', badgeText: '#422006' }, // Mİ — Koyu altın/amber okunaklı
    F: { main: '#10B981', dark: '#047857', text: '#047857', badgeFill: '#10B981', badgeText: '#FFFFFF' }, // FA — Zümrüt Yeşili
    G: { main: '#0EA5E9', dark: '#0369A1', text: '#0369A1', badgeFill: '#0EA5E9', badgeText: '#FFFFFF' }, // SOL — Gökyüzü Mavisi
    A: { main: '#6366F1', dark: '#4338CA', text: '#4338CA', badgeFill: '#6366F1', badgeText: '#FFFFFF' }, // LA — Çivit Mavi-Mor
    B: { main: '#A855F7', dark: '#7E22CE', text: '#7E22CE', badgeFill: '#A855F7', badgeText: '#FFFFFF' }  // Sİ — Mor/Menekşe
  };

  function getNoteColorSet(note) {
    var letter = (note && note.letter) ? String(note.letter).toUpperCase() : 'C';
    var keyId = letter + (note && note.sharp ? '#' : '') + (note && note.octave !== undefined ? note.octave : 4);
    var fallback = NOTE_COLORS[letter] || NOTE_COLORS.C;
    if (FPO.Theory && typeof FPO.Theory.getNoteColor === 'function') {
      var tc = FPO.Theory.getNoteColor(keyId);
      if (tc && typeof tc === 'object') {
        var main = tc.main || tc.mid || tc.color || tc.fill || fallback.main;
        var dark = tc.dark || tc.bot || fallback.dark;
        return {
          main: main,
          dark: dark,
          text: letter === 'E' ? '#92400E' : dark,
          badgeFill: letter === 'E' ? '#FACC15' : main,
          badgeText: letter === 'E' ? '#422006' : '#FFFFFF'
        };
      }
      if (typeof tc === 'string' && tc) {
        return {
          main: tc,
          dark: letter === 'E' ? '#A16207' : fallback.dark,
          text: letter === 'E' ? '#92400E' : fallback.text,
          badgeFill: letter === 'E' ? '#FACC15' : tc,
          badgeText: letter === 'E' ? '#422006' : '#FFFFFF'
        };
      }
    }
    return fallback;
  }

  // Geometri sabitleri
  var VB_W = 920;
  var VB_H = 290;
  var LINE_GAP = 14;         // İki çizgi arası mesafe (yarı aralık = 7)
  var STEP_H = LINE_GAP / 2; // 1 diyatonik adım = 7 px
  var TREBLE_TOP = 52;       // F5 çizgisi (52, 66, 80, 94, 108)
  var TREBLE_BOT = TREBLE_TOP + 4 * LINE_GAP; // E4 = 108 (C4 = 122)
  var BASS_TOP = 166;        // A3 çizgisi (166, 180, 194, 208, 222)
  var BASS_BOT = BASS_TOP + 4 * LINE_GAP;     // G2 = 222 (C4 = 152)

  var STAFF_LEFT = 28;
  var STAFF_RIGHT = 896;
  var CONTENT_LEFT = 158;    // Clef + ölçü sayısı sonrası nota alanı başlangıcı
  var CONTENT_RIGHT = 882;
  var MEASURES_PER_WINDOW = 4;

  // Diyatonik harf indeksleri
  var LETTER_IDX = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
  var TR_NAMES = { C: 'DO', D: 'RE', E: 'Mİ', F: 'FA', G: 'SOL', A: 'LA', B: 'Sİ' };
  var MIDI_TO_INFO = [
    { l: 'C', sharp: false },
    { l: 'C', sharp: true },
    { l: 'D', sharp: false },
    { l: 'D', sharp: true },
    { l: 'E', sharp: false },
    { l: 'F', sharp: false },
    { l: 'F', sharp: true },
    { l: 'G', sharp: false },
    { l: 'G', sharp: true },
    { l: 'A', sharp: false },
    { l: 'A', sharp: true },
    { l: 'B', sharp: false }
  ];

  // Modül durumu
  var state = {
    container: null,
    svg: null,
    defs: null,
    bgLayer: null,
    cursorGroup: null,
    cursorBeam: null,
    cursorLine: null,
    cursorDot: null,
    contentLayer: null,
    overlayLayer: null,
    badgeText: null,
    song: null,
    parsedNotes: [],
    beatsPerMeasure: 2,
    timeSigNum: 2,
    timeSigDen: 4,
    totalMeasures: 4,
    windowStart: -1,
    lastSignature: '',
    lastBeat: -999,
    lastMode: ''
  };

  function el(tag, attrs, parent) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k) && attrs[k] !== undefined && attrs[k] !== null) {
          node.setAttribute(k, String(attrs[k]));
        }
      }
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function clearNode(node) {
    if (!node) return;
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function parseTimeSig(raw) {
    if (!raw) return { num: 2, den: 4 };
    if (typeof raw === 'string') {
      var parts = raw.split('/');
      var n = parseInt(parts[0], 10);
      var d = parseInt(parts[1], 10);
      if (!isNaN(n) && n > 0 && !isNaN(d) && d > 0) {
        return { num: n, den: d };
      }
    } else if (Array.isArray(raw) && raw.length >= 2) {
      return { num: Number(raw[0]) || 2, den: Number(raw[1]) || 4 };
    } else if (typeof raw === 'object') {
      return { num: Number(raw.num || raw.numerator || 2), den: Number(raw.den || raw.denominator || 4) };
    }
    return { num: 2, den: 4 };
  }

  function parsePitchName(name) {
    if (typeof name !== 'string') return null;
    var m = name.trim().match(/^([A-Ga-g])([#b]?)(-?\d)$/);
    if (!m) return null;
    var letter = m[1].toUpperCase();
    var acc = m[2];
    var octave = parseInt(m[3], 10);
    var baseSemitone = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[letter];
    var semi = baseSemitone + (acc === '#' ? 1 : acc === 'b' ? -1 : 0);
    var midi = (octave + 1) * 12 + semi;
    return {
      letter: letter,
      sharp: acc === '#',
      flat: acc === 'b',
      octave: octave,
      midi: midi,
      step: octave * 7 + LETTER_IDX[letter],
      trName: TR_NAMES[letter] + (acc === '#' ? '#' : acc === 'b' ? '♭' : '')
    };
  }

  function pitchFromMidi(midi) {
    var m = Math.round(Number(midi));
    if (isNaN(m)) m = 60;
    var octave = Math.floor(m / 12) - 1;
    var info = MIDI_TO_INFO[((m % 12) + 12) % 12];
    return {
      letter: info.l,
      sharp: info.sharp,
      flat: false,
      octave: octave,
      midi: m,
      step: octave * 7 + LETTER_IDX[info.l],
      trName: TR_NAMES[info.l] + (info.sharp ? '#' : '')
    };
  }

  function normalizeNote(raw, idx, beatsPerMeasure) {
    if (!raw || typeof raw !== 'object') return null;

    var p = null;
    if (typeof raw.midi === 'number') {
      p = pitchFromMidi(raw.midi);
    } else if (typeof raw.note === 'string') {
      p = parsePitchName(raw.note);
    } else if (typeof raw.pitch === 'string') {
      p = parsePitchName(raw.pitch);
    } else if (typeof raw.name === 'string') {
      p = parsePitchName(raw.name);
    } else if (typeof raw.key === 'string') {
      p = parsePitchName(raw.key);
    }
    if (!p) p = pitchFromMidi(60);

    var hand = raw.hand === 'lh' ? 'left' : raw.hand === 'rh' ? 'right' : raw.hand;
    var clef = raw.clef;

    if (!clef) {
      if (hand === 'left' || hand === 'L' || hand === 'sol') clef = 'bass';
      else if (hand === 'right' || hand === 'R' || hand === 'sag' || hand === 'sağ') clef = 'treble';
      else clef = p.midi < 60 ? 'bass' : 'treble';
    } else {
      clef = String(clef).toLowerCase();
      if (clef === 'fa' || clef === 'f' || clef === 'left') clef = 'bass';
      if (clef === 'sol' || clef === 'g' || clef === 'right') clef = 'treble';
    }

    if (!hand) {
      hand = clef === 'bass' ? 'left' : 'right';
    } else {
      var h = String(hand).toLowerCase();
      if (h === 'l' || h === 'sol' || h === 'left' || h === 'bass') hand = 'left';
      else if (h === 'r' || h === 'sag' || h === 'sağ' || h === 'right' || h === 'treble') hand = 'right';
    }

    var startBeat = raw.startBeat;
    if (startBeat === undefined) startBeat = raw.beat;
    if (startBeat === undefined) startBeat = raw.start;
    if (startBeat === undefined) startBeat = idx;
    startBeat = Number(startBeat) || 0;

    var duration = Number(raw.duration || raw.durationBeats || raw.dur);
    if (!duration || duration <= 0) duration = 1;

    var label = raw.trName || raw.solfege || raw.label || p.trName;
    // Kısa "B3"/"C4" gibi teknik ad geldiyse Türkçeye çevir
    if (/^[A-Ga-g][#b]?-?\d$/.test(String(label))) {
      label = p.trName;
    }

    var id = raw.id !== undefined && raw.id !== null ? String(raw.id) : 'note_' + idx;
    var measure = raw.measure !== undefined ? Number(raw.measure) : Math.floor(startBeat / beatsPerMeasure);

    return {
      id: id,
      midi: p.midi,
      step: p.step,
      letter: p.letter,
      octave: p.octave,
      sharp: p.sharp,
      flat: p.flat,
      isMiddleC: p.midi === 60 || (p.letter === 'C' && p.octave === 4),
      clef: clef,
      hand: hand,
      key: raw.key || raw.note,
      startBeat: startBeat,
      duration: duration,
      finger: raw.finger !== undefined && raw.finger !== null ? String(raw.finger) : '',
      label: String(label).toUpperCase(),
      measure: measure
    };
  }

  function stepToY(step, clef) {
    if (clef === 'bass') {
      // A3 (step 26) is BASS_TOP
      return BASS_TOP - (step - 26) * STEP_H;
    }
    // E4 (step 30) is TREBLE_BOT
    return TREBLE_BOT - (step - 30) * STEP_H;
  }

  function toIdSet(val) {
    var out = {};
    if (val === undefined || val === null || val === '') return out;
    if (val instanceof Set) {
      val.forEach(function (item) {
        out[String(item)] = true;
      });
    } else if (Array.isArray(val)) {
      for (var i = 0; i < val.length; i++) {
        out[String(val[i])] = true;
      }
    } else {
      out[String(val)] = true;
    }
    return out;
  }

  function setKeysSorted(obj) {
    return Object.keys(obj).sort().join(',');
  }

  function buildDefs(defs) {
    // Arka plan parşömen gradyanı
    var bgGrad = el('linearGradient', { id: 'fpo-parchment-bg', x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#FFFDF7' }, bgGrad);
    el('stop', { offset: '50%', 'stop-color': '#FFF8EC' }, bgGrad);
    el('stop', { offset: '100%', 'stop-color': '#FDF1DD' }, bgGrad);

    // Altın imleç ışık sütunu gradyanı
    var cursorGrad = el('linearGradient', { id: 'fpo-cursor-beam', x1: '0', y1: '0', x2: '1', y2: '0' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#F59E0B', 'stop-opacity': '0' }, cursorGrad);
    el('stop', { offset: '35%', 'stop-color': '#FCD34D', 'stop-opacity': '0.28' }, cursorGrad);
    el('stop', { offset: '50%', 'stop-color': '#F59E0B', 'stop-opacity': '0.42' }, cursorGrad);
    el('stop', { offset: '65%', 'stop-color': '#FCD34D', 'stop-opacity': '0.28' }, cursorGrad);
    el('stop', { offset: '100%', 'stop-color': '#F59E0B', 'stop-opacity': '0' }, cursorGrad);

    // Yeşil parlama filtresi (Sağ El)
    var glowR = el('filter', { id: 'fpo-glow-right', x: '-60%', y: '-60%', width: '220%', height: '220%' }, defs);
    el('feDropShadow', { dx: '0', dy: '0', stdDeviation: '4.5', 'flood-color': '#10B981', 'flood-opacity': '0.85' }, glowR);

    // Mor parlama filtresi (Sol El)
    var glowL = el('filter', { id: 'fpo-glow-left', x: '-60%', y: '-60%', width: '220%', height: '220%' }, defs);
    el('feDropShadow', { dx: '0', dy: '0', stdDeviation: '4.5', 'flood-color': '#8B5CF6', 'flood-opacity': '0.85' }, glowL);

    // Altın parlama filtresi (Orta DO)
    var glowG = el('filter', { id: 'fpo-glow-gold', x: '-60%', y: '-60%', width: '220%', height: '220%' }, defs);
    el('feDropShadow', { dx: '0', dy: '0', stdDeviation: '5', 'flood-color': '#F59E0B', 'flood-opacity': '0.9' }, glowG);

    // Gökkuşağı nota parlama filtreleri
    ['C', 'D', 'E', 'F', 'G', 'A', 'B'].forEach(function (ltr) {
      var nc = NOTE_COLORS[ltr];
      var flt = el('filter', { id: 'fpo-glow-' + ltr, x: '-60%', y: '-60%', width: '220%', height: '220%' }, defs);
      el('feDropShadow', { dx: '0', dy: '0', stdDeviation: '4.5', 'flood-color': nc.main, 'flood-opacity': '0.88' }, flt);
    });

    // Yumuşak kart gölgesi
    var badgeShadow = el('filter', { id: 'fpo-soft-shadow', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
    el('feDropShadow', { dx: '0', dy: '1.5', stdDeviation: '1.5', 'flood-color': '#5B4028', 'flood-opacity': '0.18' }, badgeShadow);
  }

  function drawBrace(parent, x, yTop, yBot) {
    var mid = (yTop + yBot) / 2;
    var h = yBot - yTop;
    var d =
      'M ' + (x + 12) + ' ' + yTop +
      ' C ' + (x - 4) + ' ' + (yTop + h * 0.04) + ', ' + (x + 8) + ' ' + (mid - h * 0.14) + ', ' + (x - 8) + ' ' + mid +
      ' C ' + (x + 8) + ' ' + (mid + h * 0.14) + ', ' + (x - 4) + ' ' + (yBot - h * 0.04) + ', ' + (x + 12) + ' ' + yBot +
      ' C ' + (x + 2) + ' ' + (yBot - h * 0.05) + ', ' + (x + 14) + ' ' + (mid + h * 0.12) + ', ' + (x - 1) + ' ' + mid +
      ' C ' + (x + 14) + ' ' + (mid - h * 0.12) + ', ' + (x + 2) + ' ' + (yTop + h * 0.05) + ', ' + (x + 12) + ' ' + yTop +
      ' Z';
    el('path', {
      d: d,
      fill: '#5B4028',
      'fill-opacity': '0.88'
    }, parent);
  }

  function drawTrebleClef(parent, x, yTop) {
    var g = el('g', { transform: 'translate(' + x + ',' + (yTop - 12) + ') scale(0.92)' }, parent);
    // Yumuşak yeşil arka aura
    el('ellipse', {
      cx: '20', cy: '44', rx: '22', ry: '34',
      fill: COLORS.right,
      'fill-opacity': '0.09'
    }, g);
    // Zarif stilize Sol Anahtarı (G clef)
    el('path', {
      d:
        'M 23 79 ' +
        'C 18 88, 7 86, 8 76 ' +
        'C 9 69, 18 68, 20 75 ' +
        'C 21 80, 15 84, 11 81 ' +
        'M 23 79 ' +
        'C 25 60, 26 30, 24 10 ' +
        'C 23 1, 16 -2, 13 6 ' +
        'C 10 14, 15 26, 26 33 ' +
        'C 37 40, 39 56, 27 62 ' +
        'C 16 68, 5 60, 6 47 ' +
        'C 7 34, 21 26, 30 30 ' +
        'C 37 33, 38 45, 31 50 ' +
        'C 24 55, 16 51, 17 44 ' +
        'C 18 39, 24 38, 26 42',
      fill: 'none',
      stroke: COLORS.rightDark,
      'stroke-width': '4.4',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }, g);
    // Sol çizgisi (G4) üzerinde küçük yeşil vurgu noktası
    el('circle', {
      cx: '21.5', cy: '44', r: '3.2',
      fill: COLORS.right
    }, g);
  }

  function drawBassClef(parent, x, yTop) {
    var g = el('g', { transform: 'translate(' + x + ',' + yTop + ') scale(0.95)' }, parent);
    // Yumuşak mor arka aura
    el('ellipse', {
      cx: '20', cy: '22', rx: '22', ry: '25',
      fill: COLORS.left,
      'fill-opacity': '0.09'
    }, g);
    // Stilize Fa Anahtarı (F clef)
    el('circle', { cx: '11', cy: '14', r: '5.5', fill: COLORS.leftDark }, g);
    el('path', {
      d:
        'M 9 14 ' +
        'C 9 2, 27 -2, 29 14 ' +
        'C 31 28, 17 40, 6 44',
      fill: 'none',
      stroke: COLORS.leftDark,
      'stroke-width': '4.8',
      'stroke-linecap': 'round'
    }, g);
    // F3 çizgisini saran iki nokta
    el('circle', { cx: '36', cy: '8', r: '3.3', fill: COLORS.left }, g);
    el('circle', { cx: '36', cy: '21', r: '3.3', fill: COLORS.left }, g);
  }

  function drawTimeSig(parent, x, num, den) {
    // Üst dizek (Sol)
    if (compactClef !== 'bass') drawSingleTimeSig(parent, x, TREBLE_TOP, num, den, COLORS.ink);
    // Alt dizek (Fa)
    if (compactClef !== 'treble') drawSingleTimeSig(parent, x, BASS_TOP, num, den, COLORS.ink);
  }

  function drawSingleTimeSig(parent, x, yTop, num, den, color) {
    var attrs = {
      x: x,
      'text-anchor': 'middle',
      'font-family': 'Georgia, "Times New Roman", serif',
      'font-weight': 'bold',
      'font-size': '26',
      fill: color
    };
    var t1 = el('text', attrs, parent);
    t1.setAttribute('y', String(yTop + 25));
    t1.textContent = String(num);
    var t2 = el('text', attrs, parent);
    t2.setAttribute('y', String(yTop + 53));
    t2.textContent = String(den);
  }

  function drawStaticBackground() {
    var bg = state.bgLayer;
    clearNode(bg);

    // Parşömen kart zemini
    el('rect', {
      x: '4', y: '4', width: VB_W - 8, height: VB_H - 8,
      rx: '20', ry: '20',
      fill: 'url(#fpo-parchment-bg)',
      stroke: COLORS.parchmentEdge,
      'stroke-width': '2.5'
    }, bg);

    // İnce iç dekoratif kenarlık
    el('rect', {
      x: '11', y: '11', width: VB_W - 22, height: VB_H - 22,
      rx: '14', ry: '14',
      fill: 'none',
      stroke: '#EBD3AF',
      'stroke-width': '1',
      'stroke-dasharray': '4 4',
      'stroke-opacity': '0.55'
    }, bg);

    // SVG viewBox uses 'meet', so letterboxing may expose shapes outside the
    // viewBox. Omit unused staves instead of relying on viewport clipping.
    function drawLines(top, tint) {
      el('rect', {
        x: STAFF_LEFT + 18, y: top - 8, width: STAFF_RIGHT - STAFF_LEFT - 18,
        height: LINE_GAP * 4 + 16, rx: '8', fill: tint, 'fill-opacity': '0.03'
      }, bg);
      for (var i = 0; i < 5; i++) {
        var y = top + i * LINE_GAP;
        el('line', {
          x1: STAFF_LEFT + 18, y1: y, x2: STAFF_RIGHT, y2: y,
          stroke: COLORS.staffLine, 'stroke-width': '1.6'
        }, bg);
      }
    }
    if (compactClef !== 'bass') drawLines(TREBLE_TOP, COLORS.right);
    if (compactClef !== 'treble') drawLines(BASS_TOP, COLORS.left);

    // Sol taraftaki birleşik büyük çizgi
    el('line', {
      x1: STAFF_LEFT + 18, y1: compactClef === 'bass' ? BASS_TOP : TREBLE_TOP, x2: STAFF_LEFT + 18, y2: compactClef === 'treble' ? TREBLE_BOT : BASS_BOT,
      stroke: COLORS.barLine, 'stroke-width': '3'
    }, bg);

    // Süslü akolad (brace)
    if (!compactClef) drawBrace(bg, STAFF_LEFT + 4, TREBLE_TOP, BASS_BOT);

    // Sol ve Fa anahtarları
    if (compactClef !== 'bass') drawTrebleClef(bg, STAFF_LEFT + 28, TREBLE_TOP);
    if (compactClef !== 'treble') drawBassClef(bg, STAFF_LEFT + 28, BASS_TOP);

    // Ölçü sayısı (ör. 2/4)
    drawTimeSig(bg, STAFF_LEFT + 96, state.timeSigNum, state.timeSigDen);

    // Küçük el etiketleri (Sağ / Sol) — anahtarla çakışmasın diye sağa ve dışa hizalı
    var rLabel = el('text', {
      x: STAFF_LEFT + 12, y: TREBLE_TOP - 20,
      'font-family': 'Nunito, system-ui, -apple-system, sans-serif',
      'font-size': '16',
      'font-weight': '800',
      fill: COLORS.rightDark,
      'letter-spacing': '0.45'
    }, bg);
    rLabel.textContent = compactClef === 'bass' ? '' : 'SAĞ EL';

    var lLabel = el('text', {
      x: STAFF_LEFT + 12, y: BASS_BOT + 28,
      'font-family': 'Nunito, system-ui, -apple-system, sans-serif',
      'font-size': '16',
      'font-weight': '800',
      fill: COLORS.leftDark,
      'letter-spacing': '0.35'
    }, bg);
    lLabel.textContent = compactClef === 'treble' ? '' : 'SOL EL';

    // Orta DO kılavuz ince kesikli çizgisi (çok hafif)
    el('line', {
      x1: CONTENT_LEFT - 12, y1: (TREBLE_BOT + BASS_TOP) / 2,
      x2: STAFF_RIGHT, y2: (TREBLE_BOT + BASS_TOP) / 2,
      stroke: COLORS.gold,
      'stroke-width': '1',
      'stroke-dasharray': '3 6',
      'stroke-opacity': '0.25'
    }, bg);

    // Sağ üst köşe küçük bilgi rozeti (Ölçü Aralığı / Mod)
    var badgeGroup = el('g', { transform: 'translate(34,125)' }, bg);
    el('rect', {
      x: '0', y: '0', width: '115', height: '24', rx: '12',
      fill: '#FFF1D6', stroke: '#E7C893', 'stroke-width': '1.2'
    }, badgeGroup);
    state.badgeText = el('text', {
      x: '57.5', y: '16.5',
      'text-anchor': 'middle',
      'font-family': 'Nunito, system-ui, -apple-system, sans-serif',
      'font-size': '13',
      'font-weight': '700',
      fill: '#7A5424'
    }, badgeGroup);
    state.badgeText.textContent = 'Ölçü 1 – 4';
  }

  function drawLedgerLines(parent, x, step, clef, color, isMiddleC) {
    var lineW = isMiddleC ? 32 : 28;
    var strokeColor = isMiddleC ? COLORS.goldDark : color;
    var strokeW = isMiddleC ? 2.4 : 1.9;

    if (clef === 'treble') {
      if (step <= 28) {
        for (var s = 28; s >= step; s -= 2) {
          var ly = stepToY(s, 'treble') - stepToY(step, 'treble');
          el('line', {
            x1: x - lineW / 2, y1: ly, x2: x + lineW / 2, y2: ly,
            stroke: strokeColor, 'stroke-width': strokeW, 'stroke-linecap': 'round'
          }, parent);
        }
      } else if (step >= 40) {
        for (var s2 = 40; s2 <= step; s2 += 2) {
          var ly2 = stepToY(s2, 'treble') - stepToY(step, 'treble');
          el('line', {
            x1: x - lineW / 2, y1: ly2, x2: x + lineW / 2, y2: ly2,
            stroke: strokeColor, 'stroke-width': strokeW, 'stroke-linecap': 'round'
          }, parent);
        }
      }
    } else {
      if (step >= 28) {
        for (var sb = 28; sb <= step; sb += 2) {
          var lyb = stepToY(sb, 'bass') - stepToY(step, 'bass');
          el('line', {
            x1: x - lineW / 2, y1: lyb, x2: x + lineW / 2, y2: lyb,
            stroke: strokeColor, 'stroke-width': strokeW, 'stroke-linecap': 'round'
          }, parent);
        }
      } else if (step <= 16) {
        for (var sb2 = 16; sb2 >= step; sb2 -= 2) {
          var lyb2 = stepToY(sb2, 'bass') - stepToY(step, 'bass');
          el('line', {
            x1: x - lineW / 2, y1: lyb2, x2: x + lineW / 2, y2: lyb2,
            stroke: strokeColor, 'stroke-width': strokeW, 'stroke-linecap': 'round'
          }, parent);
        }
      }
    }
  }

  function drawMiniCrown(parent, cx, cy) {
    // Küçük altın taç (Orta DO simgesi)
    var g = el('g', { transform: 'translate(' + (cx - 7) + ',' + (cy - 6) + ')' }, parent);
    el('path', {
      d: 'M 1 8 L 2 2 L 5 5 L 7 0 L 9 5 L 12 2 L 13 8 Z',
      fill: COLORS.gold,
      stroke: COLORS.goldDark,
      'stroke-width': '0.9',
      'stroke-linejoin': 'round'
    }, g);
  }

  function drawNoteItem(parent, note, x, status) {
    // status: 'idle' | 'played' | 'active' | 'cue' | 'free'
    var y = stepToY(note.step, note.clef);
    var isEmphasized = status === 'active' || status === 'cue' || status === 'free';
    var isPlayed = status === 'played';
    var notePalette = getNoteColorSet(note);
    var letterKey = NOTE_COLORS[note.letter] ? note.letter : 'C';

    var baseColor = letterKey === 'E' ? notePalette.dark : notePalette.main;
    var brightColor = notePalette.main;
    var accentFill = note.isMiddleC ? notePalette.main : brightColor;

    var headColor = isPlayed
      ? COLORS.playedInk
      : (isEmphasized ? (letterKey === 'E' ? notePalette.dark : notePalette.main) : baseColor);

    var g = el('g', {
      transform: 'translate(' + x + ',' + y + ')' + (isEmphasized ? ' scale(1.13)' : ''),
      'data-status': status, 'data-note-id': note.id
    }, parent);

    // Arka plan yumuşak parlama halkası (aktif / bekleyen notada)
    if (isEmphasized) {
      el('circle', {
        cx: '0', cy: '0', r: status === 'cue' ? '18' : '15',
        fill: accentFill,
        'fill-opacity': status === 'cue' ? '0.24' : '0.18',
        stroke: note.isMiddleC ? COLORS.gold : accentFill,
        'stroke-width': status === 'cue' ? '2.2' : '1.4',
        'stroke-dasharray': status === 'cue' ? '4 3' : 'none'
      }, g);
    }

    // Ek çizgiler (Orta DO dahil)
    drawLedgerLines(g, 0, note.step, note.clef, headColor, note.isMiddleC);

    // Diyez / bemol işareti
    if (note.sharp || note.flat) {
      var acc = el('text', {
        x: '-23', y: '6',
        'text-anchor': 'middle',
        'font-family': 'Georgia, serif',
        'font-size': '20',
        'font-weight': 'bold',
        fill: headColor
      }, g);
      acc.textContent = note.sharp ? '♯' : '♭';
    }

    // Nota başı (duration: 1 dolu oval, 2 içi boş oval, 4 sapsız geniş oval) — 5 yaş için büyük ve okunaklı
    var isWhole = note.duration >= 4;
    var isHalf = note.duration >= 2 && note.duration < 4;
    var rx = isWhole ? 12.2 : 10.6;
    var ry = isWhole ? 8.0 : 7.6;

    var headAttrs = {
      cx: '0', cy: '0', rx: rx, ry: ry,
      transform: isWhole ? 'rotate(-5)' : 'rotate(-18)',
      fill: (isHalf || isWhole) ? COLORS.parchment : headColor,
      stroke: headColor,
      'stroke-width': (isHalf || isWhole) ? '3.4' : '1.8'
    };
    if (isEmphasized) {
      headAttrs.filter = 'url(#fpo-glow-' + letterKey + ')';
    }
    el('ellipse', headAttrs, g);

    // Orta DO üzerinde minik altın nokta/taç vurgusu
    if (note.isMiddleC) {
      if (note.clef === 'treble') {
        drawMiniCrown(g, -1, -13);
      } else {
        drawMiniCrown(g, -1, 13);
      }
    }

    // Nota sapı (birlik notada sap yok)
    var stemUp = note.clef === 'treble' ? (note.step < 34) : (note.step < 22);
    if (!isWhole) {
      var stemLen = 38;
      var sx = stemUp ? (rx - 1.4) : -(rx - 1.4);
      var sy1 = stemUp ? -1 : 1;
      var sy2 = stemUp ? -stemLen : stemLen;
      el('line', {
        x1: sx, y1: sy1, x2: sx, y2: sy2,
        stroke: headColor,
        'stroke-width': '2.8',
        'stroke-linecap': 'round'
      }, g);
      if (note.duration < 1) {
        el('path', {
          d: 'M' + sx + ' ' + sy2 + (stemUp ? ' q18 11 10 24 q2 -10 -10 -14 Z' : ' q18 -11 10 -24 q2 10 -10 14 Z'),
          fill: headColor
        }, g);
      }
    }
    if (note.duration === 1.5 || note.duration === 3) {
      el('circle', {cx: 17, cy: note.step % 2 ? 0 : -STEP_H, r: 2.7, fill: headColor}, g);
    }

    // Parmak numarası rozeti + nota adı (büyük, çakışmasız, parşömen hale destekli)
    var labelY, badgeY;
    if (note.clef === 'treble') {
      if (note.isMiddleC) {
        badgeY = -30;
        labelY = -48;
      } else {
        labelY = stemUp ? -48 : 30;
        badgeY = stemUp ? -30 : 48;
      }
    } else {
      if (note.isMiddleC) {
        badgeY = 30;
        labelY = 49;
      } else {
        labelY = stemUp ? 30 : 52;
        badgeY = stemUp ? 48 : 32;
      }
    }

    if (note.finger) labelY += labelY < 0 ? -2 : 6;

    // Daha temiz yerleşim: Sol anahtarında üstte, Fa anahtarında altta hizalı
    var textColor = isPlayed ? COLORS.playedInk : notePalette.text;

    if (note.finger) {
      var badgeFill = isPlayed ? '#D4B483' : notePalette.badgeFill;
      var badgeTextColor = isPlayed ? '#FFFFFF' : notePalette.badgeText;
      var bgC = el('circle', {
        cx: '0', cy: badgeY, r: '11.35',
        fill: badgeFill,
        stroke: '#FFFDF7',
        'stroke-width': '1.8'
      }, g);
      if (isEmphasized) bgC.setAttribute('r', '11.5');

      var fTxt = el('text', {
        x: '0', y: badgeY + 5.2,
        'text-anchor': 'middle',
        'font-family': 'Nunito, system-ui, -apple-system, sans-serif',
        'font-size': '15',
        'font-weight': '900',
        fill: badgeTextColor
      }, g);
      fTxt.textContent = note.finger;
    }

    var nameTxt = el('text', {
      x: '0', y: labelY,
      'text-anchor': 'middle',
      'font-family': 'Nunito, system-ui, -apple-system, sans-serif',
      'font-size': note.label.length >= 3 ? '16' : '18',
      'font-weight': '900',
      fill: textColor,
      stroke: COLORS.parchment,
      'stroke-width': '4.5',
      'stroke-linejoin': 'round',
      'paint-order': 'stroke',
      'letter-spacing': '0.3'
    }, g);
    nameTxt.textContent = note.label;
  }

  function beatToX(beat, windowStartMeasure) {
    var totalW = CONTENT_RIGHT - CONTENT_LEFT;
    var measureW = totalW / MEASURES_PER_WINDOW;
    var windowStartBeat = windowStartMeasure * state.beatsPerMeasure;
    var localBeat = beat - windowStartBeat;
    // Centre each beat in its slot so the cursor moves at constant speed
    // across bar lines and repeated SOL labels don't collide.
    var beatWidth = measureW / state.beatsPerMeasure;
    return CONTENT_LEFT + (localBeat + 0.5) * beatWidth;
  }

  function drawMeasureGrid(parent, windowStartMeasure) {
    var totalW = CONTENT_RIGHT - CONTENT_LEFT;
    var measureW = totalW / MEASURES_PER_WINDOW;

    for (var m = 0; m < MEASURES_PER_WINDOW; m++) {
      var absMeasure = windowStartMeasure + m;
      if (absMeasure >= state.totalMeasures) break;
      var xStart = CONTENT_LEFT + m * measureW;
      var xEnd = xStart + measureW;

      // Hafif ölçü numarası
      var mNum = el('text', {
        x: xStart + 1, y: TREBLE_TOP - 20,
        'font-family': 'Nunito, system-ui, -apple-system, sans-serif',
        'font-size': '10.5',
        'font-weight': '700',
        fill: COLORS.mutedText
      }, parent);
      mNum.textContent = String(absMeasure + 1);

      // Hafif vuruş noktaları (1, 2, ...)
      for (var b = 0; b < state.beatsPerMeasure; b++) {
        var bx = beatToX((absMeasure * state.beatsPerMeasure) + b, windowStartMeasure);
        var bTxt = el('text', {
          x: bx, y: BASS_BOT + 22,
          'text-anchor': 'middle',
          'font-family': 'Nunito, system-ui, -apple-system, sans-serif',
          'font-size': '10.5',
          'font-weight': '600',
          fill: b === 0 ? '#A17C4C' : '#BCA489'
        }, parent);
        bTxt.textContent = String(b + 1);
      }

      // Ölçü çizgisi (barline)
      var isSongEnd = absMeasure + 1 >= state.totalMeasures && state.parsedNotes.length > 0;
      if (isSongEnd) {
        // Bitiş çift çizgisi
        el('line', {
          x1: xEnd - 6, y1: compactClef === 'bass' ? BASS_TOP : TREBLE_TOP, x2: xEnd - 6, y2: compactClef === 'treble' ? TREBLE_BOT : BASS_BOT,
          stroke: COLORS.barLine, 'stroke-width': '1.6'
        }, parent);
        el('line', {
          x1: xEnd, y1: compactClef === 'bass' ? BASS_TOP : TREBLE_TOP, x2: xEnd, y2: compactClef === 'treble' ? TREBLE_BOT : BASS_BOT,
          stroke: COLORS.barLine, 'stroke-width': '4'
        }, parent);
      } else {
        el('line', {
          x1: xEnd, y1: compactClef === 'bass' ? BASS_TOP : TREBLE_TOP, x2: xEnd, y2: compactClef === 'treble' ? TREBLE_BOT : BASS_BOT,
          stroke: COLORS.barLine, 'stroke-width': '1.6', 'stroke-opacity': '0.78'
        }, parent);
      }
    }
  }

  function updateCursorPosition(beat, windowStartMeasure, visible) {
    if (!state.cursorGroup) return;
    if (!visible) {
      state.cursorGroup.setAttribute('opacity', '0');
      return;
    }
    var windowStartBeat = windowStartMeasure * state.beatsPerMeasure;
    var windowEndBeat = (windowStartMeasure + MEASURES_PER_WINDOW) * state.beatsPerMeasure;
    var clamped = Math.max(windowStartBeat - 0.15, Math.min(windowEndBeat - 0.05, beat));
    var visibleBars = Math.min(state.totalMeasures - windowStartMeasure, MEASURES_PER_WINDOW);
    var endX = CONTENT_LEFT + (CONTENT_RIGHT - CONTENT_LEFT) * visibleBars / MEASURES_PER_WINDOW;
    var cx = Math.min(endX, beatToX(clamped, windowStartMeasure));
    state.cursorGroup.setAttribute('opacity', '1');
    state.cursorGroup.setAttribute('transform', 'translate(' + cx.toFixed(1) + ',0)');
  }

  function renderFreeMode(list, highlights) {
    clearNode(state.contentLayer);
    clearNode(state.overlayLayer);
    updateCursorPosition(0, 0, false);

    if (state.badgeText) {
      state.badgeText.textContent = 'Serbest Çalım';
    }

    if (list.length === 0) {
      var hint = el('text', {
        x: (CONTENT_LEFT + CONTENT_RIGHT) / 2,
        y: (TREBLE_BOT + BASS_TOP) / 2 + 5,
        'text-anchor': 'middle',
        'font-family': 'Nunito, system-ui, -apple-system, sans-serif',
        'font-size': '16',
        'font-weight': '700',
        fill: '#B09270'
      }, state.contentLayer);
      hint.textContent = 'Bir tuşa bas, notasını büyük dizekte gör!';
      return;
    }

    // Stable slots help children follow the same phrase as it plays back.
    var spacing = (CONTENT_RIGHT - CONTENT_LEFT) / (2 * MEASURES_PER_WINDOW);
    for (var i = 0; i < list.length; i++) {
      var n = normalizeNote({key: list[i], duration: 1}, i, 4);
      if (!n) continue;
      var x = CONTENT_LEFT + spacing * (i + .5);
      drawNoteItem(state.contentLayer, n, x, highlights[i] ? 'active' : 'idle');
      if (highlights[i]) {
        el('rect', {x:x - 17, y:BASS_BOT + 19, width:34, height:6, rx:3, fill:COLORS.gold}, state.overlayLayer);
      }
    }
  }

  function renderSongWindow(windowStartMeasure, activeSet, cueSet, beat, playedSet) {
    clearNode(state.contentLayer);
    clearNode(state.overlayLayer);

    if (state.badgeText) {
      var endM = Math.min(state.totalMeasures, windowStartMeasure + MEASURES_PER_WINDOW);
      var labelStart = windowStartMeasure + 1;
      state.badgeText.textContent = 'Ölçü ' + labelStart + ' – ' + Math.max(labelStart, endM);
    }

    drawMeasureGrid(state.contentLayer, windowStartMeasure);

    var windowStartBeat = windowStartMeasure * state.beatsPerMeasure;
    var windowEndBeat = (windowStartMeasure + MEASURES_PER_WINDOW) * state.beatsPerMeasure;

    for (var i = 0; i < state.parsedNotes.length; i++) {
      var note = state.parsedNotes[i];
      if (note.startBeat < windowStartBeat - 0.001 || note.startBeat >= windowEndBeat - 0.001) {
        continue;
      }

      var status = 'idle';
      if (cueSet[note.id]) {
        status = 'cue';
      } else if (activeSet[note.id]) {
        status = 'active';
      } else if (playedSet && playedSet[note.id]) {
        status = 'played';
      } else if (!playedSet && note.startBeat < beat - 0.05) {
        status = 'played';
      }

      var nx = beatToX(note.startBeat, windowStartMeasure);
      drawNoteItem(state.contentLayer, note, nx, status);
    }
  }

  // ---- PUBLIC API ----

  // Fixed staff spacing, fewer bars on narrow displays. In a very short
  // landscape view, a one-hand song can use the height of its own clef.
  var scoreObserver = null;
  var compactClef = '';
  function fitScore(mode) {
    if (!state.svg) return;
    var rect = state.container.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var ratio = rect.width / rect.height;
    var bars = ratio >= 3.05 ? 4 : ratio >= 2.45 ? 3 : 2;
    var clef = '';
    if (mode !== 'free' && ratio > 4.2 && state.parsedNotes.length) {
      var first = state.parsedNotes[0].clef;
      if (state.parsedNotes.every(function (n) { return n.clef === first; })) clef = first;
    }
    if (MEASURES_PER_WINDOW === bars && compactClef === clef) return;
    MEASURES_PER_WINDOW = bars;
    compactClef = clef;
    VB_W = 196 + 181 * bars;
    STAFF_RIGHT = VB_W - 24;
    CONTENT_RIGHT = VB_W - 38;
    state.svg.setAttribute('viewBox', [16, clef === 'bass' ? 121 : 14, VB_W - 28, clef ? 145 : 252].join(' '));
    var top = clef === 'bass' ? BASS_TOP : TREBLE_TOP;
    var bottom = clef === 'treble' ? TREBLE_BOT : BASS_BOT;
    state.cursorBeam.setAttribute('y', top - 18);
    state.cursorBeam.setAttribute('height', bottom - top + 36);
    state.cursorLine.setAttribute('y1', top - 16);
    state.cursorLine.setAttribute('y2', bottom + 16);
    state.cursorDot.setAttribute('cy', top - 17);
    state.lastSignature = '';
    drawStaticBackground();
  }

  function init(containerEl) {
    if (!containerEl) return;
    state.container = containerEl;
    containerEl.innerHTML = '';

    var svg = el('svg', {
      viewBox: [16,14,VB_W-28,252].join(' '),
      width: '100%',
      height: '100%',
      preserveAspectRatio: 'xMidYMid meet',
      role: 'img',
      'aria-label': 'Canlı Büyük Dizek'
    }, containerEl);
    svg.style.display = 'block';
    svg.style.maxWidth = '100%';
    svg.style.maxHeight = '100%';
    svg.style.userSelect = 'none';

    state.svg = svg;
    state.defs = el('defs', {}, svg);
    buildDefs(state.defs);

    state.bgLayer = el('g', { id: 'fpo-staff-bg' }, svg);

    // İmleç katmanı (ağır SVG çizimi yapmadan hızlı transform güncellemesi için)
    state.cursorGroup = el('g', { id: 'fpo-staff-cursor', opacity: '0' }, svg);
    state.cursorBeam = el('rect', {
      x: '-24', y: TREBLE_TOP - 18, width: '48', height: (BASS_BOT - TREBLE_TOP) + 36,
      rx: '14',
      fill: 'url(#fpo-cursor-beam)'
    }, state.cursorGroup);
    state.cursorLine = el('line', {
      x1: '0', y1: TREBLE_TOP - 16, x2: '0', y2: BASS_BOT + 16,
      stroke: COLORS.gold,
      'stroke-width': '2.4',
      'stroke-linecap': 'round',
      'stroke-opacity': '0.85'
    }, state.cursorGroup);
    state.cursorDot = el('circle', {
      cx: '0', cy: TREBLE_TOP - 17, r: '4.5',
      fill: COLORS.gold, stroke: '#FFFDF7', 'stroke-width': '1.5'
    }, state.cursorGroup);

    state.contentLayer = el('g', { id: 'fpo-staff-notes' }, svg);
    state.overlayLayer = el('g', { id: 'fpo-staff-overlay' }, svg);

    state.windowStart = -1;
    state.lastSignature = '';
    drawStaticBackground();
    compactClef = '';
    if (scoreObserver) scoreObserver.disconnect();
    if (window.ResizeObserver) {
      scoreObserver = new ResizeObserver(function () { fitScore(state.lastMode); });
      scoreObserver.observe(containerEl);
    }
    fitScore(state.lastMode);
  }

  function setSong(song) {
    state.song = song || null;
    var ts = parseTimeSig(song && (song.timeSig || song.timeSignature));
    state.timeSigNum = ts.num;
    state.timeSigDen = ts.den;
    state.beatsPerMeasure = (song && Number(song.beatsPerMeasure)) || ts.num || 2;

    var rawNotes = (song && Array.isArray(song.notes)) ? song.notes : [];
    state.parsedNotes = [];
    var maxBeat = 0;

    for (var i = 0; i < rawNotes.length; i++) {
      var nn = normalizeNote(rawNotes[i], i, state.beatsPerMeasure);
      if (nn) {
        state.parsedNotes.push(nn);
        var end = nn.startBeat + nn.duration;
        if (end > maxBeat) maxBeat = end;
      }
    }

    state.totalMeasures = Math.max(
      1,
      Math.ceil(maxBeat / state.beatsPerMeasure)
    );

    state.windowStart = -1;
    state.lastSignature = '';
    if (state.bgLayer) {
      fitScore(state.lastMode);
      drawStaticBackground();
    }
  }

  function render(renderState) {
    if (!state.svg) return;
    var s = renderState || {};
    var mode = s.mode || 'play';
    if (state.lastMode !== mode) fitScore(mode);
    var beat = Number(s.beat) || 0;
    var pressedKeys = s.pressedKeys || [];

    // Live: keep the newest notes in tap order. Replay: follow the recording.
    if (mode === 'free') {
      var take = s.freePhrase || s.liveNotes || [];
      var replay = typeof s.previewIndex === 'number';
      var slots = 2 * MEASURES_PER_WINDOW;
      var start = replay ? Math.max(0, Math.floor(s.previewIndex / slots) * slots) : Math.max(0, take.length - slots);
      var keys = take.slice(start, start + slots).map(function (n) { return n.key; });
      var playing = new Set(replay ? s.autoPressedKeys : pressedKeys);
      var highlights = {};
      for (var idx = replay ? s.previewIndex - start : keys.length - 1; idx >= 0; idx--) {
        if (playing.delete(keys[idx])) highlights[idx] = true;
      }
      var freeSig = 'free|' + keys.join(',') + '|' + setKeysSorted(highlights);
      if (freeSig !== state.lastSignature) {
        state.lastSignature = freeSig;
        state.lastMode = mode;
        renderFreeMode(keys, highlights);
      }
      return;
    }

    // Şarkı modu: 4 ölçülük akan pencere
    var currentMeasure = Math.max(0, Math.floor(beat / state.beatsPerMeasure));
    var windowStart = Math.floor(currentMeasure / MEASURES_PER_WINDOW) * MEASURES_PER_WINDOW;
    if (windowStart >= state.totalMeasures) {
      windowStart = Math.max(0, Math.floor((state.totalMeasures - 1) / MEASURES_PER_WINDOW) * MEASURES_PER_WINDOW);
    }

    var activeSet = toIdSet(s.activeNoteId);
    var cueSet = {};
    var playedSet = s.playedNoteIds ? toIdSet(s.playedNoteIds) : s.hitMap || null;
    if (playedSet && !s.finished) {
      var sounding = new Set(s.autoPressedKeys || []);
      for (var j = state.parsedNotes.length - 1; j >= 0; j--) {
        var n = state.parsedNotes[j];
        if (playedSet[n.id] && playedSet[n.id] !== 'miss' && sounding.delete(n.key)) {
          activeSet[n.id] = true;
        }
      }
    }
    (s.guides || []).forEach(function (g) {
      if (g.pulse && (!playedSet || !playedSet[g.noteId])) cueSet[g.noteId] = true;
    });

    // Çalınmış notaların imzası (sadece eşik geçildiğinde yeniden çiz)
    var playedSig = '';
    if (playedSet) {
      playedSig = setKeysSorted(playedSet);
    } else {
      var pCount = 0;
      for (var i = 0; i < state.parsedNotes.length; i++) {
        if (state.parsedNotes[i].startBeat < beat - 0.05) pCount++;
      }
      playedSig = 'c:' + pCount;
    }

    var sig = mode + '|' + windowStart + '|' + setKeysSorted(activeSet) + '|' + setKeysSorted(cueSet) + '|' + playedSig;

    var changed = sig !== state.lastSignature;
    if (changed) {
      state.lastSignature = sig;
      state.windowStart = windowStart;
      state.lastMode = mode;
      renderSongWindow(windowStart, activeSet, cueSet, beat, playedSet);
    }

    // Altın imleci her zaman hızlıca güncelle (ağır DOM/SVG yeniden çizimi olmadan!)
    if (changed || state.lastBeat !== beat) updateCursorPosition(beat, windowStart, state.parsedNotes.length > 0);
    state.lastBeat = beat;
  }

  FPO.Staff = {
    init: init,
    setSong: setSong,
    render: render
  };
})(window);
