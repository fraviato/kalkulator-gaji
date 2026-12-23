const {reveal}=require("./helpers.cjs");
const {chromium}=require("playwright");
const {fs,assert,url,loaded,select}=require("./helpers.cjs");
const dir="work/features/";
fs.mkdirSync(dir,{recursive:true});
const data=name=>JSON.parse(fs.readFileSync("dist/"+name+".json"));
const {regions,provinces}=data("wilayah");
const report={};
async function run(p) {
  p.setDefaultTimeout(6000);
  const errors=[], requests=[],logs=[];
  p.on("pageerror",e=>errors.push(e.message));
  p.on("console",msg=>logs.push(msg.text()));
  p.on("request",r=>requests.push([r.method(),r.url(),r.postData()]));
  const $=id=>p.locator("#"+id);
  const shot=name=>p.screenshot({path:dir+name+".png",fullPage:true});
  const tab=async mode=>{
    if(!await p.locator('#workspace[data-feature="'+mode+'"]').count())
      await p.click('.toolCard[data-mode="'+mode+'"]');
    if(mode==="stats")await reveal(p,"geoView");
    else await reveal(p,"aprov");
    await p.waitForSelector(mode==="stats"?"#geoView path":"#aprov");
  };
  const region=async (code,k="a")=>{
    await reveal(p,k+"prov");
    await $(k+"prov").selectOption(code.slice(0,2));
    await $(k+"place").selectOption(code);
  };
  const calc=async expected=>{
    const before=requests.length;
    await p.click(".primary");
    assert.equal(requests.length,before);
    if (expected===null) {
      assert.ok(await $("outcome").isHidden());
      assert.ok(await $("planError").textContent());
    } else {
      await $("figure").waitFor();
      assert.equal(await $("figure").textContent(),expected);
    }
  };
  const setCost=async (n,k="a")=>{
    await reveal(p,k+"basisCost");
    await $(k+"basisCost").selectOption("own");
    await $(k+"total").fill(String(n));
  };
  await loaded(p);
  await select(p,"Kota Bekasi","32.75");
  await $("salary").fill("4000000");
  assert.ok(await $("useKhl").isChecked());
  assert.equal(await $("costValue").textContent(),"Rp"+data("stats").provinces["32"].khl.toLocaleString("id-ID"));
  await reveal(p,"useLocal"); await $("useLocal").check();
  assert.match(await $("surveyNote").innerText(),/BPS/);
  await p.click(".toolCard[data-mode=advanced]");
  assert.equal(await $("abasisCost").inputValue(),"local");
  await calc("Rp1.172.783");
  assert.match(await $("outcome").textContent(),/tidak dipotong lagi/);
  {await reveal(p,"atype");await $("atype").selectOption("gross");}
  assert.ok(await $("outcome").isVisible());
  assert.notEqual(await $("figure").textContent(),"Rp1.172.783");
  {await reveal(p,"apay");await $("apay").fill("10000000");}
  await calc("Rp6.511.433");
  await shot("gross");
  await $("month").selectOption("11");
  await calc("Rp6.370.433");
  {await reveal(p,"aworkProv");await $("aworkProv").selectOption("11");}
  await $("awork").selectOption("11.01");
  await calc(null);
  await $("ajkn").fill("10000000");
  await calc("Rp6.370.433");
  {await reveal(p,"apay");await $("apay").fill("0");}
  await calc(null);
  await $("clearAll").click();
  await $("confirmReset").click();
  assert.equal(await $("apay").inputValue(),"");
  assert.equal(await $("salary").inputValue(),"");
  report.advanced="PASS";
  await tab("budget");
  await region("11.01");
  assert.equal(await $("abasisCost").inputValue(),"khl");
  await calc("Rp3.654.466");
  await reveal(p,"abasisCost"); await $("abasisCost").selectOption("local");
  assert.ok(await $("asurvey").isVisible());
  await calc("Rp1.094.695");
  {await reveal(p,"abasisCost");await $("abasisCost").selectOption("history2024");}
  await calc("Rp"+data("lokal").history["11.01"].total.toLocaleString("id-ID"));
  {await reveal(p,"abasisCost");await $("abasisCost").selectOption("province");}
  await calc("Rp1.299.756");
  {await reveal(p,"abasisCost");await $("abasisCost").selectOption("khl");}
  await calc("Rp3.654.466");
  await region("11.08");
  assert.equal(await $("abasisCost").inputValue(),"khl");
  await calc("Rp3.654.466");
  await reveal(p,"abasisCost"); await $("abasisCost").selectOption("local");
  assert.ok(await $("asurvey").isVisible());
  await calc("Rp1.109.242");
  assert.equal(await $("abasisCost").inputValue(),"local");
  assert.equal(await p.locator('#abasisCost option[value="model"]').count(),0);
  await region("11.16");
  assert.equal(await $("abasisCost").inputValue(),"khl");
  await calc("Rp3.654.466");
  await reveal(p,"abasisCost"); await $("abasisCost").selectOption("local");
  assert.ok(await $("asurvey").isVisible());
  await calc("Rp1.115.799");
  {await reveal(p,"abasisCost");await $("abasisCost").selectOption("items");}
  await calc(null);
  await $("aitem0").fill("1250000");
  await $("aitem1").fill("1750000");
  {await reveal(p,"aitem6");await $("aitem6").fill("234567");}
  await calc("Rp3.234.567");
  await $("aitem2").fill("-20");
  await calc(null);
  report.budget="PASS";
  await tab("compare");
  await $("atype").selectOption("net");
  await region("32.75"); await region("12.04","b");
  await setCost(3e6); await setCost(4e6,"b");
  {await reveal(p,"apay");await $("apay").fill("4000000");}
  {await reveal(p,"bpay");await $("bpay").fill("6000000");}
  await calc("Rp1.000.000");
  assert.match(await $("outcome").textContent(),/tawaran B/);
  await shot("offers");
  {await reveal(p,"bpay");await $("bpay").fill("5000000");}
  await calc("Rp0");
  {await reveal(p,"bpay");await $("bpay").fill("2000000");}
  await calc("Rp3.000.000");
  assert.match(await $("outcome").textContent(),/kurang Rp2.000.000/);
  await reveal(p,"apay");await $("apay").fill("2000000");await calc("Rp1.000.000");
  assert.match(await $("outcome").innerText(),/Kedua gaji belum cukup/);
  await $("bpay").fill("3000000");await calc("Rp0");
  assert.match(await $("outcome").innerText(),/Kekurangannya sama/);
  await $("apay").fill("3000000");await $("bpay").fill("4000000");await calc("Rp0");
  assert.match(await $("outcome").innerText(),/Keduanya pas/);
  report.compare="PASS";
  await tab("equal");
  await region("32.75"); await region("12.04","b");
  await setCost(3e6); await setCost(4e6,"b");
  {await reveal(p,"apay");await $("apay").fill("4000000");}
  await calc("Rp5.333.334");
  assert.match(await $("outcome").textContent(),/Rp5.000.000/);
  assert.match(await $("outcome").innerText(),/75%/);
  await $("apay").fill("1000000000001");await calc(null);
  assert.match(await $("planError").innerText(),/maksimal Rp1 triliun/);
  await $("apay").fill("4000000");
  report.equal="PASS";
  await tab("ideal");
  await region("32.75"); await setCost(4e6);
  await $("savings").fill("0");await calc("Rp4.000.000");
  assert.match(await $("outcome").innerText(),/Belum ada sisa/);
  await $("savings").fill("100"); await calc(null);
  await $("savings").fill("20"); await calc("Rp5.000.000");
  report.ideal="PASS";
  await tab("stats");
  const count=()=>p.locator("#rankList button").count();
  assert.equal(await count(),38);
  {await reveal(p,"year");await $("year").selectOption("2025");}
  assert.equal(await count(),37);
  {await reveal(p,"order");await $("order").selectOption("asc");}
  assert.match(await p.locator("#rankList button").first().textContent(),/Jawa Tengah/);
  for(const key of ["ipm","poverty","tpt","cost","khl","gap","wage"]) {
    await $("indicator").selectOption(key);
    assert.equal(await count(),key==="wage"?37:38);
  }
  {await reveal(p,"year");await $("year").selectOption("2026");}
  await $("primaryArea").selectOption("32");
  {await reveal(p,"secondaryArea");await $("secondaryArea").selectOption("11");}
  await shot("stats");
  await $("drill").click();
  await p.waitForSelector('#geoView [data-area="32.75"]');
  await $("primaryArea").selectOption("32.75");
  {await reveal(p,"secondaryArea");await $("secondaryArea").selectOption("32.16");}
  assert.equal(await count(),27);
  assert.match(await $("profiles").textContent(),/5.690.752,95/);
  await shot("districts");
  await $("useArea").click();
  assert.equal(await $("aplace").inputValue(),"32.75");
  await tab("stats");
  let paths=0,local=0;
  for (const province of provinces) {
    await $("scope").selectOption(province.code);
    await $("indicator").selectOption("cost");
    const codes=regions.filter(r=>r.provinceCode===province.code).map(r=>r.code);
    await p.waitForSelector('#geoView [data-area="'+codes[0]+'"]');
    const actual=await p.locator("#geoView path").evaluateAll(list=>list.map(path=>path.dataset.area));
    assert.deepEqual(actual.sort(),codes.sort());
    paths+=actual.length;
    local+=await count();
  }
  assert.equal(local,514);
  assert.equal(paths,514);
  report.statistics={status:"PASS",paths,local};
  await p.route("**/peta11.json",async route=>{
    await new Promise(resolve=>setTimeout(resolve,400));
    await route.continue();
  },{times:1});
  await p.reload();
  await p.click(".toolCard[data-mode=stats]"); await reveal(p,"geoView");
  await $("scope").selectOption("11");
  {await reveal(p,"order");await $("order").selectOption("asc");}
  await p.waitForSelector('#geoView [data-area="11.01"]');
  assert.equal(await p.locator("#geoView path").count(),23);
  await p.route("**/peta11.json",route=>route.abort(),{times:1});
  await p.reload();
  await p.click(".toolCard[data-mode=stats]"); await reveal(p,"geoView");
  await $("scope").selectOption("11");
  await p.click("#geoView button");
  await p.waitForSelector('#geoView [data-area="11.01"]');
  await tab("advanced");
  await region("32.75");
  await $("atype").selectOption("net");
  {await reveal(p,"apay");await $("apay").fill("13672859");}
  await setCost(7654321);
  await calc("Rp6.018.538");
  await $("clearAll").click();
  await $("confirmReset").click();
  assert.ok(await p.evaluate(()=>[...document.querySelectorAll("input")].every(el=>!el.value || el.type==="radio")));
  const state=await p.evaluate(async()=>[location.href,JSON.stringify(localStorage),JSON.stringify(sessionStorage),document.cookie,await indexedDB.databases(),await caches.keys()]);
  assert.deepEqual(state,[url,"{}","{}","",[],[]]);
  assert.ok(requests.every(([method,path,body])=>method==="GET" && path.startsWith(url) && !path.includes("?") && !body));
  assert.doesNotMatch(JSON.stringify({requests,logs}),/13672859|7654321|13\.672\.859|7\.654\.321/);
  assert.deepEqual(errors,[]);
  report.privacy="PASS";
  report.layout=[];
  for (const [width,height] of [[320,568],[390,844],[768,1024],[1280,720]]) {
    await p.setViewportSize({width,height});
    for (const mode of ["advanced","budget","compare","equal","ideal","stats"]) {
      await tab(mode);
      if(mode==="stats") {await reveal(p,"secondaryArea");await $("secondaryArea").selectOption("11");}
      else {
        await region("32.75");
        if (["compare","equal"].includes(mode)) await region("32.16","b");
        if (["compare","advanced","equal"].includes(mode)) {
          {await reveal(p,"atype");await $("atype").selectOption("gross");}
          {await reveal(p,"apay");await $("apay").fill("10000000");}
          if(mode==="compare") {await reveal(p,"bpay");await $("bpay").fill("6000000");}
        }
        if (mode==="ideal") await $("savings").fill("20");
        await p.click(".primary");
        await $("figure").waitFor();
      }
      for (const size of [16,32]) {
        await p.evaluate(n=>document.documentElement.style.fontSize=n+"px",size);
        const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
        assert.equal(overflow,0,mode+" "+width+"/"+size);
        if (width===390 && (mode==="stats" || mode==="compare")) await shot(mode+"-"+width+"-"+size);
        report.layout.push({width,height,mode,size,overflow});
      }
      await p.evaluate(()=>document.documentElement.style.fontSize="");
    }
  }
  assert.deepEqual(errors,[]);
  console.log("PASS",paths,"kode",local,"data lokal",report.layout.length,"uji tampilan");
}
(async()=>{
  const browser=await chromium.launch({channel:"chrome",headless:true});
  const p=await browser.newPage({viewport:{width:1280,height:720}});
  try{await run(p)}
  catch(e){report.error=e.stack;await p.screenshot({path:dir+"failure.png"});throw e}
  finally{fs.writeFileSync(dir+"report.json",JSON.stringify(report,null,2));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
