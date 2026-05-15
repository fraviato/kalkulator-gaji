// Navigation & Tabs
export const TABS = {
  compare:  'Cek & Bandingkan',
  province: 'Profil Provinsi',
  gap:      'Gap Index',
}

export const HEADER = {
  appName:  'Kalkulator Gaji',
  tagline:  'Gajimu cukup nggak di sana?',
}

export const FOOTER = {
  faq:        'FAQ',
  metodologi: 'Metodologi',
  sumberData: 'Sumber Data',
}

// Salary Form
export const FORM = {
  gajiLabel:        'Gaji bersih per bulan',
  gajiPlaceholder:  'Contoh: 5000000',
  gajiHelper:       'Masukkan angka tanpa titik atau koma.',

  tanggunganLabel:  'Jumlah tanggungan',
  tanggunganHelper: 'Anggota keluarga yang bergantung pada penghasilanmu.',
  tanggunganOptions: [
    { value: 0, label: 'Tidak ada (hanya saya)' },
    { value: 1, label: '1 orang' },
    { value: 2, label: '2 orang' },
    { value: 3, label: '3 orang' },
    { value: 4, label: '4 orang atau lebih' },
  ],

  provinsiLabel:    'Provinsi',
  provinsiDefault:  'Pilih provinsi...',

  submitButton:     'Hitung',
  resetButton:      'Hitung ulang',
}

// Salary Result
export const SALARY_RESULT = {
  comparisonBarLabels: {
    gaji:          'Gajimu',
    ump:           'UMP (batas minimum)',
    rataRataUpah:  'Rata-rata pekerja',
  },

  statusLabels: {
    surplus:   'Surplus',
    cukup:     'Cukup',
    paspasan:  'Pas-pasan',
    defisit:   'Defisit',
  },

  statusDescriptions: {
    surplus:   'Gajimu di atas rata-rata pekerja dan pengeluaran masih ada sisa.',
    cukup:     'Gajimu cukup untuk menutup pengeluaran bulanan.',
    paspasan:  'Gajimu hampir cukup, tapi ruang geraknya tipis.',
    defisit:   'Pengeluaran estimasi melebihi gajimu di provinsi ini.',
  },

  cashflow: {
    title:           'Estimasi cashflow bulanan',
    pengeluaran:     'Estimasi pengeluaran',
    sisaPositive:    'Sisa per bulan',
    sisaNegative:    'Kekurangan per bulan',
    khlTooltip:      'Mencakup kebutuhan pangan, sandang, perumahan, dan transportasi dasar. Berdasarkan data KHL Kemenaker.',
    khlNull:         'Data KHL tidak tersedia untuk provinsi ini. Estimasi pengeluaran tidak dapat dihitung.',
    comingSoon:      'Rincian pengeluaran — segera hadir',
  },

  rataRataNull:  'Data rata-rata upah tidak tersedia untuk provinsi ini.',
  umpNull:       'Data UMP tidak tersedia untuk provinsi ini.',

  lihatProfil:   'Lihat profil lengkap provinsi ini →',
}

// Province Report Card
export const PROVINCE_CARD = {
  emptyState: 'Klik provinsi di peta atau pilih dari dropdown untuk melihat profilnya.',

  regionLabels: {
    sumatera:          'Sumatera',
    jawa:              'Jawa',
    kalimantan:        'Kalimantan',
    sulawesi:          'Sulawesi',
    'bali-nusatenggara': 'Bali & Nusa Tenggara',
    'maluku-papua':    'Maluku & Papua',
  },

  metricLabels: {
    ump:               'UMP (Upah Minimum Provinsi)',
    khl:               'KHL (Kebutuhan Hidup Layak)',
    rataRataUpah:      'Rata-rata upah pekerja',
    ipm:               'IPM (Indeks Pembangunan Manusia)',
    tpt:               'Tingkat pengangguran (TPT)',
    tingkatKemiskinan: 'Tingkat kemiskinan',
  },

  metricUnits: {
    ump:               'per bulan',
    khl:               'per bulan',
    rataRataUpah:      'per bulan',
    ipm:               'dari 100',
    tpt:               '% penduduk usia kerja',
    tingkatKemiskinan: '% dari total penduduk',
  },

  ipmCategories: {
    sangatTinggi: 'Sangat Tinggi',
    tinggi:       'Tinggi',
    sedang:       'Sedang',
    rendah:       'Rendah',
  },

  pdrbCaveat:    'Data 2025 belum tersedia untuk seluruh provinsi.',
  nullMetric:    'Data tidak tersedia',
}

