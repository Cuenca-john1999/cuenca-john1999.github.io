import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
const base=process.env.PORTFOLIO_URL||'http://127.0.0.1:8765/';
const offer=JSON.parse(await readFile(new URL('./fixtures/cv-fit-realistic-es.json',import.meta.url),'utf8'))[0].offer;
const data=JSON.parse(await readFile(new URL('../data/market/common-evidence.json',import.meta.url),'utf8'));
import {analyse} from '../assets/js/cv-builder-core.mjs';
import {assessment} from '../assets/js/cv-fit.mjs';
const fit=assessment(data,analyse(data,offer),offer);
for(const [engine,launcher] of Object.entries({chromium,webkit})){
 const browser=await launcher.launch({headless:true});try{
 for(const width of [1440,390])for(const lang of ['es','en','de']){
  const page=await browser.newPage({viewport:{width,height:900}});try{
   await page.goto(base+'cv-builder/?lang='+lang);await page.locator('#cv-offer').fill(offer);await page.locator('#cv-analyse').click();
   const overview=page.locator('#cv-analysis-results .cv-fit-overview').first();await overview.waitFor({state:'visible'});
   assert.equal(await overview.getAttribute('data-verdict'),'fitPossible');
   const names=await overview.locator('[data-kind="practice"] .cv-fit-evidence-list li strong').allTextContents();
   const training=await overview.locator('[data-kind="training"] .cv-fit-evidence-list li').allTextContents();
   const name=h=>data.skills.find(s=>s.id===h.id).locales[lang].name;
   assert.deepEqual(names.sort(),fit.direct.map(name).sort());assert.deepEqual(training.sort(),[...new Set(fit.partial.map(name))].sort());
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   console.log(engine,width,lang,names.length,training.length);
  }finally{await page.close();}
 }
 }finally{await browser.close();}
}
