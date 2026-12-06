import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyse,facts} from '../assets/js/cv-builder-core.mjs';
import {assessment,rateAssessment,explainAssessment,summarySections,detailedAssessment,localTranslation,translationChunks} from '../assets/js/cv-fit.mjs';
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
for(const c of adversarial){const r=analyse(data,c.text),f=assessment(data,r,c.text),keys=[...r.matches.map(x=>'skill:'+x.id),...r.factIds.map(x=>'fact:'+x)];assert.equal(f.verdict,c.verdict,c.id);for(const k of c.expected)assert(keys.includes(k),c.id+' missing '+k);for(const k of c.blocked)assert(!keys.includes(k),c.id+' blocked '+k);for(const k of c.gaps)assert(r.gaps.some(x=>x.id===k),c.id+' missing gap '+k);for(const k of c.excludedGaps||[])assert(!r.gaps.some(x=>x.id===k),c.id+' excluded gap '+k);for(const k of c.checkIds||[])assert(f.checks.some(x=>x.id===k),c.id+' missing condition '+k);for(const [k,v] of Object.entries(c.skillPriority||{}))assert.equal(r.matches.find(x=>x.id===k)?.priority,v,c.id+' '+k);for(const [k,v] of Object.entries(c.gapPriority||{}))assert.equal(r.gaps.find(x=>x.id===k)?.priority,v,c.id+' '+k);for(const k of c.related||[])assert.equal(r.matches.find(x=>x.id===k)?.kind,'related',c.id+' '+k);for(const [k,v] of Object.entries(c.checkPriority||{}))assert.equal(f.checks.find(x=>x.id===k)?.priority,v,c.id+' '+k);if(c.route)assert.equal(r.route,c.route,c.id);if(c.noSkills)assert.equal(r.matches.length,0,c.id);if(c.noChecks)assert.equal(f.checks.length,0,c.id);}
console.log(adversarial.length+' additional adversarial vacancy regressions passed');

for(const lang of ['es','en','de']){const r=analyse(data,'PCR required. ELISA required.'),fit=assessment(data,r,'PCR required. ELISA required.'),reason=explainAssessment(data,r,fit,lang,facts);assert(reason.why.includes('PCR'));assert(reason.why.includes('ELISA'));assert(reason.why.includes('La Princesa'));assert(!reason.why.includes('undefined'));}
const pathExplanation=explainAssessment(data,pathologyResult,pathologyFit,'es',facts);assert(pathExplanation.why.includes('Laboratorio Clínico y Biomédico'));assert(pathExplanation.why.includes('Inmunohistoquímica'));assert(pathExplanation.conditions.includes('alemán'));assert(pathExplanation.conditions.includes('informáticos'));

// Requirement-level report assertions in all three locales; false model links must not become proof.
const imm=adversarial.find(c=>c.id==='immunology-full').text,immResult=analyse(data,imm),immFit=assessment(data,immResult,imm);
for(const lang of ['es','en','de']){const sections=summarySections(data,immResult,immFit,lang,facts);assert(sections.some(s=>s.paragraphs.some(p=>p.includes('La Princesa'))));assert(!JSON.stringify(sections).includes('undefined'));assert(sections.findIndex(s=>s.paragraphs.some(p=>p.includes('La Princesa')))<=sections.findIndex(s=>s.paragraphs.some(p=>p.includes('Celignis'))));}
const deep=detailedAssessment(data,immResult,immFit,imm,null,analyse,facts);assert(deep.practical.some(r=>r.proofs.some(x=>x.id==='cd4-cd14')));assert(deep.excluded.some(r=>r.passage.includes('GMP')));assert(deep.open.some(r=>r.conditions.some(x=>x.id==='qpcr')));assert(!deep.rows.some(r=>r.conditions.some(x=>x.id==='gmp'||x.id==='mtl')));assert(deep.examples.length<=4);
const qOffer='Real-time PCR required. ELISA essential.',qResult=analyse(data,qOffer),qFit=assessment(data,qResult,qOffer);const qDeep=detailedAssessment(data,qResult,qFit,qOffer,{reviewed:[{passage:'Real-time PCR required.',supported:['skill:pcr'],possible:['skill:elisa']}]},analyse,facts);assert(!qDeep.rows.find(r=>r.conditions.some(x=>x.id==='qpcr')).proofs.some(p=>p.id==='pcr'));assert(qDeep.rows.find(r=>r.conditions.some(x=>x.id==='qpcr')).state==='limited');assert(qDeep.rows.find(r=>r.conditions.some(x=>x.id==='qpcr')).proofs.some(p=>p.id==='pcr-variants-theory'&&p.level==='training'));
for(const c of adversarial){const r=analyse(data,c.text),f=assessment(data,r,c.text),d=detailedAssessment(data,r,f,c.text,null,analyse,facts);assert(d.rows.every(row=>row.priority!=='not-required'));assert(d.rows.every(row=>row.proofs.every(p=>p.key.startsWith('skill:')?data.skills.some(s=>s.id===p.id):Object.hasOwn(facts,p.id))));assert.equal(d.verdict,f.verdict);assert(d.examples.length<=4);}
console.log('Requirement-level reports checked for '+adversarial.length+' vacancies');

