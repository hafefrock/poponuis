// Kamar tidur: kasur, meja lampu, lemari, jam. Lubang tikus di x = lubangX.
// r.userData.kasur = posisi permukaan kasur [x, y, z]
import * as THREE from 'three';
import { tekstur, bahan, polos, benda, balok, silinder, bola, ruangan, jendela, lubangTikus } from './umum.js';

export function kamar(scene, { lubangX = 3.2, waktu = 'malam' } = {}) {
  const lantai = tekstur((g) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = ['#8d5f43', '#96684a', '#83573d'][i % 3]; g.fillRect(0, i * 64, 512, 64); g.fillStyle = 'rgba(40,20,10,0.35)'; g.fillRect(0, i * 64, 512, 3); }
  }, 6, 4);
  const dinding = tekstur((g) => {
    g.fillStyle = '#a99bd0'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#baaede';
    for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { g.beginPath(); g.arc(x * 128 + (y % 2) * 64 + 32, y * 128 + 64, 14, 0, 7); g.fill(); }
  }, 8, 3);
  const r = ruangan(scene, { waktu, lantai, dinding });
  jendela(r, 0.7, 3.2, { tirai: 0x4a5a9a });
  lubangTikus(r, lubangX);

  // kasur menempel dinding
  const kayu = bahan(0x8a5a36), sprei = bahan(0xf4f1ea), selimut = bahan(0xe07a5f);
  balok(r, kayu, [3.3, 0.35, 1.35], [-2.9, 0.3, -1.75], 0.06);
  balok(r, kayu, [0.2, 1.6, 1.4], [-4.6, 0.8, -1.75], 0.08);
  balok(r, kayu, [0.18, 0.85, 1.4], [-1.22, 0.45, -1.75], 0.07);
  balok(r, sprei, [3.15, 0.3, 1.25], [-2.9, 0.6, -1.75], 0.13);
  balok(r, selimut, [2.0, 0.2, 1.34], [-2.3, 0.77, -1.72], 0.09);
  balok(r, sprei, [0.3, 0.22, 1.36], [-3.3, 0.79, -1.72], 0.09);
  balok(r, bahan(0xffffff), [0.75, 0.28, 0.95], [-4.05, 0.86, -1.8], 0.13).rotation.z = -0.12;
  r.userData.kasur = [-2.6, 0.88, -1.6];

  // meja kecil dan lampu tidur
  balok(r, kayu, [0.8, 0.8, 0.6], [-0.55, 0.42, -2.15], 0.05);
  bola(r, bahan(0xd8dde2), 0.05, [-0.55, 0.55, -1.82]);
  silinder(r, bahan(0x3f8f7a), 0.08, 0.17, 0.35, [-0.55, 1.0, -2.15]);
  benda(r, new THREE.CylinderGeometry(0.2, 0.34, 0.34, 32, 1, true), bahan(0xf4d58a, { side: THREE.DoubleSide, emissive: waktu === 'malam' ? 0xc89a30 : 0x3a2e12 }), -0.55, 1.33, -2.15);
  if (waktu === 'malam') { const l = new THREE.PointLight(0xffc46b, 8, 6); l.position.set(-0.55, 1.4, -1.6); r.add(l); }

  // lemari pakaian
  balok(r, kayu, [1.6, 3.0, 0.7], [4.75, 1.52, -2.1], 0.08);
  for (const s of [-1, 1]) {
    balok(r, bahan(0x9c6a43), [0.68, 2.7, 0.05], [4.75 + s * 0.37, 1.55, -1.73], 0.02);
    bola(r, bahan(0xe0b35a), 0.055, [4.75 + s * 0.09, 1.5, -1.67]);
  }
  // jam dinding
  silinder(r, bahan(0x6b4226), 0.4, 0.4, 0.08, [2.55, 3.25, -2.45], 40).rotation.x = Math.PI / 2;
  benda(r, new THREE.CircleGeometry(0.33, 40), polos(0xf6f0e2), 2.55, 3.25, -2.4);
  balok(r, bahan(0x222222), [0.04, 0.24, 0.02], [2.55, 3.36, -2.38], 0.008);
  balok(r, bahan(0x222222), [0.18, 0.04, 0.02], [2.63, 3.25, -2.38], 0.008);

  for (const [rr, warna, y] of [[1.6, 0x4a5a9a, -0.008], [1.3, 0xbac4ee, -0.006]]) {
    const k = benda(r, new THREE.CircleGeometry(rr, 64), bahan(warna), 0.3, y, 0.3);
    k.rotation.x = -Math.PI / 2; k.scale.set(1.35, 0.7, 1); k.castShadow = false;
  }
  return r;
}
