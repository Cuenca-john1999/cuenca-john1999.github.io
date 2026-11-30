import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
const base=process.env.PORTFOLIO_URL||'http://127.0.0.1:8765/';
const expectedSkills=JSON.parse(await readFile(new URL('../data/market/common-evidence.json',import.meta.url),'utf8')).skills.length;
for(const [engine,launcher] of Object.entries({chromium,webkit})){
 const browser=await launcher.launch({headless:true});
 try{for(const width of [1440,390]){
 const page=await browser.newPage({viewport:{width,height:900},acceptDownloads:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const [lang,path] of [['es','es/'],['en',''],['de','de/']]){
  await page.goto(base+path,{waitUntil:'domcontentloaded'});await page.locator('#cv-download-pdf').waitFor({state:'attached'});await page.locator('#home-cv').waitFor({state:'attached'});assert.equal(await page.locator('#home-cv').getAttribute('open'),null);
  const publicCards=page.locator('[data-public-cv]');assert.equal(await publicCards.count(),9);
  for(const card of await publicCards.all()){const preview=card.locator('[data-cv-preview]'),download=card.locator('[data-cv-download]');assert.equal(await preview.getAttribute('target'),'_blank');assert.equal(await preview.getAttribute('download'),null);assert.equal(await preview.getAttribute('href'),await download.getAttribute('href'));assert.match(await download.getAttribute('download'),/^Jhon-M-Cuenca_CV_.*\.pdf$/);}
  const url=await publicCards.first().locator('[data-cv-preview]').evaluate(a=>a.href);const response=await page.request.get(url);assert(response.ok());assert.equal((await response.body()).subarray(0,8).toString(),'%PDF-1.4');
  assert.equal(await page.locator('#cv-builder').count(),1);assert.equal(await page.locator('#cv-language').count(),0);assert.equal(await page.locator('#cv-builder').getAttribute('lang'),lang);
  assert.equal(await page.locator('#cv-builder [data-skill-id]:checked').count(),12);assert.equal(await page.locator('#cv-download-pdf').isEnabled(),true);
  assert.equal(await page.locator('#cv-advanced').count(),1);assert.equal(await page.locator('#cv-extra').getAttribute('open'),null);
  await page.locator('.opening-actions a[href="#cv-builder"]').click();await page.locator('#cv-builder').scrollIntoViewIfNeeded();
  assert.equal(await page.locator('#cv-format-select').isVisible(),true);assert.equal(await page.locator('#cv-output').isVisible(),false);
  await page.locator('#cv-format-select').selectOption('abbreviated');assert.equal(await page.locator('#cv-output').isVisible(),true);assert.equal(await page.locator('#cv-cva-controls').isVisible(),true);assert.equal(await page.locator('#cv-offer').inputValue(),'');assert.equal(await page.locator('#cv-manual').getAttribute('open'),null);
  await page.locator('#cv-format-select').selectOption('classic');assert.equal(await page.locator('#cv-cva-controls').isVisible(),false);
  assert((await page.locator('#cv-summary .cv-summary-role + p').textContent()).length>210);
  assert.match(await page.locator('#cv-preset-inventory>summary').textContent(),/^[3-9][0-9]/);assert.equal(await page.locator('#cv-quality-pdf-status').getAttribute('data-valid'),'true');
  const bounds=await page.locator('#cv-builder').boundingBox();assert(bounds&&bounds.x>=-1&&bounds.x+bounds.width<=width+1);
  await page.locator('#cv-manual>summary').click();await page.locator('#cv-role').selectOption('pharma');assert.equal(await page.locator('[data-skill-id="membrane-filtration"]').isChecked(),true);
  await page.locator('#cv-all').check();assert.equal(await page.locator('#cv-skill-list [data-skill-id]').count(),expectedSkills);
  await page.locator('#cv-skill-search').fill('PCR');assert(await page.locator('#cv-skill-list [data-skill-id]').count()<expectedSkills);await page.locator('#cv-skill-search').fill('');
  if(lang==='es'){
   const pathologyOffer=await readFile(new URL('./fixtures/cv-pathology-42988.txt',import.meta.url),'utf8');await page.locator('#cv-offer').fill(pathologyOffer);await page.locator('#cv-analyse').click();assert.match(await page.locator('#cv-analysis-results .cv-verdict').first().innerText(),/Encaje técnico/);assert.match(await page.locator('#cv-analysis-results .cv-fit-reason').first().innerText(),/Laboratorio Clínico y Biomédico/);assert.match(await page.locator('#cv-analysis-results .cv-fit-reason').first().innerText(),/Inmunohistoquímica/);assert(await page.locator('.cv-fit-section').count()>=2);assert(await page.locator('.cv-fit-source').count()>=1);assert.equal(await page.locator('.cv-fit-source-grid').first().evaluate(e=>getComputedStyle(e).display),'grid');assert.equal(await page.locator('#cv-fit-deep').count(),1);assert.match(await page.locator('#cv-summary').innerText(),/Inmunohistoquímica/);assert.equal(await page.locator('#cv-selection-reasons').count(),1);await page.locator('#cv-selection-reasons>summary').click();assert.match(await page.locator('#cv-selection-reasons').innerText(),/Inmunohistoquímica/);await page.locator('#cv-selection-reasons>summary').click();assert.equal(await page.locator('#cv-download-pdf').isEnabled(),true);await page.locator('#cv-clear-offers').click();
   await page.locator('#cv-offer').fill('RODAC UFC autoclave SOP GMP LAL');
   await page.locator('#cv-second-offer').evaluate(n=>n.closest('details').open=true);await page.locator('#cv-second-offer').fill('PCR ELISA PBMC');await page.locator('#cv-analyse').click();
   assert.match(await page.locator('#cv-analysis-results .cv-verdict').first().innerText(),/Encaje técnico|Formación pertinente/);assert.equal(await page.locator('#cv-analysis-results details[open]').count(),0);assert.equal(await page.locator('#cv-semantic-details').getAttribute('open'),null);await page.locator('#cv-analysis-results .cv-fit-detail>summary').first().click();await page.locator('#cv-analysis-results .cv-fit-group>summary').filter({hasText:'Condiciones y requisitos de la oferta'}).first().click();assert.match(await page.locator('#cv-analysis-results').innerText(),/GMP/);assert.match(await page.locator('#cv-analysis-results').innerText(),/LAL/);await page.locator('#cv-analysis-results .cv-fit-detail>summary').first().click();
   assert.match(await page.locator('#cv-analysis-results').innerText(),/Resultado del encaje/);assert.match(await page.locator('#cv-summary').innerText(),/Recuento microbiol/);
   assert.equal(await page.locator('#cv-builder').getAttribute('lang'),'es');assert.equal(await page.locator('#cv-content-preview').count(),0);assert.match(await page.locator('#cv-summary').innerText(),/Recuento microbiol/);
   await page.locator('#cv-pdf-preview>summary').click();await page.waitForFunction(()=>document.querySelector('#cv-pdf-frame')?.getAttribute('data')?.startsWith('blob:'));await page.locator('#cv-pdf-preview>summary').click();
   const pending=page.waitForEvent('download');await page.locator('#cv-download-pdf').click();const dl=await pending;assert.equal((await readFile(await dl.path())).subarray(0,8).toString(),'%PDF-1.4');
   await page.locator('#cv-extra>summary').click();assert.equal(await page.locator('#cv-personal-mode,#cv-contact-input').count(),0);
   const z=page.waitForEvent('download');await page.locator('#cv-download-zip').click();assert.equal((await readFile(await (await z).path())).subarray(0,2).toString(),'PK');
   assert.equal(await page.locator('#cv-offer').getAttribute('spellcheck'),'false');assert.equal(await page.locator('#cv-offer').getAttribute('autocomplete'),'off');
   await page.locator('#cv-second-offer').fill('Haematology');assert.equal(await page.locator('#cv-use-suggestions').count(),0);
   await page.locator('#cv-analyse').click();assert.equal(await page.locator('#cv-use-suggestions').count(),1);
   await page.locator('#cv-offer').fill('PCR');assert.equal(await page.locator('#cv-use-suggestions').count(),0);
   await page.locator('#cv-analyse').click();await page.locator('#cv-clear-offers').click();assert.equal(await page.locator('#cv-offer').inputValue(),'');assert.equal(await page.locator('#cv-second-offer').inputValue(),'');assert.equal(await page.locator('#cv-use-suggestions').count(),0);
  }
  assert.equal(await page.locator('#cv-quality-pdf-status').getAttribute('data-valid'),'true');
  await page.locator('#cv-letter-tools>summary').click();await page.locator('#cv-letter-company').fill('Example laboratory');await page.locator('#cv-letter-position').fill('Laboratory technician');await page.locator('#cv-letter-create').click();assert.match(await page.locator('#cv-letter-text').inputValue(),/Example laboratory/);await page.locator('#cv-letter-tools>summary').click();
  const before=await page.locator('#cv-builder [data-skill-id]:checked').evaluateAll(nodes=>nodes.map(n=>n.dataset.skillId));
  await page.locator('#cv-format-select').selectOption('abbreviated');
  assert.equal(await page.locator('#cv-cva-controls').isVisible(),true);
  assert.equal(await page.locator('#cv-cva-download-docx').isEnabled(),false);
  assert.deepEqual(await page.locator('#cv-builder [data-skill-id]:checked').evaluateAll(nodes=>nodes.map(n=>n.dataset.skillId)),before);
  await page.locator('#cv-cva-controls>summary').click();
  await page.locator('#cv-cva-summary-preview>summary').click();assert.match(await page.locator('#cv-cva-summary-count').innerText(),/5000/);assert((await page.locator('#cv-cva-summary-text').textContent()).length>50);await page.locator('#cv-cva-use-summary').click();assert((await page.locator('#cv-cva-summary').inputValue()).length>50);
  await page.locator('#cv-cva-projects>summary').click();await page.locator('#cv-load-projects').click();await page.locator('#cv-project-laboratory-layout').click();assert.match(await page.locator('#cv-cva-summary').inputValue(),/Diseño de laboratorio molecular/);
  await page.locator('#cv-cva-email').fill('synthetic@example.invalid');await page.locator('#cv-cva-email').blur();
  const draftDownload=page.waitForEvent('download');await page.locator('#cv-download-pdf').click();const draftFile=await draftDownload;
  assert.match(draftFile.suggestedFilename(),/CVA_AEI-2026_Borrador_ES\.pdf$/);const draftText=(await readFile(await draftFile.path())).toString('ascii');assert.match(draftText,/BORRADOR DE REVISI/);assert.match(draftText,/\/Count [1-4]\b/);assert(draftText.includes('synthetic@example.invalid'));
  await page.locator('#cv-cva-clear').click();assert.equal(await page.locator('#cv-cva-email').inputValue(),'');
  await page.locator('#cv-format-select').selectOption('classic');assert.equal(await page.locator('#cv-cva-controls').isVisible(),false);
  await page.locator('#cv-select-all-skills').click();assert.equal(await page.locator('#cv-format-select').inputValue(),'classic');assert.equal(await page.locator('#cv-builder [data-skill-id]:checked').count(),expectedSkills);
  assert.match(await page.locator('#cv-selected-count').textContent(),new RegExp(expectedSkills+' / '+expectedSkills));
  const completeDownload=page.waitForEvent('download');await page.locator('#cv-download-pdf').click();const completeFile=await completeDownload;assert.match(completeFile.suggestedFilename(),/^Jhon-M-Cuenca_CV_.*_(ES|EN|DE)\.pdf$/);const completePDF=(await readFile(await completeFile.path())).toString('ascii');assert(Number(completePDF.match(/\/Count (\d+)/)[1])>2);
  await page.locator('#cv-format-select').selectOption('extended');assert.equal(await page.locator('#cv-builder [data-skill-id]:checked').count(),expectedSkills);assert.equal(await page.locator('#cv-download-pdf').isEnabled(),true);
  await page.locator('#cv-format-select').selectOption('classic');assert.equal(await page.locator('#cv-builder [data-skill-id]:checked').count(),expectedSkills);assert.equal(await page.locator('#cv-download-pdf').isEnabled(),true);
  await page.locator('#cv-preset').click();assert.equal(await page.locator('#cv-download-pdf').isEnabled(),true);
  await page.locator('#cv-builder').screenshot({path:'test-output/'+engine+'-'+width+'-'+lang+'-inline-cv-builder.png'});assert.deepEqual(errors,[]);
 }
 await page.goto(base+'cv-builder/?lang=es');await page.locator('#cv-download-pdf').waitFor({state:'attached'});assert.equal(await page.locator('#cv-builder').getAttribute('lang'),'es');assert.equal(await page.locator('#cv-language').count(),0);assert.equal(await page.locator('#cv-personal-mode,#cv-contact-input').count(),0);assert.equal(await page.locator('#cv-builder [data-skill-id]:checked').count(),12);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);assert.deepEqual(errors,[]);
 await page.goto(base+'cv-builder/?lang=es&format=cva');await page.locator('#cv-format-select').waitFor({state:'visible'});assert.equal(await page.locator('#cv-format-select').inputValue(),'abbreviated');assert.equal(await page.locator('#cv-output').isVisible(),true);assert.equal(await page.locator('#cv-cva-controls').isVisible(),true);assert.equal(await page.locator('#cv-download-pdf').isEnabled(),true);assert.equal(await page.locator('#cv-offer').inputValue(),'');assert.deepEqual(errors,[]);await page.close();
 }}finally{await browser.close();}
}
