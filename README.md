# Poponuis

Film komedi animasi 3D yang **seluruhnya dibuat dengan kode** dan dirender otomatis oleh GitHub Actions
menjadi MP4. Mesin filmnya **Godot 4.8**. Gayanya seperti Tom and Jerry, untuk penonton global.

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
3. Karakter **tanpa garis tepi**. Gaya kartun karakter diatur di `godot/utama.gd`.
4. Pemilik tidak memakai branch terpisah: semua perubahan **langsung ke `main`**.
5. Tikus tidak punya nama. Tinggi: Poponuis (tinggi) > kucing (sedang) > tikus (kecil).
6. Huruf besar/kecil nama folder harus persis (`Src/`, `karakter/Tikus/`).
7. Rumah dan benda harus berbentuk kartun melengkung, **jangan kotak-kotak** seperti game.

## Cara kerjanya

1. Ruangan dibuat dengan kode three.js (`Src/rumah/`), dan pakaian dipasang oleh `Src/karakter.js`.
2. `godot/render.mjs` mengubah keduanya menjadi GLB, lalu Godot merender adegannya.
3. Efek suara (`Src/suara.js`) dan musik (`Src/musik.mjs`) dibuat dengan kode, lalu digabung ke video.

## Susunan folder

    godot/film/<film>/film.json    daftar adegan, ruangan, dan karakter sebuah film
    godot/film/<film>/<adegan>.gd  naskah satu adegan
    godot/utama.gd                 panggung: ruangan, karakter, kamera, waktu, suara
    godot/karakter.gd              animasi, ekspresi, gerak
    godot/efek.gd                  efek kartun
    godot/tempat.gd                cahaya tiap ruangan
    godot/render.mjs               mesin render
    Src/rumah/                     bentuk ruangan dan rumah
    Src/karakter.js, gaya.js       dipakai untuk memasang pakaian
    Src/suara.js                   efek suara
    Src/musik.mjs                  musik (alat musik sungguhan)
    karakter/                      model 3D (.glb) dan gambar sablon/motif
    render/package.json            alat yang dipasang sebelum render
    .github/workflows/render.yml   workflow "Film Godot"

## Membuat film baru

1. Buat folder `godot/film/judul-film/` (tanpa spasi).
2. Tulis file adegan `.gd`, satu file per adegan.
3. Tulis `film.json` **paling akhir**, lalu kirim semuanya. Menyimpan ke `main` memulai render.

```json
{
  "judul": "Judul Film",
  "fps": 24,
  "adegan": ["adegan1.gd", "adegan2.gd"],
  "ruangan": ["ruangTamu"],
  "karakter": [["poponuis", 1], ["tikus", 0], ["kucing", 0]]
}
```

`ruangan` dan `karakter` harus memuat **semua** yang dipakai adegan. `karakter` berisi pasangan nama dan
nomor pakaian; pasangan yang tidak tercantum akan gagal dimuat. Ukuran video 1920x1080 (Full HD);
tambahkan `"rasio": "9:16"` untuk video tegak 1080x1920 (TikTok, Reels, Shorts).

## Bentuk satu adegan

```gdscript
extends RefCounted

func jalan(p) -> void:
	p.tempat("ruangTamu")
	var nuis = p.karakter("poponuis", -3.0, 0.0, 1)   # nama, x, z, pakaian
	var kucing = p.karakter("kucing", 1.0, 1.0)
	p.kamera(Vector3(0, 2.6, 9), Vector3(0, 1.8, 0))  # posisi, titik yang dilihat

	p.musik("mengendap", 3.0)
	await nuis.jalan_ke(-1.0, 0.0, "sneak").sampai     # tunggu sampai tiba
	nuis.ekspresi("kaget")
	p.suara("gubrak")
	p.getar()
	await p.gepeng(nuis)
	kucing.main("laugh")
	kucing.ekspresi("tertawa")
	await p.tunggu(2.0)                                # adegan selesai saat fungsi selesai
```

Aturan penting:

