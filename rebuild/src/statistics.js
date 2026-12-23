import {rupiah} from "./money.js";
import {syncChoices,disclosure,reviewReason, choice, options, row, link, number, sorted} from "./widgets.js";

const $ = id => document.getElementById(id);
const palette = ["#b2e3d8","#6ccac0","#209990","#00696e","#123c58"];
const missing = "Belum tersedia";
const definitions = {
  wage:["Upah minimum","",rupiah],
  cost:["Pengeluaran per orang dari BPS","Maret 2025",rupiah],
  khl:["Kebutuhan hidup layak","Desember 2025",rupiah],
  gap:["Selisih upah minimum provinsi dan KHL","2026 dan Des. 2025",v=>(v<0?"−":"")+rupiah(Math.abs(v))],
  ipm:["Indeks pembangunan manusia","2025",number],
  tpt:["Pengangguran terbuka","Agustus 2025",v=>number(v)+"%"],
  poverty:["Penduduk miskin","Maret 2025",v=>number(v)+"%"]
};
const show=(key,value)=>value==null ? missing : definitions[key][2](value);
const keysOf=local=>Object.keys(definitions).filter(k=>!local || !["khl","gap"].includes(k));
const wageName=local=>local?"UMK":"UMP";
const title=(key,local,year)=>key==="wage"?wageName(local)+" "+year:definitions[key][0]+" · "+definitions[key][1];

export function statistic(data,code,key,year=2026) {
  const local=code.includes(".");
  const record=(local?data.stats.districts:data.stats.provinces)[code];
  if (key==="cost") return (local?data.lokal:data.provinsi).rows[code]?.[0];
  if (local && key==="wage" && Number(year)===2026 && data.umk) return data.umk.rows[code];
  if (!record) return;
  if (key==="wage") return local ? record.umk[year-2024] : record.ump[year-2021];
  if (key==="gap") return record.ump.at(-1)-record.khl;
  return record[key];
}

function profile(data,area,year) {
  const c=area.code, local=!!area.provinceCode;
  const {sources,jabar}=data.stats;
  const source=local?jabar:sources, survey=local?data.lokal:data.provinsi;
  const wage=local?data.stats.districts[c]?.umk:data.stats.provinces[c].ump;
  const refs=[];
  const pay=data.umk.info[c];
  if (pay && !wage) refs.push(link(pay.url,pay.basis+" 2026 · "+pay.source));
  if (pay?.scopeUrl && pay.scopeUrl!==pay.url && pay.scopeUrl!==pay.checkUrl)
    refs.push(link(pay.scopeUrl,"Cakupan daerah"));
  if (pay?.checkUrl) refs.push(link(pay.checkUrl,"Pembanding magang no. "+pay.checkNo));
  const archive=local && data.lokal.history[c];
  if (archive) refs.push(link(archive.url,"Arsip BPS "+archive.year+" · "+rupiah(archive.total)));
  if (survey.rows[c]) refs.push(link(survey.sources[survey.rows[c][1]],"Susenas"));
  if (wage) {
    if (local) refs.push(...[2024,2025,2026].map(y=>link((y===2026?jabar:sources)["umk"+y],"JDIH "+y)));
    else refs.push(link(sources.old,"BPS tabel 14.6"),link(data.stats.provinces[c].umpSource || sources.ump,"UMP 2026"),link(sources.khl,"KHL · detikFinance (detikcom)"));
    refs.push(link(source.ipm,"IPM"),link(source.tpt,"TPT"),link(source.poverty,"Kemiskinan"));
  }
  const first=local?2024:2021;
  const chart=wage ? `<h4>Tren ${wageName(local)} per bulan</h4>
    ${wage.map((value,i)=>{
      const previous=wage[i-1];
      const change=previous && value ? (value/previous-1)*100 : null;
      return `<div class="trend"><b>${first+i}</b><div>
        <div>${show("wage",value)} ${change==null?"":`<small>${change>0?"+":""}${number(change)}%</small>`}</div>
        ${value?`<progress value="${value}" max="6000000" aria-label="Upah ${first+i}"></progress>`:""}</div></div>`;
    }).join("")}
    <p class="hint">Persentase menunjukkan perubahan dari tahun sebelumnya. Skala Rp0–6 juta.</p>` :
    (pay.basis==="UMP" ? "<p>Acuan UMP 2026 "+rupiah(pay.amount)+". Tidak masuk peringkat UMK.</p>" : "<p>Riwayat UMK 2024–2025 belum tersedia.</p>");
  return `<article class="card panel"><h3>${area.name}</h3>
    ${pay?.needsReview?'<p class="reviewNotice">Upah 2026 perlu verifikasi. '+reviewReason(pay)+'</p>':""}
    ${keysOf(local).map(key=>row(title(key,local,year),show(key,statistic(data,c,key,year)))).join("")}
    ${chart}
    ${pay?.note ? `<p class="hint">${pay.note}</p>` : ""}
    <p class="hint">${refs.length ? "Sumber · "+refs.join(" · ") : "Belum ada angka terverifikasi untuk wilayah ini."}</p>
    </article>`;
}

