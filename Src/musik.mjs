// Musik film dengan alat musik sungguhan: kode menulis not (MIDI), lalu dibunyikan
// FluidSynth dengan SoundFont FluidR3_GM (lisensi MIT).
// Di adegan:  p.musik("kejar", 8.0)        -> suasana, lama (detik)
//             p.musik("kejar", 8.0, 1)     -> variasi lain (nada dasar berbeda)
// Suasana bawaan: santai mengendap kejar kalah menang
// Suasana khusus satu film: godot/film/<film>/musik.mjs
//   export default ({ main, drum, akor, lagu, n }) => ({ sedih: (s, durasi, geser) => { ... } });

const N = { C: 0, Cs: 1, D: 2, Eb: 3, E: 4, F: 5, Fs: 6, G: 7, Gs: 8, A: 9, Bb: 10, B: 11 };
export const n = (x) => (typeof x === 'number' ? x : N[x.slice(0, -1)] + 12 * (Number(x.slice(-1)) + 1));
const KUNCI = { C: 'C E G', Dm: 'D F A', G: 'G B D', Am: 'A C E', F: 'F A C', E: 'E Gs B', Bb: 'Bb D F', A: 'A Cs E' };
export const akor = (nama, oktaf) => {
  const k = KUNCI[nama].split(' '), dasar = n(k[0] + oktaf);
  return [dasar, ...k.slice(1).map((x) => dasar + ((N[x] - N[k[0]] + 12) % 12))];
};

// saluran: [nomor, alat (General MIDI), keras, kiri-kanan, gema]   saluran 9 = drum
const SALURAN = [[0, 0, 100, 50, 55], [1, 73, 95, 80, 70], [2, 45, 112, 42, 55], [3, 71, 100, 82, 60], [4, 32, 112, 64, 25],
  [5, 56, 94, 76, 50], [6, 57, 108, 54, 55], [7, 13, 96, 90, 45], [8, 48, 84, 60, 85], [9, 0, 104, 64, 30],
  [10, 58, 105, 58, 35], [11, 9, 82, 96, 70], [12, 47, 105, 64, 70], [13, 60, 88, 38, 70]];

