import {surveyNote,syncChoices,icon,disclosure,reviewReason,compareAreas,sorted,searchAreas} from "./widgets.js";
import hashes from "./integrity.js";
import {setupWorkspace} from "./workspace.js";
import { category, createMap } from "./map.js";
import { parseRupiah, calculate, rupiah } from "./money.js";

const $ = id => document.getElementById(id);
const el = (tag, text = "") => {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
};
const external = a => {
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
};
const link = (text, url) => {
  const a = external(el("a", text.replace(/\s*↗$/, "")));
  a.insertAdjacentHTML("beforeend","&nbsp;"+icon("arrow","externalIcon"));
  a.href = url;
  return a;
};
document.querySelectorAll("a").forEach(external);
for (const svg of document.querySelectorAll("button svg,.field svg,.select svg,.ctrl svg,.privacy svg")) {
  svg.classList.add("uiIcon");
  svg.setAttribute("aria-hidden","true");
}
for (const id of ["method","sources"]) {
  const dialog=$(id);
  let section;
  for (const node of [...dialog.children]) {
    if (node.tagName==="H3") {
      section=el("details");
      section.innerHTML=disclosure(node.textContent);
      node.replaceWith(section);
    } else if (section) section.append(node);
  }
}
$("footerSources").onclick=()=>document.querySelector('[data-dialog="sources"]').click();
for (const b of document.querySelectorAll("[data-dialog]")) {
  b.onclick = () => {
    const dialog=$(b.dataset.dialog);
    const mode=$("workspace").dataset.feature;
    const active=dialog.id==="method" ? (mode==="stats"?2:mode==="budget"||mode==="ideal"?3:mode&&mode!=="home"?0:1) :
      mode==="advanced"||mode==="compare"?1:0;
    dialog.querySelectorAll("details").forEach((d,i)=>d.open=i===active);
    dialog.showModal();
    dialog.scrollTop=0;
  };
}
for (const b of document.querySelectorAll(".close")) b.onclick = () => b.closest("dialog").close();

const data = {};
const failures = new Set();
const pending = new Map();
const labels = {stats:"KHL provinsi",wilayah:"Daftar wilayah",lokal:"Pengeluaran lokal",provinsi:"Acuan provinsi",umk:"Acuan upah 2026"};
let provinces = [], regions = [], filtered = [], province, region, page = 0;
const size = 8;
const parent = r => provinces.find(p=>p.code===r.provinceCode);
const query = $("query");
const renderMap = createMap(code => {
  if (code.includes(".")) choose(regions.find(r=>r.code===code));
  else filter(code, true);
});

function load(key) {
  if (data[key]) return Promise.resolve();
  if (!pending.has(key)) {
    const task = fetchData(key).finally(()=>pending.delete(key));
    pending.set(key,task);
  }
  return pending.get(key);
}

async function fetchData(key) {
  failures.delete(key);
  try {
    const response = await fetch("./"+key+".json", {credentials:"omit",cache:"no-store"});
    if (!response.ok) throw Error();
    const bytes = await response.arrayBuffer();
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    if (Array.from(digest,b=>b.toString(16).padStart(2,"0")).join("") !== hashes[key]) throw Error();
    data[key] = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    failures.add(key);
  }
  if (key==="stats" && data.stats) $("khlSource").href=data.stats.sources.khl;
  if (key==="wilayah" && data.wilayah) {
    provinces = data.wilayah.provinces;
    regions = data.wilayah.regions;
    regions.sort((a,b)=>a.code.localeCompare(b.code));
    for (const [code,name] of sorted(provinces)) {
      const item=el("li"), areaFile=el("a",name);
      areaFile.href="./"+layer(code)+".json";
      areaFile.download="";
      item.append(areaFile);
      $("mapFiles").append(item);
      for (const id of ["homeProvince","province"]) $(id).add(new Option(name,code));
    }
    filtered = regions;
    if (document.activeElement === query) openOptions();
  }
  if (key==="provinsi" && data.provinsi) $("nationalSource").href = data.provinsi.sources[0];
  render();
}

