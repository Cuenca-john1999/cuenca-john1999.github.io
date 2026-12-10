import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
const navigationOnly=process.argv.includes('--navigation-only');
const AxeBuilder=navigationOnly?null:(await import('@axe-core/playwright')).default;
const base=process.env.PORTFOLIO_URL||'http://127.0.0.1:8765/',browser=await chromium.launch(),report=[];
const navigationReport=[];
const expectedSkills=JSON.parse(readFileSync(new URL('../data/market/common-evidence.json',import.meta.url),'utf8')).skills.length;
mkdirSync('test-output',{recursive:true});
const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',colorScheme:'light'});
await context.addInitScript(()=>{try{localStorage.setItem('portfolio-theme','light');}catch{}});
await context.addInitScript(()=>{document.addEventListener('DOMContentLoaded',()=>{document.documentElement.dataset.cvBuilderPreview='true';},{once:true});});
const pages=navigationOnly?['','es/','de/','technical/','es/technical/','de/technical/']:['','es/','de/','technical/','documents/','es/technical/','es/documents/','de/technical/','de/documents/','workbench/','es/workbench/','de/workbench/','privacy.html?lang=en','privacy.html?lang=es','privacy.html?lang=de','cv-builder/?lang=en','cv-builder/?lang=es','cv-builder/?lang=de'];
async function settled(page){await page.evaluate(async()=>{await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});}
async function audit(page,path,theme,scope='page'){await settled(page);let axe=new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']);if(scope==='expanded-cv')axe=axe.include('[data-cv-builder]');const result=await axe.analyze();report.push({path,theme,scope,violations:result.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)})),overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)});}

async function checkMobileNavigation(page,path){
 const links=page.locator('.site-header .site-nav a');
 if(!await links.count())return;
 const viewport=page.viewportSize();
 try{
  for(const width of [390,320]){
   await page.setViewportSize({width,height:844});
   await page.evaluate(()=>window.scrollTo(0,0));
   await settled(page);
   const boxes=await links.evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect(),s=getComputedStyle(node);return {text:node.textContent.trim(),x:r.x,right:r.right,y:r.y,bottom:r.bottom,width:r.width,height:r.height,display:s.display,visibility:s.visibility,overflow:node.scrollWidth-node.clientWidth};}));
   assert.ok(boxes.every(box=>box.display!=='none'&&box.visibility==='visible'&&box.width>0&&box.height>=44),`${path} ${width}px: every navigation link must remain visible with a comfortable target`);
   assert.ok(boxes.every(box=>box.x>=0&&box.right<=width&&box.y>=0&&box.bottom<=844&&box.overflow<=1),`${path} ${width}px: navigation must fit without clipped text`);
   await links.first().focus();
   for(let index=0;index<boxes.length;index++){
    assert.ok(await links.nth(index).evaluate(node=>node===document.activeElement),`${path}: navigation must remain in keyboard order`);
    if(index<boxes.length-1)await page.keyboard.press('Tab');
   }
   navigationReport.push({path,width,links:boxes.length});
  }
 }finally{await page.setViewportSize(viewport);}
}

