const $ = id => document.getElementById(id);
const canvas = $("canvas");
const hint = $("tooltip");
const areas = [
  ["SUMATERA", 870, 1980], ["KALIMANTAN", 3740, 1380],
  ["SULAWESI", 5920, 880], ["JAWA", 3330, 3430],
  ["NUSA TENGGARA", 5350, 3660], ["MALUKU", 7240, 2290],
  ["PAPUA", 9290, 2070]
];

function svg(tag, props, text = "") {
  const el = document.createElementNS(canvas.namespaceURI, tag);
  for (const [k,v] of Object.entries(props)) el.setAttribute(k,v);
  el.textContent = text;
  return el;
}

export function category(province) {
  return !province.local ? "none" : province.basis==="UMK" ? "both" : "cost";
}

export function createMap(select) {
  let map, drag, moved, hit, focusPath, scale = 1, x = 0, y = 0;
  function zoom(next = 1, dx = 0, dy = 0) {
    if (!map) return;
    scale = Math.max(1, Math.min(8, next));
    const width = map.width + 700;
    const height = map.height + 650;
    const w = width / scale, h = height / scale;
    const clamp = (v, limit) => Math.min(limit, Math.max(-limit, v));
    x = clamp(x + dx, (width-w)/2);
    y = clamp(y + dy, (height-h)/2);
    canvas.setAttribute("viewBox", [(map.width-w)/2+x,(map.height-h)/2+y,w,h].join(" "));
    canvas.classList.toggle("magnified",scale>1);
    $("zoomOut").disabled = scale===1;
    $("zoomIn").disabled = scale===8;
    hint.hidden = true;
  }
  $("zoomIn").onclick = () => zoom(scale*1.6);
  $("zoomOut").onclick = () => zoom(scale/1.6);
  $("fitMap").onclick = () => zoom();

  function show(path, clientX, clientY) {
    hint.hidden = !path;
    if (!path) return;
    hint.textContent = path.getAttribute("aria-label");
    const rect = canvas.parentElement.getBoundingClientRect();
    const l = Math.min(rect.width-hint.offsetWidth-8, clientX-rect.left+12);
    hint.style.left = Math.max(8,l)+"px";
    hint.style.top = Math.max(6,clientY-rect.top-hint.offsetHeight-12)+"px";
  }

  canvas.onpointerdown = event => {
    moved = false;
    // Mobile browsers may retarget a tap to a nearby polygon. Use the original coordinates.
    hit = event.pointerType === "touch"
      ? document.elementFromPoint(event.clientX,event.clientY)?.dataset.code
      : null;
    if (scale > 1) {
      drag = [event.clientX, event.clientY];
    }
  };
  canvas.onpointermove = event => {
    if (!drag) {
      if (event.pointerType==="mouse") show(event.target.closest("path"),event.clientX,event.clientY);
      return;
    }
    const dx = event.clientX-drag[0], dy = event.clientY-drag[1];
    if (!moved && Math.hypot(dx,dy)<4) return;
    canvas.setPointerCapture(event.pointerId);
    moved = true;
    drag = [event.clientX, event.clientY];
    const ratio = canvas.getScreenCTM().a;
    zoom(scale, -dx/ratio, -dy/ratio);
  };
  canvas.onpointerup = canvas.onpointercancel = canvas.onpointerleave = () => {
    drag = null;
    hint.hidden = true;
  };
  canvas.onclick = e => {
    const code = hit ?? e.target.dataset.code;
    hit = null;
    if (!moved && code) {
      hint.hidden = true;
      select(code);
    }
  };
  canvas.onblur = () => {
    hint.hidden = true;
    focusPath?.classList.remove("pointed");
    focusPath = null;
    canvas.removeAttribute("aria-activedescendant");
  };
  canvas.onkeydown = event => {
    const paths = [...canvas.querySelectorAll("path")];
    if (!paths.length) return;
    if (event.key.startsWith("Arrow")) {
      event.preventDefault();
      const delta = ["ArrowLeft","ArrowUp"].includes(event.key) ? -1 : 1;
      const i = focusPath ? paths.indexOf(focusPath)+delta : 0;
      focusPath?.classList.remove("pointed");
      focusPath = paths[(i+paths.length)%paths.length];
      focusPath.classList.add("pointed");
      canvas.setAttribute("aria-activedescendant",focusPath.id);
      const r = focusPath.getBoundingClientRect();
      show(focusPath,r.left+r.width/2,r.top+r.height/2);
    } else if (focusPath && ["Enter"," "].includes(event.key)) {
      event.preventDefault();
      select(focusPath.dataset.code);
    }
  };

  return function render(data, provinces, regions, province, region, failed, retry) {
    const detail = !!province;
    const active = detail ? region : province;
    const message = $("mapError");
    message.hidden = !!data;
    document.querySelector(".zoom").hidden = !data;
    if (!data) {
      canvas.replaceChildren();
      map = null;
      message.textContent = failed ? "Peta gagal dimuat. Gunakan daftar wilayah. " : "Memuat peta…";
      if (failed) {
        const button = document.createElement("button");
        button.textContent = "Coba lagi";
        button.onclick = retry;
        message.append(button);
      }
      return;
    }
    message.replaceChildren();
    if (data !== map) {
      map = data;
      canvas.onblur();
      zoom();
      canvas.setAttribute("aria-label", detail ? "Pilih kabupaten/kota di "+province.name : "Pilih provinsi di peta");
      const features = detail ? regions.filter(r=>r.provinceCode===province.code) : provinces;
      const paths = features.map(area=>{
        const color = category(area);
        return svg("path", {
          d: map.paths[area.code], class:color, "data-code":area.code, role:"button",
          id:"geo-"+area.code, "aria-label":area.name+" · "+(detail ? area.basis : color==="both" ? "Semua daerah memakai UMK" : "UMP atau campuran")+
            (area.needsReview?" · Upah perlu verifikasi":"")
        });
      });
      canvas.replaceChildren(...paths);
      if (!detail) {
        for (const [title,cx,cy] of areas) canvas.append(svg("text",{x:cx,y:cy},title));
      } else {
        for (const p of paths) {
          if (!["32.01","32.02","32.03","32.04","32.05","32.08","32.12","32.13","32.15","32.16"].includes(p.dataset.code)) continue;
          const b = p.getBBox();
          // The middle of the Bogor bounding box falls inside the separate municipality.
          const x = p.dataset.code==="32.01" ? 925 : b.x+b.width/2;
          const y = b.y+b.height/2;
          const name = regions.find(r=>r.code===p.dataset.code).name.replace("Kabupaten ","");
          canvas.append(svg("text",{x,y,class:"district","dominant-baseline":"central","data-for":p.dataset.code},name));
        }
      }
    }
    for (const path of canvas.querySelectorAll("path")) {
      path.setAttribute("aria-pressed", String(path.dataset.code===active?.code));
    }
  };
}