// Indicator Labels & Caveat
export const INDICATORS = {
  peluangKerja: {
    label: 'Peluang Kerja',
    description: 'Seberapa kompetitif pasar kerja di provinsi ini.',
  },
  kondisiHidup: {
    label: 'Kondisi Hidup',
    description: 'Seberapa layak standar hidup di provinsi ini.',
  },

  tiers: {
    bagus:    'Bagus',
    lumayan:  'Lumayan',
    paspasan: 'Pas-pasan',
    berat:    'Berat',
    null:     'Data tidak cukup',
  },

  caveat: 'Indikator ini dibuat untuk gambaran umum, bukan analisis kebijakan. Lihat metodologi lengkap di FAQ.',
}

// Verdict Templates
export const VERDICT = {
  peluangKerja: {
    bagus:    'Pasar kerja di sini cukup kompetitif — rata-rata pekerja dibayar jauh di atas UMP.',
    lumayan:  'Ada peluang kerja yang layak di sini, meski tidak merata di semua sektor.',
    paspasan: 'Lapangan kerja ada, tapi sebagian besar pekerja masih bergaji dekat batas minimum.',
    berat:    'Pasar kerja di provinsi ini sempit — pengangguran tinggi dan upah dekat batas minimum.',
    null:     'Data tidak cukup untuk menilai kondisi pasar kerja di provinsi ini.',
  },

  kondisiHidup: {
    bagus:    'Standar hidup di sini relatif baik — kemiskinan rendah dan kualitas hidup terjaga.',
    lumayan:  'Kondisi hidup di sini cukup layak, meski masih ada ruang untuk perbaikan.',
    paspasan: 'Biaya hidup dan tingkat kemiskinan masih jadi tantangan nyata di provinsi ini.',
    berat:    'Kondisi hidup di sini berat — kemiskinan tinggi dan kebutuhan dasar belum terpenuhi merata.',
    null:     'Data tidak cukup untuk menilai kondisi hidup di provinsi ini.',
  },
}

// Fit Summary Templates
export const FIT_SUMMARY = {
  bagus: {
    bagus:    ['✅ Cocok buat yang cari kerja dengan gaji kompetitif.', '✅ Biaya hidup juga relatif terjangkau untuk standar gaji di sini.'],
    lumayan:  ['✅ Peluang kerja cukup menjanjikan di sini.', '⚠️ Kondisi hidup lumayan — bukan yang terbaik, tapi layak.'],
    paspasan: ['✅ Gajimu bisa kompetitif di sini.', '⚠️ Tapi biaya hidup dan kemiskinan masih jadi tantangan di sekitarmu.'],
    berat:    ['✅ Pasar kerja relatif aktif.', '⚠️ Pertimbangkan kondisi hidup yang masih berat di provinsi ini.'],
  },
  lumayan: {
    bagus:    ['✅ Kondisi hidup di sini cukup baik.', '⚠️ Peluang kerja lumayan — persaingan ada, tapi masih wajar.'],
    lumayan:  ['⚠️ Provinsi ini punya potensi, tapi belum menonjol di satu sisi pun.', '⚠️ Cocok kalau kamu sudah punya pekerjaan yang jelas sebelum pindah.'],
    paspasan: ['⚠️ Peluang kerja ada tapi terbatas.', '⚠️ Biaya hidup dan kemiskinan masih jadi perhatian.'],
    berat:    ['⚠️ Peluang kerja lumayan, tapi kondisi hidup di sini cukup berat.', '⚠️ Pertimbangkan matang-matang sebelum pindah ke sini.'],
  },
  paspasan: {
    bagus:    ['✅ Kondisi hidup di sini cukup layak.', '⚠️ Pasar kerjanya sempit — lebih cocok kalau kamu sudah punya tawaran konkret.'],
    lumayan:  ['⚠️ Kondisi hidup lumayan, tapi peluang kerjanya terbatas.', '⚠️ Pastikan kamu sudah punya rencana yang jelas.'],
    paspasan: ['⚠️ Provinsi ini punya tantangan di dua sisi — kerja dan biaya hidup.', '⚠️ Pertimbangkan alternatif lain jika kamu punya pilihan.'],
    berat:    ['🔴 Pasar kerja sempit dan kondisi hidup berat.', '🔴 Kurang disarankan untuk relokasi tanpa kepastian kerja yang kuat.'],
  },
  berat: {
    bagus:    ['✅ Sisi positifnya: kondisi hidup di sini cukup baik.', '🔴 Tapi lapangan kerja sangat terbatas — pastikan ada kepastian kerja sebelum pindah.'],
    lumayan:  ['🔴 Lapangan kerja sangat terbatas di provinsi ini.', '⚠️ Kondisi hidup lumayan, tapi tanpa kepastian kerja risikonya tinggi.'],
    paspasan: ['🔴 Provinsi ini punya tantangan besar di sisi ketenagakerjaan.', '⚠️ Kondisi hidup juga masih berat — pertimbangkan dengan sangat hati-hati.'],
    berat:    ['🔴 Pasar kerja sangat sempit dan kondisi hidup sangat berat.', '🔴 Tidak disarankan untuk relokasi kecuali ada alasan kuat dan kepastian kerja penuh.'],
  },
  null: ['Data tidak cukup untuk memberikan rekomendasi relokasi untuk provinsi ini.'],
}

