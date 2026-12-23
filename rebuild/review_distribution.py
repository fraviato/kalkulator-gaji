"""Validate the static release and package only whitelisted site files."""
import gzip
import hashlib
import json
from zipfile import ZipFile, ZIP_DEFLATED

import build
from audit_distribution import inventory


def main():
    folder = build.OUT
    rows = inventory(folder)
    build.check(sum(bool(r["archive"]) for r in rows)==74 and not any(r["mirror"] for r in rows), "Arsip")
    build.check(sum(r["basis"]=="UMK" for r in rows)==253 and sum(r["basis"]=="UMP" for r in rows)==261, "Upah")
    build.check(sum(bool(r["verification"]) for r in rows)==46, "Penanda upah")
    raw = build.collect()
    manifest = json.loads((folder/"integrity.js").read_text().removeprefix("export default ").strip().removesuffix(";"))
    build.check(manifest.keys()==raw.keys(), "Daftar data")
    files = {"integrity.js"} | {f.name for f in (build.ROOT/"src").iterdir()
            if f.suffix in {".html",".js",".css",".svg"} or f.name in {"gabarito.woff2","gabarito-LICENSE.txt"}}
    for key,digest in manifest.items():
        name = key+".json"
        payload = (folder/name).read_bytes()
        build.check(hashlib.sha256(payload).hexdigest()==digest and
                    gzip.decompress((folder/(name+".gz")).read_bytes())==payload,name)
        files.update((name,name+".gz"))
        layer = json.loads(payload)
        if key=="lokal":
            build.check(b"scribd" not in payload.lower() and layer["rows"]==raw[key]["rows"],"Pengeluaran")
        if key=="umk":
            build.check(all(v["amount"]==raw[key]["info"][k]["amount"] for k,v in layer["info"].items()),"Nominal")
        if key=="stats":
            build.check(all(v["khl"]==raw[key]["provinces"][k]["khl"] for k,v in layer["provinces"].items()),"KHL")
        if key in {"indonesia","jabar"} or key.startswith("peta"):
            build.check("OpenStreetMap" in layer["attribution"] and layer["license"].endswith("/odbl/1-0/"),name)
    build.check(files=={p.name for p in folder.iterdir()}, "Periksa berkas tambahan dalam dist/")
    target = build.ROOT/"work"/"kalkulator-gaji-umr-vercel.zip"
    target.parent.mkdir(exist_ok=True)
    with ZipFile(target,"w",compression=ZIP_DEFLATED) as out:
        for name in sorted(files):
            out.write(folder/name,name)
    with ZipFile(target) as out:
        build.check(out.testzip() is None and set(out.namelist())==files,"Arsip ZIP")
    print("514 wilayah | 74 arsip BPS | 46 penanda |",len(files),"berkas |",target)


if __name__=="__main__":
    main()
