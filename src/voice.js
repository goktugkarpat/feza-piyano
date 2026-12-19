/* Feza Piyano Sahnesi - Önceden kaydedilmiş doğal Türkçe seslendirme (edge-tts tr-TR-EmelNeural) */
(function (global) {
  'use strict';

  var FPO = global.FPO = global.FPO || {};

  var SESLER = {
    /*SESLER*/
    final: 'Bravo Feza! Ne güzel çaldın!'
    /*SESLER-SON*/
  };

  var muted = false;
  try {
    muted = /[?&]sessiz(=|&|$)/.test((global.location && global.location.search) || '');
  } catch (e) {
    muted = false;
  }

  var currentAudio = null;
  var missingKeys = Object.create(null);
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

  FPO.Voice = {
    init: init,
    setMuted: setMuted,
    play: play,
    stop: stop
  };
})(window);
