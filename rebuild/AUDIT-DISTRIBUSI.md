# Pemeriksaan distribusi data Kalkulator Gaji UMR

**Keputusan untuk versi data 2026** · Cakupan utama tetap 514 kabupaten/kota di 38 provinsi. Sumber identitas sudah diganti, sumber nominal sebagian upah sudah diperbaiki dan berkas peta sudah membawa pemberitahuan lisensi. Status publikasi keseluruhan masih perlu peninjauan. Tidak ada izin baru dari penyedia dalam sesi ini.

Bukti lokal per daerah tersedia di [matriks 514 wilayah](data/audit-distribusi-514.csv). Kolom wage_host hanya mengelompokkan domain URL utama nominal. Kolom scope_url menunjukkan bukti penerapan di daerah. Kolom verification menandai 46 acuan yang perlu bukti tambahan. Kolom mirror khusus arsip historis. Domain pemerintah tidak menjamin lisensi. Domain lain juga tidak otomatis berarti pelanggaran.

## Dasar penilaian

- [UU 28 Tahun 2014, Pasal 40–43 dan penjelasan](https://www.kemhan.go.id/itjen/wp-content/uploads/migrasi/peraturan/NOMOR%2028%20TAHUN%202014.pdf#page=17) membedakan fakta atau data dari karya seperti susunan kompilasi. Ada pengecualian terkait peraturan dan pengumuman pemerintah dengan batas tertentu. Jangan menyamakan setiap keputusan, tabel BPS, dan pemberitaan media dengan peraturan perundang-undangan.
- [UU 14 Tahun 2008 Pasal 5](https://jdih.esdm.go.id/common/dokumen-external/UU%20No.%2014%20Thn%202008.pdf#page=5) mengatur pencantuman asal informasi publik. Pencantuman sumber sendiri belum menyelesaikan seluruh ketentuan penggunaan kembali.
- Untuk aplikasi statis, pengunjung bisa menyimpan JSON lengkap yang dikirim browser. Karena itu penilaian mencakup distribusi berkas, bukan hanya angka yang terlihat di layar. Asumsikan akses publik termasuk kemungkinan penggunaan portofolio profesional. Tidak ada kesimpulan otomatis bahwa portofolio termasuk penggunaan nonkomersial. Ini audit teknis dan penelusuran sumber, bukan pendapat hukum.

## 1. Identitas administratif — penggantian selesai

Aplikasi sekarang memakai fakta nama dan kode yang diekstrak langsung dari [Keputusan Mendagri 300.2.2-2138 Tahun 2025](https://peraturan.bpk.go.id/Details/322942/keputusan-mendagri-no-nomor-30022-2138-tahun), [lampiran resmi A dan B](https://peraturan.bpk.go.id/Download/384753/Lampiran-Kepmen%20300.2.2-2138%20Tahun%202025.pdf). [Perubahan 2430/2025, diktum Kesatu, halaman 4](https://peraturan.bpk.go.id/Download/384720/Kepmendagri%20Nomor%20300.2.2-2430%20Tahun%202025.pdf#page=4) memuat perubahan rekap dan pulau di Aceh dan Sumatera Utara, tanpa penggantian daftar kabupaten/kota bagian B.

Ekstraksi menghasilkan [552 baris beserta nomor halaman PDF](data/kemendagri-2025.csv). Dua nama berawalan Kab diperluas menjadi Kabupaten pada 53.02 dan 95.02. Daerah Khusus Ibukota Jakarta ditampilkan sebagai DKI Jakarta. Seluruh kode, nama tampilan dan induk cocok dengan pemetaan lama. Nama dan kode pada keluaran diambil dari tabel resmi. Arsip riset terdahulu tetap dipakai sebagai pembanding internal dan relasi geometri. Tidak ada pemanggilan API Wilayah.id dalam build atau refresh baru. Jangan membundel arsip riset lama untuk publik.

Reproduksi opsional dengan pdfplumber 0.11.9 dan dua PDF di atas, sesuai urutan argumen. SHA-256 dokumen tercantum di extract_kemendagri.py. Pemeriksaan build normal cukup memakai CSV yang sudah divalidasi.

```
python -B extract_kemendagri.py work/rights/lamp.pdf work/rights/update.pdf
python -B sync_regions.py
```

## 2. Upah — 27 rujukan utama diperbaiki

[Tabel BPS 2824, tahun 2026](https://jateng.bps.go.id/id/statistics-table/2/MjgyNCMy/upah-minimum-provinsi--ump--per-bulan-menurut-provinsi-di-indonesia.html) memuat nominal UMP yang cocok persis untuk Sumatera Utara Rp3.228.949 (11 daerah), Jambi Rp3.471.497 (6) dan Maluku Rp3.334.490 (10). Kode tahun 126. Build sekarang memeriksa angka ini terhadap data daerah dan provinsi. Tautan nominal BPS dipisahkan dari tautan bukti cakupan. Angka 253 UMK dan 261 UMP, seluruh nominal, dan 46 penanda tetap sama. Ini memperkuat jejak asal, tanpa memperluas lisensi BPS.

Sebanyak 497 rujukan nominal utama memakai domain go.id. Sisa 17 terbagi sebagai berikut.

| Daerah | Jumlah | Dasar yang masih perlu ditelusuri |
|---|---:|---|
| Sumatera Utara | 10 | Salinan Kepgub 188.44/908/KPTS/2025, lampiran halaman 5, di luar situs pemprov |
| Kabupaten Tanjung Jabung Timur | 1 | Pemberitaan pengumuman gubernur, minta SK 1200/KEP.GUB/DISNAKERTRANS-3.3/2025 |
| Sulawesi Barat | 5 | Salinan Kepgub 855/2025, 857/2025 dan 859/2025. UMP Rp3.315.934,82 dipertahankan karena BPS hanya menampilkan rupiah bulat |
| Kota Ambon | 1 | Salinan Kepgub Maluku 5434/2025, Rp3.381.225. Ada perbedaan Rp30 dengan jadwal uang saku magang |

[Permenaker 18/2026](https://jdih.kemnaker.go.id/asset/data_puu/2026pmnaker018.pdf#page=6) memuat angka upah dalam cakupan tertentu, bukan daftar universal. Kolom 4 relevan untuk nominal, kolom 5 berisi pembulatan bantuan. [Kepmenaker 252/2026](https://jdih.kemnaker.go.id/asset/data_puu/2026kmnaker252.pdf) membahas uang saku magang. Jangan memindahkan angka tersebut ke kolom UMK hanya untuk mengganti URL. Tetap cari SK melalui JDIH atau PPID masing-masing provinsi.

[calcuid.com](https://calcuid.vercel.app/data/upah-minimum/) menyatakan [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Tautan lisensi, kredit, dan perubahan dicantumkan di aplikasi. Berkas 506 baris yang diperiksa mencampur kategori upah dan sektor, sehingga jumlah barisnya tidak membuktikan cakupan 514 daerah. [Refnusa](https://refnusa.dev/data/upah-minimum-kabupaten-kota/) dipakai sebagai pembanding. Lisensi penyusun tidak otomatis berlaku untuk seluruh sumber lain.

## 3. Pengeluaran dan statistik BPS

Seluruh 514 nilai Maret 2025 memiliki rujukan BPS, 378 ke tabel statistik dan 136 ke publikasi. Angka ini mengukur jenis URL, bukan jumlah dokumen yang telah dibaca langsung. Sejumlah publikasi pernah dicek melalui salinan lain, termasuk 34 daerah di Kalimantan Barat, Kalimantan Tengah dan Papua Barat Daya. Lihat rekam riset di workspace `riset/nasional-2026/RISET-NASIONAL.md`. BPS juga menjadi sumber sebagian indikator historis, sosial dan upah.

Pada 23 Desember 2026, seluruh 37 situs penerbit BPS dalam [daftar kredit](data/kredit-bps.json) memuat izin penggunaan, penyalinan, distribusi dan ekstraksi dengan persyaratan kredit, termasuk [BPS Pusat](https://www.bps.go.id/id/term-of-use) dan [BPS Jawa Tengah](https://jateng.bps.go.id/id/term-of-use). Ketentuan layanan WebAPI terpisah. Aplikasi menyertakan judul, lembaga penerbit, tanggal akses, tautan ke materi asli, dan syarat tiap situs. Aplikasi tidak mewakili atau mendapat dukungan BPS. Periksa pemberitahuan khusus pada publikasi sebelum menggunakan kembali materi lain. Perbarui atau hapus konten yang ditarik. Jangan mengubah tanggal akses tanpa membuka sumber kembali.

Ada 54 tujuan unik. Sebanyak 27 tabel perlu parameter tahun 2025 agar judul tampil. Untuk seri UMP lama, tautan unduhan PDF Riau gagal tersambung. Rujukan sekarang menuju halaman publikasi Riau Dalam Angka 2026. Isi tabel 14.6 belum diperiksa ulang dari PDF. Pemeriksaan halaman mencakup judul dan ketentuan, bukan validasi ulang seluruh angka atau setiap ketentuan khusus di dalam PDF.

Build standar memuat 74 arsip dengan rujukan langsung ke BPS. Sebanyak 51 salinan historis hanya disimpan di riset. Sepuluh tautan Scribd di kolom scopeUrl Maluku merujuk bukti cakupan upah, tanpa membundel dokumen. Nominal UMP menggunakan tabel BPS.

## 4. KHL — jangan mengganti periode atau indikator

[Berita resmi Kemnaker](https://kemnaker.go.id/news/detail/menaker-upah-minimum-harus-makin-dekat-kebutuhan-hidup-layak) menjelaskan peran KHL. Belum ditemukan tabel resmi 38 nilai Desember 2025 yang cocok lengkap dan memiliki ketentuan distribusi jelas. [Tabel historis BPS](https://www.bps.go.id/id/statistics-table/2/NTQ0IzI%3D/kebutuhan-hidup-minimum-layak-khm-khl-) yang teridentifikasi memuat periode lama. Tabel itu tidak dapat menggantikan Desember 2025.

KHL menggunakan angka yang diberitakan [detikFinance (detikcom)](https://finance.detik.com/berita-ekonomi-bisnis/d-8273379/daftar-biaya-hidup-layak-di-38-provinsi-jakarta-rp-5-8-juta). [Ketentuan detikcom](https://www.detik.com/copyright) memperbolehkan penggunaan individu untuk referensi dan nonkomersial, dengan kredit. Pemberitahuan disarankan. Proyek diasumsikan gratis, pribadi dan tanpa promosi jasa berbayar. Portofolio profesional tidak disebut secara khusus. Minta konfirmasi jika digunakan untuk promosi komersial atau di luar cakupan tersebut. Tidak ada izin individual yang telah diperoleh.

## 5. Geometri — kewajiban teknis ditangani

Peta menyebut [OpenStreetMap](https://www.openstreetmap.org/copyright) dan [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Kami menambahkan atribusi, alamat lisensi, sumber dan keterangan pengolahan di dalam 39 JSON turunan. Menu Sumber Data menyajikan berkas yang sama melalui tautan langsung. Lihat [lisensi geometri sumber](https://github.com/ahsa29/kpu-osm-boundaries-2026/blob/main/DATA_LICENSE.md) dan [panduan atribusi](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines). Pertahankan pemisahan geometri dari statistik. Cek kembali akses gratis ke berkas, keterangan lisensi, dan tampilan atribusi pada host publik. Data turunannya tunduk pada ODbL. Periksa cakupan bila kelak menggabungkan basis data.

## 6. Pemeriksaan dan langkah tersisa

1. Dari rebuild/ jalankan `npm test`, lalu `python -B audit_distribution.py`. Buka [matriks](data/audit-distribusi-514.csv) dan filter kolom wage_host, verification, channel dan mirror secara terpisah.
2. Jalankan `python -B review_distribution.py` untuk memeriksa dist/ dan membuat ZIP statis dari daftar berkas yang diizinkan. Jangan unggah folder riset, work/ atau data/. Setelah deploy periksa kembali 39 unduhan geometri.
3. Simpan jawaban BPS dan Kemnaker serta dasar penggunaan per kelompok data. Gunakan [draf permohonan](PERMOHONAN-DATA.md). Jika perlu persetujuan tertulis atau peninjauan hukum, selesaikan sebelum menganggap semua sumber siap rilis. Lisensi kode proyek ditentukan pemilik sendiri.
4. Pastikan sumber pengganti cocok sampai tingkat kode, periode, rupiah dan desimal. Jangan menghapus penanda cakupan UMP hanya karena angka provinsi sudah cocok. Tidak ada deployment atau pengiriman permohonan dalam audit ini.
