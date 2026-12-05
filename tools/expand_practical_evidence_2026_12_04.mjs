// Source-backed practical expansion. No private original documents are published.
import {readFileSync,writeFileSync} from 'node:fs';
const entries=[
  [
    "acceptance-sampling",
    "random-sampling",
    [
      "Muestreo de aceptación por atributos",
      "Acceptance sampling by attributes",
      "Annahmestichprobenprüfung nach Attributen"
    ],
    [
      "Simulación académica de aceptación o rechazo de lotes mediante planes de muestreo simple y doble por atributos y tablas UNE 66020.",
      "Academic simulation of lot acceptance or rejection using single and double attribute sampling plans and UNE 66020 tables.",
      "Ausbildungsübung zur Annahme oder Ablehnung von Losen mit einfachen und doppelten attributiven Stichprobenplänen und UNE-66020-Tabellen."
    ],
    [
      "acceptance sampling",
      "attribute sampling",
      "muestreo de aceptacion",
      "muestreo por atributos",
      "annahmestichproben",
      "attributive stichproben"
    ],
    [
      "quality",
      "analytical"
    ],
    [
      "quality"
    ],
    "Muestreo y Operaciones Unitarias, P07 Muestreo de Aceptación; guion original y realización confirmada por el titular."
  ],
  [
    "dimensional-metrology",
    "materials-testing",
    [
      "Metrología dimensional",
      "Dimensional metrology",
      "Dimensionelle Messtechnik"
    ],
    [
      "Prácticas de medida dimensional con calibre y micrómetro, lectura de escalas, resolución y registro de resultados.",
      "Academic dimensional measurement exercises with vernier calipers and micrometers, scale reading, resolution and result recording.",
      "Ausbildungsübungen zur Maßprüfung mit Messschieber und Mikrometer, Skalenablesung, Auflösung und Ergebnisprotokollierung."
    ],
    [
      "dimensional metrology",
      "vernier caliper",
      "metrologia dimensional",
      "pie de rey",
      "dimensionelle messtechnik",
      "messschieber"
    ],
    [
      "quality",
      "analytical"
    ],
    [
      "quality"
    ],
    "Pruebas Fisicoquímicas, guiones de prácticas bloque I, medidas de longitud con calibre y micrómetro; realización confirmada."
  ],
  [
    "hydrostatic-balance-calibration",
    "density-pycnometry",
    [
      "Calibración de balanza hidrostática",
      "Hydrostatic balance calibration",
      "Kalibrierung hydrostatischer Waagen"
    ],
    [
      "Prácticas de ajuste de cero, calibración y determinación de densidad de sólidos mediante balanza hidrostática.",
      "Academic zero adjustment, calibration and solid density determination using a hydrostatic balance.",
      "Ausbildungsübungen zur Nullpunkteinstellung, Kalibrierung und Festkörperdichtebestimmung mit hydrostatischer Waage."
    ],
    [
      "hydrostatic balance",
      "hydrostatic balance calibration",
      "balanza hidrostatica",
      "hydrostatische waage"
    ],
    [
      "quality",
      "analytical"
    ],
    [
      "quality"
    ],
    "Pruebas Fisicoquímicas, guiones bloque I, P1 Calibrado de Balanza Hidrostática y determinación de densidad; realización confirmada."
  ],
  [
    "thermal-conductivity-materials",
    "materials-testing",
    [
      "Conductividad térmica de materiales",
      "Thermal conductivity of materials",
      "Wärmeleitfähigkeit von Werkstoffen"
    ],
    [
      "Comparación experimental de transmisión de calor en aluminio, latón y acero, y comportamiento aislante de materiales mediante tiempos y registros de temperatura.",
      "Comparative experimental work on heat transfer in aluminium, brass and steel, and insulating behaviour using time and temperature records.",
      "Vergleichende Versuche zur Wärmeübertragung in Aluminium, Messing und Stahl sowie zum Isolationsverhalten anhand von Zeit- und Temperaturmessungen."
    ],
    [
      "thermal conductivity",
      "heat transfer materials",
      "conductividad termica",
      "warmeleitfahigkeit"
    ],
    [
      "analytical",
      "quality"
    ],
    [
      "analytical"
    ],
    "Informe personal de Ensayo de Materiales P04, 10/10/2022, tablas y conclusiones de tres experiencias."
  ],
  [
    "polymer-identification",
    "materials-testing",
    [
      "Identificación de polímeros",
      "Polymer identification",
      "Kunststoffidentifikation"
    ],
    [
      "Práctica académica de identificación y comparación de plásticos mediante propiedades físicas, densidad, flotación, flexión y dureza.",
      "Academic identification and comparison of plastics using physical properties, density, flotation, bending and hardness tests.",
      "Ausbildungspraktische Identifikation und Vergleich von Kunststoffen anhand physikalischer Eigenschaften, Dichte, Schwimmverhalten, Biegung und Härte."
    ],
    [
      "polymer identification",
      "plastics identification",
      "identificacion de polimeros",
      "identificacion de plasticos",
      "kunststoffidentifikation"
    ],
    [
      "analytical",
      "quality"
    ],
    [
      "analytical"
    ],
    "Ensayo de Materiales, guion Identificación de plásticos; realización confirmada por el titular."
  ],
  [
    "laboratory-glass-fabrication",
    "materials-testing",
    [
      "Fabricación básica de varillas de vidrio",
      "Basic glass rod fabrication",
      "Einfache Herstellung von Glasstäben"
    ],
    [
      "Práctica académica de marcado, corte y acabado de varillas de vidrio borosilicatado con lima y mechero, aplicando medidas de seguridad.",
      "Academic marking, cutting and finishing of borosilicate glass stirring rods using a file and burner, with safety precautions.",
      "Ausbildungsübung zum Markieren, Trennen und Glätten von Borosilikatglasstäben mit Feile und Brenner unter Sicherheitsmaßnahmen."
    ],
    [
      "glass rod fabrication",
      "glassworking",
      "fabricacion de varillas de vidrio",
      "trabajo con vidrio",
      "glasstabherstellung",
      "glasbearbeitung"
    ],
    [
      "analytical",
      "quality"
    ],
    [
      "school"
    ],
    "PME_P2_Varillas de vidrio.doc, práctica 7 Fabricación de varillas de vidrio, guion original reabierto con antiword; realización confirmada."
  ]
];
const improvements=[
  [
    "hacat",
    [
      "El protocolo de trabajo documenta preparación de DMEM suplementado, lavado con PBS, desprendimiento con tripsina-EDTA, centrifugación, resuspensión y criopreservación con DMSO/SFB.",
      "The working protocol documents supplemented DMEM preparation, PBS washing, trypsin-EDTA detachment, centrifugation, resuspension and DMSO/FBS cryopreservation.",
      "Das Arbeitsprotokoll dokumentiert supplementiertes DMEM, PBS-Wäsche, Ablösen mit Trypsin-EDTA, Zentrifugation, Resuspension und Kryokonservierung mit DMSO/FKS."
    ],
    "Protocolo HaCaT original reabierto, fases de cultivo, pase y congelación."
  ],
  [
    "western-blot",
    [
      "El protocolo documenta geles de acrilamida de separación y concentración, tampones, SDS cuando corresponde, montaje de transferencia a membrana de PVDF o celulosa y bloqueo con BSA.",
      "The protocol documents acrylamide resolving and stacking gels, buffers, SDS where applicable, membrane transfer setup with PVDF or cellulose and BSA blocking.",
      "Das Protokoll dokumentiert Acrylamid-Trenn- und Sammelgele, Puffer, gegebenenfalls SDS, Transferaufbau mit PVDF- oder Zellulosemembran und BSA-Blocking."
    ],
    "Protocolo Western Blot P1-P3 reabierto."
  ],
  [
    "moisture-ash",
    [
      "La documentación operativa recoge pesaje de crisoles y muestras, secado, calcinación, enfriamiento en desecador, pesadas y expresión del resultado según base húmeda o seca.",
      "Operational documentation covers crucible and sample weighing, drying, ashing, desiccator cooling, reweighing and wet- or dry-basis reporting.",
      "Die Arbeitsdokumentation umfasst Tiegel- und Probenwägung, Trocknung, Veraschung, Exsikkatorkühlung, Rückwägung und Angabe auf Feucht- oder Trockenbasis."
    ],
    "Celignis, guía Moisture and Ash Analysis reabierta."
  ],
  [
    "volatile-matter",
    [
      "La guía incluye preparación y limpieza de crisoles, réplicas, horno CARBOLITE, pesadas, desecación y registro de resultados en Thermal Excel.",
      "The guide covers crucible preparation and cleaning, replicates, CARBOLITE furnace, weighing, desiccator cooling and result recording in Thermal Excel.",
      "Der Leitfaden umfasst Tiegelvorbereitung und -reinigung, Wiederholungsmessungen, CARBOLITE-Ofen, Wägungen, Exsikkatorkühlung und Ergebniserfassung in Thermal Excel."
    ],
    "Celignis, guía Volatile Matter Analysis reabierta."
  ],
  [
    "ash-melting",
    [
      "La guía técnica describe preparación de probetas de ceniza, seguimiento del ensayo y temperaturas características de contracción, deformación, hemisferio y fluidez.",
      "The technical guide describes ash specimen preparation, test monitoring and characteristic shrinkage, deformation, hemisphere and flow temperatures.",
      "Der technische Leitfaden beschreibt Ascheprobenpräparation, Prüfungsüberwachung und charakteristische Schrumpfungs-, Verformungs-, Halbkugel- und Fließtemperaturen."
    ],
    "Celignis, guía Ash Melting Analysis reabierta."
  ],
  [
    "nir",
    [
      "La guía VISION recoge lectura de referencia y muestra, preparación homogénea, registro de espectros e identificación de muestras.",
      "The VISION guide covers reference and sample scans, homogeneous preparation, spectrum recording and sample identification.",
      "Der VISION-Leitfaden umfasst Referenz- und Probenscans, homogene Vorbereitung, Spektrenerfassung und Probenidentifikation."
    ],
    "Celignis, guía NIR/VISION reabierta."
  ]
];
const transform=(read,write)=>{
 const langs=["es","en","de"],p="data/market/common-evidence.json",data=JSON.parse(read(p)),existing=new Map(data.skills.map(s=>[s.id,s]));
 const corePath="assets/js/cv-builder-core.mjs";let core=read(corePath);const start=core.indexOf("const presetExtra=")+"const presetExtra=".length,end=core.indexOf(";\nexport function presetInventoryIds",start);if(end<start)throw Error("inventory anchor");const extra=JSON.parse(core.slice(start,end));
 for(const [id,parent,names,details,aliases,routes,inventories,basis] of entries){
  if(!existing.has(id)){
   const s=JSON.parse(JSON.stringify(existing.get(parent)));s.id=id;delete s.expanded;s.aliases=aliases;s.topic=id.includes("metrology")||id.includes("balance")?"metrology":id==="acceptance-sampling"?"quality":"materials";
   langs.forEach((l,i)=>Object.assign(s.locales[l],{name:names[i],detail:details[i],order:Math.max(...data.skills.map(v=>v.locales[l].order))+1}));
   s.review={basis:[basis],scope:"Práctica académica",reviewed:"2026-12-04",verification:id==="thermal-conductivity-materials"?"academic-report":"academic-protocol-plus-confirmed-scope"};data.skills.push(s);existing.set(id,s);
  }
  for(const r of routes)if(!data.routes[r].skills.includes(id))data.routes[r].skills.push(id);
  for(const r of inventories)extra[r]=[...new Set([...extra[r].split(" "),id])].join(" ");
 }
 for(const [id,details,basis] of improvements){
  const s=existing.get(id);langs.forEach((l,i)=>{if(!s.locales[l].detail.includes(details[i]))s.locales[l].detail+=" "+details[i]});
  s.review.basis=[...new Set([...s.review.basis,basis])];s.review.reviewed="2026-12-04";
 }
 write(p,JSON.stringify(data,null,2)+"\n");write(corePath,core.slice(0,start)+JSON.stringify(extra)+core.slice(end));
 const w="workbench/js/workbench-data.js";let wb=read(w);
 for(const [before,after] of [["Buffy Coat handling and CD4/CD14 isolation","Buffy Coat handling and CD4/CD14 isolation, including PBMC preparation"],["manejo de Buffy Coat y aislamiento CD4/CD14","manejo de Buffy Coat y aislamiento CD4/CD14, incluida la preparación de PBMC"],["Buffy-Coat-Verarbeitung und CD4/CD14-Isolierung","Buffy-Coat-Verarbeitung und CD4/CD14-Isolierung einschließlich PBMC-Aufbereitung"]]){
  wb=wb.replaceAll(before,after).replaceAll(after+after.slice(before.length),after);
 }
 write(w,wb);
 const t="tools/test_cv_fit_catalogue.mjs";let tests=read(t);if(!tests.includes("// Additional practical source audit 2026-12-04"))tests+='\n// Additional practical source audit 2026-12-04\nconst extraPracticals='+JSON.stringify(entries.map(e=>({id:e[0],inventories:e[6]})))+';\nfor(const {id,inventories} of extraPracticals){const s=data.skills.find(s=>s.id===id);if(!s||s.locales.es.level!=="Práctica académica")throw Error("Missing academic skill "+id);for(const route of inventories)if(!presetInventoryIds(data,route).includes(id))throw Error("Missing inventory "+id);for(const lang of ["es","en","de"]){const offer=({es:"Requisitos obligatorios",en:"Required qualifications",de:"Zwingende Voraussetzungen"})[lang]+":\\n"+s.locales[lang].name;const result=analyse(data,offer),fit=assessment(data,result,offer);if(!result.matches.some(h=>h.id===id)||!fit.partial.some(h=>h.id===id)||fit.direct.some(h=>h.id===id))throw Error("Invalid practical scope "+lang+"/"+id);}}\nconsole.log("Six additional practical skills verified in all locales.");\n';write(t,tests);
};
transform(p=>readFileSync(p,'utf8'),(p,s)=>writeFileSync(p,s));
console.log('Added six academic skills and expanded existing technical descriptions.');


