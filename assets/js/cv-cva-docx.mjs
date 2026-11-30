// Fill a locally selected copy of the ORIGINAL AEI .docx. Preserve every package
// part except document.xml. Reject unexpected template structure instead of guessing.
import {zip} from './cv-builder-zip.mjs';
import {CVA_CONTRIBUTIONS} from './cv-cva.mjs';
const NS='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toLowerCase();
const children=(e,n)=>Array.from(e.children).filter(x=>x.namespaceURI===NS&&x.localName===n);
const all=(e,n)=>Array.from(e.getElementsByTagNameNS(NS,n));
const txt=e=>all(e,'t').map(n=>n.textContent).join('');
async function unzipLocal(file){
 if(file.size>8*1024*1024)throw Error('Plantilla demasiado grande.');
 const bytes=new Uint8Array(await file.arrayBuffer()),d=new DataView(bytes.buffer),u16=i=>d.getUint16(i,true),u32=i=>d.getUint32(i,true);
 let end=bytes.length-22;while(end>=Math.max(0,bytes.length-65557)&&(u32(end)!==0x06054b50||end+22+u16(end+20)!==bytes.length))end--;
 if(end<Math.max(0,bytes.length-65557)||u32(end)!==0x06054b50||u16(end+4)||u16(end+6))throw Error('DOCX no válido.');
 const count=u16(end+10);let pos=u32(end+16),total=0;const out=[],seen=new Set(),dec=new TextDecoder('utf-8',{fatal:true});
 if(count>300||u16(end+8)!==count||pos+u32(end+12)!==end)throw Error('DOCX no compatible.');
 for(let i=0;i<count;i++){
  if(pos+46>end||u32(pos)!==0x02014b50)throw Error('Índice ZIP inválido.');
  const flags=u16(pos+8),method=u16(pos+10),len=u32(pos+20),size=u32(pos+24),n=u16(pos+28),extra=u16(pos+30),comment=u16(pos+32),off=u32(pos+42);
  if(flags&1||![0,8].includes(method)||pos+46+n+extra+comment>end||off+30>bytes.length||u32(off)!==0x04034b50)throw Error('Plantilla comprimida no compatible.');
  const name=dec.decode(bytes.slice(pos+46,pos+46+n));if(!name||name.includes('\\')||name.startsWith('/')||name.split('/').includes('..')||seen.has(name)||/vbaProject|\/embeddings\//i.test(name))throw Error('Contenido DOCX no permitido.');
  seen.add(name);total+=size;if(size>16*1024*1024||total>32*1024*1024)throw Error('Plantilla demasiado grande.');
  const offset=off+30+u16(off+26)+u16(off+28);if(offset+len>pos)throw Error('Datos ZIP inválidos.');
  let contents=bytes.slice(offset,offset+len);
  if(method===8){if(typeof DecompressionStream==='undefined')throw Error('Este navegador no admite descomprimir DOCX.');const reader=new Blob([contents]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();let parts=[],length=0;try{for(;;){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>size)throw Error('Tamaño ZIP incorrecto.');parts.push(value);}}finally{await reader.cancel();}contents=new Uint8Array(length);let cursor=0;for(const p of parts){contents.set(p,cursor);cursor+=p.length;}}
  if(contents.length!==size)throw Error('Tamaño ZIP incorrecto.');
  out.push({name,bytes:contents});pos+=46+n+extra+comment;
 }
 if(pos!==end||!seen.has('[Content_Types].xml')||!seen.has('word/document.xml'))throw Error('No es una plantilla Word válida.');
 return out;
}
export function fillCVAXml(xml,c){
 if(c.missing.length)throw Error('Completa los campos obligatorios de la Parte A: '+c.missing.join(', '));
 const doc=new DOMParser().parseFromString(xml,'application/xml');
 if(doc.getElementsByTagName('parsererror').length||doc.documentElement.namespaceURI!==NS)throw Error('XML Word inválido.');
 const body=all(doc,'body')[0];if(!body||!norm(txt(body)).includes('curriculum vitae abreviado'))throw Error('Selecciona la plantilla CVA AEI 2026 original.');
 const mk=n=>doc.createElementNS(NS,'w:'+n);
 function write(p,value,props=null){for(const x of Array.from(p.children))if(x.localName!=='pPr')x.remove();const r=mk('r');if(props)r.append(props.cloneNode(true));const t=mk('t');t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');t.textContent=value;r.append(t);p.append(r);}
 function cell(tc,value){const p=children(tc,'p')[0]||tc.appendChild(mk('p')),rPr=all(p,'rPr')[0];write(p,value,rPr);for(const x of children(tc,'p').slice(1))x.remove();}
 function set(label,value){const key=norm(label),matches=all(body,'tc').filter(tc=>norm(txt(tc))===key);if(matches.length!==1)throw Error('No se localiza el campo de la plantilla: '+label);const tc=matches[0],cells=children(tc.parentNode,'tc'),idx=cells.indexOf(tc),next=cells[idx+1];if(!next||txt(next).trim())throw Error('Campo no vacío o estructura inesperada: '+label);cell(next,value);}
 for(const [label,value] of [
 ['Fecha del CVA',c.date],['Nombre',c.a.name],['Apellidos',c.a.surname],['Sexo',c.a.sex],['Fecha de nacimiento (dd/mm/aaaa)',c.a.birth],['DNI, NIE, Pasaporte',c.a.identity],['Dirección email',c.a.email],['URL Web',c.a.web],['Open Researcher and Contributor ID (ORCID)',c.a.orcid],
 ['Puesto',c.a.position],['Fecha inicio',c.a.start],['Organismo/ Institución',c.a.institution],['Departamento/ Centro',c.a.department],['País',c.a.country],['Teléfono',c.a.telephone],['Palabras clave',c.a.keywords]])set(label,value);
 function fillTable(label,records){
  const found=all(body,'tbl').filter(tbl=>{const r=children(tbl,'tr')[0];return r&&norm(txt(children(r,'tc')[0]))===norm(label);});
  if(found.length!==1)throw Error('No se encuentra la tabla: '+label);
  const tbl=found[0],rs=children(tbl,'tr');if(rs.length<2)throw Error('Tabla sin fila editable: '+label);
  const template=rs[1].cloneNode(true);for(const r of rs.slice(1))r.remove();
  for(const record of records){const r=template.cloneNode(true),cells=children(r,'tc');if(cells.length!==record.length)throw Error('Columnas inesperadas: '+label);cells.forEach((tc,i)=>cell(tc,record[i]));tbl.append(r);}
 }
 fillTable('Periodo',c.history);fillTable('Grado/Master/Tesis',c.education);
 function insertAfter(prefix,values){
  const found=children(body,'p').filter(p=>norm(txt(p)).startsWith(norm(prefix)));
  if(found.length!==1)throw Error('No se localiza apartado: '+prefix);
  let anchor=found[0];for(const value of values){const p=mk('p'),pr=mk('pPr'),spacing=mk('spacing');spacing.setAttributeNS(NS,'w:line','240');spacing.setAttributeNS(NS,'w:lineRule','auto');pr.append(spacing);p.append(pr);const rp=mk('rPr'),f=mk('rFonts'),sz=mk('sz');f.setAttributeNS(NS,'w:ascii','Arial');f.setAttributeNS(NS,'w:hAnsi','Arial');sz.setAttributeNS(NS,'w:val','22');rp.append(f,sz);write(p,value,rp);anchor.after(p);anchor=p;}
 }
 insertAfter('Parte B.',c.summary.split(/\n+/).filter(Boolean));
 for(const [id,title] of CVA_CONTRIBUTIONS)insertAfter(title.slice(0,4),c.contributions[id]);
 return new XMLSerializer().serializeToString(doc);
}
export async function fillCVATemplate(file,c){
 if(!file||!file.name.toLowerCase().endsWith('.docx'))throw Error('Selecciona la plantilla original .docx.');
 const entries=await unzipLocal(file),part=entries.find(x=>x.name==='word/document.xml');
 part.bytes=new TextEncoder().encode(fillCVAXml(new TextDecoder().decode(part.bytes),c));
 const archive=zip(entries);return new Blob([archive],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
