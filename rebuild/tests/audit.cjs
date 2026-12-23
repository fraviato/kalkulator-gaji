const {reveal}=require("./helpers.cjs");
const {chromium}=require("playwright");
const {loaded,assert,fs}=require("./helpers.cjs");
(async()=>{
  const browser=await chromium.launch({channel:"msedge",headless:true});
  const page=await browser.newPage({viewport:{width:1280,height:820}});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  const $=id=>page.locator("#"+id);
  const fill=async(id,v)=>{await reveal(page,id);await $(id).fill(String(v))};
  const pick=async(id,v)=>{await reveal(page,id);await $(id).selectOption(String(v))};
  const check=async(id,value)=>assert.equal(await $(id).inputValue(),
    value && ["apay","bpay","ajkn"].includes(id)?Number(value).toLocaleString("id-ID"):value,id);
  const tab=async mode=>{
    if(!await page.locator('#workspace[data-feature="'+mode+'"]').count())
      await page.click('.toolCard[data-mode="'+mode+'"]');
    await $(mode==="home"?"homeProvince":mode==="stats"?"scope":"aprov").waitFor();
  };
  const place=async(k,code)=>{
    await pick(k+"prov",code.slice(0,2));
    await pick(k+"place",code);
  };
  const calc=async(expected)=>{
    await page.click("#plan .primary");
    if (expected) {
      await $("figure").waitFor();
      assert.equal(await $("figure").textContent(),expected);
    } else assert.ok(await $("outcome").isHidden());
  };
  const capture=async name=>page.screenshot({path:"work/audit/"+name+".png"});
  try {
    fs.mkdirSync("work/audit",{recursive:true});
    await loaded(page);
    const expected=fs.readFileSync("../riset/nasional-2026/perlu-verifikasi-upah.csv","utf8").trim().split(/\r?\n/).slice(1).map(line=>line.split(",")[0]).sort();
    assert.equal(expected.length,46);
    await reveal(page,"reviewList"); await $("reviewList").click();
    assert.deepEqual(await page.locator("#reviewGroups button").evaluateAll(buttons=>buttons.map(b=>b.dataset.code).sort()),expected);
    await capture("review");
    await page.click('#reviewGroups [data-province="15"] summary');
    await page.click('#reviewGroups [data-code="15.07"]');
    assert.match(await $("reviewNotice").textContent(),/Salinan SK/);
    assert.equal(await page.locator("#rows .reviewMark").count(),1);
    await $("reset").click();
    assert.ok(await $("reviewNotice").isHidden());
    for (const [alias,code] of [["Solo","33.72"],["Jogja","34.71"],["Jaksel","31.74"],["Tangsel","36.74"]]) {
      await fill("query",alias);
      assert.equal(await page.locator("#options [role=option]").getAttribute("data-code"),code);
    }
    await pick("homeProvince","32");
    assert.equal(await page.locator("#options [role=option]").count(),27);
    await fill("query","Jakarta");
    assert.equal(await page.locator("#options [role=option]").count(),0);
    await fill("query","Bekasi");
    assert.deepEqual(await page.locator("#options [role=option]").evaluateAll(rows=>rows.map(r=>r.dataset.code)),["32.16","32.75"]);
    await capture("bekasi");
    await page.click('#options [data-code="32.75"]');
    await reveal(page,"useOwn"); await $("useOwn").check();
    await fill("own",5000000);
    await fill("salary",8000000);
    assert.equal(await $("netAmount").textContent(),"Rp3.000.000");
    await reveal(page,"useLocal"); await $("useLocal").check();
    await $("useWage").click();
    await check("atype","gross");
    await check("apay","5999443");
    await calc("Rp2.885.210");
    await tab("budget");
    await pick("abasisCost","items");
    await fill("aitem0",2000000);
    await fill("aitem1",3000000);
    await calc("Rp5.000.000");
    await page.click(".toolCard[data-mode=ideal]");
    await fill("savings",20);
    await calc("Rp6.250.000");
    await tab("ideal");
    await check("savings","20");
    assert.equal(await $("figure").textContent(),"Rp6.250.000");
    await tab("home");
    await fill("salary",8100000);
    await page.click(".toolCard[data-mode=advanced]");
    await check("abasisCost","items");
    await check("apay","8100000");
    await tab("equal");
    await pick("atype","net");
    await fill("apay",8000000);
    await place("b","32.75");
    await check("bbasisCost","khl");
    await calc(null);
    assert.ok(await $("acceptScope").isVisible());
    await $("copyBudget").click();
    await calc("Rp8.000.000");
    await pick("atype","gross");
    await fill("abonus",8000000);
    await calc("Rp7.554.552");
    await pick("month",3);
    await calc("Rp7.554.552");
    await tab("compare");
    await pick("abasisCost","local");
    await place("b","32.75");
    await pick("bbasisCost","local");
    await pick("btype","gross");
    await fill("bpay",9000000);
    await fill("bbonus",9000000);
    await pick("bwhen",5);
    await pick("month",2);
    await calc("Rp6.059.227");
    await page.click(".morePeriods>summary");
    assert.match(await $("outcome").innerText(),/Tawaran B menyisakan lebih banyak uang Rp11.889.850/);
    await capture("offers");
    await pick("month",3);
    await calc("Rp920.797");
    await pick("aworkProv","31");
    await pick("awork","31.74");
    await calc("Selisih Rp13.000.000");
    assert.match(await $("outcome").innerText(),/belum dikurangi/);
    await fill("ajkn",8000000);
    await $("ajkn").blur();
    await pick("aplace","32.73");
    await check("ajkn","8000000");
    await check("awork","31.74");
    await check("bplace","32.75");
    await pick("bworkProv","31");
    await pick("bwork","31.71");
    await check("awork","31.74");
    await page.setViewportSize({width:390,height:844});
    await fill("bjkn",100);
    await calc(null);
    const bounds=await $("bjknErrorInline").boundingBox();
    assert.ok(bounds.y>=0 && bounds.y+bounds.height<=844);
    await capture("field");
    await tab("stats");
    await pick("year",2024);
    await pick("primaryArea","31");
    await reveal(page,"drill"); await $("drill").click();
    await check("indicator","wage");
    await check("year","2024");
    assert.match(await $("count").innerText(),/0 dari 6/);
    await page.click("#count button");
    await check("year","2024");
    await check("primaryArea","31");
    await tab("advanced");
    await $("clearAll").click();
    await $("confirmReset").click();
    await check("apay","");
    await tab("compare");
    await check("bplace","");
    await check("bpay","");
    await tab("home");
    for (const [code,basis,amount] of [
      ["31.74","UMP",5729876],["35.78","UMK",5288796],["12.12","UMK",3404422.49],
      ["74.72","UMP",3306496.18],["76.05","UMP",3315934.82],["81.71","UMK",3381225],
      ["15.07","UMK",3486521],["76.02","UMK",3363847],["76.04","UMK",3327886]
    ]) {
      await pick("homeProvince",code.slice(0,2));
      await page.click('#options [data-code="'+code+'"]');
      assert.ok((await $("wageLabel").textContent()).includes(basis));
      assert.equal(await $("wageValue").textContent(),"Rp"+amount.toLocaleString("id-ID"));
      assert.ok((await page.locator("#wageSource a").first().getAttribute("href")).startsWith("https://"));
      await $("useWage").click();
      await check("apay",String(Math.ceil(amount)));
      if (basis==="UMP") await check("ajkn",String(Math.ceil(amount)));
      await check("atype","gross");
      await page.click("#plan .primary");
      await $("figure").waitFor();
      assert.equal(await page.locator("#outcome .reviewNotice").count(),Number(expected.includes(code)));
      await tab("home");
    }
    await pick("homeProvince","52");
    await page.click('#options [data-code="52.01"]');
    assert.equal(await $("useHistory").isVisible(),false);
    await pick("homeProvince","17");
    await page.click('#options [data-code="17.01"]');
    await reveal(page,"useHistory"); await $("useHistory").check();
    assert.equal(await $("costValue").textContent(),"Rp1.156.905");
    await $("useWage").click();
    await check("abasisCost","history2023");
    assert.doesNotMatch(await $("adescription").textContent(),/NaN|undefined/);
    await page.click("#plan .primary");
    await $("figure").waitFor();
    assert.deepEqual(errors,[]);
    console.log("PASS alur audit, lokasi, UMK, anggaran, gaji setara, bonus, JKN, statistik dan reset");
  } catch(e) {
    await capture("error");
    console.error(errors);
    throw e;
  } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
