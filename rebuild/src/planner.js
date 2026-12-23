import {maxMoney} from "./tax.js";
import {amount, ideal, equivalent} from "./finance.js";
import {calculate, rupiah} from "./money.js";
import {surveyNote,syncChoices,icon,disclosure,reviewReason, choice, field, options, row, link, months, sorted, number} from "./widgets.js";
import {payForm, initPay, payResult, taxNotes} from "./payroll-view.js";

const $ = id => document.getElementById(id);
const items=["Makanan","Tempat tinggal","Listrik, air & internet","Transportasi","Kesehatan","Pendidikan","Cicilan","Biaya untuk tanggungan","Lainnya"];
const actions={advanced:"Hitung gaji bersih",budget:"Hitung biaya",ideal:"Hitung target gaji",compare:"Bandingkan",equal:"Hitung gaji setara"};

function fail(key,message) {
  const input=$(key);
  if (input.form?.dataset.preview==="true") throw new RangeError(message);
  for(let node=input.parentElement;node;node=node.parentElement) if(node.tagName==="DETAILS")node.open=true;
  input.setAttribute("aria-invalid","true");
  const hint=document.createElement("small");
  hint.className="error fieldError";
  hint.id=key+"ErrorInline";
  hint.textContent=message;
  (input.closest(".ctrl")||input).after(hint);
  input.setAttribute("aria-describedby",hint.id);
  input.focus();
  input.scrollIntoView({block:"center"});
  throw new RangeError(message);
}
function read(key,optional=false) {
  const value=amount($(key).value,optional);
  if (value===null) {
    const label=$(key).closest("label").firstChild.textContent;
    const digits=$(key).value.replace(/^Rp\s*/i,"").replaceAll(".","");
    if (/^\d+$/.test(digits) && Number(digits)>maxMoney) fail(key,label+" maksimal Rp1 triliun.");
    fail(key,label+(optional?" bisa dikosongkan atau diisi mulai dari Rp0.":" harus lebih dari Rp0.")+" Gunakan angka tanpa desimal, misalnya 4.000.000.");
  }
  return value;
}

function scenario(k,title,pay,mode) {
  const pair=mode==="compare"||mode==="equal";
  const costFields=`<div id="${k}costs" hidden>
      ${choice(k+"basisCost","Acuan pengeluaran bulanan")}
      <div id="${k}carry" class="explain" hidden>Kamu masih memakai biaya dari isian sebelumnya. Biayanya masih sama di daerah baru?
        <button type="button" class="outline" id="${k}changeBasis">Gunakan KHL provinsi</button></div>
      <p id="${k}survey" class="basisNote" role="status" hidden></p>
      <div id="${k}description" class="explain"></div>
      <div id="${k}single" hidden>${field(k+"total","Total pengeluaran bulanan (Rp)")}</div>
      <div id="${k}list" hidden>
        <div class="budgetItems">${items.slice(0,4).map((s,i)=>field(k+"item"+i,s+" (Rp)")).join("")}</div>
        <details id="${k}extra">${disclosure("Pengeluaran lainnya")}<div class="budgetItems">${items.slice(4).map((s,i)=>field(k+"item"+(i+4),s+" (Rp)")).join("")}</div></details>
        <div class="budgetTotal">Total per bulan<strong role="status" id="${k}subtotal"></strong></div>
        <p class="hint">Kolom kosong dihitung nol.</p></div>
    </div>`;
  return `<section class="scenario" id="${k}panel">
    ${pair?`<h3 tabindex="-1">${title}</h3>`:""}
    <div class="inputs">${choice(k+"prov","Provinsi")}${choice(k+"place","Kabupaten/kota")}</div>
    ${pay?payForm(k):""}
    ${mode==="ideal"?field("savings","Mau menabung berapa persen dari gaji bersih?","Mis. 20"):""}
    <p class="reviewNotice" id="${k}notice" hidden></p>
    ${pay?`<details class="workSettings" id="${k}workSettings">${disclosure("Lokasi kerja berbeda?")}<div class="inputs">${choice(k+"workProv","Provinsi tempat kerja")}
        <div id="${k}workBox" hidden>${choice(k+"work","Kabupaten/kota kerja")}</div></div></details>`:""}
    ${mode==="budget"?costFields:`<details id="${k}adjust" hidden>${disclosure("Sesuaikan biaya hidup")}${costFields}</details>`}
    <details class="fold" id="${k}wagePanel" hidden>${disclosure("Berapa upah minimum di daerah ini?")}<p class="hint" id="${k}wage"></p></details>
  </section>`;
}
function expenseChoices(data,region) {
  const p=region.provinceCode, c=region.code;
  const province=data.stats.provinces[p], sources=data.stats.sources;
  const entries={};
  entries.khl={label:"KHL provinsi",total:province.khl,description:`Kebutuhan hidup layak (KHL) · ${province.name} · Desember 2025. Memperhitungkan kebutuhan rumah tangga dan jumlah anggota yang bekerja. ${link(sources.khl,"Kemnaker melalui detikFinance (detikcom), sumber sekunder")}.`};
  function addSurvey(key,place,dataset,label) {
    const [total,index]=dataset.rows[place], [food,other]=data.stats.split[place];
    entries[key]={label,total,description:`${label} · ${link(dataset.sources[index],"Susenas BPS, Maret 2025")}. Rata-rata per orang. Makanan ${rupiah(food)} dan bukan makanan ${rupiah(other)}. Karena pembulatan, jumlah kedua angka bisa berbeda Rp1 dari total BPS.`};
  }
  if (data.lokal.rows[c]) addSurvey("local",c,data.lokal,"Rata-rata BPS daerah ini");
  else entries[""]={label:"Pilih acuan…",description:"Data lokal belum terverifikasi. Pilih acuan lain secara terpisah."};
  entries.items={label:"Isi satu per satu",description:"Jumlahkan pengeluaranmu. Data wilayah tidak ikut ditambahkan."};
  entries.own={label:"Isi total bulanan",description:"Gunakan total bulananmu sendiri."};
  addSurvey("province",p,data.provinsi,"Rata-rata BPS provinsi");
  const old=data.lokal.history[c];
  if (old) entries["history"+old.year]={
      label:"Arsip daerah ini · "+old.year, total:old.total,
      description:`${link(old.url,"BPS "+old.year)} · Rata-rata per orang pada ${old.year}. ${"Makanan "+rupiah(old.food)+", bukan makanan "+rupiah(old.other)+"."} Harga belum disesuaikan dengan inflasi. Cek tahunnya sebelum membandingkan.`
    };
  if (!data.lokal.rows[c]) {
    const kind=region.name.split(" ")[0], model=data.stats.model[kind];
    entries.model={label:"Estimasi eksperimental",total:Math.round(entries.province.total*model.factor),
      description:`Estimasi untuk ${kind.toLowerCase()} di ${province.name}. Rata-rata ${link(data.provinsi.sources[data.provinsi.rows[p][1]],"Susenas provinsi, Maret 2025")} × ${model.factor.toLocaleString("id-ID",{maximumFractionDigits:6})}, median rasio lokal terhadap provinsi dari ${model.n} wilayah sejenis. Galat absolut persentase median ${number(model.error)}% saat tiap provinsi diuji bergiliran di luar sampel. Semua ${kind.toLowerCase()} tanpa data di provinsi ini memperoleh angka sama. Hasil bisa jauh dari biayamu.`};
  }
  return entries;
}

