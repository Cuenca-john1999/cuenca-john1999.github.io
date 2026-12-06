import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {analyse,compose,generate} from '../assets/js/cv-builder-core.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../data/market/'+p,import.meta.url),'utf8'));
const data=read('common-evidence.json'),cv=read('cv.json');
mkdirSync('test-output',{recursive:true});
for(const l of ['es','en','de'])for(const route of ['school','research','pharma','analytical','clinical']){
 const ids=route==='school'?analyse(data,'Our school science department needs someone to assemble apparatus for practical experiments, make solutions, prepare cultures, maintain equipment, manage inventory and follow health and safety regulations. Support teachers and students. Microsoft Office and English B2.').matches.slice(0,12).map(x=>x.id):data.routes[route].skills.slice(0,12);
 writeFileSync('test-output/custom-cv-'+l+'-'+route+'.pdf',generate(data,cv,compose(data,cv,l,route,ids)),'ascii');
}

// Editorial samples are rendered and checked by the existing PDF privacy and QR pipeline.
const {composePreset}=await import('../assets/js/cv-builder-core.mjs');
for(const lang of ['es','en','de'])for(const route of ['general',...Object.keys(data.routes),'school'])writeFileSync('test-output/custom-cv-preset-'+lang+'-'+route+'.pdf',generate(data,cv,composePreset(data,cv,lang,route)),'ascii');

// Render the real interactive application path and provide independent
// expected content for the external PDF renderer/text extractor.
const {composeApplication,recommendApplicationSkills,generateExtended}=await import('../assets/js/cv-builder-core.mjs');
const offers=JSON.parse(readFileSync(new URL('./fixtures/cv-fit-realistic-es.json',import.meta.url),'utf8'));
const manifest={};
function saveApplication(name,model,extended=false,reference=false){
 const pdf=extended?generateExtended(data,cv,model):generate(data,cv,model);
 writeFileSync('test-output/'+name,pdf,'ascii');
 manifest[name]={extended,reference,entries:[...model.placementRows.flat(),...model.academicGroups.flatMap(g=>g.rows)].map(({id,name,detail})=>({id,name,detail}))};
}
for(const lang of ['es','en','de']){
 for(const [i,x] of offers.entries()){
  const r=analyse(data,x.offer),ids=recommendApplicationSkills(data,r);
  saveApplication('custom-cv-application-'+lang+'-'+i+'.pdf',composeApplication(data,cv,lang,r.route,ids),false,i===0);
 }
 const all=data.skills.map(s=>s.id);
 saveApplication('custom-cv-application-'+lang+'-all.pdf',composeApplication(data,cv,lang,'general',all));
 const r=analyse(data,offers[0].offer),ids=recommendApplicationSkills(data,r);
 saveApplication('custom-cv-application-'+lang+'-extended.pdf',composeApplication(data,cv,lang,r.route,ids,'','extended'),true);
 // Exercise both evidence-order extremes independently of the 20-skill offer.
 saveApplication('custom-cv-application-'+lang+'-reversed.pdf',composeApplication(data,cv,lang,'research',[...all].reverse()));
}
writeFileSync('test-output/application-pdf-manifest.json',JSON.stringify(manifest,null,2),'utf8');
