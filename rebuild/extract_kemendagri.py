"""Extract only region identifiers and names from the official 2025 PDF, offline.
Run python extract_kemendagri.py work/rights/lamp.pdf work/rights/update.pdf
Requires pdfplumber only to reproduce the snapshot, not to build the site.
"""
from pathlib import Path
import csv
import hashlib
import re
import sys

START = (3,286,594,671,816,899,1056,1133,1264,1287,1316,1332,1570,1848,
         1868,2166,2232,2264,2318,2492,2585,2662,2751,2804,2828,2923,3030,
         3171,3306,3345,3377,3450,3517,3572,3633,3669,3727,3831)
SHA = ("ac13b5a57358fcec0503429bb06b2d6b4e5572f65fd0162979b87a79863b1de6",
       "b5ea05544536335ee567a2a7b871a9c4325c1ba437a200d7698b6faff7a2ba1e")

def extract(pages):
    rows = {}
    for page, text in pages.items():
        pattern = (r"^\d+ (\d{2}) (.+?) \d" if page < 3 else
                   r"^\d+ (\d{2}\.\d{2}) ((?:Kabupaten|Kab|Kota) .+?) \d")
        for code, name in re.findall(pattern, text, re.M):
            if code in rows:
                raise ValueError("Duplikat "+code)
            rows[code] = (name, page)
    if sum(len(c)==2 for c in rows)!=38 or len(rows)!=552:
        raise ValueError(f"Periksa ulang tabel, terbaca {len(rows)} baris.")
    return rows

if __name__ == "__main__":
    import pdfplumber
    source, change = map(Path, sys.argv[1:])
    for doc, expected in zip((source,change),SHA):
        if hashlib.sha256(doc.read_bytes()).hexdigest()!=expected:
            raise SystemExit("Dokumen berubah. Tinjau halaman dan perubahan sebelum ekstraksi.")
    # Amendment 2430, diktum Kesatu: provincial recap and islands, no changes to section B.
    pages = [1,2]+[n for first in START for n in range(first,first+3)]
    with pdfplumber.open(source, pages=pages) as pdf:
        rows=extract({p.page_number:p.extract_text() for p in pdf.pages})
    out=Path(__file__).resolve().parent/"data/kemendagri-2025.csv"
    with out.open("w",encoding="utf8",newline="") as f:
        writer=csv.writer(f,lineterminator="\n")
        writer.writerow(["code","official_name","pdf_page"])
        for c in sorted(rows):
            writer.writerow([c,*rows[c]])
    print(len(rows),out)
