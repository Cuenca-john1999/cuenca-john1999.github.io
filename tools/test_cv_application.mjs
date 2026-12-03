import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyse,composeApplication,recommendApplicationSkills,composePreset,presetInventoryIds,generate,generateExtended} from '../assets/js/cv-builder-core.mjs';
import {extractCVText,checkCVPDF} from '../assets/js/cv-quality.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../data/market/'+p,import.meta.url),'utf8'));
const data=read('common-evidence.json'),cv=read('cv.json'),real=JSON.parse(readFileSync(new URL('./fixtures/cv-fit-realistic-es.json',import.meta.url),'utf8')),adv=JSON.parse(readFileSync(new URL('./fixtures/cv-fit-adversarial.json',import.meta.url),'utf8'));
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const byId=new Map(data.skills.map(s=>[s.id,s]));
const defensive=/no capacitación individual|no acredita por sí solo|not individual authorisation|keine individuelle Sachkundeanerkennung|sin atribuir|without claiming|ohne behauptete|ohne Methodenvalidierung|no de validación diagnóstica|rather than diagnostic validation|ohne diagnostische Befundvalidierung|Curso con prácticas supervisadas|Course with supervised practice|Kurs mit beaufsichtigter Praxis/i;
// A coprime stride visits each index exactly once, for any catalogue size.
// The explicit bound prevents a faulty fixture from hanging CI.
function permutationSample(items,start,count,preferredStride,skipStart=false){
 const n=items.length;
 if(!Number.isInteger(count)||count<0||count>n-(skipStart?1:0))throw Error('Invalid permutation sample size');
 if(!count)return [];
 const gcd=(a,b)=>{while(b){[a,b]=[b,a%b]}return a;};
 let stride=preferredStride;while(gcd(stride,n)!==1)stride++;
 const out=[];for(let j=skipStart?1:0;j<n&&out.length<count;j++)out.push(items[(start+j*stride)%n]);
 if(out.length!==count||new Set(out).size!==count)throw Error('Incomplete permutation sample');
 return out;
}
for(const n of [37,74,111,138,148,153,158,185]){
 const items=Array.from({length:n},(_,i)=>i);
 for(const count of [1,Math.floor(n/2),n]){
  const ids=permutationSample(items,n-1,count,37);
  assert.equal(ids.length,count);assert.equal(new Set(ids).size,count);
 }
}
let cases=0;
function run(lang,route,ids,format='classic'){
 const model=composeApplication(data,cv,lang,route,ids,'',format),pdf=format==='extended'?generateExtended(data,cv,model):generate(data,cv,model);
 assert.deepEqual(model.ids,[...new Set(ids)]);
 const entries=[...model.placementRows.flat(),...model.academicGroups.flatMap(g=>g.rows)];
 assert.deepEqual(entries.map(r=>r.id).sort(),[...new Set(ids)].sort());
 for(const e of entries){assert.equal(e.source,byId.get(e.id).source);assert.equal(e.name,byId.get(e.id).locales[lang].name);}
 const audit=checkCVPDF(data,ids,lang,pdf,format,{requireBody:true});assert(audit.valid,JSON.stringify(audit));
 // Independent check: every selected name and developed detail must occur in the
 // flowing body, not merely in a skills index. Preserve original evidence groups.
 const body=norm(audit.bodyText);
 for(const e of entries){assert(body.includes(norm(e.name)),lang+' '+e.id);if(e.detail)assert(body.includes(norm(e.detail)),lang+' '+e.id+' detail');}
 for(const s of ['Técnico Superior en Laboratorio Clínico y Biomédico','Técnico en Operaciones de Laboratorio','CEAC FP OFICIAL','IES VIRGEN DE LA PALOMA'])assert(body.includes(norm(s)));
 assert(!defensive.test(audit.bodyText));
 assert(!/test@example.invalid/.test(pdf));
 const streams=[...pdf.matchAll(/stream\n([\s\S]*?)endstream/g)];
 assert.equal(streams.length,audit.pages);
 for(const [i,p] of streams.entries()){
  const lines=[...p[1].matchAll(/1 0 0 1 ([\d.]+) ([\d.]+) Tm /g)];
  assert(lines.length>5,'empty page '+i);
  assert(lines.every(l=>Number(l[1])>=43&&Number(l[1])<=552&&Number(l[2])>=24&&Number(l[2])<=821),'out-of-page text');
 }
 cases++;return {model,audit};
}
function select(offer){const r=analyse(data,offer),ids=recommendApplicationSkills(data,r);assert.deepEqual([...ids].sort(),[...new Set(r.matches.filter(h=>h.priority!=='not-required'&&!(r.notRequired||[]).some(n=>n.id===h.id&&h.kind!=='direct')).map(h=>h.id))].sort());return {r,ids};}
for(const lang of ['es','en','de']){
 for(const [i,x] of real.entries()){
  const {r,ids}=select(x.offer),{model,audit}=run(lang,r.route,ids);
  if(i===0){assert.equal(ids.length,20);assert.equal(model.academicGroups.flatMap(g=>g.rows).length,6);assert.deepEqual(model.placementRows.map(p=>p.length),[11,3]);assert.equal(audit.pages,2);}
  run(lang,r.route,ids,'extended');
 }
 for(const s of data.skills)run(lang,'general',[s.id]);
 for(const x of adv){const {r,ids}=select(x.text);if(ids.length)run(lang,r.route,ids);}
 for(const n of [1,8,12,13,20,25,40,80,data.skills.length])for(const route of ['general',...Object.keys(data.routes)])run(lang,route,data.skills.slice(0,n).map(s=>s.id));
 const all=data.skills.map(s=>s.id);run(lang,'general',all,'extended');
 // Full editorial selections remain available after changing formats.
 for(const route of ['general',...Object.keys(data.routes)]){
  const preset=composePreset(data,cv,lang,route),ids=presetInventoryIds(data,route);
  assert.deepEqual(preset.inventoryIds,ids);run(lang,route,ids,'extended');
 }
 // Deterministic stress combinations across institutions and levels.
 let seed=20261201;for(let i=0;i<24;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=1+seed%data.skills.length,ids=permutationSample(all,seed%all.length,n,37);assert.equal(ids.length,n);run(lang,'research',ids);}
}
assert.deepEqual(recommendApplicationSkills(data,analyse(data,'')),[]);
assert.throws(()=>composeApplication(data,cv,'es','general',[]));assert.throws(()=>composeApplication(data,cv,'es','general',['fake-id']));
console.log(cases+' application-chain PDF cases passed: full body, details, provenance, all catalogue skills, vacancy fixtures, pagination, format and stress combinations');

// Multilingual experience rows must remain assigned to the correct employer.
for(const lang of ['en','de']){
 const rows=cv[lang].layout.additionalRows;
 const household=rows.find(r=>/au.?pair/i.test(r[1]));
 const teaching=rows.find(r=>r[0]==='FORM-ED / WASHI');
 assert(household&&teaching);
 assert(!/STEM|lesson planning|Unterricht/i.test(household[4]));
 assert(/STEM|Unterricht/i.test(teaching[4]));
 assert(/resource management|Ressourcenverwaltung/i.test(teaching[4]));
}
