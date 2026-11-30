import {analyse,compose,composePreset,presetCVIds,presetInventoryIds,composeExtended,recommendCVSkills,MAX_SKILLS,focusRoutes,facts} from './cv-builder-core.mjs?v=12b3cb716ec2';
import {zip} from './cv-builder-zip.mjs';
import {reviewCV,checkCVPDF,draftApplicationLetter,academicProjects,projectSummary} from './cv-quality.mjs?v=ccfb5582099e';
import {DEFAULT_CV_FORMAT,availableCVFormats,getCVFormat,formatSelectorLabel,formatDescription,formatQRNote,renderCVFormat,cvFormatFilename} from './cv-formats.mjs?v=62a41f36f3db';
import {createCVAControls,cvaCopy} from './cv-cva-ui.mjs?v=607da688aeae';
import {assessment,explainAssessment,summarySections,detailedAssessment,localTranslation} from './cv-fit.mjs?v=c4461d8afb8f';
import {evidenceIndex,validateSuggestions,semanticAssessment} from './cv-semantic.mjs?v=a8d99130326c';
const root=new URL('../../',import.meta.url),mount=document.querySelector('[data-cv-builder]'),$=id=>mount?.querySelector('#'+id);
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;};
const fetchJSON=async path=>{const r=await fetch(new URL(path+'?v=evidence-audit-20261130b',root));if(!r.ok)throw Error('Load');return r.json();};
let lang=mount?.dataset.cvLang||new URLSearchParams(location.search).get('lang')||document.documentElement.lang;if(!['es','en','de'].includes(lang))lang='en';
const standalone=mount?.dataset.cvStandalone==='true';
const requestedFormat=new URLSearchParams(location.search).get('format');
const initialFormat=['cva','abbreviated'].includes(requestedFormat)?'abbreviated':requestedFormat==='extended'?'extended':DEFAULT_CV_FORMAT;
const state={lang,format:initialFormat,showOutput:initialFormat!==DEFAULT_CV_FORMAT,role:'general',preset:true,ids:[],offer:'',second:'',search:'',analysis:null,comparison:null,docs:new Set(),all:false,topic:'',advanced:false,extra:false,details:false};
let data,cv,copy,recruit,refs={},semanticWorker=null,semanticTimer=null,translationRevision=0;
const semantic={busy:false,status:'',rows:[],offer:'',passages:0,review:null};
const skill=id=>data.skills.find(s=>s.id===id),t=()=>copy[state.lang];
const label=(name,node)=>{const e=el('label');e.append(el('span',name),node);return e;};
const btn=(text,fn,id,primary=false)=>{const n=el('button',text,primary?'primary':'');n.type='button';n.id=id;n.addEventListener('click',fn);return n;};
const field=(tag,id,value,fn)=>{const n=el(tag);n.id=id;n.value=value;n.addEventListener('input',()=>fn(n.value));return n;};
const list=items=>{const n=el('ul');for(const item of items)n.append(el('li',item));return n;};
const panel=title=>{const n=el('div',undefined,'cv-panel');n.append(el('h4',title,'cv-step'));return n;};
const recommended=()=>state.role==='general'?cv.selections.general:focusRoutes(data)[state.role].skills;
const presetIds=()=>presetCVIds(data,state.role);
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function status(s){refs.status.textContent=s;}
const selectionLimit=()=>data.skills.length;
const extendedCopy=()=>({
 es:{all:'Seleccionar todo el catálogo',hint:'12 es una recomendación para candidaturas breves, no un límite. Puedes seleccionar todas las competencias.',over:'La selección supera el catálogo disponible.',limit:'Se conservará toda la selección; el PDF añade páginas según sea necesario.',long:'Has superado las 12 competencias recomendadas. El CV habitual añadirá un anexo paginado sin eliminar ninguna.',cva:'El CVA admite toda la selección como base, pero el resumen editable y el PDF deben respetar sus límites de 5.000 caracteres y 4 páginas.'},
 en:{all:'Select full catalogue',hint:'12 is a recommendation for short applications, not a limit. You can select all skills.',over:'Selection exceeds the available catalogue.',limit:'The full selection is retained; the PDF adds pages as needed.',long:'You have exceeded the recommended 12 skills. The standard CV will add a paginated appendix without removing any.',cva:'All skills can be selected for CVA preparation, but its editable summary and PDF must respect 5,000 characters and four pages.'},
 de:{all:'Gesamten Katalog auswählen',hint:'12 ist eine Empfehlung für kurze Bewerbungen, keine Obergrenze. Alle Kompetenzen sind auswählbar.',over:'Die Auswahl überschreitet den verfügbaren Katalog.',limit:'Die gesamte Auswahl bleibt erhalten; das PDF erhält bei Bedarf zusätzliche Seiten.',long:'Mehr als 12 empfohlene Kompetenzen ausgewählt. Der Standard-Lebenslauf erhält einen mehrseitigen Anhang ohne Weglassen.',cva:'Alle Kompetenzen sind für die CVA-Vorbereitung auswählbar; die bearbeitbare Zusammenfassung und das PDF müssen 5.000 Zeichen und vier Seiten einhalten.'}
 })[state.lang];
