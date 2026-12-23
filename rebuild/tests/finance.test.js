import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {ideal,equivalent,amount} from "../src/finance.js";
import {payroll,ter,categories,progressive} from "../src/tax.js";
import {statistic} from "../src/statistics.js";

const args={salary:10e6,healthBase:10e6,status:"TK/0",risk:24};
test("TER dan PKP pada batas lapisan",()=>{
  assert.deepEqual(Object.values(ter).map(t=>t.length),[44,40,41]);
  for(const t of Object.values(ter)) {
    assert.deepEqual(t.at(-1),[null,3400]);
    for(let i=1;i<t.length;i++) {
      assert.ok(t[i][0]===null || t[i][0]>t[i-1][0]);
      assert.ok(t[i][1]>t[i-1][1]);
    }
  }
  assert.deepEqual([0,60e6,250e6,500e6,5e9,5e9+1e6].map(progressive),[0,3e6,31.5e6,94e6,1444e6,1444350000]);
});
test("PPh 21, iuran, batas JKN dan JP 2026",()=>{
  const plan=payroll(args);
  assert.equal(plan.gross,125448000);
  assert.equal(plan.pkp,61848000);
  assert.equal(plan.annualTax,3277200);
  assert.equal(plan.months[2].tax,261350);
  assert.equal(plan.months[2].net,9338650);
  assert.equal(plan.months[11].tax,402350);
  assert.equal(plan.net,111922800);
  const high=payroll({...args,salary:15e6,healthBase:15e6});
  assert.equal(high.months[0].jp,105474);
  assert.equal(high.months[1].jp,105474);
  assert.equal(high.months[1].net,13385256);
  assert.equal(payroll({...args,salary:10547300,healthBase:10547300}).months[1].jp,105473);
  assert.equal(high.months[2].jp,110863);
  assert.equal(high.months[2].health,120000);
  assert.equal(high.months[2].net,13379867);
  const refund=payroll({...args,salary:4e6,healthBase:5999443,bonus:4e6});
  assert.equal(refund.months[0].health,59994);
  assert.ok(refund.months[11].tax<0);
  assert.equal(refund.annualTax,0);
});
test("rekonsiliasi 8 status × 12 bulan bonus × 3 gaji",()=>{
  for(const status in categories) for(let bonusMonth=1;bonusMonth<=12;bonusMonth++) for(const salary of [4e6,12e6,600e6]){
    const r=payroll({...args,healthBase:salary,salary,bonusMonth,bonus:salary,status});
    assert.equal(r.group,categories[status]);
    assert.equal(r.annualTax,r.months.reduce((v,m)=>v+m.tax,0));
    assert.equal(r.net,13*salary-r.annualTax-r.months.reduce((v,m)=>v+m.bpjs,0));
  }
});
test("masukan, target dan gaji setara",()=>{
  for (const bad of ["-1","1.00.000","5,4","  ","0","1000000000001"]) assert.equal(amount(bad),null);
  assert.equal(amount("0",true),0);
  assert.equal(amount("Rp 4.000.000"),4000000);
  assert.equal(ideal(4e6,20),5e6);
  assert.equal(ideal(1,1),2);
  assert.throws(()=>ideal(1,100),RangeError);
  assert.throws(()=>equivalent(1e12,1,1e12),RangeError);
  assert.deepEqual(equivalent(4e6,3e6,4e6),{ratio:5333334,balance:5e6});
});
test("statistik kode nasional, pemekaran, lokal dan tanpa data",()=>{
  const data=Object.fromEntries(["stats","lokal","provinsi","umk"].map(k=>[k,JSON.parse(readFileSync("dist/"+k+".json"))]));
  assert.equal(statistic(data,"11","wage"),3932552);
  assert.equal(statistic(data,"91","tpt"),6.96);
  assert.equal(statistic(data,"96","tpt"),6.85);
  assert.equal(statistic(data,"95","wage",2025),null);
  assert.equal(statistic(data,"32.75","wage",2025),5690752.95);
  assert.equal(statistic(data,"32.75","cost"),2827217);
  assert.equal(statistic(data,"11.01","cost"),1094695);
  assert.equal(statistic(data,"12.04","wage"),undefined);
  assert.equal(statistic(data,"12.04","cost"),804697);
  assert.equal(statistic(data,"31.71","wage"),undefined);
  assert.equal(statistic(data,"31.74","cost"),3636405);
  assert.equal(statistic(data,"35.78","wage"),5288796);
  assert.equal(data.umk.info["31.71"].basis,"UMP");
  assert.equal(data.umk.info["18.08"].amount,3215764);
  assert.equal(Object.keys(data.umk.rows).length,253);
  assert.equal(Object.keys(data.umk.info).length,514);
  assert.equal(Object.keys(data.lokal.rows).length,514);
  assert.equal(Object.keys(data.lokal.history).length,74);
  assert.equal(new Set([...Object.keys(data.lokal.rows),...Object.keys(data.lokal.history)]).size,514);
  assert.equal(data.lokal.rows["52.01"][0],1229755);
  assert.equal(data.lokal.rows["11.18"][0],1084439);
  assert.equal(data.lokal.rows["11.71"][0],2366856);
  assert.equal(data.umk.info["72.05"].amount,3198109.05);
  assert.equal(data.umk.info["51.08"].level,"regional");
  assert.equal(data.umk.info["15.07"].level,"secondary");
  assert.equal(statistic(data,"11.08","cost"),1109242);
  assert.equal(statistic(data,"11.16","cost"),1115799);
  assert.equal(data.lokal.rows["11.15"][0],1476559);
  assert.equal(data.lokal.history["52.01"],undefined);
  assert.ok(Object.values(data.lokal.history).every(r=>new URL(r.url).hostname.endsWith(".bps.go.id") && r.food>0 && r.other>0));
  assert.equal(data.lokal.rows["96.71"][0],1805025);
});

test("upah 2026 dipisahkan dari pembanding pemagangan",()=>{
  const data=Object.fromEntries(["stats","umk"].map(k=>[k,JSON.parse(readFileSync("dist/"+k+".json"))]));
  const info=data.umk.info;
  const checked=Object.values(info).filter(r=>r.checkUrl);
  assert.equal(checked.length,64);
  assert.equal(new Set(checked.map(r=>r.checkNo)).size,64);
  const count=(basis,level)=>checked.filter(r=>r.basis===basis && r.level===level).length;
  assert.equal(count("UMP","statement"),15);
  assert.equal(count("UMP","inferred"),45);
  assert.equal(count("UMK","copy"),3);
  assert.equal(count("UMK","secondary"),1);
  assert.equal(checked.filter(r=>r.amount===r.allowance).length,46);
  assert.equal(info["15.07"].allowance,3486521);
  assert.equal(info["81.71"].allowance,3381255);
  assert.equal(statistic(data,"81.71","wage"),3381225);
  assert.equal(statistic(data,"76.02","wage"),3363847);
  assert.equal(statistic(data,"76.04","wage"),3327886);
  for(const [province,value,n] of [["74",3306496.18,14],["76",3315934.82,3]]){
    assert.equal(statistic(data,province,"wage"),value);
    const group=Object.entries(info).filter(([c,r])=>c.startsWith(province+".") && r.basis==="UMP");
    assert.equal(group.length,n);
    for(const [code,r] of group){
      assert.equal(r.amount,value);
      assert.equal(data.stats.provinces[province].umpSource,r.amountUrl);
      assert.equal(data.umk.rows[code],undefined);
    }
  }
});
