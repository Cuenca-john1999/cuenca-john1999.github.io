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
// Validate the exact uncompressed PDF dialect emitted by cv-pdf-engine.
// This is intentionally not a general PDF parser or an ATS certification.
function inspectGeneratedPDF(pdf){
 const fail=reason=>({valid:false,reason,streams:[]});
 if(typeof pdf!=='string'||!pdf.startsWith('%PDF-1.4\n')||/[^\x00-\x7f]/.test(pdf))return fail('header');
 const end=pdf.match(/startxref\n(\d+)\n%%EOF\n$/);
 if(!end)return fail('eof');
 const xrefAt=Number(end[1]);
 if(!Number.isSafeInteger(xrefAt)||xrefAt<=0||xrefAt>=pdf.length)return fail('xref-offset');
 const xref=pdf.slice(xrefAt).match(/^xref\n0 (\d+)\n([\s\S]*?)trailer\n<< \/Size (\d+) \/Root 1 0 R >>\nstartxref\n(\d+)\n%%EOF\n$/);
 if(!xref||Number(xref[1])!==Number(xref[3])||Number(xref[4])!==xrefAt)return fail('xref');
 const size=Number(xref[1]),lines=xref[2].trimEnd().split('\n');
 if(size<7||lines.length!==size||lines[0]!=='0000000000 65535 f ') {
  // trimEnd affects only the very last entry, not the free entry.
  return fail('xref-size');
 }
 const offsets=[0],objects=[null];
 for(let i=1;i<size;i++){
  const m=lines[i].match(/^(\d{10}) 00000 n ?$/);
  if(!m)return fail('xref-entry');
  const off=Number(m[1]);
  if(off<=offsets[i-1]||off>=xrefAt||!pdf.startsWith(i+' 0 obj\n',off))return fail('object-offset');
  offsets.push(off);
 }
 for(let i=1;i<size;i++){
  const chunk=pdf.slice(offsets[i],offsets[i+1]??xrefAt);
  const marker=i+' 0 obj\n';
  if(!chunk.endsWith('\nendobj\n'))return fail('object-end');
  objects.push(chunk.slice(marker.length,-'\nendobj\n'.length));
 }
 if(objects[1]!=='<< /Type /Catalog /Pages 2 0 R >>')return fail('catalog');
 const tree=objects[2]?.match(/^<< \/Type \/Pages \/Kids \[([\d R]+)\] \/Count (\d+) >>$/);
 if(!tree)return fail('page-tree');
 const kids=[...tree[1].matchAll(/(\d+) 0 R/g)].map(m=>Number(m[1])),pages=Number(tree[2]);
 if(pages<1||kids.length!==pages||new Set(kids).size!==pages||size!==5+2*pages||kids.some((id,i)=>id!==5+2*i))return fail('page-count');
 const streams=[];
 for(const id of kids){
  const page=objects[id];
  if(!page?.includes('/Type /Page /Parent 2 0 R /MediaBox [0 0 595 842]')||!page.endsWith('/Contents '+(id+1)+' 0 R >>'))return fail('page-reference');
  const contents=objects[id+1]?.match(/^<< \/Length (\d+) >>\nstream\n([\s\S]*?)endstream$/);
  if(!contents||Number(contents[1])!==contents[2].length)return fail('stream-length');
  const raw=contents[2],ops=[...raw.matchAll(/BT \/F[12] ([\d.]+) Tf [^\n]+? 1 0 0 1 (-?[\d.]+) (-?[\d.]+) Tm \((?:\\[0-7]{1,3}|\\.|[^\\()])*\) Tj ET/g)];
  if(!ops.length||ops.length!==[...raw.matchAll(/\bTj ET\b/g)].length)return fail('text-operators');
  if(ops.some(op=>{const [z,x,y]=op.slice(1).map(Number);return ![z,x,y].every(Number.isFinite)||z<6||z>32||x<43||x>552||y<24||y>821;}))return fail('text-position');
  streams.push(raw);
 }
 return {valid:true,reason:'',streams,pages};
}
const displayText=s=>String(s).normalize('NFC').replace(/[–—]/g,'-').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
function bodyBulletRows(streams){
 const rows=[];
 for(const stream of streams){
  let current=null;
  function flush(){if(current?.length)rows.push(displayText(current.join(' ')));current=null;}
  for(const line of stream.split('\n')){
   if(/^0 0 0 rg 54 [\d.]+ 2\.4 2\.4 re f$/.test(line)){flush();current=[];continue;}
   if(current){
    if(/ 1 0 0 1 62(?:\.00)? [\d.]+ Tm /.test(line)&&line.includes(' Tj ET'))current.push(extractCVText(line));
    else flush();
   }
  }
  flush();
 }
 return rows;
}
function appendixRows(streams){
 const rows=[];
 for(const raw of streams){
  for(const line of raw.split('\n')){
   if(!/^BT \/F2 10\.4 Tf .* 1 0 0 1 51\.00 [\d.]+ Tm /.test(line))continue;
   const content=extractCVText(line),start=content.match(/^(\d+)\. (.*)$/);
   if(start)rows.push({number:Number(start[1]),name:start[2]});
   else if(rows.length)rows.at(-1).name+=' '+content;
  }
 }
 return rows.map(row=>({...row,name:displayText(row.name)}));
}
export function checkCVPDF(data,ids,lang,pdf,format,{requireBody=false,expectedEntries=[]}={}){
 const text=extractCVText(pdf);
 const structural=format==='abbreviated'?{valid:true,streams:[],pages:Number(String(pdf).match(/\/Count\s+(\d+)/)?.[1]||0)}:inspectGeneratedPDF(pdf);
 const pages=structural.pages||0,streams=structural.streams;
 const annex=streams.findIndex(page=>/^(?:JHON M\. CUENCA[\s\S]*?)(?:Anexo de competencias|Skills appendix|Kompetenzanhang)/i.test(extractCVText(page)));
 const main=requireBody&&annex>=0?streams.slice(0,annex):streams;
 const bodyText=requireBody?main.map(extractCVText).join('\n'):text;
 const body=' '+norm(bodyText)+' ',rows=requireBody?bodyBulletRows(main):[];
 const missing=format==='abbreviated'?[]:unique(ids).filter(id=>{
  const s=data.skills.find(s=>s.id===id);if(!s?.locales?.[lang])return true;
  const name=displayText(s.locales[lang].name);
  if(requireBody)return rows.filter(row=>row===name+'.'||row.startsWith(name+': ')).length!==1;
  return !body.includes(' '+norm(name)+' ');
 });
 const formatOK=format==='classic'?pages>=2&&(!requireBody||annex<0):format==='extended'?pages>2&&(!requireBody||annex>=2):format==='abbreviated'?pages>0&&pages<=4:false;
 const missingDetails=requireBody?expectedEntries.filter(e=>!rows.includes(displayText(e.name+(e.detail?': '+e.detail:'.')))).map(e=>e.id):[];
 const appendix=requireBody&&format==='extended'&&annex>=0?appendixRows(streams.slice(annex)):[];
 const expectedAppendix=unique(ids).map(id=>data.skills.find(s=>s.id===id)).filter(Boolean).sort((a,b)=>a.locales[lang].order-b.locales[lang].order);
 const appendixOK=!requireBody||format!=='extended'||(appendix.length===expectedAppendix.length&&appendix.every((r,i)=>r.number===i+1&&r.name===displayText(expectedAppendix[i].locales[lang].name)));
 const reason=structural.reason||(!formatOK?'format':missing.length?'body-inventory':missingDetails.length?'body-detail':!appendixOK?'appendix-inventory':'');
 return {pages,hasText:!!text.trim(),missing,missingDetails,bodyText,rows,appendix,structural:structural.valid,reason,valid:structural.valid&&!!text.trim()&&missing.length===0&&missingDetails.length===0&&formatOK&&appendixOK};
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
