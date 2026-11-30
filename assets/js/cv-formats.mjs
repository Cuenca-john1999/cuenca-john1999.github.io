// Presentation formats are independent of vacancy matching and the selected evidence.
// The AEI option prepares a Spanish CVA; PDF output is explicitly a review draft.
import {generate,generateExtended} from './cv-builder-core.mjs?v=6b98480d4cab';
import {renderCVADraft} from './cv-cva.mjs?v=f8eaea8399b1';
export const DEFAULT_CV_FORMAT='classic';
const formats=Object.freeze({
 classic:Object.freeze({id:'classic',enabled:true,labels:Object.freeze({es:'CV habitual',en:'Standard CV',de:'Standard-Lebenslauf'}),suffix:'',render:generate}),
 extended:Object.freeze({id:'extended',enabled:true,labels:Object.freeze({es:'CV completo (con anexo de competencias)',en:'Complete CV (with skills appendix)',de:'Vollständiger Lebenslauf (mit Kompetenzanhang)'}),suffix:'-complete',render:generateExtended,description:{es:'A4 · extensión automática · PDF único',en:'A4 · automatic pagination · single PDF',de:'A4 · automatische Seitenzahl · eine PDF-Datei'},qrNote:{es:'El perfil inicial destaca hasta ocho competencias; el anexo incluye toda la selección con su nivel y procedencia.',en:'The introductory CV highlights up to eight skills; the appendix contains the complete selection with its level and source.',de:'Das Kurzprofil hebt bis zu acht Kompetenzen hervor; der Anhang enthält die gesamte Auswahl mit Nachweisniveau und Quelle.'}}),
 abbreviated:Object.freeze({id:'abbreviated',enabled:true,labels:Object.freeze({es:'CVA abreviado (AEI 2026)',en:'AEI 2026 CVA (Spanish)',de:'AEI 2026 CVA (Spanisch)'}),suffix:'-CVA-draft',render:renderCVADraft,description:{es:'CVA AEI · borrador en castellano · máx. 4 páginas',en:'AEI CVA · Spanish review draft · max. 4 pages',de:'AEI CVA · spanischer Entwurf · max. 4 Seiten'},qrNote:{es:'Borrador de revisión, no válido como plantilla oficial. Usa el archivo Word original y comprueba el PDF final.',en:'Review draft only, not the official template. Use the original Word file and verify the final PDF.',de:'Nur Prüfdokument, keine offizielle Vorlage. Original-Word-Datei verwenden und das endgültige PDF prüfen.'}})
});
export const formatSelectorLabel=Object.freeze({es:'Formato de CV',en:'CV format',de:'Lebenslaufformat'});
export function availableCVFormats(){return Object.values(formats).filter(f=>f.enabled&&typeof f.render==='function');}
export function getCVFormat(id=DEFAULT_CV_FORMAT){const f=Object.hasOwn(formats,id)?formats[id]:null;if(!f?.enabled||typeof f.render!=='function')throw Error('CV format unavailable');return f;}
export function formatDescription(id,lang,copy){const f=getCVFormat(id);return f.description?.[lang]??copy.format;}
export function formatQRNote(id,lang,copy){const f=getCVFormat(id);return f.qrNote?.[lang]??copy.qrNote;}
export function renderCVFormat(data,cv,model,id=DEFAULT_CV_FORMAT){return getCVFormat(id).render(data,cv,model);}
const filenameSlugs={"es":{"general":"Perfil-General","clinical":"Diagnostico-Clinico","research":"Investigacion-Biomedica","pharma":"Microbiologia-y-Calidad","analytical":"Quimica-Analitica","food":"Industria-Alimentaria","environment":"Medioambiente-y-Biomasa","quality":"Calidad-y-Metrologia","school":"Apoyo-Ensenanza-Cientifica"},"en":{"general":"General-Laboratory","clinical":"Clinical-Diagnostics","research":"Biomedical-Research","pharma":"Microbiology-and-Quality","analytical":"Analytical-Chemistry","food":"Food-Laboratories","environment":"Environment-and-Biomass","quality":"Quality-and-Metrology","school":"Science-Education-Support"},"de":{"general":"Labor-Allgemein","clinical":"Klinische-Diagnostik","research":"Biomedizinische-Forschung","pharma":"Mikrobiologie-und-Qualitaet","analytical":"Analytische-Chemie","food":"Lebensmittellabore","environment":"Umwelt-und-Biomasse","quality":"Qualitaet-und-Messtechnik","school":"Naturwissenschaftlicher-Unterricht"}};
export function cvFormatFilename(model,id=DEFAULT_CV_FORMAT){
 getCVFormat(id);
 if(id==='abbreviated')return 'Jhon-M-Cuenca_CVA_AEI-2026_Borrador_ES.pdf';
 const lang=model.lang,route=model.route||model.role,slug=filenameSlugs[lang]?.[route];
 if(!slug)throw Error('Unknown CV filename profile');
 const suffix=id==='extended'?({es:'_Completo',en:'_Complete',de:'_Vollstaendig'})[lang]:'';
 return 'Jhon-M-Cuenca_CV_'+slug+suffix+'_'+lang.toUpperCase()+'.pdf';
}
