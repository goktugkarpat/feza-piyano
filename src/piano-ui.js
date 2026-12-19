/* Feza'nın Piyano Sahnesi - 3D Dokunmatik Piyano UI
 * ES module yok, file:// uyumlu. Global: window.FPO.Piano
 */
(function (global) {
  'use strict';

  global.FPO = global.FPO || {};

  var DEFAULT_WHITE_KEYS = [
    { id: 'F3', note: 'F3', label: 'FA', octave: 3 },
    { id: 'G3', note: 'G3', label: 'SOL', octave: 3 },
    { id: 'A3', note: 'A3', label: 'LA', octave: 3 },
    { id: 'B3', note: 'B3', label: 'Sİ', octave: 3 },
    { id: 'C4', note: 'C4', label: 'DO', octave: 4, isMiddleC: true },
    { id: 'D4', note: 'D4', label: 'RE', octave: 4 },
    { id: 'E4', note: 'E4', label: 'Mİ', octave: 4 },
    { id: 'F4', note: 'F4', label: 'FA', octave: 4 },
    { id: 'G4', note: 'G4', label: 'SOL', octave: 4 },
    { id: 'A4', note: 'A4', label: 'LA', octave: 4 }
  ];

  var DEFAULT_BLACK_KEYS = [
    { id: 'F#3', note: 'F#3', label: 'FA♯', afterWhite: 'F3' },
    { id: 'G#3', note: 'G#3', label: 'SOL♯', afterWhite: 'G3' },
    { id: 'A#3', note: 'A#3', label: 'LA♯', afterWhite: 'A3' },
    { id: 'C#4', note: 'C#4', label: 'DO♯', afterWhite: 'C4' },
    { id: 'D#4', note: 'D#4', label: 'RE♯', afterWhite: 'D4' },
    { id: 'F#4', note: 'F#4', label: 'FA♯', afterWhite: 'F4' },
    { id: 'G#4', note: 'G#4', label: 'SOL♯', afterWhite: 'G4' }
  ];

  var NOTE_LABELS = {
    'F3': 'FA', 'G3': 'SOL', 'A3': 'LA', 'B3': 'Sİ',
    'C4': 'DO', 'D4': 'RE', 'E4': 'Mİ', 'F4': 'FA', 'G4': 'SOL', 'A4': 'LA',
    'F#3': 'FA♯', 'G#3': 'SOL♯', 'A#3': 'LA♯',
    'C#4': 'DO♯', 'D#4': 'RE♯', 'F#4': 'FA♯', 'G#4': 'SOL♯'
  };

  var BLACK_AFTER_FALLBACK = {
    'F#3': 'F3', 'G#3': 'G3', 'A#3': 'A3',
    'C#4': 'C4', 'D#4': 'D4',
    'F#4': 'F4', 'G#4': 'G4'
  };

  var DEFAULT_KEYBOARD_MAP = {
    'a': 'F3', 's': 'G3', 'd': 'A3', 'f': 'B3',
    'g': 'C4', 'h': 'D4', 'j': 'E4', 'k': 'F4', 'l': 'G4', ';': 'A4',
    'w': 'F#3', 'e': 'G#3', 'r': 'A#3',
    'y': 'C#4', 'u': 'D#4', 'o': 'F#4', 'p': 'G#4'
  };

  var CROWN_SVG =
    '<svg class="fpo-crown-svg" viewBox="0 0 36 26" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="fpoCrownGrad" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#fff4b8"/>' +
          '<stop offset="48%" stop-color="#fbbf24"/>' +
          '<stop offset="100%" stop-color="#d97706"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<path d="M4 21 L2 7 L11 13 L18 3 L25 13 L34 7 L32 21 Z" ' +
        'fill="url(#fpoCrownGrad)" stroke="#92400e" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<rect x="4" y="20" width="28" height="4" rx="2" fill="#f59e0b" stroke="#92400e" stroke-width="1.4"/>' +
      '<circle cx="18" cy="15" r="2.2" fill="#fef3c7"/>' +
    '</svg>';

  function getTheory() {
    return (global.FPO && global.FPO.Theory) ? global.FPO.Theory : null;
  }

  var FALLBACK_NOTE_COLORS = {
    C: { top: '#ff8a8a', mid: '#ef4444', bot: '#b91c1c', glow: 'rgba(239,68,68,0.68)', tail: 'rgba(248,113,113,0.44)', lane: 'rgba(239,68,68,0.13)', border: '#fee2e2' },
    D: { top: '#fdba74', mid: '#f97316', bot: '#c2410c', glow: 'rgba(249,115,22,0.68)', tail: 'rgba(251,146,60,0.44)', lane: 'rgba(249,115,22,0.13)', border: '#ffedd5' },
    E: { top: '#fef08a', mid: '#eab308', bot: '#a16207', glow: 'rgba(234,179,8,0.68)', tail: 'rgba(250,204,21,0.44)', lane: 'rgba(234,179,8,0.13)', border: '#fef9c3' },
    F: { top: '#86efac', mid: '#10b981', bot: '#047857', glow: 'rgba(16,185,129,0.68)', tail: 'rgba(52,211,153,0.44)', lane: 'rgba(16,185,129,0.13)', border: '#d1fae5' },
    G: { top: '#7dd3fc', mid: '#0ea5e9', bot: '#0369a1', glow: 'rgba(14,165,233,0.68)', tail: 'rgba(56,189,248,0.44)', lane: 'rgba(14,165,233,0.13)', border: '#e0f2fe' },
    A: { top: '#a5b4fc', mid: '#6366f1', bot: '#4338ca', glow: 'rgba(99,102,241,0.68)', tail: 'rgba(129,140,248,0.44)', lane: 'rgba(99,102,241,0.13)', border: '#e0e7ff' },
    B: { top: '#e9d5ff', mid: '#a855f7', bot: '#7e22ce', glow: 'rgba(168,85,247,0.68)', tail: 'rgba(192,132,252,0.44)', lane: 'rgba(168,85,247,0.13)', border: '#f3e8ff' }
  };

  function getNoteColor(keyId) {
    var theory = getTheory();
    if (theory && typeof theory.getNoteColor === 'function') {
      return theory.getNoteColor(keyId);
    }
    var m = /^([A-Ga-g])/.exec(String(keyId || '').trim());
    var letter = m ? m[1].toUpperCase() : 'C';
    return FALLBACK_NOTE_COLORS[letter] || FALLBACK_NOTE_COLORS.C;
  }

  function applyNoteColorVars(el, keyId) {
    var c = getNoteColor(keyId);
    el.style.setProperty('--note-top', c.top);
    el.style.setProperty('--note-mid', c.mid);
    el.style.setProperty('--note-bot', c.bot);
    el.style.setProperty('--note-glow', c.glow);
    el.style.setProperty('--note-tail', c.tail);
    el.style.setProperty('--note-lane', c.lane);
    el.style.setProperty('--note-border', c.border);
  }

  function normalizeWhiteKeys() {
    var theory = getTheory();
    var raw = (theory && Array.isArray(theory.WHITE_KEYS) && theory.WHITE_KEYS.length)
      ? theory.WHITE_KEYS
      : DEFAULT_WHITE_KEYS;
    return raw.map(function (item) {
      if (typeof item === 'string') {
        return {
          id: item,
          label: NOTE_LABELS[item] || item,
          isMiddleC: item === 'C4'
        };
      }
      var id = item.id || item.note || item.keyId;
      return {
        id: id,
        label: item.label || item.nameTr || NOTE_LABELS[id] || id,
        isMiddleC: Boolean(item.isMiddleC || id === 'C4')
      };
    });
  }

  function normalizeBlackKeys() {
    var theory = getTheory();
    var raw = (theory && Array.isArray(theory.BLACK_KEYS) && theory.BLACK_KEYS.length)
      ? theory.BLACK_KEYS
      : DEFAULT_BLACK_KEYS;
    return raw.map(function (item) {
      if (typeof item === 'string') {
        return {
          id: item,
          label: NOTE_LABELS[item] || item,
          afterWhite: BLACK_AFTER_FALLBACK[item] || ''
        };
      }
      var id = item.id || item.note || item.keyId;
      return {
        id: id,
        label: item.label || item.nameTr || NOTE_LABELS[id] || id,
        afterWhite: item.afterWhite || item.after || BLACK_AFTER_FALLBACK[id] || ''
      };
    });
  }

  function getKeyboardMap() {
    var theory = getTheory();
    return (theory && theory.KEYBOARD_MAP) ? theory.KEYBOARD_MAP : DEFAULT_KEYBOARD_MAP;
  }

  function injectStyles() {
    if (document.getElementById('fpo-piano-styles')) return;
    var style = document.createElement('style');
    style.id = 'fpo-piano-styles';
    style.textContent =
      '.fpo-piano-shell{' +
        'position:relative;' +
        'width:100%;' +
        'height:100%;' +
        'min-height:170px;' +
        'padding:10px 14px 6px;' +
        'box-sizing:border-box;' +
        'display:flex;' +
        'justify-content:center;' +
        'background:linear-gradient(180deg,#8c5142 0%,#4b2932 7%,#321e29 42%,#542d32 79%,#28151d 100%);' +
        'border-top:3px solid #b37c51;' +
        'box-shadow:inset 0 6px 16px rgba(0,0,0,0.48), inset 0 1px 0 rgba(253,224,71,0.22);' +
        'touch-action:none;' +
        'user-select:none;' +
        '-webkit-user-select:none;' +
        '-webkit-touch-callout:none;' +
        '-webkit-tap-highlight-color:transparent;' +
      '}' +
      '.fpo-piano-bed{' +
        'position:relative;' +
        'width:100%;' +
        'max-width:960px;' +
        'height:100%;' +
        'display:flex;' +
        'align-items:stretch;' +
        'gap:2px;' +
        'padding:0;' +
        'box-sizing:border-box;' +
        'border-left:10px solid #4c2e31;' +
        'border-right:10px solid #4c2e31;' +
        'border-radius:0 0 10px 10px;' +
        'background:#1b110c;' +
        'box-shadow:0 6px 18px rgba(0,0,0,0.42);' +
        'touch-action:none;' +
      '}' +
      '.fpo-key-white{' +
        'position:relative;' +
        'flex:1 1 0;' +
        'height:100%;' +
        'border:1px solid #cbd5e1;' +
        'border-top:2px solid #94a3b8;' +
        'border-radius:0 0 14px 14px;' +
        'background:linear-gradient(180deg,#dfd7d7,#fffaf1 13%,#fffefb 76%,#fbf7f1 94%,#e6deda);' +
        'box-shadow:0 6px 0 #ac9c9e,0 9px 10px rgba(0,0,0,.3),inset 2px 0 1px #fff,inset -2px 0 3px rgba(94,75,104,.15);' +
        'display:flex;' +
        'flex-direction:column;' +
        'justify-content:flex-end;' +
        'align-items:center;' +
        'padding-bottom:14px;' +
        'box-sizing:border-box;' +
        'cursor:pointer;' +
        'touch-action:none;' +
        'transition:transform 30ms ease-out, box-shadow 30ms ease-out, background 45ms ease-out, border-color 45ms ease-out;' +
        'z-index:1;' +
        'overflow:visible;' +
      '}' +
      '.fpo-key-white::after{' +
        'content:"";' +
        'position:absolute;' +
        'left:6px; right:6px; bottom:5px;' +
        'height:7px;' +
        'border-radius:999px;' +
        'opacity:0;' +
        'transition:opacity 140ms ease, background 140ms ease;' +
        'pointer-events:none;' +
      '}' +
      '.fpo-piano-bed.is-free .fpo-key-white::after,.fpo-key-white.is-song-key::after{' +
        'opacity:1;' +
        'background:linear-gradient(90deg,var(--note-top,#fde68a),var(--note-mid,#f5b942),var(--note-top,#fde68a));' +
        'box-shadow:0 1px 6px var(--note-glow,rgba(245,185,66,0.45));' +
      '}' +
      '.fpo-key-white.is-middle-c{' +
        'border-color:#f59e0b;' +
        'border-width:2px;' +
        'box-shadow:0 7px 0 #b45309, 0 10px 18px rgba(245,158,11,0.28), inset 0 0 18px rgba(254,243,199,0.75);' +
      '}' +
      '.fpo-key-white .fpo-key-label{' +
        'font-family:"Nunito","Quicksand","Trebuchet MS",system-ui,sans-serif;' +
        'font-size:clamp(14px,1.7vw,21px);' +
        'font-weight:800;' +
        'color:#64748b;' +
        'letter-spacing:0.3px;' +
        'line-height:1;' +
        'pointer-events:none;' +
        'margin-top:4px;' +
      '}' +
      '.fpo-piano-bed.is-free .fpo-key-white .fpo-key-label,.fpo-key-white.is-song-key .fpo-key-label{' +
        'font-size:clamp(18px,2.25vw,27px);' +
        'font-weight:900;' +
        'color:#1e293b;' +
      '}' +
      '.fpo-key-white.is-middle-c .fpo-key-label{' +
        'color:#92400e;' +
        'font-weight:900;' +
      '}' +
      '.fpo-crown-svg{' +
        'width:clamp(26px,3.1vw,38px);' +
        'height:auto;' +
        'pointer-events:none;' +
        'margin-bottom:2px;' +
        'filter:drop-shadow(0 2px 3px rgba(180,83,9,0.35));' +
      '}' +
      '.fpo-key-white.is-pressed,' +
      '.fpo-key-white.is-auto-pressed,' +
      '.fpo-key-white.is-auto-pressed.hand-lh,' +
      '.fpo-key-white.is-pressed.hand-lh,' +
      '.fpo-key-white.is-auto-pressed.hand-rh,' +
      '.fpo-key-white.is-pressed.hand-rh{' +
        'transform:translateY(5px);' +
        'transition:transform 30ms ease-out, box-shadow 30ms ease-out, background 30ms ease-out, border-color 30ms ease-out;' +
        'background:linear-gradient(180deg,var(--note-border,#eef2ff) 0%,var(--note-top,#c7d2fe) 58%,var(--note-mid,#6366f1) 100%);' +
        'box-shadow:0 2px 0 var(--note-bot,#4338ca), 0 0 22px var(--note-glow,rgba(99,102,241,0.68));' +
        'border-color:var(--note-mid,#6366f1);' +
      '}' +
      '.fpo-key-white.is-guide-lh,' +
      '.fpo-key-white.is-guide-rh{' +
        'background:linear-gradient(180deg,#ffffff 0%,var(--note-border,#fef9c3) 42%,var(--note-top,#fde047) 100%);' +
        'border-color:var(--note-mid,#eab308);' +
        'border-width:2.5px;' +
      '}' +
      '.fpo-key-white.is-guide-lh.is-pulse,' +
      '.fpo-key-white.is-guide-rh.is-pulse{' +
        'animation:fpoKeyPulseNote 0.85s ease-in-out infinite;' +
      '}' +
      '@keyframes fpoKeyPulseNote{' +
        '0%,100%{box-shadow:0 7px 0 var(--note-bot,#94a3b8), 0 0 12px var(--note-glow,rgba(234,179,8,0.45));}' +
        '50%{box-shadow:0 7px 0 var(--note-bot,#94a3b8), 0 0 28px var(--note-glow,rgba(234,179,8,0.92)), inset 0 0 18px var(--note-tail,rgba(250,204,21,0.55));}' +
      '}' +
      '.fpo-finger-badge{' +
        'position:absolute;' +
        'left:50%;' +
        'top:15%;' +
        'transform:translateX(-50%) scale(1);' +
        'width:clamp(30px,3.2vw,40px);' +
        'height:clamp(30px,3.2vw,40px);' +
        'border-radius:50%;' +
        'display:flex;' +
        'align-items:center;' +
        'justify-content:center;' +
        'font-family:"Nunito","Trebuchet MS",system-ui,sans-serif;' +
        'font-size:clamp(16px,1.9vw,22px);' +
        'font-weight:900;' +
        'color:#ffffff;' +
        'border:3px solid #ffffff;' +
        'box-shadow:0 4px 10px rgba(0,0,0,0.32);' +
        'pointer-events:none;' +
        'opacity:0;' +
        'z-index:4;' +
        'transition:opacity 120ms ease, transform 140ms ease;' +
      '}' +
      '.fpo-finger-badge.is-visible{' +
        'opacity:1;' +
      '}' +
      '.fpo-finger-badge.hand-lh{' +
        'background:linear-gradient(180deg,#c084fc,#7e22ce);' +
      '}' +
      '.fpo-finger-badge.hand-rh{' +
        'background:linear-gradient(180deg,#4ade80,#15803d);' +
      '}' +
      '.fpo-key-black{' +
        'position:absolute;' +
        'top:0;' +
        'height:54%;' +
        'border:1px solid #09090b;' +
        'border-radius:0 0 9px 9px;' +
        'background:linear-gradient(90deg,#100f20,#2d2941 8%,#211d32 17%,#151526 80%,#0c0a15);' +
        'box-shadow:0 6px 0 #020617, 0 8px 12px rgba(0,0,0,0.45), inset 0 2px 3px rgba(255,255,255,0.16);' +
        'z-index:3;' +
        'cursor:pointer;' +
        'touch-action:none;' +
        'transition:transform 30ms ease-out, box-shadow 30ms ease-out, background 45ms ease-out;' +
        'overflow:visible;' +
      '}' +
      '.fpo-key-black.is-pressed,' +
      '.fpo-key-black.is-auto-pressed,' +
      '.fpo-key-black.is-auto-pressed.hand-lh,' +
      '.fpo-key-black.is-pressed.hand-lh,' +
      '.fpo-key-black.is-auto-pressed.hand-rh,' +
      '.fpo-key-black.is-pressed.hand-rh{' +
        'transform:translateY(4px);' +
        'transition:transform 30ms ease-out, box-shadow 30ms ease-out, background 30ms ease-out;' +
        'box-shadow:0 2px 0 #020617, 0 0 16px var(--note-glow,rgba(99,102,241,0.75));' +
        'background:linear-gradient(180deg,var(--note-mid,#475569) 0%,var(--note-bot,#1e293b) 100%);' +
      '}' +
      '.fpo-key-ripple{' +
        'position:absolute;' +
        'left:50%;' +
        'top:34%;' +
        'width:18px;' +
        'height:18px;' +
        'border-radius:50%;' +
        'border:3px solid var(--fx-color,#fde047);' +
        'box-shadow:0 0 14px var(--fx-glow,rgba(253,224,71,0.72));' +
        'transform:translate(-50%,-50%) scale(0.45);' +
        'opacity:0.95;' +
        'pointer-events:none;' +
        'z-index:6;' +
        'animation:fpoKeyRipple 380ms ease-out forwards;' +
      '}' +
      '.fpo-key-spark{' +
        'position:absolute;' +
        'left:50%;' +
        'top:30%;' +
        'font-size:15px;' +
        'line-height:1;' +
        'color:var(--fx-color,#fde047);' +
        'text-shadow:0 0 8px var(--fx-glow,rgba(253,224,71,0.85));' +
        'transform:translate(-50%,-50%) scale(0.6);' +
        'opacity:1;' +
        'pointer-events:none;' +
        'z-index:7;' +
        'animation:fpoKeySpark 380ms ease-out forwards;' +
      '}' +
      '@keyframes fpoKeyRipple{' +
        '0%{transform:translate(-50%,-50%) scale(0.45);opacity:0.95;}' +
        '100%{transform:translate(-50%,-50%) scale(3.1);opacity:0;}' +
      '}' +
      '@keyframes fpoKeySpark{' +
        '0%{transform:translate(-50%,-50%) scale(0.55) rotate(0deg);opacity:1;}' +
        '100%{transform:translate(calc(-50% + var(--sx,0px)),calc(-50% + var(--sy,-36px))) scale(1.15) rotate(var(--sr,24deg));opacity:0;}' +
      '}';
    style.textContent +=
      '.fpo-key-white.is-pulse .fpo-key-label,.fpo-key-white.is-pressed .fpo-key-label,.fpo-key-white.is-auto-pressed .fpo-key-label{color:#241436;text-shadow:0 1px 2px #fff;}' +
      '.fpo-key-white.is-pulse::after{height:9px;background:linear-gradient(#fff,#ffe889);box-shadow:0 1px 5px #97560d;}' +
      '.fpo-finger-badge.is-visible{animation:fpoBadge 320ms ease-out;}' +
      '@keyframes fpoBadge{from{transform:translate(-50%,-10px) scale(.65)}65%{transform:translate(-50%,2px) scale(1.1)}to{transform:translateX(-50%)}}' +
      '@media(max-height:650px){.fpo-finger-badge{width:26px;height:26px;top:5%;border-width:2px;}}' +
      '@media(prefers-reduced-motion:reduce){.fpo-key-white.is-pulse,.fpo-finger-badge.is-visible{animation:none!important}}';
    // Lacquered case and ivory keys. Keep the moving lights non-interactive.
    style.textContent +=
      '.fpo-piano-shell{position:relative;}' +
      '.fpo-key-white,.fpo-key-black{appearance:none;-webkit-appearance:none;min-width:0;padding-inline:0;}' +
      '.fpo-key-black::before{content:"";position:absolute;pointer-events:none;inset:3% 9% 8%;border-radius:0 0 5px 5px;background:linear-gradient(160deg,rgba(255,255,255,.14),transparent 30% 70%,rgba(235,229,255,.1));box-shadow:0 1px 0 rgba(231,225,255,.26),0 4px 3px rgba(0,0,0,.32);}' +
      '.fpo-key-white.is-auto-pressed:not(.is-pressed){transform:translateY(3px);}' +
      '.fpo-key-white.is-auto-pressed::before{content:"✦";position:absolute;top:14%;left:50%;transform:translateX(-50%);font-size:clamp(18px,2.6vw,32px);color:#fff9d6;text-shadow:0 1px 3px var(--note-bot),0 0 12px #fff;pointer-events:none;animation:fpoKeyGleam 320ms ease-out;}' +
      '.fpo-key-white.is-pulse.is-auto-pressed::before{display:none;}' +
      '@keyframes fpoKeyGleam{from{transform:translate(-50%,38%) scale(.3) rotate(-30deg)}65%{transform:translate(-50%,-10%) scale(1.18) rotate(12deg)}to{transform:translateX(-50%)}}' +
      '@media(min-width:1100px){' +
        '.fpo-piano-shell::before,.fpo-piano-shell::after{content:"✦";position:absolute;top:50%;transform:translateY(-50%);display:grid;place-items:center;width:clamp(28px,3.1vw,48px);aspect-ratio:1;border:1px solid #ad7752;border-radius:50%;color:#ffe093;font-size:clamp(18px,2vw,30px);text-shadow:0 1px 3px #371d1a;box-shadow:inset 0 1px 5px #221421,0 1px 1px #b77c50;pointer-events:none;}' +
        '.fpo-piano-shell::before{left:calc((100% - 960px)/4);transform:translate(-50%,-50%)}' +
        '.fpo-piano-shell::after{right:calc((100% - 960px)/4);transform:translate(50%,-50%)}' +
      '}' +
      '@media(max-width:680px){.fpo-piano-bed{border-width:3px;gap:1px}.fpo-key-white{border-radius:0 0 8px 8px}.fpo-finger-badge{width:clamp(15px,4vw,26px);height:clamp(15px,4vw,26px);font-size:clamp(11px,3vw,15px);border-width:1px}.fpo-crown-svg{width:clamp(14px,4vw,26px)}}' +
      '@media(prefers-reduced-motion:reduce){.fpo-key-white.is-auto-pressed::before,.fpo-key-spark,.fpo-key-ripple{animation:none}}';
    style.textContent +=
      '@media(max-width:530px){#app .fpo-piano-bed .fpo-key-white .fpo-key-label{font-size:clamp(10px,3.4vw,16px)}}' +
      '@media(min-width:730px){.fpo-key-black.is-pressed::after,.fpo-key-black.is-auto-pressed::after{content:attr(aria-label);font:900 clamp(10px,1vw,13px) system-ui;color:#fff;text-shadow:0 1px 3px #111;position:absolute;inset:auto 0 11%;text-align:center;pointer-events:none;}}';
    document.head.appendChild(style);
  }

  var state = {
    container: null,
    bedEl: null,
    whiteKeys: [],
    blackKeys: [],
    keyEls: {},        // keyId -> HTMLElement
    badgeEls: {},      // keyId -> HTMLElement
    onNoteDown: null,
    onNoteUp: null,
    pointerToKey: new Map(), // pointerId -> keyId
    keyPointers: new Map(),  // keyId -> Set<pointerId>
    pressedCodes: new Map(), // event.code/key -> keyId
    autoPressed: new Map(),  // keyId -> hand
    activeSongKeys: new Set(),
    guides: new Map(),       // keyId -> { keyId, hand, finger, pulse }
    bound: false
  };

  function isInteractiveTarget(target) {
    if (!target || !target.tagName) return false;
    var tag = target.tagName.toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select';
  }

  function updatePressedVisual(keyId) {
    var el = state.keyEls[keyId];
    if (!el) return;
    var pSet = state.keyPointers.get(keyId);
    var userPressed = Boolean(pSet && pSet.size > 0);
    var autoHand = state.autoPressed.get(keyId) || null;
    var guide = state.guides.get(keyId) || null;

    el.classList.toggle('is-pressed', userPressed);
    el.setAttribute('aria-pressed', String(userPressed || Boolean(autoHand)));
    el.classList.toggle('is-auto-pressed', Boolean(autoHand));
    el.classList.remove('hand-lh', 'hand-rh');

    var hand = autoHand || (guide && guide.hand) || null;
    if ((userPressed || autoHand) && (hand === 'lh' || hand === 'rh')) {
      el.classList.add('hand-' + hand);
    }
  }

  function triggerKeyVisualBurst(keyId) {
    var el = state.keyEls[keyId];
    if (!el) return;

    var nc = getNoteColor(keyId);
    var color = nc.top;
    var glow = nc.glow;

    var created = [];
    var ripple = document.createElement('span');
    ripple.className = 'fpo-key-ripple';
    ripple.setAttribute('aria-hidden', 'true');
    ripple.style.setProperty('--fx-color', color);
    ripple.style.setProperty('--fx-glow', glow);
    el.appendChild(ripple);
    created.push(ripple);

    var sparks = [
      { sx: '-18px', sy: '-36px', sr: '-22deg', glyph: '✦' },
      { sx: '0px',   sy: '-48px', sr: '14deg',  glyph: '★' },
      { sx: '18px',  sy: '-34px', sr: '26deg',  glyph: '✦' }
    ];
    for (var i = 0; i < sparks.length; i++) {
      var s = document.createElement('span');
      s.className = 'fpo-key-spark';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = sparks[i].glyph;
      s.style.setProperty('--fx-color', color);
      s.style.setProperty('--fx-glow', glow);
      s.style.setProperty('--sx', sparks[i].sx);
      s.style.setProperty('--sy', sparks[i].sy);
      s.style.setProperty('--sr', sparks[i].sr);
      el.appendChild(s);
      created.push(s);
    }

    global.setTimeout(function () {
      for (var j = 0; j < created.length; j++) {
        if (created[j] && created[j].parentNode) {
          created[j].parentNode.removeChild(created[j]);
        }
      }
    }, 395);
  }

  function pressKeySource(keyId, sourceId) {
    if (!keyId || !state.keyEls[keyId]) return;
    var set = state.keyPointers.get(keyId);
    if (!set) {
      set = new Set();
      state.keyPointers.set(keyId, set);
    }
    var wasDown = set.size > 0;
    set.add(sourceId);
    updatePressedVisual(keyId);
    if (!wasDown) {
      var guide = state.guides.get(keyId) || null;
      var autoHand = state.autoPressed.get(keyId) || null;
      var fxHand = (guide && guide.hand) || autoHand || null;
      triggerKeyVisualBurst(keyId, fxHand);
      if (typeof state.onNoteDown === 'function') {
        state.onNoteDown(keyId);
      }
    }
  }

  function releaseKeySource(keyId, sourceId) {
    if (!keyId) return;
    var set = state.keyPointers.get(keyId);
    if (!set || !set.has(sourceId)) return;
    set.delete(sourceId);
    if (!set.size) state.keyPointers.delete(keyId);
    updatePressedVisual(keyId);
    if (set.size === 0 && typeof state.onNoteUp === 'function') {
      state.onNoteUp(keyId);
    }
  }

  function keyIdFromPoint(clientX, clientY) {
    var hit = document.elementFromPoint(clientX, clientY);
    if (!hit) return null;
    var keyEl = hit.closest ? hit.closest('[data-key-id]') : null;
    if (!keyEl || !state.bedEl || !state.bedEl.contains(keyEl)) return null;
    return keyEl.getAttribute('data-key-id');
  }

  function handlePointerDown(e) {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    var keyId = keyIdFromPoint(e.clientX, e.clientY);
    if (!keyId) return;
    e.preventDefault();
    if (state.pointerToKey.has(e.pointerId)) {
      var prevKey = state.pointerToKey.get(e.pointerId);
      if (prevKey) releaseKeySource(prevKey, 'p:' + e.pointerId);
      state.pointerToKey.delete(e.pointerId);
    }
    if (state.bedEl && state.bedEl.setPointerCapture) {
      try { state.bedEl.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    }
    state.pointerToKey.set(e.pointerId, keyId);
    pressKeySource(keyId, 'p:' + e.pointerId);
  }

  function handlePointerMove(e) {
    if (!state.pointerToKey.has(e.pointerId)) return;
    e.preventDefault();
    var oldKey = state.pointerToKey.get(e.pointerId);
    var newKey = keyIdFromPoint(e.clientX, e.clientY);
    if (newKey === oldKey) return;
    if (oldKey) {
      releaseKeySource(oldKey, 'p:' + e.pointerId);
    }
    if (newKey) {
      state.pointerToKey.set(e.pointerId, newKey);
      pressKeySource(newKey, 'p:' + e.pointerId);
    } else {
      state.pointerToKey.set(e.pointerId, null);
    }
  }

  function handlePointerUp(e) {
    if (!state.pointerToKey.has(e.pointerId)) return;
    e.preventDefault();
    var oldKey = state.pointerToKey.get(e.pointerId);
    state.pointerToKey.delete(e.pointerId);
    if (oldKey) {
      releaseKeySource(oldKey, 'p:' + e.pointerId);
    }
    if (state.bedEl && state.bedEl.releasePointerCapture) {
      try { state.bedEl.releasePointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    }
  }

  function lookupKeyboardKey(e) {
    var map = getKeyboardMap();
    if (!map) return null;
    if (e.code && map[e.code]) return map[e.code];
    var k = (e.key || '').toLowerCase();
    if (k && map[k]) return map[k];
    if (e.key && map[e.key]) return map[e.key];
    return null;
  }

  function handleKeyDown(e) {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (isInteractiveTarget(e.target)) return;
    var keyId = lookupKeyboardKey(e);
    if (!keyId || !state.keyEls[keyId]) return;
    var token = e.code || e.key;
    if (state.pressedCodes.has(token)) return;
    state.pressedCodes.set(token, keyId);
    pressKeySource(keyId, 'k:' + token);
  }

  function handleKeyUp(e) {
    var token = e.code || e.key;
    if (!state.pressedCodes.has(token)) return;
    var keyId = state.pressedCodes.get(token);
    state.pressedCodes.delete(token);
    releaseKeySource(keyId, 'k:' + token);
  }

  function renderKeys() {
    var bed = state.bedEl;
    if (!bed) return;
    bed.innerHTML = '';
    state.keyEls = {};
    state.badgeEls = {};

    var whiteCount = state.whiteKeys.length;
    var whiteIndexMap = {};

    state.whiteKeys.forEach(function (wk, idx) {
      whiteIndexMap[wk.id] = idx;
      var el = document.createElement('button');
      el.type = 'button';
      el.className = 'fpo-key-white' + (wk.isMiddleC ? ' is-middle-c' : '');
      el.setAttribute('data-key-id', wk.id);
      el.setAttribute('aria-label', wk.label + (wk.isMiddleC ? ' (Orta DO)' : ''));
      el.tabIndex = -1;
      applyNoteColorVars(el, wk.id);

      var badge = document.createElement('span');
      badge.className = 'fpo-finger-badge';
      badge.setAttribute('aria-hidden', 'true');
      el.appendChild(badge);
      state.badgeEls[wk.id] = badge;

      if (wk.isMiddleC) {
        var crownWrap = document.createElement('span');
        crownWrap.innerHTML = CROWN_SVG;
        crownWrap.style.display = 'flex';
        crownWrap.style.pointerEvents = 'none';
        el.appendChild(crownWrap);
      }

      var labelEl = document.createElement('span');
      labelEl.className = 'fpo-key-label';
      labelEl.textContent = wk.label;
      el.appendChild(labelEl);

      bed.appendChild(el);
      state.keyEls[wk.id] = el;
    });

    // Siyah tuşlar: üstten %54 yükseklik, beyaz tuş genişliğinin %52'si
    var whitePct = 100 / whiteCount;
    var blackWidthPct = whitePct * 0.52;
    state.blackKeys.forEach(function (bk) {
      var afterIdx = whiteIndexMap[bk.afterWhite];
      if (afterIdx === undefined) return;
      var centerPct = (afterIdx + 1) * whitePct;
      var el = document.createElement('button');
      el.type = 'button';
      el.className = 'fpo-key-black';
      el.setAttribute('data-key-id', bk.id);
      el.setAttribute('aria-label', bk.label);
      el.tabIndex = -1;
      applyNoteColorVars(el, bk.id);
      el.style.width = blackWidthPct.toFixed(4) + '%';
      el.style.left = (centerPct - blackWidthPct / 2).toFixed(4) + '%';
      bed.appendChild(el);
      state.keyEls[bk.id] = el;
    });
  }

  function applySongKeysVisual() {
    if (state.bedEl) state.bedEl.classList.toggle('is-free', !state.activeSongKeys.size);
    state.whiteKeys.forEach(function (wk) {
      var el = state.keyEls[wk.id];
      if (!el) return;
      el.classList.toggle('is-song-key', state.activeSongKeys.has(wk.id));
    });
  }

  function applyGuidesVisual() {
    Object.keys(state.keyEls).forEach(function (keyId) {
      var el = state.keyEls[keyId];
      var badge = state.badgeEls[keyId];
      var guide = state.guides.get(keyId);
      el.classList.remove('is-guide-lh', 'is-guide-rh', 'is-pulse');
      el.removeAttribute('data-hand-hint');

      if (badge) {
        badge.classList.remove('is-visible', 'hand-lh', 'hand-rh');
        badge.textContent = '';
      }

      if (guide) {
        var hand = guide.hand === 'lh' ? 'lh' : 'rh';
        el.classList.add('is-guide-' + hand);
        el.setAttribute('data-hand-hint', hand);
        if (guide.pulse !== false) {
          el.classList.add('is-pulse');
        }
        if (badge && guide.finger !== undefined && guide.finger !== null && guide.finger !== '') {
          badge.textContent = String(guide.finger);
          badge.classList.add('is-visible', 'hand-' + hand);
        }
      }
      updatePressedVisual(keyId);
    });
  }

  var Piano = {
    init: function (containerEl, callbacks) {
      if (!containerEl) return;
      injectStyles();

      state.container = containerEl;
      state.onNoteDown = callbacks && callbacks.onNoteDown || null;
      state.onNoteUp = callbacks && callbacks.onNoteUp || null;
      state.whiteKeys = normalizeWhiteKeys();
      state.blackKeys = normalizeBlackKeys();
      state.pointerToKey.clear();
      state.keyPointers.clear();
      state.pressedCodes.clear();
      state.autoPressed.clear();
      state.guides.clear();

      var shell = document.createElement('div');
      shell.className = 'fpo-piano-shell';

      var bed = document.createElement('div');
      bed.className = 'fpo-piano-bed';
      shell.appendChild(bed);

      containerEl.innerHTML = '';
      containerEl.appendChild(shell);
      state.bedEl = bed;

      renderKeys();
      applySongKeysVisual();
      applyGuidesVisual();

      bed.addEventListener('pointerdown', handlePointerDown, { passive: false });
      bed.addEventListener('pointermove', handlePointerMove, { passive: false });
      bed.addEventListener('pointerup', handlePointerUp, { passive: false });
      bed.addEventListener('pointercancel', handlePointerUp, { passive: false });
      bed.addEventListener('lostpointercapture', handlePointerUp, { passive: false });

      if (!state.bound) {
        state.bound = true;
        global.addEventListener('keydown', handleKeyDown);
        global.addEventListener('keyup', handleKeyUp);
        global.addEventListener('pointerup', handlePointerUp, { passive: false });
        global.addEventListener('pointercancel', handlePointerUp, { passive: false });
        global.addEventListener('blur', function () {
          Piano.clearPressed();
        });
        document.addEventListener('visibilitychange', function () {
          if (document.hidden) Piano.clearPressed();
        });
      }
    },

    setActiveSongKeys: function (keyIds) {
      state.activeSongKeys = new Set(Array.isArray(keyIds) ? keyIds : []);
      applySongKeysVisual();
    },

    setGuides: function (list) {
      var next = new Map();
      if (Array.isArray(list)) {
        list.forEach(function (g) {
          var id = g && (g.keyId || g.key);
          // Only the nearest pulse matters when a phrase repeats the same key.
          if (!id || next.has(id) || g.pulse === false) return;
          next.set(id, { keyId: id, hand: g.hand === 'lh' ? 'lh' : 'rh', finger: g.finger, pulse: true });
        });
      }
      var changed = state.guides.size !== next.size;
      next.forEach(function (g, id) {
        var old = state.guides.get(id);
        if (!old || old.hand !== g.hand || old.finger !== g.finger) changed = true;
      });
      if (!changed) return;
      state.guides = next;
      applyGuidesVisual();
    },

    setAutoPressed: function (keyId, hand, on) {
      if (!keyId) return;
      if (on) {
        state.autoPressed.set(keyId, hand === 'lh' ? 'lh' : 'rh');
      } else {
        state.autoPressed.delete(keyId);
      }
      updatePressedVisual(keyId);
    },

    getKeyRects: function () {
      var rects = {};
      state.whiteKeys.forEach(function (wk) {
        var el = state.keyEls[wk.id];
        if (!el) return;
        var r = el.getBoundingClientRect();
        rects[wk.id] = {
          x: r.left,
          w: r.width,
          cx: r.left + r.width / 2,
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom,
          height: r.height
        };
      });
      // Black keys straddle two lanes. Only active ones need an effects origin.
      state.blackKeys.forEach(function (bk) {
        if (!state.keyPointers.has(bk.id) && !state.autoPressed.has(bk.id)) return;
        var key = state.keyEls[bk.id];
        if (!key) return;
        var r = key.getBoundingClientRect();
        rects[bk.id] = { x: r.left, w: r.width, cx: r.left + r.width / 2 };
      });
      return rects;
    },

    clearPressed: function () {
      var activeKeys = Array.from(state.keyPointers.keys());
      state.pointerToKey.clear();
      state.pressedCodes.clear();
      state.keyPointers.clear();
      state.autoPressed.clear();
      activeKeys.forEach(function (keyId) {
        updatePressedVisual(keyId);
        if (typeof state.onNoteUp === 'function') {
          state.onNoteUp(keyId);
        }
      });
      Object.keys(state.keyEls).forEach(function (keyId) {
        updatePressedVisual(keyId);
      });
    }
  };

  global.FPO.Piano = Piano;
})(window);
