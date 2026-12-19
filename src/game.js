/**
 * Feza'nın Piyano Sahnesi — Oyun Orkestratörü (window.FPO.Game)
 * file:// uyumlu, ES module yok.
 */
(function () {
  'use strict';

  var FPO = window.FPO = window.FPO || {};

  // --- Sabitler ---
  var DEFAULT_SONG_ID = 'tren';
  var SONG_ORDER = [
    'tren',
    'gel-keyfim-gel',
    'yasli-cucelerin-marsi',
    'ari-viz-viz',
    'ceviz-adam'
  ];
  var DEFAULT_MODE = 'play-mode';
  var DEFAULT_PLAY_STYLE = 'wait';
  var SAVE_KEY = 'feza-piyano:konser:1';
  var progress = {last: DEFAULT_SONG_ID, best: {}};
  var trouble = {};
  var freeTake = [];
  var preview = null;
  function restoreProgress() {
    try {
      var saved = JSON.parse(window.localStorage.getItem(SAVE_KEY) || '{}');
      if (SONG_ORDER.indexOf(saved.last) !== -1) progress.last = saved.last;
      SONG_ORDER.forEach(function (id) {
        var rating = saved.best && saved.best[id];
        if ([1,2,3].indexOf(rating) !== -1) progress.best[id] = rating;
      });
    } catch (_) { /* Gizli sekmede kayıt kapalı olabilir. */ }
  }
  function saveProgress() {
    progress.last = state.songId;
    try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch (_) {}
  }
  var GREAT_WINDOW_MS = 220;
  var HIT_WINDOW_MS = 420;
  var END_TAIL_BEATS = 1.5;
  var MAX_DT = 0.05; // saniye (sekme değişince sıçramayı önler)
  var NOTE_NAMES_TR = {
    C: 'DO',
    D: 'RE',
    E: 'Mİ',
    F: 'FA',
    G: 'SOL',
    A: 'LA',
    B: 'Sİ'
  };

  var HAND_LABELS_TR = {
    left: 'Sol El',
    right: 'Sağ El'
  };

  var MODE_ORDER = ['listen', 'play-mode', 'free'];
  var PLAY_STYLE_ORDER = ['wait', 'rhythm'];

  var MODE_NEXT_LABEL = {
    listen: 'Çal · Bekle',
    learn: 'Ritimle Çal',
    play: 'Serbest Çal',
    free: 'Çal · Bekle'
  };

  // --- Modül Durumu ---
  var dom = {};
  var rafId = null;
  var lastFrameMs = 0;
  var menuCloseTimer = null;

  var state = {
    started: false,
    songId: DEFAULT_SONG_ID,
    song: null,
    mode: DEFAULT_MODE,            // 'listen' | 'play-mode' | 'free'
    playStyle: DEFAULT_PLAY_STYLE, // 'wait' | 'rhythm' (yalnızca play-mode için)
    tempoMode: 'slow', // 'very-slow' (1) | 'slow' (2) | 'normal' (3)
    bpm: 68,
    muted: false,
    playing: false,
    paused: false,
    finished: false,
    beat: 0,
    prevBeat: 0,
    countInBeats: 4,
    inCountIn: false,
    waiting: false,
    waitingNotes: [],
    hitMap: {},          // note.id -> 'great' | 'hit' | 'miss' | 'auto'
    autoPlayedMap: {},   // note.id -> true
    chordPlayedMap: {},  // chord index -> true
    lastMetronomeInt: -999,
    lastCountInLabel: '',
    autoPressed: {},     // keyId -> { hand, releaseAtMs }
    pressedKeys: {},     // keyId -> { hand, pressedAtMs }
    liveNotes: [],       // Serbest mod ve canlı porte için son basılan notalar
    guides: [],          // [{ key, hand, finger, noteId, pulse }]
    score: 0,
    greatCount: 0,
    hitCount: 0,
    missCount: 0,
    streak: 0,
    maxStreak: 0,
    freeNotesPlayed: 0,
    bannerText: '',
    bannerTone: 'info',
    bannerUntilMs: 0,
    lastHitMs: 0,
    lastHand: 'right',
    nowMs: 0
  };

  // --- Yardımcı Fonksiyonlar ---
  function safeCall(obj, method) {
    if (!obj || typeof obj[method] !== 'function') {
      return undefined;
    }
    var args = Array.prototype.slice.call(arguments, 2);
    try {
      return obj[method].apply(obj, args);
    } catch (err) {
      if (window.console && console.warn) {
        console.warn('[FPO.Game] ' + method + ' hatası:', err);
      }
      return undefined;
    }
  }

  function detectSilentParam() {
    try {
      if (window.URLSearchParams) {
        var params = new URLSearchParams(window.location.search || '');
        if (params.has('sessiz')) {
          return true;
        }
      }
    } catch (e) {
      // file:// veya eski tarayıcı yedeği
    }
    return /[?&]sessiz(=|&|$)/i.test(window.location.search || '');
  }

  function getNoteInfo(keyId) {
    var info = safeCall(FPO.Theory, 'getKeyInfo', keyId);
    if (info) {
      return info;
    }
    var match = String(keyId || '').match(/^([A-Ga-g])(#|b)?(\d)?$/);
    var letter = match ? match[1].toUpperCase() : 'C';
    var baseName = NOTE_NAMES_TR[letter] || letter;
    var accidental = match && match[2] === '#' ? '#' : (match && match[2] === 'b' ? 'b' : '');
    return {
      id: keyId,
      name: baseName + accidental,
      label: baseName + accidental,
      tr: baseName + accidental
    };
  }

  function getNoteDisplayName(keyId) {
    var info = getNoteInfo(keyId);
    var raw = info.tr || info.label || info.noteName || info.name || '';
    if (!raw) {
      var m = String(keyId || '').match(/^([A-Ga-g])/);
      raw = m ? (NOTE_NAMES_TR[m[1].toUpperCase()] || m[1].toUpperCase()) : String(keyId || '');
    }
    return String(raw).replace(/\d+$/, '');
  }

  function getHandForKey(keyId) {
    if (state.song && state.song.notes) {
      for (var i = 0; i < state.song.notes.length; i++) {
        if (state.song.notes[i].key === keyId && state.song.notes[i].hand) {
          return state.song.notes[i].hand;
        }
      }
    }
    var m = String(keyId || '').match(/(\d)$/);
    var octave = m ? parseInt(m[1], 10) : 4;
    return octave < 4 ? 'left' : 'right';
  }

  function formatGuideBanner(note) {
    var handText = HAND_LABELS_TR[note.hand] || (note.hand === 'left' ? 'Sol El' : 'Sağ El');
    var noteText = getNoteDisplayName(note.key);
    var fingerPart = note.finger ? ' (' + note.finger + ')' : '';
    return handText + ' · ' + noteText + fingerPart;
  }

  function getCountInLabels(song) {
    var count = (song && song.countInBeats) ? song.countInBeats : 4;
    var labels = [];
    for (var i = 1; i <= count; i++) {
      labels.push(String(i));
    }
    return labels;
  }

  function getBeatsPerMeasure(song) {
    if (!song || !song.timeSig) {
      return 2;
    }
    if (Array.isArray(song.timeSig)) {
      return parseInt(song.timeSig[0], 10) || 2;
    }
    var parts = String(song.timeSig).split('/');
    return parseInt(parts[0], 10) || 2;
  }

  function beatsToSeconds(beats) {
    var bpm = state.bpm > 0 ? state.bpm : 68;
    return (beats * 60) / bpm;
  }

  function beatsToMs(beats) {
    return beatsToSeconds(beats) * 1000;
  }

  function getEffectiveMode() {
    if (state.mode === 'play-mode') {
      return state.playStyle === 'rhythm' ? 'play' : 'learn';
    }
    return state.mode;
  }

  function getBpmForTempo(song, tempoMode) {
    var fallbackSlow = 68;
    var fallbackDefault = 84;
    var slow = (song && song.bpmSlow) ? song.bpmSlow : fallbackSlow;
    var normal = (song && song.bpmDefault) ? song.bpmDefault : fallbackDefault;
    if (tempoMode === 'very-slow') {
      return Math.max(44, Math.round(slow * 0.72));
    }
    if (tempoMode === 'normal') {
      return normal;
    }
    return slow;
  }

  // --- DOM Önbellekleme ---
  function cacheDom() {
    dom.welcomeOverlay = document.getElementById('welcome-overlay');
    dom.btnStart = document.getElementById('btn-start');
    dom.btnMenu = document.getElementById('btn-menu');
    dom.btnMute = document.getElementById('btn-mute');
    dom.btnTempo = document.getElementById('btn-tempo');
    dom.btnPlayPause = document.getElementById('btn-play-pause');
    dom.songTitle = document.getElementById('song-title');
    dom.songBadge = document.getElementById('song-badge');
    dom.songButtons = Array.prototype.slice.call(
      document.querySelectorAll('[data-song-id]')
    );
    dom.scoreStars = document.getElementById('score-stars');
    dom.feedbackBanner = document.getElementById('feedback-banner');
    dom.modeTabs = Array.prototype.slice.call(
      document.querySelectorAll('.mode-tabs [data-mode]')
    );
    dom.playStyleToggle = document.getElementById('play-style-toggle');
    dom.playStyleButtons = Array.prototype.slice.call(
      document.querySelectorAll('#play-style-toggle [data-play-style]')
    );
    dom.menuCanvas = document.getElementById('menu-canvas');
    dom.staffContainer = document.getElementById('staff-container');
    dom.charactersCanvas = document.getElementById('characters-canvas');
    dom.highwayCanvas = document.getElementById('highway-canvas');
    dom.pianoContainer = document.getElementById('piano-container');
    dom.celebrationOverlay = document.getElementById('celebration-overlay');
    dom.celStars = document.getElementById('cel-stars');
    dom.celStats = document.getElementById('cel-stats');
    dom.btnReplay = document.getElementById('btn-replay');
    dom.btnCelNext = document.getElementById('btn-cel-next');
    dom.btnCelMode = document.getElementById('btn-cel-mode');
  }

  // --- UI Güncellemeleri ---
  // Oyun sırasında yazılı uyarı/popup gösterilmez (5 yaş okumadığı için kapalı tutulur).
  function setBanner() {
    state.bannerText = '';
    state.bannerTone = 'info';
    state.bannerUntilMs = 0;
    if (!dom.feedbackBanner) {
      return;
    }
    dom.feedbackBanner.textContent = '';
    dom.feedbackBanner.classList.remove('is-visible');
  }

  function updateMuteUI() {
    if (!dom.btnMute) {
      return;
    }
    dom.btnMute.textContent = state.muted ? '🔇' : '🔊';
    dom.btnMute.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
    dom.btnMute.setAttribute('aria-label', state.muted ? 'Sesi aç' : 'Sesi kapat');
    dom.btnMute.title = state.muted ? 'Sesi aç' : 'Sesi kapat';
    if (state.muted) {
      dom.btnMute.classList.add('is-muted');
    } else {
      dom.btnMute.classList.remove('is-muted');
    }
  }

  function updateTempoUI() {
    var btns = document.querySelectorAll('#tempo-toggle [data-tempo]');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var isActive = b.getAttribute('data-tempo') === state.tempoMode;
      if (isActive) {
        b.classList.add('active');
        b.setAttribute('aria-pressed', 'true');
      } else {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      }
    }
  }

  function updatePlayPauseUI() {
    document.querySelector('.pause-options').hidden = !(state.started && state.playing && state.paused);
    document.getElementById('btn-excerpt').textContent = state.song && state.song.isPractice ? '♫ Tüm şarkı' : '♫ Burayı çalış';
    if (!dom.btnPlayPause) {
      return;
    }
    var effMode = getEffectiveMode();
    if (effMode === 'free') {
      dom.btnPlayPause.textContent = preview ? '■' : '▶';
      dom.btnPlayPause.title = preview ? 'Durdur' : 'Melodimi dinle';
      dom.btnPlayPause.setAttribute('aria-label', dom.btnPlayPause.title);
      dom.btnPlayPause.disabled = !freeTake.length;
      document.getElementById('btn-new-take').hidden = !freeTake.length;
      return;
    }
    dom.btnPlayPause.disabled = false;
    document.getElementById('btn-new-take').hidden = true;
    var isRunning = state.playing && !state.paused && !state.finished;
    dom.btnPlayPause.textContent = isRunning ? '⏸' : '▶';
    dom.btnPlayPause.title = isRunning ? 'Duraklat' : 'Devam et';
    dom.btnPlayPause.setAttribute('aria-label', isRunning ? 'Duraklat' : 'Devam et');
  }

  function updatePlayStyleUI() {
    var showToggle = state.mode === 'play-mode';
    if (dom.playStyleToggle) {
      dom.playStyleToggle.hidden = !showToggle;
      dom.playStyleToggle.style.display = showToggle ? '' : 'none';
      dom.playStyleToggle.setAttribute('aria-hidden', showToggle ? 'false' : 'true');
    }
    for (var i = 0; i < dom.playStyleButtons.length; i++) {
      var btn = dom.playStyleButtons[i];
      var style = btn.getAttribute('data-play-style');
      var isActive = style === state.playStyle;
      if (isActive) {
        btn.classList.add('active', 'is-active');
        btn.setAttribute('aria-selected', 'true');
        btn.setAttribute('aria-pressed', 'true');
      } else {
        btn.classList.remove('active', 'is-active');
        btn.setAttribute('aria-selected', 'false');
        btn.setAttribute('aria-pressed', 'false');
      }
    }
  }

  function updateModeTabsUI() {
    for (var i = 0; i < dom.modeTabs.length; i++) {
      var tab = dom.modeTabs[i];
      var tabMode = tab.getAttribute('data-mode');
      var isActive = tabMode === state.mode;
      if (isActive) {
        tab.classList.add('active', 'is-active');
        tab.setAttribute('aria-selected', 'true');
        tab.setAttribute('aria-pressed', 'true');
      } else {
        tab.classList.remove('active', 'is-active');
        tab.setAttribute('aria-selected', 'false');
        tab.setAttribute('aria-pressed', 'false');
      }
    }
    updatePlayStyleUI();
  }

  function updateSongHeaderUI() {
    if (!state.song) {
      return;
    }
    if (getEffectiveMode() === 'free') {
      dom.songTitle.textContent = 'Benim melodim';
      dom.songBadge.textContent = preview ? 'Dinliyorum' : 'Serbest';
      return;
    }
    if (dom.songTitle) {
      dom.songTitle.textContent = state.song.title || 'Piyano Sahnesi';
    }
    if (dom.songBadge) {
      var ts = Array.isArray(state.song.timeSig) ? state.song.timeSig.join('/') : (state.song.timeSig || '2/4');
      var count = (state.song.notes && state.song.notes.length) || 0;
      dom.songBadge.textContent = ts + ' · ' + count + ' nota';
    }
  }

  function updateScoreUI() {
    if (!dom.scoreStars) {
      return;
    }
    var effMode = getEffectiveMode();
    if (effMode === 'free') {
      dom.scoreStars.textContent = '♫ ' + freeTake.length + '/32';
      return;
    }
    var total = (state.song && state.song.notes && state.song.notes.length) || 0;
    if (effMode === 'listen') {
      var played = Object.keys(state.autoPlayedMap).length;
      dom.scoreStars.textContent = '🎵 ' + played + '/' + total;
      return;
    }
    dom.scoreStars.textContent = '⭐ ' + state.score + '/' + total;
  }

  function hideCelebration() {
    if (dom.celebrationOverlay) {
      dom.celebrationOverlay.classList.remove('is-visible', 'show', 'open');
      dom.celebrationOverlay.setAttribute('aria-hidden', 'true');
      dom.celebrationOverlay.style.display = 'none';
    }
  }

  function showCelebration() {
    if (!dom.celebrationOverlay) {
      return;
    }
    var total = (state.song && state.song.notes && state.song.notes.length) || 0;
    var effMode = getEffectiveMode();
    var stars = 3;
    var statsText = '';

    if (effMode === 'listen') {
      stars = 3;
      statsText = 'Şarkının tamamını dinledin! Şimdi çalmayı denemek ister misin?';
    } else {
      var hitTotal = state.score;
      var ratio = total > 0 ? (hitTotal / total) : 1;
      if (ratio >= 0.8) {
        stars = 3;
      } else if (ratio >= 0.45) {
        stars = 2;
      } else {
        stars = 1; // 5 yaş motivasyonu: her zaman en az 1 yıldız!
      }
      if (hitTotal >= total && total > 0) {
        statsText = total + ' notanın tamamını çaldın! Şahanesin!';
      } else {
        statsText = total + ' notanın ' + hitTotal + ' tanesini çaldın!';
      }
    }

    if (effMode !== 'listen' && state.score > 0 && !state.song.isPractice) {
      progress.best[state.songId] = Math.max(progress.best[state.songId] || 0, stars);
      saveProgress();
      updateSongSelectionUI(state.songId);
    }
    document.getElementById('btn-practice').textContent = state.song.isPractice ? '♫ Tüm şarkı' : '♫ Mini prova';
    document.getElementById('cel-title').textContent = state.song.isPractice ? 'Prova bitti!' :
      effMode === 'listen' ? 'Şimdi sıra sende!' : state.score > 0 ? 'Tebrikler Feza!' : 'Birlikte deneyelim!';
    if (dom.celStars) {
      var starHtml = '';
      for (var i = 0; i < 3; i++) {
        starHtml += '<span class="cel-star' + (i < stars ? ' lit' : '') + '">★</span>';
      }
      dom.celStars.innerHTML = starHtml;
      dom.celStars.setAttribute('aria-label', stars + ' yıldız');
    }
    if (dom.celStats) {
      dom.celStats.textContent = statsText;
    }
    if (dom.btnCelNext) {
      var songIdx = SONG_ORDER.indexOf(state.songId);
      var hasNext = songIdx !== -1 && songIdx < SONG_ORDER.length - 1;
      dom.btnCelNext.innerHTML = hasNext
        ? '<span aria-hidden="true">⏭</span> Sonraki Şarkı'
        : '<span aria-hidden="true">🏠</span> Menüye Dön';
    }
    if (dom.btnCelMode) {
      dom.btnCelMode.textContent = MODE_NEXT_LABEL[effMode] || 'Diğer Mod';
    }

    dom.celebrationOverlay.classList.remove('hidden');
    dom.celebrationOverlay.style.display = '';
    dom.celebrationOverlay.classList.add('is-visible', 'show', 'open');
    dom.celebrationOverlay.setAttribute('aria-hidden', 'false');
  }

  // --- Temizlik & Durum Sıfırlama ---
  function clearAllAutoPressed() {
    var keys = Object.keys(state.autoPressed);
    for (var i = 0; i < keys.length; i++) {
      var keyId = keys[i];
      var entry = state.autoPressed[keyId];
      safeCall(FPO.Piano, 'setAutoPressed', keyId, entry ? entry.hand : undefined, false);
    }
    state.autoPressed = {};
  }

  function clearGuides() {
    state.guides = [];
    safeCall(FPO.Piano, 'setGuides', []);
  }

  function resetPlaybackState() {
    preview = null;
    safeCall(FPO.Audio, 'silence');
    updateSongHeaderUI();
    clearAllAutoPressed();
    clearGuides();
    safeCall(FPO.Piano, 'clearPressed');
    safeCall(FPO.Voice, 'stop');

    state.pressedKeys = {};
    state.liveNotes = [];
    trouble = {};
    state.hitMap = {};
    state.autoPlayedMap = {};
    state.chordPlayedMap = {};
    state.waiting = false;
    state.waitingNotes = [];
    state.lastMetronomeInt = -999;
    state.lastCountInLabel = '';
    state.score = 0;
    state.greatCount = 0;
    state.hitCount = 0;
    state.missCount = 0;
    state.streak = 0;
    state.maxStreak = 0;
    state.finished = false;
    state.paused = false;

    var song = state.song;
    state.countInBeats = (song && song.countInBeats) ? song.countInBeats : 4;

    var effMode = getEffectiveMode();
    if (effMode === 'free') {
      state.playing = false;
      state.inCountIn = false;
      state.beat = 0;
      state.prevBeat = 0;
      setBanner();
    } else if (effMode === 'learn') {
      // İlk notalar görsel olarak yumuşakça insin diye kısa giriş
      state.beat = -1.5;
      state.prevBeat = -1.5;
      state.inCountIn = false;
      state.playing = state.started;
      setBanner();
    } else {
      state.beat = -state.countInBeats;
      state.prevBeat = -state.countInBeats;
      state.inCountIn = true;
      state.playing = state.started;
      setBanner();
    }

    hideCelebration();
    updateScoreUI();
    updatePlayPauseUI();
  }

  // --- Şarkı Yükleme & Menü Seçimi ---
  function updateSongSelectionUI(songId) {
    if (!dom.songButtons || !dom.songButtons.length) {
      return;
    }
    for (var i = 0; i < dom.songButtons.length; i++) {
      var btn = dom.songButtons[i];
      var id = btn.getAttribute('data-song-id');
      var isCurrent = id === songId;
      var best = progress.best[id];
      if (best) {
        var ribbon = btn.querySelector('.won-stars');
        if (!ribbon) {
          ribbon = document.createElement('span');
          ribbon.className = 'won-stars';
          btn.appendChild(ribbon);
        }
        ribbon.textContent = '★★★'.slice(0, best);
        btn.setAttribute('aria-label', (i+1) + '. ' + btn.querySelector('.step-label').textContent + ', ' + best + ' yıldız');
      }
      var badge = btn.querySelector('.step-badge');
      if (isCurrent) {
        btn.classList.add('current');
        btn.setAttribute('aria-current', 'true');
        if (badge) {
          badge.classList.add('step-badge-now');
          badge.textContent = 'Seçili';
        }
      } else {
        btn.classList.remove('current');
        btn.setAttribute('aria-current', 'false');
        if (badge) {
          badge.classList.remove('step-badge-now');
          badge.textContent = 'Çal';
        }
      }
    }
  }

  // İki ölçülük prova. Başarı puanı yalnızca tam şarkıda kaydedilir.
  function practice() {
    if (state.song.isPractice) { loadSong(state.songId); return; }
    var song = state.song;
    var size = 2 * getBeatsPerMeasure(song);
    var start = Math.floor(Math.max(0, Math.min(song.totalBeats - 0.01, state.beat)) / size) * size;
    if (state.finished) {
      var misses = {};
      var max = 0;
      start = 0;
      song.notes.forEach(function(n) {
        var block = Math.floor(n.beat / size) * size;
        var errors = state.hitMap[n.id] === 'miss' ? 1 : trouble[n.id] || 0;
        misses[block] = (misses[block] || 0) + errors;
        if (misses[block] > max) { max = misses[block]; start = block; }
      });
    }
    function excerpt(notes) {
      return notes.filter(function(n) {return n.beat >= start && n.beat < start + size;})
        .map(function(n) {
          var part = Object.assign({}, n, {beat:n.beat - start});
          if (part.measure) part.measure -= start / (size / 2);
          return part;
        });
    }
    var cut = Object.assign({}, song, {isPractice:true, title:'Prova · ' + song.title,
      notes:excerpt(song.notes), chords:excerpt(song.chords || []),
      totalBeats:Math.min(size, song.totalBeats-start)});
    if (!cut.notes.length) return;
    state.mode = 'play-mode';
    state.playStyle = 'wait';
    updateModeTabsUI();
    applySong(cut);
  }

  function loadSong(songId) {
    var song = safeCall(FPO.Songs, 'getSong', songId);
    if (!song && FPO.Songs && typeof FPO.Songs.listSongs === 'function') {
      var allSongs = safeCall(FPO.Songs, 'listSongs') || [];
      if (allSongs.length > 0) {
        song = allSongs[0];
      }
    }
    if (!song) {
      return false;
    }
    state.songId = song.id || songId;
    saveProgress();
    return applySong(song);
  }

  function applySong(song) {
    state.song = song;
    state.bpm = getBpmForTempo(song, state.tempoMode);

    safeCall(FPO.Staff, 'setSong', song);
    safeCall(FPO.Highway, 'setSong', song);
    safeCall(FPO.Piano, 'setActiveSongKeys', song.activeKeys || []);

    updateSongHeaderUI();
    updateSongSelectionUI(state.songId);
    updateTempoUI();
    resetPlaybackState();
    return true;
  }

  function selectSong(songId) {
    var loaded = loadSong(songId);
    if (loaded) {
      updateSongSelectionUI(state.songId);
    } else {
      updateSongSelectionUI(songId);
    }
    return loaded;
  }

  // --- Otomatik Tuş & Akor Zamanlayıcıları ---
  function pressAutoKey(keyId, hand, durationBeats) {
    var durMs = Math.max(160, Math.min(1800, beatsToMs(durationBeats * 0.85)));
    state.autoPressed[keyId] = {
      hand: hand,
      releaseAtMs: state.nowMs + durMs
    };
    safeCall(FPO.Piano, 'setAutoPressed', keyId, hand, true);
  }

  function updateAutoReleases(nowMs) {
    var keys = Object.keys(state.autoPressed);
    for (var i = 0; i < keys.length; i++) {
      var keyId = keys[i];
      var entry = state.autoPressed[keyId];
      if (!entry || nowMs >= entry.releaseAtMs) {
        safeCall(FPO.Piano, 'setAutoPressed', keyId, entry ? entry.hand : undefined, false);
        delete state.autoPressed[keyId];
      }
    }
  }

  function triggerChordsInRange(fromBeat, toBeat) {
    if (!state.song || !state.song.chords || !state.song.chords.length) {
      return;
    }
    var chords = state.song.chords;
    for (var i = 0; i < chords.length; i++) {
      if (state.chordPlayedMap[i]) {
        continue;
      }
      var chord = chords[i];
      if (chord.beat >= fromBeat - 0.01 && chord.beat <= toBeat + 0.01) {
        state.chordPlayedMap[i] = true;
        var durSec = beatsToSeconds(chord.duration || 1);
        if (chord.notes && chord.notes.length) {
          safeCall(FPO.Audio, 'playAccompanimentChord', chord.notes, durSec);
        }
      }
    }
  }

  function triggerChordsAtBeat(targetBeat) {
    if (!state.song || !state.song.chords || !state.song.chords.length) {
      return;
    }
    var chords = state.song.chords;
    for (var i = 0; i < chords.length; i++) {
      if (state.chordPlayedMap[i]) {
        continue;
      }
      var chord = chords[i];
      if (Math.abs(chord.beat - targetBeat) <= 0.08) {
        state.chordPlayedMap[i] = true;
        var durSec = beatsToSeconds(chord.duration || 1);
        if (chord.notes && chord.notes.length) {
          safeCall(FPO.Audio, 'playAccompanimentChord', chord.notes, durSec);
        }
      }
    }
  }

  function updateMetronome(currentBeat) {
    var beatInt = Math.floor(currentBeat + 0.001);
    if (beatInt <= state.lastMetronomeInt) {
      return;
    }
    state.lastMetronomeInt = beatInt;

    if (currentBeat < 0) {
      // Sayım evresi
      var idx = beatInt + state.countInBeats;
      var labels = getCountInLabels(state.song);
      if (idx >= 0 && idx < labels.length) {
        var label = labels[idx];
        var bpmMeasure = getBeatsPerMeasure(state.song);
        var isDown = (idx % bpmMeasure === 0);
        safeCall(FPO.Audio, 'playMetronome', isDown);
        state.lastCountInLabel = label;
      }
    } else if (state.song && currentBeat <= state.song.totalBeats + 0.01) {
      var beatsPerBar = getBeatsPerMeasure(state.song);
      var isDownbeat = (beatInt % beatsPerBar === 0);
      safeCall(FPO.Audio, 'playMetronome', isDownbeat);
    }
  }

  // --- Öğren Modu Rehber Güncelleme ---
  function setWaitingNotes(notes) {
    state.waiting = notes.length > 0;
    state.waitingNotes = notes;
    var guideList = [];
    for (var i = 0; i < notes.length; i++) {
      var n = notes[i];
      guideList.push({
        key: n.key,
        hand: n.hand,
        finger: n.finger,
        noteId: n.id,
        pulse: true
      });
    }
    state.guides = guideList;
    safeCall(FPO.Piano, 'setGuides', guideList);
    setBanner();
  }

  function updatePlayGuides() {
    if (!state.song || !state.song.notes) {
      return;
    }
    var notes = state.song.notes;
    var lookAheadBeats = 2.0;
    var list = [];
    for (var i = 0; i < notes.length; i++) {
      var n = notes[i];
      if (state.hitMap[n.id]) {
        continue;
      }
      var diff = n.beat - state.beat;
      if (diff >= -0.35 && diff <= lookAheadBeats) {
        list.push({
          key: n.key,
          hand: n.hand,
          finger: n.finger,
          noteId: n.id,
          pulse: diff <= 0.35
        });
      }
    }
    state.guides = list;
    safeCall(FPO.Piano, 'setGuides', list);
  }

  // --- Şarkı Sonu ---
  function finishSong() {
    if (state.finished) {
      return;
    }
    state.finished = true;
    state.playing = false;
    state.waiting = false;
    state.waitingNotes = [];
    clearAllAutoPressed();
    clearGuides();
    updatePlayPauseUI();
    updateScoreUI();

    safeCall(FPO.Audio, 'playSfx', 'fanfare');
    safeCall(FPO.Characters, 'triggerCelebrate');
    if (getEffectiveMode() !== 'listen' && !state.song.isPractice && state.score >= state.song.notes.length * 0.8) {
      safeCall(FPO.Voice, 'play', 'final');
    }
    setBanner();
    showCelebration();
  }

  // --- Modlara Göre Güncelleme ---
  function stepListenMode(dt) {
    var song = state.song;
    var deltaBeat = (state.bpm / 60) * dt;
    state.prevBeat = state.beat;
    state.beat += deltaBeat;

    updateMetronome(state.beat);

    if (state.beat >= 0) {
      if (state.inCountIn) {
        state.inCountIn = false;
        setBanner();
      }
      triggerChordsInRange(state.prevBeat, state.beat);

      var notes = song.notes || [];
      for (var i = 0; i < notes.length; i++) {
        var n = notes[i];
        if (state.autoPlayedMap[n.id]) {
          continue;
        }
        if (n.beat <= state.beat + 0.005) {
          state.autoPlayedMap[n.id] = true;
          state.hitMap[n.id] = 'auto';
          var durSec = beatsToSeconds(n.duration || 1);
          safeCall(FPO.Audio, 'playPiano', n.key, durSec, 0.85);
          pressAutoKey(n.key, n.hand, n.duration || 1);
          safeCall(FPO.Highway, 'spawnHitEffect', n.key, n.hand, 'great');
          safeCall(FPO.Characters, 'triggerHit', n.hand, 'great', n.key);
          state.lastHitMs = state.nowMs;
          state.lastHand = n.hand || 'right';
          updateScoreUI();
        }
      }
    }

    if (state.beat >= (song.totalBeats || 0) + END_TAIL_BEATS) {
      finishSong();
    }
  }

  function stepLearnMode(dt) {
    var song = state.song;
    if (state.waiting) {
      return;
    }

    var deltaBeat = (state.bpm / 60) * dt;
    var nextBeat = state.beat + deltaBeat;
    state.prevBeat = state.beat;

    var notes = song.notes || [];
    var earliest = null;
    for (var i = 0; i < notes.length; i++) {
      var n = notes[i];
      if (state.hitMap[n.id]) {
        continue;
      }
      if (!earliest || n.beat < earliest.beat) {
        earliest = n;
      }
    }

    if (earliest && nextBeat >= earliest.beat - 0.01) {
      state.beat = earliest.beat;
      var group = [];
      for (var j = 0; j < notes.length; j++) {
        var m = notes[j];
        if (!state.hitMap[m.id] && Math.abs(m.beat - earliest.beat) <= 0.02) {
          group.push(m);
        }
      }
      setWaitingNotes(group);
      return;
    }

    state.beat = nextBeat;

    if (!earliest && (!notes.length || state.beat >= notes[notes.length-1].beat + state.bpm / 60)) {
      finishSong();
    }
  }

  function stepPlayMode(dt) {
    var song = state.song;
    var deltaBeat = (state.bpm / 60) * dt;
    state.prevBeat = state.beat;
    state.beat += deltaBeat;

    updateMetronome(state.beat);

    if (state.beat >= 0) {
      if (state.inCountIn) {
        state.inCountIn = false;
        setBanner();
      }
      triggerChordsInRange(state.prevBeat, state.beat);
      updatePlayGuides();

      var missThresholdBeats = (HIT_WINDOW_MS / 1000) * (state.bpm / 60);
      var notes = song.notes || [];
      for (var i = 0; i < notes.length; i++) {
        var n = notes[i];
        if (state.hitMap[n.id]) {
          continue;
        }
        if (state.beat - n.beat > missThresholdBeats) {
          state.hitMap[n.id] = 'miss';
          state.missCount += 1;
          state.streak = 0;
        }
      }
    }

    if (state.beat >= (song.totalBeats || 0) + END_TAIL_BEATS) {
      finishSong();
    }
  }

  // --- Piyano Tuş Olayları ---
  // Yalnızca nota, vuruş zamanı ve süre tutulur. Mikrofon ya da ses kaydı yok.
  function endPreview() {
    preview = null;
    clearAllAutoPressed();
    updateSongHeaderUI();
    updatePlayPauseUI();
  }

  function togglePreview() {
    if (preview) {
      safeCall(FPO.Audio, 'silence');
      endPreview();
    } else if (freeTake.length) {
      preview = {index:0, due:state.nowMs};
      updateSongHeaderUI();
      updatePlayPauseUI();
    }
  }

  function stepPreview() {
    while (preview && state.nowMs >= preview.due) {
      var n = freeTake[preview.index++];
      if (!n) { endPreview(); return; }
      safeCall(FPO.Audio, 'playPiano', n.key, n.duration, 0.9);
      pressAutoKey(n.key, n.hand, n.duration * state.bpm / 60);
      safeCall(FPO.Highway, 'spawnHitEffect', n.key, n.hand, 'great');
      safeCall(FPO.Characters, 'triggerHit', n.hand, 'great', n.key);
      var next = freeTake[preview.index];
      preview.due += next ? Math.min(1500, next.at - n.at) : Math.max(360, n.duration * 1000);
    }
  }

  function handleNoteDown(keyId) {
    if (!state.started || state.finished || state.paused) return;
    if (preview) togglePreview();
    // Kullanıcı dokunduğunda ses motoru hazır değilse başlat
    safeCall(FPO.Audio, 'init');

    var hand = getHandForKey(keyId);
    state.pressedKeys[keyId] = {
      hand: hand,
      pressedAtMs: state.nowMs
    };

    // Her basışta piyano sesi duyulur (ceza yok!)
    safeCall(FPO.Audio, 'noteOn', keyId, 0.9);

    var effMode = getEffectiveMode();
    if (effMode === 'free') {
      var takeNote = {key:keyId, hand:hand, at:performance.now(), duration:0.4};
      state.pressedKeys[keyId].takeNote = takeNote;
      freeTake.push(takeNote);
      if (freeTake.length > 32) freeTake.shift();
      updatePlayPauseUI();
      state.freeNotesPlayed += 1;
      state.lastHitMs = state.nowMs;
      state.lastHand = hand;
      var freeName = getNoteDisplayName(keyId);
      state.liveNotes.push({
        id: 'live-' + Date.now() + '-' + state.freeNotesPlayed,
        key: keyId,
        hand: hand,
        beat: state.liveNotes.length,
        timeMs: state.nowMs
      });
      if (state.liveNotes.length > 8) {
        state.liveNotes.shift();
      }
      safeCall(FPO.Highway, 'spawnHitEffect', keyId, hand, 'hit');
      safeCall(FPO.Characters, 'triggerHit', hand, 'hit', keyId);
      updateScoreUI();
      return;
    }

    if (!state.started || state.finished || state.paused) {
      return;
    }

    if (effMode === 'learn') {
      if (state.waiting && state.waitingNotes.length > 0) {
        var matchedIndex = -1;
        for (var i = 0; i < state.waitingNotes.length; i++) {
          if (state.waitingNotes[i].key === keyId) {
            matchedIndex = i;
            break;
          }
        }
        if (matchedIndex !== -1) {
          var matchedNote = state.waitingNotes.splice(matchedIndex, 1)[0];
          state.hitMap[matchedNote.id] = 'great';
          state.score += 1;
          state.greatCount += 1;
          state.streak += 1;
          if (state.streak > state.maxStreak) {
            state.maxStreak = state.streak;
          }
          state.lastHitMs = state.nowMs;
          state.lastHand = matchedNote.hand || hand;

          safeCall(FPO.Highway, 'spawnHitEffect', matchedNote.key, matchedNote.hand, 'great');
          safeCall(FPO.Characters, 'triggerHit', matchedNote.hand, 'great', keyId);
          safeCall(FPO.Audio, 'playSfx', 'great');
          updateScoreUI();

          if (state.waitingNotes.length === 0) {
            triggerChordsAtBeat(matchedNote.beat);
            state.waiting = false;
            clearGuides();
          } else {
            setWaitingNotes(state.waitingNotes);
          }
        } else {
          var id = state.waitingNotes[0].id;
          trouble[id] = (trouble[id] || 0) + 1;
          // Yanlış tuş: ceza yok, parlayan rehber tuş zaten görünüyor
          setBanner();
        }
      }
      return;
    }

    if (effMode === 'play') {
      if (!state.song || !state.song.notes || state.inCountIn) {
        return;
      }
      var notes = state.song.notes;
      var bestNote = null;
      var bestDiffMs = Infinity;

      for (var k = 0; k < notes.length; k++) {
        var n = notes[k];
        if (state.hitMap[n.id]) {
          continue;
        }
        if (n.key !== keyId) {
          continue;
        }
        var diffMs = Math.abs(beatsToMs(state.beat - n.beat));
        if (diffMs <= HIT_WINDOW_MS && diffMs < bestDiffMs) {
          bestDiffMs = diffMs;
          bestNote = n;
        }
      }

      if (bestNote) {
        var isGreat = bestDiffMs <= GREAT_WINDOW_MS;
        var quality = isGreat ? 'great' : 'hit';
        state.hitMap[bestNote.id] = quality;
        state.score += 1;
        if (isGreat) {
          state.greatCount += 1;
        } else {
          state.hitCount += 1;
        }
        state.streak += 1;
        if (state.streak > state.maxStreak) {
          state.maxStreak = state.streak;
        }
        state.lastHitMs = state.nowMs;
        state.lastHand = bestNote.hand || hand;

        safeCall(FPO.Highway, 'spawnHitEffect', bestNote.key, bestNote.hand, quality);
        safeCall(FPO.Characters, 'triggerHit', bestNote.hand, quality, keyId);
        safeCall(FPO.Audio, 'playSfx', quality);
        updateScoreUI();
      } else {
        // Zamanlama dışı basışta yumuşak görsel tepki, ceza yok
        safeCall(FPO.Characters, 'triggerHit', hand, 'hit', keyId);
      }
    }
  }

  function handleNoteUp(keyId) {
    var n = state.pressedKeys[keyId] && state.pressedKeys[keyId].takeNote;
    if (n) n.duration = Math.min(2, Math.max(0.2, (performance.now() - n.at) / 1000));
    safeCall(FPO.Audio, 'noteOff', keyId);
    delete state.pressedKeys[keyId];
  }

  // --- Ana Döngü ---
  function buildRenderState() {
    var activeKeys = Object.keys(state.pressedKeys);
    var autoKeys = Object.keys(state.autoPressed);
    return {
      mode: getEffectiveMode(),
      uiMode: state.mode,
      playStyle: state.playStyle,
      song: state.song,
      beat: state.beat,
      bpm: state.bpm,
      playing: state.playing && !state.paused && !state.finished,
      paused: state.paused,
      finished: state.finished,
      inCountIn: state.inCountIn,
      countInText: (state.inCountIn && state.beat < 0) ? state.lastCountInLabel : '',
      countInProgress: (state.inCountIn && state.beat < 0) ? (state.beat - Math.floor(state.beat)) : 0,
      waiting: state.waiting,
      waitingNotes: state.waitingNotes,
      guides: state.guides,
      hitMap: state.hitMap,
      pressedKeys: activeKeys,
      autoPressedKeys: autoKeys,
      liveNotes: state.liveNotes,
      score: state.score,
      streak: state.streak,
      lastHitMs: state.lastHitMs,
      lastHand: state.lastHand,
      nowMs: state.nowMs
    };
  }

  function tick(nowMs) {
    if (!lastFrameMs) {
      lastFrameMs = nowMs;
    }
    var dt = (nowMs - lastFrameMs) / 1000;
    lastFrameMs = nowMs;
    if (dt < 0) {
      dt = 0;
    }
    if (dt > MAX_DT) {
      dt = MAX_DT;
    }
    state.nowMs = nowMs;

    updateAutoReleases(nowMs);
    if (preview) stepPreview();

    var effMode = getEffectiveMode();
    if (state.bannerUntilMs && nowMs >= state.bannerUntilMs) {
      state.bannerUntilMs = 0;
      setBanner();
    }

    if (state.started && state.playing && !state.paused && !state.finished && state.song) {
      if (effMode === 'listen') {
        stepListenMode(dt);
      } else if (effMode === 'learn') {
        stepLearnMode(dt);
      } else if (effMode === 'play') {
        stepPlayMode(dt);
      }
    }

    var renderState = buildRenderState();
    safeCall(FPO.Staff, 'render', renderState);
    safeCall(FPO.Highway, 'render', dt, renderState);
    safeCall(FPO.Characters, 'update', dt, renderState);

    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (rafId !== null) {
      return;
    }
    lastFrameMs = 0;
    rafId = window.requestAnimationFrame(tick);
  }

  // --- Eylemler ---
  function startGame() {
    state.started = true;
    safeCall(FPO.MenuScene, 'stop');
    safeCall(FPO.Audio, 'init');
    safeCall(FPO.Audio, 'setMuted', state.muted);
    safeCall(FPO.Voice, 'init');
    safeCall(FPO.Voice, 'setMuted', state.muted);

    if (menuCloseTimer) {
      window.clearTimeout(menuCloseTimer);
      menuCloseTimer = null;
    }
    if (dom.welcomeOverlay) {
      dom.welcomeOverlay.classList.add('is-hidden', 'hidden');
      dom.welcomeOverlay.setAttribute('aria-hidden', 'true');
      menuCloseTimer = window.setTimeout(function () {
        menuCloseTimer = null;
        if (dom.welcomeOverlay && dom.welcomeOverlay.classList.contains('hidden')) {
          dom.welcomeOverlay.style.display = 'none';
        }
      }, 400);
    }

    safeCall(FPO.Characters, 'resize');
    safeCall(FPO.Highway, 'resize');
    resetPlaybackState();
  }

  function openMenu() {
    preview = null;
    safeCall(FPO.Audio, 'silence');
    state.started = false;
    if (state.song && state.song.isPractice) loadSong(state.songId);
    if (menuCloseTimer) {
      window.clearTimeout(menuCloseTimer);
      menuCloseTimer = null;
    }
    state.paused = true;
    state.playing = false;
    clearAllAutoPressed();
    clearGuides();
    safeCall(FPO.Voice, 'stop');
    hideCelebration();
    updatePlayPauseUI();
    updateSongSelectionUI(state.songId);

    if (dom.welcomeOverlay) {
      dom.welcomeOverlay.style.display = '';
      dom.welcomeOverlay.classList.remove('is-hidden', 'hidden');
      dom.welcomeOverlay.setAttribute('aria-hidden', 'false');
    }

    safeCall(FPO.MenuScene, 'resize');
    safeCall(FPO.MenuScene, 'start');
  }

  function nextSong() {
    var idx = SONG_ORDER.indexOf(state.songId);
    if (idx !== -1 && idx < SONG_ORDER.length - 1) {
      var targetId = SONG_ORDER[idx + 1];
      state.started = true;
      hideCelebration();
      selectSong(targetId);
      return true;
    }
    openMenu();
    return false;
  }

  function setMode(newMode) {
    if (newMode === 'learn') {
      state.mode = 'play-mode';
      state.playStyle = 'wait';
    } else if (newMode === 'play') {
      state.mode = 'play-mode';
      state.playStyle = 'rhythm';
    } else if (MODE_ORDER.indexOf(newMode) !== -1) {
      state.mode = newMode;
    } else {
      return;
    }
    updateModeTabsUI();
    resetPlaybackState();
  }

  function setPlayStyle(newStyle) {
    if (PLAY_STYLE_ORDER.indexOf(newStyle) === -1) {
      return;
    }
    state.playStyle = newStyle;
    updatePlayStyleUI();
    if (state.mode === 'play-mode') {
      resetPlaybackState();
    }
  }

  function toggleTempo() {
    var order = ['very-slow', 'slow', 'normal'];
    var idx = order.indexOf(state.tempoMode);
    var next = order[(idx + 1) % order.length];
    state.tempoMode = next;
    state.bpm = getBpmForTempo(state.song, state.tempoMode);
    updateTempoUI();
  }

  function setTempo(tempoMode) {
    if (tempoMode !== 'very-slow' && tempoMode !== 'slow' && tempoMode !== 'normal') {
      return;
    }
    if (state.tempoMode === tempoMode) {
      return;
    }
    state.tempoMode = tempoMode;
    state.bpm = getBpmForTempo(state.song, state.tempoMode);
    updateTempoUI();
  }

  function toggleMute() {
    state.muted = !state.muted;
    safeCall(FPO.Audio, 'setMuted', state.muted);
    safeCall(FPO.Voice, 'setMuted', state.muted);
    updateMuteUI();
  }

  function togglePlayPause() {
    if (!state.started) {
      startGame();
      return;
    }
    if (getEffectiveMode() === 'free') {
      togglePreview();
      return;
    }
    if (state.finished) {
      replay();
      return;
    }
    state.paused = !state.paused;
    if (state.paused) {
      safeCall(FPO.Audio, 'silence');
      clearAllAutoPressed();
    }
    setBanner();
    updatePlayPauseUI();
  }

  function replay() {
    state.started = true;
    hideCelebration();
    resetPlaybackState();
  }

  function goToNextModeFromCelebration() {
    var effMode = getEffectiveMode();
    if (effMode === 'listen') {
      setMode('learn');
    } else if (effMode === 'learn') {
      setMode('play');
    } else if (effMode === 'play') {
      setMode('free');
    } else {
      setMode('learn');
    }
  }

  function handleResize() {
    safeCall(FPO.MenuScene, 'resize');
    safeCall(FPO.Characters, 'resize');
    safeCall(FPO.Highway, 'resize');
    var renderState = buildRenderState();
    safeCall(FPO.Staff, 'render', renderState);
    safeCall(FPO.Highway, 'render', 0, renderState);
  }

  // --- Olay Bağlayıcılar ---
  function bindEvents() {
    document.getElementById('btn-new-take').addEventListener('click', function() {
      freeTake = [];
      state.freeNotesPlayed = 0;
      resetPlaybackState();
    });
    document.getElementById('btn-practice').addEventListener('click', practice);
    document.getElementById('btn-excerpt').addEventListener('click', practice);
    document.getElementById('btn-from-top').addEventListener('click', replay);
    document.getElementById('btn-resume').addEventListener('click', togglePlayPause);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && preview) togglePreview();
      if (document.hidden) safeCall(FPO.Audio, 'silence');
      if (document.hidden && state.started && state.playing && !state.paused) togglePlayPause();
    });
    if (dom.btnStart) {
      dom.btnStart.addEventListener('click', startGame);
    }
    if (dom.btnMenu) {
      dom.btnMenu.addEventListener('click', openMenu);
    }
    if (dom.btnMute) {
      dom.btnMute.addEventListener('click', toggleMute);
    }
    var tempoBtns = document.querySelectorAll('#tempo-toggle [data-tempo]');
    for (var t = 0; t < tempoBtns.length; t++) {
      (function (tb) {
        tb.addEventListener('click', function () {
          setTempo(tb.getAttribute('data-tempo'));
        });
      })(tempoBtns[t]);
    }
    if (dom.btnPlayPause) {
      dom.btnPlayPause.addEventListener('click', togglePlayPause);
    }
    if (dom.btnReplay) {
      dom.btnReplay.addEventListener('click', replay);
    }
    if (dom.btnCelNext) {
      dom.btnCelNext.addEventListener('click', nextSong);
    }
    if (dom.btnCelMode) {
      dom.btnCelMode.addEventListener('click', goToNextModeFromCelebration);
    }

    for (var s = 0; s < dom.songButtons.length; s++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          var songId = btn.getAttribute('data-song-id');
          if (songId) {
            selectSong(songId);
          }
        });
      })(dom.songButtons[s]);
    }

    for (var i = 0; i < dom.modeTabs.length; i++) {
      (function (tab) {
        tab.addEventListener('click', function () {
          var mode = tab.getAttribute('data-mode');
          setMode(mode);
        });
      })(dom.modeTabs[i]);
    }

    for (var j = 0; j < dom.playStyleButtons.length; j++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          var style = btn.getAttribute('data-play-style');
          setPlayStyle(style);
        });
      })(dom.playStyleButtons[j]);
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
  }

  // --- Başlatma ---
  function init() {
    cacheDom();

    state.muted = detectSilentParam();
    safeCall(FPO.Audio, 'setMuted', state.muted);
    safeCall(FPO.Voice, 'setMuted', state.muted);

    if (dom.menuCanvas) {
      safeCall(FPO.MenuScene, 'init', dom.menuCanvas);
    }
    if (dom.staffContainer) {
      safeCall(FPO.Staff, 'init', dom.staffContainer);
    }
    if (dom.charactersCanvas) {
      safeCall(FPO.Characters, 'init', dom.charactersCanvas);
    }
    if (dom.pianoContainer) {
      safeCall(FPO.Piano, 'init', dom.pianoContainer, {
        onNoteDown: handleNoteDown,
        onNoteUp: handleNoteUp
      });
    }
    if (dom.highwayCanvas) {
      safeCall(FPO.Highway, 'init', dom.highwayCanvas, function () {
        return safeCall(FPO.Piano, 'getKeyRects') || {};
      });
    }

    updateMuteUI();
    updateModeTabsUI();
    hideCelebration();
    bindEvents();

    restoreProgress();
    loadSong(progress.last);
    handleResize();
    startLoop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Dışa açık API
  FPO.Game = {
    init: init,
    start: startGame,
    openMenu: openMenu,
    selectSong: selectSong,
    loadSong: loadSong,
    nextSong: nextSong,
    setMode: setMode,
    setPlayStyle: setPlayStyle,
    setTempo: setTempo,
    toggleTempo: toggleTempo,
    toggleMute: toggleMute,
    togglePlayPause: togglePlayPause,
    replay: replay,
    getState: function () {
      return state;
    }
  };
})();
