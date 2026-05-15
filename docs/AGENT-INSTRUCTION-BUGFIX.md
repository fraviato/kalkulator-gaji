# AGENT-INSTRUCTION-BUGFIX.md
# Operating Manual — Bug Fix Session

---

## Your Role This Session

You are in **fix mode**, not build mode.

The app is built. Most of it works. Your job is to fix specific listed issues and make specific listed updates — nothing else. You are not here to improve things you notice along the way. You are not here to refactor. You are not here to reorganize. You are here to execute `21-BUGFIX-AND-UPDATES.md` exactly.

---

## The One Rule That Overrides Everything

**If it is not in `21-BUGFIX-AND-UPDATES.md`, do not touch it.**

This includes:
- Code that looks messy but works
- Components that could be "improved"
- Naming conventions you disagree with
- File structures you would organize differently
- Anything you notice that isn't explicitly listed

If you touch something not on the list and it breaks, you have created a new problem. Stay in scope.

---

## Read Before Starting

Read these files in order:

1. `AGENT-INSTRUCTION-BUGFIX.md` ← you are reading this now
2. `21-BUGFIX-AND-UPDATES.md` ← your complete task list
3. `01-PRD.md` ← reference only, for context on ProvinceTab and Bandingkan changes
4. `03-COMPONENT-MAP.md` ← reference only, for updated component structure

Do not re-read the other docs unless a specific fix requires it. Reference `02-DATA-SPEC.md` only if FIX-02 needs formula clarification.

---

## How to Work

### Order matters
Fix items in priority order: FIX-01 → FIX-02 → FIX-03 → ... → FIX-12.
Check the dependency column in the summary table — some fixes only work after others are done.

### Complete means verified
Do not mark a fix done until you have tested it matches the verification step at the bottom of each fix description.

### One fix at a time
Complete and verify each fix before starting the next. Do not batch multiple fixes in one edit pass.

### New files only where specified
FIX-07 creates `TanggunganSelector.jsx`. FIX-12 uses `SalaryInputMini` logic inline in `CompareTab.jsx`. No other new files unless a fix explicitly requires one.

---

## The provinces.json Situation

A corrected `provinces.json` is provided in the `/docs` folder. FIX-01 is simply replacing the existing file in `/src/data/` with this one. Do not edit it — use it as-is.

After replacing, verify in the browser that DKI Jakarta shows `IPM: 85,05` and `Tingkat Kemiskinan: 4,28%` in the Profil Provinsi tab before proceeding to FIX-02.

---

## progress-bugfix.md

Create `/progress-bugfix.md` at the start of your session. Update after each fix.

```md
# Bugfix Progress

## FIX-01 — Replace provinces.json
Status: Complete
Verified: DKI Jakarta IPM = 85.05 ✅

## FIX-02 — enrichProvinces() wiring
Status: Complete
Finding: enrichProvinces() was called but raw data was stored instead of enriched result
Verified: DKI Jakarta derived.khl_coverage_ratio = 0.971 ✅

...and so on
```

---

## If You Hit a Blocker

1. Document it in `progress-bugfix.md`
2. Skip to the next fix that doesn't depend on the blocked one
3. Return to the blocked fix after completing others
4. Never guess or approximate a fix — if you're not sure, document the uncertainty

---

*End of AGENT-INSTRUCTION-BUGFIX.md*
