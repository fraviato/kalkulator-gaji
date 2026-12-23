// Tarif efektif bulanan PP 58/2023, batas atas inklusif dan tarif per 10.000.
export const ter = {"A":[[5400000,0],[5650000,25],[5950000,50],[6300000,75],[6750000,100],[7500000,125],[8550000,150],[9650000,175],[10050000,200],[10350000,225],[10700000,250],[11050000,300],[11600000,350],[12500000,400],[13750000,500],[15100000,600],[16950000,700],[19750000,800],[24150000,900],[26450000,1000],[28000000,1100],[30050000,1200],[32400000,1300],[35400000,1400],[39100000,1500],[43850000,1600],[47800000,1700],[51400000,1800],[56300000,1900],[62200000,2000],[68600000,2100],[77500000,2200],[89000000,2300],[103000000,2400],[125000000,2500],[157000000,2600],[206000000,2700],[337000000,2800],[454000000,2900],[550000000,3000],[695000000,3100],[910000000,3200],[1400000000,3300],[null,3400]],"B":[[6200000,0],[6500000,25],[6850000,50],[7300000,75],[9200000,100],[10750000,150],[11250000,200],[11600000,250],[12600000,300],[13600000,400],[14950000,500],[16400000,600],[18450000,700],[21850000,800],[26000000,900],[27700000,1000],[29350000,1100],[31450000,1200],[33950000,1300],[37100000,1400],[41100000,1500],[45800000,1600],[49500000,1700],[53800000,1800],[58500000,1900],[64000000,2000],[71000000,2100],[80000000,2200],[93000000,2300],[109000000,2400],[129000000,2500],[163000000,2600],[211000000,2700],[374000000,2800],[459000000,2900],[555000000,3000],[704000000,3100],[957000000,3200],[1405000000,3300],[null,3400]],"C":[[6600000,0],[6950000,25],[7350000,50],[7800000,75],[8850000,100],[9800000,125],[10950000,150],[11200000,175],[12050000,200],[12950000,300],[14150000,400],[15550000,500],[17050000,600],[19500000,700],[22700000,800],[26600000,900],[28100000,1000],[30100000,1100],[32600000,1200],[35400000,1300],[38900000,1400],[43000000,1500],[47400000,1600],[51200000,1700],[55800000,1800],[60400000,1900],[66700000,2000],[74500000,2100],[83200000,2200],[95600000,2300],[110000000,2400],[134000000,2500],[169000000,2600],[221000000,2700],[390000000,2800],[463000000,2900],[561000000,3000],[709000000,3100],[965000000,3200],[1419000000,3300],[null,3400]]};
export const categories = {"TK/0":"A","TK/1":"A","K/0":"A","TK/2":"B","TK/3":"B","K/1":"B","K/2":"B","K/3":"C"};
export const riskRates = [24,54,89,127,174];
export const maxMoney = 1_000_000_000_000;
const percent = (n, bp) => Math.round(n * bp / 10_000);

export function progressive(pkp) {
  let total = 0, floor = 0;
  for (const [ceiling, rate] of [[60e6,5],[250e6,15],[500e6,25],[5e9,30],[Infinity,35]]) {
    total += (Math.min(pkp, ceiling) - floor) * rate / 100;
    if (pkp <= ceiling) break;
    floor = ceiling;
  }
  return total;
}

// Pegawai tetap swasta, penghasilan tunai bulanan konstan, satu pemberi kerja.
export function payroll({salary, status, risk, healthBase, bonus=0, bonusMonth=3}) {
  const group = categories[status];
  if (!ter[group] || !riskRates.includes(risk) ||
      ![salary,healthBase,bonus].every(n=>Number.isSafeInteger(n) && n>=0 && n<=maxMoney) ||
      !salary || !healthBase || !Number.isInteger(bonusMonth) || bonusMonth<1 || bonusMonth>12) {
    throw new RangeError("Cek kembali gaji kotor, bonus, dan pilihan pajak atau BPJS.");
  }
  const jkn = Math.min(12e6, healthBase);
  const employer = percent(jkn,400) + percent(salary,risk) + percent(salary,30);
  const months = Array.from({length:12}, (_,i)=>{
    const cash = salary + (bonusMonth===i+1 ? bonus : 0);
    const gross = cash + employer;
    const health = percent(jkn,100);
    const jht = percent(salary,200);
    const jp = percent(Math.min(salary,i<2 ? 10_547_400 : 11_086_300),100);
    const bpjs = health + jht + jp;
    const rate = i===11 ? null : ter[group].find(([limit])=>limit===null || gross<=limit)[1];
    return {cash, gross, health, jht, jp, bpjs, rate, tax:i===11 ? 0 : percent(gross,rate)};
  });
  const sum = key => months.reduce((total,row)=>total+row[key],0);
  const gross = sum("gross");
  const job = Math.min(6e6, Math.round(gross/20));
  const pension = sum("jht")+sum("jp");
  const ptkp = 54e6 + (Number(status.startsWith("K/")) + Number(status.at(-1)))*4_500_000;
  const pkp = Math.max(0,Math.floor((gross-job-pension-ptkp)/1000)*1000);
  const annualTax = progressive(pkp);
  const withheld = sum("tax");
  months[11].tax = annualTax - withheld;
  for (const row of months) row.net = row.cash-row.bpjs-row.tax;
  return {group, employer, jkn, months, gross, job, pension, ptkp, pkp, annualTax, withheld, net:sum("net")};
}
