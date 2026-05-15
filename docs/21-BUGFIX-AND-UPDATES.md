# 21-BUGFIX-AND-UPDATES.md
# Bug Fixes & Updates — Kalkulator Gaji (Post-Build)

---

## Critical Instructions

This file defines exactly what to fix and what to update. Nothing else.

**Do not touch any working code outside what is listed here.**
**Do not refactor. Do not reorganize. Do not improve things not on this list.**
**If something works and is not on this list — leave it alone.**

Fix items in the exact priority order listed. Complete each item fully before moving to the next.

---

## Priority 1 — Data & Wiring (Fix First)

These two fixes unblock everything else. Do them before any visual work.

---

### FIX-01 — Replace provinces.json

**Problem:** `ipm` and `tingkat_kemiskinan` are null for all provinces in the current JSON. Source citations may also be missing.

**Fix:**
Replace `/src/data/provinces.json` entirely with the corrected file provided in the `/docs` folder (`provinces.json`). Do not merge — full replacement.

**After replacing:**
- Verify DKI Jakarta has `ipm: 85.05` and `tingkat_kemiskinan: 4.28`
- Verify all 38 provinces have non-null `ipm` and `tingkat_kemiskinan`
- Verify the `metadata.sources` array is present

**Verification:** Open the app. Go to Profil Provinsi, click DKI Jakarta. IPM should show `85,05` with label "Sangat Tinggi". Tingkat Kemiskinan should show `4,28%`.

---

### FIX-02 — enrichProvinces() not running at runtime

**Problem:** `derived` fields (`khl_coverage_ratio`, `upah_gap`, `upah_gap_pct`) are null in context even after app loads. This means `enrichProvinces()` from `calculations.js` is either not being called or its output is not being stored in context.

**Fix:**
Open `ProvinceContext.jsx` (or wherever `DataProvider` lives). Check:

1. Is `enrichProvinces()` imported from `calculations.js`?
2. Is it called on `rawData.provinces` after loading?
3. Is the **enriched result** stored in state — not the raw import?

Correct pattern:
```js
import provincesRaw from '../data/provinces.json';
import { enrichProvinces } from '../utils/calculations';

// Inside DataProvider:
const [provinces, setProvinces] = useState([]);

useEffect(() => {
  const enriched = enrichProvinces(provincesRaw.provinces);
  setProvinces(enriched);
}, []);
```

If `enrichProvinces` is being called but derived fields are still null, check `calculations.js` — `computeDerivedFields()` must return the computed values, not null.

**Verification:** `console.log` the DKI Jakarta object from context. `derived.khl_coverage_ratio` should be `~0.971`. `indicators.kondisi_hidup.tier` should be `'bagus'`.

---

## Priority 2 — Map Bugs

---

### FIX-03 — Map province click errors

**Problem:** Clicking a province on the map throws an error. Only the dropdown selection works.

**Fix:**
1. Open the map component and find the click handler
2. `console.log` the feature object on click — check what property it has (likely `feature.properties.name` or similar)
3. Open `getProvinceIdByFeature()` and verify the property it reads matches what the GeoJSON actually provides
4. If mismatch: fix `getProvinceIdByFeature()` to read the correct property
5. Also verify the returned ID matches a `geo_id` in `provinces.json` (e.g. `'DKI'`, `'JABAR'`)

**Verification:** Click Jawa Barat on the map. No error. Profil Provinsi tab loads with Jawa Barat data.

---

### FIX-04 — Selected province highlight color too soft

**Problem:** Selected province fill is too light — hard to see which province is selected.

**Fix:**
Change the selected province fill from `brand.muted` (`#dbeafe`) to `brand.primary` (`#1d4ed8`) with white stroke.

```js
// Selected province styling
fill: '#1d4ed8'    // brand.primary — strong blue
stroke: '#ffffff'
strokeWidth: 1.5
```

Hovered (not selected) province keeps `brand.muted` as fill.

**Verification:** Click any province. It shows a strong blue fill. Other provinces stay neutral grey.

---

### FIX-05 — Map zoom on province selection

**Problem:** Map doesn't zoom enough to the selected province. Focus is too wide.

**Fix:**
When a province is selected (either via map click or dropdown), fly/zoom to that province's bounds or centroid with a closer zoom level.

If using Leaflet:
```js
// On province select — fly to bounds of selected feature
map.flyToBounds(selectedFeature.getBounds(), {
  padding: [40, 40],
  maxZoom: 8,
  duration: 0.8
});
```

If using a different map library, apply equivalent zoom-to-bounds logic.

**Verification:** Select Papua Pegunungan from dropdown. Map zooms in to Papua area. Select DKI Jakarta. Map zooms to Java. Smooth transition.

---

## Priority 3 — Hasil Gaji Tab

---

### FIX-06 — Rupiah input formatting

**Problem:** Gaji input shows raw number (`5000000`) instead of formatted Rupiah (`Rp 5.000.000`).

**Fix:**
The input must:
- Display formatted value as user types: `Rp 5.000.000`
- Store raw number internally for calculations
- Use `Intl.NumberFormat('id-ID')` for formatting

Implementation:
```jsx
const [displayValue, setDisplayValue] = useState('');
const [rawValue, setRawValue] = useState(null);

const handleChange = (e) => {
  const raw = e.target.value.replace(/\D/g, '');
  const num = parseInt(raw, 10);
  setRawValue(num || null);
  setDisplayValue(raw ? `Rp ${new Intl.NumberFormat('id-ID').format(num)}` : '');
};

<input
  value={displayValue}
  onChange={handleChange}
  placeholder="Rp 0"
/>
```

Pass `rawValue` to the salary calculation, not `displayValue`.

**Verification:** Type `5000000`. Input shows `Rp 5.000.000`. Calculation uses 5000000.

---

### FIX-07 — Tanggungan radio card group

**Problem:** Tanggungan is a plain dropdown. Needs to be radio cards.

**Fix:**
Create `/src/components/dashboard/salary/TanggunganSelector.jsx`.

6 options as selectable cards in a 2×3 grid:

```jsx
const OPTIONS = [
  { value: 0, icon: '🧍', label: 'Tidak ada', desc: 'Hanya saya sendiri' },
  { value: 1, icon: '👫', label: '1 orang', desc: 'Pasangan atau 1 anggota keluarga' },
  { value: 2, icon: '👨‍👩‍👦', label: '2 orang', desc: '2 anggota keluarga' },
  { value: 3, icon: '👨‍👩‍👦‍👦', label: '3 orang', desc: '3 anggota keluarga' },
  { value: 4, icon: '👨‍👩‍👧‍👦', label: '4 orang', desc: '4 anggota keluarga' },
  { value: 5, icon: '👨‍👩‍👧‍👦', label: 'Lebih dari 4', desc: '5 atau lebih anggota keluarga' },
];
```

Card styling:
```
Default:  border border-neutral-200 rounded-xl p-3 cursor-pointer hover:border-brand-primary
Selected: border-2 border-brand-primary bg-brand-muted
```

Replace the existing `<select>` in `SalaryForm.jsx` with `<TanggunganSelector>`.

**Verification:** Tanggungan section shows 6 clickable cards. Clicking one selects it visually. Value passes correctly to calculation.

---

## Priority 4 — Profil Provinsi Tab

---

### FIX-08 — Two-column layout for ProvinceTab

**Problem:** Metrics, indicators, verdict, and fit summary all stack vertically — large dead space on the right side of the panel.

**Fix:**
Restructure `ProvinceTab.jsx` into a two-column layout on desktop:

```jsx
// Desktop: two columns
// Mobile: single column stack

<div className="flex flex-col gap-4">
  <ProvinceHeader province={province} />
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    {/* Left column */}
    <div className="flex flex-col gap-4">
      <MetricGrid metrics={province.metrics} sourceMap={sourceMap} />
    </div>
    {/* Right column */}
    <div className="flex flex-col gap-4">
      <IndicatorPanel indicators={province.indicators} />
      <VerdictCard indicators={province.indicators} />
      <FitSummary indicators={province.indicators} />
    </div>
  </div>
</div>
```

MetricGrid on desktop: display 6 metrics in a 2-column grid (3 rows × 2 columns):
```jsx
<div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
  {metrics.map(metric => <MetricRow key={metric.key} {...metric} />)}
</div>
```

**Verification:** On desktop (>1024px): metrics on left, indicators + verdict + fit summary on right. On mobile (<768px): all stacked vertically in correct order.

---

## Priority 5 — Gap Index Tab

---

### FIX-09 — Only 7 provinces showing in Gap Index

**Problem:** Gap Index only shows 7 provinces. Should show all provinces with positive `upah_gap_pct`.

**Fix:**
Check `GapChart.jsx`. The filter condition should be:
```js
// Show provinces where upah_gap_pct is not null AND not negative
const validProvinces = provinces
  .filter(p => p.derived?.upah_gap_pct !== null && p.derived?.upah_gap_pct > 0)
  .sort((a, b) => b.derived.upah_gap_pct - a.derived.upah_gap_pct);
```

If only 7 provinces are passing this filter, the likely cause is FIX-02 (derived fields not computed). Fix FIX-02 first — this may resolve automatically.

**Verification:** After FIX-02 is done, Gap Index shows all provinces with positive gap. Should be 10+ provinces.

---

### FIX-10 — Gap Index bar visualization confusing

**Problem:** Hard to distinguish UMP base from gap portion. Bar design doesn't clearly show "floor + gap above."

**Fix:**
Redesign `GapBar.jsx` to use a stacked label approach instead of overlapping bars:

```
Province name       [████████████░░░░░░░░░░░░░] 62.7%
                    UMP          Gap di atas UMP
```

Implementation:
- Single track bar, two fill segments
- Left segment (grey `neutral-300`): UMP — always same visual width as anchor
- Right segment (blue `brand-primary`): gap — width proportional to `upah_gap_pct`
- Small labels below bar: "UMP" on left, "Di atas UMP" on right
- Percentage shown at far right

Use a fixed UMP anchor width (e.g. 40% of bar) so all provinces have a consistent baseline to compare against. The gap segment grows to the right.

**Verification:** All bars show clear UMP base (grey) + gap (blue). Jawa Barat has the longest gap. DKI Jakarta has a very short gap segment. Visually intuitive.

---

### FIX-11 — No tier labels on Gap Index bars

**Problem:** Each bar only shows a percentage. Should show a tier label.

**Fix:**
Add tier label badge to each `GapBar` below or beside the bar.

Tier logic from `02-DATA-SPEC.md`:
```js
// Already in calculations.js as computeGapIndexTier()
// >50%  → 'kompetitif'
// 20-50% → 'moderat'
// <20%  → 'minimum'
```

Display as a small colored text label (not a full badge — space is limited):
```
Jawa Barat   [████████████░░░░] 62.7%   Pasar kerja kompetitif
```

