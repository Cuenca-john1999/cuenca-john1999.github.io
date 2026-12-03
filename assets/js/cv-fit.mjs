import {requirementRows,normalize,allowsVocational} from './cv-context.mjs?v=7b75f610a65d';
export function assessment(data,result,offer){
 const levels=new Map(data.skills.map(s=>[s.id,s.locales.es.level]));
 const contextualEvidence=new Set(data.skills.filter(s=>s.review?.matchScope==='related').map(s=>s.id));
 const matches=(result.matches||[]).map(hit=>({...hit,status:levels.get(hit.id)==='Prácticas de laboratorio'&&!contextualEvidence.has(hit.id)?'direct':'partial'}));
 const gaps=(result.gaps||[]).map(hit=>({...hit,status:'gap'}));
 const seen=[...(result.coveredPassages||[]),...[...matches,...gaps,...(result.context||[]),...(result.notRequired||[])].map(hit=>hit.passage||'')].map(normalize).filter(Boolean);
 const constraints=[
 ['duration',/\b(?:(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|un|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|ein(?:s|e|en)?|zwei|drei|vier|funf|sechs|sieben|acht|neun|zehn)\s*(?:\+\s*)?(?:years?|jahre?n?|anos?)\s+(?:of\s+)?(?:relevant\s+|professional\s+|practical\s+|laboratory\s+|work\s+)?(?:experience|berufserfahrung|de experiencia|experiencia)|(?:years?|jahre?n?|anos?)\s+(?:of experience|berufserfahrung|de experiencia))\b/, {es:'Duración y tipo de experiencia solicitada',en:'Requested duration and type of experience',de:'Geforderte Dauer und Art der Berufserfahrung'}],
 ['qualification',/\b(?:bachelor|master degree|masterabschluss|phd|ph d|doctorate|doctoral degree|doctorado|promotion|doktorgrad|hochschulabschluss|universitatsabschluss|grado universitario|titulacion universitaria)\b/,{es:'Titulación universitaria solicitada',en:'Requested university qualification',de:'Geforderter Hochschulabschluss'}],
 ['availability',/\b(?:shift work|night shifts?|weekend shifts?|schichtdienst|schichtarbeit|nachtschicht|turnos rotativos|turno nocturno|turnos de noche|fines de semana)\b/,{es:'Disponibilidad de horarios y turnos',en:'Schedule and shift availability',de:'Verfügbarkeit für Arbeitszeiten und Schichten'}],
 ['language',/\b(?:fluent|native speaker|business fluent|verhandlungssicher|fliessend|muttersprache|nivel nativo|fluidez|[abc][12])\b/,{es:'Nivel lingüístico solicitado',en:'Requested language proficiency',de:'Gefordertes Sprachniveau'}]
 ];
 const unknown=[];
 constraints.push(['german-language',/\b(?:gute\w* deutschkenntnisse|deutschkenntnisse|kenntnisse der deutschen sprache|german language skills|good german|conocimientos de aleman)\b/,{es:'Conocimientos de alemán',en:'German language skills',de:'Deutschkenntnisse'}],['laboratory-it',/\b(?:labor edv(?: systeme[n]?)?|laborinformationssystem\w*|laboratory information system\w*|lims|sistemas informaticos de laboratorio)\b/,{es:'Sistemas informáticos de laboratorio',en:'Laboratory information systems',de:'Labor-EDV-Systeme'}]);
 constraints.push(['licence',/\b(?:driving licen[cs]e|driver s licen[cs]e|fuhrerschein|permiso de conducir|carne de conducir)\b/,{es:'Permiso de conducir',en:'Driving licence',de:'Führerschein'}]);
 for(const {passage,priority} of requirementRows(offer)){
  const n=normalize(passage);if(priority==='not-required')continue;
  // Acceptance of curricular placements is a condition the documented placements satisfy,
  // not a separate unknown requirement.
  if(/\b(?:se aceptaran practicas curriculares|se aceptan practicas curriculares|curricular placements (?:are )?accepted|internships (?:are )?accepted|praktika werden anerkannt)\b/.test(n)&&matches.some(h=>h.status==='direct'&&h.kind!=='field'))continue;
  const specific=constraints.filter(([id,pattern])=>pattern.test(n)&&!(id==='qualification'&&allowsVocational(passage))&&!(id==='language'&&result.factIds?.includes('english')&&/\b(?:english|ingles|englisch(?:kenntnisse)?)\b/.test(n)&&/\b(?:a[12]|b[12])\b/.test(n)&&!/\b(?:german|aleman|deutsch\w*|c[12]|fluent|fliessend|fluidez|native|verhandlungssicher|certificate|certificado|zertifikat)\b/.test(n)));
  for(const [id,,label] of specific)unknown.push({id,label,passage,priority,status:'unknown'});
  if(!specific.length&&['required','preferred','duty'].includes(priority)&&!seen.some(s=>s===n||s.length>=12&&n.startsWith(s)))unknown.push({passage,priority,status:'unknown'});
 }
 const direct=matches.filter(x=>x.status==='direct'&&x.kind!=='field'),partial=matches.filter(x=>x.status==='partial'&&x.kind!=='field'),field=matches.filter(x=>x.kind==='field');
 const unique=rows=>[...new Map(rows.map(x=>[(x.id||'')+'|'+normalize(x.passage||''),x])).values()];
 const checks=unique([...gaps,...unknown.filter(x=>!(x.id==='qualification'&&gaps.some(g=>g.id==='degree'&&normalize(g.passage)===normalize(x.passage))))]);
 const administrative=new Set(['safeguarding','licence','availability','mtl']);
 const essential=checks.filter(x=>x.priority==='required'&&!administrative.has(x.id));
 const experienceFacts=(result.factIds||[]).filter(x=>['teaching','inventory','administration','handover'].includes(x));
 const supportingFacts=(result.factIds||[]).filter(x=>!experienceFacts.includes(x));
 // The evidence level is independent of the retrieval method. A task-level
 // relationship does not establish identical duties or independent responsibility.
 // Recruitment conditions are listed separately, not used as negative character claims.
 // A mandatory doctorate cannot be compensated by incidental technical matches.
 // Do not infer exclusion for an explicitly offered vocational/equivalent alternative.
 const doctoral=unknown.filter(x=>x.id==='qualification'&&x.priority==='required'&&!allowsVocational(x.passage)&&/\b(?:phd|ph d|doctorate|doctoral degree|doctorado|promotion|doktorgrad)\b/.test(normalize(x.passage))&&!/\b(?:or|oder|o)\s+(?:equivalent|comparable|gleichwertig\w*|vergleichbar\w*|experiencia equivalente|titulacion equivalente|formacion profesional|fp|berufsausbildung)\b/.test(normalize(x.passage)));
 const coreDutyGap=checks.some(x=>x.priority==='duty'&&['gmp','lal','bioburden','laboratory-it','validation','crispr','maldi-tof'].includes(x.id));
 let verdict='fitInsufficient';
 if(doctoral.length)verdict='fitLow';
 else if(result.clinical?.medical&&supportingFacts.includes('clinicalQualification'))verdict='fitReview';
 else if(direct.length||experienceFacts.length)verdict=essential.length||coreDutyGap||checks.some(x=>x.id==='mtl'&&x.priority==='required')?'fitReview':'fitPossible';
 // Theory on a method with an explicit practical gap remains visible but cannot alone improve the overall verdict.
 else if(partial.some(x=>!((x.id==='pcr-variants-theory'&&gaps.some(g=>['qpcr','pcr-variants-practice'].includes(g.id)))||(x.id==='chromatography-theory'&&gaps.some(g=>g.id==='hplc'))))||field.length||supportingFacts.includes('qualification')||supportingFacts.includes('safety'))verdict='fitPartialVerdict';
 else if(checks.length)verdict='fitLow';
 return {matches,gaps,unknown,direct,partial,field,checks,essential,experienceFacts,supportingFacts,verdict,doctoral};
}

