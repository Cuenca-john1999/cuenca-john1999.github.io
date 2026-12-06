import {CVA_FIELDS,CVA_CONTRIBUTIONS,CVA_MAX_SUMMARY,buildCVA} from './cv-cva.mjs?v=b05e21e184db';
import {fillCVATemplate} from './cv-cva-docx.mjs';
const make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const copy={
 es:{title:'Preparar CVA AEI 2026 (castellano)',notice:'Datos personales opcionales para el borrador, obligatorios para completar la plantilla oficial salvo URL Web. Se mantienen en esta página; no se envían ni guardan en el portafolio. No introduzcas datos de otra persona sin autorización.',template:'Plantilla Word original de la convocatoria (.docx)',docx:'Rellenar y descargar plantilla Word',clear:'Borrar datos del CVA',draft:'Descargar borrador PDF',view:'Abrir borrador PDF',zip:'Descargar ZIP con borrador',missing:'Campos obligatorios pendientes: ',ready:'Parte A cumplimentada. Revisa la exactitud y el documento final.',review:'Abre el Word exportado, comprueba los datos, el formato y el límite de cuatro páginas; convierte a un único PDF de hasta 4 MB. Esta herramienta no valida la aceptación de una convocatoria.',error:'No se pudo completar el CVA. ',summary:'Resumen B: deja vacío para generar desde las competencias seleccionadas; si escribes, sustituye el resumen automático.',history:'Interrupciones de la carrera investigadora (si procede): una por línea, periodo | motivo y duración en meses.',contribution:'Una aportación por línea, máximo 10, en orden cronológico inverso. Solo méritos comprobados. No se asignan publicaciones, congresos ni financiación automáticamente.'},
 en:{title:'Prepare AEI 2026 CVA (Spanish)',notice:'Personal fields are optional for a review draft, mandatory for the official template except URL Web. They stay in this page; the builder does not send or store them in the portfolio. Do not enter another person’s data without permission.',template:'Original call Word template (.docx)',docx:'Fill and download Word template',clear:'Clear CVA data',draft:'Download draft PDF',view:'Open draft PDF',zip:'Download ZIP with draft',missing:'Required fields missing: ',ready:'Part A filled. Review accuracy and the final document.',review:'Open the exported Word file, check the data, layout and four-page limit, then convert to one PDF up to 4 MB. This tool cannot validate acceptance by a specific call.',error:'Could not prepare CVA. ',summary:'Part B summary: leave blank to generate from selected skills; entered text replaces the automatic summary.',history:'Research career interruptions (if applicable): one per line, period | reason and duration in months.',contribution:'One documented contribution per line, maximum 10, reverse chronological order. Publications, conference papers and funding are never assigned automatically.'},
 de:{title:'AEI 2026 CVA vorbereiten (Spanisch)',notice:'Persönliche Angaben sind für den Entwurf freiwillig, für die offizielle Vorlage außer URL Web erforderlich. Sie bleiben auf dieser Seite und werden nicht an das Portfolio übermittelt oder darin gespeichert. Keine fremden Daten ohne Einwilligung eingeben.',template:'Original-Word-Vorlage der Ausschreibung (.docx)',docx:'Word-Vorlage ausfüllen und herunterladen',clear:'CVA-Daten löschen',draft:'PDF-Entwurf herunterladen',view:'PDF-Entwurf öffnen',zip:'ZIP mit Entwurf herunterladen',missing:'Fehlende Pflichtfelder: ',ready:'Teil A ausgefüllt. Angaben und Enddokument prüfen.',review:'Exportierte Word-Datei öffnen, Angaben, Layout und Vier-Seiten-Grenze prüfen und in eine PDF-Datei bis 4 MB umwandeln. Keine Prüfung der Zulässigkeit für eine Ausschreibung.',error:'CVA konnte nicht erstellt werden. ',summary:'Zusammenfassung B: leer lassen für automatische Auswahl; eigener Text ersetzt die automatische Zusammenfassung.',history:'Unterbrechungen der Forschungslaufbahn (falls zutreffend): eine pro Zeile, Zeitraum | Grund und Dauer in Monaten.',contribution:'Ein belegter Beitrag je Zeile, maximal 10, umgekehrt chronologisch. Publikationen, Tagungsbeiträge und Fördermittel werden nicht automatisch zugewiesen.'}
};
export const cvaCopy=lang=>copy[lang]||copy.en;
export function createCVAControls(lang,onChange,getContext,save){
 const l=cvaCopy(lang),panel=make('details');panel.className='cv-disclosure';panel.id='cv-cva-controls';panel.hidden=true;
 panel.append(make('summary',l.title));
 const summaryCopy=({es:{preview:'Ver resumen B generado',use:'Usar el resumen automático como texto editable',length:'caracteres',auto:'Resumen automático'},en:{preview:'Review generated Part B summary',use:'Use automatic summary as editable text',length:'characters',auto:'Automatic summary'},de:{preview:'Erzeugte Zusammenfassung B ansehen',use:'Automatische Zusammenfassung als bearbeitbaren Text übernehmen',length:'Zeichen',auto:'Automatische Zusammenfassung'}})[lang]||{};
 const content=make('div');content.className='cv-disclosure-body';content.append(make('p',l.notice));
 const fields=new Map();
 function input(id,label,max,area=false){
  const n=make(area?'textarea':'input');n.id='cv-cva-'+id;n.maxLength=max;n.autocomplete='off';n.spellcheck=false;n.setAttribute('autocorrect','off');if(area)n.rows=4;
  const wrapper=make('label');wrapper.append(make('span',label),n);fields.set(id,n);n.addEventListener('change',onChange);return wrapper;
 }
 const a=make('div');a.className='cv-controls';
 for(const [id,title,max] of CVA_FIELDS)a.append(input(id,title+(id==='web'?' (opcional)':id==='keywords'?' (automático si vacío)':''),max));
 fields.get('web').value='https://cuenca-john1999.github.io/';content.append(a);
 content.append(input('interruptions',l.history,1000,true),input('summary',l.summary,CVA_MAX_SUMMARY,true));
 const summaryCount=make('p');summaryCount.id='cv-cva-summary-count';summaryCount.className='muted';summaryCount.setAttribute('aria-live','polite');
 const summaryPreview=make('details');summaryPreview.id='cv-cva-summary-preview';const summaryText=make('p');summaryText.id='cv-cva-summary-text';summaryText.style.whiteSpace='pre-wrap';const useSummary=make('button',summaryCopy.use);useSummary.type='button';useSummary.id='cv-cva-use-summary';summaryPreview.append(make('summary',summaryCopy.preview),summaryText,useSummary);content.append(summaryCount,summaryPreview,make('p',l.contribution));
 fields.get('summary').addEventListener('input',()=>{summaryCount.textContent=fields.get('summary').value.length+' / '+CVA_MAX_SUMMARY+' '+summaryCopy.length;});
 useSummary.addEventListener('click',()=>{try{const {data,cv,model}=getContext();fields.get('summary').value=buildCVA(data,cv,model,{...values(),summary:''}).summary;onChange();fields.get('summary').focus();}catch(e){status.textContent=l.error+String(e.message||e);}});
 for(const [id,title,help] of CVA_CONTRIBUTIONS)content.append(input(id,title+' — '+help,3000,true));
 const file=make('input');file.id='cv-cva-template';file.type='file';file.accept='.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
 const fileLabel=make('label');fileLabel.append(make('span',l.template),file);content.append(fileLabel);
 const status=make('p');status.setAttribute('role','status');status.className='muted';
 const exportButton=make('button',l.docx);exportButton.type='button';exportButton.id='cv-cva-download-docx';exportButton.disabled=true;
 const clear=make('button',l.clear);clear.type='button';clear.id='cv-cva-clear';
 const buttons=make('div');buttons.className='cv-actions';buttons.append(exportButton,clear);
 content.append(buttons,status,make('p',l.review));panel.append(content);
 let busy=false;
 const values=()=>Object.fromEntries([...fields].map(([id,node])=>[id,node.value]));
 function refresh(enabled){
  panel.hidden=!enabled;
  if(!enabled)return true;
  try{const {data,cv,model}=getContext(),c=buildCVA(data,cv,model,values());summaryText.textContent=c.summary;summaryCount.textContent=(!fields.get('summary').value.trim()?summaryCopy.auto+' · ':'')+c.summary.length+' / '+CVA_MAX_SUMMARY+' '+summaryCopy.length;useSummary.disabled=!!fields.get('summary').value.trim();status.textContent=c.missing.length?l.missing+c.missing.join(', '):l.ready;exportButton.disabled=busy||!file.files.length||c.missing.length>0;return true;}catch(e){summaryText.textContent='';summaryCount.textContent=fields.get('summary').value.length+' / '+CVA_MAX_SUMMARY+' '+summaryCopy.length;useSummary.disabled=true;status.textContent=l.error+String(e.message||e);exportButton.disabled=true;return false;}
 }
 file.addEventListener('change',onChange);
 clear.addEventListener('click',()=>{for(const n of fields.values())n.value='';fields.get('web').value='https://cuenca-john1999.github.io/';file.value='';onChange();});
 exportButton.addEventListener('click',async()=>{
  if(busy)return;busy=true;exportButton.disabled=true;
  let error='';
  try{const {data,cv,model}=getContext(),c=buildCVA(data,cv,model,values());const blob=await fillCVATemplate(file.files[0],c);save(blob,'JMC-CVA-AEI-2026.docx');}
  catch(e){error=l.error+String(e.message||e);}
  finally{busy=false;refresh(!panel.hidden);if(error)status.textContent=error;}
 });
 function appendProject(text){
  const {data,cv,model}=getContext(),current=buildCVA(data,cv,model,values()).summary;
  if(current.includes(text))return false;
  const next=current+'\n\n'+text;if(next.length>CVA_MAX_SUMMARY)throw Error('Parte B: máximo 5.000 caracteres, espacios incluidos.');
  fields.get('summary').value=next;onChange();return true;
 }
 return {panel,values,refresh,appendProject};
}