Use `text-xs` label in tier color. Import tier strings from `GAP_INDEX.tierLabels` in `copy.js`.

**Verification:** Every bar has a tier label. Jawa Barat shows "Pasar kerja kompetitif". DKI Jakarta shows "Sekitar batas minimum".

---

## Priority 6 — Bandingkan Tab

---

### FIX-12 — Add "Bagaimana jika merantau?" framing + salary input

**Problem:** Bandingkan tab is a plain comparison table with no narrative context. Missing optional salary input for personal cashflow comparison.

**Fix:**

**A. Add page header:**
```jsx
<div className="mb-6">
  <h2 className="text-lg font-semibold text-neutral-800">Bagaimana jika merantau?</h2>
  <p className="text-sm text-neutral-500 mt-1">
    Bandingkan kondisi ekonomi dua provinsi sebelum memutuskan.
  </p>
</div>
```

**B. Add SalaryInputMini above ProvinceSelector:**
```jsx
<div className="bg-neutral-50 rounded-xl p-4 border border-neutral-200 mb-4">
  <p className="text-sm font-medium text-neutral-700 mb-3">
    Masukkan gajimu untuk melihat perbandingan cashflow (opsional)
  </p>
  <div className="flex gap-3">
    <input
      type="text"
      placeholder="Rp 0"
      className="flex-1 px-3 py-2 rounded-lg border border-neutral-200 text-sm"
    />
    <select className="px-3 py-2 rounded-lg border border-neutral-200 text-sm">
      {/* tanggungan options 0-4+ */}
    </select>
  </div>
</div>
```

Apply same Rupiah formatting as FIX-06.

**C. Add UMP vs KHL ratio row to ComparisonGrid:**
After the KHL row, add a derived row:
```
UMP vs KHL    |  97,1% (DKI)  |  65,6% (Kaltim)
```
Label: "UMP menutup KHL". Value: `(ump / khl * 100).toFixed(1) + '%'`. Lower = UMP doesn't cover basic needs. Higher value highlighted green.

**D. Add cashflow comparison row (if salary entered):**
If `gaji` and `tanggungan` are filled:
```
Estimasi sisa  |  Rp -3.242.028 (DKI)  |  Rp 498.209 (Kaltim)
```
Label: "Estimasi sisa gajimu". Value: `gaji − (khl × multiplier)`. Positive = green, negative = red.

**Verification:** Header visible. Salary input optional — comparison works without it. When salary entered, cashflow row appears. UMP vs KHL row always visible.

---


---

## Priority 7 — Iterations & Improvements

---

### FIX-13 — Merge Hasil Gaji into Bandingkan

**Problem:** Hasil Gaji and Bandingkan serve overlapping purposes. Bandingkan now has salary input. Hasil Gaji is redundant as a separate tab.

**New Bandingkan flow:**
The tab answers two questions in sequence:
1. "Am I doing OK right now?" — single province personal check
2. "What if I go somewhere else?" — comparison to a second province

**Fix:**

**A. Rename tab:**
Change tab label from "Bandingkan" to "Cek & Bandingkan" in `copy.js` under `TABS`.

**B. Restructure Bandingkan page into two sections:**

Section 1 — "Kondisi gajimu sekarang":
- Salary input (gaji + tanggungan) — same as current SalaryInputMini
- Province A selector — labeled "Provinsi kamu sekarang"
- Shows: cashflow result, UMP vs gaji, UMP vs KHL for Province A only
- This replaces the entire Hasil Gaji tab functionality

Section 2 — "Bagaimana jika merantau?" (optional, appears after Province A selected):
- Province B selector — labeled "Provinsi tujuan"
- When Province B selected: full side-by-side comparison loads
- If Province B not selected: section shows a prompt "Pilih provinsi tujuan untuk membandingkan"

**C. Remove Hasil Gaji tab:**
- Remove "Hasil Gaji" from `TABS` in `copy.js`
- Remove `SalaryTab.jsx` render from `PanelTabs`
- Keep `SalaryTab.jsx` file intact (do not delete) — just stop rendering it
- Default active tab becomes "Cek & Bandingkan"

**D. Update PanelTabs:**
Three tabs only: Cek & Bandingkan / Profil Provinsi / Gap Index

**Verification:** App loads with "Cek & Bandingkan" as default tab. User can enter salary + province and see personal result. User can optionally add Province B to see comparison. Hasil Gaji tab is gone from the tab bar.

---

### FIX-14 — Fixed layout with inline scroll

**Problem:** Entire page scrolls vertically. Header, footer, and map should be fixed. Only the dashboard panel content should scroll.

**Fix:**
Apply fixed-height layout to root elements:

```css
/* index.css */
html, body, #root {
  height: 100%;
  overflow: hidden;
}
```

Then in `Layout.jsx`:
```jsx
// Outer wrapper — full height, no overflow
<div className="flex flex-col h-screen overflow-hidden">
  <Header /> {/* fixed height */}
  <main className="flex flex-1 overflow-hidden">
    <MapPanel className="flex-shrink-0 overflow-hidden" /> {/* fixed width, no scroll */}
    <DashboardPanel className="flex-1 overflow-y-auto" /> {/* scrollable */}
  </main>
  <Footer /> {/* fixed height */}
</div>
```

Add `dashboard-scroll` class to `DashboardPanel` for the custom scrollbar styling already defined in `index.css`.

On mobile: map has fixed height (300px), dashboard panel below it scrolls.

**Verification:** Resize browser. Header stays fixed at top. Footer stays fixed at bottom. Map stays fixed on left. Only the right panel content scrolls. No full-page scroll at any viewport size.

---

### FIX-15 — Gap Index: best 5 / worst 5 + modal for all 38

**Problem:** Gap Index shows all available provinces in a long list. Should show best 5 and worst 5 by default, with a modal to see all 38.

**Fix:**

**A. Restructure GapChart.jsx:**

```
[Best 5 header] "Pasar kerja paling kompetitif"
GapBar × 5 (highest upah_gap_pct)

[divider]

[Worst 5 header] "Masih di sekitar batas minimum"
GapBar × 5 (lowest positive upah_gap_pct — not negative)

[Button] "Lihat semua 38 provinsi →"
```

**B. Create GapIndexModal.jsx:**
- Triggered by "Lihat semua 38 provinsi" button
- Full-screen modal overlay
- Shows all provinces with valid upah_gap_pct sorted descending
- Close button top right
- Province click: closes modal, switches to Profil Provinsi tab, loads that province

Modal styling:
```jsx
<div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
  <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto p-6">
    <div className="flex justify-between items-center mb-4">
      <h3 className="text-lg font-semibold">Semua provinsi — Gap Index</h3>
      <button onClick={onClose}>✕</button>
    </div>
    {/* GapBar list */}
  </div>
</div>
```

**C. Handle provinces with null/negative gap:**
- Excluded from both best 5, worst 5, and modal list
- Add note at bottom of modal: "X provinsi tidak ditampilkan karena data rata-rata upah belum tersedia."

**Verification:** Gap Index shows exactly 5 bars at top, 5 at bottom. "Lihat semua" button opens modal. Modal shows full sorted list. Clicking a province in modal closes it and loads ProvinceTab.

---

### FIX-16 — Task 0 data collection (if Kimi skipped it)

**Problem:** `rata_rata_upah` and `tpt` still null for many provinces — Kimi may have skipped Task 0 data collection.

**Diagnosis first:**
Run this in browser console or as a temporary log in DataProvider:
```js
const nullRRU = provinces.filter(p => p.metrics.rata_rata_upah.value === null).map(p => p.geo_id);
const nullTPT = provinces.filter(p => p.metrics.tpt.value === null).map(p => p.geo_id);
console.log('Null rata_rata_upah:', nullRRU.length, nullRRU);
console.log('Null tpt:', nullTPT.length, nullTPT);
```

**If null count matches original (25 null RRU, 19 null TPT): Task 0 was skipped.**

Execute Task 0 now. Search for each missing province's `rata_rata_upah` and `tpt` via web search:
- Query pattern: `"rata-rata upah [nama provinsi] agustus 2025 BPS"`
- Query pattern: `"TPT [nama provinsi] agustus 2025 persen pengangguran"`
- Prioritize: BPS provincial press releases → Bank Indonesia regional reports → Databoks → regional news
- Cross-verify every value against 2 sources minimum
- If genuinely not found after 3 searches: leave as null
- Update `provinces.json` with all found values

**Provinces still needing rata_rata_upah** (from last known state):
Sumut, Sumbar, Riau, Jambi, Sumsel, Bengkulu, Babel, Jateng, DIY, Jatim, Bali, NTB, NTT, Kalbar, Kalteng, Kalsel, Kaltara, Sulut, Sulteng, Sulsel, Sultra, Gorontalo, Sulbar, Maluku, Malut

**Provinces still needing tpt** (from last known state):
Riau, Jambi, Sumsel, Bengkulu, Lampung, Babel, Jateng, DIY, Jatim, Kalbar, Kalteng, Kalsel, Kaltara, Sulsel, Sultra, Gorontalo, Malut, Papuabar, Papusel, Paputeng

**After updating provinces.json:** Re-run enrichProvinces() will automatically recompute all derived fields and indicators. No code change needed — data change only.

**Verification:** Re-run null count. Numbers should be lower. Gap Index should show more provinces.

---

## Updated Summary Checklist

| # | Fix | Priority | Depends on |
|---|---|---|---|
| FIX-01 | Replace provinces.json | 🔴 Critical | — |
| FIX-02 | enrichProvinces() wiring | 🔴 Critical | FIX-01 |
| FIX-03 | Map click errors | 🔴 Critical | FIX-02 |
| FIX-04 | Province highlight color | 🟡 Visual | FIX-03 |
| FIX-05 | Map zoom on selection | 🟡 Visual | FIX-03 |
| FIX-06 | Rupiah input formatting | 🟡 Visual | — |
| FIX-07 | Tanggungan radio cards | 🟠 UX | — |
| FIX-08 | ProvinceTab two-column layout | 🟠 UX | FIX-02 |
| FIX-09 | Gap Index province count | 🟡 Visual | FIX-02 |
| FIX-10 | Gap Index bar visualization | 🟠 UX | FIX-09 |
| FIX-11 | Gap Index tier labels | 🟡 Visual | FIX-10 |
| FIX-12 | Bandingkan framing + salary input | 🟠 UX | FIX-02 |
| FIX-13 | Merge Hasil Gaji into Bandingkan | 🟠 UX | FIX-12 |
| FIX-14 | Fixed layout inline scroll | 🟠 UX | — |
| FIX-15 | Gap Index best 5 / worst 5 + modal | 🟠 UX | FIX-10 |
| FIX-16 | Task 0 data collection | 🔴 Data | FIX-01 |


---