export function statistics(root,{data,load,initial,homeRegion},simulate) {
  const {regions,provinces}=data.wilayah;
  const focus=initial().region;
  root.innerHTML=`<div class="dataGrid"><section class="card panel dataControls"><div class="filters">
    ${choice("scope","Provinsi")}${choice("indicator","Data apa yang mau kamu lihat?")}${choice("primaryArea","Wilayah pilihan")}
    </div>
    <p class="hint" id="scopeNotice" role="status"></p><details id="dataOptions">${disclosure("Tahun dan urutan")}<div class="inputs">${choice("year","Tahun upah")}${choice("order","Urutkan dari")}</div></details>
    <p id="count"></p><div id="rankList" tabindex="0" aria-label="Urutan wilayah"></div>
    <details id="optionalMap">${disclosure("Lihat peta")}
    <div class="geoHead"><h3 id="indicatorTitle"></h3><button id="drill" class="outline"></button></div>
    <div id="geoView"></div>
    <div id="scale"></div>
    <div class="geoHead"><p id="geoHint"></p><button class="outline" id="useArea" hidden>Hitung gaji di sini</button></div>
    <p class="hint">${link("https://www.openstreetmap.org/copyright","© OpenStreetMap contributors")} · ${link("https://opendatacommons.org/licenses/odbl/1-0/","ODbL 1.0")} · ${link("https://github.com/ahsa29/kpu-osm-boundaries-2026","KPU OSM 2026")}, batas disederhanakan.</p>
    </details></section>
    <section class="dataResult"><div class="answer" aria-live="polite"><h3 id="regionTitle"></h3><strong id="regionValue"></strong><p id="regionMetric"></p><p id="provincialWage" hidden></p></div>
    <details id="regionCompare" class="card panel">${disclosure("Bandingkan wilayah")}${choice("secondaryArea","Bandingkan dengan daerah mana?")}</details>
    <div id="profiles" class="split"></div>
    <details class="manual">${disclosure("Gimana cara membaca peringkat dan warna peta?")}
      <p>Kami membandingkan sesama provinsi atau sesama kabupaten/kota pada periode yang sama. Daerah dengan angka yang sama berbagi peringkat. Daerah abu-abu belum punya data dan tidak ikut dihitung.</p><p>Lima warna menunjukkan kelompok nilai dari terendah sampai tertinggi. Tiap kelompok punya lebar rentang yang sama. Semua tahun memakai batas wilayah 2026.</p>
      <p>Angka provinsi bersumber dari BPS dan KHL Kemnaker yang diberitakan detikFinance (detikcom). Selisih UMP 2026 dengan KHL Desember 2025 membandingkan dua periode dan hanya memberi konteks. UMP lama di Tanah Papua dapat meliputi daerah sebelum pemekaran. Kalau data tahun sebelumnya belum tersedia, kami tampilkan “Belum tersedia”.</p>
      <p>Pengeluaran Susenas Maret 2025 tersedia untuk 514 kabupaten/kota. UMK 2026 tersedia di 253 wilayah. UMK 2024–2025, IPM, tingkat pengangguran terbuka (TPT) dan persentase penduduk miskin tingkat kabupaten/kota mencakup 27 wilayah Jawa Barat. Estimasi dan referensi provinsi tidak masuk peringkat lokal. Rata-rata pengeluaran bukan patokan minimum.</p>
    </details></section></div>`;
  const heading=root.querySelector(".dataResult .answer");
  const size=matchMedia("(max-width:940px)");
  function placeHeading(){
    if(size.matches) $("count").before(heading);
    else root.querySelector(".dataResult").prepend(heading);
  }
  placeHeading();
  const observer=new ResizeObserver(()=>{if(!root.isConnected)observer.disconnect();else if(size.matches!==heading.parentElement.classList.contains("dataControls"))placeHeading()});
  observer.observe(root);
  const scope=$("scope"), indicator=$("indicator"), year=$("year"), order=$("order");
  const primary=$("primaryArea"), second=$("secondaryArea");
  let list,local,ticket=0;
  const selection=()=>list.find(a=>a.code===primary.value);
  options(scope,[["","Indonesia · provinsi"],...sorted(provinces)]);
  options(order,[["desc","Tertinggi"],["asc","Terendah"]]);
  const value=c=>statistic(data,c,indicator.value,+year.value);
  function detail() {
    const a=selection(), b=list.find(o=>o.code===second.value);
    syncChoices(root);
    const ref=data.umk.info[a.code];
    const fallback=$("provincialWage");
    fallback.hidden=!(local && indicator.value==="wage" && +year.value===2026 &&
      value(a.code)==null && ref?.basis==="UMP" && ref.amount>0);
    fallback.textContent=fallback.hidden?"":"Acuan UMP 2026 · "+rupiah(ref.amount)+
      (ref.needsReview?" · Perlu verifikasi":"")+". Tidak masuk peringkat UMK.";
    $("regionTitle").textContent=a.name;
    $("regionValue").textContent=show(indicator.value,value(a.code));
    const gap=value(a.code);
    $("regionMetric").textContent=indicator.value==="gap" && gap!=null ?
      (gap===0?"UMP 2026 sama dengan KHL Desember 2025.":"UMP 2026 lebih "+(gap<0?"rendah ":"tinggi ")+rupiah(Math.abs(gap))+" dari KHL Desember 2025.") :
      title(indicator.value,local,year.value);
    $("profiles").innerHTML=profile(data,a,+year.value)+(b?profile(data,b,+year.value):"");
    $("geoHint").textContent=a.name+" · "+show(indicator.value,value(a.code));
    $("useArea").hidden=!local;
    $("drill").textContent=local?"Kembali ke Indonesia":"Lihat kabupaten/kota";
    for (const target of root.querySelectorAll("[data-area]")) target.classList.toggle("picked",target.dataset.area===a.code);
  }
  function select(code) {
    primary.value=code;
    if (second.value===code) second.value="";
    for (const option of second.options) option.disabled=option.value===code;
    detail();
  }
  async function render() {
    const turn=++ticket;
    const key=indicator.value, sort=order.value==="asc"?1:-1;
    year.disabled=key!=="wage";
    year.closest("label").hidden=year.disabled;
    $("drill").disabled=!local && (["khl","gap"].includes(key) || (key==="wage" && +year.value<2024));
    $("drill").title=$("drill").disabled?"Data ini hanya tersedia di tingkat provinsi untuk tahun yang kamu pilih.":"";
    if ($("drill").disabled) $("scopeNotice").textContent=$("drill").title;
    const rows=list.map(r=>({...r,value:value(r.code)})).filter(o=>o.value!=null)
      .sort((a,b)=>sort*(a.value-b.value)||a.code.localeCompare(b.code));
    const min=Math.min(...rows.map(r=>r.value)), max=Math.max(...rows.map(r=>r.value));
    $("dataOptions").querySelector("summary").firstChild.textContent=(year.disabled?"":year.value+" · ")+order.selectedOptions[0].textContent;
    $("indicatorTitle").textContent=title(key,local,year.value);
    $("count").textContent=rows.length+" dari "+list.length+" "+(local?"kabupaten/kota":"provinsi")+" memiliki data.";
    if (rows.length) {
      const mid=Math.floor(rows.length/2);
      const median=rows.length%2 ? rows[mid].value : (rows[mid-1].value+rows[mid].value)/2;
      $("count").textContent+=" Nilai tengah dari daerah yang punya data adalah "+show(key,median)+".";
    }
    const ranks=$("rankList");
    ranks.replaceChildren();
    let rank=0;
    rows.forEach((r,i)=>{
      if (!i || rows[i-1].value!==r.value) rank=i+1;
      const btn=document.createElement("button");
      btn.dataset.area=r.code;
      btn.innerHTML=`<small>${rank}</small><span>${r.name}${r.needsReview && key==="wage" && +year.value===2026?'<br><span class="reviewMark">Perlu verifikasi</span>':""}</span><b>${show(key,r.value)}</b>`;
      btn.onclick=()=>select(r.code);
      ranks.append(btn);
    });
    if (!rows.length) {
      ranks.textContent="Data ini belum tersedia untuk kabupaten/kota. Coba lihat data provinsi. ";
      if (local) {
        const link=document.createElement("button");
        const p=provinces.find(p=>p.code===scope.value);
        link.textContent="Lihat "+p.name+" · "+show(key,value(p.code));
        link.onclick=()=>$("drill").click();
        link.className="outline";
        $("count").append(document.createElement("br"),link);
      }
    }
    ranks.scrollTop=0;
    $("scale").innerHTML=(rows.length?`<span>${show(key,min)}</span><div class="ramp"></div><span>${show(key,max)}</span>`:"")+'<span class="nodata">Tanpa data</span>';
    const view=$("geoView");
    view.textContent="Memuat peta…";
    detail();
    const layer=!local?"indonesia":scope.value==="32"?"jabar":"peta"+scope.value;
    await load(layer);
    if (turn!==ticket || !root.isConnected) return;
    const geo=data[layer];
    if (!geo) {
      view.innerHTML='<p>Peta tidak dapat dimuat. Daftar tetap tersedia.</p><button class="outline">Coba lagi</button>';
      view.querySelector("button").onclick=render;
      return;
    }
    view.innerHTML=`<svg viewBox="-150 -150 ${geo.width+300} ${geo.height+300}" role="img" aria-label="Peta data daerah. Gunakan daftar wilayah untuk memilih dengan keyboard."></svg>`;
    const svg=view.firstElementChild;
    for (const r of list) {
      const v=value(r.code);
      const bin=max===min ? 2 : Math.min(4,Math.floor((v-min)*5/(max-min)));
      const path=document.createElementNS(svg.namespaceURI,"path");
      path.setAttribute("d",geo.paths[r.code]);
      path.setAttribute("fill",v==null?"#ccd8e4":palette[bin]);
      path.dataset.area=r.code;
      path.classList.toggle("picked",r.code===primary.value);
      path.onclick=()=>select(r.code);
      path.onpointerenter=()=>{$("geoHint").textContent=r.name+" · "+show(key,v)};
      path.onpointerleave=()=>{$("geoHint").textContent=selection().name+" · "+show(key,value(primary.value))};
      svg.append(path);
    }
  }
  function changeScope(preferred) {
    const previousYear=year.value, previousKey=indicator.value;
    local=!!scope.value;
    list=local ? regions.filter(r=>r.provinceCode===scope.value):provinces;
    options(indicator,keysOf(local).map(k=>[k,k==="wage"?wageName(local):definitions[k][0]]),
      previousKey || "wage");
    options(year,(local?[2026,2025,2024]:[2026,2025,2024,2023,2022,2021]).map(v=>[v,v]),previousYear);
    const changed=local && (previousKey!==indicator.value || (indicator.value==="wage" && previousYear!==year.value));
    $("scopeNotice").textContent=changed?"Pilihan sebelumnya hanya tersedia di tingkat provinsi. Sekarang menampilkan "+title(indicator.value,true,year.value)+".":"";
    primary.closest("label").firstChild.textContent=local?"Kabupaten/kota":"Provinsi pilihan";
    const choices=sorted(list);
    options(primary,choices,preferred||"32");
    options(second,[["","Pilih pembanding…"],...choices]);
    for (const option of second.options) option.disabled=option.value===primary.value;
    render();
  }
  $("useArea").onclick=()=>simulate(primary.value);
  scope.onchange=()=>changeScope();
  $("drill").onclick=()=>{
    const code=local?scope.value:primary.value;
    scope.value=local?"":code;
    changeScope(local?code:focus);
  };
  primary.onchange=()=>select(primary.value);
  second.onchange=detail;
  indicator.onchange=year.onchange=order.onchange=()=>{$("scopeNotice").textContent="";render()};
  if(homeRegion) scope.value=homeRegion.slice(0,2);
  changeScope(homeRegion||focus?.slice(0,2));
}