for(const lang of ['es','en','de']){const sections=summarySections(data,immResult,immFit,lang,facts);const practice=sections.find(s=>s.kind==='practice');assert(practice?.cards.some(c=>c.source==='La Princesa'));for(const card of practice.cards)assert.equal(new Set(card.items.map(x=>x.name)).size,card.items.length);const optional=sections.find(s=>s.kind==='optional');assert(optional?.items.length);}

// Full-length vacancy tests: headings, qualification versus job role, optional criteria,
// and mandatory doctorate cannot be compensated by incidental matches.
const realistic=JSON.parse(readFileSync(new URL('./fixtures/cv-fit-realistic-es.json',import.meta.url),'utf8'));
for(const x of realistic){const r=analyse(data,x.offer),v=assessment(data,r,x.offer);assert.equal(r.route,x.route);assert.equal(v.verdict,x.verdict);assert(!v.checks.some(h=>/requisitos valorables/i.test(h.passage)));}
const first=realistic[0],rFirst=analyse(data,first.offer),fFirst=assessment(data,rFirst,first.offer);assert(!rFirst.clinical.medical);assert(fFirst.supportingFacts.includes('clinicalQualification'));assert.equal(fFirst.essential.length,0);assert(rFirst.matches.some(h=>h.id==='hacat'));assert(rFirst.matches.some(h=>h.id==='human-samples'));const second=realistic[1],rSecond=analyse(data,second.offer),fSecond=assessment(data,rSecond,second.offer);assert(fSecond.gaps.some(g=>g.id==='gmp'&&g.priority==='duty'));assert(fSecond.unknown.some(h=>h.id==='duration'&&h.priority==='preferred'));assert(assessment(data,analyse(data,realistic[2].offer),realistic[2].offer).doctoral.length);console.log('Three realistic Spanish vacancy regressions passed');