## Priority 8 — Layout Restructure

---

### FIX-17 — Cek & Bandingkan: Two-column layout

**Problem:** "Bagaimana jika merantau?" section is unreachable due to scroll issues. Single column layout wastes horizontal space on desktop.

**Fix:**
Restructure the Cek & Bandingkan tab into a permanent two-column layout on desktop:

```
┌─────────────────────────┬─────────────────────────┐
│  Kondisi gajimu         │  Bagaimana jika          │
│  sekarang               │  merantau?               │
│                         │                          │
│  [Salary input]         │  [Province B selector]   │
│  [Province A selector]  │                          │
│  [Result card A]        │  [Result card B]         │
│                         │                          │
└─────────────────────────┴─────────────────────────┘
```

**Implementation:**

```jsx
// CekBandingkanTab.jsx — two-column grid
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
  {/* Left column */}
  <div className="flex flex-col gap-4">
    <h2 className="text-lg font-semibold text-neutral-800">
      Kondisi gajimu sekarang
    </h2>
    <SalaryInputSection /> {/* gaji + tanggungan + Province A */}
    {provinceA && <ResultCard province={provinceA} gaji={gaji} tanggungan={tanggungan} />}
  </div>

  {/* Right column */}
  <div className="flex flex-col gap-4">
    <h2 className="text-lg font-semibold text-neutral-800">
      Bagaimana jika merantau?
    </h2>
    <ProvinceBSelector />
    {provinceB
      ? <ResultCard province={provinceB} gaji={gaji} tanggungan={tanggungan} />
      : <EmptyStateB />
    }
  </div>
</div>
```

Right column empty state (no Province B selected):
```jsx
<div className="flex flex-col items-center justify-center h-48 rounded-xl border-2 border-dashed border-neutral-200 text-center p-6">
  <p className="text-sm text-neutral-400">
    Pilih provinsi tujuan untuk membandingkan kondisi gajimu di sana.
  </p>
</div>
```

Mobile: single column, left column first then right column below.

**Verification:** Desktop shows two columns side by side. Both visible without scrolling. Mobile stacks correctly.

---

### FIX-18 — ResultCard: Rich visual card matching original app style

**Problem:** Current result shows plain numbers. Original app had a richer "Analisis Penghasilan Bulanan" card with progress bars, status badges, and cashflow breakdown. Bring this visual language to both columns.

**Fix:**
Create `ResultCard.jsx` — used in both left (Province A) and right (Province B) columns.

```jsx
// ResultCard.jsx
// Props: { province, gaji, tanggungan }

<div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
  {/* Province name header */}
  <div className="px-5 py-4 border-b border-neutral-100">
    <p className="text-xs text-neutral-500 uppercase tracking-wide">Provinsi</p>
    <h3 className="text-lg font-bold text-neutral-900">{province.name}</h3>
  </div>

  <div className="p-5 flex flex-col gap-5">
    {/* UMP comparison bar */}
    <div>
      <div className="flex justify-between text-xs text-neutral-500 mb-1">
        <span>Perbandingan gaji vs UMP</span>
        <span className="font-semibold text-neutral-700">{umpRatio}x UMP</span>
      </div>
      <div className="h-2.5 bg-neutral-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-brand-primary rounded-full transition-all duration-500"
          style={{ width: `${Math.min(umpPercent, 100)}%` }}
        />
      </div>
      <p className="text-xs text-neutral-400 mt-1">
        Standar UMP {province.name}: Rp {formatRupiah(province.metrics.ump.value)}
      </p>
    </div>

    {/* Status badge */}
    <StatusBadge status={cashflowStatus} description={statusDescription} />

    {/* Cashflow breakdown */}
    <div className="bg-neutral-50 rounded-xl p-4">
      <p className="text-xs font-medium text-neutral-500 uppercase tracking-wide mb-3">
        Estimasi cashflow bulanan
      </p>
      <div className="grid grid-cols-3 gap-3 text-center">
        <div>
          <p className="text-xs text-neutral-500">Pemasukan</p>
          <p className="text-sm font-bold text-neutral-800 font-mono">
            Rp {formatRupiah(gaji)}
          </p>
        </div>
        <div>
          <p className="text-xs text-neutral-500">Kebutuhan ({tanggungan} orang)</p>
          <p className="text-sm font-bold text-neutral-800 font-mono">
            Rp {formatRupiah(pengeluaran)}
          </p>
        </div>
        <div>
          <p className="text-xs text-neutral-500">Sisa/bulan</p>
          <p className={`text-sm font-bold font-mono ${cashflow >= 0 ? 'text-tier-bagus' : 'text-tier-berat'}`}>
            {cashflow >= 0 ? '+' : ''}Rp {formatRupiah(cashflow)}
          </p>
        </div>
      </div>
    </div>

    {/* UMP vs KHL ratio */}
    <div className="flex justify-between text-sm">
      <span className="text-neutral-600">UMP menutup KHL</span>
      <span className={khlRatio >= 1 ? 'text-tier-bagus font-semibold' : 'text-tier-berat font-semibold'}>
        {(khlRatio * 100).toFixed(1)}%
      </span>
    </div>

    {/* Indicator badges — compact */}
    <div className="flex gap-2">
      <IndicatorBadge label="Peluang Kerja" tier={province.indicators.peluang_kerja.tier} />
      <IndicatorBadge label="Kondisi Hidup" tier={province.indicators.kondisi_hidup.tier} />
    </div>
  </div>
</div>
```

**StatusBadge styling:**
```jsx
// Full-width colored badge with icon + label + description
<div className={`rounded-xl p-4 ${statusColors[status].bg}`}>
  <div className="flex items-center gap-2">
    <span>{statusIcons[status]}</span>
    <span className={`text-lg font-bold ${statusColors[status].text}`}>{statusLabels[status]}</span>
  </div>
  <p className={`text-sm mt-1 ${statusColors[status].text} opacity-80`}>{description}</p>
</div>
```

Status colors:
- Surplus → `bg-tier-bagus_bg`, `text-tier-bagus`
- Cukup → `bg-blue-50`, `text-status-cukup`
- Pas-pasan → `bg-tier-paspasan_bg`, `text-tier-paspasan`
- Defisit → `bg-tier-berat_bg`, `text-tier-berat`

**Verification:** Both columns show ResultCard when province selected + salary entered. Card has UMP bar, status badge, cashflow breakdown, KHL ratio, indicator badges. Visually richer than plain numbers.

---

### FIX-19 — Gap Index: Two-column layout (top 5 / bottom 5)

**Problem:** Gap Index is a single scrollable list that gets cropped. No "show all" button implemented yet (from FIX-15). Scroll issue makes bottom section unreachable.

**Fix:**
Replace the single column list with a permanent two-column layout:

```
┌─────────────────────────┬─────────────────────────┐
│  🟢 Pasar kerja         │  🟠 Masih di sekitar     │
│  paling kompetitif      │  batas minimum           │
│                         │                          │
│  [Top 5 GapBars]        │  [Bottom 5 GapBars]      │
│                         │                          │
│  [Lihat semua →]        │  [Lihat semua →]         │
└─────────────────────────┴─────────────────────────┘
```

**Implementation:**

```jsx
// GapIndexTab.jsx
const sorted = validProvinces.sort((a, b) =>
  b.derived.upah_gap_pct - a.derived.upah_gap_pct
);
const top5 = sorted.slice(0, 5);
const bottom5 = sorted.slice(-5).reverse(); // lowest gap first

<div className="p-6 flex flex-col gap-6">
  {/* Header */}
  <div>
    <h2 className="text-lg font-semibold text-neutral-800">UMR vs Kenyataan</h2>
    <p className="text-sm text-neutral-500 mt-1">{GAP_INDEX.subtitle}</p>
    <p className="text-xs text-neutral-400 mt-2">{GAP_INDEX.explanation}</p>
  </div>

  {/* Two columns */}
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    {/* Left — top 5 */}
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-tier-bagus" />
        <h3 className="text-sm font-semibold text-neutral-700">
          Pasar kerja paling kompetitif
        </h3>
      </div>
      {top5.map((p, i) => <GapBar key={p.geo_id} province={p} rank={i + 1} onClick={handleProvinceClick} />)}
      <button
        onClick={() => setModalOpen(true)}
        className="text-xs text-brand-primary hover:underline text-left mt-1"
      >
        Lihat semua provinsi →
      </button>
    </div>

    {/* Right — bottom 5 */}
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-tier-paspasan" />
        <h3 className="text-sm font-semibold text-neutral-700">
          Masih di sekitar batas minimum
        </h3>
      </div>
      {bottom5.map((p, i) => <GapBar key={p.geo_id} province={p} rank={sorted.length - 4 + i} onClick={handleProvinceClick} />)}
      <button
        onClick={() => setModalOpen(true)}
        className="text-xs text-brand-primary hover:underline text-left mt-1"
      >
        Lihat semua provinsi →
      </button>
    </div>
  </div>

  {/* Modal */}
  {modalOpen && <GapIndexModal provinces={sorted} onClose={() => setModalOpen(false)} onProvinceClick={handleProvinceClick} />}
</div>
```

**Verification:** Gap Index shows two columns side by side. Left has top 5 highest gap. Right has bottom 5 lowest gap. Both "Lihat semua" buttons open same modal with full 38 sorted list. No scroll needed to see both sections. Mobile stacks to single column.

---

## Updated Summary Checklist

| # | Fix | Priority | Depends on |
|---|---|---|---|
| FIX-01 | Replace provinces.json | ✅ Done | — |
| FIX-02 | enrichProvinces() wiring | ✅ Done | FIX-01 |
| FIX-03 | Map click errors | 🔴 Critical | FIX-02 |
| FIX-04 | Province highlight color | 🟡 Visual | FIX-03 |
| FIX-05 | Map zoom on selection | 🟡 Visual | FIX-03 |
| FIX-06 | Rupiah input formatting | 🟡 Visual | — |
| FIX-07 | Tanggungan radio cards | 🟠 UX | — |
| FIX-08 | ProvinceTab two-column layout | 🟠 UX | FIX-02 |
| FIX-09 | Gap Index province count | ✅ Done | FIX-02 |
| FIX-10 | Gap Index bar visualization | ✅ Done | FIX-09 |
| FIX-11 | Gap Index tier labels | ✅ Done | FIX-10 |
| FIX-12 | Bandingkan framing + salary input | ✅ Done | FIX-02 |
| FIX-13 | Merge Hasil Gaji into Bandingkan | ✅ Done | FIX-12 |
| FIX-14 | Fixed layout inline scroll | ⏭️ Superseded by FIX-17/19 | — |
| FIX-15 | Gap Index best 5/worst 5 + modal | ⏭️ Superseded by FIX-19 | FIX-10 |
| FIX-16 | Task 0 data collection | ✅ Done (provinces.json v3) | FIX-01 |
| FIX-17 | Cek & Bandingkan two-column layout | 🔴 High | FIX-13 |
| FIX-18 | ResultCard rich visual | 🟠 UX | FIX-17 |
| FIX-19 | Gap Index two-column + modal | 🔴 High | FIX-11 |


