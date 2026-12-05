import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyse,compose,composePreset,presetCVIds,presetInventoryIds,generate,composeExtended,generateExtended,recommendCVSkills,MAX_SKILLS} from '../assets/js/cv-builder-core.mjs';
import {reviewCV,checkCVPDF,extractCVText,compareCVSelection,draftApplicationLetter,academicProjects,projectSummary} from '../assets/js/cv-quality.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../data/market/'+p,import.meta.url),'utf8'));
const data=read('common-evidence.json'),cv=read('cv.json');
const has=(r,id)=>r.matches.some(x=>x.id===id);
const r=analyse(data,'Environmental monitoring, RODAC, CFU, SOP, autoclave; GMP, LAL, bioburden');
for(const id of ['microbial-environmental-sampling','microbial-enumeration','glp-sop','culture-media-preparation'])assert(has(r,id));
assert.deepEqual(r.gaps.map(x=>x.id),['gmp','lal','bioburden']);
assert(!has(analyse(data,'GMP'),'glp-sop'));assert(has(analyse(data,'Extracción de ARN y recuento UFC'),'rna-extraction'));assert(has(analyse(data,'Zellkultur und KBE'),'hacat'));assert(has(analyse(data,'Durchflusszytometrie'),'immunodiagnostics'));assert(!has(analyse(data,'prePCRsample'),'pcr'));
for(const lang of ['es','en','de']){
 for(const [role,route] of Object.entries(data.routes)){const ids=route.skills.slice(0,MAX_SKILLS);const m=compose(data,cv,lang,role,ids);assert.deepEqual(m.ids,ids);assert(generate(data,cv,m).includes('/Count 2'));}
 for(let i=0;i<data.skills.length;i+=9){const ids=data.skills.slice(i,i+MAX_SKILLS).map(s=>s.id);assert(generate(data,cv,compose(data,cv,lang,'general',ids)).includes('/Count 2'));}
}
assert.throws(()=>compose(data,cv,'es','general',['fake-id']));assert.throws(()=>compose(data,cv,'es','general',[]));assert.equal(compose(data,cv,'es','general',data.skills.slice(0,MAX_SKILLS+1).map(s=>s.id)).ids.length,MAX_SKILLS+1);
const env=compose(data,cv,'es','pharma',['microbial-environmental-sampling','glp-sop']);assert(env.variant.academic.join(' ').includes(data.skills.find(s=>s.id==='microbial-environmental-sampling').locales.es.name));assert(env.variant.academic.join(' ').includes('RODAC'),'Confirmed academic practical details must appear in the recruitment CV');assert(env.variant.placements[1].join(' ').includes('GLP'));
const ids=['pcr','hacat','cd4-cd14'];const publicPDF=generate(data,cv,compose(data,cv,'en','research',ids));assert(generate(data,cv,compose(data,cv,'en','research',ids,'test@example.invalid')).includes('test@example.invalid'));assert(!publicPDF.includes('test@example.invalid'));assert.notEqual(publicPDF,generate(data,cv,compose(data,cv,'en','research',['elisa'])));console.log('CV builder matcher and PDF tests passed.');

const school=analyse(data,'Our school science department needs someone to assemble apparatus for practical experiments, make solutions, prepare cultures, maintain equipment, manage inventory and follow health and safety regulations. Support teachers and students. Microsoft Office and English B2. Safeguarding and risk assessments are required.');
assert.equal(school.route,'school');for(const id of ['solutions','instrumentation','culture-media-preparation','emergency-equipment'])assert(has(school,id));assert(school.factIds.includes('teaching'));assert(school.factIds.includes('digital'));assert(school.gaps.some(x=>x.id==='safeguarding'));
assert.equal(analyse(data,'En un colegio, preparar experimentos y disoluciones, mantener equipos y gestionar inventario.').route,'school');
assert.equal(analyse(data,'Schule: Experimente vorbereiten, Geräte warten, Laborbedarf und Arbeitsschutz.').route,'school');
assert.notEqual(analyse(data,'Research laboratory: HaCaT cell culture, PCR and ELISA.').route,'school');
for(const l of ['es','en','de']){const pdf=generate(data,cv,compose(data,cv,l,'school',school.matches.slice(0,12).map(x=>x.id)));assert(pdf.includes('FORM-ED / WASHI'));assert(pdf.includes('/Count 2'));}

