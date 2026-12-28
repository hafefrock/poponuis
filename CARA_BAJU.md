# Baju dasar

> **Catatan:** contoh di file ini memakai kode three.js. Mesin film sekarang Godot, dan di Godot
> baju dasar, celana, sepatu, sablon, serta motif **belum bisa dipakai** (baru setelan 1-15).

Folder `baju/` terpisah dari setelan di folder `pakaian/`. Tiap baju sudah dengan celana dan sepatu.

| Nomor | Baju | Isi |
|---|---|---|
| 1 | Kaos | sablon depan |
| 2 | Kaos oversize | sablon depan |
| 3 | Kaos lengan panjang | sablon depan |
| 4 | Kemeja | motif |
| 5 | Hoodie | sablon depan |
| 6 | Jaket denim | motif |

## Sablon (baju 1, 2, 3, 5)

Taruh PNG berlatar transparan (ukuran berapa saja) di `karakter/poponuis/sablon/`.
Gambar otomatis dikecilkan pas di dada.

```js
await nuis.baju(1);
await nuis.sablon('karakter/poponuis/sablon/contoh.png');
await nuis.sablon('karakter/poponuis/sablon/contoh.png', { warna: '#222222' });  // kain hitam
await nuis.sablon('karakter/poponuis/sablon/contoh.png', { ukuran: 0.6 });     // sablon lebih kecil
```

## Motif (baju 4 dan 6)

Motif adalah gambar persegi (misalnya 512 x 512) yang sisinya bisa disambung.
Simpan di `karakter/poponuis/motif/`.

```js
await nuis.baju(4);
await nuis.motif('karakter/poponuis/motif/kotak_merah.png');
await nuis.baju(6);                                             // denim biru bawaan
await nuis.motif('karakter/poponuis/motif/denim_hitam.png');
await nuis.motif('karakter/poponuis/motif/garis_biru.png', { ukuran: 0.15 });  // motif lebih kecil
```

## Celana (terpisah dari baju)

| Nomor | Celana |
|---|---|
| 1 | Jeans |
| 2 | Baggy |
| 3 | Cargo |
| 4 | Celana pendek |
| 5 | Jogger |

```js
await nuis.baju(1);
await nuis.celana(4);                        // ganti celananya saja
await nuis.celana(2, { warna: '#222222' });  // warna sendiri (baggy)
await nuis.celana(0);                        // kembali ke celana bawaan baju
```

Celana yang dipilih tetap terpakai walaupun baju atau setelan diganti.

## Sepatu (terpisah dari baju)

| Nomor | Sepatu |
|---|---|
| 1 | Sneakers |
| 2 | Kanvas tinggi |
| 3 | Boots |
| 4 | Sandal jepit |
| 5 | Pantofel |

```js
await nuis.sepatu(3);                        // ganti sepatunya saja
await nuis.sepatu(1, { warna: '#222222' });  // warna sendiri
await nuis.sepatu(0);                        // kembali ke sepatu bawaan baju
```

Simpan file di `karakter/poponuis/sepatu/`.
