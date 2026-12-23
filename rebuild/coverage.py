"""Write row-level provenance and province totals for the built web snapshot."""
import csv
from pathlib import Path
from collections import Counter
from decimal import Decimal

root = Path(__file__).resolve().parent
out = root.parent / "riset" / "nasional-2026"
out.mkdir(exist_ok=True)


def read(path):
    with (root/path).open(encoding="utf-8-sig", newline="") as f:
        items = list(csv.DictReader(f))
    result = {r["code"]:r for r in items}
    assert len(result) == len(items)
    return result


def export(name, rows):
    with (out/name).open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=(rows or districts)[0].keys(), lineterminator="\n")
        w.writeheader()
        w.writerows(rows)


areas = read("../riset/wilayah-514.csv")
pay = read("data/upah-2026.csv")
latest = read("../riset/pengeluaran-2025.csv") | read("data/susenas-extra.csv")
history = read("data/susenas-historis.csv")
provinces = read("../riset/referensi-provinsi-2025.csv")
assert len(areas)==514 and areas.keys()==pay.keys()
review = read("data/audit-upah-104.csv")
comparison = read("data/cek-silang-kemnaker-64.csv")
cost_review = read("data/audit-susenas-125.csv")
assert history.keys() == cost_review.keys()
assert latest.keys() == areas.keys()
districts, summary = [], []
for c,a in sorted(areas.items()):
    w=pay[c]
    p=provinces[c[:2]]
    cost=latest[c]
    audit=review.get(c,{})
    old=history.get(c,{})
    cmp=comparison.get(c,{})
    districts.append(dict(code=c,province=a["province"],area=a["name"],basis=w["basis"],
        wage_2026=w["idr"],source_level=w["level"],source=w["source"],wage_url=w["url"],note=w["note"],
        check_no=cmp.get("no",""), check_url=cmp.get("url",""), allowance_2026=cmp.get("allowance_2026",""),
        allowance_minus_wage=Decimal(cmp["allowance_2026"])-Decimal(w["idr"]) if cmp else "",
        local_period=cost.get("period",""),archive_code=old.get("source_code",""),archive_period=old.get("period",""),
        archive_total=old.get("total",""),archive_url=old.get("url",""),
        review_status=audit.get("status",""),amount_url=audit.get("amount_url",w["url"]),scope_url=audit.get("scope_url",w["url"]),food=cost.get("food",""),nonfood=cost.get("non_food",""),
        cost_status=cost_review.get(c,{}).get("status","tabel"),pct_url=cost_review.get(c,{}).get("pct_url",""),
        local_total=cost.get("total",""),local_url=cost.get("url",""),
        provincial_total_2025_03=p["total"],province_url=p["url"]))
for p in sorted(provinces):
    group=[r for r in districts if r["code"].startswith(p+".")]
    periods=Counter(r["local_period"] for r in group)
    summary.append(dict(code=p,province=group[0]["province"],districts=len(group),
        umk=sum(r["basis"]=="UMK" for r in group),ump=sum(r["basis"]=="UMP" for r in group),
        secondary=sum(r["source_level"]=="secondary" for r in group),
        statement=sum(r["source_level"]=="statement" for r in group),
        checked_252=sum(bool(r["check_no"]) for r in group),
        indirect=sum(r["source_level"] in ("inferred","general") for r in group),
        copy=sum(r["source_level"]=="copy" for r in group),
        local_2025=periods["2025-03"],archive_2024=sum(r["archive_period"]=="2024" for r in group),
        archive_2023=sum(r["archive_period"]=="2023" for r in group),missing=periods[""]))
export("matriks-514.csv", districts)
export("cakupan-38.csv", summary)
export("perlu-data-2025.csv",[r for r in districts if r["local_period"]!="2025-03"])
export("cek-upah-64.csv",[r for r in districts if r["check_no"]])
export("perlu-verifikasi-upah.csv",[r for r in districts if r["check_no"] and r["review_status"] in {"pembanding","sekunder"}])
print(Counter((r["basis"],r["source_level"]) for r in districts))
print(Counter((r["local_period"],r["cost_status"]) for r in districts))