function errors() {
  const box = $("errors");
  box.replaceChildren();
  for (const key of failures) {
    if (!labels[key]) continue;
    const row = el("div",labels[key]+" gagal dimuat. ");
    const button = el("button","Coba lagi");
    button.dataset.retry = key;
    button.onclick = () => {
      button.disabled = true;
      load(key);
    };
    row.append(button);
    box.append(row);
  }
  box.hidden = !box.childElementCount;
}

const layer = code=>!code?"indonesia":code==="32"?"jabar":"peta"+code;
function showLegend() {
  const areas=province ? filtered : provinces;
  const count=areas.filter(r=>r.basis==="UMK").length;
  $("bothLabel").textContent=province ? "UMK" : "Semua UMK";
  $("costLabel").textContent=province ? "UMP" : "Ada daerah yang memakai UMP";
  $("bothCount").textContent=count;
  $("costCount").textContent=areas.length-count;
  const pending=filtered.filter(r=>r.needsReview);
  const trigger=$("reviewList");
  trigger.hidden=!pending.length;
  trigger.textContent=pending.length+" daerah perlu verifikasi upah";
  trigger.onclick=()=>{
    const dialog=$("reviewDialog");
    $("reviewIntro").textContent=pending.length+" wilayah di "+(province?.name || "Indonesia")+
      ". Pilih daerah untuk melihat nominal dan sumbernya. Data pengeluaran sudah tersedia.";
    const groups=$("reviewGroups");
    groups.replaceChildren();
    for (const p of provinces) {
      const list=pending.filter(r=>r.provinceCode===p.code);
      if (!list.length) continue;
      const group=el("details");
      group.dataset.province=p.code;
      group.open=!!province;
      group.innerHTML=disclosure(p.name+" · "+list.length);
      group.append(el("p",reviewReason(list[0])));
      groups.append(group);
      for (const r of list) {
        const pick=el("button",r.name);
        pick.dataset.code=r.code;
        pick.append(el("strong",r.basis));
        pick.onclick=()=>{
          dialog.close();
          choose(r);
          $("useWage").focus();
          $("reviewNotice").scrollIntoView({block:"center"});
        };
        group.append(pick);
      }
    }
    dialog.showModal();
    dialog.scrollTop=0;
  };
}

function render() {
  errors();
  const key = layer(province?.code);
  $("mapTitle").textContent = province?.name ?? "Peta Indonesia";
  $("coverage").textContent = province ? filtered.length+" kabupaten/kota" : "38 provinsi · 514 kabupaten/kota";
  $("homeProvince").value = $("province").value = province?.code ?? "";
  $("homeProvince").disabled = !data.wilayah;
  $("province").disabled = !data.wilayah;
  syncChoices(document.querySelector("main"));
  $("chosenName").textContent=region?.name ?? "";
  $("back").hidden = !province;
  $("selected").hidden = !province;
  $("selected").textContent = region ? region.name :
    "Pilih kabupaten/kota di peta atau daftar.";
  if (data.wilayah) {
    showLegend();
    renderMap(data[key],provinces,regions,province,region,failures.has(key),()=>load(key));
  } else if (failures.has("wilayah")) {
    $("mapError").textContent = "Daftar wilayah gagal dimuat.";
  }
  showTable();
  update();
}

