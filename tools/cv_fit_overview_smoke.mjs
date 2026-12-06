import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
const base=process.env.PORTFOLIO_URL||'http://127.0.0.1:8765/';
const offer=JSON.parse(await readFile(new URL('./fixtures/cv-fit-realistic-es.json',import.meta.url),'utf8'))[0].offer;
const data=JSON.parse(await readFile(new URL('../data/market/common-evidence.json',import.meta.url),'utf8'));
import {analyse,recommendApplicationSkills} from '../assets/js/cv-builder-core.mjs';
import {checkCVPDF} from '../assets/js/cv-quality.mjs';
const ids=recommendApplicationSkills(data,analyse(data,offer));
assert.equal(ids.length,20);
import {assessment} from '../assets/js/cv-fit.mjs';
const fit=assessment(data,analyse(data,offer),offer);
for(const [engine,launcher] of Object.entries({chromium,webkit})){
 const browser=await launcher.launch({headless:true});try{
 for(const width of [1440,390])for(const lang of ['es','en','de']){
  const page=await browser.newPage({viewport:{width,height:900},acceptDownloads:true});await page.addInitScript(()=>{document.addEventListener('DOMContentLoaded',()=>{document.documentElement.dataset.cvBuilderPreview='true';},{once:true});});const errors=[];page.on('pageerror',e=>errors.push(e.message));try{
   await page.goto(base+'cv-builder/?lang='+lang);await page.locator('#cv-offer').fill(offer);await page.locator('#cv-analyse').click();
   const overview=page.locator('#cv-analysis-results .cv-fit-overview').first();await overview.waitFor({state:'visible'});
   assert.equal(await overview.getAttribute('data-verdict'),'fitVeryHigh');
   const names=await overview.locator('[data-kind="practice"] .cv-fit-evidence-list li strong').allTextContents();
   const training=await overview.locator('[data-kind="training"] .cv-fit-evidence-list li').allTextContents();
   const name=h=>data.skills.find(s=>s.id===h.id).locales[lang].name;
   assert.deepEqual(names.sort(),fit.direct.map(name).sort());assert.deepEqual(training.sort(),[...new Set(fit.partial.map(name))].sort());
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   const selected=()=>page.locator('#cv-builder [data-skill-id]:checked').evaluateAll(nodes=>nodes.map(n=>n.dataset.skillId).sort());
   assert.deepEqual(await selected(),[...ids].sort());
   assert.equal(await page.locator('#cv-quality-pdf-status').getAttribute('data-valid'),'true');
   // The actual preview blob and actual downloaded file must be byte-identical.
   await page.locator('#cv-pdf-preview>summary').click();
   await page.waitForFunction(()=>document.querySelector('#cv-pdf-frame')?.getAttribute('data')?.startsWith('blob:'));
   async function previewBytes(){return Buffer.from(await page.evaluate(async()=>Array.from(new Uint8Array(await (await fetch(document.querySelector('#cv-pdf-frame').data)).arrayBuffer()))));}
   async function download(){const pending=page.waitForEvent('download');await page.locator('#cv-download-pdf').click();return readFile(await (await pending).path());}
   const normal=await download();assert.deepEqual(normal,await previewBytes());assert(checkCVPDF(data,ids,lang,normal.toString('ascii'),'classic',{requireBody:true}).valid);
   await page.locator('#cv-format-select').selectOption('extended');assert.deepEqual(await selected(),[...ids].sort());
   const extended=await download();assert.deepEqual(extended,await previewBytes());assert(checkCVPDF(data,ids,lang,extended.toString('ascii'),'extended',{requireBody:true}).valid);
   await page.locator('#cv-format-select').selectOption('classic');assert.deepEqual(await selected(),[...ids].sort());assert.deepEqual(await download(),normal);
   // Manual filters and role changes must not silently change a vacancy selection.
   await page.locator('#cv-manual>summary').click();
   await page.locator('#cv-role').selectOption('general');assert.deepEqual(await selected(),[...ids].sort());
   await page.locator('#cv-skill-search').fill('PCR');await page.locator('#cv-skill-search').fill('');assert.deepEqual(await selected(),[...ids].sort());
   await page.locator('[data-skill-id="microscopy"]').uncheck();const trimmed=ids.filter(id=>id!=='microscopy');assert.deepEqual(await selected(),[...trimmed].sort());assert(checkCVPDF(data,trimmed,lang,(await download()).toString('ascii'),'classic',{requireBody:true}).valid);
   await page.locator('#cv-preset').click();assert.deepEqual(await selected(),[...ids].sort());
   assert.deepEqual(errors,[]);
   console.log(engine,width,lang,names.length,training.length,'selection, preview, export and format transitions passed');
  }finally{await page.close();}
 }
 }finally{await browser.close();}
}
