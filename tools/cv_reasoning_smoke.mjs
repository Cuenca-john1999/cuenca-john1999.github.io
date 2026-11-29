import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
const base=process.env.PORTFOLIO_URL||'http://127.0.0.1:8765/';
for(const [name,launcher] of Object.entries({chromium,webkit})){
 const browser=await launcher.launch({headless:true});
 try{
  for(const width of [1440,390]){
   const page=await browser.newPage({viewport:{width,height:900}});
   const errors=[],external=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',route=>{const u=route.request().url();if(!u.startsWith(base)){external.push(u);return route.abort();}return route.continue();});
   // Deterministic browser harness emulates malformed model output without downloading any model.
   await page.route('**/cv-reasoning-worker.mjs',route=>route.fulfill({contentType:'text/javascript',body:'self.onmessage=()=>self.postMessage({type:"result",raw:"{invalid",loadMs:1,inferenceMs:1});'}));
   await page.goto(base+'tools/cv-reasoning-lab.html',{waitUntil:'domcontentloaded'});
   await page.locator('#sample option[value="research-en"]').waitFor({state:'attached'});
   await page.locator('#sample').selectOption('research-en');
   await page.locator('#baseline').click();
   await page.locator('#result h2').first().waitFor();
   assert.match(await page.locator('#result').innerText(),/PCR|ELISA|RNA/i);
   assert.match(await page.locator('#result').innerText(),/Ct\/Cq|qPCR/i);
   assert.match(await page.locator('#result').innerText(),/Deterministic baseline/);
   assert.equal(external.length,0,'No external calls before model opt-in');
   await page.locator('#run').click();
   await page.getByText('No valid model selection; baseline preserved.').waitFor();
   await page.locator('#offer').fill('Hematología obligatoria. PCR en tiempo real imprescindible.');
   assert.equal(await page.locator('#result').innerText(),'');
   await page.locator('#language').selectOption('es');
   await page.locator('#baseline').click();await page.locator('#result h2').first().waitFor();
   assert.match(await page.locator('#result').innerText(),/Base transferible y límites/);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   assert.deepEqual(errors,[],name+' '+width);
   await page.close();
  }
 }finally{await browser.close();}
}
console.log('Experimental reasoning lab: baseline, invalid-output fallback, edit invalidation, no pre-opt-in external calls and mobile layout passed. Model response mocked.');
