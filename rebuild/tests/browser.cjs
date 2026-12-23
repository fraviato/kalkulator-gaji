const {reveal}=require("./helpers.cjs");
const {chromium} = require("playwright");
const {mapAccess,checkMap} = require("./map-access.cjs");
const {fs,assert,url,out,capture,get,content,select,geo,format,loaded,results,clean} = require("./helpers.cjs");
const dataset = name => JSON.parse(fs.readFileSync("dist/"+name+".json"));
const pilot = Object.values(JSON.parse(fs.readFileSync("../riset/jabar-2026.json","utf8")).rows);
const report = {};
const save = () => fs.writeFileSync(out+"results.json",JSON.stringify(report,null,2));
const screen = {width:1280,height:720};
async function localSurvey(p) {
  await reveal(p,"useLocal");
  await get(p,"useLocal").check();
}
const tasks = {
  async "F1-02"(p,stats) {
    await loaded(p); await reveal(p,"canvas");
    const {regions,provinces}=dataset("wilayah");
    stats.provinces=[];
    for (const province of provinces) {
      await geo(p,province.code);
      assert.equal(await get(p,"province").inputValue(),province.code,province.name);
      const group=regions.filter(r=>r.provinceCode===province.code);
      assert.equal(await content(p,"coverage"),group.length+" kabupaten/kota");
      assert.equal(await get(p,"homeProvince").inputValue(),province.code);
      await p.locator('#canvas [data-code="'+group[0].code+'"]').waitFor();
      const codes=await p.locator("#canvas path").evaluateAll(paths=>paths.map(path=>path.dataset.code));
      assert.deepEqual(codes.sort(),group.map(r=>r.code).sort());
      await get(p,"query").click();
      assert.equal(await p.locator("#options [role=option]").count(),group.length);
      await get(p,"query").press("Escape");
      stats.provinces.push(province.code);
      await get(p,"back").click();
      assert.equal(await get(p,"province").inputValue(),"");
    }
    await geo(p,"32");
    await p.locator("#canvas text.district").first().waitFor();
    stats.labelChecks = await p.locator("#canvas text.district").evaluateAll(nodes=>nodes.map(t=>{
      const r=t.getBoundingClientRect();
      const area=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      return [t.dataset.for,area?.dataset.code];
    }));
    for (const [expected,actual] of stats.labelChecks) assert.equal(actual,expected);
    stats.details=[];
    for (const {code} of pilot) {
      await geo(p,code);
      assert.equal(await get(p,"query").inputValue(),regions.find(r=>r.code===code).name,code);
      assert.equal(await p.locator("#canvas [aria-pressed=true]").getAttribute("data-code"),code);
      assert.equal(await p.locator("#rows [aria-pressed=true]").getAttribute("data-code"),code);
      stats.details.push(code);
    }
    await p.mouse.move(1,1);
    await get(p,"query").fill("Bogor");
    const options=p.locator("#options [role=option]");
    stats.bogor=await options.allInnerTexts();
    assert.deepEqual(await options.evaluateAll(nodes=>nodes.map(n=>n.dataset.code)),["32.01","32.71"]);
    await capture(p,"F1-02-bogor");
    await get(p,"query").press("ArrowDown");
    await get(p,"query").press("ArrowDown");
    await get(p,"query").press("Enter");
    assert.equal(await get(p,"query").inputValue(),"Kota Bogor");
    await get(p,"back").click();
    await get(p,"next").click();
    const firstRow=p.locator("#rows button").first();
    const rowProvince=(await firstRow.getAttribute("data-code")).slice(0,2);
    await firstRow.click();
    assert.equal(await get(p,"province").inputValue(),rowProvince);
    await get(p,"reset").click();
    await clean(p);
    await reveal(p,"canvas"); await get(p,"canvas").focus();
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("Enter");
    assert.equal(await get(p,"province").inputValue(),"11");
    await get(p,"reset").click();
    await clean(p);
  },
  async "F1-03"(p,stats) {
    await loaded(p); await reveal(p,"canvas");
    await select(p,"Bekasi","32.75");
    await localSurvey(p);
    await get(p,"salary").fill("Rp4.000.000");
    await get(p,"submit").click();
    await results(p,1172783,5999443);
    assert.ok((await p.locator("#wageSource a").getAttribute("href")).endsWith("2025kg00320862.pdf#page=3"));
    await capture(p,"F1-03-bekasi");
    await select(p,"Bekasi","32.16");
    await localSurvey(p);
    await results(p,1841332,5938885);
    await capture(p,"F1-03-kabupaten-bekasi");
    stats.bekasi = ["32.75 +1172783 UMK 5999443","32.16 +1841332 UMK 5938885"];
    stats.boundaries=[];
    for(const {code,umk2026,total} of pilot) {
      await geo(p,code);
      await localSurvey(p);
      for (const delta of [-1,0,1]) {
        await get(p,"salary").fill(String(total+delta));
        await results(p,Math.abs(delta),umk2026,["Kekurangan","Impas","Sisa"][delta+1]);
        stats.boundaries.push([code,total+delta,delta]);
      }
    }
  },
  async "F1-04"(p,stats) {
    await loaded(p); await reveal(p,"canvas");
    await get(p,"salary").fill("4000000");
    await select(p,"nias","12.04");
    await localSurvey(p);
    await results(p,3195303,null);
    assert.equal(await content(p,"costValue"),"Rp804.697");
    await capture(p,"F1-04-nias");
    await select(p,"ambon","81.71");
    assert.equal(await content(p,"wageValue"),"Rp3.381.225");
    assert.match(await content(p,"wageSource"),/lebih tinggi Rp30/);
    assert.ok((await p.locator("#wageSource a").filter({hasText:"no. 292"}).getAttribute("href")).endsWith("2026kmnaker252.pdf#page=10"));
    await select(p,"majene","76.05");
    assert.equal(await content(p,"wageValue"),"Rp3.315.934,82");
    assert.match(await content(p,"wageSource"),/dibulatkan ke atas/);
    await select(p,"aceh utara","11.08");
    await localSurvey(p);
    await results(p,2890758,null);
    assert.equal(await content(p,"costValue"),"Rp1.109.242");
    assert.match(await p.locator("#costSource a").getAttribute("href"),/aceh\.bps\.go\.id\/.*\?year=2025$/);
    await select(p,"aceh tamiang","11.16");
    await localSurvey(p);
    await results(p,2884201,3978204);
    assert.equal(await content(p,"costValue"),"Rp1.115.799");
    await select(p,"aceh selatan","11.01");
    await localSurvey(p);
    await results(p,2905305,null);
    assert.equal(await content(p,"costValue"),"Rp1.094.695");
    assert.ok(await get(p,"useLocal").isChecked());
    await reveal(p,"useProvince"); await get(p,"useProvince").check();
    await results(p,2700244,null);
    assert.equal(await content(p,"costValue"),"Rp1.299.756");
    assert.match(await content(p,"costSource"),/Referensi Provinsi Aceh/);
    await capture(p,"F1-04-aceh");
    await reveal(p,"useOwn"); await get(p,"useOwn").check();
    await get(p,"own").fill("3.000.000");
    await results(p,1000000,null);
    await capture(p,"F1-04-pribadi");
    stats.cases = ["Nias 804697","Aceh Selatan 1094695","Provinsi Aceh 1299756","Pribadi 3000000"];
    await select(p,"aceh barat","11.05");
    assert.equal(await get(p,"own").inputValue(),"3.000.000");
    assert.ok(await get(p,"useOwn").isChecked());
    await results(p,1000000,null);
    await reveal(p,"useOwn"); await get(p,"useOwn").check();
    await get(p,"own").fill("3000000");
    stats.invalid=[];
    for(const field of ["salary","own"]) {
      for (const bad of ["-4000000","4.00.000","4,5","0","","9007199254740992","Rp 4.2"]) {
        const input=get(p,field);
        const valid=field==="salary"?"4000000":"3000000";
        await input.fill(valid);
        await results(p,1000000,null);
        if (bad) {
          // Paste via the isolated headless browser's clipboard.
          await input.fill(bad);
          await input.press("Control+a");
          await input.press("Control+c");
          await input.fill(valid);
          await input.press("Control+a");
          await input.press("Control+v");
          assert.equal(await input.inputValue(),bad);
        } else await input.fill("");
        await get(p,"submit").click();
        await results(p,null,null);
        assert.match(await content(p,field+"Error"),/lebih dari Rp0|Batas/);
        stats.invalid.push([field,bad]);
      }
      await get(p,field).fill(field==="salary"?"4000000":"3000000");
    }
    await capture(p,"F1-04-perbaikan-input");
    stats.failures=[];
    for (const key of ["indonesia","jabar","lokal","provinsi","umk","wilayah","stats"]) {
      const route="**/"+key+".json";
      await p.route(route,r=>["lokal","umk","provinsi"].includes(key) ? r.fulfill({json:{rows:{"32.75":100}}}) : r.abort());
      await p.goto(url,{waitUntil:"networkidle"}); await reveal(p,"canvas");
      const retry=p.locator(["indonesia","jabar"].includes(key)?"#mapError button":'[data-retry="'+key+'"]');
      if (key==="indonesia") await retry.waitFor();
      if(key!=="wilayah") {
        if (key==="provinsi") {
          await select(p,"Aceh Selatan","11.01");
          assert.ok(await get(p,"useProvince").isDisabled());
          await reveal(p,"useOwn"); await get(p,"useOwn").check();
          await get(p,"own").fill("3000000");
        } else await select(p,key==="indonesia"?"nias":"bekasi",key==="indonesia"?"12.04":"32.75");
        if(key!=="provinsi" && key!=="stats") await localSurvey(p);
        await get(p,"salary").fill("4000000");
      }
      if (key==="indonesia") {
        await p.locator('#canvas [data-code="12.04"]').waitFor();
        assert.equal(await content(p,"netAmount"),"Rp3.195.303");
        await get(p,"back").click();
      }
      await retry.waitFor();
      assert.equal(await content(p,"netAmount"),({stats:"—",lokal:"—",wilayah:"—",indonesia:"—",provinsi:"Rp1.000.000"})[key]??"Rp1.172.783");
      if(key==="umk")assert.equal(await content(p,"wageValue"),"—");
      await capture(p,"F1-04-fail-"+key);
      await p.unroute(route);
      await retry.click();
      await retry.waitFor({state:"detached"});
      if (key==="wilayah"||key==="indonesia"||key==="jabar") await p.locator("#canvas path").first().waitFor();
      if (key==="provinsi")assert.ok(await get(p,"useProvince").isEnabled());
      if (key==="stats")await results(p,122871,5999443,"Kekurangan");
      if (key==="lokal"||key==="umk")await results(p,1172783,5999443);
      stats.failures.push(key);
    }
  },
  async "F1-05"(p,stats) {
    stats.flows=[];
    for(const [width,height] of [[1280,720],[768,1024],[390,844],[320,568]]) {
      const phone=width<=390;
      const ctx=await p.context().browser().newContext({
        viewport:{width,height},isMobile:phone,hasTouch:width!==1280,
        recordVideo:{dir:"work/recordings",size:{width,height}}
      });
      const tab=await ctx.newPage();
      tab.setDefaultTimeout(4000);
      const errors=[];
      tab.on("pageerror",e=>errors.push(e.message));
      const flow={width,height,steps:[]};
      stats.flows.push(flow);
      const record=async name=>{
        // Hold each state so the recording can also be checked at normal playback speed.
        await tab.waitForTimeout(600);
        const dimensions=await tab.evaluate(()=>{
          const overlap = (a,b)=>a.bottom>b.top+1 && a.right>b.left+1 && b.bottom>a.top+1 && b.right>a.left+1;
          const rect=id=>document.getElementById(id).getBoundingClientRect();
          const pairs=[["result","costSource"],["salary","submit"],["reset","query"],["costSource","wageSource"],["mapTitle","collapse"],["range","listTitle"],["netLabel","netAmount"],["wageValue","wageSource"],["costValue","costSource"]];
          return {width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
            overlap:pairs.filter(([a,b])=>overlap(rect(a),rect(b))),salaryBottom:rect("salary").bottom,
            salaryTop:rect("salary").top,scrollY};
        });
        flow.steps.push({name,...dimensions});
        await capture(tab,"F1-05-"+width+"-"+name);
        assert.equal(dimensions.overflow,0,width+" "+name);
        assert.deepEqual(dimensions.overlap,[],width+" "+name);
        if(["awal","keyboard"].includes(name)) {
          assert.ok(dimensions.salaryTop>=0 && dimensions.salaryBottom<=dimensions.height+1,"Gaji tidak terlihat "+width+" y="+dimensions.salaryBottom);
          await tab.screenshot({path:out+"F1-05-"+width+"-"+name+"-viewport.png"});
        }
      };
      await loaded(tab);
      await record("awal");
      await reveal(tab,"canvas");
      if(width!==1280) {
        await geo(tab,"32",true);
        await tab.locator('#canvas path[data-code="32.75"]').waitFor();
        await record("jabar");
        await get(tab,"collapse").tap();
        assert.ok(await get(tab,"mapBody").isHidden());
        await get(tab,"query").tap();
        await select(tab,"Bekasi","32.75",true);
      } else {
        await get(tab,"query").focus();
        await tab.keyboard.type("Kota Bekasi",{delay:85});
        await tab.keyboard.press("ArrowDown");
        await tab.keyboard.press("Enter");
        assert.ok(await get(tab,"salary").evaluate(e=>e===document.activeElement));
      }
      if(phone) {
        assert.equal(await get(tab,"salary").getAttribute("inputmode"),"numeric");
        await tab.setViewportSize({width,height:height-260});
        await get(tab,"salary").tap();
        await get(tab,"salary").scrollIntoViewIfNeeded();
        await record("keyboard");
      }
      await tab.keyboard.type("4000000",{delay:95});
      await tab.keyboard.press("Enter");
      if(phone)await tab.setViewportSize({width,height});
      await results(tab,122871,5999443,"Kekurangan");
      await record("hasil");
      if(width!==1280) {
        await tab.setViewportSize({width:height,height:width});
        await results(tab,122871,5999443,"Kekurangan");
        await record("rotasi");
        await tab.setViewportSize({width,height});
        await get(tab,"collapse").tap();
      }
      await tab.evaluate(()=>{document.documentElement.style.fontSize="200%";});
      await record("teks200");
      flow.mapAccess=await mapAccess(tab);
      await tab.screenshot({path:out+"F1-05-"+width+"-map200.png"});
      checkMap(flow.mapAccess);
      for(const locator of [tab.locator("#costSource a"),tab.locator("#wageSource a"),get(tab,"reset")]) {
        await locator.scrollIntoViewIfNeeded();
        await locator.click({trial:true});
      }
      await get(tab,"reset").click();
      await clean(tab);
      await reveal(tab,"canvas"); await record("reset");
      assert.deepEqual(errors,[]);
      const video=tab.video();
      await ctx.close();
      flow.video="F1-05-"+width+".webm";
      await video.saveAs(out+flow.video);
      await video.delete();
      flow.videoBytes=fs.statSync(out+flow.video).size;
      assert.ok(flow.videoBytes>10000);
    }
  },
  async "F1-06"(p,stats) {
    const logs=[],requests=[];
    p.on("console",msg=>logs.push(msg.text()));
    p.on("request",r=>requests.push([r.method(),r.url(),r.postData(),r.headers()]));
    await p.addInitScript(()=>{
      const observer=new MutationObserver(()=>{
        if(document.querySelectorAll("#canvas path").length===38){
          observer.disconnect();
          requestAnimationFrame(()=>requestAnimationFrame(()=>{window.firstMap=performance.now()}));
        }
      });
      observer.observe(document,{childList:true,subtree:true});
    });
    stats.coldMapMs=[];
    for(let i=0;i<5;i++){
      await loaded(p); await reveal(p,"canvas");
      await p.waitForFunction(()=>window.firstMap);
      stats.coldMapMs.push(await p.evaluate(()=>Math.round(window.firstMap)));
    }
    assert.equal(requests.some(r=>r[1].includes("jabar.json")),false);
    assert.deepEqual(await p.locator(".credit a").evaluateAll(as=>as.map(a=>a.href)),["https://www.openstreetmap.org/copyright","https://opendatacommons.org/licenses/odbl/1-0/"]);
    await p.locator('[data-dialog=sources]').click();
    await capture(p,"F1-06-sumber");
    await p.keyboard.press("Escape");
    await select(p,"Bekasi","32.75");
    await p.locator('#canvas path[data-code="32.75"]').waitFor();
    stats.transfer=await p.evaluate(()=>performance.getEntriesByType("resource").filter(r=>/indonesia|jabar/.test(r.name)).map(r=>[r.name,r.encodedBodySize,r.decodedBodySize]));
    const sentinels=[876543219,234561789,641981430];
    const leak = v=>sentinels.some(n=>JSON.stringify(v).replaceAll(".","").includes(String(n)));
    const fill=async()=>{
      await select(p,"Aceh selatan","11.01");
      await reveal(p,"useOwn"); await get(p,"useOwn").check();
      await get(p,"salary").fill(String(sentinels[0]));
      await get(p,"own").fill(String(sentinels[1]));
      await get(p,"submit").click();
      await results(p,sentinels[2],null);
    };
    const check=async()=>{
      const storage=await p.evaluate(async()=>[location.href,JSON.stringify(localStorage),JSON.stringify(sessionStorage),document.cookie,await indexedDB.databases(),await caches.keys(),await navigator.serviceWorker.getRegistrations(),history.state]);
      assert.deepEqual(storage,[url,"{}","{}","",[],[],[],null]);
      assert.deepEqual(await p.context().cookies(),[]);
      assert.equal(leak([requests,storage,logs]),false);
    };
    // Load the district map before checking that the salary inputs send no requests.
    await select(p,"Aceh selatan","11.01");
    await p.locator('#canvas [data-code="11.01"]').waitFor();
    const count=requests.length;
    await fill();
    await check();
    assert.equal(requests.length,count);
    await get(p,"reset").click();
    await clean(p);
    assert.equal(leak(await p.content()),false);
    await fill();
    await p.reload({waitUntil:"networkidle"});
    await clean(p);
    assert.equal(leak(await p.content()),false);
    await check();
    assert.ok(requests.every(([method,addr,body])=>method==="GET" && addr.startsWith(url) && body===null));
    const files=fs.readdirSync("work/devservers").filter(f=>f.endsWith(".log"));
    for(const file of files)assert.equal(leak(fs.readFileSync("work/devservers/"+file,"utf8")),false);
    assert.ok(stats.transfer.length===2 && stats.transfer.every(([,gzip,full])=>gzip>0 && gzip<full));
    stats.privacy={requests:[...new Set(requests.map(r=>r[1]))],logFiles:files.length,console:logs,extraRequestsDuringCalculation:0,leaks:0};
  }
};
(async()=>{
  const browser=await chromium.launch({channel:"msedge",headless:true});
  console.log("Edge",browser.version());
  try {
    for(const [id,run] of Object.entries(tasks)) {
      if(process.argv.length>2 && !process.argv.includes(id))continue;
      const page=await browser.newPage({viewport:screen});
      page.setDefaultTimeout(5000);
      const errors=[];
      page.on("pageerror",e=>errors.push(e.message));
      const stats={};
      report[id]=stats;
      try {
        await run(page,stats);
        assert.deepEqual(errors,[]);
        stats.status="PASS";
      } catch(e) {
        stats.status="FAIL";
        stats.reason=e.stack;
        console.error(e.stack,errors);
        await capture(page,id+"-issue").catch(()=>{});
        process.exitCode=1;
      }
      console.log(id,stats.status);
      save();
      await page.context().close();
    }
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
