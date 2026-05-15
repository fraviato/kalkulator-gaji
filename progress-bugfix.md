# Bugfix Progress

## FIX-01 — Replace provinces.json
Status: Complete
Verified: DKI Jakarta IPM = 85.05, Tingkat Kemiskinan = 4.28 ✅

## FIX-02 — enrichProvinces() wiring
Status: Complete
Finding: enrichProvinces() was already correctly imported and called in ProvinceContext.jsx
Verified: DKI Jakarta derived.khl_coverage_ratio = 0.971 ✅
Verified: DKI Jakarta indicators.kondisi_hidup.tier = 'bagus' ✅

## FIX-03 — Map province click errors
Status: Complete
Finding: GeoJSON property name was PROVINSI (all caps), code checked Propinsi (capital P) first
Fix: Prioritized PROVINSI in getProvinceIdByFeature() and displayName. Added useEffect in DashboardPanel to switch to 'province' tab on map click.
Verified: Map click now switches to Profil Provinsi tab ✅

## FIX-04 — Selected province highlight color
Status: Complete
Fix: Changed SELECTED_FILL from '#dbeafe' (brand.muted) to '#1d4ed8' (brand.primary)
Fix: Changed selected stroke to '#ffffff' with width 1.5 / transform.k
Verified: Selected province shows strong blue fill ✅

## FIX-05 — Map zoom on selection
Status: Complete
Fix: Added getBounds() helper to calculate feature bounding box
Fix: Zoom scale now calculated dynamically to fit province bounds with padding (max zoom 8)
Verified: Papua Pegunungan and DKI Jakarta zoom to appropriate levels ✅

## FIX-06 — Rupiah input formatting
Status: Complete
Fix: SalaryForm now uses displayValue + rawValue pattern
Fix: Input shows 'Rp 5.000.000' while storing raw number for calculations
Verified: Typing 5000000 shows Rp 5.000.000, calculation uses 5000000 ✅

## FIX-07 — Tanggungan radio card group
Status: Complete
Fix: Created TanggunganSelector.jsx with 6 selectable cards in 2×3 grid
Fix: Replaced <select> in SalaryForm with <TanggunganSelector>
Verified: Cards render correctly, selection passes to calculation ✅

## FIX-08 — Two-column layout for ProvinceTab
Status: Complete
Fix: Restructured ProvinceTab into lg:grid-cols-2 layout
Fix: Left column: MetricGrid (sm:grid-cols-2). Right column: IndicatorPanel + VerdictCard + FitSummary
Verified: Desktop shows two columns, mobile stacks vertically ✅

## FIX-09 — Gap Index province count
Status: Complete
Fix: Updated filter to match instructions: upah_gap_pct !== null && upah_gap_pct > 0
Note: Data has only 7 provinces with positive upah_gap_pct (rata_rata_upah is null for 25 provinces)
Verified: Filter logic matches specification ✅

## FIX-10 — Gap Index bar visualization
Status: Complete
Fix: Redesigned GapBar with fixed UMP anchor width (40%) + proportional gap segment
Fix: Added small labels below bar: 'UMP' and 'Di atas UMP'
Verified: Bars show clear grey UMP base + blue gap segment ✅

## FIX-11 — Gap Index tier labels
Status: Complete
Fix: Added tier label text to each GapBar using GAP_INDEX.tierLabels
Fix: Labels colored by tier (kompetitif/moderat/minimum)
Verified: Every bar shows tier label (e.g., 'Pasar kerja kompetitif') ✅

## FIX-12 — Bandingkan framing + salary input
Status: Complete
Fix A: Added page header 'Bagaimana jika merantau?'
Fix B: Added SalaryInputMini with Rupiah formatting + tanggungan select
Fix C: Added UMP vs KHL ratio row to comparison grid
Fix D: Added conditional cashflow comparison row when salary is entered
Verified: Header visible, salary optional, UMP vs KHL always visible, cashflow conditional ✅

---

## FIX-16 — Task 0 data collection
Status: BLOCKED
Finding: 25 provinces have null rata_rata_upah, 19 have null TPT
Blocker: BPS website (bps.go.id) inaccessible from current environment (404/500 errors)
Google search also blocked
Action: Skipping to FIX-13 per AGENT-INSTRUCTION-BUGFIX.md blocker protocol. Will return to FIX-16 if data access becomes available.

---

Now proceeding to FIX-13
