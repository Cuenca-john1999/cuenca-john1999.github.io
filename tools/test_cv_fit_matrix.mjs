import {readFileSync} from 'node:fs';
import {analyse} from '../assets/js/cv-builder-core.mjs';
import {assessment} from '../assets/js/cv-fit.mjs';
// Deterministic generated and curated synthetic vacancy tests; expectations are
// independent of the current classifier. Do not update expectations to make it pass.
export function cases(){
 const out=[];
 const add=(id,offer,expect)=>out.push({id,offer,expect});
 const locales={
 en:{required:'Required qualifications',preferred:'Desirable',duties:'Responsibilities',benefits:'We offer',requiredLine:t=>t+' is required.',preferredLine:t=>t+' is preferred.',negLine:t=>t+' is not required.',requiredFirst:t=>'Must have experience with '+t+'.',negFirst:t=>'No prior '+t+' experience required.',preferredFirst:t=>'Ideally, experience with '+t+'.',doctor:'PhD',altDoctor:'PhD or vocational laboratory qualification',research:'Research technician',clinical:'Medical laboratory technologist (MTL)',degree:'Bachelor’s degree',general:'Requirements'},
 es:{required:'Requisitos obligatorios',preferred:'Requisitos valorables',duties:'Funciones',benefits:'Ofrecemos',requiredLine:t=>t+' es obligatorio.',preferredLine:t=>t+' es valorable.',negLine:t=>t+' no es obligatorio.',requiredFirst:t=>'Se requiere experiencia en '+t+'.',negFirst:t=>'No se requiere experiencia en '+t+'.',preferredFirst:t=>'Se valorará experiencia en '+t+'.',doctor:'Doctorado',altDoctor:'Doctorado o formación profesional',research:'Técnico de laboratorio de investigación',clinical:'MTL de diagnóstico clínico',degree:'Grado universitario',general:'Requisitos'},
 de:{required:'Zwingende Voraussetzungen',preferred:'Wünschenswert',duties:'Ihre Aufgaben',benefits:'Wir bieten',requiredLine:t=>t+' ist erforderlich.',preferredLine:t=>t+' ist von Vorteil.',negLine:t=>t+' ist nicht erforderlich.',requiredFirst:t=>'Erfahrung mit '+t+' ist zwingend.',negFirst:t=>'Keine Erfahrung mit '+t+' erforderlich.',preferredFirst:t=>'Idealerweise Erfahrung mit '+t+'.',doctor:'Doktorgrad',altDoctor:'Doktorgrad oder Berufsausbildung',research:'Technische Assistenz in der Forschung',clinical:'Medizinischer Technologe (MTL)',degree:'Hochschulabschluss',general:'Ihr Profil'}
 };
 const methods=[['pcr','PCR','PCR','PCR'],['elisa','ELISA','ELISA','ELISA'],['western-blot','Western blot','Western blot','Western blot'],['rna-extraction','RNA isolation','Extracción de ARN','RNA-Isolierung'],['electrophoresis','Agarose gel electrophoresis','Electroforesis en gel de agarosa','Agarosegel-Elektrophorese'],['cd4-cd14','PBMC','PBMC','PBMC']];
 const gaps=[['gmp','GMP','GMP','GMP'],['lal','LAL','LAL','LAL'],['hplc','HPLC','HPLC','HPLC'],['qpcr','qPCR','qPCR','qPCR'],['bioburden','Bioburden','Biocarga','Bioburden']];
 for(const [i,[lang,l]] of Object.entries(Object.entries(locales))){
  const k=Number(i)+1;
  for(const [id,...terms] of methods){
   const t=terms[k-1], base=lang+'-method-'+id+'-';
   for(const [name,offer,priority] of [['required',l.required+':\n'+t,'required'],['preferred',l.preferred+':\n'+t,'preferred'],['duty',l.duties+':\n'+t,'duty'],['inline-required',l.requiredLine(t),'required'],['inline-preferred',l.preferredLine(t),'preferred'],['prefix-required',l.requiredFirst(t),'required'],['prefix-preferred',l.preferredFirst(t),'preferred']]){
    add(base+name,offer,{skills:{[id]:priority}});
   }
   for(const [name,offer] of [['negated',l.negLine(t)],['prefix-negated',l.negFirst(t)],['benefit',l.benefits+':\n'+t]]){
    add(base+name,offer,{blockedSkills:[id]});
   }
  }
  for(const [id,...terms] of gaps){
   const t=terms[k-1],base=lang+'-gap-'+id+'-';
   const anchor=l.requiredLine('ELISA')+'\n';
   for(const [name,offer,priority,verdict] of [['required',l.required+':\n'+t,'required','fitReview'],['preferred',l.preferred+':\n'+t,'preferred','fitPossible'],['inline-required',l.requiredLine(t),'required','fitReview'],['inline-preferred',l.preferredLine(t),'preferred','fitPossible'],['prefix-required',l.requiredFirst(t),'required','fitReview'],['prefix-preferred',l.preferredFirst(t),'preferred','fitPossible']]){
    add(base+name,anchor+offer,{gaps:{[id]:priority},verdict});
   }
   for(const [name,offer] of [['negated',l.negLine(t)],['prefix-negated',l.negFirst(t)],['benefit',l.benefits+':\n'+t]]){
    add(base+name,anchor+offer,{blockedGaps:[id],verdict:'fitPossible'});
   }
  }
  const anchor=l.requiredLine('ELISA')+'\n';
  add(lang+'-doctoral-required',anchor+l.requiredLine(l.doctor),{verdict:'fitLow',doctor:true});
  add(lang+'-doctoral-header',anchor+l.required+':\n'+l.doctor,{verdict:'fitLow',doctor:true});
  add(lang+'-doctoral-preferred',anchor+l.preferredLine(l.doctor),{verdict:'fitPossible',doctor:false});
  add(lang+'-doctoral-negated',anchor+l.negLine(l.doctor),{verdict:'fitPossible',doctor:false});
  add(lang+'-doctoral-alternative',anchor+l.requiredLine(l.altDoctor),{verdict:'fitPossible',doctor:false});
  add(lang+'-degree-required',anchor+l.requiredLine(l.degree),{verdict:'fitReview'});
  add(lang+'-clinical-role',l.clinical+'\n'+anchor,{route:'clinical',verdict:'fitReview'});
  add(lang+'-research-role',l.research+'\n'+anchor,{route:'research',verdict:'fitPossible'});
  add(lang+'-general-header',l.general+':\n'+l.requiredLine('ELISA')+'\n'+l.requiredLine('GMP'),{verdict:'fitReview'});
 }
 const curated=[
 ['en-required-header-variant','Research technician\nYour qualifications:\nELISA\nGMP',{gaps:{gmp:'required'},verdict:'fitReview'}],
 ['de-required-header-variant','Technische Assistenz in der Forschung\nDas bringen Sie mit:\nELISA\nGMP',{gaps:{gmp:'required'},verdict:'fitReview'}],
 ['es-required-header-variant','Técnico de investigación\nQué esperamos de ti:\nELISA\nGMP',{gaps:{gmp:'required'},verdict:'fitReview'}],
 ['en-inline-ideally','ELISA required. Ideally experience with GMP.',{gaps:{gmp:'preferred'},verdict:'fitPossible'}],
 ['en-no-need','ELISA required. No need for GMP experience.',{blockedGaps:['gmp'],verdict:'fitPossible'}],
 ['en-not-needed','ELISA required. GMP experience is not needed.',{blockedGaps:['gmp'],verdict:'fitPossible'}],
 ['en-without-experience','ELISA required. Candidates without GMP experience are welcome.',{blockedGaps:['gmp'],verdict:'fitPossible'}],
 ['es-no-exigida','ELISA obligatoria. No se exige experiencia GMP.',{blockedGaps:['gmp'],verdict:'fitPossible'}],
 ['de-not-presupposed','ELISA zwingend. GMP-Kenntnisse werden nicht vorausgesetzt.',{blockedGaps:['gmp'],verdict:'fitPossible'}],
 ['en-doctor-promotion','Research scientist. ELISA required. Doctoral degree required.',{verdict:'fitLow',doctor:true}],
 ['de-promotion','Wissenschaftliche Assistenz. ELISA erforderlich. Abgeschlossene Promotion erforderlich.',{verdict:'fitLow',doctor:true}],
 ['es-phd-acronym','Investigación biomédica. ELISA obligatoria. Ph.D. obligatorio.',{verdict:'fitLow',doctor:true}],
 ['en-degree-alternative','ELISA required. Bachelor’s degree or vocational training required.',{verdict:'fitPossible'}],
 ['es-degree-alternative','ELISA obligatoria. Grado universitario o Técnico Superior en Laboratorio Clínico y Biomédico obligatorio.',{verdict:'fitPossible'}],
 ['de-degree-alternative','ELISA erforderlich. Hochschulabschluss oder abgeschlossene Berufsausbildung als BTA erforderlich.',{verdict:'fitPossible'}],
 ['en-english-b1','ELISA required. English B1 required.',{blockedChecks:['language'],verdict:'fitPossible'}],
 ['en-english-c1','ELISA required. English C1 required.',{checks:['language'],verdictNot:'fitPossible'}],
 ['en-german-b2','ELISA required. German B2 required.',{checks:['language'],verdictNot:'fitPossible'}],
 ['es-german-b2','ELISA obligatoria. Alemán B2 obligatorio.',{checks:['language'],verdictNot:'fitPossible'}],
 ['de-german-b2','ELISA erforderlich. Deutsch B2 erforderlich.',{checks:['language'],verdictNot:'fitPossible'}],
 ['en-english-b2-prefix','ELISA required. B2 English required.',{blockedChecks:['language'],verdict:'fitPossible'}],
 ['en-multi-language','ELISA required. English B2 and German C1 required.',{checks:['language'],verdictNot:'fitPossible'}],
 ['en-senior-years','ELISA required. At least five years of professional experience required.',{checks:['duration'],verdict:'fitReview'}],
 ['de-senior-years','ELISA erforderlich. Mindestens fünf Jahre Berufserfahrung.',{checks:['duration'],verdict:'fitReview'}],
 ['es-senior-years','ELISA obligatoria. Mínimo cinco años de experiencia profesional.',{checks:['duration'],verdict:'fitReview'}],
 ['en-q-pcr','Quantitative real-time PCR required.',{blockedSkills:['pcr'],gaps:{qpcr:'required'},verdictNot:'fitPossible'}],
 ['es-qpcr','PCR en tiempo real obligatoria.',{blockedSkills:['pcr'],gaps:{qpcr:'required'},verdictNot:'fitPossible'}],
 ['en-facs','FACS required.',{notDirect:['immunodiagnostics'],verdictNot:'fitPossible'}],
 ['en-primary','Primary cell cultures required.',{blockedSkills:['hacat'],gaps:{'primary-culture':'required'},verdictNot:'fitPossible'}],
 ['es-primary','Cultivos celulares primarios obligatorios.',{blockedSkills:['hacat'],gaps:{'primary-culture':'required'},verdictNot:'fitPossible'}],
 ['de-primary','Primärzellkultur erforderlich.',{blockedSkills:['hacat'],gaps:{'primary-culture':'required'},verdictNot:'fitPossible'}],
 ['en-cell-media','Research technician\nResponsibilities:\nMammalian cell culture and preparation of culture media.',{route:'research',blockedSkills:['culture-media-preparation']}],
 ['es-cell-media','Técnico de investigación\nFunciones:\nCultivo de células humanas y preparación de medios de cultivo.',{route:'research',blockedSkills:['culture-media-preparation']}],
 ['en-no-promotion','Research technician\nRequired qualifications:\nELISA\nPhD not required.',{verdict:'fitPossible',doctor:false}],
 ['en-employer-description','Our research group uses PCR and ELISA. We are hiring an accountant.\nRequired qualifications:\nAccounting certification.',{blockedSkills:['pcr','elisa'],verdictNot:'fitPossible'}],
 ['en-benefit-training','ELISA required. Full training in HPLC will be provided.',{blockedGaps:['hplc'],verdict:'fitPossible'}],
 ['en-qualification-not-role','Research technician\nRequired qualifications:\nClinical laboratory qualification\nELISA',{route:'research',verdict:'fitPossible'}],
 // A research title is not clinical practice, but MTLA-only entry qualification still needs acceptance/recognition.
 ['de-qualification-not-role','Technische Assistenz in der Forschung\nZwingende Voraussetzungen:\nAbgeschlossene Ausbildung als MTLA\nELISA',{route:'research',verdict:'fitReview',checks:['mtl']}],
 ['en-alternative-method','ELISA or GMP experience required.',{verdict:'fitPossible'}],
 ['es-alternative-method','ELISA o experiencia GMP obligatoria.',{verdict:'fitPossible'}],
 ['en-pcr-qpcr-two','PCR and qPCR required.',{skills:{pcr:'required'},gaps:{qpcr:'required'},verdict:'fitReview'}],
 ['en-unknown-and-known','ELISA and MALDI-TOF required.',{verdictNot:'fitPossible'}],
 ['en-unknown-separated','ELISA required. MALDI-TOF required.',{verdict:'fitReview'}],
 ['en-unlisted-method-duty','Responsibilities:\nPerform ELISA and CRISPR-Cas9 editing.',{verdictNot:'fitPossible'}],
 ['en-negated-role','MTL qualification is not required. Research technician. ELISA essential.',{route:'research',verdict:'fitPossible',blockedGaps:['mtl']}],
 ['en-research-mtl-explicit','Research technician. ELISA required. State professional registration required.',{verdictNot:'fitPossible'}],
 ['en-optional-unknown','ELISA required. MALDI-TOF preferred.',{verdict:'fitPossible'}],
 ['en-duplicate-strength','ELISA preferred. ELISA required.',{skills:{elisa:'required'},verdict:'fitPossible'}],
 ['en-heading-inline','Required qualifications: ELISA\nDesirable: GMP',{skills:{elisa:'required'},gaps:{gmp:'preferred'},verdict:'fitPossible'}],
 ['en-newlines','Required qualifications:\r\n• ELISA\r\n• GMP\r\nDesirable:\r\n• HPLC',{gaps:{gmp:'required',hplc:'preferred'},verdict:'fitReview'}],
 ['en-no-input',' \n\t ',{verdict:'fitInsufficient'}],
 ['en-nonlab','Software developer. JavaScript required.',{verdictNot:'fitPossible'}]
 ];
 for(const [id,offer,expect] of curated)add('curated-'+id,offer,expect);
 return out;
}
export function evaluate(c,analyse,assessment,data){
 const r=analyse(data,c.offer),f=assessment(data,r,c.offer),e=c.expect,errors=[];
 const check=(ok,msg)=>{if(!ok)errors.push(msg);};
 if(e.verdict)check(f.verdict===e.verdict,'verdict expected '+e.verdict+' actual '+f.verdict);
 if(e.verdictNot)check(f.verdict!==e.verdictNot,'unexpected verdict '+f.verdict);
 if(e.route)check(r.route===e.route,'route expected '+e.route+' actual '+r.route);
 if(e.doctor!==undefined)check(Boolean(f.doctoral.length)===e.doctor,'doctoral expected '+e.doctor);
 for(const [id,p] of Object.entries(e.skills||{}))check(r.matches.some(x=>x.id===id&&x.priority===p),'skill '+id+' expected '+p+' actual '+r.matches.find(x=>x.id===id)?.priority);
 for(const id of e.blockedSkills||[])check(!r.matches.some(x=>x.id===id&&x.kind!=='field'),'unexpected skill '+id);
 for(const id of e.notDirect||[])check(!f.direct.some(x=>x.id===id),'unexpected direct evidence '+id);
 for(const [id,p] of Object.entries(e.gaps||{}))check(r.gaps.some(x=>x.id===id&&x.priority===p),'gap '+id+' expected '+p+' actual '+r.gaps.find(x=>x.id===id)?.priority);
 for(const id of e.blockedGaps||[])check(!r.gaps.some(x=>x.id===id),'unexpected gap '+id);
 for(const id of e.checks||[])check(f.checks.some(x=>x.id===id),'missing check '+id);
 for(const id of e.blockedChecks||[])check(!f.checks.some(x=>x.id===id),'unexpected check '+id);
 return {id:c.id,errors,verdict:f.verdict,route:r.route};
}

const data=JSON.parse(readFileSync(new URL('../data/market/common-evidence.json',import.meta.url),'utf8'));
const results=cases().map(c=>evaluate(c,analyse,assessment,data));
const failed=results.filter(x=>x.errors.length);
for(const x of failed)console.error(x.id+': '+x.errors.join('; '));
console.log((results.length-failed.length)+'/'+results.length+' matrix cases passed');
if(failed.length)process.exitCode=1;
