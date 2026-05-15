# 03-COMPONENT-MAP.md
# Component Map — Kalkulator Gaji (Rewrite)

---

## 1. Overview

This file defines the full React component tree, each component's responsibility, data flow, and panel state management. Read this alongside `01-PRD.md` and `02-DATA-SPEC.md`.

**Golden rules for component design:**
- Every component does one thing well. If a component is doing two unrelated things, split it.
- No component fetches or transforms data. All data transformation happens in hooks or utility functions. Components only render.
- No hardcoded strings inside components. All UI copy comes from a constants file (see Section 7).
- Never duplicate logic. If two components need the same calculation, extract it to a utility function.

---

## 2. Full Component Tree

```
App
├── DataProvider                        (loads + normalizes provinces.json, computes derived fields)
├── Layout
│   ├── Header
│   └── Main
│       ├── MapPanel                    (left side — always visible, never unmounts)
│       │   ├── IndonesiaMap            (SVG map, province click handler)
│       │   ├── MapLegend               (shown in Livability Map mode only)
│       │   └── MapModeToggle           (Composite / Single Metric toggle, Livability mode only)
│       └── DashboardPanel             (right side — tab-based)
│           ├── PanelTabs              (tab bar: Hasil Gaji / Profil Provinsi / Bandingkan / Gap Index)
│           ├── SalaryTab              (tab 1)
│           │   ├── SalaryForm         (inputs: gaji, tanggungan, provinsi)
│           │   ├── SalaryResult       (shown after form submit)
│           │   │   ├── ComparisonBar  (gaji vs UMP vs rata-rata upah)
│           │   │   ├── StatusLabel    (Surplus / Cukup / Pas-pasan / Defisit)
│           │   │   └── CashflowCard   (pengeluaran estimasi + sisa per bulan)
│           │   └── ProvinceCardMini   (compact province snapshot, auto-loads on submit)
│           ├── ProvinceTab            (tab 2)
│           │   ├── ProvinceHeader     (province name + region)
│           │   ├── MetricGrid         (all 7 metrics in a grid)
│           │   │   └── MetricRow      (reusable — one metric: value + unit + source citation)
│           │   ├── IndicatorPanel     (Peluang Kerja + Kondisi Hidup)
│           │   │   ├── IndicatorBadge (reusable — tier label + color)
│           │   │   └── IndicatorCaveat (methodology caveat copy)
│           │   ├── VerdictCard        (plain Bahasa verdict sentences)
│           │   └── FitSummary         ("Cocok buat kamu?" summary lines)
│           ├── CompareTab             (tab 3)
│           │   ├── ProvinceSelector   (Province A + Province B dropdowns)
│           │   ├── ComparisonGrid     (side-by-side metric rows)
│           │   │   └── MetricRowCompare (reusable — one metric, two values, diff highlight)
│           │   └── IndicatorCompare   (side-by-side indicator badges)
│           └── GapIndexTab            (tab 4 — map stays visible, never unmounts)
│               ├── GapChart           (ranked bar chart of all 38 provinces)
│               └── GapBar             (reusable — one province bar: UMP base + gap above)
├── FAQ                                (accordion, always accessible via footer link)
│   └── FAQItem                        (reusable — question + answer pair)
└── Footer
```

---

## 3. Component Responsibilities

### App
- Initializes DataProvider
- Renders Layout
- No view switching logic — all navigation lives inside DashboardPanel tabs
- No UI of its own

---

### DataProvider
- Loads `/src/data/provinces.json` on mount
- Computes all derived fields at load time: `khl_coverage_ratio`, `upah_gap`, `upah_gap_pct`
- Runs min-max normalization across all 38 provinces for all indicator metrics
- Computes `peluang_kerja_raw` and `kondisi_hidup_raw` per province
- Buckets raw scores into tier labels
- Exposes data via React Context: `useProvinceData()`
- Handles null metric cases per rules in `02-DATA-SPEC.md` Section 7
- Does NOT render any UI

**Context shape exposed by `useProvinceData()`:**
```js
{
  provinces: Province[],          // full enriched array
  getProvince: (id) => Province,  // lookup by province id
  isLoading: boolean,
  error: string | null
}
```

---

