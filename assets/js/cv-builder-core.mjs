import {buildDossiers} from './cv-pdf-engine.mjs?v=ddef0cd70c4a';
import {interpret,focusRoutes,facts,clauses,requirementRows,modality,strongest,cellMediaContext} from './cv-context.mjs?v=7b75f610a65d';
export {focusRoutes,facts};
// Recommended compact selection, NOT a catalogue or export limit.
export const MAX_SKILLS=12;
const aliases={
"haematology":["hematologia","hematology","haematology","hamatologie","hemograma","blood count","blutbild"],
"biochemistry":["bioquimica clinica","clinical chemistry","clinical biochemistry","klinische chemie","klinische biochemie"],
"clinical-microbiology":["microbiologia clinica","clinical microbiology","klinische mikrobiologie"],
"immunodiagnostics":["inmunodiagnostico","immunodiagnostics","immundiagnostik","flow cytometry","citometria de flujo","durchflusszytometrie","FACS","immunophenotyping","inmunofenotipado","immunphanotypisierung"],
"sample-management":["gestion de muestras","procesamiento de muestras biologicas","sample handling","sample management","probenmanagement"],
"rna-extraction":["extraccion de arn","rna extraction","rna isolation","rna extraktion","rna isolierung","isolation of ribonucleic acid","rna purification","purificacion de arn","aislamiento de arn","rna aufreinigung"],
"pcr":["PCR","polymerase chain reaction","reaccion en cadena de la polimerasa","polymerase chain reaction amplification","polymerase kettenreaktion"],
"electrophoresis":["electroforesis","electrophoresis","elektrophorese","agarose gel","gel de agarosa"],
"genotyping":["genotipado","genotyping","genotypisierung"],
"western-blot":["western blot","immunoblot"],
"hacat":["HaCaT","cultivo celular","cell culture","zellkultur","adherent cell","adherent mammalian cell culture","cultivo de celulas adherentes","cultivos celulares adherentes","cultivo celular adherente","pases celulares","adharente zellkultur"],
"cytokine-culture":["cytokine stimulation","estimulacion con citocinas","zytokinstimulation"],
"human-samples":["human samples","muestras humanas","humanproben","sangre periferica","buffy coat","peripheral blood","blood serum"],
"cd4-cd14":["PBMC","CD4","CD14","peripheral blood mononuclear cells"],
"elisa":["ELISA","enzyme linked immunosorbent assay","ensayo inmunoabsorbente ligado a enzimas","enzymgebundener immunadsorptionstest"],
"ihc":["inmunohistoquimica","immunohistochemistry","immunhistochemie","IHC"],
"if":["inmunofluorescencia","immunofluorescence","immunfluoreszenz"],
"animal-samples":["muestras y tejidos murinos","muestras murinas","tejidos murinos","murine tissues","murine samples"],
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
"glp-sop":["GLP","BPL","good laboratory practice","SOP","SOPs","PNT","standard operating procedures","procedimientos normalizados","procedimientos normalizados de trabajo","buenas practicas de laboratorio","arbeitsanweisungen"],
"internal-qc":["internal quality control","control interno de calidad","interne qualitatskontrolle","statistical quality control"],
"technical-documentation":["technical documentation","documentacion tecnica","technische dokumentation"],
"traceability":["traceability","trazabilidad","ruckverfolgbarkeit"],
"titration":["titration","valoracion acido base","saure base titration"],
"conductimetry":["conductivity","conductimetry","conductimetria","leitfahigkeit","potentiometry","potenciometria"],
"antibiogram":["antibiogram","antibiograma","antibiogramm","disk diffusion","disc diffusion","difusion en disco"],
"microscopy":["microscopy","microscopia","mikroskopie"],
"membrane-filtration":["membrane filtration","filtracion por membrana","filtracion de membrana","membranfiltration"],
"microbial-environmental-sampling":["environmental monitoring","monitorizacion microbiologica","monitorizacion ambiental","control microbiologico ambiental","umgebungsmonitoring","RODAC","contact plates","settle plates","placas de sedimentacion","abklatschplatten","sedimentationsplatten","swabs","hisopos","tupfer"],
"microbial-enumeration":["CFU","UFC","KBE","colony counting","plate count","microbial enumeration","recuento de colonias","keimzahlbestimmung","viable colony count","recuento de colonias viables","lebendkeimzahl"],
"microbial-staining":["gram staining","tincion de gram","gram farbung","endospore staining"],
"culture-media-preparation":["media preparation","culture media","preparacion de medios","medios de cultivo","nahrmedien","autoclave","autoclaving","autoklavieren","autoclavado","aseptic techniques","tecnicas asepticas","aseptische techniken","prepare growth media","preparation of nutrient media","preparar medios nutritivos","nahrmedien herstellen"],
"food-microbiology":["food microbiology","microbiologia alimentaria","lebensmittelmikrobiologie"],
"microbial-isolation-identification":["microbial identification","bacterial identification","identificacion microbiologica","identificacion bacteriana","API 20 E","keimisolierung"],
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
{id:"bioburden",terms:["bioburden","biocarga","ensayos de esterilidad","pharmacopoeial sterility","sterility testing","esterilidad farmacopeica","sterilitatstest","arzneibuch"],label:{es:"Bioburden / ensayos farmacopéicos de esterilidad",en:"Bioburden / pharmacopoeial sterility tests",de:"Bioburden / Arzneibuch-Sterilitätsprüfung"}},
{id:"mtl",terms:["MTL","MTLA","anerkennung","berufserlaubnis","clinical registration","professional registration"],label:{es:"Reconocimiento o habilitación profesional",en:"Professional recognition or registration",de:"Berufsanerkennung / Berufserlaubnis"}},
{id:"hplc",terms:["HPLC","UHPLC","UPLC","GC-MS","LC-MS"],label:{es:"HPLC / técnicas cromatográficas instrumentales específicas",en:"HPLC / specific instrumental chromatography",de:"HPLC / spezifische instrumentelle Chromatografie"}},
{id:"maldi-tof",terms:["MALDI-TOF","MALDI TOF"],label:{es:"Experiencia con MALDI-TOF",en:"MALDI-TOF experience",de:"Erfahrung mit MALDI-TOF"}},
{id:"crispr",terms:["CRISPR","CRISPR-Cas9"],label:{es:"Edición genética mediante CRISPR",en:"CRISPR gene editing",de:"Geneditierung mit CRISPR"}},
{id:"language",terms:["German B2","Deutsch B2","aleman B2","German C1","Deutsch C1","aleman C1","English C1","Englisch C1","ingles C1"],label:{es:"Nivel lingüístico solicitado",en:"Requested language proficiency",de:"Gefordertes Sprachniveau"}}
];
const norm=s=>String(s).replace(/ß/g,"ss").normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function contains(text,term){const q=norm(term);return q.length>=2&&(' '+text+' ').includes(' '+q+' ');}
// A named PCR variant must not hide a separately requested conventional PCR.
const variantPCR=/\b(?:q\s*pcr|rt\s*(?:q\s*)?pcr|real time pcr|echtzeit pcr|quantitative pcr|quantitative real time pcr|quantitative echtzeit pcr|pcr en tiempo real|pcr cuantitativa|pcr\s+(?:ss[op]|multiplex|anidada|nested|in situ)|(?:multiplex|nested|in situ|reverse transcription)\s+pcr|pcr transcriptasa inversa)\b/g;
const conventionalPCR=text=>!text.match(variantPCR)||/\bpcr\b|\bpolymerase chain reaction\b|\breaccion en cadena de la polimerasa\b|\bpolymerase kettenreaktion\b/.test(text.replace(variantPCR,' '));
// Only simple OR alternatives with an exact documented institutional method
// are resolved automatically. Compound or ambiguous alternatives remain open.
function satisfiedMethodAlternative(data,passage){
 const n=norm(passage);
 if(!/\b(?:or|oder|o)\b/.test(n)||/\b(?:and|und|y|et|years?|jahre|anos|degree|doctorate|phd|doctorado|promotion|doktorgrad|studium|qualification|anerkennung)\b/.test(n))return '';
 const options=n.split(/\s+(?:or|oder|o)\s+/);
 for(const option of options){
  const t=option.replace(/\b(?:experience (?:with|in)|experiencia (?:en|con)|erfahrung mit|knowledge of|kenntnisse in|is required|ist erforderlich|es obligatorio|es obligatoria|required|mandatory|essential|obligatori[oa]s?|imprescindible|erforderlich|zwingend|experience|experiencia|erfahrung)\b/g,' ').replace(/\s+/g,' ').trim();
  if(!t||gaps.some(g=>g.terms.some(q=>contains(t,q))))continue;
  if(data.skills.some(s=>s.locales.es.level==='Prácticas de laboratorio'&&[...(aliases[s.id]||[]),...(s.aliases||[]),...['es','en','de'].map(l=>s.locales[l].name)].some(a=>norm(a)===t)))return t;
 }
 return '';
}
export function analyse(data,offer){
 const context=interpret(offer),matches=new Map(),allowed=new Set(data.skills.map(s=>s.id)),notRequired=[...context.notRequired],coveredPassages=new Set();
 // Split comma-separated requirements for term-level modality; preserve full clauses for task interpretation.
 const chunks=requirementRows(offer).map(({passage,priority})=>({text:(priority==='required'&&satisfiedMethodAlternative(data,passage))||norm(passage),passage:passage.slice(0,400),priority}));
 const weight={required:4,duty:3,preferred:1,unspecified:2,'not-required':0};
 const termHits=terms=>{
   const rows=[];for(const term of terms)for(const chunk of chunks)if(contains(chunk.text,term))rows.push({...chunk,term});
   return rows;
 };
 for(const s of data.skills){
   const terms=[...(aliases[s.id]||[]),...(s.aliases||[]),...['es','en','de'].map(l=>s.locales[l].name)],rows=termHits(terms).filter(row=>s.id!=='culture-media-preparation'||!cellMediaContext(row.text)).filter(row=>s.id!=='hacat'||! /\b(?:primary cell cultures?|primar\w* zellkultur\w*|primarzellkultur\w*|cultivos? celulares? primarios?)\b/.test(row.text)).filter(row=>s.id!=='pcr'||(conventionalPCR(row.text)&&(!/\b(?:laboratory layout|lab design|laborplanung|diseno de laboratorios?|areas? pre pcr|pre pcr and post pcr|pre pcr y post pcr)\b/.test(row.text)||/\bpcr\b/.test(row.text.replace(/\b(?:pre|post) pcr\b/g,' ')))));
   if(!rows.length)continue;
   for(const row of rows)coveredPassages.add(row.passage);
   const best=strongest(rows);if(best.priority==='not-required'){notRequired.push({id:s.id,label:Object.fromEntries(['es','en','de'].map(l=>[l,s.locales[l].name])),priority:best.priority,passage:best.passage});continue;}
   const found=[...new Set(rows.filter(x=>x.priority!=='not-required').map(x=>x.term))];
   matches.set(s.id,{id:s.id,terms:found,score:8+Math.min(found.length,3)+weight[best.priority],priority:best.priority,kind:'direct',reasons:[],passage:best.passage});
 }
 for(const hit of context.hits){for(const [i,id] of hit.skills.entries()){
   if(!allowed.has(id)||notRequired.some(x=>x.id===id)&&!matches.has(id))continue;
   if(id==='pcr'&&!conventionalPCR(norm(hit.passage))&&!matches.has(id))continue;
   const row=matches.get(id)||{id,terms:[],score:0,kind:hit.fieldContext?'field':'related',reasons:[],priority:hit.priority,passage:hit.passage};
   if(row.kind==='field'&&!hit.fieldContext)row.kind='related';row.score+=Math.max(1,5-i)+weight[hit.priority];row.reasons.push(hit.id);row.priority=strongest([row,hit]).priority;matches.set(id,row);
 }}
 const ranked=[...matches.values()].sort((a,b)=>b.score-a.score||Number(b.kind==='direct')-Number(a.kind==='direct')||a.id.localeCompare(b.id));
 const text=norm(chunks.filter(x=>x.priority!=='not-required').map(x=>x.passage).join(' ')),roleHints={analytical:/\b(?:instrumentelle analytik|analytische chemie|analysengerat\w*|analytical chemistry|instrumental analysis|analisis fisicoquimic\w*|ensayos fisicoquimic\w*|quimica analitica)\b/,food:/\b(?:food laboratory|food microbiology|lebensmittelmikrobiologie|industria alimentaria|microbiologia alimentaria)\b/,environment:/\b(?:biomass analysis|biomasseanalytik|analisis de biomasa)\b/,clinical:/\b(?:klinische chemie|clinical diagnostics|diagnostico clinico)\b/};
 const routeScores=Object.entries(data.routes).map(([id,r])=>[id,ranked.filter(x=>r.skills.includes(x.id)).reduce((n,x)=>n+x.score,0)+(roleHints[id]?.test(text)?24:0)]).sort((a,b)=>b[1]-a[1]);
 const gapHits=[];for(const g of gaps){const rows=termHits(g.terms).filter(row=>!(g.id==='mtl'&&context.clinical.researchAlternative&&/\b(?:mtla|mtl)\b/.test(row.text)&&!/\b(?:anerkennung|berufserlaubnis|clinical registration|professional registration)\b/.test(row.text)));if(!rows.length)continue;for(const row of rows)coveredPassages.add(row.passage);const best=strongest(rows),item={...g,priority:best.priority,passage:best.passage};if(best.priority==='not-required')notRequired.push(item);else gapHits.push(item);}
 return {coveredPassages:[...coveredPassages],matches:ranked,gaps:[...gapHits,...context.gaps],notRequired,route:context.school?'school':context.clinical.medical?'clinical':context.clinical.researchAlternative||context.clinical.researchRole?'research':context.clinical.pharmaRole?'pharma':routeScores[0]?.[1]>0?routeScores[0][0]:'general',context:context.hits,clinical:context.clinical,factIds:context.factIds};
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
 if(unique.length===0||unique.some(id=>!allowed.has(id)))throw Error('Invalid selection');
 return unique;
}
const messages={
es:{intro:"Técnico de laboratorio con dos titulaciones oficiales españolas de FP.",focus:"Selección de competencias según su contexto de adquisición",fallback:["Prácticas FCT en inmunología y biología molecular.","Prácticas Erasmus+ en análisis de biomasa."],academic:"Formación y prácticas según el nivel indicado",labels:{food:"Técnico de laboratorio | Microbiología alimentaria",environment:"Técnico de laboratorio | Medioambiente y biomasa",quality:"Técnico de laboratorio | Calidad y metrología"}},
en:{intro:"Laboratory technician with two official Spanish vocational qualifications.",focus:"Selected skills grouped by training and placement context",fallback:["FCT placement in immunology and molecular biology.","Erasmus+ placement in biomass analysis."],academic:"Training and practical work at the indicated level",labels:{food:"Laboratory Technician | Food Microbiology",environment:"Laboratory Technician | Environment and Biomass",quality:"Laboratory Technician | Quality and Metrology"}},
de:{intro:"Laborfachkraft mit zwei offiziellen spanischen Berufsabschlüssen.",focus:"Ausgewählte Kompetenzen nach Ausbildungskontext",fallback:["FCT-Praktikum in Immunologie und Molekularbiologie.","Erasmus+-Praktikum in der Biomasseanalytik."],academic:"Ausbildung und praktische Übungen auf dem angegebenen Niveau",labels:{food:"Laborfachkraft | Lebensmittelmikrobiologie",environment:"Laborfachkraft | Umwelt und Biomasse",quality:"Laborfachkraft | Qualität und Messtechnik"}}
};
// Use localized, catalogue-backed names only; describe practice and theory separately.
function tailoredProfile(lang,skills,intro,maxLength=235,maxGroups=2){
 const copy=({
 es:{placement:'Prácticas en',academic:'Práctica académica en',supervised:'Formación práctica complementaria en',theory:'Formación reglada en',complement:'Formación complementaria en'},
 en:{placement:'Laboratory placements in',academic:'Academic practical training in',supervised:'Additional practical training in',theory:'Vocational training in',complement:'Additional training in'},
 de:{placement:'Laborpraktika in',academic:'Praktische Ausbildung in',supervised:'Ergänzende praktische Ausbildung in',theory:'Berufsausbildung in',complement:'Zusatzqualifikation in'}
 })[lang];
 const kinds={'Prácticas de laboratorio':'placement','Práctica académica':'academic','Curso con prácticas supervisadas':'supervised','Formación reglada':'theory','Formación complementaria':'complement'};
 const groups=new Map();
 for(const s of skills){if(weakerScope(s))continue;const kind=kinds[evidenceLevel(s)];if(!kind)continue;if(!groups.has(kind))groups.set(kind,[]);groups.get(kind).push(s.locales[lang].name);}
 const joinNames=names=>names.length<2?names.join(''):names.slice(0,-1).join(', ')+({es:' y ',en:' and ',de:' und '})[lang]+names.at(-1);
 let profile=intro;
 // Prioritize the first ranked evidence group, then a different level if space permits.
 for(const [kind,names] of [...groups].slice(0,maxGroups)){
  const unique=[...new Set(names)];let chosen=[];
  for(const name of unique.slice(0,3)){const next=[...chosen,name],candidate=profile+' '+copy[kind]+' '+joinNames(next)+'.';if(candidate.length>maxLength)break;chosen=next;}
  if(chosen.length)profile+=' '+copy[kind]+' '+joinNames(chosen)+'.';
 }
 return profile;
}
const cvLevel=(s,lang)=>s.locales.es.level==='Curso con prácticas supervisadas'?({es:'Formación práctica complementaria',en:'Additional practical training',de:'Ergänzende praktische Ausbildung'})[lang]:s.locales[lang].level;
export function compose(data,cv,lang,route,ids,contact=''){
 if(!['es','en','de'].includes(lang))throw Error('Invalid language');
 ids=selectIds(data,ids);
 if(route!=='general'&&!focusRoutes(data)[route])throw Error('Invalid role');
 const role=({food:'pharma',environment:'analytical',quality:'analytical',school:'general'})[route]||route;
 const m=messages[lang],base=cv[lang].variants[role],skills=ids.slice(0,MAX_SKILLS).map(id=>data.skills.find(s=>s.id===id));
 const placed=['La Princesa','Celignis'].map(src=>skills.filter(s=>s.source===src));
 const academic=skills.filter(s=>!['La Princesa','Celignis'].includes(s.source));
 // Compact source-labelled claims avoid turning curriculum topics into hands-on experience.
 const group=(items,compact=false,placement=false)=>{const groups=new Map();for(const s of items){const v=s.locales[lang],key=cvLevel(s,lang)+' | '+s.source;if(!groups.has(key))groups.set(key,[]);groups.get(key).push({...v,detail:weakerScope(s)?'':v.detail});}
 return [...groups].flatMap(([k,v],index)=>{
   // Give the first selected method in each source/level a full, audited description.
   const first=v[0],d=first.detail;
   if(!compact&&index===0&&d&&d.length<=360&&!/no acredit|no implica|no equivale|no constituye|no autoriza|sin atribuir|sin acreditar|supervisad|no verificado|pendiente|not accredited|not authori[sz]|does not|not imply|not equivalent|not confirmed|not verified|without claiming|supervised|pending|keine |nicht |ohne |beaufsichtigt|betreut|ausstehend/i.test(d))return [(placement?'':k+': ')+first.name+': '+d,...(v.length>1?[v.slice(1).map(x=>x.name).join('; ')+'.']:[])];
   return [(placement?'':k+': ')+v.map(x=>x.name).join('; ')+'.'];
 });};
 const placement=placed.map((arr,i)=>arr.length?group(arr,false,true):[m.fallback[i]]);
 if(route==='school')placement[0].push(facts.inventory[lang]);
 const firstIndex=items=>items.length?ids.indexOf(items[0].id):Infinity;
 const order=firstIndex(placed[1])<firstIndex(placed[0])?[1,0]:[0,1];
 const priority=firstIndex(academic)<Math.min(firstIndex(placed[0]),firstIndex(placed[1]))?'academic':order[0]===1?'celignis':'princesa';
 let profile=tailoredProfile(lang,skills,m.intro);
 if(contact.length>150||/[\r\n]/.test(contact)||Array.from(contact).some(c=>c.charCodeAt(0)>255||c.charCodeAt(0)<32))throw Error('Invalid contact');
 if(route==='school')profile=({es:'Técnico de laboratorio con dos titulaciones oficiales españolas de FP y experiencia como instructor de robótica educativa STEM. Formación práctica de laboratorio, complementada con prácticas de organización de material y documentación. Formación básica en prevención de riesgos laborales.',en:'Laboratory technician with two official Spanish vocational qualifications and experience as an educational robotics instructor. Academic laboratory practical training, complemented by placement experience in laboratory organisation and documentation. Basic occupational risk prevention training.',de:'Laborfachkraft mit zwei offiziellen spanischen Berufsabschlüssen und Erfahrung als Dozent für Bildungsrobotik. Praktische Laborausbildung, ergänzt durch Praktikumserfahrung in Labororganisation und Dokumentation. Grundausbildung Arbeitsschutz.'})[lang];
 const variant={subtitle:route==='school'?({es:'Técnico de laboratorio | Apoyo a la enseñanza de ciencias',en:'Laboratory Technician | Science Education Support',de:'Laborfachkraft | Naturwissenschaftlicher Unterricht'})[lang]:m.labels[route]||base.subtitle,profile,placements:placement,academic:group(academic),priority,order,school:route==='school'};
 const compactPlacements=placed.map((arr,i)=>arr.length?group(arr,true,true):[m.fallback[i]]);if(route==='school')compactPlacements[0].push(facts.inventory[lang]);
 return {lang,role,route,ids,contact,variant,compactVariant:{...variant,placements:compactPlacements,academic:group(academic,true)}};
}
// Editorial presets: independently written profiles and factual experience narratives.
// Tags are highlights; the preset also describes documented background. Manual edits
// or vacancy analysis use the selected-evidence composer instead.
const editorial={
 "presetIds": {
  "general": "hacat cd4-cd14 pcr elisa chnos volatile-matter tga glp-sop internal-qc uv-vis-spectrophotometry microbial-enumeration haematology",
  "clinical": "haematology biochemistry clinical-microbiology immunodiagnostics sample-management urinalysis capillary-blood-smear human-samples cd4-cd14 elisa pcr academic-bacterial-staining",
  "research": "hacat cd4-cd14 human-samples rna-extraction pcr electrophoresis genotyping western-blot elisa ihc if research-lab-organisation",
  "pharma": "microbial-enumeration membrane-filtration microbial-staining academic-sops glp-sop internal-qc traceability technical-documentation instrumentation academic-bacterial-staining academic-serial-dilution research-lab-organisation",
  "food": "food-microbiology microbial-enumeration membrane-filtration lipid-extraction carbohydrate-testing refractometry titratable-acidity ir-spectroscopy bradford-protein glp-sop internal-qc traceability",
  "analytical": "volatile-matter moisture-ash chnos tga instrumentation glp-sop internal-qc uv-vis-spectrophotometry ir-spectroscopy titration gravimetry technical-documentation",
  "environment": "moisture-ash volatile-matter fixed-carbon tga chnos ash-melting bmp fos-tac soil-sampling lab-water-quality membrane-filtration internal-qc",
  "quality": "glp-sop internal-qc technical-documentation traceability instrumentation academic-sops thermometer-calibration pipette-maintenance ph-measurement volumetric-measurement analytical-weighing emergency-equipment",
  "school": "solutions instrumentation research-lab-organisation academic-sops emergency-equipment microscopy ph-measurement volumetric-measurement analytical-weighing occupational-risk-training academic-bacterial-staining automation-robotics-training"
 },
 "profiles": {
  "general": [
   "Técnico de laboratorio con titulaciones oficiales de FP en Sanidad y Química. Combino prácticas FCT en investigación inmunológica y molecular en La Princesa con prácticas Erasmus+ de análisis de biomasa en Celignis. Mi formación en diagnóstico clínico, microbiología y química instrumental complementa una trayectoria orientada al trabajo experimental, la preparación de muestras y la calidad analítica.",
   "Laboratory technician with official Spanish vocational qualifications in health sciences and chemistry. My immunology and molecular biology placement at La Princesa is complemented by Erasmus+ training in biomass analysis at Celignis. Clinical diagnostics coursework and academic microbiology and instrumental chemistry provide a broad foundation for experimental work, sample preparation and analytical quality.",
   "Laborfachkraft mit zwei offiziellen spanischen Berufsabschlüssen in Gesundheit und Chemie. Laborpraktikum in Immunologie und Molekularbiologie bei La Princesa sowie Erasmus+-Praktikum in der Biomasseanalytik bei Celignis. Ausbildung in klinischer Diagnostik, Mikrobiologie und instrumenteller Analytik als Grundlage für Probenvorbereitung, experimentelle Arbeit und analytische Qualität."
  ],
  "clinical": [
   "Técnico Superior en Laboratorio Clínico y Biomédico, con formación en hematología, bioquímica clínica, microbiología e inmunodiagnóstico. Prácticas académicas de frotis sanguíneo, análisis de orina y observación microscópica. En La Princesa participé en el procesamiento de muestras humanas y técnicas inmunológicas y moleculares en un entorno de investigación biomédica.",
   "Laboratory technician with a Spanish higher vocational qualification in clinical and biomedical laboratory work. Training in haematology, clinical chemistry, microbiology and immunodiagnostics, with academic blood-smear, urinalysis and microscopy exercises. My placement at La Princesa involved human sample processing and immunological and molecular methods in biomedical research.",
   "Laborfachkraft mit spanischem höherem Berufsabschluss im klinischen und biomedizinischen Laborbereich. Ausbildung in Hämatologie, klinischer Chemie, Mikrobiologie und Immundiagnostik mit praktischen Übungen zu Blutausstrich, Urinanalytik und Mikroskopie. Praktikum bei La Princesa mit humanen Proben und immunologischen und molekularen Methoden im biomedizinischen Forschungskontext."
  ],
  "research": [
   "Técnico de laboratorio orientado al apoyo experimental en investigación biomédica. Durante las prácticas FCT en La Princesa trabajé con cultivo adherente HaCaT, preparación de PBMC, aislamiento CD4/CD14, extracción de ARN, PCR y ensayos inmunológicos. Complemento esta experiencia con formación en experimentación animal, documentación científica y procedimientos de laboratorio.",
   "Laboratory technician focused on experimental support in biomedical research. My placement at La Princesa involved adherent HaCaT cell culture, PBMC preparation, CD4/CD14 isolation, RNA extraction, PCR and immunological assays. Additional training in animal experimentation and laboratory documentation complements this practical background.",
   "Laborfachkraft mit Schwerpunkt auf experimenteller Unterstützung in der biomedizinischen Forschung. Praktikum bei La Princesa mit adhärenter HaCaT-Zellkultur, PBMC-Aufbereitung, CD4/CD14-Isolierung, RNA-Extraktion, PCR und immunologischen Assays. Ergänzende Ausbildung in Versuchstierkunde und Labordokumentation."
  ],
  "pharma": [
   "Técnico de laboratorio orientado al control microbiológico y de calidad. Formación práctica académica en diluciones, recuento de UFC, filtración de membrana, tinciones y elaboración de PNT. En Celignis trabajé con procedimientos normalizados y autocontrol estadístico interno en análisis de biomasa. Base transferible a entornos farmacéuticos.",
   "Laboratory technician focused on microbiological and quality control. Academic practical training in dilutions, CFU enumeration, membrane filtration, staining and SOP preparation. My Celignis placement involved standard procedures and internal statistical checks in biomass analysis, providing transferable experience for pharmaceutical laboratories.",
   "Laborfachkraft mit Schwerpunkt mikrobiologische Kontrolle und Qualität. Praktische Ausbildungsübungen zu Verdünnungen, Keimzählung, Membranfiltration, Färbungen und SOP-Erstellung. Praktikum bei Celignis mit standardisierten Verfahren und internen statistischen Kontrollen in der Biomasseanalytik; übertragbare Grundlagen für pharmazeutische Labore."
  ],
  "food": [
   "Técnico de laboratorio orientado al análisis de alimentos y al control microbiológico. Formación práctica en diluciones, recuentos, extracción de lípidos, determinaciones fisicoquímicas y análisis espectral; trabajos microbiológicos de alimentos en grupo. Las prácticas analíticas en Celignis aportan experiencia complementaria en procedimientos, registros y controles internos.",
   "Laboratory technician focused on food analysis and microbiological control. Academic practical training in dilutions, enumeration, lipid extraction, physicochemical determinations and spectral analysis, including group food microbiology exercises. My analytical placement at Celignis adds experience with procedures, records and internal controls.",
   "Laborfachkraft mit Schwerpunkt Lebensmittelanalytik und mikrobiologische Kontrolle. Praktische Ausbildung in Verdünnung, Keimzählung, Lipidextraktion, physikalisch-chemischen Bestimmungen und Spektralanalyse; lebensmittelmikrobiologische Gruppenübungen. Ergänzendes Laborpraktikum bei Celignis mit Verfahren, Dokumentation und internen Kontrollen."
  ],
  "analytical": [
   "Técnico en Operaciones de Laboratorio y Técnico Superior en Laboratorio Clínico y Biomédico. Prácticas Erasmus+ en Celignis centradas en análisis de biomasa, con responsabilidad progresiva en materia volátil y trabajo con CHNOS, TGA y controles internos. Formación práctica académica en espectrofotometría UV-Vis, infrarrojo, volumetría, gravimetría y metrología.",
   "Laboratory technician with Spanish vocational qualifications in laboratory operations and clinical and biomedical laboratory work. Erasmus+ placement at Celignis in biomass analysis, with progressive responsibility in volatile matter analysis and work with CHNOS, TGA and internal controls. Academic practical training in UV-Vis, infrared spectroscopy, titration, gravimetry and metrology.",
   "Laborfachkraft mit spanischen Berufsabschlüssen in Laboroperationen sowie klinischer und biomedizinischer Laboranalytik. Erasmus+-Praktikum bei Celignis in der Biomasseanalytik mit zunehmender Verantwortung für flüchtige Bestandteile sowie CHNOS, TGA und internen Kontrollen. Praktische Ausbildung in UV-Vis, IR-Spektroskopie, Titration, Gravimetrie und Messtechnik."
  ],
  "environment": [
   "Técnico de laboratorio con prácticas Erasmus+ en análisis de biomasa y residuos en Celignis. Trabajo con determinaciones de humedad, cenizas, materia volátil, composición elemental y ensayos relacionados con biogás. Formación académica complementaria en muestreo de suelos, análisis de aguas y filtración de membrana, con interés en la caracterización de muestras ambientales.",
   "Laboratory technician with Erasmus+ placement experience in biomass and waste analysis at Celignis. Work on moisture, ash, volatile matter, elemental composition and biogas-related tests. Complementary academic training in soil sampling, water analysis and membrane filtration supports a focus on environmental sample characterisation.",
   "Laborfachkraft mit Erasmus+-Praktikum in der Biomasse- und Abfallanalytik bei Celignis. Arbeit mit Feuchte, Asche, flüchtigen Bestandteilen, Elementaranalytik und biogasbezogenen Untersuchungen. Ergänzende Ausbildung in Bodenprobenahme, Wasseranalytik und Membranfiltration als Grundlage für die Charakterisierung von Umweltproben."
  ],
  "quality": [
   "Técnico de laboratorio con experiencia de prácticas en procedimientos normalizados, controles estadísticos internos y documentación analítica en Celignis. Formación práctica académica en metrología, pesaje, volumetría, calibración docente y elaboración de PNT. Orientado a la consistencia de las mediciones, la organización documental y el cuidado de equipos.",
   "Laboratory technician with placement experience in standard procedures, internal statistical checks and analytical documentation at Celignis. Academic practical training in metrology, weighing, volumetry, educational calibration and SOP preparation. Focused on consistent measurements, documentation and equipment care.",
   "Laborfachkraft mit Praktikumserfahrung in standardisierten Verfahren, internen statistischen Kontrollen und analytischer Dokumentation bei Celignis. Praktische Ausbildung in Messtechnik, Wägen, Volumetrie, Ausbildungskalibrierung und SOP-Erstellung. Schwerpunkt auf konsistenten Messungen, Dokumentation und Gerätepflege."
  ],
  "school": [
   "Técnico de laboratorio con dos titulaciones oficiales españolas de FP y experiencia como instructor de robótica educativa STEM. Formación práctica en preparación de disoluciones, manejo de material, mediciones y procedimientos de laboratorio. Las prácticas en La Princesa y Celignis complementan la experiencia docente con organización de material, documentación y cuidado de equipos.",
   "Laboratory technician with two official Spanish vocational qualifications and experience as a STEM educational robotics instructor. Academic practical training in solution preparation, laboratory equipment, measurements and procedures. Placements at La Princesa and Celignis complement teaching experience with materials organisation, documentation and equipment care.",
   "Laborfachkraft mit zwei offiziellen spanischen Berufsabschlüssen und Erfahrung als Dozent für STEM-Bildungsrobotik. Praktische Ausbildung in Lösungsvorbereitung, Labormaterial, Messungen und Laborverfahren. Praktika bei La Princesa und Celignis ergänzen die Unterrichtserfahrung durch Materialorganisation, Dokumentation und Gerätepflege."
  ]
 },
 "blocks": {
  "cell": [
   "Cultivo celular adherente HaCaT: técnica estéril, preparación de medios, pases y congelación. Preparación de PBMC a partir de sangre y aislamiento de poblaciones CD4/CD14.",
   "Adherent HaCaT cell culture: sterile technique, media preparation, passaging and freezing. PBMC preparation from blood and CD4/CD14 cell isolation.",
   "Adhärente HaCaT-Zellkultur: sterile Arbeitsweise, Medienvorbereitung, Passagieren und Einfrieren. PBMC-Aufbereitung aus Blut und CD4/CD14-Isolierung."
  ],
  "molecular": [
   "Extracción de ARN, PCR y electroforesis; participación en genotipado de ratones transgénicos. Trabajo práctico con ELISA y preparación de geles, transferencia y bloqueo para Western blot.",
   "RNA extraction, PCR and electrophoresis; participation in transgenic mouse genotyping. Practical work with ELISA and gel preparation, transfer and blocking for Western blot.",
   "RNA-Extraktion, PCR und Elektrophorese; Mitarbeit bei der Genotypisierung transgener Mäuse. Praktische ELISA-Arbeiten sowie Gelvorbereitung, Transfer und Blockierung für Western Blot."
  ],
  "samples": [
   "Procesamiento de suero, sangre periférica y Buffy Coat; centrifugación de muestras biológicas y procesamiento de órganos linfoides murinos. Estudios con células primarias murinas.",
   "Processing serum, peripheral blood and buffy coat; centrifugation of biological samples and processing of murine lymphoid organs. Studies with primary mouse cells.",
   "Verarbeitung von Serum, peripherem Blut und Buffy Coat; Zentrifugation biologischer Proben und Verarbeitung muriner lymphatischer Organe. Untersuchungen mit primären Mauszellen."
  ],
  "organisation": [
   "Participación en inmunohistoquímica e inmunofluorescencia; esterilización, pedidos, almacenamiento e inventario. Familiarización con protocolos y bases de datos científicas. Web científica bilingüe para el grupo.",
   "Participation in immunohistochemistry and immunofluorescence; sterilisation, orders, storage and inventory. Familiarisation with protocols and scientific databases. Bilingual scientific website for the group.",
   "Mitarbeit bei Immunhistochemie und Immunfluoreszenz; Sterilisation, Bestellungen, Lagerung und Inventar. Einarbeitung in Protokolle und wissenschaftliche Datenbanken. Zweisprachige wissenschaftliche Website für die Gruppe."
  ],
  "biomass": [
   "Análisis de biomasa y residuos: humedad, cenizas, materia volátil, CHNOS, TGA y fusibilidad de cenizas; apoyo a trabajos para clientes y proyectos SteamBioAfrica y BIO4Africa. Matrices: biocarbón, digestatos y residuos.",
   "Biomass and waste analysis: moisture, ash, volatile matter, CHNOS, TGA and ash melting; support for customer analyses and projects SteamBioAfrica and BIO4Africa. Matrices: biochar, digestates and waste.",
   "Biomasse- und Abfallanalytik: Feuchte, Asche, flüchtige Bestandteile, CHNOS, TGA und Ascheschmelzen; Unterstützung von Kundenanalysen und Projekten SteamBioAfrica und BIO4Africa. Matrices: Pflanzenkohle, Gärreste und Abfälle."
  ],
  "gas": [
   "Trabajo con unidades BMP y análisis de gases; FOS/TAC e ICP incluidos en el alcance analítico de las prácticas.",
   "Work with BMP units and gas analysis; FOS/TAC and ICP were within the analytical scope of the placement.",
   "Arbeit mit BMP-Einheiten und Gasanalytik; FOS/TAC und ICP gehörten zum analytischen Umfang des Praktikums."
  ],
  "quality": [
   "Trabajo conforme a PNT y buenas prácticas de laboratorio, autocontrol estadístico interno y seguimiento de procedimientos. Documentación técnica y registros de trazabilidad.",
   "Work according to SOPs and good laboratory practice, internal statistical checks and procedure monitoring. Technical documentation and traceability records.",
   "Arbeit nach SOPs und guter Laborpraxis, interne statistische Kontrollen und Verfahrensüberwachung. Technische Dokumentation und Rückverfolgbarkeitsaufzeichnungen."
  ],
  "responsibility": [
   "Responsabilidad progresiva en materia volátil; operación, calibración y mantenimiento de equipos; formación de los practicantes de relevo.",
   "Progressive responsibility in volatile matter analysis; equipment operation, calibration and maintenance; training incoming replacement interns.",
   "Zunehmende Verantwortung in der Analytik flüchtiger Bestandteile; Gerätebedienung, Kalibrierung, Wartung und Einarbeitung nachfolgender Praktikanten."
  ],
  "clinical": [
   "Formación reglada en hematología, bioquímica clínica, microbiología e inmunodiagnóstico. Prácticas de punción capilar y frotis, tinción y observación microscópica; análisis de orina y sedimento en grupo.",
   "Vocational training in haematology, clinical chemistry, microbiology and immunodiagnostics. Academic capillary sampling, blood smears, staining and microscopy; group urinalysis and sediment exercises.",
   "Berufsausbildung in Hämatologie, klinischer Chemie, Mikrobiologie und Immundiagnostik. Übungen zu Kapillarblutentnahme, Blutausstrich, Färbung und Mikroskopie; Urin- und Sedimentanalyse in Gruppenarbeit."
  ],
  "micro": [
   "Prácticas académicas de diluciones, recuento de UFC, tinciones y filtración de membrana en análisis microbiológico de aguas. Elaboración de PNT académicos.",
   "Academic exercises in dilutions, CFU enumeration, staining and membrane filtration in water microbiology. Preparation of academic SOPs.",
   "Praktische Ausbildungsübungen zu Verdünnungen, Keimzählung, Färbung und Membranfiltration in der Wassermikrobiologie. Erstellung von Ausbildungs-SOPs."
  ],
  "chem": [
   "Prácticas académicas de espectrofotometría UV-Vis con patrones y rectas de calibración, espectros IR de aceites, valoraciones HCl/NaOH y gravimetría.",
   "Academic UV-Vis exercises with standards and calibration curves, infrared spectra of oils, HCl/NaOH titrations and gravimetry.",
   "Ausbildungsübungen zur UV-Vis-Spektrofotometrie mit Standards und Kalibriergeraden, IR-Spektren von Ölen, HCl/NaOH-Titrationen und Gravimetrie."
  ],
  "metrology": [
   "Prácticas académicas de pesaje, medida volumétrica, pH y calibración docente de termómetros; elaboración de PNT y registros de mantenimiento.",
   "Academic exercises in weighing, volumetric measurement, pH and educational thermometer calibration; preparation of SOPs and maintenance records.",
   "Ausbildungsübungen zu Wägen, Volumenmessung, pH und Thermometerkalibrierung; Erstellung von SOPs und Wartungsaufzeichnungen."
  ],
  "food": [
   "Prácticas académicas de extracción de lípidos, determinaciones de hidratos de carbono, refractometría y espectros IR; análisis microbiológico de alimentos en trabajo grupal.",
   "Academic lipid extraction, carbohydrate determinations, refractometry and IR spectra; group food microbiology exercises.",
   "Ausbildungsübungen zu Lipidextraktion, Kohlenhydratbestimmung, Refraktometrie und IR-Spektren; lebensmittelmikrobiologische Gruppenarbeit."
  ],
  "environment": [
   "Prácticas académicas de muestreo de suelos, análisis de aguas y filtración de membrana con cálculo de UFC por volumen.",
   "Academic soil sampling, water analysis and membrane filtration with CFU calculations by volume.",
   "Ausbildungsübungen zu Bodenprobenahme, Wasseranalytik und Membranfiltration mit Keimzahlberechnung pro Volumen."
  ],
  "school": [
   "Formación práctica en preparación de disoluciones, microscopía, pesaje y volumetría; elaboración de PNT académicos y formación básica en prevención de riesgos laborales.",
   "Academic practical training in solution preparation, microscopy, weighing and volumetry; academic SOP preparation and basic occupational risk prevention training.",
   "Praktische Ausbildung in Lösungsvorbereitung, Mikroskopie, Wägen und Volumetrie; Ausbildungs-SOPs und Grundausbildung im Arbeitsschutz."
  ],
  "automation": [
   "Formación complementaria en PLC Siemens, redes industriales, SCADA/HMI y robótica colaborativa PolyScope.",
   "Additional training in Siemens PLCs, industrial networks, SCADA/HMI and PolyScope collaborative robotics.",
   "Weiterbildung in Siemens SPS, Industrienetzen, SCADA/HMI und kollaborativer Robotik mit PolyScope."
  ]
 },
 "layouts": {
  "general": [
   [
    "cell",
    "molecular",
    "organisation"
   ],
   [
    "biomass",
    "quality",
    "responsibility"
   ],
   [
    "clinical",
    "chem",
    "micro"
   ],
   "princesa"
  ],
  "clinical": [
   [
    "samples",
    "cell",
    "molecular"
   ],
   [
    "quality",
    "biomass"
   ],
   [
    "clinical",
    "micro"
   ],
   "academic"
  ],
  "research": [
   [
    "cell",
    "molecular",
    "samples",
    "organisation"
   ],
   [
    "quality",
    "biomass"
   ],
   [
    "clinical"
   ],
   "princesa"
  ],
  "pharma": [
   [
    "cell",
    "organisation"
   ],
   [
    "quality",
    "responsibility"
   ],
   [
    "micro",
    "metrology"
   ],
   "academic"
  ],
  "food": [
   [
    "samples",
    "organisation"
   ],
   [
    "quality",
    "biomass"
   ],
   [
    "food",
    "micro"
   ],
   "academic"
  ],
  "analytical": [
   [
    "samples",
    "molecular"
   ],
   [
    "biomass",
    "responsibility",
    "quality"
   ],
   [
    "chem",
    "metrology"
   ],
   "celignis"
  ],
  "environment": [
   [
    "samples",
    "organisation"
   ],
   [
    "biomass",
    "gas",
    "quality"
   ],
   [
    "environment",
    "chem"
   ],
   "celignis"
  ],
  "quality": [
   [
    "organisation",
    "samples"
   ],
   [
    "quality",
    "responsibility"
   ],
   [
    "metrology",
    "chem",
    "automation"
   ],
   "celignis"
  ],
  "school": [
   [
    "organisation",
    "samples"
   ],
   [
    "responsibility",
    "quality"
   ],
   [
    "school",
    "metrology",
    "automation"
   ],
   "academic"
  ]
 }
};
export function presetCVIds(data,route){const ids=editorial.presetIds[route]?.split(' ');if(!ids)throw Error('Unknown preset');return selectIds(data,ids);}
// The editorial inventory is independent of the twelve quick-selection highlights.
// All entries are checked against the shared catalogue and kept in the CV.
const presetExtra={"general":"rna-extraction electrophoresis genotyping western-blot human-samples animal-samples ihc if research-centrifugation research-lab-organisation moisture-ash fixed-carbon ash-melting bmp instrumentation technical-documentation traceability ir-spectroscopy titration gravimetry membrane-filtration microscopy microbial-staining biochemistry clinical-microbiology immunodiagnostics sample-management cytogenetics","clinical":"rna-extraction electrophoresis ihc if research-centrifugation hacat western-blot animal-samples research-lab-organisation glp-sop internal-qc microscopy antibiogram microbial-staining buccal-cytology histological-slide-microscopy microbial-enumeration membrane-filtration cytogenetics haematology-instrument-theory haemostasis-coagulation-theory transfusion-theory clinical-body-fluids-theory autoimmunity-allergy-theory hla-typing-theory clinical-mycology-theory clinical-parasitology-theory clinical-virology-theory biobank-transport-theory special-clinical-chemistry-theory general-pathophysiology healthcare-management-training molecular-lab-layout flow-cytometry-theory antigen-antibody-assays-theory immune-function-assays-theory clinical-optical-methods-theory clinical-electrolytes-blood-gas-theory clinical-enzymology-theory","research":"cytokine-culture animal-samples research-centrifugation animal-functions animal-procedures glp-sop internal-qc technical-documentation instrumentation microscopy bradford-protein academic-serial-dilution uv-vis-spectrophotometry cytogenetics immunodiagnostics hla-typing-theory nucleic-acid-hybridisation-theory cloning-theory sequencing-theory pcr-variants-theory advanced-microscopy-theory sample-management scientific-literature molecular-lab-layout bioelement-identification murine-primary-cell-studies inflammation-autoimmunity-research scientific-protocols-databases scientific-web-communication flow-cytometry-theory antigen-antibody-assays-theory immune-function-assays-theory research-proposal-design animal-welfare-ethics-training animal-husbandry-identification-training animal-dosing-sampling-training animal-euthanasia-training animal-anaesthesia-training animal-surgical-principles-training","pharma":"hacat elisa pcr human-samples research-centrifugation microscopy antibiogram microbial-isolation-identification solutions pipette-maintenance ph-measurement volumetric-measurement analytical-weighing emergency-equipment lab-water-quality clinical-microbiology laboratory-safety-organisation quality-statistics-theory quality-systems-lims-theory lab-storage-theory occupational-risk-training culture-media-preparation microbial-environmental-sampling","food":"moisture-ash instrumentation technical-documentation microbial-staining microscopy microbial-isolation-identification academic-serial-dilution uv-vis-spectrophotometry titration solutions ph-measurement volumetric-measurement analytical-weighing density-pycnometry academic-sops lab-water-quality emergency-equipment laboratory-safety-organisation quality-statistics-theory quality-systems-lims-theory occupational-risk-training wet-gluten culture-media-preparation microbial-environmental-sampling potentiometric-titration","analytical":"fixed-carbon ash-melting bmp fos-tac icp cod ammonium nir vacuum-filtration traceability conductimetry turbidity solutions redox-complexometric-titration sample-reduction simple-distillation refractometry thermometer-calibration pipette-maintenance ph-measurement volumetric-measurement analytical-weighing academic-sops chromatography-theory quality-statistics-theory materials-testing electrochemical-corrosion chemical-kinetics sample-fusion surface-tension thermal-decomposition reaction-yield granulometry plc-training industrial-communications-training scada-hmi-training collaborative-robotics-training biomass-matrices laboratory-handover-training clinical-optical-methods-theory potentiometric-titration nitrate-uvvis thermal-conductivity-materials polymer-identification","environment":"icp cod ammonium nir vacuum-filtration glp-sop instrumentation traceability technical-documentation sample-reduction random-sampling microbial-enumeration microbial-staining uv-vis-spectrophotometry ir-spectroscopy titration conductimetry turbidity ph-measurement analytical-weighing academic-sops laboratory-safety-organisation quality-statistics-theory gas-volume cooling-mixtures lab-auxiliary-services-theory biomass-matrices laboratory-handover-training soil-microbiology microbial-environmental-sampling nitrate-uvvis","quality":"research-lab-organisation volatile-matter tga chnos moisture-ash uv-vis-spectrophotometry titration solutions conductimetry microscope-care sample-reduction random-sampling lab-water-quality academic-serial-dilution laboratory-safety-organisation quality-statistics-theory quality-systems-lims-theory lab-storage-theory electromechanical-theory occupational-risk-training automation-robotics-training materials-characterisation-theory packaging-materials-analysis plc-training industrial-communications-training scada-hmi-training collaborative-robotics-training laboratory-handover-training microbial-environmental-sampling potentiometric-titration acceptance-sampling dimensional-metrology hydrostatic-balance-calibration","school":"research-centrifugation hacat pcr elisa technical-documentation glp-sop internal-qc microscope-care pipette-maintenance thermometer-calibration titration conductimetry uv-vis-spectrophotometry microbial-staining membrane-filtration academic-serial-dilution sample-reduction simple-distillation crystallisation laboratory-safety-organisation lab-storage-theory electromechanical-theory culture-media-preparation reaction-yield collaborative-robotics-training laboratory-handover-training laboratory-glass-fabrication"};
export function presetInventoryIds(data,route){
 const ids=[...new Set([...presetCVIds(data,route),...(presetExtra[route]||'').split(' ').filter(Boolean)])];
 const known=new Map(data.skills.map(s=>[s.id,s]));
 if(ids.some(id=>!known.has(id)))throw Error('Unknown editorial inventory entry');
 return ids.filter(id=>!pendingEvidence(known.get(id)));
}
export function composePreset(data,cv,lang,route,contact=''){
 const ids=presetCVIds(data,route),m=compose(data,cv,lang,route,ids,contact),i=['es','en','de'].indexOf(lang),[a,b,academic,priority]=editorial.layouts[route];
 const text=keys=>keys.map(key=>editorial.blocks[key][i]);
 const variant={...m.variant,profile:editorial.profiles[route][i],placements:[text(a),text(b)],academic:text(academic),priority,order:priority==='celignis'?[1,0]:[0,1]};
 return {...m,variant,compactVariant:variant,preset:true,inventoryIds:presetInventoryIds(data,route)};
}
// Production application composer: the recommendation is a ranking, not a cut-off.
// Public editorial presets keep their separately authored, reproducible layout.
export function recommendApplicationSkills(data,result){
 return recommendCVSkills(data,result,data.skills.length);
}
export function composeApplication(data,cv,lang,route,ids,contact='',format='classic'){
 ids=selectIds(data,ids);
 const model=compose(data,cv,lang,route,ids,contact);
 const selected=ids.map(id=>data.skills.find(s=>s.id===id));
 const safeDetail=s=>{
  const original=s.locales[lang].detail;
  if(pendingEvidence(s)||!original)return '';
  // Retain positive, supported content preceding a scope disclaimer. Never
  // turn a participation/supervised clause into an independent task claim.
  const excluded=/no acredit|no implica|no equivale|no constituye|no autoriza|sin atribuir|sin acreditar|supervisad|no verificado|pendiente|not accredited|not authori[sz]|does not|not imply|not equivalent|not confirmed|not verified|without claiming|supervised|pending|keine |nicht |ohne |beaufsichtigt|betreut|ausstehend/i;
  const d=original.split(/;\s*/).filter(clause=>!excluded.test(clause)).join('; ').trim();
  if(!d||/^(?:practica formativa|práctica formativa|academic practice|praktische uebung|praktische übung)\.?$/i.test(d))return '';
  return d.replace(/^Formación reglada en /i,'').replace(/^Vocational training in /i,'').replace(/^Berufsausbildung in /i,'').replace(/^(.)/,c=>c.toUpperCase()).replace(/([^.!?])$/,'$1.');
 };
 const row=s=>({id:s.id,name:s.locales[lang].name,detail:safeDetail(s),source:s.source,level:cvLevel(s,lang)});
 const placed=['La Princesa','Celignis'].map(source=>selected.filter(s=>s.source===source).map(row));
 const academic=new Map();
 for(const s of selected.filter(s=>!['La Princesa','Celignis'].includes(s.source))){
  const item=row(s),key=item.source+' | '+item.level;
  if(!academic.has(key))academic.set(key,{source:item.source,level:item.level,rows:[]});
  academic.get(key).rows.push(item);
 }
 const bullet=item=>item.name+(item.detail?': '+item.detail:'.');
 const placements=placed.map((rows,i)=>rows.length?rows.map(bullet):[messages[lang].fallback[i]]);
 if(route==='school')placements[0].push(facts.inventory[lang]);
 const qualification=({es:'Técnico de laboratorio con titulaciones oficiales españolas en Laboratorio Clínico y Biomédico y Operaciones de Laboratorio.',en:'Laboratory technician with official Spanish vocational qualifications in Clinical and Biomedical Laboratory work and Laboratory Operations.',de:'Laborfachkraft mit offiziellen spanischen Berufsabschlüssen in klinischer und biomedizinischer Laboranalytik sowie Laborbetrieb.'})[lang];
 const profile=route==='school'?model.variant.profile:tailoredProfile(lang,selected,qualification,430,4);
 const academicGroups=[...academic.values()];
 const variant={...model.variant,profile,placements,academic:academicGroups.flatMap(g=>g.rows.map(bullet))};
 return {...model,variant,compactVariant:variant,flow:true,academicGroups,placementRows:placed,inventoryIds:undefined,...(format==='extended'?{extendedIds:ids}:{} )};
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
 if(custom.flow){
  const files=buildDossiers(p=>p.endsWith('common-evidence.json')?JSON.stringify(data):p.endsWith('cv.json')?JSON.stringify(cv):'',custom);
  const values=Object.values(files);if(values.length!==1||!values[0].startsWith('%PDF-1.4'))throw Error('Invalid application PDF');
  return values[0];
 }
 // A long manual selection automatically uses the existing paginated appendix.
 if(custom.ids.length>MAX_SKILLS)return generateExtended(data,cv,composeExtended(data,cv,custom.lang,custom.route,custom.ids,custom.contact));
 const files=buildDossiers(p=>p.endsWith('common-evidence.json')?JSON.stringify(data):p.endsWith('cv.json')?JSON.stringify(cv):'',custom);
 const values=Object.values(files);if(values.length!==1||!values[0].startsWith('%PDF-1.4')||!values[0].includes('/Count 2'))throw Error('Invalid output');
 return values[0];
}
