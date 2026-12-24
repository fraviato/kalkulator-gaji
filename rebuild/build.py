"""Build the local snapshot. Read-only inputs, reproducible outputs, Python 3.10+."""
import csv
from decimal import Decimal, ROUND_HALF_UP
import gzip
import hashlib
import json
import re
from indicators import extras
from credits import prepare
from sync_regions import directory
from collections import Counter
from pathlib import Path

from geometry import make_paths

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT.parent / "riset"
OUT = ROOT / "dist"
NATIONAL_SHA = "9dd43439b284186c91a2443c9fb9e5eabb885f75597f1ab83221f43a7ef88de7"
JDIH = "https://jdih.jabarprov.go.id/page/eksekusi_download/32/2025kg00320862.pdf#page=3"


def check(condition, message):
    if not condition:
        raise ValueError(message)


def index(rows, n, key="code"):
    by_id = {}
    for row in rows:
        k = row[key]
        check(k and k not in by_id, f"Duplikat atau kosong: {key} {k}")
        by_id[k] = row
    check(len(by_id) == n, f"Diharapkan {n} baris, aktual {len(by_id)}")
    return by_id


def read_csv(file, count):
    with (SOURCE / (file + ".csv")).open(encoding="utf-8-sig", newline="") as f:
        return index(csv.DictReader(f), count)


def money(value):
    check(re.fullmatch("[1-9][0-9]*", str(value)) and int(value) <= 2**53-1, f"Rupiah tidak valid: {value}")
    return int(value)


def validate_spend(row):
    code = row["code"]
    check(row["period"] == "2025-03", f"Periode salah {code}")
    a, b, total = (money(row[k]) for k in ("food", "non_food", "total"))
    check(abs(a+b-total) <= 1, f"Selisih komponen {code}")
    check(re.fullmatch(r"https://(?:[a-z]+\.)?bps\.go\.id/(?:id|en)/(?:statistics-table/[^?#\s]+(?:\?year=2025)?|publication/[^?#\s]+)", row["url"]), f"Sumber {code}")
    return a+b != total


