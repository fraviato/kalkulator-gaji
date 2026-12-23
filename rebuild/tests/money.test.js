import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseRupiah, calculate } from "../src/money.js";

test("validasi seluruh teks dan batas rupiah",()=>{
  for (const s of ["4000000","4.000.000","Rp4.000.000","Rp 4.000.000"]) assert.equal(parseRupiah(s),4000000);
  for (const s of [""," ","-4000000","4.00.000","0","4,5","4.50","1e6","1 000","Rp-5","1a","9007199254740992","9.007.199.254.740.992"]) {
    assert.equal(parseRupiah(s),null,s);
  }
  assert.equal(parseRupiah("9.007.199.254.740.991"), Number.MAX_SAFE_INTEGER);
  for (const v of [null,0,-2,1.2,Infinity,NaN,2**53]) {
    assert.equal(calculate(v,1),null);
    assert.equal(calculate(1,v),null);
  }
});
test("27 wilayah Jawa Barat × 3 batas",()=>{
  const {rows} = JSON.parse(readFileSync(new URL("../../riset/jabar-2026.json",import.meta.url)));
  assert.equal(Object.keys(rows).length,27);
  for (const {total} of Object.values(rows)) {
    assert.deepEqual(calculate(total,total), {label:"Impas",amount:0});
    assert.deepEqual(calculate(total+1,total), {label:"Sisa",amount:1});
    assert.deepEqual(calculate(total-1,total), {label:"Defisit",amount:1});
  }
});
