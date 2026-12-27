// Ruang tamu. Lubang tikus di x = lubangX (dinding belakang).
import * as THREE from 'three';
import { tekstur, bahan, polos, benda, balok, silinder, bola, ruangan, jendela, lubangTikus } from './umum.js';

export function ruangTamu(scene, { lubangX = 3.2, waktu = 'siang' } = {}) {
  const lantai = tekstur((g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = ['#b9824f', '#c48d59', '#ad7846', '#c08a55'][i % 4]; g.fillRect(0, i * 64, 512, 64);
      g.fillStyle = 'rgba(60,30,10,0.35)'; g.fillRect(0, i * 64, 512, 3); g.fillRect((i * 197) % 512, i * 64, 3, 64);
    }
  }, 6, 4);
  const dinding = tekstur((g) => {
    g.fillStyle = '#8fb8b0'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#9cc4bc';
    for (let x = 0; x < 512; x += 128) g.fillRect(x, 0, 52, 512);
  }, 10, 1);
  const r = ruangan(scene, { waktu, lantai, dinding });
  jendela(r, -0.6, 3.2, { tirai: 0xc85c4c });
  lubangTikus(r, lubangX);

  // lukisan keju
  balok(r, bahan(0x6b4226), [1.25, 1.0, 0.1], [2.45, 2.95, -2.45], 0.04);
  balok(r, bahan(0xf3ead8), [1.0, 0.75, 0.04], [2.45, 2.95, -2.39], 0.01);
  benda(r, new THREE.CircleGeometry(0.28, 3), polos(0xf2bd2e), 2.45, 2.93, -2.36).rotation.z = 0.2;

  // karpet
  for (const [rr, warna, y] of [[2.4, 0xd9745f, -0.008], [1.95, 0xf0c9a0, -0.006], [1.7, 0xd9745f, -0.004]]) {
    const k = benda(r, new THREE.CircleGeometry(rr, 64), bahan(warna), -0.3, y, 0.2);
    k.rotation.x = -Math.PI / 2; k.scale.set(1.3, 0.7, 1); k.castShadow = false;
  }

  // sofa empuk
  const sofa = bahan(0x5b6fa8), bantal = bahan(0x6c82bd);
  balok(r, sofa, [2.5, 0.42, 1.0], [-4.3, 0.36, -1.85], 0.14);
  balok(r, sofa, [2.5, 1.15, 0.36], [-4.3, 0.98, -2.22], 0.17);
  for (const s of [-1, 1]) {
    balok(r, sofa, [0.36, 0.8, 1.05], [-4.3 + s * 1.3, 0.55, -1.84], 0.17);
    balok(r, bantal, [1.08, 0.24, 0.82], [-4.3 + s * 0.55, 0.66, -1.76], 0.11);
    silinder(r, bahan(0x4a3020), 0.06, 0.04, 0.16, [-4.3 + s * 1.3, 0.08, -1.45]);
  }
  balok(r, bahan(0xf2bd2e), [0.55, 0.5, 0.18], [-4.85, 1.0, -1.95], 0.09).rotation.z = 0.2;

  // rak buku
  const kayu = bahan(0x8a5a36);
  for (const s of [-1, 1]) balok(r, kayu, [0.09, 2.3, 0.5], [-2.75 + s * 0.5, 1.15, -2.22], 0.02);
  for (const y of [0.12, 0.85, 1.58, 2.28]) balok(r, kayu, [1.1, 0.08, 0.5], [-2.75, y, -2.22], 0.02);
  const warnaBuku = [0xc85c4c, 0x3f8f7a, 0xf2bd2e, 0x5b6fa8, 0xe8dcc0];
  [0.16, 0.89, 1.62].forEach((y, t) => {
    let x = -3.17;
    for (let i = 0; i < 6 - (t % 2); i++) {
      const lebar = 0.09 + ((i + t) % 3) * 0.02, tinggi = 0.44 + ((i * 3 + t) % 4) * 0.045;
      balok(r, bahan(warnaBuku[(i + t * 2) % 5]), [lebar, tinggi, 0.34], [x + lebar / 2, y + tinggi / 2, -2.2], 0.015);
      x += lebar + 0.012;
    }
  });
  const pot = bahan(0xc0643f), daun = bahan(0x4f9a57);
  silinder(r, pot, 0.14, 0.1, 0.22, [-2.55, 2.43, -2.2]);
  for (const [x, y] of [[-0.1, 0.02], [0.1, 0.03], [0, 0.12]]) bola(r, daun, 0.12, [-2.55 + x, 2.62 + y, -2.2]);

  // lampu berdiri
  silinder(r, bahan(0x333333), 0.26, 0.3, 0.08, [4.7, 0.04, -2.0]);
  silinder(r, bahan(0x333333), 0.04, 0.04, 2.2, [4.7, 1.15, -2.0], 12);
  benda(r, new THREE.CylinderGeometry(0.28, 0.52, 0.55, 32, 1, true), bahan(0xf4d58a, { side: THREE.DoubleSide, emissive: waktu === 'malam' ? 0xc89a30 : 0x6b5420 }), 4.7, 2.38, -2.0);
  if (waktu === 'malam') { const l = new THREE.PointLight(0xffc46b, 9, 6); l.position.set(4.7, 2.2, -1.5); r.add(l); }
  return r;
}
