# Panduan Kalkulator Gaji UMR

**Pembaruan nasional 2026** · [Metode, sumber dan cakupan](../riset/nasional-2026/RISET-NASIONAL.md) · [Matriks 514 wilayah](../riset/nasional-2026/matriks-514.csv)

Acuan upah mencakup 253 UMK dan 261 UMP. Pengeluaran Susenas Maret 2025 mencakup seluruh 514 kabupaten/kota di 38 provinsi. Sebanyak 74 daerah memiliki arsip 2023 atau 2024 yang bisa dipilih. Lihat [audit 104 upah](data/audit-upah-104.csv), [pemeriksaan 64 acuan terakhir](../riset/nasional-2026/cek-upah-64.csv) dan [hasil riset](../riset/nasional-2026/RISET-NASIONAL.md). Data awal Jawa Barat tetap dipakai sebagai pemeriksaan dasar.

Versi ini berjalan di komputer lokal. Gunakan [halaman awal](http://127.0.0.1:5197/) untuk cek sederhana. Menu **Perencanaan** dan **Statistik** di desktop atau **Semua fitur** di layar kecil membuka fitur berikutnya. Semua angka rupiah bersifat nominal.

## Alur penggunaan

| Tujuan | Langkah dan arti hasil |
|---|---|
| Peta interaktif | Gunakan peta awal untuk melihat cakupan. Di Statistik, klik provinsi, pilih **Lihat kabupaten/kota**, pilih daerah di peta atau daftar, lalu **Hitung gaji di sini**. |
| Cek gaji | Untuk cek sederhana, masukkan gaji bersih. Untuk simulasi lanjutan, tentukan lokasi kerja dan tinggal, jenis gaji serta bulan. Gaji bersih tidak dipotong lagi. Sisa = gaji bersih − pengeluaran. Defisit ditampilkan sebagai besarnya kekurangan. |
| Biaya hidup | Pilih satu acuan. Perincian pribadi menjumlahkan sembilan kelompok biaya termasuk cicilan dan tanggungan. Isian kosong pada perincian berarti nol. Total harus positif. |
| Bandingkan tawaran | Isi kedua tawaran, masing-masing dengan gaji dan pengeluarannya. Hasil menampilkan saldo bulan biasa (Maret tanpa bonus), bulan yang dipilih dan total setahun. Biaya dan input bersih dianggap tetap. Jika kedua gaji bruto dan dasar JKN belum lengkap, hasil sementara hanya membandingkan bruto. Rasio gaji bersih terhadap pengeluaran juga ditampilkan. |
| Gaji setara | Untuk rasio daya beli yang sama, kalikan gaji bersih asal dengan biaya tujuan lalu bagi dengan biaya asal. Untuk sisa rupiah yang sama, tambahkan biaya tujuan ke saldo asal. Gaji asal mengacu pada bulan biasa tanpa THR. Salin anggaran pribadi atau tinjau perbedaan acuan sebelum melanjutkan. |
| Gaji ideal | Target bersih = biaya ÷ (1 − persentase tabungan). Target 0 sampai 99% dalam angka bulat. Target dan gaji setara berbasis rasio dibulatkan ke atas. |
| Peringkat dan statistik | Urutan dapat dibalik. Median dihitung di antara data yang tersedia. Nilai sama berbagi peringkat. Tahun hanya berlaku pada upah. Pilih pembanding untuk melihat profil, tren dan perubahan tahunan. |
| Metodologi | Buka **Cara hitung**, **Sumber data**, catatan pada fitur, dan tautan di dekat angka. Tautan sumber eksternal terbuka hanya bila diklik. |

Simulasi lanjutan menerima hingga Rp1 triliun per kolom nominal. Lokasi dan gaji dari cek sederhana bisa dipakai sebagai nilai awal. Anggaran asal dan gaji dibawa antarfitur perencanaan di memori tab. Tawaran B dan daerah tujuan memiliki isian terpisah. Memuat ulang menghapus isian. **Reset semua** juga menghapus isian cek sederhana. Tidak ada akun, analitik, basis data pengguna, parameter URL simulasi atau penyimpanan lokal browser. Server lokal tidak mencatat permintaan.

## Gaji bruto dan potongan 2026

Ini simulasi pegawai tetap swasta dengan satu pemberi kerja sepanjang tahun. Gaji tetap termasuk tunjangan tetap. Satu pembayaran THR atau bonus boleh ditambahkan pada bulan pilihan. Tidak mencakup perubahan gaji, insentif khusus, penghasilan lain, peserta JKN tambahan, gross-up, atau pemutusan hubungan kerja. Cocokkan hasil dengan slip dan bukti potong.

- [Iuran ketenagakerjaan](https://www.bpjsketenagakerjaan.go.id/artikel/18913/artikel-berapa-besaran-iuran-jht%2C-jkk%2C-jkm%2C-jp-dan-jkp) meliputi JHT pekerja 2% dan JP pekerja 1%. Batas JP mengikuti [salinan surat 2025](https://www.ramco.com/hubfs/compliance-portal/surat-informasi-ketentuan-batasan-upah-jaminan-pensiun-tahun-2025.pdf#page=1) hingga Februari dan [salinan surat 2026](https://494075.fs1.hubspotusercontent-na1.net/hubfs/494075/compliance-portal/notification-number-b1226022026.pdf#page=1) mulai Maret.
- [BPJS Kesehatan](https://web.bpjs-kesehatan.go.id/uploads/information/4bd28c6ea8f022040f6eb93cfcd6e723.pdf#page=57) menggunakan JKN pekerja 1% dan perusahaan 4%. Dasar otomatis memakai nilai lebih tinggi antara upah tetap dan UMK tempat kerja, dibatasi Rp12 juta. Jika UMK belum tersedia, dasar perlu diisi dari slip atau perusahaan.
- Bruto pajak mencakup kas dan premi perusahaan JKN, JKM dan JKK sesuai [contoh DJP A1](https://pajak.go.id/sites/default/files/2025-12/Pembuatan%20Bukti%20Pemotongan%20PPh%20Pasal%2021-Tahunan%20A1%20%20%281%29.pdf#page=17). Iuran pemberi kerja ini tidak ikut dipotong dari kas pekerja.
- Januari–November memakai [tabel TER DJP halaman 40–42](https://static.pajak.go.id/download/kalkulator/Buku_PPh2126_Release_20240108.pdf#page=40). Pada Desember, pajak dihitung kembali sesuai [PMK 168/2023](https://pajak.go.id/sites/default/files/2024-02/PMK%20168%20Tahun%202023%20Tentang%20PPh%20Pasal%2021%20TER.pdf#page=17) setelah biaya jabatan, JHT, JP dan PTKP. PKP dibulatkan turun ke ribuan. Selisih negatif dikembalikan. Pembulatan potongan ke rupiah terdekat dapat menyebabkan selisih kecil.

## Data tambahan

[Asal data dasar dan batas distribusi](DATA.md) tetap berlaku. [Berkas indikator](data/indicators.json) berisi nilai dan tautan. Layar Statistik menghubungkan tautan ke tiap profil.

- UMP 2021–2025 mengikuti [BPS Riau, tabel 14.6](https://web-api.bps.go.id/download.php?f=taIQljyp8C36myT6bDv5nThYbUhPeGZnQ3dIejIyWkZxRHhDU2dZTU8yK0paajVHdE1heWZPWlU3QXZ3ZWxzeGQreENtdGNCdGY2STlsZ2I2a1c4NE5sNVFzamVyYnNqYTZtcjYvMTdPUDZvd1kwVHlOUld4UitmUEFIdHJOSERKZzlObjd4Mm1EVkt4R1VlVmJKWTlJRGFaUytBNFpKeC9lcUQzUjlBOGlzNTRUS1ZJdEpjQm9jRytGV1FHcVc3RURBdlBhS2NZdHVMTWF2ZTlmYkFabGo2MkVmQVBtUVNyNG1mdnd3eG0wdHUzU0dXVUZ6ZElqaExqZ0Nub2JLRUtzdWw0UXhyVFV5VGQxaXg%3D#page=672). Nilai kosong di provinsi hasil pemekaran tetap kosong. Perhatikan perubahan cakupan di Tanah Papua. UMP 2026 mengikuti [BPS Jawa Tengah](https://jateng.bps.go.id/id/statistics-table/2/MjgyNCMy/upah-minimum-provinsi--ump--per-bulan-menurut-provinsi-di-indonesia.html). Kode BPS dipadankan dengan kode administrasi berdasarkan nama, terutama untuk Papua.
- Riwayat UMK 2024–2026 hanya mencakup 27 wilayah Jawa Barat berdasarkan keputusan [2024](https://jdih.jabarprov.go.id/page/eksekusi_download/32/2023kg00320804.pdf#page=3), [2025](https://jdih.jabarprov.go.id/page/eksekusi_download/32/2024kg00320798.pdf#page=2) dan [2026](https://jdih.jabarprov.go.id/page/eksekusi_download/32/2025kg00320862.pdf#page=3). Angka UMP tidak mengisi UMK kosong.
- Profil provinsi menggunakan [IPM 2025](https://www.bps.go.id/id/statistics-table/3/V25GaFNHaExaMnhITm1sWmRrUlJZelJzYUc1SGR6MDkjMw%3D%3D/indeks-pembangunan-manusia-menurut-provinsi--2014.html), [kemiskinan Maret 2025](https://www.bps.go.id/id/statistics-table/3/UkVkWGJVZFNWakl6VWxKVFQwWjVWeTlSZDNabVFUMDkjMw%3D%3D/jumlah-dan-percentase-penduduk-) dan [TPT Agustus 2025](https://www.bps.go.id/id/publication/2025/12/30/cd78a8ff95fcf228a712e8ac/labor-market-indicators-indonesia-august-2025.html), kolom Lampiran 17 yang diperiksa dalam [audit](../hasil-audit/Verifikasi-provinsi.csv). Profil lokal menggunakan [indikator percontohan Jawa Barat](../riset/jabar-2026.json).
- KHL provinsi Desember 2025 menggunakan [laporan detikFinance atas data Kemnaker](https://finance.detik.com/berita-ekonomi-bisnis/d-8273379/daftar-biaya-hidup-layak-di-38-provinsi-jakarta-rp-5-8-juta), sumber sekunder. Selisih UMP dan KHL mencakup dua periode. [Survei Komite Hidup Layak 2023](https://majalahsedane.org/komite-hidup-layak-upah-murah-dan-ketidakpastian-pendapatan-menjerat-buruh-dalam-lingkaran-utang/) hanya ditampilkan sebagai konteks karena cakupannya terbatas.
- Acuan awal memakai KHL provinsi. Angka lokal Maret 2025 tersedia sebagai pilihan di seluruh daerah. Pilihan estimasi eksperimental hanya muncul jika angka lokal tidak tersedia. Arsip memakai tahun asal tanpa penyesuaian inflasi.
- Sebanyak 37 lapisan peta tambahan di `layers/` diolah dari [KPU OSM Boundaries](https://github.com/ahsa29/kpu-osm-boundaries-2026), versi 2026-10-10b, dengan pencocokan osmId, proyeksi dan penyederhanaan jalur untuk layar. [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Lapisan dimuat sesuai pilihan provinsi.

## Build dan sinkronisasi

Build normal sepenuhnya lokal. Jalankan `python -B build.py` di direktori proyek. Setelah penambahan berkas baru, mulai ulang server agar daftar berkas yang dilayani ikut diperbarui.

Perintah `npm run refresh` secara berurutan memeriksa 38 provinsi dan 514 kabupaten/kota terhadap ekstrak lokal Kepmendagri 2138/2025, mengambil 37 lapisan tambahan sesuai manifest peta, memvalidasi hash sumber, lalu menjalankan build. Perintah ini menggunakan jaringan tanpa data pengguna. Normalisasi nama terbatas pada DKI Jakarta dan singkatan Kab. Perubahan kode, nama atau hash menghentikan proses agar selisih dapat diperiksa. Server dan browser tidak menjalankan sinkronisasi ini. Tidak ada penjadwalan di komputer pengguna.

Tabel BPS, KHL, aturan iuran dan keputusan upah menggunakan versi sumber yang tercatat. Akses otomatis ke tabel BPS dibatasi dan WebAPI memerlukan kredensial. Pembaruan indikator membutuhkan pemeriksaan periode dan cakupan sebelum mengganti masukan. Izin penyebaran setiap sumber serta lisensi kode tetap perlu ditetapkan sebelum penerbitan.

## Menguji ulang

Jalankan di direktori ini. Gunakan Python 3.10+, Node.js, Playwright 1.62.1, Edge dan Chrome. Playwright tidak disertakan di proyek ini; pasang untuk Node.js atau arahkan `NODE_PATH` ke pemasangan yang ada.

```powershell
python -B build.py
python -B -m unittest discover -s tests
node --test tests/money.test.js tests/finance.test.js
# Dengan server lokal aktif di port 5197
node tests/browser.cjs
node tests/map-access.cjs
node tests/features.cjs
```

Gunakan variabel lingkungan `REVIEW_PORT` untuk port lain. Bukti pengujian sintetis berada di `work/acceptance/`, `work/map-access/` dan `work/features/`. Pemeriksaan independen berada di [folder verify](../verify/).
