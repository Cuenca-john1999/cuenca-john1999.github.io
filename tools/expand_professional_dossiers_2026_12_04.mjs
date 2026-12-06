// Content audit: source-backed expansion of the three professional fields.
// No personal documents or identifiers are published by this migration.
import assertNode from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const assert=(x,m)=>assertNode(x,m);
const profiles={
  "en": {
    "research": [
      "RNA extraction, DNA purification, PCR, electrophoresis and transgenic-mouse genotyping",
      "HaCaT culture, cytokine-stimulated cultures, PBMC and CD4/CD14 isolation",
      "ELISA, Western blot preparation, immunohistochemistry and immunofluorescence",
      "Human and murine samples; primary-mouse-cell study context; protocols and inventory"
    ],
    "analytical": [
      "Moisture, ash, volatile matter, fixed carbon, CHNOS, TGA and ash fusibility",
      "BMP, biogas, FOS/TAC, ICP, COD, ammonia, NIR/VISION and vacuum filtration",
      "Academic UV-Vis, IR, titrations, gravimetry, environmental and food microbiology",
      "Metrology, GLP/SOPs, internal statistical QC, traceability and intern handover"
    ],
    "clinical": [
      "Academic capillary sampling, blood smears, urinalysis, cytology and microscopy",
      "Vocational training in haematology, biochemistry, immunodiagnostics and sample management",
      "Academic culture media, microbial isolation, staining, CFU counts and antibiograms",
      "Coursework in flow cytometry, coagulation, transfusion, molecular diagnostics and clinical microbiology"
    ]
  },
  "es": {
    "research": [
      "Extracción de ARN, purificación de ADN, PCR, electroforesis y genotipado murino",
      "Cultivo HaCaT, cultivos estimulados con citocinas, PBMC y aislamiento CD4/CD14",
      "ELISA, preparación de Western blot, inmunohistoquímica e inmunofluorescencia",
      "Muestras humanas y murinas; contexto de estudios con células primarias de ratón; protocolos e inventario"
    ],
    "analytical": [
      "Humedad, cenizas, materia volátil, carbono fijo, CHNOS, TGA y fusibilidad de cenizas",
      "BMP, biogás, FOS/TAC, ICP, DQO, amonio, NIR/VISION y filtración al vacío",
      "Prácticas académicas de UV-Vis, IR, valoraciones, gravimetría y microbiología ambiental y alimentaria",
      "Metrología, GLP/PNT, control estadístico interno, trazabilidad y formación de relevo"
    ],
    "clinical": [
      "Prácticas académicas de punción capilar, frotis, análisis de orina, citología y microscopía",
      "Formación en hematología, bioquímica, inmunodiagnóstico y gestión de muestras",
      "Prácticas de medios de cultivo, aislamiento, tinciones, recuento de UFC y antibiograma",
      "Formación en citometría de flujo, coagulación, transfusión, diagnóstico molecular y microbiología clínica"
    ]
  },
  "de": {
    "research": [
      "RNA-Extraktion, DNA-Aufreinigung, PCR, Elektrophorese und Genotypisierung transgener Mäuse",
      "HaCaT-Zellkultur, Zytokinstimulation, PBMC und CD4/CD14-Isolierung",
      "ELISA, Western-Blot-Vorbereitung, Immunhistochemie und Immunfluoreszenz",
      "Humane und murine Proben; Studienkontext primärer Mauszellen; Protokolle und Inventar"
    ],
    "analytical": [
      "Feuchte, Asche, flüchtige Bestandteile, Fixkohlenstoff, CHNOS, TGA und Ascheschmelze",
      "BMP, Biogas, FOS/TAC, ICP, CSB, Ammonium, NIR/VISION und Vakuumfiltration",
      "Ausbildungspraktische UV-Vis-, IR-, Titrations- und Gravimetrieübungen sowie Umwelt- und Lebensmittelmikrobiologie",
      "Messtechnik, GLP/SOPs, statistische Qualitätskontrollen, Rückverfolgbarkeit und Einarbeitung"
    ],
    "clinical": [
      "Ausbildungspraktische Kapillarblutentnahme, Blutausstriche, Urinanalytik, Zytologie und Mikroskopie",
      "Ausbildung in Hämatologie, Biochemie, Immunodiagnostik und Probenmanagement",
      "Ausbildungsübungen zu Nährmedien, Isolierung, Färbungen, Keimzählung und Antibiogramm",
      "Ausbildung in Durchflusszytometrie, Gerinnung, Transfusion, molekularer Diagnostik und klinischer Mikrobiologie"
    ]
  }
};
const additions={
  "en": {
    "research": " Placement work also covered PBMC preparation, transgenic-mouse genotyping, immunohistochemistry and immunofluorescence. The FCT report documents the inflammation/autoimmunity research setting and studies with primary mouse cells. Laboratory organisation included material, sample storage, protocols, databases and a bilingual scientific website.",
    "biomass": " Additional methods included fixed carbon, TGA and BMP/biogas. Instrumentation included Elementar vario MACRO cube, TGA Q500, CARBOLITE furnaces, BMP units, water baths and BIOGAS 5000. Matrices included biochar, bio-oils, fats, molasses, digestate, glycerin, seaweed and agricultural/industrial waste; customer and EU project work included SteamBioAfrica and BIO4Africa.",
    "automation": {
      "meta": "Instituto Tecnológico MasterD · 2018-2020",
      "title": "Automation and Robotics",
      "body": "Additional non-regulated training, with Universal Robots mention: Siemens S7-1200/S7-1500 PLCs, GRAFCET, industrial communications (AS-i, CANopen, Modbus, Profibus), SCADA, HMI, sensors and collaborative robotics with PolyScope, maintenance, safety and scripting."
    },
    "badge": "4 documented credentials",
    "extra": " · Automation and Robotics",
    "academic": [
      "Academic practical work: capillary blood sampling, blood smears, urinalysis, cytology and microscopy",
      "Academic practical work: UV-Vis, IR, Bradford, Soxhlet, titrations, gravimetry and electroanalytical methods",
      "Academic practical work: sampling, material testing, metrology, equipment maintenance, SOPs and safety",
      "Formal coursework: haematology, clinical chemistry, immunodiagnostics, flow cytometry, molecular biology and quality systems",
      "Additional training: PLCs, industrial networks, SCADA/HMI and collaborative robotics"
    ],
    "docIntro": "Detailed field dossiers with a concise overview and method-by-method evidence, including training context and source."
  },
  "es": {
    "research": " Las prácticas también incluyeron preparación de PBMC, genotipado de ratones transgénicos, inmunohistoquímica e inmunofluorescencia. El informe FCT documenta el contexto de investigación en inflamación y autoinmunidad y los estudios con células primarias de ratón. La organización incluyó material, almacenamiento de muestras, protocolos, bases de datos y una web científica bilingüe.",
    "biomass": " Otros métodos incluyeron carbono fijo, TGA y BMP/biogás. Instrumental: Elementar vario MACRO cube, TGA Q500, hornos CARBOLITE, unidades BMP, baños termostáticos y BIOGAS 5000. Matrices: biocarbón, bioaceites, grasas, melazas, digestatos, glicerina, algas y residuos agrícolas e industriales. Apoyo a análisis para clientes y proyectos europeos SteamBioAfrica y BIO4Africa.",
    "automation": {
      "meta": "Instituto Tecnológico MasterD · 2018-2020",
      "title": "Automatización y Robótica",
      "body": "Formación complementaria no reglada, con mención Universal Robots: PLC Siemens S7-1200/S7-1500, GRAFCET, comunicaciones industriales (AS-i, CANopen, Modbus, Profibus), SCADA, HMI, sensores y robótica colaborativa con PolyScope, mantenimiento, seguridad y scripting."
    },
    "badge": "4 credenciales documentadas",
    "extra": " · Automatización y Robótica",
    "academic": [
      "Prácticas académicas: punción capilar, frotis, análisis de orina, citología y microscopía",
      "Prácticas académicas: UV-Vis, IR, Bradford, Soxhlet, valoraciones, gravimetría y métodos electroanalíticos",
      "Prácticas académicas: muestreo, ensayos de materiales, metrología, mantenimiento, PNT y seguridad",
      "Formación reglada: hematología, bioquímica clínica, inmunodiagnóstico, citometría de flujo, biología molecular y sistemas de calidad",
      "Formación complementaria: PLC, redes industriales, SCADA/HMI y robótica colaborativa"
    ],
    "docIntro": "Dosieres detallados por ámbito, con un resumen y las técnicas explicadas individualmente, indicando contexto formativo y procedencia."
  },
  "de": {
    "research": " Das Praktikum umfasste auch PBMC-Aufbereitung, Genotypisierung transgener Mäuse, Immunhistochemie und Immunfluoreszenz. Der FCT-Bericht dokumentiert die Entzündungs- und Autoimmunitätsforschung sowie Studien mit primären Mauszellen. Zur Labororganisation gehörten Material, Probenlagerung, Protokolle, Datenbanken und eine zweisprachige wissenschaftliche Website.",
    "biomass": " Weitere Methoden waren Fixkohlenstoff, TGA und BMP/Biogas. Geräte: Elementar vario MACRO cube, TGA Q500, CARBOLITE-Öfen, BMP-Einheiten, Wasserbäder und BIOGAS 5000. Matrizes: Pflanzenkohle, Bioöle, Fette, Melasse, Gärreste, Glycerin, Meeresalgen und landwirtschaftliche/industrielle Abfälle. Analysen für Kunden und EU-Projekte SteamBioAfrica und BIO4Africa.",
    "automation": {
      "meta": "Instituto Tecnológico MasterD · 2018-2020",
      "title": "Automatisierung und Robotik",
      "body": "Nicht reglementierte Zusatzschulung mit Universal-Robots-Vermerk: Siemens S7-1200/S7-1500 SPS, GRAFCET, industrielle Kommunikation (AS-i, CANopen, Modbus, Profibus), SCADA, HMI, Sensoren und kollaborative Robotik mit PolyScope, Wartung, Sicherheit und Scripting."
    },
    "badge": "4 dokumentierte Nachweise",
    "extra": " · Automatisierung und Robotik",
    "academic": [
      "Ausbildungspraktische Übungen: Kapillarblutentnahme, Blutausstriche, Urinanalytik, Zytologie und Mikroskopie",
      "Ausbildungspraktische Übungen: UV-Vis, IR, Bradford, Soxhlet, Titration, Gravimetrie und elektroanalytische Methoden",
      "Ausbildungspraktische Übungen: Probenahme, Werkstoffprüfung, Messtechnik, Wartung, SOPs und Sicherheit",
      "Berufsausbildung: Hämatologie, klinische Chemie, Immunodiagnostik, Durchflusszytometrie, Molekularbiologie und Qualitätssysteme",
      "Zusatzschulung: SPS, industrielle Netzwerke, SCADA/HMI und kollaborative Robotik"
    ],
    "docIntro": "Ausführliche Fachprofile mit Kurzüberblick und einzelnen Methoden samt Ausbildungs- oder Praxiskontext und Quelle."
  }
};
const edit=(read,write)=>{
 const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
 const market={en:"international",es:"spain",de:"germany"},rec=JSON.parse(read("data/market/recruitment.json"));
 let index=read("index.html");
 for(const lang of ["en","es","de"]){
  const t=additions[lang],path="data/translations/"+lang+".json",d=JSON.parse(read(path));
  const add=(old,addition)=>old.includes(addition.trim())?old:old+addition;
  d.experienceCards.immunology.body=add(d.experienceCards.immunology.body,t.research);
  d.experienceCards.biomass.body=add(d.experienceCards.biomass.body,t.biomass);
  d.educationCards.additional.badge=t.badge;d.educationCards.additional.automation=t.automation;
  d.educationCards.additional.body=add(d.educationCards.additional.body," "+t.automation.body);
  d.sections.education.pointAdditional=add(d.sections.education.pointAdditional,t.extra);
  if(lang==="de")d.skillsEvidence.academic.microbiology="Klinische und Umweltmikrobiologie · RODAC-Abklatschplatten · Nährmedien und Autoklav · Isolierung, Keimzählung, Färbungen und Filtration";
  ["clinicalPractical","analyticalPractical","metrologyPractical","clinicalCoursework","automation"].forEach((key,i)=>d.skillsEvidence.academic[key]=t.academic[i]);
  write(path,JSON.stringify(d,null,2)+"\n");
  if(lang==="en"){
   const setText=(key,value)=>{const re=new RegExp('(<(?:p|li|span)[^>]*data-i18n="'+key.replaceAll(".","\\.")+'"[^>]*>)[\\s\\S]*?(</(?:p|li|span)>)');assert(re.test(index),"Missing index key "+key);index=index.replace(re,(_,a,b)=>a+esc(value)+b);};
   for(const [key,value] of [["experienceCards.immunology.body",d.experienceCards.immunology.body],["experienceCards.biomass.body",d.experienceCards.biomass.body],["educationCards.additional.badge",t.badge],["sections.education.pointAdditional",d.sections.education.pointAdditional]])setText(key,value);
   if(!index.includes('id="credential-automation-title"')){
    const risk=/<section class="credential-card" aria-labelledby="credential-risk-title">[\s\S]*?<\/section>/;
    assert(risk.test(index),"risk card missing");
    index=index.replace(risk,x=>x+'\n                                    <section class="credential-card" aria-labelledby="credential-automation-title">\n                                        <p class="credential-card__meta" data-i18n="educationCards.additional.automation.meta">'+esc(t.automation.meta)+'</p>\n                                        <h4 id="credential-automation-title" data-i18n="educationCards.additional.automation.title">'+esc(t.automation.title)+'</h4>\n                                        <p data-i18n="educationCards.additional.automation.body">'+esc(t.automation.body)+'</p>\n                                    </section>');
   }
   if(!index.includes('data-i18n="skillsEvidence.academic.clinicalPractical"')){
    const re=/<li data-i18n="skillsEvidence\.academic\.animalModels">[\s\S]*?<\/li>/;
    assert(re.test(index));index=index.replace(re,x=>x+["clinicalPractical","analyticalPractical","metrologyPractical","clinicalCoursework","automation"].map((k,i)=>'\n                            <li data-i18n="skillsEvidence.academic.'+k+'">'+esc(t.academic[i])+'</li>').join(""));
   }
  }
  const p="data/market/"+market[lang]+"-sections.html";let h=read(p);
  for(const [i,field] of ["research","analytical","clinical"].entries()){
   const name=rec[lang].names[i];let count=0;
   h=h.replace(/<article class="market-card"[^>]*>[\s\S]*?<\/article>/g,card=>{
    if(!card.includes("/"+name+".pdf")||!card.includes("<ul>"))return card;
    count++;return card.replace(/<ul>[\s\S]*?<\/ul>/,"<ul>"+profiles[lang][field].map(v=>"<li>"+esc(v)+"</li>").join("")+"</ul>");
   });assert(count===1,"Dossier card mismatch "+lang+"/"+field);
  }
  const docs=h.match(/<h2[^>]*>[^<]*(?:dossiers|dosieres|Dossiers|Dosieres|Fachprofile)[^<]*<\/h2>\s*<p class="market-intro">[\s\S]*?<\/p>/);
  if(docs)h=h.replace(docs[0],docs[0].replace(/<p class="market-intro">[\s\S]*?<\/p>/,'<p class="market-intro">'+esc(t.docIntro)+"</p>"));
  write(p,h);
 }
 write("index.html",index);
 let verify=read("tools/verify_portfolio_integrity.py");
 verify=verify.replace("index.count('class=\"credential-card\"') != 3","index.count('class=\"credential-card\"') != 4").replace("exactly three visible credential cards","exactly four visible credential cards");
 write("tools/verify_portfolio_integrity.py",verify);
};
const read=p=>readFileSync(p,'utf8'),write=(p,s)=>writeFileSync(p,s);
edit(read,write);
const enginePath='assets/js/cv-pdf-engine.mjs';
const engine=read(enginePath);
const oldBlock=" if(!custom){const r=recruit[lang],names={research:r.names[0],analytical:r.names[1],clinical:r.names[2]},html=read(\"data/market/\"+t.file+\"-sections.html\");const cards=[...html.matchAll(/<article class=\"market-card\"[^>]*>([\\s\\S]*?)<\\/article>/g)].map(m=>m[1]).filter(s=>s.includes(\"<ul>\")&&s.includes(\".pdf\"));\n for(const field of [\"clinical\",\"research\",\"analytical\"]){const name=names[field],card=cards.find(s=>s.includes(\"/\"+name+\".pdf\"));if(!card)throw Error(\"Missing card \"+name);const title=plain(card.match(/<h3>(.*?)<\\/h3>/s)[1]),body=plain(card.match(/<\\/h3>\\s*<p>(.*?)<\\/p>/s)[1]),bullets=[...card.matchAll(/<li>(.*?)<\\/li>/gs)].map(m=>plain(m[1]));const c=canvas();let y=header(c,lang,title,t.market+\"  /  \"+t.dossier,1,1);\n const heading=label=>{c.text(label,L,y,12.4,true,C.blue);y-=20};\n const section=(label,paras,bullet=false)=>{heading(label);for(const p of paras){if(bullet){c.rect(L+2,y-1,4,4,C.blue);y=c.para(p,L+15,y,11.2,M-15,15.6)-5}else y=c.para(p,L,y,11.2,M,15.6)-5}y-=16};\n section(t.profile,[body]);section(t.skills,bullets,true);heading(t.qual);\n for(const [q,school] of [[\"Técnico Superior en Laboratorio Clínico y Biomédico\",\"CEAC FP Oficial | 2023-2025\"],[\"Técnico en Operaciones de Laboratorio\",\"IES Virgen de la Paloma | 2021-2023\"]]){y=c.para(q,L,y,11.2,M,15.5,true);y=c.para(school,L,y,10.3,M,14,false,C.muted)-10}y-=10;\n let extra=[t.contexts[field]];if(lang===\"en\")extra.push(\"English B2 | German A2 (certification in preparation) | Native Spanish\");if(lang===\"de\")extra.push(\"Deutsch A2 (Zertifizierung in Vorbereitung) | Englisch B2 | Spanisch Muttersprache\",\"Raum Bonn/Köln und Berlin; deutschlandweit umzugsbereit.\");if(field===\"research\")extra.push(t.animal);section(t.context,extra);section(t.support,[t.supportText]);if(y<58)throw Error(\"Profile too long \"+lang+\" \"+field+\" \"+y);out[`assets/documents/${lang}/${name}.pdf`]=pdf([c.raw()]);\n }\n\n const groups=[\"clinical\",\"research\",\"analytical\"].map(field=>({field,rows:data.skills.filter(s=>s.area===field).sort((a,b)=>a.locales[lang].order-b.locales[lang].order)}));\n const col=238,detailW=R-col-8;\n const nameZ=10.1,metaZ=8.7,detailZ=10.3,nh=12.5,mh=10.6,dh=13.2,pad=11;\n const noteFor=field=>field===\"research\"?t.animal:field===\"clinical\"?t.legal:null;\n function measureRow(s){\n   const v=s.locales[lang],n=wrap(v.name,nameZ,179,true),m=wrap(v.level+\" | \"+s.source,metaZ,179),d=wrap(v.detail,detailZ,detailW);\n   return {s,n,m,d,h:Math.max(n.length*nh+m.length*mh+1,d.length*dh)+pad+2};\n }\n function startCataloguePage(field,first,page,total){\n   const c=canvas();let y=header(c,lang,t.catalogue,t.market+\"  /  \"+t.dossier,page,total);\n   y=c.para(t.areas[field],L,y,14.5,M,18,true,C.navy)-9;\n   if(first)y=c.para(t.catalogIntro,L,y,10.2,M,13.2,false,C.muted)-11;\n   c.rect(L,y-7,M,22,C.navy);c.text(t.columns[0],L+7,y,9.3,true,C.white);c.text(t.columns[1],col,y,9.3,true,C.white);\n   return {c,y:y-12};\n }\n const batches=[];\n for(const group of groups){\n   const rows=group.rows.map(measureRow);if(!rows.length)continue;\n   const note=noteFor(group.field),bottom=note?Math.max(62,57+15+wrap(note,9.1,M).length*12):62;\n   let offset=0;\n   while(offset<rows.length){\n     let {y}=startCataloguePage(group.field,batches.length===0,1,1),start=offset;\n     while(offset<rows.length&&y-rows[offset].h>=bottom){y-=rows[offset].h;offset++;}\n     if(offset===start)throw Error(\"Catalogue row too tall: \"+lang+\" \"+rows[offset].s.id);\n     batches.push({field:group.field,rows:rows.slice(start,offset),note:offset===rows.length?note:null});\n   }\n }\n const pages=[];\n for(const [i,batch] of batches.entries()){\n   let {c,y}=startCataloguePage(batch.field,i===0,i+1,batches.length);\n   for(const [j,row] of batch.rows.entries()){\n     const {s,n,m,d,h}=row;if(y-h<62)throw Error(\"Catalogue overflow \"+lang+\" \"+s.id);\n     if(j%2===0)c.rect(L,y-h,M,h,C.pale);\n     let yy=y-11;for(const line of n){c.text(line,L+7,yy,nameZ,true);yy-=nh}\n     yy-=1;for(const line of m){c.text(line,L+7,yy,metaZ,false,C.muted);yy-=mh}\n     yy=y-11;for(const line of d){c.text(line,col,yy,detailZ);yy-=dh}\n     c.rule(L,y-h,M);y-=h;\n   }\n   if(batch.note){y-=15;y=c.para(batch.note,L,y,9.1,M,12,false,C.muted);if(y<57)throw Error(\"Note overflow \"+lang+\" \"+y)}\n   pages.push(c.raw());\n }\n out[`assets/documents/${lang}/${r.names[3]}.pdf`]=pdf(pages);\n }\n\n\n";
const newBlock=" if(!custom){const r=recruit[lang],names={research:r.names[0],analytical:r.names[1],clinical:r.names[2]},html=read(\"data/market/\"+t.file+\"-sections.html\");const cards=[...html.matchAll(/<article class=\"market-card\"[^>]*>([\\s\\S]*?)<\\/article>/g)].map(m=>m[1]).filter(s=>s.includes(\"<ul>\")&&s.includes(\".pdf\"));\n\n const groups=[\"clinical\",\"research\",\"analytical\"].map(field=>({field,rows:data.skills.filter(s=>s.area===field).sort((a,b)=>a.locales[lang].order-b.locales[lang].order)}));\n const col=238,detailW=R-col-8;\n const nameZ=10.1,metaZ=8.7,detailZ=10.3,nh=12.5,mh=10.6,dh=13.2,pad=11;\n const noteFor=field=>field===\"research\"?t.animal:field===\"clinical\"?t.legal:null;\n function measureRow(s,full=false){\n   const v=s.locales[lang],n=wrap(v.name,nameZ,179,true),m=wrap(v.level+\" | \"+s.source,metaZ,179),d=wrap(v.detail+(full&&s.expanded?.[lang]?\" \"+s.expanded[lang].join(\" \"):\"\"),detailZ,detailW);\n   return {s,n,m,d,h:Math.max(n.length*nh+m.length*mh+1,d.length*dh)+pad+2};\n }\n function startCataloguePage(field,first,page,total,title=t.catalogue,label=null){\n   const c=canvas();let y=header(c,lang,title,t.market+\"  /  \"+t.dossier,page,total);\n   y=c.para(label||t.areas[field],L,y,14.5,M,18,true,C.navy)-9;\n   if(first)y=c.para(t.catalogIntro,L,y,10.2,M,13.2,false,C.muted)-11;\n   c.rect(L,y-7,M,22,C.navy);c.text(t.columns[0],L+7,y,9.3,true,C.white);c.text(t.columns[1],col,y,9.3,true,C.white);\n   return {c,y:y-12};\n }\n\n function paginate(groups,title=t.catalogue,notes=true,full=false){\n  const batches=[];\n  for(const group of groups){\n   const rows=group.rows.map(s=>measureRow(s,full));if(!rows.length)continue;\n   const note=notes?noteFor(group.field):null,bottom=note?Math.max(62,57+15+wrap(note,9.1,M).length*12):62;\n   let offset=0;\n   while(offset<rows.length){\n    let {y}=startCataloguePage(group.field,batches.length===0,1,1,title,group.label),start=offset;\n    while(offset<rows.length&&y-rows[offset].h>=bottom){y-=rows[offset].h;offset++;}\n    if(offset===start)throw Error(\"Dossier row too tall: \"+lang+\" \"+rows[offset].s.id);\n    batches.push({field:group.field,label:group.label,rows:rows.slice(start,offset),note:offset===rows.length?note:null});\n   }\n  }\n  return batches;\n }\n function renderBatches(batches,title=t.catalogue,offset=0){\n  const pages=[];\n  for(const [i,batch] of batches.entries()){\n   let {c,y}=startCataloguePage(batch.field,i===0,i+1+offset,batches.length+offset,title,batch.label);\n   for(const [j,row] of batch.rows.entries()){\n    const {s,n,m,d,h}=row;if(y-h<62)throw Error(\"Dossier overflow \"+lang+\" \"+s.id);\n    if(j%2===0)c.rect(L,y-h,M,h,C.pale);\n    let yy=y-11;for(const line of n){c.text(line,L+7,yy,nameZ,true);yy-=nh}\n    yy-=1;for(const line of m){c.text(line,L+7,yy,metaZ,false,C.muted);yy-=mh}\n    yy=y-11;for(const line of d){c.text(line,col,yy,detailZ);yy-=dh}\n    c.rule(L,y-h,M);y-=h;\n   }\n   if(batch.note){y-=15;y=c.para(batch.note,L,y,9.1,M,12,false,C.muted);if(y<57)throw Error(\"Note overflow \"+lang+\" \"+y)}\n   pages.push(c.raw());\n  }\n  return pages;\n }\n for(const field of [\"clinical\",\"research\",\"analytical\"]){const name=names[field],card=cards.find(s=>s.includes(\"/\"+name+\".pdf\"));if(!card)throw Error(\"Missing card \"+name);const title=plain(card.match(/<h3>(.*?)<\\/h3>/s)[1]),body=plain(card.match(/<\\/h3>\\s*<p>(.*?)<\\/p>/s)[1]),bullets=[...card.matchAll(/<li>(.*?)<\\/li>/gs)].map(m=>plain(m[1]));const selected=data.skills.filter(s=>s.area===field||data.routes[field]?.skills.includes(s.id)||(field===\"research\"&&[\"research-proposal-design\",\"scientific-literature\",\"molecular-lab-layout\"].includes(s.id)));const levelGroups=new Map();for(const s of selected){const level=s.locales[lang].level;if(!levelGroups.has(level))levelGroups.set(level,[]);levelGroups.get(level).push(s);}const detailGroups=[...levelGroups].map(([label,rows])=>({field,label,rows:rows.sort((a,b)=>a.locales[lang].order-b.locales[lang].order)}));const detailBatches=paginate(detailGroups,t.dossier,false,true);const c=canvas();let y=header(c,lang,title,t.market+\"  /  \"+t.dossier,1,1+detailBatches.length);\n const heading=label=>{c.text(label,L,y,12.4,true,C.blue);y-=20};\n const section=(label,paras,bullet=false)=>{heading(label);for(const p of paras){if(bullet){c.rect(L+2,y-1,4,4,C.blue);y=c.para(p,L+15,y,11.2,M-15,15.6)-5}else y=c.para(p,L,y,11.2,M,15.6)-5}y-=16};\n section(t.profile,[body]);section(t.skills,bullets,true);heading(t.qual);\n for(const [q,school] of [[\"Técnico Superior en Laboratorio Clínico y Biomédico\",\"CEAC FP Oficial | 2023-2025\"],[\"Técnico en Operaciones de Laboratorio\",\"IES Virgen de la Paloma | 2021-2023\"]]){y=c.para(q,L,y,11.2,M,15.5,true);y=c.para(school,L,y,10.3,M,14,false,C.muted)-10}y-=10;\n let extra=[t.contexts[field]];if(lang===\"en\")extra.push(\"English B2 | German A2 (certification in preparation) | Native Spanish\");if(lang===\"de\")extra.push(\"Deutsch A2 (Zertifizierung in Vorbereitung) | Englisch B2 | Spanisch Muttersprache\",\"Raum Bonn/Köln und Berlin; deutschlandweit umzugsbereit.\");if(field===\"research\")extra.push(t.animal);section(t.context,extra);section(t.support,[t.supportText]);if(y<58)throw Error(\"Profile too long \"+lang+\" \"+field+\" \"+y);out[`assets/documents/${lang}/${name}.pdf`]=pdf([c.raw(),...renderBatches(detailBatches,t.dossier,1)]);\n }\n\n const batches=paginate(groups);out[`assets/documents/${lang}/${r.names[3]}.pdf`]=pdf(renderBatches(batches));\n }\n\n";
if(!engine.includes(newBlock)){assert(engine.includes(oldBlock),'Unexpected PDF engine: review before migration');write(enginePath,engine.replace(oldBlock,newBlock));}
console.log('Expanded professional dossiers, institutional experience, technical overview and all four credentials in ES/EN/DE');