function choose(ids,preset=false){state.preset=preset;state.ids=[...new Set(ids)];renderSelection();renderPreview();}
function runAnalysis(event){if(!state.offer.trim()){clearVacancies();$('cv-offer').reportValidity();return;}cancelSemantic();semantic.rows=[];semantic.offer='';semantic.status='';semantic.review=null;renderSemantic();state.analysis=analyse(data,state.offer);state.comparison=state.second.trim()?analyse(data,state.second):null;state.role=state.analysis.route;refs.role.value=state.role;choose(recommendedSelection());renderAnalysis();refs.output.hidden=false;translateVacancies();if(event){const result=refs.results.querySelector('.cv-fit-overview');result?.focus({preventScroll:true});result?.scrollIntoView({block:'nearest'});}}
async function translateVacancies(){const revision=++translationRevision,values=[state.offer,state.second].filter(v=>v.trim()),box=refs.translation;box.replaceChildren();if(!values.length)return;const m=t(),progress=el('p',m.translationWorking,'muted');progress.setAttribute('role','status');box.append(progress);const results=await Promise.all(values.map(v=>localTranslation(v,state.lang)));if(revision!==translationRevision)return;box.replaceChildren();for(let i=0;i<results.length;i++){const result=results[i];if(result.kind==='same')continue;if(result.kind==='translated'){const d=el('details');d.append(el('summary',m.fitTranslated+(i?' · 2':'')),el('p',m.translationNote,'muted'),el('p',result.text,'cv-translated'));box.append(d);}else box.append(el('p',m.translationUnavailable,'muted'));}if(results.some(r=>r.kind==='unavailable')&&globalThis.Translator&&globalThis.LanguageDetector)box.append(btn(m.translationRetry,translateVacancies,'cv-translation-retry'));}
function renderAnalysis(){
 const box=refs.results;box.replaceChildren();if(!state.analysis)return;
 const m=t(),lang=state.lang;
 const skillName=hit=>skill(hit.id).locales[lang].name;
 const passageText=hit=>[hit.kind==='field'?m.fieldContextNote:m.priorities[hit.priority],hit.passage].filter(Boolean).join(' · ');
 const factLabel=id=>m.factNames[id]||facts[id][lang];
 const checkName=hit=>hit.label?.[lang]||m.fitUnknown;
 const shortNames=(rows,name)=>{const names=[...new Set(rows.map(name))];return names.slice(0,3).join(' · ')+(names.length>3?' · +'+(names.length-3)+' '+m.fitOtherCount:'');};
 function group(title,rows,render){if(!rows.length)return null;const d=el('details',undefined,'cv-fit-group');d.append(el('summary',title+' ('+rows.length+')'));const body=el('div',undefined,'cv-fit-group-body');for(const hit of rows)body.append(render(hit));d.append(body);return d;}
 function evidence(hit){const s=skill(hit.id),v=s.locales[lang],d=el('details',undefined,'cv-fit-item');d.append(el('summary',v.name),el('p',v.level+' · '+s.source,'muted'),el('p',v.detail),el('p',passageText(hit),'muted'));return d;}
 function check(hit){const d=el('details',undefined,'cv-fit-item');const title=hit.label?.[lang]||hit.passage.slice(0,100)+(hit.passage.length>100?'…':'');d.append(el('summary',title),el('p',passageText(hit),'muted'));return d;}
 function show(result,title,offer){
  const fit=assessment(data,result,offer),block=el('div',undefined,'cv-fit-report'),overview=el('section',undefined,'cv-fit-overview');
  overview.setAttribute('aria-label',m.fitTitle);overview.tabIndex=-1;overview.dataset.verdict=fit.verdict;
  if(state.comparison)overview.append(el('p',title,'muted'));
  const explanation=explainAssessment(data,result,fit,lang,facts);
  overview.append(el('p',m.fitTitle,'cv-fit-kicker'),el('h3',m[fit.verdict],'cv-verdict'),el('p',m[fit.verdict+'Text'],'cv-fit-lead'));
  const reason=el('div',undefined,'cv-fit-reason'),sections=summarySections(data,result,fit,lang,facts);
  for(const section of sections){
   const part=el('section',undefined,'cv-fit-section');part.dataset.kind=section.kind||'standard';part.append(el('h4',section.title));
   if(section.cards){
    const cards=el('div',undefined,'cv-fit-source-grid');
    for(const card of section.cards){const article=el('article',undefined,'cv-fit-source');article.append(el('h5',card.source));
     const items=el('ul',undefined,'cv-fit-evidence-list');
     for(const item of card.items){const li=el('li');li.append(el('strong',item.name));if(item.detail)li.append(el('p',item.detail));items.append(li);}
     article.append(items);cards.append(article);
    }
    if(cards.childElementCount)part.append(cards);for(const note of section.notes||[])part.append(el('p',note,'cv-fit-context-note'));
   }else if(section.items){
    if(section.items.length){const items=el('ul',undefined,'cv-fit-evidence-list cv-fit-compact-list');for(const item of section.items)items.append(el('li',item));part.append(items);}
    for(const note of section.notes||[])part.append(el('p',note,'cv-fit-context-note'));
   }else for(const para of section.paragraphs)part.append(el('p',para));
   reason.append(part);
  }
  if(!sections.length)reason.append(el('p',explanation.why));overview.append(reason);
  if(result===state.analysis){const brief=el('p',undefined,'cv-fit-summary-line');brief.id='cv-semantic-brief';brief.hidden=true;overview.append(brief);}
  overview.append(el('p',m.fitNote,'muted'));block.append(overview);
  const details=el('details',undefined,'cv-fit-detail'),body=el('div',undefined,'cv-fit-detail-body');
  details.append(el('summary',m.fitMore),body);
  for(const g of [group(m.fitDirect,fit.direct,evidence),group(m.fitPartial,fit.partial,evidence),group(m.fieldSkills,fit.field,evidence),group(m.fitGap,fit.checks.filter(x=>x.priority!=='preferred'),check),group(m.fitOptional,fit.checks.filter(x=>x.priority==='preferred'),check)])if(g)body.append(g);
  if(result.factIds?.length){const d=el('details',undefined,'cv-fit-group');d.append(el('summary',m.transferable+' ('+result.factIds.length+')'),list(result.factIds.map(id=>facts[id][lang])));body.append(d);}
  if(result.context?.length){const d=group(m.tasks,result.context,c=>{const row=el('details',undefined,'cv-fit-item');row.append(el('summary',c.label[lang]),el('p',passageText(c),'muted'));return row;});body.append(d);}
  if(result.notRequired?.length){const d=el('details',undefined,'cv-fit-group');d.append(el('summary',m.notRequired),list(result.notRequired.map(g=>g.label[lang])));body.append(d);}
  if(body.childElementCount)block.append(details);return block;
 }
 box.append(show(state.analysis,m.offer,state.offer));
 if(state.comparison){const d=el('details',undefined,'cv-fit-detail');d.append(el('summary',m.fitComparison),show(state.comparison,m.second,state.second));const a=new Set(state.analysis.matches.map(x=>x.id)),b=new Set(state.comparison.matches.map(x=>x.id)),cmp=el('div',undefined,'comparison');for(const [title,ids] of [[m.shared,[...a].filter(id=>b.has(id))],[m.only1,[...a].filter(id=>!b.has(id))],[m.only2,[...b].filter(id=>!a.has(id))]]){const c=el('div');c.append(el('h3',title),ids.length?list(ids.map(id=>skill(id).locales[lang].name)):el('p','—'));cmp.append(c);}d.append(cmp);box.append(d);}
 const deep=btn(m.semanticRun,()=>{const panel=$('cv-semantic-details');panel.open=true;runSemantic();panel.scrollIntoView({block:'nearest'});},'cv-fit-deep',false);deep.setAttribute('aria-controls','cv-semantic-details');deep.disabled=semantic.busy;box.append(deep);updateSemanticBrief();
 const use=btn(m.use,applyRecommended,'cv-use-suggestions',false);use.disabled=!state.analysis.matches.length;const body=box.querySelector('.cv-fit-detail-body');if(body)body.append(use);else box.append(use);
}