### Layout
- Two-column layout: MapPanel (left) + DashboardPanel (right)
- Left column: fixed width, full height
- Right column: fills remaining space, scrollable
- Responsive: on narrow viewports, stack vertically (map on top, dashboard below)
- No data logic

---

### MapPanel
- Contains IndonesiaMap, MapLegend, MapModeToggle
- Manages map display mode state: `"default"` | `"livability"`
- In `"default"` mode: provinces show neutral fill, selected province highlighted
- In `"livability"` mode: provinces colored by indicator tier or single metric value
- Passes `onProvinceClick` handler down to IndonesiaMap

---

### IndonesiaMap
- Renders the existing SVG map (preserve existing file, do not rebuild)
- Receives: `selectedProvinceId`, `colorMap` (province id → color, used in livability mode), `onProvinceClick`
- On province click: calls `onProvinceClick(provinceId)`
- Applies fill color per province from `colorMap` if provided; defaults to theme neutral fill
- Does NOT manage which province is selected — receives it as prop

---

### MapLegend
- Shown only in livability map mode
- Renders tier color legend (Bagus / Lumayan / Pas-pasan / Berat) OR single metric scale
- Switches legend content based on current map mode (composite vs single metric)

---

### MapModeToggle
- Two controls:
  1. Toggle between "Composite Indicator" and "Single Metric" views
  2. If composite: toggle between "Peluang Kerja" and "Kondisi Hidup"
  3. If single metric: dropdown to select which metric to color map by
- Passes selected mode up to MapPanel via callback

---

### DashboardPanel
- Renders PanelTabs + the active tab content
- Manages active tab state: `"salary"` | `"province"` | `"compare"`
- Manages selected province state: `selectedProvinceId`
- When IndonesiaMap fires `onProvinceClick`: updates `selectedProvinceId` AND switches active tab to `"province"`
- When SalaryForm submits: updates `selectedProvinceId` to user's selected province AND switches active tab to `"salary"`
- Passes `selectedProvinceId` and `onProvinceChange` down to relevant children

---

### PanelTabs
- Renders three tab buttons: "Hasil Gaji" / "Profil Provinsi" / "Bandingkan"
- Receives: `activeTab`, `onTabChange`
- No data logic

---

### SalaryTab
- Contains SalaryForm and (conditionally) SalaryResult + ProvinceCardMini
- Manages form state: `gaji`, `tanggungan`, `provinsiId`
- On submit: runs salary calculation (see `02-DATA-SPEC.md` Section 6), stores result in local state
- SalaryResult and ProvinceCardMini only render after a successful submit
- ProvinceCardMini receives the selected province id from form state

---

### SalaryForm
- Inputs: gaji (number, IDR — formatted as Rp X.XXX.XXX as user types), tanggungan (TanggunganSelector radio cards), provinsi (select, all 38 provinces)
- Province select syncs with `selectedProvinceId` from DashboardPanel — if user clicked map before opening this tab, province is pre-filled
- On submit: validates inputs, calls parent callback with `{ gaji, tanggungan, provinsiId }`
- Shows validation errors inline if inputs are missing or invalid

### TanggunganSelector *(new component)*
- Replaces the tanggungan dropdown entirely
- Renders 6 radio card options in a 2×3 or 3×2 grid
- Each card: icon + label + short description
- Options:
  - 🧍 Tidak ada (saya sendiri)
  - 👫 1 orang
  - 👨‍👩‍👦 2 orang
  - 👨‍👩‍👦‍👦 3 orang
  - 👨‍👩‍👧‍👦 4 orang
  - 👨‍👩‍👧‍👦+ Lebih dari 4 orang
- Selected card: highlighted with brand.primary border + background
- Props: `{ value, onChange }`

---

### SalaryResult
- Receives: `{ gaji, tanggungan, provinsiId, calculatedResult }`
- Renders: ComparisonBar, StatusLabel, CashflowCard
- No calculation logic — receives pre-calculated result object

---

### ComparisonBar
- Horizontal bar visualization: three bars (Gaji kamu / UMP / Rata-rata upah)
- Labels: "Gaji kamu", "UMP (batas minimum)", "Rata-rata pekerja"
- If `rata_rata_upah` is null for province: hide that bar, show note
- If `ump` is null: hide that bar, show note

