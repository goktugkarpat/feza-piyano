/* Feza Piyano Sahnesi - Web Audio akustik piyano sentezleyici ve efekt motoru */
(function (global) {
  'use strict';

  var FPO = global.FPO = global.FPO || {};

  var NOTE_OFFSETS = {
    C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11
  };

  var ctx = null;
  var masterGain = null;
  var compressor = null;
  var reverbNode = null;
  var reverbSend = null;
  var noiseBuffer = null;
  var activeVoices = Object.create(null);

  var muted = false;
  try {
    muted = /[?&]sessiz(=|&|$)/.test((global.location && global.location.search) || '');
  } catch (e) {
    muted = false;
  }

  function clamp(val, min, max) {
    return val < min ? min : (val > max ? max : val);
  }

  function parseMidiFallback(keyId) {
    if (typeof keyId === 'number' && isFinite(keyId)) {
      return keyId;
    }
    var s = String(keyId || '').trim();
    var m = s.match(/^([A-Ga-g])([#b]?)(-?\d+)$/);
    if (!m) {
      return 60; // C4 güvenli varsayılan
    }
    var base = NOTE_OFFSETS[m[1].toUpperCase()];
    if (base === undefined) return 60;
    var acc = m[2] === '#' ? 1 : (m[2] === 'b' ? -1 : 0);
    var oct = parseInt(m[3], 10);
    return (oct + 1) * 12 + base + acc;
  }

  function getFreqAndMidi(keyId) {
    var midi = parseMidiFallback(keyId);
    var freq = null;
    if (FPO.Theory && typeof FPO.Theory.noteToFreq === 'function') {
      try {
        var f = FPO.Theory.noteToFreq(keyId);
        if (typeof f === 'number' && isFinite(f) && f > 0) {
          freq = f;
          if (typeof keyId !== 'number') {
            midi = 69 + 12 * (Math.log(freq / 440) / Math.LN2);
          }
        }
      } catch (e) {
        freq = null;
      }
    }
    if (freq === null) {
      freq = 440 * Math.pow(2, (midi - 69) / 12);
    }
    return { freq: freq, midi: midi };
  }

  function createNoiseBuffer(audioCtx, durationSec) {
    var length = Math.max(1, Math.floor(audioCtx.sampleRate * durationSec));
    var buf = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  function createRoomImpulse(audioCtx, seconds, decay) {
    var length = Math.max(1, Math.floor(audioCtx.sampleRate * seconds));
    var impulse = audioCtx.createBuffer(2, length, audioCtx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var data = impulse.getChannelData(ch);
      var lp = 0;
      for (var i = 0; i < length; i++) {
        var env = Math.pow(1 - i / length, decay);
        var white = Math.random() * 2 - 1;
        // Hafif alçak geçiren yumuşatma: sıcak oda yankısı
        lp = lp * 0.72 + white * 0.28;
        data[i] = lp * env;
      }
    }
    return impulse;
  }

  function init() {
    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    if (!ctx) {
      try {
        ctx = new AudioCtx();

        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -14;
        compressor.knee.value = 18;
        compressor.ratio.value = 4;
        compressor.attack.value = 0.004;
        compressor.release.value = 0.14;

        masterGain = ctx.createGain();
        masterGain.gain.value = muted ? 0 : 0.85;

        masterGain.connect(compressor);
        compressor.connect(ctx.destination);

        noiseBuffer = createNoiseBuffer(ctx, 0.08);

        // Küçük oda yankısı (güvenli try/catch)
        try {
          reverbNode = ctx.createConvolver();
          reverbNode.buffer = createRoomImpulse(ctx, 0.65, 2.8);
          reverbSend = ctx.createGain();
          reverbSend.gain.value = 0.2;
          reverbSend.connect(reverbNode);
          reverbNode.connect(masterGain);
        } catch (reverbErr) {
          reverbNode = null;
          reverbSend = null;
        }
      } catch (err) {
        ctx = null;
        return null;
      }
    }

    if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      try {
        var p = ctx.resume();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {});
        }
      } catch (resumeErr) {
        // Otomatik oynatma kısıtı sessizce yoksayılır
      }
    }
    return ctx;
  }

  function isMuted() {
    return muted;
  }

  function setMuted(flag) {
    muted = Boolean(flag);
    if (masterGain && ctx) {
      var t = ctx.currentTime;
      try {
        masterGain.gain.cancelScheduledValues(t);
        masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, t, 0.015);
      } catch (e) {
        masterGain.gain.value = muted ? 0 : 0.85;
      }
    }
    if (muted) {
      var keys = Object.keys(activeVoices);
      for (var i = 0; i < keys.length; i++) {
        noteOff(keys[i]);
      }
    }
  }

  function now() {
    if (ctx) {
      return ctx.currentTime;
    }
    if (global.performance && typeof global.performance.now === 'function') {
      return global.performance.now() / 1000;
    }
    return Date.now() / 1000;
  }

  function createPianoVoice(keyId, durationSec, velocity, isHeld) {
    var audioCtx = init();
    if (!audioCtx || muted || !masterGain) {
      return { stop: function () {} };
    }

    var vel = clamp(typeof velocity === 'number' ? velocity : 0.85, 0.05, 1.0);
    var info = getFreqAndMidi(keyId);
    var freq = info.freq;
    var midi = info.midi;

    // 0 = bas (C2 civarı), 1 = tiz (C6 civarı)
    var reg = clamp((midi - 36) / 48, 0, 1);

    var t0 = audioCtx.currentTime;
    var naturalDecay = 2.6 - reg * 1.45; // bas notalar daha uzun ve dolgun
    var voiceGain = audioCtx.createGain();
    var filter = audioCtx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.Q.value = 0.7;
    var peakCutoff = clamp(freq * (3.8 + vel * 3.2 + (1 - reg) * 1.2), 650, 7600);
    var sustainCutoff = clamp(freq * (1.9 + reg * 1.1), 420, 3400);
    filter.frequency.setValueAtTime(peakCutoff, t0);
    filter.frequency.exponentialRampToValueAtTime(sustainCutoff, t0 + 0.24 + (1 - reg) * 0.16);

    var peakLevel = (0.34 + (1 - reg) * 0.06) * vel;
    voiceGain.gain.setValueAtTime(0.0001, t0);
    voiceGain.gain.linearRampToValueAtTime(peakLevel, t0 + 0.006);
    voiceGain.gain.exponentialRampToValueAtTime(Math.max(0.0008, peakLevel * 0.62), t0 + 0.14);

    filter.connect(voiceGain);
    voiceGain.connect(masterGain);
    if (reverbSend) {
      voiceGain.connect(reverbSend);
    }

    var oscs = [];
    // Hafif akustik inharmonisite (gerçek tel hissi)
    var B = 0.00016 + reg * 0.00012;
    var partials = [
      { mult: 1, type: 'sine', gain: 0.62, detune: 0 },
      { mult: 2, type: 'sine', gain: 0.28 + (1 - reg) * 0.08, detune: 0.9 },
      { mult: 3, type: 'sine', gain: 0.13 + (1 - reg) * 0.05, detune: -1.1 },
      { mult: 4, type: 'triangle', gain: 0.045 + reg * 0.025, detune: 1.4 }
    ];

    for (var i = 0; i < partials.length; i++) {
      var p = partials[i];
      var pf = freq * p.mult * (1 + B * p.mult * p.mult);
      if (pf >= audioCtx.sampleRate * 0.45) continue;
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(pf, t0);
      if (p.detune) osc.detune.setValueAtTime(p.detune, t0);
      g.gain.setValueAtTime(p.gain, t0);
      // Üst harmonikler biraz daha hızlı sönümlenir -> sıcak piyano karakteri
      if (p.mult > 1) {
        var hDecay = naturalDecay / (0.85 + p.mult * 0.55);
        g.gain.exponentialRampToValueAtTime(0.0005, t0 + hDecay);
      }
      osc.connect(g);
      g.connect(filter);
      osc.start(t0);
      oscs.push(osc);
    }

    // Yumuşak keçe çekiç atağı (kısa filtrelenmiş gürültü)
    var hammer = null;
    if (noiseBuffer) {
      hammer = audioCtx.createBufferSource();
      hammer.buffer = noiseBuffer;
      var hFilter = audioCtx.createBiquadFilter();
      hFilter.type = 'bandpass';
      hFilter.frequency.value = clamp(freq * 3.0 + 900, 1200, 4200);
      hFilter.Q.value = 1.2;
      var hGain = audioCtx.createGain();
      var hLevel = 0.065 * vel;
      hGain.gain.setValueAtTime(0.0001, t0);
      hGain.gain.linearRampToValueAtTime(hLevel, t0 + 0.002);
      hGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.022);
      hammer.connect(hFilter);
      hFilter.connect(hGain);
      hGain.connect(filter);
      hammer.start(t0);
      hammer.stop(t0 + 0.03);
    }

    var stopped = false;

    function stopVoice(releaseSec) {
      if (stopped) return;
      stopped = true;
      var rel = clamp(typeof releaseSec === 'number' ? releaseSec : 0.16, 0.02, 0.8);
      var rt = audioCtx.currentTime;
      try {
        voiceGain.gain.cancelScheduledValues(rt);
        voiceGain.gain.setValueAtTime(Math.max(0.0001, voiceGain.gain.value), rt);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, rt + rel);
      } catch (e) {
        // yoksay
      }
      var endAt = rt + rel + 0.04;
      for (var k = 0; k < oscs.length; k++) {
        try {
          oscs[k].stop(endAt);
        } catch (e2) {
          // zaten durmuş
        }
      }
      if (hammer) {
        try {
          hammer.stop(endAt);
        } catch (e3) {
          // zaten durmuş
        }
      }
      setTimeout(function () {
        try {
          voiceGain.disconnect();
          filter.disconnect();
        } catch (e4) {
          // yoksay
        }
      }, Math.ceil((rel + 0.1) * 1000));
    }

    if (isHeld) {
      // Basılı tutulsa bile sonsuza dek açık kalmasın, doğal olarak sönümlensin
      voiceGain.gain.exponentialRampToValueAtTime(0.0008, t0 + naturalDecay * 1.4);
    } else {
      var dur = Math.max(0.08, typeof durationSec === 'number' ? durationSec : 0.65);
      var releaseStart = t0 + dur;
      var autoRel = clamp(0.18 + (1 - reg) * 0.1, 0.14, 0.34);
      voiceGain.gain.exponentialRampToValueAtTime(Math.max(0.0008, peakLevel * 0.25), releaseStart);
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, releaseStart + autoRel);
      var stopAt = releaseStart + autoRel + 0.04;
      for (var j = 0; j < oscs.length; j++) {
        oscs[j].stop(stopAt);
      }
      setTimeout(function () {
        stopped = true;
        try {
          voiceGain.disconnect();
          filter.disconnect();
        } catch (e5) {
          // yoksay
        }
      }, Math.ceil((dur + autoRel + 0.12) * 1000));
    }

    return {
      stop: function (rel) {
        stopVoice(rel);
      }
    };
  }

  function playPiano(keyId, durationSec, velocity) {
    var dur = (typeof durationSec === 'number' && isFinite(durationSec)) ? durationSec : 0.65;
    var vel = (typeof velocity === 'number' && isFinite(velocity)) ? velocity : 0.85;
    return createPianoVoice(keyId, dur, vel, false);
  }

  function noteOn(keyId, velocity) {
    var id = String(keyId);
    if (activeVoices[id]) {
      activeVoices[id].stop(0.035);
      delete activeVoices[id];
    }
    var vel = (typeof velocity === 'number' && isFinite(velocity)) ? velocity : 0.9;
    var handle = createPianoVoice(keyId, 3.0, vel, true);
    activeVoices[id] = handle;
    return handle;
  }

  function noteOff(keyId) {
    var id = String(keyId);
    var handle = activeVoices[id];
    if (handle) {
      delete activeVoices[id];
      handle.stop(0.2);
    }
  }

  function playMetronome(isDownbeat) {
    var audioCtx = init();
    if (!audioCtx || muted || !masterGain) return;

    var t0 = audioCtx.currentTime;
    var down = Boolean(isDownbeat);
    var baseFreq = down ? 860 : 650;
    var peak = down ? 0.24 : 0.13;
    var decay = down ? 0.075 : 0.05;

    // Ahşap blok (woodblock) tınısı: iki rezonant ton + yumuşak darbe
    var g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
    g.connect(masterGain);

    var osc1 = audioCtx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(baseFreq, t0);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq * 0.9, t0 + decay);

    var osc2 = audioCtx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(baseFreq * 1.49, t0);
    var o2g = audioCtx.createGain();
    o2g.gain.value = 0.22;

    osc1.connect(g);
    osc2.connect(o2g);
    o2g.connect(g);

    osc1.start(t0);
    osc2.start(t0);
    osc1.stop(t0 + decay + 0.02);
    osc2.stop(t0 + decay + 0.02);

    if (noiseBuffer) {
      var click = audioCtx.createBufferSource();
      click.buffer = noiseBuffer;
      var cf = audioCtx.createBiquadFilter();
      cf.type = 'bandpass';
      cf.frequency.value = down ? 1800 : 1350;
      cf.Q.value = 3.2;
      var cg = audioCtx.createGain();
      cg.gain.setValueAtTime(down ? 0.1 : 0.05, t0);
      cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.014);
      click.connect(cf);
      cf.connect(cg);
      cg.connect(masterGain);
      click.start(t0);
      click.stop(t0 + 0.02);
    }
  }

  function playAccompanimentChord(chordNotes, durationSec) {
    var audioCtx = init();
    if (!audioCtx || muted || !masterGain || !chordNotes || !chordNotes.length) return;

    var dur = (typeof durationSec === 'number' && isFinite(durationSec)) ? Math.max(0.1, durationSec) : 0.45;
    var t0 = audioCtx.currentTime;
    var perNoteGain = clamp(0.2 / Math.max(2, chordNotes.length), 0.05, 0.09);

    var chordFilter = audioCtx.createBiquadFilter();
    chordFilter.type = 'lowpass';
    chordFilter.frequency.setValueAtTime(1150, t0);
    chordFilter.frequency.exponentialRampToValueAtTime(620, t0 + dur);
    chordFilter.Q.value = 0.6;

    var chordEnv = audioCtx.createGain();
    chordEnv.gain.setValueAtTime(0.0001, t0);
    chordEnv.gain.linearRampToValueAtTime(perNoteGain, t0 + 0.016);
    chordEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.08);

    chordFilter.connect(chordEnv);
    chordEnv.connect(masterGain);
    if (reverbSend) {
      chordEnv.connect(reverbSend);
    }

    for (var i = 0; i < chordNotes.length; i++) {
      var info = getFreqAndMidi(chordNotes[i]);
      var osc = audioCtx.createOscillator();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(info.freq, t0);
      osc.connect(chordFilter);
      osc.start(t0);
      osc.stop(t0 + dur + 0.12);
    }
  }

  function playChimeNote(audioCtx, freq, startTime, duration, volume, type) {
    var osc = audioCtx.createOscillator();
    var g = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(volume, startTime + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(g);
    g.connect(masterGain);
    if (reverbSend) {
      g.connect(reverbSend);
    }
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  function playSfx(type) {
    var audioCtx = init();
    if (!audioCtx || muted || !masterGain) return;

    var t0 = audioCtx.currentTime;

    if (type === 'hit') {
      // Yumuşak parıltılı zil / çınlama
      playChimeNote(audioCtx, 1046.5, t0, 0.22, 0.09, 'sine'); // C6
      playChimeNote(audioCtx, 1568.0, t0 + 0.015, 0.26, 0.045, 'sine'); // G6
    } else if (type === 'great') {
      // 2 notalı tatlı yıldız arpı
      playChimeNote(audioCtx, 1174.7, t0, 0.28, 0.095, 'sine'); // D6
      playChimeNote(audioCtx, 1760.0, t0 + 0.065, 0.36, 0.085, 'sine'); // A6
      playChimeNote(audioCtx, 2349.3, t0 + 0.09, 0.28, 0.03, 'triangle'); // D7 ışıltı
    } else if (type === 'pop') {
      // Yumuşak baloncuk / tık
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, t0);
      osc.frequency.exponentialRampToValueAtTime(680, t0 + 0.06);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.14, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.075);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.09);
    } else if (type === 'fanfare') {
      // Neşeli 5 notalı marş final akoru + ışıltı
      var notes = [523.25, 659.25, 783.99, 1046.5, 1318.51]; // C5 E5 G5 C6 E6
      var step = 0.095;
      for (var i = 0; i < notes.length; i++) {
        var at = t0 + i * step;
        var isLast = i === notes.length - 1;
        playChimeNote(audioCtx, notes[i], at, isLast ? 0.95 : 0.42, isLast ? 0.14 : 0.11, 'triangle');
        playChimeNote(audioCtx, notes[i] * 2, at + 0.01, isLast ? 0.85 : 0.3, isLast ? 0.06 : 0.035, 'sine');
      }
      // Hafif akor desteği
      playAccompanimentChord(['C4', 'E4', 'G4'], 0.85);
    }
  }

  FPO.Audio = {
    init: init,
    isMuted: isMuted,
    setMuted: setMuted,
    playPiano: playPiano,
    noteOn: noteOn,
    noteOff: noteOff,
    playMetronome: playMetronome,
    playAccompanimentChord: playAccompanimentChord,
    playSfx: playSfx,
    now: now
  };
})(window);
