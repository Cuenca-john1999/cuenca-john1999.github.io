import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
const base=process.env.PORTFOLIO_URL||'http://127.0.0.1:8765/',browser=await chromium.launch(),report=[];
const expectedSkills=JSON.parse(readFileSync(new URL('../data/market/common-evidence.json',import.meta.url),'utf8')).skills.length;
mkdirSync('test-output',{recursive:true});
const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',colorScheme:'light'});
await context.addInitScript(()=>{try{localStorage.setItem('portfolio-theme','light');}catch{}});
await context.addInitScript(()=>{document.addEventListener('DOMContentLoaded',()=>{document.documentElement.dataset.cvBuilderPreview='true';},{once:true});});
const pages=['','es/','de/','technical/','documents/','es/technical/','es/documents/','de/technical/','de/documents/','workbench/','es/workbench/','de/workbench/','privacy.html?lang=en','privacy.html?lang=es','privacy.html?lang=de','cv-builder/?lang=en','cv-builder/?lang=es','cv-builder/?lang=de'];
async function settled(page){await page.evaluate(async()=>{await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});}
async function audit(page,path,theme,scope='page'){await settled(page);let axe=new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']);if(scope==='expanded-cv')axe=axe.include('[data-cv-builder]');const result=await axe.analyze();report.push({path,theme,scope,violations:result.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)})),overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)});}
try{
 for(const path of pages){
  const page=await context.newPage();
  try{
   await page.goto(base+path);await page.waitForLoadState('networkidle');
   if(path.startsWith('privacy.html')){const lang=new URL(base+path).searchParams.get('lang');await page.waitForFunction(lang=>document.documentElement.lang===lang,lang);assert.equal(await page.locator('#local-analysis').count(),1);}
   const hasCV=await page.locator('[data-cv-builder]').count()>0;if(hasCV)await page.locator('#cv-download-pdf').waitFor({state:'attached'});
   assert.equal(await page.locator('h1').count(),1);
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
   const supportsTheme=await page.evaluate(()=>typeof window.Theme?.set==='function');
   if(supportsTheme)await page.evaluate(()=>{window.Theme.set('light');window.Theme.toggle();});
   assert.equal(await page.locator('html').getAttribute('data-theme'),'dark',path+' fixed dark theme');
   assert.equal(await page.locator('html').evaluate(e=>getComputedStyle(e).colorScheme),'dark',path+' dark native controls');
   assert.equal(await page.locator('#explorer-theme').count(),0);
   for(const theme of ['dark']){
    await audit(page,path,theme);
    if(hasCV){await page.evaluate(()=>{for(const id of ['home-cv','cv-manual','cv-extra']){const d=document.getElementById(id);if(d)d.open=true;}});await audit(page,path,theme,'expanded-cv');await page.evaluate(()=>{for(const id of ['home-cv','cv-manual','cv-extra']){const d=document.getElementById(id);if(d)d.open=false;}});}
   }
  }finally{await page.close();}
 }
}finally{await context.close();await browser.close();writeFileSync('test-output/accessibility.json',JSON.stringify(report,null,2)+'\n');}
const blocking=report.flatMap(r=>[...(r.overflow?[{path:r.path,theme:r.theme,id:'horizontal-overflow'}]:[]),...r.violations.filter(v=>v.impact==='critical'||v.impact==='serious').map(v=>({path:r.path,theme:r.theme,id:v.id,targets:v.targets}))]);
console.log('Accessibility audit:',JSON.stringify(report));
assert.equal(blocking.length,0,'Blocking accessibility findings: '+JSON.stringify(blocking));
