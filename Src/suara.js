// Musik dan efek suara komedi, dibuat dengan kode (WebAudio).
// Bisa diganti rekaman asli lewat render/unduhan.json.

function acak(benih = 7) { let a = benih; return () => { a = (a * 16807) % 2147483647; return a / 2147483647 * 2 - 1; }; }

function nada(ctx, keluar, { f, f2 = f, t, d, jenis = 'sine', vol = 0.2, serang = 0.005, getar = 0, lajuGetar = 6, saring }) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = jenis;
  o.frequency.setValueAtTime(f, t);
  if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  if (getar) {
    const l = ctx.createOscillator(), lg = ctx.createGain();
    l.frequency.value = lajuGetar; lg.gain.value = getar;
    l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + d);
  }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + serang);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  let ujung = o;
  if (saring) { const s = ctx.createBiquadFilter(); s.type = 'lowpass'; s.frequency.value = saring; o.connect(s); ujung = s; }
  ujung.connect(g).connect(keluar);
  o.start(t); o.stop(t + d + 0.02);
}

function desis(ctx, keluar, { t, d, f, f2 = f, vol = 0.3, q = 1, jenis = 'bandpass', benih = 7 }) {
  const n = Math.ceil(ctx.sampleRate * d), buf = ctx.createBuffer(1, n, ctx.sampleRate), data = buf.getChannelData(0), r = acak(benih);
  for (let i = 0; i < n; i++) data[i] = r();
  const s = ctx.createBufferSource(), saring = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = buf; saring.type = jenis; saring.Q.value = q;
  saring.frequency.setValueAtTime(f, t); saring.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(saring).connect(g).connect(keluar); s.start(t);
}

const EFEK = {
  tik: (c, k, t) => { nada(c, k, { f: 720, f2: 430, t, d: 0.09, jenis: 'triangle', vol: 0.25 }); desis(c, k, { t, d: 0.03, f: 3000, vol: 0.12 }); },
  pop: (c, k, t) => nada(c, k, { f: 260, f2: 1200, t, d: 0.09, vol: 0.4 }),
  ding: (c, k, t) => [1319, 1760, 2637, 3520].forEach((f, i) => nada(c, k, { f, t: t + i * 0.06, d: 0.9, vol: 0.11 })),
  boing: (c, k, t) => { nada(c, k, { f: 150, f2: 420, t, d: 0.7, jenis: 'triangle', vol: 0.3, getar: 110, lajuGetar: 17 }); nada(c, k, { f: 300, f2: 840, t, d: 0.5, vol: 0.08, getar: 160, lajuGetar: 17 }); },
  kaget: (c, k, t) => [523, 740, 1047, 1480].forEach((f) => nada(c, k, { f, f2: f * 1.06, t, d: 0.45, jenis: 'sawtooth', vol: 0.07, saring: 4200 })),
  syut: (c, k, t) => { desis(c, k, { t, d: 0.4, f: 350, f2: 4500, vol: 0.55, q: 3 }); nada(c, k, { f: 300, f2: 1500, t, d: 0.3, vol: 0.06 }); },
  siulJatuh: (c, k, t, d = 1) => nada(c, k, { f: 1700, f2: 320, t, d, vol: 0.18, serang: 0.05, getar: 18, lajuGetar: 9 }),
  gedebuk: (c, k, t) => { nada(c, k, { f: 120, f2: 40, t, d: 0.3, vol: 0.85 }); desis(c, k, { t, d: 0.16, f: 700, f2: 120, vol: 0.6, jenis: 'lowpass' }); },
  plak: (c, k, t) => { desis(c, k, { t, d: 0.09, f: 2600, f2: 1400, vol: 1, q: 0.8 }); nada(c, k, { f: 340, f2: 110, t, d: 0.07, vol: 0.4 }); },
  gubrak: (c, k, t) => { EFEK.gedebuk(c, k, t); desis(c, k, { t, d: 0.6, f: 1100, f2: 100, vol: 0.7, q: 0.6, benih: 11 }); [210, 317, 463, 691].forEach((f, i) => nada(c, k, { f, t: t + i * 0.015, d: 0.35, jenis: 'square', vol: 0.05, saring: 2500 })); },
  pecah: (c, k, t) => { desis(c, k, { t, d: 0.35, f: 5000, f2: 3000, vol: 0.8, jenis: 'highpass' }); const r = acak(23); for (let i = 0; i < 18; i++) nada(c, k, { f: 2200 + Math.abs(r()) * 4200, t: t + i * i * 0.0016, d: 0.08 + Math.abs(r()) * 0.2, vol: 0.07 }); },
  bintang: (c, k, t) => { for (let i = 0; i < 12; i++) nada(c, k, { f: [1568, 2093, 2637][i % 3], t: t + i * 0.1, d: 0.22, vol: 0.08, getar: 30, lajuGetar: 14 }); },
  cicit: (c, k, t) => { for (let i = 0; i < 4; i++) nada(c, k, { f: 2100, f2: 3100, t: t + i * 0.14, d: 0.1, jenis: 'triangle', vol: 0.14, getar: 200, lajuGetar: 40 }); },
  meong: (c, k, t) => { nada(c, k, { f: 520, f2: 820, t, d: 0.28, jenis: 'sawtooth', vol: 0.16, serang: 0.08, saring: 1900, getar: 14 }); nada(c, k, { f: 820, f2: 390, t: t + 0.24, d: 0.5, jenis: 'sawtooth', vol: 0.16, serang: 0.04, saring: 1500, getar: 18 }); },
  hmm: (c, k, t) => { nada(c, k, { f: 170, f2: 150, t, d: 0.25, jenis: 'sawtooth', vol: 0.16, serang: 0.05, saring: 500 }); nada(c, k, { f: 160, f2: 250, t: t + 0.3, d: 0.35, jenis: 'sawtooth', vol: 0.16, serang: 0.05, saring: 600 }); },
  langkah: (c, k, t, d = 1) => { for (let i = 0; i * 0.13 < d; i++) desis(c, k, { t: t + i * 0.13, d: 0.05, f: i % 2 ? 900 : 700, vol: 0.3, benih: 3 + i }); },
  gagal: (c, k, t) => [233, 220, 208, 165].forEach((f, i) => nada(c, k, { f, f2: i === 3 ? 120 : f, t: t + i * 0.28, d: i === 3 ? 0.8 : 0.26, jenis: 'sawtooth', vol: 0.14, serang: 0.05, saring: 1100, getar: i === 3 ? 8 : 0 })),
  musikSantai: (c, k, t, d = 4) => { const n = [523, 659, 784, 659, 587, 698, 880, 698]; for (let i = 0; i * 0.3 < d; i++) { nada(c, k, { f: n[i % n.length], t: t + i * 0.3, d: 0.26, jenis: 'triangle', vol: 0.09 }); if (i % 2 === 0) nada(c, k, { f: i % 8 < 4 ? 131 : 147, t: t + i * 0.3, d: 0.4, vol: 0.2 }); } },
  musikNgendap: (c, k, t, d = 4) => { const n = [147, 175, 196, 208, 196, 175]; for (let i = 0; i * 0.36 < d; i++) { nada(c, k, { f: n[i % n.length], t: t + i * 0.36, d: 0.2, jenis: 'triangle', vol: 0.22 }); nada(c, k, { f: n[i % n.length] * 4, t: t + i * 0.36, d: 0.05, vol: 0.03 }); } },
  musikKejar: (c, k, t, d = 2) => { const n = [392, 494, 587, 659, 698, 659, 587, 494]; for (let i = 0; i * 0.11 < d; i++) { nada(c, k, { f: n[i % n.length], t: t + i * 0.11, d: 0.1, jenis: 'square', vol: 0.07, saring: 3000 }); if (i % 2 === 0) nada(c, k, { f: i % 4 ? 147 : 98, t: t + i * 0.11, d: 0.12, jenis: 'triangle', vol: 0.22 }); else desis(c, k, { t: t + i * 0.11, d: 0.04, f: 7000, vol: 0.12, jenis: 'highpass' }); } },
};