- Indentasi GDScript memakai **tab**.
- Waktu **hanya** lewat `p.tunggu`, `jalan_ke(...).sampai`, `p.kamera`, dan efek. Jangan memakai `Timer` atau jam komputer.
- Tiap adegan berdiri sendiri. Supaya sambungannya mulus, awali dari posisi akhir adegan sebelumnya.
- Batas pengaman 10 menit film per adegan. Usahakan **paling lama 1,5 menit** karena batas kerja GitHub 6 jam.
- Posisi: `x` kiri (-) / kanan (+), `y` tinggi, `z` belakang (-) / depan (+).
- Kamera harus di dalam ruangan (ruang tamu: z di bawah 10), kalau tidak yang terlihat hanya dinding.

## Perintah

### Panggung (`p`)

| Perintah | Hasil |
|---|---|
| `p.tempat(nama)` | `ruangTamu`, `dapur`, `kamar` (malam), `halaman` |
| `p.karakter(nama, x, z, pakaian)` | `poponuis`, `tikus`, `kucing` |
| `p.kamera(posisi, titik, detik)` | detik 0 = potong langsung |
| `await p.tunggu(detik)` | menunggu |
| `p.dekat(k, jarak, samping)` | potong ke bidikan dekat wajah |
| `p.ikuti([k1, k2], jarak, tinggi)` | kamera mengikuti karakter sampai `p.kamera` dipanggil lagi |
| `p.suara(nama, durasi)` | bunyi (lihat **Suara**) |
| `p.teks("BONK!", detik, di, besar, warna)` | teks komik di layar; `di` = `Vector2(0.5, 0.28)` |
| `p.keju(x, y, z, besar)` | keju, bisa dipantulkan dengan `p.pantul` |

### Karakter (`k`)

| Perintah | Hasil |
|---|---|
| `k.main("wave")` | ganti animasi (`jump` dan `surprised` sekali saja) |
| `k.ekspresi("marah")` | ganti wajah |
| `k.posisi(x, z)` / `k.hadap(x, z)` | pindah / menghadap |
| `k.jalan_ke(x, z, animasi, kecepatan)` | berjalan atau berlari; `await ....sampai` untuk menunggu |
| `k.rute([Vector2(x, z), ...], kecepatan)` | lari melewati beberapa titik tanpa berhenti di tikungan |
| `k.kejar(yang_dikejar, jarak, kecepatan)` | mengejar tepat di belakang, mengikuti jalur yang sama; berhenti dengan `jalan_ke` |
| `k.ancang(detik, x, z)` | ancang-ancang kartun sebelum ngebut (lanjutkan dengan `jalan_ke`) |

Animasi: `idle walk run sneak jump wave look talk point grab carry happy clap laugh sad shy surprised angry sit sleep`

Ekspresi: `netral senang tertawa kaget marah sedih takut licik`

Pakaian (hanya poponuis): setelan 1-15 (lihat `karakter/poponuis/15_style_set_bernomor.png`), 0 = polos.
Untuk baju dasar, celana, sepatu, sablon, dan motif, lihat [CARA_BAJU.md](CARA_BAJU.md).

### Efek

| Efek | Hasil |
|---|---|
| `p.gepeng(k)` / `p.melar(k)` | gepeng / melar lalu membal |
| `p.terpental(k, x, z, tinggi, detik, putar)` | melayang ke titik lain |
| `p.pantul(benda, tujuan, tinggi, detik, kali)` | benda (`Node3D`) memantul |
| `p.getar(kuat, detik)` | layar bergetar |
| `p.debu(Vector3(x, y, z))` | kepulan debu |
| `p.pusing(k, detik)` | bintang di kepala |

Efek bisa ditunggu dengan `await`, atau dijalankan bersamaan tanpa `await`.

### Suara

| Kelompok | Nama |
|---|---|
| Aksi | `tik pop syut siulJatuh boing gedebuk plak gubrak pecah langkah` |
| Perasaan | `ding kaget bintang gagal hmm` |
| Hewan | `cicit meong` |

## Animasi badan