function initScenario(k,data,pay,initial) {
  const {provinces,regions}=data.wilayah;
  const byCode=c=>regions.find(r=>r.code===c);
  const selected=byCode(initial[k+"place"]);
  const prov=$(k+"prov"), place=$(k+"place"), cost=$(k+"basisCost"), work=$(k+"work");
  const paused="Pilih wilayah…";
  let entries;
  const workProv=$(k+"workProv");
  const workplace=()=>pay && workProv.value ? work.value : place.value;
  let previousWork;
  function updateWork(code) {
    $(k+"workBox").hidden=!workProv.value;
    options(work,[["",paused],...sorted(regions.filter(r=>r.provinceCode===workProv.value))],code);
    updateWage();
  }
  const wage=()=>Math.ceil(data.umk.rows[workplace()]||0);
  function updateWage() {
    const area=byCode(workplace());
    const ref=data.umk.info[workplace()];
    $(k+"wagePanel").hidden=!area;
    const notice=$(k+"notice");
    notice.hidden=!ref?.needsReview;
    notice.textContent=ref?.needsReview?"Upah "+area.name+" perlu verifikasi. "+reviewReason(ref):"";
    $(k+"wage").innerHTML=area ? (ref.needsReview?'<span class="reviewMark">Upah perlu verifikasi</span> · ':"")+area.name+" · "+link(ref.url,ref.basis+" 2026 · "+ref.source)+" "+rupiah(ref.amount)+
      (wage()?". "+link(data.stats.provinces[area.provinceCode].umpSource || data.stats.sources.ump,"UMP "+data.stats.provinces[area.provinceCode].name+" 2026")+" "+rupiah(data.stats.provinces[area.provinceCode].ump.at(-1)):"")+
      (ref.scopeUrl && ref.scopeUrl!==ref.url && ref.scopeUrl!==ref.checkUrl?" · "+link(ref.scopeUrl,"Cakupan daerah"):"")+
      (ref.checkUrl?" · "+link(ref.checkUrl,"Pembanding magang no. "+ref.checkNo):"")+
      (ref.note?" · "+ref.note:"")+
      (Number.isInteger(ref.amount)?"":" · Simulasi memakai pembulatan ke atas ke rupiah penuh.") : "";
    if (pay) {
      if (previousWork && previousWork!==workplace()) $(k+"jkn").value="";
      previousWork=workplace();
      $(k+"base").hidden=!!wage();
      $(k+"basis").textContent=wage() ? "Dasar hitung BPJS Kesehatan memakai angka yang lebih tinggi antara gaji tetap dan UMK tempat kerja, maksimal Rp12 juta." :
        "Isi upah yang dipakai untuk menghitung iuran, bukan jumlah iurannya. Kalau kolom ini terisi dari UMP, cocokkan dengan slip gaji atau tanyakan ke HR. Batas hitungnya Rp12 juta.";
    }
  }
  function updateCost() {
    $(k+"single").hidden=cost.value!=="own";
    $(k+"list").hidden=cost.value!=="items";
    const info=entries[cost.value];
    const note=$(k+"survey");
    note.hidden=!(["local","province"].includes(cost.value)||cost.value.startsWith("history"));
    note.textContent=note.hidden?"":surveyNote;
    $(k+"description").hidden=["own","items"].includes(cost.value);
    $(k+"description").innerHTML=info.total ?
      `<strong>${rupiah(info.total)}</strong><details class="fold">${disclosure("Dari mana angka biaya hidup ini?")}<div>${info.description}</div></details>` : info.description;
  }
  function updatePlace(basis) {
    if (["own","items"].includes(cost.value) && basis===undefined) {
      basis=cost.value;
      $(k+"carry").hidden=false;
    }
    $(k+"costs").hidden=!place.value;
    if (place.value) {
      entries=expenseChoices(data,byCode(place.value));
      options(cost,Object.entries(entries).map(([key,e])=>[key,e.label]),basis);
      updateCost();
    }
    updateWage();
  }
  function updateProvince(code,basis) {
    options(place,[["",paused],...sorted(regions.filter(r=>r.provinceCode===prov.value))],code);
    place.disabled=!prov.value;
    updatePlace(basis);
  }
  if (pay) {
    options(workProv,[["","Sama dengan tempat tinggal"],...sorted(provinces)],initial[k+"workProv"]);
    workProv.onchange=()=>updateWork();
    updateWork(initial[k+"work"]);
    work.onchange=updateWage;
    initPay(k);
    $(k+"type").onchange=()=>{
      const gross=$(k+"type").value==="gross";
      $(k+"gross").hidden=!gross;
      const label=gross?"Gaji kotor per bulan":"Gaji bersih per bulan";
      $(k+"pay").closest("label").firstChild.textContent=label;
      $(k+"pay").setAttribute("aria-label",label+" (Rp)");
    };
    for (const field of ["type","pay","risk","status","when","bonus"]) {
      if (initial[k+field]!=null) $(k+field).value=initial[k+field];
    }
    $(k+"type").onchange();
  }
  options(prov,[["","Pilih provinsi…"],...sorted(provinces)],selected?.provinceCode||initial[k+"prov"]);
  updateProvince(selected?.code,initial[k+"basisCost"]);
  for (const field of ["total","jkn",...items.map((_,i)=>"item"+i)]) {
    if ($(k+field) && initial[k+field]!=null) $(k+field).value=initial[k+field];
  }
  if(items.slice(4).some((_,i)=>$(k+"item"+(i+4)).value))$(k+"extra").open=true;
  $(k+"changeBasis").onclick=()=>{
    cost.value="khl";
    cost.dispatchEvent(new Event("change",{bubbles:true}));
    if(cost.closest("details") && !cost.closest("details").open) document.querySelector(".budgetModes button")?.focus(); else cost.focus();
  };
  prov.onchange=()=>updateProvince();
  place.onchange=()=>updatePlace();
  cost.onchange=()=>{$(k+"carry").hidden=true;updateCost()};
  return month=>{
    if (!prov.value) fail(k+"prov","Pilih provinsi tempat tinggal.");
    if (!place.value) fail(k+"place","Pilih kabupaten atau kota tempat tinggal.");
    if (!cost.value) fail(k+"basisCost","Pilih cara menghitung biaya hidupmu.");
    const entry=entries[cost.value];
    let total=entry.total, detail="";
    if (cost.value==="own") total=read(k+"total");
    if (cost.value==="items") {
      const values=items.map((_,i)=>read(k+"item"+i,true));
      total=values.reduce((a,b)=>a+b,0);
      if (!total) fail(k+"item0","Isi minimal satu pengeluaran di atas Rp0, misalnya biaya makan.");
      detail=items.map((label,i)=>values[i]?row(label,rupiah(values[i])):"").join("");
    }
    if (pay && workProv.value && !work.value) fail(k+"work","Pilih kabupaten atau kota tempat kerja.");
    return {place:byCode(place.value).name, work:pay?byCode(workplace()).name:null, total, label:entry.label, detail,
      paid:pay ? payResult(k,wage(),month,read,fail) : null};
  };
}

