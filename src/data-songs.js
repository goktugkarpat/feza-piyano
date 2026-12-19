(function () {
  'use strict';

  window.FPO = window.FPO || {};

  var CHORD_VOICINGS = {
    C: ['C3', 'E3', 'G3'],
    G7: ['G2', 'B2', 'F3'],
    Csus2: ['C2', 'G2', 'D3'],
    Dm: ['D2', 'A2', 'F3'],
    Dm7: ['D2', 'C3', 'F3'],
    Em: ['E2', 'B2', 'G3'],
    F: ['F2', 'A2', 'C3'],
    Fmaj7: ['F2', 'A2', 'E3'],
    G5: ['G2', 'D3', 'G3'],
    Am: ['A2', 'C3', 'E3']
  };

  function buildChords(roots, beatsPerMeasure) {
    return roots.map(function (root, index) {
      return {
        beat: index * beatsPerMeasure,
        duration: beatsPerMeasure,
        root: root,
        notes: CHORD_VOICINGS[root].slice()
      };
    });
  }

  // Yeni şarkı eklemek için aynı şemayla SONGS dizisine bir obje ekleyin.
  // 10 şarkılık gelişim yolu: kolaydan zora sıralı.
  var SONGS = [
    {
      id: 'minik-adimlar',
      order: 1,
      emoji: '🐥',
      title: 'Minik Adımlar',
      subtitle: 'Sağ El • DO – RE',
      difficultyLabel: 'Çok Kolay',
      timeSig: [4, 4],
      bpmDefault: 86,
      bpmSlow: 72,
      totalBeats: 32,
      countInBeats: 4,
      activeKeys: ['C4', 'D4'],
      notes: [
        { id: 'ma1', measure: 1, beat: 0, duration: 2, key: 'C4', hand: 'rh', finger: 1, lyric: 'Cik', section: 'A' },
        { id: 'ma2', measure: 1, beat: 2, duration: 2, key: 'C4', hand: 'rh', finger: 1, lyric: 'cik', section: 'A' },
        { id: 'ma3', measure: 2, beat: 4, duration: 4, key: 'D4', hand: 'rh', finger: 2, lyric: 'cik!', section: 'A' },
        { id: 'ma4', measure: 3, beat: 8, duration: 2, key: 'D4', hand: 'rh', finger: 2, lyric: 'Mi', section: 'B' },
        { id: 'ma5', measure: 3, beat: 10, duration: 2, key: 'C4', hand: 'rh', finger: 1, lyric: 'nik', section: 'B' },
        { id: 'ma6', measure: 4, beat: 12, duration: 4, key: 'C4', hand: 'rh', finger: 1, lyric: 'kuş', section: 'B' },
        { id: 'ma7', measure: 5, beat: 16, duration: 2, key: 'C4', hand: 'rh', finger: 1, lyric: 'tıp', section: 'A' },
        { id: 'ma8', measure: 5, beat: 18, duration: 2, key: 'D4', hand: 'rh', finger: 2, lyric: 'tıp', section: 'A' },
        { id: 'ma9', measure: 6, beat: 20, duration: 2, key: 'D4', hand: 'rh', finger: 2, lyric: 'yü', section: 'A' },
        { id: 'ma10', measure: 6, beat: 22, duration: 2, key: 'C4', hand: 'rh', finger: 1, lyric: 'rür', section: 'A' },
        { id: 'ma11', measure: 7, beat: 24, duration: 2, key: 'D4', hand: 'rh', finger: 2, lyric: 'tıp', section: 'C' },
        { id: 'ma12', measure: 7, beat: 26, duration: 2, key: 'D4', hand: 'rh', finger: 2, lyric: 'tıp', section: 'C' },
        { id: 'ma13', measure: 8, beat: 28, duration: 4, key: 'C4', hand: 'rh', finger: 1, lyric: 'tıp!', section: 'C' }
      ],
      chords: buildChords(
        ['C', 'G7', 'Dm7', 'F', 'Csus2', 'Dm7', 'G7', 'C'],
        4
      )
    },
    {
      id: 'tren',
      order: 2,
      emoji: '🚂',
      title: 'Tren',
      subtitle: 'Sağ El • DO – RE',
      difficultyLabel: 'Çok Kolay',
      timeSig: [4, 4],
      bpmDefault: 88,
      bpmSlow: 72,
      totalBeats: 32,
      countInBeats: 4,
      activeKeys: ['C4', 'D4'],
      notes: [
        // Ölçü 1 (beat 0)
        { id: 't1',  measure: 1, beat: 0,  duration: 4, key: 'C4', hand: 'rh', finger: 1, lyric: 'Çuf',  section: 'A' },
        // Ölçü 2 (beat 4)
        { id: 't2',  measure: 2, beat: 4,  duration: 4, key: 'D4', hand: 'rh', finger: 2, lyric: 'çuf',  section: 'A' },
        // Ölçü 3 (beat 8)
        { id: 't3',  measure: 3, beat: 8,  duration: 2, key: 'D4', hand: 'rh', finger: 2, lyric: 'gel',  section: 'A' },
        { id: 't4',  measure: 3, beat: 10, duration: 2, key: 'C4', hand: 'rh', finger: 1, lyric: 'di',   section: 'A' },
        // Ölçü 4 (beat 12)
        { id: 't5',  measure: 4, beat: 12, duration: 2, key: 'C4', hand: 'rh', finger: 1, lyric: 'bak',  section: 'A' },
        { id: 't6',  measure: 4, beat: 14, duration: 2, key: 'D4', hand: 'rh', finger: 2, lyric: 'tren', section: 'A' },
        // Ölçü 5 (beat 16)
        { id: 't7',  measure: 5, beat: 16, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'bir',  section: 'B' },
        { id: 't8',  measure: 5, beat: 17, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'i',    section: 'B' },
        { id: 't9',  measure: 5, beat: 18, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'ki',   section: 'B' },
        { id: 't10', measure: 5, beat: 19, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'dört', section: 'B' },
        // Ölçü 6 (beat 20)
        { id: 't11', measure: 6, beat: 20, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'hız',  section: 'B' },
        { id: 't12', measure: 6, beat: 21, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'lı',   section: 'B' },
        { id: 't13', measure: 6, beat: 22, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'gi',   section: 'B' },
        { id: 't14', measure: 6, beat: 23, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'der',  section: 'B' },
        // Ölçü 7 (beat 24)
        { id: 't15', measure: 7, beat: 24, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'çuf',  section: 'C' },
        { id: 't16', measure: 7, beat: 25, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'çuf',  section: 'C' },
        { id: 't17', measure: 7, beat: 26, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'çuf',  section: 'C' },
        { id: 't18', measure: 7, beat: 27, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'çuf',  section: 'C' },
        // Ölçü 8 (beat 28)
        { id: 't19', measure: 8, beat: 28, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'dur',  section: 'C' },
        { id: 't20', measure: 8, beat: 29, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'duk',  section: 'C' },
        { id: 't21', measure: 8, beat: 30, duration: 2, key: 'C4', hand: 'rh', finger: 1, lyric: 'hey!', section: 'C' }
      ],
      chords: buildChords(
        ['C', 'G7', 'G7', 'C', 'C', 'G7', 'G7', 'C'],
        4
      )
    },
    {
      id: 'gel-keyfim-gel',
      order: 3,
      emoji: '🟣',
      title: 'Gel Keyfim Gel',
      subtitle: 'Sol El • Sİ – DO',
      difficultyLabel: 'Kolay',
      timeSig: [4, 4],
      bpmDefault: 86,
      bpmSlow: 70,
      totalBeats: 32,
      countInBeats: 4,
      activeKeys: ['B3', 'C4'],
      notes: [
        // Ölçü 1 (beat 0)
        { id: 'g1',  measure: 1, beat: 0,  duration: 4, key: 'C4', hand: 'lh', finger: 1, lyric: 'Gel',   section: 'A' },
        // Ölçü 2 (beat 4)
        { id: 'g2',  measure: 2, beat: 4,  duration: 4, key: 'B3', hand: 'lh', finger: 2, lyric: 'key',   section: 'A' },
        // Ölçü 3 (beat 8)
        { id: 'g3',  measure: 3, beat: 8,  duration: 1, key: 'C4', hand: 'lh', finger: 1, lyric: 'fim',   section: 'A' },
        { id: 'g4',  measure: 3, beat: 9,  duration: 1, key: 'C4', hand: 'lh', finger: 1, lyric: 'gel',   section: 'A' },
        { id: 'g5',  measure: 3, beat: 10, duration: 1, key: 'C4', hand: 'lh', finger: 1, lyric: 'bak',   section: 'A' },
        { id: 'g6',  measure: 3, beat: 11, duration: 1, key: 'C4', hand: 'lh', finger: 1, lyric: 'hep',   section: 'A' },
        // Ölçü 4 (beat 12)
        { id: 'g7',  measure: 4, beat: 12, duration: 2, key: 'B3', hand: 'lh', finger: 2, lyric: 'bir',   section: 'A' },
        { id: 'g8',  measure: 4, beat: 14, duration: 2, key: 'B3', hand: 'lh', finger: 2, lyric: 'lik',   section: 'A' },
        // Ölçü 5 (beat 16)
        { id: 'g9',  measure: 5, beat: 16, duration: 4, key: 'C4', hand: 'lh', finger: 1, lyric: 'sol',   section: 'B' },
        // Ölçü 6 (beat 20)
        { id: 'g10', measure: 6, beat: 20, duration: 4, key: 'B3', hand: 'lh', finger: 2, lyric: 'el',    section: 'B' },
        // Ölçü 7 (beat 24)
        { id: 'g11', measure: 7, beat: 24, duration: 1, key: 'C4', hand: 'lh', finger: 1, lyric: 'do',    section: 'C' },
        { id: 'g12', measure: 7, beat: 25, duration: 1, key: 'B3', hand: 'lh', finger: 2, lyric: 'si',    section: 'C' },
        { id: 'g13', measure: 7, beat: 26, duration: 1, key: 'C4', hand: 'lh', finger: 1, lyric: 'do',    section: 'C' },
        { id: 'g14', measure: 7, beat: 27, duration: 1, key: 'B3', hand: 'lh', finger: 2, lyric: 'si',    section: 'C' },
        // Ölçü 8 (beat 28)
        { id: 'g15', measure: 8, beat: 28, duration: 2, key: 'C4', hand: 'lh', finger: 1, lyric: 'ne',    section: 'C' },
        { id: 'g16', measure: 8, beat: 30, duration: 2, key: 'C4', hand: 'lh', finger: 1, lyric: 'şe!',   section: 'C' }
      ],
      chords: buildChords(
        ['C', 'G7', 'C', 'G7', 'C', 'G7', 'G7', 'C'],
        4
      )
    },
    {
      id: 'kucuk-kurbaga',
      order: 4,
      emoji: '🐸',
      title: 'Küçük Kurbağa',
      subtitle: 'Sağ El • DO – LA',
      difficultyLabel: 'Orta',
      timeSig: [4, 4],
      bpmDefault: 142,
      bpmSlow: 98,
      totalBeats: 32,
      countInBeats: 4,
      activeKeys: ['C4','D4','E4','F4','G4','A4'],
      notes: [
        { id: 'kg1', measure: 1, beat: 0, duration: 1, key: 'G4', hand: 'rh', finger: 4, section: 'A' },
        { id: 'kg2', measure: 1, beat: 1, duration: 1, key: 'E4', hand: 'rh', finger: 2, section: 'A' },
        { id: 'kg3', measure: 1, beat: 2, duration: 1, key: 'E4', hand: 'rh', finger: 2, section: 'A' },
        { id: 'kg4', measure: 1, beat: 3, duration: 1, key: 'E4', hand: 'rh', finger: 2, section: 'A' },
        { id: 'kg5', measure: 2, beat: 4, duration: 1, key: 'G4', hand: 'rh', finger: 4, section: 'A' },
        { id: 'kg6', measure: 2, beat: 5, duration: 1, key: 'E4', hand: 'rh', finger: 2, section: 'A' },
        { id: 'kg7', measure: 2, beat: 6, duration: 1, key: 'E4', hand: 'rh', finger: 2, section: 'A' },
        { id: 'kg8', measure: 2, beat: 7, duration: 1, key: 'E4', hand: 'rh', finger: 2, section: 'A' },
        { id: 'kg9', measure: 3, beat: 8, duration: 1, key: 'G4', hand: 'rh', finger: 4, section: 'A' },
        { id: 'kg10', measure: 3, beat: 9, duration: 1, key: 'A4', hand: 'rh', finger: 5, section: 'A' },
        { id: 'kg11', measure: 3, beat: 10, duration: 1, key: 'G4', hand: 'rh', finger: 4, section: 'A' },
        { id: 'kg12', measure: 3, beat: 11, duration: 1, key: 'E4', hand: 'rh', finger: 2, section: 'A' },
        { id: 'kg13', measure: 4, beat: 12, duration: 1, key: 'F4', hand: 'rh', finger: 3, section: 'A' },
        { id: 'kg14', measure: 4, beat: 13, duration: 3, key: 'D4', hand: 'rh', finger: 1, section: 'A' },
        { id: 'kg15', measure: 5, beat: 16, duration: 1, key: 'F4', hand: 'rh', finger: 4, section: 'B' },
        { id: 'kg16', measure: 5, beat: 17, duration: 1, key: 'D4', hand: 'rh', finger: 2, section: 'B' },
        { id: 'kg17', measure: 5, beat: 18, duration: 1, key: 'D4', hand: 'rh', finger: 2, section: 'B' },
        { id: 'kg18', measure: 5, beat: 19, duration: 1, key: 'D4', hand: 'rh', finger: 2, section: 'B' },
        { id: 'kg19', measure: 6, beat: 20, duration: 1, key: 'F4', hand: 'rh', finger: 4, section: 'B' },
        { id: 'kg20', measure: 6, beat: 21, duration: 1, key: 'D4', hand: 'rh', finger: 2, section: 'B' },
        { id: 'kg21', measure: 6, beat: 22, duration: 1, key: 'D4', hand: 'rh', finger: 2, section: 'B' },
        { id: 'kg22', measure: 6, beat: 23, duration: 1, key: 'D4', hand: 'rh', finger: 2, section: 'B' },
        { id: 'kg23', measure: 7, beat: 24, duration: 1, key: 'F4', hand: 'rh', finger: 4, section: 'B' },
        { id: 'kg24', measure: 7, beat: 25, duration: 1, key: 'G4', hand: 'rh', finger: 5, section: 'B' },
        { id: 'kg25', measure: 7, beat: 26, duration: 1, key: 'F4', hand: 'rh', finger: 4, section: 'B' },
        { id: 'kg26', measure: 7, beat: 27, duration: 1, key: 'D4', hand: 'rh', finger: 2, section: 'B' },
        { id: 'kg27', measure: 8, beat: 28, duration: 1, key: 'E4', hand: 'rh', finger: 3, section: 'B' },
        { id: 'kg28', measure: 8, beat: 29, duration: 3, key: 'C4', hand: 'rh', finger: 1, section: 'B' }
      ],
      chords: buildChords(['C','C','C','G7','G7','G7','G7','C'], 4)
    },
    {
      id: 'yasli-cucelerin-marsi',
      order: 5,
      emoji: '⭐',
      title: 'Yaşlı Cücelerin Marşı',
      subtitle: 'İki El • Sİ – DO – RE',
      difficultyLabel: 'Orta',
      timeSig: [2, 4],
      bpmDefault: 84,
      bpmSlow: 68,
      totalBeats: 32,
      countInBeats: 4,
      activeKeys: ['B3', 'C4', 'D4'],
      notes: [
        // Ölçü 1 (beat 0)
        { id: 'n1',  measure: 1,  beat: 0,  duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'Cü',   section: 'A' },
        { id: 'n2',  measure: 1,  beat: 1,  duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'ce',   section: 'A' },
        // Ölçü 2 (beat 2)
        { id: 'n3',  measure: 2,  beat: 2,  duration: 2, key: 'C4', hand: 'rh', finger: 1, lyric: 'ler',  section: 'A' },
        // Ölçü 3 (beat 4)
        { id: 'n4',  measure: 3,  beat: 4,  duration: 1, key: 'C4', hand: 'lh', finger: 1, lyric: 'yü',   section: 'A' },
        { id: 'n5',  measure: 3,  beat: 5,  duration: 1, key: 'B3', hand: 'lh', finger: 2, lyric: 'rür',  section: 'A' },
        // Ölçü 4 (beat 6)
        { id: 'n6',  measure: 4,  beat: 6,  duration: 2, key: 'C4', hand: 'lh', finger: 1, lyric: 'hep',  section: 'A' },

        // Ölçü 5 (beat 8)
        { id: 'n7',  measure: 5,  beat: 8,  duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'bir',  section: 'B' },
        { id: 'n8',  measure: 5,  beat: 9,  duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'lik',  section: 'B' },
        // Ölçü 6 (beat 10)
        { id: 'n9',  measure: 6,  beat: 10, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'te',   section: 'B' },
        { id: 'n10', measure: 6,  beat: 11, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'bak',  section: 'B' },
        // Ölçü 7 (beat 12)
        { id: 'n11', measure: 7,  beat: 12, duration: 1, key: 'B3', hand: 'lh', finger: 2, lyric: 'sa',   section: 'B' },
        { id: 'n12', measure: 7,  beat: 13, duration: 1, key: 'C4', hand: 'lh', finger: 1, lyric: 'ğa',   section: 'B' },
        // Ölçü 8 (beat 14)
        { id: 'n13', measure: 8,  beat: 14, duration: 2, key: 'C4', hand: 'lh', finger: 1, lyric: 'dur!', section: 'B' },

        // Ölçü 9 (beat 16)
        { id: 'n14', measure: 9,  beat: 16, duration: 1, key: 'C4', hand: 'lh', finger: 1, lyric: 'sol',  section: 'C' },
        { id: 'n15', measure: 9,  beat: 17, duration: 1, key: 'B3', hand: 'lh', finger: 2, lyric: 'el',   section: 'C' },
        // Ölçü 10 (beat 18)
        { id: 'n16', measure: 10, beat: 18, duration: 2, key: 'B3', hand: 'lh', finger: 2, lyric: 'si!',  section: 'C' },
        // Ölçü 11 (beat 20)
        { id: 'n17', measure: 11, beat: 20, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'sağ',  section: 'C' },
        { id: 'n18', measure: 11, beat: 21, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'el',   section: 'C' },
        // Ölçü 12 (beat 22)
        { id: 'n19', measure: 12, beat: 22, duration: 2, key: 'D4', hand: 'rh', finger: 2, lyric: 're!',  section: 'C' },

        // Ölçü 13 (beat 24)
        { id: 'n20', measure: 13, beat: 24, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'mar',  section: 'D' },
        { id: 'n21', measure: 13, beat: 25, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'şa',   section: 'D' },
        // Ölçü 14 (beat 26)
        { id: 'n22', measure: 14, beat: 26, duration: 1, key: 'C4', hand: 'lh', finger: 1, lyric: 'hay',  section: 'D' },
        { id: 'n23', measure: 14, beat: 27, duration: 1, key: 'B3', hand: 'lh', finger: 2, lyric: 'di',   section: 'D' },
        // Ölçü 15 (beat 28)
        { id: 'n24', measure: 15, beat: 28, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'ba',   section: 'D' },
        { id: 'n25', measure: 15, beat: 29, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'şar',  section: 'D' },
        // Ölçü 16 (beat 30)
        { id: 'n26', measure: 16, beat: 30, duration: 2, key: 'C4', hand: 'rh', finger: 1, lyric: 'dık!', section: 'D' }
      ],
      chords: buildChords(
        ['C', 'C', 'G7', 'C', 'C', 'G7', 'G7', 'C', 'G7', 'G7', 'C', 'G7', 'C', 'G7', 'G7', 'C'],
        2
      )
    },
    {
      id: 'ari-viz-viz',
      order: 6,
      emoji: '🐝',
      title: 'Arı Vız Vız',
      subtitle: 'İki El • Sİ – FA',
      difficultyLabel: 'İleri',
      timeSig: [4, 4],
      bpmDefault: 148,
      bpmSlow: 108,
      totalBeats: 32,
      countInBeats: 4,
      activeKeys: ['B3', 'C4', 'D4', 'E4', 'F4'],
      notes: [
        { id: 'a1', measure: 1, beat: 0, duration: 2, key: 'E4', hand: 'rh', finger: 3, lyric: 'A', section: 'A' },
        { id: 'a2', measure: 1, beat: 2, duration: 2, key: 'C4', hand: 'rh', finger: 1, lyric: 'rı', section: 'A' },
        { id: 'a3', measure: 2, beat: 4, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'vız', section: 'A' },
        { id: 'a4', measure: 2, beat: 5, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'vız', section: 'A' },
        { id: 'a5', measure: 2, beat: 6, duration: 2, key: 'F4', hand: 'rh', finger: 4, lyric: 'vız', section: 'A' },
        { id: 'a6', measure: 3, beat: 8, duration: 2, key: 'D4', hand: 'rh', finger: 2, lyric: 'A', section: 'A' },
        { id: 'a7', measure: 3, beat: 10, duration: 2, key: 'B3', hand: 'lh', finger: 2, lyric: 'rı', section: 'A' },
        { id: 'a8', measure: 4, beat: 12, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'vız', section: 'A' },
        { id: 'a9', measure: 4, beat: 13, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'vız', section: 'A' },
        { id: 'a10', measure: 4, beat: 14, duration: 2, key: 'E4', hand: 'rh', finger: 3, lyric: 'vız', section: 'A' },
        { id: 'a11', measure: 5, beat: 16, duration: 2, key: 'E4', hand: 'rh', finger: 3, lyric: 'A', section: 'B' },
        { id: 'a12', measure: 5, beat: 18, duration: 2, key: 'C4', hand: 'rh', finger: 1, lyric: 'rı', section: 'B' },
        { id: 'a13', measure: 6, beat: 20, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'vız', section: 'B' },
        { id: 'a14', measure: 6, beat: 21, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'vız', section: 'B' },
        { id: 'a15', measure: 6, beat: 22, duration: 2, key: 'F4', hand: 'rh', finger: 4, lyric: 'vız', section: 'B' },
        { id: 'a16', measure: 7, beat: 24, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'di', section: 'B' },
        { id: 'a17', measure: 7, beat: 25, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'ye', section: 'B' },
        { id: 'a18', measure: 7, beat: 26, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'ça', section: 'B' },
        { id: 'a19', measure: 7, beat: 27, duration: 1, key: 'B3', hand: 'lh', finger: 2, lyric: 'lı', section: 'B' },
        { id: 'a20', measure: 8, beat: 28, duration: 4, key: 'C4', hand: 'rh', finger: 1, lyric: 'şır', section: 'B' }
      ],
      chords: buildChords(['C', 'Dm', 'G7', 'C', 'C', 'Dm', 'G7', 'C'], 4)
    },
    {
      id: 'ceviz-adam',
      order: 7,
      emoji: '🌰',
      title: 'Ceviz Adam',
      subtitle: 'Sağ El • Mİ – LA',
      difficultyLabel: 'İleri',
      timeSig: [4, 4],
      bpmDefault: 144,
      bpmSlow: 104,
      totalBeats: 32,
      countInBeats: 4,
      activeKeys: ['E4', 'F4', 'G4', 'A4'],
      notes: [
        { id: 'c1', measure: 1, beat: 0, duration: 1, key: 'F4', hand: 'rh', finger: 2, lyric: 'Ce', section: 'A' },
        { id: 'c2', measure: 1, beat: 1, duration: 1, key: 'G4', hand: 'rh', finger: 3, lyric: 'viz', section: 'A' },
        { id: 'c3', measure: 1, beat: 2, duration: 1, key: 'A4', hand: 'rh', finger: 4, lyric: 'a', section: 'A' },
        { id: 'c4', measure: 1, beat: 3, duration: 1, key: 'F4', hand: 'rh', finger: 2, lyric: 'dam', section: 'A' },
        { id: 'c5', measure: 2, beat: 4, duration: 1, key: 'G4', hand: 'rh', finger: 3, lyric: 'şip', section: 'A' },
        { id: 'c6', measure: 2, beat: 5, duration: 1, key: 'E4', hand: 'rh', finger: 1, lyric: 'şap', section: 'A' },
        { id: 'c7', measure: 2, beat: 6, duration: 2, key: 'F4', hand: 'rh', finger: 2, lyric: 'şop', section: 'A' },
        { id: 'c8', measure: 3, beat: 8, duration: 1, key: 'F4', hand: 'rh', finger: 2, lyric: 'Bur', section: 'A' },
        { id: 'c9', measure: 3, beat: 9, duration: 1, key: 'G4', hand: 'rh', finger: 3, lyric: 'nu', section: 'A' },
        { id: 'c10', measure: 3, beat: 10, duration: 1, key: 'A4', hand: 'rh', finger: 4, lyric: 'u', section: 'A' },
        { id: 'c11', measure: 3, beat: 11, duration: 1, key: 'F4', hand: 'rh', finger: 2, lyric: 'zun', section: 'A' },
        { id: 'c12', measure: 4, beat: 12, duration: 1, key: 'G4', hand: 'rh', finger: 3, lyric: 'lü', section: 'A' },
        { id: 'c13', measure: 4, beat: 13, duration: 1, key: 'E4', hand: 'rh', finger: 1, lyric: 'lü', section: 'A' },
        { id: 'c14', measure: 4, beat: 14, duration: 2, key: 'F4', hand: 'rh', finger: 2, lyric: 'lü', section: 'A' },
        { id: 'c15', measure: 5, beat: 16, duration: 1, key: 'F4', hand: 'rh', finger: 2, lyric: '', section: 'B' },
        { id: 'c16', measure: 5, beat: 17, duration: 1, key: 'G4', hand: 'rh', finger: 3, lyric: '', section: 'B' },
        { id: 'c17', measure: 5, beat: 18, duration: 1, key: 'A4', hand: 'rh', finger: 4, lyric: '', section: 'B' },
        { id: 'c18', measure: 5, beat: 19, duration: 1, key: 'F4', hand: 'rh', finger: 2, lyric: '', section: 'B' },
        { id: 'c19', measure: 6, beat: 20, duration: 1, key: 'G4', hand: 'rh', finger: 3, lyric: '', section: 'B' },
        { id: 'c20', measure: 6, beat: 21, duration: 1, key: 'E4', hand: 'rh', finger: 1, lyric: '', section: 'B' },
        { id: 'c21', measure: 6, beat: 22, duration: 2, key: 'F4', hand: 'rh', finger: 2, lyric: '', section: 'B' },
        { id: 'c22', measure: 7, beat: 24, duration: 1, key: 'F4', hand: 'rh', finger: 2, lyric: '', section: 'B' },
        { id: 'c23', measure: 7, beat: 25, duration: 1, key: 'G4', hand: 'rh', finger: 3, lyric: '', section: 'B' },
        { id: 'c24', measure: 7, beat: 26, duration: 1, key: 'A4', hand: 'rh', finger: 4, lyric: '', section: 'B' },
        { id: 'c25', measure: 7, beat: 27, duration: 1, key: 'F4', hand: 'rh', finger: 2, lyric: '', section: 'B' },
        { id: 'c26', measure: 8, beat: 28, duration: 1, key: 'G4', hand: 'rh', finger: 3, lyric: '', section: 'B' },
        { id: 'c27', measure: 8, beat: 29, duration: 1, key: 'E4', hand: 'rh', finger: 1, lyric: '', section: 'B' },
        { id: 'c28', measure: 8, beat: 30, duration: 2, key: 'F4', hand: 'rh', finger: 2, lyric: '', section: 'B' }
      ],
      chords: buildChords(['F', 'F', 'C', 'F', 'F', 'Dm', 'C', 'F', 'F', 'F', 'C', 'F', 'F', 'Dm', 'C', 'F'], 2)
    },
    {
      id: 'yildiz-tozu',
      order: 8,
      emoji: '🌠',
      title: 'Yıldız Tozu',
      subtitle: 'İki El • LA – SOL',
      difficultyLabel: 'İleri',
      timeSig: [4, 4],
      bpmDefault: 92,
      bpmSlow: 74,
      totalBeats: 32,
      countInBeats: 4,
      activeKeys: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4'],
      notes: [
        { id: 'yt1', measure: 1, beat: 0, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'Bir', section: 'A' },
        { id: 'yt2', measure: 1, beat: 1, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'yıl', section: 'A' },
        { id: 'yt3', measure: 1, beat: 2, duration: 2, key: 'G4', hand: 'rh', finger: 5, lyric: 'dız', section: 'A' },
        { id: 'yt4', measure: 2, beat: 4, duration: 1, key: 'F4', hand: 'rh', finger: 4, lyric: 'ka', section: 'A' },
        { id: 'yt5', measure: 2, beat: 5, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'yı', section: 'A' },
        { id: 'yt6', measure: 2, beat: 6, duration: 2, key: 'D4', hand: 'rh', finger: 2, lyric: 'yor', section: 'A' },
        { id: 'yt7', measure: 3, beat: 8, duration: 1, key: 'A3', hand: 'lh', finger: 3, lyric: 'gö', section: 'B' },
        { id: 'yt8', measure: 3, beat: 9, duration: 1, key: 'B3', hand: 'lh', finger: 2, lyric: 'ğü', section: 'B' },
        { id: 'yt9', measure: 3, beat: 10, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'bo', section: 'B' },
        { id: 'yt10', measure: 3, beat: 11, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'yar', section: 'B' },
        { id: 'yt11', measure: 4, beat: 12, duration: 2, key: 'E4', hand: 'rh', finger: 3, lyric: 'ı', section: 'B' },
        { id: 'yt12', measure: 4, beat: 14, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'şık', section: 'B' },
        { id: 'yt13', measure: 4, beat: 15, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'la', section: 'B' },
        { id: 'yt14', measure: 5, beat: 16, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'Bir', section: 'A' },
        { id: 'yt15', measure: 5, beat: 17, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'yıl', section: 'A' },
        { id: 'yt16', measure: 5, beat: 18, duration: 2, key: 'G4', hand: 'rh', finger: 5, lyric: 'dız', section: 'A' },
        { id: 'yt17', measure: 6, beat: 20, duration: 1, key: 'F4', hand: 'rh', finger: 4, lyric: 'u', section: 'A' },
        { id: 'yt18', measure: 6, beat: 21, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'çar', section: 'A' },
        { id: 'yt19', measure: 6, beat: 22, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'gi', section: 'A' },
        { id: 'yt20', measure: 6, beat: 23, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'der', section: 'A' },
        { id: 'yt21', measure: 7, beat: 24, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'to', section: 'C' },
        { id: 'yt22', measure: 7, beat: 25, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'zu', section: 'C' },
        { id: 'yt23', measure: 7, beat: 26, duration: 1, key: 'B3', hand: 'lh', finger: 2, lyric: 'ka', section: 'C' },
        { id: 'yt24', measure: 7, beat: 27, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'lır', section: 'C' },
        { id: 'yt25', measure: 8, beat: 28, duration: 4, key: 'C4', hand: 'rh', finger: 1, lyric: 'bak!', section: 'C' }
      ],
      chords: buildChords(
        ['C', 'G7', 'Am', 'C', 'C', 'Dm7', 'G7', 'C'],
        4
      )
    },
    {
      id: 'korsan-dansi',
      order: 9,
      emoji: '⛵',
      title: 'Korsan Dansı',
      subtitle: 'İki El • LA – FA',
      difficultyLabel: 'İleri',
      timeSig: [2, 4],
      bpmDefault: 98,
      bpmSlow: 78,
      totalBeats: 32,
      countInBeats: 4,
      activeKeys: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4'],
      notes: [
        { id: 'kd1', measure: 1, beat: 0, duration: 1, key: 'A3', hand: 'lh', finger: 3, lyric: 'Hey', section: 'A' },
        { id: 'kd2', measure: 1, beat: 1, duration: 1, key: 'A3', hand: 'lh', finger: 3, lyric: 'hey', section: 'A' },
        { id: 'kd3', measure: 2, beat: 2, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'yel', section: 'A' },
        { id: 'kd4', measure: 2, beat: 3, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'ken', section: 'A' },
        { id: 'kd5', measure: 3, beat: 4, duration: 2, key: 'D4', hand: 'rh', finger: 2, lyric: 'aç!', section: 'A' },
        { id: 'kd6', measure: 4, beat: 6, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'Hay', section: 'A' },
        { id: 'kd7', measure: 4, beat: 7, duration: 1, key: 'B3', hand: 'lh', finger: 2, lyric: 'di', section: 'A' },
        { id: 'kd8', measure: 5, beat: 8, duration: 1, key: 'A3', hand: 'lh', finger: 3, lyric: 'dal', section: 'B' },
        { id: 'kd9', measure: 5, beat: 9, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'ga', section: 'B' },
        { id: 'kd10', measure: 6, beat: 10, duration: 1, key: 'F4', hand: 'rh', finger: 4, lyric: 'la', section: 'B' },
        { id: 'kd11', measure: 6, beat: 11, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'rı', section: 'B' },
        { id: 'kd12', measure: 7, beat: 12, duration: 2, key: 'E4', hand: 'rh', finger: 3, lyric: 'aş!', section: 'B' },
        { id: 'kd13', measure: 8, beat: 14, duration: 2, key: 'B3', hand: 'lh', finger: 2, lyric: 'Hey!', section: 'B' },
        { id: 'kd14', measure: 9, beat: 16, duration: 1, key: 'A3', hand: 'lh', finger: 3, lyric: 'Hey', section: 'A' },
        { id: 'kd15', measure: 9, beat: 17, duration: 1, key: 'A3', hand: 'lh', finger: 3, lyric: 'hey', section: 'A' },
        { id: 'kd16', measure: 10, beat: 18, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'sa', section: 'A' },
        { id: 'kd17', measure: 10, beat: 19, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'ğa', section: 'A' },
        { id: 'kd18', measure: 11, beat: 20, duration: 1, key: 'F4', hand: 'rh', finger: 4, lyric: 'sıç', section: 'A' },
        { id: 'kd19', measure: 11, beat: 21, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'ra', section: 'A' },
        { id: 'kd20', measure: 12, beat: 22, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'so', section: 'A' },
        { id: 'kd21', measure: 12, beat: 23, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'la', section: 'A' },
        { id: 'kd22', measure: 13, beat: 24, duration: 1, key: 'B3', hand: 'lh', finger: 2, lyric: 'dön', section: 'C' },
        { id: 'kd23', measure: 13, beat: 25, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 've', section: 'C' },
        { id: 'kd24', measure: 14, beat: 26, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'dans', section: 'C' },
        { id: 'kd25', measure: 14, beat: 27, duration: 1, key: 'B3', hand: 'lh', finger: 2, lyric: 'et', section: 'C' },
        { id: 'kd26', measure: 15, beat: 28, duration: 2, key: 'A3', hand: 'lh', finger: 3, lyric: 'hop', section: 'C' },
        { id: 'kd27', measure: 16, beat: 30, duration: 2, key: 'A3', hand: 'lh', finger: 3, lyric: 'hop!', section: 'C' }
      ],
      chords: buildChords(
        // 4. ölçüde Sİ'yi melodi getirir. Açık beşli DO → Sİ çözülmesine yer bırakır.
        ['Am', 'Am', 'Dm', 'G5', 'Am', 'F', 'Em', 'Em', 'Am', 'Am', 'Dm', 'Dm7', 'G5', 'Em', 'Am', 'Am'],
        2
      )
    },
    {
      id: 'uzay-treni',
      order: 10,
      emoji: '🚀',
      title: 'Uzay Treni',
      subtitle: 'İki El • SOL – SOL',
      difficultyLabel: 'İleri',
      timeSig: [4, 4],
      bpmDefault: 102,
      bpmSlow: 80,
      totalBeats: 32,
      countInBeats: 4,
      activeKeys: ['G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4'],
      notes: [
        { id: 'ut1', measure: 1, beat: 0, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'U', section: 'A' },
        { id: 'ut2', measure: 1, beat: 1, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'zay', section: 'A' },
        { id: 'ut3', measure: 1, beat: 2, duration: 1, key: 'G4', hand: 'rh', finger: 5, lyric: 'tre', section: 'A' },
        { id: 'ut4', measure: 1, beat: 3, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'ni', section: 'A' },
        { id: 'ut5', measure: 2, beat: 4, duration: 1, key: 'A3', hand: 'lh', finger: 3, lyric: 'kal', section: 'A' },
        { id: 'ut6', measure: 2, beat: 5, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'kı', section: 'A' },
        { id: 'ut7', measure: 2, beat: 6, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'yo', section: 'A' },
        { id: 'ut8', measure: 2, beat: 7, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'ruz', section: 'A' },
        { id: 'ut9', measure: 3, beat: 8, duration: 1, key: 'B3', hand: 'lh', finger: 2, lyric: 'üç', section: 'B' },
        { id: 'ut10', measure: 3, beat: 9, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'i', section: 'B' },
        { id: 'ut11', measure: 3, beat: 10, duration: 1, key: 'G4', hand: 'rh', finger: 5, lyric: 'ki', section: 'B' },
        { id: 'ut12', measure: 3, beat: 11, duration: 1, key: 'F4', hand: 'rh', finger: 4, lyric: 'bir', section: 'B' },
        { id: 'ut13', measure: 4, beat: 12, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'u', section: 'B' },
        { id: 'ut14', measure: 4, beat: 13, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'ça', section: 'B' },
        { id: 'ut15', measure: 4, beat: 14, duration: 2, key: 'C4', hand: 'rh', finger: 1, lyric: 'lım!', section: 'B' },
        { id: 'ut16', measure: 5, beat: 16, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'U', section: 'A' },
        { id: 'ut17', measure: 5, beat: 17, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'zay', section: 'A' },
        { id: 'ut18', measure: 5, beat: 18, duration: 1, key: 'G4', hand: 'rh', finger: 5, lyric: 'tre', section: 'A' },
        { id: 'ut19', measure: 5, beat: 19, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'ni', section: 'A' },
        { id: 'ut20', measure: 6, beat: 20, duration: 1, key: 'A3', hand: 'lh', finger: 3, lyric: 'yıl', section: 'A' },
        { id: 'ut21', measure: 6, beat: 21, duration: 1, key: 'C4', hand: 'rh', finger: 1, lyric: 'dız', section: 'A' },
        { id: 'ut22', measure: 6, beat: 22, duration: 1, key: 'F4', hand: 'rh', finger: 4, lyric: 'la', section: 'A' },
        { id: 'ut23', measure: 6, beat: 23, duration: 1, key: 'E4', hand: 'rh', finger: 3, lyric: 'rı', section: 'A' },
        { id: 'ut24', measure: 7, beat: 24, duration: 1, key: 'D4', hand: 'rh', finger: 2, lyric: 'ge', section: 'C' },
        { id: 'ut25', measure: 7, beat: 25, duration: 1, key: 'B3', hand: 'lh', finger: 2, lyric: 'çip', section: 'C' },
        { id: 'ut26', measure: 7, beat: 26, duration: 1, key: 'G3', hand: 'lh', finger: 4, lyric: 'dön', section: 'C' },
        { id: 'ut27', measure: 7, beat: 27, duration: 1, key: 'B3', hand: 'lh', finger: 2, lyric: 'dü', section: 'C' },
        { id: 'ut28', measure: 8, beat: 28, duration: 4, key: 'C4', hand: 'rh', finger: 1, lyric: 'bak!', section: 'C' }
      ],
      chords: buildChords(
        ['C', 'Am', 'G7', 'C', 'C', 'F', 'G7', 'C'],
        4
      )
    }
  ];

  function getSong(id) {
    if (!id) return SONGS[0];
    for (var i = 0; i < SONGS.length; i += 1) {
      if (SONGS[i].id === id) return SONGS[i];
    }
    return SONGS[0];
  }

  window.FPO.Songs = {
    list: SONGS,
    SONGS: SONGS,
    getSong: getSong
  };
})();
