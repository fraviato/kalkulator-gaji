const {chromium} = require("playwright");
const {fs,assert,get,select,loaded,results} = require("./helpers.cjs");

// Original Chrome report, in viewport pixels after centering the map at 200% text.
const probes = {
  768: [[429.82842748305376,642.7918216480929],[501.01582426183364,633.4560762293198],[566.7754040886374,637.6004189883961]],
  1280: [[485.0017170625574,515.4877705293543],[557.842128978056,529.7589219037225],[626.3872608857996,517.1373793658088]]
};

async function mapAccess(page, points=[]) {
  await require("./helpers.cjs").reveal(page,"canvas");
  await get(page,"canvas").evaluate(svg=>svg.scrollIntoView({block:"center"}));
  return page.evaluate(points=>{
    const svg=document.getElementById("canvas");
    const rect=svg.getBoundingClientRect();
    // Transform the original centered Jabar map probes into SVG coordinates.
    // The space available for the map changes with the calculator layout.
    const original = innerWidth===768
      ? {cx:384,cy:350.78125+319.953125/2,height:319.953125}
      : {cx:39.40625+782.390625/2,cy:169.953125+379.796875/2,height:379.796875};
    points=points.map(([x,y])=>{
      const scale=8322/original.height;
      const point=new DOMPoint(5000+(x-original.cx)*scale,3836+(y-original.cy)*scale)
        .matrixTransform(svg.getScreenCTM());
      return [point.x,point.y];
    });
    const credit=document.querySelector(".credit");
    const zoom=document.querySelector(".zoom");
    const inverse=svg.getScreenCTM().inverse();
    const inside=(path,x,y)=>path.isPointInFill(new DOMPoint(x,y).matrixTransform(inverse));
    const blockedBy=new Set();
    let samples=0, blocked=0;
    for(const path of svg.querySelectorAll("path")) {
      const r=path.getBoundingClientRect();
      for(let i=0;i<15;i++) for(let j=0;j<15;j++) {
        const x=r.left+(i+.5)*r.width/15;
        const y=r.top+(j+.5)*r.height/15;
        if(!inside(path,x,y))continue;
        samples++;
        const target=document.elementFromPoint(x,y);
        // Shared borders may resolve to the adjacent path.
        if (!target?.matches("#canvas path")) {
          blocked++;
          blockedBy.add(target?.closest(".credit,.zoom")?.className ?? target?.tagName ?? "outside");
        }
      }
    }
    return {
      gapCredit:credit.getBoundingClientRect().top-rect.bottom,
      gapZoom:zoom.getBoundingClientRect().top-rect.bottom,
      links:[...credit.querySelectorAll("a")].map(a=>{
        const r=a.getClientRects()[0];
        return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===a;
      }),
      overflow:document.documentElement.scrollWidth-innerWidth,
      samples,blocked,blockedBy:[...blockedBy],
      probes:points.map(([x,y])=>[x,y,document.elementFromPoint(x,y)?.dataset.code ?? "blocked"])
    };
  },points);
}

function checkMap(metrics) {
  assert.ok(metrics.gapCredit>=0 && metrics.gapZoom>=0,"Kontrol menimpa peta");
  assert.ok(metrics.samples>100);
  assert.equal(metrics.blocked,0);
  assert.equal(metrics.overflow,0);
  assert.deepEqual(metrics.links,[true,true]);
}
module.exports={mapAccess,checkMap};

async function run() {
  const browser=await chromium.launch({channel:"chrome",headless:true});
  const dir="work/map-access/";
  fs.mkdirSync(dir,{recursive:true});
  const report={chrome:browser.version(),screens:[]};
  try {
    for(const [width,height] of [[768,1024],[1280,720],[390,844],[320,568]]) {
      const page=await browser.newPage({viewport:{width,height},hasTouch:width<768,isMobile:width<768});
      try {
        await loaded(page);
        const salary=await get(page,"salary").boundingBox();
        const screen={width,height,salaryBottom:salary.y+salary.height};
        report.screens.push(screen);
        await page.screenshot({path:dir+width+"-initial.png"});
        screen.initial=await mapAccess(page);
        await select(page,"Kota Bekasi","32.75");
        await get(page,"salary").fill("4000000");
        await get(page,"submit").click();
        // Default biaya Kota Bekasi adalah KHL Jawa Barat.
        assert.ok(await get(page,"useKhl").isChecked());
        assert.equal(await get(page,"costValue").textContent(),"Rp4.122.871");
        await results(page,122871,5999443,"Kekurangan");
        if (width<=620) {
          assert.ok(await get(page,"mapBody").isHidden());
          await get(page,"collapse").click();
          assert.equal(await get(page,"salary").inputValue().then(v=>v.replaceAll(".","")),"4000000");
        }
        await page.locator('#canvas path[data-code="32.18"]').waitFor();
        await page.mouse.move(1,1);
        await page.evaluate(()=>{document.documentElement.style.fontSize="32px";});
        screen.text200=await mapAccess(page,probes[width]);
        await page.screenshot({path:dir+width+"-map200.png"});
        console.log(width,JSON.stringify(screen));
        assert.ok(screen.salaryBottom<=height);
        checkMap(screen.initial);
        checkMap(screen.text200);
        if(probes[width]) {
          assert.deepEqual(screen.text200.probes.map(p=>p[2]),["32.05","32.06","32.18"]);
          await page.mouse.click(...screen.text200.probes[2].slice(0,2));
          assert.equal(await get(page,"query").inputValue(),"Kabupaten Pangandaran");
          screen.click="32.18";
        }
        for (const a of await page.locator(".credit a").all()) await a.click({trial:true});
        screen.status="PASS";
      } catch(error) {
        screenFailure(report,error);
      } finally {
        await page.close();
      }
    }
  } finally {
    fs.writeFileSync(dir+"results.json",JSON.stringify(report,null,2));
    await browser.close();
  }
}
function screenFailure(report,error) {
  Object.assign(report.screens.at(-1),{status:"FAIL",error:error.message});
  process.exitCode=1;
  console.error(error.message);
}
if(require.main===module) run().catch(error=>{console.error(error);process.exitCode=1;});
