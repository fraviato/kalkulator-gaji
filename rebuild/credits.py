"""Credit the BPS pages checked for this snapshot, without network access during build."""
import json
from datetime import date
from html import escape
from pathlib import Path
from urllib.parse import urlsplit


def prepare(data):
    refs = json.loads(Path(__file__).with_name("data").joinpath("kredit-bps.json").read_text(encoding="utf8"))
    used = {}

    def resolve(value):
        if isinstance(value, dict):
            return {key:resolve(v) for key,v in value.items()}
        if isinstance(value, list):
            return [resolve(v) for v in value]
        if isinstance(value, str) and (urlsplit(value).hostname or "").endswith(".bps.go.id"):
            row = refs[value]
            url = row["url"]
            if not url.startswith("https://") or not urlsplit(url).hostname.endswith(".bps.go.id") or row["terms"] != "https://"+urlsplit(url).netloc+"/id/term-of-use":
                raise ValueError("Periksa sumber BPS "+url)
            used[url] = row
            return url
        return value

    for key in ("lokal", "provinsi", "umk", "stats", "wilayah"):
        data[key] = resolve(data[key])
    months = "Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember".split()
    items = []
    for url,row in sorted(used.items(), key=lambda pair:(pair[1]["author"], pair[1]["title"])):
        day = date.fromisoformat(row["accessed"])
        stamp = f"{day.day} {months[day.month-1]} {day.year}"
        items.append(f'<li><a href="{escape(url)}">{escape(row["title"])}</a>'
                     f'<small>{escape(row["author"])} · Diakses {stamp} · '
                     f'<a href="{escape(row["terms"])}">Ketentuan penggunaan</a></small></li>')
    if len(items) != 54:
        raise ValueError("Cek perubahan jumlah referensi BPS")
    return '<ol class="bpsCredits">' + "\n".join(items) + "</ol>"

