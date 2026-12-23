"""Local audit of public-facing sources. This is not an authorization to distribute."""
import csv
import json
from pathlib import Path
from urllib.parse import urlsplit

from build import ROOT, check


def host(url):
    return urlsplit(url).hostname or ""


def inventory(folder):
    def read(key):
        return json.loads((folder / (key+".json")).read_text(encoding="utf8"))
    regions=read("wilayah")["regions"]
    pay=read("umk")["info"]
    local=read("lokal")
    stats=read("stats")
    areas={r["code"] for r in regions}
    check(len(areas)==len(regions)==514 and areas==pay.keys()==local["rows"].keys(),"Relasi 514")
    check(len(stats["provinces"])==38, "Provinsi")
    rows=[]
    for r in sorted(regions,key=lambda x:x["code"]):
        code=r["code"]
        w=pay[code]
        value,idx=local["rows"][code]
        bps=local["sources"][idx]
        check(value>0 and local["period"]=="2025-03" and host(bps).endswith(".bps.go.id"),"Sumber biaya "+code)
        archive=local["history"].get(code,{})
        check(w["amount"]>0 and w["basis"]==r["basis"] and stats["provinces"][code[:2]]["khl"]>0,"Angka "+code)
        rows.append(dict(code=code,name=r["name"],basis=w["basis"],wage_url=w["url"],
                         wage_host="go.id" if host(w["url"]).endswith(".go.id") else "tinjau",
                         scope_url=w.get("scopeUrl",""),verification="cek" if r.get("needsReview") else "",
                         cost_url=bps,channel="tabel" if "/statistics-table/" in bps else "publikasi",
                         archive=archive.get("url",""),mirror=int(bool(archive.get("mirror")))))
    return rows


def report():
    rows=inventory(ROOT/"dist")
    with (ROOT/"data/audit-distribusi-514.csv").open("w",encoding="utf-8",newline="") as f:
        writer=csv.DictWriter(f,fieldnames=list(rows[0]),lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    print("514 wilayah | tautan utama upah non-go.id",sum(r["wage_host"]=="tinjau" for r in rows),
          "| upah perlu cek",sum(bool(r["verification"]) for r in rows),
          "| arsip salinan",sum(r["mirror"] for r in rows))


if __name__=="__main__":
    report()
