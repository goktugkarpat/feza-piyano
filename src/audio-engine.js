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
          reverbSend.gain.value = 0.105;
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
    if (muted && !ctx) sounding.forEach(function (voice) { voice.stop(); });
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

  // Prepare the two dynamics before the first touch, without opening the speakers.
  var samples = {H: [], L: []};
  var sounding = new Set();
  async function preparePiano() {
    var Decoder = global.OfflineAudioContext || global.webkitOfflineAudioContext;
    if (!FPO.upright || !Decoder) return 0;
    var decoder = new Decoder(2, 1, 44100);
    await Promise.all(Object.keys(FPO.upright).map(async function (id) {
      try {
        var bytes = Uint8Array.from(atob(FPO.upright[id]), function (c) { return c.charCodeAt(0); });
        var buf = await decoder.decodeAudioData(bytes.buffer);
        var a = buf.getChannelData(0), b = buf.getChannelData(1), i = 0;
        while (i < buf.sampleRate / 8 && Math.max(Math.abs(a[i]), Math.abs(b[i])) < .005) i++;
        samples[id.slice(-1)].push({root: parseInt(id,10), buf: buf, offset: Math.max(0,i / buf.sampleRate - .002)});
      } catch (_) { /* use the oscillator piano if decoding is unavailable */ }
    }));
    return samples.H.length + samples.L.length;
  }
  var pianoReady = preparePiano().catch(function () { return 0; });

  // Small pitch offsets in cents, measured on the stable portion of each
  // source recording. Keep the two dynamic layers in tune with one another.
  var tuning = {39:13,42:22,45:17,47:9,48:6,51:12,54:13,57:5,59:6,60:5,63:5,66:1,69:3};
  function speedFor(midi,root) {
    return Math.pow(2,(midi - root + (tuning[root] || 0) / 100) / 12);
  }
  function sampledVoice(midi, vel, duration, held) {
    var list = samples[vel >= .78 ? 'H' : 'L'];
    if (!list.length) return null;
    var tone = list.reduce(function (a,b) {
      return Math.abs(a.root-midi) <= Math.abs(b.root-midi) ? a : b;
    });
    if (Math.abs(tone.root-midi) > 5) return null;
    var src = ctx.createBufferSource(), amp = ctx.createGain(), start = ctx.currentTime;
    src.buffer = tone.buf;
    src.playbackRate.value = speedFor(midi,tone.root);
    amp.gain.value = .82 * vel;
    src.connect(amp);
    amp.connect(masterGain);
    if (reverbSend) amp.connect(reverbSend);
    function release(time, tail) {
      amp.gain.cancelScheduledValues(time);
      amp.gain.setTargetAtTime(0, time, tail/6);
      src.stop(time+tail);
    }
    var voice = {retime: function (remaining) {
      if (!sounding.has(voice)) return;
      amp.gain.cancelScheduledValues(ctx.currentTime);
      release(ctx.currentTime + remaining, .12);
    }, stop: function (tail) {
      if (sounding.has(voice)) release(Math.max(start+.085,ctx.currentTime),tail || .24);
    }};
    src.onended = function () { sounding.delete(voice); src.disconnect(); amp.disconnect(); };
    src.start(start, tone.offset);
    sounding.add(voice);
    if (!held) release(start+Math.max(.08, duration || .4), .12);
    return voice;
  }

  // Some embedded browsers can play MP3s but have no Web Audio API.
  // Keep the same tuning and key lengths there, including on file://.
  function mediaVoice(keyId, duration, velocity, held) {
    var quiet = {stop: function () {}};
    if (!FPO.upright || !global.Audio || muted) return quiet;
    var midi = getFreqAndMidi(keyId).midi;
    var layer = velocity >= .78 ? 'H' : 'L';
    var best = null, distance = Infinity;
    Object.keys(FPO.upright).forEach(function(id) {
      var d = Math.abs(parseInt(id,10) - midi);
      if (id.slice(-1) === layer && d < distance) { best = id; distance = d; }
    });
    if (!best) return quiet;
    var el = new global.Audio();
    el.preservesPitch = false;
    el.webkitPreservesPitch = false;
    el.src = 'data:audio/mpeg;base64,' + FPO.upright[best];
    el.playbackRate = speedFor(midi,parseInt(best,10));
    var level = .72 * clamp(velocity, .05, 1);
    el.volume = level;
    var timer, fading = false;
    function dispose() {
      clearTimeout(timer);
      el.onended = el.onerror = null;
      el.pause();
      sounding.delete(voice);
    }
    function stop(tail) {
      if (muted || !tail) return dispose();
      if (fading) return;
      fading = true;
      clearTimeout(timer);
      var at = performance.now();
      function fade() {
        var ratio = 1 - (performance.now() - at) / (1000 * tail);
        if (ratio <= 0) return dispose();
        el.volume = level * ratio * ratio;
        timer = setTimeout(fade, 15);
      }
      fade();
    }
    function retime(sec) {
      if (fading || !sounding.has(voice)) return;
      clearTimeout(timer);
      timer = setTimeout(function () { stop(.12); }, sec*1000);
    }
    var voice = {stop:stop, retime:retime};
    if (sounding.size >= 16) sounding.values().next().value.stop();
    sounding.add(voice);
    el.onerror = el.onended = dispose;
    if (!held) retime(duration);
    try {
      var started = el.play();
      if (started && started.catch) started.catch(dispose);
    } catch (_) { dispose(); }
    return voice;
  }

  function createPianoVoice(keyId, durationSec, velocity, isHeld) {
    var audioCtx = init();
    if (muted) return {stop:function () {}};
    if (!audioCtx || !masterGain) return mediaVoice(keyId, durationSec, velocity, isHeld);

    var vel = clamp(typeof velocity === 'number' ? velocity : 0.85, 0.05, 1.0);
    var info = getFreqAndMidi(keyId);
    var freq = info.freq;
    var midi = info.midi;
    var sample = sampledVoice(midi,vel,durationSec,isHeld);
    if (sample) return sample;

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
    var peak = down ? 0.115 : 0.065;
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
      cg.gain.setValueAtTime(down ? 0.045 : 0.022, t0);
      cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.014);
      click.connect(cf);
      cf.connect(cg);
      cg.connect(masterGain);
      click.start(t0);
      click.stop(t0 + 0.02);
    }
  }

  function playAccompanimentChord(chordNotes, durationSec) {
    if (muted || !chordNotes || !chordNotes.length) return;

    var dur = (typeof durationSec === 'number' && isFinite(durationSec)) ? Math.max(0.1, durationSec) : 0.45;
    chordNotes.forEach(function (key) { createPianoVoice(key, dur, .185, false); });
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

    // Correct notes should be heard on their own, without extra pitches.
    if (type === 'pop') {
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
        playChimeNote(audioCtx, notes[i], at, isLast ? 0.95 : 0.42, isLast ? 0.068 : 0.05, 'triangle');
        playChimeNote(audioCtx, notes[i] * 2, at + 0.01, isLast ? 0.85 : 0.3, isLast ? 0.024 : 0.014, 'sine');
      }
      // Hafif akor desteği
      playAccompanimentChord(['C4', 'E4', 'G4'], 0.85);
    }
  }

  FPO.Audio = {
    ready: pianoReady,
    silence: function () { sounding.forEach(function (voice) { voice.stop(.08); }); },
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
