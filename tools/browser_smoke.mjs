import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { chromium, webkit } from 'playwright';

const base = process.env.PORTFOLIO_URL || 'http://127.0.0.1:8765/';
const catalogue = JSON.parse(await readFile(new URL('../data/market/common-evidence.json',import.meta.url),'utf8'));
const library = JSON.parse(await readFile(new URL('../data/market/scientific-library.json',import.meta.url),'utf8'));
const expectedSkills = catalogue.skills.length;
const expectedNotes = library.notes.length;
const expectedFlows = library.flows.length;
const expectedProjects = library.projects.length;
const expectedCases = library.cases.length;

async function checkHeroText(browser,engine) {
    // Keep this regression separate from the full-page/CV suite: only load the introduction.
    const page = await browser.newPage({locale:'en-US'});
    const headerBoundaryWidths = new Set([641,760,1170]);
    try {
        for (const viewport of [{width:2048,height:1000},{width:1024,height:900},{width:390,height:844},...Array.from(headerBoundaryWidths,width=>({width,height:900}))]) {
            await page.setViewportSize(viewport);
            const locales = headerBoundaryWidths.has(viewport.width) ? [['de','de/']] : [['en',''],['es','es/'],['de','de/']];
            for (const [lang,path] of locales) {
                await page.goto(base+path,{waitUntil:'domcontentloaded'});
                await page.locator('.home-compact').waitFor({state:'attached'});
                await page.locator('.opening-philosophy').waitFor({state:'visible'});
                await page.evaluate(async () => {await document.fonts.ready;});
                await page.waitForFunction(() => {
                    const selectors = ['.opening-name','.opening-profession','.opening-philosophy','.opening-availability','.opening-actions'];
                    const nodes = [...document.querySelectorAll(selectors.join(','))];
                    return selectors.every(selector => document.querySelector(selector)) && nodes.every(node => {
                        const style = getComputedStyle(node);
                        return node.classList.contains('is-visible') && style.visibility === 'visible' &&
                            Number(style.opacity) >= 0.99 &&
                            node.getAnimations().every(animation => !animation.pending && animation.playState !== 'running');
                    });
                });
                await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
                const metrics = await page.locator('.opening-philosophy').evaluate(node => {
                    const box = element => {
                        const rect = element.getBoundingClientRect();
                        return {left:rect.left,right:rect.right,top:rect.top,bottom:rect.bottom,width:rect.width};
                    };
                    const paragraph = box(node), content = box(node.closest('.opening-content')), scene = box(node.closest('.opening-scene'));
                    const range = document.createRange();
                    range.selectNodeContents(node);
                    // Range rectangles expose overflowing glyphs even when an ancestor clips them.
                    const lines = [...range.getClientRects()].filter(rect => rect.width > 0 && rect.height > 0)
                        .map(rect => ({left:rect.left,right:rect.right,top:rect.top,bottom:rect.bottom,width:rect.width}));
                    return {
                        text:node.textContent.trim(), paragraph, content, scene, lines,
                        header:box(document.querySelector('.site-header')),
                        firstHeroElement:box(document.querySelector('.opening-composition').firstElementChild),
                        allowedLeft:Math.max(0,paragraph.left,content.left,scene.left),
                        allowedRight:Math.min(document.documentElement.clientWidth,paragraph.right,content.right,scene.right)
                    };
                });
                // Save a bounded viewport image before asserting, so a failed run retains the visible defect.
                if (!headerBoundaryWidths.has(viewport.width)) {
                    await page.screenshot({path:`test-output/${engine}-${viewport.width}-${lang}-hero-text.png`,fullPage:false});
                }
                const label = `${engine} ${viewport.width}px ${lang}`;
                assert.ok(metrics.text.length > 0 && metrics.lines.length > 0, `${label}: introduction text must be rendered`);
                assert.ok(metrics.allowedRight > metrics.allowedLeft, `${label}: introduction must have usable horizontal space`);
                assert.ok(metrics.lines.every(line => line.left >= metrics.allowedLeft - 1 && line.right <= metrics.allowedRight + 1),
                    `${label}: introduction glyphs must fit the paragraph, hero container and viewport: ${JSON.stringify(metrics)}`);
                assert.ok(metrics.lines.every(line => line.top >= metrics.paragraph.top - 1 && line.bottom <= metrics.paragraph.bottom + 1),
                    `${label}: introduction lines must fit the paragraph height: ${JSON.stringify(metrics)}`);
                assert.ok(metrics.header.bottom <= metrics.firstHeroElement.top + 1,
                    `${label}: fixed navigation must not cover the first introduction element: ${JSON.stringify(metrics)}`);
            }
        }
        console.log(`${engine}: introduction text bounds passed in EN, ES and DE at 2048, 1024 and 390px.`);
        console.log(`${engine}: fixed-header boundary checks passed in DE at 641, 760 and 1170px.`);
    } finally {await page.close();}
}