---

## Priority 9 — UI Polish & Layout Fixes

---

### FIX-20 — Map hover and selected province color weight

**Problem:** Hovered and selected province colors are too soft (currently ~50/100 weight). Hard to see which province is active.

**Fix:**
Update province fill colors in `IndonesiaMap.jsx`:

```js
const PROVINCE_COLORS = {
  default:  '#e8e8e0',  // neutral-200 — resting state
  hover:    '#bfdbfe',  // blue-200 — hover state (was blue-50/100, now stronger)
  selected: '#1d4ed8',  // brand.primary — strong blue, clearly selected
};
```

Apply:
- Default fill: `#e8e8e0` (neutral-200)
- On `mouseenter`: fill → `#bfdbfe` (blue-200)
- On `mouseleave`: fill → back to default (or selected if that province is selected)
- Selected fill: `#1d4ed8` (brand.primary blue) with white stroke `1.5px`

Transition: `fill 150ms ease` via `.province-path` CSS class.

**Verification:** Hover any province — clear blue-200 highlight visible. Click a province — strong blue fill, clearly distinct from hover. Other provinces show default grey.

---

### FIX-21 — Map sync with dropdown selection

**Problem:** Selecting "Provinsi kamu sekarang" from the dropdown does not highlight the province on the map. Map only responds to direct map clicks.

**Fix:**
In `CekBandingkanTab.jsx` (or wherever Province A state lives), when `provinceAId` changes — whether from map click OR dropdown — call the same map highlight handler.

```js
// When user selects from dropdown:
const handleProvinceAChange = (geoId) => {
  setProvinceAId(geoId);
  // Sync map highlight
  setSelectedProvinceId(geoId); // this should already trigger IndonesiaMap to highlight
};
```

The `selectedProvinceId` in `DashboardPanel` must be updated whenever Province A changes, regardless of source. `IndonesiaMap` reads `selectedProvinceId` as a prop and applies selected fill — if this prop updates, the map updates.

**Verification:** Select "Jawa Barat" from Province A dropdown. Map immediately highlights Jawa Barat in strong blue without needing to click the map.

---

### FIX-22 — Cek & Bandingkan: Correct layout structure

**Problem:** Current layout has salary input inline with province card. Correct structure per updated design is:

```
[Full-width top section]
  Kondisi gajimu sekarang
  → Salary input (gaji + tanggungan)
  → Province A dropdown

[Two-column section below]
  LEFT: Analisa gaji bulanan kamu    RIGHT: Bagaimana jika merantau?
  → ResultCard Province A            → Province B dropdown
                                     → ResultCard Province B
```

**Fix:**
Restructure `CekBandingkanTab.jsx`:

```jsx
<div className="flex flex-col gap-6 p-6">

  {/* TOP — full width input section */}
  <div className="flex flex-col gap-4">
    <div>
      <h2 className="text-lg font-semibold text-neutral-800">
        Kondisi gajimu sekarang
      </h2>
      <p className="text-sm text-neutral-500 mt-1">
        Masukkan gaji dan pilih provinsimu untuk melihat analisis lengkap.
      </p>
    </div>

    {/* Salary + tanggungan in one row */}
    <div className="flex gap-3">
      <div className="flex-1">
        <RupiahInput value={gaji} onChange={setGaji} placeholder="Rp 0" />
      </div>
      <select
        value={tanggungan}
        onChange={e => setTanggungan(Number(e.target.value))}
        className="px-3 py-3 rounded-lg border border-neutral-200 text-sm bg-white"
      >
        <option value={0}>0 tanggungan</option>
        <option value={1}>1 tanggungan</option>
        <option value={2}>2 tanggungan</option>
        <option value={3}>3 tanggungan</option>
        <option value={4}>4 tanggungan</option>
        <option value={5}>4+ tanggungan</option>
      </select>
    </div>

    {/* Province A selector */}
    <div>
      <label className="text-sm font-medium text-neutral-700 mb-1 block">
        Provinsi kamu sekarang
      </label>
      <ProvinceSelect
        value={provinceAId}
        onChange={handleProvinceAChange}
        placeholder="Pilih provinsi..."
      />
    </div>
  </div>

  {/* BOTTOM — two columns */}
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

    {/* LEFT — result card A */}
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-neutral-700">
        Analisa gaji bulanan kamu
      </h3>
      {provinceA && gaji
        ? <ResultCard province={provinceA} gaji={gaji} tanggungan={tanggungan} />
        : <EmptyCardState message="Masukkan gaji dan pilih provinsi untuk melihat analisis." />
      }
    </div>

    {/* RIGHT — province B + result card B */}
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-neutral-700">
        Bagaimana jika merantau?
      </h3>
      <ProvinceSelect
        value={provinceBId}
        onChange={setProvinceBId}
        placeholder="Pilih provinsi tujuan..."
      />
      {provinceB && gaji
        ? <ResultCard province={provinceB} gaji={gaji} tanggungan={tanggungan} />
        : <EmptyCardState message="Pilih provinsi tujuan untuk membandingkan kondisi gajimu di sana." />
      }
    </div>

  </div>
</div>
```

EmptyCardState:
```jsx
<div className="flex items-center justify-center h-40 rounded-xl border-2 border-dashed border-neutral-200">
  <p className="text-sm text-neutral-400 text-center px-6">{message}</p>
</div>
```

**Verification:** Full-width salary input at top. Below: two columns side by side. Left shows result after salary + Province A filled. Right shows result after Province B selected.

---

### FIX-23 — ResultCard: Exact card design spec

**Problem:** ResultCard implementation doesn't match agreed design. Needs exact spec to follow.

**Fix:**
Build `ResultCard.jsx` to exactly this structure, top to bottom:

```
┌─────────────────────────────────────────────────┐
│ PROVINSI                                        │  ← label xs, neutral-500
│ DKI Jakarta                                     │  ← name xl bold
├─────────────────────────────────────────────────┤
│ Perbandingan gaji vs UMP          2.80x UMP     │  ← label xs + value xs bold
│ ████████████████████████░░░░░░░░  ← bar h-2.5  │
│ Standar UMP DKI Jakarta: Rp 5.729.876           │  ← caption xs neutral-400
├─────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────┐ │
│ │ ⚠️  Defisit                                  │ │  ← icon + status label xl bold
│ │ Dengan gaji ini, kamu kekurangan Rp X.XXX   │ │  ← description sm
│ │ per bulan untuk kebutuhan dasar di sini.    │ │
│ └─────────────────────────────────────────────┘ │  ← colored bg card
├─────────────────────────────────────────────────┤
│ ┌──────────────┬──────────────┬──────────────┐  │
│ │ Pemasukan    │ Kebutuhan    │ Sisa/bulan   │  │  ← 3-column grid
│ │ Rp 6.500.000 │ Rp 5.314.281 │ +Rp 1.185.719│  │  ← mono font, colored sisa
│ └──────────────┴──────────────┴──────────────┘  │  ← bg neutral-50 rounded-xl
├─────────────────────────────────────────────────┤
│ UMP menutup KHL                        97.1%    │  ← flex row, value colored
├─────────────────────────────────────────────────┤
│ [Peluang Kerja: Pas-pasan] [Kondisi Hidup: Bagus]│  ← IndicatorBadge × 2
└─────────────────────────────────────────────────┘
```

**Exact JSX:**

```jsx
export function ResultCard({ province, gaji, tanggungan }) {
  const khl = province.metrics.khl.value;
  const ump = province.metrics.ump.value;
  const multipliers = [1.0, 1.4, 1.75, 2.1, 2.5, 2.5];
  const pengeluaran = khl * multipliers[Math.min(tanggungan, 5)];
  const cashflow = gaji - pengeluaran;
  const umpRatio = (gaji / ump).toFixed(2);
  const umpBarPct = Math.min((gaji / ump) * 50, 100); // 2x UMP = full bar
  const khlRatio = ump / khl;
  const status = getStatus(gaji, cashflow, pengeluaran, province);

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
      {/* Province header */}
      <div className="px-5 pt-4 pb-3 border-b border-neutral-100">
        <p className="text-xs text-neutral-500 uppercase tracking-wide">Provinsi</p>
        <h3 className="text-xl font-bold text-neutral-900">{province.name}</h3>
      </div>

      <div className="p-5 flex flex-col gap-4">
        {/* UMP comparison bar */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-xs text-neutral-500">Perbandingan gaji vs UMP</span>
            <span className="text-xs font-bold text-neutral-700">{umpRatio}x UMP</span>
          </div>
          <div className="h-2.5 bg-neutral-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-primary rounded-full transition-all duration-500"
              style={{ width: `${umpBarPct}%` }}
            />
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            Standar UMP {province.name}: Rp {formatRupiah(ump)}
          </p>
        </div>

        {/* Status badge */}
        <StatusBadge status={status} gaji={gaji} pengeluaran={pengeluaran} province={province} tanggungan={tanggungan} />

        {/* Cashflow breakdown — 3 column grid */}
        <div className="bg-neutral-50 rounded-xl p-4 grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-xs text-neutral-500 mb-1">Pemasukan</p>
            <p className="text-sm font-bold text-neutral-800 font-mono">
              Rp {formatRupiah(gaji)}
            </p>
          </div>
          <div>
            <p className="text-xs text-neutral-500 mb-1">
              Kebutuhan{tanggungan > 0 ? ` (${tanggungan + 1} orang)` : ''}
            </p>
            <p className="text-sm font-bold text-neutral-800 font-mono">
              Rp {formatRupiah(pengeluaran)}
            </p>
          </div>
          <div>
            <p className="text-xs text-neutral-500 mb-1">Sisa/bulan</p>
            <p className={`text-sm font-bold font-mono ${cashflow >= 0 ? 'text-tier-bagus' : 'text-tier-berat'}`}>
              {cashflow >= 0 ? '+' : ''}Rp {formatRupiah(Math.abs(cashflow))}
            </p>
          </div>
        </div>

        {/* KHL ratio */}
        <div className="flex justify-between items-center text-sm py-2 border-t border-neutral-100">
          <span className="text-neutral-600">UMP menutup KHL</span>
          <span className={`font-semibold ${khlRatio >= 1 ? 'text-tier-bagus' : 'text-tier-berat'}`}>
            {(khlRatio * 100).toFixed(1)}%
          </span>
        </div>

        {/* Indicators */}
        <div className="flex gap-2 flex-wrap">
          <IndicatorBadge label="Peluang Kerja" tier={province.indicators?.peluang_kerja?.tier} />
          <IndicatorBadge label="Kondisi Hidup" tier={province.indicators?.kondisi_hidup?.tier} />
        </div>
      </div>
    </div>
  );
}
```

