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


// Extended academic and course-document audit, December 2026
const auditEntries=[
  [
    "flow-cytometry-theory",
    "immunodiagnostics",
    [
      "clinical",
      "research"
    ],
    "Inmunología, resumen temas 5–6; Hematología, temas 1–2; formación reglada FPGS",
    [
      "Citometría de flujo e inmunofenotipado (formación)",
      "Flow cytometry and immunophenotyping (coursework)",
      "Durchflusszytometrie und Immunphänotypisierung (Ausbildung)"
    ],
    [
      "Fundamentos de citometría de flujo: dispersión FSC/SSC, fluorocromos, análisis de poblaciones, selección de subpoblaciones (gating) y principios de separación celular FACS.",
      "Coursework in flow cytometry: FSC/SSC scatter, fluorochromes, population analysis, gating and FACS cell-sorting principles.",
      "Ausbildung zu Durchflusszytometrie: FSC/SSC-Streulicht, Fluorochrome, Populationsanalyse, Gating und Grundlagen der FACS-Zellsortierung."
    ],
    [
      "flow cytometry",
      "citometria de flujo",
      "durchflusszytometrie",
      "FACS",
      "immunophenotyping",
      "inmunofenotipado",
      "immunphänotypisierung",
      "flow cytometry gating"
    ]
  ],
  [
    "antigen-antibody-assays-theory",
    "immunodiagnostics",
    [
      "clinical",
      "research"
    ],
    "Inmunología, resumen temas 1–2; formación reglada FPGS",
    [
      "Reacciones antígeno-anticuerpo (formación)",
      "Antigen–antibody assays (coursework)",
      "Antigen-Antikörper-Reaktionen (Ausbildung)"
    ],
    [
      "Fundamentos de aglutinación directa e indirecta, hemaglutinación, titulación de anticuerpos y métodos de precipitación e inmunodifusión.",
      "Principles of direct and indirect agglutination, haemagglutination, antibody titration, precipitation and immunodiffusion methods.",
      "Grundlagen der direkten und indirekten Agglutination, Hämagglutination, Antikörpertitration, Präzipitation und Immundiffusion."
    ],
    [
      "antigen antibody assays",
      "aglutinacion directa",
      "direct agglutination",
      "hemagglutination",
      "haemagglutination",
      "hemaglutinacion",
      "hämagglutination",
      "inmunodifusion",
      "immunodiffusion",
      "immundiffusion",
      "antibody titration"
    ]
  ],
  [
    "immune-function-assays-theory",
    "immunodiagnostics",
    [
      "clinical",
      "research"
    ],
    "Inmunología, resumen temas 5–6; formación reglada FPGS",
    [
      "Evaluación funcional del sistema inmunitario (formación)",
      "Immune function assays (coursework)",
      "Immunfunktionstests (Ausbildung)"
    ],
    [
      "Fundamentos de estudios de inmunidad celular y humoral, separación de linfocitos por gradiente de densidad, proliferación, fagocitosis y función del complemento.",
      "Principles of cellular and humoral immune function testing, density-gradient lymphocyte separation, proliferation, phagocytosis and complement function.",
      "Grundlagen zellulärer und humoraler Immunfunktionstests, Dichtegradiententrennung von Lymphozyten, Proliferation, Phagozytose und Komplementfunktion."
    ],
    [
      "immune function assays",
      "immune function testing",
      "estudios de inmunidad celular",
      "inmunidad humoral",
      "immunfunktionstests",
      "complement function",
      "funcion del complemento",
      "lymphocyte proliferation assay"
    ]
  ],
  [
    "clinical-optical-methods-theory",
    "biochemistry",
    [
      "clinical",
      "analytical"
    ],
    "Bioquímica, resumen temas 1–2; formación reglada FPGS",
    [
      "Métodos ópticos de bioquímica clínica (formación)",
      "Optical methods in clinical chemistry (coursework)",
      "Optische Methoden der klinischen Chemie (Ausbildung)"
    ],
    [
      "Fundamentos de fluorimetría, quimioluminiscencia, nefelometría, turbidimetría y fotometría de llama en el contexto de la bioquímica clínica.",
      "Principles of fluorimetry, chemiluminescence, nephelometry, turbidimetry and flame photometry in clinical chemistry.",
      "Grundlagen von Fluorimetrie, Chemilumineszenz, Nephelometrie, Turbidimetrie und Flammenphotometrie in der klinischen Chemie."
    ],
    [
      "fluorimetry",
      "fluorimetria",
      "fluorimetrie",
      "chemiluminescence",
      "quimioluminiscencia",
      "chemilumineszenz",
      "nephelometry",
      "nefelometria",
      "nephelometrie",
      "flame photometry",
      "fotometria de llama",
      "flammenphotometrie"
    ]
  ],
  [
    "clinical-electrolytes-blood-gas-theory",
    "biochemistry",
    [
      "clinical"
    ],
    "Bioquímica, resumen temas 7–8; formación reglada FPGS",
    [
      "Electrolitos y gasometría (formación)",
      "Electrolytes and blood gas analysis (coursework)",
      "Elektrolyt- und Blutgasanalytik (Ausbildung)"
    ],
    [
      "Fundamentos de determinación de electrolitos mediante electrodos selectivos de iones (ISE), equilibrio ácido-base, pH, pCO2 y pO2.",
      "Principles of electrolyte measurement using ion-selective electrodes (ISE), acid–base balance, pH, pCO2 and pO2.",
      "Grundlagen der Elektrolytbestimmung mit ionenselektiven Elektroden (ISE), Säure-Basen-Haushalt, pH, pCO2 und pO2."
    ],
    [
      "blood gas analysis",
      "gasometria",
      "blutgasanalytik",
      "ion selective electrodes",
      "electrodos selectivos de iones",
      "ionenselektive elektroden"
    ]
  ],
  [
    "clinical-enzymology-theory",
    "biochemistry",
    [
      "clinical"
    ],
    "Bioquímica, resumen temas 3–4; formación reglada FPGS",
    [
      "Enzimología clínica (formación)",
      "Clinical enzymology (coursework)",
      "Klinische Enzymologie (Ausbildung)"
    ],
    [
      "Fundamentos de actividad enzimática y de la utilidad analítica de enzimas y metabolitos en bioquímica clínica.",
      "Principles of enzyme activity and the analytical use of enzymes and metabolites in clinical chemistry.",
      "Grundlagen der Enzymaktivität und der analytischen Bedeutung von Enzymen und Metaboliten in der klinischen Chemie."
    ],
    [
      "clinical enzymology",
      "enzimologia clinica",
      "klinische enzymologie",
      "enzyme activity assays",
      "actividad enzimatica",
      "enzymaktivität"
    ]
  ],
  [
    "potentiometric-titration",
    "conductimetry",
    [
      "analytical",
      "food",
      "quality"
    ],
    "Informe personal de valoración potenciométrica, práctica 10: ácido fosfórico en bebida de cola",
    [
      "Valoración potenciométrica",
      "Potentiometric titration",
      "Potentiometrische Titration"
    ],
    [
      "Determinación académica de ácido fosfórico mediante valoración con pH-metro, curvas de pH y análisis de puntos de equivalencia.",
      "Academic determination of phosphoric acid using pH-meter titration, pH curves and equivalence-point analysis.",
      "Ausbildungspraktische Phosphorsäurebestimmung mittels pH-Meter-Titration, pH-Kurven und Äquivalenzpunktauswertung."
    ],
    [
      "potentiometric titration",
      "valoracion potenciometrica",
      "potentiometrische titration",
      "phosphoric acid determination",
      "determinacion de acido fosforico"
    ]
  ],
  [
    "nitrate-uvvis",
    "uv-vis-spectrophotometry",
    [
      "analytical",
      "environment"
    ],
    "Informe personal práctica 12, determinación espectrofotométrica de nitratos, patrones y absorbancias",
    [
      "Determinación de nitratos por UV-Vis",
      "UV-Vis nitrate determination",
      "UV-Vis-Nitratbestimmung"
    ],
    [
      "Preparación de patrones y muestras, medición espectrofotométrica UV de nitratos, recta de calibración y corrección por dilución.",
      "Preparation of standards and samples, UV spectrophotometric nitrate measurement, calibration curves and dilution correction.",
      "Herstellung von Standards und Proben, UV-spektrofotometrische Nitratmessung, Kalibriergerade und Verdünnungskorrektur."
    ],
    [
      "nitrate determination",
      "nitrate analysis",
      "determinacion de nitratos",
      "analisis de nitratos",
      "nitratbestimmung",
      "nitratanalyse"
    ]
  ],
  [
    "research-proposal-design",
    "scientific-literature",
    [
      "research"
    ],
    "Quitosano_AETEL 2025 v3; confirmación del titular de que fue una propuesta académica no ejecutada",
    [
      "Formulación de propuestas científicas",
      "Scientific proposal development",
      "Entwicklung wissenschaftlicher Projektvorschläge"
    ],
    [
      "Formulación de una propuesta conceptual académica sobre quitosano y microplásticos: hipótesis, selección de métodos de caracterización y planteamiento de ensayos de adsorción y biocompatibilidad.",
      "Academic conceptual proposal on chitosan and microplastics: hypothesis framing, selection of characterization methods and planning of adsorption and biocompatibility studies.",
      "Akademischer Konzeptvorschlag zu Chitosan und Mikroplastik: Hypothesenformulierung, Auswahl von Charakterisierungsmethoden und Planung von Adsorptions- und Biokompatibilitätsstudien."
    ],
    [
      "scientific proposal development",
      "conceptual research proposal",
      "propuesta cientifica conceptual",
      "formulacion de propuestas cientificas",
      "wissenschaftlicher projektvorschlag",
      "hypothesis framing"
    ]
  ],
  [
    "animal-welfare-ethics-training",
    "animal-procedures",
    [
      "research"
    ],
    "Dynamimed, diploma A+B+C; temas 1, 2 y 5: legislación, ética, 3R y reconocimiento del dolor",
    [
      "Bienestar animal, ética y 3R",
      "Animal welfare, ethics and the 3Rs",
      "Tierwohl, Ethik und 3R"
    ],
    [
      "Formación en marco normativo de experimentación animal, principios de reemplazo, reducción y refinamiento, reconocimiento del dolor, sufrimiento y angustia.",
      "Coursework in animal research legislation, replacement, reduction and refinement, and recognition of pain, suffering and distress.",
      "Schulung zu Rechtsgrundlagen der Versuchstierkunde, Replacement, Reduction und Refinement sowie Erkennen von Schmerz, Leiden und Angst."
    ],
    [
      "animal research ethics",
      "animal welfare",
      "bienestar animal",
      "tierwohl",
      "3Rs",
      "3R principles",
      "recognition of animal pain"
    ]
  ],
  [
    "animal-husbandry-identification-training",
    "animal-procedures",
    [
      "research"
    ],
    "Dynamimed, diploma A+B+C; temas 3 y 4: biología y métodos de marcaje e identificación",
    [
      "Cuidado e identificación de animales de laboratorio",
      "Laboratory animal care and identification",
      "Versuchstierpflege und Tieridentifikation"
    ],
    [
      "Formación en biología de especies de laboratorio, comportamiento, cuidados, alojamiento, manejo y principios de identificación y marcaje.",
      "Coursework in laboratory animal biology, behaviour, care, housing, handling and identification principles.",
      "Schulung zu Biologie, Verhalten, Pflege, Haltung, Handling und Kennzeichnungsgrundlagen von Versuchstieren."
    ],
    [
      "laboratory animal care",
      "animal husbandry",
      "animal identification",
      "cuidado de animales de laboratorio",
      "identificacion de animales de laboratorio",
      "versuchstierpflege",
      "tierkennzeichnung"
    ]
  ],
  [
    "animal-dosing-sampling-training",
    "animal-procedures",
    [
      "research"
    ],
    "Dynamimed, diploma A+B+C; tema 7: administración de sustancias y obtención de muestras",
    [
      "Administración de sustancias y muestreo animal (formación)",
      "Animal dosing and sampling (coursework)",
      "Applikation und Probenentnahme bei Versuchstieren (Ausbildung)"
    ],
    [
      "Formación en principios de inmovilización, administración de sustancias y obtención de muestras apropiadas a cada especie en procedimientos menores.",
      "Coursework in restraint principles, administration of substances and species-appropriate sampling in minor procedures.",
      "Schulung zu Fixierungsgrundlagen, Substanzapplikation und artspezifischer Probenentnahme bei kleineren Eingriffen."
    ],
    [
      "animal dosing",
      "animal sampling procedures",
      "administracion de sustancias en animales",
      "muestreo animal",
      "substanzenapplikation",
      "probenentnahme bei versuchstieren"
    ]
  ],
  [
    "animal-euthanasia-training",
    "animal-procedures",
    [
      "research"
    ],
    "Dynamimed, diploma A+B+C; tema 6: eutanasia y métodos humanitarios de sacrificio",
    [
      "Métodos humanitarios de eutanasia (formación)",
      "Humane euthanasia methods (coursework)",
      "Humane Euthanasiemethoden (Ausbildung)"
    ],
    [
      "Formación en principios de eutanasia, selección de métodos según especie y consideración de su repercusión sobre el bienestar y los resultados científicos.",
      "Coursework in euthanasia principles, species-appropriate method selection and effects on welfare and scientific outcomes.",
      "Schulung zu Euthanasiegrundlagen, artspezifischer Methodenauswahl und Auswirkungen auf Tierwohl und wissenschaftliche Ergebnisse."
    ],
    [
      "humane euthanasia",
      "animal euthanasia",
      "eutanasia animal",
      "metodos humanitarios de eutanasia",
      "euthanasie von versuchstieren"
    ]
  ],
  [
    "animal-anaesthesia-training",
    "animal-procedures",
    [
      "research"
    ],
    "Dynamimed, diploma A+B+C; temas 8 y 9: anestesia menor y avanzada",
    [
      "Anestesia y analgesia animal (formación)",
      "Animal anaesthesia and analgesia (coursework)",
      "Anästhesie und Analgesie bei Versuchstieren (Ausbildung)"
    ],
    [
      "Formación en sedación, anestesia local y general, analgesia, evaluación preanestésica y monitorización durante procedimientos menores o prolongados.",
      "Coursework in sedation, local and general anaesthesia, analgesia, pre-anaesthetic assessment and monitoring during minor or prolonged procedures.",
      "Schulung zu Sedierung, Lokal- und Allgemeinanästhesie, Analgesie, präanästhetischer Beurteilung und Überwachung bei kurzen oder längeren Eingriffen."
    ],
    [
      "animal anaesthesia",
      "animal anesthesia",
      "anestesia animal",
      "animal analgesia",
      "anästhesie bei versuchstieren",
      "analgesia animal"
    ]
  ],
  [
    "animal-surgical-principles-training",
    "animal-procedures",
    [
      "research"
    ],
    "Dynamimed, diploma A+B+C; tema 10: principios de cirugía",
    [
      "Principios de cirugía experimental (formación)",
      "Experimental surgery principles (coursework)",
      "Grundlagen experimenteller Chirurgie (Ausbildung)"
    ],
    [
      "Formación en preparación preoperatoria, técnica aséptica, instrumental, principios de intervención, complicaciones, cuidados posoperatorios y monitorización.",
      "Coursework in preoperative preparation, aseptic technique, instruments, surgical principles, complications, postoperative care and monitoring.",
      "Schulung zu präoperativer Vorbereitung, aseptischer Technik, Instrumenten, Operationsgrundlagen, Komplikationen, Nachsorge und Überwachung."
    ],
    [
      "experimental surgery principles",
      "principios de cirugia experimental",
      "grundlagen experimenteller chirurgie",
      "postoperative animal care"
    ]
  ]
];
const auditDate='2026-12-03';
const updatedRoutes=new Map();
for(const [id,template,routes,basis,names,details,terms] of auditEntries){
 const previous=existing.get(template);assert(previous,'Missing source template '+template);
 if(!existing.has(id)){
  const item=JSON.parse(JSON.stringify(previous));
  item.id=id;delete item.expanded;
  item.aliases=terms;
  const animal=template==='animal-procedures';
  for(const [i,l] of langs.entries()){
   item.locales[l]={...item.locales[l],name:names[i],detail:details[i],order:Math.max(...data.skills.map(s=>s.locales[l].order))+1};
   if(animal)item.locales[l].level=existing.get('automation-robotics-training').locales[l].level;
   if(id==='research-proposal-design'){
    item.locales[l].context=({es:'Propuesta académica · CEAC FP Oficial',en:'Academic proposal · CEAC FP Oficial',de:'Akademischer Projektvorschlag · CEAC FP Oficial'})[l];
   }
  }
  item.review={basis:[basis],scope:item.locales.es.level,reviewed:auditDate,verification:animal?'course-certificate':previous.review.verification};
  if(id==='research-proposal-design'){item.review.verification='academic-protocol-plus-confirmed-scope';item.review.matchScope='related';}
  data.skills.push(item);existing.set(id,item);
 }
 for(const route of routes){
  assert(data.routes[route],'Unknown route '+route);
  if(!data.routes[route].skills.includes(id))data.routes[route].skills.push(id);
  if(!updatedRoutes.has(route))updatedRoutes.set(route,[]);
  updatedRoutes.get(route).push(id);
 }
}
const updateSkill=(id,details,basis,terms=[],verification)=>{
 const s=existing.get(id);assert(s);
 if(details)for(const [i,l] of langs.entries())s.locales[l].detail=details[i];
 s.review={...s.review,basis:[...new Set([...(s.review.basis||[]),basis])],reviewed:auditDate,...(verification?{verification}:{})};
 appendAliases(id,terms);
};
updateSkill('food-microbiology',[
 'Práctica de microbiología alimentaria: homogeneización con Stomacher, diluciones seriadas, recuento en placa de aerobios mesófilos, enterobacterias, mohos y levaduras, y evaluación de resultados en grupo.',
 'Food microbiology practical: Stomacher homogenisation, serial dilutions, plate counts of mesophilic aerobes, enterobacteria, moulds and yeasts, and group evaluation of results.',
 'Lebensmittelmikrobiologische Übung: Stomacher-Homogenisierung, Verdünnungsreihen, Plattenzählung mesophiler Aerobier, Enterobakterien, Schimmelpilze und Hefen sowie gemeinsame Ergebnisauswertung.'
 ],'TBMB P9, versión de trabajo reabierta; realización de las prácticas académicas confirmada por el titular.',['Stomacher','mesophilic aerobic count','recuento de aerobios mesofilos','mould and yeast count','recuento de mohos y levaduras'],'academic-protocol-plus-confirmed-scope');