const priority=analyse(data,'PCR is essential, but GMP is not required. ELISA is desirable.');
assert.equal(priority.matches.find(x=>x.id==='pcr').priority,'required');
assert.equal(priority.matches.find(x=>x.id==='elisa').priority,'preferred');
assert(!priority.gaps.some(x=>x.id==='gmp'));assert(priority.notRequired.some(x=>x.id==='gmp'));
assert(!has(analyse(data,'PCR is not required. ELISA is essential.'),'pcr'));
assert(has(analyse(data,'Separate immune cells from blood and isolate nucleic acids.'),'cd4-cd14'));
const long=analyse(data,'Organisation and laboratory resources. '.repeat(800)+'\nPCR and ELISA are required.');
assert(has(long,'pcr')&&has(long,'elisa'));

const regression=JSON.parse(readFileSync(new URL('./cv_semantic_benchmark_cases.json',import.meta.url),'utf8'));
for(const c of regression){
 const result=analyse(data,(c.prefix||'').repeat(c.repeat||0)+c.text);
 const keys=[...result.matches.map(x=>'skill:'+x.id),...result.factIds.map(x=>'fact:'+x)];
 for(const id of c.expected)assert(keys.includes(id),c.id+' missing '+id);
 for(const id of c.gaps)assert(result.gaps.some(x=>x.id===id),c.id+' missing gap '+id);
 for(const id of c.blocked||[])assert(!keys.includes(id),c.id+' blocked '+id);
 for(const id of c.excludedGaps||[])assert(!result.gaps.some(x=>x.id===id),c.id+' excluded gap '+id);
 assert.equal(result.route,c.route,c.id);
}
console.log('13 vacancy regressions passed.');
// Recommendation policy: explicit required evidence outranks thematic matches,
// a negated requirement is not selected, and theoretical knowledge stays theoretical.
const syntheticSelection={route:'research',matches:[
 {id:'hacat',kind:'field',priority:'required',score:100},
 {id:'elisa',kind:'direct',priority:'preferred',score:99},
 {id:'pcr-variants-theory',kind:'direct',priority:'required',score:12},
 {id:'pcr',kind:'direct',priority:'required',score:13},
 {id:'western-blot',kind:'direct',priority:'not-required',score:100}
],notRequired:[{id:'western-blot'}]};
assert.deepEqual(recommendCVSkills(data,syntheticSelection,3),['pcr','pcr-variants-theory','elisa']);
assert.deepEqual(recommendCVSkills(data,syntheticSelection,1),['pcr']);
assert.deepEqual(recommendCVSkills(data,{matches:[],route:'general'},12),[]);
for(const lang of ['es','en','de']){
 const onlyTheory=compose(data,cv,lang,'clinical',['haematology','haemostasis-coagulation-theory']);
 assert(!/Experiencia práctica|Practical laboratory experience|Praktische Laborerfahrung/.test(onlyTheory.variant.profile));
 assert(onlyTheory.variant.profile.includes(data.skills.find(s=>s.id==='haematology').locales[lang].name));
 const mixed=compose(data,cv,lang,'research',['pcr','pcr-variants-theory']);
 assert(mixed.variant.profile.includes(data.skills.find(s=>s.id==='pcr').locales[lang].name));
 assert(mixed.variant.profile.includes(data.skills.find(s=>s.id==='pcr-variants-theory').locales[lang].name));
 assert(mixed.variant.profile.length<=235);
 for(const sample of regression){
  const result=analyse(data,(sample.prefix||'').repeat(sample.repeat||0)+sample.text);
  const selection=recommendCVSkills(data,result);
  if(selection.length)assert(generate(data,cv,compose(data,cv,lang,result.route,selection)).includes('/Count 2'));
 }
}
console.log('Evidence-aware CV selection and localized profile regressions passed.');

