// Alat bersama untuk semua latar.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function tekstur(gambar, ulangX = 1, ulangY = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  gambar(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(ulangX, ulangY);
  return t;
}
export const bahan = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
export const polos = (color) => new THREE.MeshBasicMaterial({ color });

export function benda(induk, geo, mat, x, y, z) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; induk.add(m); return m;
}
// kotak bersudut tumpul
export const balok = (induk, mat, [w, h, d], [x, y, z], tumpul = 0.06) =>
  benda(induk, new RoundedBoxGeometry(w, h, d, 3, Math.min(tumpul, w / 2.05, h / 2.05, d / 2.05)), mat, x, y, z);
export const silinder = (induk, mat, atas, bawah, tinggi, [x, y, z], sisi = 24) =>
  benda(induk, new THREE.CylinderGeometry(atas, bawah, tinggi, sisi), mat, x, y, z);
export const bola = (induk, mat, r, [x, y, z]) => benda(induk, new THREE.SphereGeometry(r, 24, 16), mat, x, y, z);

const WAKTU = {
  siang: { langit: 0x9ed4f5, latar: 0xf3e9ef, hemi: [0xdfe8ff, 0x8a5a40, 1.75], utama: [0xffdcae, 2.4], tepi: [0x9fc4ff, 0.6] },
  sore: { langit: 0xf6a15b, latar: 0xf2c9a0, hemi: [0xffd9c0, 0x7a4a3a, 1.45], utama: [0xff9a55, 2.5], tepi: [0xb9a0ff, 0.6] },
  malam: { langit: 0x1d2a57, latar: 0x1d2440, hemi: [0x8ea2e0, 0x2a2238, 1.15], utama: [0xaebfff, 1.2], tepi: [0xffb35c, 0.9] },
};

// Lantai, dinding belakang (z = -2.5), dan cahaya sesuai waktu. Mengembalikan grup latar.
export function ruangan(scene, { waktu = 'siang', lantai, dinding, plin = 0xf3ead8 }) {
  const w = WAKTU[waktu];
  if (!w) throw new Error(`Waktu "${waktu}" tidak ada: siang, sore, malam`);
  const lampu = scene.userData.lampu;
  if (lampu) {
    lampu.hemi.color.set(w.hemi[0]); lampu.hemi.groundColor.set(w.hemi[1]); lampu.hemi.intensity = w.hemi[2];
    for (const k of ['utama', 'tepi']) { lampu[k].color.set(w[k][0]); lampu[k].intensity = w[k][1]; }
  }
  if (scene.background?.isColor) scene.background.set(w.latar);
  const r = new THREE.Group(); scene.add(r);
  r.userData = { waktu, langit: w.langit };
  const l = benda(r, new THREE.PlaneGeometry(30, 20), new THREE.MeshStandardMaterial({ map: lantai, roughness: 0.8 }), 0, -0.012, 3);
  l.rotation.x = -Math.PI / 2; l.castShadow = false;
  benda(r, new THREE.PlaneGeometry(30, 12), new THREE.MeshStandardMaterial({ map: dinding, roughness: 0.95 }), 0, 6, -2.5).castShadow = false;
  balok(r, bahan(plin), [30, 0.22, 0.09], [0, 0.11, -2.46], 0.03);
  return r;
}

export function jendela(r, x, y, { lebar = 2.3, tinggi = 1.9, tirai } = {}) {
  const bingkai = bahan(0xf6f0e2), malam = r.userData.waktu === 'malam';
  balok(r, bingkai, [lebar + 0.25, tinggi + 0.25, 0.08], [x, y, -2.47], 0.03);
  benda(r, new THREE.PlaneGeometry(lebar, tinggi), polos(r.userData.langit), x, y, -2.42);
  if (malam) {
    benda(r, new THREE.CircleGeometry(0.2, 32), polos(0xfff2c4), x + lebar * 0.27, y + tinggi * 0.22, -2.41);
    for (const [a, b] of [[-0.35, 0.28], [-0.15, 0.1], [-0.4, -0.2], [0.1, 0.33], [0.3, -0.1], [0.02, -0.3]])
      benda(r, new THREE.CircleGeometry(0.02, 8), polos(0xffffff), x + a * lebar, y + b * tinggi, -2.41);
  } else {
    const awan = polos(r.userData.waktu === 'sore' ? 0xffd9b0 : 0xffffff);
    for (const [a, b, s] of [[-0.55, 0.3, 0.16], [-0.38, 0.36, 0.21], [-0.22, 0.29, 0.15]]) benda(r, new THREE.CircleGeometry(s, 24), awan, x + a * lebar * 0.8, y + b * tinggi, -2.41);
  }
  balok(r, bingkai, [0.08, tinggi, 0.05], [x, y, -2.39], 0.02);
  balok(r, bingkai, [lebar, 0.08, 0.05], [x, y, -2.39], 0.02);
  balok(r, bingkai, [lebar + 0.4, 0.1, 0.24], [x, y - tinggi / 2 - 0.15, -2.38], 0.03);
  if (tirai !== undefined) {
    const kain = bahan(tirai);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) silinder(r, kain, 0.09, 0.12, tinggi + 0.5, [x + s * (lebar / 2 + 0.05 + i * 0.16), y - 0.05, -2.33], 12);
    silinder(r, bahan(0x6b4226), 0.035, 0.035, lebar + 1.3, [x, y + tinggi / 2 + 0.25, -2.3], 10).rotation.z = Math.PI / 2;
  }
}

export function lubangTikus(r, x, z = -2.41) {
  const s = new THREE.Shape();
  s.moveTo(-0.42, 0); s.lineTo(-0.42, 0.45); s.absarc(0, 0.45, 0.42, Math.PI, 0, true); s.lineTo(0.42, 0);
  benda(r, new THREE.ShapeGeometry(s), polos(0x140b08), x, 0, z);
  benda(r, new THREE.TorusGeometry(0.44, 0.055, 10, 32, Math.PI), bahan(0x7a4a2a), x, 0.45, z);
}
