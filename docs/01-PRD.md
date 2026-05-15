# 01-PRD.md
# Product Requirements Document — Kalkulator Gaji (Rewrite)

---

## 1. Product Overview

**Product name:** Kalkulator Gaji
**Type:** Web-based economic literacy tool
**Language:** Bahasa Indonesia throughout
**Deployment:** Vercel (same as current)
**Stack:** React + Vite + Tailwind CSS (unchanged)

### What it is
Kalkulator Gaji helps Indonesian workers understand their salary in the context of real provincial economic data. It goes beyond "is my salary above UMR?" and answers: what does economic life actually look like across Indonesia's 38 provinces?

### Who it's for
Indonesian workers — employed or job-seeking — who want to understand their financial position relative to regional standards, or who are making decisions about where to live or work.

### Why it exists
Most salary tools only compare against UMR (the legal minimum). UMR is a legal floor, not a reflection of reality. This tool adds the missing layer: what workers actually earn, what living costs actually look like, and how provinces compare across multiple economic dimensions.

---

## 2. User Types

Three distinct user intents, all served from the same interface:

### Type A — The Checker
*"Gajimu cukup nggak di sana?"*
They have a salary. They want to know if it's enough in their province.
- Comes with a specific number in mind
- Wants a verdict fast
- Cares about cashflow, not economic theory

### Type B — The Explorer
*"Penasaran sama kondisi di provinsi ini."*
They're curious about a specific province — maybe they saw news, got a job offer, or are just browsing.
- Starts by clicking the map
- No salary input needed
- Wants a full economic picture of the province

### Type C — The Decision-Maker
*"Mau bandingin dua tempat sebelum pindah."*
They're choosing between provinces — for relocation, job offers, or family planning.
- Wants side-by-side comparison
- Cares about both opportunity and livability
- May or may not input their salary

---

## 3. Features

Features are listed in build priority order. Model B must build them in this sequence.

---

### Feature 1: Province Report Card *(Priority: High)*

**What it does:**
Clicking any province on the map loads a full economic snapshot card in the right panel.

**Data shown (all 6 metrics):**
- UMP 2026 (Kemenaker)
- Rata-rata upah bersih buruh — Agustus 2025 (BPS Sakernas)
- IPM — 2025 (BPS), shown with category label
- TPT (unemployment rate) — Agustus 2025 (BPS)
- Tingkat kemiskinan — Maret 2025 (BPS)
- KHL / pengeluaran per kapita — Desember 2025 (Kemenaker)

**IPM category labels:**
- ≥ 80: Sangat Tinggi
- 70–79: Tinggi
- 60–69: Sedang
- < 60: Rendah

**Two-indicator system (shown below metrics):**

*Indikator 1 — Peluang Kerja (Economic Opportunity):*
Answers: "Can I earn well here?"
- Rata-rata upah vs UMR gap: 55%
- TPT (inverted — lower is better): 45%

*Indikator 2 — Kondisi Hidup (Living Conditions):*
Answers: "Is life livable here?"
- IPM: 40%
- Tingkat kemiskinan (inverted): 35%
- KHL coverage ratio (UMP ÷ KHL): 25%

**Indicator output format:**
Indicators are bucketed into 4 tiers. Never show raw numbers to users.
- 75–100 → 🟢 Bagus
- 50–74 → 🟡 Lumayan
- 25–49 → 🟠 Pas-pasan
- 0–24 → 🔴 Berat

**Methodology caveat (shown on every Report Card, below the indicators):**
*"Indikator ini dibuat untuk gambaran umum, bukan analisis kebijakan. Lihat metodologi lengkap di FAQ."*

**Desktop layout — two column:**
The ProvinceTab uses a two-column layout on desktop. Left column: ProvinceHeader + MetricGrid (3 metrics per row, 2 rows). Right column: IndicatorPanel + VerdictCard + FitSummary. On mobile: single column, stacked in order (header → metrics → indicators → verdict → fit summary).

**Plain verdict (one sentence per score):**
Generated from score tier + province data. Example:
- "Di sini, rata-rata pekerja dibayar jauh di atas UMR — pasar kerja cukup kompetitif."
- "Tingkat kemiskinan masih tinggi, tapi IPM-nya terus naik."

**"Cocok buat kamu?" summary:**
One or two lines synthesizing both scores for a relocation/job decision context.
Example: "✅ Cocok buat yang cari kerja dengan gaji kompetitif. ⚠️ Biaya hidup di atas rata-rata nasional."

**Source citation rule:**
Every metric shows its source and year inline, directly below the value. Format: `[Sumber: BPS Agustus 2025]`. Not in a footnote — inline, always visible.

---

### Feature 2: Salary Reality Check — Upgraded *(Priority: High)*

