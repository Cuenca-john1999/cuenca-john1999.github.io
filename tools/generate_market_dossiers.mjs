// Deterministic generation of public dossiers from the shared portfolio evidence.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
import { buildDossiers } from "../assets/js/cv-pdf-engine.mjs";
import {buildReviewedCVs} from './reviewed-cv-renderer.mjs';
import {composePreset,generate} from '../assets/js/cv-builder-core.mjs';
const read=p=>readFileSync(resolve(root,p),'utf8');
const files=buildDossiers(read);
Object.assign(files,buildReviewedCVs(read).files);
const data=JSON.parse(read('data/market/common-evidence.json')),cv=JSON.parse(read('data/market/cv.json'));
// Public static CVs and the interactive preset use exactly the same composition.
const models=JSON.parse(read('data/market/cv-public-models.json'));
for(const lang of ['es','en','de'])for(const route of Object.keys(models)){
 const path=route==='general'?'assets/documents/Jhon_M_Cuenca_CV_'+lang.toUpperCase()+'.pdf':'assets/documents/'+lang+'/cv-'+route+'.pdf';
 const pdf=generate(data,cv,composePreset(data,cv,lang,route));
 files['assets/documents/'+lang+'/'+models[route][lang].filename]=pdf;
 // Retain original five URLs for existing links and shared documents.
 if(Object.hasOwn(cv.selections,route))files[path]=pdf;
}
for(const [p,content] of Object.entries(files)){const path=resolve(root,p);if(process.argv.includes('--check')){if(readFileSync(path,'utf8')!==content)throw Error('Stale dossier: '+p);}else writeFileSync(path,content,'ascii');}
console.log('Verified/generated '+Object.keys(files).length+' public dossiers and CVs.');