// Multilingual content consistency audit, 2026-12-04.
const readAudit=p=>readFileSync(p,'utf8'),writeAudit=(p,s)=>writeFileSync(p,s);
const auditData=JSON.parse(readAudit('data/market/common-evidence.json'));
const groups={
 'practical.molecular':'rna-extraction pcr electrophoresis genotyping',
 'practical.cellCulture':'hacat cytokine-culture',
 'practical.immunology':'cd4-cd14 elisa western-blot ihc if',
 'practical.analytical':'moisture-ash volatile-matter fixed-carbon chnos tga ash-melting bmp fos-tac icp cod ammonium nir vacuum-filtration',
 'practical.quality':'glp-sop internal-qc technical-documentation instrumentation',
 'practical.organization':'human-samples animal-samples research-centrifugation traceability research-lab-organisation laboratory-handover-training',
 'academic.microbiology':'culture-media-preparation microbial-environmental-sampling microbial-enumeration microbial-staining microbial-isolation-identification membrane-filtration food-microbiology soil-microbiology antibiogram',
 'academic.analyticalPractical':'uv-vis-spectrophotometry nitrate-uvvis ir-spectroscopy bradford-protein lipid-extraction titration redox-complexometric-titration conductimetry potentiometric-titration gravimetry turbidity refractometry ph-measurement',
 'academic.metrologyPractical':'acceptance-sampling random-sampling sample-reduction dimensional-metrology hydrostatic-balance-calibration thermal-conductivity-materials polymer-identification materials-testing granulometry laboratory-glass-fabrication academic-sops emergency-equipment',
 'academic.clinicalCoursework':'haematology haemostasis-coagulation-theory transfusion-theory biochemistry immunodiagnostics flow-cytometry-theory cytogenetics clinical-microbiology clinical-mycology-theory clinical-parasitology-theory clinical-virology-theory quality-systems-lims-theory'
};
let auditHTML=readAudit('index.html');
const escAudit=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function setAuditText(key,value){
 const re=new RegExp('(<([a-z][a-z0-9]*)[^>]*\\sdata-i18n="'+key.replaceAll('.','\\.')+'"[^>]*>)[\\s\\S]*?(</\\2>)','gi');
 let n=0;auditHTML=auditHTML.replace(re,(_,open,tag,close)=>{n++;return open+escAudit(value)+close;});
 if(!n)throw Error('Missing translation anchor '+key);
}
for(const lang of ['en','es','de']){
 const p='data/translations/'+lang+'.json',t=JSON.parse(readAudit(p));
 for(const [key,ids] of Object.entries(groups)){
  const [a,b]=key.split('.');
  const prefix=a==='academic'?(b==='clinicalCoursework'?{en:'Formal coursework: ',es:'Formación reglada: ',de:'Berufsausbildung: '}[lang]:{en:'Academic practical work: ',es:'Prácticas académicas: ',de:'Ausbildungspraktische Übungen: '}[lang]):'';
  const names=ids.split(' ').map(id=>{const s=auditData.skills.find(s=>s.id===id);if(!s)throw Error('Missing overview skill '+id);return s.locales[lang].name;});
  let value=prefix+names.join(' · ');
  // Preserve the most useful detail from the earlier short summary.
  if(b==='immunology')value+=' · '+({en:'PBMC preparation; Western blot gel preparation, transfer and blocking',es:'Preparación de PBMC; preparación de geles, transferencia y bloqueo para Western blot',de:'PBMC-Aufbereitung; Western-Blot-Gelherstellung, Transfer und Blocking'})[lang];
  if(b==='microbiology')value+=' · '+({en:'RODAC contact plates, sedimentation, swabs, agar slants and API 20 E',es:'Placas RODAC, sedimentación, hisopos, tubos inclinados y API 20 E',de:'RODAC-Abklatschplatten, Sedimentation, Abstriche, Schrägagar und API 20 E'})[lang];
  t.skillsEvidence[a][b]=value;if(lang==='en')setAuditText('skillsEvidence.'+key,value);
 }
 const context={en:'Madrid, Spain · FCT Internship · 03/2025–06/2025',es:'Madrid, España · FCT · 03/2025–06/2025',de:'Madrid, Spanien · FCT-Praktikum · 03/2025–06/2025'}[lang];
 t.experienceCards.immunology.context=context;
 if(lang==='en'){
  setAuditText('experienceCards.immunology.context',context);
  t.hero.availability='Available for international opportunities · Open to international relocation.';
  t.snapshot.location.label='Geographic availability';t.snapshot.location.value='International opportunities';t.snapshot.availability.value='Open to international relocation';
  for(const [key,v] of [['hero.availability',t.hero.availability],['snapshot.location.label',t.snapshot.location.label],['snapshot.location.value',t.snapshot.location.value],['snapshot.availability.value',t.snapshot.availability.value]])setAuditText(key,v);
 }
 writeAudit(p,JSON.stringify(t,null,2)+'\n');
}
writeAudit('index.html',auditHTML);
const cvAuditPath='data/market/cv.json',cvAudit=JSON.parse(readAudit(cvAuditPath));
cvAudit.en.mobility='Available for international opportunities. Open to international relocation. Contact through the portfolio.';
writeAudit(cvAuditPath,JSON.stringify(cvAudit,null,2)+'\n');
const sp='assets/js/cv-semantic.mjs';let ss=readAudit(sp);
if(!ss.includes('export const MAX_EVIDENCE_ENTRIES'))ss=ss.replace('export const THRESHOLD=', 'export const MAX_EVIDENCE_ENTRIES=3000;\nexport function validEvidenceIndex(entries){return Array.isArray(entries)&&entries.length>=1&&entries.length<=MAX_EVIDENCE_ENTRIES&&entries.every(e=>e&&typeof e.key==="string"&&typeof e.text==="string"&&e.text.length<=2000);}\nexport const THRESHOLD=');
writeAudit(sp,ss);
const wp='assets/js/cv-semantic-worker.mjs';let sw=readAudit(wp);
if(!sw.includes('validEvidenceIndex')){
 const old="!Array.isArray(entries)||entries.length<1||entries.length>500||entries.some(e=>typeof e.key!=='string'||typeof e.text!=='string'||e.text.length>2000)";
 if(!sw.includes(old))throw Error('Worker validation anchor missing');
 sw=sw.replace('MODEL,rankEvidence,splitQueries','MODEL,rankEvidence,splitQueries,validEvidenceIndex').replace(old,'!validEvidenceIndex(entries)');
}
writeAudit(wp,sw);
const stp='tools/test_cv_semantic.mjs';let st=readAudit(stp);
if(!st.includes('// Multilingual index capacity regression')){
 st=st.replace('semanticAssessment,MODEL}','semanticAssessment,MODEL,validEvidenceIndex,MAX_EVIDENCE_ENTRIES}');
 st+='\n// Multilingual index capacity regression\nassert(validEvidenceIndex(entries),"Current public catalogue must be accepted by worker");\nassert(validEvidenceIndex(Array.from({length:504},(_,i)=>({key:"skill:"+i,text:"test evidence"}))));\nassert(validEvidenceIndex(Array.from({length:MAX_EVIDENCE_ENTRIES},(_,i)=>({key:"skill:"+i,text:"test evidence"}))));\nassert(!validEvidenceIndex(Array(MAX_EVIDENCE_ENTRIES+1).fill({key:"k",text:"x"})));\nassert(!validEvidenceIndex([{key:"test",text:"x".repeat(2001)}]));\nassert(!validEvidenceIndex([]));\nconsole.log("Multilingual semantic index accepted: "+entries.length+" entries");\n';
}
writeAudit(stp,st);
const ep='assets/js/cv-pdf-engine.mjs';let e=readAudit(ep);
if(!e.includes('const batches=paginate(groups,t.catalogue,true,true)')){
 if(!e.includes('const batches=paginate(groups);'))throw Error('Catalogue pagination anchor missing');
 e=e.replace('const batches=paginate(groups);','const batches=paginate(groups,t.catalogue,true,true);');
}
e=e.replace('const detailBatches=paginate(detailGroups,t.dossier,false,true)','const detailBatches=paginate(detailGroups,title,false,true)').replace('renderBatches(detailBatches,t.dossier,1)','renderBatches(detailBatches,title,1)');
writeAudit(ep,e);
const tp='tools/test_professional_dossiers.mjs';let dt=readAudit(tp);
if(!dt.includes('// Full evidence catalogue regression')){
 dt=dt.replace('covered.add(s.id);','for(const detail of s.expanded?.[lang]||[])assert(txt.includes(norm(detail)),path+" missing expanded evidence "+s.id);covered.add(s.id);');
 const anchor=" assert.equal(covered.size,data.skills.length,lang+' incomplete coverage');";
 if(!dt.includes(anchor))throw Error('Dossier coverage test anchor missing');
 dt=dt.replace(anchor,anchor+'\n // Full evidence catalogue regression\n const cataloguePath="assets/documents/"+lang+"/"+rec[lang].names[3]+".pdf",catalogue=pdfs[cataloguePath],catalogueText=norm(extractCVText(catalogue));\n assert.equal(read(cataloguePath),catalogue,cataloguePath+" stale");\n for(const s of data.skills){assert(catalogueText.includes(norm(s.locales[lang].name)),cataloguePath+" missing "+s.id);assert(catalogueText.includes(norm(s.locales[lang].detail)),cataloguePath+" missing detail "+s.id);for(const detail of s.expanded?.[lang]||[])assert(catalogueText.includes(norm(detail)),cataloguePath+" missing expanded evidence "+s.id);}\n');
}
writeAudit(tp,dt);
console.log('Multilingual overview, international mobility, full evidence catalogue and semantic index capacity updated');
