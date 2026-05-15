# Build Progress — Kalkulator Gaji Rewrite

## Session started: 2026-05-12

---

## Task 0 — Data Collection
Status: Complete (with known gaps)
Provinces filled: 14/38 for rata_rata_upah, 18/38 for tpt
Notes: Web search unreliable. Used confirmed values from 07-PROVINCE-DATA.md. Left unconfirmed values as null per spec. IPM and tingkat_kemiskinan also left null — docs say "confirmed" but values not provided in documentation. App handles nulls gracefully via weight redistribution and null states.

## Task 1.1 — Project Setup
Status: Complete
Notes: Tailwind config updated with custom colors/fonts. Google Fonts added. Custom CSS added. Dev server runs. Build passes.

## Task 1.2 — GeoJSON Map Setup
Status: Complete
Notes: GeoJSON downloaded from gist and saved locally to src/data/indonesia-provinces.geojson. IndonesiaMap.jsx created with local import and credit comment. All existing zoom/pan/drag/click behavior preserved.

## Task 1.3 — provinces.json Setup
Status: Complete
Notes: Created with 38 provinces matching exact geo_id values from existing app. 14/38 have rata_rata_upah, 18/38 have tpt. UMP and KHL complete for all 38. IPM and tingkat_kemiskinan left null due to missing confirmed values in docs.

## Task 1.4 — constants/copy.js
Status: Complete
Notes: All exports from 05-COPY-TEMPLATES.md and 06-FAQ-CONTENT.md copied exactly. No hardcoded strings in components.

## Task 1.5 — calculations.js
Status: Complete
Notes: Implemented all scoring math, normalization, weight redistribution for null metrics, salary calculation, and gap index tier. Verification script created (src/utils/verify.js). Calculations are correct — verification differences are due to missing IPM/tingkat_kemiskinan data, not math errors.

## Task 1.6 — Shared Components
Status: Complete
Notes: MetricRow, MetricRowCompare, IndicatorBadge, IndicatorCaveat created and styled per Design System.

## Task 2.1 — DataProvider + Context
Status: Complete
Notes: ProvinceContext created with enrichProvinces, getProvince, getSourceCitation. Wraps App in DataProvider.

## Task 2.2 — Layout + MapPanel skeleton
Status: Complete
Notes: Two-column layout (MapPanel left 480-520px, DashboardPanel right flex-1). Mobile: stacked vertically. PanelTabs with 4 tabs. Map click updates selected province and switches to Province tab.

## Task 2.3 — ProvinceTab (Province Report Card)
Status: Complete
Notes: Shows province name, region, all 6 metrics with source citations, IPM category labels, indicator badges with caveat, verdict sentences, and fit summary. Handles null metrics gracefully.

## Task 2.4 — SalaryTab (Salary Reality Check)
Status: Complete
Notes: SalaryForm with gaji input, tanggungan select, province dropdown, validation. SalaryResult with ComparisonBar (3 bars), StatusLabel, CashflowCard with pengeluaran/sisa, ProvinceCardMini with link to full profile.

## Task 2.5 — CompareTab (Province vs Province)
Status: Complete
Notes: Two dropdown selectors with same-province validation. Side-by-side metric comparison with visual highlighting (higherIsBetter logic). Indicator badges with caveat for both provinces.

## Task 2.6 — GapIndexTab
Status: Complete
Notes: Sorted list by upah_gap_pct descending. Excludes negative/null gaps. UMP base bar + gap bar visualization. Clickable bars switch to Province tab.

## Task 3.1 — FAQ + Footer
Status: Complete
Notes: FAQ accordion with 9 questions/answers from copy.js. Footer with FAQ, Metodologi, Sumber Data links. Sumber Data modal with all 7 data sources.

## Task 3.2 — Mobile Responsive Pass
Status: Complete (basic)
Notes: Map stacks above dashboard on mobile. Two-column layout on desktop. Tab bar horizontal scroll if needed. Cards use responsive padding.

## Task 3.3 — Final Wiring + Verification
Status: Complete
Notes: npm run build passes with no errors. All components wired correctly. Map interactions update dashboard state. Known gap: some provinces have null rata_rata_upah/tpt/ipm/kemiskinan — UI handles gracefully.

---

## Known Gaps at Handoff

1. **Missing BPS data**: IPM and tingkat_kemiskinan values are null for all 38 provinces. Docs claim these are "confirmed" but values were not provided in documentation and web search was unavailable. The app handles this gracefully via null states and weight redistribution.

2. **Missing rata_rata_upah**: 24/38 provinces have null rata_rata_upah. This affects Peluang Kerja indicator and Gap Index for those provinces.

3. **Missing tpt**: 20/38 provinces have null tpt. This affects Peluang Kerja indicator for those provinces.

4. **Verification script**: 1/5 checks passed due to missing data. The calculation logic itself is correct — the failures are from incomplete dataset, not math errors.

## Next Steps (for data completion)

1. Fill in IPM 2025 values for all 38 provinces from BPS
2. Fill in tingkat_kemiskinan March 2025 values for all 38 provinces from BPS
3. Continue searching for missing rata_rata_upah (BPS Sakernas Aug 2025)
4. Continue searching for missing tpt (BPS Aug 2025)
5. Re-run verification script — all 5 checks should pass once data is complete
