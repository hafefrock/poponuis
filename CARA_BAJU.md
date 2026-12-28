# Baju dasar

## Cara memakai di film

Pakaian ditulis di `film.json`, bagian `karakter`. Beri tiap penampilan sebuah `kode`:

```json
"karakter": [
  { "kode": "nuisKaos", "nama": "poponuis", "baju": 1, "sablon": "karakter/poponuis/sablon/marjinal.png",
    "warnaBaju": "#ffffff", "celana": 4, "sepatu": 3 },
  { "kode": "nuisKemeja", "nama": "poponuis", "baju": 4, "motif": "karakter/poponuis/motif/kotak_merah.png",
    "ukuranMotif": 0.15, "celana": 2, "warnaCelana": "#c9a227", "sepatu": 1, "warnaSepatu": "#dd3333" },
  ["tikus", 0]
]
```

Lalu di adegan, panggil kodenya:

```gdscript
var nuis = p.karakter("nuisKaos", -1.0, 0.0)
```

Pilihan: `pakaian` (setelan 1-15), `baju`, `celana`, `sepatu`, `sablon`, `ukuranSablon`, `warnaBaju`,
`motif`, `ukuranMotif`, `warnaMotif`, `warnaCelana`, `warnaSepatu`. Yang tidak ditulis memakai bawaan.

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

## Motif (baju 4 dan 6)

Motif adalah gambar persegi (misalnya 512 x 512) yang sisinya bisa disambung.
Simpan di `karakter/poponuis/motif/`.

## Celana (terpisah dari baju)

| Nomor | Celana |
|---|---|
| 1 | Jeans |
| 2 | Baggy |
| 3 | Cargo |
| 4 | Celana pendek |
| 5 | Jogger |

Celana yang dipilih tetap terpakai walaupun baju atau setelan diganti.

## Sepatu (terpisah dari baju)

| Nomor | Sepatu |
|---|---|
| 1 | Sneakers |
| 2 | Kanvas tinggi |
| 3 | Boots |
| 4 | Sandal jepit |
| 5 | Pantofel |

Simpan file di `karakter/poponuis/sepatu/`.
