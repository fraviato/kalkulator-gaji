const {chromium}=require("playwright");
const {assert,url,fs}=require("./helpers.cjs");
const {regions,provinces}=require("../dist/wilayah.json");
const names=regions.map(r=>r.name),provinceNames=provinces.map(r=>r.name);

async function measure(p,selector,values){
  const issue=await p.locator(selector).evaluate((label,values)=>{
    const box=label.closest(".wrapChoice,.field");
    const arrow=box.querySelector(".pickArrow");
    const previous=label.textContent;
    const range=document.createRange();
    try{
      for(const name of values){
        label.textContent=name;
        range.selectNodeContents(label);
        const a=arrow.getBoundingClientRect();
        const b=box.getBoundingClientRect();
        const lines=[...range.getClientRects()];
        if(!lines.length||b.height<47.9||a.width!==20||Math.abs(a.top+a.height/2-b.top-b.height/2)>1||
            lines.some(r=>r.left<b.left||r.right>a.left-11.9||r.top<b.top||r.bottom>b.bottom)){
          return {name,selector:label.id,height:b.height,gap:Math.min(...lines.map(r=>a.left-r.right))};
        }
      }
    }finally{label.textContent=previous}
  },values);
  assert.equal(issue,undefined,JSON.stringify(issue));
}
(async()=>{
  const browser=await chromium.launch({channel:"msedge"});
  try{
    fs.mkdirSync("work/audit",{recursive:true});
    for(const width of [320,390,768,1024,1280]){
      const p=await browser.newPage({viewport:{width,height:width===320?568:900},hasTouch:width<900,isMobile:width<600});
      p.setDefaultTimeout(4500);
      const choose=(id,v)=>p.selectOption("#"+id,v);
      const feature=async mode=>{
        await p.click('.toolCard[data-mode="'+mode+'"]');
      };
      const label=id=>p.locator("#"+id).locator("..").locator(".choiceText");
      const check=async id=>{
        const selected=await p.locator("#"+id).evaluate(e=>e.selectedOptions[0].text);
        assert.equal(await label(id).textContent(),selected.replace(/ · Cek upah$/,""));
      };
      await p.goto(url);
      await choose("homeProvince","31");
      await p.evaluate(()=>document.fonts.ready);
      await p.click('#options [data-code="31.74"]');
      assert.equal(await p.innerText("#chosenName"),"Kota Administrasi Jakarta Selatan");
      await measure(p,"#chosenName",names);
      await measure(p,".ctrl:has(#homeProvince) .choiceText",provinceNames);
      await p.click("#query");
      await p.keyboard.type("Timur");
      await p.keyboard.press("Enter");
      assert.equal(await p.innerText("#chosenName"),"Kota Administrasi Jakarta Timur");
      await p.click("#exploreMap>summary");
      if(await p.isVisible("#province"))await measure(p,".select:has(#province) .choiceText",provinceNames);
      await feature("advanced");
      await choose("aplace","31.01");
      await check("aplace");
      await measure(p,".ctrl:has(#aplace) .choiceText",names);
      await measure(p,".ctrl:has(#aprov) .choiceText",provinceNames);
      await p.click("#aworkSettings>summary");
      await choose("aworkProv","16");
      await choose("awork","16.12");
      await check("awork");
      await measure(p,".ctrl:has(#awork) .choiceText",names);
      if(await p.evaluate(()=>CSS.supports("appearance","base-select"))){
        await p.click("#aplace");
        await p.waitForSelector("#aplace:open");
        const issues=await p.locator("#aplace option").evaluateAll(nodes=>nodes.filter(n=>n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1).map(n=>n.text));
        assert.deepEqual(issues,[]);
        const option=p.locator('#aplace option[value="31.74"]');
        if(width<900)await option.tap();else await option.click();
        assert.equal(await p.inputValue("#aplace"),"31.74");
        await check("aplace");
        await p.locator("#aplace").press("Enter");
        await p.keyboard.press("ArrowDown");
        await p.keyboard.press("Enter");
        assert.equal(await p.inputValue("#aplace"),"31.75");
        await check("aplace");
      }
      await feature("stats");
      await choose("scope","31");
      await choose("primaryArea","31.01");
      await check("primaryArea");
      await measure(p,".ctrl:has(#primaryArea) .choiceText",names);
      assert.match(await p.innerText("#provincialWage"),/UMP 2026/);
      await p.click("#regionCompare>summary");
      await choose("secondaryArea","31.74");
      await check("secondaryArea");
      await measure(p,".ctrl:has(#secondaryArea) .choiceText",names);
      await choose("scope","32");
      await choose("primaryArea","32.75");
      assert(await p.isHidden("#provincialWage"));
      await choose("scope","76");
      await choose("primaryArea","76.05");
      await check("primaryArea");
      assert(await p.isVisible("label:has(#primaryArea) .choiceNotice"));
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      console.log(width,"PASS",names.length,"names");
      await p.close();
    }
  }finally{await browser.close()}
})()