// Gap Index
export const GAP_INDEX = {
  title:       'UMR vs Kenyataan',
  subtitle:    'Seberapa jauh upah pekerja di atas batas minimum di tiap provinsi?',
  explanation: 'UMP adalah batas minimum yang ditetapkan pemerintah. Rata-rata upah adalah yang benar-benar diterima pekerja. Semakin besar selisihnya, semakin aktif pasar kerja di sana.',

  tierLabels: {
    kompetitif: 'Pasar kompetitif',
    moderat:    'Ada ruang negosiasi',
    minimum:    'Di sekitar batas minimum',
  },

  barLabels: {
    ump:  'UMP',
    gap:  'Di atas UMP',
  },

  anomaly:     'Data perlu verifikasi',
  nullProvince: 'Data tidak tersedia untuk provinsi ini.',
  emptyState:  'Tidak ada data Gap Index yang bisa ditampilkan saat ini.',

  legend: {
    ump:  'UMP (batas minimum)',
    gap:  'Rata-rata upah di atas UMP',
  },

  disclaimer: 'UMP adalah upah minimum yang ditetapkan pemerintah. Rata-rata upah bisa lebih tinggi karena pasar kerja di provinsi tersebut sudah bergerak di atas batas minimum.',
}

// Province Comparison
export const COMPARE = {
  title:          'Bandingkan Provinsi',
  subtitle:       'Pilih dua provinsi untuk melihat perbandingan lengkapnya.',
  provinceALabel: 'Provinsi A',
  provinceBLabel: 'Provinsi B',
  placeholder:    'Pilih provinsi...',
  sameProvinceError: 'Pilih dua provinsi yang berbeda.',

  emptyState:     'Pilih dua provinsi untuk mulai membandingkan.',

  higherLabel:    'Lebih tinggi',
  lowerLabel:     'Lebih rendah',
  equalLabel:     'Sama',
  nullCell:       'Tidak tersedia',
}

// Map
export const MAP = {
  defaultTooltip:    'Klik provinsi untuk lihat profilnya',
  livabilityToggle: {
    composite:    'Indikator Gabungan',
    singleMetric: 'Per Metrik',
  },
  compositeToggle: {
    peluangKerja:  'Peluang Kerja',
    kondisiHidup:  'Kondisi Hidup',
  },
  singleMetricLabel: 'Tampilkan berdasarkan:',
  legendTitle:       'Keterangan',
}

// General UI
export const UI = {
  loading:     'Memuat data...',
  error:       'Gagal memuat data. Coba muat ulang halaman.',

  nullGeneric: 'Data tidak tersedia',
  nullInsufficient: 'Data tidak cukup untuk menampilkan gambaran umum.',

  sourcePrefix: 'Sumber:',

  sumberDataModal: {
    title:   'Sumber Data',
    intro:   'Semua data yang digunakan dalam aplikasi ini bersumber dari lembaga resmi pemerintah Indonesia.',
    mixedYearNote: 'Data PDRB per kapita menggunakan tahun 2024 karena data 2025 belum tersedia untuk seluruh provinsi pada saat publikasi aplikasi ini.',
  },

  buttons: {
    tutupModal:    'Tutup',
    lihatFAQ:      'Lihat FAQ',
    lihatMetodologi: 'Lihat metodologi',
    bandingkan:    'Bandingkan provinsi ini',
    backToMap:     'Kembali ke peta',
  },
}

