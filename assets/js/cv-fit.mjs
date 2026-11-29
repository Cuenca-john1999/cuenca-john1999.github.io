import {requirementRows,normalize,allowsVocational} from './cv-context.mjs?v=86a5afb95b4e';
export function assessment(data,result,offer){
 const levels=new Map(data.skills.map(s=>[s.id,s.locales.es.level]));
 const matches=(result.matches||[]).map(hit=>({...hit,status:levels.get(hit.id)==='Prácticas de laboratorio'?'direct':'partial'}));
 const gaps=(result.gaps||[]).map(hit=>({...hit,status:'gap'}));
 const seen=[...matches,...gaps,...(result.context||[]),...(result.notRequired||[])].map(hit=>normalize(hit.passage||'')).filter(Boolean);
 const constraints=[
 ['duration',/\b(?:\d+\s*(?:\+\s*)?(?:years?|jahre?n?|anos?)\s+(?:of\s+)?(?:relevant\s+|professional\s+|practical\s+|laboratory\s+|work\s+)?(?:experience|berufserfahrung|de experiencia|experiencia)|(?:years?|jahre?n?|anos?)\s+(?:of experience|berufserfahrung|de experiencia))\b/, {es:'Duración y tipo de experiencia solicitada',en:'Requested duration and type of experience',de:'Geforderte Dauer und Art der Berufserfahrung'}],
 ['qualification',/\b(?:bachelor|master degree|masterabschluss|phd|doctorate|doctorado|hochschulabschluss|universitatsabschluss|grado universitario|titulacion universitaria)\b/,{es:'Titulación universitaria solicitada',en:'Requested university qualification',de:'Geforderter Hochschulabschluss'}],
 ['availability',/\b(?:shift work|night shifts?|weekend shifts?|schichtdienst|schichtarbeit|nachtschicht|turnos rotativos|turno nocturno|turnos de noche|fines de semana)\b/,{es:'Disponibilidad de horarios y turnos',en:'Schedule and shift availability',de:'Verfügbarkeit für Arbeitszeiten und Schichten'}],
 ['language',/\b(?:fluent|native speaker|business fluent|verhandlungssicher|fliessend|muttersprache|nivel nativo|fluidez|[abc][12])\b/,{es:'Nivel lingüístico solicitado',en:'Requested language proficiency',de:'Gefordertes Sprachniveau'}]
 ];
 const unknown=[];
 constraints.push(['german-language',/\b(?:gute\w* deutschkenntnisse|deutschkenntnisse|kenntnisse der deutschen sprache|german language skills|good german|conocimientos de aleman)\b/,{es:'Conocimientos de alemán',en:'German language skills',de:'Deutschkenntnisse'}],['laboratory-it',/\b(?:labor edv(?: systeme[n]?)?|laborinformationssystem\w*|laboratory information system\w*|lims|sistemas informaticos de laboratorio)\b/,{es:'Sistemas informáticos de laboratorio',en:'Laboratory information systems',de:'Labor-EDV-Systeme'}]);
 constraints.push(['licence',/\b(?:driving licen[cs]e|driver s licen[cs]e|fuhrerschein|permiso de conducir|carne de conducir)\b/,{es:'Permiso de conducir',en:'Driving licence',de:'Führerschein'}]);
 for(const {passage,priority} of requirementRows(offer)){
  const n=normalize(passage);if(priority==='not-required')continue;
  const specific=constraints.filter(([id,pattern])=>pattern.test(n)&&!(id==='qualification'&&allowsVocational(passage))&&!(id==='language'&&result.factIds?.includes('english')&&/\b(?:english|ingles|englisch(?:kenntnisse)?)\b.{0,55}\bb2\b/.test(n)&&!/\b(?:[ac][12]|fluent|fliessend|fluidez|native|verhandlungssicher)\b/.test(n)));
  for(const [id,,label] of specific)unknown.push({id,label,passage,priority,status:'unknown'});
  if(!specific.length&&['required','preferred','duty'].includes(priority)&&!seen.some(s=>s===n||s.length>=12&&n.startsWith(s)))unknown.push({passage,priority,status:'unknown'});
 }
 const direct=matches.filter(x=>x.status==='direct'&&x.kind!=='field'),partial=matches.filter(x=>x.status==='partial'&&x.kind!=='field'),field=matches.filter(x=>x.kind==='field');
 const unique=rows=>[...new Map(rows.map(x=>[(x.id||'')+'|'+normalize(x.passage||''),x])).values()];
 const checks=unique([...gaps,...unknown.filter(x=>!(x.id==='qualification'&&gaps.some(g=>g.id==='degree'&&normalize(g.passage)===normalize(x.passage))))]);
 const administrative=new Set(['safeguarding','licence','availability','language','german-language','mtl']);
 const essential=checks.filter(x=>x.priority==='required'&&!administrative.has(x.id));
 const experienceFacts=(result.factIds||[]).filter(x=>['teaching','inventory','administration','handover'].includes(x));
 const supportingFacts=(result.factIds||[]).filter(x=>!experienceFacts.includes(x));
 // The evidence level is independent of the retrieval method. A task-level
 // relationship does not establish identical duties or independent responsibility.
 // Recruitment conditions are listed separately, not used as negative character claims.
 let verdict='fitInsufficient';
 if(result.clinical?.medical&&supportingFacts.includes('clinicalQualification'))verdict='fitReview';
 else if(direct.length||experienceFacts.length)verdict=essential.length||checks.some(x=>x.id==='mtl'&&x.priority==='required')?'fitReview':'fitPossible';
 else if(partial.length||field.length||supportingFacts.includes('qualification')||supportingFacts.includes('safety'))verdict='fitPartialVerdict';
 else if(checks.length)verdict='fitLow';
 return {matches,gaps,unknown,direct,partial,field,checks,essential,experienceFacts,supportingFacts,verdict};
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
