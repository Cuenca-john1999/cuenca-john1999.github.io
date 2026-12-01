import {readFileSync} from 'node:fs';
import {analyse,gaps,presetInventoryIds} from '../assets/js/cv-builder-core.mjs';
import {assessment} from '../assets/js/cv-fit.mjs';
// Exhaustive coverage of the currently curated skill labels in all locales.
// The test catalogue is the input, never a hard-coded count of today's skills.
export function catalogueCases(data,gaps){
 const out=[];
 const locales={es:{required:'Requisitos obligatorios',preferred:'Requisitos valorables',duty:'Funciones',benefits:'Ofrecemos',neg:t=>'No se requiere experiencia en '+t+'.'},en:{required:'Required qualifications',preferred:'Desirable',duty:'Responsibilities',benefits:'We offer',neg:t=>'No prior '+t+' experience required.'},de:{required:'Zwingende Voraussetzungen',preferred:'Wünschenswert',duty:'Ihre Aufgaben',benefits:'Wir bieten',neg:t=>'Keine Erfahrung mit '+t+' erforderlich.'}};
 for(const [lang,loc] of Object.entries(locales)){
  for(const s of data.skills){
   const t=s.locales[lang].name;
   for(const p of ['required','preferred','duty'])out.push({id:lang+'/'+s.id+'/'+p,offer:loc[p]+':\n'+t,expect:{skill:s.id,priority:p}});
   out.push({id:lang+'/'+s.id+'/benefit',offer:loc.benefits+':\n'+t,expect:{blockedSkill:s.id}});
   out.push({id:lang+'/'+s.id+'/negated',offer:loc.neg(t),expect:{blockedSkill:s.id}});
  }
 }
 // Test each unique technical gap alias, not just its most common spelling.
 for(const g of gaps.filter(x=>!['mtl','language'].includes(x.id))){
  for(const term of new Set(g.terms)){
   for(const p of ['required','preferred','not-required']){
    const t='ELISA required.\n'+(p==='not-required'?term+' is not required.':p==='required'?'Required qualifications:\n'+term:'Desirable:\n'+term);
    out.push({id:'gap/'+g.id+'/'+term+'/'+p,offer:t,expect:{gap:g.id,priority:p,verdict:p==='required'?'fitReview':'fitPossible'}});
   }
  }
 }
 return out;
}
export function evaluateCatalogue(c,analyse,assessment,data){
 const r=analyse(data,c.offer),f=assessment(data,r,c.offer),e=c.expect,errors=[];
 if(e.skill){
  const h=r.matches.find(x=>x.id===e.skill);
  if(!h||h.priority!==e.priority)errors.push('skill '+e.skill+' expected '+e.priority+' actual '+h?.priority);
  const s=data.skills.find(s=>s.id===e.skill);
  if(s.locales.es.level!=='Prácticas de laboratorio'&&f.direct.some(h=>h.id===e.skill))errors.push('non-institutional evidence promoted to direct');
 }
 if(e.blockedSkill&&r.matches.some(x=>x.id===e.blockedSkill&&x.kind!=='field'))errors.push('unexpected skill '+e.blockedSkill);
 if(e.gap){
  const g=r.gaps.find(x=>x.id===e.gap);
  if(e.priority==='not-required'?!!g:!g||g.priority!==e.priority)errors.push('gap '+e.gap+' expected '+e.priority+' actual '+g?.priority);
 }
 if(e.verdict&&e.verdict!==f.verdict)errors.push('verdict expected '+e.verdict+' actual '+f.verdict);
 if(!['fitPossible','fitReview','fitPartialVerdict','fitLow','fitInsufficient'].includes(f.verdict))errors.push('invalid verdict');
 if(r.matches.length!==new Set(r.matches.map(x=>x.id)).size)errors.push('duplicate skill');
 if(r.matches.some(x=>!data.skills.some(s=>s.id===x.id)))errors.push('uncatalogued skill');
 return {id:c.id,errors};
}

const data=JSON.parse(readFileSync(new URL('../data/market/common-evidence.json',import.meta.url),'utf8'));
const results=catalogueCases(data,gaps).map(c=>evaluateCatalogue(c,analyse,assessment,data));
const failed=results.filter(x=>x.errors.length);
for(const x of failed)console.error(x.id+': '+x.errors.join('; '));
console.log((results.length-failed.length)+'/'+results.length+' catalogue cases passed');
if(failed.length)process.exitCode=1;

// Regression: re-opened original evidence must not disappear from job matching.
const evidenceExpansionCases=[
  [
    "Responsibilities:\nTraining incoming laboratory staff and interns.",
    "fact",
    "handover"
  ],
  [
    "Funciones:\nFormación de los nuevos practicantes.",
    "fact",
    "handover"
  ],
  [
    "Ihre Aufgaben:\nEinarbeitung nachfolgender Praktikanten.",
    "fact",
    "handover"
  ],
  [
    "Responsibilities:\nDesign laboratory protocols\nScientific databases",
    "skill",
    "research-lab-organisation"
  ],
  [
    "Funciones:\nRedacción científica\nRevisión bibliográfica",
    "skill",
    "scientific-literature"
  ],
  [
    "Funciones:\nCálculo del rendimiento de reacciones químicas",
    "skill",
    "reaction-yield"
  ],
  [
    "Funciones:\nDeterminación del peso equivalente de un ácido",
    "skill",
    "titration"
  ],
  [
    "Funciones:\nDeterminación de la dureza total del agua",
    "skill",
    "redox-complexometric-titration"
  ],
  [
    "Funciones:\nPlanificación de cursos\nEnseñanza STEM",
    "fact",
    "teaching"
  ],
  [
    "Funciones:\nManejo de animales y anestesia",
    "skill",
    "animal-procedures"
  ],
  [
    "Funciones:\nDiseño de laboratorios moleculares\nSeparación de áreas pre-PCR y post-PCR",
    "skill",
    "molecular-lab-layout"
  ],
  [
    "Funciones:\nDiseño de laboratorios moleculares\nSeparación de áreas pre-PCR y post-PCR",
    "blocked",
    "pcr"
  ],
  [
    "Requisitos obligatorios:\nPCR convencional",
    "skill",
    "pcr"
  ],
  [
    "Required qualifications:\nHPLC",
    "gap",
    "hplc"
  ],
  [
    "Required qualifications:\nAnimal experimentation licence",
    "gap",
    "animal-authorisation"
  ]
];
for(const [offer,kind,id] of evidenceExpansionCases){const r=analyse(data,offer);const ok=kind==='fact'?r.factIds.includes(id):kind==='gap'?r.gaps.some(x=>x.id===id):kind==='blocked'?!r.matches.some(x=>x.id===id):r.matches.some(x=>x.id===id);if(!ok)throw Error('Evidence expansion regression: '+id+' / '+offer);}
const editorialCoverage=new Set(['general',...Object.keys(data.routes),'school'].flatMap(r=>presetInventoryIds(data,r)));
const uncovered=data.skills.filter(s=>!editorialCoverage.has(s.id)&&s.review?.verification!=='previous-entry-pending-source-reopen');if(uncovered.length)throw Error('No editorial CV covers: '+uncovered.map(s=>s.id).join(', '));
console.log(evidenceExpansionCases.length+' original-evidence regressions and complete eligible preset coverage passed');