export function buatMidi(daftar, khusus) {
  const ev = [];
  let acak = 5, batas = Infinity;
  const r = () => (acak = (acak * 16807) % 2147483647) / 2147483647;
  const tik = (d) => Math.max(0, Math.round(d * 960));
  const atur = (t, ch, cc, v) => ev.push([tik(t), 0, [0xb0 | ch, cc, v]]);
  // Satu not. Waktu dan keras sedikit tidak persis, seperti pemain sungguhan.
  const main = (t, ch, not, lama, keras = 90) => {
    if (t >= batas - 0.01) return;
    const mulai = Math.max(0, t + (r() - 0.5) * 0.012), v = Math.max(1, Math.min(127, Math.round(keras + (r() - 0.5) * 12)));
    ev.push([tik(mulai), 2, [0x90 | ch, n(not), v]], [tik(Math.min(mulai + lama, batas + 0.15)), 1, [0x80 | ch, n(not), 0]]);
  };
  const drum = (t, not, keras) => main(t, 9, not, 0.08, keras);
  // "C5 - - E5 . G5": satu kata satu ketukan, "-" memanjangkan, "." diam
  const lagu = (s, k, teks, ch, keras, geser = 0, panjang = 0.92) => {
    const l = teks.split(' ').filter(Boolean);
    for (let i = 0; i < l.length;) {
      if (l[i] === '-' || l[i] === '.') { i++; continue; }
      let j = i + 1;
      while (l[j] === '-') j++;
      main(s + i * k, ch, n(l[i]) + geser, (j - i) * k * panjang, keras);
      i = j;
    }
  };

  const SUASANA = {
    // waltz: piano dan seruling, lalu biola gesek dan lonceng
    santai(s, durasi, geser) {
      const k = 0.27, urutan = ['C', 'C', 'Dm', 'C', 'C', 'G', 'Dm', 'C'];
      const m1 = 'E5 - - G5 - E5 D5 - - C5 - . F5 - - A5 - F5 E5 - - - - .';
      const m2 = 'G5 - - E5 - C6 B5 - A5 G5 - . A5 - G5 F5 - D5 C5 - - - - .';
      for (let p = 0; p * 48 * k < durasi; p++) {
        const t0 = s + p * 48 * k;
        lagu(t0, k, m1, 1, 84, geser); lagu(t0 + 24 * k, k, m2, 1, 94, geser); lagu(t0 + 24 * k, k, m2, 11, 52, geser);
        urutan.forEach((c, b) => {
          const t = t0 + b * 6 * k;
          main(t, 4, akor(c, 2)[(b % 2) * 2] + geser, 2.5 * k, 80);
          for (const j of [2, 4]) for (const x of akor(c, 4)) main(t + j * k, 0, x + geser, 0.9 * k, 50);
          if (b >= 4 || p) for (const x of akor(c, 3)) main(t, 8, x + 12 + geser, 5.9 * k, 44 + b * 3);
        });
      }
    },
    // jinjit: petikan senar, klarinet, tuba, ketukan kayu
    mengendap(s, durasi, geser) {
      const k = 0.21, petik = 'D4 . F4 . A4 . Bb4 A4 . . D4 . F4 G4 Gs4 . C4 . E4 . G4 . A4 G4 . . Cs4 . E4 . A3 .';
      for (let p = 0; p * 32 * k < durasi; p++) {
        const t0 = s + p * 32 * k;
        lagu(t0, k, petik, 2, p % 2 ? 108 : 102, geser, 0.6);
        if (p % 2) lagu(t0, k, 'A4 - - - - - Bb4 - A4 - - . . . . . G4 - - - - - A4 - Cs5 - - . . . . .', 3, 72, geser);
        for (let i = 0; i < 32; i++) {
          const t = t0 + i * k;
          if (i % 4 === 0) main(t, 10, n(['D2', 'A1', 'D2', 'A1', 'C2', 'G1', 'A1', 'E2'][i / 4]) + geser, 0.16, 88);
          if (i % 4 === 2) drum(t, i % 8 === 2 ? 76 : 77, 48);
        }
      }
    },
    // kejar-kejaran: drum, bass, terompet, xilofon, horn
    kejar(s, durasi, geser) {
      const k = 0.107;
      const x1 = 'A4 C5 E5 A5 G5 E5 C5 E5 F5 D5 A4 D5 E5 B4 Gs4 B4'.split(' ');
      const x2 = 'A5 . A5 G5 E5 . C5 . D5 E5 F5 G5 A5 Gs5 E5 .'.split(' ');
      for (let bar = 0; bar * 16 * k < durasi; bar++) {
        const naik = geser + [0, 0, 1, 2][Math.floor(bar / 4) % 4], c = ['Am', 'Am', 'F', 'E'][bar % 4], t0 = s + bar * 16 * k;
        for (let i = 0; i < 16; i++) {
          const t = t0 + i * k + (i % 2 ? 0.012 : 0), not = (bar % 2 ? x2 : x1)[i];
          if (not !== '.') main(t, 7, n(not) + naik + 12, 0.09, 76);
          if (i % 2 === 0) {
            main(t, 4, akor(c, 2)[i % 8 < 4 ? 0 : 2] + naik + (i % 4 === 2 ? 12 : 0), 1.7 * k, 104);
            if (i % 4 === 2) for (const y of akor(c, 4)) main(t, 0, y + naik, k, 62);
          }
          if (i === 0 || i === 8) drum(t, 36, 116);
          if (i === 4 || i === 12) drum(t, 38, 104);
          drum(t, i % 4 !== 2 ? 42 : 46, i % 2 === 0 ? 64 : 40);
          if (bar >= 2 && [0, 3, 6, 10].includes(i)) {
            const a = akor(c, 4), pj = i === 10 ? 2 * k : k;
            main(t, 5, a[2] + naik, pj, 96); main(t, 5, a[1] + naik, pj, 80);
          }
        }
        if (bar >= 4) for (const y of akor(c, 3)) { main(t0, 13, y + naik, 15 * k, 70); main(t0, 8, y + 12 + naik, 15 * k, 58); }
        if (bar % 4 === 0) drum(t0, 49, 100);
        if (bar % 4 === 3) [50, 50, 47, 47, 45, 43].forEach((d, j) => drum(t0 + (10 + j) * k, d, 90 + j * 5));
      }
    },
    // gagal: trombon "wah-wah" (±3,5 detik)
    kalah(s, durasi, geser) {
      for (const [not, w, pj] of [['D3', 0, 0.5], ['Cs3', 0.62, 0.5], ['C3', 1.24, 0.5], ['B2', 1.86, 1.7]]) {
        main(s + w, 6, n(not) + geser, pj, 104); main(s + w, 10, n(not) - 12 + geser, pj, 70);
      }
      for (let i = 0; i < 30; i++) atur(s + 2.1 + i * 0.045, 6, 11, (i >> 1) % 2 ? 70 : 127);
      atur(s + 3.7, 6, 11, 127);
    },
    // berhasil: terompet dan lonceng (±2,5 detik)
    menang(s, durasi, geser) {
      const k = 0.14;
      lagu(s, k, 'C5 E5 G5 C6 - G5 C6 - - - - -', 5, 104, geser);
      lagu(s, k, 'E6 G6 C7 E7 - C7 E7 - - - - -', 11, 68, geser);
      for (const x of ['C4', 'E4', 'G4']) { main(s + 6 * k, 8, n(x) + geser, 1.2, 92); main(s + 6 * k, 13, n(x) + geser, 1.2, 80); }
      main(s + 6 * k, 4, n('C2') + geser, 1.0, 110); drum(s + 6 * k, 49, 105); drum(s + 6 * k, 36, 115);
      [43, 45, 47, 48].forEach((y, j) => main(s + 3 * k + j * 0.1, 12, y + geser, 0.1, 80 + j * 10));
    },
  };
  Object.assign(SUASANA, khusus?.({ main, drum, akor, lagu, atur, n }));

  for (const [ch, alat, keras, pan, gema] of SALURAN) {
    ev.push([0, 0, [0xc0 | ch, alat]]);
    atur(0, ch, 7, keras); atur(0, ch, 10, pan); atur(0, ch, 91, gema); atur(0, ch, 93, 12);
  }
  const urut = [...daftar].sort((a, b) => a.t - b.t);
  urut.forEach((m, i) => {
    const buat = SUASANA[m.nama];
    if (!buat) throw new Error(`Musik "${m.nama}" tidak ada. Pilihan: ${Object.keys(SUASANA).join(' ')}`);
    const durasi = m.durasi ?? 4;
    batas = Math.min(m.t + durasi, urut[i + 1]?.t ?? Infinity);   // musik berikutnya memotong yang lama
    buat(m.t, durasi, [0, 2, -2, 3][(m.variasi ?? 0) % 4]);
  });

  // berkas MIDI satu jalur, 480 tik per ketuk, tempo 120
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const isi = [];
  let lalu = 0;
  for (const [t, , data] of ev) {
    let d = t - lalu; lalu = t;
    const delta = [d & 127];
    while ((d >>= 7)) delta.unshift((d & 127) | 128);
    isi.push(...delta, ...data);
  }
  isi.push(0, 0xff, 0x2f, 0);
  const kepala = Buffer.from([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 1, 0xe0, 0x4d, 0x54, 0x72, 0x6b, 0, 0, 0, 0]);
  kepala.writeUInt32BE(isi.length, 18);
  return Buffer.concat([kepala, Buffer.from(isi)]);
}