// Write a vacancy-specific explanation using only the curated evidence and detected conditions.
export function explainAssessment(data,result,fit,lang,facts){
 const skill=id=>data.skills.find(s=>s.id===id),name=id=>skill(id)?.locales[lang].name;
 const unique=a=>[...new Set(a.filter(Boolean))],join=a=>unique(a).join(', ');
 const t={
  es:{practice:(source,names)=>'Las prácticas de laboratorio en '+source+' aportan experiencia relacionada con '+names+'.',training:names=>'La formación técnica incluye '+names+'.',field:names=>'Por la especialidad, también son pertinentes '+names+' (competencias afines, no requisitos expresos).',conditions:names=>'La oferta también plantea '+names+'; estos aspectos se consideran por separado.',other:'Hay otros requisitos en la oferta que requieren una revisión individual.',none:'No se han identificado relaciones suficientes con el catálogo profesional para emitir una valoración automática.',qualification:'La oferta admite una cualificación comparable; su aceptación corresponde al proceso de contratación y, cuando proceda, al reconocimiento profesional.'},
  en:{practice:(source,names)=>'Laboratory placements at '+source+' provide relevant experience in '+names+'.',training:names=>'The technical training includes '+names+'.',field:names=>'The specialty also makes '+names+' relevant (related skills, not explicit requirements).',conditions:names=>'The vacancy also raises '+names+'; these aspects are considered separately.',other:'Other requirements in the vacancy need individual review.',none:'Too few links with the professional catalogue were identified for an automated assessment.',qualification:'The vacancy allows a comparable qualification; acceptance depends on recruitment and, where applicable, professional recognition.'},
  de:{practice:(source,names)=>'Die Laborpraktika bei '+source+' vermitteln relevante Erfahrung in '+names+'.',training:names=>'Die fachliche Ausbildung umfasst '+names+'.',field:names=>'Zum Fachgebiet passen außerdem '+names+' (fachlicher Bezug, keine ausdrücklich genannten Anforderungen).',conditions:names=>'Die Anzeige nennt außerdem '+names+'; diese Aspekte werden getrennt betrachtet.',other:'Weitere Anforderungen der Anzeige sind individuell zu prüfen.',none:'Für eine automatische Bewertung wurden zu wenige Bezüge zum beruflichen Katalog erkannt.',qualification:'Die Anzeige lässt eine vergleichbare Qualifikation zu; die Anerkennung im Bewerbungsverfahren und gegebenenfalls die Berufsanerkennung sind gesondert zu klären.'}
 }[lang];
 const reasons=[],factIds=[...fit.supportingFacts,...fit.experienceFacts];
 if(factIds.includes('clinicalQualification'))reasons.push(facts.clinicalQualification[lang]);
 else if(factIds.includes('qualification'))reasons.push(facts.qualification[lang]);
 const groups=new Map();
 for(const h of fit.direct){const s=skill(h.id);if(!s)continue;if(!groups.has(s.source))groups.set(s.source,[]);groups.get(s.source).push(name(h.id));}
 for(const [source,names] of [...groups].slice(0,2))reasons.push(t.practice(source,join(names.slice(0,3))));
 if(fit.field.length)reasons.push(t.field(join(fit.field.slice(0,3).map(x=>name(x.id)))));
 for(const id of fit.experienceFacts.slice(0,2))reasons.push(facts[id][lang]);
 if(fit.partial.length)reasons.push(t.training(join(fit.partial.slice(0,3).map(x=>name(x.id)))));
 if(!reasons.length&&factIds.includes('safety'))reasons.push(facts.safety[lang]);
 if(!reasons.length)reasons.push(t.none);
 const conditions=unique(fit.checks.filter(x=>x.priority!=='preferred').map(x=>x.label?.[lang])).slice(0,3),notes=[];
 if(result.clinical?.equivalent&&result.clinical?.medical)notes.push(t.qualification);
 if(conditions.length)notes.push(t.conditions(join(conditions)));
 else if(fit.essential.length)notes.push(t.other);
 return {why:reasons.slice(0,4).join(' '),conditions:notes.join(' ')};
}