// Format dispatch preserves the exact existing PDF and blocks unfinished templates.
const {availableCVFormats,getCVFormat,renderCVFormat,cvFormatFilename,formatDescription,formatQRNote}=await import('../assets/js/cv-formats.mjs');
const formatCopy=read('cv-builder-ui.json');
assert.deepEqual(availableCVFormats().map(f=>f.id),['classic','extended']);
assert.throws(()=>getCVFormat('toString'),/unavailable/);assert.throws(()=>getCVFormat('abbreviated'),/unavailable/);
for(const lang of ['es','en','de']){const result=analyse(data,'PCR, ELISA, cell culture');const chosen=result.matches.slice(0,8).map(x=>x.id);const m=compose(data,cv,lang,'research',chosen);assert.equal(renderCVFormat(data,cv,m),generate(data,cv,m));assert.equal(cvFormatFilename(m),({es:'Jhon-M-Cuenca_CV_Investigacion-Biomedica_ES.pdf',en:'Jhon-M-Cuenca_CV_Biomedical-Research_EN.pdf',de:'Jhon-M-Cuenca_CV_Biomedizinische-Forschung_DE.pdf'})[lang]);assert.equal(formatDescription('classic',lang,formatCopy[lang]),formatCopy[lang].format);assert.equal(formatQRNote('classic',lang,formatCopy[lang]),formatCopy[lang].qrNote);}
for(const lang of ['es','en','de']){
 const all=data.skills.map(s=>s.id),model=composeExtended(data,cv,lang,'general',all);
 assert.deepEqual(model.extendedIds,all);assert.equal(model.ids.length,8);
 const pdf=renderCVFormat(data,cv,model,'extended');assert.equal(pdf,generateExtended(data,cv,model));assert(Number(pdf.match(/\/Count (\d+)/)[1])>2);
 const streams=[...pdf.matchAll(/stream\n([\s\S]*?)endstream/g)].slice(2);
 const numbers=streams.flatMap(s=>[...s[1].matchAll(/Tm \((\d+)\. /g)].map(m=>Number(m[1])));
 assert.deepEqual(numbers,all.map((_,i)=>i+1),'Every selected skill must have its own appendix row');
 assert.equal(cvFormatFilename(model,'extended'),({es:'Jhon-M-Cuenca_CV_Perfil-General_Completo_ES.pdf',en:'Jhon-M-Cuenca_CV_General-Laboratory_Complete_EN.pdf',de:'Jhon-M-Cuenca_CV_Labor-Allgemein_Vollstaendig_DE.pdf'})[lang]);
}
assert.throws(()=>composeExtended(data,cv,'es','general',['fake-id']));
console.log('CV format dispatch: standard PDF compatibility, complete CV inventory and CVA review draft passed.');
const {buildCVA,CVA_FIELDS,renderCVADraft}=await import('../assets/js/cv-cva.mjs');
for(const lang of ['es','en','de'])for(const [role,route] of Object.entries(data.routes)){
 const m=compose(data,cv,lang,role,route.skills.slice(0,MAX_SKILLS));
 const c=buildCVA(data,cv,m);
 assert(c.summary.length<=5000);assert(c.missing.includes('DNI, NIE, Pasaporte'));assert(c.missing.includes('Puesto'));assert(!c.missing.includes('URL Web'));
 assert(c.history.some(r=>r[1].includes('prácticas FCT')));assert(c.education.length===2);assert(Object.values(c.contributions).every(a=>a.length===0));
 const out=renderCVADraft(data,cv,m);assert.match(out,/\/Count [1-4]\b/);assert(!out.includes('test@example.invalid'));
}
const cvaModel=compose(data,cv,'es','research',['cd4-cd14','hacat','pcr']);
assert.throws(()=>buildCVA(data,cv,cvaModel,{summary:'x'.repeat(5001)}),/5.000/);
assert.throws(()=>buildCVA(data,cv,cvaModel,{c1:Array(11).fill('test').join('\n')}),/10 aportaciones/);
assert.throws(()=>buildCVA(data,cv,cvaModel,{orcid:'bad'}),/ORCID/);
assert.throws(()=>buildCVA(data,cv,cvaModel,{interruptions:'no separator'}),/Interrupciones/);
assert.throws(()=>renderCVADraft(data,cv,{...cvaModel,cva:{c1:Array(10).fill('Contribution '.repeat(200)).join('\n')}}),/cuatro páginas/);
const cvaDraft=buildCVA(data,cv,cvaModel,{email:'test@example.invalid',c3:'Proyecto de prueba; datos ficticios'});
assert.equal(cvaDraft.a.email,'test@example.invalid');assert.equal(cvaDraft.contributions.c3.length,1);assert(cvaDraft.summary.includes('PBMC'));assert(cvaDraft.summary.includes('Prácticas de laboratorio'));
console.log('CVA structure, private-field defaults, limits, and draft pagination checked.');

// Documented catalogue additions must match multilingual vacancy terminology.
for(const s of data.skills.filter(x=>x.review&&x.aliases?.length))for(const alias of s.aliases){assert(has(analyse(data,alias+' required.'),s.id),s.id+' alias '+alias);}
assert(!has(analyse(data,'Pycnometry is not required.'),'density-pycnometry'));
assert.equal(data.skills.find(s=>s.id==='density-pycnometry').locales.es.level,'Práctica académica');
assert.equal(data.skills.find(s=>s.id==='research-centrifugation').locales.es.level,'Prácticas de laboratorio');
console.log('Document audit terminology and evidence-level tests passed.');

// Theoretical curricular coverage must not be interpreted as practical execution.
for(const offer of ['qPCR required.','RT-qPCR required.','RT-PCR required.','multiplex PCR required.','PCR anidada required.','PCR-SSO required.']){const result=analyse(data,offer);assert(!has(result,'pcr'),offer+' must not promote conventional PCR');assert(result.gaps.some(x=>['qpcr','pcr-variants-practice'].includes(x.id)),offer+' practical scope');}
assert(has(analyse(data,'PCR required.'),'pcr'));
assert(has(analyse(data,'RT-PCR required.'),'pcr-variants-theory'));
assert.equal(analyse(data,'HPLC required.').route,'analytical');
assert(analyse(data,'HPLC required.').gaps.some(x=>x.id==='hplc'));
assert.equal(data.skills.find(x=>x.id==='chromatography-theory').locales.es.level,'Formación reglada');
assert.equal(data.skills.find(x=>x.id==='pcr-variants-theory').locales.es.level,'Formación reglada');
console.log('Curriculum-versus-practical PCR and chromatography checks passed.');

 // Audit, comparison, letter and Workbench integration.
 assert.deepEqual(compareCVSelection(['a','b'],['b','c']),{added:['c'],removed:['a'],retained:['b']});
 const auditOffer=analyse(data,'PCR required. qPCR required. HPLC required. ELISA required.');
 const audit=reviewCV(data,['pcr','pcr-variants-theory'],auditOffer,['pcr','hacat']);
 assert(audit.omitted.includes('elisa'));assert(audit.trainingOnly.includes('pcr-variants-theory'));assert(audit.gaps.some(h=>h.id==='hplc'));
 assert.deepEqual(audit.comparison.removed,['hacat']);
 for(const lang of ['es','en','de']){
  const m=compose(data,cv,lang,'research',['pcr','elisa','pcr-variants-theory']),pdf=generate(data,cv,m);
  const check=checkCVPDF(data,m.ids,lang,pdf,'classic');assert(check.valid);assert.equal(check.pages,2);assert(extractCVText(pdf).includes('PCR'));
  assert(!checkCVPDF(data,['fake-id'],lang,pdf,'classic').valid);
  const all=composeExtended(data,cv,lang,'research',data.skills.map(s=>s.id));
  assert(checkCVPDF(data,all.extendedIds,lang,generateExtended(data,cv,all),'extended').valid);
  const letter=draftApplicationLetter(data,m,'Example laboratory','Laboratory technician');assert(letter.includes('Example laboratory'));assert(letter.includes('PCR'));
  assert.throws(()=>draftApplicationLetter(data,m,'','Laboratory technician'));
 }
 const projects=academicProjects(read('scientific-library.json'));assert.equal(projects.length,4);assert(!projects.some(p=>p.id==='academic-microbiology'));for(const project of projects)assert(projectSummary(project).includes('Alcance:'));
 console.log('CV quality review, text extraction, selection comparison, letter drafts and academic project scope checked.');

 // All editorial presets are complete professional narratives, not the short
 // selected-skill list. Their highlights must remain extractable in both pages.
 for(const lang of ['es','en','de'])for(const route of ['general',...Object.keys(data.routes),'school']){
  const m=composePreset(data,cv,lang,route);
  assert.equal(m.ids.length,12);assert.deepEqual(m.ids,presetCVIds(data,route));
  assert(m.variant.profile.length>210);assert(m.variant.placements.every(p=>p.length>=2));
  assert(!m.variant.placements.flat().some(p=>p.includes(' | La Princesa:')||p.includes(' | Celignis:')));
  assert.deepEqual(m.inventoryIds,presetInventoryIds(data,route));assert(m.inventoryIds.length>=30);assert(m.ids.every(id=>m.inventoryIds.includes(id)));assert(!m.inventoryIds.some(id=>data.skills.find(s=>s.id===id).review?.verification==='previous-entry-pending-source-reopen'));
  const pdf=generate(data,cv,m);assert(checkCVPDF(data,m.inventoryIds,lang,pdf,'classic').valid,lang+' '+route);
 }
 console.log('27 editorial CV presets: profile, evidence highlights, placement narratives and PDF extraction checked.');

const publicModels=read('cv-public-models.json');assert.equal(Object.keys(publicModels).length,9);
for(const [route,locales] of Object.entries(publicModels))for(const lang of ['es','en','de']){const m=composePreset(data,cv,lang,route),file=locales[lang].filename;assert.equal(cvFormatFilename(m),file);assert.equal(readFileSync(new URL('../assets/documents/'+lang+'/'+file,import.meta.url),'ascii'),generate(data,cv,m));}
console.log('All 27 named public CVs match their editorial generator.');

for(const lang of ['es','en','de'])for(const count of [13,25,40,data.skills.length]){
 const ids=data.skills.slice(0,count).map(s=>s.id),model=compose(data,cv,lang,'general',ids),pdf=generate(data,cv,model);
 assert.deepEqual(model.ids,ids);const audit=checkCVPDF(data,ids,lang,pdf,'classic');assert(audit.valid);assert(audit.pages>2);
}
console.log('Standard CV accepts long selections and preserves every selected skill in its paginated PDF.');

 // Public-facing CV wording is separate from evidence metadata. Legal/technical
 // limits remain in the fit assessment and evidence catalogue, not CV boilerplate.
 const defensive=/no capacitación individual|no acredita por sí solo|not individual authorisation|keine individuelle Sachkundeanerkennung|sin atribuir|without claiming|ohne behauptete|ohne Methodenvalidierung|no de validación diagnóstica|rather than diagnostic validation|ohne diagnostische Befundvalidierung|Curso con prácticas supervisadas|Course with supervised practice|Kurs mit beaufsichtigter Praxis/i;
 for(const lang of ['es','en','de']){
  for(const route of Object.keys(publicModels)){
   const m=composePreset(data,cv,lang,route),text=extractCVText(generate(data,cv,m));
   assert(!defensive.test(text),lang+' '+route+' defensive CV copy');
  }
  for(const ids of [['animal-functions'],['animal-procedures'],['animal-samples'],['pcr-variants-theory'],data.skills.map(s=>s.id)]){
   const m=compose(data,cv,lang,'research',ids),pdf=generate(data,cv,m);
   assert(checkCVPDF(data,ids,lang,pdf,'classic').valid);
   assert(!defensive.test(extractCVText(pdf)));
  }
 }
 assert.equal(data.skills.find(s=>s.id==='animal-functions').locales.es.level,'Curso con prácticas supervisadas');
 console.log('Positive public CV wording and unchanged evidence classifications checked.');
