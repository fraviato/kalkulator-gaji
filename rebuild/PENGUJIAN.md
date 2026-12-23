Lihat [hasil pengujian terbaru untuk tujuh fitur](UJI-RILIS.md). Catatan berikut merekam tahap awal.

# Hasil uji lokal fitur 1

19 Desember 2026 · [Buka aplikasi](http://127.0.0.1:5197/) · [Kontrak](../CONTRACT-feature-1.md) · [Hasil terukur](work/acceptance/results.json) · [Log Edge](work/acceptance/edge.log)

**Enam kelompok uji lulus di lingkungan lokal.** Pengujian ponsel memakai emulasi browser. Cakupan keyboard layar terbatas pada input numerik dan ruang tampilan yang menyusut. Belum ada uji perangkat fisik, keyboard bawaan Android/iOS, pembaca layar atau Safari. Laporan ini tidak menyatakan aplikasi atau data siap terbit.

## Reproduksi

Dari folder `rebuild` di mesin review, jalankan perintah berikut. Server lokal sudah menyala. Jika sudah berhenti, ikuti [petunjuk server](README.md) sebelum menjalankan uji browser. Alat yang digunakan adalah Python 3.12.16, Node 24.14.1, Playwright 1.62.1 dan Microsoft Edge 159.0.4402.55 headless. Uji browser memerlukan Playwright 1.62.1 yang dapat diakses Node.js (misalnya lewat `NODE_PATH`). Rekaman memerlukan FFmpeg.

```powershell
python -B build.py
python -B -m unittest discover -s tests -v
node --test tests/money.test.js
node tests/browser.cjs
node tests/map-access.cjs
```

Uji browser memakai profil baru. Rekaman, tangkapan layar, dan laporan JSON uji browser ditulis ke `work/acceptance/`. Data sintetis pada rekaman hanya untuk pengujian. Folder ini tidak dilayani server. Berkas di `work/evidence/` berasal dari proses perbaikan sebelumnya.

## F1-01 · PASS · Build dan integritas

Jalankan build dari folder keluaran baru lalu bandingkan dengan isi direktori yang dilayani. Harapannya semua berkas sama, setiap kode dan geometri terhubung sekali, dan data uji yang cacat ditolak.

```powershell
& $py -B -c "import build, tempfile, pathlib; live=build.OUT; build.OUT=pathlib.Path(tempfile.mkdtemp(dir='work',prefix='clean-')); build.build(); files=lambda p:{f.name:f.read_bytes() for f in p.iterdir()}; assert files(live)==files(build.OUT)"
```

Hasilnya 19 berkas identik. Ada 416 kabupaten, 98 kota, 514 kode serta ID OSM unik, 10 alias, 38 poligon provinsi dan 27 fitur Jawa Barat. Hash sumber diverifikasi sebelum penyederhanaan. Matriks cocok pada seluruh 514 baris. Susenas memuat 241 baris di 18 provinsi, 38 acuan provinsi, lima pembulatan Jawa Barat sebesar Rp1, dan 27 pasangan lengkap. Ada 214 daerah dengan pengeluaran saja dan 273 yang perlu memilih acuan. Sebanyak 14 angka UMK cocok saat dicek silang dengan BSU.

Keempat pengujian Python lulus, termasuk penolakan kode ganda, periode salah, selisih ±Rp2 dan nilai tidak sah. Dua kelompok uji Node lulus, termasuk 81 kasus batas. [Build](work/acceptance/build.log) · [Perbandingan](work/acceptance/clean.log) · [Python](work/acceptance/python.log) · [Node](work/acceptance/node.log)

## F1-02 · PASS · Wilayah dan peta

Klik titik di dalam tiap poligon. Periksa filter, jumlah wilayah, pilihan tabel, sorotan dan kolom pencarian. Cari “Bogor”, pilih dengan panah dan Enter, kembali ke Indonesia, pindah halaman, pilih melalui daftar dan tekan Reset. Semua 38 provinsi dan 27 daerah detail cocok. Pencarian menampilkan Kabupaten Bogor 32.01 dan Kota Bogor 32.71 secara terpisah. Kesepuluh titik tengah label detail cocok dengan poligon masing-masing. [Pencarian Bogor](work/acceptance/F1-02-bogor.png)

## F1-03 · PASS · Sisa, impas dan defisit

Masukkan Rp4 juta sekali lalu ubah pilihan melalui pencarian. Gaji bertahan. Untuk tiap wilayah Jawa Barat, klik peta lalu isi gaji sebesar total pengeluaran, Rp1 di bawah, dan Rp1 di atas. Semua 81 kasus pada antarmuka menghasilkan Impas Rp0, Defisit Rp1, atau Sisa Rp1 sesuai masukan. UMK tetap terpisah.

| Pilihan | Harapan sisa dan UMK | Hasil aktual |
|---|---|---|
| [Kota Bekasi 32.75](work/acceptance/F1-03-bekasi.png) | Rp1.172.783 dan Rp5.999.443 | Keduanya cocok |
| [Kabupaten Bekasi 32.16](work/acceptance/F1-03-kabupaten-bekasi.png) | Rp1.841.332 dan Rp5.938.885 | Keduanya cocok |

## F1-04 · PASS · Data parsial dan kegagalan

Dengan gaji yang sama, [Kabupaten Nias](work/acceptance/F1-04-nias.png) memakai Rp804.697 dan menyisakan Rp3.195.303. Aceh Selatan menunggu pilihan. [Rata-rata Provinsi Aceh](work/acceptance/F1-04-aceh.png) sebesar Rp1.299.756 menyisakan Rp2.700.244. [Pengeluaran pribadi](work/acceptance/F1-04-pribadi.png) Rp3 juta menyisakan Rp1 juta. UMK tetap belum terverifikasi. Pindah kabupaten menghapus acuan dan input pribadi.

Tempel `-4000000`, `4.00.000`, `4,5`, `0`, `9007199254740992` dan `Rp 4.2` serta kosongkan kolom. Ulangi pada gaji dan pengeluaran pribadi. Semua 14 kasus menghapus hasil dan menampilkan [pesan dekat kolom](work/acceptance/F1-04-perbaikan-input.png).

Blokir peta [nasional](work/acceptance/F1-04-fail-indonesia.png), [Jawa Barat](work/acceptance/F1-04-fail-jabar.png) atau [daftar wilayah](work/acceptance/F1-04-fail-wilayah.png). Ganti isi berkas [pengeluaran lokal](work/acceptance/F1-04-fail-lokal.png), [provinsi](work/acceptance/F1-04-fail-provinsi.png), dan [UMK](work/acceptance/F1-04-fail-umk.png) satu per satu di browser uji. Daftar dan perhitungan tetap berjalan jika peta gagal. Acuan rusak tidak menghasilkan hitungan. Input pribadi masih tersedia saat acuan provinsi rusak. Jika UMK gagal, sisa gaji tetap dihitung. Setelah hambatan dihapus, keenam komponen pulih melalui tombol Coba lagi.

## F1-05 · PASS lokal · Interaksi dan tata letak

Buka peta, pilih Jawa Barat atau cari Kota Bekasi, isi gaji, hitung, putar viewport perangkat sentuh, perbesar ukuran huruf dasar menjadi 200%, jangkau kedua tautan sumber, lalu Reset. Pada desktop gunakan keyboard. Pada layar sentuh ketuk peta, ciutkan dan buka lagi. Harapannya tidak ada gulir horizontal atau komponen penting saling menutupi.

| Rekaman alur | Tangkapan awal | Teks 200% | Hasil |
|---|---|---|---|
| [1280 × 720](work/acceptance/F1-05-1280.webm) | [Desktop](work/acceptance/F1-05-1280-awal-viewport.png) | [Desktop](work/acceptance/F1-05-1280-teks200.png) | 0 px luapan |
| [768 × 1024](work/acceptance/F1-05-768.webm) | [Tablet](work/acceptance/F1-05-768-awal-viewport.png) | [Tablet](work/acceptance/F1-05-768-teks200.png) | 0 px luapan |
| [390 × 844](work/acceptance/F1-05-390.webm) | [Ponsel](work/acceptance/F1-05-390-awal-viewport.png) | [Ponsel](work/acceptance/F1-05-390-teks200.png) | 0 px luapan |
| [320 × 568](work/acceptance/F1-05-320.webm) | [Ponsel kecil](work/acceptance/F1-05-320-awal-viewport.png) | [Ponsel kecil](work/acceptance/F1-05-320-teks200.png) | 0 px luapan |

Semua 24 keadaan yang direkam bebas dari luapan horizontal dan tumpang tindih pada pasangan elemen yang diperiksa. Kolom gaji terlihat saat pertama dibuka. Saat keyboard layar disimulasikan dengan pengurangan tinggi 260 px, kolom berfokus tetap tampak di [390 × 584](work/acceptance/F1-05-390-keyboard-viewport.png) dan [320 × 308](work/acceptance/F1-05-320-keyboard-viewport.png). Uji tambahan di 375 × 812, 768 × 1024, dan 1440 × 900 juga [tidak mendeteksi luapan](work/responsive/results.json).

### Uji ulang area klik setelah temuan verifikasi independen

Verifikasi independen menemukan kegagalan F1-05 pada versi pertama. Uji tata letak awal melewatkan perpotongan atribusi dengan poligon. Dalam [reproduksi Chrome sebelum perbaikan](work/map-access/before.json), atribusi menutup 37,89 px bagian bawah bidang peta. Uji lokal dengan kisi 15 × 15 per poligon mendeteksi 81 titik tertutup pada layar 768 × 1024 dan 43 pada 1280 × 720.

Atribusi dan tombol zoom kini memakai baris terpisah yang mengikuti tinggi teks. Pada peta detail Jawa Barat, isi poligon menentukan klik sehingga garis tetangga tidak mengambil titik di dekat batas. Jalankan `node tests/map-access.cjs` dengan Chrome terpasang untuk mengulangi uji khusus. Versi uji ini memakai Chrome 159.0.8154.112 headless.

Pilih Kota Bekasi, masukkan Rp4 juta, hitung, ubah ukuran huruf dasar dari 16 ke 32 px, lalu pusatkan peta. [Hasil Chrome setelah perbaikan](work/map-access/results.json) menunjukkan keenam koordinat yang dilaporkan kini mengenai Garut 32.05, Tasikmalaya 32.06, dan Pangandaran 32.18 sesuai wilayahnya. Klik pada titik Pangandaran di kedua ukuran layar memilih Kabupaten Pangandaran. Kedua tautan atribusi dapat dijangkau.

| Bukti peta pada teks 200% | Titik terhalang di Chrome | Jarak atribusi dari bawah SVG | Batas bawah kolom gaji saat awal |
|---|---:|---:|---:|
| [768 × 1024](work/map-access/768-map200.png) | 0 dari 3.152 | 4,34 px | 834,41 px |
| [1280 × 720](work/map-access/1280-map200.png) | 0 dari 3.152 | 4,34 px | 346,66 px |
| [390 × 844](work/map-access/390-map200.png) | 0 dari 3.151 | 2 px | 670,50 px |
| [320 × 568](work/map-access/320-map200.png) | 0 dari 3.151 | 2 px | 550,56 px |

Uji F1-05 di Edge juga memeriksa sampel poligon serta kedua tautan pada keempat ukuran. Tidak ada sampel terhalang. Lihat [tampilan awal 320 piksel](work/map-access/320-initial.png) dan [390 piksel](work/map-access/390-initial.png).

## F1-06 · PASS · Privasi, atribusi dan kinerja

Periksa [atribusi dan sumber](work/acceptance/F1-06-sumber.png), muat halaman lima kali, lalu pilih Jawa Barat. Ukur waktu sejak navigasi sampai dua bingkai animasi setelah 38 jalur SVG terpasang. Waktu lokal 101, 59, 61, 60, dan 59 ms, dengan median **60 ms**. Transfer gzip nasional 60.441 byte dari 152.759 byte. Detail Jawa Barat 90.348 byte dari 222.188 byte dan hanya diminta setelah dipilih. Ini pengukuran lokal pada komputer review.

Gunakan tiga nominal sintetis berbeda untuk gaji, pengeluaran dan hasil. Seluruh permintaan berupa GET lokal. Setelah data siap, perhitungan tidak memicu permintaan tambahan. Nilai tidak ditemukan di URL, permintaan, konsol, log server, cookies, riwayat aplikasi, localStorage, sessionStorage, IndexedDB, Cache Storage ataupun registrasi service worker. Reset dan muat ulang mengosongkan nilai serta pilihan. [Rincian pengukuran](work/acceptance/results.json)

## Server review

ID `07296b2fe00d4aa3b7c159a0d3cfc29c`. Masa hidup yang dikonfigurasi 24 jam sejak server dimulai. Jalankan `./stop-review.ps1` dari direktori ini untuk berhenti lebih awal. Tidak ada publikasi, push, atau deployment. [Catatan hak penggunaan](DATA.md).
