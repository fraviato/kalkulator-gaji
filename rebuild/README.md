# Kalkulator Gaji UMR

Untuk Vercel, gunakan hanya isi `dist/` sebagai situs statis. Jalankan `npm test`, `python -B audit_distribution.py`, dan `python -B review_distribution.py` dari folder ini dengan folder riset tersedia di sebelahnya. Ekstrak `work/kalkulator-gaji-umr-vercel.zip` jika memindahkan hasil build. Jalankan `npm start` lalu `npm run browser` di terminal lain untuk pengujian. Lihat [audit distribusi](AUDIT-DISTRIBUSI.md).

**Pembaruan nasional 2026** · [Metode, sumber dan cakupan](../riset/nasional-2026/RISET-NASIONAL.md) · [Matriks 514 wilayah](../riset/nasional-2026/matriks-514.csv)

Acuan upah mencakup 253 UMK dan 261 UMP. Pengeluaran Susenas Maret 2025 mencakup seluruh 514 kabupaten/kota di 38 provinsi. Sebanyak 74 daerah memiliki arsip 2023 atau 2024 yang bisa dipilih. Lihat [audit 104 upah](data/audit-upah-104.csv), [pemeriksaan 64 acuan terakhir](../riset/nasional-2026/cek-upah-64.csv) dan [hasil riset](../riset/nasional-2026/RISET-NASIONAL.md). Data awal Jawa Barat tetap dipakai sebagai pemeriksaan dasar.

[Pratinjau lokal](http://127.0.0.1:5197/) · [Bukti pengujian](PENGUJIAN.md) · [Asal dan hak penggunaan data](DATA.md)

Pilih kabupaten/kota melalui peta, daftar, atau pencarian. Masukkan gaji bersih satu orang per bulan. Sisa dihitung dari gaji bersih dikurangi satu acuan pengeluaran. Saat hasil negatif, angka menunjukkan jumlah kekurangan. Pilih **Simulasikan dari UMK** atau **Simulasikan dari UMP** untuk memakai acuan setempat sebagai gaji bruto di perencanaan.

Legenda nasional membedakan provinsi yang seluruh daerahnya memakai UMK dari provinsi yang sebagian atau seluruh daerahnya memakai UMP. Setelah provinsi dipilih, legenda menghitung kabupaten/kota untuk tiap jenis upah. Daftar nasional mengikuti kode wilayah.

Pilih **46 daerah perlu verifikasi** di bawah peta untuk membuka daftar berdasarkan provinsi. Sebanyak 45 daerah belum memiliki konfirmasi langsung atas penerapan UMP. Untuk UMK Tanjung Jabung Timur, salinan SK masih dicari. Tanda ini hanya menyangkut upah. Cakupannya mengikuti [daftar tindak lanjut](../riset/nasional-2026/perlu-verifikasi-upah.csv). Setelah memilih provinsi, daftar dan pencarian hanya menampilkan daerah di provinsi itu. Pilih **Semua** untuk menghapus filter. Nama pendek Solo, Jogja, Jaksel dan Tangsel juga dikenali. Untuk berpindah memakai keyboard, gunakan Tab, panah dan Enter. Gunakan Escape untuk menutup daftar atau dialog.

### Tampilan dan navigasi

Di HP, pilih provinsi di formulir atau langsung pada peta. Setelah memilih kabupaten/kota, gunakan **Lihat peta** untuk membuka kembali peta tanpa menghapus gaji. Tombol **Ganti fitur** tersedia di HP dan tablet. Panel perbandingan menyediakan pintasan ke kedua lokasi.

**Reset** membersihkan kalkulator sederhana. Untuk menghapus seluruh isian lintas fitur, pilih **Reset semua** di perencanaan atau statistik dan konfirmasi. Memuat ulang tab juga menghapus isian.

Kolom rupiah memakai pemisah ribuan setelah pengguna selesai mengetik. Rincian biaya pribadi menampilkan subtotal selama pengisian. Gaji setara memisahkan target daya beli dari target sisa rupiah. Lihat [audit visual](AUDIT-VISUAL.md) untuk cakupan pengujian.


## Menjalankan aplikasi

Gunakan Python 3.10 atau lebih baru di direktori ini. Masukan berasal dari folder saudara `../riset`, `data/` dan `layers/`. Build dan server hanya membutuhkan pustaka standar Python. Baca [panduan fitur, rumus dan pengujian](FITUR.md) untuk melihat cakupan versi lengkap.

```powershell
python -B build.py
python -B serve.py
```

Buka [127.0.0.1 pada port 5197](http://127.0.0.1:5197/). Server hanya mendengarkan koneksi dari komputer ini. Jika server review sudah berjalan, cukup jalankan build lalu muat ulang. Hentikan server manual dengan Ctrl+C.

Jika perintah `python` tidak ditemukan atau membuka Microsoft Store, pasang Python 3.10 atau lebih baru terlebih dahulu, lalu buka ulang terminal.

## Susunan proyek

- `build.py` memvalidasi identitas, cakupan, periode, komponen Susenas, data Jawa Barat, cek silang BSU, matriks kesiapan dan hash geometri. Build menulis berkas siap pakai beserta manifest integritas ke `dist/`.
- `geometry.py` mengubah poligon ke jalur SVG. Peta detail dimuat ketika provinsi atau salah satu wilayahnya dipilih.
- `src/` memuat antarmuka HTML, CSS dan modul JavaScript tanpa kerangka kerja atau pustaka jaringan. `money.js` berisi validasi teks penuh dan rumus. `app.js` mengelola pemilihan wilayah dan perhitungan di memori. Setiap berkas JSON diperiksa terhadap SHA-256 sebelum digunakan.
- `serve.py` hanya melayani keluaran web dari `dist/`. Browser tidak mengirim gaji, pengeluaran pribadi, atau hasil simulasi. Tidak ada akun, analitik maupun penyimpanan sesi. Tautan eksternal dibuka atas tindakan pengguna.
- `tests/` berisi uji Python, Node dan Playwright. Skrip uji memakai angka sintetis dan data publik. Bukti tersimpan di `work/acceptance/`, di luar direktori server.

Jangan membuka HTML lewat `file://`. Modul browser, pemuatan data dan pemeriksaan integritas memerlukan server lokal. Tidak ada izin publikasi yang diberikan melalui build atau hasil pengujian ini.
