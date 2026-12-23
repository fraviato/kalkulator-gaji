"""Fetch the 37 additional ODbL layers. No connection is needed for a normal build."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import urlopen
import hashlib
import json
import time

from build import read_csv, check, ROOT
from geometry import make_paths

BASE = "https://ahsa29.github.io/kpu-osm-boundaries-2026/data/2026-10-10b/"


def layer(item):
    code, entries = item
    manifest = read_csv("peta-38",38)[entries[0]["mapcode"]]
    ids = {r["osmId"]:r["code"] for r in entries}
    name = manifest["file"]
    check(name == "MapProvince_"+entries[0]["mapcode"]+".geojson", name)
    for attempt in range(3):
        try:
            with urlopen(BASE+name,timeout=45) as response:
                raw=response.read(int(manifest["size"])+1)
            check(hashlib.sha256(raw).hexdigest()==manifest["sha256"], name)
            features=json.loads(raw)["features"]
            geo={ids[f["properties"]["osmId"]]:f["geometry"] for f in features}
            check(len(geo)==len(ids)==len(features),code)
            paths=make_paths(geo,detail=True)
            print(code,len(geo),flush=True)
            return code,paths
        except OSError:
            if attempt==2:
                raise
            time.sleep(attempt+1)


def sync():
    groups={}
    for r in read_csv("wilayah-514",514).values():
        if r["provinceCode"]!="32":
            groups.setdefault(r["provinceCode"],[]).append(r)
    with ThreadPoolExecutor(3) as pool:
        layers=dict(pool.map(layer,groups.items()))
    check(len(layers)==37,"Cakupan geometri")
    directory=ROOT/"layers"
    directory.mkdir(exist_ok=True)
    for code,paths in layers.items():
        path=directory/(code+".json")
        path.with_suffix(".tmp").write_text(json.dumps(paths,separators=(",",":")),encoding="utf8")
        path.with_suffix(".tmp").replace(path)


if __name__=="__main__":
    sync()
