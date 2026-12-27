// Dapur. Satu file, satu tempat.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { acak, ulangAcak, kanvas, cat, ubin } from './alat.js';

export function dapur(scene) {
  ulangAcak();
  const g = new THREE.Group(); scene.add(g);
  const m = (geo, mat, x, y, z, induk = g) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; induk.add(o); return o; };
  const kotak = (mat, w, h, d, x, y, z, r = 0.05, induk = g) => m(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.05, h / 2.05, d / 2.05)), mat, x, y, z, induk);
  const tabung = (mat, a, b, h, x, y, z, induk = g, s = 40) => m(new THREE.CylinderGeometry(a, b, h, s), mat, x, y, z, induk);
  const bola = (mat, r, x, y, z, induk = g) => m(new THREE.SphereGeometry(r, 32, 24), mat, x, y, z, induk);
  const putar = (mat, titik, x, y, z, induk = g) => m(new THREE.LatheGeometry(titik.map(([r, h]) => new THREE.Vector2(r, h)), 48), mat, x, y, z, induk);

  // ---- alat bentuk organik ----
  // bantal gemuk: kotak halus yang sudutnya bulat, lalu bisa digembungkan / dibentuk
  const empuk = (mat, w, h, d, x, y, z, { r = 0.3, gembung = 0.08, bentuk, induk = g } = {}) => {
    const geo = new THREE.BoxGeometry(w, h, d, 40, 28, 20), p = geo.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
    r = Math.min(r, w / 2, h / 2, d / 2);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      c.set(THREE.MathUtils.clamp(v.x, -w / 2 + r, w / 2 - r), THREE.MathUtils.clamp(v.y, -h / 2 + r, h / 2 - r), THREE.MathUtils.clamp(v.z, -d / 2 + r, d / 2 - r));
      v.sub(c).normalize().multiplyScalar(r).add(c);
      const a = Math.cos(v.x / w * Math.PI), b = Math.cos(v.y / h * Math.PI), e = Math.cos(v.z / d * Math.PI);
      v.y += Math.sign(v.y) * gembung * a * e; v.z += Math.sign(v.z) * gembung * a * b; v.x += Math.sign(v.x) * gembung * 0.6 * b * e;
      bentuk?.(v); p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals(); return m(geo, mat, x, y, z, induk);
  };
  // batang melengkung yang tebalnya berubah dari pangkal ke ujung
  const liuk = (mat, titik, r0, r1, induk = g, seg = 48) => {
    const kurva = new THREE.CatmullRomCurve3(titik.map((t) => new THREE.Vector3(...t))), geo = new THREE.TubeGeometry(kurva, seg, 1, 14), p = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i <= seg; i++) { const c = kurva.getPointAt(i / seg), r = r0 + (r1 - r0) * i / seg; for (let j = 0; j <= 14; j++) { const k = i * 15 + j; v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, v.x, v.y, v.z); } }
    geo.computeVertexNormals(); const o = m(geo, mat, 0, 0, 0, induk); bola(mat, r0, ...titik[0], induk); bola(mat, r1, ...titik.at(-1), induk); return o;
  };
  const tebal = (mat, bentuk, dalam, x, y, z, bevel = 0.08, induk = g) => m(new THREE.ExtrudeGeometry(bentuk, { depth: dalam, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 6, curveSegments: 40 }), mat, x, y, z, induk);
  const batu = (mat, x, y, z, sx, sy, sz, induk = g) => { const geo = new THREE.SphereGeometry(1, 48, 32), p = geo.attributes.position, v = new THREE.Vector3(), f = acak() * 9;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + 0.09 * Math.sin(v.x * 3 + f) * Math.sin(v.y * 3 + f * 2) + 0.06 * Math.sin(v.z * 4 + f)); v.set(Math.sign(v.x) * Math.abs(v.x) ** 0.75 * sx, Math.sign(v.y) * Math.abs(v.y) ** 0.75 * sy, v.z * sz); p.setXYZ(i, v.x, v.y, v.z); }
    geo.computeVertexNormals(); return m(geo, mat, x, y, z, induk); };

  const telur = (p, x, b, l, t, miring = 0) => { const r = l / 2;
    p.moveTo(x - r * 0.9, b); p.quadraticCurveTo(x, b - (b ? 0.1 : 0), x + r * 0.9, b);
    p.bezierCurveTo(x + r * 1.08, b + t * 0.35, x + r * 1.05, b + t * 0.7, x + r * 0.82 + miring, b + t * 0.83);
    p.bezierCurveTo(x + r * 0.5 + miring, b + t * 1.06, x - r * 0.45 + miring, b + t * 1.07, x - r * 0.82 + miring, b + t * 0.83);
    p.bezierCurveTo(x - r * 1.08, b + t * 0.65, x - r * 1.04, b + t * 0.3, x - r * 0.9, b); return p; };
  const dinding = cat(0xffffff, { map: ubin('#e3a857', 0.022, 0.25, 0.25) });
  const krem = cat(0xf2e6cc, { roughness: 0.55 }), kayu = cat(0x6e4128, { roughness: 0.45 }), kayuMuda = cat(0xa66a3c, { roughness: 0.5 });
  const emas = cat(0xc99a4b, { metalness: 0.7, roughness: 0.3 }), tembaga = cat(0xc4693c, { metalness: 0.75, roughness: 0.28 });
  const hijau = cat(0x3f8f7c, { roughness: 0.4 }), merah = cat(0xc4483c, { roughness: 0.35 }), putih = cat(0xfaf6ec, { roughness: 0.3 }), besi = cat(0x3b3f46, { metalness: 0.5, roughness: 0.4 });
  const sisi = (x, z, ry, panjang, bukaan) => {
    const d = new THREE.Group(); d.position.set(x, 0, z); d.rotation.y = ry; g.add(d);
    const h = panjang / 2, sh = new THREE.Shape(); sh.moveTo(-h, 0); sh.lineTo(h, 0); sh.lineTo(h, 7.4); sh.lineTo(-h, 7.4); sh.lineTo(-h, 0);
    for (const [bx, bb, bl, bt, mr] of bukaan) sh.holes.push(telur(new THREE.Path(), bx, bb, bl, bt, mr));
    m(new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false, curveSegments: 40 }), dinding, 0, 0, -0.3, d).castShadow = false;
    for (const [bx, bb, bl, bt, mr] of bukaan) {
      const t = telur(new THREE.Path(), bx, bb, bl, bt, mr).getSpacedPoints(80).map((v) => new THREE.Vector3(v.x, v.y, 0.02));
      m(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(t.slice(0, -1), true), 160, 0.18, 14, true), krem, 0, 0, 0, d);
    }
    const pintu = bukaan.filter((b) => b[1] === 0).sort((p, q) => p[0] - q[0]); let a = -h; const ruas = [];
    for (const [bx, , bl] of pintu) { ruas.push([a, bx - bl / 2 - 0.1]); a = bx + bl / 2 + 0.1; }
    ruas.push([a, h]);
    for (const [p, q] of ruas) {
      const n = Math.max(1, Math.round((q - p) / 1.7)), w = (q - p) / n, pn = new THREE.Shape(), garis = [[p, 1.25, 0.12]]; pn.moveTo(p, 0); pn.lineTo(p, 1.25);
      for (let i = 0; i < n; i++) { const u = p + i * w; pn.bezierCurveTo(u + w * 0.3, 1.62, u + w * 0.7, 1.62, u + w, 1.25); for (const k of [0.25, 0.5, 0.75, 1]) garis.push([u + w * k, 1.25 + 1.11 * k * (1 - k), 0.12]); }
      pn.lineTo(q, 0); tebal(krem, pn, 0.02, 0, 0, 0.02, 0.04, d).castShadow = false;
      liuk(kayuMuda, garis, 0.075, 0.075, d, 140); liuk(kayuMuda, [[p, 0.08, 0.12], [q, 0.08, 0.12]], 0.1, 0.1, d, 4);
    }
    return d;
  };
  const lorongHangat = (d, bx) => { const o = m(new THREE.PlaneGeometry(3.6, 6), cat(0xd9955a, { emissive: 0x5a2c10 }), bx, 3, -1.6, d); o.castShadow = false; };
  const bingkaiOval = (d, x, y, w, h, warna) => { const o = new THREE.Group(); o.position.set(x, y, 0.08); d.add(o);
    const isi = m(new THREE.CircleGeometry(1, 48), cat(warna), 0, 0, 0, o); isi.scale.set(w, h, 1); const b = m(new THREE.TorusGeometry(1, 0.09, 14, 64), emas, 0, 0, 0.02, o); b.scale.set(w, h, 1); return o; };


  // lantai ubin segi enam
  const ubinLantai = kanvas(1024, 1024, (c) => { c.fillStyle = '#8f7a68'; c.fillRect(0, 0, 1024, 1024); const R = 74, dx = 128, dy = 128 * 0.866;
    for (let j = -1; j < 11; j++) for (let i = -1; i < 9; i++) { const x = i * dx + (j & 1) * dx / 2, y = j * 1024 / 9; c.fillStyle = (((i + 8) * 3 + (j + 9) * 5) % 7 < 2) ? '#b8583f' : (acak() > 0.5 ? '#eadcc0' : '#e2d0b0'); c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; c.lineTo(x + Math.cos(a) * R * 0.94, y + Math.sin(a) * R * 0.82); } c.fill(); } }, 4, 4);
  const l = m(new THREE.PlaneGeometry(12, 14), cat(0xffffff, { map: ubinLantai, roughness: 0.35 }), 0, 0, 3); l.rotation.x = -Math.PI / 2; l.castShadow = false;

  // ---- dinding depan: jendela, tungku besar, meja dapur ----
  const depanD = sisi(0, -4, 0, 12, []);
  const langitLuar = kanvas(512, 512, (c) => { const a = c.createLinearGradient(0, 0, 0, 512); a.addColorStop(0, '#7fb6e8'); a.addColorStop(1, '#ffe2b0'); c.fillStyle = a; c.fillRect(0, 0, 512, 512); c.fillStyle = '#fff7e6'; for (const [x, y, r] of [[150, 130, 34], [185, 120, 46], [225, 135, 32]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.fillStyle = '#6f9a62'; c.beginPath(); c.moveTo(0, 512); c.quadraticCurveTo(160, 300, 330, 420); c.quadraticCurveTo(430, 350, 512, 390); c.lineTo(512, 512); c.fill(); });
  const jd = telur(new THREE.Shape(), -2.9, 2.5, 3.2, 2.7, 0.15);
  const gj = new THREE.ShapeGeometry(jd, 40), uv = gj.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 4.5) / 3.2, (uv.getY(i) - 2.5) / 2.9);
  m(gj, new THREE.MeshBasicMaterial({ map: langitLuar }), 0, 0, 0.04, depanD).castShadow = false;
  liuk(krem, telur(new THREE.Path(), -2.9, 2.5, 3.2, 2.7, 0.15).getSpacedPoints(60).map((v) => [v.x, v.y, 0.1]), 0.17, 0.17, depanD, 160);
  liuk(krem, [[-2.9, 2.45, 0.1], [-3.02, 3.8, 0.1], [-2.82, 5.15, 0.1]], 0.055, 0.045, depanD); liuk(krem, [[-4.45, 3.7, 0.1], [-2.9, 3.85, 0.1], [-1.35, 3.68, 0.1]], 0.045, 0.045, depanD);
  for (const sx of [-1, 1]) { const tr = new THREE.Shape(); tr.moveTo(0, 0); tr.bezierCurveTo(sx * 0.1, -0.7, sx * 0.55, -0.9, sx * 1.0, -1.7); tr.bezierCurveTo(sx * 1.15, -0.9, sx * 1.1, -0.3, sx * 1.05, 0); tr.lineTo(0, 0); tebal(merah, tr, 0.02, -2.9 + sx * 0.75, 5.35, 0.3, 0.05, depanD); }
  liuk(emas, [[-4.95, 5.4, 0.4], [-2.9, 5.5, 0.45], [-0.85, 5.4, 0.4]], 0.05, 0.05, depanD);
  // pot tanaman bumbu
  [-3.7, -2.9, -2.1].forEach((x, i) => { putar(merah, [[0, 0], [0.16, 0], [0.24, 0.3], [0.27, 0.34], [0, 0.34]], x, 2.6, 0.45, depanD); for (let k = 0; k < 7; k++) batu(cat([0x4e8f4e, 0x6aa84f, 0x3f7a46][i]), x + (acak() - 0.5) * 0.3, 3.0 + acak() * 0.18, 0.45 + (acak() - 0.5) * 0.2, 0.1, 0.13, 0.1, depanD); });

  // meja dapur berperut bulat di bawah jendela
  const lemariBawah = (x, lebar) => { empuk(hijau, lebar, 1.45, 1.1, x, 0.85, 0.65, { r: 0.28, gembung: 0.07, induk: depanD }); empuk(kayuMuda, lebar + 0.25, 0.22, 1.3, x, 1.7, 0.7, { r: 0.11, gembung: 0.02, induk: depanD });
    const n = Math.round(lebar / 1.1); for (let i = 0; i < n; i++) { const cx = x - lebar / 2 + (i + 0.5) * lebar / n; liuk(krem, telur(new THREE.Path(), cx, 0.4, lebar / n - 0.25, 0.95).getSpacedPoints(30).map((v) => [v.x, v.y, 1.26]), 0.028, 0.028, depanD, 80); bola(emas, 0.08, cx, 1.18, 1.32, depanD); }
    for (const k of [-1, 1]) liuk(kayu, [[x + k * (lebar / 2 - 0.25), 0.25, 0.95], [x + k * (lebar / 2 - 0.12), 0.1, 1.05], [x + k * (lebar / 2 - 0.15), 0.02, 1.15]], 0.12, 0.06, depanD); };
  lemariBawah(-3.1, 3.9);
  putar(putih, [[0, 0], [0.28, 0.02], [0.52, 0.26], [0.56, 0.34], [0.48, 0.34], [0, 0.12]], -3.9, 1.82, 0.7, depanD);
  [[0, 0, 0xd9433a], [0.2, 0.08, 0xf2b233], [-0.2, 0.05, 0x7ab648], [0.02, -0.16, 0xd9433a]].forEach(([dx, dz, w]) => batu(cat(w, { roughness: 0.35 }), -3.9 + dx, 2.16, 0.7 + dz, 0.15, 0.16, 0.15, depanD));
  putar(putih, [[0, 0], [0.2, 0], [0.3, 0.25], [0.26, 0.5], [0.16, 0.62], [0.2, 0.68], [0, 0.7]], -1.9, 1.82, 0.65, depanD); liuk(putih, [[-1.64, 2.0, 0.65], [-1.4, 2.25, 0.65], [-1.28, 2.5, 0.65]], 0.07, 0.04, depanD);

  // tungku gemuk dengan cerobong tembaga meliuk
  empuk(merah, 2.7, 1.75, 1.35, 1.0, 1.0, 0.75, { r: 0.45, gembung: 0.1, induk: depanD });
  empuk(besi, 2.85, 0.18, 1.45, 1.0, 1.95, 0.75, { r: 0.09, gembung: 0.02, induk: depanD });
  for (const k of [-1, 1]) liuk(besi, [[1 + k * 1.1, 0.35, 1.0], [1 + k * 1.35, 0.14, 1.15], [1 + k * 1.3, 0.03, 1.3]], 0.14, 0.07, depanD);
  const pintuOven = telur(new THREE.Shape(), 1.0, 0.45, 1.4, 1.05); tebal(besi, pintuOven, 0.04, 0, 0, 1.47, 0.05, depanD);
  m(new THREE.CircleGeometry(0.34, 40), new THREE.MeshBasicMaterial({ color: 0xff9a35 }), 1.0, 0.98, 1.58, depanD).castShadow = false; m(new THREE.TorusGeometry(0.36, 0.06, 14, 40), emas, 1.0, 0.98, 1.59, depanD);
  liuk(emas, [[0.35, 1.66, 1.5], [1.0, 1.7, 1.66], [1.65, 1.66, 1.5]], 0.045, 0.045, depanD);
  for (const x of [0.1, 0.55, 1.45, 1.9]) bola(emas, 0.09, x, 1.8, 1.47, depanD);
  putar(tembaga, [[0, 0], [0.4, 0.02], [0.52, 0.25], [0.5, 0.55], [0.55, 0.6], [0.42, 0.68], [0, 0.78]], 0.45, 2.04, 0.8, depanD); bola(besi, 0.09, 0.45, 2.86, 0.8, depanD);
  putar(hijau, [[0, 0], [0.3, 0], [0.42, 0.2], [0.38, 0.4], [0.18, 0.5], [0, 0.52]], 1.65, 2.04, 0.8, depanD); liuk(hijau, [[1.95, 2.25, 0.8], [2.2, 2.35, 0.8], [2.3, 2.6, 0.8]], 0.09, 0.05, depanD); liuk(besi, [[1.35, 2.45, 0.8], [1.65, 2.85, 0.8], [1.95, 2.45, 0.8]], 0.04, 0.04, depanD);
  putar(tembaga, [[1.7, 0], [1.75, 0.2], [1.2, 0.65], [0.62, 1.2], [0.45, 1.9], [0.42, 2.2]], 1.0, 3.6, 0.45, depanD).scale.z = 0.5;
  liuk(tembaga, [[1.0, 5.6, 0.45], [1.12, 6.5, 0.45], [0.98, 7.45, 0.45]], 0.36, 0.3, depanD);
  liuk(besi, [[-0.75, 3.55, 0.95], [1.0, 3.45, 1.1], [2.75, 3.55, 0.95]], 0.045, 0.045, depanD);
  [-0.3, 0.3, 1.75, 2.35].forEach((x, i) => { liuk(besi, [[x, 3.5, 1.08], [x, 3.25, 1.1]], 0.02, 0.02, depanD, 4); const w = putar(i % 2 ? tembaga : besi, [[0, 0], [0.22, 0.02], [0.27, 0.16], [0.25, 0.18]], x, 3.0, 1.12, depanD); w.rotation.x = Math.PI / 2; });

  // kulkas bulat model lama
  empuk(cat(0x9fd3c7, { roughness: 0.25 }), 1.9, 3.9, 1.25, 4.4, 2.1, 0.75, { r: 0.75, gembung: 0.08, induk: depanD, bentuk: (v) => { v.x *= 1 + 0.07 * Math.sin((v.y / 3.9 + 0.5) * Math.PI) - 0.03 * (v.y / 3.9); } });
  liuk(krem, [[3.5, 2.55, 1.4], [4.4, 2.5, 1.5], [5.3, 2.55, 1.4]], 0.03, 0.03, depanD);
  for (const [a, b] of [[2.8, 3.55], [1.4, 2.25]]) liuk(emas, [[3.85, a, 1.45], [3.75, (a + b) / 2, 1.62], [3.85, b, 1.45]], 0.06, 0.06, depanD);
  for (const k of [-1, 1]) liuk(besi, [[4.4 + k * 0.6, 0.3, 0.9], [4.4 + k * 0.72, 0.03, 1.05]], 0.14, 0.08, depanD);

  // ---- dinding kiri: pintu ke ruang tamu dan rak piring ----
  const kiri = sisi(-6, 3, Math.PI / 2, 14, [[3.4, 0, 2.5, 4.5, -0.12]]);
  lorongHangat(kiri, 3.4);
  for (const [y, a, b] of [[2.7, -5.6, -1.0], [3.9, -5.0, -1.5]]) {
    liuk(kayuMuda, [[a, y + 0.06, 0.4], [(a + b) / 2, y - 0.1, 0.45], [b, y + 0.06, 0.4]], 0.09, 0.09, kiri);
    for (const x of [a + 0.4, b - 0.4]) liuk(kayu, [[x, y - 0.65, 0.05], [x + 0.05, y - 0.45, 0.35], [x, y - 0.08, 0.55]], 0.07, 0.05, kiri);
    const n = 5; for (let i = 0; i < n; i++) { const x = a + 0.5 + i * (b - a - 1) / (n - 1), p = new THREE.Group(); p.position.set(x, y + 0.45, 0.27); p.rotation.x = -0.18; kiri.add(p);
      m(new THREE.CircleGeometry(0.4, 40), putih, 0, 0, 0, p); m(new THREE.TorusGeometry(0.4, 0.035, 10, 40), i % 2 ? merah : hijau, 0, 0, 0.01, p); m(new THREE.TorusGeometry(0.22, 0.015, 8, 32), i % 2 ? merah : hijau, 0, 0, 0.01, p); } }
  const lubang = new THREE.Shape(); lubang.moveTo(-0.36, 0); lubang.bezierCurveTo(-0.44, 0.82, 0.32, 0.92, 0.38, 0);
  m(new THREE.ShapeGeometry(lubang, 30), new THREE.MeshBasicMaterial({ color: 0x140a06 }), -3.4, 0, 0.14, kiri).castShadow = false;
  liuk(kayu, lubang.getSpacedPoints(20).map((v) => [-3.4 + v.x, v.y, 0.16]), 0.05, 0.05, kiri);

  // ---- dinding kanan: rak toples dan karung makanan ----
  const kanan = sisi(6, 3, -Math.PI / 2, 14, []);
  const rk = new THREE.Shape(); rk.moveTo(-1.7, 0.1); rk.bezierCurveTo(-2.1, 1.8, -1.4, 2.6, -1.6, 3.8); rk.bezierCurveTo(-1.3, 5.0, 1.3, 5.0, 1.6, 3.8); rk.bezierCurveTo(1.4, 2.6, 2.1, 1.8, 1.7, 0.1); rk.lineTo(-1.7, 0.1);
  m(new THREE.ShapeGeometry(rk, 40), cat(0x55301d), -2.6, 0, 0.14, kanan); liuk(kayu, rk.getSpacedPoints(50).map((v) => [-2.6 + v.x, v.y, 0.6]), 0.16, 0.16, kanan, 180);
  [0.6, 1.65, 2.7, 3.7].forEach((y, t) => { liuk(kayuMuda, [[-4.2, y + 0.05, 0.6], [-2.6, y - 0.08, 0.66], [-1.0, y + 0.05, 0.6]], 0.08, 0.08, kanan);
    for (let i = 0; i < (t === 3 ? 3 : 4); i++) { const x = -3.7 + i * 0.72 + (t === 3 ? 0.36 : 0), w = [0xe9b24a, 0xc4483c, 0x7ab648, 0xd9883b, 0xf2e6cc][(i + t) % 5], k = 0.75 + acak() * 0.35;
      putar(cat(w, { roughness: 0.2 }), [[0, 0], [0.19 * k, 0], [0.28 * k, 0.18 * k], [0.26 * k, 0.45 * k], [0.14 * k, 0.55 * k], [0.14 * k, 0.6 * k]], x, y + 0.02, 0.5, kanan); batu(kayuMuda, x, y + 0.65 * k, 0.5, 0.17 * k, 0.08 * k, 0.17 * k, kanan); } });
  const karung = cat(0xc9a36b, { roughness: 1 });
  [[1.4, 1.0, 0.9], [2.7, 0.8, 1.1], [2.0, 0.65, 1.9]].forEach(([x, k, z]) => { putar(karung, [[0, 0], [0.62, 0.02], [0.75, 0.4], [0.62, 0.95], [0.3, 1.25], [0.22, 1.36], [0.42, 1.6], [0, 1.55]], x, 0, z, kanan).scale.setScalar(k); m(new THREE.TorusGeometry(0.25 * k, 0.04, 10, 30), kayu, x, 1.31 * k, z, kanan).rotation.x = Math.PI / 2; });
  putar(kayuMuda, [[0, 0], [0.55, 0], [0.72, 0.6], [0.55, 1.25], [0, 1.25]], 4.6, 0, 1.0, kanan); for (const y of [0.3, 0.95]) m(new THREE.TorusGeometry(0.66, 0.045, 10, 40), besi, 4.6, y, 1.0, kanan).rotation.x = Math.PI / 2;

  // ---- dinding belakang: pintu kebun dan jam ----
  const blk = sisi(0, 10, Math.PI, 12, []);
  tebal(hijau, telur(new THREE.Shape(), -1.6, 0, 2.4, 4.5, 0.1), 0.1, 0, 0, 0.05, 0.07, blk);
  liuk(kayu, telur(new THREE.Path(), -1.6, 0, 2.6, 4.65, 0.1).getSpacedPoints(80).map((v) => [v.x, v.y, 0.18]), 0.17, 0.17, blk, 200);
  m(new THREE.CircleGeometry(0.5, 40), new THREE.MeshBasicMaterial({ color: 0xbcd3ee }), -1.58, 3.1, 0.25, blk); m(new THREE.TorusGeometry(0.53, 0.09, 14, 48), krem, -1.58, 3.1, 0.27, blk); bola(emas, 0.13, -0.85, 2.0, 0.32, blk);
  batu(kayuMuda, 2.6, 4.1, 0.2, 0.85, 0.95, 0.18, blk); const muka = m(new THREE.CircleGeometry(0.62, 48), putih, 2.6, 4.1, 0.4, blk); muka.castShadow = false;
  liuk(besi, [[2.6, 4.1, 0.43], [2.6, 4.55, 0.43]], 0.035, 0.015, blk, 2); liuk(besi, [[2.6, 4.1, 0.43], [2.9, 3.98, 0.43]], 0.04, 0.02, blk, 2); liuk(emas, [[2.6, 3.15, 0.2], [2.72, 2.6, 0.2], [2.6, 2.1, 0.2]], 0.03, 0.03, blk); bola(emas, 0.22, 2.6, 2.0, 0.2, blk);

  // ---- meja bundar dan dua bangku ----
  const sebelum = g.children.length;
  putar(kayuMuda, [[0, 1.3], [1.25, 1.32], [1.38, 1.42], [1.3, 1.52], [0, 1.54]], -0.4, 0, 3.4);
  putar(kayu, [[0, 0], [0.75, 0], [0.55, 0.14], [0.18, 0.4], [0.16, 0.9], [0.4, 1.3], [0, 1.3]], -0.4, 0, 3.4);
  putar(putih, [[0, 0], [0.3, 0.02], [0.55, 0.14], [0.5, 0.16], [0, 0.07]], -0.4, 1.54, 3.4); batu(cat(0xf4c542, { roughness: 0.5 }), -0.4, 1.78, 3.4, 0.32, 0.18, 0.24);
  for (const [x, z] of [[-2.2, 3.9], [1.4, 3.0]]) { putar(merah, [[0, 0.85], [0.45, 0.86], [0.52, 0.98], [0.4, 1.08], [0, 1.1]], x, 0, z); for (let i = 0; i < 3; i++) { const a = i * 2.1 + x; liuk(kayu, [[x, 0.9, z], [x + Math.cos(a) * 0.18, 0.5, z + Math.sin(a) * 0.18], [x + Math.cos(a) * 0.42, 0.04, z + Math.sin(a) * 0.42]], 0.08, 0.045); } }

  const meja = new THREE.Group(); meja.position.set(-0.4 * 0.2, 0, 3.4 * 0.2 + 1.2); meja.scale.setScalar(0.8); for (const o of g.children.slice(sebelum)) meja.add(o); g.add(meja);

  // lampu gantung enamel dan balok plafon
  liuk(besi, [[-0.4, 7.4, 3.4], [-0.3, 6.3, 3.4], [-0.4, 5.25, 3.4]], 0.02, 0.02).castShadow = false;
  putar(merah, [[0.75, 0], [0.7, 0.1], [0.42, 0.28], [0.15, 0.55], [0, 0.57]], -0.4, 4.7, 3.4).castShadow = false; bola(new THREE.MeshBasicMaterial({ color: 0xfff0c8 }), 0.17, -0.4, 4.73, 3.4).castShadow = false;
  for (const z of [0.2, 5.6]) liuk(kayu, [[-6, 6.5, z], [-3, 7.15, z], [0, 7.3, z], [3, 7.15, z], [6, 6.5, z]], 0.18, 0.18).castShadow = false;
  const atap = m(new THREE.PlaneGeometry(12, 14), cat(0xf0dfc0), 0, 7.4, 3); atap.rotation.x = Math.PI / 2; atap.castShadow = false;
  return g;
}
