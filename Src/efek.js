// Efek kartun. Semua mengikuti jam film, jadi hasil render selalu sama.
// Pakai await untuk menunggu efek selesai, atau tanpa await supaya berjalan bersamaan.
import * as THREE from 'three';
import { bintangPusing } from './latar.js';

// Jalankan fn(u, dt) dengan u dari 0 sampai 1 selama "detik".
export function animasikan(panggung, detik, fn) {
  return new Promise((selesai) => {
    let t = 0;
    panggung.tugas.push((dt) => {
      t += dt;
      const u = Math.min(1, t / detik);
      fn(u, dt);
      if (u < 1) return false;
      selesai(); return true;
    });
  });
}

function skala(k, y, lebar) {
  const s = k.ukuranDasar ??= k.objek.scale.x;
  k.objek.scale.set(s * lebar, s * y, s * lebar);
}
// naik cepat, tahan, lalu kembali membal
const bentuk = (u) => u < 0.1 ? u / 0.1 : u < 0.55 ? 1 : Math.cos((u - 0.55) / 0.45 * Math.PI * 2.5) * (1 - (u - 0.55) / 0.45);

// Gepeng (habis tertimpa atau menabrak)
export const gepeng = (panggung, k, { detik = 0.9, kuat = 0.55 } = {}) =>
  animasikan(panggung, detik, (u) => { const f = u < 1 ? bentuk(u) * kuat : 0; skala(k, 1 - f, 1 + f * 0.6); });

// Melar (kaget, tertarik ke atas)
export const melar = (panggung, k, { detik = 0.6, kuat = 0.4 } = {}) =>
  animasikan(panggung, detik, (u) => { const f = u < 1 ? bentuk(u) * kuat : 0; skala(k, 1 + f, 1 - f * 0.4); });

// Terpental melayang ke [x, z]. putar = jumlah putaran.
export function terpental(panggung, k, [x, z], { tinggi = 1.2, detik = 0.6, putar = 0 } = {}) {
  k.gerak?.selesai(); k.gerak = null;
  const p = k.objek.position, awal = p.clone(), arah = k.objek.rotation.y;
  return animasikan(panggung, detik, (u) => {
    p.set(THREE.MathUtils.lerp(awal.x, x, u), Math.sin(u * Math.PI) * tinggi, THREE.MathUtils.lerp(awal.z, z, u));
    k.objek.rotation.y = arah + u * putar * Math.PI * 2;
  });
}

// Benda (keju, piring) melayang lalu memantul ke [x, y, z]
export function pantul(panggung, benda, [x, y, z], { tinggi = 2, detik = 1.2, kali = 3 } = {}) {
  const awal = benda.position.clone(), putarAwal = benda.rotation.z;
  return animasikan(panggung, detik, (u) => {
    const lompat = Math.abs(Math.sin(u * Math.PI * kali)) * (1 - u) ** 2;
    benda.position.set(THREE.MathUtils.lerp(awal.x, x, u), THREE.MathUtils.lerp(awal.y, y, u) + lompat * tinggi, THREE.MathUtils.lerp(awal.z, z, u));
    benda.rotation.z = u < 1 ? putarAwal + u * Math.PI * 4 : 0;
  });
}

// Layar bergetar (tabrakan)
export const getar = (panggung, { kuat = 0.14, detik = 0.45 } = {}) =>
  animasikan(panggung, detik, (u) => {
    const a = kuat * (1 - u);
    panggung.guncang.set(Math.sin(u * detik * 83) * a, Math.sin(u * detik * 61 + 1) * a, 0);
  });

// Kepulan debu di [x, y, z]
export function debu(panggung, [x, y, z], { jumlah = 9, detik = 0.7, besar = 0.22, warna = 0xf3ead8 } = {}) {
  const geo = new THREE.SphereGeometry(1, 12, 8), mat = new THREE.MeshBasicMaterial({ color: warna });
  const grup = new THREE.Group(); grup.userData.tajam = true; grup.position.set(x, y, z); panggung.scene.add(grup);
  const bola = Array.from({ length: jumlah }, (_, i) => { const m = new THREE.Mesh(geo, mat); grup.add(m); return m; });
  return animasikan(panggung, detik, (u) => {
    bola.forEach((m, i) => {
      const a = i / jumlah * Math.PI * 2, r = (0.2 + (i % 3) * 0.12) + u * 0.7;
      m.position.set(Math.cos(a) * r, 0.08 + Math.sin(u * Math.PI) * (0.1 + (i % 2) * 0.18), Math.sin(a) * r * 0.5);
      m.scale.setScalar(Math.max(0.001, besar * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.15))));
    });
    if (u >= 1) { grup.removeFromParent(); geo.dispose(); mat.dispose(); }
  });
}

// Bintang berputar di atas kepala
export function pusing(panggung, k, { detik = 2 } = {}) {
  const b = bintangPusing(); b.position.set(0, 0.95, 0); k.tulang.Head.add(b);
  return animasikan(panggung, detik, (u, dt) => { b.rotation.y += dt * 5; if (u >= 1) b.removeFromParent(); });
}
