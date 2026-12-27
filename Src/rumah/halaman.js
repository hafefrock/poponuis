// Halaman depan, belakang, dan rumah besar. Satu file, satu tempat.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { acak, ulangAcak, kanvas, cat, ubin } from './alat.js';

export function halaman(scene) {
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
  const krem = cat(0xf2e6cc, { roughness: 0.6 }), kayu = cat(0x6e4128, { roughness: 0.55 }), kayuMuda = cat(0xa66a3c, { roughness: 0.6 });
  const emas = cat(0xc99a4b, { metalness: 0.7, roughness: 0.3 }), perak = cat(0xb9c4da, { metalness: 0.65, roughness: 0.28 });
  const merah = cat(0xc4503c, { roughness: 0.55 }), toska = cat(0x3f8f86, { roughness: 0.5 }), putih = cat(0xfaf6ec, { roughness: 0.6 });
  const nyala = (w) => new THREE.MeshBasicMaterial({ color: w });
  const tanpaBayang = (o) => { o.castShadow = o.receiveShadow = false; return o; };

  // langit, awan, planet
  const langit = kanvas(1024, 512, (c) => { const a = c.createLinearGradient(0, 0, 0, 512); a.addColorStop(0, '#3f78c9'); a.addColorStop(0.42, '#9fd0ef'); a.addColorStop(0.5, '#ffe6c2'); a.addColorStop(1, '#ffe6c2'); c.fillStyle = a; c.fillRect(0, 0, 1024, 512);
    c.fillStyle = 'rgba(255,255,255,.92)'; for (let i = 0; i < 18; i++) { const x = acak() * 1024, y = 120 + acak() * 105; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + k * 14 - 28, y - Math.sin(k / 4 * Math.PI) * 8, 15, 8 + Math.sin(k / 4 * Math.PI) * 6, 0, 0, 7); c.fill(); } } });
  tanpaBayang(m(new THREE.SphereGeometry(140, 48, 32), new THREE.MeshBasicMaterial({ map: langit, side: THREE.BackSide }), 0, 0, 0));
  for (const sz of [-1, 1]) { tanpaBayang(bola(nyala(0xffd9c4), 6, sz * -55, 48, sz * -105)); const cc = tanpaBayang(m(new THREE.TorusGeometry(10, 0.5, 10, 90), nyala(0xfff0d6), sz * -55, 48, sz * -105)); cc.rotation.set(1.25, 0.4, 0); }
  const rumput = kanvas(1024, 1024, (c) => { c.fillStyle = '#6fa84e'; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 9000; i++) { c.strokeStyle = ['#5f9845', '#82bb58', '#96c865', '#589040'][i % 4]; c.lineWidth = 3; const x = acak() * 1024, y = acak() * 1024; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (acak() - 0.5) * 8, y - 6 - acak() * 10); c.stroke(); } }, 34, 34);
  const tanah = m(new THREE.CircleGeometry(138, 96), cat(0xffffff, { map: rumput, roughness: 1 }), 0, 0, 0); tanah.rotation.x = -Math.PI / 2; tanah.castShadow = false;
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + 0.1, r = 18 + acak() * 12; const b = tanpaBayang(bola(cat(i % 2 ? 0x6c9a62 : 0x80a878, { roughness: 1 }), r, Math.cos(a) * 105, -r * 0.6, Math.sin(a) * 105)); b.scale.x = 1.3; }
  const batunya = [0xd8c3a0, 0xc9ad8c, 0xe2d2b4].map((w) => cat(w, { roughness: 0.95 }));

  // ---- alat bangunan: badan bersudut membulat dan atap melandai ----
  const bulat = (v, p) => Math.sign(v) * Math.abs(v) ** p;
  const cangkang = (mat, cincin, x, y, z, p, induk = g) => {   // cincin: [setengah lebar, tinggi, setengah dalam]
    const N = 128, pos = [], uv = [], idx = [];
    cincin.forEach(([sx, sy, sz], j) => { for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; pos.push(sx * bulat(Math.cos(a), p), sy, sz * bulat(Math.sin(a), p)); uv.push(i / N * 8, sy / 4); } });
    for (let j = 0; j < cincin.length - 1; j++) for (let i = 0; i < N; i++) { const k = j * (N + 1) + i; idx.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    return m(geo, mat, x, y, z, induk);
  };
  const lingkar = (mat, sx, sz, y, tebalnya, x, z, p) => liuk(mat, Array.from({ length: 65 }, (_, i) => { const a = i / 64 * Math.PI * 2; return [x + sx * bulat(Math.cos(a), p), y, z + sz * bulat(Math.sin(a), p)]; }), tebalnya, tebalnya, g, 220);
  const tembok = cat(0xffffff, { map: ubin('#ecd2ac', 0.03, 1, 1), roughness: 0.95, side: THREE.DoubleSide });
  const tembok2 = cat(0xffffff, { map: ubin('#d98c6a', 0.03, 1, 1), roughness: 0.95, side: THREE.DoubleSide });
  const genteng = cat(0xffffff, { map: kanvas(512, 512, (c) => { c.fillStyle = '#2f6f7e'; c.fillRect(0, 0, 512, 512); for (let j = 0; j < 9; j++) for (let i = -1; i < 9; i++) { const x = i * 64 + (j % 2) * 32, y = j * 57; c.fillStyle = ['#347b8a', '#2b6675', '#3d8894'][Math.floor(acak() * 3)]; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 62, y); c.lineTo(x + 62, y + 40); c.arc(x + 31, y + 40, 31, 0, Math.PI); c.fill(); c.strokeStyle = 'rgba(8,30,40,.5)'; c.lineWidth = 4; c.stroke(); } }, 2, 2), roughness: 0.5, side: THREE.DoubleSide });
  const batuDasar = cat(0xb89a82, { roughness: 1 });
  const blok = (x, z, w, d, h, warna, p = 0.22) => {
    cangkang(warna, [[w / 2 + 0.35, 0, d / 2 + 0.35], [w / 2 - 0.1, 1.2, d / 2 - 0.1], [w / 2 - 0.3, h * 0.55, d / 2 - 0.3], [w / 2, h, d / 2]], x, 0, z, p);
    lingkar(batuDasar, w / 2 + 0.3, d / 2 + 0.3, 0.3, 0.45, x, z, p); lingkar(krem, w / 2 - 0.18, d / 2 - 0.18, h * 0.5, 0.22, x, z, p); lingkar(krem, w / 2 + 0.1, d / 2 + 0.1, h - 0.1, 0.3, x, z, p);
  };
  const atapLandai = (x, z, w, d, y, tinggi, punggung, p = 0.4) => {
    const cincin = Array.from({ length: 17 }, (_, i) => { const t = i / 16, k = (1 - t) ** 1.7; return [punggung + (w / 2 + 1.3 - punggung) * k, tinggi * t + (i === 0 ? 0.35 : 0), 0.06 + (d / 2 + 1.3) * k]; });
    cangkang(genteng, cincin, x, y, z, p); lingkar(kayu, w / 2 + 1.3, d / 2 + 1.36, y + 0.35, 0.28, x, z, p);
    if (punggung > 0.5) liuk(kayu, [[x - punggung, y + tinggi + 0.1, z], [x, y + tinggi - 0.25, z], [x + punggung, y + tinggi + 0.1, z]], 0.3, 0.3);
    for (const k of punggung > 0.5 ? [-1, 1] : [0]) { bola(emas, 0.45, x + k * punggung, y + tinggi + 0.35, z); liuk(emas, [[x + k * punggung, y + tinggi + 0.6, z], [x + k * punggung, y + tinggi + 1.7, z]], 0.09, 0.03, g, 3); }
  };
  // jendela lengkung: (x, y bawah, z permukaan, arah hadap)
  const jendelaLuar = (x, y, z, ry, lebar, tinggi, daun = false) => {
    const d = new THREE.Group(); d.position.set(x, y, z); d.rotation.y = ry; g.add(d);
    const sh = telur(new THREE.Shape(), 0, 0, lebar, tinggi); tanpaBayang(m(new THREE.ShapeGeometry(sh, 24), nyala(0x8fc6ea), 0, 0, 0.12, d));
    liuk(krem, telur(new THREE.Path(), 0, 0, lebar + 0.1, tinggi + 0.05).getSpacedPoints(40).map((v) => [v.x, v.y, 0.18]), 0.19, 0.19, d, 90);
    liuk(krem, [[0, 0.05, 0.18], [0.06, tinggi / 2, 0.18], [0, tinggi - 0.05, 0.18]], 0.06, 0.06, d, 8); liuk(krem, [[-lebar / 2, tinggi * 0.52, 0.18], [0, tinggi * 0.56, 0.18], [lebar / 2, tinggi * 0.52, 0.18]], 0.06, 0.06, d, 8);
    empuk(kayuMuda, lebar + 0.7, 0.28, 0.6, 0, -0.18, 0.3, { r: 0.13, gembung: 0.02, induk: d });
    if (daun) for (const k of [-1, 1]) empuk(cat(0xd9883b), lebar * 0.32, tinggi * 0.8, 0.16, k * (lebar * 0.72), tinggi * 0.45, 0.2, { r: 0.2, gembung: 0.04, induk: d });
  };

  // ---- rumah besar di tengah (depan menghadap +z, belakang menghadap -z) ----
  blok(0, 0, 22, 17, 14.4, tembok);
  atapLandai(0, 0, 22, 17, 14.2, 8.5, 4.5);
  blok(17, 0.5, 14, 14, 8.6, tembok2);
  atapLandai(17.4, 0.5, 14, 14, 8.4, 6.2, 3);
  // menara bundar di kiri (kamar Poponuis di lantai atas)
  blok(-16, 1, 12, 12, 16.5, tembok2, 0.85);
  cangkang(genteng, [[7.6, 0.4, 7.6], [6.2, 1.2, 6.2], [5.6, 3.2, 5.6], [4.6, 5.4, 4.6], [2.6, 7.4, 2.6], [1.0, 9.0, 1.0], [0.25, 11.2, 0.25], [0.02, 11.8, 0.02]], -16, 16.3, 1, 1);
  lingkar(kayu, 7.6, 7.6, 16.7, 0.28, -16, 1, 1); bola(emas, 0.6, -16, 28.4, 1);
  // kubah kaca di atap tengah
  putar(krem, [[3.0, 0], [3.0, 1.6], [3.25, 1.9], [0, 1.9]], 0, 20.3, 0);
  putar(cat(0x9fe8f0, { roughness: 0.05, metalness: 0.5, emissive: 0x1d5560 }), [[2.75, 0], [2.6, 1.0], [1.9, 2.1], [0.9, 2.7], [0, 2.85]], 0, 22.1, 0); bola(emas, 0.4, 0, 25.2, 0);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; liuk(emas, [[Math.cos(a) * 2.8, 22.2, Math.sin(a) * 2.8], [Math.cos(a) * 2.0, 24.2, Math.sin(a) * 2.0], [0, 25.0, 0]], 0.08, 0.06, g, 16); }

  // jendela depan dan belakang
  for (const [z, ry] of [[8.45, 0], [-8.45, Math.PI]]) {
    for (const x of [-7, -2.5, 2.5, 7]) jendelaLuar(x, 8.6, z * 0.985, ry, 2.4, 3.8, true);
    for (const x of [-7, 7]) jendelaLuar(x, 2.0, z * 0.985, ry, 3.0, 4.2);
  }
  for (const [z, ry] of [[7.3, 0], [-6.3, Math.PI]]) for (const x of [13.5, 17, 20.5]) jendelaLuar(x, 2.0, z, ry, 2.3, 4.3);
  for (const y of [2.2, 8.9]) { jendelaLuar(-16, y, 6.9, 0, 2.4, 3.8); jendelaLuar(-16, y, -4.9, Math.PI, 2.4, 3.8); jendelaLuar(-21.85, y, 1, -Math.PI / 2, 2.4, 3.8); }
  jendelaLuar(23.9, 2.0, 0.5, Math.PI / 2, 3.0, 4.2);
  for (const x of [-11.0, 11.0]) for (const z of [3, -3]) jendelaLuar(x, 9.2, z, Math.sign(x) * Math.PI / 2, 1.8, 3);

  // teras depan: kanopi melengkung, tiang, balkon, pintu besar
  const pintu = (x, z, ry, warna, lebar, tinggi) => { const d = new THREE.Group(); d.position.set(x, 0.4, z); d.rotation.y = ry; g.add(d);
    tebal(cat(warna, { roughness: 0.5 }), telur(new THREE.Shape(), 0, 0, lebar, tinggi, 0.1), 0.15, 0, 0, 0, 0.08, d);
    liuk(kayu, telur(new THREE.Path(), 0, 0, lebar + 0.35, tinggi + 0.25, 0.1).getSpacedPoints(60).map((v) => [v.x, v.y, 0.3]), 0.28, 0.28, d, 160);
    tanpaBayang(m(new THREE.CircleGeometry(0.55, 40), nyala(0xffd98a), 0.04, tinggi * 0.72, 0.28, d)); m(new THREE.TorusGeometry(0.6, 0.11, 14, 48), emas, 0.04, tinggi * 0.72, 0.3, d); bola(emas, 0.18, lebar * 0.3, tinggi * 0.45, 0.4, d); };
  pintu(0, 8.4, 0, 0xd9772f, 3.6, 5.4);
  empuk(krem, 10, 0.55, 4.6, 0, 7.0, 10.0, { r: 0.27, gembung: 0.03 });
  for (const x of [-4.3, 4.3]) liuk(krem, [[x, 0.3, 11.6], [x * 0.92, 3.6, 11.5], [x, 6.8, 11.6]], 0.45, 0.32);
  liuk(kayu, [[-4.8, 8.6, 9.0], [-4.3, 8.7, 11.6], [0, 8.8, 12.4], [4.3, 8.7, 11.6], [4.8, 8.6, 9.0]], 0.17, 0.17, g, 100);
  for (let i = -6; i <= 6; i++) { const x = i * 0.72; liuk(kayu, [[x, 7.25, 12.2 - Math.abs(i) * 0.06], [x, 8.72, 12.35 - Math.abs(i) * 0.1]], 0.08, 0.08, g, 3); }
  putar(batunya[1], [[0, 0], [5.6, 0], [5.3, 0.25], [4.4, 0.28], [4.2, 0.5], [0, 0.52]], 0, 0, 10.2).scale.z = 0.5;
  // teras belakang: pintu kebun hijau (dari dapur)
  pintu(0, -8.4, Math.PI, 0x3f8f72, 3.0, 5.0);
  empuk(batunya[2], 16, 0.45, 5.5, 0, 0.22, -11, { r: 0.22, gembung: 0.01 });
  empuk(merah, 7, 0.3, 2.6, 0, 6.3, -9.6, { r: 0.14, gembung: 0.1, bentuk: (v) => { v.y -= (v.z / 2.6 + 0.5) * -0.2 + (v.x / 7) ** 2 * 1.2; } });
  for (const x of [-5.5, 5.5]) { putar(kayuMuda, [[0, 1.5], [1.2, 1.52], [1.25, 1.65], [0, 1.7]], x, 0.4, -11.5); liuk(kayu, [[x, 0.4, -11.5], [x, 1.9, -11.5]], 0.2, 0.14, g, 4); for (const k of [-1, 1]) { empuk(toska, 1.1, 0.35, 1.1, x + k * 1.9, 1.3, -11.5, { r: 0.17, gembung: 0.05 }); empuk(toska, 0.3, 1.3, 1.1, x + k * 2.4, 2.0, -11.5, { r: 0.14, gembung: 0.03 }); liuk(kayu, [[x + k * 1.9, 0.4, -11.5], [x + k * 1.9, 1.2, -11.5]], 0.16, 0.14, g, 3); } }

  // cerobong
  for (const [x, z, y] of [[7, -3, 17], [19.5, -2, 12]]) { liuk(tembok2, [[x, y, z], [x - 0.5, y + 3, z], [x, y + 5, z]], 0.9, 0.65); liuk(kayu, [[x - 0.05, y + 4.9, z], [x + 0.05, y + 5.4, z]], 0.9, 0.9, g, 4); }

  // ---- jalan batu: gerbang depan ke pintu, dan pintu belakang ke taman ----
  const jalanBatu = (z0, z1, gel) => { const n = Math.ceil(Math.abs(z1 - z0) / 1.25); for (let i = 0; i <= n; i++) { const t = i / n, z = z0 + (z1 - z0) * t, x = Math.sin(t * Math.PI * 2) * gel; for (const k of [-0.5, 0.5]) batu(batunya[(i + (k > 0 ? 1 : 0)) % 3], x + k * (1.7 + acak() * 0.2), 0.04, z + (acak() - 0.5) * 0.5, 0.95 + acak() * 0.2, 0.1, 0.6 + acak() * 0.15); } };
  jalanBatu(13.5, 34, 2.2); jalanBatu(-14.5, -30, 2.5);
  // ---- pagar dan gerbang ----
  const pagar = (x1, z1, x2, z2) => { const L = Math.hypot(x2 - x1, z2 - z1), n = Math.round(L / 0.75);
    for (let i = 0; i <= n; i++) { const t = i / n, x = x1 + (x2 - x1) * t, z = z1 + (z2 - z1) * t, h = 1.35 + Math.sin(i * 1.7) * 0.14, miring = (acak() - 0.5) * 0.14; liuk(putih, [[x, 0, z], [x + miring * 0.3, h * 0.55, z], [x + miring, h, z]], 0.13, 0.11, g, 6); }
    for (const y of [0.45, 1.0]) liuk(putih, [0, 0.25, 0.5, 0.75, 1].map((t, i) => [x1 + (x2 - x1) * t, y + (i % 2) * 0.08, z1 + (z2 - z1) * t]), 0.065, 0.065, g, 40); };
  pagar(-32, 35, -4, 35); pagar(4, 35, 32, 35); pagar(-32, -35, -32, 35); pagar(32, -35, 32, 35); pagar(-32, -35, 32, -35);
  // gerbang depan
  for (const x of [-4, 4]) { liuk(kayu, [[x, 0, 35], [x * 1.05, 2.4, 35], [x, 4.6, 35]], 0.5, 0.34); bola(emas, 0.45, x, 5.1, 35); }
  liuk(kayu, [[-4, 4.6, 35], [-2.2, 6.6, 35], [0, 7.2, 35], [2.2, 6.6, 35], [4, 4.6, 35]], 0.28, 0.28);
  for (let i = 0; i < 34; i++) { const t = i / 33, x = -4 + 8 * t, y = 4.7 + Math.sin(t * Math.PI) * 2.6; batu(cat(0x4e8f4e), x, y + 0.15, 35, 0.36, 0.3, 0.36); if (i % 3 === 0) bola(cat(0xe9577a), 0.2, x, y + 0.35, 35.3); }
  // kotak surat
  liuk(kayu, [[6, 0, 33], [5.75, 1.4, 33], [6.05, 2.5, 33]], 0.2, 0.16); empuk(toska, 1.9, 1.3, 1.3, 6.05, 3.1, 33, { r: 0.64, gembung: 0.08 }); liuk(merah, [[6.9, 3.1, 33.6], [6.9, 4.3, 33.6]], 0.07, 0.07, g, 3); batu(merah, 7.15, 4.15, 33.6, 0.35, 0.24, 0.08);
  // ---- pohon, semak, bunga ----
  const daunW = [0x4e8f4e, 0x63a457, 0x3f7a46].map((w) => cat(w, { roughness: 0.85 }));
  const pohon = (x, z, k, buah) => { liuk(kayu, [[x, 0, z], [x - 0.35 * k, 1.6 * k, z], [x + 0.25 * k, 3.2 * k, z], [x, 4.2 * k, z]], 0.5 * k, 0.2 * k);
    liuk(kayu, [[x, 2.6 * k, z], [x + 0.9 * k, 3.5 * k, z], [x + 1.3 * k, 4.2 * k, z]], 0.2 * k, 0.11 * k);
    const awan = [[0, 5.1, 0, 1.75], [-1.35, 4.5, 0.2, 1.15], [1.45, 4.55, -0.1, 1.2], [0.4, 6.3, 0.1, 1.15], [-0.6, 5.9, 0.5, 0.9], [0.3, 4.6, 0.9, 1.0]];
    awan.forEach(([a, b, c, r], i) => batu(daunW[i % 3], x + a * k, b * k, z + c * k, r * k, r * k * 0.85, r * k));
    if (buah) for (let i = 0; i < 12; i++) { const a = acak() * 6.28, t = acak() * 2 - 1; bola(cat(buah, { roughness: 0.35 }), 0.17 * k, x + Math.cos(a) * 1.75 * k * Math.sqrt(1 - t * t), 5.1 * k + t * 1.4 * k, z + Math.abs(Math.sin(a)) * 1.75 * k * Math.sqrt(1 - t * t)); } };
  [[-26, 14, 1.9, 0xe2503c], [26, 12, 2.1], [-27, -8, 2.2], [28, -10, 1.8, 0xf2b233], [-22, -29, 2.0, 0xf2b233], [23, -30, 2.2, 0xe2503c], [-28, 29, 1.6], [27, 28, 1.7], [-50, 38, 2.4], [50, -34, 2.6], [-44, -44, 2.3], [45, 42, 2.2]].forEach(([x, z, k, buah]) => pohon(x, z, k, buah));
  for (let x = -22; x <= 24; x += 2.9) { if (Math.abs(x) < 6) continue; const k = 1.1 + acak() * 0.5; for (const z of [x > 9 ? 9.2 : x < -9 ? 9.4 : 10.4, x > 9 ? -8.4 : x < -9 ? -7.4 : -10.4]) { batu(daunW[Math.floor(acak() * 3)], x, 0.7 * k, z, 1.1 * k, 0.9 * k, 0.9 * k); for (let j = 0; j < 4; j++) bola(cat([0xe9577a, 0xf2c14e, 0xffffff, 0xb06ad9][j]), 0.16, x + (acak() - 0.5) * k, 1.2 * k + acak() * 0.4, z + Math.sign(z) * 0.8 * k); } }
  for (let i = 0; i < 260; i++) { const x = (acak() - 0.5) * 60, z = (acak() - 0.5) * 66; if (Math.abs(x) < 5 || (Math.abs(z) < 15 && Math.abs(x) < 27)) continue; liuk(daunW[2], [[x, 0, z], [x + 0.08, 0.5, z]], 0.04, 0.03, g, 2); batu(cat([0xffffff, 0xe9577a, 0xf2c14e, 0xb06ad9][i % 4]), x + 0.08, 0.58, z, 0.24, 0.13, 0.24); bola(emas, 0.08, x + 0.08, 0.7, z); }

  // ---- halaman depan: air mancur, kolam, bangku, piring terbang ----
  putar(batunya[0], [[0, 0], [4.4, 0], [4.7, 0.9], [4.2, 1.05], [3.9, 0.55], [0, 0.55]], -15, 0, 23);
  const air = (x, y, z, r, sx = 1, sz = 1) => { const o = m(new THREE.CircleGeometry(r, 64), cat(0x4fa7c9, { roughness: 0.08, metalness: 0.3 }), x, y, z); o.rotation.x = -Math.PI / 2; o.scale.set(sx, sz, 1); o.castShadow = false; };
  air(-15, 0.75, 23, 4.0);
  putar(batunya[2], [[0, 0], [0.9, 0.2], [0.45, 1.0], [0.55, 2.0], [1.8, 2.6], [1.65, 2.85], [0, 2.6]], -15, 0.5, 23); bola(cat(0x9fe8f0, { roughness: 0.05 }), 0.55, -15, 3.7, 23);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; liuk(cat(0xbfeaf5, { roughness: 0.1 }), [[-15, 3.9, 23], [-15 + Math.cos(a) * 1.3, 4.5, 23 + Math.sin(a) * 1.3], [-15 + Math.cos(a) * 2.6, 1.0, 23 + Math.sin(a) * 2.6]], 0.11, 0.04, g, 20).castShadow = false; }
  const bangku = (x, z, ry) => { const d = new THREE.Group(); d.position.set(x, 0, z); d.rotation.y = ry; g.add(d); empuk(kayuMuda, 4.6, 0.35, 1.4, 0, 1.3, 0, { r: 0.17, gembung: 0.02, induk: d }); liuk(kayuMuda, [[-2.2, 2.4, -0.7], [0, 3.1, -0.75], [2.2, 2.4, -0.7]], 0.25, 0.25, d); for (const k of [-2, 2]) { liuk(kayu, [[k, 0, 0.55], [k * 1.03, 0.8, 0.45], [k, 1.3, 0.35]], 0.17, 0.14, d, 8); liuk(kayu, [[k, 0, -0.55], [k, 1.4, -0.45], [k, 2.6, -0.75]], 0.17, 0.13, d); } };
  bangku(-7, 25, Math.PI / 2 - 0.3);
  const ufo = new THREE.Group(); ufo.position.set(17, 0, 23); ufo.rotation.set(0, -0.4, 0.04); ufo.scale.setScalar(2); g.add(ufo);
  putar(perak, [[0, 0.75], [1.1, 0.85], [2.3, 1.25], [2.45, 1.45], [2.25, 1.62], [1.15, 1.95], [0, 2.05]], 0, 0, 0, ufo);
  putar(cat(0x9fe8f0, { roughness: 0.05, metalness: 0.4, emissive: 0x1d5560 }), [[1.05, 0], [1.0, 0.4], [0.65, 0.85], [0, 1.02]], 0, 1.9, 0, ufo);
  m(new THREE.TorusGeometry(1.1, 0.09, 12, 64), emas, 0, 1.95, 0, ufo).rotation.x = Math.PI / 2;
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; bola(nyala(i % 2 ? 0xffe27a : 0xff8fb0), 0.13, Math.cos(a) * 2.38, 1.44, Math.sin(a) * 2.38, ufo); }
  liuk(perak, [[0, 2.9, 0], [0.1, 3.4, 0]], 0.04, 0.03, ufo, 4); bola(merah, 0.13, 0.1, 3.45, 0, ufo);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.6, cx = Math.cos(a), cz = Math.sin(a); liuk(perak, [[cx * 1.2, 1.0, cz * 1.2], [cx * 1.9, 0.75, cz * 1.9], [cx * 2.0, 0.08, cz * 2.0]], 0.13, 0.08, ufo); batu(emas, cx * 2.0, 0.08, cz * 2.0, 0.32, 0.1, 0.32, ufo); }
  putar(batunya[1], [[0, 0], [6.4, 0], [6.2, 0.14], [0, 0.16]], 17, 0, 23); m(new THREE.TorusGeometry(5.3, 0.18, 8, 80), nyala(0xffe27a), 17, 0.2, 23).rotation.x = Math.PI / 2;

  // ---- halaman belakang: kolam, kebun sayur, jemuran, gudang, ayunan ----
  air(-15, 0.08, -23, 5, 1.35, 0.85);
  for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283; batu(batunya[i % 3], -15 + Math.cos(a) * 6.9, 0.25, -23 + Math.sin(a) * 4.4, 0.75 + acak() * 0.25, 0.45 + acak() * 0.2, 0.65); }
  for (const [x, z, r] of [[-17, -23.5, 0.95], [-13, -21.5, 0.7], [-12.5, -24.5, 0.55]]) { batu(cat(0x4e8f4e), x, 0.14, z, r, 0.05, r); bola(cat(0xe9577a), 0.22, x, 0.35, z); }
  for (let j = 0; j < 4; j++) { const z = -19 - j * 3.2; empuk(cat(0x8a5a38, { roughness: 1 }), 11, 0.5, 1.9, 15, 0.25, z, { r: 0.24, gembung: 0.06 });
    for (let i = 0; i < 9; i++) { const x = 10.3 + i * 1.18; if (j % 2) { batu(daunW[1], x, 0.85, z, 0.5, 0.42, 0.5); if (j === 3) bola(cat(0xd9433a, { roughness: 0.35 }), 0.2, x, 1.05, z + 0.4); } else { putar(cat(0xf08a2a), [[0, 0], [0.22, 0.45], [0, 0.55]], x, 0.35, z); for (const k of [-1, 0, 1]) liuk(daunW[0], [[x, 0.85, z], [x + k * 0.25, 1.45, z]], 0.07, 0.02, g, 3); } } }
  for (const x of [-9, 0]) liuk(kayu, [[x - 13 + 9, 0, -31], [x - 3.8, 2.6, -31], [x - 4, 5.2, -31]], 0.24, 0.17);
  liuk(putih, [[-13, 5.0, -31], [-8.5, 4.4, -31], [-4, 5.0, -31]], 0.05, 0.05);
  [[-11, 0xe9854a, 4.55], [-8.6, 0x49b8a8, 4.4], [-6.2, 0xe78fb0, 4.55]].forEach(([x, w, y]) => { const kain = new THREE.Shape(); kain.moveTo(-0.8, 0); kain.quadraticCurveTo(0, -0.2, 0.8, 0); kain.bezierCurveTo(1.0, -1.1, 0.6, -1.6, 0.9, -2.3); kain.quadraticCurveTo(0, -2.6, -0.9, -2.3); kain.bezierCurveTo(-0.6, -1.4, -1.0, -0.9, -0.8, 0); tebal(cat(w, { roughness: 0.95 }), kain, 0.04, x, y, -31, 0.03); });
  blok(26, -23, 8, 7, 4.5, cat(0xb86a4a, { roughness: 0.9, side: THREE.DoubleSide }), 0.35); atapLandai(26, -23, 8, 7, 4.4, 3.4, 1.4);
  pintu(26, -19.6, 0, 0x8a5f3c, 2.2, 3.2);
  for (const x of [1.5, 8]) liuk(kayu, [[x - 0.8, 0, -27], [x, 6.4, -27], [x + 0.8, 0, -27]], 0.24, 0.24);
  liuk(kayu, [[1.5, 6.4, -27], [4.75, 6.6, -27], [8, 6.4, -27]], 0.24, 0.24);
  for (const x of [3.9, 5.6]) liuk(putih, [[x, 6.4, -27], [x, 1.6, -26.4]], 0.05, 0.05, g, 3);
  empuk(merah, 2.6, 0.25, 0.9, 4.75, 1.55, -26.4, { r: 0.12, gembung: 0.02 });
  bangku(-25, -23, Math.PI / 2);
  return g;
}
