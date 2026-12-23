# Cakupan upah dan biaya hidup di 514 kabupaten/kota

Pembaruan 21 Desember 2026 untuk Kalkulator Gaji UMR. Angka berlaku untuk simulasi umum 2026. Penetapan sektoral, ketentuan khusus perusahaan dan penyesuaian upah 2027 berada di luar cakupan.

## Hasil pemeriksaan lanjutan

**Pengeluaran 2025 tersedia untuk 514 dari 514 wilayah.** Dua baris terakhir, Aceh Utara dan Aceh Tamiang, kini cocok dengan nama daerah di dua tabel daring BPS Aceh. Keduanya sudah masuk perhitungan dan peringkat.

**Dari 64 acuan upah yang diperiksa lagi**, tiga UMK dapat ditelusuri ke salinan keputusan. Satu UMK masih bersumber dari pemberitaan. Dari 60 acuan UMP, keterangan pejabat mendukung 15 wilayah dan bukti tidak langsung mendukung 45 wilayah lainnya. Semua nominal punya pembanding per daerah. Kecocokan dengan uang saku magang tidak membuktikan status hukum upah.

- [Hasil per wilayah](cek-upah-64.csv) memuat dasar upah, nomor urut di lampiran Kemnaker, nominal pembanding dan selisih dalam rupiah.
- [Daftar tindak lanjut](perlu-verifikasi-upah.csv) memuat 45 daerah yang perlu keterangan cakupan lebih langsung dan satu UMK yang memerlukan salinan SK. Daftar ini hanya mencakup putaran terakhir.

## Apa yang berubah

Build lama mewajibkan tepat 27 baris keputusan Jawa Barat, dan menyimpan satu tautan upah untuk semua baris. Validasi percontohan tetap dijalankan. Build sekarang menambahkan indeks upah per lokasi kerja dan baris pengeluaran tambahan per domisili. Pengeluaran dan upah diperiksa secara terpisah.

| Ukuran | Lama | Baru |
|---|---:|---:|
| Kabupaten/kota yang punya acuan upah di kalkulator | 27 | 514 |
| UMK yang tercatat | 27 | 253 |
| Acuan UMP di wilayah lainnya | 0 | 261 |
| Pengeluaran lokal Susenas Maret 2025 | 241 | 514 |
| Arsip pengeluaran yang tersedia sebagai pilihan | 0 | 125 |
| Tanpa angka pengeluaran lokal 2023–2025 di data yang diperiksa | 273 | 0 |

Gunakan [matriks 514 wilayah](matriks-514.csv) untuk memeriksa jenis upah, nominal, sumber dan periode pengeluaran. Buka kolom kode sebagai teks. Angka kosong menandakan data belum diketahui. [Cakupan 38 provinsi](cakupan-38.csv) memisahkan sumber dan periode. [Daftar data 2025 yang masih kosong](perlu-data-2025.csv) kini hanya berisi judul kolom. [Audit 125 wilayah](../../rebuild/data/audit-susenas-125.csv) memuat rincian komponen.

## Bukti upah 2026

| Sumber yang ditampilkan | UMK | Acuan UMP | Penafsiran |
|---|---:|---:|---|
| Dokumen atau publikasi daerah dan BPS | 145 | 37 | Mencakup tabel statistik dan keterangan pemda, sebagian melalui kompilasi |
| Lampiran Kemnaker untuk BSU | 94 | 141 | Pakai kolom 4. Jangan gunakan pembulatan bantuan di kolom 5 |
| Salinan SK | 13 | 0 | Sepuluh di Sumut, dua di Sulbar dan satu di Maluku. Dokumen berada di luar situs pemerintah |
| Kesimpulan dari daftar UMK atau pembanding | 0 | 62 | 17 dari daftar UMK dan 45 dari pemeriksaan terbaru |
| Keterangan umum pemprov | 0 | 6 | Rilis Gorontalo berlaku untuk seluruh perusahaan |
| Keterangan pejabat melalui media | 0 | 15 | Cakupan didukung pernyataan pejabat |
| Nominal sekunder | 1 | 0 | Tanjung Jabung Timur |
| **Jumlah** | **253** | **261** | |

