// Pemanggil karakter untuk film berbasis kode (three.js 0.170.0)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { bunyi } from './suara.js';

const loader = new GLTFLoader();
const FOLDER = new URL('../karakter/', import.meta.url).href;

export const ANIMASI = ['idle', 'walk', 'run', 'sneak', 'jump', 'wave', 'look', 'talk', 'point', 'grab', 'carry', 'happy', 'clap', 'laugh', 'sad', 'shy', 'surprised', 'angry', 'sit', 'sleep'];

export const EKSPRESI = ['netral', 'senang', 'tertawa', 'kaget', 'marah', 'sedih', 'takut', 'licik'];

// Ukuran tiap karakter (1 = ukuran asli file). Ubah angka di sini kalau perlu.
export const UKURAN = { poponuis: 1, kucing: 0.6, tikus: 0.45 };

// Kalau nama folder di /karakter berbeda dari nama panggilan, daftarkan di sini.
const NAMA_FOLDER = { tikus: 'Tikus' };
const folder = (nama) => FOLDER + (NAMA_FOLDER[nama] ?? nama);

// Kotak terkecil yang berisi bagian tidak transparan dari gambar.
function batasGambar(gambar) {
  const l = gambar.width, t = gambar.height;
  const c = document.createElement('canvas'); c.width = l; c.height = t;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(gambar, 0, 0);
  const data = g.getImageData(0, 0, l, t).data;
  let x0 = l, y0 = t, x1 = -1, y1 = -1;
  for (let y = 0; y < t; y++) for (let x = 0; x < l; x++) {
    if (data[(y * l + x) * 4 + 3] > 16) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  return x1 < 0 ? { x: 0, y: 0, l, t } : { x: x0, y: y0, l: x1 - x0 + 1, t: y1 - y0 + 1 };
}

// Bentuk ulang pinggul celana bawaan baju dan setelan supaya bagian depannya rata.
function rapikanCelana(meshes) {
  // [tinggi, lebar, tebal depan, tebal belakang, porsi kelonggaran]
  const baru = [[1.362, 0.06, 0.05, 0.08, 0], [1.40, 0.17, 0.105, 0.17, 0.3], [1.47, 0.284, 0.172, 0.255, 0.9], [1.55, 0.292, 0.196, 0.272, 1], [1.64, 0.276, 0.212, 0.255, 0.6], [1.732, 0.242, 0.206, 0.208, 0]];
  const lama = [[1.362, 0.001], [1.372, 0.130], [1.410, 0.232], [1.475, 0.278], [1.550, 0.290], [1.655, 0.272], [1.732, 0.240]];
  const nilai = (y, k) => {
    let j = 1; while (j < baru.length - 1 && y > baru[j][0]) j++;
    const a = baru[j - 1], b = baru[j];
    return THREE.MathUtils.lerp(a[k], b[k], THREE.MathUtils.clamp((y - a[0]) / (b[0] - a[0]), 0, 1));
  };
  // kelonggaran celana dilihat dari lebar pangkal kaki
  let longgar = 0;
  for (const m of meshes) if (/_Leg_/.test(m.name)) {
    const p = m.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 1.45) longgar = Math.max(longgar, Math.abs(p.getX(i)) - 0.278);
  }
  longgar = Math.min(longgar, 0.07);
  for (const m of meshes) {
    const p = m.geometry.attributes.position;
    const pinggul = /_Pelvis_Mesh/.test(m.name), kaki = /_Leg_/.test(m.name), saku = /_Pocket_/.test(m.name);
    if (!pinggul && !kaki && !saku) continue;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (saku) { if (z > 0) p.setZ(i, z + 0.025); continue; }
      if (kaki) { if (y > 1.40 && z > 0.148) p.setZ(i, 0.148); continue; }
      const r = lama.reduce((a, b) => Math.abs(b[0] - y) < Math.abs(a[0] - y) ? b : a)[1];
      const sin = THREE.MathUtils.clamp(x / r, -1, 1), cos = Math.sign(z) * Math.sqrt(1 - sin * sin);
      const porsi = longgar * nilai(y, 4);
      p.setXYZ(i, sin * (nilai(y, 1) + porsi), y, cos * (nilai(y, cos >= 0 ? 2 : 3) + porsi * 0.5));
    }
    p.needsUpdate = true;
    if (pinggul) m.geometry.computeVertexNormals();
  }
}

