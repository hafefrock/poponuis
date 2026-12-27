// Alat bersama semua ruangan: angka acak tetap, tekstur kanvas, bahan.
import * as THREE from 'three';

let benih = 7;
export const ulangAcak = () => { benih = 7; };
export const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;
export function kanvas(l, t, gambar, ux = 1, uy = 1) {
  const c = document.createElement('canvas'); c.width = l; c.height = t; gambar(c.getContext('2d'), l, t);
  const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(ux, uy); x.anisotropy = 8; return x;
}
export const cat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...o });
export function ubin(warna, bintik, ux, uy) {   // cat/kain dengan bintik halus
  return kanvas(512, 512, (g) => { g.fillStyle = warna; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 5000; i++) { g.fillStyle = acak() > 0.5 ? `rgba(255,255,255,${bintik})` : `rgba(0,0,0,${bintik})`; g.fillRect(acak() * 512, acak() * 512, 3 + acak() * 5, 2); } }, ux, uy);
}