---

### StatusLabel
- Receives: `status` (`"Surplus"` | `"Cukup"` | `"Pas-pasan"` | `"Defisit"`)
- Renders styled label badge with appropriate color
- No logic

---

### CashflowCard
- Receives: `{ pengeluaran, cashflow, khlNull }`
- If `khlNull` is true: renders "Data KHL tidak tersedia untuk provinsi ini." — no numbers
- Otherwise: renders pengeluaran estimate + cashflow + KHL tooltip
- KHL tooltip text: "Mencakup kebutuhan pangan, sandang, perumahan, dan transportasi dasar."
- Placeholder section at bottom: "Rincian pengeluaran — segera hadir" (styled as coming soon, not a broken feature)

---

### ProvinceCardMini
- Compact version of ProvinceTab content
- Shows: province name, IPM category, UMP, KHL, both indicator badges
- "Lihat profil lengkap →" link that switches DashboardPanel to ProvinceTab
- Receives: `provinceId`

---

### ProvinceTab
- Full province dashboard — two-column layout on desktop, single column on mobile
- Receives: `provinceId` from DashboardPanel
- If no province selected: renders empty state "Klik provinsi di peta untuk melihat profilnya."
- Desktop layout: ProvinceHeader (full width) → ProvinceColumns (two-column)
  - Left column: MetricGrid (6 metrics in 2×3 grid, 3 per row)
  - Right column: IndicatorPanel → VerdictCard → FitSummary
- Mobile layout: ProvinceHeader → MetricGrid → IndicatorPanel → VerdictCard → FitSummary (stacked)

---

### ProvinceHeader
- Province name (large) + region label (small)
- No data logic

---

### MetricGrid
- Renders 7 MetricRow components, one per metric
- Receives: full province metrics object
- Handles null metrics: passes `null` to MetricRow, which handles display

---

### MetricRow *(reusable)*
- Renders one metric: label / value + unit / source citation
- Receives: `{ label, value, unit, sourceCitation, nullMessage }`
- If `value` is null: renders `nullMessage` ("Data tidak tersedia") instead of value
- Source citation format: `[Sumber: X, Tahun Y]` — always visible, never hidden
- Special case for PDRB: renders year caveat below source citation

---

### IndicatorPanel
- Renders two IndicatorBadge components side by side
- Receives: `{ peluangKerja: { tier, raw }, kondisiHidup: { tier, raw } }`
- Renders IndicatorCaveat below both badges

---

### IndicatorBadge *(reusable)*
- Receives: `{ label, tier }` where tier is `"Bagus"` | `"Lumayan"` | `"Pas-pasan"` | `"Berat"` | `null`
- Renders: indicator name + colored tier label
- If tier is null: renders "Data tidak tersedia"
- Color map: Bagus → green, Lumayan → yellow, Pas-pasan → orange, Berat → red

---

### IndicatorCaveat
- Static text component — no props needed
- Renders: "Indikator ini dibuat untuk gambaran umum, bukan analisis kebijakan. Lihat metodologi lengkap di FAQ."
- Always rendered below IndicatorPanel — never conditional

---

### VerdictCard
- Receives: `{ peluangKerjaTier, kondisiHidupTier, provinceData }`
- Renders one sentence per indicator as plain Bahasa verdict
- Verdict copy is generated from tier + province-specific data points (see constants file for verdict templates)
- If both tiers are null: renders "Data tidak cukup untuk menampilkan gambaran umum."

---

### FitSummary
- Receives: `{ peluangKerjaTier, kondisiHidupTier }`
- Renders "Cocok buat kamu?" section with 1–2 summary lines
- Copy is template-based, driven by tier combination
- If tiers are null: hide section entirely

---

### CompareTab
- Renders page header ("Bagaimana jika merantau?") + ProvinceSelector + optional SalaryInputMini + (conditionally) ComparisonGrid + IndicatorCompare
- Manages: `provinceAId`, `provinceBId`, `gaji`, `tanggungan` state
- On initial load: if `selectedProvinceId` is set in DashboardPanel, pre-fill as Province A
- ComparisonGrid and IndicatorCompare only render when both provinces are selected
- SalaryInputMini: optional gaji + tanggungan input — if filled, adds cashflow comparison row to ComparisonGrid

