// Latar tempat dan benda, dibuat dengan kode
import * as THREE from 'three';

function tekstur(gambar, ulangX = 1, ulangY = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  gambar(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(ulangX, ulangY);
  return t;
}
const bahan = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
function benda(induk, geo, mat, x, y, z) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; induk.add(m); return m;
}
const kotak = (w, h, d) => new THREE.BoxGeometry(w, h, d);

// Ruang tamu dengan lubang tikus di dinding belakang (z = -2.5)
export function ruangTamu(scene, { lubangX = 3.2 } = {}) {
  const r = new THREE.Group(); scene.add(r);
  const lantai = tekstur((g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = ['#b9824f', '#c48d59', '#ad7846', '#c08a55'][i % 4]; g.fillRect(0, i * 64, 512, 64);
      g.fillStyle = 'rgba(60,30,10,0.35)'; g.fillRect(0, i * 64, 512, 3); g.fillRect((i * 197) % 512, i * 64, 3, 64);
    }
  }, 6, 4);
  const l = benda(r, new THREE.PlaneGeometry(30, 20), new THREE.MeshStandardMaterial({ map: lantai, roughness: 0.8 }), 0, -0.012, 3);
  l.rotation.x = -Math.PI / 2; l.castShadow = false;
  const kertas = tekstur((g) => {
    g.fillStyle = '#8fb8b0'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#9cc4bc';
    for (let x = 0; x < 512; x += 128) g.fillRect(x, 0, 52, 512);
  }, 10, 1);
  const d = benda(r, new THREE.PlaneGeometry(30, 12), new THREE.MeshStandardMaterial({ map: kertas, roughness: 0.95 }), 0, 6, -2.5);
  d.castShadow = false;
  benda(r, kotak(30, 0.22, 0.08), bahan(0xf3ead8), 0, 0.11, -2.46);

  // jendela
  benda(r, kotak(2.5, 2.1, 0.08), bahan(0xf6f0e2), -0.6, 3.2, -2.47);
  benda(r, kotak(2.25, 1.85, 0.06), new THREE.MeshBasicMaterial({ color: 0x9ed4f5 }), -0.6, 3.2, -2.44);
  benda(r, kotak(0.08, 1.85, 0.06), bahan(0xf6f0e2), -0.6, 3.2, -2.39);
  benda(r, kotak(2.25, 0.08, 0.06), bahan(0xf6f0e2), -0.6, 3.2, -2.39);
  for (const s of [-1, 1]) benda(r, kotak(0.55, 2.5, 0.14), bahan(0xc85c4c), -0.6 + s * 1.5, 3.15, -2.36);
  // lukisan keju
  benda(r, kotak(1.2, 0.95, 0.08), bahan(0x6b4226), 2.5, 2.9, -2.46);
  benda(r, kotak(1.0, 0.75, 0.04), bahan(0xf3ead8), 2.5, 2.9, -2.40);
  const gambarKeju = benda(r, new THREE.CircleGeometry(0.28, 3), new THREE.MeshBasicMaterial({ color: 0xf2bd2e }), 2.5, 2.88, -2.37);
  gambarKeju.rotation.z = 0.2;

  // lubang tikus
  const bentuk = new THREE.Shape();
  bentuk.moveTo(-0.42, 0); bentuk.lineTo(-0.42, 0.45); bentuk.absarc(0, 0.45, 0.42, Math.PI, 0, true); bentuk.lineTo(0.42, 0);
  benda(r, new THREE.ShapeGeometry(bentuk), new THREE.MeshBasicMaterial({ color: 0x140b08 }), lubangX, 0, -2.41);
  benda(r, new THREE.TorusGeometry(0.44, 0.055, 10, 32, Math.PI), bahan(0x7a4a2a), lubangX, 0.45, -2.41);

  // karpet, sofa, dan lampu
  const karpet = benda(r, new THREE.CircleGeometry(2.4, 48), bahan(0xd9745f), -0.3, -0.006, 0.2);
  karpet.rotation.x = -Math.PI / 2; karpet.scale.set(1.3, 0.7, 1); karpet.castShadow = false;
  const sofa = bahan(0x5b6fa8);
  benda(r, kotak(2.2, 0.55, 0.9), sofa, -4.4, 0.45, -1.9);
  benda(r, kotak(2.2, 1.1, 0.3), sofa, -4.4, 1.05, -2.25);
  for (const s of [-1, 1]) benda(r, kotak(0.3, 0.9, 0.95), sofa, -4.4 + s * 1.2, 0.6, -1.88);
  benda(r, new THREE.CylinderGeometry(0.05, 0.05, 2.2, 12), bahan(0x333333), 4.7, 1.1, -2.0);
  benda(r, new THREE.CylinderGeometry(0.28, 0.5, 0.55, 24, 1, true), bahan(0xf4d58a, { side: THREE.DoubleSide, emissive: 0x6b5420 }), 4.7, 2.35, -2.0);
  return r;
}

// Potongan keju berlubang (lebar sekitar 0,8)
export function keju() {
  const s = new THREE.Shape(); s.moveTo(-0.4, 0); s.lineTo(0.4, 0); s.lineTo(0.4, 0.42); s.closePath();
  const g = new THREE.Group(); g.userData.tajam = true;
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 });
  geo.translate(0, -0.14, -0.18);
  benda(g, geo, bahan(0xffc93c, { roughness: 0.6 }), 0, 0, 0);
  for (const [x, y, rr] of [[0.22, 0.02, 0.06], [-0.02, -0.06, 0.042], [0.28, 0.17, 0.035]]) benda(g, new THREE.CircleGeometry(rr, 20), bahan(0xc98f12), x, y, 0.215);
  return g;
}

// Bintang pusing yang berputar di atas kepala
export function bintangPusing() {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.07 : 0.17; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const geo = new THREE.ShapeGeometry(s), mat = new THREE.MeshBasicMaterial({ color: 0xffd21f, side: THREE.DoubleSide });
  const g = new THREE.Group(); g.userData.tajam = true;
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(geo, mat), a = i * Math.PI / 2; m.position.set(Math.cos(a) * 0.65, 0, Math.sin(a) * 0.65); g.add(m); }
  return g;
}
