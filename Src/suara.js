// Musik dan efek suara komedi, dibuat dengan kode (WebAudio)
function nada(ctx, keluar, { f, f2 = f, t, d, jenis = 'sine', vol = 0.2, serang = 0.005 }) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = jenis;
  o.frequency.setValueAtTime(f, t);
  if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + serang);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(keluar);
  o.start(t); o.stop(t + d + 0.02);
}

function desis(ctx, keluar, { t, d, f, f2 = f, vol = 0.3, q = 1 }) {
  const n = Math.ceil(ctx.sampleRate * d), buf = ctx.createBuffer(1, n, ctx.sampleRate), data = buf.getChannelData(0);
  let acak = 7;
  for (let i = 0; i < n; i++) { acak = (acak * 16807) % 2147483647; data[i] = (acak / 2147483647) * 2 - 1; }
  const s = ctx.createBufferSource(), saring = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = buf; saring.type = 'bandpass'; saring.Q.value = q;
  saring.frequency.setValueAtTime(f, t); saring.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(saring).connect(g).connect(keluar); s.start(t);
}

const EFEK = {
  tik: (c, k, t) => nada(c, k, { f: 620, f2: 480, t, d: 0.11, jenis: 'triangle', vol: 0.22 }),
  ding: (c, k, t) => [1319, 1760, 2637].forEach((f, i) => nada(c, k, { f, t: t + i * 0.07, d: 0.6, vol: 0.14 })),
  boing: (c, k, t) => { nada(c, k, { f: 130, f2: 620, t, d: 0.18, jenis: 'square', vol: 0.12 }); nada(c, k, { f: 620, f2: 260, t: t + 0.18, d: 0.35, jenis: 'square', vol: 0.09 }); },
  kaget: (c, k, t) => [523, 740, 1047, 1480].forEach((f) => nada(c, k, { f, t, d: 0.4, jenis: 'sawtooth', vol: 0.07 })),
  syut: (c, k, t) => desis(c, k, { t, d: 0.45, f: 300, f2: 4000, vol: 0.5, q: 2 }),
  gubrak: (c, k, t) => { desis(c, k, { t, d: 0.5, f: 900, f2: 90, vol: 0.9, q: 0.6 }); nada(c, k, { f: 140, f2: 38, t, d: 0.45, vol: 0.6 }); [210, 317, 463].forEach((f) => nada(c, k, { f, t, d: 0.3, jenis: 'square', vol: 0.06 })); },
  bintang: (c, k, t) => { for (let i = 0; i < 9; i++) nada(c, k, { f: 1600 + (i % 3) * 420, t: t + i * 0.11, d: 0.12, vol: 0.09 }); },
  cicit: (c, k, t) => { for (let i = 0; i < 5; i++) nada(c, k, { f: 1900, f2: 2700, t: t + i * 0.13, d: 0.09, jenis: 'triangle', vol: 0.16 }); },
  gagal: (c, k, t) => [233, 220, 208, 165].forEach((f, i) => nada(c, k, { f, f2: i === 3 ? 120 : f, t: t + i * 0.22, d: i === 3 ? 0.6 : 0.2, jenis: 'sawtooth', vol: 0.11, serang: 0.04 })),
  musikNgendap: (c, k, t, d = 4) => { const n = [147, 175, 196, 208, 196, 175]; for (let i = 0; i * 0.36 < d; i++) nada(c, k, { f: n[i % n.length], t: t + i * 0.36, d: 0.22, jenis: 'triangle', vol: 0.18 }); },
  musikKejar: (c, k, t, d = 2) => { const n = [392, 494, 587, 659, 698, 659, 587, 494]; for (let i = 0; i * 0.11 < d; i++) { nada(c, k, { f: n[i % n.length], t: t + i * 0.11, d: 0.1, jenis: 'square', vol: 0.07 }); if (i % 2 === 0) nada(c, k, { f: i % 4 ? 147 : 98, t: t + i * 0.11, d: 0.12, jenis: 'triangle', vol: 0.2 }); } }
};

export function bunyi(ctx, keluar, nama, t, durasi) {
  if (!EFEK[nama]) throw new Error(`Suara "${nama}" tidak ada`);
  EFEK[nama](ctx, keluar, t, durasi);
}
