import {categories, riskRates, payroll} from "./tax.js";
import {rupiah} from "./money.js";
import {choice, field, options, row, link, months, number} from "./widgets.js";

const $ = id => document.getElementById(id);
const references = [
  ["DJP · tarif efektif, hlm. 40–42","https://static.pajak.go.id/download/kalkulator/Buku_PPh2126_Release_20240108.pdf#page=40"],
  ["PMK 168/2023","https://pajak.go.id/sites/default/files/2024-02/PMK%20168%20Tahun%202023%20Tentang%20PPh%20Pasal%2021%20TER.pdf#page=17"],
  ["DJP · penghasilan kotor di formulir A1","https://pajak.go.id/sites/default/files/2025-12/Pembuatan%20Bukti%20Pemotongan%20PPh%20Pasal%2021-Tahunan%20A1%20%20%281%29.pdf#page=17"],
  ["BPJS Ketenagakerjaan","https://www.bpjsketenagakerjaan.go.id/artikel/18913/artikel-berapa-besaran-iuran-jht%2C-jkk%2C-jkm%2C-jp-dan-jkp"],
  ["Salinan surat JP 2025","https://www.ramco.com/hubfs/compliance-portal/surat-informasi-ketentuan-batasan-upah-jaminan-pensiun-tahun-2025.pdf#page=1"],
  ["Salinan surat JP 2026","https://494075.fs1.hubspotusercontent-na1.net/hubfs/494075/compliance-portal/notification-number-b1226022026.pdf#page=1"],
  ["BPJS Kesehatan · hlm. 57","https://web.bpjs-kesehatan.go.id/uploads/information/4bd28c6ea8f022040f6eb93cfcd6e723.pdf#page=57"]
];

export const taxNotes = `<details class="manual"><summary>Gimana pajak dan BPJS dihitung dari gaji kotor?</summary>
  <p>Simulasi ini cocok untuk pegawai tetap swasta yang ikut BPJS dan bekerja di satu perusahaan sepanjang 2026. Gaji termasuk tunjangan tetap. THR atau bonus dibayar sekali. Hitungan ini belum mencakup fasilitas atau tunjangan pajak, potongan lain, atau tambahan peserta BPJS Kesehatan. Kalau kondisimu berbeda, pakai gaji bersih dari slip gajimu.</p>
  <p>Iuran yang dipotong dari gajimu meliputi Jaminan Hari Tua (JHT) 2% gaji tetap, Jaminan Pensiun (JP) 1% dengan batas upah Rp10.547.400 hingga Februari dan Rp11.086.300 mulai Maret, serta Jaminan Kesehatan Nasional (JKN) 1% dengan batas Rp12 juta. Dasar hitung BPJS Kesehatan otomatis memakai nilai lebih tinggi antara gaji dan UMK tempat kerja. Kalau kamu memulai dari UMP, kolom ini otomatis terisi sebesar UMP. Cocokkan dengan slip gajimu atau tanyakan ke HR.</p>
  <p>Untuk menghitung pajak penghasilan (PPh 21), penghasilan tunai ditambah iuran yang dibayar perusahaan untuk JKN 4%, Jaminan Kematian (JKM) 0,3%, dan Jaminan Kecelakaan Kerja (JKK) sesuai risiko pekerjaan. Januari–November memakai tarif efektif rata-rata (TER) sesuai status Penghasilan Tidak Kena Pajak (PTKP) di awal tahun. Desember menghitung pajak setahun dikurangi potongan Januari–November. Nilai negatif dikembalikan.</p>
  <p>Penghasilan kena pajak dibulatkan turun ke ribuan setelah biaya jabatan 5% (maksimal Rp6 juta), JHT dan JP pekerja serta PTKP. PTKP dasar Rp54 juta ditambah Rp4,5 juta untuk status kawin dan masing-masing tanggungan hingga tiga. Tarif berlapis 5%, 15%, 25%, 30% dan 35% dengan batas Rp60 juta, Rp250 juta, Rp500 juta dan Rp5 miliar. Iuran, biaya jabatan dan potongan dibulatkan ke rupiah terdekat. Hasil dapat berbeda dari slip gaji.</p>
  <p>${references.map(([title,url])=>link(url,title)).join(" · ")}</p></details>`;