### SalaryInputMini *(new component)*
- Compact version of salary input for use inside CompareTab
- Inputs: gaji (number), tanggungan (simple select — not radio cards, space is limited)
- Optional — comparison works without it
- Label: "Masukkan gajimu untuk melihat perbandingan cashflow (opsional)"

---

### ProvinceSelector
- Two dropdowns: Province A, Province B
- Both show all 38 provinces
- Prevents selecting same province for both A and B
- Receives: `onProvinceAChange`, `onProvinceBChange`, current values

---

### ComparisonGrid
- Receives: `{ provinceA: Province, provinceB: Province }`
- Renders 7 MetricRowCompare components, one per metric
- Also renders derived fields: upah gap, KHL coverage ratio

---

### MetricRowCompare *(reusable)*
- Receives: `{ label, valueA, valueB, unit, higherIsBetter }`
- Renders metric label + two values side by side
- Highlights the better value in green; other in neutral
- If `higherIsBetter` is false (TPT, tingkat_kemiskinan): invert — lower value gets green
- If either value is null: renders "Data tidak tersedia" for that cell, no highlight

---

### IndicatorCompare
- Receives: `{ provinceA, provinceB }`
- Renders IndicatorBadge for Peluang Kerja and Kondisi Hidup for each province
- Side-by-side layout mirroring ComparisonGrid

---

### GapIndexTab
- Fourth tab in DashboardPanel — Layout and map never unmount when this tab is active
- Header: "UMR vs Kenyataan" title + explanation copy, rendered inside the tab panel
- No back button needed — user switches tabs normally via PanelTabs
- Renders GapChart with all 38 provinces sorted by `upah_gap_pct` descending
- On province click in GapChart: switches active tab to "province", loads that province in ProvinceTab
- Map stays visible and interactive while Gap Index tab is open

---

### GapChart
- Renders 38 GapBar components in a scrollable ranked list
- Sorted: highest upah_gap_pct first
- Excludes provinces where `upah_gap` is null or flagged as anomaly
- Shows tier label per province (from Gap Index tier rules in `02-DATA-SPEC.md` Section 4.2)
- Receives: `onProvinceClick`

---

### GapBar *(reusable)*
- Receives: `{ province, onProvinceClick }`
- Renders: province name / UMP base bar / gap bar above it / tier label
- Gap bar width proportional to `upah_gap_pct` relative to max in dataset
- Clickable: calls `onProvinceClick(province.id)`

---

### FAQ
- Renders 9 FAQItem components (one per question from `01-PRD.md` Section FAQ)
- Accordion behavior: one item open at a time
- Accessible via footer link from any view

---

### FAQItem *(reusable)*
- Receives: `{ question, answer }`
- Accordion item: click to expand/collapse
- Answer renders as plain text (no markdown parsing needed)

---

### Footer
- Static links: FAQ / Metodologi / Sumber Data
- "Sumber Data" opens a modal listing all 7 data sources with full citations
- No data logic

---

## 4. State Management Summary

| State | Owned by | Passed to |
|---|---|---|
| All province data (normalized) | DataProvider (Context) | All components via `useProvinceData()` |
| Selected province | DashboardPanel | IndonesiaMap, SalaryForm, ProvinceTab, CompareTab |
| Active tab | DashboardPanel | PanelTabs, tab content components |
| Active tab (salary/province/compare/gapindex) | DashboardPanel | PanelTabs, all tab components |
| Salary form inputs + result | SalaryTab | SalaryForm, SalaryResult, ProvinceCardMini |
| Map display mode | MapPanel | IndonesiaMap, MapLegend, MapModeToggle |
| Compare provinces A + B | CompareTab | ProvinceSelector, ComparisonGrid, IndicatorCompare |

**No global state library needed.** React Context for province data + local useState for UI state is sufficient for this app.

---

## 5. Key Interaction Flows

### User clicks province on map
```
IndonesiaMap → onProvinceClick(id)
  → DashboardPanel: setSelectedProvinceId(id), setActiveTab("province")
    → ProvinceTab renders with new provinceId
    → IndonesiaMap receives updated selectedProvinceId, highlights province
```