class Karakter {
  constructor(nama, gltf) {
    this.nama = nama;
    this.objek = new THREE.Group();
    this.badan = gltf.scene;
    this.objek.add(this.badan);
    this.tulang = {};
    this.wajah = [];      // mesh wajah yang punya ekspresi
    this.namaEkspresi = 'netral';
    this.lajuEkspresi = 0.15;
    this.badan.traverse((o) => {
      if (o.isBone) this.tulang[o.name] = o;
      if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; }
      if (o.morphTargetDictionary) this.wajah.push(o);
    });
    this.mixer = new THREE.AnimationMixer(this.badan);
    this.klip = gltf.animations;
    this.aksi = null;
    this.dipakai = [];
    this.nomorPakaian = 0;
    this.celanaDipakai = [];
    this.sepatuDipakai = [];
    this.gerak = null;
  }

  // Ganti animasi. ulang: false = sekali saja lalu berhenti di pose terakhir.
  main(nama, { ulang = true, halus = 0.3 } = {}) {
    const klip = this.klip.find((k) => k.name === nama);
    if (!klip) throw new Error(`Animasi "${nama}" tidak ada`);
    const baru = this.mixer.clipAction(klip);
    if (baru === this.aksi && ulang) return this;
    baru.reset();
    baru.setLoop(ulang ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    baru.clampWhenFinished = !ulang;
    baru.play();
    if (this.aksi && this.aksi !== baru) this.aksi.crossFadeTo(baru, halus, false);
    this.aksi = baru;
    return this;
  }

  // Ganti ekspresi wajah. halus = lama peralihan (detik), 0 = langsung.
  ekspresi(nama, { halus = 0.15 } = {}) {
    if (!EKSPRESI.includes(nama)) throw new Error(`Ekspresi "${nama}" tidak ada`);
    this.namaEkspresi = nama; this.lajuEkspresi = halus;
    if (!halus) this.gerakWajah(1);
    return this;
  }

  gerakWajah(langkah) {
    for (const m of this.wajah) {
      const tuju = m.morphTargetDictionary[this.namaEkspresi], w = m.morphTargetInfluences;
      for (let i = 0; i < w.length; i++) {
        const t = i === tuju ? 1 : 0;
        w[i] += Math.max(-langkah, Math.min(langkah, t - w[i]));
      }
    }
  }

  // Pasang sablon di bagian depan baju dasar 1, 2, 3, 5. Gambar ukuran apa saja
  // otomatis dikecilkan pas di dada; bagian transparan memakai warna kain.
  // Gambar 2048 x 2048 yang sudah di dalam kotak template dibiarkan posisinya.
  // ukuran = 1 penuh, 0.5 setengah (hanya untuk gambar yang dipaskan otomatis).
  async sablon(url, { warna = '#ffffff', ukuran = 1 } = {}) {
    const gambar = url && await new THREE.ImageLoader().loadAsync(url);
    const kanvas = document.createElement('canvas'); kanvas.width = kanvas.height = 2048;
    const g = kanvas.getContext('2d');
    g.fillStyle = warna; g.fillRect(0, 0, 2048, 2048);
    if (gambar) {
      // area sablon pada template (hoodie lebih pendek karena ada kantong)
      const hoodie = this.nomorPakaian === 5;
      const area = { x: 560, y: hoodie ? 530 : 600, l: 928, t: hoodie ? 780 : 960 };
      const isi = batasGambar(gambar);
      const sudahPas = ukuran === 1 && gambar.width === 2048 && gambar.height === 2048
        && isi.x >= area.x - 8 && isi.y >= area.y - 8
        && isi.x + isi.l <= area.x + area.l + 8 && isi.y + isi.t <= area.y + area.t + 8;
      if (sudahPas) g.drawImage(gambar, 0, 0);
      else {
        const skala = Math.min(area.l / isi.l, area.t / isi.t) * 1.2 * ukuran;   // 1.2 = sedikit lebih besar dari kotak template
        const l = isi.l * skala, t = isi.t * skala;
        g.drawImage(gambar, isi.x, isi.y, isi.l, isi.t, area.x + (area.l - l) / 2, area.y + (area.t - t) / 2, l, t);
      }
    }
    g.fillStyle = warna; g.fillRect(0, 0, 24, 24);   // pojok dipakai belakang dan lengan
    const tekstur = new THREE.CanvasTexture(kanvas);
    tekstur.flipY = false; tekstur.colorSpace = THREE.SRGBColorSpace; tekstur.anisotropy = 8;
    for (const o of this.dipakai) o.traverse((m) => {
      if (m.material?.name === 'Sablon') { m.material.map = tekstur; m.material.color.set(0xffffff); m.material.needsUpdate = true; }
      if (/^(Tudung|Kerah)$/.test(m.material?.name)) m.material.color.set(warna);
    });
    return this;
  }

  // Pasang motif berulang ke kemeja (baju 4) atau jaket denim (baju 6).
  // ukuran = lebar satu potongan motif pada baju; warna = pewarna kain.
  async motif(url, { ukuran = 0.25, warna = '#ffffff' } = {}) {
    const tekstur = url ? await new THREE.TextureLoader().loadAsync(url) : null;
    if (tekstur) {
      tekstur.flipY = false; tekstur.colorSpace = THREE.SRGBColorSpace; tekstur.anisotropy = 8;
      tekstur.wrapS = tekstur.wrapT = THREE.RepeatWrapping; tekstur.repeat.set(1 / ukuran, 1 / ukuran);
    }
    for (const o of this.dipakai) o.traverse((m) => {
      if (m.material?.name === 'Motif') { m.material.map = tekstur; m.material.color.set(warna); m.material.needsUpdate = true; }
    });
    return this;
  }

  // Ganti setelan: 1 sampai 15 (folder pakaian/). 0 = polos.
  pakai(nomor) { return this.pasang('pakaian', nomor); }

  // Ganti baju dasar: 1 sampai 6 (folder baju/). 0 = polos.
  // 1 kaos, 2 oversize, 3 lengan panjang, 4 kemeja, 5 hoodie, 6 jaket denim.
  baju(nomor) { return this.pasang('baju', nomor); }

  // Ganti celana saja: 1 sampai 5 (folder celana/). 0 = kembali ke celana bawaan baju.
  // 1 jeans, 2 baggy, 3 cargo, 4 celana pendek, 5 jogger.
  async celana(nomor, { warna } = {}) {
    const meshes = [];
    if (nomor !== 0) {
      const no = String(nomor).padStart(2, '0');
      const gltf = await loader.loadAsync(`${folder(this.nama)}/celana/celana_${no}.glb`);
      gltf.scene.traverse((o) => { if (o.isSkinnedMesh) meshes.push(o); });
    }
    this.buang(this.celanaDipakai);
    for (const m of meshes) {
      if (warna && m.material.name === 'Celana') m.material.color.set(warna);
      this.ikatKeBadan(m); this.celanaDipakai.push(m);
    }
    this.aturCelana();
    return this;
  }

  // Ganti sepatu saja: 1 sampai 5 (folder sepatu/). 0 = kembali ke sepatu bawaan baju.
  // 1 sneakers, 2 kanvas tinggi, 3 boots, 4 sandal jepit, 5 pantofel.
  async sepatu(nomor, { warna } = {}) {
    const meshes = [];
    if (nomor !== 0) {
      const no = String(nomor).padStart(2, '0');
      const gltf = await loader.loadAsync(`${folder(this.nama)}/sepatu/sepatu_${no}.glb`);
      gltf.scene.traverse((o) => { if (o.isSkinnedMesh) meshes.push(o); });
    }
    this.buang(this.sepatuDipakai);
    const kulit = this.badan.getObjectByName('Leg_L_Mesh');
    for (const m of meshes) {
      if (warna && m.material.name === 'Sepatu') m.material.color.set(warna);
      // kaki pada sandal disamakan dengan warna kulit badan
      if (m.material.name === 'Kulit' && kulit) m.material.color.copy([kulit.material].flat()[0].color);
      this.ikatKeBadan(m); this.sepatuDipakai.push(m);
    }
    this.aturCelana();
    return this;
  }

  // Sembunyikan celana bawaan baju kalau sedang memakai celana terpisah.
  aturCelana() {
    for (const o of this.dipakai) {
      if (o.userData.celanaBawaan) o.visible = !this.celanaDipakai.length;
      if (o.userData.sepatuBawaan) o.visible = !this.sepatuDipakai.length;
    }
    this.rapikanPinggul(this.celanaDipakai.length > 0 || this.dipakai.some((o) => o.userData.celanaBawaan));
  }

  // Ratakan bagian depan pinggul badan supaya tidak menonjol menembus celana.
  rapikanPinggul(pakaiCelana) {
    const badan = this.badan.getObjectByName('BodyAndHead_Mesh');
    if (!badan) return;
    const p = badan.geometry.attributes.position;
    badan.userData.asli ??= p.array.slice();
    const asli = badan.userData.asli;
    const batas = [[1.38, 0.09], [1.47, 0.145], [1.55, 0.165], [1.64, 0.18], [1.73, 0.185]];
    for (let i = 0; i < p.count; i++) {
      let x = asli[i * 3], z = asli[i * 3 + 2];
      const y = asli[i * 3 + 1];
      if (pakaiCelana && y < 1.73) {
        let maks = batas[0][1];
        for (let j = 1; j < batas.length; j++) if (y > batas[j - 1][0]) maks = THREE.MathUtils.mapLinear(Math.min(y, batas[j][0]), batas[j - 1][0], batas[j][0], batas[j - 1][1], batas[j][1]);
        x = THREE.MathUtils.clamp(x, -0.262, 0.262);
        z = Math.min(z, maks * Math.sqrt(Math.max(0.12, 1 - (x / 0.285) ** 2)));
      }
      p.setXYZ(i, x, y, z);
    }
    p.needsUpdate = true;
  }

  ikatKeBadan(m) {
    const tulang = m.skeleton.bones.map((b) => this.tulang[b.name]);
    m.bind(new THREE.Skeleton(tulang, m.skeleton.boneInverses), m.bindMatrix);
    m.frustumCulled = false; m.castShadow = true;
    this.badan.add(m);
  }

  buang(daftar) {
    for (const o of daftar) {
      o.removeFromParent();
      o.traverse((c) => { if (c.isMesh) { c.geometry.dispose(); c.material.dispose(); } });
    }
    daftar.length = 0;
  }

  async pasang(jenis, nomor) {
    if (nomor === 0) { this.lepas(); return this; }
    const no = String(nomor).padStart(2, '0');
    const gltf = await loader.loadAsync(`${folder(this.nama)}/${jenis}/${jenis}_${no}.glb`);
    this.lepas();
    const baju = [], aksesoriKepala = [];
    gltf.scene.traverse((o) => {
      if (o.isSkinnedMesh) { o.userData.celanaBawaan = /_pants$/.test(o.parent.name); o.userData.sepatuBawaan = /_shoes$/.test(o.parent.name); baju.push(o); }
      if (/^Set\d+_head$/.test(o.name)) aksesoriKepala.push(o);
    });
    rapikanCelana(baju.filter((m) => m.userData.celanaBawaan));
    for (const m of baju) { this.ikatKeBadan(m); this.dipakai.push(m); }
    for (const a of aksesoriKepala) { this.tulang.Head.add(a); this.dipakai.push(a); }
    this.nomorPakaian = nomor;
    this.aturCelana();
    return this;
  }

  lepas() {
    for (const o of this.dipakai) {
      o.removeFromParent();
      o.traverse((c) => { if (c.isMesh) { c.geometry.dispose(); c.material.dispose(); } });
    }
    this.dipakai = []; this.nomorPakaian = 0;
    this.aturCelana();
  }

  posisi(x, z) { this.objek.position.set(x, 0, z); return this; }

  // Menghadap ke titik (x, z)
  hadap(x, z) {
    this.objek.rotation.y = Math.atan2(x - this.objek.position.x, z - this.objek.position.z);
    return this;
  }

  // Berjalan atau berlari ke (x, z). Pakai await untuk menunggu sampai tiba.
  jalanKe(x, z, { lari = false, animasi = lari ? 'run' : 'walk', kecepatan = (lari ? 3.5 : 1.6) * this.objek.scale.x } = {}) {
    this.gerak?.selesai();
    this.hadap(x, z);
    this.main(animasi, { halus: 0.15 });
    return new Promise((selesai) => { this.gerak = { x, z, kecepatan, selesai }; });
  }

  update(dt) {
    this.mixer.update(dt);
    this.gerakWajah(this.lajuEkspresi ? dt / this.lajuEkspresi : 1);
    if (!this.gerak) return;
    const { x, z, kecepatan, selesai } = this.gerak;
    const p = this.objek.position, dx = x - p.x, dz = z - p.z, jarak = Math.hypot(dx, dz), langkah = kecepatan * dt;
    if (jarak <= langkah) {
      p.set(x, 0, z); this.gerak = null; this.main('idle'); selesai();
    } else {
      p.x += (dx / jarak) * langkah; p.z += (dz / jarak) * langkah;
    }
  }
}