**What it does:**
User inputs their monthly take-home salary, number of dependents, and province. App outputs how their salary compares to both UMR and rata-rata upah, a financial status label, and net monthly cashflow.

**Inputs:**
- Gaji bersih per bulan (Rupiah)
- Jumlah tanggungan — rendered as radio card group (not dropdown). Each option is a selectable card with icon + label + short description. Options: Tidak ada (saya sendiri) / 1 orang / 2 orang / 3 orang / 4 orang / Lebih dari 4 orang
- Provinsi (dropdown OR auto-filled from map click)

**Outputs:**
1. Comparison bar: Gaji kamu vs UMR vs Rata-rata upah
   - Shows all three as horizontal bars
   - Labels: "UMR (batas minimum)", "Rata-rata pekerja", "Gaji kamu"
2. Financial status label (same 4-tier system):
   - Surplus / Cukup / Pas-pasan / Defisit
3. Cashflow breakdown:
   - Estimasi pengeluaran (from KHL × number of dependents multiplier)
   - Sisa per bulan
   - KHL shown as a bundle with tooltip: "Mencakup kebutuhan pangan, sandang, perumahan, dan transportasi dasar."
4. Province Report Card auto-loads for the selected province

**Dependents multiplier for KHL:**
- 0 tanggungan: 1.0×
- 1 tanggungan: 1.4×
- 2 tanggungan: 1.75×
- 3 tanggungan: 2.1×
- 4+ tanggungan: 2.5×

**Note:** Expenses category breakdown (food, rent, transport as separate line items) is out of scope for this version. A placeholder labeled "Rincian pengeluaran — segera hadir" may be included in the cashflow section UI.

---

### Feature 3: Province vs Province Comparison *(Priority: High)*

**What it does:**
Side-by-side comparison of any two provinces across all 6 data dimensions plus both scores.

**Trigger:**
- "Bandingkan Provinsi" button visible on the map or province card
- User selects Province A and Province B

**Display:**
- Two province cards side by side
- Each metric shown in parallel rows
- Visual diff: higher value highlighted (green), lower value neutral — except for TPT and tingkat kemiskinan where lower = better (invert highlight)
- Both indicator tiers shown per province
- "Cocok buat kamu?" summary for each

---

### Feature 4: Gap Index *(Priority: Medium)*

**What it does:**
Per-province visualization of the gap between UMP (legal floor) and rata-rata upah (what workers actually earn). Framed as a signal — not just a number, but a story about whether minimum wage is a floor or a ceiling.

**Framing (in UI copy):**
*"UMR vs Kenyataan: Seberapa jauh upah pekerja di atas batas minimum?"*

**Display:**
- All 38 provinces shown as a ranked bar chart or sorted list
- Each bar: UMP (base) + gap above it (rata-rata upah − UMP)
- Label tiers:
  - Gap > 50%: "Pasar kerja kompetitif — UMR hanya jadi titik awal"
  - Gap 20–50%: "UMR masih jadi acuan, tapi ada ruang negosiasi"
  - Gap < 20%: "Sebagian besar pekerja masih di sekitar batas minimum"
- Clicking a province in this view loads its Report Card

---

### Feature 5: Livability / Economic Health Map *(Priority: Medium)*

**What it does:**
Color-coded version of the Indonesia SVG map based on economic indicators. Supports two display modes — composite indicator view and single-metric view. Users can toggle between them.

**Mode A — Composite Indicator View:**
- User toggles between "Peluang Kerja" and "Kondisi Hidup" indicator views
- Map provinces colored by selected indicator tier (Bagus = green, Lumayan = yellow, Pas-pasan = orange, Berat = red)
- Methodology caveat always visible: *"Indikator ini dibuat untuk gambaran umum, bukan analisis kebijakan."*

**Mode B — Single Metric View:**
- User selects one metric from a dropdown: UMP / Rata-rata upah / TPT / IPM / Tingkat kemiskinan / KHL / PDRB per kapita
- Map colors provinces by that single official metric directly — no composite calculation
- This mode shows raw BPS/Kemenaker data with no weighting or normalization
- Useful for users who want to explore official data without composite interpretation

**Shared behavior (both modes):**
- Legend always visible
- Hover/click province → loads Report Card in right panel
- Default on load: Mode A, Peluang Kerja view

---

### Feature 6: FAQ Section *(Priority: Low — rewrite required)*

**What it does:**
Explains the methodology, data sources, and terminology used in the app. Builds trust with users who want to understand the numbers.

