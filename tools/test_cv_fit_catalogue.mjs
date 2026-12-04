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

// December original-document expansion regressions
const documentExpansion=[{"id":"plc-training","names":["Autómatas programables PLC","Programmable logic controllers (PLC)","Speicherprogrammierbare Steuerungen (SPS)"],"aliases":["plc","sps","plc programming","programacion de plc","sps programmierung","s7-1200","s7-1500","grafcet","ladder logic","automatas programables"],"partial":true},{"id":"industrial-communications-training","names":["Comunicaciones y redes industriales","Industrial communication and networks","Industrielle Kommunikation und Netzwerke"],"aliases":["industrial networks","industrial communications","industrial communication","comunicaciones industriales","redes industriales","industrielle kommunikation","industrienetze","modbus","profibus","canopen","as-i","tcp/ip"],"partial":true},{"id":"scada-hmi-training","names":["Control de procesos SCADA y HMI","SCADA and HMI process control","Prozessüberwachung mit SCADA und HMI"],"aliases":["scada","hmi","process monitoring","monitorizacion de procesos","prozessuberwachung","human machine interface","interfaz hombre maquina","mensch maschine schnittstelle","industrial sensors","sensores industriales","industriesensoren"],"partial":true},{"id":"collaborative-robotics-training","names":["Robótica colaborativa y PolyScope","Collaborative robotics and PolyScope","Kollaborative Robotik und PolyScope"],"aliases":["collaborative robotics","collaborative robots","cobots","robotica colaborativa","kollaborative robotik","kollaborative roboter","polyscope","universal robots"],"partial":true},{"id":"biomass-matrices","names":["Matrices de biomasa y residuos","Biomass and waste matrices","Biomasse- und Abfallmatrices"],"aliases":["biochar analysis","bio-oil analysis","digestate analysis","biomass sample preparation","waste biomass analysis","analisis de biocarbon","analisis de digestatos","analisis de bioaceites","pflanzenkohle analytik","garrestanalytik","biomasseproben"],"partial":false},{"id":"laboratory-handover-training","names":["Formación de nuevos practicantes","Training incoming laboratory interns","Einarbeitung neuer Laborpraktikanten"],"aliases":["training incoming interns","training laboratory interns","training new interns","formacion de los nuevos practicantes","formacion de practicantes de relevo","einarbeitung nachfolgender praktikanten","einarbeitung neuer praktikanten"],"partial":false},{"id":"murine-primary-cell-studies","names":["Estudios con células primarias murinas","Studies with primary mouse cells","Untersuchungen mit primären Mauszellen"],"aliases":["primary mouse cells","murine primary cells","primary murine cells","celulas primarias de raton","celulas primarias murinas","primare mauszellen","murine primarzellen"],"partial":true},{"id":"inflammation-autoimmunity-research","names":["Investigación de inflamación y autoinmunidad","Inflammation and autoimmunity research","Entzündungs- und Autoimmunitätsforschung"],"aliases":["inflammatory disease research","autoimmune disease research","research on inflammation","investigacion de enfermedades inflamatorias","investigacion de enfermedades autoinmunes","entzundungsforschung","autoimmunforschung"],"partial":true},{"id":"scientific-protocols-databases","names":["Protocolos y bases de datos científicas","Scientific protocols and databases","Wissenschaftliche Protokolle und Datenbanken"],"aliases":["scientific databases","bases de datos cientificas","wissenschaftliche datenbanken","scientific protocol design","diseno de protocolos cientificos","wissenschaftliche protokollgestaltung"],"partial":true},{"id":"scientific-web-communication","names":["Comunicación científica digital","Digital scientific communication","Digitale Wissenschaftskommunikation"],"aliases":["scientific website","research group website","bilingual scientific website","web cientifica bilingue","web de grupo de investigacion","wissenschaftliche website","website einer forschungsgruppe"],"partial":true}];
for(const c of documentExpansion){const row=data.skills.find(s=>s.id===c.id);if(!row)throw Error("Missing documented skill "+c.id);for(const [i,lang] of ["es","en","de"].entries()){const offer=({es:"Requisitos obligatorios",en:"Required qualifications",de:"Zwingende Voraussetzungen"})[lang]+":\n"+c.names[i];const r=analyse(data,offer),f=assessment(data,r,offer);if(!r.matches.some(h=>h.id===c.id&&h.priority==="required"))throw Error("Missing localized match "+lang+"/"+c.id);if(c.partial&&f.direct.some(h=>h.id===c.id))throw Error("Scope promoted "+c.id);}}
for(const [offer,id] of [["Required qualifications:\nPLC programming","plc-training"],["Desirable:\nPROFIBUS","industrial-communications-training"],["Ihre Aufgaben:\nSCADA und HMI","scada-hmi-training"],["Funciones:\nPolyScope","collaborative-robotics-training"],["Responsibilities:\nBiochar analysis","biomass-matrices"],["Responsibilities:\nTraining incoming interns","laboratory-handover-training"],["Responsibilities:\nPrimary mouse cells","murine-primary-cell-studies"],["Responsibilities:\nAutoimmune disease research","inflammation-autoimmunity-research"]]){if(!analyse(data,offer).matches.some(h=>h.id===id))throw Error("Missing alias "+id);}
if(!analyse(data,"Required qualifications:\nAnimal experimentation licence").gaps.some(g=>g.id==="animal-authorisation"))throw Error("Course must not imply licence");
console.log("Original-document expansion: "+documentExpansion.length+" skills; localized and alias regressions passed");

