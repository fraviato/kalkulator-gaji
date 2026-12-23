const {chromium}=require('playwright');
const {loaded,select,assert,fs}=require('./helpers.cjs');
const modes=['advanced','budget','compare','equal','ideal','stats'];
(async()=>{
  const browser=await chromium.launch({channel:'msedge'});
  try {
    fs.mkdirSync('work/audit',{recursive:true});
    for(const width of [1280,390,320,768,1152,1024]){
      const page=await browser.newPage({viewport:{width,height:width<600?844:900},isMobile:width<=600,hasTouch:width<=768});
      page.setDefaultTimeout(4500);
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('response',r=>{if(!r.ok())errors.push(r.url())});
      await loaded(page);
      await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('.toolArt img')].map(img=>img.decode()))});
      const tools=page.locator('.moreTools');
      assert.equal(await tools.locator('button').count(),6);
      await tools.screenshot({path:'work/audit/cards-'+width+'.png'});
      for(const zoom of [100,200]){
        await page.evaluate(z=>document.documentElement.style.fontSize=z+'%',zoom);
        const info=await page.evaluate(()=>{
          const rect=sel=>document.querySelector(sel).getBoundingClientRect();
          const cards=[...document.querySelectorAll('.toolCard')];
          return {
            cols:cards.filter(el=>el.getBoundingClientRect().top===cards[0].getBoundingClientRect().top).length,
            ordered:rect('.calculator').bottom<=rect('.moreTools').top&&rect('.moreTools').bottom<=rect('#exploreMap').top,
            overflow:document.documentElement.scrollWidth-innerWidth,
            clipped:cards.filter(el=>el.scrollWidth>el.clientWidth+1 || el.querySelector('img').height>el.querySelector('.toolArt').clientHeight+1).map(el=>el.dataset.mode)
          };
        });
        assert(info.ordered);
        assert.equal(info.overflow,0,width+' '+zoom);
        assert.deepEqual(info.clipped,[],width+' '+zoom+' '+JSON.stringify(info.clipped));
        if(zoom===100)assert.equal(info.cols,width<=620?2:width<=1150?3:6);
      }
      await page.evaluate(()=>document.documentElement.style.fontSize="");
      if(width===390||width===1280){
        await select(page,"Lebak","36.02");
        await page.fill("#salary","6000000");
        const checkCards=async current=>{
          const expected=["home",...modes].filter(id=>id!==current);
          assert.deepEqual(await tools.locator(".toolCard").evaluateAll(list=>list.map(el=>el.dataset.mode)),expected);
          assert.deepEqual(await page.locator("header nav button").allTextContents(),["Cara Hitung","Sumber Data"]);
          assert.equal(await page.locator("#menuLinks,#features").count(),0);
          assert(await page.isVisible("footer"));
          assert.equal(await page.locator("footer a").getAttribute("href"),"https://fraviato.pages.dev/");
          assert.equal(await page.locator("#workspace").getAttribute("data-feature"),current);
          assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
          if(current!=="home"){
            assert(await page.isVisible("#clearAll"));
            assert(await page.evaluate(()=>document.querySelector(".moreTools").getBoundingClientRect().top>=document.querySelector("#screen").getBoundingClientRect().bottom));
          }
        };
        await checkCards("home");
        for(const mode of modes){
          const card=tools.locator('[data-mode='+mode+']');
          if(width===390)await card.tap();else await card.press("Enter");
          await page.waitForSelector(mode==="stats"?"#primaryArea":"#aplace",{state:"attached"});
          assert.equal(await page.inputValue(mode==="stats"?"#primaryArea":"#aplace"),'36.02');
          if(['advanced','compare','equal'].includes(mode))assert.equal((await page.inputValue('#apay')).replaceAll('.',''),'6000000');
          await checkCards(mode);
          await page.click('.toolCard[data-mode=home]');
          await checkCards("home");
          assert.equal(await page.inputValue('#query'),'Kabupaten Lebak');
        }
      }
      for(const mode of modes){
        await page.click('.toolCard[data-mode="'+mode+'"]');
        await page.waitForSelector(mode==="stats"?"#primaryArea":"#aplace",{state:"attached"});
        assert(!await tools.locator('[data-mode="'+mode+'"]').count());
        assert.equal(await tools.locator(".toolCard").count(),6);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      }
      await page.click(".toolCard[data-mode=home]");
      assert.deepEqual(errors,[]);
      console.log(width,'PASS');
      await page.close();
    }
  }finally{await browser.close()}
})()