Angka 253 adalah hasil kompilasi ini. Sebagian daerah memakai nominal provinsi. Tabel yang menampilkan nominal sama dengan UMP hanya diperlakukan sebagai acuan provinsi bila didukung informasi wilayah dalam sumber. Jenis acuan simulasi tidak dengan sendirinya membuktikan ada atau tidaknya keputusan tersendiri. Enam wilayah DKI Jakarta misalnya tercatat menggunakan UMP di [Permenaker 18/2026](https://jdih.kemnaker.go.id/asset/data_puu/2026pmnaker018.pdf#page=10). Semua baris acuan UMP dikeluarkan dari peringkat UMK.

### Pemeriksaan lanjutan terhadap 104 acuan

[Audit 104 baris](../../rebuild/data/audit-upah-104.csv) memisahkan sumber nominal, dasar cakupan, URL terdahulu, nilai sebelum pemeriksaan, dan nilai sekarang. Dari 104 baris, 88 menggunakan UMP dan 16 menggunakan UMK. [Seri BPS tahun 2026](https://jateng.bps.go.id/id/statistics-table/2/MjgyNCMy/upah-minimum-provinsi--ump--per-bulan-menurut-provinsi-di-indonesia.html) menjadi pembanding awal untuk UMP. Untuk Sultra dan Sulbar, keputusan gubernur memuat pecahan rupiah yang belum tercatat pada seri awal.

| Status audit | Jumlah | Bukti dan batasnya |
|---|---:|---|
| Eksplisit | 7 | Diktum I [Poso](https://jdih.sultengprov.go.id/produk-hukum/detailperaturan/1177) dan [Buol](https://jdih.sultengprov.go.id/produk-hukum/detailperaturan/1178). [Pengumuman Bali angka 4](https://bursakerja.denpasarkota.go.id/files/image/UMK%202026.pdf#page=2) menyebut Bangli, Buleleng, Jembrana, Karangasem dan Klungkung mengikuti UMP. |
| Salinan keputusan | 13 | Tiga keputusan dibahas di bawah. Seluruh 22 UMK cocok dengan [lampiran Kepgub Sumut 188.44/908/KPTS/2025](https://eoffice.spmedika.co.id/doc/uploads/kgsu_penetepan_upah_minimum_kabupaten_kota_%28umk%29_tahun_2026_93c6a32cb6d2d12297f7e87315511c79.pdf#page=5). Sepuluh di antaranya semula bersumber sekunder. [Salinan pembanding](https://www.scribd.com/document/980228275/Sk-Umk-Sumatera-Utara-2026-compressed) memiliki kesalahan baca teks pada baris Binjai. |
| Kesimpulan dari daftar UMK | 17 | Sebelas daerah di Sumut, lima di [Bengkulu](https://jdih.bengkuluprov.go.id/produk-hukum/preview/keputusan-gubernur-bengkulu-nomor-k647dkktrans-tahun-2025-tentang-upah-minimum-kabupatenkota-provinsi-bengkulu-tahun-202-f0ef60#page=3) dan Hulu Sungai Utara di [Kalsel](https://ppidutama.kalselprov.go.id/wp-content/uploads/2025/12/KEPGUB-UMK-DAN-UMSK-TAHUN-2026.pdf#page=4) berada di luar daftar UMK provinsi masing-masing. Status ini merupakan kesimpulan dari daftar, tanpa penyebutan eksplisit nama mereka sebagai pengguna UMP. |
| Pernyataan umum | 6 | [Disnakertrans Gorontalo](https://berita.gorontaloprov.go.id/2025/12/24/disnakertrans-gorontalo-gelar-sosialisasi-ump-tahun-2026/) menyatakan kewajiban UMP bagi seluruh perusahaan di provinsi. Rilis tidak merinci satu per satu kabupaten/kota. |
| Keterangan pejabat melalui media | 15 | Delapan di Sulteng, enam di Jambi dan Kota Padang. |
| Kesimpulan dengan pembanding Kemnaker | 45 | Sumbar 18, Sultra 14, Sulbar 3 dan Maluku 10. |
| Nominal UMK sekunder | 1 | Tanjung Jabung Timur. |

Pada pemeriksaan sebelumnya, angka Buol dikoreksi. [Halaman 2 keputusan](https://jdih.sultengprov.go.id/produk-hukum/unduh/1178#page=2) menuliskan Rp3.198.109,05 dalam angka. Terbilang menyebut “koma lima”. Aplikasi mengikuti angka yang dicetak, menyimpan dua desimal, lalu membulatkan simulasi ke atas menjadi Rp3.198.110. Poso memakai UMK umum Rp3.268.227, di luar UMK sektoral.

[SK Sumbar](https://dpmptsp.agamkab.go.id/assets/fileupload/ib-1778042787.pdf#page=3) menetapkan UMP dan melarang pembayaran di bawah UMP. [JDIH Sulteng](https://jdih.sultengprov.go.id/produkhukum?jenis_peraturan=35&q=upah) mengindeks keputusan upah daerah. [JDIH Sultra](https://jdih.sultraprov.go.id/dokumen/index?DokumenSearch%5Bjudul%5D=upah) menampilkan [UMP](https://jdih.sultraprov.go.id/dokumen/view?id=360) serta UMK [Konawe Utara](https://jdih.sultraprov.go.id/dokumen/view?id=376), [Kolaka](https://jdih.sultraprov.go.id/dokumen/view?id=377) dan [Kendari](https://jdih.sultraprov.go.id/dokumen/view?id=378), sesuai [liputan RRI](https://rri.co.id/kendari/regional/2059648/naik-upah-minimum-di-kendari-kolaka-konut-2026). Hasil pencarian indeks tidak menjamin semua dokumen telah diunggah.

### Cara membaca pembanding untuk 64 wilayah

Kemnaker menjelaskan bahwa [uang saku pemagangan mengikuti upah minimum daerah](https://kemnaker.go.id/news/detail/menaker-imbau-mitra-pemagangan-fasilitasi-uji-kompetensi-peserta-maganghub). [Kepmenaker 252 Tahun 2026](https://jdih.kemnaker.go.id/peraturan/detail/3088/keputusan-menteri-ketenagakerjaan-nomor-252-tahun-2026) menggantikan Kepmenaker 65 Tahun 2026. [Lampiran halaman 7–10](https://jdih.kemnaker.go.id/asset/data_puu/2026kmnaker252.pdf#page=7) menyebut nama wilayah dan uang saku. Angka ini dipakai untuk menguji kewajaran nominal. Jenis acuan tetap ditentukan dari sumber pengupahan.

Dari [64 baris pembanding](../../rebuild/data/cek-silang-kemnaker-64.csv), 46 sama persis, 17 berbeda kurang dari Rp1, dan satu berbeda Rp30. Kolom `allowance_minus_wage` menghitung uang saku dikurangi upah. SHA-256 PDF yang diperiksa adalah `d0c31eb0fb5e2bd16574c3ec436400b3aeca3cb1b6ef6b3a390ce45a52a2c3f1`.

#### Empat UMK

| Wilayah | UMK per bulan | No. lampiran | Dasar pemeriksaan |
|---|---:|---:|---|
| Mamuju | Rp3.363.847 | 281 | [Salinan Kepgub Sulbar 857/2025](https://drive.google.com/file/d/1PGxNQ_ekB5H_xqOaspbOiJm8OMUbbrT6/view), diktum I halaman 2 |
| Polewali Mandar | Rp3.327.886 | 280 | [Salinan Kepgub Sulbar 859/2025](https://drive.google.com/file/d/1VePZK7Bs6m4o2W-1GxYvtNkmGiHKp3Di/view), diktum I halaman 3 |
| Kota Ambon | Rp3.381.225 | 292 | [Salinan Kepgub Maluku 5434/2025](https://drive.google.com/file/d/1PcpjgDoCN4U--F-9m1O-yLTz5jNOR4DY/view), diktum II halaman 2 dan [salinan lain](https://www.scribd.com/document/985282240/UMK-Ambon-2026). Lampiran magang memuat Rp3.381.255. Kalkulator mengikuti SK. |
| Tanjung Jabung Timur | Rp3.486.521 | 304 | [Pengumuman gubernur melalui detik](https://www.detik.com/sumbagsel/berita/d-8275869/ump-dan-umk-2026-di-provinsi-jambi-diumumkan-ini-besarannya) cocok dengan pembanding. [Jambi TV](https://jambitv.disway.id/amp/12222/umk-tanjabtim-2026-rp-348-juta-disnakertrans-ancam-cabut-izin-perusahaan-membandel) menyebut SK 1200/KEP.GUB/DISNAKERTRANS-3.3/2025 tanggal 24 Desember 2025. [JambiLINK](https://jambilink.id/post/6859/umk-tanjabtim-2026-resmi-naik-ditetapkan-rp348-juta-bulan) juga mencantumkan nomor dan nominal tersebut. Diktum belum dapat dibaca. |

#### Enam puluh acuan UMP

| Wilayah | Jumlah | UMP per bulan | No. lampiran | Bukti penerapan |
|---|---:|---:|---|---|
| Sulawesi Tengah | 8 | Rp3.179.565 | 185–192 | [Disnakertrans melalui ANTARA](https://sulteng.antaranews.com/berita/401683/dinas-tenaga-kerja-sulteng-sebut-penetapan-umk-harus-lebih-tinggi-dari-ump) menyebut delapan daerah yang memakai [UMP 2026](https://jdih.sultengprov.go.id/produk-hukum/detailperaturan/1161). |
| Jambi | 6 | Rp3.471.497 | 299–303 dan 305 | [Gubernur melalui detik](https://www.detik.com/sumbagsel/berita/d-8275869/ump-dan-umk-2026-di-provinsi-jambi-diumumkan-ini-besarannya) menyebut Kerinci dan Sungai Penuh mengikuti UMP. Usulan Batanghari, Tebo, Bungo dan Merangin di bawah UMP sehingga tidak direkomendasikan. Nominal mengikuti [salinan SK UMP](https://www.scribd.com/document/970454514/SK-UMP-Jambi-2026). |
| Kota Padang | 1 | Rp3.182.955 | 236 | [Disnaker Padang melalui Padang Ekspres](https://padek.jawapos.com/padang/2512230032/pemko-padang-ikuti-penetapan-ump-sumbar-2026-sebesar-rp318-juta) menyatakan penerapan UMP. |
| Sumatera Barat selain Padang | 18 | Rp3.182.955 | 231–235 dan 237–249 | [Kepgub 562-851-2025](https://dpmptsp.agamkab.go.id/assets/fileupload/ib-1778042787.pdf#page=3) dan nominal tiap daerah mendukung acuan ini secara tidak langsung. |
| Sulawesi Tenggara | 14 | Rp3.306.496,18 | 259–272 | [Kepgub 581/2025](https://jdih.sultraprov.go.id/common/dokumen/2025kg00740581.pdf#page=2), diktum I dan VII. Daerah ber-UMK dikecualikan. Tiga SK UMK teridentifikasi di JDIH. |
| Sulawesi Barat | 3 | Rp3.315.934,82 | 276–278 | [Salinan Kepgub 855/2025](https://drive.google.com/file/d/1DoXZ-YcTKQWMg4WlxkZkF4KhtOO7iXEH/view), diktum I dan V. Majene, Mamasa dan Mamuju Tengah di luar tiga SK UMK yang ditemukan. |
| Maluku selain Ambon | 10 | Rp3.334.490 | 282–291 | [Salinan Kepgub 5430/2025](https://www.scribd.com/document/996865087/UMP-Maluku-2026), diktum II dan IV. Nama per daerah diperiksa di lampiran magang. |

Untuk 43 dari 60 wilayah, nilai sama persis dengan pembanding. Di Sultra dan Sulbar, kalkulator menyimpan nominal SK hingga dua desimal. Angka awal masing-masing Rp3.306.496 dan Rp3.315.934. Sesuai aturan pembulatan aplikasi, simulasi gaji bruto dalam rupiah penuh memakai Rp3.306.497 dan Rp3.315.935. Perubahan hanya berlaku untuk 2026. Data historis BPS tetap utuh.

Bukti yang masih dibutuhkan untuk 45 wilayah adalah pernyataan dinas yang merinci wilayah pengguna UMP atau daftar lengkap keputusan UMK provinsi yang berlaku. Untuk Tanjung Jabung Timur, prioritasnya salinan SK bernomor di atas dari JDIH atau Disnakertrans Jambi.

### Cara pemeriksaan

- Unduhan ulang [lampiran Kemnaker](https://jdih.kemnaker.go.id/asset/data_puu/2026pmnaker018.pdf#page=6) identik secara SHA-256 dengan bahan awal. Sebanyak 259 baris dibandingkan dengan matriks akhir. Dari jumlah itu, 24 memakai rujukan daerah yang lebih langsung. Daerah di luar daftar bantuan diteliti secara terpisah.
- Data tahun 2026 disaring dari [calcuid](https://calcuid.vercel.app/data/upah-minimum/) oleh calcuid, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Hanya baris UMK umum yang dipakai. Nama dipadankan ke kode, nilai diperiksa silang dengan [Refnusa](https://refnusa.dev/data/upah-minimum-kabupaten-kota/) dan dipadukan dengan sumber pemerintah. Kedua kompilasi dapat berasal dari SK yang sama. Tautan rujukan setiap baris ada dalam matriks.
- Nominal di [Jawa Tengah](https://jdih.jatengprov.go.id/produk_hukum/kepgub/sk_100.3.3.1-505_th_2025_auten.pdf#page=5) dan [Banten](https://ppid.bantenprov.go.id/informasi-publik/download/kepgub-banten-upah-minimum-kabupaten-dan-kota-tahun-2026-202512241557.pdf#page=6) dicocokkan dengan lampiran, masing-masing 35 dan 8 nilai. Seluruh pasangan wilayah dan nominal di [BPS Kota Malang](https://malangkota.bps.go.id/id/statistics-table/2/NTI5IzI%3D/regency-municipality-minimum-wage-and-province-in-east-java.html) cocok dengan 38 baris Jawa Timur.
- Tabel [Satu Data NTB](https://data.ntbprov.go.id/dataset/9cfd6ff2-5d7f-44f3-b71b-18850c7445f6/show) memakai urutan sebagian kabupaten berbeda dari kode aplikasi. Pencocokan memakai nama, jenis daerah dan induk. Kabupaten Bima dipisahkan dari Kota Bima.
- Presisi nominal pada sumber dipertahankan sampai dua desimal. Bila kolom simulasi membutuhkan rupiah bulat, nilai pecahan dibulatkan ke atas. UMP pada seri statistik tingkat provinsi dapat berbeda kurang dari Rp1 dari lampiran BSU yang memuat pecahan.
- Untuk simulasi dari UMP, dasar JKN terisi sebagai asumsi yang bisa disunting. Pastikan kembali dari pemberi kerja. Pemilihan UMP ini tidak menentukan kepatuhan pengupahan.

### Perbedaan yang diselesaikan

- Way Kanan memakai Rp3.215.764 dari [diktum Kesatu keputusan gubernur](https://jdih.lampungprov.go.id/product-hukum/provinsi/11565/pdf/penetapan-upah-minimum-kabupaten-way-kanan#page=2). Nominal dan terbilang di gambar dokumen sesuai. [Tabel BPS Lampung](https://lampung.bps.go.id/id/statistics-table/2/Njg3IzI%3D/upah-minimum-provinsi--ump--dan-upah-minimum-kabupaten-kota--umk--di-provinsi-lampung--rupiah-.html) memuat Rp3.125.764. Angka hasil pengenalan teks PDF juga keliru di digit puluhan.
- Kayong Utara memakai Rp3.370.586 sesuai [rilis pemkab](https://mediacenter.kayongutarakab.go.id/berita/detail/umk-kayong-utara-2026-ditetapkan-rp337-juta-naik-465-persen) dan [salinan JDIH Pontianak](https://jdih.pontianak.go.id/media/peraturan/2025/2025kepgub1355.pdf#page=5). Sekadau memakai [acuan provinsi](https://sudahinakertrans.kalbarprov.go.id/storage/file_pdf/Kabupaten_Sekadau/upah-minimum/upah-minimum-125.pdf#page=3).
- Batanghari menggunakan acuan UMP Jambi Rp3.471.497. Angka lebih rendah pada pemberitaan lain tidak dimasukkan karena [laporan pengumuman gubernur](https://jarijambi.com/gubernur-al-haris-umumkan-ump-umk-jambi-2026-berikut-besaran-upah-kabupaten-dan-kota/) menerangkan usulan belum ditetapkan. Nominal cocok dengan lampiran pemagangan nomor 299.

## Pengeluaran rumah tangga

Pengeluaran yang dipakai sebagai pendekatan biaya hidup adalah rata-rata konsumsi per orang per bulan, gabungan perkotaan dan perdesaan. Nilai ini tidak mengukur biaya minimum lajang, kebutuhan keluarga, atau hasil survei harga kos terkini. KHL tetap disajikan di tingkat provinsi. Biaya pribadi dapat dipakai di seluruh wilayah.

Tambahan Susenas Maret 2025 dari tabel daring mencakup [Sumatera Selatan](https://sumsel.bps.go.id/en/statistics-table/3/V1ZKMWVrSTNOek5ZZUZOcVZEZGFValJvV0hWalFUMDkjMw%3D%3D/rata-rata-pengeluaran-per-kapita-sebulan-makanan-dan-bukan-makanan-di-daerah-perkotaan-dan-perdesaan-menurut-kabupaten-kota-di-provinsi-aceh--rupiah---2022.html) 17, [DKI Jakarta](https://jakarta.bps.go.id/en/statistics-table/3/V1ZKMWVrSTNOek5ZZUZOcVZEZGFValJvV0hWalFUMDkjMw%3D%3D/rata-rata-pengeluaran-per-kapita-sebulan-makanan-dan-bukan-makanan-di-daerah-perkotaan-dan-perdesaan-menurut-kabupaten-kota-di-provinsi-dki-jakarta--rupiah---2021.html) 6, [Jawa Tengah](https://jateng.bps.go.id/en/statistics-table/3/V1ZKMWVrSTNOek5ZZUZOcVZEZGFValJvV0hWalFUMDkjMyMzMzAw/rata-rata-pengeluaran-per-kapita-sebulan-makanan-dan-bukan-makanan-di-daerah-perkotaan-dan-perdesaan-menurut-kabupaten-kota-di-provinsi-jawa-tengah--rupiah) 35, [DIY](https://yogyakarta.bps.go.id/en/statistics-table/3/V1ZKMWVrSTNOek5ZZUZOcVZEZGFValJvV0hWalFUMDkjMw%3D%3D/rata-rata-pengeluaran-per-kapita-sebulan-makanan-dan-bukan-makanan-di-daerah-perkotaan-dan-perdesaan-menurut-kabupaten-kota-di-provinsi-di-yogyakarta--rupiah---2024.html) 5, [Jawa Timur](https://jatim.bps.go.id/en/statistics-table/3/V1ZKMWVrSTNOek5ZZUZOcVZEZGFValJvV0hWalFUMDkjMw%3D%3D/rata-rata-pengeluaran-per-kapita-sebulan-makanan-dan-bukan-makanan-di-daerah-perkotaan-dan-perdesaan-menurut-kabupaten-kota-di-provinsi-jawa-timur--rupiah---2024.html) 38 dan [Sulawesi Tengah](https://sulteng.bps.go.id/en/statistics-table/3/V1ZKMWVrSTNOek5ZZUZOcVZEZGFValJvV0hWalFUMDkjMw%3D%3D/monthly-average-of-food-and-non-food-expenditure-per-capita-in-urban-and-rural-areas---by-regency-municipality-in-sulawesi-tengah-province--rupiahs---2017.html) 13. Tabel diperiksa dari judul, tahun isi, nama daerah, komponen makanan dan nonmakanan, serta total provinsi. Tahun atau nama pada alamat web BPS terkadang berbeda dari isi tabel. Total terbitan dipertahankan meski jumlah komponen berbeda Rp1.

Tambahan 34 baris lain berasal dari tabel 11.3 dalam publikasi BPS Provinsi Dalam Angka 2026. Angka makanan, nonmakanan dan total diambil dari kolom 2025. Katalog resmi ditautkan dari aplikasi. Saat unduhan langsung tidak dapat dibaca, pemeriksaan angka menggunakan salinan publik berikut.

| Provinsi | Jumlah | Rujukan |
|---|---:|---|
| Kalimantan Barat | 14 | [Katalog BPS](https://kalbar.bps.go.id/id/publication/2026/02/27/781865cc79397994168774e9/provinsi-kalimantan-barat-dalam-angka-2026.html) dan [salinan hlm. 712](https://id.scribd.com/document/1036370549/Provinsi-Kalimantan-Barat-Dalam-Angka-2026) |
| Kalimantan Tengah | 14 | [Katalog BPS](https://kalteng.bps.go.id/id/publication/2026/02/27/bfa5f180218f9a391faa1db7/provinsi-kalimantan-tengah-dalam-angka-2026.html) dan [salinan tabel 11.3](https://id.scribd.com/document/1018753530/Provinsi-Kalimantan-Tengah-Dalam-Angka-2026) |
| Papua Barat Daya | 6 | [Katalog BPS](https://papuabarat.bps.go.id/id/publication/2026/02/27/45db039d7b362582018754fa/provinsi-papua-barat-daya-dalam-angka-2026.html) dan [salinan hlm. 505](https://id.scribd.com/document/1091315132/provinsi-papua-barat-daya-dalam-angka-2026-pdf) |

**Catatan agregat.** Baris total provinsi pada tabel 11.3 Kalimantan Barat dan Papua Barat Daya masing-masing memuat Rp1.820.223 dan Rp1.803.252. Keduanya berbeda dari total gabungan perkotaan dan perdesaan Rp1.469.934 dan Rp1.816.875 di [referensi nasional](../referensi-provinsi-2025.csv). Untuk tingkat provinsi, kalkulator mempertahankan seri nasional. Pada 20 baris daerah, hasil bagi makanan terhadap total cocok dengan persentase 2025 tabel 11.4 sampai dua desimal. Selisih penjumlahan komponen paling banyak Rp1. Periksa kembali dua agregat itu saat rilis berikutnya tersedia.

### Pemeriksaan 125 baris baru

Seluruh 125 baris kini masuk ke kalkulator. Sebanyak 102 baris berasal dari provinsi selain Aceh. Untuk 23 wilayah Aceh, pemeriksaan akhir menggunakan tabel daring yang menyebut nama daerah. [Daftar 11 publikasi BPS](publikasi-11.csv) memuat tautan resmi, nomor tabel, halaman PDF dan SHA-256. [Catatan tiap daerah](../../rebuild/data/audit-susenas-125.csv) menyimpan nominal, komponen, persentase dan label asli di buku provinsi.

- Baca kolom 2025 untuk makanan, bukan makanan dan total di tabel 11.3, atau 10.3 untuk NTB. Identitas memakai nama, jenis dan provinsi. Kota Solok dan Kota Bima dipisahkan dari kabupaten bernama sama. Sebanyak 22 dari 125 penjumlahan berbeda Rp1 akibat pembulatan. Total terbitan dipertahankan.
- Di luar Aceh, proporsi dua komponen pada 102 baris diperiksa terhadap tabel 11.4 atau 10.4. Toleransi 0,0052 poin persentase memperhitungkan pembulatan. Di Riau, catatan bahasa Indonesia menyebut tahun lama. Kolom tabel dan keterangan bahasa Inggris memuat 2024 dan 2025. Pemisah ribuan campuran dinormalisasi sebelum validasi.
- Di Bengkulu, NTB dan Papua Barat, baris provinsi di bawah tabel kabupaten/kota memuat angka perkotaan. Kolom gabungan perkotaan dan perdesaan pada halaman PDF [633](https://bengkulu.bps.go.id/id/publication/2026/02/27/e88365b132a61801d481aedb/provinsi-bengkulu-dalam-angka-2026.html), [465](https://ntb.bps.go.id/id/publication/2026/02/27/80026e558cf3e04646a79963/provinsi-nusa-tenggara-barat-dalam-angka-2026.html) dan [578](https://papuabarat.bps.go.id/id/publication/2026/02/27/31082846838fef1528e26158/provinsi-papua-barat-dalam-angka-2026.html) cocok dengan [seri nasional](../referensi-provinsi-2025.csv), masing-masing Rp1.498.744, Rp1.402.118 dan Rp1.705.338. Seluruh sepuluh total NTB juga cocok dengan [lampiran 12 Susenas Maret 2025, PDF halaman 87](https://ntb.bps.go.id/id/publication/2026/04/30/4d2ffca756297751373885a5/pengeluaran-untuk-konsumsi-penduduk-provinsi-nusa-tenggara-barat-berdasarkan-hasil-susenas-maret-2025.html).
- [Buku Aceh, tabel 11.3, PDF halaman 597](https://aceh.bps.go.id/id/publication/2026/02/27/b8cef43d1a11052d7722eaa0/provinsi-aceh-dalam-angka-2026.html) menunjukkan pergeseran urutan di kolom 2025. Tabel 11.4 berjudul 2023–2024 sehingga persentasenya tidak dipakai untuk mengonfirmasi tahun 2025. Di blok Aceh Besar hingga Banda Aceh, pengeluaran Aceh Besar muncul pada baris Banda Aceh, dan angka berikutnya tampak bergeser satu baris. Sepuluh dari dua belas pasangan dalam blok dikonfirmasi melalui buku kabupaten/kota. Misalnya [Pidie Jaya, halaman PDF 239](https://pidiejayakab.bps.go.id/id/publication/2026/02/27/c18c7c3b1dfb00741cb4c1ec/kabupaten-pidie-jaya-dalam-angka-2026.html) Rp1.084.439, [Banda Aceh, halaman PDF 566](https://bandaacehkota.bps.go.id/id/publication/2026/02/27/c9099a0c86580a6f5c3f7c1d/kota-banda-aceh-dalam-angka-2026.html) Rp2.366.856, dan [Nagan Raya, halaman PDF 280](https://naganrayakab.bps.go.id/id/publication/2026/02/27/0af1909cc0b980d5c6dd7c86/kabupaten-nagan-raya-dalam-angka-2026.html) Rp1.476.559. Di luar blok itu, Aceh Selatan dan Sabang berbeda Rp2 terhadap buku daerah. Kalkulator mempertahankan seri provinsi pada kedua baris tersebut.
- Untuk [Aceh Utara](https://acehutarakab.bps.go.id/id/publication/2026/02/27/66115453ee088d11ca6bc014/kabupaten-aceh-utara-dalam-angka-2026.html) dan [Aceh Tamiang](https://acehtamiangkab.bps.go.id/id/publication/2026/02/27/d6770de032fe4f0127c116ee/kabupaten-aceh-tamiang-dalam-angka-2026.html), tabel komoditas buku daerah 2026 berakhir pada 2024. Konfirmasi akhir diambil langsung dari tabel daring berikut.

#### Dua angka terakhir di Aceh

Pilih **2025** pada [tabel rupiah BPS Aceh](https://aceh.bps.go.id/id/statistics-table/3/V1ZKMWVrSTNOek5ZZUZOcVZEZGFValJvV0hWalFUMDkjMw%3D%3D/rata-rata-pengeluaran-per-kapita-sebulan-makanan-dan-bukan-makanan-di-daerah-perkotaan-dan-perdesaan-menurut-kabupaten-kota-di-provinsi-aceh--rupiah---2025.html?year=2025) dan [tabel persentase BPS Aceh](https://aceh.bps.go.id/id/statistics-table/3/YkhNcmNWWllSVFZNVEcxWUwxb3dNWHA2VXk5V2R6MDkjMw%3D%3D/percentage-of-monthly-food-and-non-food-expenditure-per-capita-in-urban-and-rural-area-by-regency-municipality-in-aceh-province--2025.html?year=2025). Nama daerah, kedua komponen, total, dan persentase cocok untuk 23 wilayah. Persentase diperiksa dengan toleransi 0,0052 poin persentase. Dalam buku provinsi, pasangan nilai Aceh Utara muncul di baris Bireuen dan Aceh Tamiang di baris Gayo Lues. Acuan akhir mengikuti nama di tabel daring.

| Kabupaten | Kode aplikasi | Makanan | Bukan makanan | Total per orang per bulan | Proporsi makanan |
|---|---|---:|---:|---:|---:|
| Aceh Utara | 11.08 | Rp698.278 | Rp410.964 | **Rp1.109.242** | 62,95% |
| Aceh Tamiang | 11.16 | Rp630.545 | Rp485.254 | **Rp1.115.799** | 56,51% |

Kedua angka digunakan sebagai nilai lokal Maret 2025. Tidak ada lagi wilayah yang memerlukan pengganti dari rata-rata provinsi, arsip atau estimasi.

#### Arsip

- Arsip tetap tersedia sebagai pilihan untuk 125 wilayah. Arsip 2024 berisi 54 wilayah dan arsip 2023 berisi 71 wilayah. Periode dan nilai lama dipisahkan di kolom archive_period dan archive_total.

- Di dalam arsip, 51 total tanpa rincian, berasal dari [salinan lampiran ketenagakerjaan tabel 2, Susenas Maret 2023](https://id.scribd.com/document/684836281/FIX-LAMPIRAN-Surat-Menaker-Ke-Gubernur-Penyampaian-Data-Kondisi-Ekonomi-Dan-Ketenagakerjaan-Untuk-Penghitungan-UM-2023-VER-2-13-11-23). Wilayahnya meliputi NTB (10), Kalimantan Utara (5), Sulawesi Tenggara (17), Papua Barat (7), Papua Selatan (4) dan Papua Tengah (8). Kolom archive_code mempertahankan kode sumber lama yang tidak setara dengan kode administrasi saat ini. Pemetaan memakai nama dan jenis daerah yang cocok unik. Bukti ini perlu dikonfirmasi lagi dengan publikasi setempat. Komponen arsip tanpa rincian dibiarkan kosong di berkas sumber historis.
- Seluruh arsip hanya dipakai jika dipilih pengguna. Tahun diperlihatkan di panel sederhana dan Perencanaan. Arsip tidak disesuaikan dengan inflasi dan tidak masuk peringkat 2025 atau pelatihan estimasi.
- Perencanaan tidak menawarkan estimasi eksperimental karena seluruh wilayah sudah memiliki data lokal.

## Reproduksi

Dari direktori rebuild, jalankan `python -B build.py` untuk memvalidasi masukan dan membangun aplikasi, lalu `python -B coverage.py` untuk membuat ulang lima CSV pelaporan. Bahan baru ada di [upah](../../rebuild/data/upah-2026.csv), [pengeluaran tambahan](../../rebuild/data/susenas-extra.csv), dan [arsip](../../rebuild/data/susenas-historis.csv). Skrip memakai salinan data lokal. Pemeriksaan perubahan sumber, keputusan pengganti, dan pengambilan tabel baru masih manual.