await mkdir('test-output', {recursive:true});
for (const [engine,launcher] of Object.entries({chromium,webkit})) {
    const browser = await launcher.launch({headless:true});
    try {
        await checkHeroText(browser,engine);
        for (const viewport of [{width:1440,height:900},{width:390,height:844}]) {
            const page = await browser.newPage({viewport,acceptDownloads:true,locale:'en-US'});
            const pageErrors=[];
            page.on('pageerror',error=>pageErrors.push(error.message));
            for (const [lang,path] of [['en',''],['es','es/'],['de','de/']]) {
                await page.goto(base+path,{waitUntil:'domcontentloaded'});
                const selector=page.locator('[data-market-selector]');
                await selector.locator('summary').waitFor({state:'visible'});
                assert.equal(await selector.getAttribute('data-current-market'),lang);
                await selector.locator('summary').click();
                assert.equal(await selector.locator('.market-menu a:visible').count(),3);
                const bounds=await selector.locator('summary').boundingBox();
                assert.ok(bounds && bounds.x>=-1 && bounds.x+bounds.width<=viewport.width+1,'Country selector must fit viewport');
                await page.screenshot({path:`test-output/${engine}-${viewport.width}-${lang}-selector.png`});
                await selector.locator('summary').click();
                await page.locator('.home-compact').waitFor({state:'attached'});
                // The evidence overview keeps all original groups and uses the full width in every locale.
                const evidence=page.locator('.skills-evidence');
                await evidence.scrollIntoViewIfNeeded();
                const groups=evidence.locator('.skills-evidence__group');
                assert.equal(await groups.count(),2);
                assert.equal(await groups.nth(0).locator('li').count(),10);
                assert.equal(await groups.nth(1).locator('li').count(),5);
                const skillsText=await evidence.innerText();
                assert.ok(!/Prácticas académicas:|Academic practical work:|Ausbildungspraktische Übungen:|\(formación\)|\(training\)|\(coursework\)|\(Ausbildung\)/i.test(skillsText),'Skills overview must present competencies without repeated provenance labels');
                const [practical,academic]=await groups.evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,bottom:r.bottom};}));
                assert.ok(Math.abs(practical.x-academic.x)<2 && Math.abs(practical.width-academic.width)<2 && academic.y>=practical.bottom-1,'Evidence groups must stack at full width');
                const cards=await groups.nth(1).locator('li').evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect(),s=getComputedStyle(node);return {x:r.x,y:r.y,width:r.width,transform:s.textTransform,fontSize:parseFloat(s.fontSize),overflow:node.scrollWidth-node.clientWidth};}));
                assert.ok(cards.every(card=>card.transform==='none' && card.fontSize>=13 && card.overflow<=1),'Evidence cards must use readable type without text overflow');
                if(viewport.width>=1200)assert.ok(Math.abs(cards[0].y-cards[1].y)<2 && cards[1].x>cards[0].x,'Desktop academic cards must use two columns');
                if(viewport.width<=400)assert.ok(cards.every(card=>Math.abs(card.x-cards[0].x)<2),'Mobile evidence cards must use one column');
                await evidence.screenshot({path:`test-output/${engine}-${viewport.width}-${lang}-skills-evidence.png`});
                await page.evaluate(()=>window.scrollTo(0,0));
                const skillTotal = page.locator('[data-skill-total]');
                await skillTotal.waitFor({state:'visible'});
                assert.equal(await skillTotal.textContent(), String(expectedSkills), `Home catalogue total mismatch (${lang})`);
                const navText=await page.locator('.site-header .site-nav a').allTextContents();
                const navStyle=await page.locator('.site-header .site-nav').evaluate(e=>{const s=getComputedStyle(e);return [s.fontFamily,s.fontSize,s.letterSpacing,s.textTransform,s.backgroundColor,s.borderRadius,s.padding];});
                assert.equal(await page.locator('details[data-home-disclosure][open]').count(),0);
                assert.equal(await page.locator('[data-market-skill]:visible').count(),0);
                await page.screenshot({path:`test-output/${engine}-${viewport.width}-${lang}-compact-home.png`,fullPage:true});
                assert.equal(await page.locator('[data-market-skill]').count(),0);
                await page.locator('#portfolio-search').fill('PCR');await page.locator('.portfolio-search-results a').first().waitFor();
                await page.locator('#portfolio-search').fill('');
                await page.locator('#home-technical-link').click();
                await page.waitForURL('**/technical/');
                assert.equal(await page.locator('[data-market-skill]:visible').count(),expectedSkills);
                assert.equal(await page.locator('html').getAttribute('lang'),lang);
                assert.equal(await page.locator('#explorer-theme').count(),0);
                assert.deepEqual(await page.locator('.site-header .site-nav a').allTextContents(),navText);
                assert.deepEqual(await page.locator('.site-header .site-nav').evaluate(e=>{const s=getComputedStyle(e);return [s.fontFamily,s.fontSize,s.letterSpacing,s.textTransform,s.backgroundColor,s.borderRadius,s.padding];}),navStyle);
                assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
                const headerBounds=await page.locator('.site-header').boundingBox(),heroBounds=await page.locator('.explorer-hero h1').boundingBox();
                assert(headerBounds&&heroBounds&&heroBounds.y>=headerBounds.y+headerBounds.height-1,'Header must not overlap title');
                await page.screenshot({path:'test-output/'+engine+'-'+viewport.width+'-'+lang+'-technical.png',fullPage:true});
                const search=page.locator('[data-market-search]');
                await search.waitFor({state:'visible'});
                const controlHeights=await page.locator('[data-market-filters] input,[data-market-filters] select,[data-market-filters] button').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().height));
                assert.ok(Math.max(...controlHeights)-Math.min(...controlHeights)<2,'Filter controls must have a consistent height');
                assert.equal(await page.locator('[data-market-skill]').count(),expectedSkills);
                assert.equal(await page.locator('[data-market-count]').textContent(), ({en:`${expectedSkills} of ${expectedSkills} skills`,es:`${expectedSkills} de ${expectedSkills} competencias`,de:`${expectedSkills} von ${expectedSkills} Fachkompetenzen`})[lang]);
                if(lang==='es'){
                    const labels=JSON.parse(await readFile(new URL('../data/market/cv-builder-ui.json',import.meta.url),'utf8')).es.evidenceLabels;
                    for(const [level,label] of Object.entries(labels)){
                        const option=page.locator('[data-market-level] option').filter({hasText:label});
                        assert.equal(await option.getAttribute('value'),level);
                        await page.locator('[data-market-level]').selectOption(level);
                        assert.equal(await page.locator('[data-market-skill]:not([hidden])').count(),catalogue.skills.filter(s=>s.locales.es.level===level).length);
                        assert.ok((await page.locator('[data-market-skill]:not([hidden]) .market-evidence').allTextContents()).every(value=>value===label));
                    }
                    await page.locator('[data-market-reset]').click();
                }
                await page.locator('[data-market-route]').selectOption('pharma');
                assert.equal(await page.locator('[data-market-skill]:not([hidden])').count(),catalogue.routes.pharma.skills.length);
                await page.locator('[data-market-reset]').click();
                await page.locator('[data-market-topic]').selectOption('metrology');
                assert.equal(await page.locator('[data-market-skill]:not([hidden])').count(),catalogue.skills.filter(s=>s.topic==='metrology').length);
                await page.locator('[data-market-reset]').click();
                await search.fill('PCR');
                const count=await page.locator('[data-market-skill]:not([hidden])').count();
                assert.ok(count>0 && count<expectedSkills,'Search must filter skills');
                await page.locator('[data-market-reset]').click();
                assert.equal(await page.locator('[data-market-skill]:not([hidden])').count(),expectedSkills);
                await page.goto(base+path+'documents/',{waitUntil:'domcontentloaded'});
                assert.deepEqual(await page.locator('.site-header .site-nav a').allTextContents(),navText);
                assert.equal(await page.locator('#explorer-theme').count(),0);
                assert.equal(await page.locator('[data-application-package]').count(),0);
                assert.equal(await page.locator('[data-public-cv]').count(),10);
                assert.equal(await page.locator('[data-cv-preview]').count(),10);
                assert.equal(await page.locator('[data-cv-download]').count(),10);
                assert.equal(await page.locator('[data-public-cv]').first().getAttribute('data-public-cv'),'general');
                assert.equal(await page.locator('.cv-primary-grid [data-public-cv]').count(),4);
                assert.equal(await page.locator('.cv-specialties [data-public-cv]').count(),5);
                await page.locator('.cv-specialties summary').click();
                assert.equal(await page.locator('[data-public-cv]:visible').count(),10,'All specialties and the master must remain accessible');
                const urls=await page.locator('[data-cv-preview]').evaluateAll(links=>links.map(a=>a.getAttribute('href')));
                assert.ok(urls.every(url=>url.includes('/reviewed/'+lang+'/')));
                if(viewport.width===1440){
                    const download=page.waitForEvent('download',{timeout:30000});
                    await page.locator('[data-cv-download]').first().click();
                    const file=await download;assert.match(file.suggestedFilename(),/^Jhon-M-Cuenca_CV_/);
                    assert.equal((await readFile(await file.path())).subarray(0,5).toString(),'%PDF-');
                }
                const catalogueId=({en:'technical-catalogue',es:'catalogo-tecnico',de:'fachkatalog'})[lang];
                await page.goto(base+path+'?focus=pharma#'+catalogueId,{waitUntil:'domcontentloaded'});
                await page.waitForURL('**/technical/**');
                await page.locator('[data-market-route]').waitFor();assert.equal(await page.locator('[data-market-route]').inputValue(),'pharma');
                await page.goto(base+path+'workbench/#scientific-library',{waitUntil:'domcontentloaded'});
                assert.equal(await page.locator('#scientific-library article[id^="note-"]').count(),expectedNotes);
                assert.equal(await page.locator('#scientific-library .science-flow').count(),expectedFlows);
                assert.equal(await page.locator('html').getAttribute('lang'),lang);
                await page.locator('#scientific-library-title').scrollIntoViewIfNeeded();
                await page.waitForFunction(()=>document.getElementById('scientific-library-title').classList.contains('is-visible'));
                assert.equal(await page.locator('#scientific-library article[data-reveal]').count(),expectedNotes+expectedFlows+expectedProjects+expectedCases);
                assert.equal(await page.locator('#scientific-library article[id^="case-"]').count(),expectedCases);
                assert.equal(await page.locator('#evidence-ir-peaks tbody tr').count(),library.exhibit.values.length);
                assert.equal(await page.locator('#evidence-gallery svg[role=img]').count(),2);
                assert.equal(await page.locator('#evidence-gallery tbody tr').count(),library.gallery.bradford.values.length);
                assert.equal(await page.locator('#scientific-library article[id^="academic-"]').count(),expectedProjects);
                await page.screenshot({path:`test-output/${engine}-${viewport.width}-${lang}-library.png`});
            }
            // Exercise partial source failure, recovery and keyboard clearing on a fresh homepage.
            await page.goto(base,{waitUntil:'domcontentloaded'});
            await page.locator('.home-compact').waitFor({state:'attached'});
            await page.route('**/data/market/scientific-library.json', route=>route.fulfill({status:503,body:'unavailable'}),{times:1});
            const globalSearch=page.locator('#portfolio-search'),globalResults=page.locator('.portfolio-search-results');
            await globalSearch.fill('PCR');
            await globalResults.getByText('Some search sources could not be loaded. Try again.').waitFor();
            assert.ok(await globalResults.locator('a').count()>0,'Available search sources must remain usable');
            await globalSearch.fill('Bradford');
            await page.waitForFunction(()=>!document.querySelector('.portfolio-search-results')?.hasAttribute('aria-busy'));
            assert.equal(await globalResults.getByText('Some search sources could not be loaded. Try again.').count(),0);
            assert.ok(await globalResults.locator('a').count()>0,'Search must recover after retry');
            await globalSearch.press('Escape');
            assert.equal(await globalSearch.inputValue(),'');
            assert.equal(await globalResults.locator('a').count(),0);
            // Verify real navigation through the country dropdown.
            await page.goto(base,{waitUntil:'domcontentloaded'});
            await page.locator('[data-market-selector] summary').click();
            await page.locator('[data-market-selector] a[href="./de/"]').click();
            await page.waitForURL('**/de/');
            assert.equal(await page.locator('[data-current-market]').getAttribute('data-current-market'),'de');
            assert.deepEqual(pageErrors,[],'Unexpected page errors');
            await page.close();
        }
    } finally { await browser.close(); }
}
console.log('Browser smoke checks passed in Chromium and WebKit.');
