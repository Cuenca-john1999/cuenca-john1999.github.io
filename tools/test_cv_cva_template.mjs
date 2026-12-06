// Synthetic Word package exercising the same table/heading schema as the supplied CVA.
// This is NOT a round-trip test of the actual 2026 Word template.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {execFileSync} from 'node:child_process';
const base=process.env.PORTFOLIO_URL||'http://127.0.0.1:8765/';
const python=String.raw`import base64, io, zipfile, json
from xml.sax.saxutils import escape
labels=["Fecha del CVA","Nombre","Apellidos","Sexo","Fecha de nacimiento (dd/mm/aaaa)","DNI, NIE, Pasaporte","Dirección email","URL Web","Open Researcher and Contributor ID (ORCID)","Puesto","Fecha inicio","Organismo/ Institución","Departamento/ Centro","País","Teléfono","Palabras clave"]
p=lambda s:"<w:p><w:r><w:t>"+escape(s)+"</w:t></w:r></w:p>"
tc=lambda s:"<w:tc><w:tcPr/><w:p><w:r><w:t>"+escape(s)+"</w:t></w:r></w:p></w:tc>"
row=lambda cells:"<w:tr>"+"".join(map(tc,cells))+"</w:tr>"
table=lambda rows:"<w:tbl>"+"".join(map(row,rows))+"</w:tbl>"
xml='<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+p("CURRICULUM VITAE ABREVIADO (CVA)")+table([[l,""] for l in labels])+table([["Periodo","Puesto/Institución/País/Motivo interrupción"],["xxxx-xxxx",""],["yyyy-yyyy",""]])+table([["Grado/Master/Tesis","Universidad/País","Año"],["","",""]])+p("Parte B. RESUMEN DEL CV")+p("Parte C. LISTADO DE APORTACIONES MÁS RELEVANTES")+''.join(p("C."+str(i)+". Sección") for i in range(1,5))+'<w:sectPr/></w:body></w:document>'
buf=io.BytesIO()
with zipfile.ZipFile(buf,"w",compression=zipfile.ZIP_DEFLATED) as z:
 z.writestr("[Content_Types].xml","<Types/>")
 z.writestr("word/document.xml",xml)
 z.writestr("word/styles.xml","<styles>unchanged</styles>")
print(base64.b64encode(buf.getvalue()).decode())
`;
const bytes=Array.from(Buffer.from(execFileSync('python3',['-c',python],{encoding:'utf8'}).trim(),'base64'));
for(const [engine,launcher] of Object.entries({chromium,webkit})){
 const browser=await launcher.launch({headless:true});
 try{
  const page=await browser.newPage();await page.addInitScript(()=>{document.addEventListener('DOMContentLoaded',()=>{document.documentElement.dataset.cvBuilderPreview='true';},{once:true});});await page.goto(base+'cv-builder/?lang=es');
  const output=await page.evaluate(async bytes=>{
   const {fillCVATemplate,fillCVAXml}=await import('/assets/js/cv-cva-docx.mjs');
   const {buildCVA}=await import('/assets/js/cv-cva.mjs');
   const [data,cv]=await Promise.all(['/data/market/common-evidence.json','/data/market/cv.json'].map(async path=>(await fetch(path)).json()));
   const model={ids:['cd4-cd14','hacat'],route:'research'};
   const input={name:'Test',surname:'Synthetic',sex:'No indicado',birth:'01/01/2000',identity:'SYNTHETIC-ID',email:'synthetic@example.invalid',orcid:'0000-0000-0000-0000',position:'Test role',start:'01/01/2026',institution:'Test institution',department:'Test department',country:'España',telephone:'000000000',c3:'Proyecto sintético; comprobación de exportación.'};
   const c=buildCVA(data,cv,model,input);
   let incomplete=false,invalid=false;
   try{fillCVAXml('<invalid/>',buildCVA(data,cv,model));}catch(e){incomplete=/Completa los campos/.test(e.message);}
   try{fillCVAXml('<invalid/>',c);}catch(e){invalid=true;}
   const source=new File([new Uint8Array(bytes)],'synthetic-template.docx');
   const result=await fillCVATemplate(source,c);
   return {incomplete,invalid,bytes:Array.from(new Uint8Array(await result.arrayBuffer()))};
  },bytes);
  assert(output.incomplete&&output.invalid,engine+' rejects incomplete/invalid documents');
  const inspect=String.raw`import sys, io, zipfile, xml.etree.ElementTree as ET
with zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())) as z:
 assert z.testzip() is None
 assert z.read("word/styles.xml")==b"<styles>unchanged</styles>"
 root=ET.fromstring(z.read("word/document.xml"))
 ns={"w":"http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
 t=" ".join(n.text or "" for n in root.findall(".//w:t",ns))
 assert "synthetic@example.invalid" in t and "SYNTHETIC-ID" in t
 assert "PBMC" in t and "Proyecto sintético" in t
 assert "xxxx-xxxx" not in t and "yyyy-yyyy" not in t
 assert len(root.findall(".//w:tbl",ns))==3
`;
  execFileSync('python3',['-c',inspect],{input:Buffer.from(output.bytes)});
  console.log(engine+' CVA synthetic compressed DOCX round-trip passed');
  await page.close();
 }finally{await browser.close();}
}