// Error & Validation Messages
export const ERRORS = {
  gajiRequired:     'Masukkan nominal gaji dulu, ya.',
  gajiInvalid:      'Angkanya belum valid. Pastikan hanya angka tanpa titik atau koma.',
  gajiTooLow:       'Angka gaji terlalu kecil. Minimal Rp 100.000.',
  provinsiRequired: 'Pilih provinsi dulu sebelum menghitung.',
}

// FAQ Content
export const FAQ = [
  {
    id: 'ump-umr',
    question: 'Apa itu UMR atau UMP?',
    answer: 'UMR dan UMP sebetulnya maksudnya sama — upah minimum yang ditetapkan pemerintah untuk tiap provinsi. Istilah resminya sekarang UMP (Upah Minimum Provinsi), tapi banyak orang masih nyebutnya UMR. Ini adalah batas terendah yang boleh dibayarkan perusahaan ke karyawan. Kalau gajimu di bawah UMP, itu melanggar aturan ketenagakerjaan.',
  },
  {
    id: 'ump-vs-rata-rata',
    question: 'Apa bedanya UMP dan rata-rata upah?',
    answer: 'UMP adalah angka minimum yang ditetapkan pemerintah — batas bawah yang harus dipenuhi. Rata-rata upah adalah angka yang benar-benar diterima pekerja di lapangan, berdasarkan survei BPS. Di banyak provinsi, rata-rata upah jauh lebih tinggi dari UMP karena pasar kerja sudah bergerak sendiri. Nah, selisih antara keduanya itulah yang kami sebut Gap Index.',
  },
  {
    id: 'khl',
    question: 'Apa itu KHL dan bagaimana cara menghitungnya?',
    answer: 'KHL adalah singkatan dari Kebutuhan Hidup Layak — estimasi berapa uang yang dibutuhkan satu orang untuk memenuhi kebutuhan dasar per bulan. Ini mencakup makan, pakaian, tempat tinggal, dan transportasi dasar. Angka ini dihitung dan ditetapkan oleh Kemenaker untuk tiap provinsi. Kami pakai angka ini sebagai dasar estimasi pengeluaran bulananmu.',
  },
  {
    id: 'sumber-data',
    question: 'Dari mana data ini diambil?',
    answer: 'Semua data bersumber dari lembaga resmi pemerintah Indonesia. UMP dan KHL dari Kemenaker (Kementerian Ketenagakerjaan). Rata-rata upah, PDRB per kapita, IPM, TPT, dan tingkat kemiskinan dari BPS (Badan Pusat Statistik). Setiap angka yang tampil di aplikasi ini mencantumkan sumber dan tahunnya secara langsung — tidak ada yang kami karang sendiri.',
  },
  {
    id: 'pdrb-2024',
    question: 'Kenapa data PDRB pakai tahun 2024, bukan 2025?',
    answer: 'Data PDRB per kapita 2025 belum tersedia untuk semua 38 provinsi pada saat kami membangun aplikasi ini. BPS biasanya merilis data ini dengan jeda waktu beberapa bulan. Daripada pakai data yang tidak lengkap, kami pilih pakai data 2024 yang sudah lengkap dan terverifikasi untuk semua provinsi. Kami akan update ke 2025 begitu datanya tersedia.',
  },
  {
    id: 'metodologi-indikator',
    question: 'Bagaimana cara menghitung indikator Peluang Kerja dan Kondisi Hidup?',
    answer: 'Kami menggabungkan beberapa metrik BPS dan Kemenaker menjadi dua indikator ringkas. Peluang Kerja dihitung dari selisih upah vs UMP, tingkat pengangguran, dan PDRB per kapita. Kondisi Hidup dihitung dari IPM, tingkat kemiskinan, dan rasio KHL terhadap UMP. Setiap metrik dinormalisasi ke skala 0–100 relatif terhadap seluruh 38 provinsi, lalu digabung dengan bobot tertentu. Ini bukan metode statistik resmi — ini gambaran umum yang kami buat untuk memudahkan perbandingan. Jangan pakai ini untuk analisis kebijakan.',
  },
  {
    id: 'gap-index',
    question: 'Apa itu Gap Index?',
    answer: 'Gap Index adalah cara kami menunjukkan selisih antara UMP (batas minimum resmi) dan rata-rata upah (yang benar-benar diterima pekerja). Kalau selisihnya besar, artinya pasar kerja di provinsi itu aktif — pekerja berhasil negosiasi di atas minimum. Kalau selisihnya kecil, artinya sebagian besar pekerja masih bergaji dekat batas minimum. Ini bukan penilaian baik atau buruk — ini gambaran dinamika pasar kerja.',
  },
  {
    id: 'data-resmi',
    question: 'Apakah angka ini resmi dari pemerintah?',
    answer: 'Data mentahnya iya — semua bersumber dari BPS dan Kemenaker. Tapi cara kami menggabungkan dan menyajikannya (terutama indikator Peluang Kerja dan Kondisi Hidup) adalah interpretasi kami sendiri, bukan produk resmi pemerintah. Anggap aplikasi ini sebagai alat bantu literasi ekonomi, bukan referensi kebijakan. Untuk keputusan penting, selalu cek langsung ke sumber aslinya di bps.go.id dan kemnaker.go.id.',
  },
  {
    id: 'indikator-bukan-resmi',
    question: 'Kenapa indikatornya tidak pakai metode statistik standar?',
    answer: 'Metode statistik standar seperti yang dipakai BPS atau Bank Dunia membutuhkan asumsi yang kompleks dan tidak selalu mudah dijelaskan ke pengguna umum. Kami memilih metode yang transparan dan bisa dijelaskan dalam satu paragraf. Bobotnya memang mengandung pertimbangan subjektif — tapi semua asumsinya kami tulis terbuka di sini. Kalau kamu peneliti atau analis dan butuh data mentahnya, langsung akses bps.go.id.',
  },
  {
    id: 'data-feb-2025',
    question: 'Kenapa sebagian data upah dan TPT berlabel "estimasi"?',
    answer: 'Data Sakernas Agustus 2025 belum bisa diakses secara publik untuk semua provinsi pada saat aplikasi ini dibuat. Untuk provinsi yang datanya belum tersedia, kami menggunakan data Februari 2025 sebagai estimasi terbaik yang ada — dan menandainya dengan label "estimasi" di sumber data. Data akan kami perbarui begitu data Agustus 2025 tersedia lengkap.',
  },
]

