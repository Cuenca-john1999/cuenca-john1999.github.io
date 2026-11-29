import {clauses,modality,normalize} from './cv-context.mjs?v=761b549fb27d';
export function assessment(data,result,offer){
 const levels=new Map(data.skills.map(s=>[s.id,s.locales.es.level]));
 const matches=(result.matches||[]).map(hit=>({...hit,status:hit.kind==='direct'&&levels.get(hit.id)==='Prácticas de laboratorio'?'direct':'partial'}));
 const gaps=(result.gaps||[]).map(hit=>({...hit,status:'gap'}));
 const seen=[...matches,...gaps,...(result.context||[]),...(result.notRequired||[])].map(hit=>normalize(hit.passage||'')).filter(Boolean);
 const constraints=[
 ['duration',/\b(?:\d+\s*(?:\+\s*)?(?:years?|jahre?n?|anos?)\b|(?:years?|jahre?n?|anos?)\s+(?:of experience|berufserfahrung|de experiencia))\b/, {es:'Duración y tipo de experiencia solicitada',en:'Requested duration and type of experience',de:'Geforderte Dauer und Art der Berufserfahrung'}],
 ['qualification',/\b(?:bachelor|master degree|masterabschluss|phd|doctorate|doctorado|hochschulabschluss|universitatsabschluss|grado universitario|titulacion universitaria)\b/,{es:'Titulación universitaria solicitada',en:'Requested university qualification',de:'Geforderter Hochschulabschluss'}],
 ['availability',/\b(?:shift work|night shifts?|weekend shifts?|schichtdienst|schichtarbeit|nachtschicht|turnos rotativos|turno nocturno|turnos de noche|fines de semana)\b/,{es:'Disponibilidad de horarios y turnos',en:'Schedule and shift availability',de:'Verfügbarkeit für Arbeitszeiten und Schichten'}],
 ['language',/\b(?:fluent|native speaker|business fluent|verhandlungssicher|fliessend|muttersprache|nivel nativo|fluidez|[abc][12])\b/,{es:'Nivel lingüístico solicitado',en:'Requested language proficiency',de:'Gefordertes Sprachniveau'}]
 ];
 const unknown=[];
 constraints.push(['licence',/\b(?:driving licen[cs]e|driver s licen[cs]e|fuhrerschein|permiso de conducir|carne de conducir)\b/,{es:'Permiso de conducir',en:'Driving licence',de:'Führerschein'}]);
 for(const passage of clauses(offer)){
  const priority=modality(passage),n=normalize(passage);if(priority==='not-required')continue;
  const specific=constraints.filter(([,pattern])=>pattern.test(n));
  for(const [id,,label] of specific)unknown.push({id,label,passage,priority,status:'unknown'});
  if(!specific.length&&['required','preferred','duty'].includes(priority)&&!seen.some(s=>s===n))unknown.push({passage,priority,status:'unknown'});
 }
 const direct=matches.filter(x=>x.status==='direct'),partial=matches.filter(x=>x.status==='partial');
 const unique=rows=>[...new Map(rows.map(x=>[(x.id||'')+'|'+normalize(x.passage||''),x])).values()];
 const checks=unique([...gaps,...unknown]);
 const essential=checks.filter(x=>x.priority!=='preferred');
 const essentialPartial=partial.some(x=>x.priority==='required');
 // This is an evidence-based screening conclusion, not a legal hiring determination.
 let verdict='fitInsufficient';
 if(direct.length)verdict=essential.length||essentialPartial?'fitReview':'fitPossible';
 else if(partial.length)verdict='fitPartialVerdict';
 else if(essential.length)verdict='fitLow';
 return {matches,gaps,unknown,direct,partial,checks,essential,verdict};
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