// Candidate-confirmed academic practical regressions
for(const [id,route] of [["culture-media-preparation","pharma"],["microbial-environmental-sampling","pharma"],["soil-microbiology","environment"]]){const skill=data.skills.find(s=>s.id===id);if(skill?.review?.verification!=="academic-protocol-plus-confirmed-scope"||skill.locales.es.level!=="Práctica académica")throw Error("Confirmed academic provenance missing: "+id);if(!presetInventoryIds(data,route).includes(id))throw Error("Confirmed academic skill omitted: "+id);for(const lang of ["es","en","de"]){const offer=({es:"Requisitos obligatorios",en:"Required qualifications",de:"Zwingende Voraussetzungen"})[lang]+":\n"+skill.locales[lang].name;const result=analyse(data,offer),fit=assessment(data,result,offer);if(!result.matches.some(h=>h.id===id)||!fit.partial.some(h=>h.id===id)||fit.direct.some(h=>h.id===id))throw Error("Incorrect academic match scope: "+lang+"/"+id);}}
console.log("Confirmed P4/P5/P6 provenance, specialist inventories and multilingual scope verified");

// Extended academic and course-document audit regressions
const auditedEntries=[{"id":"flow-cytometry-theory","routes":["clinical","research"]},{"id":"antigen-antibody-assays-theory","routes":["clinical","research"]},{"id":"immune-function-assays-theory","routes":["clinical","research"]},{"id":"clinical-optical-methods-theory","routes":["clinical","analytical"]},{"id":"clinical-electrolytes-blood-gas-theory","routes":["clinical"]},{"id":"clinical-enzymology-theory","routes":["clinical"]},{"id":"potentiometric-titration","routes":["analytical","food","quality"]},{"id":"nitrate-uvvis","routes":["analytical","environment"]},{"id":"research-proposal-design","routes":["research"]},{"id":"animal-welfare-ethics-training","routes":["research"]},{"id":"animal-husbandry-identification-training","routes":["research"]},{"id":"animal-dosing-sampling-training","routes":["research"]},{"id":"animal-euthanasia-training","routes":["research"]},{"id":"animal-anaesthesia-training","routes":["research"]},{"id":"animal-surgical-principles-training","routes":["research"]}];
for(const {id,routes} of auditedEntries){const s=data.skills.find(s=>s.id===id);if(!s||s.locales.es.level==="Prácticas de laboratorio")throw Error("Invalid academic/course scope: "+id);for(const route of routes)if(!presetInventoryIds(data,route).includes(id))throw Error("Audit skill omitted: "+id);for(const lang of ["es","en","de"]){const heading=({es:"Requisitos obligatorios",en:"Required qualifications",de:"Zwingende Voraussetzungen"})[lang];const offer=heading+":\n"+s.locales[lang].name;const result=analyse(data,offer),fit=assessment(data,result,offer);if(!result.matches.some(h=>h.id===id&&h.priority==="required"))throw Error("Missing audited skill: "+lang+"/"+id);if(!fit.partial.some(h=>h.id===id)||fit.direct.some(h=>h.id===id))throw Error("Overclaimed audit skill: "+lang+"/"+id);}}
for(const id of ["food-microbiology","microbial-isolation-identification"]){const s=data.skills.find(x=>x.id===id);if(s?.review?.verification!=="academic-protocol-plus-confirmed-scope"||s.locales.es.level!=="Práctica académica")throw Error("Confirmed group practical missing: "+id);}
if(!analyse(data,"Required qualifications:\nMALDI-TOF experience").gaps.some(g=>g.id==="maldi-tof"))throw Error("MALDI-TOF curricular knowledge must not remove practical gap");
if(!analyse(data,"Required qualifications:\nAnimal experimentation licence").gaps.some(g=>g.id==="animal-authorisation"))throw Error("Course must not imply animal authorisation");
console.log("Extended source audit: "+auditedEntries.length+" localized skills, scope and inventory regressions passed");

// Additional practical source audit 2026-12-04
const extraPracticals=[{"id":"acceptance-sampling","inventories":["quality"]},{"id":"dimensional-metrology","inventories":["quality"]},{"id":"hydrostatic-balance-calibration","inventories":["quality"]},{"id":"thermal-conductivity-materials","inventories":["analytical"]},{"id":"polymer-identification","inventories":["analytical"]},{"id":"laboratory-glass-fabrication","inventories":["school"]}];
for(const {id,inventories} of extraPracticals){const s=data.skills.find(s=>s.id===id);if(!s||s.locales.es.level!=="Práctica académica")throw Error("Missing academic skill "+id);for(const route of inventories)if(!presetInventoryIds(data,route).includes(id))throw Error("Missing inventory "+id);for(const lang of ["es","en","de"]){const offer=({es:"Requisitos obligatorios",en:"Required qualifications",de:"Zwingende Voraussetzungen"})[lang]+":\n"+s.locales[lang].name;const result=analyse(data,offer),fit=assessment(data,result,offer);if(!result.matches.some(h=>h.id===id)||!fit.partial.some(h=>h.id===id)||fit.direct.some(h=>h.id===id))throw Error("Invalid practical scope "+lang+"/"+id);}}
console.log("Six additional practical skills verified in all locales.");
