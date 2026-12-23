import {parseRupiah} from "./money.js";
import {maxMoney} from "./tax.js";

export function amount(text, optional=false) {
  if (optional && ["","0"].includes(text.trim())) return 0;
  const n = parseRupiah(text);
  return n && n<=maxMoney ? n : null;
}

// Bulatkan target ke atas supaya rupiah terakhir tetap tercakup.
function ceiling(a,b,c) {
  if (![a,b,c].every(n=>Number.isSafeInteger(n) && n>0)) throw new RangeError("Isi gaji dan biaya hidup lebih dari Rp0.");
  const value = Number((BigInt(a)*BigInt(b)+BigInt(c)-1n)/BigInt(c));
  if (!Number.isSafeInteger(value)) throw new RangeError("Hasilnya terlalu besar untuk dihitung. Cek lagi gaji dan biaya hidupmu.");
  return value;
}

export function ideal(cost,rate) {
  if (!Number.isInteger(rate) || rate<0 || rate>=100) throw new RangeError("Target tabungan harus 0–99 persen.");
  return ceiling(cost,100,100-rate);
}

export function equivalent(net,from,to) {
  return {ratio:ceiling(net,to,from),balance:net-from+to};
}
