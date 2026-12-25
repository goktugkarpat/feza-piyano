/* On şarkı. Notalar eski oyundan (ses sahibi ezgileri denetledi). MV.SARKI[no] (1..10) = {no, id, ad, olcu, son, bpm:[tanış, çal, konser], cumle:[[baş,son)…] (Tanış'ta öğretilen, birbirinden farklı bütün cümleler; aynısı bir kez), notalar:[{i,b,d,key,el,parmak}], akorlar:[{b,d,ad}], tuslar:[…]}. b,d vuruş. Sahibi: motor. */
(function () {
  'use strict';
  const H = [
    { no: 1, id: 'kucuk-kuzu', ad: "Küçük Kuzu", olcu: 4, son: 32, bpm: [72, 78, 100], cumle: [[0,4],[4,8],[8,16],[16,24],[24,32]],
      n: '0 1 E4 3, 1 1 D4 2, 2 1 C4 1, 3 1 D4 2, 4 1 E4 3, 5 1 E4 3, 6 2 E4 3, 8 1 D4 2, 9 1 D4 2, 10 2 D4 2, 12 1 E4 3, 13 1 G4 5, 14 2 G4 5, 16 1 E4 3, 17 1 D4 2, 18 1 C4 1, 19 1 D4 2, 20 1 E4 3, 21 1 E4 3, 22 1 E4 3, 23 1 E4 3, 24 1 D4 2, 25 1 D4 2, 26 1 E4 3, 27 1 D4 2, 28 4 C4 1',
      a: '0 4 C, 4 4 C, 8 4 G7, 12 4 C, 16 4 C, 20 4 C, 24 4 G7, 28 4 C' },
    { no: 2, id: 'jingle-bells', ad: "Jingle Bells", olcu: 4, son: 64, bpm: [84, 90, 112], cumle: [[0,4],[8,16],[16,24],[24,32],[56,64]],
      n: '0 1 E4 3, 1 1 E4 3, 2 2 E4 3, 4 1 E4 3, 5 1 E4 3, 6 2 E4 3, 8 1 E4 3, 9 1 G4 5, 10 1 C4 1, 11 1 D4 2, 12 4 E4 3, 16 1 F4 4, 17 1 F4 4, 18 1 F4 4, 19 1 F4 4, 20 1 F4 4, 21 1 E4 3, 22 1 E4 3, 23 1 E4 3, 24 1 E4 3, 25 1 D4 2, 26 1 D4 2, 27 1 E4 3, 28 2 D4 2, 30 2 G4 5, 32 1 E4 3, 33 1 E4 3, 34 2 E4 3, 36 1 E4 3, 37 1 E4 3, 38 2 E4 3, 40 1 E4 3, 41 1 G4 5, 42 1 C4 1, 43 1 D4 2, 44 4 E4 3, 48 1 F4 4, 49 1 F4 4, 50 1 F4 4, 51 1 F4 4, 52 1 F4 4, 53 1 E4 3, 54 1 E4 3, 55 1 E4 3, 56 1 G4 5, 57 1 G4 5, 58 1 F4 4, 59 1 D4 2, 60 4 C4 1',
      a: '0 4 C, 4 4 C, 8 4 C, 12 4 C, 16 4 F, 20 4 C, 24 4 G7, 28 4 G7, 32 4 C, 36 4 C, 40 4 C, 44 4 C, 48 4 F, 52 4 C, 56 4 G7, 60 4 C' },
    { no: 3, id: 'neseye-ovgu', ad: "Neşeye Övgü", olcu: 4, son: 64, bpm: [96, 104, 132], cumle: [[0,4],[4,8],[8,16],[16,24],[24,32],[56,64]],
      n: '0 2 E4 3, 2 2 E4 3, 4 2 F4 4, 6 2 G4 5, 8 2 G4 5, 10 2 F4 4, 12 2 E4 3, 14 2 D4 2, 16 2 C4 1, 18 2 C4 1, 20 2 D4 2, 22 2 E4 3, 24 3 E4 3, 27 1 D4 2, 28 4 D4 2, 32 2 E4 3, 34 2 E4 3, 36 2 F4 4, 38 2 G4 5, 40 2 G4 5, 42 2 F4 4, 44 2 E4 3, 46 2 D4 2, 48 2 C4 1, 50 2 C4 1, 52 2 D4 2, 54 2 E4 3, 56 3 D4 2, 59 1 C4 1, 60 4 C4 1',
      a: '0 4 C, 4 4 G7, 8 4 C, 12 4 G7, 16 4 C, 20 4 C, 24 4 G7, 28 4 G7, 32 4 C, 36 4 G7, 40 4 C, 44 4 G7, 48 4 C, 52 4 C, 56 4 G7, 60 4 C' },
    { no: 4, id: 'kucuk-kurbaga', ad: "Küçük Kurbağa", olcu: 4, son: 32, bpm: [88, 98, 116], cumle: [[0,4],[8,16],[16,20],[24,32]],
      n: '0 1 G4 4, 1 1 E4 2, 2 1 E4 2, 3 1 E4 2, 4 1 G4 4, 5 1 E4 2, 6 1 E4 2, 7 1 E4 2, 8 1 G4 4, 9 1 A4 5, 10 1 G4 4, 11 1 E4 2, 12 1 F4 3, 13 3 D4 1, 16 1 F4 4, 17 1 D4 2, 18 1 D4 2, 19 1 D4 2, 20 1 F4 4, 21 1 D4 2, 22 1 D4 2, 23 1 D4 2, 24 1 F4 4, 25 1 G4 5, 26 1 F4 4, 27 1 D4 2, 28 1 E4 3, 29 3 C4 1',
      a: '0 4 C, 4 4 C, 8 4 C, 12 4 G7, 16 4 G7, 20 4 G7, 24 4 G7, 28 4 C' },
    { no: 5, id: 'frere-jacques', ad: "Frère Jacques", olcu: 4, son: 64, bpm: [104, 112, 140], cumle: [[0,4],[4,8],[16,24],[32,40],[48,56]],
      n: '0 2 C4 1, 2 2 D4 2, 4 2 E4 3, 6 2 C4 1, 8 2 C4 1, 10 2 D4 2, 12 2 E4 3, 14 2 C4 1, 16 2 E4 2, 18 2 F4 3, 20 4 G4 4, 24 2 E4 2, 26 2 F4 3, 28 4 G4 4, 32 1 G4 4, 33 1 A4 5, 34 1 G4 4, 35 1 F4 3, 36 2 E4 2, 38 2 C4 1, 40 1 G4 4, 41 1 A4 5, 42 1 G4 4, 43 1 F4 3, 44 2 E4 2, 46 2 C4 1, 48 2 C4 1, 50 2 G3 4L, 52 4 C4 1, 56 2 C4 1, 58 2 G3 4L, 60 4 C4 1',
      a: '0 4 C, 4 4 C, 8 4 C, 12 4 C, 16 4 F, 20 4 C, 24 4 F, 28 4 C, 32 4 G7, 36 4 C, 40 4 G7, 44 4 C, 48 4 G5, 52 4 C, 56 4 G5, 60 4 C' },
    { no: 6, id: 'ari-viz-viz', ad: "Arı Vız Vız", olcu: 4, son: 32, bpm: [100, 108, 132], cumle: [[0,4],[4,8],[8,16],[24,32]],
      n: '0 2 E4 3, 2 2 C4 1, 4 1 D4 2, 5 1 E4 3, 6 2 F4 4, 8 2 D4 2, 10 2 B3 2L, 12 1 C4 1, 13 1 D4 2, 14 2 E4 3, 16 2 E4 3, 18 2 C4 1, 20 1 D4 2, 21 1 E4 3, 22 2 F4 4, 24 1 D4 2, 25 1 D4 2, 26 1 C4 1, 27 1 B3 2L, 28 4 C4 1',
      a: '0 4 C, 4 4 Dm, 8 4 G7, 12 4 C, 16 4 C, 20 4 Dm, 24 4 G7, 28 4 C' },
    { no: 7, id: 'ceviz-adam', ad: "Ceviz Adam", olcu: 4, son: 32, bpm: [92, 104, 116], cumle: [[0,4],[4,8],[0,8]],
      n: '0 1 F4 2, 1 1 G4 3, 2 1 A4 4, 3 1 F4 2, 4 1 G4 3, 5 1 E4 1, 6 2 F4 2, 8 1 F4 2, 9 1 G4 3, 10 1 A4 4, 11 1 F4 2, 12 1 G4 3, 13 1 E4 1, 14 2 F4 2, 16 1 F4 2, 17 1 G4 3, 18 1 A4 4, 19 1 F4 2, 20 1 G4 3, 21 1 E4 1, 22 2 F4 2, 24 1 F4 2, 25 1 G4 3, 26 1 A4 4, 27 1 F4 2, 28 1 G4 3, 29 1 E4 1, 30 2 F4 2',
      a: '0 2 F, 2 2 F, 4 2 C, 6 2 F, 8 2 F, 10 2 Dm, 12 2 C, 14 2 F, 16 2 F, 18 2 F, 20 2 C, 22 2 F, 24 2 F, 26 2 Dm, 28 2 C, 30 2 F' },
    { no: 8, id: 'daha-dun', ad: "Daha Dün Annemizin", olcu: 4, son: 48, bpm: [76, 82, 100], cumle: [[0,4],[4,8],[8,16],[16,24]],
      n: '0 1 C4 1, 1 1 C4 1, 2 1 G4 4, 3 1 G4 4, 4 1 A4 5, 5 1 A4 5, 6 2 G4 4, 8 1 F4 4, 9 1 F4 4, 10 1 E4 3, 11 1 E4 3, 12 1 D4 2, 13 1 D4 2, 14 2 C4 1, 16 1 G4 5, 17 1 G4 5, 18 1 F4 4, 19 1 F4 4, 20 1 E4 3, 21 1 E4 3, 22 2 D4 2, 24 1 G4 5, 25 1 G4 5, 26 1 F4 4, 27 1 F4 4, 28 1 E4 3, 29 1 E4 3, 30 2 D4 2, 32 1 C4 1, 33 1 C4 1, 34 1 G4 4, 35 1 G4 4, 36 1 A4 5, 37 1 A4 5, 38 2 G4 4, 40 1 F4 4, 41 1 F4 4, 42 1 E4 3, 43 1 E4 3, 44 1 D4 2, 45 1 D4 2, 46 2 C4 1',
      a: '0 4 C, 4 4 F, 8 4 C, 12 4 C, 16 4 G7, 20 4 C, 24 4 G7, 28 4 C, 32 4 C, 36 4 F, 40 4 C, 44 4 C' },
    { no: 9, id: 'ali-baba', ad: "Ali Babanın Çiftliği", olcu: 4, son: 68, bpm: [112, 112, 132], cumle: [[3,8],[8,12],[12,20],[20,28],[28,36],[36,44],[44,52],[52,60],[60,68]],
      n: '3 1 G3 4L, 4 2 C4 1, 6 2 C4 1, 8 2 C4 1, 10 2 E4 3, 12 1 D4 2, 13 1 C4 1, 14 1 B3 2L, 15 1 C4 1, 16 4 D4 2, 20 2 D4 2, 22 2 D4 2, 24 2 D4 2, 26 2 F4 4, 28 1 E4 3, 29 1 D4 2, 30 1 C4 1, 31 1 D4 2, 32 4 E4 3, 36 4 G4 4, 40 4 G4 4, 44 1 A4 5, 45 1 G4 4, 46 1 F4 3, 47 1 E4 2, 48 4 F4 3, 52 1 F4 4, 53 1 E4 3, 54 1 D4 2, 55 1 C4 1, 56 2 D4 2, 58 2 G4 5, 60 2 E4 3, 62 2 D4 2, 64 4 C4 1',
      a: '0 4 G5, 4 4 C, 8 4 C, 12 4 C, 16 4 G7, 20 4 G7, 24 4 G7, 28 4 G7, 32 4 C, 36 4 C, 40 4 C, 44 4 C, 48 4 F, 52 4 F, 56 4 G7, 60 4 C, 64 4 C' },
    { no: 10, id: 'iyi-ki-dogdun', ad: "İyi ki Doğdun", olcu: 3, son: 27, bpm: [66, 68, 84], cumle: [[2,5],[5,8],[8,14],[14,20],[20,27]],
      n: '2 0.5 G3 4L, 2.5 0.5 G3 4L, 3 1 A3 3L, 4 1 G3 4L, 5 1 C4 1, 6 2 B3 2L, 8 0.5 G3 4L, 8.5 0.5 G3 4L, 9 1 A3 3L, 10 1 G3 4L, 11 1 D4 2, 12 2 C4 1, 14 0.5 G3 4L, 14.5 0.5 G3 4L, 15 1 G4 5, 16 1 E4 3, 17 1 C4 1, 18 1 B3 2L, 19 1 A3 3L, 20 0.5 F4 4, 20.5 0.5 F4 4, 21 1 E4 3, 22 1 C4 1, 23 1 D4 2, 24 3 C4 1',
      a: '0 3 G5, 3 3 C, 6 3 G7, 9 3 G7, 12 3 C, 15 3 C, 18 3 F, 21 3 G7, 24 3 C' },
  ];
  const S = MV.SARKI = [null];
  for (const s of H) {
    s.notalar = s.n.split(', ').map((t, i) => { const [b, d, key, p] = t.split(' '); return { i, b: +b, d: +d, key, el: /L/.test(p) ? 'sol' : 'sag', parmak: parseInt(p) }; });
    s.akorlar = s.a.split(', ').map(t => { const [b, d, ad] = t.split(' '); return { b: +b, d: +d, ad }; });
    s.tuslar = [...new Set(s.notalar.map(n => n.key))]; delete s.n; delete s.a; S.push(s);
  }
  /* tuşlar: Fa3..La4. x: beyaz tuş birimi, klavye ortası 0 */
  const AD = { C: 'DO', D: 'RE', E: 'Mİ', F: 'FA', G: 'SOL', A: 'LA', B: 'Sİ' };
  const RENK = { C: '#f2384a', D: '#ff8a1e', E: '#ffcf1f', F: '#2fc46a', G: '#22b4f2', A: '#5b6cf5', B: '#b552ee' };
  const T = MV.TUS = {}; MV.BEYAZ = []; MV.SIYAH = []; MV.NOTA_AD = AD; MV.NOTA_RENK = RENK;
  const kok = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  let bi = 0; for (let m = 53; m <= 69; m++) {
    const y = ((m % 12) + 12) % 12, h = 'CCDDEFFGGAAB'[y], siyah = [1, 3, 6, 8, 10].includes(y), o = Math.floor(m / 12) - 1, key = h + (siyah ? '#' : '') + o;
    const k = T[key] = { key, midi: m, harf: h, siyah, ad: siyah ? '' : AD[h], renk: RENK[h], basamak: (o - 4) * 7 + 'CDEFGAB'.indexOf(h) }; // basamak: portede Do4 = 0
    if (siyah) { k.x = bi - 5 + (y === 1 || y === 6 ? -.07 : y === 3 || y === 10 ? .07 : 0); MV.SIYAH.push(k); } else { k.x = bi - 4.5; k.sira = bi++; MV.BEYAZ.push(k); }
  }
  MV.midi = k => T[k] ? T[k].midi : (parseInt(k.slice(-1)) + 1) * 12 + kok[k[0]] + (k[1] === '#' ? 1 : 0);
})();
