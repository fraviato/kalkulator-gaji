# Asal data dan batas distribusi

**Pembaruan nasional 2026** · [Metode, sumber dan cakupan](../riset/nasional-2026/RISET-NASIONAL.md) · [Matriks 514 wilayah](../riset/nasional-2026/matriks-514.csv)

Acuan upah mencakup 253 UMK dan 261 UMP. Pengeluaran Susenas Maret 2025 mencakup seluruh 514 kabupaten/kota di 38 provinsi. Sebanyak 74 daerah memiliki arsip 2023 atau 2024 yang bisa dipilih. Lihat [audit 104 upah](data/audit-upah-104.csv), [pemeriksaan 64 acuan terakhir](../riset/nasional-2026/cek-upah-64.csv) dan [hasil riset](../riset/nasional-2026/RISET-NASIONAL.md). Data awal Jawa Barat tetap dipakai sebagai pemeriksaan dasar.

Rujukan fitur pertama dari [folder riset](../riset/RISET-DATA.md). Batas wilayah tidak diverifikasi di lapangan. Browser memuat data lokal. Sumber tambahan dan mekanisme sinkronisasi terpisah dijelaskan di [panduan versi lengkap](FITUR.md).

## Pemeriksaan terbaru

Lihat [audit distribusi nasional](AUDIT-DISTRIBUSI.md), [matriks 514 daerah](data/audit-distribusi-514.csv), dan [draf permohonan resmi](PERMOHONAN-DATA.md). Kode dan nama pada produk sudah diambil langsung dari lampiran Kemendagri. Tabel lama di bawah menjelaskan masukan riset historis. Wilayah.id bukan sumber keluaran baru.

Rujukan nominal UMP untuk 27 daerah sekarang memakai tabel BPS. Bukti mengenai daerah yang mengikuti UMP tetap terpisah. Atribusi dan pemberitahuan lisensi geometri ada pada aplikasi dan 39 berkas JSON peta. Bukti izin distribusi seluruh sumber belum tersedia.

## Sumber awal sebelum penambahan nasional

| Data | Asal dan perubahan | Status distribusi |
|---|---|---|
| Nama dan kode | [Wilayah.id](https://wilayah.id/), [provinsi](https://wilayah.id/api/provinces.json) dan daftar anak per 4 Juli 2025. Memakai 514 kode teks, nama, jenis, dan induk di [pemetaan](../riset/wilayah-514.csv). Sepuluh alias dipertahankan melalui relasi ID. | Penyedia sekunder. Izin redistribusi salinan ini belum dikonfirmasi. Tahan publikasi. |
| Geometri | [KPU OSM Boundaries](https://github.com/ahsa29/kpu-osm-boundaries-2026), [manifest 2026-10-10b](https://ahsa29.github.io/kpu-osm-boundaries-2026/data/2026-10-10b/MapManifest.json), Geofabrik Indonesia 9 Oktober 2026. Hanya nasional dan ID_JB. Peta dihubungkan lewat mapcode atau osmId, diproyeksikan equirectangular, dikuantisasi ke lebar 10.000 satuan, disederhanakan dengan Douglas–Peucker dan diekspor sebagai jalur SVG. Cincin sangat kecil disaring. | [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Pertahankan atribusi dan pemberitahuan lisensi. Siapkan akses ke basis data turunan atau cara mereproduksinya sesuai ketentuan berbagi serupa ODbL sebelum dirilis. Lihat [catatan sumber](../riset/work/geo_license.md). |
| Pengeluaran | Susenas BPS Maret 2025. [241 baris lokal dan URL tabel](../riset/pengeluaran-2025.csv), [38 referensi provinsi dan URL tabel](../riset/referensi-provinsi-2025.csv). Gunakan total terbitan per orang per bulan dalam rupiah, gabungan kota dan desa. Slug URL dapat memuat tahun lama. Tautan mengikuti sumber setiap baris. | Angka dan tautan berasal dari cuplikan riset lokal. Periksa izin pendistribusian ulang tabel dan syarat atribusi BPS sebelum publikasi. |
| Upah | [JDIH Jawa Barat](https://jdih.jabarprov.go.id/page/info/produk/53541/), [Kepgub 561.7/Kep.862-Kesra/2025 halaman 3–4](https://jdih.jabarprov.go.id/page/eksekusi_download/32/2025kg00320862.pdf#page=3). Hanya UMK umum 27 wilayah per bulan mulai Januari 2026, diindeks menurut kode. Angka BSU hanya menjadi pembanding saat build untuk 14 wilayah. | Tinjau izin distribusi ekstrak, revisi keputusan dan atribusi sebelum publikasi. PDF tidak dibundel. |

Daftar kode dan statistik disimpan terpisah dari geometri. Hubungan silang kode administratif dan geometri mengikuti matriks riset lokal. Periksa status lisensi hasil penggabungan tersebut sebelum distribusi. Lisensi kode harus ditetapkan tersendiri oleh pemilik proyek dan tidak mencakup data pihak ketiga. Tidak ada lisensi baru yang diberikan atas nama pemilik dalam sesi lokal ini.