**Must cover (rewritten for this version):**
1. Apa itu UMR / UMP?
2. Apa bedanya UMP dan rata-rata upah?
3. Apa itu KHL dan bagaimana cara menghitungnya?
4. Dari mana data ini diambil? (full source list with years)
5. Kenapa data PDRB pakai tahun 2024, bukan 2025?
6. Bagaimana cara menghitung skor Peluang Kerja dan Kondisi Hidup?
7. Apa itu Gap Index?
8. Apakah angka ini resmi dari pemerintah?
9. Bagaimana cara menghitung indikator Peluang Kerja dan Kondisi Hidup, dan apakah ini metode statistik resmi?

**Tone:** Casual, conversational Bahasa Indonesia. Avoid jargon. Write as if explaining to a friend, not a policy paper.

---

## 4. Full User Flow

### Entry A — Salary Check
1. User lands on homepage
2. Sees Indonesia SVG map (left) and input form (right)
3. Inputs: gaji, tanggungan, provinsi (or clicks province on map)
4. Hits "Hitung"
5. Results panel loads: comparison bar (gaji vs UMR vs rata-rata upah), status label, cashflow
6. Province Report Card auto-loads below results
7. User sees two scores + verdict
8. Optional: user clicks "Bandingkan" to trigger comparison mode
9. Optional: user clicks Gap Index tab to explore further

### Entry B — Province Exploration
1. User lands on homepage
2. Clicks a province on the SVG map
3. Province Report Card loads in right panel
4. Sees all 6 metrics with source citations
5. Sees two scores (Peluang Kerja + Kondisi Hidup) as colored labels
6. Reads plain verdict + "Cocok buat kamu?" summary
7. Optional: clicks "Bandingkan" to pick a second province

### Entry C — Province Comparison
1. User lands on homepage
2. Clicks "Bandingkan Provinsi" button
3. Selects Province A (dropdown or map click)
4. Selects Province B (dropdown or map click)
5. Side-by-side comparison loads
6. Sees all 6 metrics in parallel rows with visual diff
7. Sees both indicator tiers per province
8. Optional: inputs salary to see personal position within comparison

---

## 5. Data Rules

1. **6 data points only.** No estimation, no interpolation. If a data point is missing for a province, show "Data tidak tersedia" — do not fill the gap.
2. **Source + year inline.** Every metric shows `[Sumber: X, Tahun Y]` directly below its value. Never only in a footnote.
3. **Mixed years are acceptable** but must be explained. PDRB uses 2024 because 2025 is not yet published for all 38 provinces. This is noted in the FAQ and in a single footnote on the data panel.
4. **No fabricated category breakdowns.** KHL is shown as a single bundle. No per-category estimates (food, rent, transport) until clean provincial data is available.
5. **All data bundled as static JSON.** No external API calls for province data. JSON file is prepared separately before build handoff.

---

## 6. Design Principles

1. **Map-first navigation.** The SVG map of Indonesia is always the primary entry point and always visible. It is not decorative — it is the core UI.
2. **Labels over numbers.** Indicator outputs are always tier labels (Bagus / Lumayan / Pas-pasan / Berat), never raw numbers. Raw numbers are only shown for actual data metrics (UMP, KHL, etc.).
3. **Casual Bahasa Indonesia throughout.** No formal or bureaucratic language. Write as if talking to a friend who just got their first job.
4. **Source transparency.** Data sources and years are always visible inline. Users should never have to wonder where a number came from.
5. **Progressive disclosure.** The default view is simple (verdict + labels). Deeper data (Gap Index, methodology) is available but not forced on users.
6. **Right panel is the dashboard.** The right panel expands from a single result card (current app) into a full province dashboard. It must handle: salary results, province report card, and comparison view — switching cleanly between states.

---

## 7. Tech Constraints

- **Framework:** React + Vite
- **Styling:** Tailwind CSS only. No inline styles.
- **Data:** Static JSON file bundled in the project. No external API calls for province data.
- **Map:** Existing interactive SVG map of Indonesia. Preserve and extend — do not rebuild from scratch.
- **Deployment:** Vercel
- **No user accounts.** No saved state between sessions.
- **No backend.** All logic runs client-side.
- **No kabupaten/kota data.** Province level only.

---

## 8. Explicitly Out of Scope

The following must NOT be built in this version:

- User accounts or saved comparisons
- Historical trend charts
- Expenses category breakdown (food / rent / transport as separate line items)
- Kabupaten/kota level data
- English language version
- Inflasi per provinsi
- Housing costs as a standalone metric
- Sector breakdown by industry
- Any external API calls for data
- PDRB per kapita (excluded due to BPS data access constraints — may be added in a future version)

---

## 9. FAQ Rewrite Scope

The FAQ section must be rewritten to cover the 8 questions listed in Feature 6. The existing FAQ content is no longer accurate and must not be carried over. Write in casual Bahasa Indonesia. Each answer should be 2–4 sentences maximum.

---

*End of 01-PRD.md*