updateSkill('microbial-isolation-identification',[
 'Práctica académica grupal de resiembra por agotamiento, medios diferenciales, prueba de oxidasa, medio Kligler y lectura de pruebas bioquímicas con API 20 E.',
 'Group academic practical in streak subculture, differential media, oxidase testing, Kligler medium and interpretation of API 20 E biochemical tests.',
 'Ausbildungsübung in der Gruppe zu Vereinzelungsausstrich, Differenzialmedien, Oxidasetest, Kligler-Medium und Auswertung biochemischer API-20-E-Tests.'
 ],'TBMB P9, versión de trabajo reabierta; participación en las prácticas académicas confirmada por el titular.',['API20E','API 20E','oxidase test','prueba de oxidasa','oxidasetest','Kligler medium','medio Kligler'],'academic-protocol-plus-confirmed-scope');
updateSkill('conductimetry',[
 'Medición de conductividad y valoración conductimétrica; tratamiento de curvas experimentales en prácticas fisicoquímicas.',
 'Conductivity measurement and conductometric titration; evaluation of experimental curves in physicochemical practicals.',
 'Leitfähigkeitsmessung und konduktometrische Titration; Auswertung experimenteller Kurven in physikochemischen Übungen.'
 ],'Informes personales de conductimetría y valoración conductimétrica, reabiertos.',['conductometric titration','valoracion conductimetrica','konduktometrische titration']);