export const NAMA_SUARA = Object.keys(EFEK);

export function bunyi(ctx, keluar, nama, t, durasi, rekaman) {
  if (!EFEK[nama] && !rekaman) throw new Error(`Suara "${nama}" tidak ada`);
  if (!rekaman) return EFEK[nama](ctx, keluar, t, durasi);
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = rekaman; s.connect(g).connect(keluar); s.start(t);
  if (durasi) { s.loop = rekaman.duration < durasi; g.gain.setValueAtTime(1, t + Math.max(0, durasi - 0.2)); g.gain.linearRampToValueAtTime(0, t + durasi); s.stop(t + durasi); }
}

// Campuran akhir untuk video: gema ringan, volume seimbang, musik mengecil saat ada efek.
export function campur(ctx, daftar, rekaman = {}) {
  const tekan = ctx.createDynamicsCompressor();
  tekan.threshold.value = -16; tekan.ratio.value = 4;
  tekan.connect(ctx.destination);
  const gema = ctx.createConvolver(), basah = ctx.createGain();
  const n = Math.ceil(ctx.sampleRate * 0.7), ir = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const r = acak(31 + c), d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = r() * (1 - i / n) ** 3; }
  gema.buffer = ir; basah.gain.value = 0.18; gema.connect(basah).connect(tekan);
  const efek = ctx.createGain(); efek.connect(tekan); efek.connect(gema);
  const musik = ctx.createGain(); musik.connect(tekan);
  const urut = [...daftar].sort((a, b) => a.t - b.t);
  let bebas = 0;
  for (const s of urut) {
    const iniMusik = s.nama.startsWith('musik');
    bunyi(ctx, iniMusik ? musik : efek, s.nama, s.t, s.durasi, rekaman[s.nama]);
    if (!iniMusik && s.t >= bebas) {
      musik.gain.setValueAtTime(1, s.t);
      musik.gain.linearRampToValueAtTime(0.4, s.t + 0.05);
      musik.gain.setValueAtTime(0.4, s.t + 0.4);
      musik.gain.linearRampToValueAtTime(1, s.t + 0.6);
      bebas = s.t + 0.65;
    }
  }
}
