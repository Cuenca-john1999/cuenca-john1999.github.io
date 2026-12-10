import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
const base=process.env.PORTFOLIO_URL||'http://127.0.0.1:8765/';
import {presetInventoryIds} from '../assets/js/cv-builder-core.mjs';
const data=JSON.parse(await readFile(new URL('../data/market/common-evidence.json',import.meta.url),'utf8')),expectedSkills=data.skills.length,expectedPreset=presetInventoryIds(data,'general').length;
for(const [engine,launcher] of Object.entries({chromium,webkit})){
 const browser=await launcher.launch({headless:true});
 try{for(const width of [1440,390]){
 const page=await browser.newPage({viewport:{width,height:900},acceptDownloads:true});for(const route of ['', 'es/', 'de/', 'cv-builder/?lang=es']){await page.goto(base+route,{waitUntil:'domcontentloaded'});await page.locator('#cv-builder').waitFor({state:'attached'});assert.equal(await page.locator('#cv-builder').isVisible(),false);assert.equal(await page.locator('a[href="#cv-builder"]').filter({visible:true}).count(),0);assert.equal(await page.locator('#home-cv').filter({visible:true}).count(),0);}await page.addInitScript(()=>{document.addEventListener('DOMContentLoaded',()=>{document.documentElement.dataset.cvBuilderPreview='true';},{once:true});});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const [lang,path] of [['es','es/'],['en',''],['de','de/']]){
  // Public CVs live in the document centre after the home layout split.
  await page.goto(base+path+'documents/',{waitUntil:'domcontentloaded'});
  const publicCards=page.locator('[data-public-cv]');
  const models=JSON.parse(await readFile(new URL('../data/market/cv-public-models.json',import.meta.url),'utf8'));
  const roles=Object.keys(models);
  const primaryRoles=['general','research','clinical','analytical'];
  const expectedRoles=[...primaryRoles,...roles.filter(role=>!primaryRoles.includes(role)),'master'];
  assert.equal(await publicCards.count(),expectedRoles.length);
  assert.deepEqual(await publicCards.evaluateAll(cards=>cards.map(card=>card.getAttribute('data-public-cv'))),expectedRoles);
  for(const card of await publicCards.all()){
   const role=await card.getAttribute('data-public-cv');
   const filename=role==='master'?({es:'Jhon-M-Cuenca_CV_Maestro_ES.pdf',en:'Jhon-M-Cuenca_CV_Master_EN.pdf',de:'Jhon-M-Cuenca_CV_Master_DE.pdf'})[lang]:models[role][lang].filename;
   const preview=card.locator('[data-cv-preview]'),download=card.locator('[data-cv-download]');
   assert.equal(await preview.getAttribute('target'),'_blank');
   assert.equal(await preview.getAttribute('download'),null);
   assert.equal(await preview.getAttribute('href'),await download.getAttribute('href'));
   assert.equal(await download.getAttribute('download'),filename);
   const url=await preview.evaluate(a=>a.href);
   assert.equal(new URL(url).pathname,'/assets/documents/reviewed/'+lang+'/'+filename);
   const response=await page.request.get(url);assert(response.ok(),url);
   const header=(await response.body()).subarray(0,8).toString();
   if(lang==='es')assert.match(header,/^%PDF-1\.[0-7]$|^%PDF-2\.0$/);else assert.equal(header,'%PDF-1.4');
  }
  await page.goto(base+path,{waitUntil:'domcontentloaded'});await page.locator('#cv-download-pdf').waitFor({state:'attached'});await page.locator('#home-cv').waitFor({state:'attached'});assert.equal(await page.locator('#home-cv').getAttribute('open'),null);
  assert.equal(await page.locator('#cv-builder').count(),1);assert.equal(await page.locator('#cv-language').count(),0);assert.equal(await page.locator('#cv-builder').getAttribute('lang'),lang);
  if(lang==='es'){
   assert.ok((await page.locator('#cv-skill-list .cv-choice small').allTextContents()).some(v=>v.includes('Competencia técnica práctica (FP)')||v.includes('Conocimiento técnico especializado (FP)')));
  }
  assert.equal(await page.locator('#cv-builder [data-skill-id]:checked').count(),expectedPreset);assert.equal(await page.locator('#cv-download-pdf').isEnabled(),true);
  assert.equal(await page.locator('#cv-advanced').count(),1);assert.equal(await page.locator('#cv-extra').count(),0);
  await page.locator('.opening-actions a[href="#cv-builder"]').click();await page.locator('#cv-builder').scrollIntoViewIfNeeded();
  assert.equal(await page.locator('#cv-format-select').isVisible(),true);assert.deepEqual(await page.locator('#cv-format-select option').evaluateAll(nodes=>nodes.map(n=>n.value)),['classic','extended']);assert.equal(await page.locator('#cv-output').isVisible(),false);
  await page.locator('#cv-prepare-direct').click();assert.equal(await page.locator('#cv-output').isVisible(),true);assert.equal(await page.locator('#cv-cva-controls,#cv-letter-tools,#cv-extra').count(),0);
  assert((await page.locator('#cv-summary .cv-summary-role + p').textContent()).length>210);
  assert.match(await page.locator('#cv-preset-inventory>summary').textContent(),/^[3-9][0-9]/);assert.equal(await page.locator('#cv-quality-pdf-status').getAttribute('data-valid'),'true');
  const bounds=await page.locator('#cv-builder').boundingBox();assert(bounds&&bounds.x>=-1&&bounds.x+bounds.width<=width+1);
  await page.locator('#cv-manual>summary').click();await page.locator('#cv-role').selectOption('pharma');assert.equal(await page.locator('[data-skill-id="membrane-filtration"]').isChecked(),true);
  await page.locator('#cv-all').check();assert.equal(await page.locator('#cv-skill-list [data-skill-id]').count(),expectedSkills);
  await page.locator('#cv-skill-search').fill('PCR');assert(await page.locator('#cv-skill-list [data-skill-id]').count()<expectedSkills);await page.locator('#cv-skill-search').fill('');
  if(lang==='es'){
   const pathologyOffer=await readFile(new URL('./fixtures/cv-pathology-42988.txt',import.meta.url),'utf8');await page.locator('#cv-offer').fill(pathologyOffer);await page.locator('#cv-analyse').click();assert.match(await page.locator('#cv-analysis-results .cv-verdict').first().innerText(),/Encaje condicionado/);assert.match(await page.locator('#cv-analysis-results .cv-fit-reason').first().innerText(),/Laboratorio Clínico y Biomédico/);assert.match(await page.locator('#cv-analysis-results .cv-fit-reason').first().innerText(),/Inmunohistoquímica/);assert(await page.locator('.cv-fit-section').count()>=2);assert(await page.locator('.cv-fit-source').count()>=1);assert.equal(await page.locator('.cv-fit-source-grid').first().evaluate(e=>getComputedStyle(e).display),'grid');assert.equal(await page.locator('#cv-fit-deep').count(),1);assert.match(await page.locator('#cv-summary').innerText(),/Inmunohistoquímica/);assert.equal(await page.locator('#cv-selection-reasons').count(),1);await page.locator('#cv-selection-reasons>summary').click();assert.match(await page.locator('#cv-selection-reasons').innerText(),/Inmunohistoquímica/);await page.locator('#cv-selection-reasons>summary').click();assert.equal(await page.locator('#cv-download-pdf').isEnabled(),true);await page.locator('#cv-clear-offers').click();
   await page.locator('#cv-offer').fill('RODAC UFC autoclave SOP GMP LAL');
   await page.locator('#cv-second-offer').evaluate(n=>n.closest('details').open=true);await page.locator('#cv-second-offer').fill('PCR ELISA PBMC');await page.locator('#cv-analyse').click();
   assert.match(await page.locator('#cv-analysis-results .cv-verdict').first().innerText(),/Encaje condicionado|Encaje parcial|Buen encaje|Encaje alto|Encaje muy alto/);assert.equal(await page.locator('#cv-analysis-results details[open]').count(),0);assert.equal(await page.locator('#cv-semantic-details').getAttribute('open'),null);await page.locator('#cv-analysis-results .cv-fit-detail>summary').first().click();await page.locator('#cv-analysis-results .cv-fit-group>summary').filter({hasText:'Condiciones y requisitos de la oferta'}).first().click();assert.match(await page.locator('#cv-analysis-results').innerText(),/GMP/);assert.match(await page.locator('#cv-analysis-results').innerText(),/LAL/);await page.locator('#cv-analysis-results .cv-fit-detail>summary').first().click();
   assert.match(await page.locator('#cv-analysis-results').innerText(),/Resultado del encaje/);assert.match(await page.locator('#cv-summary').innerText(),/Recuento microbiol/);
   assert.equal(await page.locator('#cv-builder').getAttribute('lang'),'es');assert.equal(await page.locator('#cv-content-preview').count(),0);assert.match(await page.locator('#cv-summary').innerText(),/Recuento microbiol/);
   await page.locator('#cv-pdf-preview>summary').click();await page.waitForFunction(()=>document.querySelector('#cv-pdf-frame')?.getAttribute('data')?.startsWith('blob:'));await page.locator('#cv-pdf-preview>summary').click();
   const pending=page.waitForEvent('download');await page.locator('#cv-download-pdf').click();const dl=await pending;assert.equal((await readFile(await dl.path())).subarray(0,8).toString(),'%PDF-1.4');
   assert.equal(await page.locator('#cv-offer').getAttribute('spellcheck'),'false');assert.equal(await page.locator('#cv-offer').getAttribute('autocomplete'),'off');
   await page.locator('#cv-second-offer').fill('Haematology');assert.equal(await page.locator('#cv-use-suggestions').count(),0);
   await page.locator('#cv-analyse').click();assert.equal(await page.locator('#cv-use-suggestions').count(),1);
   await page.locator('#cv-offer').fill('PCR');assert.equal(await page.locator('#cv-use-suggestions').count(),0);
   await page.locator('#cv-analyse').click();await page.locator('#cv-clear-offers').click();assert.equal(await page.locator('#cv-offer').inputValue(),'');assert.equal(await page.locator('#cv-second-offer').inputValue(),'');assert.equal(await page.locator('#cv-use-suggestions').count(),0);
  }
  assert.equal(await page.locator('#cv-quality-pdf-status').getAttribute('data-valid'),'true');
  await page.locator('#cv-select-all-skills').click();assert.equal(await page.locator('#cv-format-select').inputValue(),'classic');assert.equal(await page.locator('#cv-builder [data-skill-id]:checked').count(),expectedSkills);
  assert.match(await page.locator('#cv-selected-count').textContent(),new RegExp(expectedSkills+' / '+expectedSkills));
  const completeDownload=page.waitForEvent('download');await page.locator('#cv-download-pdf').click();const completeFile=await completeDownload;assert.match(completeFile.suggestedFilename(),/^Jhon-M-Cuenca_CV_.*_(ES|EN|DE)\.pdf$/);const completePDF=(await readFile(await completeFile.path())).toString('ascii');assert(Number(completePDF.match(/\/Count (\d+)/)[1])>2);
  await page.locator('#cv-format-select').selectOption('extended');assert.equal(await page.locator('#cv-builder [data-skill-id]:checked').count(),expectedSkills);assert.equal(await page.locator('#cv-download-pdf').isEnabled(),true);
  await page.locator('#cv-format-select').selectOption('classic');assert.equal(await page.locator('#cv-builder [data-skill-id]:checked').count(),expectedSkills);assert.equal(await page.locator('#cv-download-pdf').isEnabled(),true);
  await page.locator('#cv-preset').click();assert.equal(await page.locator('#cv-download-pdf').isEnabled(),true);
  await page.locator('#cv-builder').screenshot({path:'test-output/'+engine+'-'+width+'-'+lang+'-inline-cv-builder.png'});assert.deepEqual(errors,[]);
 }
 await page.goto(base+'cv-builder/?lang=es');await page.locator('#cv-download-pdf').waitFor({state:'attached'});assert.equal(await page.locator('#cv-builder').getAttribute('lang'),'es');assert.equal(await page.locator('#cv-language').count(),0);assert.equal(await page.locator('#cv-personal-mode,#cv-contact-input').count(),0);assert.equal(await page.locator('#cv-builder [data-skill-id]:checked').count(),expectedPreset);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);assert.deepEqual(errors,[]);
 await page.goto(base+'cv-builder/?lang=es&format=cva');await page.locator('#cv-format-select').waitFor({state:'visible'});assert.equal(await page.locator('#cv-format-select').inputValue(),'classic');assert.equal(await page.locator('#cv-cva-controls,#cv-letter-tools,#cv-extra').count(),0);assert.deepEqual(errors,[]);await page.close();
 }}finally{await browser.close();}
}