function filter(code, fromMap=false, nextRegion=null) {
  closeOptions();
  province = provinces.find(p=>p.code===code);
  filtered = province ? regions.filter(r=>r.provinceCode===code).sort(compareAreas) : regions;
  if (region!==nextRegion && !$("useOwn").checked) clearBasis();
  if (!fromMap) $("fitMap").click();
  region = nextRegion;
  page = region ? Math.floor(filtered.indexOf(region)/size) : 0;
  query.value = region?.name ?? "";
  query.title = region?.name ?? "";
  error(query,"placeError","");
  if (region && !$("form").querySelector("input[name=basis]:checked")) $("useKhl").checked=true;
  if (code && !failures.has(layer(code))) load(layer(code));
  render();
  if (fromMap==="form") {
    query.focus({preventScroll:true});
    openOptions();
    $("picker").scrollIntoView({block:"nearest"});
  }
}
const narrow=matchMedia("(max-width:620px)");
const desktop=matchMedia("(min-width:941px)");
let compactMap=false;
desktop.addEventListener("change",()=>setCollapsed(!desktop.matches && compactMap));
function choose(r) {
  filter(r.provinceCode,false,r);
  if (narrow.matches) setCollapsed(true);
}
function clearBasis() {
  $("own").value = "";
  $("useKhl").checked = $("useHistory").checked = $("useLocal").checked = $("useProvince").checked = $("useOwn").checked = false;
  error($("own"),"ownError","");
}
$("province").onchange = event => filter(event.target.value);
$("homeProvince").onchange = event => filter(event.target.value,"form");
$("back").onclick = () => filter("");
$("collapse").onclick = () => setCollapsed(!$("mapBody").hidden);
function setCollapsed(hide) {
  if (!desktop.matches) compactMap=hide;
  $("mapBody").hidden = hide;
  $("collapse").setAttribute("aria-expanded",String(!hide));
  $("collapse").firstChild.textContent = hide ? "Lihat peta " : "Ciutkan peta ";
  $("collapse").querySelector("use").setAttribute("href",hide ? "#plus" : "#minus");
};

function reviewMark() {
  const mark=el("span","Perlu verifikasi");
  mark.className="reviewMark";
  return mark;
}

function showTable() {
  const start = page*size;
  const items = filtered.slice(start,start+size);
  $("range").textContent = items.length ? (start+1)+"–"+(start+items.length)+" dari "+filtered.length : "";
  $("prev").disabled = !page;
  $("next").disabled = start+size>=filtered.length;
  $("rows").replaceChildren(...items.map(r=>{
    const tr = el("tr");
    const name = el("td");
    const pick = el("button",r.name);
    pick.dataset.code = r.code;
    pick.setAttribute("aria-pressed",String(region===r));
    const p = parent(r);
    const dot = el("i");
    dot.className = category(r);
    pick.prepend(dot);
    name.append(pick,el("small",p.name));
    tr.onclick = () => {
      choose(r);
      $("salary").focus({preventScroll:true});
      $("calcTitle").scrollIntoView({block:"nearest"});
    };
    const total = data.lokal?.rows[r.code]?.[0];
    const wage = data.umk?.info[r.code];
    const costCell = el("td",total ? rupiah(total) : "—");
    const wageCell = el("td",wage ? wage.basis+" "+rupiah(wage.amount) : "—");
    if (r.needsReview) wageCell.append(el("br"),reviewMark());
    costCell.dataset.label = "Rata-rata BPS";
    wageCell.dataset.label = "Upah 2026";
    tr.append(name,el("td",p.name),costCell,wageCell);
    return tr;
  }));
}
$("prev").onclick = () => {page--; showTable();};
$("next").onclick = () => {page++; showTable();};