**StatusBadge — exact copy:**
```jsx
function StatusBadge({ status, gaji, pengeluaran, province, tanggungan }) {
  const diff = Math.abs(gaji - pengeluaran);
  const configs = {
    Surplus:   { bg: 'bg-tier-bagus_bg',    text: 'text-tier-bagus',    icon: '✅', desc: `Gajimu surplus Rp ${formatRupiah(diff)} per bulan setelah kebutuhan dasar.` },
    Cukup:     { bg: 'bg-blue-50',           text: 'text-status-cukup',  icon: '✔️', desc: `Gajimu cukup untuk kebutuhan dasar di ${province.name}.` },
    'Pas-pasan':{ bg: 'bg-tier-paspasan_bg', text: 'text-tier-paspasan', icon: '⚠️', desc: `Gajimu hampir cukup, kurang Rp ${formatRupiah(diff)} per bulan dari kebutuhan dasar.` },
    Defisit:   { bg: 'bg-tier-berat_bg',     text: 'text-tier-berat',    icon: '⚠️', desc: `Dengan gaji ini, kamu kekurangan Rp ${formatRupiah(diff)} per bulan untuk kebutuhan dasar di sini.` },
  };
  const { bg, text, icon, desc } = configs[status];
  return (
    <div className={`${bg} rounded-xl p-4`}>
      <div className="flex items-center gap-2 mb-1">
        <span>{icon}</span>
        <span className={`text-lg font-bold ${text}`}>{status}</span>
      </div>
      <p className={`text-sm ${text} opacity-80`}>{desc}</p>
    </div>
  );
}
```

**Verification:** ResultCard shows all 5 sections in order. Status badge fills with correct color. Cashflow grid shows 3 columns. KHL ratio shows green when >100%, red when <100%. Both indicator badges visible.

---

### FIX-24 — Swap tab order: Cek & Bandingkan first

**Problem:** Current tab order is Cek & Bandingkan / Profil Provinsi / Gap Index. Should be Profil Provinsi as second tab but Cek & Bandingkan is already first — need to confirm final order.

**Correct tab order:**
1. Cek & Bandingkan ← default active
2. Profil Provinsi
3. Gap Index

**Fix:**
In `PanelTabs.jsx` and `TABS` in `copy.js`, ensure this exact order. Default active tab = `'cek-bandingkan'`.

If current order is already correct from FIX-13, verify and skip. If not, reorder.

**Verification:** App loads with "Cek & Bandingkan" active. Tab order left to right: Cek & Bandingkan → Profil Provinsi → Gap Index.

---

### FIX-25 — Map interaction copy

**Problem:** No copy encouraging users to click the map. Map feels decorative, not interactive.

**Fix:**
Add a small persistent hint label below the map zoom controls:

```jsx
// Inside MapPanel, below the map, above the footer
<div className="absolute bottom-4 left-0 right-0 flex justify-center pointer-events-none">
  <div className="bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 shadow-sm border border-neutral-200">
    <p className="text-xs text-neutral-500">
      🗺️ Klik provinsi di peta untuk melihat profilnya
    </p>
  </div>
</div>
```

Position: absolute bottom of the map panel, centered, non-blocking. Disappears after first province is clicked (set `hintDismissed` state).

Also update the empty state in ProvinceTab and right column to reinforce:
- ProvinceTab empty: *"Klik provinsi di peta atau pilih dari dropdown untuk melihat profilnya."*
- Right column empty (no salary entered): *"Isi gaji dan pilih provinsi di atas — atau klik langsung di peta."*

**Verification:** Hint tooltip visible on map panel. Disappears after first click. Empty states reference map interaction.

---

### FIX-26 — Gap Index scroll fix + GapBar layout

**Problem 1:** Gap Index still crops due to scroll issue.
**Problem 2:** GapBar layout wrong — label and bar need specific structure.

**Fix Part A — Scroll:**
The two-column layout from FIX-19 should eliminate the need to scroll. If it's still cropping, the issue is the outer container height. Ensure `GapIndexTab` renders inside a scrollable container:

```jsx
// DashboardPanel — tab content area must be scrollable
<div className="flex-1 overflow-y-auto">
  {activeTab === 'gap-index' && <GapIndexTab />}
</div>
```

If the fixed layout (FIX-14) is partially applied and clipping the content, remove `overflow: hidden` from the dashboard panel and let it scroll naturally.

**Fix Part B — GapBar exact layout:**

Current: label + bar + description inline (cluttered, description wraps awkwardly)
Correct structure:

```
[Province name]                    [Description text]
[████████████░░░░░░░░░] 62.67%
```

```jsx
function GapBar({ province, rank, onClick }) {
  return (
    <div
      className="cursor-pointer hover:bg-neutral-50 rounded-xl p-3 transition-colors"
      onClick={() => onClick(province.geo_id)}
    >
      {/* Row 1: name + description */}
      <div className="flex items-start justify-between gap-4 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-neutral-400 w-4 text-right flex-shrink-0">{rank}</span>
          <span className="text-sm font-medium text-neutral-800">{province.name}</span>
        </div>
        <span className={`text-xs font-medium text-right flex-shrink-0 max-w-[140px] leading-tight ${tierTextColor}`}>
          {tierLabel}
        </span>
      </div>

      {/* Row 2: bar + percentage */}
      <div className="flex items-center gap-3 pl-6">
        <div className="flex-1 h-3 bg-neutral-100 rounded-full overflow-hidden relative">
          {/* UMP base — fixed 40% of track */}
          <div className="absolute left-0 top-0 h-full bg-neutral-300 rounded-full"
               style={{ width: '40%' }} />
          {/* Gap — starts at 40%, extends proportionally */}
          <div className="absolute top-0 h-full bg-brand-primary rounded-full transition-all duration-500"
               style={{ left: '40%', width: `${gapWidth}%` }} />
        </div>
        <span className="text-xs font-mono text-neutral-600 w-14 text-right flex-shrink-0">
          {province.derived.upah_gap_pct.toFixed(3)}%
        </span>
      </div>

      {/* Row 3: bar labels */}
      <div className="flex pl-6 mt-0.5">
        <span className="text-xs text-neutral-400 w-[40%]">UMP</span>
        <span className="text-xs text-neutral-400">Di atas UMP</span>
      </div>
    </div>
  );
}
```

**Verification:** Each GapBar has 3 rows: (1) province name + description, (2) full-width bar + percentage, (3) UMP/Di atas UMP labels. No horizontal overflow. Description doesn't wrap below the bar. Scroll works in both columns.

---

## Updated Summary Checklist — Full

| # | Fix | Status | Priority |
|---|---|---|---|
| FIX-01 | Replace provinces.json | ✅ Done | — |
| FIX-02 | enrichProvinces() wiring | ✅ Done | — |
| FIX-03 | Map click errors | ✅ Done | — |
| FIX-04 | Province highlight color | ⏭️ Superseded by FIX-20 | — |
| FIX-05 | Map zoom on selection | 🟠 Pending | — |
| FIX-06 | Rupiah input formatting | ✅ Done | — |
| FIX-07 | Tanggungan radio cards | 🟠 Pending | — |
| FIX-08 | ProvinceTab two-column layout | 🟠 Pending | — |
| FIX-09 | Gap Index province count | ✅ Done | — |
| FIX-10 | Gap Index bar visualization | ✅ Done | — |
| FIX-11 | Gap Index tier labels | ✅ Done | — |
| FIX-12 | Bandingkan framing + salary | ✅ Done | — |
| FIX-13 | Merge Hasil Gaji into Cek & Bandingkan | ✅ Done | — |
| FIX-14 | Fixed layout scroll | ⏭️ Superseded by FIX-26 | — |
| FIX-15 | Gap Index best/worst modal | ⏭️ Superseded by FIX-19 | — |
| FIX-16 | Task 0 data collection | ✅ Done | — |
| FIX-17 | Cek & Bandingkan two-column | ✅ Done | — |
| FIX-18 | ResultCard rich visual | 🔴 Redo via FIX-23 | — |
| FIX-19 | Gap Index two-column + modal | ✅ Done | — |
| FIX-20 | Map hover/selected color weight | 🔴 High | — |
| FIX-21 | Map sync with dropdown | 🔴 High | — |
| FIX-22 | Cek & Bandingkan correct layout | 🔴 High | — |
| FIX-23 | ResultCard exact design spec | 🔴 High | FIX-22 |
| FIX-24 | Tab order: Cek & Bandingkan first | 🟡 Quick | — |
| FIX-25 | Map interaction copy | 🟡 Quick | — |
| FIX-26 | Gap Index scroll + GapBar layout | 🔴 High | — |


---

## Priority 10 — Scroll, Flow & Copy Fixes

---

### FIX-27 — Fix panel scroll (critical — affects all tabs)

**Problem:** Content crops at bottom of panel on all tabs. The dashboard panel is not scrolling correctly — either `overflow-y: auto` is missing, or a parent container has `overflow: hidden` that's blocking scroll.

**Fix:**
Find the dashboard panel wrapper in `DashboardPanel.jsx` or `Layout.jsx`. Ensure exactly this structure:

```jsx
// Layout.jsx
<div className="flex h-screen overflow-hidden">
  <MapPanel className="w-[420px] flex-shrink-0 overflow-hidden" />
  <div className="flex-1 flex flex-col overflow-hidden">
    <PanelTabs /> {/* fixed height, no scroll */}
    <div className="flex-1 overflow-y-auto"> {/* THIS must scroll */}
      {/* tab content renders here */}
    </div>
  </div>
</div>
```

The key: the tab content wrapper must have `flex-1 overflow-y-auto`. Nothing above it should have `overflow: hidden` applied to the same axis.

Also check: if `h-screen` is on a parent without `overflow-hidden`, the page itself will scroll instead of the panel. Make sure:
- `html, body, #root`: `height: 100%; overflow: hidden`
- Layout: `h-screen overflow-hidden`
- Tab content: `flex-1 overflow-y-auto`

**Verification:** On all three tabs, scroll down inside the right panel. Content scrolls smoothly. Map stays fixed. Header and tabs stay fixed. Footer visible at bottom of page without scrolling the whole page.

---

### FIX-28 — Cek & Bandingkan: Province selector inside left card + user flow

**Problem:** Province selector is above both columns, disconnected from the left card. User flow should be: gaji → tanggungan → "Sekarang tinggal di..." province → analysis appears → optional comparison.

**New structure:**