function breakdown(s,title) {
  const balance=s.paid && calculate(s.paid.net,s.total);
  return `<section class="panel card"><h3>${title} · ${s.place}</h3>
    ${s.paid ? row("Tempat kerja",s.work)+row("Gaji bersih bulan pilihan",rupiah(s.paid.net)) : ""}
    ${row("Pengeluaran",rupiah(s.total))}<p class="hint">${s.label}</p>${s.detail}
    ${balance ? row(balance.label==="Defisit"?"Kekurangan":balance.label,rupiah(balance.amount))+"<p>Gaji bersihmu "+(s.paid.net/s.total<0.01?"kurang dari 0,01":number(s.paid.net/s.total))+" kali biaya hidupmu.</p>"+s.paid.detail : ""}</section>`;
}

const routineNote=paid=>paid.fixed?"Gaji bersih dianggap tetap, tanpa bonus.":"Untuk bulan biasa, kami pakai hitungan Maret tanpa bonus atau THR.";
const signed=n=>(n<0?"−":"")+rupiah(Math.abs(n));
function comparison(a,b) {
  if (a===b) return a<0?"Kekurangannya sama":a===0?"Keduanya pas untuk biaya hidup":"Sisa gajinya sama";
  const best="Tawaran "+(a>b?"A":"B");
  if (Math.max(a,b)<0) return "Kekurangan lebih kecil di "+best.toLowerCase();
  if (Math.min(a,b)<0) return best+" cukup untuk biaya hidup";
  return best+" menyisakan lebih banyak uang";
}
const cashText=n=>n===0?"pas untuk biaya hidup":(n<0?"kurang ":"tersisa ")+rupiah(Math.abs(n));
function periods(a,b,month,assumptions) {
  const periods=[["Bulan biasa","regular",1],[months[month]+" 2026","net",1],["Setahun","annual",12]];
  return `<details class="morePeriods">${disclosure("Gimana perbandingannya di bulan biasa, bulan pilihanmu, dan setahun?")}<p class="hint">${assumptions} Biaya dianggap tetap 12 bulan.</p><div class="periods">`+periods.map(([title,key,count])=>{
    const balance=s=>s.paid[key]-s.total*count;
    const diff=balance(b)-balance(a);
    return `<section class="card panel"><h3>${title}</h3>
      ${row("Tawaran A",cashText(balance(a)))}${row("Tawaran B",cashText(balance(b)))}
      <b>${comparison(balance(a),balance(b))} ${diff?rupiah(Math.abs(diff)):""}</b></section>`;
  }).join("")+"</div></details>";
}
function previewGross() {
  const offers=["a","b"].map(k=>{
    const base=read(k+"pay"), bonus=read(k+"bonus",true);
    return {base,bonus,annual:base*12+bonus};
  });
  return `<div class="answer"><span>Perbandingan gaji kotor setahun</span>
    <strong id="figure">${offers[0].annual===offers[1].annual?"Gaji kotor sama":"Selisih "+rupiah(Math.abs(offers[0].annual-offers[1].annual))}</strong>
    <p>PPh 21, BPJS dan biaya hidup belum dikurangi. Lengkapi dasar hitung BPJS Kesehatan atau isi perkiraan gaji bersih dari perusahaan untuk membandingkan sisa gaji.</p></div>
    <div class="split">${offers.map((o,i)=>`<section class="card panel"><h3>Tawaran ${i?"B":"A"}</h3>
      ${row("Gaji kotor per bulan",rupiah(o.base))}${row("THR / bonus",rupiah(o.bonus))}${row("Gaji kotor setahun",rupiah(o.annual))}</section>`).join("")}</div>`;
}