updateSkill('turbidity',[
 'Medición académica de turbidez con patrones NTU y evaluación de resultados; la determinación de nitratos por UV-Vis se recoge por separado.',
 'Academic turbidity measurement with NTU standards and results evaluation; UV-Vis nitrate determination is listed separately.',
 'Ausbildungspraktische Trübungsmessung mit NTU-Standards und Ergebnisauswertung; UV-Vis-Nitratbestimmung separat erfasst.'
 ],'Informe práctica turbidez y distinción documental frente al informe práctica 12 de nitratos.',['turbidimeter','turbidimetro','trübungsmessung','NTU']);
for(const [i,l] of langs.entries())existing.get('turbidity').locales[l].name=['Medición de turbidez','Turbidity measurement','Trübungsmessung'][i];
updateSkill('technical-documentation',[
 'Documentación operativa de análisis: guías de trabajo, fichas de datos, preparación de lotes, registro y etiquetado de muestras e instrucciones de resolución de incidencias.',
 'Operational analytical documentation: work guides, data sheets, batch preparation, sample registration and labelling, and troubleshooting instructions.',
 'Operative Analysendokumentation: Arbeitsleitfäden, Datenblätter, Chargenvorbereitung, Probenregistrierung und Kennzeichnung sowie Anweisungen zur Fehlerbehebung.'
 ],'Documentación Celignis reabierta: hojas térmicas, DQO y amonio; guías de análisis, inicio de lotes y resolución de incidencias de Thermal Excel.');
