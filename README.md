# Poponuis

Film komedi animasi 3D yang **seluruhnya dibuat dengan kode** (three.js 0.170.0) dan dirender
otomatis oleh GitHub Actions menjadi MP4. Gayanya seperti Tom and Jerry, untuk penonton global.

> **Untuk AI yang membaca repo ini:** baca file ini sampai habis sebelum mengubah apa pun.
> Bicaralah dengan pemilik repo dalam bahasa Indonesia yang sederhana dan singkat.

## Karakter dan cerita

| Karakter | Siapa | Sifat | Tinggi |
|---|---|---|---|
| **Poponuis** (`poponuis`) | **alien** berkulit pink, laki-laki, berperan seperti majikan (pemilik rumah) manusia | ingin hidup tenang, tapi selalu terganggu | tinggi |
| **Kucing** (`kucing`) | kucing oranye | suka mengejar tikus | sedang |
| **Tikus** (`tikus`, tanpa nama) | tikus | usil, sering mengganggu | kecil |

Pola cerita dasar (seperti Tom and Jerry):

1. Poponuis sedang santai atau sibuk dengan urusannya.
2. Tikus datang mengganggu.
3. Kucing mengejar tikus, keributannya makin mengganggu Poponuis.
4. Poponuis kesal lalu **ikut mengejar**.
5. Kekacauan memuncak, ditutup dengan akhir yang lucu (biasanya Poponuis yang sial).

Ini pola dasar, bukan urutan wajib. Kadang hanya tikus yang mengganggu Poponuis.
Poponuis bukan manusia: jangan diubah jadi manusia biasa (kulitnya tetap pink, bentuknya tetap).

## Aturan proyek (jangan dilanggar)

1. Cerita harus dipahami **tanpa bahasa**. Kucing dan tikus **tidak bicara**; Poponuis hanya sedikit.
2. Kucing dan tikus **tidak diberi pakaian**. Poponuis laki-laki, pakaiannya gaya pria.
3. Karakter **tanpa garis tepi**. Gaya visual sudah diatur di `Src/gaya.js`.
4. Pemilik tidak memakai branch terpisah: semua perubahan **langsung ke `main`**.
5. Tikus tidak punya nama. Tinggi: Poponuis (tinggi) > kucing (sedang) > tikus (kecil).
6. Huruf besar/kecil nama folder harus persis (`Src/`, `karakter/Tikus/`).

## Susunan folder

    film/<nama-film>/film.json     daftar adegan sebuah film
    film/<nama-film>/adegan1.js    naskah satu adegan
    film/contoh/                   contoh lengkap (2 adegan)
    Src/karakter.js                karakter, pakaian, animasi, ekspresi, kamera (class Panggung)
    Src/efek.js                    efek kartun
    Src/suara.js                   musik dan efek suara
    Src/latar/                     tempat, satu file per tempat (ruangTamu, dapur, kamar)
    Src/latar.js                   pintu masuk latar, juga keju dan bintang
    Src/gaya.js                    tampilan: toon lembut, cahaya hangat, latar buram
    karakter/                      model 3D (.glb) dan gambar sablon/motif
    render/                        mesin render (dipakai GitHub Actions)
    .github/workflows/render.yml   alur otomatis

## Membuat film baru

1. Buat folder `film/judul-film/` (tanpa spasi).
2. Tulis `adegan1.js`, `adegan2.js`, dan seterusnya.
3. Tulis `film.json` **paling akhir**, karena menyimpannya langsung memulai render:

```json
{ "judul": "Judul Film", "ukuran": [1920, 1080], "fps": 24, "adegan": ["adegan1.js", "adegan2.js"] }
```

Untuk mencoba cepat, pakai `"ukuran": [640, 360]`.

## Bentuk satu adegan

```js
import { ruangTamu } from '../../Src/latar.js';
import { gepeng, getar } from '../../Src/efek.js';

export default async function adegan(panggung) {
  ruangTamu(panggung.scene);                       // latar
  const nuis = await panggung.buatKarakter('poponuis', { pakaian: 1, x: -4 });
  const kucing = await panggung.buatKarakter('kucing', { x: 1 });
  panggung.kamera({ posisi: [0, 2, 8], lihat: [0, 1.3, 0] });

  panggung.suara('musikNgendap', 3);
  await nuis.jalanKe(-1, 0, { animasi: 'sneak' }); // await = tunggu sampai selesai
  nuis.main('surprised'); nuis.ekspresi('kaget');
  panggung.suara('gubrak'); getar(panggung);
  await gepeng(panggung, nuis);
  kucing.main('laugh'); kucing.ekspresi('tertawa');
  await panggung.tunggu(2);                        // adegan selesai saat fungsi selesai
}
```

Aturan penting:

- Lama adegan = lama fungsinya berjalan. Batas pengaman 600 detik (`export const maks = 900;` untuk mengubah).
- Waktu **hanya** lewat `panggung.tunggu`, `jalanKe`, `kamera`, `teks`, efek, `animasikan`, dan `panggung.tiap`.
  Jangan pakai `setTimeout`, `Date.now`, atau `requestAnimationFrame`.
