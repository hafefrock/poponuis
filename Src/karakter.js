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

  // Ganti pakaian: 1 sampai 15. 0 = polos.
  async pakai(nomor) {
    if (nomor === 0) { this.lepas(); return this; }
    const no = String(nomor).padStart(2, '0');
    const gltf = await loader.loadAsync(`${folder(this.nama)}/pakaian/pakaian_${no}.glb`);
    this.lepas();
    const baju = [], aksesoriKepala = [];
    gltf.scene.traverse((o) => {
      if (o.isSkinnedMesh) baju.push(o);
      if (/^Set\d+_head$/.test(o.name)) aksesoriKepala.push(o);
    });
    for (const m of baju) {
      const tulang = m.skeleton.bones.map((b) => this.tulang[b.name]);
      m.bind(new THREE.Skeleton(tulang, m.skeleton.boneInverses), m.bindMatrix);
      m.frustumCulled = false; m.castShadow = true;
      this.badan.add(m); this.dipakai.push(m);
    }
    for (const a of aksesoriKepala) { this.tulang.Head.add(a); this.dipakai.push(a); }
    this.nomorPakaian = nomor;
    return this;
  }

  lepas() {
    for (const o of this.dipakai) {
      o.removeFromParent();
      o.traverse((c) => { if (c.isMesh) { c.geometry.dispose(); c.material.dispose(); } });
    }
    this.dipakai = []; this.nomorPakaian = 0;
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
