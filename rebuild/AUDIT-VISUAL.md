# Audit visual Kalkulator Gaji UMR

Acuan desain mengikuti [kontrak proyek](../CONTRACT-feature-1.md). Peta menjadi bidang utama, angka rata kanan, dan rincian sumber tetap tersedia di dekat nominal.

| Bagian | Temuan | Perubahan |
|---|---|---|
| Peta | Legenda masih memuat nol wilayah tanpa biaya lokal dan jumlah nasional ketika provinsi dipilih. | Legenda nasional menghitung provinsi menurut cakupan UMK. Legenda provinsi menghitung kabupaten/kota menurut UMK atau UMP. |
| Daftar | Prioritas khusus Jawa Barat berasal dari tahap percontohan. | Daftar nasional mengikuti kode wilayah. Di dalam provinsi, kabupaten dan kota bisa dicari berdasarkan nama. |
| Sumber upah | Catatan verifikasi mudah terlewat di bawah hasil. | Tautan di bawah peta membuka daftar menurut provinsi. Penanda menyertakan teks di pencarian, tabel, simulasi dan statistik. Alasan tampil sebelum simulasi. |
| Perencanaan | Domisili dan tempat kerja dapat berbeda. | Penanda untuk upah mengikuti lokasi kerja. Pengeluaran tetap mengikuti domisili. |
| Layar kecil | Pilihan awal provinsi terpotong. | Pilihan awal menjadi “Semua”. Tombol simulasi dan navigasi lebih tinggi. |
| Keterbacaan | Nominal dan keterangan sulit dibedakan ketika memindai tabel. | Nominal upah lebih tebal dan rasio kontras teks pendukung ditingkatkan. |

## Pemeriksaan

- [Daftar audit](../riset/nasional-2026/perlu-verifikasi-upah.csv) cocok dengan 46 kode unik yang ditandai. Ada 45 acuan UMP dan satu UMK Tanjung Jabung Timur. Penanda ini khusus cakupan pemeriksaan terakhir. Ketiadaan tanda tidak menjamin verifikasi hukum penuh.
- Tampilan awal, navigasi peta dan pembesaran teks hingga 200% diperiksa pada lebar 320, 390, 768 dan 1280 piksel.
- Alur uji Majene mencakup daftar nasional, pemilihan daerah, simulasi UMP dan peringatan di hasil. Pemeriksaan Tanjung Jabung Timur membedakan alasan UMK dan penghapusan tanda saat reset.
- Jalankan `npm test` dan `npm run browser` dari folder ini. Uji browser menggunakan server lokal port 5197.

## Implementasi di aplikasi lokal

Tujuh fitur memakai kontrol di `src/controls.css` dan ikon dari SVG yang sama. Formulir tetap memakai pemilih bawaan sistem. Peta dan pencarian bisa dipakai bersama. Di layar HP, pemilih provinsi nasional tersedia satu kali di formulir dan peta menciut setelah kabupaten/kota dipilih.

Pemeriksaan tambahan di `tests/controls.cjs` mencakup posisi dan ukuran panah, layar sempit, pemilihan kembali opsi, subtotal valid dan salah, dua hasil gaji setara, perbandingan bersih dan bruto, visibilitas tahun statistik, serta reset yang dibatalkan atau disetujui. Pengujian dilakukan pada browser desktop dengan simulasi ukuran layar dan sentuhan.