`idle walk run sneak talk` milik Poponuis (semua setelan), kucing, dan tikus memakai gerak buatan animator dari
[Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html) karya
Quaternius (CC0), disimpan di `Src/animasi/` dan dipasang otomatis oleh `godot/mocap.gd`.
Animasi lain masih buatan sendiri, begitu juga ekor dan telinga hewan. Cara memanggilnya tidak berubah.

## Gerakan tambahan

`lompat kena jatuh guling joget dorong duduk` lewat `k.main("jatuh")`, untuk Poponuis, kucing, dan tikus.
Lari kencang: `k.jalan_ke(x, z, "sprint", 5.0)`. `lompat kena jatuh guling` diputar sekali saja.
`dorong` dan `duduk` hanya gerak badan; bendanya disiapkan sendiri.

## Kamera film

| Perintah | Hasil |
|---|---|
| `p.reaksi(k)` | potong ke wajah, menyentak maju (kaget, marah) |
| `p.dua(a, b)` | dua karakter dalam satu bidikan |
| `p.kejaran([dikejar, pengejar, ...])` | bidikan kejar-kejaran berganti sendiri, sampai `p.kamera` dipanggil |

Kamera ini mencari posisi yang tidak terhalang tembok atau perabot. Tetap periksa hasilnya.

## Teks di layar

Pembuat film merasa teks di layar mengganggu. Jangan pakai `p.teks` (judul, efek "BONK!", dan lainnya)
kecuali diminta. Ceritakan lewat gerak, ekspresi, dan suara.

## Memegang benda

Benda yang dibawa karakter harus dipegang tangannya, jangan ditaruh melayang di atas kepala.

    await p.ambil(tikus, pot, 1.0)          # tangan menjulur, benda ditarik ke depan dada
    p.pegang(tikus, pot)                    # langsung sudah memegang
    p.tangkap(orang, pot, 2.0, 1.5)         # benda melayang lalu ditangkap
    p.lepas(tikus)

Benda diberi ukuran pegangan: `set_meta("pegang_tinggi", ...)`, `"pegang_lebar"`, dan `"pegang_miring"`
(dimiringkan supaya tidak menutupi muka). Lengan karakter pendek: dekatkan karakter ke benda sebelum
`ambil`, taruh benda setinggi bahunya, dan buat benda cukup kecil untuk dipeluk.

## Supaya tidak tembus

- Karakter otomatis saling menghindar. Jangan menaruh titik tujuan di atas karakter yang jatuh.
- Benda buatan film (bangku, meja kecil) daftarkan dengan `p.halangi(x, z, jari)`.
- Panggil `kejar` sebelum `rute` si pemimpin, supaya jalurnya cukup lebar untuk pengejar.
- Poponuis berkepala besar: jangan pakai animasi `happy` (lengannya menembus kepala).
- Sebelum dikirim, periksa hasil render bingkai demi bingkai.

## Perabot

`jalan_ke` dan `rute` otomatis memutari perabot bawaan ruangan (`godot/jalur.gd`). Benda tambahan
buatan film, `terpental`, dan lompatan tidak dihitung. Untuk sengaja menembus: `k.bebas = true`.

## Supaya gerakan tidak aneh

- Untuk berpindah pakai `jalan_ke`, `rute`, atau `kejar`. `k.main("run")` saja tidak memindahkan badan, jadi mesin mengembalikannya ke `idle`.
- Jangan diam lebih dari ±3 detik. Isi dengan reaksi (menoleh, ekspresi, `p.dekat`) atau pendekkan adegannya. Durasi panjang bukan tujuan.
- `sit` dan `sleep` hanya kalau karakternya memang berada di atas kursi atau tempat tidur.
- Titik tujuan di dalam perabot digeser ke lantai kosong terdekat; tetap periksa hasil rendernya.
- Sebelum `p.terpental` pada satu karakter, hentikan juga yang mengejarnya (`berhenti`).

## Supaya terasa seperti film

