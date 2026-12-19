/* Feza Piyano Sahnesi - Önceden kaydedilmiş doğal Türkçe seslendirme (edge-tts tr-TR-EmelNeural) */
(function (global) {
  'use strict';

  var FPO = global.FPO = global.FPO || {};

  var SESLER = {
    /*SESLER*/
    hosgeldin: 'Merhaba Feza! Piyano sahnesine hoş geldin. Hazırsan başlayalım!',
    dinle: 'Şimdi şarkıyı birlikte dinleyelim ve cüceleri izleyelim.',
    ogren: 'Bu modda nota çizgide seni bekler. Doğru tuşa bas, yürümeye devam edelim!',
    sahne: 'Sahne zamanı! Notalar geldikçe renkli tuşlara bas.',
    serbest: 'Şimdi istediğin gibi çalabilirsin!',
    ovgu1: 'Çok güzel çaldın!',
    ovgu2: 'Harika ritim!',
    ovgu3: 'İşte böyle Feza!',
    ovgu4: 'Süpersin, devam et!',
    ovgu5: 'Aferin sana!',
    sol_el: 'Şimdi sol el!',
    sag_el: 'Şimdi sağ el!',
    final: 'Bravo Feza! Ne güzel çaldın!'
    /*SESLER-SON*/
  };

  var PRAISE_KEYS = ['ovgu1', 'ovgu2', 'ovgu3', 'ovgu4', 'ovgu5'];

  var muted = false;
  try {
    muted = /[?&]sessiz(=|&|$)/.test((global.location && global.location.search) || '');
  } catch (e) {
    muted = false;
  }

  var currentAudio = null;
  var missingKeys = Object.create(null);
  var hitCounter = 0;
  var nextPraiseAt = 4 + Math.floor(Math.random() * 3); // 4-6 arası rastgele
  var lastPraiseKey = '';

  function init() {
    // Önceden yükleme yapıp konsol hatası üretmeyelim; çalınacağı zaman yüklenir.
    return true;
  }

  function setMuted(flag) {
    muted = Boolean(flag);
    if (muted) {
      stop();
    }
  }

  function stop() {
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch (e) {
        // yoksay
      }
      currentAudio = null;
    }
  }

  function play(key) {
    if (muted || !key || !SESLER[key] || missingKeys[key]) {
      return;
    }
    if (typeof global.Audio !== 'function') {
      return;
    }

    stop();

    try {
      var audio = new global.Audio('sesler/' + key + '.mp3');
      audio.volume = .58;
      audio.preload = 'auto';
      currentAudio = audio;

      audio.onerror = function () {
        missingKeys[key] = true;
        if (currentAudio === audio) {
          currentAudio = null;
        }
      };

      audio.onended = function () {
        if (currentAudio === audio) {
          currentAudio = null;
        }
      };

      var p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {
          if (currentAudio === audio) {
            currentAudio = null;
          }
        });
      }
    } catch (e) {
      missingKeys[key] = true;
      currentAudio = null;
    }
  }

  function praiseMaybe() {
    if (muted) return;
    hitCounter += 1;
    if (hitCounter < nextPraiseAt) {
      return;
    }
    hitCounter = 0;
    nextPraiseAt = 4 + Math.floor(Math.random() * 3); // 4, 5 veya 6 doğru vuruşta bir

    var pool = PRAISE_KEYS.filter(function (k) {
      return k !== lastPraiseKey && !missingKeys[k];
    });
    if (!pool.length) {
      pool = PRAISE_KEYS;
    }
    var pick = pool[Math.floor(Math.random() * pool.length)];
    lastPraiseKey = pick;
    play(pick);
  }

  FPO.Voice = {
    init: init,
    setMuted: setMuted,
    play: play,
    praiseMaybe: praiseMaybe,
    stop: stop
  };
})(window);