updateSkill('clinical-microbiology',[
 'Formación en microbiología clínica: cultivo, recuento, identificación microbiana, pruebas bioquímicas, fundamentos de sistemas automatizados y MALDI-TOF, sensibilidad antimicrobiana y seguridad biológica.',
 'Clinical microbiology coursework: culture, enumeration, microbial identification, biochemical tests, principles of automated systems and MALDI-TOF, antimicrobial susceptibility and biosafety.',
 'Ausbildung in klinischer Mikrobiologie: Kultur, Keimzahlbestimmung, Erregeridentifizierung, biochemische Tests, Grundlagen automatisierter Systeme und MALDI-TOF, Empfindlichkeitsprüfung und Biosicherheit.'
 ],'Microbiología, resúmenes temas 1–3, 3–4 y 5–7 reabiertos.');
updateSkill('academic-sops',null,'PNT estufa de secado y PNT micropipeta reabiertos; documentos de mantenimiento y registros académicos.');
updateSkill('electrophoresis',null,'Informe académico TGL P6, electroforesis en gel de agarosa, reabierto; realización de prácticas confirmada por el titular.');
updateSkill('reaction-yield',null,'Informes QA P10 (ley de Lavoisier) y P12 (rendimiento de reacción), reabiertos.');
updateSkill('animal-procedures',null,'Diez temas del curso Dynamimed reabiertos: legislación, ética, biología, identificación, dolor, eutanasia, administración, anestesia y principios de cirugía.');
assert(originalIds.every(id=>existing.has(id)));
assert.equal(new Set(data.skills.map(s=>s.id)).size,data.skills.length);
for(const [id,,routes] of auditEntries)for(const route of routes)assert(data.routes[route].skills.includes(id));
write(dataPath,JSON.stringify(data,null,2)+'\n');
for(const [route,ids] of updatedRoutes)extra[route]=[...new Set([...(extra[route]||'').split(' ').filter(Boolean),...ids])].join(' ');
const auditExtraStart=core.indexOf('const presetExtra=')+'const presetExtra='.length;
const auditExtraEnd=core.indexOf(';\nexport function presetInventoryIds',auditExtraStart);
assert(auditExtraEnd>auditExtraStart);
core=core.slice(0,auditExtraStart)+JSON.stringify(extra)+core.slice(auditExtraEnd);
write(corePath,core);
const auditTestsTag='// Extended academic and course-document audit regressions';
if(!tests.includes(auditTestsTag)){
 tests+='\n'+auditTestsTag+'\n'+
 'const auditedEntries='+JSON.stringify(auditEntries.map(([id,,routes])=>({id,routes})))+';\n'+
 'for(const {id,routes} of auditedEntries){const s=data.skills.find(s=>s.id===id);if(!s||s.locales.es.level==="Prácticas de laboratorio")throw Error("Invalid academic/course scope: "+id);for(const route of routes)if(!presetInventoryIds(data,route).includes(id))throw Error("Audit skill omitted: "+id);for(const lang of ["es","en","de"]){const heading=({es:"Requisitos obligatorios",en:"Required qualifications",de:"Zwingende Voraussetzungen"})[lang];const offer=heading+":\\n"+s.locales[lang].name;const result=analyse(data,offer),fit=assessment(data,result,offer);if(!result.matches.some(h=>h.id===id&&h.priority==="required"))throw Error("Missing audited skill: "+lang+"/"+id);if(!fit.partial.some(h=>h.id===id)||fit.direct.some(h=>h.id===id))throw Error("Overclaimed audit skill: "+lang+"/"+id);}}\n'+
 'for(const id of ["food-microbiology","microbial-isolation-identification"]){const s=data.skills.find(x=>x.id===id);if(s?.review?.verification!=="academic-protocol-plus-confirmed-scope"||s.locales.es.level!=="Práctica académica")throw Error("Confirmed group practical missing: "+id);}\n'+
 'if(!analyse(data,"Required qualifications:\\nMALDI-TOF experience").gaps.some(g=>g.id==="maldi-tof"))throw Error("MALDI-TOF curricular knowledge must not remove practical gap");\n'+
 'if(!analyse(data,"Required qualifications:\\nAnimal experimentation licence").gaps.some(g=>g.id==="animal-authorisation"))throw Error("Course must not imply animal authorisation");\n'+
 'console.log("Extended source audit: "+auditedEntries.length+" localized skills, scope and inventory regressions passed");\n';
 write(testPath,tests);
}
console.log('Extended source audit: '+auditEntries.length+' detailed entries; total '+data.skills.length);


 // Preserve the two-page reference layout, with an additional spacing-only
 // fallback for longer localized preset inventories. Never shrink glyphs,
 // discard skills, or lower the existing footer clearance guard.
 const enginePath='assets/js/cv-pdf-engine.mjs';
 let engineSource=read(enginePath);
 const enginePatches=[
 ["for(const mode of custom?[0,1,2]:[1])","for(const mode of custom?.preset?[0,1,2,3]:custom?[0,1,2]:[1])"],
 ["mode===2?11.2:12","mode>=2?11.2:12"],
 ["y=p(second,layout.certBodies[i],y,L+8,8.9)-5","y=p(second,layout.certBodies[i],y,L+8,8.9)-(mode===3?2:5)"],
 ['y=p(second,items.join(" · "),y,L+4,9)-4','y=p(second,items.join(" · "),y,L+4,9)-(mode===3?2:4)']
 ];
 for(const [before,after] of enginePatches){if(engineSource.includes(after))continue;assert(engineSource.includes(before),'PDF layout patch anchor missing');engineSource=engineSource.replace(before,after);}
 if(!engineSource.includes('y-=mode===3?3:7;')){
  const educationGap=/y-=7;(\s*}\s*y=heading\(second,layout\.cert,y\);)/;
  assert(educationGap.test(engineSource));engineSource=engineSource.replace(educationGap,'y-=mode===3?3:7;$1');
 }
 write(enginePath,engineSource);
