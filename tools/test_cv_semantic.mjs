import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {evidenceIndex,splitQueries,rankVectors,rankEvidence,validateSuggestions,semanticAssessment,MODEL,validEvidenceIndex,MAX_EVIDENCE_ENTRIES} from '../assets/js/cv-semantic.mjs';
import {facts,analyse} from '../assets/js/cv-builder-core.mjs';
const data=JSON.parse(readFileSync(new URL('../data/market/common-evidence.json',import.meta.url),'utf8'));
const entries=evidenceIndex(data,facts);
assert.equal(entries.length,3*(data.skills.length+Object.keys(facts).length));
assert.equal(new Set(entries.map(x=>x.key+':'+x.lang)).size,entries.length);assert.equal(new Set(entries.map(x=>x.key)).size,entries.length/3);
assert(entries.some(x=>x.key==='fact:teaching'));
assert.equal(MODEL.dimensions,384);
const chunks=splitQueries('Prepare teaching apparatus. GMP is not required. Make solutions and reagents.');
assert(chunks.some(x=>x.includes('solutions')));assert(!chunks.some(x=>x.includes('GMP')));
const tail=splitQueries('Laboratory organisation and teaching materials. '.repeat(800)+'Unique tail marker for practical chemistry.');
assert(tail.some(x=>x.includes('Unique tail marker')));
assert(tail.every(x=>x.length<=420));
const hits=rankVectors([{key:'skill:solutions'},{key:'skill:pcr'},{key:'fact:teaching'}],[[1,0],[0,1],[.9,.1]],['prepare liquids','support learning'],[[1,0],[1,0]]);
assert.equal(hits[0].key,'skill:solutions');assert.equal(hits.length,2);
const baseline=analyse(data,'PCR is not required.');
const clean=validateSuggestions([{key:'skill:pcr',score:.99,passage:'PCR'},{key:'skill:fake',score:.99,passage:'fake'},{key:'skill:solutions',score:.9,passage:'Prepare solutions'},{key:'skill:solutions',score:.9,passage:'duplicate'},{key:'fact:teaching',score:.85,passage:'Teaching'}],data,facts,baseline,{rerank:false});
assert.deepEqual(clean.map(x=>x.key),['skill:solutions','fact:teaching']);
console.log('Semantic indexing, chunk coverage, ranking and evidence constraints passed (synthetic vectors).');

assert.equal(splitQueries('We offer excellent benefits and flexible working hours.').length,0);
const dup=rankVectors([{key:'skill:solutions',lang:'es'},{key:'skill:solutions',lang:'en'},{key:'skill:pcr',lang:'de'}],[[1,0],[.95,.05],[.9,.1]],['prepare liquids'],[[1,0]]);
assert.equal(dup.filter(x=>x.key==='skill:solutions').length,1);
const q=analyse(data,'PCR is essential.');
const filtered=validateSuggestions([{key:'skill:pcr',score:.81,passage:'PCR is essential'},{key:'skill:chnos',score:.84,passage:'PCR is essential'}],data,facts,q);
assert.deepEqual(filtered.map(x=>x.key),['skill:pcr']);

const reviewOffer='PCR is essential. HPLC is required.';const reviewBase=analyse(data,reviewOffer);
const review=semanticAssessment([{passage:'PCR is essential.',candidates:[{key:'skill:pcr',score:.92},{key:'skill:fake',score:.99}]},{passage:'HPLC is required.',candidates:[{key:'skill:pcr',score:.95},{key:'skill:icp',score:.9}]},{passage:'not in the offer',candidates:[{key:'skill:elisa',score:.99}]}],data,facts,reviewBase,reviewOffer);assert.equal(review.kind,'supported');assert.deepEqual(review.supported,['skill:pcr']);assert(review.possible.includes('skill:icp'));assert(!review.possible.includes('skill:elisa'));assert.equal(review.reviewed.length,2);
const noMatch=semanticAssessment([{passage:'Unknown task.',candidates:[{key:'skill:pcr',score:.97}]}],data,facts,analyse(data,'Unknown task.'),'Unknown task.');assert.equal(noMatch.kind,'potential');assert.equal(noMatch.supported.length,0);
assert.equal(splitQueries('We offer:\nPCR training\nELISA courses').length,0);
const by=rankEvidence([{key:'skill:pcr',lang:'en'},{key:'skill:elisa',lang:'en'}],[[1,0],[0,1]],['PCR','ELISA'],[[1,0],[0,1]]);assert.equal(by.byPassage.length,2);assert.equal(by.byPassage[1].candidates[0].key,'skill:elisa');

// Multilingual index capacity regression
assert(validEvidenceIndex(entries),"Current public catalogue must be accepted by worker");
assert(validEvidenceIndex(Array.from({length:504},(_,i)=>({key:"skill:"+i,text:"test evidence"}))));
assert(validEvidenceIndex(Array.from({length:MAX_EVIDENCE_ENTRIES},(_,i)=>({key:"skill:"+i,text:"test evidence"}))));
assert(!validEvidenceIndex(Array(MAX_EVIDENCE_ENTRIES+1).fill({key:"k",text:"x"})));
assert(!validEvidenceIndex([{key:"test",text:"x".repeat(2001)}]));
assert(!validEvidenceIndex([]));
console.log("Multilingual semantic index accepted: "+entries.length+" entries");