export function payForm(k) {
  return `<div class="inputs">${choice(k+"type","Jenis gaji")}${field(k+"pay","Gaji per bulan (Rp)","Mis. 8.000.000")}</div>
    <div id="${k}gross" hidden><details><summary>Pajak, BPJS dan bonus</summary><div class="inputs">
    ${choice(k+"status","Status pajak (PTKP)")}${choice(k+"risk","Tingkat risiko pekerjaan (JKK)")}<p class="hint riskHelp">Kalau ragu soal tingkat risiko, tanyakan ke bagian HR di tempat kerjamu.</p>
    ${field(k+"bonus","THR atau bonus (Rp)")}${choice(k+"when","Dibayar pada")}
    </div></details><div id="${k}base">${field(k+"jkn","Dasar hitung BPJS Kesehatan (Rp)","Cek slip gaji atau tanya HR")}</div>
    <p class="hint" id="${k}basis"></p></div>`;
}

export function initPay(k) {
  options($(k+"type"),[["net","Bersih"],["gross","Kotor"]]);
  options($(k+"status"),Object.keys(categories).map(s=>[s,(s.startsWith("K/")?"Menikah":"Belum menikah")+", "+(s.endsWith("/0")?"tanpa tanggungan":s.at(-1)+" tanggungan")+" ("+s+")"]));
  options($(k+"risk"),riskRates.map((r,i)=>[r,["Sangat rendah","Rendah","Sedang","Tinggi","Sangat tinggi"][i]+" · "+number(r/100)+"%"]));
  options($(k+"when"),months.map((m,i)=>[i+1,m]),3);
}

export function payResult(k,wage,month,read,fail) {
  const salary=read(k+"pay");
  if ($(k+"type").value==="net") return {net:salary,regular:salary,annual:salary*12,fixed:true,bonus:0,detail:"<p>Gaji bersih sudah memperhitungkan potongan. PPh 21 dan BPJS tidak dipotong lagi.</p>"};
  const healthBase=wage ? Math.max(salary,wage) : read(k+"jkn");
  if (Math.min(healthBase,12e6)<Math.min(salary,12e6)) fail(k+"jkn","Dasar hitung BPJS Kesehatan terlalu rendah untuk gaji ini. Coba cek lagi slip gajimu.");
  const bonus=read(k+"bonus",true), bonusMonth=+$(k+"when").value;
  const config={salary,healthBase,status:$(k+"status").value,risk:+$(k+"risk").value};
  const result=payroll({...config,bonus,bonusMonth});
  const regular=(bonus?payroll(config):result).months[2].net;
  const m=result.months[month];
  if (m.net<=0) fail(k+"pay","Potongannya sama dengan atau melebihi gajimu. Cek gaji dan dasar hitung BPJS Kesehatan.");
  const rate=m.rate===null ? "penyesuaian akhir tahun" : "TER "+result.group+" · "+number(m.rate/100)+"%";
  const detail=`<details open><summary>Apa saja potongan gaji bulan ${months[month]} 2026?</summary>
    ${row("Gaji + bonus tunai",rupiah(m.cash))}
    ${row("Dasar hitung BPJS Kesehatan",rupiah(result.jkn))}
    ${row("JKN pekerja",rupiah(m.health))}
    ${row("JHT pekerja",rupiah(m.jht))}
    ${row("JP pekerja",rupiah(m.jp))}
    ${row("Premi perusahaan kena pajak",rupiah(result.employer))}
    ${row("Penghasilan kotor untuk hitungan pajak",rupiah(m.gross))}
    ${row((m.tax<0?"Pengembalian":"PPh 21")+" · "+rate,rupiah(Math.abs(m.tax)))}</details>
    <details><summary>Berapa pajak dan gaji bersih selama 2026?</summary>
    ${row("Penghasilan kotor setahun",rupiah(result.gross))}${row("Biaya jabatan",rupiah(result.job))}
    ${row("JHT + JP pekerja",rupiah(result.pension))}${row("PTKP",rupiah(result.ptkp))}
    ${row("Penghasilan kena pajak",rupiah(result.pkp))}${row("PPh setahun",rupiah(result.annualTax))}
    ${row("Dipotong Jan–Nov",rupiah(result.withheld))}${row("Bersih setahun",rupiah(result.net))}
    ${result.months.map((m,i)=>row(months[i],rupiah(m.net))).join("")}</details>`;
  return {net:m.net,detail,regular,annual:result.net,bonus,bonusMonth};
}
