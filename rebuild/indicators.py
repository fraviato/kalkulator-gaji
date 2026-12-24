"""Extra indicators and map layers, independent from the simple calculator."""
import json
import re
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parent


def estimation(costs, reference, areas):
    ratios = {}
    for code, row in costs.items():
        parent = areas[code]["provinceCode"]
        kind = areas[code]["name"].split()[0]
        ratios[code] = parent, kind, int(row["total"])/int(reference[parent]["total"])

    def factor(kind, exclude=None):
        return median(r for p, k, r in ratios.values() if k == kind and p != exclude)

    model = {}
    for kind in ["Kota", "Kabupaten"]:
        errors = [abs(factor(kind, p)/r - 1) for p, k, r in ratios.values() if k == kind]
        model[kind] = dict(factor=round(factor(kind), 6), n=len(errors),
                           error=round(100*median(errors), 1))
    return model


def extras(areas, reference, costs, wages, pilot, check):
    raw = json.loads((ROOT/"data/indicators.json").read_text(encoding="utf8"))
    prov = raw["provinces"]
    check(prov.keys() == reference.keys(), "Kode statistik provinsi")
    for c, row in prov.items():
        check(row["name"] == reference[c]["name"], f"Nama provinsi {c}")
        check(len(row["ump"]) == 6 and row["ump"][-1] and
              all((v is None and c in {"93","94","95","96"} and (i<3 or (c=="95" and i==4)))
                  or (type(v) is int and v>0) for i,v in enumerate(row["ump"])), f"Seri UMP {c}")
        check(type(row["khl"]) is int and row["khl"] > 0, f"KHL {c}")
    history = raw["history"]
    check(history.keys() == {areas[c]["name"].upper() for c in wages}, "Seri UMK")
    fields = ["ipm", "tpt", "poverty"]
    districts = {}
    for c, w in wages.items():
        old = history[areas[c]["name"].upper()]
        check(len(old)==2 and all(v>0 for v in old), f"Seri upah {c}")
        old = [int(Decimal(str(v)).quantize(Decimal("1"), rounding=ROUND_HALF_UP)) for v in old]
        districts[c] = dict(umk=old+[w["umk2026"]], **{k:w[k] for k in fields})
    for c, row in (prov | districts).items():
        check(all(0 < row[k] <= 100 for k in fields), f"Indikator {c}")
    details = {c:[int(r["food"]),int(r["non_food"])] for c,r in (costs | reference).items()}
    stats = dict(provinces=prov, districts=districts, split=details,
                 sources=raw["sources"], jabar=pilot["sources"], model=estimation(costs, reference, areas))
    result = {"stats":stats}
    for c in sorted(reference.keys() - {"32"}):
        layer = json.loads((ROOT/"layers"/(c+".json")).read_text(encoding="utf8"))
        check(layer["paths"].keys() == {k for k,r in areas.items() if r["provinceCode"]==c}
              and layer["width"]==10000 and layer["height"]>0
              and all(re.fullmatch(r"[M0-9 ,Z]+", path) for path in layer["paths"].values()), f"Peta {c}")
        result["peta"+c] = layer
    print("Peta 514 wilayah | UMP 2021–2026 | UMK Jabar 2024–2026 | 38 + 27 indikator")
    return result
