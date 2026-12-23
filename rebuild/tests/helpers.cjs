const fs = require("node:fs");
const assert = require("node:assert/strict");
const url = "http://127.0.0.1:"+(process.env.REVIEW_PORT||5197)+"/";
const out = "work/acceptance/";
fs.mkdirSync(out,{recursive:true});

const capture = (page,name) => page.screenshot({path:out+name+".png",fullPage:true});
const get = (p,id) => p.locator("#"+id);
const content = (p,id) => get(p,id).textContent();
const select = async (p,term,code,touch=false)=>{
  if ((await get(p,"homeProvince").inputValue())!==code.slice(0,2)) await get(p,"homeProvince").selectOption(code.slice(0,2));
  await get(p,"query").fill(term);
  const option = p.locator('#options [data-code="'+code+'"]');
  if (touch) await option.tap();
  else await option.click();
  const name=JSON.parse(fs.readFileSync("dist/wilayah.json")).regions.find(r=>r.code===code).name;
  assert.equal(await content(p,"selected"),name);
  assert.equal(await get(p,"query").inputValue(),name);
};
async function geo(p,code,touch=false) {
  const path = p.locator('#canvas path[data-code="'+code+'"]');
  await path.waitFor();
  await p.locator("#canvas").scrollIntoViewIfNeeded();
  // Hit a visible interior point, including small municipalities and island groups.
  const point = await path.evaluate(path=>{
    const b=path.getBoundingClientRect();
    const inv=path.getScreenCTM().inverse();
    const step=Math.max(0.4,Math.min(b.width,b.height)/32);
    const test=(x,y)=>path.isPointInFill(new DOMPoint(x,y).matrixTransform(inv)) && document.elementFromPoint(x,y)===path;
    for (const offset of [2,1,0]) {
      for(let y=b.top;y<b.bottom;y+=step) for(let x=b.left;x<b.right;x+=step) {
        if(test(x,y) && (!offset || (test(x+offset,y) && test(x-offset,y) && test(x,y-offset) && test(x,y+offset)))) return {x,y};
      }
    }
  });
  assert.ok(point,"Tidak ada titik klik "+code);
  if(touch) await p.touchscreen.tap(point.x,point.y);
  else await p.mouse.click(point.x,point.y);
}
const format = n=>"Rp"+n.toLocaleString("id-ID");
async function loaded(p) {
  await p.goto(url);
  await p.waitForFunction(()=>document.querySelectorAll("#canvas path").length===38 && document.querySelectorAll("#rows button").length===8 && document.querySelector("#rows td:last-child")?.textContent.includes("Rp") && document.querySelector("#rows td:nth-child(3)")?.textContent.includes("Rp"));
}
async function results(p,amount,wage,label="Sisa") {
  assert.equal(await content(p,"netAmount"),amount===null?"—":format(amount));
  assert.equal(await content(p,"netLabel"),label+" per bulan");
  if (wage) assert.equal(await content(p,"wageValue"),format(wage));
  else {
    const code=await p.locator('#rows [aria-pressed="true"]').getAttribute("data-code");
    const entry=JSON.parse(fs.readFileSync("dist/umk.json")).info[code];
    assert.ok(entry);
    assert.equal(await content(p,"wageValue"),format(entry.amount));
    assert.ok((await content(p,"wageLabel")).includes(entry.basis));
  }
}
async function clean(p) {
  for(const id of ["query","salary","own","province"]) assert.equal(await get(p,id).inputValue(),"",id);
  for(const id of ["netAmount","costValue","wageValue"]) assert.equal(await content(p,id),"—");
  assert.equal(await p.locator('[aria-pressed="true"],input:checked').count(),0);
}
module.exports = {fs,assert,url,out,capture,get,content,select,geo,format,loaded,results,clean};

async function reveal(page,id){
  const field=get(page,id);
  await field.waitFor({state:"attached"});
  for(let i=0;i<5;i++){
    const outer=page.locator("details:not([open])").filter({has:field}).first();
    if(!await outer.count())return;
    await outer.locator(":scope > summary").click();
  }
  throw new Error("Tidak bisa membuka "+id);
}
module.exports.reveal=reveal;