function summary(mode,a,b) {
  const hero=(label,value,explain)=>`<div class="answer"><h3>${label}</h3><strong id="${mode==="advanced"?"takeHome":"figure"}">${value}</strong><p>${explain}</p></div>`;
  if (mode==="ideal") {
    const rate=$("savings").value.trim();
    if (!/^\d{1,2}$/.test(rate)) fail("savings","Isi angka 0 sampai 99 tanpa koma. Kalau mau menabung 20%, cukup ketik 20.");
    const value=ideal(a.total,Number(rate));
    const explanation=Number(rate)===0 ? "Gaji ini pas untuk menutup biaya hidupmu. Belum ada sisa untuk ditabung." :
      "Dari gaji ini, "+rupiah(a.total)+" untuk biaya hidup dan "+rupiah(value-a.total)+" bisa kamu tabung tiap bulan.";
    return hero("Target gaji bersih per bulan",rupiah(value),explanation)+
      '<details>'+disclosure("Gimana cara menghitung target gaji?")+'<p>Biaya hidup dibagi porsi gaji yang kamu pakai untuk kebutuhan sehari-hari. Targetnya dibulatkan ke atas ke rupiah penuh.</p><p>'+rupiah(a.total)+' ÷ '+(100-Number(rate))+'% = '+rupiah(value)+'</p></details>';
  }
  if (mode==="budget") return hero("Biaya hidup per bulan",rupiah(a.total),"Setahun dengan biaya tetap sekitar "+rupiah(a.total*12)+".");
  const net=a.paid.net;
  if (mode==="equal") {
    const same=equivalent(a.paid.regular,a.total,b.total);
    const rest=a.paid.regular-a.total;
    const balance=same.balance>0 ? rupiah(same.balance) : "Rp0 atau kurang";
    const second=rest<0?"Kalau jumlah yang kurang tetap sama?":rest===0?"Mau tetap impas?":"Mau sisa uangmu tetap sama?";
    const note=same.balance<=0?"Kekurangan di daerah asal sama dengan atau lebih besar dari biaya hidup di tujuan. Angka ini tidak bisa dipakai sebagai target gaji.":
      rest<0?"Di kedua daerah, kamu masih kekurangan "+rupiah(-rest)+" tiap bulan.":rest===0?"Gajimu pas untuk menutup biaya hidup di tujuan.":"Setelah biaya hidup, kamu tetap punya sisa "+rupiah(rest)+" tiap bulan.";
    const share=a.total/a.paid.regular*100;
    const portion=share<0.01?"kurang dari 0,01%":"sekitar "+number(share)+"%";
    return `<div class="answer">
      <h3>Gaji bersih setara di ${b.place}</h3>
      <div class="targets"><div>Mau mempertahankan daya beli?<strong id="figure">${rupiah(same.ratio)}</strong>
      <p>Di daerah asal, biaya hidupmu ${portion} dari gaji bersih rutinmu. Dengan gaji ini, porsinya di tujuan kurang lebih sama.</p></div>
      <div>${second}<strong>${balance}</strong><p>${note}</p></div></div>
      <details>${disclosure("Gimana cara menghitung gaji setara?")}<p>Gaji rutin asal ${rupiah(a.paid.regular)} × biaya tujuan ÷ biaya asal. ${routineNote(a.paid)}
      Untuk angka kedua, tambahkan selisih biaya hidup ke gaji bersih rutin di daerah asal. Pastikan pengeluaran yang kamu bandingkan mencakup kebutuhan yang sama. Angka rata-rata hanya memberi gambaran daya beli.</p></details></div>`;
  }
  if (mode==="compare") {
    const month=+$("month").value;
    const diff=b.paid.net-b.total-(net-a.total);
    const bonus=[a,b].map((s,i)=>s.paid.bonus ? "Bonus "+(i?"B":"A")+" "+rupiah(s.paid.bonus)+" pada "+months[s.paid.bonusMonth-1]+". ":"").join("");
    const assumptions=[...new Set([routineNote(a.paid),routineNote(b.paid)])].join(" ");
    const left=net-a.total, right=b.paid.net-b.total;
    const message=(Math.max(left,right)<0?"Kedua gaji belum cukup untuk biaya hidupmu. ":"")+
      "Dengan tawaran A, uangmu "+cashText(left)+". Dengan tawaran B, uangmu "+cashText(right)+".";
    return hero(months[month]+" 2026 · "+comparison(left,right),rupiah(Math.abs(diff)),
      (diff===0?"Selisihnya nol. ":"Selisih setelah biaya hidup. ")+message+" "+bonus)+
      `<section class="card panel paired"><h3>${months[month]} 2026</h3>
        <div class="pairRow"><b>Per bulan</b><b>Tawaran A</b><b>Tawaran B</b></div>
        ${[["Gaji bersih",s=>s.paid.net],["Biaya hidup",s=>s.total],[Math.min(left,right)<0?"Sisa / kurang":"Sisa gaji",s=>s.paid.net-s.total]].map(([title,get])=>
          `<div class="pairRow"><span>${title}</span><b>${signed(get(a))}</b><b>${signed(get(b))}</b></div>`).join("")}
      </section>`+periods(a,b,month,assumptions);
  }
  const result=calculate(net,a.total);
  return hero("Gaji bersih "+months[+$("month").value]+" 2026",rupiah(net),"Biaya hidup "+rupiah(a.total)+" per bulan.") + `<div class="balance">${result.label==="Defisit"?"Kekurangan":result.label} setelah biaya hidup <strong id="figure">${rupiah(result.amount)}</strong></div>`;
}

