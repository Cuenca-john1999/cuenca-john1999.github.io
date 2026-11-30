// Presentation formats are independent of vacancy matching and the selected evidence.
// The AEI option prepares a Spanish CVA; PDF output is explicitly a review draft.
import {generate} from './cv-builder-core.mjs?v=f5ed61e47611';
import {renderCVADraft} from './cv-cva.mjs?v=f8eaea8399b1';
export const DEFAULT_CV_FORMAT='classic';
const formats=Object.freeze({
 classic:Object.freeze({id:'classic',enabled:true,labels:Object.freeze({es:'CV habitual',en:'Standard CV',de:'Standard-Lebenslauf'}),suffix:'',render:generate}),
 abbreviated:Object.freeze({id:'abbreviated',enabled:true,labels:Object.freeze({es:'CVA abreviado (AEI 2026)',en:'AEI 2026 CVA (Spanish)',de:'AEI 2026 CVA (Spanisch)'}),suffix:'-CVA-draft',render:renderCVADraft,description:{es:'CVA AEI · borrador en castellano · máx. 4 páginas',en:'AEI CVA · Spanish review draft · max. 4 pages',de:'AEI CVA · spanischer Entwurf · max. 4 Seiten'},qrNote:{es:'Borrador de revisión, no válido como plantilla oficial. Usa el archivo Word original y comprueba el PDF final.',en:'Review draft only, not the official template. Use the original Word file and verify the final PDF.',de:'Nur Prüfdokument, keine offizielle Vorlage. Original-Word-Datei verwenden und das endgültige PDF prüfen.'}})
});
export const formatSelectorLabel=Object.freeze({es:'Formato de CV',en:'CV format',de:'Lebenslaufformat'});
export function availableCVFormats(){return Object.values(formats).filter(f=>f.enabled&&typeof f.render==='function');}
export function getCVFormat(id=DEFAULT_CV_FORMAT){const f=Object.hasOwn(formats,id)?formats[id]:null;if(!f?.enabled||typeof f.render!=='function')throw Error('CV format unavailable');return f;}
export function formatDescription(id,lang,copy){const f=getCVFormat(id);return f.description?.[lang]??copy.format;}
export function formatQRNote(id,lang,copy){const f=getCVFormat(id);return f.qrNote?.[lang]??copy.qrNote;}
export function renderCVFormat(data,cv,model,id=DEFAULT_CV_FORMAT){return getCVFormat(id).render(data,cv,model);}
export function cvFormatFilename(model,id=DEFAULT_CV_FORMAT){const f=getCVFormat(id);return 'JMC-CV-'+(id==='abbreviated'?'es':model.lang)+'-'+(model.route||model.role)+f.suffix+'.pdf';}