let matches = [], cursor = -1;
function openOptions() {
  const text = region ? "" : query.value.toLowerCase().trim();
  matches = text ? searchAreas(filtered,text,r=>parent(r).name) : filtered;
  cursor = -1;
  query.removeAttribute("aria-activedescendant");
  $("choices").hidden = false;
  query.setAttribute("aria-expanded","true");
  $("showOptions").setAttribute("aria-expanded","true");
  $("matches").textContent = matches.length ? matches.length+" wilayah"+(province?" · "+province.name:"") : province?"Nama daerahnya belum ketemu di "+province.name+". Ubah provinsi untuk mencari di tempat lain.":"Nama daerahnya belum ketemu. Coba cek ejaan atau pilih provinsinya dulu.";
  $("options").replaceChildren(...matches.map((r,i)=>{
    const row = el("div",r.name);
    row.setAttribute("role","option");
    row.setAttribute("aria-selected","false");
    row.id = "option-"+i;
    row.dataset.code = r.code;
    if (!province) row.append(el("small",parent(r).name));
    if (r.needsReview) row.append(reviewMark());
    row.onclick = () => {
      choose(r);
      $("salary").focus({preventScroll:true});
      $("salary").scrollIntoView({block:"nearest"});
    };
    return row;
  }));
  const chosen=region ? matches.indexOf(region) : -1;
  if (chosen>=0) {
    cursor=chosen;
    const option=$("option-"+cursor);
    option.setAttribute("aria-selected","true");
    query.setAttribute("aria-activedescendant",option.id);
    $("options").scrollTop=option.offsetTop-$("options").offsetTop;
  } else $("options").scrollTop=0;
}
function closeOptions() {
  $("choices").hidden = true;
  query.setAttribute("aria-expanded","false");
  $("showOptions").setAttribute("aria-expanded","false");
  query.removeAttribute("aria-activedescendant");
  cursor = -1;
}
query.onfocus = () => {
  if (region) query.select();
  openOptions();
};
query.onclick = () => {
  if (region) query.select();
  openOptions();
};
query.oninput = () => {
  if (region) {
    region = null;
    query.title = "";
    if (!$("useOwn").checked) clearBasis();
    render();
  }
  error(query,"placeError","");
  openOptions();
};
$("showOptions").onmousedown = e => e.preventDefault();
$("showOptions").onclick = () => {
  if ($("choices").hidden) {
    query.focus();
    openOptions();
  } else closeOptions();
};
document.addEventListener("pointerdown",event=>{
  if (!$("picker").contains(event.target)) closeOptions();
});
document.addEventListener("focusin",e=>{
  if (!$("picker").contains(e.target)) closeOptions();
});
query.onkeydown = event => {
  const k = event.key;
  if (k==="Escape" || k==="Tab") closeOptions();
  else if (k==="ArrowDown" || k==="ArrowUp") {
    event.preventDefault();
    if ($("choices").hidden) openOptions();
    if (!matches.length) return;
    $("option-"+cursor)?.setAttribute("aria-selected","false");
    cursor = k==="ArrowDown" ? (cursor+1)%matches.length : (cursor<=0 ? matches.length : cursor)-1;
    const active = $("option-"+cursor);
    active.setAttribute("aria-selected","true");
    query.setAttribute("aria-activedescendant",active.id);
    active.scrollIntoView({block:"nearest"});
  } else if (k==="Enter" && !$("choices").hidden && matches.length) {
    event.preventDefault();
    $("option-"+Math.max(0,cursor)).click();
  }
};

