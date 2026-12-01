# Apotek Kebun

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/arestafirman/best-gardening-game-20261201/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/arestafirman/best-gardening-game-20261201/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

**Apotek Kebun** — kebun herbal apotek desa di iklim tropis. Tanam 8 tanaman obat, panen, racik 6 ramuan, dan penuhi pesanan warga untuk koin dan reputasi.

## Cara main

- **Tanam:** pilih benih di inventory bawah (klik, atau tombol 1–8), lalu klik bed kosong.
- **Siram:** klik tanaman yang kering (kelembapan ≤ 30%) — tukang kebun menyiram dengan watering can. Hujan menyiram gratis (+40 lembap semua bed).
- **Tumbuh:** tanaman tumbuh 1 tahap per hari kalau kelembapan tanah > 30. Tiap tanaman punya jadwal panen beda (2–9 hari) dan musim favorit (hasil panen x2).
- **Panen:** klik tanaman matang (label PANEN!).
- **Racik:** buka panel Racik (B), pilih 2 hasil panen sesuai resep — jadi 1 ramuan.
- **Pesanan warga:** serahkan ramuan yang diminta (klik kartu pesanan) sebelum tenggat hari — dapat koin + reputasi.
- **Toko benih:** beli benih (T). **Akhiri Hari:** Spasi — cuaca mengubah kelembapan, tanaman tumbuh, musim berganti tiap 7 hari.
- Selesai setelah 28 hari (4 musim penuh), lalu bisa main lagi (R).

## Tanaman & ramuan

| Tanaman | Panen | Musim favorit |
| --- | --- | --- |
| Mint | 2 hari | Hujan |
| Cabai | 3 hari | Kemarau |
| Kunyit | 4 hari | Peralihan |
| Tomat | 4 hari | Kemarau |
| Lavender | 5 hari | Panen Raya |
| Jahe | 6 hari | Hujan |
| Bunga Matahari | 7 hari | Kemarau |
| Ginseng | 9 hari | Peralihan |

Ramuan: Teh Mint (Mint + Lavender), Salep Cabai (Cabai + Jahe), Jamu Kunyit (Kunyit + Jahe), Minyak Lavender (Lavender + Bunga Matahari), Sirup Jahe (Jahe + Mint), Tonik Ginseng (Ginseng + Kunyit).

## Musim

Kemarau → Hujan → Peralihan → Panen Raya, masing-masing 7 hari. Cuaca harian deterministik dari seed dunia: Cerah, Mendung, Gerimis, Hujan.

## Jalankan

```sh
node serve.ts
# buka http://localhost:8080
```

Screenshot deterministik: `?shot=cover|brew|seasons|harvest&seed=7`.

Vanilla JS + Canvas 2D, tanpa library, tanpa network. Semua sprite digambar prosedural dari bentuk dasar. Lisensi: lihat `LICENSE`.