```
┌─────────────────────────────────────────────────────────────────┐
│  Kondisi gajimu sekarang                                        │  ← full width header
│  [Gaji input ────────────────────────────────] [Tanggungan ▼]  │  ← full width row
└─────────────────────────────────────────────────────────────────┘

┌──────────────────────────┐  ┌──────────────────────────────────┐
│  Sekarang tinggal di...  │  │  Bagaimana jika merantau?        │
│                          │  │                                  │
│  [Provinsi kamu ▼]       │  │  [Greyed out until left filled]  │
│                          │  │                                  │
│  [ResultCard A]          │  │  [Provinsi tujuan ▼]             │
│  (appears after province │  │  [ResultCard B]                  │
│   selected)              │  │  (appears after province B)      │
└──────────────────────────┘  └──────────────────────────────────┘
```

**Fix:**

Move `ProvinceSelect` for Province A INTO the left column, as the first element:

```jsx
{/* LEFT column */}
<div className="flex flex-col gap-3">
  <h3 className="text-sm font-semibold text-neutral-700">
    Sekarang tinggal di...
  </h3>

  {/* Province A selector — inside left column */}
  <ProvinceSelect
    value={provinceAId}
    onChange={handleProvinceAChange}
    placeholder="Pilih provinsimu sekarang..."
  />

  {/* Result card — appears only after province A selected AND gaji entered */}
  {provinceA && gaji
    ? <ResultCard province={provinceA} gaji={gaji} tanggungan={tanggungan} />
    : provinceA && !gaji
    ? <EmptyCardState message="Masukkan gaji di atas untuk melihat analisis." />
    : null
  }
</div>

{/* RIGHT column — disabled until Province A is selected */}
<div className={`flex flex-col gap-3 ${!provinceA ? 'opacity-40 pointer-events-none' : ''}`}>
  <h3 className="text-sm font-semibold text-neutral-700">
    Bagaimana jika merantau?
  </h3>

  {!provinceA && (
    <p className="text-xs text-neutral-400">
      Pilih provinsimu sekarang di sebelah kiri untuk mengaktifkan perbandingan.
    </p>
  )}

  {provinceA && (
    <>
      <ProvinceSelect
        value={provinceBId}
        onChange={setProvinceBId}
        placeholder="Pilih provinsi tujuan..."
      />
      {provinceB && gaji
        ? <ResultCard province={provinceB} gaji={gaji} tanggungan={tanggungan} />
        : <EmptyCardState message="Pilih provinsi tujuan untuk membandingkan." />
      }
    </>
  )}
</div>
```

**Remove** the "Provinsi kamu sekarang" label and dropdown from the full-width top section — it now lives inside the left column.

**Verification:** User flow: enter gaji → select tanggungan → left column shows province dropdown → select province → ResultCard A appears → right column activates → select Province B → ResultCard B appears.

---

### FIX-29 — Fix double "Rp" prefix in cashflow grid

**Problem:** Cashflow grid shows "Rp Rp 6.500.000" — `formatRupiah()` is adding "Rp" but the JSX also has a hardcoded "Rp" prefix.

**Fix:**
Check `ResultCard.jsx` cashflow grid. Either:
- Remove the hardcoded "Rp" from JSX and let `formatRupiah()` include it, OR
- Keep hardcoded "Rp" in JSX and strip it from `formatRupiah()` output

Consistent pattern — use `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })` which outputs "Rp 6.500.000" with the prefix included. Remove any manual "Rp" prefix in JSX.

**Verification:** Cashflow grid shows "Rp 6.500.000" exactly once per value. No double prefix.

---

### FIX-30 — Reduce vertical spacing in cards

**Problem:** Cards have too much gap between sections, causing crop at bottom. Reduce internal padding and gaps without losing readability.

**Fix:**
In `ResultCard.jsx`, reduce spacing:

```jsx
// Current gaps too large — reduce:
gap-4 → gap-3          // between card sections
p-5 → p-4             // card internal padding
pt-4 pb-3 → pt-3 pb-2 // province header padding
p-4 → p-3             // cashflow grid padding
py-2 → py-1.5         // KHL ratio row
```

Also reduce tab content padding:
```jsx
// CekBandingkanTab outer wrapper
p-6 → p-4
gap-6 → gap-4         // between top section and two columns
gap-3 → gap-2         // between elements inside each column
```

**Verification:** Both ResultCards fully visible without scrolling on a standard 1080p desktop. Content is tighter but still readable.

---

### FIX-31 — Gap Index description text: shorten and cap width

**Problem:** Description text in right column of Gap Index wraps to 3 lines, making bars very tall and the list hard to scan.

**Fix:**
Shorten tier label strings in `copy.js` under `GAP_INDEX.tierLabels`:

```js
GAP_INDEX.tierLabels = {
  kompetitif: 'Pasar kompetitif',      // was: "Pasar kerja kompetitif — UMP hanya jadi titik awal"
  moderat:    'Ada ruang negosiasi',   // was: "Ada ruang negosiasi di atas UMP"
  minimum:    'Di sekitar batas minimum', // was: "Sebagian besar pekerja masih di sekitar batas minimum"
}
```

In `GapBar.jsx`, cap description width and prevent wrapping:
```jsx
<span className="text-xs font-medium text-right leading-tight max-w-[120px] flex-shrink-0 line-clamp-2">
  {tierLabel}
</span>
```

This keeps each GapBar to 2 rows maximum (label+bar, then UMP/Di atas UMP labels), making the list compact and scannable.

**Verification:** All GapBars are consistent height. Description text is 1–2 lines max. Full list visible without excessive scroll.

---

## Additions to Summary Checklist

| # | Fix | Status | Priority |
|---|---|---|---|
| FIX-27 | Panel scroll fix (all tabs) | 🔴 Critical | — |
| FIX-28 | Province A selector inside left card + flow | 🔴 High | FIX-27 |
| FIX-29 | Double "Rp" prefix bug | 🟡 Quick | — |
| FIX-30 | Reduce vertical spacing in cards | 🟠 UX | FIX-28 |
| FIX-31 | Gap Index description text shorten | 🟡 Quick | — |


---

## Priority 11 — Dropdown, Navigation & Data Fixes

---

### FIX-32 — Province dropdown: sort by geographic order, not alphabetical

**Problem:** Province dropdown sorts alphabetically. Should follow geographic order west to east, matching the existing `provinces.json` array order.

**Fix:**
Do NOT sort the provinces array when rendering dropdowns. Use the order as it appears in `provinces.json` — it already follows the correct geographic sequence:

```
Aceh → Sumatera Utara → Sumatera Barat → Riau → Jambi → Sumatera Selatan
→ Bengkulu → Lampung → Kep. Bangka Belitung → Kepulauan Riau
→ DKI Jakarta → Jawa Barat → Jawa Tengah → DI Yogyakarta → Jawa Timur → Banten
→ Bali → NTB → NTT
→ Kalimantan Barat → Kalimantan Tengah → Kalimantan Selatan → Kalimantan Timur → Kalimantan Utara
→ Sulawesi Utara → Sulawesi Tengah → Sulawesi Selatan → Sulawesi Tenggara → Gorontalo → Sulawesi Barat
→ Maluku → Maluku Utara
→ Papua → Papua Barat → Papua Selatan → Papua Tengah → Papua Pegunungan → Papua Barat Daya
```

Find every `<select>` or dropdown that renders provinces. Remove any `.sort()` call on the provinces array before rendering. Use `provinces` directly from context — the order is preserved as loaded from JSON.

Apply to: Province A selector, Province B selector, Bandingkan ProvinceSelector, any other province dropdown.

**Verification:** Open any province dropdown. First option is Aceh, last is Papua Barat Daya. No alphabetical sorting.

---

### FIX-33 — Province map click stays on Cek & Bandingkan tab

**Problem:** Clicking a province on the map while on "Cek & Bandingkan" tab automatically switches to "Profil Provinsi" tab. Should stay on current tab and only update the province selection.

**Root cause:** The map click handler in `DashboardPanel` calls both `setSelectedProvinceId(id)` AND `setActiveTab('province')`. The tab switch should only happen when the user explicitly clicks "Profil Provinsi" tab or triggers it from another action — not automatically on every map click.

**Fix:**
In `DashboardPanel.jsx` (or wherever `onProvinceClick` is defined), change the map click handler:

```js
// BEFORE — always switches to province tab
const handleProvinceClick = (geoId) => {
  setSelectedProvinceId(geoId);
  setActiveTab('province'); // ← this is the problem
};

// AFTER — stays on current tab, only updates province
const handleProvinceClick = (geoId) => {
  setSelectedProvinceId(geoId);
  // Do NOT change activeTab here
  // Tab switch only happens when user explicitly clicks Profil Provinsi tab
};
```

**Exception:** If user is on "Profil Provinsi" tab when they click the map, the province card should update. This already works because `ProvinceTab` reads `selectedProvinceId` — no tab switch needed, it just re-renders with the new province.

**Verification:**
- On Cek & Bandingkan: click Jawa Barat on map → stays on Cek & Bandingkan, Province A updates to Jawa Barat
- On Profil Provinsi: click Jawa Barat on map → stays on Profil Provinsi, card updates to Jawa Barat
- On Gap Index: click a province → stays on Gap Index (or switches to Profil Provinsi — acceptable)

---

### FIX-34 — Profil Provinsi: grid dividers for Data Ekonomi

**Problem:** Metrics in the Data Ekonomi card have no visual separation. "85,05 (Sangat Tinggi)" runs too large and overwrites its grid cell.

**Fix Part A — Add dividers:**
In `MetricGrid.jsx`, wrap the 2-column grid with dividers between each cell:

```jsx
<div className="divide-y divide-neutral-100">
  {/* Row 1 */}
  <div className="grid grid-cols-2 divide-x divide-neutral-100">
    <MetricRow metric={ump} className="p-4" />
    <MetricRow metric={khl} className="p-4" />
  </div>
  {/* Row 2 */}
  <div className="grid grid-cols-2 divide-x divide-neutral-100">
    <MetricRow metric={rata_rata_upah} className="p-4" />
    <MetricRow metric={ipm} className="p-4" />
  </div>
  {/* Row 3 */}
  <div className="grid grid-cols-2 divide-x divide-neutral-100">
    <MetricRow metric={tpt} className="p-4" />
    <MetricRow metric={tingkat_kemiskinan} className="p-4" />
  </div>
</div>
```

Tailwind `divide-y` and `divide-x` add 1px neutral-100 borders between rows and columns automatically.

**Fix Part B — Fix IPM value overflow:**
The IPM value "85,05 (Sangat Tinggi)" is too long for the value display. Split it into value + badge:

```jsx
// In MetricRow, special handling for IPM
if (metric.key === 'ipm') {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-neutral-500">{metric.label}</span>
      <span className="text-2xl font-bold font-mono text-neutral-900">{metric.value}</span>
      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-brand-muted text-brand-primary w-fit">
        {ipmCategory}
      </span>
      <span className="text-xs text-neutral-400">{metric.citation}</span>
    </div>
  );
}
```