async function checkFilterSharing(page,path){
 const section=page.locator('[data-market-filters]').locator('xpath=..');
 const catalogueId=await section.getAttribute('id');
 const initial=new URL(page.url());
 initial.searchParams.set('lang',await page.locator('html').getAttribute('lang'));
 initial.searchParams.set('source','filter-check');
 initial.hash=catalogueId||'technical-catalogue';
 await page.goto(initial.href,{waitUntil:'networkidle'});
 const evidence=page.locator('[data-market-skill]').filter({hasText:'PCR'}).first();
 const data=await evidence.evaluate(node=>({...node.dataset}));
 const expected={q:'PCR',focus:data.routes.split(' ')[0],area:data.area,topic:data.topic,level:data.level};
 const controls={q:'[data-market-search]',focus:'[data-market-route]',area:'[data-market-area]',topic:'[data-market-topic]',level:'[data-market-level]'};
 for(const [key,value] of Object.entries(expected)){
  if(key==='q')await page.locator(controls[key]).fill(value);
  else await page.locator(controls[key]).selectOption(value);
 }
 const shared=new URL(page.url());
 for(const [key,value] of Object.entries(expected))assert.equal(shared.searchParams.get(key),value,`${path}: ${key} must be shareable`);
 assert.equal(shared.pathname,initial.pathname);
 assert.equal(shared.hash,initial.hash);
 assert.equal(shared.searchParams.get('lang'),initial.searchParams.get('lang'));
 assert.equal(shared.searchParams.get('source'),'filter-check');
 const visible=await page.locator('[data-market-skill]:not([hidden])').count();
 assert.ok(visible>0&&visible<expectedSkills,`${path}: combined filters must select matching skills`);
 await page.reload({waitUntil:'networkidle'});
 for(const [key,value] of Object.entries(expected))assert.equal(await page.locator(controls[key]).inputValue(),value,`${path}: ${key} must restore from its shared URL`);
 assert.equal(await page.locator('[data-market-skill]:not([hidden])').count(),visible);
 await page.locator('[data-market-reset]').click();
 const cleared=new URL(page.url());
 for(const key of Object.keys(expected))assert.equal(cleared.searchParams.has(key),false,`${path}: reset must remove ${key}`);
 assert.equal(cleared.hash,initial.hash);
 assert.equal(cleared.searchParams.get('lang'),initial.searchParams.get('lang'));
 assert.equal(cleared.searchParams.get('source'),'filter-check');
 assert.equal(await page.locator('[data-market-skill]:not([hidden])').count(),expectedSkills);
 assert.ok(await page.locator('[data-market-search]').evaluate(node=>node===document.activeElement));
 navigationReport.push({path,filters:'share, reload and reset passed'});
}
try{
 for(const path of pages){
  const page=await context.newPage();
  try{
   await page.goto(base+path);await page.waitForLoadState('networkidle');
   if(path.startsWith('privacy.html')){const lang=new URL(base+path).searchParams.get('lang');await page.waitForFunction(lang=>document.documentElement.lang===lang,lang);assert.equal(await page.locator('#local-analysis').count(),1);}
   const hasCV=await page.locator('[data-cv-builder]').count()>0;if(hasCV)await page.locator('#cv-download-pdf').waitFor({state:'attached'});
   assert.equal(await page.locator('h1').count(),1);
   await checkMobileNavigation(page,path);
   if(path.endsWith('technical/'))assert.equal(await page.locator('[data-market-skill]').count(),expectedSkills);
   if(/(?:technical|documents)\/$/.test(path)){
    assert.equal(await page.locator('.explorer-hub>.market-panel').count()>0,true);
    assert.equal(await page.locator('.explorer-hub .market-grid').first().evaluate(e=>getComputedStyle(e).display),'grid');
    assert.equal(await page.locator('.explorer-hub .market-card').first().evaluate(e=>parseFloat(getComputedStyle(e).borderTopWidth)>0),true);
    assert.equal(await page.locator('.site-header .site-nav a').count(),6);
    assert.equal(await page.locator('.site-header .site-nav a[aria-current=page]').count(),1);
    assert.equal(await page.locator('.site-header .site-nav-link--workbench').count(),1);
    assert.equal(await page.locator('#explorer-theme').count(),0);
    await page.locator('.site-header .market-selector summary').click();
    assert.equal(await page.locator('.site-header .market-menu a:visible').count(),3);
    await page.locator('.site-header .market-selector summary').click();
   }
   if(path.endsWith('technical/'))await checkFilterSharing(page,path);
   const supportsTheme=await page.evaluate(()=>typeof window.Theme?.set==='function');
   if(supportsTheme)await page.evaluate(()=>{window.Theme.set('light');window.Theme.toggle();});
   assert.equal(await page.locator('html').getAttribute('data-theme'),'dark',path+' fixed dark theme');
   assert.equal(await page.locator('html').evaluate(e=>getComputedStyle(e).colorScheme),'dark',path+' dark native controls');
   assert.equal(await page.locator('#explorer-theme').count(),0);
   for(const theme of navigationOnly?[]:['dark']){
    await audit(page,path,theme);
    if(hasCV){await page.evaluate(()=>{for(const id of ['home-cv','cv-manual','cv-extra']){const d=document.getElementById(id);if(d)d.open=true;}});await audit(page,path,theme,'expanded-cv');await page.evaluate(()=>{for(const id of ['home-cv','cv-manual','cv-extra']){const d=document.getElementById(id);if(d)d.open=false;}});}
   }
  }finally{await page.close();}
 }
}finally{await context.close();await browser.close();writeFileSync('test-output/navigation-filters.json',JSON.stringify(navigationReport,null,2)+'\n');if(!navigationOnly)writeFileSync('test-output/accessibility.json',JSON.stringify(report,null,2)+'\n');}
const blocking=report.flatMap(r=>[...(r.overflow?[{path:r.path,theme:r.theme,id:'horizontal-overflow'}]:[]),...r.violations.filter(v=>v.impact==='critical'||v.impact==='serious').map(v=>({path:r.path,theme:r.theme,id:v.id,targets:v.targets}))]);
console.log(navigationOnly?'Navigation and filter checks:':'Accessibility audit:',JSON.stringify(navigationOnly?navigationReport:report));
assert.equal(blocking.length,0,'Blocking accessibility findings: '+JSON.stringify(blocking));
