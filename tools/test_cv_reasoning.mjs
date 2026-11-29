import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyse,facts} from '../assets/js/cv-builder-core.mjs';
import {assessment,detailedAssessment} from '../assets/js/cv-fit.mjs';
import {makePacket,baselinePlan,validatePlan,materializePlan,evaluateAnchors,trainingBridges} from '../assets/js/cv-reasoning.mjs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const data=read('../data/market/common-evidence.json');
const fixtures=read('./fixtures/cv-fit-adversarial.json');
const cohort=read('./fixtures/cv-reasoning-holdout.json');
let checked=0;
for(const c of [...fixtures.map(x=>({offer:x.text,id:x.id,lang:'es'})),...cohort]){
 const r=analyse(data,c.offer),fit=assessment(data,r,c.offer),detail=detailedAssessment(data,r,fit,c.offer,null,analyse,facts);
 for(const lang of ['es','en','de']){
  const packet=makePacket(detail,data,facts,lang),plan=baselinePlan(packet),good=validatePlan(plan,packet);
  assert(good,c.id+' baseline plan');
  assert.equal(good.length,packet.count);
  assert(packet.shortlist.length<=8);
  assert(packet.shortlist.every(row=>row.options.length<=3));
  const bad=[
   '{"arguments":[],"claim":"I have German recognition"}',
   '{bad json',null,
   {arguments:plan.arguments.map(x=>({...x,proof:'skill:invented'}))},
   {arguments:plan.arguments.map(x=>({...x,claim:'GMP certified'}))},
   {arguments:plan.arguments.map(x=>({...x,row:'r999999'}))}
  ];
  if(packet.count>0)for(const raw of bad){
   assert.equal(validatePlan(raw,packet),null,c.id+' invalid response');
   const fallback=materializePlan(raw,packet,detail);
   assert.equal(fallback.mode,'baseline');
   assert.deepEqual(fallback.selected,good);
   assert.deepEqual(fallback.open,detail.open);
   assert.deepEqual(fallback.excluded,detail.excluded);
   assert.equal(fallback.verdict,fit.verdict);
  }
  const report=materializePlan(plan,packet,detail);
  assert.deepEqual(report.open,detail.open);
  assert.equal(report.verdict,fit.verdict);
  for(const a of report.selected){
   const row=detail.rows[Number(a.row.id.slice(1))];
   assert(row.proofs.some(p=>p.key===a.proof.key));
   assert(!row.conditions.length&&row.priority!=='not-required');
   assert(!detail.open.includes(row));
  }
  checked++;
 }
}
const artificial={verdict:'fitReview',rows:[
 {passage:'Required PCR',priority:'required',state:'practice',weight:45,conditions:[],proofs:[{key:'skill:pcr',id:'pcr',level:'practice',relation:'explicit'}]},
 {passage:'Preferred ELISA',priority:'preferred',state:'practice',weight:15,conditions:[],proofs:[{key:'skill:elisa',id:'elisa',level:'practice',relation:'explicit'}]},
 {passage:'Required qPCR',priority:'required',state:'open',weight:40,conditions:[{id:'qpcr'}],proofs:[]},
 {passage:'Required RNA',priority:'required',state:'practice',weight:45,conditions:[],proofs:[{key:'skill:rna-extraction',id:'rna-extraction',level:'practice',relation:'explicit'}]},
 {passage:'Required cell culture',priority:'required',state:'practice',weight:45,conditions:[],proofs:[{key:'skill:hacat',id:'hacat',level:'practice',relation:'context'}]}],open:[],excluded:[]};
artificial.open=[artificial.rows[2]];
const p=makePacket(artificial,data,facts,'en'),valid=baselinePlan(p);
assert.equal(p.count,3);
assert.equal(validatePlan({arguments:[...valid.arguments.slice(0,2),{row:'r1',proof:'skill:elisa'}]},p),null,'optional must not displace required');
assert.equal(validatePlan({arguments:[valid.arguments[0],valid.arguments[0],valid.arguments[2]]},p),null,'duplicate row');
assert.equal(validatePlan({arguments:[{row:'r0',proof:'skill:elisa'},...valid.arguments.slice(1)]},p),null,'cross-row evidence');
assert.equal(validatePlan({arguments:[{row:'r2',proof:'skill:pcr'},...valid.arguments.slice(1)]},p),null,'open condition');
const baseline=materializePlan(null,p,artificial);
assert.equal(evaluateAnchors(baseline,['skill:pcr'],['skill:elisa']).recovered,1);
assert.deepEqual(evaluateAnchors(baseline,['skill:pcr'],['skill:elisa']).blocked,[]);
console.log('Reasoning validation: '+checked+' vacancy/locale combinations; priority, injection, cross-row, exclusions and fallback checked. No live LLM inference.');

for(const lang of ['es','en','de']){
 const offer='Real-time PCR required. Primary cell culture required. GMP required. HPLC not required.';
 const result=analyse(data,offer),fit=assessment(data,result,offer),detail=detailedAssessment(data,result,fit,offer,null,analyse,facts);
 const bridges=trainingBridges(fit,data,lang);
 for(const id of ['qpcr','primary-culture','gmp'])assert(bridges.some(b=>b.id===id),id+' training bridge');
 assert(!bridges.some(b=>b.id==='hplc'));
 assert(bridges.every(b=>data.skills.some(s=>s.id===b.skill)&&fit.checks.some(c=>c.id===b.id)));
 const packet=makePacket(detail,data,facts,lang),report=materializePlan(null,packet,detail);
 assert(report.open.some(r=>r.conditions.some(c=>c.id==='qpcr')));
 assert(!report.selected.some(a=>a.proof.key==='skill:pcr'));
}
for(const c of cohort){
 const r=analyse(data,c.offer),fit=assessment(data,r,c.offer),detail=detailedAssessment(data,r,fit,c.offer,null,analyse,facts);
 const p=makePacket(detail,data,facts,c.lang),m=evaluateAnchors(materializePlan(null,p,detail),c.expected,c.blocked);
 assert.deepEqual(m.blocked,[],c.id+' prohibited anchor');
 if(c.condition)assert(fit.checks.some(x=>x.id===c.condition),c.id+' expected condition');
 console.log('Reasoning diagnostic baseline '+c.id+': '+m.recovered+'/'+m.expected+' expected anchors; '+m.keys.join(', '));
}