This shows the number on its own line, then the category label as a small pill badge below it.

**Verification:** Data Ekonomi card has visible horizontal lines between rows and vertical line between columns. IPM shows as number + pill badge, not "85,05 (Sangat Tinggi)" as one long string.

---

### FIX-35 — Gap Index: alignment, disclaimer, remove "Lihat semua" button

**Problem:**
- Right column wider than left column
- No "lihat semua" button needed — remove it
- Missing disclaimer for provinces with null rata_rata_upah
- Bar representation unclear

**Fix Part A — Equal column widths:**
In `GapIndexTab.jsx`, ensure both columns use identical Tailwind classes:

```jsx
<div className="grid grid-cols-2 gap-6">
  <div className="flex flex-col gap-2"> {/* left */}
  <div className="flex flex-col gap-2"> {/* right — identical */}
```

Do not apply different `max-w`, `w-`, or `flex` classes to either column. Both must be `col-span-1` in a `grid-cols-2` grid.

**Fix Part B — Remove "Lihat semua provinsi" button:**
Delete the button from both columns. The two-column view (top 5 / bottom 5) is the complete view. No modal needed.

**Fix Part C — Add disclaimer below both columns:**
```jsx
<p className="text-xs text-neutral-400 mt-2 col-span-2">
  * Hanya menampilkan provinsi dengan data rata-rata upah tersedia.
  {nullCount > 0 && ` ${nullCount} provinsi belum ditampilkan karena data belum tersedia.`}
</p>
```

**Fix Part D — Bar level representation label:**
Add a legend below the section headers explaining what the bar means:

```jsx
// Below "Pasar kerja paling kompetitif" header
<div className="flex items-center gap-4 text-xs text-neutral-400 mb-2">
  <div className="flex items-center gap-1.5">
    <div className="w-8 h-2.5 bg-neutral-300 rounded-full" />
    <span>UMP (batas minimum)</span>
  </div>
  <div className="flex items-center gap-1.5">
    <div className="w-8 h-2.5 bg-brand-primary rounded-full" />
    <span>Selisih di atas UMP</span>
  </div>
</div>
```

Show this legend once, below the column headers, spanning both columns.

**Verification:** Both columns equal width. No "Lihat semua" button. Disclaimer shows below with null count. Legend explains bar colors. GapBars align consistently between columns.

---

## Additions to Summary Checklist

| # | Fix | Status | Priority |
|---|---|---|---|
| FIX-32 | Province dropdown geographic order | 🟡 Quick | — |
| FIX-33 | Map click stays on current tab | 🔴 High | — |
| FIX-34 | Profil Provinsi grid dividers + IPM badge | 🟠 UX | — |
| FIX-35 | Gap Index alignment + disclaimer + legend | 🟠 UX | — |
| FIX-36 | Comparison bar design | ⏳ Pending decision | — |


---

## Priority 12 — ResultCard Bar Design

---

### FIX-36 — ResultCard: Three-marker spectrum bar (Gaji vs KHL vs UMP)

**Problem:** Current bar shows a single blue fill representing "X.XXx UMP" — unclear what the full track represents or where the user stands relative to KHL and UMP simultaneously.

**Correct concept:**
One horizontal track. Three labeled markers positioned proportionally — KHL, UMP, and Gaji kamu. User immediately sees where their income sits relative to both the cost of living (KHL) and the legal minimum wage (UMP).

**Visual structure:**
```
Rendah                                              Tinggi
|--------------------------------------------------|
         ▲              ▲              ▲
        KHL            UMP         Gaji kamu
     Rp 5.898K      Rp 5.729K    Rp 6.500K
```

**Marker color logic:**
- Gaji kamu marker:
  - gaji < KHL → red (`tier-berat`)
  - KHL ≤ gaji < UMP → orange (`tier-paspasan`)
  - gaji ≥ UMP → blue (`brand-primary`)
- KHL marker: always `neutral-400`
- UMP marker: always `neutral-500`

**Implementation:**

```jsx
function SalarySpectrumBar({ gaji, ump, khl }) {
  // Define the scale: 0 = 0, 100% = max(gaji, ump, khl) * 1.2
  const maxValue = Math.max(gaji, ump, khl) * 1.2;
  const toPercent = (val) => Math.min((val / maxValue) * 100, 100);

  const khlPct   = toPercent(khl);
  const umpPct   = toPercent(ump);
  const gajiPct  = toPercent(gaji);

  const gajiColor =
    gaji < khl ? '#dc2626' :      // tier-berat
    gaji < ump ? '#ea580c' :      // tier-paspasan
    '#1d4ed8';                    // brand-primary

  return (
    <div className="flex flex-col gap-3">
      <span className="text-xs text-neutral-500">
        Posisi gajimu vs UMP & KHL
      </span>

      {/* Track */}
      <div className="relative h-2 bg-neutral-100 rounded-full mx-2">

        {/* KHL marker — vertical line */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-neutral-300 rounded-full"
          style={{ left: `${khlPct}%` }}
        />

        {/* UMP marker — vertical line */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-neutral-500 rounded-full"
          style={{ left: `${umpPct}%` }}
        />

        {/* Gaji marker — diamond/circle */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm -ml-1.5"
          style={{ left: `${gajiPct}%`, backgroundColor: gajiColor }}
        />
      </div>

      {/* Labels row */}
      <div className="relative h-8 mx-2">

        {/* KHL label */}
        <div
          className="absolute flex flex-col items-center -translate-x-1/2"
          style={{ left: `${khlPct}%` }}
        >
          <span className="text-xs text-neutral-400 whitespace-nowrap">KHL</span>
          <span className="text-xs text-neutral-400 font-mono whitespace-nowrap">
            {formatRupiahShort(khl)}
          </span>
        </div>

        {/* UMP label */}
        <div
          className="absolute flex flex-col items-center -translate-x-1/2"
          style={{ left: `${umpPct}%` }}
        >
          <span className="text-xs text-neutral-500 whitespace-nowrap">UMP</span>
          <span className="text-xs text-neutral-500 font-mono whitespace-nowrap">
            {formatRupiahShort(ump)}
          </span>
        </div>

        {/* Gaji label — always on top, colored */}
        <div
          className="absolute flex flex-col items-center -translate-x-1/2"
          style={{ left: `${gajiPct}%` }}
        >
          <span className="text-xs font-semibold whitespace-nowrap" style={{ color: gajiColor }}>
            Gajimu
          </span>
          <span className="text-xs font-mono font-semibold whitespace-nowrap" style={{ color: gajiColor }}>
            {formatRupiahShort(gaji)}
          </span>
        </div>
      </div>
    </div>
  );
}
```

**Helper — formatRupiahShort:**
Formats large numbers as abbreviated Rupiah for compact display:
```js
function formatRupiahShort(value) {
  if (value >= 1_000_000) return `Rp ${(value / 1_000_000).toFixed(1)}jt`;
  if (value >= 1_000)     return `Rp ${(value / 1_000).toFixed(0)}rb`;
  return `Rp ${value}`;
}
// Examples: 5729876 → "Rp 5.7jt", 500000 → "Rp 500rb"
```

**Replace** the existing `SalarySpectrumBar` or `ComparisonBar` in `ResultCard.jsx` with this component. Remove the old "X.XXx UMP" ratio display — the bar now communicates this visually.

**Edge cases:**
- If gaji is much higher than UMP and KHL: gaji marker sits far right, KHL and UMP markers cluster left — still readable
- If gaji is much lower than KHL: gaji marker sits far left, colored red
- If KHL and UMP are very close (like DKI Jakarta where KHL > UMP): both markers appear near each other — labels may overlap. Handle by offsetting the label vertically if markers are within 5% of each other:
  ```js
  const khlUmpTooClose = Math.abs(khlPct - umpPct) < 5;
  // If too close: stagger KHL label slightly lower
  ```

**Verification:**
- DKI Jakarta (gaji 6.5jt, UMP 5.7jt, KHL 5.9jt): gaji marker right of both, blue — KHL and UMP close together on left
- Jawa Tengah (gaji 6.5jt, UMP 2.3jt, KHL 3.5jt): gaji far right blue, UMP far left, KHL between
- Defisit case (gaji 2jt, DKI): gaji marker far left red, UMP and KHL far right

---

## Updated Summary Checklist — FIX-36

| # | Fix | Status | Priority |
|---|---|---|---|
| FIX-36 | ResultCard three-marker spectrum bar | 🔴 High | FIX-23 |


---

## Priority 13 — Spectrum Bar Fixes

---

### FIX-37 — Spectrum bar: remove old bar + fix label overlap

**Problem 1:** Old "Perbandingan gaji vs UMP" single blue bar still renders below the new spectrum bar. Both showing simultaneously.

**Problem 2:** When KHL and UMP values are close together (e.g. DKI Jakarta: KHL 5.9jt vs UMP 5.7jt), their labels and Rupiah values collide and overlap.

---

**Fix Part A — Remove old bar:**

In `ResultCard.jsx`, find and delete the old `ComparisonBar` or single blue bar section entirely. The new `SalarySpectrumBar` replaces it completely. There should be no "Perbandingan gaji vs UMP" bar or "X.XXx UMP" text remaining in the card.

---

**Fix Part B — Label stagger when markers are close:**

When two markers are within 8% of each other on the track, offset one label vertically to prevent collision.

```jsx
// In SalarySpectrumBar, compute stagger before rendering labels
const khlUmpDiff = Math.abs(khlPct - umpPct);
const tooClose = khlUmpDiff < 8;

// KHL label — stagger DOWN if too close to UMP
const khlLabelOffset = tooClose ? 'mt-5' : 'mt-0';

// UMP label — stays at normal position
// Gaji label — always at normal position (it's the focal point)
```

Updated label section:

```jsx
{/* Labels row — taller to accommodate stagger */}
<div className="relative h-12 mx-2">

  {/* KHL label — staggered down if too close to UMP */}
  <div
    className={`absolute flex flex-col items-center -translate-x-1/2 ${tooClose ? 'top-4' : 'top-0'}`}
    style={{ left: `${khlPct}%` }}
  >
    <span className="text-xs text-neutral-400 whitespace-nowrap">KHL</span>
    <span className="text-xs text-neutral-400 font-mono whitespace-nowrap">
      {formatRupiahShort(khl)}
    </span>
  </div>

  {/* UMP label — always top */}
  <div
    className="absolute top-0 flex flex-col items-center -translate-x-1/2"
    style={{ left: `${umpPct}%` }}
  >
    <span className="text-xs text-neutral-500 whitespace-nowrap">UMP</span>
    <span className="text-xs text-neutral-500 font-mono whitespace-nowrap">
      {formatRupiahShort(ump)}
    </span>
  </div>

  {/* Gaji label — colored, always top */}
  <div
    className="absolute top-0 flex flex-col items-center -translate-x-1/2"
    style={{ left: `${gajiPct}%` }}
  >
    <span className="text-xs font-semibold whitespace-nowrap" style={{ color: gajiColor }}>
      Gajimu
    </span>
    <span className="text-xs font-mono font-semibold whitespace-nowrap" style={{ color: gajiColor }}>
      {formatRupiahShort(gaji)}
    </span>
  </div>

</div>
```

