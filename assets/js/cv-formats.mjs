// Presentation formats are independent of vacancy matching and the selected evidence.
// The abbreviated template is reserved but unavailable until its actual source
// instructions and layout have been inspected, implemented and verified.
import {generate} from './cv-builder-core.mjs?v=a1c129e42139';
export const DEFAULT_CV_FORMAT='classic';
const formats=Object.freeze({
 classic:Object.freeze({id:'classic',enabled:true,labels:Object.freeze({es:'CV habitual',en:'Standard CV',de:'Standard-Lebenslauf'}),suffix:'',render:generate}),
 abbreviated:Object.freeze({id:'abbreviated',enabled:false,labels:Object.freeze({es:'CV abreviado',en:'Short-form CV',de:'Kurzlebenslauf'}),suffix:'-short'})
});
export const formatSelectorLabel=Object.freeze({es:'Formato de CV',en:'CV format',de:'Lebenslaufformat'});
export function availableCVFormats(){return Object.values(formats).filter(f=>f.enabled&&typeof f.render==='function');}
export function getCVFormat(id=DEFAULT_CV_FORMAT){const f=Object.hasOwn(formats,id)?formats[id]:null;if(!f?.enabled||typeof f.render!=='function')throw Error('CV format unavailable');return f;}
export function formatDescription(id,lang,copy){const f=getCVFormat(id);return f.description?.[lang]??copy.format;}
export function formatQRNote(id,lang,copy){const f=getCVFormat(id);return f.qrNote?.[lang]??copy.qrNote;}
export function renderCVFormat(data,cv,model,id=DEFAULT_CV_FORMAT){return getCVFormat(id).render(data,cv,model);}
export function cvFormatFilename(model,id=DEFAULT_CV_FORMAT){return 'JMC-CV-'+model.lang+'-'+(model.route||model.role)+getCVFormat(id).suffix+'.pdf';}