function cancelSemantic(){
 if(semantic.busy&&semanticWorker){semanticWorker.terminate();semanticWorker=null;}
 clearTimeout(semanticTimer);semantic.busy=false;semantic.status='';
}
function invalidateSemantic(){cancelSemantic();semantic.rows=[];semantic.offer='';semantic.passages=0;semantic.review=null;renderSemantic();}
function invalidateVacancies(){translationRevision++;refs.translation?.replaceChildren();const hadAnalysis=Boolean(state.analysis||state.comparison);state.analysis=null;state.comparison=null;if(semantic.busy||semantic.rows.length||semantic.offer||semantic.status)invalidateSemantic();if(hadAnalysis){renderAnalysis();renderSelection();renderPreview();refs.output.hidden=!refs.manual.open&&!state.showOutput;}}
function clearVacancies(){state.offer='';state.second='';$('cv-offer').value='';$('cv-second-offer').value='';invalidateVacancies();if(semanticWorker){semanticWorker.terminate();semanticWorker=null;}$('cv-offer').focus();}
function recommendedSelection(){
 // Semantic-only suggestions remain advisory until explicitly selected.
 return recommendCVSkills(data,state.analysis,state.format==='extended'?selectionLimit():MAX_SKILLS);
}
function applyRecommended(){state.search='';state.topic='';refs.search.value='';refs.topic.value='';choose(recommendedSelection());refs.output.hidden=false;}
let previewUrl=null;
function refreshPDFPreview(){
 if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}
 if(!refs.pdfFrame||!refs.pdfDetails?.open||!state.ids.length||state.ids.length>selectionLimit()){if(refs.pdfFrame)refs.pdfFrame.removeAttribute('data');return;}
 try{previewUrl=URL.createObjectURL(pdfBlob());refs.pdfFrame.data=previewUrl;}catch(e){refs.pdfFrame.removeAttribute('data');status(t().error+(' '+String(e.message||e)));}
}
function updateSemanticBrief(){const brief=$('cv-semantic-brief'),deep=$('cv-fit-deep');if(deep)deep.disabled=semantic.busy;if(brief){brief.hidden=!semantic.review;brief.textContent=semantic.review?t().deepReady:'';}}
function renderSemantic(){
 if(!refs.semantic)return;updateSemanticBrief();const m=t(),box=refs.semantic;box.replaceChildren();
 const run=btn(m.semanticRun,runSemantic,'cv-semantic-run',false);run.disabled=semantic.busy;box.append(run);
 if(semantic.busy)box.append(btn(m.semanticCancel,()=>{cancelSemantic();renderSemantic();},'cv-semantic-cancel'));
 box.append(el('p',m.semanticNotice,'muted'));
 const status=el('p',semantic.status,'muted');status.id='cv-semantic-status';status.setAttribute('role','status');box.append(status);
 if(semantic.review){
  const review=semantic.review,report=el('section',undefined,'cv-fit-overview');report.id='cv-semantic-assessment';
  const base=assessment(data,state.analysis,state.offer),detail=detailedAssessment(data,state.analysis,base,state.offer,review,analyse,facts),keyName=key=>{const [kind,id]=key.split(':');return kind==='skill'?skill(id).locales[state.lang].name:t().factNames[id]||facts[id][state.lang];};
  report.dataset.verdict=base.verdict;
  report.append(el('p',m.semanticFitTitle,'cv-fit-kicker'),el('h4',m[base.verdict],'cv-verdict'),el('p',m[base.verdict+'Text'],'cv-fit-lead'),el('p',m.deepMethod,'muted'));
  const counts=el('div',undefined,'cv-fit-counts');
  for(const [label,value] of [[m.deepPractice,detail.practical.length],[m.deepTraining,detail.training.length],[m.deepOpen,detail.open.length]]){const cell=el('div');cell.append(el('strong',String(value)),el('span',label));counts.append(cell);}
  report.append(counts,el('p',m.deepCountNote,'muted'));
  if(detail.open.length&&detail.open.every(x=>x.priority==='preferred'))report.append(el('p',m.deepOnlyDesired,'cv-fit-lead'));
  else if(detail.open.some(x=>x.priority==='required'))report.append(el('p',m.deepRequiredReview,'cv-fit-lead'));
  if(detail.semanticCount)report.append(el('p',m.deepModelLinks.replace('{n}',String(detail.semanticCount)),'muted'));
  else report.append(el('p',m.deepNoModelLinks,'muted'));
  function item(row,full=false){
   const node=el('section',undefined,'cv-deep-row'),heading=row.label?.[state.lang]||row.proofs[0]&&keyName(row.proofs[0].key)||m.fitUnknown;
   const header=el('div',undefined,'cv-deep-row-header');header.append(el('h5',heading),el('span',m.deepStates[row.state],'cv-deep-status'));node.append(header);
   if(m.priorities[row.priority])node.append(el('p',m.priorities[row.priority],'muted'));
   for(const h of row.proofs.slice(0,full?row.proofs.length:2)){
    const proof=el('div',undefined,'cv-deep-proof');
    if(h.key.startsWith('skill:')){const s=skill(h.id),v=s.locales[state.lang];proof.append(el('strong',v.name+' · '+s.source),el('p',v.detail),el('p',v.level+' · '+m.deepRelations[h.relation],'muted'));}
    else proof.append(el('p',facts[h.id][state.lang]));
    if(h.semantic)proof.append(el('p',m.deepSemanticLink,'muted'));node.append(proof);
   }
   if(row.conditions.length)node.append(el('p',m.deepCondition+': '+row.conditions.map(x=>x.label?.[state.lang]).filter(Boolean).join(' · ')));
   if(!row.proofs.length)node.append(el('p',m.deepStatesText[row.state]||m.deepStatesText.unresolved,'muted'));
   if(full&&row.hypotheses.length)node.append(el('p',m.semanticPotential+': '+row.hypotheses.map(keyName).join(' · '),'muted'));
   const original=el('details',undefined,'cv-fit-item');original.append(el('summary',m.semanticPassage),el('p',row.passage,'muted'));node.append(original);return node;
  }
  if(detail.examples.length){report.append(el('h4',m.deepExamples));for(const row of detail.examples)report.append(item(row));}
  if(detail.excluded.length)report.append(el('p',m.deepExcluded,'muted'));
  const trace=el('details',undefined,'cv-fit-detail');trace.append(el('summary',m.deepAll+' ('+detail.rows.length+')'));
  for(const row of detail.rows)trace.append(item(row,true));
  if(detail.excluded.length){const ex=el('details',undefined,'cv-fit-group');ex.append(el('summary',m.notRequired),list(detail.excluded.map(x=>x.passage)));trace.append(ex);}
  if(trace.childElementCount>1)report.append(trace);box.append(report);
 }
 if(!semantic.rows.length)return;
 box.append(el('p',m.semanticCaution,'muted'));
 const chosen=new Set(),details=el('div'),checks=[];
 const recommendedButton=btn(m.applyRecommended,applyRecommended,'cv-apply-recommended',false);recommendedButton.disabled=!recommendedSelection().length;details.append(recommendedButton);
 for(const hit of [...semantic.rows].sort((a,b)=>{const group=x=>x.key.startsWith('fact:')?2:x.corroborated?0:1;return group(a)-group(b);})){
  const [kind,id]=hit.key.split(':'),row=el('div',undefined,'match'),v=kind==='skill'?skill(id).locales[state.lang]:null;
  const title=el('strong',v?v.name:facts[id][state.lang]);row.append(el('small',kind==='fact'?m.experienceGroup:hit.corroborated?m.primaryGroup:m.complementGroup,'muted'));
  if(v){const c=el('input');c.type='checkbox';c.checked=state.ids.includes(id);c.dataset.semanticSkill=id;if(c.checked)chosen.add(id);c.addEventListener('change',()=>c.checked?chosen.add(id):chosen.delete(id));checks.push(c);const lab=el('label',undefined,'cv-inline');lab.append(c,title);row.append(lab,el('small',v.level+' · '+skill(id).source));}
  else row.append(title,el('small',m.transferable));
  const d=el('details');d.append(el('summary',m.semanticPassage),el('p',hit.passage,'muted'));row.append(d);details.append(row);
 }
 const more=el('details',undefined,'cv-fit-detail');more.append(el('summary',m.semanticResults+' ('+semantic.rows.length+')'),details);box.append(more);details.append(btn(m.semanticApply,()=>{const ids=[...state.ids,...chosen];if(new Set(ids).size>selectionLimit()){semantic.status=state.format==='extended'?extendedCopy().over:m.semanticLimit;const n=$('cv-semantic-status');if(n)n.textContent=semantic.status;return;}choose(ids);semantic.status=m.semanticApplied;renderSemantic();},'cv-semantic-apply',true));
}
function runSemantic(){
 const offer=state.offer.trim();if(!offer){semantic.status=t().semanticEmpty;renderSemantic();return;}
 if(!state.analysis)runAnalysis();else cancelSemantic();
 semantic.offer=offer;semantic.rows=[];semantic.review=null;semantic.busy=true;semantic.status=t().semanticLoading;renderSemantic();
 try{
  if(!semanticWorker)semanticWorker=new Worker(new URL('./cv-semantic-worker.mjs?v=358945adbd1e',import.meta.url),{type:'module'});
  const worker=semanticWorker;
  function fail(){if(worker!==semanticWorker)return;worker.terminate();semanticWorker=null;clearTimeout(semanticTimer);semantic.busy=false;semantic.status=t().semanticError;renderSemantic();}
  worker.onerror=fail;worker.onmessageerror=fail;
  worker.onmessage=({data:m})=>{
   if(worker!==semanticWorker||!semantic.busy||semantic.offer!==state.offer.trim())return;
   if(m.type==='error'){fail();return;}
   if(m.type==='result'){clearTimeout(semanticTimer);semantic.busy=false;semantic.passages=m.passages;semantic.rows=validateSuggestions(m.rows,data,facts,state.analysis);semantic.review=semanticAssessment(m.byPassage,data,facts,state.analysis,offer);semantic.status=semantic.rows.length?t().semanticDone+' · '+m.passages+' '+t().semanticFragments:t().semanticNone;renderSemantic();return;}
   if(m.type==='download')semantic.status=t().semanticLoading+' '+m.percent+'%';
   if(m.type==='progress')semantic.status=(m.phase==='index'?t().semanticIndex:t().semanticSearching)+' '+m.done+'/'+m.total;
   const n=$('cv-semantic-status');if(n)n.textContent=semantic.status;
  };
  // Timeout is a fallback, not a promise of speed. Cancellation is available immediately.
  semanticTimer=setTimeout(fail,300000);
  worker.postMessage({type:'analyse',entries:evidenceIndex(data,facts),offer});
 }catch(e){clearTimeout(semanticTimer);semantic.busy=false;semantic.status=t().semanticError;renderSemantic();}
}

