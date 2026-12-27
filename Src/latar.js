// Pintu masuk semua latar dan benda. Tiap tempat punya file sendiri di Src/latar/.
import * as THREE from 'three';
import { bahan, benda } from './latar/umum.js';

export { ruangTamu } from './latar/ruangTamu.js';
export { dapur } from './latar/dapur.js';
export { kamar } from './latar/kamar.js';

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