export function planner(root,data,mode,initial) {
  const two=["compare","equal"].includes(mode), pay=two || mode==="advanced";
  const first=two ? mode==="compare"?"Tawaran A":"Asal" : mode==="advanced"?"Tempat tinggal dan gaji":"Anggaran bulanan";
  const second=mode==="compare"?"Tawaran B":"Tujuan";
  root.className="planner "+mode;
  root.innerHTML=`<form id="plan" class="card" autocomplete="off" novalidate>
    ${scenario("a",first,pay,mode)}${two?scenario("b",second,mode==="compare",mode):""}
    <section class="run">
      ${two?`<button class="outline" type="button" id="copyBudget" hidden>Salin biaya pribadi ke ${second.toLowerCase()}</button>
        <div class="explain" id="scopeWarning" hidden>
        <p id="scopeText"></p>
        <label class="confirm"><input id="acceptScope" type="checkbox">Saya sudah mengecek pengeluaran yang dihitung untuk kedua tempat.</label></div>`:""}
      ${pay?choice("month","Bulan simulasi · 2026"):""}
      ${mode==="compare"?'<p id="grossHint" class="explain" hidden>Untuk membandingkan sisa gaji, lengkapi dasar hitung BPJS Kesehatan. Kalau belum tahu, kamu bisa membandingkan gaji kotor saja.</p><p id="typeWarning" class="reviewNotice" hidden>Untuk gaji kotor, kami hitung dulu pajak dan BPJS. Gaji bersih langsung dipakai sesuai isianmu.</p>':""}
      <button class="primary" type="submit">${actions[mode]}</button>
      <p id="planError" role="alert"></p>
    </section></form>
    <div class="results">
      <div id="outcome" tabindex="-1" hidden></div>
      <div id="guide" class="card panel"><h3>Hasil simulasi</h3><p></p></div>
      <details class="manual"><summary>Kapan pakai KHL, rata-rata BPS, atau biaya sendiri?</summary>
        <p>Pakai KHL untuk memperkirakan kebutuhan hidup layak di tingkat provinsi. Kalau ingin tahu berapa yang biasanya dibelanjakan penduduk per orang di daerahmu, pilih rata-rata BPS. Kalau sudah tahu pengeluaranmu, isi total bulanan atau masukkan biaya sewa, cicilan, dan kebutuhan lain satu per satu.</p>
        <p>${link("https://majalahsedane.org/komite-hidup-layak-upah-murah-dan-ketidakpastian-pendapatan-menjerat-buruh-dalam-lingkaran-utang/","Survei Komite Hidup Layak")} pada September–Oktober 2023 mencatat rata-rata pengeluaran sekitar Rp3,43 juta per orang per bulan dari 181 responden di 11 kabupaten/kota pada empat provinsi. Cakupannya terbatas sehingga angka tersebut hanya menjadi pembanding dan tidak masuk hitungan.</p>
      </details>

      ${pay?taxNotes:""}
    </div>`;
  if(mode==="advanced" && initial.atype==null)initial={...initial,atype:"gross"};
  const left=initScenario("a",data,pay,initial);
  const right=two && initScenario("b",data,mode==="compare",initial);
  if (pay) options($("month"),months.map((m,i)=>[i,m]),initial.month??2);
  if (mode==="ideal") $("savings").value=initial.savings??"";
  const form=$("plan"), result=$("outcome");
  const formatMoney=input=>{
    const value=amount(input.value);
    if(value!==null) input.value=rupiah(value).slice(2);
  };
  for(const input of form.querySelectorAll(".currency:not(.percent) input")) {
    formatMoney(input);
    input.addEventListener("blur",()=>formatMoney(input));
  }
  const basis=k=>$(k+"basisCost").value;
  const provisional=()=>mode==="compare" && ["a","b"].every(k=>$(k+"type").value==="gross" && $(k+"place").value &&
    (!$(k+"workProv").value || $(k+"work").value)) && ["a","b"].some(k=>!$(k+"base").hidden && !$(k+"jkn").value.trim());
  const offers=[];
  for(const k of two?["a","b"]:["a"]){
    const wage=$(k+"wagePanel");
    if (two) {
      const area=mode==="equal" ? (k==="a"?"di daerah asal":"di daerah tujuan") : "untuk "+(k==="a"?first:second);
      wage.querySelector("summary").firstChild.textContent="Berapa upah minimum "+area+"?";
    }
    root.querySelector(".results").append(wage);
  }
  if(mode==="budget"){
    const cost=$("abasisCost");
    const buttons=document.createElement("div");
    buttons.className="budgetModes";
    for(const [key,name] of [["khl","KHL provinsi"],["items","Isi satu per satu"]]){
      const button=document.createElement("button");
      button.type="button";
      button.dataset.key=key;
      button.textContent=name;
      button.onclick=()=>{cost.value=key;cost.dispatchEvent(new Event("change",{bubbles:true}))};
      buttons.append(button);
    }
    const other=document.createElement("details");
    other.innerHTML=disclosure("Mau pakai rata-rata BPS atau totalmu sendiri?");
    const label=cost.closest("label");
    label.before(buttons,other);
    other.append(label);
    $("acarry").querySelector("button").textContent="Gunakan KHL provinsi";
  }
  if (mode==="compare") {
    const small=matchMedia("(max-width: 940px)");
    for(const k of ["a","b"]){
      const panel=$(k+"panel");
      const fold=document.createElement("details");
      fold.className="offer";
      fold.innerHTML=disclosure('<span></span>');
      panel.before(fold);
      fold.append(panel);
      offers.push(fold);
      fold.open=!small.matches || (k==="a" && (!$(k+"pay").value || !$(k+"place").value));
      fold.querySelector("summary").onclick=event=>{
        event.preventDefault();
        if(!small.matches)return;
        fold.open=!fold.open;
        if(fold.open){
          for(const other of offers)if(other!==fold&&other.open&&other.querySelector('[id$="pay"]').value&&other.querySelector('[id$="place"]').value)other.open=false;
        }
      };
    }
    const observer=new ResizeObserver(()=>{
      if(!form.isConnected) {observer.disconnect();return}
      if(!small.matches) offers.forEach(fold=>fold.open=true);
    });
    observer.observe(form);
  }
  function syncFields(){
    syncChoices(form);
    for(const k of two?["a","b"]:["a"]){
      const cost=$(k+"basisCost"),adjust=$(k+"adjust"),place=$(k+"place");
      if(adjust){
        adjust.hidden=!place.value;
        const label=cost.selectedOptions[0]?.textContent||"Pilih acuan";
        const amount=$(k+"description").querySelector("strong")?.textContent;
        adjust.querySelector("summary").firstChild.textContent="Biaya hidup · "+label+(amount?" · "+amount:"");
      }
      if($(k+"workSettings")){
        const working=$(k+"workProv").value;
        $(k+"workSettings").querySelector("summary").firstChild.textContent=working?"Lokasi kerja · "+($(k+"work").value?$(k+"work").selectedOptions[0]:$(k+"workProv").selectedOptions[0]).textContent:"Kerja di daerah lain?";
      }
      if(offers.length){
        const salary=amount($(k+"pay").value);
        const city=data.wilayah.regions.find(r=>r.code===place.value)?.name;
        const label=offers[k==="a"?0:1].querySelector("summary span");
        const title=(k==="a"?first:second)+(city?" · "+city:"");
        const line=salary?rupiah(salary)+($(k+"type").value==="gross"?" kotor":" bersih"):"Isi tawaran";
        if(label.textContent===title+line) continue;
        label.textContent=title;
        const value=document.createElement("strong");
        value.textContent=line;
        label.append(value);
      }
    }
    if(mode==="budget"){
      const cost=$("abasisCost");
      for(const button of form.querySelectorAll(".budgetModes button")){
        button.disabled=![...cost.options].some(option=>option.value===button.dataset.key);
        button.setAttribute("aria-pressed",String(cost.value===button.dataset.key));
      }
      const extra=cost.closest("details");
      extra.querySelector("summary").firstChild.textContent=["khl","items"].includes(cost.value)?"Mau pakai rata-rata BPS atau totalmu sendiri?":cost.selectedOptions[0]?.textContent||"Pilih acuan";
    }
    if(pay)$("month").closest("label").hidden=mode!=="advanced" && $("atype").value==="net" && (mode!=="compare"||$("btype").value==="net");
  }
  function review() {
    syncFields();
    for (const k of two?["a","b"]:["a"]) {
      if (basis(k)==="items") {
        const values=items.map((_,i)=>amount($(k+"item"+i).value,true));
        $(k+"subtotal").textContent=values.includes(null)?"Periksa angka di tiap pengeluaran":rupiah(values.reduce((a,b)=>a+b,0));
      }

    }
    if (!two) return;
    if(mode==="compare") $("typeWarning").hidden=$("atype").value===$("btype").value;
    const ready=$("aplace").value && $("bplace").value;
    $("copyBudget").hidden=!ready || !["items","own"].includes(basis("a"));
    const missing=items.filter((_,i)=>!!amount($("aitem"+i).value)!==!!amount($("bitem"+i).value));
    const mismatch=basis("a")!==basis("b") || (basis("a")==="items" && missing.length);
    $("scopeWarning").hidden=!(ready && basis("a") && basis("b") && mismatch && !provisional());
    if (!$("scopeWarning").hidden) {
      $("scopeText").textContent="Cek lagi biaya hidup di kedua tempat. "+(basis("a")===basis("b")?
        "Pengeluaran ini baru diisi untuk satu tempat. Cek lagi bagian "+missing.join(", ")+".":
        $("abasisCost").selectedOptions[0].text+" dan "+$("bbasisCost").selectedOptions[0].text+
        " memakai acuan berbeda. Periksa jumlah orang, cicilan dan tanggungan.");
    }
    if (mode==="compare") {
      $("grossHint").hidden=!provisional();
      form.querySelector(".primary").textContent=provisional()?"Bandingkan gaji kotor saja":actions[mode];
    }
  }
  if (two) $("copyBudget").onclick=()=>{
    $("bbasisCost").value=basis("a");
    const fields=basis("a")==="items"?items.map((_,i)=>"item"+i):["total"];
    for (const id of fields) $("b"+id).value=$("a"+id).value;
    $("bbasisCost").dispatchEvent(new Event("change",{bubbles:true}));
    for(let node=$("bbasisCost").parentElement;node;node=node.parentElement) if(node.tagName==="DETAILS")node.open=true;
    $("bbasisCost").focus();
  };
  for(const summary of root.querySelectorAll("summary:not(:has(svg))")) summary.insertAdjacentHTML("beforeend",icon("chevron","disclosure"));
  function invalidate(event) {
    if (event && two && event.target.id!=="acceptScope") $("acceptScope").checked=false;
    form.querySelectorAll(".fieldError").forEach(el=>el.remove());
    review();

    result.hidden=true;
    result.replaceChildren();

    $("planError").textContent="";
    for (const input of form.querySelectorAll("[aria-invalid]")) {
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
    }
  }
  form.oninput=e=>{if(e.target.tagName==="INPUT"&&e.target.type!=="checkbox")calculatePlan(false,e)};
  form.onchange=e=>calculatePlan(false,e);
  form.onsubmit=e=>{e.preventDefault();calculatePlan(true)};
  function calculatePlan(submit,event){
    const expanded=[...result.querySelectorAll("details[open]")].map(d=>d.querySelector("summary")?.textContent);
    form.dataset.preview=String(!submit);
    invalidate(event);
    $("guide").hidden=true;
    try {
      const month=pay ? +$("month").value : 0;
      if (provisional()) {
        result.innerHTML=previewGross();
      } else {
        const a=left(month), b=two && right(month);
        if (two && !$("scopeWarning").hidden && !$("acceptScope").checked)
          fail("acceptScope","Cek perbedaan biaya lalu centang kotak konfirmasi, atau samakan cara menghitung biaya di kedua tempat.");
        result.innerHTML=summary(mode,a,b)+`<div class="split">${breakdown(a,first)}${two ? breakdown(b,second):""}</div>`;
      }
      if (pay) {
        const workplaces=new Set();
        for (const k of mode==="compare"?["a","b"]:["a"]) {
          const code=$(k+"workProv").value ? $(k+"work").value : $(k+"place").value;
          if (data.umk.info[code]?.needsReview) workplaces.add(code);
        }
        for (const code of workplaces) {
          const notice=document.createElement("p");
          notice.className="reviewNotice";
          notice.textContent="Upah "+data.wilayah.regions.find(r=>r.code===code).name+" perlu verifikasi. "+reviewReason(data.umk.info[code]);
          result.prepend(notice);
        }
      }
      for(const summary of result.querySelectorAll("summary:not(:has(svg))")) summary.insertAdjacentHTML("beforeend",icon("chevron","disclosure"));
      for(const d of result.querySelectorAll("details")) d.open=expanded.includes(d.querySelector("summary")?.textContent);
      if(two){
        const split=result.querySelector(".split");
        const details=document.createElement("details");
        details.innerHTML=disclosure(mode==="equal"?"Gimana rincian biaya hidup di daerah asal dan tujuan?":provisional()?"Berapa gaji kotor dan bonus dari tiap tawaran?":"Berapa gaji bersih dan sisa uang dari tiap tawaran?");
        details.open=expanded.includes(details.querySelector("summary").textContent);
        split.before(details);
        details.append(split);
      }
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "editPlan";
      edit.innerHTML = "Ubah isian " + icon("arrow","down");
      edit.onclick = () => {
        if(offers.length && matchMedia("(max-width:940px)").matches){offers[1].open=false;offers[0].open=true;}
        form.querySelector("select,input")?.focus({preventScroll:true});
        form.scrollIntoView({block:"start"});
      };
      result.querySelector(".answer").append(edit);
      result.hidden=false;
      if(submit){
        if(matchMedia("(max-width:940px)").matches) offers.forEach(f=>f.open=false);
        result.focus({preventScroll:true});
        if(result.getBoundingClientRect().top<0||result.querySelector(".answer").getBoundingClientRect().bottom>innerHeight) result.scrollIntoView({block:"start"});
      }
    } catch(error) {
      if (!(error instanceof RangeError)) throw error;
      $("guide").hidden=false;
      $("guide").querySelector("p").textContent=!submit && !event ? "Lengkapi isian di formulir. Hasilnya akan muncul di sini." : error.message;
      if(submit) $("planError").textContent=error.message;
    }
  }
  calculatePlan(false);
}