// Requirement-level assessment. Model similarities are advisory; evidence and
// qualifications are drawn only from the catalogue. No hiring probability.
const uniqueBy=(items,key)=>[...new Map(items.map(x=>[key(x),x])).values()];
const samePassage=(a,b)=>{a=normalize(a);b=normalize(b);return !!a&&!!b&&(a===b||Math.min(a.length,b.length)>=14&&(a.includes(b)||b.includes(a)));};
const rankPriority={required:4,duty:3,unspecified:2,preferred:1,'not-required':0};
export function detailedAssessment(data,result,fit,offer,review,analyse,facts){
 const catalogue=new Map(data.skills.map(s=>[s.id,s]));
 const allowed=new Set(result.matches.filter(x=>x.kind!=='field').map(x=>x.id));
 const factSet=new Set(result.factIds);
 const rows=[],excluded=[],seen=new Set();
 for(const requirement of requirementRows(offer)){
  const {passage,priority}=requirement,n=normalize(passage);
  if(!n||seen.has(n))continue;seen.add(n);
  if(priority==='not-required'){excluded.push({passage,priority});continue;}
  const local=analyse(data,passage);
  const matching=local.matches.filter(h=>h.kind!=='field'&&allowed.has(h.id));
  const explicitChecks=fit.checks.filter(h=>samePassage(h.passage,passage));
  const localFacts=local.factIds.filter(id=>factSet.has(id));
  const contextual=local.context.filter(h=>!h.fieldContext&&h.id!=='clinical-profile'&&(h.skills.some(id=>allowed.has(id))||h.fact&&factSet.has(h.fact)));
  const semanticRows=(review?.reviewed||[]).filter(h=>samePassage(h.passage,passage));
  // For short strings require literal equality; unrelated passages cannot confirm a skill.
  const semanticKeys=new Set(semanticRows.flatMap(x=>[...x.supported,...x.possible]));
  const proofs=uniqueBy([...matching.map(h=>({key:'skill:'+h.id,id:h.id,relation:h.kind==='direct'?'explicit':'context',level:catalogue.get(h.id)?.locales.es.level==='Prácticas de laboratorio'&&catalogue.get(h.id)?.review?.matchScope!=='related'?'practice':'training',semantic:semanticKeys.has('skill:'+h.id)})),...localFacts.map(id=>({key:'fact:'+id,id,relation:'context',level:['teaching','inventory','administration','handover'].includes(id)?'practice':'fact',semantic:semanticKeys.has('fact:'+id)}))],x=>x.key);
  // Unverified semantic links are only visible in the full trace and never
  // convert an explicit unsupported method into an established match.
  const proofSet=new Set(proofs.map(x=>x.key));
  const hypotheses=[...new Set(semanticRows.flatMap(x=>[...x.possible,...x.supported]))].filter(k=>!proofSet.has(k)&&(k.startsWith('skill:')?catalogue.has(k.slice(6)):Object.hasOwn(facts,k.slice(5))));
  if(!proofs.length&&!explicitChecks.length&&!['required','preferred','duty'].includes(priority))continue;
  const conditions=uniqueBy(explicitChecks.filter(h=>h.id),h=>h.id);
  const state=conditions.length?(proofs.length?'limited':'open'):proofs.some(h=>h.level==='practice')?'practice':proofs.length?'training':hypotheses.length?'potential':'unresolved';
  const label=conditions[0]?.label||contextual[0]?.label||null;
  rows.push({passage,priority,state,label,proofs,conditions,hypotheses,semantic:proofs.some(h=>h.semantic),weight:(rankPriority[priority]||0)*10+(proofs.some(x=>x.level==='practice')?5:0)+(proofs.some(x=>x.level==='fact')?2:0)});
 }
 // Key examples first: core scientific work before support operations.
 const relevant=new Set(data.routes[result.route]?.skills||[]);
 const focus=x=>x.proofs.filter(h=>h.key.startsWith('skill:')&&relevant.has(h.id)).length;
 const order=(a,b)=>b.weight-a.weight||focus(b)-focus(a);
 const practical=rows.filter(x=>x.state==='practice').sort(order),training=rows.filter(x=>x.state==='training').sort(order),open=rows.filter(x=>['limited','open','potential','unresolved'].includes(x.state)).sort(order);
 const examples=practical.slice(0,3);
 if(examples.length<3)examples.push(...training.slice(0,3-examples.length));
 if(open.length)examples.push(open[0]);
 return {rows,excluded,examples,practical,training,open,semanticCount:rows.filter(x=>x.semantic).length,verdict:fit.verdict};
}
// Public rating distinguishes strength of evidenced fit from the existing
// compatibility family. This is ordinal, not a hiring probability or a skill-count score.
export function rateAssessment(data,result,fit,offer,analyse,facts,detail){
 if(fit.verdict!=='fitPossible')return fit.verdict;
 const report=detail||detailedAssessment(data,result,fit,offer,null,analyse,facts);
 const relevant=report.rows.filter(row=>['required','duty'].includes(row.priority));
 // Accepted curricular placements describe how evidence is evaluated, not a new credential.
 const acceptance=row=>/\b(?:se aceptaran practicas curriculares|se aceptan practicas curriculares|curricular placements (?:are )?accepted|internships (?:are )?accepted|praktika werden anerkannt)\b/.test(normalize(row.passage))&&fit.direct.length>0;
 const required=relevant.filter(row=>row.priority==='required'&&!acceptance(row));
 const duties=relevant.filter(row=>row.priority==='duty');
 const covered=row=>['practice','training'].includes(row.state)&&!row.conditions.length;
 const explicitPractice=row=>row.proofs.some(p=>p.key.startsWith('skill:')&&p.level==='practice'&&p.relation==='explicit');
 // A mandatory unresolved entry condition is not offset by a large match list.
 if(fit.checks.some(c=>c.priority==='required')||required.some(row=>!covered(row)))return 'fitReview';
 // Training cannot be upgraded into prior hands-on experience merely by wording.
 // Broad descriptions and transferable work alone are not evidence of high technical fit.
 const core=duties.length?duties:required;
 const distinctPractice=new Set(core.flatMap(row=>row.proofs.filter(p=>p.key.startsWith('skill:')&&p.level==='practice'&&p.relation==='explicit').map(p=>p.id)));
 const practical=core.filter(explicitPractice);
 const strong=core.length>0&&core.every(covered)&&practical.length>core.length/2&&distinctPractice.size>1;
 if(!strong)return 'fitPossible';
 const qualification=required.some(row=>row.proofs.some(p=>p.key==='fact:qualification'||p.key==='fact:clinicalQualification'));
 // The top tier needs a described job, positive qualification evidence, and
 // coverage across its substantive duties, not merely a list of matching methods.
 if(duties.length&&qualification&&required.every(covered)&&duties.every(covered)&&!fit.checks.some(c=>c.priority==='duty'))return 'fitVeryHigh';
 return 'fitHigh';
}

