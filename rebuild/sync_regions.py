"""Validate official names against the private geography crosswalk."""
from pathlib import Path
import csv
import hashlib
import re

ROOT = Path(__file__).resolve().parent


def directory():
    path = ROOT / "data/kemendagri-2025.csv"
    raw = path.read_bytes().replace(b"\r\n", b"\n")
    if hashlib.sha256(raw).hexdigest() != "eb8e094283533ea636784c6d2b3cb7b652752bb789750937e732762f0996a570":
        raise ValueError("Snapshot Kemendagri berubah. Tinjau rujukan dan semua pencocokan.")
    names = {}
    for r in csv.DictReader(raw.decode("utf8").splitlines()):
        code, name = r["code"], r["official_name"]
        if code in names or not re.fullmatch(r"\d{2}(?:\.\d{2})?", code) or not name:
            raise ValueError("Kode atau nama tidak valid "+code)
        if name.startswith("Kab "):
            name = "Kabupaten "+name[4:]
        if name == "Daerah Khusus Ibukota Jakarta":
            name = "DKI Jakarta"
        names[code] = name
    if len(names)!=552 or sum(len(c)==2 for c in names)!=38:
        raise ValueError("Cakupan wilayah tidak lengkap")
    return names


def verify(snapshot):
    for file in ("referensi-provinsi-2025","wilayah-514"):
        with (ROOT.parent / "riset" / (file+".csv")).open(encoding="utf-8-sig",newline="") as src:
            expected={r["code"]:r["name"] for r in csv.DictReader(src)}
        actual={k:v for k,v in snapshot.items() if ("." in k)==(file=="wilayah-514")}
        if actual != expected:
            raise ValueError("Periksa relasi kode dan nama dengan "+file)


if __name__ == "__main__":
    verify(directory())
    print("Kemendagri 2138/2025 cocok untuk 38 provinsi dan 514 kabupaten/kota.")
