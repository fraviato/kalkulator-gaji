const {chromium}=require("playwright");
const {assert,url}=require("./helpers.cjs");
(async()=>{
 const browser=await chromium.launch({channel:"msedge",headless:true});
 try {
  for(const width of [320,390,1280]){
   const page=await browser.newPage({viewport:{width,height:850}});
   await page.goto(url);
   await page.waitForFunction(()=>document.querySelectorAll('#mapFiles a').length===39);
   await page.click('#footerSources');
   await page.locator('#sources summary').filter({hasText:'Data BPS apa'}).click();
   await page.locator('.bpsCredits li').last().scrollIntoViewIfNeeded();
   assert.equal(await page.locator('.bpsCredits li').count(),54);
   assert.equal(await page.locator('.bpsCredits small').filter({hasText:'Diakses'}).count(),54);
   assert.equal(await page.locator('#sources').evaluate(n=>n.scrollWidth<=n.clientWidth+1),true);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   await page.keyboard.press('Escape');
   assert.equal(await page.locator('#footerSources').evaluate(n=>document.activeElement===n),true);
   if(width===320){
    const maps=await page.locator('#mapFiles a').evaluateAll(async links=>Promise.all(links.map(async a=>(await (await fetch(a.href)).json()).license)));
    assert(maps.every(l=>l==='https://opendatacommons.org/licenses/odbl/1-0/'));
   }
   console.log(width,"PASS");
   await page.close();
  }
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