// Compact narrative blocks, explicitly separating context from actual practice.
export function summarySections(data,result,fit,lang,facts){
 const sk=id=>data.skills.find(s=>s.id===id),unique=a=>[...new Set(a.filter(Boolean))],names=hits=>unique(hits.map(h=>sk(h.id)?.locales[lang].name));
 const words={
 es:{qualification:'Formación y titulación',practice:'Experiencia práctica relacionada',training:'Conocimientos complementarios',field:'Competencias afines a la especialidad',conditions:'Condiciones de incorporación y alcance',optional:'Aspectos deseables',practiceLine:(source,items)=>'Durante las prácticas en '+source+': '+items.join(', ')+'.',fieldLine:items=>'Por el ámbito del puesto, también pueden resultar útiles '+items.join(', ')+'. No son técnicas expresamente solicitadas.',conditionsLine:items=>'Conviene contrastar '+items.join(', ')+'.',optionalLine:items=>'La oferta valora '+items.join(', ')+'.',other:'Hay funciones cuyo alcance requiere una revisión individual.',qualificationNote:'La cualificación es pertinente; su aceptación o reconocimiento, cuando corresponda, se determina por separado.'},
 en:{qualification:'Qualifications and training',practice:'Relevant practical experience',training:'Complementary knowledge',field:'Related specialty skills',conditions:'Entry conditions and scope',optional:'Desirable criteria',practiceLine:(source,items)=>'During laboratory placements at '+source+': '+items.join(', ')+'.',fieldLine:items=>'The field also makes '+items.join(', ')+' relevant. These are not explicitly requested methods.',conditionsLine:items=>'Review '+items.join(', ')+'.',optionalLine:items=>'The vacancy values '+items.join(', ')+'.',other:'Some duties require an individual review of scope.',qualificationNote:'The qualification is relevant; acceptance or recognition, where applicable, is determined separately.'},
 de:{qualification:'Ausbildung und Abschlüsse',practice:'Relevante Praxiserfahrung',training:'Ergänzende Kenntnisse',field:'Fachgebietsbezogene Kompetenzen',conditions:'Berufszugang und Aufgabenbereich',optional:'Wünschenswerte Kriterien',practiceLine:(source,items)=>'Im Laborpraktikum bei '+source+': '+items.join(', ')+'.',fieldLine:items=>'Zum Fachgebiet passen auch '+items.join(', ')+'. Diese Methoden werden nicht ausdrücklich verlangt.',conditionsLine:items=>'Zu klären sind '+items.join(', ')+'.',optionalLine:items=>'Wünschenswert sind '+items.join(', ')+'.',other:'Bei einigen Aufgaben ist der Umfang individuell zu klären.',qualificationNote:'Der Abschluss ist fachlich relevant; die Annahme oder gegebenenfalls Anerkennung wird gesondert geprüft.'}
 }[lang],sections=[];
 const qualification=fit.supportingFacts.includes('clinicalQualification')?facts.clinicalQualification[lang]:fit.supportingFacts.includes('qualification')?(result.clinical?.researchAlternative?facts.clinicalQualification[lang]+' '+facts.qualification[lang]:facts.qualification[lang]):'';
 if(qualification)sections.push({title:words.qualification,paragraphs:[qualification,...(result.clinical?.medical||result.clinical?.equivalent?[words.qualificationNote]:[])]});
 const groups=new Map();
 const scope=new Set(data.routes[result.route]?.skills||[]);
 for(const h of fit.direct){const s=sk(h.id);if(!s)continue;if(!groups.has(s.source))groups.set(s.source,[]);groups.get(s.source).push(h);}
 const relevance=rows=>rows.reduce((sum,h)=>sum+(scope.has(h.id)?3:1)+(h.priority==='required'||h.priority==='duty'?1:0),0);
 const sourceCards=[];
 // A fit report is not a CV selection: keep every matched competency visible.
 const priorityOrder={required:4,duty:3,unspecified:2,preferred:1};
 const compare=(a,b)=>(priorityOrder[b.priority]||0)-(priorityOrder[a.priority]||0)||Number(b.kind==='direct')-Number(a.kind==='direct')||Number(scope.has(b.id))-Number(scope.has(a.id))||b.score-a.score;
 const practical=[...groups].sort((a,b)=>relevance(b[1])-relevance(a[1])).flatMap(([source,rows])=>{
  const chosen=uniqueBy([...rows].sort(compare),x=>x.id);
  const examples=source==='La Princesa'&&result.route==='research'?chosen.slice(0,2):chosen.slice(0,1);
  sourceCards.push({source,items:chosen.map(h=>{const v=sk(h.id).locales[lang];return {id:h.id,name:v.name,detail:examples.includes(h)?v.detail:'',kind:h.kind,priority:h.priority};})});
  return [words.practiceLine(source,names(chosen)),...examples.map(h=>{const v=sk(h.id).locales[lang];return v.name+': '+v.detail;})];
 });
 // Experience facts add information not already present in the technical groups.
 const experienceNotes=fit.experienceFacts.map(id=>facts[id][lang]);
 practical.push(...experienceNotes);
 if(practical.length)sections.push({kind:'practice',title:words.practice,paragraphs:practical,cards:sourceCards,notes:experienceNotes});
 const academic=names([...fit.partial].sort(compare));
 const extra=fit.supportingFacts.filter(id=>['english','safety','digital'].includes(id)).map(id=>facts[id][lang]);
 if(academic.length||extra.length)sections.push({kind:'training',title:words.training,paragraphs:[...(academic.length?[academic.join(', ')+'.']:[]),...extra],items:academic,notes:extra});
 if(fit.field.length)sections.push({title:words.field,paragraphs:[words.fieldLine(names(fit.field))]});
 const checkName=x=>x.label?.[lang]||x.passage;
 const mandatory=unique(fit.checks.filter(x=>x.priority!=='preferred').map(checkName)),preferred=unique(fit.checks.filter(x=>x.priority==='preferred').map(checkName));
 if(mandatory.length)sections.push({kind:'conditions',title:words.conditions,paragraphs:[words.conditionsLine(mandatory)],items:mandatory});
 if(preferred.length)sections.push({kind:'optional',title:words.optional,paragraphs:[words.optionalLine(preferred)],items:preferred});
 return sections;
}

