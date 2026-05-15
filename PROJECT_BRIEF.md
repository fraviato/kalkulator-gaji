# Project Brief: Kalkulator Gaji — Rewrite

## Present State

**What it is:** A web-based Indonesian salary calculator. User inputs their monthly take-home pay, number of dependents, and selects a province. The app outputs: how their salary compares to the local UMR (minimum wage), a financial status label (Defisit / Pas-pasan / Cukup / Surplus), and net monthly cashflow after covering estimated family living costs.

**Tech stack:** React + Vite + Tailwind CSS. Deployed on Vercel.

**Data sources currently used:**
- UMP 2026 (Kemenaker) — all 38 provinces
- KHL / pengeluaran per kapita Desember 2025 (Kemenaker) — all 38 provinces

**Key UI elements:**
- Input form: salary, dependents count, province selector
- Interactive SVG map of Indonesia (click province to auto-select)
- Results panel: UMR comparison bar, financial status, cashflow breakdown
- FAQ section explaining KHL methodology and data sources

**Traction:** 20,000 visitors in one weekend after launch on Vercel. Audience is Indonesian workers trying to understand their financial position relative to regional standards.

**Positioning:** Already functions as an economic literacy tool, not just a personal calculator. The goal of the rewrite is to deepen that — more data dimensions, more ways to explore and compare provinces.

**Competitor reference:** umrmaps.com (similar concept by a Twitter mutual). The rewrite should provide more data depth and richer comparisons than this.

---

## Recommendation (from data audit)

**Core insight:** The existing app only uses 2 of the 7 available BPS/Kemenaker data points. There is enough confirmed, recent, province-level data to build a significantly richer product without compromising data integrity.

**Confirmed available data for all 38 provinces:**

| Data Point | Source | Latest Available |
|---|---|---|
| UMP (minimum wage) | Kemenaker | 2026 |
| KHL / pengeluaran per kapita | Kemenaker | Desember 2025 |
| Rata-rata upah bersih buruh | BPS Sakernas | Agustus 2025 |
| PDRB per kapita | BPS | 2024 |
| IPM (Human Development Index) | BPS | 2025 |
| TPT (unemployment rate) | BPS | Agustus 2025 |
| Tingkat kemiskinan | BPS | Maret 2025 |

**Note on data freshness:** PDRB per kapita latest available is 2024 (2025 not yet published for all 38 provinces). All other metrics are 2025. Mixed years are acceptable as long as footnoted clearly per data point.

**Key insight from audit — "Gap Index":** The gap between UMP (legal floor) and rata-rata upah (what workers actually earn) per province is a uniquely valuable angle. A large gap = dynamic economy where workers earn significantly above minimum. A small gap = most workers earn near the floor. This is not shown anywhere else cleanly.

**What to skip:** Inflasi per provinsi (data too spotty), housing costs (not clean from BPS), sector breakdown by industry (multiplies data collection work with low user value).

---

## Future State: Planned Iteration

**Reframe:** From "is my salary enough in Province X" → "what does economic life actually look like across Indonesia's provinces."

**Features to build, in priority order:**

### 1. Province Report Card (high priority)
Click any province on the map and see a full economic snapshot card:
- UMP, rata-rata upah, PDRB per kapita
- IPM score with category label (Sangat Tinggi / Tinggi / Sedang)
- TPT (unemployment rate)
- Tingkat kemiskinan
- KHL / pengeluaran per kapita

### 2. Salary Reality Check — upgraded (high priority)
Keep the existing personal salary input feature, but add comparison vs rata-rata upah (actual average worker salary), not just UMP. UMP is the legal floor; rata-rata upah is what people actually earn — more meaningful benchmark.

### 3. Province vs Province Comparison (high priority)
Side-by-side any two provinces across all 7 data dimensions. Clear visual diff. Useful for relocation decisions or job offer comparisons.

### 4. Gap Index (medium priority)
Per-province visualization of the gap between UMP and rata-rata upah. Framed as an economic health signal — not just a number, but a story about whether minimum wage is a floor or a ceiling in that province.

### 5. Livability / Economic Health Map (medium priority)
Color-coded map of all 38 provinces based on a composite score (IPM + TPT + poverty rate + KHL coverage ratio). Lets users visually scan which provinces are thriving vs struggling. Needs careful weighting methodology and clear labeling so it doesn't feel arbitrary.

**Design direction:**
- Keep the interactive Indonesia SVG map as the primary navigation element
- Expand the right panel from a single result card into a richer province dashboard
- All data points must show their source and year inline (not just in a footnote at the bottom)
- Maintain the casual, approachable Bahasa Indonesia tone from the current app

**Tech stack (assumed same):** React + Vite + Tailwind CSS

**Data delivery:** All province data should be bundled as a static JSON file in the project (not fetched from an API), same pattern as the current app. A separate data spreadsheet will be prepared with all 7 metrics × 38 provinces before build handoff.

**Out of scope for this iteration:**
- User accounts or saved comparisons
- Kabupaten/kota level data (province only)
- Historical trend charts
- English language version