function error(input, id, message) {
  $(id).textContent = message;
  input.setAttribute("aria-invalid",String(!!message));
}
function update(validate=false) {
  const salary = parseRupiah($("salary").value);
  const fallback = region && !region.local;
  const own = region && $("useOwn").checked;
  const khl = region && $("useKhl").checked;
  const amountKhl = region && data.stats?.provinces[province.code]?.khl;
  $("khlName").textContent="KHL provinsi · "+(amountKhl?rupiah(amountKhl):failures.has("stats")?"Tidak tersedia":"Memuat…");
  $("surveyNote").textContent=surveyNote;
  const proxy = region && $("useProvince").checked;
  const source = proxy ? data.provinsi : data.lokal;
  const entry = proxy ? source?.rows[province.code] : fallback ? undefined : source?.rows[region?.code];
  const archive=data.lokal?.history[region?.code];
  const useHistory=archive && $("useHistory").checked;
  const expense = khl ? amountKhl : own ? parseRupiah($("own").value) : useHistory ? archive.total : entry?.[0];
  const ref = data.umk?.info[region?.code];
  const wage = ref?.amount;
  const net = calculate(salary,expense);
  $("alternatives").hidden = $("adjustHome").hidden = $("estimate").hidden = !region;
  if(!region) $("adjustHome").open=false;
  if(region&&!expense&&!own&&(!khl||failures.has("stats"))) $("adjustHome").open=true;
  $("estimate").querySelector("span").textContent=khl?"Kebutuhan Hidup Layak (KHL) provinsi":own?"Pengeluaran pribadi":useHistory?"Pengeluaran arsip "+archive.year:proxy?"Rata-rata BPS provinsi per orang":"Rata-rata BPS per orang";
  $("estimate").querySelector("strong").textContent=expense?rupiah(expense)+" / bulan":"Pilih atau isi biaya hidup";
  $("localOption").hidden = !!fallback;
  $("localName").textContent = "Rata-rata BPS daerah ini"+(data.lokal?.rows[region?.code]?" · "+rupiah(data.lokal.rows[region.code][0]):"");
  $("basisTitle").textContent = fallback ? "Pengeluaran lokal Maret 2025 belum tersedia":"Acuan pengeluaran";
  $("archiveOption").hidden=!archive;
  if (archive) $("archiveNote").textContent="Arsip lokal "+archive.year+" · "+rupiah(archive.total)+" (harga belum disesuaikan dengan inflasi)";
  $("useProvince").parentElement.hidden = !region;
  $("reviewNotice").hidden = !region?.needsReview;
  $("reviewNotice").textContent = region?.needsReview ? ""+reviewReason(region) : "";
  $("useWage").hidden = !wage;
  if (wage) $("useWage").textContent="Coba hitung dari "+ref.basis+" · "+rupiah(wage);
  $("ownBox").hidden = !own;
  $("useProvince").disabled = !data.provinsi;
  $("provName").textContent = region ? "Rata-rata BPS Provinsi "+province.name+ (data.provinsi ? " · "+rupiah(data.provinsi.rows[province.code][0]) : " (tidak tersedia)") : "";
  const invalid = (id,label) => {
    const digits=$(id).value.replace(/^Rp\s*/i,"").replaceAll(".","");
    if (/^\d+$/.test(digits) && Number(digits)>Number.MAX_SAFE_INTEGER)
      return "Batas "+label+" yang bisa dihitung adalah "+rupiah(Number.MAX_SAFE_INTEGER)+".";
    return "Isi "+label+" lebih dari Rp0 tanpa desimal, misalnya 4.000.000.";
  };
  if (validate) {
    error(query,"placeError",region ? "" : "Pilih kabupaten atau kota dari daftar.");
    error($("salary"),"salaryError",salary ? "" : invalid("salary","gaji"));
    error($("own"),"ownError",(fallback || own) && !expense ? (own ? invalid("own","pengeluaran") : "Pilih acuan pengeluaran.") : "");
  }
  $("share").hidden = !net || expense > salary || !salary;
  if (!$("share").hidden) {
    const percent = Math.round(expense / salary * 100);
    $("spent").value = percent;
    $("spentLabel").textContent = "Biaya hidup " + percent + "%";
    $("leftLabel").textContent = "Sisa " + (100-percent) + "%";
  }
  $("netLabel").textContent = (net?.label==="Defisit"?"Kekurangan":net?.label ?? "Sisa")+" per bulan";
  $("netAmount").textContent = net ? rupiah(net.amount) : "—";
  $("result").classList.toggle("negative",net?.label==="Defisit");
  $("summary").textContent = net ? rupiah(salary)+" − "+rupiah(expense)+" · "+region.name :
    (fallback || own) && !expense ? "Isi pengeluaran bulananmu atau pilih biaya dari daerahmu." : "Gaji bersih dikurangi biaya hidup bulanan.";
  $("costValue").textContent = expense ? rupiah(expense) : "—";
  const cost = $("costSource");
  if (!region) cost.textContent = "KHL provinsi · Desember 2025";
  else if (khl && amountKhl) cost.replaceChildren("KHL "+province.name+" · Desember 2025 · ",link("Kemnaker melalui detikFinance (detikcom)",data.stats.sources.khl));
  else if (khl) cost.textContent=failures.has("stats")?"KHL gagal dimuat. Coba lagi atau pilih acuan lain.":"Memuat KHL…";
  else if (own) cost.textContent = "Pengeluaran pribadi · Per bulan";
  else if (useHistory) cost.replaceChildren("Arsip "+region.name+" · ",link("BPS "+archive.year+" ↗",archive.url)," · harga belum disesuaikan dengan inflasi");
  else if (entry) {
    const level = proxy ? "Referensi Provinsi "+province.name : region.name;
    cost.replaceChildren(level+" · Rata-rata per orang · ",link("Susenas BPS, Maret 2025 ↗", source.sources[entry[1]]));
  } else cost.textContent = fallback ? "Pengeluaran lokal belum terverifikasi." : "Pengeluaran lokal tidak dapat dimuat.";
  $("wageLabel").textContent = ref ? (ref.basis==="UMK"?"UMK 2026":"UMP 2026") : "Upah minimum 2026";
  $("wageValue").textContent = wage ? rupiah(wage) : "—";
  const info = $("wageSource");
  if (!region) info.textContent = "Upah minimum hanya untuk pembanding. Sisa gajimu dihitung dari gaji yang kamu isi.";
  else if (ref) {
    info.replaceChildren(ref.basis==="UMP" ? "Upah minimum provinsi · " : "Per bulan · ",
      link(ref.source+" ↗",ref.url), Number.isInteger(wage)?"":" · Simulasi dibulatkan ke atas ke rupiah penuh.");
    if (ref.amountUrl && ref.amountUrl!==ref.url) info.append(" · ",link("Nominal UMP ↗",ref.amountUrl));
    if (ref.scopeUrl && ref.scopeUrl!==ref.url && ref.scopeUrl!==ref.checkUrl)
      info.append(" · ",link("Cakupan daerah ↗",ref.scopeUrl));
    if (ref.checkUrl) info.append(" · ",link("Pembanding magang no. "+ref.checkNo+" ↗",ref.checkUrl));
    if (ref.note) info.append(" · "+ref.note);
  }
  else info.textContent = "Data upah belum dimuat.";
}

