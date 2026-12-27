// Ruang tamu. Satu file, satu tempat.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { acak, ulangAcak, kanvas, cat, ubin } from './alat.js';

export function ruangTamu(scene) {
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

  const DZ = -4;
  const dinding = cat(0xffffff, { map: ubin('#4f8a86', 0.018, 0.25, 0.25) });
  const krem = cat(0xeadfc8, { roughness: 0.6 }), kayu = cat(0x6e4128, { roughness: 0.45 }), kayuMuda = cat(0xa66a3c, { roughness: 0.5 });
  const emas = cat(0xc99a4b, { metalness: 0.7, roughness: 0.3 });
  // lantai papan
  const lantai = kanvas(1024, 1024, (c) => {
    for (let i = 0; i < 8; i++) { let y = -acak() * 500; while (y < 1024) { const p = 320 + acak() * 420, t = acak();
      c.fillStyle = `hsl(${24 + t * 6},${48 + t * 8}%,${31 + t * 10}%)`; c.fillRect(i * 128, y, 128, p);
      for (let k = 0; k < 26; k++) { c.strokeStyle = `rgba(60,28,10,${0.05 + acak() * 0.1})`; c.lineWidth = 1 + acak() * 2; const x = i * 128 + acak() * 128; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 8 - acak() * 16, y + p * 0.3, x + 8 - acak() * 16, y + p * 0.7, x, y + p); c.stroke(); }
      c.fillStyle = 'rgba(35,15,5,.6)'; c.fillRect(i * 128, y, 128, 3); c.fillRect(i * 128, y, 3, p); y += p; } }
  }, 4, 3);
  const l = m(new THREE.PlaneGeometry(22, 18), cat(0xffffff, { map: lantai, roughness: 0.42 }), 0, 0, 3); l.rotation.x = -Math.PI / 2; l.castShadow = false;

  // bukaan berbentuk telur (tidak simetris) untuk jendela dan pintu
  const telur = (p, x, b, l, t, miring = 0) => { const r = l / 2;
    p.moveTo(x - r * 0.9, b); p.quadraticCurveTo(x, b - (b ? 0.1 : 0), x + r * 0.9, b);
    p.bezierCurveTo(x + r * 1.08, b + t * 0.35, x + r * 1.05, b + t * 0.7, x + r * 0.82 + miring, b + t * 0.83);
    p.bezierCurveTo(x + r * 0.5 + miring, b + t * 1.06, x - r * 0.45 + miring, b + t * 1.07, x - r * 0.82 + miring, b + t * 0.83);
    p.bezierCurveTo(x - r * 1.08, b + t * 0.65, x - r * 1.04, b + t * 0.3, x - r * 0.9, b); return p; };
  const JX = -3.3, JB = 1.75, JL = 3.1, JT = 3.55, PX = 5.15, PL = 2.35, PT = 4.45;
  const bentuk = new THREE.Shape(); bentuk.moveTo(-10, 0); bentuk.lineTo(10, 0); bentuk.lineTo(10, 7.4); bentuk.lineTo(-10, 7.4); bentuk.lineTo(-10, 0);
  bentuk.holes.push(telur(new THREE.Path(), JX, JB, JL, JT, 0.12), telur(new THREE.Path(), PX, 0, PL, PT, -0.12));
  m(new THREE.ExtrudeGeometry(bentuk, { depth: 0.35, bevelEnabled: false, curveSegments: 48 }), dinding, 0, 0, DZ - 0.35);
  for (const [x, b, l, t, mr, tb] of [[JX, JB, JL, JT, 0.12, 0.17], [PX, 0, PL, PT, -0.12, 0.2]]) {
    const titik = telur(new THREE.Path(), x, b, l, t, mr).getSpacedPoints(90).map((v) => new THREE.Vector3(v.x, v.y, DZ + 0.02));
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik.slice(0, -1), true), 200, tb, 16, true); m(geo, krem, 0, 0, 0);
  }
  liuk(krem, [[JX + 0.05, JB, DZ - 0.1], [JX - 0.08, JB + 1.8, DZ - 0.1], [JX + 0.12, JB + JT + 0.05, DZ - 0.1]], 0.06, 0.04);
  liuk(krem, [[JX - 1.55, JB + 1.25, DZ - 0.1], [JX, JB + 1.4, DZ - 0.1], [JX + 1.55, JB + 1.2, DZ - 0.1]], 0.04, 0.04);
  liuk(krem, [[JX - 1.55, JB + 2.45, DZ - 0.1], [JX, JB + 2.65, DZ - 0.1], [JX + 1.55, JB + 2.4, DZ - 0.1]], 0.04, 0.04);
  liuk(kayuMuda, [[JX - 1.85, JB - 0.1, DZ + 0.2], [JX, JB - 0.24, DZ + 0.34], [JX + 1.85, JB - 0.1, DZ + 0.2]], 0.12, 0.12);
  // pemandangan luar: langit senja, bukit, planet bercincin
  const luar = kanvas(1024, 1024, (c) => {
    const a = c.createLinearGradient(0, 0, 0, 1024); a.addColorStop(0, '#5d86c9'); a.addColorStop(0.55, '#f4b48a'); a.addColorStop(1, '#ffdfa8'); c.fillStyle = a; c.fillRect(0, 0, 1024, 1024);
    c.fillStyle = '#ffe9d0'; c.beginPath(); c.arc(400, 360, 82, 0, 7); c.fill(); c.strokeStyle = '#fff3e0'; c.lineWidth = 16; c.beginPath(); c.ellipse(400, 360, 150, 34, -0.35, 0, 7); c.stroke();
    for (const [y, w] of [[690, '#9a7f9e'], [780, '#6f7f7a'], [870, '#4c6a55']]) { c.fillStyle = w; c.beginPath(); c.moveTo(0, 1024); for (let x = 0; x <= 1024; x += 16) c.lineTo(x, y + Math.sin(x / 120 + y) * 46); c.lineTo(1024, 1024); c.fill(); }
  });
  const pl = m(new THREE.PlaneGeometry(5.6, 6.2), new THREE.MeshBasicMaterial({ map: luar }), JX, 3.55, DZ - 1.1); pl.castShadow = false;

  // lorong hangat di balik pintu
  m(new THREE.PlaneGeometry(4, 6), cat(0xd9955a, { emissive: 0x5a2c10 }), PX + 0.4, 3, DZ - 2.2).castShadow = false;
  putar(kayu, [[0, 0], [0.55, 0], [0.3, 0.2], [0.18, 0.55], [0.45, 0.95], [0.75, 1.02], [0.75, 1.1], [0, 1.12]], PX + 0.5, 0, DZ - 1.6);
  putar(cat(0x2f6f7e, { roughness: 0.3 }), [[0, 0], [0.14, 0.02], [0.34, 0.25], [0.3, 0.45], [0.09, 0.6], [0.17, 0.75]], PX + 0.5, 1.12, DZ - 1.6);

  // panel bawah bergelombang (bukan garis lurus) dan lengkung plafon
  for (const [a, b] of [[-10, PX - PL / 2 - 0.12], [PX + PL / 2 + 0.12, 10]]) {
    const n = Math.max(1, Math.round((b - a) / 1.7)), w = (b - a) / n, sh = new THREE.Shape(); sh.moveTo(a, 0); sh.lineTo(a, 1.25);
    const atasnya = [[a, 1.25, DZ + 0.14]];
    for (let i = 0; i < n; i++) { const x = a + i * w; sh.bezierCurveTo(x + w * 0.3, 1.62, x + w * 0.7, 1.62, x + w, 1.25); for (const t of [0.25, 0.5, 0.75, 1]) atasnya.push([x + w * t, 1.25 + 0.37 * 3 * t * (1 - t), DZ + 0.14]); }
    sh.lineTo(b, 0); tebal(krem, sh, 0.02, 0, 0, DZ + 0.02, 0.04);
    liuk(kayuMuda, atasnya, 0.075, 0.075, g, 160); liuk(kayuMuda, [[a, 0.08, DZ + 0.14], [b, 0.08, DZ + 0.14]], 0.1, 0.1, g, 4);
  }
  for (const x of [-6.6, -2.2, 2.2, 6.6]) liuk(kayu, [[x - 2.3, 5.75, DZ + 0.15], [x - 1.2, 6.45, DZ + 0.2], [x, 6.62, DZ + 0.22], [x + 1.2, 6.45, DZ + 0.2], [x + 2.3, 5.75, DZ + 0.15]], 0.16, 0.16).castShadow = false;
  // tirai berlipat
  const kain = cat(0xe0a23a, { roughness: 0.95, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(1, 4.5, 80, 60), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) / 4.5 + 0.5; const ikat = Math.exp(-(((v - 0.33) / 0.16) ** 2));
      const lebar = 0.95 - ikat * 0.55 + (1 - v) * 0.1; p.setX(i, s * (-(u * lebar)) + s * (ikat * 0.05)); p.setZ(i, Math.sin(u * Math.PI * 9) * 0.09 * (1 - ikat * 0.5)); }
    geo.computeVertexNormals(); m(geo, kain, JX + s * (JL / 2 + 0.68), 3.3, DZ + 0.34);
    const t = m(new THREE.TorusGeometry(0.22, 0.045, 12, 32), emas, JX + s * (JL / 2 + 0.47), 2.53, DZ + 0.34); t.rotation.x = Math.PI / 2; t.scale.y = 0.55;
  }
  tabung(emas, 0.045, 0.045, JL + 1.9, JX, 5.57, DZ + 0.38).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) bola(emas, 0.11, JX + s * (JL / 2 + 0.95), 5.57, DZ + 0.38);

  // perapian batu: cerobong gemuk yang menyempit dan sedikit miring
  const FX = 0.7;
  const plester = cat(0xffffff, { map: ubin('#d9b99a', 0.035, 0.5, 0.5), roughness: 0.95 });
  const hood = new THREE.Shape(); hood.moveTo(-1.55, 0);
  hood.bezierCurveTo(-1.75, 0.9, -1.25, 1.7, -1.3, 2.05); hood.bezierCurveTo(-1.3, 2.7, -0.5, 2.9, -0.48, 4.0); hood.bezierCurveTo(-0.46, 4.9, -0.5, 5.6, -0.62, 6.7);
  hood.lineTo(0.72, 6.7); hood.bezierCurveTo(0.6, 5.5, 0.55, 4.8, 0.66, 4.0); hood.bezierCurveTo(0.75, 2.9, 1.45, 2.7, 1.38, 2.05); hood.bezierCurveTo(1.3, 1.6, 1.8, 0.9, 1.6, 0);
  hood.lineTo(0.82, 0); hood.bezierCurveTo(1.0, 1.05, 0.55, 1.5, 0.02, 1.5); hood.bezierCurveTo(-0.55, 1.5, -0.95, 1.05, -0.8, 0); hood.lineTo(-1.55, 0);
  tebal(plester, hood, 0.3, FX, 0, DZ + 0.1, 0.13);
  const gelap = new THREE.Shape(); gelap.moveTo(-0.9, 0); gelap.bezierCurveTo(-1.05, 2.0, 1.1, 2.0, 0.9, 0);
  m(new THREE.ShapeGeometry(gelap, 40), cat(0x1c100c), FX, 0, DZ + 0.12);
  const batunya = [0xa9705a, 0xbd8a6c, 0x98685c, 0xc79a7a].map((w) => cat(w, { roughness: 0.95 }));
  for (let i = 0; i <= 10; i++) { const t = i / 10, a = Math.PI * (1 - t), x = Math.cos(a) * 0.92, y = 0.14 + Math.sin(a) ** 0.8 * 1.38 * (i === 0 || i === 10 ? 0 : 1) + (i === 1 || i === 9 ? 0.02 : 0);
    batu(batunya[i % 4], FX + x, y, DZ + 0.56, 0.2 + acak() * 0.06, 0.17 + acak() * 0.05, 0.17); }
  for (let i = 0; i < 7; i++) batu(batunya[(i + 1) % 4], FX - 1.35 + i * 0.45, 0.1, DZ + 0.85 + Math.sin(i / 6 * Math.PI) * 0.18, 0.27, 0.11, 0.3);
  for (const [a, b] of [[[-0.5, 0.26], [0.45, 0.4]], [[0.5, 0.25], [-0.4, 0.42]], [[-0.45, 0.22], [0.45, 0.22]]]) liuk(cat(0x3a2014), [[FX + a[0], a[1], DZ + 0.4], [FX + b[0], b[1], DZ + 0.5]], 0.09, 0.075);
  [[0, 0.3, 0.2, 0.95, 0xff6a1a, 0.42], [-0.24, 0.3, 0.13, 0.62, 0xff8a22, 0.46], [0.24, 0.3, 0.13, 0.55, 0xff8a22, 0.46], [0.02, 0.3, 0.1, 0.5, 0xffd35a, 0.62]].forEach(([x, y, r, h, w, z]) => {
    const o = putar(new THREE.MeshBasicMaterial({ color: w }), [[0, 0], [r, h * 0.22], [r * 0.7, h * 0.5], [r * 0.2, h * 0.8], [0, h]], FX + x, y, DZ + z); o.rotation.z = -x * 0.6; o.castShadow = false; });
  liuk(kayu, [[FX - 1.6, 2.2, DZ + 0.5], [FX - 0.6, 2.12, DZ + 0.72], [FX + 0.6, 2.16, DZ + 0.72], [FX + 1.65, 2.28, DZ + 0.48]], 0.14, 0.12);
  putar(cat(0x2d6d80, { roughness: 0.25 }), [[0, 0], [0.11, 0.01], [0.27, 0.2], [0.2, 0.38], [0.07, 0.52], [0.06, 0.66], [0.14, 0.74]], FX - 1.0, 2.28, DZ + 0.66);
  const jam = new THREE.Group(); jam.position.set(FX + 0.98, 2.62, DZ + 0.66); jam.rotation.z = -0.12; g.add(jam);
  batu(kayuMuda, 0, 0, 0, 0.29, 0.34, 0.14, jam); const muka = tabung(cat(0xfaf3e2), 0.2, 0.2, 0.04, 0, 0.02, 0.13, jam); muka.rotation.x = Math.PI / 2;
  liuk(cat(0x222222), [[0, 0.02, 0.17], [0, 0.15, 0.17]], 0.012, 0.006, jam, 2); liuk(cat(0x222222), [[0, 0.02, 0.17], [0.09, 0.0, 0.17]], 0.014, 0.008, jam, 2);
  // lukisan planet asal
  const lukisan = kanvas(768, 512, (c) => { c.fillStyle = '#1f2b57'; c.fillRect(0, 0, 768, 512); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,240,210,${0.3 + acak() * 0.6})`; c.beginPath(); c.arc(acak() * 768, acak() * 512, 1 + acak() * 3, 0, 7); c.fill(); }
    const a = c.createRadialGradient(330, 210, 20, 390, 270, 190); a.addColorStop(0, '#ffc7a6'); a.addColorStop(1, '#c14f6e'); c.fillStyle = a; c.beginPath(); c.arc(384, 260, 140, 0, 7); c.fill(); c.strokeStyle = '#f2c66b'; c.lineWidth = 20; c.beginPath(); c.ellipse(384, 270, 260, 55, -0.25, -0.15, Math.PI + 0.3); c.stroke(); });
  const oval = new THREE.Group(); oval.position.set(FX + 0.05, 3.85, DZ + 0.62); oval.rotation.z = 0.04; g.add(oval);
  const kanvasOval = m(new THREE.CircleGeometry(0.62, 64), cat(0xffffff, { map: lukisan }), 0, 0, 0, oval); kanvasOval.scale.x = 1.2;
  const bk = m(new THREE.TorusGeometry(0.66, 0.085, 20, 80), emas, 0, 0, 0.01, oval); bk.scale.x = 1.2;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; bola(emas, 0.11, Math.cos(a) * 0.8, Math.sin(a) * 0.66, 0.04, oval); }

  // sofa empuk: sandaran bergelombang, lengan gulung, kaki melengkung
  const beludru = cat(0xffffff, { map: ubin('#a8434c', 0.04, 2, 2), roughness: 0.95 });
  const s = new THREE.Group(); s.position.set(-3.6, 0, -2.6); s.rotation.y = 0.12; g.add(s);
  const punggung = new THREE.Shape(); punggung.moveTo(-1.55, 0); punggung.bezierCurveTo(-1.85, 0.9, -1.5, 1.45, -0.85, 1.3); punggung.bezierCurveTo(-0.45, 1.2, -0.35, 1.75, 0, 1.75); punggung.bezierCurveTo(0.35, 1.75, 0.45, 1.2, 0.85, 1.3); punggung.bezierCurveTo(1.5, 1.45, 1.85, 0.9, 1.55, 0);
  tebal(beludru, punggung, 0.14, 0, 0.55, -0.6, 0.17, s).rotation.x = -0.1;
  empuk(beludru, 3.15, 0.48, 1.3, 0, 0.55, 0.02, { r: 0.24, gembung: 0.07, induk: s });
  for (const k of [-1, 1]) {
    empuk(beludru, 1.42, 0.34, 1.05, k * 0.72, 0.9, 0.14, { r: 0.17, gembung: 0.09, induk: s });
    liuk(beludru, [[k * 1.55, 0.55, 0.62], [k * 1.66, 0.95, 0.62], [k * 1.72, 1.2, 0.3], [k * 1.62, 1.28, -0.45]], 0.24, 0.25, s);
    liuk(kayu, [[k * 1.35, 0.4, 0.45], [k * 1.55, 0.2, 0.55], [k * 1.48, 0.04, 0.66]], 0.11, 0.045, s);
  }
  empuk(cat(0xe9b24a), 0.72, 0.66, 0.26, -0.98, 1.38, -0.08, { r: 0.13, gembung: 0.1, induk: s }).rotation.set(-0.2, 0.15, 0.25);
  empuk(cat(0x2f6f7e), 0.66, 0.6, 0.24, 1.02, 1.34, -0.08, { r: 0.12, gembung: 0.1, induk: s }).rotation.set(-0.2, -0.2, -0.2);

  // rak buku melengkung seperti batang pohon
  const RX = 3.0;
  const luarRak = (p) => { p.moveTo(-0.72, 0); p.bezierCurveTo(-1.05, 0.9, -0.55, 1.9, -0.82, 2.7); p.bezierCurveTo(-0.95, 3.45, -0.3, 3.85, 0.15, 3.75); p.bezierCurveTo(0.85, 3.6, 0.92, 3.0, 0.75, 2.4); p.bezierCurveTo(0.6, 1.6, 1.05, 0.8, 0.78, 0); return p; };
  const belakang = luarRak(new THREE.Shape()); m(new THREE.ShapeGeometry(belakang, 40), cat(0x55301d), RX, 0.02, DZ + 0.18);
  liuk(kayu, belakang.getSpacedPoints(40).map((v) => [RX + v.x, v.y, DZ + 0.42]), 0.13, 0.13, g, 160);
  const buku = [0x9c3d3d, 0xe8d6a8, 0x33586e, 0xd9883b, 0x5f7f52, 0x6d4a72].map((w) => cat(w));
  [[0.28, -0.74, 0.74], [1.04, -0.73, 0.75], [1.8, -0.66, 0.66], [2.55, -0.75, 0.7]].forEach(([y, a, b], t) => {
    const dy = (u) => -0.06 * Math.sin(u * Math.PI) + (t % 2 ? 0.05 : -0.05) * (u - 0.5);
    liuk(kayuMuda, [0, 0.25, 0.5, 0.75, 1].map((u) => [RX + a + (b - a) * u, y + dy(u), DZ + 0.46]), 0.07, 0.07);
    let x = a + 0.17;
    while (x < b - 0.2) { const w = 0.09 + acak() * 0.07, h = 0.36 + acak() * 0.22; if (acak() < 0.14) { x += 0.2; continue; }
      empuk(buku[Math.floor(acak() * 6)], w, h, 0.34, RX + x + w / 2, y + dy((x - a) / (b - a)) + 0.06 + h / 2, DZ + 0.4, { r: 0.035, gembung: 0.008 }).rotation.z = (acak() - 0.5) * 0.14; x += w + 0.025; }
  });
  batu(cat(0xd9883b, { roughness: 0.4 }), RX + 0.05, 3.32, DZ + 0.42, 0.22, 0.19, 0.2);
  // karpet anyaman
  const karpet = kanvas(1024, 1024, (c) => { const w = ['#e9dcc0', '#2f6f7e', '#e9dcc0', '#c9764a', '#e9dcc0', '#d9c59d']; [510, 450, 405, 330, 300, 180].forEach((r, i) => { c.fillStyle = w[i]; c.beginPath(); c.arc(512, 512, r, 0, 7); c.fill(); });
    for (let r = 20; r < 505; r += 13) { c.strokeStyle = 'rgba(60,40,20,.16)'; c.lineWidth = 3; c.setLineDash([14, 7]); c.beginPath(); c.arc(512, 512, r, 0, 7); c.stroke(); } });
  const gumpal = new THREE.Shape(); gumpal.absellipse(0, 0, 3.7, 2.65, 0, Math.PI * 2);
  const gk = new THREE.CircleGeometry(1, 128); const pk = gk.attributes.position;
  for (let i = 1; i < pk.count; i++) { const a = Math.atan2(pk.getY(i), pk.getX(i)), r = 1 + 0.045 * Math.sin(a * 3 + 1) + 0.025 * Math.sin(a * 5); pk.setXY(i, pk.getX(i) * r * 3.65, pk.getY(i) * r * 2.6); }
  const kp = m(gk, cat(0xffffff, { map: karpet, roughness: 1 }), 0.1, 0.03, 0.2); kp.rotation.x = -Math.PI / 2; kp.castShadow = false;

  // meja kaki meliuk dan lampu baca bertudung miring (kanan)
  putar(kayuMuda, [[0, 0.98], [0.5, 0.99], [0.62, 1.04], [0.58, 1.1], [0, 1.11]], 3.75, 0, -2.3);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5, cx = Math.cos(a), cz = Math.sin(a); liuk(kayu, [[3.75, 1.0, -2.3], [3.75 + cx * 0.08, 0.65, -2.3 + cz * 0.08], [3.75 + cx * 0.4, 0.28, -2.3 + cz * 0.4], [3.75 + cx * 0.45, 0.05, -2.3 + cz * 0.45]], 0.085, 0.045); }
  putar(cat(0x2f6f7e, { roughness: 0.25 }), [[0, 0], [0.18, 0.02], [0.27, 0.18], [0.16, 0.34], [0.04, 0.42], [0.04, 0.56]], 3.75, 1.11, -2.3);
  const kap = putar(cat(0xffdfa6, { emissive: 0xffa645, emissiveIntensity: 0.7, side: THREE.DoubleSide }), [[0.47, 0], [0.38, 0.14], [0.27, 0.34], [0.13, 0.5]], 3.75, 1.56, -2.3); kap.castShadow = false; kap.rotation.z = -0.14;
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
  tanaman(-6.1, -1.3, 1.2);

  // lampu gantung berbentuk lonceng dengan tali melengkung
  liuk(cat(0x333333), [[-1.2, 6.6, -1.2], [-1.0, 6.0, -1.2], [-0.9, 5.6, -1.2]], 0.018, 0.018).castShadow = false;
  const kubah = putar(cat(0xd9883b, { roughness: 0.35, side: THREE.DoubleSide }), [[0.66, 0], [0.55, 0.06], [0.44, 0.22], [0.36, 0.45], [0.16, 0.56], [0, 0.57]], -0.9, 5.08, -1.2); kubah.castShadow = false;
  bola(new THREE.MeshBasicMaterial({ color: 0xfff0c8 }), 0.16, -0.9, 5.12, -1.2).castShadow = false;

  // lubang tikus
  const lb = new THREE.Shape(); lb.moveTo(-0.38, 0); lb.bezierCurveTo(-0.45, 0.85, 0.35, 0.95, 0.4, 0);
  m(new THREE.ShapeGeometry(lb, 30), new THREE.MeshBasicMaterial({ color: 0x140a06 }), 7.0, 0, DZ + 0.13).castShadow = false;
  liuk(kayu, lb.getSpacedPoints(20).map((v) => [7.0 + v.x, v.y, DZ + 0.14]), 0.05, 0.05);

  // ---- tiga dinding lain dan plafon, supaya kamera bebas menghadap ke mana saja ----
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

  // kiri: pintu ke kamar dan jendela bulat dengan tempat duduk
  const kiri = sisi(-10, 3, Math.PI / 2, 14, [[3.6, 0, 2.3, 4.4, -0.12]]);
  lorongHangat(kiri, 3.6);
  m(new THREE.CircleGeometry(1.45, 64), new THREE.MeshBasicMaterial({ color: 0xbcd3ee }), -2, 3.5, 0.03, kiri).castShadow = false;
  m(new THREE.TorusGeometry(1.5, 0.19, 18, 90), krem, -2, 3.5, 0.06, kiri);
  liuk(krem, [[-2, 2.05, 0.08], [-2.12, 3.5, 0.08], [-2, 4.95, 0.08]], 0.05, 0.05, kiri); liuk(krem, [[-3.45, 3.5, 0.08], [-2, 3.64, 0.08], [-0.55, 3.5, 0.08]], 0.05, 0.05, kiri);
  empuk(kayuMuda, 3.6, 0.6, 1.2, -2, 0.35, 0.65, { r: 0.25, gembung: 0.05, induk: kiri });
  empuk(cat(0x2f6f7e), 3.4, 0.28, 1.05, -2, 0.8, 0.65, { r: 0.14, gembung: 0.08, induk: kiri });
  for (const [dx, w] of [[-1.35, 0xe9b24a], [1.3, 0xa8434c]]) empuk(cat(w), 0.7, 0.65, 0.28, -2 + dx, 1.3, 0.35, { r: 0.14, gembung: 0.1, induk: kiri }).rotation.z = dx * 0.15;
  bingkaiOval(kiri, 0.9, 3.9, 0.55, 0.75, 0x6d4a72);

  // kanan: pintu lengkung ke dapur dan lemari bergaya melengkung
  const kanan = sisi(10, 3, -Math.PI / 2, 14, [[-3.2, 0, 2.7, 4.6, 0.14]]);
  lorongHangat(kanan, -3.2);
  const lm = new THREE.Shape(); lm.moveTo(-1.3, 0.25); lm.bezierCurveTo(-1.6, 1.4, -0.95, 2.2, -1.15, 3.2); lm.bezierCurveTo(-0.9, 4.2, 0.9, 4.2, 1.15, 3.2); lm.bezierCurveTo(0.95, 2.2, 1.6, 1.4, 1.3, 0.25); lm.lineTo(-1.3, 0.25);
  tebal(kayu, lm, 0.6, 2.2, 0, 0.12, 0.1, kanan);
  liuk(kayuMuda, [[2.2, 0.4, 0.86], [2.14, 2, 0.86], [2.22, 3.6, 0.86]], 0.04, 0.04, kanan);
  for (const k of [-1, 1]) { bola(emas, 0.09, 2.2 + k * 0.22, 1.9, 0.9, kanan); liuk(kayu, [[2.2 + k * 1, 0.4, 0.55], [2.2 + k * 1.2, 0.15, 0.7], [2.2 + k * 1.15, 0.03, 0.85]], 0.12, 0.05, kanan); }
  bingkaiOval(kanan, -0.3, 3.8, 0.75, 0.6, 0x33586e); bingkaiOval(kanan, 4.9, 3.6, 0.5, 0.65, 0xd9883b);

  // depan: pintu masuk, gantungan jaket, dua jendela kecil
  const depan = sisi(0, 10, Math.PI, 20, []);
  const daunPintu = telur(new THREE.Shape(), 0, 0, 2.5, 4.6, 0.1); tebal(kayuMuda, daunPintu, 0.1, 0, 0, 0.05, 0.07, depan);
  const kusen = telur(new THREE.Path(), 0, 0, 2.7, 4.75, 0.1).getSpacedPoints(80).map((v) => [v.x, v.y, 0.18]); liuk(kayu, kusen, 0.17, 0.17, depan, 200);
  m(new THREE.CircleGeometry(0.42, 40), new THREE.MeshBasicMaterial({ color: 0xbcd3ee }), 0.02, 3.3, 0.25, depan); m(new THREE.TorusGeometry(0.45, 0.09, 14, 48), emas, 0.02, 3.3, 0.27, depan); bola(emas, 0.13, 0.8, 2.1, 0.32, depan);
  for (const x of [-5.2, 5.2]) { m(new THREE.CircleGeometry(0.85, 48), new THREE.MeshBasicMaterial({ color: 0xbcd3ee }), x, 3.6, 0.03, depan); m(new THREE.TorusGeometry(0.9, 0.14, 16, 64), krem, x, 3.6, 0.06, depan); liuk(krem, [[x, 2.75, 0.08], [x + 0.08, 3.6, 0.08], [x, 4.45, 0.08]], 0.045, 0.045, depan); }
  liuk(kayu, [[2.8, 0.1, 0.7], [2.68, 1.6, 0.7], [2.85, 3.1, 0.7]], 0.13, 0.08, depan);
  for (const [dx, y] of [[-0.55, 3.05], [0.55, 3.2], [-0.35, 2.4]]) liuk(kayu, [[2.8, y - 0.45, 0.7], [2.8 + dx * 0.7, y - 0.35, 0.7], [2.8 + dx, y, 0.7]], 0.065, 0.05, depan);
  for (let i = 0; i < 3; i++) { const a = i * 2.1; liuk(kayu, [[2.8, 0.4, 0.7], [2.8 + Math.cos(a) * 0.4, 0.2, 0.7 + Math.sin(a) * 0.3], [2.8 + Math.cos(a) * 0.55, 0.04, 0.7 + Math.sin(a) * 0.4]], 0.09, 0.05, depan); }
  empuk(cat(0xd9883b), 0.75, 1.5, 0.35, 3.3, 2.2, 0.55, { r: 0.17, gembung: 0.06, induk: depan }).rotation.z = 0.08;
  tanaman(-7.8, 8.6, 1.4); tanaman(8.3, 8.4, 1.1);

  // plafon (hanya terlihat dari dalam) dan balok melengkung
  const atap = m(new THREE.PlaneGeometry(20, 14), cat(0xe4d2b4, { side: THREE.FrontSide }), 0, 7.4, 3); atap.rotation.x = Math.PI / 2; atap.castShadow = false;
  return g;
}
