// Evidence migration: additive and idempotent. No private documents are copied.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const base="759133c6c5dbeae500200a50c4d3f61e420a16d0";
const specs=[
  {
    "id": "plc-training",
    "template": "automation-robotics-training",
    "topic": "training",
    "routes": [
      "quality",
      "analytical"
    ],
    "names": [
      "Autómatas programables PLC",
      "Programmable logic controllers (PLC)",
      "Speicherprogrammierbare Steuerungen (SPS)"
    ],
    "details": [
      "Formación en Siemens S7-1200 y SIMATIC S7-1500, lógica de contactos, bloques de programa, GRAFCET, temporización, contaje y señales analógicas.",
      "Training in Siemens S7-1200 and SIMATIC S7-1500, ladder logic, program blocks, GRAFCET, timers, counters and analogue signals.",
      "Weiterbildung zu Siemens S7-1200 und SIMATIC S7-1500, Kontaktlogik, Programmbausteinen, GRAFCET, Zeitgliedern, Zählern und Analogsignalen."
    ],
    "aliases": [
      "plc",
      "sps",
      "plc programming",
      "programacion de plc",
      "sps programmierung",
      "s7-1200",
      "s7-1500",
      "grafcet",
      "ladder logic",
      "automatas programables"
    ]
  },
  {
    "id": "industrial-communications-training",
    "template": "automation-robotics-training",
    "topic": "training",
    "routes": [
      "quality",
      "analytical"
    ],
    "names": [
      "Comunicaciones y redes industriales",
      "Industrial communication and networks",
      "Industrielle Kommunikation und Netzwerke"
    ],
    "details": [
      "Formación en transmisión de datos, interfaces eléctricas, TCP/IP, redes LAN e industriales, AS-i, CANopen, MODBUS y PROFIBUS.",
      "Training in data transmission, electrical interfaces, TCP/IP, LAN and industrial networks, AS-i, CANopen, MODBUS and PROFIBUS.",
      "Weiterbildung zu Datenübertragung, elektrischen Schnittstellen, TCP/IP, LAN- und Industrienetzen, AS-i, CANopen, MODBUS und PROFIBUS."
    ],
    "aliases": [
      "industrial networks",
      "industrial communications",
      "industrial communication",
      "comunicaciones industriales",
      "redes industriales",
      "industrielle kommunikation",
      "industrienetze",
      "modbus",
      "profibus",
      "canopen",
      "as-i",
      "tcp/ip"
    ]
  },
  {
    "id": "scada-hmi-training",
    "template": "automation-robotics-training",
    "topic": "training",
    "routes": [
      "quality",
      "analytical"
    ],
    "names": [
      "Control de procesos SCADA y HMI",
      "SCADA and HMI process control",
      "Prozessüberwachung mit SCADA und HMI"
    ],
    "details": [
      "Formación en SCADA, monitorización de procesos, interfaces hombre-máquina (HMI), sensores, comunicaciones y tratamiento de señales.",
      "Training in SCADA, process monitoring, human-machine interfaces (HMI), sensors, communication and signal processing.",
      "Weiterbildung zu SCADA, Prozessüberwachung, Mensch-Maschine-Schnittstellen (HMI), Sensorik, Kommunikation und Signalverarbeitung."
    ],
    "aliases": [
      "scada",
      "hmi",
      "process monitoring",
      "monitorizacion de procesos",
      "prozessuberwachung",
      "human machine interface",
      "interfaz hombre maquina",
      "mensch maschine schnittstelle",
      "industrial sensors",
      "sensores industriales",
      "industriesensoren"
    ]
  },
  {
    "id": "collaborative-robotics-training",
    "template": "automation-robotics-training",
    "topic": "training",
    "routes": [
      "quality",
      "analytical"
    ],
    "inventory": [
      "school"
    ],
    "names": [
      "Robótica colaborativa y PolyScope",
      "Collaborative robotics and PolyScope",
      "Kollaborative Robotik und PolyScope"
    ],
    "details": [
      "Formación en robótica colaborativa: hardware, PolyScope, comandos básicos y avanzados, asistentes, comunicaciones, mantenimiento, seguridad y scripting.",
      "Training in collaborative robotics: hardware, PolyScope, basic and advanced commands, assistants, communication, maintenance, safety and scripting.",
      "Weiterbildung in kollaborativer Robotik: Hardware, PolyScope, Grund- und erweiterte Befehle, Assistenten, Kommunikation, Wartung, Sicherheit und Scripting."
    ],
    "aliases": [
      "collaborative robotics",
      "collaborative robots",
      "cobots",
      "robotica colaborativa",
      "kollaborative robotik",
      "kollaborative roboter",
      "polyscope",
      "universal robots"
    ]
  },
  {
    "id": "biomass-matrices",
    "template": "bmp",
    "topic": "biomass",
    "routes": [
      "environment",
      "analytical"
    ],
    "names": [
      "Matrices de biomasa y residuos",
      "Biomass and waste matrices",
      "Biomasse- und Abfallmatrices"
    ],
    "details": [
      "Trabajo durante las prácticas con biocarbón, bioaceites, grasas, melazas, digestatos, glicerina, algas marinas y residuos agrícolas e industriales, descrito en la referencia de Celignis.",
      "Placement work with biochar, bio-oils, fats, molasses, digestates, glycerol, seaweed and agricultural and industrial wastes, as described in the Celignis reference.",
      "Arbeit im Praktikum mit Pflanzenkohle, Bioölen, Fetten, Melasse, Gärresten, Glycerin, Meeresalgen sowie landwirtschaftlichen und industriellen Abfällen laut Celignis-Referenz."
    ],
    "aliases": [
      "biochar analysis",
      "bio-oil analysis",
      "digestate analysis",
      "biomass sample preparation",
      "waste biomass analysis",
      "analisis de biocarbon",
      "analisis de digestatos",
      "analisis de bioaceites",
      "pflanzenkohle analytik",
      "garrestanalytik",
      "biomasseproben"
    ]
  },
  {
    "id": "laboratory-handover-training",
    "template": "instrumentation",
    "topic": "quality",
    "routes": [
      "quality",
      "analytical"
    ],
    "inventory": [
      "school",
      "environment"
    ],
    "names": [
      "Formación de nuevos practicantes",
      "Training incoming laboratory interns",
      "Einarbeitung neuer Laborpraktikanten"
    ],
    "details": [
      "Formación de practicantes de relevo en las tareas del laboratorio durante la estancia en Celignis.",
      "Training incoming replacement interns in laboratory tasks during the Celignis placement.",
      "Einarbeitung nachfolgender Praktikanten in Laboraufgaben während des Celignis-Praktikums."
    ],
    "aliases": [
      "training incoming interns",
      "training laboratory interns",
      "training new interns",
      "formacion de los nuevos practicantes",
      "formacion de practicantes de relevo",
      "einarbeitung nachfolgender praktikanten",
      "einarbeitung neuer praktikanten"
    ]
  },
  {
    "id": "murine-primary-cell-studies",
    "template": "animal-samples",
    "topic": "molecular",
    "routes": [
      "research"
    ],
    "names": [
      "Estudios con células primarias murinas",
      "Studies with primary mouse cells",
      "Untersuchungen mit primären Mauszellen"
    ],
    "details": [
      "Participación en el entorno de estudios con células primarias de ratón documentado en el informe FCT de La Princesa.",
      "Participation in the primary mouse cell research setting documented in the La Princesa placement report.",
      "Mitarbeit im Forschungsumfeld mit primären Mauszellen laut Praktikumsbericht von La Princesa."
    ],
    "scope": "related",
    "aliases": [
      "primary mouse cells",
      "murine primary cells",
      "primary murine cells",
      "celulas primarias de raton",
      "celulas primarias murinas",
      "primare mauszellen",
      "murine primarzellen"
    ]
  },
  {
    "id": "inflammation-autoimmunity-research",
    "template": "animal-samples",
    "topic": "molecular",
    "routes": [
      "research"
    ],
    "names": [
      "Investigación de inflamación y autoinmunidad",
      "Inflammation and autoimmunity research",
      "Entzündungs- und Autoimmunitätsforschung"
    ],
    "details": [
      "Contexto de investigación de las prácticas: mecanismos celulares, moleculares y fisiopatológicos de enfermedades inflamatorias y autoinmunes, Servicio de Inmunología de La Princesa.",
      "Placement research context: cellular, molecular and pathophysiological mechanisms of inflammatory and autoimmune diseases, La Princesa Immunology Service.",
      "Forschungskontext des Praktikums: zelluläre, molekulare und pathophysiologische Mechanismen entzündlicher und autoimmuner Erkrankungen, Immunologie La Princesa."
    ],
    "scope": "related",
    "aliases": [
      "inflammatory disease research",
      "autoimmune disease research",
      "research on inflammation",
      "investigacion de enfermedades inflamatorias",
      "investigacion de enfermedades autoinmunes",
      "entzundungsforschung",
      "autoimmunforschung"
    ]
  },
  {
    "id": "scientific-protocols-databases",
    "template": "research-lab-organisation",
    "topic": "quality",
    "routes": [
      "research"
    ],
    "names": [
      "Protocolos y bases de datos científicas",
      "Scientific protocols and databases",
      "Wissenschaftliche Protokolle und Datenbanken"
    ],
    "details": [
      "Familiarización con el diseño de protocolos y bases de datos científicas durante las prácticas de La Princesa.",
      "Familiarisation with protocol design and scientific databases during the La Princesa placement.",
      "Einarbeitung in die Protokollgestaltung und wissenschaftliche Datenbanken während des Praktikums in La Princesa."
    ],
    "scope": "related",
    "aliases": [
      "scientific databases",
      "bases de datos cientificas",
      "wissenschaftliche datenbanken",
      "scientific protocol design",
      "diseno de protocolos cientificos",
      "wissenschaftliche protokollgestaltung"
    ]
  },
  {
    "id": "scientific-web-communication",
    "template": "scientific-literature",
    "topic": "quality",
    "routes": [
      "research"
    ],
    "names": [
      "Comunicación científica digital",
      "Digital scientific communication",
      "Digitale Wissenschaftskommunikation"
    ],
    "details": [
      "Desarrollo de una web científica bilingüe para el grupo de investigación de La Princesa, descrito en el CV del portafolio.",
      "Development of a bilingual scientific website for the La Princesa research group, described in the portfolio CV.",
      "Entwicklung einer zweisprachigen wissenschaftlichen Website für die Forschungsgruppe in La Princesa laut Portfolio-Lebenslauf."
    ],
    "scope": "related",
    "source": "La Princesa",
    "aliases": [
      "scientific website",
      "research group website",
      "bilingual scientific website",
      "web cientifica bilingue",
      "web de grupo de investigacion",
      "wissenschaftliche website",
      "website einer forschungsgruppe"
    ]
  }
];
const langs=['es','en','de'];
const dataPath='data/market/common-evidence.json';
const read=p=>readFileSync(p,'utf8');
const write=(p,s)=>writeFileSync(p,s);
const data=JSON.parse(read(dataPath));
const originalIds=data.skills.map(s=>s.id);
const existing=new Map(data.skills.map(s=>[s.id,s]));
assert(specs.every(s=>existing.has(s.template)));
let added=0;
for(const spec of specs){
 if(existing.has(spec.id))continue;
 const old=existing.get(spec.template);
 const item=JSON.parse(JSON.stringify(old));
 item.id=spec.id;item.topic=spec.topic;delete item.expanded;
 if(spec.source){
  item.source=spec.source;
  item.area='research';item.link='workbench/#entry-laprincesa';
 }
 item.aliases=spec.aliases;
 for(const [i,l] of langs.entries()){
  item.locales[l]={...item.locales[l],name:spec.names[i],detail:spec.details[i],order:Math.max(...data.skills.map(s=>s.locales[l].order))+1};
  if(spec.source){
   const ref=existing.get('research-lab-organisation').locales[l];
   item.locales[l]={...item.locales[l],area:ref.area,context:ref.context,link:ref.link,level:ref.level};
  }
 }
 item.review={...item.review,reviewed:'2026-12-02',basis:spec.template==='automation-robotics-training'?['Diploma y programa originales MasterD, enero 2020; módulo correspondiente']:spec.id==='scientific-web-communication'?['CV del portafolio, descripción de experiencia en La Princesa']:spec.id==='murine-primary-cell-studies'||spec.id==='inflammation-autoimmunity-research'?['Informe original FCT La Princesa, área de investigación']:spec.id==='scientific-protocols-databases'?['Carta de recomendación original La Princesa, julio 2025']:['Carta de recomendación original Celignis, abril 2025']};
 if(spec.scope)item.review.matchScope=spec.scope;
 if(spec.id==='scientific-web-communication'){item.review.scope='Prácticas de laboratorio';item.review.verification='portfolio-described';}
 data.skills.push(item);existing.set(item.id,item);added++;
}
for(const spec of specs)for(const route of spec.routes){const a=data.routes[route].skills;if(!a.includes(spec.id))a.push(spec.id);}
const appendAliases=(id,terms)=>{const s=existing.get(id);s.aliases=[...new Set([...(s.aliases||[]),...terms])];};
appendAliases('animal-procedures',['bienestar animal','animal welfare','tierwohl','3Rs','procedimientos minimamente invasivos','minimally invasive procedures','minimalinvasive verfahren','principios de cirugia','surgical principles','chirurgische grundlagen']);
appendAliases('research-lab-organisation',['laboratory protocol design','diseno de protocolos de laboratorio','wissenschaftliche protokolle']);
assert(originalIds.every(id=>existing.has(id)));
assert.equal(new Set(data.skills.map(s=>s.id)).size,data.skills.length);
for(const s of data.skills)for(const l of langs)assert(s.locales[l].name&&s.locales[l].detail&&Number.isFinite(s.locales[l].order));
write(dataPath,JSON.stringify(data,null,2)+'\n');
const corePath='assets/js/cv-builder-core.mjs';
let core=read(corePath);
const start=core.indexOf('const editorial=')+'const editorial='.length;
const end=core.indexOf(';\nexport function presetCVIds',start);
assert(start>='const editorial='.length&&end>start,'editorial boundaries');
const editorial=JSON.parse(core.slice(start,end));
const blocks=editorial.blocks;
const additions={
 samples:[' Estudios con células primarias murinas.',' Studies with primary mouse cells.',' Untersuchungen mit primären Mauszellen.'],
 organisation:[' Web científica bilingüe para el grupo.',' Bilingual scientific website for the group.',' Zweisprachige wissenschaftliche Website für die Gruppe.'],
 biomass:[' Matrices: biocarbón, digestatos y residuos.',' Matrices: biochar, digestates and waste.',' Matrices: Pflanzenkohle, Gärreste und Abfälle.']
};
for(const [key,arr] of Object.entries(additions))for(let i=0;i<3;i++)if(!blocks[key][i].includes(arr[i].trim()))blocks[key][i]+=arr[i];
blocks.automation=['Formación complementaria en PLC Siemens, redes industriales, SCADA/HMI y robótica colaborativa PolyScope.','Additional training in Siemens PLCs, industrial networks, SCADA/HMI and PolyScope collaborative robotics.','Weiterbildung in Siemens SPS, Industrienetzen, SCADA/HMI und kollaborativer Robotik mit PolyScope.'];
for(const route of ['quality','school'])if(!editorial.layouts[route][2].includes('automation'))editorial.layouts[route][2].push('automation');
core=core.slice(0,start)+JSON.stringify(editorial,null,1)+core.slice(end);
const ep=core.indexOf('const presetExtra=')+'const presetExtra='.length;
const ee=core.indexOf(';\nexport function presetInventoryIds',ep);
assert(ep>='const presetExtra='.length&&ee>ep);
const extra=JSON.parse(core.slice(ep,ee));
for(const spec of specs)for(const route of [...spec.routes,...(spec.inventory||[])])extra[route]=[...new Set([...(extra[route]||'').split(' ').filter(Boolean),spec.id])].join(' ');
core=core.slice(0,ep)+JSON.stringify(extra)+core.slice(ee);
write(corePath,core);
const fitPath='assets/js/cv-fit.mjs';
let fit=read(fitPath);
const marker=" const levels=new Map(data.skills.map(s=>[s.id,s.locales.es.level]));";
if(!fit.includes(" const contextualEvidence=new Set(")){
 assert(fit.includes(marker));
 fit=fit.replace(marker,marker+"\n const contextualEvidence=new Set(data.skills.filter(s=>s.review?.matchScope==='related').map(s=>s.id));");
 fit=fit.replace("levels.get(hit.id)==='Prácticas de laboratorio'?'direct':'partial'","levels.get(hit.id)==='Prácticas de laboratorio'&&!contextualEvidence.has(hit.id)?'direct':'partial'");
 fit=fit.replace("catalogue.get(h.id)?.locales.es.level==='Prácticas de laboratorio'?'practice':'training'","catalogue.get(h.id)?.locales.es.level==='Prácticas de laboratorio'&&catalogue.get(h.id)?.review?.matchScope!=='related'?'practice':'training'");
}
write(fitPath,fit);
const testPath='tools/test_cv_fit_catalogue.mjs';
let tests=read(testPath);
const tag='// December original-document expansion regressions';
if(!tests.includes(tag))tests+='\n'+tag+'\n'+
'const documentExpansion='+JSON.stringify(specs.map(s=>({id:s.id,names:s.names,aliases:s.aliases,partial:s.template==='automation-robotics-training'||s.scope==='related'})))+';\n'+
'for(const c of documentExpansion){const row=data.skills.find(s=>s.id===c.id);if(!row)throw Error("Missing documented skill "+c.id);for(const [i,lang] of ["es","en","de"].entries()){const offer=({es:"Requisitos obligatorios",en:"Required qualifications",de:"Zwingende Voraussetzungen"})[lang]+":\\n"+c.names[i];const r=analyse(data,offer),f=assessment(data,r,offer);if(!r.matches.some(h=>h.id===c.id&&h.priority==="required"))throw Error("Missing localized match "+lang+"/"+c.id);if(c.partial&&f.direct.some(h=>h.id===c.id))throw Error("Scope promoted "+c.id);}}\n'+
'for(const [offer,id] of [["Required qualifications:\\nPLC programming","plc-training"],["Desirable:\\nPROFIBUS","industrial-communications-training"],["Ihre Aufgaben:\\nSCADA und HMI","scada-hmi-training"],["Funciones:\\nPolyScope","collaborative-robotics-training"],["Responsibilities:\\nBiochar analysis","biomass-matrices"],["Responsibilities:\\nTraining incoming interns","laboratory-handover-training"],["Responsibilities:\\nPrimary mouse cells","murine-primary-cell-studies"],["Responsibilities:\\nAutoimmune disease research","inflammation-autoimmunity-research"]]){if(!analyse(data,offer).matches.some(h=>h.id===id))throw Error("Missing alias "+id);}\n'+
'if(!analyse(data,"Required qualifications:\\nAnimal experimentation licence").gaps.some(g=>g.id==="animal-authorisation"))throw Error("Course must not imply licence");\n'+
'console.log("Original-document expansion: "+documentExpansion.length+" skills; localized and alias regressions passed");\n';
write(testPath,tests);
console.log('Added '+added+' documented skills; total '+data.skills.length);