- Jangan pakai `Math.random` kalau hasil render harus sama setiap kali.
- Tiap adegan berdiri sendiri: latar, karakter, dan posisi kamera dibuat ulang.
  Supaya sambungan antar adegan mulus, awali adegan dari posisi akhir adegan sebelumnya.
- Idealnya satu adegan 10 detik sampai 2 menit.

Posisi: `x` kiri (-) / kanan (+), `y` tinggi, `z` belakang (-) / depan (+). Dinding ruang tamu di `z = -2.5`.

## Rumah Poponuis (set film)

Empat tempat dengan bentuk kartun melengkung, tiap tempat satu file di `Src/rumah/`:
`ruangTamu.js`, `dapur.js` (4 dinding), `kamar.js` (segi delapan, malam), `halaman.js`
(rumah besar di tengah, halaman depan dan belakang). `alat.js` berisi alat bersama,
`sinema.js` berisi cahaya tiap tempat dan kamera film. Folder lama `Src/latar/` masih ada
untuk latar sederhana.

Di dalam adegan:

```js
import { siapkanSinema } from '../../Src/rumah/sinema.js';
const set = siapkanSinema(panggung, 'dapur', { lapisan: 8 });   // 'tamu', 'dapur', 'kamar', 'halaman'
const kucing = await panggung.buatKarakter('kucing', { x: 0, z: 2 });
set.kartun(kucing);                                             // wajib untuk tiap karakter
panggung.kamera({ posisi: [0, 3, 9], lihat: [0, 2, 0] });
```

- Kamera harus berada di dalam ruangan (ruang tamu: z di bawah 10), kalau tidak yang terlihat hanya dinding.
- `lapisan` = berapa kali tiap gambar ditumpuk. 8 untuk video; 48 lebih lembut tapi jauh lebih lama.
- Halaman dan ruangan dalam adalah set terpisah; pindah tempat dengan potong gambar di pintu.
- Film contoh: `film/tes-rumah/` (perbandingan 8 dan 48 lapisan, lalu kejar-kejaran 5 detik).

## Latar

```js
import { ruangTamu, dapur, kamar, keju } from '../../Src/latar.js';
const r = dapur(panggung.scene, { waktu: 'sore', lubangX: 3.2 });
```

| Latar | Isi | Data tambahan |
|---|---|---|
| `ruangTamu` | sofa, rak buku, jendela, lampu, karpet | |
| `dapur` | lemari, kompor, kulkas, rak piring, panci gantung | `r.userData.piring` (4 piring, bisa dijatuhkan dengan `pantul`) |
| `kamar` | kasur, meja lampu, lemari, jam (bawaan: malam) | `r.userData.kasur` = posisi permukaan kasur |

`waktu`: `siang`, `sore`, `malam`. Panggil latar **satu kali** di awal adegan. Semua punya lubang tikus di `lubangX`.
Perabot menempel dinding belakang (z antara -2.5 dan -1.2), jadi karakter bergerak di `z >= -0.8`.
Latar baru: buat file di `Src/latar/`, pakai alat di `umum.js`, lalu ekspor dari `Src/latar.js`.

## Perintah karakter

`await panggung.buatKarakter(nama, { pakaian, x, z, animasi, ukuran })`, nama: `poponuis`, `kucing`, `tikus`.

| Perintah | Hasil |
|---|---|
| `k.main('wave')` / `k.main('jump', { ulang: false })` | animasi berulang / sekali |
| `k.ekspresi('marah', { halus: 0 })` | ganti wajah |
| `k.posisi(x, z)` / `k.hadap(x, z)` | pindah / menghadap |
| `await k.jalanKe(x, z, { lari, animasi, kecepatan })` | berjalan atau berlari |
| `k.tulang.Head`, `k.tulang.Chest` | tempel benda ke badan |

Animasi: `idle walk run sneak jump wave look talk point grab carry happy clap laugh sad shy surprised angry sit sleep`

Ekspresi: `netral senang tertawa kaget marah sedih takut licik`

### Pakaian (hanya poponuis)

| Perintah | Pilihan |
|---|---|
| `await k.pakai(n)` | setelan 1–15 (lihat `karakter/poponuis/15_style_set_bernomor.png`), 0 = polos |
| `await k.baju(n)` | 1 kaos, 2 oversize, 3 lengan panjang, 4 kemeja, 5 hoodie, 6 jaket denim |
| `await k.celana(n, { warna })` | 1 jeans, 2 baggy, 3 cargo, 4 pendek, 5 jogger, 0 = bawaan |
| `await k.sepatu(n, { warna })` | 1 sneakers, 2 kanvas, 3 boots, 4 sandal jepit, 5 pantofel, 0 = bawaan |
| `await k.sablon(url)` / `await k.motif(url)` | sablon dan motif, lihat [CARA_BAJU.md](CARA_BAJU.md) |

Di dalam adegan, alamat gambar ditulis dari akar repo, misalnya `'/karakter/poponuis/sablon/marjinal.png'`.

