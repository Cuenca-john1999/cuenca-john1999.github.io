import {analyse,facts} from '../assets/js/cv-builder-core.mjs';
import {assessment,detailedAssessment} from '../assets/js/cv-fit.mjs';
import {evidenceIndex,semanticAssessment} from '../assets/js/cv-semantic.mjs';
import {REASONING_MODELS,makePacket,messagesFor,materializePlan,evaluateAnchors,trainingBridges} from '../assets/js/cv-reasoning.mjs';
const $=id=>document.getElementById(id),el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const [data,cases,ui]=await Promise.all(['../data/market/common-evidence.json','./fixtures/cv-reasoning-holdout.json','../data/market/cv-builder-ui.json'].map(async url=>{const r=await fetch(url);if(!r.ok)throw Error('Asset unavailable');return r.json();}));
for(const m of REASONING_MODELS){const o=el('option',m.id+' · ~'+m.memoryMB+' MB estimated VRAM');o.value=m.id;$('model').append(o);}
for(const c of cases){const o=el('option',c.id+' / '+c.sector);o.value=c.id;$('sample').append(o);}
let revision=0,active=new Set(),modelWorker=null,busy=false;
function stop(clear=false){
 revision++;for(const item of active){item.worker.terminate();item.reject(Error('Cancelled'));}active.clear();
 modelWorker?.terminate();modelWorker=null;busy=false;
 for(const id of ['run','baseline','benchmark'])$(id).disabled=false;
 $('cancel').disabled=true;if(clear){$('offer').value='';$('sample').value='';$('result').replaceChildren();$('status').textContent='Cleared';}
}
function ask(worker,message,token,timeout=300000){
 return new Promise((resolve,reject)=>{
  const item={worker,reject:e=>finish(reject,e)};
  const finish=(fn,value)=>{clearTimeout(timer);active.delete(item);worker.onmessage=null;worker.onerror=null;worker.onmessageerror=null;fn(value);};
  const timer=setTimeout(()=>{worker.terminate();if(worker===modelWorker)modelWorker=null;finish(reject,Error('Timed out'));},timeout);
  active.add(item);
  worker.onmessage=({data:m})=>{
   if(token!==revision)return;
   if(m.type==='result')finish(resolve,m);
   else if(m.type==='error')finish(reject,Error(m.message||'Model error'));
   else if(m.type==='progress'||m.type==='download'||m.type==='loading')$('status').textContent='Local model / assets · '+(m.progress??m.percent??m.phase??m.type);
  };
  worker.onerror=()=>finish(reject,Error('Worker unavailable'));worker.onmessageerror=worker.onerror;
  worker.postMessage(message);
 });
}
function show(report,lang,fit){
 const labels={es:{base:'Conclusión del motor existente',selected:'Argumentos principales',open:'Condiciones y funciones por contrastar',excluded:'Requisitos excluidos',original:'Fragmento original',practice:'Experiencia práctica relacionada',training:'Formación o conocimiento relacionado',explicit:'Técnica mencionada expresamente; no acredita autonomía ni equivalencia profesional.',context:'Relación contextual; no equivale a realizar la función exacta.',trace:'Contraste completo',none:'Sin evidencias suficientes para formular argumentos.'},en:{base:'Existing evaluator conclusion',selected:'Main arguments',open:'Conditions and duties to review',excluded:'Excluded requirements',original:'Original passage',practice:'Relevant practical experience',training:'Related training or knowledge',explicit:'Explicitly named method; this does not establish autonomy or professional equivalence.',context:'Contextual relationship, not proof of the exact duty.',trace:'Full evidence trace',none:'Insufficient evidence for positive arguments.'},de:{base:'Ergebnis des bestehenden Prüfsystems',selected:'Hauptargumente',open:'Zu klärende Bedingungen und Aufgaben',excluded:'Ausgeschlossene Anforderungen',original:'Originalpassage',practice:'Relevante Praxiserfahrung',training:'Relevante Ausbildung oder Kenntnisse',explicit:'Ausdrücklich genannte Methode; kein Nachweis für Selbstständigkeit oder berufliche Gleichwertigkeit.',context:'Fachlicher Bezug, kein Nachweis der exakten Tätigkeit.',trace:'Vollständiger Evidenznachweis',none:'Keine ausreichenden Belege für positive Argumente.'}}[lang];
 const copy=ui[lang],mode={es:['Selección validada del modelo','Motor determinista'],en:['Validated model selection','Deterministic baseline'],de:['Validierte Modellauswahl','Deterministische Grundlage']}[lang];
 const node=el('section');node.lang=lang;node.append(el('h2',labels.base+' · '+copy[report.verdict]),el('p',copy[report.verdict+'Text']),el('p',report.mode==='model'?mode[0]:mode[1]),el('h3',labels.selected));
 for(const {row,proof} of report.selected){
  const block=el('section');block.append(el('strong',[labels[row.state],copy.priorities[row.priority]].filter(Boolean).join(' · ')),el('blockquote',row.passage),el('p',[proof.name,proof.source,proof.level].filter(Boolean).join(' · ')));
  if(proof.detail)block.append(el('p',proof.detail));block.append(el('p',labels[proof.scope]||labels.context));node.append(block);
 }
 if(!report.selected.length)node.append(el('p',labels.none));
 const open=el('ul'),groups=new Map();
 for(const r of [...report.open,...fit.checks]){
  const key=r.passage;if(!groups.has(key))groups.set(key,{priority:r.priority,labels:new Set()});
  for(const c of r.conditions||[r]){const label=c.label?.[lang];if(label)groups.get(key).labels.add(label);}
 }
 for(const [passage,r] of groups)open.append(el('li',[copy.priorities[r.priority],[...r.labels].join(' · '),passage].filter(Boolean).join(' — ')));
 if(open.childElementCount)node.append(el('h3',labels.open),open);
 const related=trainingBridges(fit,data,lang);
 if(related.length){
  node.append(el('h3',{es:'Base transferible y límites',en:'Transferable foundations and limitations',de:'Übertragbare Grundlagen und Grenzen'}[lang]));
  for(const b of related){const section=el('section');section.append(el('strong',b.label),el('p',[b.name,b.source,b.level].join(' · ')),el('p',b.explanation));node.append(section);}
 }
 if(report.excluded.length){const l=el('ul');for(const r of report.excluded)l.append(el('li',r.passage));node.append(el('h3',labels.excluded),l);}
 const details=el('details');details.append(el('summary',labels.trace));for(const r of report.rows){const p=el('p',[copy.deepStates[r.state],copy.priorities[r.priority]].filter(Boolean).join(' · ')+' — '+r.passage+' — '+r.proofs.map(x=>x.key).join(', '));details.append(p);}node.append(details);return node;
}
async function evaluate(offer,lang,token,withModel,withSemantic){
 const r=analyse(data,offer),fit=assessment(data,r,offer);let review=null;
 if(withSemantic){
  const worker=new Worker(new URL('../assets/js/cv-semantic-worker.mjs',import.meta.url),{type:'module'});
  try{const s=await ask(worker,{type:'analyse',entries:evidenceIndex(data,facts),offer},token);review=semanticAssessment(s.byPassage,data,facts,r,offer);}catch(e){if(token!==revision)throw e;}finally{worker.terminate();}
 }
 const detail=detailedAssessment(data,r,fit,offer,review,analyse,facts),packet=makePacket(detail,data,facts,lang),baseline=materializePlan(null,packet,detail);
 let answer=null,error=null;
 if(withModel&&packet.count){
  try{
   modelWorker??=new Worker(new URL('../assets/js/cv-reasoning-worker.mjs',import.meta.url),{type:'module'});
   answer=await ask(modelWorker,{type:'plan',model:$('model').value,packet:{messages:messagesFor(packet),schema:packet.schema}},token,600000);
  }catch(e){if(token!==revision)throw e;error=String(e.message||e).slice(0,160);}
 }
 if(token!==revision)throw Error('Cancelled');
 return {baseline,report:materializePlan(answer?.raw,packet,detail),fit,answer,error};
}
async function run(kind){
 if(busy)return;
 const offer=$('offer').value.trim();if(kind!=='benchmark'&&!offer){$('status').textContent='Paste a vacancy first.';return;}
 busy=true;const token=++revision;const output=$('result');output.replaceChildren();for(const id of ['run','baseline','benchmark'])$(id).disabled=true;$('cancel').disabled=false;
 try{
  if(kind==='benchmark'){
   for(const c of cases){if(token!==revision)return;$('status').textContent='Benchmark: '+c.id;const x=await evaluate(c.offer,c.lang,token,true,$('semantic').checked);
    const a=evaluateAnchors(x.baseline,c.expected,c.blocked),b=evaluateAnchors(x.report,c.expected,c.blocked);
    const row=el('section');row.append(el('h2',c.id),el('p','Baseline expected anchors: '+a.recovered+'/'+a.expected+'; selected: '+a.keys.join(', ')),el('p','Model/fallback expected anchors: '+b.recovered+'/'+b.expected+'; selected: '+b.keys.join(', ')),el('p','Forbidden anchors: '+b.blocked.length+' · '+x.report.mode),el('p',x.answer?'Load '+x.answer.loadMs+' ms · inference '+x.answer.inferenceMs+' ms':x.error||'No generation'),show(x.report,c.lang,x.fit));output.append(row);
   }
  }else{
   $('status').textContent='Analysing vacancy locally';
   const lang=$('language').value,x=await evaluate(offer,lang,token,kind==='model',$('semantic').checked);
   if(token!==revision)return;output.append(show(x.report,lang,x.fit));
   if(x.answer)output.append(el('p','Load '+x.answer.loadMs+' ms · inference '+x.answer.inferenceMs+' ms · '+x.report.mode));
   if(x.error)output.append(el('p','Model unavailable; baseline preserved. '+x.error));
   if(kind==='model'&&x.report.mode==='baseline'&&!x.error)output.append(el('p','No valid model selection; baseline preserved.'));
  }
  if(token===revision)$('status').textContent='Finished. Diagnostic results are not hiring accuracy.';
 }catch(e){if(token===revision)$('status').textContent='Unavailable: '+String(e.message||e).slice(0,160);}
 finally{if(token===revision){modelWorker?.terminate();modelWorker=null;busy=false;for(const id of ['run','baseline','benchmark'])$(id).disabled=false;$('cancel').disabled=true;}}
}
$('sample').addEventListener('change',()=>{stop();$('result').replaceChildren();$('status').textContent='';const c=cases.find(c=>c.id===$('sample').value);if(c){$('offer').value=c.offer;$('language').value=c.lang;}});
for(const id of ['offer','language','model','semantic'])$(id).addEventListener('input',()=>{stop();$('result').replaceChildren();$('status').textContent='';});
$('baseline').onclick=()=>run('baseline');$('run').onclick=()=>run('model');$('benchmark').onclick=()=>run('benchmark');$('cancel').onclick=()=>stop(true);
