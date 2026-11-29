import {requirementRows,normalize} from './cv-context.mjs?v=4b86b9faba43';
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
  const specific=constraints.filter(([id,pattern])=>pattern.test(n)&&!(id==='language'&&result.factIds?.includes('english')&&/\b(?:english|ingles|englisch)\b.{0,55}\bb2\b/.test(n)&&!/\b(?:[ac][12]|fluent|fliessend|fluidez|native|verhandlungssicher)\b/.test(n)));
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
 else if(direct.length||experienceFacts.length)verdict=essential.length?'fitReview':'fitPossible';
 else if(partial.length||field.length||supportingFacts.includes('qualification')||supportingFacts.includes('safety'))verdict='fitPartialVerdict';
 else if(checks.length)verdict='fitLow';
 return {matches,gaps,unknown,direct,partial,field,checks,essential,experienceFacts,supportingFacts,verdict};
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