### User submits salary form
```
SalaryForm → onSubmit({ gaji, tanggungan, provinsiId })
  → SalaryTab: runs calculation, stores result
    → SalaryResult renders
    → ProvinceCardMini renders with provinsiId
  → DashboardPanel: setSelectedProvinceId(provinsiId), setActiveTab("salary")
    → IndonesiaMap highlights selected province
```

### User opens Gap Index
```
PanelTabs → onTabChange("gapindex")
  → DashboardPanel: setActiveTab("gapindex")
    → GapIndexTab renders inside DashboardPanel
    → Layout and map remain mounted — no unmount cost
```

### User clicks province in Gap Index
```
GapBar → onProvinceClick(id)
  → DashboardPanel: setSelectedProvinceId(id), setActiveTab("province")
    → ProvinceTab renders with that province
    → Map highlights selected province
```

### User switches to Compare tab
```
PanelTabs → onTabChange("compare")
  → DashboardPanel: setActiveTab("compare")
    → CompareTab renders, pre-fills Province A if selectedProvinceId is set
```

---

## 6. Shared / Reusable Components Checklist

These components are used in multiple places. Build them once, import everywhere.

| Component | Used in |
|---|---|
| `MetricRow` | MetricGrid, ProvinceCardMini |
| `MetricRowCompare` | ComparisonGrid |
| `IndicatorBadge` | IndicatorPanel, IndicatorCompare, ProvinceCardMini |
| `IndicatorCaveat` | IndicatorPanel, IndicatorCompare |
| `StatusLabel` | SalaryResult |
| `GapBar` | GapChart |
| `FAQItem` | FAQ |

---

## 7. Constants File

All UI copy strings, verdict templates, and fit summary templates must live in:
```
/src/constants/copy.js
```

Do not hardcode copy inside components. Import from this file.

**Must include:**
- Tab labels
- Empty state messages
- Null data messages ("Data tidak tersedia", "Data tidak cukup untuk menampilkan gambaran umum.", etc.)
- KHL tooltip text
- Methodology caveat text
- Verdict sentence templates (keyed by indicator tier)
- Fit summary templates (keyed by tier combination)
- Gap Index tier label strings
- IPM category labels
- Financial status labels

---

## 8. File Structure

```
/src
├── components
│   ├── layout
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   └── Layout.jsx
│   ├── map
│   │   ├── IndonesiaMap.jsx
│   │   ├── MapPanel.jsx
│   │   ├── MapLegend.jsx
│   │   └── MapModeToggle.jsx
│   ├── dashboard
│   │   ├── DashboardPanel.jsx
│   │   ├── PanelTabs.jsx
│   │   ├── salary
│   │   │   ├── SalaryTab.jsx
│   │   │   ├── SalaryForm.jsx
│   │   │   ├── SalaryResult.jsx
│   │   │   ├── ComparisonBar.jsx
│   │   │   ├── StatusLabel.jsx
│   │   │   ├── CashflowCard.jsx
│   │   │   └── ProvinceCardMini.jsx
│   │   ├── province
│   │   │   ├── ProvinceTab.jsx
│   │   │   ├── ProvinceHeader.jsx
│   │   │   ├── MetricGrid.jsx
│   │   │   ├── IndicatorPanel.jsx
│   │   │   ├── VerdictCard.jsx
│   │   │   └── FitSummary.jsx
│   │   └── compare
│   │       ├── CompareTab.jsx
│   │       ├── ProvinceSelector.jsx
│   │       ├── ComparisonGrid.jsx
│   │       └── IndicatorCompare.jsx
│   ├── faq
│   │   ├── FAQ.jsx
│   │   └── FAQItem.jsx
│   └── shared
│       ├── MetricRow.jsx
│       ├── MetricRowCompare.jsx
│       ├── IndicatorBadge.jsx
│       └── IndicatorCaveat.jsx
├── context
│   └── ProvinceContext.jsx            (DataProvider + useProvinceData hook)
├── data
│   └── provinces.json
├── constants
│   └── copy.js
├── utils
│   └── calculations.js               (all salary + indicator math, no UI)
└── App.jsx
```

---

*End of 03-COMPONENT-MAP.md*