assert.equal(fFirst.checks.length,0);assert(!rFirst.matches.some(h=>h.id==='culture-media-preparation'));assert.equal(fSecond.essential.length,0);assert(rSecond.context.some(h=>h.id==='microbiology-training'));assert(rSecond.matches.some(h=>h.id==='culture-media-preparation'));console.log('Repeated requirements and cell-specific media context verified');

 // Overview must preserve ALL matching evidence, not the recommended CV subset.
 function assertCompleteOverview(r,f,lang){
  const sections=summarySections(data,r,f,lang,facts);
  const practice=sections.find(s=>s.kind==='practice');
  assert.deepEqual((practice?.cards||[]).flatMap(c=>c.items.map(x=>x.id)).sort(),f.direct.map(x=>x.id).sort());
  const name=h=>data.skills.find(s=>s.id===h.id).locales[lang].name;
  assert.deepEqual((sections.find(s=>s.kind==='training')?.items||[]).sort(),[...new Set(f.partial.map(name))].sort());
  for(const h of f.field)assert(sections.some(s=>s.paragraphs.some(p=>p.includes(name(h)))),h.id+' missing field skill');
  for(const [kind,hits] of [['conditions',f.checks.filter(x=>x.priority!=='preferred')],['optional',f.checks.filter(x=>x.priority==='preferred')]]){
   assert.deepEqual((sections.find(s=>s.kind===kind)?.items||[]).sort(),[...new Set(hits.map(x=>x.label?.[lang]||x.passage).filter(Boolean))].sort());
  }
 }
 for(const c of [...realistic.map(x=>x.offer),...adversarial.map(x=>x.text),pathologyOffer]){
  const r=analyse(data,c),f=assessment(data,r,c);
  for(const lang of ['es','en','de'])assertCompleteOverview(r,f,lang);
 }
 // Stress test independently of recogniser: every catalogue item and source must survive presentation.
 const allHits=data.skills.map(s=>({id:s.id,priority:'required',kind:'direct',score:1,passage:s.locales.es.name}));
 const allResult={route:'research',matches:allHits,gaps:[],factIds:[],context:[],notRequired:[],clinical:{}};
 const allFit=assessment(data,allResult,'');
 for(const lang of ['es','en','de'])assertCompleteOverview(allResult,allFit,lang);
 console.log('Complete overview coverage, including the entire catalogue in three locales, verified');
 
// Exact pasted Markdown headings must not introduce empty requirements.
const markdownOffer=first.offer.replace(/^(Funciones|Requisitos obligatorios|Requisitos valorables):$/gm,'**$1:**\n');
const markdownResult=analyse(data,markdownOffer),markdownFit=assessment(data,markdownResult,markdownOffer);
assert.equal(markdownFit.verdict,'fitPossible');assert.equal(markdownFit.checks.length,0);
assert.equal(markdownFit.direct.length,fFirst.direct.length);assert.equal(markdownFit.partial.length,fFirst.partial.length);
for(const lang of ['es','en','de'])assertCompleteOverview(markdownResult,markdownFit,lang);

// Ordinal fit rating: independent of the number of displayed or CV-selected skills.
const rate=offer=>{const r=analyse(data,offer),f=assessment(data,r,offer);return rateAssessment(data,r,f,offer,analyse,facts);};
assert.equal(rate(first.offer),'fitVeryHigh');
assert.equal(rate(second.offer),'fitReview');
assert.equal(rate(realistic[2].offer),'fitLow');
assert.equal(rate(markdownOffer),'fitVeryHigh');
for(const [offer,expected] of [
 ['PCR required.','fitPossible'],
 ['PCR required. ELISA required.','fitHigh'],
 ['Research technician\nResponsibilities:\nPCR\nELISA\nRequired qualifications:\nClinical laboratory qualification','fitVeryHigh'],
 ['Research technician\nResponsibilities:\nPCR\nELISA\nRequired qualifications:\nClinical laboratory qualification\nDesirable:\nHPLC','fitVeryHigh'],
 ['Research technician\nResponsibilities:\nPCR\nELISA\nRequired qualifications:\nClinical laboratory qualification\nGerman B2','fitReview'],
 ['Haematology required.','fitPartialVerdict'],
 ['ELISA required. PhD required.','fitLow'],
 ['Welcome to our company.','fitInsufficient'],
 ['PCR required. Enhanced DBS check required.','fitReview'],
 ['Research technician\nResponsibilities:\nPCR\nELISA\nMALDI-TOF','fitReview'],
 ['PCR required. PCR required. PCR required.','fitPossible'],
 ['PCR required. ELISA preferred.','fitPossible'],
 ['PCR erforderlich. ELISA erforderlich.','fitHigh'],
 ['PCR obligatorio. ELISA obligatorio.','fitHigh']
])assert.equal(rate(offer),expected,offer);
console.log('Seven distinct public fit ratings and mandatory-condition regressions verified');
