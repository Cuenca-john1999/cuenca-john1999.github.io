/* Deterministic two-page specialist CVs and five-page master CVs based on the reviewed Spanish collection. */
export function buildReviewedCVs(read){
 const W=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
 const B=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
 const codes={"–":150,"—":151,"’":146,"‘":145,"“":147,"”":148,"•":149,"…":133,"€":128};
 const specials={"–":556,"—":1000,"’":222,"‘":222,"“":333,"”":333,"•":350,"…":1000,"·":278,"ß":611,"µ":556,"°":400,"æ":889,"Æ":1000,"ø":611,"Ø":778,"×":584};
 const norm=s=>s.replace(/\u00a0|\u202f/g," ").replace(/−/g,"-");
 const glyph=(c,b)=>specials[c]??((b?B:W)[c.normalize("NFD").replace(/[\u0300-\u036f]/g,"").charCodeAt(0)-32]||750);
 const width=(s,z,b=false)=>Array.from(norm(s)).reduce((n,c)=>n+glyph(c,b),0)*z/1000;
 const esc=s=>Array.from(norm(s),c=>{const n=codes[c]??c.charCodeAt(0);if(n<32||n>255)throw Error("Unsupported CV glyph: "+c);return n>126?"\\"+n.toString(8).padStart(3,"0"):"\\()".includes(c)?"\\"+c:c;}).join("");
 const wrap=(s,z,max,b=false)=>{const a=[];let line="";for(const word of norm(s).split(/\s+/).filter(Boolean)){const t=line?line+" "+word:word;if(width(t,z,b)<=max-.7){line=t;continue;}if(line)a.push(line);if(width(word,z,b)>max-.7)throw Error("CV word too wide: "+word);line=word;}if(line)a.push(line);return a;};
 const L=46.8,R=548.5,M=R-L,PW=595.3,PH=841.89;
 const out={},stats=[];
 function layout(doc,lang,size,draw=false){
  const pages=[];let minY=Infinity,annotation=null;
  const qualification="Técnico Superior en Laboratorio Clínico y Biomédico | Técnico en Operaciones de Laboratorio";
  const mobility={en:"International mobility",de:"Deutschlandweite und internationale Mobilität"}[lang];
  const url="cuenca-john1999.github.io/"+(lang==="de"?"de/":"");
  for(let pi=0;pi<doc.pages.length;pi++){
   const ops=[];const text=(s,x,y,z,font=1,grey=0)=>{if(!s)return;const b=font===2;if(x<L-.5||x+width(s,z,b)>R+.5||y<28||y>820)throw Error(`Text outside reviewed CV: ${doc.key} ${pi+1} ${s}`);if(draw)ops.push(`BT /F${font} ${z.toFixed(2)} Tf ${grey} g 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${esc(s)}) Tj ET\n`);};
   const center=(s,y,z,font=1,grey=0)=>text(s,(PW-width(s,z,font===2))/2,y,z,font,grey);
   const rule=(x1,y,x2,w=.6)=>{if(draw)ops.push(`0 G ${w} w ${x1.toFixed(2)} ${y.toFixed(2)} m ${x2.toFixed(2)} ${y.toFixed(2)} l S\n`);};
   let y=783;
   if(pi===0){
    center("JHON M. CUENCA",773,28,2);
    let qz=10.5;while(width(qualification,qz,true)>M-2)qz-=.1;
    center(qualification,749,qz,2);
    let subY=734;for(const line of wrap(doc.subtitle,10.5,M)){center(line,subY,10.5);subY-=14.5;}
    center(mobility,subY,10.5);subY-=15;
    center(url,subY,10.5);
    const uw=width(url,10.5);rule((PW-uw)/2,subY-1.6,(PW+uw)/2,.4);
    if(draw)annotation={x1:(PW-uw)/2,y1:subY-3,x2:(PW+uw)/2,y2:subY+11,uri:"https://"+url};
    y=subY-24;
   }
   for(const [kind,s] of doc.pages[pi]){
    if(kind==="h"){
     const hz=Math.min(12.5,size+2);const ls=wrap(s,hz,M,true);
     for(const line of ls){if(draw)center(line,y,hz,2);y-=hz+2.4;}
     if(draw)rule(L,y+7,R,0.9);y-=4.5;
    }else if(kind==="s"){
     for(const line of wrap(s,size+.25,M,true)){if(draw)text(line,L,y,size+.25,2);y-=size*1.27;}y-=2.2;
    }else{
     const isBullet=kind==="b",font=kind==="n"?3:1,z=kind==="n"?size-.25:size;
     const x=L+(isBullet?13:0),ls=wrap(s,z,R-x);
     if(draw&&isBullet)text("•",L+3,y,z,1);
     for(const line of ls){if(draw)text(line,x,y,z,font);y-=size*1.25;}
     y-=kind==="n"?3.2:isBullet?2.5:3.2;
    }
   }
   minY=Math.min(minY,y);
   if(draw){
    rule(L,43,R,.4);center(`${pi+1} / ${doc.pages.length}`,30,8.5,1,.35);
    pages.push(ops.join(""));
   }
  }
  return {pages,minY,annotation};
 }
 function pdf(pages,annotation,title){
  let o=["","<< /Type /Catalog /Pages 2 0 R >>","","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>"];
  const kids=[],annId=6+pages.length*2,infoId=annId+1;
  for(const [i,body] of pages.entries()){const id=6+2*i;kids.push(id+" 0 R");o[id]=`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${id+1} 0 R${i===0?" /Annots ["+annId+" 0 R]":""} >>`;o[id+1]=`<< /Length ${body.length} >>\nstream\n${body}endstream`;}
  o[2]=`<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${pages.length} >>`;
  const {x1,y1,x2,y2,uri}=annotation;
  o[annId]=`<< /Type /Annot /Subtype /Link /Rect [${x1.toFixed(2)} ${y1.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}] /Border [0 0 0] /A << /S /URI /URI (${esc(uri)}) >> >>`;
  o[infoId]=`<< /Author (Jhon M. Cuenca) /Title (${esc("Jhon M. Cuenca | "+title)}) >>`;
  let result="%PDF-1.4\n",offsets=[0];for(let i=1;i<o.length;i++){offsets.push(result.length);result+=`${i} 0 obj\n${o[i]}\nendobj\n`;}
  const start=result.length;
  result+=`xref\n0 ${o.length}\n0000000000 65535 f \n${offsets.slice(1).map(x=>String(x).padStart(10,"0")+" 00000 n \n").join("")}trailer\n<< /Size ${o.length} /Root 1 0 R /Info ${infoId} 0 R >>\nstartxref\n${start}\n%%EOF\n`;
  if(/[^\x00-\x7f]/.test(result))throw Error("Reviewed PDF must be ASCII");
  for(let i=1;i<offsets.length;i++)if(!result.startsWith(`${i} 0 obj\n`,offsets[i]))throw Error("Invalid PDF xref");
  return result;
 }
 for(const lang of ["en","de"]){
  const data=JSON.parse(read(`data/market/reviewed-cv-content-${lang}.json`));
  if(data.language!==lang||data.documents.length!==10)throw Error("Incomplete reviewed CV collection: "+lang);
  for(const doc of data.documents){
   if(doc.pages.length!==(doc.key==="Master"?5:2))throw Error("Unexpected reviewed CV page count");
   let size=10.5;while(size>=9.3&&layout(doc,lang,size).minY<54)size=Math.round((size-.1)*10)/10;
   if(size<9.3)throw Error("Reviewed CV would be too dense: "+lang+" "+doc.key+" "+layout(doc,lang,size).minY);
   const r=layout(doc,lang,size,true);
   const file=`assets/documents/reviewed/${lang}/Jhon-M-Cuenca_CV_${doc.key}_${lang.toUpperCase()}.pdf`;
   out[file]=pdf(r.pages,r.annotation,doc.name);
   stats.push({file,size,lowestY:Math.round(r.minY),pages:r.pages.length,bytes:out[file].length});
  }
 }
 return {files:out,stats};
}