def collect():
    areas = read_csv("wilayah-514", 514)
    # Published names and IDs come from section B of the ministry annex.
    # Use the old crosswalk only to match IDs with map geometry and audit history.
    names = directory()
    check({c for c in names if "." in c} == areas.keys(), "Kode Kemendagri")
    for c, r in areas.items():
        check(names[c] == r["name"] and names[c[:2]] == r["province"], "Pemetaan Kemendagri "+c)
    area_by_osm = index(areas.values(), 514, "osmId")
    coverage = read_csv("cakupan-38", 38)
    manifest = read_csv("peta-38", 38)
    ready = read_csv("kesiapan-514", 514)
    costs = read_csv("pengeluaran-2025", 241)
    reference = read_csv("referensi-provinsi-2025", 38)
    bsu = read_csv("cek-silang-bsu", 259)
    pilot = json.loads((SOURCE/"jabar-2026.json").read_text(encoding="utf-8-sig"))
    wages = index(pilot["rows"].values(), 27)
    check(pilot["sources"]["umk2026"] == JDIH, "Dokumen upah salah")
    check(wages.keys() == {c for c in areas if c.startswith("32.")} <= costs.keys() <= areas.keys(), "Kode lokal tidak sesuai")
    check(ready.keys() == areas.keys() and reference.keys() == coverage.keys(), "Cakupan tidak sesuai")
    check(Counter(r["match"] for r in areas.values()) == {"alias": 10, "normalized": 504}, "Alias berubah")
    check(Counter(r["name"].split()[0] for r in areas.values()) == {"Kabupaten": 416, "Kota": 98}, "Jenis berubah")
    rounding = {c for c, row in (costs | reference).items() if validate_spend(row)}
    check(sum(c in rounding for c in wages) == 5, "Pembulatan Jawa Barat")
    for code, w in wages.items():
        check(all(w[k] == int(costs[code][col]) for k, col in
                  [("food", "food"), ("nonFood", "non_food"), ("total", "total")]), f"Susenas Jabar {code}")
        money(w["umk2026"])
        if code in bsu:
            check(float(bsu[code]["idr"]) == w["umk2026"] and bsu[code]["basis"] == "UMK", f"Cek silang {code}")
    check(len(bsu.keys() & wages.keys()) == 14, "Jumlah cek silang")

    regions, provinces, by_map = [], [], {}
    for p, ref in reference.items():
        rows = [r for r in areas.values() if r["provinceCode"] == p]
        mapcode = rows[0]["mapcode"]
        n = sum(r["code"] in costs for r in rows)
        check(mapcode not in by_map and n in (0, len(rows)), f"Cakupan {p}")
        check(n == int(coverage[p]["susenas"]) and len(rows) == int(coverage[p]["districts"])
              == int(manifest[mapcode]["districtCount"]), f"Jumlah wilayah {p}")
        by_map[mapcode] = p
        provinces.append(dict(code=p, name=names[p], local=bool(n)))
        for r in rows:
            c = r["code"]
            check(re.fullmatch(p+r"\.\d{2}", c) and r["province"] == ref["name"] and r["mapcode"] == mapcode, f"Induk {c}")
            if c in costs:
                check(costs[c]["name"] == r["name"] and costs[c]["province"] == ref["name"], f"Identitas {c}")
            expected = dict(region=r["name"], province=r["province"], geo=r["osmId"],
                            cost_level="kab_kota" if n else "referensi_provinsi",
                            cost_source_code=c if n else p, cost_period="2025-03",
                            local_spend=costs[c]["total"] if n else "", province_spend=ref["total"],
                            verified_umk_2026=str(wages[c]["umk2026"]) if c in wages else "")
            for field, value in expected.items():
                check(ready[c][field] == value, f"Matriks {field} {c}")
            regions.append(dict(code=c, name=names[c], provinceCode=c[:2]))
    check(len(regions) == 514 and sum(p["local"] for p in provinces) == 18, "Cakupan nasional")

    # Validate the pilot separately, then join the additional observations by official area code.
    with (ROOT/"data/audit-susenas-125.csv").open(encoding="utf8", newline="") as f:
        spending_audit = index(csv.DictReader(f), 125)
    with (ROOT/"data/susenas-extra.csv").open(encoding="utf8", newline="") as f:
        extended = index(csv.DictReader(f), len(areas) - len(costs))
    check(not extended.keys() & costs.keys(), "Duplikat pengeluaran")
    for c, r in extended.items():
        check(c in areas and r["name"] == areas[c]["name"], f"Nama Susenas {c}")
        validate_spend(r)
    costs.update(extended)
    for c, review in spending_audit.items():
        check(c in extended and all(extended[c][k] == review[k]
              for k in ("name","food","non_food","total","url")), f"Audit biaya {c}")
        check(review["status"] == "tabel", f"Status biaya {c}")
        if c.startswith("11."):
            check(all(re.fullmatch(r"https://aceh\.bps\.go\.id/id/statistics-table/3/[^?#\s]+\?year=2025", review[k])
                      for k in ("url","pct_url")) and review["url"] != review["pct_url"], f"Tabel Aceh {c}")
        for amount, share in (("food","food_pct"), ("non_food","nonfood_pct")):
            pct = int(review[amount]) * 100 / int(review["total"])
            check(abs(pct-float(review[share])) <= 0.0052, f"Persentase Susenas {c}")
    with (ROOT/"data/susenas-historis.csv").open(encoding="utf8", newline="") as f:
        history = index(csv.DictReader(f), 125)
    check(history.keys()==spending_audit.keys(), "Pemetaan arsip dan data baru")
    historical, archive_ids = {}, set()
    for c,r in history.items():
        check(c in areas and r["name"] == areas[c]["name"], f"Identitas historis {c}")
        if r["source_code"]:
            check(r["source_code"] not in archive_ids and re.fullmatch(r"\d{4}",r["source_code"])
                  and not (r["food"] or r["non_food"]) and r["period"]=="2023" and
                  re.fullmatch(r"https://id.scribd.com/document/684836281/[a-zA-Z0-9-]+",r["url"]), f"Lampiran {c}")
            archive_ids.add(r["source_code"])
            money(r["total"])  # Validate only. Never ship third-party mirrors.
            continue
        check(r["period"] in {"2024","2023"} and re.fullmatch(
              r'https://[a-z]+\.bps\.go\.id/(id|en)/statistics-table/[^"<>\s]+',r["url"]), f"Arsip {c}")
        a,b,t = (money(r[k]) for k in ("food","non_food","total"))
        check(abs(a+b-t)<=1, f"Komponen historis {c}")
        historical[c] = dict(year=r["period"], total=t, food=a, other=b, url=r["url"])
    check(costs.keys() == areas.keys() and len(historical)==74 and len(archive_ids)==51, "Cakupan biaya nasional")
    with (ROOT/"data/upah-2026.csv").open(encoding="utf8", newline="") as f:
        pay = index(csv.DictReader(f), 514)
    check(pay.keys() == areas.keys(), "Cakupan upah")
    with (ROOT/"data/audit-upah-104.csv").open(encoding="utf8", newline="") as f:
        review = index(csv.DictReader(f), 104)
    check(review.keys() <= pay.keys(), "Kode audit upah")
    with (ROOT/"data/cek-silang-kemnaker-64.csv").open(encoding="utf8", newline="") as f:
        comparison = index(csv.DictReader(f), 64)
    check(comparison.keys() == {c for c in review if c[:2] in {"13","15","72","74","76","81"}
                                and c not in {"72.02","72.05"}}, "Cakupan pembanding 64 daerah")
    seen_numbers = set()
    page_rows = {7:range(185,191), 8:range(191,240), 9:range(240,291), 10:range(291,306)}
    levels = {"eksplisit":"regional", "salinan":"copy", "lampiran":"inferred",
              "umum":"general", "pernyataan":"statement", "pembanding":"inferred",
              "sekunder":"secondary"}
    official, info, precise = {}, {}, {}
    for c, r in pay.items():
        check(areas[c]["name"] == r["name"] and r["basis"] in {"UMK","UMP"}, f"Dasar upah {c}")
        audit = review.get(c)
        if audit:
            check(all(audit[k] == r[k] for k in ("name","basis","idr","note","level"))
                  and levels.get(audit["status"]) == r["level"]
                  and r["url"] in (audit["amount_url"], audit["scope_url"])
                  and all(re.fullmatch(r'https://[^<>"\s]+',audit[k])
                          for k in ("amount_url","scope_url","previous_url")), f"Audit upah {c}")
        check((audit or r["level"] in {"bsu","regional"}) and r["source"] and
              re.fullmatch(r'https://[^<>"\s]+', r["url"]), f"Sumber upah {c}")
        check(re.fullmatch(r"[1-9][0-9]{6}\.[0-9]{2}",r["idr"]), f"Nilai upah {c}")
        v = Decimal(r["idr"])
        precise[c] = v
        if c in bsu:
            check(v == Decimal(bsu[c]["idr"]) and r["basis"] == bsu[c]["basis"], f"BSU {c}")
        if c in wages:
            check(v == wages[c]["umk2026"] and r["basis"]=="UMK", f"Pilot {c}")
        whole = int(v.quantize(Decimal("1"), rounding=ROUND_HALF_UP))
        if r["basis"] == "UMK":
            official[c] = whole
        info[c] = dict(basis=r["basis"], amount=whole, source=r["source"], url=r["url"], level=r["level"])
        if audit:
            info[c].update(amountUrl=audit["amount_url"], scopeUrl=audit["scope_url"], note=audit["note"])
        if c in comparison:
            row = comparison[c]
            num, page = int(row["no"]), int(row["page"])
            check(num not in seen_numbers and row["name"] == r["name"] and
                  num in page_rows.get(page, ())
                  and row["url"] == f"https://jdih.kemnaker.go.id/asset/data_puu/2026kmnaker252.pdf#page={page}",
                  f"Rujukan pembanding {c}")
            seen_numbers.add(num)
            allowance = money(row["allowance_2026"])
            # The internship schedule is a cross-check, never a replacement wage.
            if c == "81.71":
                check(v == Decimal("3381225.00") and allowance == 3381255, "Konflik SK Ambon")
            else:
                check(abs(v - allowance) < 1, f"Selisih pembanding {c}")
            info[c].update(checkUrl=row["url"], checkNo=num, allowance=allowance)
    pending = {c for c in comparison if review[c]["status"] in {"pembanding","sekunder"}}
    check(Counter(info[c]["basis"] for c in pending) == {"UMP":45,"UMK":1}, "Penanda acuan upah")
    for r in regions:
        if r["code"] in pending:
            r["needsReview"] = info[r["code"]]["needsReview"] = True
        r["basis"] = info[r["code"]]["basis"]
        r["local"] = r["code"] in costs
    for p in provinces:
        group = [r for r in regions if r["provinceCode"] == p["code"]]
        p["local"] = any(r["local"] for r in group)
        p["basis"] = "UMK" if all(r["basis"]=="UMK" for r in group) else "UMP"
    layers = extras(areas, reference, costs, wages, pilot, check)
    for c, r in info.items():
        ump = layers["stats"]["provinces"][c[:2]]["ump"][-1]
        check(abs(float(precise[c])-ump)<1 if r["basis"]=="UMP" else float(precise[c])>=ump, f"Banding UMP {c}")

    # BPS Indonesia, indicator 2824, period 126. Keep scope evidence separate.
    bps_ump = {"12":3228949, "15":3471497, "81":3334490}
    replaced = Counter()
    for c, entry in info.items():
        p = c[:2]
        if entry["basis"] != "UMP" or p not in bps_ump:
            continue
        check(entry["amount"] == bps_ump[p] == layers["stats"]["provinces"][p]["ump"][-1],
              "Nominal UMP BPS "+c)
        source = layers["stats"]["sources"]["ump"]
        entry.update(amount=bps_ump[p], source="BPS · UMP 2026", url=source, amountUrl=source)
        replaced[p] += 1
    check(replaced == {"12":11,"15":6,"81":10}, "Cakupan UMP BPS")
    for c, name in names.items():
        if len(c)==2:
            layers["stats"]["provinces"][c]["name"] = name

    # Keep the BPS series intact on disk. Show the decree's rounded 2026 UMP for these provinces.
    for p in ("74","76"):
        values = {(v["amount"], v["amountUrl"]) for c,v in info.items() if c[:2]==p and v["basis"]=="UMP"}
        check(len(values)==1, f"Konsistensi UMP {p}")
        province = layers["stats"]["provinces"][p]
        province["ump"][-1], province["umpSource"] = values.pop()

    def features(filename, expected, key, ids):
        raw = (SOURCE/"work"/(filename+".geojson")).read_bytes()
        check(hashlib.sha256(raw).hexdigest() == expected.lower(), f"Hash salah {filename}")
        rows = json.loads(raw)["features"]
        check(len(rows) == len(ids) and {f["properties"][key] for f in rows} == ids.keys(), f"Relasi {filename}")
        return {ids[f["properties"][key]]: f["geometry"] for f in rows}

    nation = features("national", NATIONAL_SHA, "code", by_map)
    detail = features("map32", manifest["ID_JB"]["sha256"], "osmId",
                      {k:r["code"] for k,r in area_by_osm.items() if r["provinceCode"] == "32"})

    def expenses(rows):
        urls = sorted({r["url"] for r in rows.values()})
        return dict(period="2025-03", sources=urls,
                    rows={c:[int(r["total"]), urls.index(r["url"])] for c,r in rows.items()})

    print("38 provinsi | 416 kabupaten + 98 kota | 514 kode & osmId unik | 10 alias")
    print(f"{len(costs)} Susenas lokal | {len(official)} UMK | {len(pay)-len(official)} acuan UMP")
    print("5 pembulatan Jabar | 14 cek silang BSU | matriks 514 cocok | hash & relasi 38 + 27 geometri cocok")
    return {**layers,
            "wilayah": dict(regions=regions, provinces=provinces),
            "lokal": dict(**expenses(costs), history=historical), "provinsi": expenses(reference),
            "umk": dict(period="2026-01", rows=official, info=info),
            "indonesia": make_paths(nation), "jabar": make_paths(detail, detail=True)}


