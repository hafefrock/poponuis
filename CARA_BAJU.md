# Baju dasar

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

1. Buka template baju di aplikasi edit gambar.
2. Taruh desain di dalam kotak putus-putus.
3. Sembunyikan template, simpan sebagai PNG 2048 x 2048 berlatar transparan ke
   `karakter/poponuis/sablon/`.

```js
await nuis.baju(1);
await nuis.sablon('karakter/poponuis/sablon/contoh.png');
await nuis.sablon('karakter/poponuis/sablon/contoh.png', { warna: '#222222' });  // kain hitam
```

Template hanya untuk membuat desain, tidak perlu ditaruh di repo.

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
