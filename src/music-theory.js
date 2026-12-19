(function () {
  'use strict';

  window.FPO = window.FPO || {};

  var HAND_COLORS = {
    lh: {
      main: '#8B5CF6',
      dark: '#6D28D9',
      glow: '#C4B5FD',
      soft: 'rgba(139, 92, 246, 0.22)',
      label: 'Sol El',
      short: 'Sol'
    },
    rh: {
      main: '#10B981',
      dark: '#047857',
      glow: '#6EE7B7',
      soft: 'rgba(16, 185, 129, 0.22)',
      label: 'Sağ El',
      short: 'Sağ'
    },
    c4Accent: '#F59E0B',
    c4Glow: '#FDE68A'
  };

  var WHITE_KEYS = ['F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'];

  var NOTE_SEMITONES = {
    C: 0,
    D: 2,
    E: 4,
    F: 5,
    G: 7,
    A: 9,
    B: 11
  };

  var SOLFEGE_MAP = {
    C: 'DO',
    D: 'RE',
    E: 'Mİ',
    F: 'FA',
    G: 'SOL',
    A: 'LA',
    B: 'Sİ'
  };

  // Klasik Çocuk Piyanosu Gökkuşağı Nota Renkleri (Boomwhackers / Chroma-Notes)
  var NOTE_COLORS = {
    C: {
      top: '#ff8a8a',
      mid: '#ef4444',
      bot: '#b91c1c',
      glow: 'rgba(239,68,68,0.68)',
      tail: 'rgba(248,113,113,0.44)',
      lane: 'rgba(239,68,68,0.13)',
      border: '#fee2e2'
    },
    D: {
      top: '#fdba74',
      mid: '#f97316',
      bot: '#c2410c',
      glow: 'rgba(249,115,22,0.68)',
      tail: 'rgba(251,146,60,0.44)',
      lane: 'rgba(249,115,22,0.13)',
      border: '#ffedd5'
    },
    E: {
      top: '#fef08a',
      mid: '#eab308',
      bot: '#a16207',
      glow: 'rgba(234,179,8,0.68)',
      tail: 'rgba(250,204,21,0.44)',
      lane: 'rgba(234,179,8,0.13)',
      border: '#fef9c3'
    },
    F: {
      top: '#86efac',
      mid: '#10b981',
      bot: '#047857',
      glow: 'rgba(16,185,129,0.68)',
      tail: 'rgba(52,211,153,0.44)',
      lane: 'rgba(16,185,129,0.13)',
      border: '#d1fae5'
    },
    G: {
      top: '#7dd3fc',
      mid: '#0ea5e9',
      bot: '#0369a1',
      glow: 'rgba(14,165,233,0.68)',
      tail: 'rgba(56,189,248,0.44)',
      lane: 'rgba(14,165,233,0.13)',
      border: '#e0f2fe'
    },
    A: {
      top: '#a5b4fc',
      mid: '#6366f1',
      bot: '#4338ca',
      glow: 'rgba(99,102,241,0.68)',
      tail: 'rgba(129,140,248,0.44)',
      lane: 'rgba(99,102,241,0.13)',
      border: '#e0e7ff'
    },
    B: {
      top: '#e9d5ff',
      mid: '#a855f7',
      bot: '#7e22ce',
      glow: 'rgba(168,85,247,0.68)',
      tail: 'rgba(192,132,252,0.44)',
      lane: 'rgba(168,85,247,0.13)',
      border: '#f3e8ff'
    }
  };

  function getNoteColor(id) {
    var parsed = parseNoteId(id);
    if (parsed && NOTE_COLORS[parsed.letter]) {
      return NOTE_COLORS[parsed.letter];
    }
    var match = /^([A-Ga-g])/.exec(String(id || '').trim());
    var letter = match ? match[1].toUpperCase() : 'C';
    return NOTE_COLORS[letter] || NOTE_COLORS.C;
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function parseNoteId(id) {
    var match = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(String(id || '').trim());
    if (!match) return null;
    var letter = match[1].toUpperCase();
    var accidental = match[2];
    var octave = parseInt(match[3], 10);
    var semi = NOTE_SEMITONES[letter];
    if (accidental === '#') semi += 1;
    else if (accidental === 'b') semi -= 1;
    var midi = (octave + 1) * 12 + semi;
    return { letter: letter, accidental: accidental, octave: octave, midi: midi };
  }

  function makeKey(id, midi, whiteIndex, isBlack, staffClef, staffStep) {
    var parsed = parseNoteId(id);
    var solfege = SOLFEGE_MAP[parsed.letter];
    var label = solfege + (parsed.accidental === '#' ? '#' : parsed.accidental === 'b' ? 'b' : '');
    return {
      id: id,
      midi: midi,
      freq: Number(midiToFreq(midi).toFixed(4)),
      label: label,
      solfege: solfege,
      isBlack: isBlack,
      whiteIndex: whiteIndex,
      staffClef: staffClef,
      staffStep: staffStep
    };
  }

  // F3'ten A4'e tüm 17 tuş (10 beyaz + 7 siyah)
  // staffStep: C4 = 0, D4 = 1, E4 = 2, F4 = 3, G4 = 4, A4 = 5; B3 = -1, A3 = -2, G3 = -3, F3 = -4
  var ALL_KEYS = [
    makeKey('F3',  53, 0, false, 'bass',   -4),
    makeKey('F#3', 54, 0, true,  'bass',   -4),
    makeKey('G3',  55, 1, false, 'bass',   -3),
    makeKey('G#3', 56, 1, true,  'bass',   -3),
    makeKey('A3',  57, 2, false, 'bass',   -2),
    makeKey('A#3', 58, 2, true,  'bass',   -2),
    makeKey('B3',  59, 3, false, 'bass',   -1),
    makeKey('C4',  60, 4, false, 'treble',  0),
    makeKey('C#4', 61, 4, true,  'treble',  0),
    makeKey('D4',  62, 5, false, 'treble',  1),
    makeKey('D#4', 63, 5, true,  'treble',  1),
    makeKey('E4',  64, 6, false, 'treble',  2),
    makeKey('F4',  65, 7, false, 'treble',  3),
    makeKey('F#4', 66, 7, true,  'treble',  3),
    makeKey('G4',  67, 8, false, 'treble',  4),
    makeKey('G#4', 68, 8, true,  'treble',  4),
    makeKey('A4',  69, 9, false, 'treble',  5)
  ];

  var KEY_BY_ID = Object.create(null);
  ALL_KEYS.forEach(function (k) {
    KEY_BY_ID[k.id] = k;
  });

  var KEYBOARD_MAP = {
    a: 'F3',
    s: 'G3',
    d: 'A3',
    f: 'B3',
    g: 'C4',
    h: 'D4',
    j: 'E4',
    k: 'F4',
    l: 'G4',
    ';': 'A4',
    w: 'F#3',
    e: 'G#3',
    r: 'A#3',
    y: 'C#4',
    u: 'D#4',
    o: 'F#4',
    p: 'G#4'
  };

  function getKeyInfo(id) {
    return KEY_BY_ID[id] || null;
  }

  function noteToFreq(id) {
    var key = KEY_BY_ID[id];
    if (key) return key.freq;
    var parsed = parseNoteId(id);
    return parsed ? Number(midiToFreq(parsed.midi).toFixed(4)) : 0;
  }

  function getWhiteKeyIndex(id) {
    var key = KEY_BY_ID[id];
    return key ? key.whiteIndex : -1;
  }

  function getStaffPosition(id, clef) {
    var key = KEY_BY_ID[id];
    if (!key) return null;

    var activeClef = clef === 'bass' || clef === 'treble' ? clef : key.staffClef;
    var step = key.staffStep;
    var ledgerLines = [];
    var s;

    if (activeClef === 'treble') {
      // Sol anahtarı portesi: E4 (2) - F5 (10)
      if (step <= 0) {
        for (s = 0; s >= step; s -= 2) ledgerLines.push(s);
      } else if (step >= 12) {
        for (s = 12; s <= step; s += 2) ledgerLines.push(s);
      }
    } else {
      // Fa anahtarı portesi: G2 (-10) - A3 (-2)
      if (step >= 0) {
        for (s = 0; s <= step; s += 2) ledgerLines.push(s);
      } else if (step <= -12) {
        for (s = -12; s >= step; s -= 2) ledgerLines.push(s);
      }
    }

    return {
      clef: activeClef,
      step: step,
      ledgerLines: ledgerLines
    };
  }

  function getHandColor(hand) {
    if (hand === 'lh') return HAND_COLORS.lh;
    if (hand === 'rh') return HAND_COLORS.rh;
    return HAND_COLORS.rh;
  }

  window.FPO.Theory = {
    HAND_COLORS: HAND_COLORS,
    NOTE_COLORS: NOTE_COLORS,
    WHITE_KEYS: WHITE_KEYS,
    ALL_KEYS: ALL_KEYS,
    KEYBOARD_MAP: KEYBOARD_MAP,
    noteToFreq: noteToFreq,
    getKeyInfo: getKeyInfo,
    getStaffPosition: getStaffPosition,
    getWhiteKeyIndex: getWhiteKeyIndex,
    getHandColor: getHandColor,
    getNoteColor: getNoteColor
  };
})();
