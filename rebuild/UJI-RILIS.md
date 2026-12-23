# Uji kandidat rilis · 23 Desember 2026

Versi statis diuji di localhost melalui Microsoft Edge 159.0.4402.78 dan Playwright. Lebar ponsel disimulasikan. Belum ada hasil untuk Vercel, ponsel fisik, Safari atau pembaca layar.

| Pemeriksaan | Hasil dan bukti |
|---|---|
| Build dan hitungan | [8 tes Python dan 8 tes Node lulus](bukti-rilis/unit.log). Tanda rentang tahun di dua baris log rusak saat perekaman. Rentangnya 2021–2026 untuk UMP dan 2024–2026 untuk UMK Jawa Barat. |
| Alur browser | [Seluruh rangkaian lulus](bukti-rilis/browser.log), termasuk 48 skenario tampilan dan 514 nama pada lebar 320, 390, 768, 1024, 1280 piksel. |
| Peta | Di Kota Bekasi, Rp4.000.000 dikurangi KHL Rp4.122.871 menghasilkan kekurangan Rp122.871. Pada 320, 390, 768 dan 1280 piksel, tidak ada titik sampel yang terhalang pada teks normal maupun 200%. |
| Arsip | Kabupaten Lombok Barat tetap punya angka Maret 2025 tanpa pilihan salinan lama. Uji arsip 2023 memakai Kabupaten Bengkulu Selatan, Rp1.156.905. |
| Sumber dan lisensi | [Tes tambahan](bukti-rilis/credits.log) lulus pada 320, 390, 1280 piksel. Tes membuka footer, memeriksa 54 kredit dan tanggal akses, lebar dialog serta fokus setelah Escape. Pada 320 piksel, 39 unduhan mengembalikan lisensi ODbL. Tes ini dijalankan terpisah lalu ditambahkan ke npm run browser. |
| Keluaran statis | 115 berkas ZIP Vercel cocok dengan dist/. Pemeriksaan mencakup integritas JSON, gzip, nominal upah, pengeluaran 2025, KHL dan atribusi peta. |

**Temuan visual yang masih terbuka.** Di lebar 390 piksel, saat judul bagian kredit BPS digulir sampai tepi atas dialog, tombol tutup dapat menutupi sebagian baris pertama. Teks kembali terlihat dengan menggeser posisi gulir. Tes lebar horizontal tidak memeriksa tumpang tindih ini.

## Mengulang pada workspace lengkap

Di rebuild/ dengan ../riset/ tersedia, jalankan npm test, python -B audit_distribution.py, lalu python -B review_distribution.py. Jalankan npm start jika port 5197 belum aktif. Di terminal lain jalankan npm run browser dengan Playwright dan Edge tersedia. Setelah deploy, ulangi cek hasil Bekasi, muat ulang setiap fitur, buka sumber BPS serta unduh peta nasional dan daerah lewat host publik.

SHA-256 paket Vercel yang diperiksa

`22997d0ea544d41cc3f637ccb500258cc11975a17137692a03456b6a527c1d0c`