function renderSelection(){
 const box=refs.list,focused=document.activeElement?.dataset.skillId,scroll=box.scrollTop;box.replaceChildren();
 const selected=new Set(state.ids),q=norm(state.search),suggested=new Set([...recommended(),...(state.analysis?.matches||[]).map(x=>x.id)]);
 const rows=[...data.skills].sort((a,b)=>Number(selected.has(b.id))-Number(selected.has(a.id))||Number(suggested.has(b.id))-Number(suggested.has(a.id))||a.locales[state.lang].order-b.locales[state.lang].order);let visible=0;
 for(const s of rows){const v=s.locales[state.lang];if(!state.all&&!q&&!state.topic&&!selected.has(s.id)&&!suggested.has(s.id))continue;if(state.topic&&s.topic!==state.topic)continue;if(q&&!norm([v.name,v.context,v.detail,s.source,data.topics[s.topic][state.lang]].join(' ')).includes(q))continue;visible++;
 const check=el('input');check.type='checkbox';check.dataset.skillId=s.id;check.checked=selected.has(s.id);check.disabled=!check.checked&&selected.size>=selectionLimit();check.addEventListener('change',()=>choose(check.checked?[...state.ids,s.id]:state.ids.filter(x=>x!==s.id)));
 const c=el('div',undefined,'cv-choice'+(check.checked?' is-selected':'')),lab=el('label'),txt=el('span');txt.append(el('strong',v.name),el('small',v.level+' · '+s.source));lab.append(check,txt);const det=el('details',undefined,'cv-skill-context');det.append(el('summary',t().scope),el('p',v.detail));c.append(lab,det);box.append(c);}
 if(!visible)box.append(el('p',t().noResults,'muted'));
 box.scrollTop=scroll;if(focused)Array.from(box.querySelectorAll('[data-skill-id]')).find(n=>n.dataset.skillId===focused)?.focus({preventScroll:true});
 const limit=selectionLimit();refs.count.textContent=t().count+': '+state.ids.length+' / '+limit;refs.progress.max=Math.max(limit,state.ids.length);refs.progress.value=state.ids.length;refs.all.checked=state.all;refs.selectionHint.textContent=extendedCopy().hint+' '+(state.format==='abbreviated'?extendedCopy().cva:state.format==='extended'?extendedCopy().limit:state.ids.length>MAX_SKILLS?extendedCopy().long:'');
}
function model(){const m=state.format==='extended'?composeExtended(data,cv,state.lang,state.role,state.ids):state.format==='classic'&&state.preset?composePreset(data,cv,state.lang,state.role):compose(data,cv,state.lang,state.role,state.ids);if(state.format==='abbreviated')m.cva=refs.cva?.values()||{};return m;}
const qualityCopy=()=>({
 es:{title:'Revisión del CV antes de descargar',added:'Añadidas respecto al CV general',removed:'No incluidas del CV general',retained:'Conservadas del CV general',omitted:'Coincidencias explícitas prioritarias no seleccionadas',training:'Requisitos prioritarios con formación o práctica académica, no prácticas institucionales',pending:'Fuentes pendientes de revisión',group:'Trabajos grupales: revisar contribución individual',duplicates:'Posibles nombres repetidos',excluded:'Competencias que la oferta indica que no exige',gaps:'Condiciones de la oferta pendientes de comprobar',none:'Ninguna detectada',text:'PDF con texto extraíble en este generador',missing:'Competencias no localizadas en el texto del PDF',pages:'Páginas',valid:'Comprobaciones técnicas del PDF superadas',invalid:'No se ha podido validar la integridad del PDF',note:'Comprobación local de texto y selección; no certifica compatibilidad con todos los ATS ni la idoneidad de la candidatura.',cvaNote:'El resumen del CVA es editable; revisa personalmente qué competencias aparecen y utiliza la plantilla oficial de la convocatoria.',letter:'Borrador de carta de presentación',company:'Empresa / institución',position:'Puesto exacto',create:'Crear borrador con la selección actual',letterNote:'Borrador editable. Añade el motivo específico por el que te interesa esta empresa, destinatario y referencia antes de enviar. No se verifican datos de la empresa.',letterError:'Introduce empresa y puesto y selecciona evidencias revisadas.',download:'Descargar borrador de texto',projects:'Proyectos académicos del Workbench para el resumen B',projectAdd:'Añadir al resumen B',projectNote:'Revisa el alcance académico. No se incluyen automáticamente como publicaciones ni como proyectos de investigación financiados.',projectError:'No se pudo añadir el proyecto; comprueba el resumen y su límite.',projectAdded:'Proyecto añadido al resumen B editable.',projectDuplicate:'El proyecto ya está incluido.',loading:'Cargar proyectos académicos'},
 en:{title:'Review CV before download',added:'Added compared with general CV',removed:'Omitted from general CV',retained:'Retained from general CV',omitted:'Priority explicit matches not selected',training:'Priority requirements supported by training, not institutional placements',pending:'Sources awaiting review',group:'Group work: check individual contribution',duplicates:'Possibly repeated names',excluded:'Skills stated as not required',gaps:'Vacancy conditions to verify',none:'None detected',text:'Extractable text in this generated PDF',missing:'Skills not located in PDF text',pages:'Pages',valid:'PDF technical checks passed',invalid:'PDF integrity could not be verified',note:'Local text and selection check; not a certification of universal ATS compatibility or candidate suitability.',cvaNote:'The CVA summary is editable. Check the included skills and use the official call template.',letter:'Cover letter draft',company:'Company / institution',position:'Exact position',create:'Create draft from current selection',letterNote:'Editable draft. Add your specific motivation for this employer, recipient and reference before sending. Employer details are not verified.',letterError:'Enter company and role and select reviewed evidence.',download:'Download text draft',projects:'Academic Workbench projects for Part B',projectAdd:'Add to Part B',projectNote:'Review academic scope. Not automatically treated as publications or funded research projects.',projectError:'Could not add project; check summary and length.',projectAdded:'Project added to editable Part B.',projectDuplicate:'Project already included.',loading:'Load academic projects'},
 de:{title:'Lebenslauf vor Download prüfen',added:'Gegenüber dem allgemeinen Lebenslauf ergänzt',removed:'Aus dem allgemeinen Lebenslauf nicht übernommen',retained:'Aus dem allgemeinen Lebenslauf übernommen',omitted:'Prioritäre explizite Treffer nicht ausgewählt',training:'Prioritäre Anforderungen mit Ausbildungsbezug, ohne institutionelles Praktikum',pending:'Offene Quellenprüfung',group:'Gruppenarbeit: eigenen Beitrag prüfen',duplicates:'Möglicherweise doppelte Bezeichnungen',excluded:'Laut Anzeige nicht erforderliche Kompetenzen',gaps:'Stellenbedingungen zur Prüfung',none:'Keine festgestellt',text:'Extrahierbarer PDF-Text in diesem Generator',missing:'Im PDF-Text nicht gefundene Kompetenzen',pages:'Seiten',valid:'Technische PDF-Prüfung bestanden',invalid:'PDF-Integrität konnte nicht geprüft werden',note:'Lokale Text- und Auswahlprüfung; keine Bestätigung allgemeiner ATS-Kompatibilität oder Eignung.',cvaNote:'Die CVA-Zusammenfassung ist bearbeitbar. Kompetenzen prüfen und offizielle Vorlage verwenden.',letter:'Anschreiben-Entwurf',company:'Unternehmen / Einrichtung',position:'Genaue Stellenbezeichnung',create:'Entwurf aus aktueller Auswahl erstellen',letterNote:'Bearbeitbarer Entwurf. Vor Versand konkrete Motivation, Empfänger und Referenz ergänzen. Arbeitgeberdaten sind nicht verifiziert.',letterError:'Unternehmen und Stelle eingeben und geprüfte Nachweise auswählen.',download:'Textentwurf herunterladen',projects:'Akademische Workbench-Projekte für Teil B',projectAdd:'Zu Teil B hinzufügen',projectNote:'Akademischen Umfang prüfen. Keine automatische Einstufung als Publikation oder gefördertes Forschungsprojekt.',projectError:'Projekt konnte nicht ergänzt werden; Zusammenfassung und Länge prüfen.',projectAdded:'Projekt zu bearbeitbarem Teil B hinzugefügt.',projectDuplicate:'Projekt bereits enthalten.',loading:'Akademische Projekte laden'}
 })[state.lang];
