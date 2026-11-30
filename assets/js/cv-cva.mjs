// AEI 2026 CVA preparation. Spanish official-form headings, no private defaults.
export const CVA_MAX_SUMMARY=5000,CVA_MAX_PAGES=4,CVA_MAX_BYTES=4*1024*1024;
export const CVA_FIELDS=Object.freeze([
 ['name','Nombre',100],['surname','Apellidos',120],['sex','Sexo',40],['birth','Fecha de nacimiento (dd/mm/aaaa)',10],
 ['identity','DNI, NIE, Pasaporte',50],['email','Dirección email',150],['web','URL Web',200],['orcid','Open Researcher and Contributor ID (ORCID)',19],
 ['position','Puesto',150],['start','Fecha inicio',40],['institution','Organismo/ Institución',180],['department','Departamento/ Centro',180],['country','País',80],['telephone','Teléfono',60],['keywords','Palabras clave',300]
]);
export const CVA_CONTRIBUTIONS=Object.freeze([
 ['c1','C.1. Publicaciones más importantes en libros y revistas con “peer review” y en conferencias.','Autores por orden de firma, año, título, revista, volumen y páginas; editorial e ISBN si procede; DOI si existe.'],
 ['c2','C.2. Congresos','Título, modalidad, autores por orden de firma, congreso, fecha y lugar.'],
 ['c3','C.3. Proyectos o líneas de investigación en los que ha participado','Referencia, título, financiador, convocatoria, IP y afiliación, fechas, cuantía, participación, estado y contribución personal.'],
 ['c4','C.4. Participación en actividades de transferencia de tecnología/conocimiento y explotación de resultados','Autoría, referencia, título, fechas, titular, explotación y países o entidad, IP, fechas, cuantía y contribución, según proceda.']
]);
const clean=v=>String(v??'').trim();
const rows=v=>clean(v).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const dateNow=()=>{const d=new Date();return [d.getDate(),d.getMonth()+1,d.getFullYear()].map(x=>String(x).padStart(2,'0')).join('/');};
export function buildCVA(data,cv,model,input={}){
 if(!model.ids?.length)throw Error('Selecciona competencias.');
 const a={};for(const [id,label,limit] of CVA_FIELDS){const v=clean(input[id]);if(v.length>limit||/[\r\n]/.test(v))throw Error('Longitud o formato incorrecto: '+label);a[id]=v;}
 // Do not infer identity, current occupation, authorisation, publication, funding or investigator status.
 const skills=model.ids.map(id=>{const s=data.skills.find(s=>s.id===id);if(!s)throw Error('Competencia desconocida');return s;});
 if(new Set(model.ids).size!==model.ids.length)throw Error('Competencias duplicadas');
 const keywords=[...new Set(skills.map(s=>s.locales.es.name))].join('; ');
 if(!a.keywords)a.keywords=keywords.length<=300?keywords:skills.slice(0,5).map(s=>s.locales.es.name).join('; ').slice(0,300);
 const history=[
 ['03/2025–06/2025',cv.es.exp[0][0]+'; prácticas FCT en Inmunología y Biología Molecular; España.'],
 ['03/2023–05/2023',cv.es.exp[1][0]+'; prácticas Erasmus+ en Análisis de Biomasa; Irlanda.'],
 ['2020–2021',cv.es.layout.additionalRows[0][0]+'; '+cv.es.layout.additionalRows[0][1]+'; España.'],
 ['Veranos 2015–2017',cv.es.layout.additionalRows[1][0]+'; '+cv.es.layout.additionalRows[1][1]+'; España.']
 ];
 for(const item of rows(input.interruptions)){const split=item.indexOf('|');if(split<1||!item.slice(split+1).trim())throw Error('Interrupciones: usa periodo | motivo y duración en meses.');history.push([item.slice(0,split).trim(),item.slice(split+1).trim()]);}
 const education=[
 ['Técnico Superior en Laboratorio Clínico y Biomédico','CEAC FP Oficial, España','2025'],
 ['Técnico en Operaciones de Laboratorio','IES Virgen de la Paloma, España','2023']
 ];
 const groups=new Map();
 for(const s of skills){const v=s.locales.es,key=v.level+' · '+s.source;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(v.name+': '+v.detail);}
 const paragraphs=['Técnico de laboratorio con dos titulaciones oficiales españolas de Formación Profesional, en Sanidad y Química.'];
 for(const [key,items] of groups)paragraphs.push(key+'. '+items.join(' '));
 if(model.route==='research')paragraphs.push(cv.es.project);
 // For larger selections use complete names grouped by level and source.
 let automatic=paragraphs.join('\n\n');
 if(skills.length>12){
  const compact=new Map();
  for(const s of skills){const v=s.locales.es,key=v.level+' · '+s.source;if(!compact.has(key))compact.set(key,[]);compact.get(key).push(v.name);}
  automatic=[paragraphs[0],...[...compact].map(([key,names])=>key+': '+names.join('; ')+'.'),...(model.route==='research'?[cv.es.project]:[])].join('\n\n');
 }
 const summary=clean(input.summary)||automatic;
 if(summary.length>CVA_MAX_SUMMARY)throw Error('Parte B: máximo 5.000 caracteres, espacios incluidos. Puedes editar el resumen sin perder la selección de competencias.');
 const contributions={};
 for(const [id,title] of CVA_CONTRIBUTIONS){const items=rows(input[id]);if(items.length>10)throw Error(title+': máximo 10 aportaciones.');contributions[id]=items;}
 if(a.birth&&!/^\d{2}\/\d{2}\/\d{4}$/.test(a.birth))throw Error('Fecha de nacimiento: dd/mm/aaaa.');
 if(a.orcid&&!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i.test(a.orcid))throw Error('ORCID: formato 0000-0000-0000-0000.');
 if(a.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email))throw Error('Dirección email no válida.');
 const missing=CVA_FIELDS.filter(([id])=>id!=='web'&&!a[id]).map(([,label])=>label);
 return {date:dateNow(),a,history,education,summary,contributions,missing};
}
// Selectable-text PDF for review ONLY. It is not the AEI/FECYT official template.
export function renderCVADraft(data,cv,model){
 const c=buildCVA(data,cv,model,model.cva||{}),pages=[],W=595.28,H=841.89,L=71,R=W-71,TOP=H-42.52,BOTTOM=57;
 let ops=[],y=TOP-11;
 const normalize=s=>String(s).replace(/[–—]/g,'-').replace(/[“”]/g,'"').replace(/[’‘]/g,"'").replace(/\u00a0/g,' ');
 const encode=s=>Array.from(normalize(s),ch=>{const n=ch.charCodeAt(0);if(n<32||n>255)throw Error('El borrador PDF contiene un carácter no compatible; utiliza la plantilla Word.');return n>126?'\\'+n.toString(8).padStart(3,'0'):'\\()'.includes(ch)?'\\'+ch:ch;}).join('');
 const width=(s,b=false)=>Array.from(normalize(s)).reduce((n,ch)=>n+(ch===' '?3.06:/[ilI.,:;!|]/.test(ch)?3.1:/[MW@%]/.test(ch)?10.5:/[mw]/.test(ch)?9.3:/[A-ZÁÉÍÓÚÑÜ]/.test(ch)?8.1:6.5)+(b?.45:0),0);
 const text=(s,x,yy,b=false)=>{if(!s)return;ops.push('BT /F'+(b?'2':'1')+' 11 Tf 0 0 0 rg 1 0 0 1 '+x.toFixed(2)+' '+yy.toFixed(2)+' Tm ('+encode(s)+') Tj ET\n');};
 const wrap=(s,max,b=false)=>{const out=[];let line='';for(const word of normalize(s).split(/\s+/).filter(Boolean)){if(width(word,b)>max){if(line){out.push(line);line='';}let part='';for(const ch of word){if(width(part+ch,b)>max){out.push(part);part='';}part+=ch;}line=part;continue;}const t=line?line+' '+word:word;if(width(t,b)>max){out.push(line);line=word;}else line=t;}if(line)out.push(line);return out.length?out:[''];};
 function finish(){pages.push(ops);if(pages.length>CVA_MAX_PAGES)throw Error('El borrador excede cuatro páginas; reduce aportaciones o resumen.');ops=[];y=TOP-11;}
 function ensure(n){if(y-n<BOTTOM)finish();}
 function para(s,b=false,gap=5){for(const line of wrap(s,R-L,b)){ensure(14);text(line,L,y,b);y-=14;}y-=gap;}
 function heading(s){const lines=wrap(s,R-L,true);ensure(lines.length*14+30);y-=7;para(s,true,4);}
 function row(cells,widths){const lines=cells.map((v,i)=>wrap(v,widths[i]-10,i===0)),h=Math.max(...lines.map(a=>a.length))*14+10;if(h>TOP-BOTTOM-20)throw Error('Fila demasiado extensa para el borrador.');ensure(h);let x=L;for(let i=0;i<cells.length;i++){ops.push('0.45 0.45 0.45 RG .45 w '+x.toFixed(2)+' '+(y+5-h).toFixed(2)+' '+widths[i].toFixed(2)+' '+h.toFixed(2)+' re S\n');lines[i].forEach((line,j)=>text(line,x+5,y-6-j*14,i===0));x+=widths[i];}y-=h;}
 const M=R-L,shown=id=>c.a[id]||'[Pendiente]';
 para('CURRICULUM VITAE ABREVIADO (CVA)',true);
 para('BORRADOR DE REVISIÓN - NO PRESENTAR COMO CVA OFICIAL AEI.',true);
 para('Fecha del CVA: '+c.date);
 heading('Parte A. DATOS PERSONALES');
 for(const [id,label] of CVA_FIELDS.slice(0,8))row([label,id==='web'?c.a[id]:shown(id)],[185,M-185]);
 heading('A.1. Situación profesional actual');
 for(const [id,label] of CVA_FIELDS.slice(8))row([label,shown(id)],[185,M-185]);
 heading('A.2. Situación profesional anterior');
 row(['Periodo','Puesto / Institución / País / Motivo interrupción'],[100,M-100]);for(const r of c.history)row(r,[100,M-100]);
 heading('A.3. Formación Académica');
 row(['Titulación','Centro / País','Año'],[200,M-252,52]);for(const r of c.education)row(r,[200,M-252,52]);
 heading('Parte B. RESUMEN DEL CV');for(const p of c.summary.split(/\n+/).filter(Boolean))para(p);
 heading('Parte C. LISTADO DE APORTACIONES MÁS RELEVANTES');
 for(const [id,title] of CVA_CONTRIBUTIONS){heading(title);for(const item of c.contributions[id])para(item);if(!c.contributions[id].length)para('No se incluyen aportaciones en este apartado.');}
 if(ops.length)finish();
 const bodies=pages.map((p,i)=>{const footer='Página '+(i+1)+' de '+pages.length;return p.join('')+'BT /F1 11 Tf 0 0 0 rg 1 0 0 1 '+L+' 42.52 Tm ('+encode(footer)+') Tj ET\n';});
 const o=['','<< /Type /Catalog /Pages 2 0 R >>','','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'],kids=[];
 for(const [i,body] of bodies.entries()){const id=5+i*2;kids.push(id+' 0 R');o[id]='<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+(id+1)+' 0 R >>';o[id+1]='<< /Length '+body.length+' >>\nstream\n'+body+'endstream';}
 o[2]='<< /Type /Pages /Kids ['+kids.join(' ')+'] /Count '+pages.length+' >>';
 let out='%PDF-1.4\n',offsets=[0];for(let i=1;i<o.length;i++){offsets.push(out.length);out+=i+' 0 obj\n'+o[i]+'\nendobj\n';}const start=out.length;out+='xref\n0 '+o.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+o.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n';
 if(out.length>CVA_MAX_BYTES)throw Error('El borrador excede 4 MB.');
 return out;
}