## Panggung

```js
await panggung.tunggu(1);
await panggung.kamera({ posisi: [0, 2, 8], lihat: [0, 1.3, 0], detik: 2 });  // detik 0 = potong
await panggung.teks('BONK!', 1);
panggung.suara('musikKejar', 2);
panggung.tiap((dt) => { /* dijalankan tiap frame */ });
panggung.scene                                                               // THREE.Scene
```

Benda yang harus tetap tajam (tidak ikut buram): `benda.userData.tajam = true`.
Benda tajam harus memakai bahan (material) sendiri, jangan berbagi dengan benda latar.

## Efek kartun (`Src/efek.js`)

| Efek | Hasil |
|---|---|
| `gepeng(panggung, k)` / `melar(panggung, k)` | gepeng / melar lalu membal |
| `terpental(panggung, k, [x, z], { tinggi, detik, putar })` | melayang ke titik lain |
| `pantul(panggung, benda, [x, y, z], { tinggi, kali })` | benda memantul |
| `getar(panggung, { kuat })` | layar bergetar |
| `debu(panggung, [x, y, z])` | kepulan debu |
| `pusing(panggung, k, { detik })` | bintang di kepala |
| `animasikan(panggung, detik, (u) => {})` | buat efek sendiri, u dari 0 ke 1 |

## Suara (`panggung.suara(nama, durasi)`)

| Kelompok | Nama |
|---|---|
| Aksi | `tik pop syut siulJatuh boing gedebuk plak gubrak pecah langkah` |
| Perasaan | `ding kaget bintang gagal hmm` |
| Hewan | `cicit meong` |
| Musik | `musikSantai musikNgendap musikKejar` (beri durasi) |

Semua suara dibuat dengan kode. Musik otomatis mengecil saat ada efek. Untuk memakai rekaman asli,
isi `render/unduhan.json` (hanya sumber **CC0**, tautan langsung ke file), contoh
`{ "meong": "https://contoh.org/meong.ogg" }`. Kalau unduhan gagal, suara kode yang dipakai.

## Render di GitHub

**Cara memulai** (pilih satu):

- Ubah dan simpan `film/<nama>/film.json`, render jalan sendiri.
- Buka tab **Actions** → **Render film** → **Run workflow** → tulis nama folder film.

**Urutannya:** adegan 1 → adegan 2 → ... (satu per satu) → digabung jadi satu film.
Kalau satu adegan gagal, adegan berikutnya tidak dijalankan.

**Mengambil hasil:** buka hasil run di tab Actions, unduh di bagian **Artifacts**:
`film-<nama>` (film utuh) atau `adegan-001`, `adegan-002` (per adegan). Bentuknya zip,
disimpan GitHub selama 90 hari (bawaan).

**Perkiraan waktu** di 1920x1080: sekitar 15 detik kerja untuk 1 detik film
(film 1 menit ± 15 menit, film 10 menit ± 2,5 jam). Satu adegan tidak boleh lebih dari 6 jam kerja.

## Render di komputer (opsional)

```sh
npm install --prefix render && (cd render && npx playwright install chromium)
UKURAN=640x360 node render/render.mjs contoh adegan1.js hasil/001.mp4    # perlu ffmpeg
```

## Menambah karakter, latar, atau pakaian

- Karakter: `karakter/<nama>/badan.glb` (nama tulang dan animasi sama), lalu tambahkan di `UKURAN` pada `Src/karakter.js`.
- Latar: lihat bagian **Latar**.

## Belum ada

- Latar luar rumah (halaman, jalan).
- Cerita panjang (baru ada contoh 2 adegan).
- Rekaman suara asli (`render/unduhan.json` masih kosong).

## Film dengan Godot (mesin utama)

Mesin film sekarang **Godot 4.8**. three.js tetap dipakai untuk membuat ruangan dan memasang pakaian, lalu hasilnya diubah otomatis menjadi GLB.

- Film ada di `godot/film/<nama>/`: `film.json` (daftar adegan, ruangan, karakter + nomor pakaian) dan satu file `.gd` per adegan. Contoh: `godot/film/kejar/`.
- Ruangan: `ruangTamu`, `dapur`, `kamar`, `halaman`. Karakter: `poponuis`, `tikus`, `kucing`.
- Perintah adegan (lihat `godot/utama.gd` dan `godot/karakter.gd`): `tempat`, `karakter`, `kamera`, `tunggu`, `suara`, `main`, `ekspresi`, `hadap`, `posisi`, `jalan_ke`.
- Efek (`godot/efek.gd`): `gepeng`, `melar`, `terpental`, `pantul`, `getar`, `debu`, `pusing`. Contoh: `await p.gepeng(kucing)`.
- Render di GitHub: workflow **Film Godot** (`.github/workflows/godot.yml`). Adegan dirender satu per satu lalu digabung.
- Render di komputer: `GODOT=/lokasi/godot node godot/render.mjs kejar kejar.gd hasil/001.mp4`
- Belum dipindahkan dari three.js: keju, sablon/motif, celana dan sepatu terpisah.

