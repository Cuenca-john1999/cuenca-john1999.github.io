import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyse,facts} from '../assets/js/cv-builder-core.mjs';
import {assessment,explainAssessment,localTranslation,translationChunks} from '../assets/js/cv-fit.mjs';
const data=JSON.parse(readFileSync(new URL('../data/market/common-evidence.json',import.meta.url),'utf8'));
const offer='PCR required. Haematology required. GMP required. A driving licence is mandatory. PCR and 5 years of experience required.';
const result=assessment(data,analyse(data,offer),offer);
assert.equal(result.matches.find(r=>r.id==='pcr').status,'direct');
assert.equal(result.matches.find(r=>r.id==='haematology').status,'partial');
assert(result.gaps.some(r=>r.id==='gmp'));
assert(result.unknown.some(r=>r.id==='licence'));
assert(result.unknown.some(r=>r.id==='duration'));
assert.equal(result.verdict,'fitReview');
assert.equal((await localTranslation('English','es',{})).kind,'unavailable');
const api={LanguageDetector:{create:async()=>({detect:async()=>[{detectedLanguage:'en',confidence:.98}]})},Translator:{availability:async()=> 'available',create:async opts=>({translate:async text=>opts.targetLanguage+': '+text})}};
assert.equal((await localTranslation('English text','en',api)).kind,'same');
assert.match((await localTranslation('English text','de',api)).text,/^de:/);
assert(translationChunks('x'.repeat(6000)).every(x=>x.length<=2500));
for(const [text,id] of [['isolation of ribonucleic acid','rna-extraction'],['ensayo inmunoabsorbente ligado a enzimas','elisa'],['peripherer blutausstrich','capillary-blood-smear']])assert(analyse(data,text).matches.some(x=>x.id===id),id);
console.log('Candidate fit and translation fallback checks passed');

for(const [offer,verdict] of [['PCR required. ELISA required.','fitPossible'],['PCR required. GMP required.','fitReview'],['Haematology required.','fitPartialVerdict'],['GMP required.','fitLow'],['Welcome to our company.','fitInsufficient'],['PCR required. GMP preferred.','fitPossible']])assert.equal(assessment(data,analyse(data,offer),offer).verdict,verdict,offer);

const schoolOffer='Our school science department needs someone to assemble apparatus for practical experiments, make solutions, maintain equipment, manage inventory and follow health and safety regulations. Support teachers and students. Safeguarding and risk assessments are required.';
const schoolFit=assessment(data,analyse(data,schoolOffer),schoolOffer);
assert(schoolFit.direct.some(x=>x.id==='instrumentation'));assert(schoolFit.experienceFacts.includes('teaching'));assert(schoolFit.experienceFacts.includes('inventory'));assert(['fitPossible','fitReview'].includes(schoolFit.verdict));assert(!schoolFit.essential.some(x=>x.id==='safeguarding'));assert(!analyse(data,'We are committed to safeguarding children.').gaps.some(x=>x.id==='safeguarding'));
assert.equal(assessment(data,analyse(data,'PCR required. Enhanced DBS check required.'),'PCR required. Enhanced DBS check required.').verdict,'fitPossible');
for(const row of schoolFit.checks)for(const label of Object.values(row.label||{}))assert(!/no demostrada|no acreditada|not documented|nicht belegt|gestión autónoma/i.test(label));

// Regression: real MT/MTLA vacancy without named methods.
const pathologyOffer=readFileSync(new URL('./fixtures/cv-pathology-42988.txt',import.meta.url),'utf8');
const pathologyResult=analyse(data,pathologyOffer),pathologyFit=assessment(data,pathologyResult,pathologyOffer);
assert.equal(pathologyResult.route,'clinical');assert.equal(pathologyResult.clinical.pathology,true);assert.equal(pathologyResult.clinical.equivalent,true);
assert.equal(pathologyFit.verdict,'fitReview');assert(pathologyFit.supportingFacts.includes('clinicalQualification'));
assert(pathologyFit.field.some(x=>x.id==='ihc'));assert(pathologyFit.field.some(x=>x.id==='if'));assert(pathologyFit.field.some(x=>x.id==='human-samples'));assert(pathologyFit.direct.some(x=>x.id==='instrumentation'));
assert(pathologyFit.checks.some(x=>x.id==='german-language'));assert(pathologyFit.checks.some(x=>x.id==='laboratory-it'));assert(pathologyFit.checks.some(x=>x.id==='mtl'));
assert(!pathologyResult.matches.some(x=>x.id==='pcr'));assert(!analyse(data,'Plant pathology research. PCR required.').clinical.pathology);
assert.equal(assessment(data,analyse(data,'Medizinischer Technologe (MTLA).'),'Medizinischer Technologe (MTLA).').verdict,'fitReview');

const adversarial=JSON.parse(readFileSync(new URL('./fixtures/cv-fit-adversarial.json',import.meta.url),'utf8'));
for(const c of adversarial){const r=analyse(data,c.text),f=assessment(data,r,c.text),keys=[...r.matches.map(x=>'skill:'+x.id),...r.factIds.map(x=>'fact:'+x)];assert.equal(f.verdict,c.verdict,c.id);for(const k of c.expected)assert(keys.includes(k),c.id+' missing '+k);for(const k of c.blocked)assert(!keys.includes(k),c.id+' blocked '+k);for(const k of c.gaps)assert(r.gaps.some(x=>x.id===k),c.id+' missing gap '+k);for(const k of c.excludedGaps||[])assert(!r.gaps.some(x=>x.id===k),c.id+' excluded gap '+k);for(const k of c.checkIds||[])assert(f.checks.some(x=>x.id===k),c.id+' missing condition '+k);for(const [k,v] of Object.entries(c.skillPriority||{}))assert.equal(r.matches.find(x=>x.id===k)?.priority,v,c.id+' '+k);for(const [k,v] of Object.entries(c.gapPriority||{}))assert.equal(r.gaps.find(x=>x.id===k)?.priority,v,c.id+' '+k);for(const [k,v] of Object.entries(c.checkPriority||{}))assert.equal(f.checks.find(x=>x.id===k)?.priority,v,c.id+' '+k);if(c.route)assert.equal(r.route,c.route,c.id);if(c.noSkills)assert.equal(r.matches.length,0,c.id);if(c.noChecks)assert.equal(f.checks.length,0,c.id);}
console.log(adversarial.length+' additional adversarial vacancy regressions passed');

for(const lang of ['es','en','de']){const r=analyse(data,'PCR required. ELISA required.'),fit=assessment(data,r,'PCR required. ELISA required.'),reason=explainAssessment(data,r,fit,lang,facts);assert(reason.why.includes('PCR'));assert(reason.why.includes('ELISA'));assert(reason.why.includes('La Princesa'));assert(!reason.why.includes('undefined'));}
const pathExplanation=explainAssessment(data,pathologyResult,pathologyFit,'es',facts);assert(pathExplanation.why.includes('Laboratorio Clínico y Biomédico'));assert(pathExplanation.why.includes('Inmunohistoquímica'));assert(pathExplanation.conditions.includes('alemán'));assert(pathExplanation.conditions.includes('informáticos'));
