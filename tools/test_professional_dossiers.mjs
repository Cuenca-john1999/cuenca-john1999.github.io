// Each professional dossier must contain every relevant evidence row.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildDossiers} from '../assets/js/cv-pdf-engine.mjs';
import {extractCVText} from '../assets/js/cv-quality.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const data=JSON.parse(read('data/market/common-evidence.json')),rec=JSON.parse(read('data/market/recruitment.json')),pdfs=buildDossiers(read);
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
for(const lang of ['es','en','de']){
 const covered=new Set();
 for(const [i,field] of ['research','analytical','clinical'].entries()){
  const path='assets/documents/'+lang+'/'+rec[lang].names[i]+'.pdf',pdf=pdfs[path],txt=norm(extractCVText(pdf));
  assert.equal(read(path),pdf,path+' stale');
  assert(Number(pdf.match(/\/Count (\d+)/)[1])>1,path+' only an overview');
  const selected=data.skills.filter(s=>s.area===field||data.routes[field]?.skills.includes(s.id)||(field==='research'&&['research-proposal-design','scientific-literature','molecular-lab-layout'].includes(s.id)));
  for(const s of selected){assert(txt.includes(norm(s.locales[lang].name)),path+' missing '+s.id);assert(txt.includes(norm(s.locales[lang].detail)),path+' missing detail '+s.id);covered.add(s.id);}
 }
 assert.equal(covered.size,data.skills.length,lang+' incomplete coverage');
 const t=JSON.parse(read('data/translations/'+lang+'.json'));
 assert(t.educationCards.additional.automation.title);
 assert(t.skillsEvidence.academic.analyticalPractical);
}
console.log('All '+data.skills.length+' catalogue entries represented in the three field dossiers, in all three languages.');