def build():
    data = collect()
    write_site(data, OUT)


def write_site(data, destination):
    destination.mkdir(exist_ok=True)
    credits = prepare(data)
    # Carry the notice even when a single map file is downloaded on its own.
    for name, layer in data.items():
        if name in ("indonesia","jabar") or name.startswith("peta"):
            layer["attribution"] = "© OpenStreetMap contributors via Geofabrik and KPU OSM Boundaries 2026"
            layer["license"] = "https://opendatacommons.org/licenses/odbl/1-0/"
            layer["source"] = "https://github.com/ahsa29/kpu-osm-boundaries-2026"
            layer["changes"] = "Projected, simplified and converted to SVG paths by @fraviato"
    hashes = {}
    for name, contents in data.items():
        raw = json.dumps(contents, ensure_ascii=False, separators=(",", ":")).encode()
        hashes[name] = hashlib.sha256(raw).hexdigest()
        (destination/(name+".json")).write_bytes(raw)
        compressed = gzip.compress(raw, compresslevel=9, mtime=0)
        (destination/(name+".json.gz")).write_bytes(compressed)
        print(f"{name:12} {len(raw):7} B | gzip {len(compressed):7} B")
    (destination/"integrity.js").write_text("export default "+json.dumps(hashes)+";\n", encoding="utf8")
    for path in (ROOT/"src").iterdir():
        if path.name in {"gabarito.woff2", "gabarito-LICENSE.txt"}:
            (destination/path.name).write_bytes(path.read_bytes())
        elif path.name == "index.html":
            template = path.read_text(encoding="utf8")
            check(template.count("<!-- BPS_CREDITS -->")==1,"Tempat kredit BPS")
            (destination/path.name).write_bytes(template.replace("<!-- BPS_CREDITS -->",credits).encode())
        elif path.suffix in {".js", ".css", ".html", ".svg"}:
            (destination/path.name).write_bytes(path.read_bytes().replace(b"\r\n", b"\n"))


if __name__ == "__main__":
    build()