for (const input of [$("salary"),$("own")]) {
  input.oninput = () => {
    error(input,input.id+"Error","");
    update();
  };
  input.onblur = () => {
    const value = parseRupiah(input.value);
    if (value) input.value = rupiah(value).slice(2);
  };
}
$("alternatives").onchange = () => {

  error($("own"),"ownError","");
  update();
};
$("form").onsubmit = e => {
  e.preventDefault();
  closeOptions();
  update(true);
  if (!region) query.focus();
  else if (!parseRupiah($("salary").value)) $("salary").focus();
  else if ($("ownError").textContent) { $("adjustHome").open=true; ($("ownBox").hidden ? $("useOwn") : $("own")).focus(); }
  else {
    document.activeElement.blur();
    if (!desktop.matches) $("result").scrollIntoView({block:"start"});
  }
};
function reset(all=true) {
  if (all) tools.clear();
  $("exploreMap").open=false;
  compactMap=false;
  setCollapsed(false);
  $("form").reset();
  clearBasis();
  error($("salary"),"salaryError","");
  filter("");
  if (!all) tools.detachHome();
  $("fitMap").click();
}
$("useWage").onclick = () => {
  const wage=data.umk?.info[region?.code];
  if (wage) tools.simulateWage(Math.ceil(wage.amount),wage.basis);
};
const tools = setupWorkspace({data,load,reset,initial:()=>({
  prov:province?.code, region:region?.code, salary:parseRupiah($("salary").value),
  own:$("useOwn").checked ? parseRupiah($("own").value) : null,
  history:$("useHistory").checked ? data.lokal?.history[region?.code]?.year : null,
  local:$("useLocal").checked, province:$("useProvince").checked
})});
$("reset").onclick = () => reset(false);
window.addEventListener("pageshow",e=>{ if (e.persisted) reset(); });
$("form").reset();
for (const key of [...Object.keys(labels),"indonesia"]) load(key);

const entryFeature = location.hash.slice(1);
if (["advanced","budget","compare","equal","ideal","stats"].includes(entryFeature)) {
  document.querySelector('.toolCard[data-mode="'+entryFeature+'"]').click();
}
