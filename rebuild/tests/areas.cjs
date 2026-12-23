const {chromium}=require('playwright'),{loaded,reveal,assert}=require('./helpers.cjs');
const {regions}=require('../dist/wilayah.json');
(async()=>{
  require('fs').mkdirSync('work/audit',{recursive:true});
  const b=await chromium.launch({channel:'msedge'});
  try{
    for(const width of [320,390,1280]){
      const p=await b.newPage({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600});
      p.setDefaultTimeout(4500);
      await loaded(p);
      await p.click('#query');
      const rows=await p.locator('#options [role=option]').evaluateAll(rows=>rows.map(el=>[el.dataset.code,el.firstChild.textContent,el.innerText]));
      assert.equal(rows.length,514);
      for(const [id,name,text] of rows){
        assert.equal(name,regions.find(r=>r.code===id).name);
        assert(!text.includes(id));
      }
      assert.equal(await p.locator('#options .reviewMark').count(),46);
      await p.selectOption('#homeProvince','36');
      const names=await p.locator('#options [role=option]').allInnerTexts();
      assert(names.includes('Kabupaten Lebak'));
      assert.equal(names.indexOf('Kota Serang'),names.indexOf('Kabupaten Serang')+1);
      await p.locator('#choices').screenshot({path:'work/audit/banten-'+width+'.png'});
      await p.click('#options [data-code="36.02"]');
      assert.equal(await p.inputValue('#query'),'Kabupaten Lebak');
      for(const mode of ['advanced','budget','compare','equal','ideal','stats']){
        await p.click('.toolCard[data-mode="'+mode+'"]');
        await p.waitForSelector(mode==='stats'?'#scope':'#aprov',{state:'attached'});
        const pairs=mode==='stats'?[['scope','primaryArea'],['scope','secondaryArea']]:[['aprov','aplace']];
        if(['advanced','compare','equal'].includes(mode))pairs.push(['aworkProv','awork']);
        if(['compare','equal'].includes(mode))pairs.push(['bprov','bplace']);
        if(mode==='compare')pairs.push(['bworkProv','bwork']);
        for(const [prov,city] of pairs){
          await reveal(p,prov);
          await p.selectOption('#'+prov,'36');
          assert.equal(await p.locator('#'+city+' option[value="36.02"]').textContent(),'Kabupaten Lebak');
          assert.equal(await p.locator('#'+city+' option[value="36.04"]').textContent(),'Kabupaten Serang');
          assert.equal(await p.locator('#'+city+' option[value="36.73"]').textContent(),'Kota Serang');
          assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        }
      }
      console.log(width,'PASS');
      await p.close();
    }
  }finally{await b.close()}
})()
