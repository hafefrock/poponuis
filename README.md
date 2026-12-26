# Poponuis

Film komedi animasi 3D yang dibuat dengan kode (three.js 0.170.0).
Ceritanya dipahami tanpa bahasa: hewan tidak bicara, Poponuis bicara sedikit saja.

## Karakter

| Nama panggilan | Siapa | Tinggi | Ukuran | Pakaian |
|---|---|---|---|---|
| `poponuis` | manusia (pria) | tinggi | 1 | 15 set |
| `kucing` | kucing oranye | sedang | 0.6 | tidak ada |
| `tikus` | tikus | kecil | 0.45 | tidak ada |

## Susunan folder

    adegan/adegan.js              naskah film (komedi rebutan keju, 10 detik)
    Src/karakter.js               pemanggil karakter, animasi, ekspresi, kamera
    Src/latar.js                  ruang tamu dan benda (keju, bintang pusing)
    Src/suara.js                  musik dan efek suara
    karakter/poponuis/badan.glb   Poponuis polos
    karakter/poponuis/pakaian/    pakaian_01.glb sampai pakaian_15.glb
    karakter/kucing/badan.glb     Kucing
    karakter/Tikus/badan.glb      Tikus

Huruf besar dan kecil pada nama folder harus persis sama. Kalau nama folder diubah,
kodenya juga harus diubah.

## Menjalankan film

Repo ini belum punya halaman pemutar (`index.html`), jadi film belum bisa diputar langsung
dari GitHub Pages. Pemutar perlu membuat `Panggung` dari `Src/karakter.js`, lalu memanggil
fungsi di `adegan/adegan.js`:

```js
import { Panggung } from './Src/karakter.js';
import adegan from './adegan/adegan.js';

const panggung = new Panggung();
adegan(panggung);
```

Suara baru aktif setelah `panggung.aktifkanSuara()` dipanggil dari sentuhan atau klik.

## Membuat adegan

Isi `adegan/adegan.js`. Bentuk dasarnya:

```js
import { ruangTamu } from '../Src/latar.js';

export default async function adegan(panggung) {
  ruangTamu(panggung.scene);

  const nuis = await panggung.buatKarakter('poponuis', { pakaian: 1, x: -4 });
  const kucing = await panggung.buatKarakter('kucing', { x: 1 });

  await nuis.jalanKe(-1.5, 0);          // jalan, tunggu sampai tiba
  nuis.main('surprised');               // gerakan
  nuis.ekspresi('kaget');               // wajah
  panggung.suara('kaget');              // suara
  await panggung.tunggu(1);             // jeda 1 detik

  kucing.main('laugh');
  kucing.ekspresi('tertawa');
  await panggung.tunggu(2);
}
```

Baris dengan `await` ditunggu sampai selesai. Tanpa `await`, gerakan berjalan bersamaan.

## Perintah

### Karakter

```js
const k = await panggung.buatKarakter('poponuis', { pakaian: 3, x: 0, z: 0 });
```

Posisi: `x` kiri (-) dan kanan (+), `z` belakang (-) dan depan (+).

| Perintah | Hasil |
|---|---|
| `k.main('wave')` | animasi berulang |
| `k.main('jump', { ulang: false })` | animasi sekali saja |
| `k.ekspresi('marah')` | ganti wajah dengan halus |
| `k.ekspresi('netral', { halus: 0 })` | ganti wajah langsung |
| `await k.pakai(5)` | ganti pakaian, 1 sampai 15 (0 = polos) |
| `k.posisi(2, 0)` | pindah langsung |
| `k.hadap(0, 10)` | menghadap ke suatu titik |
| `await k.jalanKe(2, 0)` | berjalan |
| `await k.jalanKe(-2, 0, { lari: true })` | berlari |
| `await k.jalanKe(1, 0, { animasi: 'sneak' })` | mengendap |

Pakaian hanya untuk Poponuis. Nomornya bisa dilihat di
`karakter/poponuis/15_style_set_bernomor.png`.

### Animasi (20)

`idle` `walk` `run` `sneak` `jump` `wave` `look` `talk` `point` `grab` `carry` `happy`
`clap` `laugh` `sad` `shy` `surprised` `angry` `sit` `sleep`

### Ekspresi wajah

`netral` `senang` `tertawa` `kaget` `marah` `sedih` `takut` `licik`

Animasi dan ekspresi bisa dipakai bersamaan.

### Panggung

```js
await panggung.tunggu(2);                                                  // jeda
await panggung.kamera({ posisi: [0, 2, 8], lihat: [0, 1.6, 0], detik: 2 }); // gerakkan kamera
await panggung.teks('BONK!', 1);                                           // tulisan di layar
panggung.suara('musikKejar', 2);                                           // suara, 2 detik
```

### Suara

| Nama | Bunyi |
|---|---|
| `tik` | ketukan kecil |
| `ding` | berhasil |
| `boing` | pegas |
| `kaget` | terkejut |
| `syut` | melesat |
| `gubrak` | tabrakan |
| `bintang` | pusing |
| `cicit` | suara tikus |
| `gagal` | terompet sedih |
| `musikNgendap` | musik mengendap |
| `musikKejar` | musik kejar-kejaran |

## Ukuran karakter

Ubah `UKURAN` di `Src/karakter.js`, atau untuk satu karakter saja:
`panggung.buatKarakter('tikus', { ukuran: 0.4 })`.

## Menambah karakter baru

1. Buat `karakter/nama_baru/badan.glb` (nama tulang dan animasinya harus sama).
2. Tambahkan ukurannya di `UKURAN`.
3. Panggil dengan `panggung.buatKarakter('nama_baru')`.

## Gaya visual (rencana)

Gabungan Pixar dan The Bad Guys: warna berani, bayangan lembut bertingkat, latar agak buram,
karakter tanpa garis tepi. **Belum dipasang di kode**, jadi film saat ini masih tampilan dasar.
