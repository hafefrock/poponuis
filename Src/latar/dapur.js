// Dapur: lemari, kompor, kulkas, piring, panci gantung. Lubang tikus di x = lubangX.
import * as THREE from 'three';
import { tekstur, bahan, benda, balok, silinder, bola, ruangan, jendela, lubangTikus } from './umum.js';

export function dapur(scene, { lubangX = 3.2, waktu = 'siang' } = {}) {
  const lantai = tekstur((g) => {
    for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? '#e8e0d0' : '#5f9ea0'; g.fillRect(x * 128, y * 128, 128, 128); }
  }, 10, 7);
  const dinding = tekstur((g) => {
    g.fillStyle = '#f4ddb0'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#e6c78d'; g.lineWidth = 6;
    for (let i = 0; i <= 512; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  }, 12, 5);
  const r = ruangan(scene, { waktu, lantai, dinding, plin: 0xb5854f });
  jendela(r, -0.4, 3.0, { lebar: 1.9, tinggi: 1.4, tirai: 0xd9534f });
  lubangTikus(r, lubangX);

  const lemari = bahan(0x3f8f7a), pintu = bahan(0x4aa38c), meja = bahan(0xb5854f), besi = bahan(0xd8dde2, { metalness: 0.4, roughness: 0.4 }), gelap = bahan(0x2b2f36);
  const deret = (x0, x1) => {
    const n = Math.max(1, Math.round((x1 - x0) / 0.8)), l = (x1 - x0) / n;
    balok(r, lemari, [x1 - x0, 0.95, 0.75], [(x0 + x1) / 2, 0.52, -2.12], 0.04);
    balok(r, meja, [x1 - x0 + 0.1, 0.12, 0.88], [(x0 + x1) / 2, 1.06, -2.08], 0.04);
    for (let i = 0; i < n; i++) {
      balok(r, pintu, [l - 0.1, 0.74, 0.05], [x0 + l * (i + 0.5), 0.52, -1.73], 0.02);
      bola(r, besi, 0.045, [x0 + l * (i + 0.5) + l * 0.25, 0.64, -1.68]);
    }
  };
  deret(-2.8, 2.45);
  deret(3.95, 6.4);

  // kompor dan panci
  balok(r, gelap, [1.1, 0.06, 0.7], [1.5, 1.14, -2.08], 0.02);
  silinder(r, besi, 0.27, 0.25, 0.36, [1.5, 1.36, -2.05]);
  silinder(r, besi, 0.29, 0.29, 0.05, [1.5, 1.56, -2.05]);
  bola(r, gelap, 0.06, [1.5, 1.62, -2.05]);

  // kulkas
  const putih = bahan(0xeef2f4);
  balok(r, putih, [1.4, 3.0, 0.85], [-3.75, 1.52, -2.05], 0.16);
  balok(r, gelap, [1.3, 0.03, 0.02], [-3.75, 2.0, -1.61], 0.005);
  for (const y of [2.4, 1.45]) balok(r, besi, [0.08, 0.6, 0.08], [-3.22, y, -1.58], 0.035);
  for (const [x, y, warna] of [[-4.1, 2.55, 0xf2bd2e], [-3.85, 2.3, 0xc85c4c], [-4.05, 1.6, 0x5b6fa8]]) balok(r, bahan(warna), [0.18, 0.18, 0.04], [x, y, -1.61], 0.02);

  // rak piring (piring bisa dijatuhkan: r.userData.piring)
  balok(r, bahan(0x8a5a36), [1.95, 0.66, 0.05], [2.45, 2.8, -2.46], 0.02);
  balok(r, meja, [1.9, 0.08, 0.34], [2.45, 2.5, -2.3], 0.02);
  const porselen = bahan(0xffffff);   // benda tajam harus punya bahan sendiri, jangan dipakai bersama latar
  r.userData.piring = [0, 1, 2, 3].map((i) => {
    const p = new THREE.Group(); p.userData.tajam = true; p.position.set(1.8 + i * 0.44, 2.75, -2.3); r.add(p);
    silinder(p, porselen, 0.22, 0.22, 0.04, [0, 0, 0]).rotation.x = Math.PI / 2 - 0.15;
    benda(p, new THREE.TorusGeometry(0.15, 0.012, 8, 28), bahan(0x3f6fbf), 0, 0.004, 0.025).rotation.x = -0.15;
    return p;
  });

  // panci gantung
  silinder(r, gelap, 0.025, 0.025, 1.7, [-2.15, 3.0, -2.35], 8).rotation.z = Math.PI / 2;
  [[-2.75, 0.24], [-2.2, 0.19], [-1.72, 0.15]].forEach(([x, rr]) => {
    balok(r, gelap, [0.05, 0.35, 0.05], [x, 2.82, -2.32], 0.02);
    silinder(r, bahan(0xc77b4a, { metalness: 0.5, roughness: 0.4 }), rr, rr, 0.09, [x, 2.65 - rr, -2.3]).rotation.x = Math.PI / 2;
  });
  // mangkuk buah
  silinder(r, bahan(0xd9745f), 0.34, 0.2, 0.18, [-1.75, 1.21, -2.0]);
  for (const [x, w] of [[-0.16, 0xe84a3c], [0.14, 0xf2a62e], [0, 0x8cc04a]]) bola(r, bahan(w), 0.14, [-1.75 + x, 1.36, -2.0]);
  return r;
}