export class Panggung {
  constructor({ wadah = document.body, latar = 0xf3e9ef } = {}) {
    this.wadah = wadah;
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    wadah.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(latar);
    this.kameraObj = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    this.kameraObj.position.set(0, 2.2, 10);
    this.lihat = new THREE.Vector3(0, 1.6, 0);

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xffd0e0, 1.5));
    const matahari = new THREE.DirectionalLight(0xffffff, 1.7);
    matahari.position.set(-3, 7, 5); matahari.castShadow = true;
    matahari.shadow.mapSize.set(2048, 2048);
    Object.assign(matahari.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
    matahari.shadow.normalBias = 0.02;
    this.scene.add(matahari);
    const lantai = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.16 }));
    lantai.rotation.x = -Math.PI / 2; lantai.receiveShadow = true;
    this.scene.add(lantai);

    this.teksEl = document.createElement('div');
    this.teksEl.style.cssText = 'position:fixed;left:0;right:0;bottom:3%;text-align:center;font:700 20px system-ui;color:#22283a;padding:0 16px';
    wadah.appendChild(this.teksEl);

    this.karakter = [];
    this.pembaru = [];    // fungsi yang dijalankan tiap frame (benda bergerak)
    this.waktu = 0;
    this.daftarSuara = [];
    this.audio = null;
    this.tugas = [];      // tunggu() dan gerak kamera, mengikuti jam film
    this.jam = new THREE.Clock();
    const ukur = () => {
      this.renderer.setSize(innerWidth, innerHeight);
      this.kameraObj.aspect = innerWidth / innerHeight;
      // layar tegak (HP): sudut pandang diperlebar agar adegan tidak terpotong
      this.kameraObj.fov = this.kameraObj.aspect < 1 ? Math.min(70, 35 / this.kameraObj.aspect * 0.9) : 35;
      this.kameraObj.updateProjectionMatrix();
    };
    addEventListener('resize', ukur); ukur();
    this.renderer.setAnimationLoop(() => this.update(Math.min(this.jam.getDelta(), 0.1)));
  }

  // Aktifkan suara (browser hanya mengizinkan setelah layar diketuk)
  aktifkanSuara() { this.audio = new AudioContext(); }

  // Bunyikan efek: tik, ding, boing, kaget, syut, gubrak, bintang, cicit, gagal, musikNgendap, musikKejar
  suara(nama, durasi) {
    this.daftarSuara.push({ nama, t: this.waktu, durasi });
    if (this.audio) bunyi(this.audio, this.audio.destination, nama, this.audio.currentTime, durasi);
  }

  tiap(fn) { this.pembaru.push(fn); }

  update(dt) {
    this.waktu += dt;
    for (const k of this.karakter) k.update(dt);
    for (const f of this.pembaru) f(dt);
    this.tugas = this.tugas.filter((tugas) => !tugas(dt));
    this.kameraObj.lookAt(this.lihat);
    this.renderer.render(this.scene, this.kameraObj);
  }

  // Panggil karakter berdasarkan nama folder di /karakter
  async buatKarakter(nama, { pakaian = 0, x = 0, z = 0, animasi = 'idle', ukuran = UKURAN[nama] ?? 1 } = {}) {
    const gltf = await loader.loadAsync(`${folder(nama)}/badan.glb`);
    const k = new Karakter(nama, gltf);
    k.objek.scale.setScalar(ukuran);
    k.posisi(x, z).main(animasi);
    await k.pakai(pakaian);
    this.scene.add(k.objek);
    this.karakter.push(k);
    return k;
  }

  tunggu(detik) {
    return new Promise((selesai) => {
      let t = 0;
      this.tugas.push((dt) => { t += dt; if (t < detik) return false; selesai(); return true; });
    });
  }

  // Pindahkan kamera. detik = 0 berarti potong langsung.
  kamera({ posisi, lihat, detik = 0 }) {
    const p0 = this.kameraObj.position.clone(), l0 = this.lihat.clone();
    const p1 = posisi ? new THREE.Vector3(...posisi) : p0.clone(), l1 = lihat ? new THREE.Vector3(...lihat) : l0.clone();
    return new Promise((selesai) => {
      let t = 0;
      this.tugas.push((dt) => {
        t += dt;
        const u = detik ? Math.min(1, t / detik) : 1, h = u * u * (3 - 2 * u);
        this.kameraObj.position.lerpVectors(p0, p1, h);
        this.lihat.lerpVectors(l0, l1, h);
        if (u < 1) return false;
        selesai(); return true;
      });
    });
  }

  async teks(isi, detik = 2) {
    this.teksEl.textContent = isi;
    await this.tunggu(detik);
    this.teksEl.textContent = '';
  }
}