export function translationChunks(text){const out=[];for(const line of String(text).split(/\n+/)){let rest=line.trim();while(rest.length>2500){let cut=rest.lastIndexOf(' ',2500);if(cut<1)cut=2500;out.push(rest.slice(0,cut));rest=rest.slice(cut).trimStart();}if(rest)out.push(rest);}return out;}
export async function localTranslation(text,target,api=globalThis){
 if(!api.Translator||!api.LanguageDetector)return {kind:'unavailable'};
 let detector,translator;
 try{detector=await api.LanguageDetector.create();const best=(await detector.detect(text.slice(0,12000)))[0];
 if(!best||best.confidence<.55||!best.detectedLanguage||best.detectedLanguage==='und')return {kind:'unavailable'};
 const sourceLanguage=best.detectedLanguage.split('-')[0];if(sourceLanguage===target)return {kind:'same'};
 const options={sourceLanguage,targetLanguage:target};if(await api.Translator.availability(options)==='unavailable')return {kind:'unavailable'};
 translator=await api.Translator.create(options);const parts=[];for(const chunk of translationChunks(text))parts.push(await translator.translate(chunk));return {kind:'translated',text:parts.join('\n')};
 }catch{return {kind:'unavailable'};}finally{detector?.destroy?.();translator?.destroy?.();}
}
