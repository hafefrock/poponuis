// Kamar Poponuis (segi delapan). Satu file, satu tempat.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { acak, ulangAcak, kanvas, cat, ubin } from './alat.js';

export function kamar(scene) {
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
  const dinding = cat(0xffffff, { map: ubin('#6d5fa6', 0.022, 0.25, 0.25) });
  const krem = cat(0xe9e0f2, { roughness: 0.55 }), kayu = cat(0x4d3560, { roughness: 0.45 }), kayuMuda = cat(0x8a5f9c, { roughness: 0.5 });
  const emas = cat(0xd9b45c, { metalness: 0.7, roughness: 0.3 }), perak = cat(0xc9d2e8, { metalness: 0.7, roughness: 0.25 });
  const toska = cat(0x49b8a8, { roughness: 0.45 }), jingga = cat(0xe9854a, { roughness: 0.5 }), putih = cat(0xf6f2ff, { roughness: 0.6 }), pink = cat(0xe78fb0, { roughness: 0.7 });
  const nyala = (w) => new THREE.MeshBasicMaterial({ color: w });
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



  // tanaman daun lebar
  const daunMat = [0x3f7a46, 0x4e8f4e, 0x2f6440].map((w) => cat(w, { roughness: 0.55, side: THREE.DoubleSide }));
  const daun = new THREE.Shape(); daun.moveTo(0, 0); daun.bezierCurveTo(0.45, 0.15, 0.5, 0.75, 0, 1.05); daun.bezierCurveTo(-0.5, 0.75, -0.45, 0.15, 0, 0);
  const tanaman = (x, z, sk) => { const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(sk); g.add(t);
    putar(cat(0xc9764a), [[0, 0], [0.38, 0], [0.52, 0.75], [0.58, 0.82], [0.48, 0.86], [0, 0.82]], 0, 0, 0, t);
    for (let i = 0; i < 15; i++) { const a = i * 2.4, t1 = 0.35 + acak() * 0.75, p = 0.6 + acak() * 1.0;
      const ujung = new THREE.Vector3(Math.cos(a) * t1 * 0.8, 0.8 + p, Math.sin(a) * t1 * 0.6);
      m(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.8, 0), new THREE.Vector3(0, 0.8 + p, 0), ujung), 12, 0.022, 6), daunMat[2], 0, 0, 0, t);
      const geo = new THREE.ShapeGeometry(daun, 16), q = geo.attributes.position; for (let k = 0; k < q.count; k++) q.setZ(k, Math.abs(q.getX(k)) * 0.35 - (q.getY(k) ** 2) * 0.22); geo.computeVertexNormals();
      const d = m(geo, daunMat[i % 3], ujung.x, ujung.y, ujung.z, t); d.rotation.order = 'YXZ'; d.rotation.set(0.7 + acak() * 0.7, Math.atan2(ujung.x, ujung.z), (acak() - 0.5) * 0.5); d.scale.setScalar(0.55 + acak() * 0.3); } };
  const A = 6.2, R = A / Math.cos(Math.PI / 8), LEBAR = 2 * A * Math.tan(Math.PI / 8) + 0.3;
  const papan = kanvas(1024, 1024, (c) => { for (let i = 0; i < 10; i++) { c.fillStyle = `hsl(${268 + acak() * 10},22%,${26 + acak() * 9}%)`; c.fillRect(i * 103, 0, 103, 1024); c.fillStyle = 'rgba(15,8,25,.55)'; c.fillRect(i * 103, 0, 3, 1024); c.fillRect(i * 103, acak() * 1024, 103, 3); } }, 1, 1);
  const lantai = m(new THREE.CircleGeometry(R, 8, Math.PI / 8), cat(0xffffff, { map: papan, roughness: 0.4 }), 0, 0, 3); lantai.rotation.x = -Math.PI / 2; lantai.castShadow = false;
  const dindingKe = (derajat, bukaan = []) => { const a = THREE.MathUtils.degToRad(derajat); return sisi(A * Math.sin(a), 3 - A * Math.cos(a), -a, LEBAR, bukaan); };
  const bintang = (induk, x, y, r, warna = 0xffe39a, z = 0.05) => { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.48 : r; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); }
    const o = m(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelSize: r * 0.12, bevelThickness: 0.02, bevelSegments: 3 }), nyala(warna), x, y, z, induk); o.castShadow = false; return o; };
  const bingkai = (induk, x, y, w, h, isi, z = 0.08) => { const o = new THREE.Group(); o.position.set(x, y, z); induk.add(o); const b = m(new THREE.CircleGeometry(1, 56), isi, 0, 0, 0, o); b.scale.set(w, h, 1); const t = m(new THREE.TorusGeometry(1, 0.09, 14, 64), emas, 0, 0, 0.02, o); t.scale.set(w, h, 1); return o; };

  // 0 derajat: jendela bulat besar ke langit, teleskop
  const d0 = dindingKe(0);
  const langitMalam = kanvas(1024, 1024, (c) => { const g2 = c.createLinearGradient(0, 0, 0, 1024); g2.addColorStop(0, '#0d1440'); g2.addColorStop(1, '#3d3f8f'); c.fillStyle = g2; c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,245,215,${0.35 + acak() * 0.65})`; c.beginPath(); c.arc(acak() * 1024, acak() * 1024, 1.5 + acak() * 4, 0, 7); c.fill(); }
    const p = c.createRadialGradient(620, 300, 30, 690, 380, 230); p.addColorStop(0, '#ffd0b0'); p.addColorStop(1, '#c4587f'); c.fillStyle = p; c.beginPath(); c.arc(680, 370, 170, 0, 7); c.fill(); c.strokeStyle = '#f6cf78'; c.lineWidth = 26; c.beginPath(); c.ellipse(680, 385, 300, 66, -0.3, -0.2, Math.PI + 0.35); c.stroke();
    c.fillStyle = '#9fe0d0'; c.beginPath(); c.arc(260, 660, 55, 0, 7); c.fill(); });
  const kaca = m(new THREE.CircleGeometry(1.95, 80), nyala(0xffffff), 0, 3.7, 0.06, d0); kaca.material.map = langitMalam; kaca.castShadow = false;
  m(new THREE.TorusGeometry(2.02, 0.24, 20, 100), krem, 0, 3.7, 0.1, d0); m(new THREE.TorusGeometry(2.32, 0.06, 12, 100), emas, 0, 3.7, 0.08, d0);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; bola(emas, 0.11, Math.cos(a) * 2.32, 3.7 + Math.sin(a) * 2.32, 0.12, d0); }
  liuk(krem, [[0, 1.8, 0.16], [-0.14, 3.7, 0.16], [0, 5.6, 0.16]], 0.055, 0.055, d0); liuk(krem, [[-1.92, 3.7, 0.16], [0, 3.85, 0.16], [1.92, 3.7, 0.16]], 0.055, 0.055, d0);
  const tel = new THREE.Group(); tel.position.set(1.15, 0, 1.35); tel.rotation.y = -0.5; d0.add(tel);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.3; liuk(kayuMuda, [[0, 1.75, 0], [Math.cos(a) * 0.35, 0.9, Math.sin(a) * 0.35], [Math.cos(a) * 0.62, 0.03, Math.sin(a) * 0.62]], 0.075, 0.04, tel); }
  liuk(jingga, [[0.55, 1.5, 0.15], [0, 1.95, -0.05], [-0.75, 2.6, -0.3]], 0.15, 0.27, tel); liuk(emas, [[-0.7, 2.56, -0.28], [-0.88, 2.71, -0.34]], 0.31, 0.31, tel, 4); liuk(emas, [[0.72, 1.35, 0.2], [0.5, 1.55, 0.14]], 0.09, 0.11, tel, 4); bola(emas, 0.14, 0, 1.85, -0.02, tel);

  // -45 derajat: tempat tidur berkaki tinggi (kolongnya untuk sembunyi)
  const d1 = dindingKe(-45);
  const kepalaKasur = new THREE.Shape(); kepalaKasur.moveTo(-1.75, 0); kepalaKasur.bezierCurveTo(-2.2, 2.1, -1.0, 3.0, 0, 3.0); kepalaKasur.bezierCurveTo(1.0, 3.0, 2.2, 2.1, 1.75, 0); kepalaKasur.lineTo(-1.75, 0);
  tebal(kayuMuda, kepalaKasur, 0.14, 0, 0.5, 0.18, 0.14, d1);
  bintang(d1, 0, 2.85, 0.34, 0xffe39a, 0.48);
  const kasur = new THREE.Group(); kasur.position.set(0, 0, 2.05); d1.add(kasur);
  empuk(kayuMuda, 3.3, 0.42, 3.3, 0, 0.95, 0, { r: 0.2, gembung: 0.03, induk: kasur });
  empuk(putih, 3.05, 0.55, 3.15, 0, 1.33, 0, { r: 0.26, gembung: 0.08, induk: kasur });
  empuk(toska, 3.25, 0.34, 2.1, 0, 1.62, 0.6, { r: 0.17, gembung: 0.11, induk: kasur });
  empuk(krem, 3.3, 0.2, 0.42, 0, 1.76, -0.4, { r: 0.1, gembung: 0.04, induk: kasur });
  empuk(putih, 1.3, 0.42, 0.8, -0.72, 1.82, -1.05, { r: 0.21, gembung: 0.14, induk: kasur }).rotation.y = 0.1;
  empuk(pink, 1.2, 0.4, 0.75, 0.75, 1.8, -1.0, { r: 0.2, gembung: 0.14, induk: kasur }).rotation.y = -0.14;
  for (const x of [-1.4, 1.4]) for (const z of [-1.35, 1.35]) liuk(kayu, [[x, 0.85, z], [x * 1.1, 0.42, z * 1.08], [x * 1.04, 0.03, z * 1.05]], 0.2, 0.09, kasur);
  for (const x of [-1.62, 1.62]) { liuk(kayu, [[x, 0.9, 1.6], [x * 1.04, 1.7, 1.68], [x, 2.25, 1.62]], 0.14, 0.1, kasur); bola(emas, 0.17, x, 2.38, 1.62, kasur); }
  // sandal
  for (const x of [1.95, 2.35]) { batu(pink, x, 0.09, 2.4, 0.17, 0.09, 0.3, d1); batu(putih, x, 0.2, 2.52, 0.14, 0.09, 0.12, d1); }

  // 45 derajat: lemari besar berperut
  const d2 = dindingKe(45);
  const lm = new THREE.Shape(); lm.moveTo(-1.45, 0.3); lm.bezierCurveTo(-2.0, 1.6, -1.15, 2.8, -1.4, 3.9); lm.bezierCurveTo(-1.5, 5.2, -0.3, 5.3, 0, 5.3); lm.bezierCurveTo(0.6, 5.35, 1.55, 5.0, 1.4, 3.9); lm.bezierCurveTo(1.15, 2.8, 2.0, 1.6, 1.45, 0.3); lm.lineTo(-1.45, 0.3);
  tebal(toska, lm, 0.75, 0, 0, 0.18, 0.14, d2);
  liuk(krem, [[0, 0.45, 1.1], [-0.08, 2.4, 1.1], [0.08, 3.9, 1.1], [0, 5.1, 1.1]], 0.04, 0.04, d2);
  for (const k of [-1, 1]) { liuk(krem, telur(new THREE.Path(), k * 0.62, 0.8, 0.85, 3.4, k * 0.06).getSpacedPoints(50).map((v) => [v.x, v.y, 1.09]), 0.035, 0.035, d2, 100); bola(emas, 0.13, k * 0.22, 2.4, 1.18, d2); liuk(kayu, [[k * 1.15, 0.45, 0.8], [k * 1.4, 0.18, 0.95], [k * 1.35, 0.03, 1.1]], 0.15, 0.06, d2); }
  bintang(d2, 0, 4.65, 0.28, 0xffe39a, 1.1);

  // -90 derajat: pintu ke ruang tamu
  const d3 = dindingKe(-90, [[0, 0, 2.5, 4.5, -0.12]]);
  lorongHangat(d3, 0);
  bintang(d3, -1.9, 4.6, 0.22); bintang(d3, 1.95, 3.9, 0.16);

  // 90 derajat: meja belajar, globe planet, lampu piring terbang
  const d4 = dindingKe(90);
  liuk(kayuMuda, [[-2.0, 1.55, 0.75], [0, 1.45, 0.9], [2.0, 1.55, 0.75]], 0.14, 0.14, d4);
  empuk(kayuMuda, 4.0, 0.18, 1.3, 0, 1.55, 0.65, { r: 0.09, gembung: 0.02, induk: d4 });
  for (const x of [-1.7, 1.7]) liuk(kayu, [[x, 1.5, 0.7], [x * 1.08, 0.8, 0.95], [x * 0.98, 0.03, 0.8]], 0.14, 0.07, d4);
  liuk(emas, [[-1.1, 1.65, 0.6], [-1.1, 2.0, 0.6]], 0.05, 0.05, d4, 4); bola(cat(0xe08a6a, { roughness: 0.3 }), 0.45, -1.1, 2.4, 0.6, d4); m(new THREE.TorusGeometry(0.68, 0.035, 10, 64), emas, -1.1, 2.4, 0.6, d4).rotation.set(1.25, 0.3, 0);
  liuk(perak, [[1.35, 1.65, 0.55], [1.55, 2.3, 0.55], [1.15, 2.75, 0.65]], 0.04, 0.04, d4); batu(perak, 1.05, 2.72, 0.68, 0.5, 0.11, 0.5, d4); batu(nyala(0xbfffee), 1.05, 2.84, 0.68, 0.22, 0.14, 0.22, d4); bola(nyala(0xfff3c4), 0.13, 1.05, 2.6, 0.68, d4).castShadow = false;
  [[0.1, 0x49b8a8], [0.28, 0xe9854a], [0.46, 0xe78fb0]].forEach(([x, w], i) => empuk(cat(w), 0.16, 0.65 - i * 0.07, 0.5, x, 1.98 - i * 0.035, 0.4, { r: 0.04, gembung: 0.01, induk: d4 }));
  for (const [x, y, w] of [[-0.9, 3.9, 0x2b2f6b], [1.0, 4.3, 0x49b8a8]]) { const o = bingkai(d4, x, y, 0.62, 0.78, cat(w)); bola(x < 0 ? jingga : putih, 0.24, 0, 0, 0.08, o); if (x < 0) m(new THREE.TorusGeometry(0.4, 0.025, 8, 40), emas, 0, 0, 0.1, o).rotation.x = 1.2; }

  // 135 derajat: bantal duduk raksasa dan roket mainan
  const d5 = dindingKe(135);
  batu(pink, -0.5, 0.62, 1.3, 1.15, 0.72, 1.05, d5); batu(pink, -0.5, 1.25, 0.85, 0.8, 0.55, 0.55, d5);
  putar(putih, [[0, 0.3], [0.3, 0.35], [0.45, 0.9], [0.4, 1.6], [0.2, 2.15], [0, 2.3]], 1.6, 0, 0.9, d5); putar(jingga, [[0.2, 2.13], [0.12, 2.3], [0, 2.42]], 1.6, 0, 0.9, d5);
  m(new THREE.TorusGeometry(0.17, 0.05, 10, 32), emas, 1.6, 1.4, 1.34, d5); m(new THREE.CircleGeometry(0.17, 32), nyala(0x9fd4f2), 1.6, 1.4, 1.33, d5);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 1.57; liuk(jingga, [[1.6 + Math.cos(a) * 0.35, 0.9, 0.9 + Math.sin(a) * 0.35], [1.6 + Math.cos(a) * 0.72, 0.5, 0.9 + Math.sin(a) * 0.72], [1.6 + Math.cos(a) * 0.68, 0.03, 0.9 + Math.sin(a) * 0.68]], 0.14, 0.05, d5); }
  bingkai(d5, -0.3, 3.9, 0.9, 0.65, cat(0x2b2f6b)); bintang(d5, -0.3, 3.9, 0.3, 0xffe39a, 0.16);

  // 180 derajat: jendela kecil dan rak mainan
  const d6 = dindingKe(180);
  for (const [x, y, rr] of [[-1.2, 3.8, 0.75], [1.1, 3.0, 0.5]]) { m(new THREE.CircleGeometry(rr, 48), nyala(0x27337a), x, y, 0.04, d6).castShadow = false; m(new THREE.TorusGeometry(rr + 0.04, 0.13, 16, 64), krem, x, y, 0.08, d6); bintang(d6, x + rr * 0.3, y + rr * 0.25, rr * 0.18, 0xfff0c0, 0.06); bintang(d6, x - rr * 0.35, y - rr * 0.2, rr * 0.1, 0xfff0c0, 0.06); }
  liuk(kayuMuda, [[-2.2, 1.95, 0.4], [0, 1.82, 0.46], [2.2, 1.95, 0.4]], 0.09, 0.09, d6);
  [[-1.6, toska], [-0.8, jingga], [0.1, pink], [1.5, perak]].forEach(([x, w], i) => { batu(w, x, 2.2, 0.45, 0.24, 0.26, 0.22, d6); bola(w, 0.15, x, 2.55, 0.45, d6); if (i % 2 === 0) for (const k of [-1, 1]) { liuk(w, [[x + k * 0.07, 2.66, 0.45], [x + k * 0.16, 2.95, 0.45]], 0.022, 0.022, d6, 3); bola(emas, 0.05, x + k * 0.16, 2.96, 0.45, d6); } });

  // -135 derajat: peti mainan dan tanaman
  const d7 = dindingKe(-135);
  empuk(jingga, 2.1, 1.05, 1.15, 0.3, 0.6, 0.85, { r: 0.3, gembung: 0.08, induk: d7 }); empuk(kayuMuda, 2.25, 0.4, 1.25, 0.3, 1.24, 0.85, { r: 0.19, gembung: 0.14, induk: d7 }); bintang(d7, 0.3, 0.62, 0.28, 0xffe39a, 1.52);
  tanaman(-4.0, 7.0, 0.9);

  // karpet bulan, lampu planet gantung, bintang di plafon
  const karpet = kanvas(1024, 1024, (c) => { c.fillStyle = '#e7e2ff'; c.beginPath(); c.arc(512, 512, 510, 0, 7); c.fill(); c.fillStyle = '#cfc8f5'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(512 + (acak() - 0.5) * 700, 512 + (acak() - 0.5) * 700, 30 + acak() * 70, 0, 7); c.fill(); } });
  const kp = m(new THREE.CircleGeometry(2.6, 96), cat(0xffffff, { map: karpet, roughness: 1 }), 0.3, 0.03, 3.1); kp.rotation.x = -Math.PI / 2; kp.castShadow = false;
  liuk(perak, [[0.4, 7.4, 2.6], [0.4, 6.0, 2.6]], 0.015, 0.015).castShadow = false;
  bola(nyala(0xffd9a0), 0.45, 0.4, 5.6, 2.6).castShadow = false; const cincin = m(new THREE.TorusGeometry(0.75, 0.05, 10, 64), emas, 0.4, 5.6, 2.6); cincin.rotation.set(1.3, 0.3, 0); cincin.castShadow = false;
  for (let i = 0; i < 8; i++) liuk(kayu, [[Math.sin(i * Math.PI / 4 + 0.39) * (R - 0.1), 6.0, 3 - Math.cos(i * Math.PI / 4 + 0.39) * (R - 0.1)], [Math.sin(i * Math.PI / 4 + 0.39) * R * 0.6, 7.05, 3 - Math.cos(i * Math.PI / 4 + 0.39) * R * 0.6], [0, 7.45, 3]], 0.14, 0.09).castShadow = false;
  const atap = m(new THREE.CircleGeometry(R, 8, Math.PI / 8), cat(0x3b3272, { emissive: 0x141040 }), 0, 7.5, 3); atap.rotation.x = Math.PI / 2; atap.castShadow = false;
  for (let i = 0; i < 26; i++) { const a = acak() * 6.28, k = 1 + acak() * 5; const b = bintang(g, 0, 0, 0.07 + acak() * 0.09); b.position.set(Math.cos(a) * k, 7.46, 3 + Math.sin(a) * k); b.rotation.x = Math.PI / 2; }
  return g;
}