function addQualityReview(summary,doc){
 const q=qualityCopy(),r=reviewCV(data,doc.inventoryIds||state.ids,state.analysis,presetInventoryIds(data,'general')),d=el('details');d.id='cv-quality-review';d.append(el('summary',q.title),el('p',q.note,'muted'));
 const names=ids=>ids.map(id=>skill(id)?.locales[state.lang].name||id);
 function section(title,items){const h=el('h4',title);d.append(h,items.length?list(items):el('p',q.none,'muted'));}
 section(q.added,names(r.comparison.added));section(q.removed,names(r.comparison.removed));section(q.retained,names(r.comparison.retained));
 section(q.omitted,names(r.omitted));section(q.training,names(r.trainingOnly));section(q.pending,names(r.pending));section(q.group,names(r.group));section(q.duplicates,r.duplicates.map(pair=>names(pair).join(' / ')));section(q.excluded,names(r.excluded));section(q.gaps,r.gaps.map(g=>g.label?.[state.lang]||g.id));
 let ok=false;
 try{const check=checkCVPDF(data,doc.inventoryIds||state.ids,state.lang,renderCVFormat(data,cv,doc,state.format),state.format);ok=check.valid;if(check.valid)refs.formatMeta.textContent='A4 · '+check.pages+' '+({es:'páginas',en:'pages',de:'Seiten'})[state.lang]+' · PDF';const s=el('p',q.pages+': '+check.pages+' · '+(check.valid?q.valid:q.invalid));s.id='cv-quality-pdf-status';s.dataset.valid=String(ok);d.append(s);if(check.hasText)d.append(el('p',q.text));if(check.missing.length)section(q.missing,names(check.missing));if(state.format==='abbreviated')d.append(el('p',q.cvaNote,'muted'));}
 catch(e){const s=el('p',q.invalid+' · '+String(e.message||e));s.id='cv-quality-pdf-status';s.dataset.valid='false';d.append(s);}
 summary.append(d);return ok;
}
function createApplicationTools(){
 const q=qualityCopy(),d=el('details',undefined,'cv-disclosure');d.id='cv-letter-tools';d.append(el('summary',q.letter),el('p',q.letterNote,'muted'));
 const company=el('input'),position=el('input'),draft=el('textarea'),notice=el('p');company.id='cv-letter-company';position.id='cv-letter-position';draft.id='cv-letter-text';draft.rows=12;draft.setAttribute('aria-label',q.letter);notice.setAttribute('role','status');
 for(const n of [company,position,draft]){n.autocomplete='off';n.spellcheck=false;}company.maxLength=160;position.maxLength=160;
 const download=btn(q.download,()=>save(new Blob([draft.value],{type:'text/plain;charset=utf-8'}),'JMC-letter-draft-'+state.lang+'.txt'),'cv-letter-download');download.disabled=true;
 draft.addEventListener('input',()=>download.disabled=!draft.value.trim());
 d.append(label(q.company,company),label(q.position,position),btn(q.create,()=>{try{draft.value=draftApplicationLetter(data,model(),company.value,position.value);notice.textContent='';download.disabled=false;}catch(e){notice.textContent=q.letterError;}},'cv-letter-create'),draft,download,notice);return d;
}
function createProjectTools(){
 const q=qualityCopy(),d=el('details');d.id='cv-cva-projects';d.append(el('summary',q.projects),el('p',q.projectNote,'muted'));const rows=el('div'),status=el('p');status.setAttribute('role','status');let loaded=false;
 const load=btn(q.loading,async()=>{if(loaded)return;load.disabled=true;try{const lib=await fetchJSON('data/market/scientific-library.json');for(const project of academicProjects(lib)){const row=el('div',undefined,'cv-panel');row.append(el('strong',project[state.lang][0]),el('p',project[state.lang][1]),el('p',project[state.lang][2]),btn(q.projectAdd,()=>{try{status.textContent=refs.cva.appendProject(projectSummary(project))?q.projectAdded:q.projectDuplicate;}catch(e){status.textContent=q.projectError+' '+String(e.message||e);}},'cv-project-'+project.id));rows.append(row);}loaded=true;load.hidden=true;}catch(e){status.textContent=q.projectError;load.disabled=false;}},'cv-load-projects');
 d.append(load,rows,status);return d;
}
function renderPreview(){
 const m=t(),summary=refs.summary;const description=state.format==='classic'&&!state.preset&&state.ids.length>MAX_SKILLS?({es:'A4 · extensión automática · PDF único',en:'A4 · automatic pagination · single PDF',de:'A4 · automatische Seitenzahl · eine PDF-Datei'})[state.lang]:formatDescription(state.format,state.lang,m);refs.formatMeta.textContent=description;refs.qrNote.textContent=state.format==='classic'&&!state.preset&&state.ids.length>MAX_SKILLS?extendedCopy().long:formatQRNote(state.format,state.lang,m);summary.replaceChildren();const isCVA=state.format==='abbreviated',c=cvaCopy(state.lang);refs.exports[0].textContent=isCVA?c.draft:m.pdf;refs.exports[1].textContent=isCVA?c.view:m.open;refs.exports[2].textContent=isCVA?c.zip:m.zip;const validCVA=refs.cva?.refresh(isCVA);for(const b of refs.exports)b.disabled=!state.ids.length||(isCVA&&validCVA===false);
 if(state.ids.length>selectionLimit()){summary.append(el('p',extendedCopy().over));for(const b of refs.exports)b.disabled=true;refreshPDFPreview();return;}
 if(!state.ids.length){summary.append(el('p',state.analysis?m.noTailored:m.none));refreshPDFPreview();return;}
 try{const c=model(),v=c.variant,locale=cv[state.lang];summary.append(el('p',v.subtitle,'cv-summary-role'),el('p',v.profile),el('p',description,'muted'));const preset=state.format==='classic'&&state.preset;refs.outputHeading.textContent=state.analysis&&!preset?m.step3:({es:preset?'CV profesional preestablecido':'CV personalizado',en:preset?'Professional CV preset':'Custom CV',de:preset?'Redaktionelles Lebenslaufprofil':'Individueller Lebenslauf'})[state.lang];if(preset)summary.append(el('p',({es:'Modelo redactado por especialidad. El PDF incluye el inventario técnico completo del modelo; las 12 casillas de selección rápida se utilizan al personalizar una vacante.',en:'Editorial specialty preset. The PDF includes the full preset inventory; the 12 quick-selection checkboxes are for vacancy customisation.',de:'Redaktionelles Fachprofil. Das PDF enthält das gesamte Fachinventar; die 12 Auswahlfelder dienen der Stellenanpassung.'})[state.lang],'muted'));
 if(state.analysis){const evidenceCopy=({es:{title:'Selección para esta oferta',direct:'Coincidencia explícita',related:'Contexto relacionado',field:'Área temática',manual:'Selección manual',pending:'Fuente pendiente de reabrir'},en:{title:'Selection for this vacancy',direct:'Explicit match',related:'Related context',field:'Subject area',manual:'Manual selection',pending:'Source review pending'},de:{title:'Auswahl für diese Stelle',direct:'Explizite Übereinstimmung',related:'Verwandter Kontext',field:'Fachgebiet',manual:'Manuelle Auswahl',pending:'Quellenprüfung offen'}})[state.lang];const d=el('details');d.id='cv-selection-reasons';d.append(el('summary',evidenceCopy.title));const rows=el('ul'),matches=new Map(state.analysis.matches.map(h=>[h.id,h]));for(const id of state.ids){const h=matches.get(id),s=skill(id),v=s.locales[state.lang];const relation=evidenceCopy[h?.kind]||evidenceCopy.manual;const priority=h&&h.priority!=='unspecified'?m.priorities[h.priority]:'';rows.append(el('li',[v.name,relation,priority,v.level,s.source,s.review?.verification==='previous-entry-pending-source-reopen'?evidenceCopy.pending:''].filter(Boolean).join(' · ')));}d.append(rows);summary.append(d);}const tags=el('div',undefined,'cv-tags');if(state.format==='extended'||(state.format==='classic'&&!state.preset&&state.ids.length>MAX_SKILLS))summary.append(el('p',extendedCopy().limit+' '+state.ids.length,'muted'));const included=c.inventoryIds||state.ids;if(c.inventoryIds){const label=({es:'Competencias y conocimientos incluidos en el PDF',en:'Skills and knowledge included in the PDF',de:'Kompetenzen und Kenntnisse im PDF'})[state.lang];const d=el('details');d.id='cv-preset-inventory';d.append(el('summary',included.length+' · '+label));const levels=new Map();for(const id of included){const v=skill(id).locales[state.lang];if(!levels.has(v.level))levels.set(v.level,[]);levels.get(v.level).push(v.name);}for(const [level,names] of levels)d.append(el('strong',level),el('p',names.join(' · ')));summary.append(d);}for(const id of state.ids)tags.append(el('span',skill(id).locales[state.lang].name,'cv-tag'));summary.append(tags);if(!addQualityReview(summary,c))for(const button of refs.exports)button.disabled=true;}
 catch(e){summary.append(el('p',m.error));for(const b of refs.exports)b.disabled=true;}refreshPDFPreview();
}
function save(blob,name,preview=false){const url=URL.createObjectURL(blob),a=el('a');a.href=url;if(preview){a.target='_blank';a.rel='noopener';}else a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),preview?300000:60000);}
function pdfBlob(){const doc=model(),pdf=renderCVFormat(data,cv,doc,state.format);if(!checkCVPDF(data,doc.inventoryIds||state.ids,state.lang,pdf,state.format).valid)throw Error(qualityCopy().invalid);return new Blob([pdf],{type:'application/pdf'});}
function name(){return cvFormatFilename({lang:state.lang,route:state.role},state.format);}
function downloadPDF(preview=false){try{save(pdfBlob(),name(),preview);status(t().done);}catch(e){status(t().error+(' '+String(e.message||e)));}}
async function downloadZIP(){
 try{const blob=pdfBlob(),fileName=name(),docs=[...state.docs];refs.exports.forEach(b=>b.disabled=true);status(t().working);const entries=[{name:fileName,bytes:new Uint8Array(await blob.arrayBuffer())}];for(const path of docs){const url=new URL(path,root);if(url.origin!==location.origin||!url.pathname.includes('/assets/documents/')||!url.pathname.endsWith('.pdf'))throw Error('Invalid file');const r=await fetch(url);if(!r.ok)throw Error('Download');const bytes=new Uint8Array(await r.arrayBuffer());if(String.fromCharCode(...bytes.slice(0,5))!=='%PDF-')throw Error('Invalid PDF');entries.push({name:url.pathname.split('/').pop(),bytes});}save(zip(entries),fileName.replace('.pdf','.zip'));status(t().done);}
 catch(e){status(t().error+(' '+String(e.message||e)));}finally{renderPreview();}
}
function render(){
 const m=t(),app=mount;app.lang=state.lang;app.setAttribute('aria-label',m.title);if(standalone){document.documentElement.lang=state.lang;document.title=m.title+' | Jhon M. Cuenca';const back=document.getElementById('cv-back');if(back){back.textContent='Jhon M. Cuenca · '+m.back;back.href=new URL(state.lang==='en'?'':state.lang+'/',root).href;}}if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}app.replaceChildren();
 const head=el('div',undefined,'cv-head'),headText=el('div'),meta=el('div',undefined,'cv-meta');headText.append(el(standalone?'h1':'h3',m.title,'cv-title'),el('p',m.intro,'cv-intro'));refs.formatMeta=el('span',formatDescription(state.format,state.lang,m),'cv-format');meta.append(refs.formatMeta,el('small',m.local));head.append(headText,meta);app.append(head);
 const startCopy=({es:{start:'Preparar CV sin oferta',hint:'Elige el modelo. Puedes analizar una vacante o generar el documento directamente con una selección de competencias.'},en:{start:'Prepare CV without vacancy',hint:'Choose a format. Analyse a vacancy or generate a document directly from selected skills.'},de:{start:'Lebenslauf ohne Stellenanzeige erstellen',hint:'Format wählen. Eine Stellenanzeige analysieren oder den Lebenslauf direkt aus ausgewählten Kompetenzen erstellen.'}})[state.lang];
 const start=el('div',undefined,'cv-panel');start.id='cv-format-panel';const formatControls=el('div',undefined,'cv-controls'),select=el('select');select.id='cv-format-select';for(const format of availableCVFormats()){const option=el('option',format.labels[state.lang]);option.value=format.id;select.append(option);}select.value=state.format;refs.formatSelect=select;select.setAttribute('aria-controls','cv-output');select.addEventListener('change',()=>{getCVFormat(select.value);state.format=select.value;state.showOutput=true;refs.output.hidden=false;renderSelection();renderPreview();});const startButton=btn(startCopy.start,()=>{state.showOutput=true;refs.output.hidden=false;renderPreview();refs.output.scrollIntoView({block:'nearest'});},'cv-prepare-direct',true);startButton.setAttribute('aria-controls','cv-output');formatControls.append(label(formatSelectorLabel[state.lang],select),startButton);start.append(formatControls,el('p',startCopy.hint,'muted'));app.append(start);
 const profile=panel(m.step1),controls=el('div',undefined,'cv-controls'),role=el('select');role.id='cv-role';
 for(const [id,title] of [['general',m.general],...Object.entries(focusRoutes(data)).map(([id,r])=>[id,r.labels[state.lang]])]){const o=el('option',title);o.value=id;role.append(o);}role.value=state.role;role.addEventListener('change',()=>{state.role=role.value;state.all=false;state.topic='';state.search='';refs.search.value='';refs.topic.value='';if(state.format==='extended'){renderSelection();renderPreview();}else choose(presetIds(),true);});refs.role=role;
 controls.append(label(m.role,role));profile.append(controls);
 const advanced=el('section',undefined,'cv-vacancy-card');advanced.id='cv-advanced';advanced.append(el('h4',m.advanced));
 const input=field('textarea','cv-offer',state.offer,v=>{state.offer=v;invalidateVacancies();}),other=field('textarea','cv-second-offer',state.second,v=>{state.second=v;invalidateVacancies();});for(const field of [input,other]){field.maxLength=60000;field.autocomplete='off';field.spellcheck=false;field.setAttribute('autocorrect','off');field.setAttribute('autocapitalize','off');}input.placeholder=m.placeholder;input.required=true;input.rows=10;other.rows=6;const det=el('details',undefined,'cv-subdisclosure');det.open=!!state.second;det.append(el('summary',m.second),label(m.second,other));
 const inner=el('div',undefined,'cv-disclosure-body');const privacy=el('a',m.privacyLink);privacy.href=new URL('privacy.html?lang='+state.lang+'#local-analysis',root).href;privacy.target='_blank';privacy.rel='noopener noreferrer';inner.append(label(m.offer,input),det,btn(m.analyse,runAnalysis,'cv-analyse',true),btn(m.clearOffers,clearVacancies,'cv-clear-offers'),el('p',m.warning,'muted'),privacy);refs.results=el('div');refs.results.id='cv-analysis-results';refs.translation=el('div',undefined,'cv-translation');refs.semantic=el('div',undefined,'cv-panel');refs.semantic.id='cv-semantic';const semanticDetails=el('details',undefined,'cv-disclosure cv-semantic-details');semanticDetails.id='cv-semantic-details';semanticDetails.append(el('summary',m.fitSemantic),refs.semantic);inner.append(refs.results,refs.translation,semanticDetails);advanced.append(inner);app.append(advanced);
 const cols=el('div',undefined,'cv-columns'),left=panel(m.step2),right=panel(m.step3),filter=el('div',undefined,'cv-controls'),search=field('input','cv-skill-search',state.search,v=>{state.search=v;renderSelection();});search.type='search';search.placeholder=m.search;refs.search=search;
 const topic=el('select');topic.id='cv-topic';const any=el('option',m.all);any.value='';topic.append(any);for(const [id,labels] of Object.entries(data.topics)){const o=el('option',labels[state.lang]);o.value=id;topic.append(o);}topic.value=state.topic;topic.addEventListener('change',()=>{state.topic=topic.value;renderSelection();});refs.topic=topic;filter.append(label(m.search,search),label(m.topic,topic));left.append(filter);
 const tally=el('div',undefined,'cv-tally');refs.count=el('span');refs.count.id='cv-selected-count';refs.count.setAttribute('aria-live','polite');refs.progress=el('progress');refs.progress.setAttribute('aria-label',m.count);tally.append(refs.count,refs.progress);left.append(tally);
 const actions=el('div',undefined,'cv-actions'),all=el('input');all.type='checkbox';all.id='cv-all';all.checked=state.all;all.addEventListener('change',()=>{state.all=all.checked;renderSelection();});refs.all=all;const allLabel=el('label',undefined,'cv-inline');allLabel.append(all,el('span',m.showAll));actions.append(allLabel,btn(m.preset,()=>choose(state.analysis?recommendedSelection():presetIds(),!state.analysis),'cv-preset'),btn(m.clear,()=>choose([]),'cv-clear'));const allSkills=btn(extendedCopy().all,()=>{state.showOutput=true;refs.output.hidden=false;state.all=true;state.search='';state.topic='';refs.search.value='';refs.topic.value='';choose([...state.ids,...data.skills.map(s=>s.id)]);},'cv-select-all-skills');actions.append(allSkills);refs.selectionHint=el('p',m.max,'muted');left.append(actions,refs.selectionHint);
 refs.list=el('div',undefined,'cv-selection');refs.list.id='cv-skill-list';left.append(refs.list);

 refs.outputHeading=right.querySelector('h4');refs.summary=el('div',undefined,'cv-summary');refs.summary.id='cv-summary';right.append(refs.summary);
 refs.cva=createCVAControls(state.lang,renderPreview,()=>({data,cv,model:model()}),save);right.append(refs.cva.panel);refs.cva.panel.append(createProjectTools());
 const pdf=btn(m.pdf,()=>downloadPDF(),'cv-download-pdf',true),view=btn(m.open,()=>downloadPDF(true),'cv-open-pdf');const downloads=el('div',undefined,'cv-downloads');downloads.append(pdf,view);right.append(downloads,createApplicationTools());

 const actual=el('details',undefined,'cv-disclosure');actual.id='cv-pdf-preview';const object=el('object');object.id='cv-pdf-frame';object.type='application/pdf';object.setAttribute('aria-label',m.actualPreview);object.className='cv-pdf-frame';object.append(el('p',m.previewFallback));refs.qrNote=el('p',formatQRNote(state.format,state.lang,m),'muted');actual.append(el('summary',m.actualPreview),object,refs.qrNote);refs.pdfFrame=object;refs.pdfDetails=actual;actual.addEventListener('toggle',refreshPDFPreview);right.append(actual);
 refs.status=el('p',undefined,'cv-status');refs.status.setAttribute('role','status');right.append(refs.status);const manual=el('details',undefined,'cv-disclosure');manual.id='cv-manual';manual.append(el('summary',m.manual),profile,left);refs.manual=manual;const output=el('div',undefined,'cv-output');output.id='cv-output';output.hidden=!state.analysis&&!state.showOutput;refs.output=output;output.append(right);app.append(output,manual);manual.addEventListener('toggle',()=>{output.hidden=!manual.open&&!state.analysis&&!state.showOutput;});
 const extra=el('details',undefined,'cv-disclosure');extra.id='cv-extra';extra.open=state.extra;extra.addEventListener('toggle',()=>state.extra=extra.open);extra.append(el('summary',m.extra));const pack=el('div',undefined,'cv-disclosure-body');
 pack.append(el('p',m.packageNote,'muted'));const docs=el('fieldset',undefined,'cv-docs');docs.append(el('legend',m.package));const paths=['assets/documents/europass-clinical-biomedical-laboratory.pdf','assets/documents/europass-laboratory-operations.pdf',...recruit[state.lang].names.map(n=>'assets/documents/'+state.lang+'/'+n+'.pdf')];for(const [i,path] of paths.entries()){const c=el('input');c.type='checkbox';c.checked=state.docs.has(path);c.addEventListener('change',()=>c.checked?state.docs.add(path):state.docs.delete(path));const l=el('label',undefined,'cv-inline');l.append(c,el('span',recruit[state.lang].files[i+1]));docs.append(l);}const z=btn(m.zip,downloadZIP,'cv-download-zip',true);pack.append(docs,z);extra.append(pack);output.append(extra);
 if(!standalone){const link=el('a',m.full,'cv-full-link');link.href=new URL('cv-builder/?lang='+state.lang,root).href;app.append(link);}
 refs.exports=[pdf,view,z];renderAnalysis();renderSelection();renderPreview();renderSemantic();
}
if(mount){
 try{[data,cv,copy,recruit]=await Promise.all([fetchJSON('data/market/common-evidence.json'),fetchJSON('data/market/cv.json'),fetchJSON('data/market/cv-builder-ui.json'),fetchJSON('data/market/recruitment.json')]);state.ids=presetIds();render();}catch(e){console.warn('[CV Builder]',e);const n=mount.querySelector('[data-cv-status]');if(n)n.textContent=copy?.[lang]?.loadError||'Could not load catalogue / No se pudo cargar el catálogo / Katalog konnte nicht geladen werden';}
}