Also increase label row height from `h-8` to `h-12` to give room for the stagger.

---

**Verification:**
- Lampung (KHL 3.3jt, UMP 3.0jt — close): KHL label drops down, UMP label stays up. No collision.
- DKI Jakarta (KHL 5.9jt, UMP 5.7jt — very close): same stagger, no overlap.
- Jawa Tengah (KHL 3.5jt, UMP 2.3jt — far apart): no stagger, both at normal height.
- Old blue bar is completely gone from both cards.

---

## Additions to Summary Checklist

| # | Fix | Status | Priority |
|---|---|---|---|
| FIX-37 | Spectrum bar: remove old bar + label stagger | 🔴 High | FIX-36 |


---

## Priority 14 — Spectrum Bar Label Collision Final Fix

---

### FIX-38 — Spectrum bar: combine UMP+KHL labels when too close

**Problem:** Vertical stagger from FIX-37 is not enough. When UMP and KHL markers are within ~15% of each other, their labels still collide horizontally regardless of vertical offset. Affects DKI Jakarta (UMP 5.7jt vs KHL 5.9jt) and any province where UMP and KHL are similar values.

**Fix: Merge into one combined label when too close.**

Increase threshold from 8% to 15%. When within threshold, render a single combined label centered between the two marker positions instead of two separate labels.

```jsx
const khlUmpDiff = Math.abs(khlPct - umpPct);
const mergeLabels = khlUmpDiff < 15;

// Center point between the two markers
const midPct = (khlPct + umpPct) / 2;
```

Replace the separate KHL and UMP label blocks with:

```jsx
{mergeLabels ? (
  /* Combined label — centered between both markers */
  <div
    className="absolute top-0 flex flex-col items-center -translate-x-1/2"
    style={{ left: `${midPct}%` }}
  >
    <span className="text-xs text-neutral-500 whitespace-nowrap font-medium">
      UMP / KHL
    </span>
    <span className="text-xs text-neutral-400 font-mono whitespace-nowrap">
      {formatRupiahShort(ump)} / {formatRupiahShort(khl)}
    </span>
  </div>
) : (
  /* Separate labels — far enough apart */
  <>
    <div
      className="absolute top-0 flex flex-col items-center -translate-x-1/2"
      style={{ left: `${khlPct}%` }}
    >
      <span className="text-xs text-neutral-400 whitespace-nowrap">KHL</span>
      <span className="text-xs text-neutral-400 font-mono whitespace-nowrap">
        {formatRupiahShort(khl)}
      </span>
    </div>
    <div
      className="absolute top-0 flex flex-col items-center -translate-x-1/2"
      style={{ left: `${umpPct}%` }}
    >
      <span className="text-xs text-neutral-500 whitespace-nowrap">UMP</span>
      <span className="text-xs text-neutral-500 font-mono whitespace-nowrap">
        {formatRupiahShort(ump)}
      </span>
    </div>
  </>
)}

{/* Gaji label — always separate, always colored */}
<div
  className="absolute top-0 flex flex-col items-center -translate-x-1/2"
  style={{ left: `${gajiPct}%` }}
>
  <span className="text-xs font-semibold whitespace-nowrap" style={{ color: gajiColor }}>
    Gajimu
  </span>
  <span className="text-xs font-mono font-semibold whitespace-nowrap" style={{ color: gajiColor }}>
    {formatRupiahShort(gaji)}
  </span>
</div>
```

Also remove the `h-12` label row height back to `h-10` — no more vertical stagger needed, just horizontal merge.

**Edge case — Gaji also close to merged UMP/KHL block:**
If `gajiPct` is also within 10% of `midPct`, offset the Gaji label upward slightly:
```jsx
const gajiNearMid = Math.abs(gajiPct - midPct) < 10;
// If too close: add top-0 to gaji, add top-6 to combined label
// Or vice versa depending on which is left
```

**Verification:**
- DKI Jakarta: shows "UMP / KHL" + "5.7jt / 5.9jt" as one label. Gaji label separate to the right. No collision.
- NTB: UMP 2.7jt and KHL 3.4jt — ~15% apart, check if merge triggers. If yes: combined label. If no (just outside threshold): separate labels with enough space.
- Lampung: UMP 3.0jt and KHL 3.3jt — should merge.
- Jawa Tengah: UMP 2.3jt and KHL 3.5jt — far enough apart, separate labels.
- No province should show overlapping text under any circumstance.

---

## Additions to Summary Checklist

| # | Fix | Status | Priority |
|---|---|---|---|
| FIX-38 | Spectrum bar: merge UMP+KHL label when close | 🔴 High | FIX-37 |


---

## Priority 15 — Bar Redesign + Layout Height

---

### FIX-39 — Replace SalarySpectrumBar with two simple comparison bars

**Problem:** Floating marker/spectrum bar causes persistent label collisions. Replace entirely with two straightforward bars matching the original app's approach.

**Remove:** `SalarySpectrumBar.jsx` entirely — delete the file and all imports.

**Create:** `SalaryComparisonBars.jsx` — two bars, no absolute positioning, no floating labels.

```jsx
function SalaryComparisonBars({ gaji, ump, khl, tanggungan }) {
  const multipliers = [1.0, 1.4, 1.75, 2.1, 2.5, 2.5];
  const pengeluaran = khl * multipliers[Math.min(tanggungan, 5)];

  const umpPct   = Math.min((gaji / ump) * 100, 100);
  const umpRatio = (gaji / ump).toFixed(2);
  const umpAbove = gaji >= ump;

  const khlPct   = Math.min((gaji / pengeluaran) * 100, 100);
  const khlRatio = Math.round((gaji / pengeluaran) * 100);
  const khlAbove = gaji >= pengeluaran;

  return (
    <div className="flex flex-col gap-3">

      {/* Bar 1 — Gaji vs UMP */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-neutral-500">Perbandingan gaji vs UMP</span>
          <span className={`text-xs font-bold ${umpAbove ? 'text-tier-bagus' : 'text-tier-berat'}`}>
            {umpRatio}x UMP
          </span>
        </div>
        <div className="h-2.5 bg-neutral-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${umpAbove ? 'bg-tier-bagus' : 'bg-tier-berat'}`}
            style={{ width: `${umpPct}%` }}
          />
        </div>
        <p className="text-xs text-neutral-400 mt-1">
          Standar UMP: Rp {formatRupiah(ump)}
        </p>
      </div>

      {/* Bar 2 — Gaji vs KHL (total pengeluaran) */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-neutral-500">Estimasi hidup cukup</span>
          <span className={`text-xs font-bold ${khlAbove ? 'text-tier-bagus' : 'text-tier-berat'}`}>
            {khlRatio}% terpenuhi
          </span>
        </div>
        <div className="h-2.5 bg-neutral-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${khlAbove ? 'bg-tier-bagus' : 'bg-tier-berat'}`}
            style={{ width: `${khlPct}%` }}
          />
        </div>
        <p className="text-xs text-neutral-400 mt-1">
          KHL per kapita: Rp {formatRupiah(khl)}
        </p>
      </div>

    </div>
  );
}
```

**In ResultCard.jsx:**
- Replace `<SalarySpectrumBar ... />` with `<SalaryComparisonBars gaji={gaji} ump={ump} khl={khl} tanggungan={tanggungan} />`
- Remove all imports of `SalarySpectrumBar`
- Delete `SalarySpectrumBar.jsx`

**Verification:**
- Two bars visible in each ResultCard
- Bar 1: green when gaji ≥ UMP, red when below. Ratio label on right.
- Bar 2: green when gaji covers total pengeluaran, red when below. Percentage on right.
- No overlapping text. No floating labels. No absolute positioning.
- Lampung with surplus: both bars mostly full, green
- DKI Jakarta with deficit: bar 2 partially filled, red

---

### FIX-40 — Reduce header/footer height, move nav links to header

**Problem:** Header and footer take too much vertical space. Combined with card content, the panel requires scrolling even on standard desktop viewports (1080p).

**Fix Part A — Move footer links to header:**

Current header: logo + app name only.
New header: logo + app name on left, nav links on right.

```jsx
// Header.jsx
<header className="flex items-center justify-between px-6 h-12 border-b border-neutral-200 bg-white flex-shrink-0">
  {/* Left: logo + name */}
  <div className="flex items-center gap-2">
    <img src="/logo.svg" className="w-6 h-6" />
    <span className="text-sm font-bold text-neutral-900">Kalkulator Gaji</span>
  </div>

  {/* Right: nav links */}
  <nav className="flex items-center gap-5">
    <a href="#faq" className="text-xs text-neutral-500 hover:text-neutral-800 transition-colors">
      FAQ
    </a>
    <a href="#metodologi" className="text-xs text-neutral-500 hover:text-neutral-800 transition-colors">
      Metodologi
    </a>
    <a href="#sumber-data" className="text-xs text-neutral-500 hover:text-neutral-800 transition-colors">
      Sumber Data
    </a>
  </nav>
</header>
```

Header height: `h-12` (48px) — down from current, compact.

**Fix Part B — Footer becomes copyright only:**

```jsx
// Footer.jsx
<footer className="h-8 flex items-center justify-center border-t border-neutral-100 bg-white flex-shrink-0">
  <p className="text-xs text-neutral-400">
    Kalkulator Gaji — Data ekonomi provinsi Indonesia
  </p>
</footer>
```

Footer height: `h-8` (32px) — single line, copyright only.

**Fix Part C — Verify total layout height:**
With these changes, vertical space breakdown on 1080p:
- Header: 48px
- Tab bar: ~44px
- Panel content: ~988px available
- Footer: 32px
- Total: 1080px ✓

This should eliminate the need to scroll for the ResultCard content on standard desktop.

**Verification:**
- Header shows logo + name on left, FAQ/Metodologi/Sumber Data links on right
- Footer shows only copyright text, single line
- On 1080p desktop: both ResultCards fully visible without scrolling
- On 768px tablet: may still require scroll — acceptable
- FAQ, Metodologi, Sumber Data links still functional from header

---

## Additions to Summary Checklist

| # | Fix | Status | Priority |
|---|---|---|---|
| FIX-39 | Two simple comparison bars (replaces spectrum bar) | 🔴 High | — |
| FIX-40 | Header nav + copyright footer | 🔴 High | — |


---

*End of 21-BUGFIX-AND-UPDATES.md*
