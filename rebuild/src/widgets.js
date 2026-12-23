export const icon=(name,cls="")=>`<svg class="uiIcon ${cls}" aria-hidden="true" viewBox="0 0 24 24"><use href="#${name}"/></svg>`;
export const disclosure=title=>`<summary>${title}${icon("chevron","disclosure")}</summary>`;
export const link = (url,text) => `<a target="_blank" rel="noopener noreferrer" href="${url}">${text}&nbsp;${icon("arrow","externalIcon")}</a>`;
export const row = (label,value) => `<div class="metric"><span>${label}</span><strong>${value}</strong></div>`;
export const choice = (key,label) => `<label>${label}<span class="ctrl"><select id="${key}"></select>${icon("chevron","pickArrow")}</span></label>`;
export const field = (key,label,placeholder="0") => `<label>${label.replace(" (Rp)","")}<span class="ctrl currency${key==="savings"?" percent":""}" data-unit="${key==="savings"?"%":"Rp"}"><input aria-label="${key==="savings"?label+" (persen)":label}" id="${key}" type="text" inputmode="numeric" autocomplete="off" placeholder="${placeholder}"></span></label>`;
// Keep the native control for focus, keyboard and touch. The visible label can wrap.
const checkSuffix = " · Cek upah";
export function syncChoices(container) {
  for (const select of container.querySelectorAll("select")) {
    const box=select.parentElement;
    let text=box.querySelector(".choiceText");
    if(!text){
      text=document.createElement("span");
      text.className="choiceText";
      text.setAttribute("aria-hidden","true");
      select.before(text);
      box.classList.add("wrapChoice");
    }
    const label=select.selectedOptions[0]?.text ?? "";
    const flagged=label.endsWith(checkSuffix);
    const value=flagged?label.slice(0,-checkSuffix.length):label;
    if(text.textContent!==value) text.textContent=value;
    const field=box.closest("label");
    if(!field) continue;
    let note=field.querySelector(".choiceNotice");
    if(flagged && !note){
      note=document.createElement("small");
      note.className="choiceNotice reviewMark";
      note.textContent="Upah perlu verifikasi";
      note.setAttribute("aria-hidden","true");
      field.append(note);
    }
    if(note) note.hidden=!flagged;
  }
}
export function options(select, entries, selected) {
  select.replaceChildren(...entries.map(([code,name])=>new Option(name,code)));
  if (selected!=null && entries.some(([c])=>String(c)===String(selected))) select.value=selected;
}
const aliases = {
  solo:"33.72", jogja:"34.71", yogya:"34.71", jaksel:"31.74", jakut:"31.72",
  jakbar:"31.73", jaktim:"31.75", jakpus:"31.71", tangsel:"36.74"
};
export function reviewReason(area) {
  if (!area?.needsReview) return "";
  return area.basis==="UMP"
    ? "Kami masih mengecek apakah daerah ini memakai upah minimum provinsi (UMP). Untuk sementara, simulasi memakai UMP."
    : "Salinan SK upah minimum kabupaten/kota (UMK) masih kami cari. Angka ini mengikuti pengumuman gubernur yang diberitakan media.";
}
// Sort by place name so Kabupaten Serang and Kota Serang stay together.
const byName = new Intl.Collator("id");
const placeName = r => r.name.replace(/^(Kabupaten|Kota)( Administrasi)? /,"");
export const compareAreas = (a,b) => byName.compare(placeName(a),placeName(b)) || byName.compare(a.name,b.name);
export const sorted = list => [...list].sort(compareAreas).map(r=>[r.code,r.name+(r.needsReview?checkSuffix:"")]);
export function searchAreas(list,text,provinceName) {
  const alias=Object.hasOwn(aliases,text) && aliases[text];
  if (alias) return list.filter(r=>r.code===alias);
  return list.filter(r=>[r.name,r.code,provinceName(r)].some(v=>v.toLowerCase().includes(text)));
}
export const number = value=>value.toLocaleString("id-ID",{maximumFractionDigits:2});
export const months = "Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember".split(" ");

export const surveyNote = "Ini data pemerintah dari survei Badan Pusat Statistik (BPS). Pengeluaran rumah tangga dibagi jumlah anggotanya, termasuk anak-anak. Kalau kamu tinggal sendiri, biayamu bisa lebih tinggi.";
