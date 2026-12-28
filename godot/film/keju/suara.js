// Suara khusus film "Keju Curian". Nama yang diawali "musik" masuk jalur musik.
export default ({ nada, desis }) => {
  const N = { C3: 130.8, D3: 146.8, E3: 164.8, F3: 174.6, G3: 196, A3: 220, Bb3: 233.1, B3: 246.9, C4: 261.6, D4: 293.7, E4: 329.6, F4: 349.2, Fs4: 370, G4: 392, A4: 440, Bb4: 466.2, B4: 493.9, C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5, G5: 784, A5: 880 };
  const lagu = (c, k, t, d, ketuk, melodi, atur) => {
    for (let i = 0; i * ketuk < d - 0.05; i++) {
      const x = melodi[i % melodi.length];
      atur(t + i * ketuk, x ? N[x] : 0, i);
    }
  };
  return {
    // santai: waltz pelan 3 ketuk
    musikPagi: (c, k, t, d) => lagu(c, k, t, d, 0.34,
      ['E5', 0, 'G5', 'E5', 'D5', 'C5', 'D5', 0, 'F5', 'D5', 'C5', 'B4', 'C5', 'E5', 'G5', 'A5', 'G5', 'E5', 'F5', 'D5', 'B4', 'C5', 0, 0],
      (w, f, i) => {
        if (f) nada(c, k, { f, t: w, d: 0.42, vol: 0.09, serang: 0.03, getar: 4 });
        const akor = [['C3', 'E4', 'G4'], ['D3', 'F4', 'A4'], ['C3', 'E4', 'G4'], ['G3', 'F4', 'B4']][Math.floor(i / 6) % 4];
        if (i % 3 === 0) nada(c, k, { f: N[akor[0]], t: w, d: 0.5, jenis: 'triangle', vol: 0.18 });
        else akor.slice(1).forEach((a) => nada(c, k, { f: N[a], t: w, d: 0.14, jenis: 'triangle', vol: 0.035 }));
      }),
    // usil: petikan mengendap
    musikUsil: (c, k, t, d) => lagu(c, k, t, d, 0.27,
      ['D4', 0, 'F4', 0, 'A4', 'Bb4', 'A4', 0, 'D4', 0, 'F4', 'G4', 'Fs4', 0, 0, 0],
      (w, f, i) => {
        if (f) nada(c, k, { f, t: w, d: 0.13, jenis: 'triangle', vol: 0.2 });
        if (i % 4 === 0) nada(c, k, { f: i % 8 ? N.A3 / 2 : N.D3, t: w, d: 0.2, vol: 0.28 });
        if (i % 4 === 2) desis(c, k, { t: w, d: 0.03, f: 6000, vol: 0.08, jenis: 'highpass' });
      }),
    // heboh: cepat, ada drum, makin lama makin tinggi
    musikHeboh: (c, k, t, d) => lagu(c, k, t, d, 0.115,
      ['A4', 'C5', 'E5', 'A5', 'G5', 'E5', 'C5', 'E5', 'F5', 'D5', 'A4', 'D5', 'E5', 'B4', 'G4', 'B4'],
      (w, f, i) => {
        const naik = 2 ** (Math.floor(i / 32) / 12);
        nada(c, k, { f: f * naik, t: w, d: 0.1, jenis: 'square', vol: 0.055, saring: 3200 });
        if (i % 2 === 0) nada(c, k, { f: [N.A3, N.E3, N.F3, N.G3][Math.floor(i / 8) % 4] / 2 * naik, t: w, d: 0.14, jenis: 'sawtooth', vol: 0.14, saring: 600 });
        if (i % 4 === 0) nada(c, k, { f: 150, f2: 45, t: w, d: 0.14, vol: 0.5 });
        if (i % 4 === 2) desis(c, k, { t: w, d: 0.09, f: 1800, vol: 0.28, q: 0.7 });
        desis(c, k, { t: w, d: 0.025, f: 8000, vol: 0.06, jenis: 'highpass' });
      }),
    // kalah: trombon "wah wah" lalu ditutup nada kecil
    musikKalah: (c, k, t) => {
      [['D4', 0, 0.45], ['C4', 0.55, 0.45], ['B3', 1.1, 0.45], ['Bb3', 1.65, 1.5]].forEach(([x, w, p]) =>
        nada(c, k, { f: N[x], f2: N[x] * 0.97, t: t + w, d: p, jenis: 'sawtooth', vol: 0.16, serang: 0.08, saring: 900, getar: p > 1 ? 9 : 3 }));
      ['C5', 'E5', 'G5'].forEach((x, i) => nada(c, k, { f: N[x], t: t + 3.6 + i * 0.13, d: 0.2, jenis: 'triangle', vol: 0.16 }));
      nada(c, k, { f: N.C3, t: t + 3.99, d: 0.5, vol: 0.3 });
    },
    // suara alien Poponuis
    alienKaget: (c, k, t) => nada(c, k, { f: 260, f2: 720, t, d: 0.4, jenis: 'square', vol: 0.11, getar: 90, lajuGetar: 22, saring: 1800 }),
    alienKesal: (c, k, t) => [0, 0.2, 0.4].forEach((w, i) => nada(c, k, { f: 330 - i * 40, f2: 180 - i * 20, t: t + w, d: 0.17, jenis: 'sawtooth', vol: 0.14, getar: 50, lajuGetar: 28, saring: 1200 })),
  };
};
