import {planner} from "./planner.js";
import {statistics} from "./statistics.js";

const $ = id => document.getElementById(id);
const questions = {
  advanced:"Berapa gaji yang masuk ke rekening?",
  budget:"Berapa biaya hidupmu sebulan?",
  compare:"Tawaran mana yang menyisakan lebih banyak uang?",
  equal:"Kalau pindah daerah, berapa gaji yang setara?",
  ideal:"Berapa gaji bersih yang kamu butuhkan supaya bisa menabung?",
  stats:"Berapa upah dan biaya hidup di daerahmu?"
};
const subtitles = {
  advanced:"Pilih Kotor kalau gajimu belum dipotong pajak dan BPJS. Kalau sudah tahu jumlah yang masuk ke rekening, pilih Bersih.",
  budget:"Kami mulai dari Kebutuhan Hidup Layak (KHL) provinsimu. Angkanya sama untuk semua kabupaten dan kota di provinsi itu.",
  compare:"Bandingkan uang yang tersisa setelah biaya hidup di dua tempat.",
  equal:"Bandingkan dua pilihan untuk menjaga daya beli atau sisa uangmu setelah pindah.",
  ideal:"Pilih daerah dan tentukan berapa persen gaji yang mau kamu tabung tiap bulan.",
  stats:"Pilih provinsi dan daerah untuk melihat upah atau biaya hidup."
};

export function setupWorkspace(context) {
  const home = document.querySelector("main"), space = $("workspace"), screen = $("screen");
  let version = 0, current="home", draft={}, homeState={}, extras={};
  // One shared origin, separate second scenarios. Data never leaves this tab.
  function capture() {
    if (!$("plan")) return;
    const previousPlace=draft.aplace;
    const fields=Object.fromEntries([...$("plan").querySelectorAll("input[id],select[id]")]
      .filter(el=>el.type!=="checkbox").map(el=>[el.id,el.value]));
    extras[current]=Object.fromEntries(Object.entries(fields).filter(([key])=>key.startsWith("b")));
    for (const [key,value] of Object.entries(fields)) if (!key.startsWith("b")) draft[key]=value;
    if (!("ajkn" in fields) && !draft.awork && previousPlace!==draft.aplace) draft.ajkn="";
  }
  const reset=$("clearAll");
  const shortcuts=home.querySelector(".moreTools");
  const grid=shortcuts.querySelector(".toolGrid");
  const cards=[...grid.children];
  $("clearAll").onclick=()=>{ $("resetDialog").returnValue=""; $("resetDialog").showModal(); };
  $("resetDialog").querySelector("form").onsubmit=event=>{
    event.preventDefault();
    $("resetDialog").close();
    if (event.submitter?.value!=="reset") return;
    const mode=current;
    context.reset();
    open(mode);
  };
  function mark(mode) {
    grid.replaceChildren(...cards.filter(card=>card.dataset.mode!==mode));
    if(mode==="home") $("exploreMap").before(shortcuts);
    else space.append(shortcuts);
    space.dataset.feature=mode;
  }
  function hide() {
    version++;
    space.hidden=true;
    home.hidden=false;
    screen.replaceChildren();
  }
  function clear() {
    current="home"; mark("home"); draft={}; homeState={}; extras={};
    hide();
  }
  async function open(mode,override=null) {
    if (current===mode && !override) return;
    capture();
    const base=context.initial();
    const homeRegion=current==="home"?base.region:null;
    const oldWork=draft.awork||draft.aplace;
    if (current==="home") {
      if (base.region!==homeState.region || base.prov!==homeState.prov ||
          base.local!==homeState.local || base.history!==homeState.history || base.own!==homeState.own || base.province!==homeState.province) {
        draft.aprov=base.region?.slice(0,2)||base.prov;
        draft.aplace=base.region||"";
        draft.abasisCost=base.own?"own":base.history?"history"+base.history:base.province?"province":base.local?"local":"khl";
        if (base.own) draft.atotal=base.own;
      }
      if (base.salary!==homeState.salary && (base.salary || homeState.salary))
        Object.assign(draft,{apay:base.salary||"",atype:"net"});
      homeState=base;
    }
    if (override) Object.assign(draft,override);
    if (oldWork!==(draft.awork||draft.aplace) && override?.ajkn==null) draft.ajkn="";
    current=mode;
    mark(mode);
    hide();
    const request = version;
    window.scrollTo(0,0);
    if (mode==="home") {
      $("calcTitle").setAttribute("tabindex","-1");
      $("calcTitle").focus({preventScroll:true});
      return;
    }
    home.hidden=true;
    space.hidden=false;
    const subtitle=subtitles[mode];
    screen.innerHTML=`<div class="toolTitle"><div><h2 tabindex="-1">${questions[mode]}</h2><p>${subtitle}</p></div></div>
      <div id="feature" aria-live="polite">Memuat data…</div>
      <p class="note">Hitunganmu tetap di perangkat ini. Isianmu bisa dipakai lagi saat pindah fitur di tab ini. Pilih Hapus semua isian atau muat ulang halaman untuk mulai lagi.</p>`;

    screen.querySelector(".toolTitle").append(reset);
    screen.querySelector("h2").focus({preventScroll:true});
    const needed=["wilayah","lokal","provinsi","umk","stats"];
    await Promise.all(needed.map(context.load));
    if (request!==version) return;
    const root=$("feature");
    if (needed.some(k=>!context.data[k])) {
      root.innerHTML='<p>Data belum bisa dimuat atau diperiksa. Coba lagi.</p><button class="outline">Coba lagi</button>';
      root.querySelector("button").onclick=()=>open(mode,{});
      return;
    }
    root.removeAttribute("aria-live");
    if (mode==="stats") statistics(root,{...context,homeRegion,initial:()=>({region:draft.aplace})},code=>{
      open("advanced",{aprov:code.slice(0,2),aplace:code,abasisCost:["own","items"].includes(draft.abasisCost)?draft.abasisCost:undefined});
    });
    else planner(root,context.data,mode,{...draft,...extras[mode]});
  }
  for (const button of document.querySelectorAll("[data-mode]")) button.onclick=()=>open(button.dataset.mode);
  for (const card of cards) card.hidden=false;
  mark("home");
  return {clear,detachHome:()=>{homeState=context.initial()},simulateWage:(wage,basis)=>{
    const base=context.initial();
    open("advanced",{aprov:base.region.slice(0,2),aplace:base.region,apay:wage,atype:"gross",
      aworkProv:"",awork:"",ajkn:basis==="UMP"?wage:"",abonus:"",abasisCost:base.own?"own":base.history?"history"+base.history:base.province?"province":base.local?"local":"khl",atotal:base.own||""});
  }};
}
