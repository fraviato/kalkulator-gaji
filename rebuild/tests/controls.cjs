const {reveal}=require("./helpers.cjs");
const {chromium}=require("playwright");
const {loaded,select,assert,fs}=require("./helpers.cjs");

async function checkControls(page){
  const issues=await page.evaluate(()=>{
    const issues=[];
    const visible=el=>el.getClientRects().length;
    for(const field of document.querySelectorAll("select,#showOptions")){
      if(!visible(field))continue;
      const box=field.tagName==="SELECT"?field.parentElement:field;
      const svg=box.querySelector("svg.pickArrow");
      if(!svg||svg.querySelector("use").getAttribute("href")!=="#chevron"){
        issues.push("Ikon "+field.id);
        continue;
      }
      const rect=svg.getBoundingClientRect(), outer=field.getBoundingClientRect();
      if(rect.width!==20||rect.height!==20||getComputedStyle(svg).strokeWidth!=="2.2px")
        issues.push("Ukuran ikon "+field.id);
      if(Math.abs(outer.right-rect.right-12)>2)
        issues.push("Jarak panah "+field.id+" "+(outer.right-rect.right));
      if(outer.height<44)issues.push("Tinggi "+field.id);
    }
    if(document.documentElement.scrollWidth>innerWidth)issues.push("Lebar halaman");
    return issues;
  });
  assert.deepEqual(issues,[]);
}
async function run(browser,width,height){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<950,isMobile:width<600});
  const errors=[];
  p.setDefaultTimeout(6500);
  p.on("pageerror",e=>errors.push(e.message));
  p.on("response",r=>{if(!r.ok())errors.push(r.status()+" "+r.url())});
  const $=id=>p.locator("#"+id);
  const shot=async name=>p.screenshot({path:"work/audit/ux-"+width+"-"+name+".png"});
  const feature=async mode=>{
    await p.click(".toolCard[data-mode="+mode+"]");
    if(mode==="compare") await reveal(p,"aprov");
    await $(mode==="home"?"salary":mode==="stats"?"scope":"aprov").waitFor();
    await checkControls(p);
  };
  try{
    await loaded(p);
    const why=p.locator(".why summary");
    for (const expanded of [false,true]) {
      if (expanded) await why.click();
      const icon=await why.locator("svg").evaluate(el=>{
        const style=getComputedStyle(el),box=el.getBoundingClientRect();
        return [box.width,box.height,style.strokeWidth,style.fill,
          el.querySelector("use").getAttribute("href"),style.transform!=="none"];
      });
      assert.deepEqual(icon,[20,20,"2.2px","none","#chevron",expanded]);
    }
    await why.click();
    await checkControls(p);
    await select(p,"Majene","76.05");
    await $("salary").fill("8500000");
    await $("salary").blur();
    await $("showOptions").click();
    assert.equal(await p.locator('#options [aria-selected=true]').getAttribute("data-code"),"76.05");
    await p.keyboard.press("Escape");
    await $("salary").click();
    assert.equal(await $("salary").inputValue(),"8.500.000");
    await p.evaluate(()=>scrollTo(0,0));
    await shot("home");
    await feature("advanced");
    assert.equal(await $("apay").inputValue(),"8.500.000");
    assert.ok(await $("anotice").isVisible());
    await shot("advanced");
    await $("clearAll").click();
    await p.keyboard.press("Escape");
    assert.equal(await $("apay").inputValue(),"8.500.000");
    await feature("budget");
    await p.click("[data-key=items]");
    await $("aitem0").fill("1500000");
    await $("aitem1").fill("2000000");
    assert.equal(await $("asubtotal").textContent(),"Rp3.500.000");
    await $("aitem1").fill("3x");
    assert.match(await $("asubtotal").textContent(),/Periksa/);
    await $("aitem1").fill("2000000");
    await $("aitem1").blur();
    assert.equal(await $("aitem1").inputValue(),"2.000.000");
    await p.click("[data-key=khl]");
    await feature("home");
    await $("reset").click();
    await feature("compare");
    assert.equal(await $("apay").inputValue(),"8.500.000");
    assert.equal(await $("aplace").inputValue(),"76.05");
    await reveal(p,"bprov");
    await $("bprov").selectOption("32");
    await $("bplace").selectOption("32.75");
    await $("bpay").fill("9000000");
    await $("btype").selectOption("gross");
    assert.ok(await $("typeWarning").isVisible());
    if(width<=940){
      const offer=p.locator(".offer>summary").nth(1);
      await offer.press("Enter");
      await $("bpay").waitFor({state:"hidden"});
      assert.ok(await $("bpanel").isHidden());
      await offer.click();
      assert.ok(await $("bpay").isVisible());
    }
    await p.click("#plan .primary");await $("figure").waitFor();
    assert.equal(await p.locator(".paired .pairRow").count(),4);
    await checkControls(p);
    await shot("comparison");
    await feature("equal");
    await $("bprov").selectOption("32");await $("bplace").selectOption("32.75");
    await p.click("#plan .primary");await $("figure").waitFor();
    assert.equal(await p.locator(".targets strong").count(),2);
    await feature("ideal");
    await $("savings").fill("20");await p.click("#plan .primary");await $("figure").waitFor();
    await feature("stats");
    await $("indicator").selectOption("cost");
    assert.ok(await $("year").isHidden());
    await checkControls(p);
    await $("indicator").selectOption("wage");
    await $("clearAll").click();await $("confirmReset").click();
    await feature("advanced");
    assert.equal(await $("apay").inputValue(),"");
    assert.deepEqual(errors,[]);
    console.log(width,"PASS");
  }catch(e){await shot("failure");throw e}finally{await p.close()}
}
(async()=>{
  fs.mkdirSync("work/audit",{recursive:true});
  const browser=await chromium.launch({channel:"chrome"});
  try{for(const [w,h] of [[390,844],[1280,900],[320,568],[768,1024]])await run(browser,w,h)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