- Potong antar kamera: bidikan lebar untuk gerak, `p.dekat` untuk reaksi wajah.
- Beri jeda sebelum lelucon: menoleh dulu, diam sebentar, baru kaget.
- Sebelum kabur atau mengejar, pakai `k.ancang`. Saat kejar-kejaran, pakai `k.kejar` (jangan beri pengejar tujuan sendiri) dan `p.ikuti`.
- Putar badan, percepatan, pengereman, condong, dan debu sudah otomatis.

## Musik

Pakai ini untuk film baru. Bunyinya dari alat musik sungguhan (FluidSynth + SoundFont
FluidR3_GM, lisensi MIT) yang notnya ditulis dengan kode di `Src/musik.mjs`:

```gdscript
p.musik("santai", 8.0)      # suasana, lama (detik)
p.musik("kejar", 6.0, 1)    # angka ketiga: variasi nada dasar (0-3)
```

| Suasana | Isi |
|---|---|
| `santai` | waltz piano, seruling, biola |
| `mengendap` | petikan senar, klarinet, tuba |
| `kejar` | drum, bass, terompet, xilofon, horn |
| `kalah` | trombon "wah-wah" (±3,5 detik) |
| `menang` | terompet dan lonceng (±2,5 detik) |

Musik berikutnya otomatis memotong yang sebelumnya, dan musik mengecil saat ada efek suara.

**Cerita butuh musik lain?** Tulis suasana baru di `godot/film/<film>/musik.mjs`:

```js
export default ({ main, drum, akor, lagu }) => ({
  sedih: (s, durasi, geser) => {   // s = detik mulai
    lagu(s, 0.4, 'A4 - - G4 F4 - E4 - - -', 3, 80, geser);   // saluran 3 = klarinet
    for (const x of akor('Am', 3)) main(s, 8, x + geser, durasi, 50);   // 8 = biola gesek
  },
});
```

Nomor saluran dan alatnya ada di `SALURAN` di `Src/musik.mjs`. Di komputer sendiri perlu
`sudo apt-get install fluidsynth fluid-soundfont-gm`; di GitHub dipasang otomatis.

## Efek suara per film

Efek khusus satu film ditulis di `godot/film/<film>/suara.js`, lalu dipanggil dengan `p.suara(...)`:

```js
export default ({ nada, desis, acak }) => ({
  bunyiUfo: (ctx, keluar, t) => nada(ctx, keluar, { f: 300, f2: 900, t, d: 0.6, vol: 0.2 }),
});
```

- Suara umum (tabel di atas) dipakai bersama; nadanya otomatis sedikit berbeda tiap kali.
- Contoh: `godot/film/keju/suara.js`.

## Render di GitHub

- **Otomatis:** setiap perubahan di `godot/` yang masuk `main`. Yang dirender adalah film yang berubah, atau `kejar`.
- **Manual:** tab **Actions** → **Film Godot** → **Run workflow** → tulis nama folder film.
- Semua adegan dirender **bersamaan** (paling banyak 20 sekaligus), lalu digabung. Kalau satu gagal, yang lain tetap jalan; tekan **Re-run failed jobs**. Satu adegan paling lama ±1,5 menit film.
- Hasil diunduh di bagian **Artifacts**: `film-<nama>` (utuh) atau `adegan-001`, dan seterusnya.
- Perkiraan waktu: 1 menit film ± 2 jam.

## Render di komputer (opsional)

```sh
npm install --prefix render && (cd render && npx playwright install chromium)
GODOT=/lokasi/godot node godot/render.mjs kejar kejar.gd hasil/001.mp4   # perlu ffmpeg
```

Perlu driver Vulkan. Tanpa Vulkan, tambahkan `MESIN=ringan` (bayangannya lebih keras).

## Menambah karakter atau ruangan

- Karakter: `karakter/<nama>/badan.glb` (nama tulang, animasi, dan ekspresi sama), lalu daftarkan ukurannya di `UKURAN` pada `Src/karakter.js`.
- Ruangan: buat `Src/rumah/<nama>.js` yang mengekspor fungsi `<nama>(scene)`, lalu tambahkan cahayanya di `godot/tempat.gd`.

## Belum ada

- Cerita panjang (baru ada tes 5 detik dan `keju`, 30 detik).