// Candidate-confirmed completed academic practicals, December 2026
// The original worksheets specify the tasks; the candidate confirms execution.
// Filled-in sheets were retained by instructors. Preserve the academic level and
// distinguish candidate confirmation from independently inspected results.
const confirmedPracticals = {
 'culture-media-preparation': {
  basis:['Guion original TBMB P4, apartados 3.1–3.4: medios deshidratados, autoclave, placas, tubos inclinados y medios líquidos.','Ejecución de la práctica confirmada por el titular; cuadernos entregados al profesorado.'],
  aliases:['agar slants','agar slant','tubos inclinados','Schrägagar','liquid culture media','medios liquidos','Flüssigmedien']
 },
 'microbial-environmental-sampling': {
  basis:['Guion original TBMB P5, apartados 4.1–4.3: sedimentación, placas RODAC, hisopos, incubación y recuentos.','Ejecución de la práctica confirmada por el titular; informes cumplimentados entregados al profesorado.'],
  aliases:['RODAC','settle plates','placas de sedimentacion','Sedimentationsplatten','contact plates','Abklatschplatten','surface swabbing','muestreo de superficies','Oberflächenproben']
 },
 'soil-microbiology': {
  basis:['Guion original TBMB P6, apartados 4–5: diluciones seriadas, siembra en superficie, aislamiento, recuento UFC/g y tinción de Gram.','Ejecución de la práctica confirmada por el titular; informes cumplimentados entregados al profesorado.'],
  aliases:['soil microbiology','microbiologia de suelos','Bodenmikrobiologie','soil microbial enumeration','recuento microbiologico de suelo','Keimzahlbestimmung im Boden','soil microbial isolation']
 }
};
for (const [id, evidence] of Object.entries(confirmedPracticals)) {
 const skill=existing.get(id);
 assert(skill && skill.locales.es.level==='Práctica académica');
 skill.review={...skill.review,basis:evidence.basis,scope:'Práctica académica',verification:'academic-protocol-plus-confirmed-scope',reviewed:'2026-12-03'};
 appendAliases(id,evidence.aliases);
}
write(dataPath,JSON.stringify(data,null,2)+'\n');
// Both formerly excluded skills must be included in relevant specialist CVs.
for(const [route,ids] of Object.entries({pharma:['microbial-environmental-sampling'],environment:['soil-microbiology','microbial-environmental-sampling'],food:['microbial-environmental-sampling'],quality:['microbial-environmental-sampling']})){
 extra[route]=[...new Set([...(extra[route]||'').split(' ').filter(Boolean),...ids])].join(' ');
}
const extraStart=core.indexOf('const presetExtra=')+'const presetExtra='.length;
const extraEnd=core.indexOf(';\nexport function presetInventoryIds',extraStart);
assert(extraStart>='const presetExtra='.length&&extraEnd>extraStart);
core=core.slice(0,extraStart)+JSON.stringify(extra)+core.slice(extraEnd);
write(corePath,core);
const builderTestPath='tools/test_cv_builder.mjs';
let builderTests=read(builderTestPath);
const oldGuard="assert(!env.variant.academic.join(' ').includes('RODAC'),'Pending source details stay outside the recruitment CV')";
const newGuard="assert(env.variant.academic.join(' ').includes('RODAC'),'Confirmed academic practical details must appear in the recruitment CV')";
assert(builderTests.includes(oldGuard)||builderTests.includes(newGuard));
builderTests=builderTests.replace(oldGuard,newGuard);
write(builderTestPath,builderTests);
const confirmedTestTag='// Candidate-confirmed academic practical regressions';
if(!tests.includes(confirmedTestTag)){
 tests+='\n'+confirmedTestTag+'\n'+
 'for(const [id,route] of [["culture-media-preparation","pharma"],["microbial-environmental-sampling","pharma"],["soil-microbiology","environment"]]){const skill=data.skills.find(s=>s.id===id);if(skill?.review?.verification!=="academic-protocol-plus-confirmed-scope"||skill.locales.es.level!=="Práctica académica")throw Error("Confirmed academic provenance missing: "+id);if(!presetInventoryIds(data,route).includes(id))throw Error("Confirmed academic skill omitted: "+id);for(const lang of ["es","en","de"]){const offer=({es:"Requisitos obligatorios",en:"Required qualifications",de:"Zwingende Voraussetzungen"})[lang]+":\\n"+skill.locales[lang].name;const result=analyse(data,offer),fit=assessment(data,result,offer);if(!result.matches.some(h=>h.id===id)||!fit.partial.some(h=>h.id===id)||fit.direct.some(h=>h.id===id))throw Error("Incorrect academic match scope: "+lang+"/"+id);}}\n'+
 'console.log("Confirmed P4/P5/P6 provenance, specialist inventories and multilingual scope verified");\n';
 write(testPath,tests);
}
console.log('Confirmed academic practicals P4/P5/P6: evidence and CV eligibility updated');
