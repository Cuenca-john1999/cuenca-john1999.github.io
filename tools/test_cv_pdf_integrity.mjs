import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {composeApplication,composePreset,generate,generateExtended} from '../assets/js/cv-builder-core.mjs';
import {checkCVPDF,extractCVText} from '../assets/js/cv-quality.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../data/market/'+p,import.meta.url),'utf8'));
const data=read('common-evidence.json'),cv=read('cv.json'),all=data.skills.map(s=>s.id);
const entries=model=>[...model.placementRows.flat(),...model.academicGroups.flatMap(g=>g.rows)];
const esc=s=>String(s).replace(/[–—]/g,'-').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/\u00a0/g,' ').split('').map(c=>c.charCodeAt(0)>126?'\\'+c.charCodeAt(0).toString(8).padStart(3,'0'):'\\()'.includes(c)?'\\'+c:c).join('');
// A coprime stride visits each index exactly once, for any catalogue size.
// The explicit bound prevents a faulty fixture from hanging CI.
function permutationSample(items,start,count,preferredStride,skipStart=false){
 const n=items.length;
 if(!Number.isInteger(count)||count<0||count>n-(skipStart?1:0))throw Error('Invalid permutation sample size');
 if(!count)return [];
 const gcd=(a,b)=>{while(b){[a,b]=[b,a%b]}return a;};
 let stride=preferredStride;while(gcd(stride,n)!==1)stride++;
 const out=[];for(let j=skipStart?1:0;j<n&&out.length<count;j++)out.push(items[(start+j*stride)%n]);
 if(out.length!==count||new Set(out).size!==count)throw Error('Incomplete permutation sample');
 return out;
}
// Regression: the former fixed stride 17 produced only nine distinct indices
// at catalogue size 153; testing sizes divisible by 17 catches the hang.
for(const n of [16,17,34,136,138,153,158,170,187,255,340]){
 const items=Array.from({length:n},(_,i)=>i);
 for(let start=0;start<n;start++){
  const ids=permutationSample(items,start,15,17,true);
  assert.equal(ids.length,15);assert.equal(new Set(ids).size,15);assert(!ids.includes(start));
 }
}
let positives=0,negatives=0;
function audit(model,pdf,format){
 return checkCVPDF(data,model.ids,model.lang,pdf,format,{requireBody:true,expectedEntries:entries(model)});
}
function make(lang,ids,format='classic',route='research'){
 const m=composeApplication(data,cv,lang,route,ids,'',format),pdf=format==='classic'?generate(data,cv,m):generateExtended(data,cv,m);
 const a=audit(m,pdf,format);assert(a.valid,lang+' '+format+' '+a.reason+' '+a.missing.join(',')+' '+a.missingDetails.join(','));
 assert.deepEqual(m.ids,[...new Set(ids)]);positives++;return {m,pdf,a};
}
function reject(m,pdf,format,reason){
 const a=audit(m,pdf,format);assert.equal(a.valid,false,reason);if(reason)assert.equal(a.reason,reason);negatives++;
}
function replaceOnce(s,from,to){
 assert(from.length===to.length,'mutation must preserve all byte offsets');
 assert(s.includes(from),'mutation target not found '+from);
 return s.replace(from,to);
}
function changeLast(s,from,to){
 assert(from.length===to.length);const i=s.lastIndexOf(from);assert(i>=0,from);return s.slice(0,i)+to+s.slice(i+from.length);
}
for(const lang of ['es','en','de']){
 // A distinct skill is placed beyond the old 12-item boundary in every test.
 // Both renderers must include it exactly once in the main body, with its detail.
 for(const [i,target] of all.entries()){
  const ids=permutationSample(all,i,Math.min(15,all.length-1),17,true);
  ids.push(target);
  for(const format of ['classic','extended'])make(lang,ids,format);
 }
 for(const ids of [[...all].reverse(),[...all.slice(63),...all.slice(0,63)],[all[0],all[0],all[1],all[0]]])for(const format of ['classic','extended'])make(lang,ids,format);
 for(const format of ['classic','extended']){
  const {m,pdf}=make(lang,['pcr','elisa','microscopy','animal-functions'],format);
  const marker=pdf.match(/startxref\n(\d+)\n%%EOF\n$/)[1],count=pdf.match(/\/Count (\d+)/)[1];
  reject(m,pdf.replace('%%EOF',''),format,'eof');
  reject(m,replaceOnce(pdf,'startxref\n'+marker,'startxref\n'+'0'.repeat(marker.length)),format,'xref-offset');
  reject(m,replaceOnce(pdf,'/Count '+count,'/Count '+'9'.repeat(count.length)),format,'page-count');
  reject(m,replaceOnce(pdf,'endstream','endstreaX'),format,'stream-length');
  const length=pdf.match(/\/Length (\d+)/)[1];
  reject(m,replaceOnce(pdf,'/Length '+length,'/Length '+'0'.repeat(length.length)),format,'stream-length');
  const pos=pdf.match(/1 0 0 1 ([\d.]+) ([\d.]+) Tm /);
  reject(m,replaceOnce(pdf,pos[0],'1 0 0 1 '+('0'.repeat(pos[1].length-1)+'1')+' '+pos[2]+' Tm '),format,'text-position');
  reject(m,replaceOnce(pdf,'/Contents 6 0 R','/Contents 8 0 R'),format,'page-reference');
  // PCR remains in the profile and, for extended, the appendix. A global text
  // search alone would miss this removal from the institutional placement.
  const row=pdf.match(/\(PCR: [^\n]+?\) Tj ET/);
  assert(row,'PCR row not found');
  const withoutRow=replaceOnce(pdf,row[0],row[0].replace('PCR:','XYZ:'));
  assert(extractCVText(withoutRow).includes('PCR'));
  reject(m,withoutRow,format,'body-inventory');
  // Keep the method name but remove a description, with valid PDF structure.
  const desc=row[0].replace(/(?<=PCR: )[A-Za-z]/,'X');
  assert.notEqual(desc,row[0]);
  reject(m,replaceOnce(pdf,row[0],desc),format,'body-detail');
  if(format==='extended'){
   const appended=pdf.match(/\(\d+\. PCR\) Tj ET/);
   assert(appended,'numbered PCR row not found');
   reject(m,changeLast(pdf,appended[0],appended[0].replace('PCR','XYZ')),format,'appendix-inventory');
  }
  assert(!checkCVPDF(data,['fake-id'],lang,pdf,format,{requireBody:true}).valid);negatives++;
  assert(!checkCVPDF(data,m.ids,lang,pdf,'nonexistent',{requireBody:true}).valid);negatives++;
 }
 // Old editorial outputs must also satisfy the new structural checks.
 for(const route of [...new Set(['general',...Object.keys(data.routes),'school'])]){
  const m=composePreset(data,cv,lang,route),pdf=generate(data,cv,m);
  assert(checkCVPDF(data,m.inventoryIds,lang,pdf,'classic').valid);positives++;
 }
}
console.log(positives+' valid PDF permutation/legacy cases and '+negatives+' deliberate corruption cases passed');
