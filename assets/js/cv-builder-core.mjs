import {buildDossiers} from './cv-pdf-engine.mjs?v=69a4d11ecc29';
import {interpret,focusRoutes,facts,clauses,requirementRows,modality,strongest} from './cv-context.mjs?v=a9cb3dd9bc74';
export {focusRoutes,facts};
export const MAX_SKILLS=12;
const aliases={
"haematology":["hematologia","hematology","haematology","hamatologie","hemograma","blood count","blutbild"],
"biochemistry":["bioquimica clinica","clinical chemistry","clinical biochemistry","klinische chemie","klinische biochemie"],
"clinical-microbiology":["microbiologia clinica","clinical microbiology","klinische mikrobiologie"],
"immunodiagnostics":["inmunodiagnostico","immunodiagnostics","immundiagnostik","flow cytometry","citometria de flujo","durchflusszytometrie","FACS","immunophenotyping","inmunofenotipado","immunphanotypisierung"],
"sample-management":["gestion de muestras","sample handling","sample management","probenmanagement"],
"rna-extraction":["extraccion de arn","rna extraction","rna isolation","rna extraktion","rna isolierung","isolation of ribonucleic acid","rna purification","purificacion de arn","aislamiento de arn","rna aufreinigung"],
"pcr":["PCR","polymerase chain reaction","reaccion en cadena de la polimerasa","polymerase chain reaction amplification","polymerase kettenreaktion"],
"electrophoresis":["electroforesis","electrophoresis","elektrophorese","agarose gel","gel de agarosa"],
"genotyping":["genotipado","genotyping","genotypisierung"],
"western-blot":["western blot","immunoblot"],
"hacat":["HaCaT","cultivo celular","cell culture","zellkultur","adherent cell","adherent mammalian cell culture","cultivo de celulas adherentes","adharente zellkultur"],
"cytokine-culture":["cytokine stimulation","estimulacion con citocinas","zytokinstimulation"],
"human-samples":["human samples","muestras humanas","humanproben"],
"cd4-cd14":["PBMC","CD4","CD14","peripheral blood mononuclear cells"],
"elisa":["ELISA","enzyme linked immunosorbent assay","ensayo inmunoabsorbente ligado a enzimas","enzymgebundener immunadsorptionstest"],
"ihc":["inmunohistoquimica","immunohistochemistry","immunhistochemie","IHC"],
"if":["inmunofluorescencia","immunofluorescence","immunfluoreszenz"],
"animal-functions":["experimentacion animal","animal experimentation","versuchstierkunde"],
"moisture-ash":["moisture","humedad","feuchte","ash content","contenido de cenizas","aschegehalt"],
"volatile-matter":["materia volatil","volatile matter","fluchtige bestandteile","volatile matter content","contenido de materia volatil","gehalt an fluchtigen bestandteilen"],
"tga":["TGA","thermogravimetry","termogravimetria","thermogravimetrie","Q500"],
"chnos":["CHNOS","elemental analysis","analisis elemental","elementaranalyse","vario macro cube"],
"ash-melting":["ash fusibility","ash melting","fusibilidad de cenizas","ascheschmelz"],
"bmp":["BMP","biogas","biogas 5000"],
"fos-tac":["FOS/TAC","FOS TAC"],
"icp":["ICP","ICP OES"],
"cod":["COD","DQO","CSB"],
"ammonium":["ammonium","amonio","ammonia"],
"nir":["NIR","near infrared","infrarrojo cercano","nahinfrarot"],
"glp-sop":["GLP","BPL","good laboratory practice","SOP","SOPs","PNT","standard operating procedures","arbeitsanweisungen"],
"internal-qc":["internal quality control","control interno de calidad","interne qualitatskontrolle","statistical quality control"],
"technical-documentation":["technical documentation","documentacion tecnica","technische dokumentation"],
"traceability":["traceability","trazabilidad","ruckverfolgbarkeit"],
"titration":["titration","valoracion acido base","saure base titration"],
"conductimetry":["conductivity","conductimetry","conductimetria","leitfahigkeit","potentiometry","potenciometria"],
"antibiogram":["antibiogram","antibiograma","antibiogramm","disk diffusion","disc diffusion","difusion en disco"],
"microscopy":["microscopy","microscopia","mikroskopie"],
"membrane-filtration":["membrane filtration","filtracion por membrana","filtracion de membrana","membranfiltration"],
"microbial-environmental-sampling":["environmental monitoring","monitorizacion ambiental","control microbiologico ambiental","umgebungsmonitoring","RODAC","contact plates","settle plates","placas de sedimentacion","abklatschplatten","sedimentationsplatten","swabs","hisopos","tupfer"],
"microbial-enumeration":["CFU","UFC","KBE","colony counting","plate count","microbial enumeration","recuento de colonias","keimzahlbestimmung","viable colony count","recuento de colonias viables","lebendkeimzahl"],
"microbial-staining":["gram staining","tincion de gram","gram farbung","endospore staining"],
"culture-media-preparation":["media preparation","culture media","preparacion de medios","medios de cultivo","nahrmedien","autoclave","autoclaving","autoklavieren","autoclavado","aseptic techniques","tecnicas asepticas","aseptische techniken","prepare growth media","preparation of nutrient media","preparar medios nutritivos","nahrmedien herstellen"],
"food-microbiology":["food microbiology","microbiologia alimentaria","lebensmittelmikrobiologie"],
"microbial-isolation-identification":["microbial identification","bacterial identification","identificacion bacteriana","API 20 E","keimisolierung"],
"soil-microbiology":["soil microbiology","microbiologia de suelos","bodenmikrobiologie"],
"urinalysis":["urinalysis","urine sediment","analisis de orina","sedimento urinario","urinanalytik"],
"capillary-blood-smear":["blood smear","blood smears","blood film","blood films","capillary sampling","frotis sanguineo","puncion capilar","blutausstrich","peripheral blood films","extension de sangre periferica","peripherer blutausstrich"],
"uv-vis-spectrophotometry":["UV-Vis","UV/Vis","spectrophotometry","espectrofotometria","spektrophotometrie"],
"bradford-protein":["Bradford","protein quantification","cuantificacion de proteinas"],
"gravimetry":["gravimetry","gravimetria","gravimetrie"],
"redox-complexometric-titration":["redox","EDTA","complexometric","complexometria","komplexometrie"],
"lipid-extraction":["Soxhlet","lipid extraction","extraccion de lipidos"],
"ir-spectroscopy":["infrared spectroscopy","espectroscopia infrarroja","infrarotspektroskopie","IR spectroscopy","IR spektroskopie"],
"thermometer-calibration":["thermometer calibration","calibracion de termometros","thermometerkalibrierung"],
"pipette-maintenance":["micropipette","micropipettes","micropipeta","micropipetas","mikropipetten"],
"ph-measurement":["pH meter","pH-metro","pH measurement","medicion de ph","ph messung"],
"volumetric-measurement":["volumetric glassware","volumetry","volumetria","material volumetrico","volumenmessung"],
"analytical-weighing":["analytical balance","balanza analitica","analysenwaage"],
"academic-sops":["SOP writing","elaboracion de PNT","erstellung von SOPs"],
"refractometry":["refractometer","refractometry","refractometro","refractometria","refraktometrie"],
"buccal-cytology":["buccal cytology","citologia exfoliativa","exfoliativzytologie"]
};
export const gaps=[
{id:"primary-culture",terms:["primary cell culture","primary cell cultures","primare zellkultur","primaren zellkulturen","primarzellkultur","cultivo celular primario","cultivos celulares primarios"],label:{es:"Cultivo de células primarias",en:"Primary cell culture",de:"Primärzellkultur"}},
{id:"animal-live",terms:["umgang mit versuchstieren","handling of laboratory animals","manejo de animales de experimentacion"],label:{es:"Experiencia en manejo de animales de experimentación",en:"Laboratory animal handling experience",de:"Erfahrung im Umgang mit Versuchstieren"}},
{id:"animal-authorisation",terms:["animal experimentation licence","animal experimentation license","versuchstierkunde nachweis","autorizacion de experimentacion animal"],label:{es:"Habilitación en experimentación animal",en:"Animal experimentation authorisation",de:"Befähigungsnachweis in der Versuchstierkunde"}},
{id:"pcr-variants-practice",terms:["RT-PCR","reverse transcription PCR","PCR transcriptasa inversa","multiplex PCR","PCR multiplex","nested PCR","PCR anidada","PCR in situ","PCR-SSO","PCR-SSP"],label:{es:"Experiencia práctica con variantes específicas de PCR",en:"Hands-on experience with specific PCR variants",de:"Praktische Erfahrung mit spezifischen PCR-Varianten"}},
{id:"qpcr",terms:["qPCR","RT-qPCR","real time PCR","Echtzeit PCR","quantitative Echtzeit PCR","PCR en tiempo real","quantitative PCR","PCR cuantitativa"],label:{es:"PCR cuantitativa en tiempo real (qPCR)",en:"Quantitative real-time PCR (qPCR)",de:"Quantitative Echtzeit-PCR (qPCR)"}},
{id:"gmp",terms:["GMP","cGMP","BPF","good manufacturing practice","buenas practicas de fabricacion","gute herstellungspraxis","cleanroom","sala limpia","reinraum"],label:{es:"GMP / salas limpias",en:"GMP / cleanrooms",de:"GMP / Reinraum"}},
{id:"lal",terms:["LAL","endotoxin","endotoxins","endotoxinas","endotoxine"],label:{es:"LAL / endotoxinas",en:"LAL / endotoxins",de:"LAL / Endotoxine"}},
{id:"bioburden",terms:["bioburden","pharmacopoeial sterility","sterility testing","esterilidad farmacopeica","sterilitatstest","arzneibuch"],label:{es:"Bioburden / ensayos farmacopéicos de esterilidad",en:"Bioburden / pharmacopoeial sterility tests",de:"Bioburden / Arzneibuch-Sterilitätsprüfung"}},
{id:"mtl",terms:["MTL","MTLA","anerkennung","berufserlaubnis","clinical registration","professional registration"],label:{es:"Reconocimiento o habilitación profesional",en:"Professional recognition or registration",de:"Berufsanerkennung / Berufserlaubnis"}},
{id:"hplc",terms:["HPLC","UHPLC","UPLC","GC-MS","LC-MS"],label:{es:"HPLC / técnicas cromatográficas instrumentales específicas",en:"HPLC / specific instrumental chromatography",de:"HPLC / spezifische instrumentelle Chromatografie"}},
{id:"language",terms:["German B2","Deutsch B2","aleman B2","German C1","Deutsch C1","aleman C1","English C1","Englisch C1","ingles C1"],label:{es:"Nivel lingüístico solicitado",en:"Requested language proficiency",de:"Gefordertes Sprachniveau"}}
];
const norm=s=>String(s).replace(/ß/g,"ss").normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function contains(text,term){const q=norm(term);return q.length>=2&&(' '+text+' ').includes(' '+q+' ');}
export function analyse(data,offer){
 const context=interpret(offer),matches=new Map(),allowed=new Set(data.skills.map(s=>s.id)),notRequired=[...context.notRequired];
 // Split comma-separated requirements for term-level modality; preserve full clauses for task interpretation.
 const chunks=requirementRows(offer).map(({passage,priority})=>({text:norm(passage),passage:passage.slice(0,400),priority}));
 const weight={required:4,duty:3,preferred:1,unspecified:2,'not-required':0};
 const termHits=terms=>{
   const rows=[];for(const term of terms)for(const chunk of chunks)if(contains(chunk.text,term))rows.push({...chunk,term});
   return rows;
 };
 for(const s of data.skills){
   const terms=[...(aliases[s.id]||[]),...(s.aliases||[]),...['es','en','de'].map(l=>s.locales[l].name)],rows=termHits(terms).filter(row=>s.id!=='hacat'||! /\b(?:primary cell cultures?|primar\w* zellkultur\w*|primarzellkultur\w*|cultivos? celulares? primarios?)\b/.test(row.text)).filter(row=>s.id!=='pcr'||!/\b(?:q\s*pcr|rt\s*(?:q\s*)?pcr|real time pcr|echtzeit pcr|quantitative pcr|quantitative real time pcr|quantitative echtzeit pcr|pcr en tiempo real|pcr cuantitativa|pcr\s+(?:ss[op]|multiplex|anidada|nested|in situ)|(?:multiplex|nested|in situ|reverse transcription)\s+pcr|pcr transcriptasa inversa)\b/.test(row.text));
   if(!rows.length)continue;
   const best=strongest(rows);if(best.priority==='not-required'){notRequired.push({id:s.id,label:Object.fromEntries(['es','en','de'].map(l=>[l,s.locales[l].name])),priority:best.priority,passage:best.passage});continue;}
   const found=[...new Set(rows.filter(x=>x.priority!=='not-required').map(x=>x.term))];
   matches.set(s.id,{id:s.id,terms:found,score:8+Math.min(found.length,3)+weight[best.priority],priority:best.priority,kind:'direct',reasons:[],passage:best.passage});
 }
 for(const hit of context.hits){for(const [i,id] of hit.skills.entries()){
   if(!allowed.has(id)||notRequired.some(x=>x.id===id)&&!matches.has(id))continue;
   if(id==='pcr'&&/\b(?:q\s*pcr|rt\s*(?:q\s*)?pcr|real time pcr|echtzeit pcr|quantitative pcr|quantitative real time pcr|quantitative echtzeit pcr|pcr en tiempo real|pcr cuantitativa|pcr\s+(?:ss[op]|multiplex|anidada|nested|in situ)|(?:multiplex|nested|in situ|reverse transcription)\s+pcr|pcr transcriptasa inversa)\b/.test(norm(hit.passage))&&!matches.has(id))continue;
   const row=matches.get(id)||{id,terms:[],score:0,kind:hit.fieldContext?'field':'related',reasons:[],priority:hit.priority,passage:hit.passage};
   if(row.kind==='field'&&!hit.fieldContext)row.kind='related';row.score+=Math.max(1,5-i)+weight[hit.priority];row.reasons.push(hit.id);row.priority=strongest([row,hit]).priority;matches.set(id,row);
 }}
 const ranked=[...matches.values()].sort((a,b)=>b.score-a.score||Number(b.kind==='direct')-Number(a.kind==='direct')||a.id.localeCompare(b.id));
 const text=norm(chunks.filter(x=>x.priority!=='not-required').map(x=>x.passage).join(' ')),roleHints={analytical:/\b(?:instrumentelle analytik|analytische chemie|analysengerat\w*|analytical chemistry|instrumental analysis|analisis fisicoquimic\w*|ensayos fisicoquimic\w*|quimica analitica)\b/,food:/\b(?:food laboratory|food microbiology|lebensmittelmikrobiologie|industria alimentaria|microbiologia alimentaria)\b/,environment:/\b(?:biomass analysis|biomasseanalytik|analisis de biomasa)\b/,clinical:/\b(?:klinische chemie|clinical diagnostics|diagnostico clinico)\b/};
 const routeScores=Object.entries(data.routes).map(([id,r])=>[id,ranked.filter(x=>r.skills.includes(x.id)).reduce((n,x)=>n+x.score,0)+(roleHints[id]?.test(text)?24:0)]).sort((a,b)=>b[1]-a[1]);
 const gapHits=[];for(const g of gaps){const rows=termHits(g.terms).filter(row=>!(g.id==='mtl'&&context.clinical.researchAlternative&&/\b(?:mtla|mtl)\b/.test(row.text)&&!/\b(?:anerkennung|berufserlaubnis|clinical registration|professional registration)\b/.test(row.text)));if(!rows.length)continue;const best=strongest(rows),item={...g,priority:best.priority,passage:best.passage};if(best.priority==='not-required')notRequired.push(item);else gapHits.push(item);}
 return {matches:ranked,gaps:[...gapHits,...context.gaps],notRequired,route:context.school?'school':context.clinical.medical?'clinical':context.clinical.researchAlternative?'research':routeScores[0]?.[1]>0?routeScores[0][0]:'general',context:context.hits,clinical:context.clinical,factIds:context.factIds};
}
// CV selection is a separate, deterministic policy; it does not change fit verdicts.
const evidenceLevel=s=>s.locales.es.level;
const evidenceRank=s=>({
 'Prácticas de laboratorio':4,'Práctica académica':3,'Curso con prácticas supervisadas':3,
 'Formación reglada':2,'Formación complementaria':1
})[evidenceLevel(s)]||0;
const pendingEvidence=s=>s.review?.verification==='previous-entry-pending-source-reopen';
const weakerScope=s=>pendingEvidence(s)||s.review?.verification==='group-work-context';
const referenceRank=s=>['original-reference','reference-supported-participation'].includes(s.review?.verification)?2:s.review?.verification?1:0;
const requirementRank=h=>({required:4,duty:3,unspecified:2,preferred:1})[h.priority]||0;
const relationRank=h=>({direct:3,related:2,field:1})[h.kind]||0;
export function recommendCVSkills(data,result,limit=MAX_SKILLS){
 if(!result||!Number.isInteger(limit)||limit<1)return [];
 const catalogue=new Map(data.skills.map(s=>[s.id,s])),route=new Set(focusRoutes(data)[result.route]?.skills||[]);
 const excluded=new Set((result.notRequired||[]).map(h=>h.id));
 const matches=new Map();
 for(const h of result.matches||[]){if(!catalogue.has(h.id)||h.priority==='not-required'||(excluded.has(h.id)&&h.kind!=='direct'))continue;if(!matches.has(h.id))matches.set(h.id,h);}
 // An explicit required/duty technique precedes thematic associations. Evidence
 // level and provenance break ties; related context never becomes an exact match.
 const tier=h=>h.kind==='direct'?(h.priority==='required'||h.priority==='duty'?4:3):h.kind==='related'?2:1;
 return [...matches.values()].sort((a,b)=>{
  const x=catalogue.get(a.id),y=catalogue.get(b.id);
  return tier(b)-tier(a)||requirementRank(b)-requirementRank(a)||
   Number(weakerScope(x))-Number(weakerScope(y))||evidenceRank(y)-evidenceRank(x)||
   referenceRank(y)-referenceRank(x)||Number(route.has(b.id))-Number(route.has(a.id))||
   relationRank(b)-relationRank(a)||(b.score||0)-(a.score||0)||a.id.localeCompare(b.id);
 }).slice(0,limit).map(h=>h.id);
}
export function selectIds(data,ids){
 const allowed=new Set(data.skills.map(s=>s.id)),unique=[...new Set(ids)];
 if(unique.length===0||unique.length>MAX_SKILLS||unique.some(id=>!allowed.has(id)))throw Error('Invalid selection');
 return unique;
}
const messages={
es:{intro:"Técnico de laboratorio con dos titulaciones oficiales españolas de FP.",focus:"Selección de competencias según su contexto de adquisición",fallback:["Prácticas FCT en inmunología y biología molecular.","Prácticas Erasmus+ en análisis de biomasa."],academic:"Formación y prácticas según el nivel indicado",labels:{food:"Técnico de laboratorio | Microbiología alimentaria",environment:"Técnico de laboratorio | Medioambiente y biomasa",quality:"Técnico de laboratorio | Calidad y metrología"}},
en:{intro:"Laboratory technician with two official Spanish vocational qualifications.",focus:"Selected skills grouped by training and placement context",fallback:["FCT placement in immunology and molecular biology.","Erasmus+ placement in biomass analysis."],academic:"Training and practical work at the indicated level",labels:{food:"Laboratory Technician | Food Microbiology",environment:"Laboratory Technician | Environment and Biomass",quality:"Laboratory Technician | Quality and Metrology"}},
de:{intro:"Laborfachkraft mit zwei offiziellen spanischen Berufsabschlüssen.",focus:"Ausgewählte Kompetenzen nach Ausbildungskontext",fallback:["FCT-Praktikum in Immunologie und Molekularbiologie.","Erasmus+-Praktikum in der Biomasseanalytik."],academic:"Ausbildung und praktische Übungen auf dem angegebenen Niveau",labels:{food:"Laborfachkraft | Lebensmittelmikrobiologie",environment:"Laborfachkraft | Umwelt und Biomasse",quality:"Laborfachkraft | Qualität und Messtechnik"}}
};
// Use localized, catalogue-backed names only; describe practice and theory separately.
function tailoredProfile(lang,skills,intro){
 const copy=({
 es:{placement:'Prácticas en',academic:'Práctica académica en',supervised:'Curso con prácticas supervisadas en',theory:'Formación reglada en',complement:'Formación complementaria en'},
 en:{placement:'Laboratory placements in',academic:'Academic practical training in',supervised:'Supervised course practice in',theory:'Vocational training in',complement:'Additional training in'},
 de:{placement:'Laborpraktika in',academic:'Praktische Ausbildung in',supervised:'Betreute Kurspraktika in',theory:'Berufsausbildung in',complement:'Zusatzqualifikation in'}
 })[lang];
 const kinds={'Prácticas de laboratorio':'placement','Práctica académica':'academic','Curso con prácticas supervisadas':'supervised','Formación reglada':'theory','Formación complementaria':'complement'};
 const groups=new Map();
 for(const s of skills){if(weakerScope(s))continue;const kind=kinds[evidenceLevel(s)];if(!kind)continue;if(!groups.has(kind))groups.set(kind,[]);groups.get(kind).push(s.locales[lang].name);}
 const joinNames=names=>names.length<2?names.join(''):names.slice(0,-1).join(', ')+({es:' y ',en:' and ',de:' und '})[lang]+names.at(-1);
 let profile=intro;
 // Prioritize the first ranked evidence group, then a different level if space permits.
 for(const [kind,names] of [...groups].slice(0,2)){
  const unique=[...new Set(names)];let chosen=[];
  for(const name of unique.slice(0,3)){const next=[...chosen,name],candidate=profile+' '+copy[kind]+' '+joinNames(next)+'.';if(candidate.length>235)break;chosen=next;}
  if(chosen.length)profile+=' '+copy[kind]+' '+joinNames(chosen)+'.';
 }
 return profile;
}
export function compose(data,cv,lang,route,ids,contact=''){
 if(!['es','en','de'].includes(lang))throw Error('Invalid language');
 ids=selectIds(data,ids);
 if(route!=='general'&&!focusRoutes(data)[route])throw Error('Invalid role');
 const role=({food:'pharma',environment:'analytical',quality:'analytical',school:'general'})[route]||route;
 const m=messages[lang],base=cv[lang].variants[role],skills=ids.map(id=>data.skills.find(s=>s.id===id));
 const placed=['La Princesa','Celignis'].map(src=>skills.filter(s=>s.source===src));
 const academic=skills.filter(s=>!['La Princesa','Celignis'].includes(s.source));
 // Compact source-labelled claims avoid turning curriculum topics into hands-on experience.
 const group=(items,compact=false)=>{const groups=new Map();for(const s of items){const v=s.locales[lang],key=v.level+' | '+s.source;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(v);}
 return [...groups].flatMap(([k,v],index)=>{
   // Give the first selected method in each source/level a full, audited description.
   const first=v[0],d=first.detail;
   if(!compact&&index===0&&d&&d.length<=360)return [k+': '+first.name+'. '+d,...(v.length>1?[k+': '+v.slice(1).map(x=>x.name).join('; ')+'.']:[])];
   return [k+': '+v.map(x=>x.name).join('; ')+'.'];
 });};
 const placement=placed.map((arr,i)=>arr.length?group(arr):[m.fallback[i]]);
 if(route==='school')placement[0].push(facts.inventory[lang]);
 const firstIndex=items=>items.length?ids.indexOf(items[0].id):Infinity;
 const order=firstIndex(placed[1])<firstIndex(placed[0])?[1,0]:[0,1];
 const priority=firstIndex(academic)<Math.min(firstIndex(placed[0]),firstIndex(placed[1]))?'academic':order[0]===1?'celignis':'princesa';
 let profile=tailoredProfile(lang,skills,m.intro);
 if(contact.length>150||/[\r\n]/.test(contact)||Array.from(contact).some(c=>c.charCodeAt(0)>255||c.charCodeAt(0)<32))throw Error('Invalid contact');
 if(route==='school')profile=({es:'Técnico de laboratorio con dos titulaciones oficiales españolas de FP y experiencia como instructor de robótica educativa STEM. Formación práctica de laboratorio, complementada con prácticas de organización de material y documentación. Formación básica en prevención de riesgos laborales.',en:'Laboratory technician with two official Spanish vocational qualifications and experience as an educational robotics instructor. Academic laboratory practical training, complemented by placement experience in laboratory organisation and documentation. Basic occupational risk prevention training.',de:'Laborfachkraft mit zwei offiziellen spanischen Berufsabschlüssen und Erfahrung als Dozent für Bildungsrobotik. Praktische Laborausbildung, ergänzt durch Praktikumserfahrung in Labororganisation und Dokumentation. Grundausbildung Arbeitsschutz.'})[lang];
 const variant={subtitle:route==='school'?({es:'Técnico de laboratorio | Apoyo a la enseñanza de ciencias',en:'Laboratory Technician | Science Education Support',de:'Laborfachkraft | Naturwissenschaftlicher Unterricht'})[lang]:m.labels[route]||base.subtitle,profile,placements:placement,academic:group(academic),priority,order,school:route==='school'};
 const compactPlacements=placed.map((arr,i)=>arr.length?group(arr,true):[m.fallback[i]]);if(route==='school')compactPlacements[0].push(facts.inventory[lang]);
 return {lang,role,route,ids,contact,variant,compactVariant:{...variant,placements:compactPlacements,academic:group(academic,true)}};
}
export function composeExtended(data,cv,lang,route,ids,contact=''){
 const unique=[...new Set(ids)],allowed=new Set(data.skills.map(s=>s.id));
 if(!unique.length||unique.some(id=>!allowed.has(id)))throw Error('Invalid extended selection');
 // Keep the introductory CV concise. The complete selection is retained in the appendix.
 return {...compose(data,cv,lang,route,unique.slice(0,8),contact),extendedIds:unique};
}
export function generateExtended(data,cv,custom){
 if(!custom.extendedIds?.length)throw Error('Missing extended CV selection');
 const files=buildDossiers(p=>p.endsWith('common-evidence.json')?JSON.stringify(data):p.endsWith('cv.json')?JSON.stringify(cv):'',custom);
 const values=Object.values(files),count=Number(values[0]?.match(/\/Count (\d+)/)?.[1]);
 if(values.length!==1||!values[0].startsWith('%PDF-1.4')||!(count>2))throw Error('Invalid extended PDF');
 return values[0];
}
export function generate(data,cv,custom){
 const files=buildDossiers(p=>p.endsWith('common-evidence.json')?JSON.stringify(data):p.endsWith('cv.json')?JSON.stringify(cv):'',custom);
 const values=Object.values(files);if(values.length!==1||!values[0].startsWith('%PDF-1.4')||!values[0].includes('/Count 2'))throw Error('Invalid output');
 return values[0];
}