// Sumber Data Modal Content
export const SUMBER_DATA = [
  {
    label: 'UMP 2026',
    source: 'Kementerian Ketenagakerjaan (Kemenaker)',
    year: '2026',
    url: 'https://kemnaker.go.id',
    urlLabel: 'kemnaker.go.id',
  },
  {
    label: 'KHL / Pengeluaran per Kapita',
    source: 'Kementerian Ketenagakerjaan (Kemenaker)',
    year: 'Desember 2025',
    url: 'https://kemnaker.go.id',
    urlLabel: 'kemnaker.go.id',
  },
  {
    label: 'Rata-rata Upah Bersih Buruh',
    source: 'BPS — Survei Angkatan Kerja Nasional (Sakernas)',
    year: 'Agustus 2025',
    url: 'https://bps.go.id',
    urlLabel: 'bps.go.id',
  },
  {
    label: 'PDRB per Kapita',
    source: 'Badan Pusat Statistik (BPS)',
    year: '2024',
    note: 'Data 2025 belum tersedia untuk seluruh 38 provinsi.',
    url: 'https://bps.go.id',
    urlLabel: 'bps.go.id',
  },
  {
    label: 'IPM (Indeks Pembangunan Manusia)',
    source: 'Badan Pusat Statistik (BPS)',
    year: '2025',
    url: 'https://bps.go.id',
    urlLabel: 'bps.go.id',
  },
  {
    label: 'TPT (Tingkat Pengangguran Terbuka)',
    source: 'Badan Pusat Statistik (BPS)',
    year: 'Agustus 2025',
    url: 'https://bps.go.id',
    urlLabel: 'bps.go.id',
  },
  {
    label: 'Tingkat Kemiskinan',
    source: 'Badan Pusat Statistik (BPS)',
    year: 'Maret 2025',
    url: 'https://bps.go.id',
    urlLabel: 'bps.go.id',
  },
]
