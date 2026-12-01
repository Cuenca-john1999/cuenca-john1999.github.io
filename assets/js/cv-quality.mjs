// Deterministic CV review. No external API, no hiring score, no personal-data storage.
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const unique=ids=>[...new Set(ids||[])];
const pending=s=>s.review?.verification==='previous-entry-pending-source-reopen';
const groupWork=s=>s.review?.verification==='group-work-context';
export function compareCVSelection(base,selected){
 const a=unique(base),b=unique(selected),A=new Set(a),B=new Set(b);
 return {added:b.filter(id=>!A.has(id)),removed:a.filter(id=>!B.has(id)),retained:b.filter(id=>A.has(id))};
}
export function reviewCV(data,ids,result,base=[]){
 const byId=new Map(data.skills.map(s=>[s.id,s])),selected=unique(ids),chosen=new Set(selected);
 const matches=result?.matches||[],byMatch=new Map(matches.map(h=>[h.id,h]));
 const required=matches.filter(h=>h.kind==='direct'&&['required','duty'].includes(h.priority));
 const evidence=selected.map(id=>byId.get(id)).filter(Boolean);
 const byName=new Map(),duplicates=[];
 for(const s of evidence){const key=norm(s.locales.es.name);if(byName.has(key))duplicates.push([byName.get(key),s.id]);else byName.set(key,s.id);}
 return {comparison:compareCVSelection(base,selected),pending:evidence.filter(pending).map(s=>s.id),
 group:evidence.filter(groupWork).map(s=>s.id),duplicates,
 omitted:unique(required.filter(h=>!chosen.has(h.id)).map(h=>h.id)),
 trainingOnly:unique(required.filter(h=>chosen.has(h.id)&&byId.get(h.id)?.locales.es.level!=='Prácticas de laboratorio').map(h=>h.id)),
 excluded:selected.filter(id=>(result?.notRequired||[]).some(h=>h.id===id)&&!byMatch.has(id)),
 gaps:(result?.gaps||[]).filter(h=>h.priority!=='preferred'&&h.priority!=='not-required'),
 unknown:selected.filter(id=>!byId.has(id))};
}
// Read this project's uncompressed text operators, not a general PDF/ATS parser.
export function extractCVText(pdf){
 return [...String(pdf).matchAll(/\(((?:\\[0-7]{1,3}|\\.|[^\\()])*)\)\s*Tj\b/g)].map(m=>m[1].replace(/\\([0-7]{1,3}|.)/g,(_,v)=>/^[0-7]+$/.test(v)?String.fromCharCode(parseInt(v,8)):v)).join('\n');
}
export function checkCVPDF(data,ids,lang,pdf,format,{requireBody=false}={}){
 const text=extractCVText(pdf),streams=[...String(pdf).matchAll(/stream\n([\s\S]*?)endstream/g)].map(m=>extractCVText(m[1]));
 const annex=streams.findIndex(page=>/^(?:JHON M\. CUENCA[\s\S]*?)(?:Anexo de competencias|Skills appendix|Kompetenzanhang)/i.test(page));
 const bodyText=requireBody&&annex>=0?streams.slice(0,annex).join('\n'):text;
 const body=' '+norm(bodyText)+' ',pages=Number(String(pdf).match(/\/Count\s+(\d+)/)?.[1]||0);
 const missing=format==='abbreviated'?[]:unique(ids).filter(id=>{const s=data.skills.find(s=>s.id===id);return !s||!body.includes(' '+norm(s.locales[lang].name)+' ');});
 return {pages,hasText:!!text.trim(),missing,bodyText,valid:!!text.trim()&&pages>0&&missing.length===0&&(format==='classic'?pages>=2:format==='abbreviated'?pages<=4:pages>2)};
}
// Academic work is an optional Part B addition, not a funded research project or publication.
// Exclude the microbiology series because part of its provenance is still pending.
export function academicProjects(library){
 return (library?.projects||[]).filter(p=>['laboratory-layout','materials-testing','academic-metrology','gut-microbiota'].includes(p.id)&&Array.isArray(p.es)&&Array.isArray(p.extra?.es));
}
export function projectSummary(project){
 const scope=project.extra.es.find(t=>t.startsWith('Alcance:'));
 if(!scope)throw Error('Missing project scope');
 return project.es.join('. ').replace(/\.\s*\./g,'.')+' '+scope;
}
const join=(names,lang)=>names.length<2?names.join(''):names.slice(0,-1).join(', ')+({es:' y ',en:' and ',de:' und '})[lang]+names.at(-1);
export function draftApplicationLetter(data,model,company,position){
 const lang=model.lang,org=String(company||'').trim(),job=String(position||'').trim();
 if(!org||!job||org.length>160||job.length>160||/[\r\n]/.test(org+job))throw Error('Company and position required');
 const selected=(model.extendedIds||model.ids).map(id=>data.skills.find(s=>s.id===id)).filter(s=>s&&!pending(s)&&!groupWork(s));
 if(!selected.length)throw Error('No reviewed evidence selected');
 const scopes=({'Prácticas de laboratorio':'placement','Práctica académica':'academic','Curso con prácticas supervisadas':'course','Formación reglada':'theory','Formación complementaria':'additional'});
 const groups=new Map();
 for(const s of selected){const k=scopes[s.locales.es.level];if(!k)continue;const key=k+'|'+s.source;if(!groups.has(key))groups.set(key,{k,source:s.source,names:[]});groups.get(key).names.push(s.locales[lang].name);}
 const labels={
 es:{placement:'Durante mis prácticas de laboratorio en',academic:'En mi formación práctica académica en',course:'En un curso con prácticas supervisadas en',theory:'Mi formación reglada en',additional:'Mi formación complementaria en'},
 en:{placement:'During my laboratory placement at',academic:'During academic practical training at',course:'During a supervised practical course at',theory:'My vocational training at',additional:'My additional training at'},
 de:{placement:'Im Rahmen meines Laborpraktikums bei',academic:'In praktischen Ausbildungsübungen bei',course:'In einem Kurs mit betreuten Übungen bei',theory:'Meine Berufsausbildung bei',additional:'Meine ergänzende Ausbildung bei'}
 }[lang];
 const lines=[...groups.values()].slice(0,2).map(g=>{
 const n=join(g.names.slice(0,3),lang),p=labels[g.k]+' '+g.source;
 if(lang==='es')return p+(['theory','additional'].includes(g.k)?' incluyó ':' trabajé contenidos relacionados con ')+n+'.';
 if(lang==='en')return p+(['theory','additional'].includes(g.k)?' covered ':' , I worked on topics related to ').replace(/^ ,/,',')+n+'.';
 return p+(['theory','additional'].includes(g.k)?' umfasste ':' beschäftigte ich mich mit ')+n+'.';
 });
 const intro={
 es:'Me interesa el puesto de '+job+' en '+org+'. Cuento con dos titulaciones oficiales españolas de Formación Profesional en laboratorio, en las áreas de Sanidad y Química.',
 en:'I am interested in the '+job+' position at '+org+'. I hold two official Spanish vocational qualifications in laboratory work, covering health sciences and chemistry.',
 de:'Die Position '+job+' bei '+org+' interessiert mich. Ich verfüge über zwei offizielle spanische Berufsabschlüsse im Laborbereich, in den Fachrichtungen Gesundheit und Chemie.'
 }[lang];
 const closing={es:'Me gustaría aportar esta formación y experiencia al equipo y ampliar mis competencias en las funciones del puesto. Quedo a su disposición para una entrevista.',en:'I would welcome the opportunity to contribute this training and experience to the team and develop my skills in the responsibilities of the role. I would be pleased to discuss my application in an interview.',de:'Gerne möchte ich meine Ausbildung und Praktikumserfahrung in Ihr Team einbringen und meine Kenntnisse in den Aufgaben der Stelle weiterentwickeln. Über die Gelegenheit zu einem persönlichen Gespräch freue ich mich.'}[lang];
 return [{es:'Candidatura: ',en:'Application: ',de:'Bewerbung: '}[lang]+job,{es:'Estimado equipo de selección:',en:'Dear hiring team,',de:'Sehr geehrte Damen und Herren,'}[lang],intro,lines.join(' '),closing,{es:'Atentamente,',en:'Kind regards,',de:'Mit freundlichen Grüßen'}[lang]+'\nJhon M. Cuenca'].join('\n\n');
}
