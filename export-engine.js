/* JW Study 5.0 — niezależny silnik eksportu dokumentów.
 * Nie korzysta z mechanizmu eksportu .jwlibrary (startExport/applyChangesToDb/
 * chooseSaveOrShare). Jedyne wspólne wejście to rekord notatki przekazany przez
 * istniejące menu aplikacji.
 */
(function(global){
  "use strict";

  const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  const PDF_MIME = "application/pdf";

  function plain(s){
    /* Parsowanie bezwładne jak w blocks(): treść notatki nigdy nie trafia
       do żywego dokumentu przez innerHTML. */
    const doc=new DOMParser().parseFromString("<div>"+String(s||"")+"</div>","text/html");
    const box=doc.body && doc.body.firstElementChild;
    return ((box && box.textContent)||"").replace(/\u00a0/g," ");
  }
  function xml(s){ return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;"); }
  function filename(n,ext){
    const raw=(typeof global.exportFileName==="function" ? global.exportFileName(n) : (n&&n.t)||"notatka");
    return (raw||"notatka").replace(/\.[a-z0-9]{2,5}$/i,"") + ext;
  }
  function model(n){
    if(!n) throw new Error("Brak notatki do eksportu");
    const title=n.t || (typeof global.refLabel==="function" ? global.refLabel(n) : "") || "Notatka";
    const meta=typeof global.exportMetaLine==="function" ? global.exportMetaLine(n) : "";
    const html=n.h || "<p>"+xml(n.c||"").replace(/\r?\n/g,"<br>")+"</p>";
    return {note:n,title,meta,html};
  }
  function runsFrom(node,style){
    const out=[]; style=style||{};
    node.childNodes.forEach(ch=>{
      if(ch.nodeType===3){ if(ch.nodeValue) out.push({text:ch.nodeValue,bold:!!style.bold,italic:!!style.italic}); return; }
      if(ch.nodeType!==1) return;
      const tag=ch.tagName.toLowerCase();
      if(tag==="br"){ out.push({text:"\n",bold:!!style.bold,italic:!!style.italic}); return; }
      const next={bold:style.bold||/^(b|strong)$/.test(tag),italic:style.italic||/^(i|em)$/.test(tag)};
      out.push(...runsFrom(ch,next));
    });
    return out;
  }
  function blocks(html){
    const doc=new DOMParser().parseFromString("<div>"+html+"</div>","text/html");
    const root=doc.body.firstElementChild, out=[];
    if(!root) return out;
    const visit=(el,listDepth=0,listType="")=>{
      Array.from(el.childNodes).forEach(ch=>{
        if(ch.nodeType!==1) return;
        const tag=ch.tagName.toLowerCase();
        if(/^h[1-6]$/.test(tag)||/^(p|div|blockquote|pre)$/.test(tag)){
          const r=runsFrom(ch), isHead=/^h[1-6]$/.test(tag); if(r.length) out.push({runs:r,heading:isHead,level:isHead?Number(tag[1]):0,quote:tag==="blockquote"});
          Array.from(ch.querySelectorAll("img")).forEach(img=>out.push({image:img.getAttribute("src")||""}));
          return;
        }
        if(tag==="ul"||tag==="ol"){
          let idx=0; Array.from(ch.children).forEach(li=>{
            if(li.tagName.toLowerCase()!=="li") return;
            idx++; const r=runsFrom(li); if(r.length) out.push({runs:[{text:(tag==="ol"?idx+". ":"• "),bold:false,italic:false},...r],list:true});
          }); return;
        }
        if(tag==="img") { out.push({image:ch.getAttribute("src")||""}); return; }
        if(tag==="br") { out.push({runs:[{text:"",bold:false,italic:false}]}); return; }
        visit(ch,listDepth,listType);
      });
    };
    visit(root);
    if(!out.length){ const t=plain(html); if(t) out.push({runs:[{text:t,bold:false,italic:false}]}); }
    return out;
  }
  function dataImage(src){
    const m=/^data:(image\/(png|jpeg|jpg|gif));base64,([A-Za-z0-9+/=]+)$/i.exec(src||"");
    if(!m) return null;
    const bin=atob(m[3]), bytes=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
    return {mime:m[1].toLowerCase().replace("jpg","jpeg"),ext:m[2].toLowerCase()==="jpg"?"jpeg":m[2].toLowerCase(),bytes};
  }
  function docxParagraph(block){
    if(block.image) return "";
    let runs="";
    block.runs.forEach(r=>{
      const parts=String(r.text||"").split("\n");
      parts.forEach((part,i)=>{
        if(i) runs += "<w:br/>";
        if(!part) return;
        const pr=(r.bold||r.italic)?"<w:rPr>"+(r.bold?"<w:b/>":"")+(r.italic?"<w:i/>":"")+"</w:rPr>":"";
        runs += "<w:r>"+pr+"<w:t xml:space=\"preserve\">"+xml(part)+"</w:t></w:r>";
      });
    });
    const pp=block.heading?"<w:pPr><w:spacing w:after=\"120\"/><w:outlineLvl w:val=\""+Math.max(0,block.level-1)+"\"/></w:pPr>":(block.quote?"<w:pPr><w:ind w:left=\"480\"/><w:spacing w:after=\"120\"/></w:pPr>":"");
    return "<w:p>"+pp+runs+"</w:p>";
  }
  async function buildDocx(m){
    if(typeof global.getZipLib!=="function") throw new Error("Brak biblioteki JSZip");
    const Z=await global.getZipLib(), zip=new Z(), bs=blocks(m.html), rels=[], media=[];
    let body="<w:p><w:pPr><w:spacing w:after=\"180\"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val=\"32\"/></w:rPr><w:t xml:space=\"preserve\">"+xml(m.title)+"</w:t></w:r></w:p>";
    if(m.meta) body += "<w:p><w:r><w:rPr><w:color w:val=\"64748B\"/><w:sz w:val=\"20\"/></w:rPr><w:t>"+xml(m.meta)+"</w:t></w:r></w:p>";
    bs.forEach(b=>{
      if(b.image){ const img=dataImage(b.image); if(img){ const id="rId"+(rels.length+1), name="image"+media.length+"."+img.ext; media.push({name,bytes:img.bytes}); rels.push({id,target:"media/"+name}); body += "<w:p><w:r><w:drawing><wp:inline xmlns:wp=\"http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing\" xmlns:a=\"http://schemas.openxmlformats.org/drawingml/2006/main\" xmlns:pic=\"http://schemas.openxmlformats.org/drawingml/2006/picture\"><wp:extent cx=\"5200000\" cy=\"3000000\"/><wp:docPr id=\""+(media.length+1)+"\" name=\""+name+"\"/><a:graphic><a:graphicData uri=\"http://schemas.openxmlformats.org/drawingml/2006/picture\"><pic:pic><pic:nvPicPr><pic:cNvPr id=\"0\" name=\""+name+"\"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed=\""+id+"\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x=\"0\" y=\"0\"/><a:ext cx=\"5200000\" cy=\"3000000\"/></a:xfrm><a:prstGeom prst=\"rect\"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>"; } }
      else body += docxParagraph(b);
    });
    const documentXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>';
    const ct=['<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'];
    media.forEach(x=>ct.push('<Default Extension="'+x.name.split('.').pop()+'" ContentType="image/'+(x.name.endsWith('.jpeg')?'jpeg':x.name.split('.').pop())+'"/>'));
    ct.push('<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
    zip.file('[Content_Types].xml',ct.join(''));
    zip.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    zip.file('word/document.xml',documentXml);
    if(rels.length) zip.file('word/_rels/document.xml.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rels.map(r=>'<Relationship Id="'+r.id+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="'+r.target+'"/>').join('')+'</Relationships>');
    media.forEach(x=>zip.file('word/media/'+x.name,x.bytes));
    return zip.generateAsync({type:'blob',mimeType:DOCX_MIME});
  }
  function pdfEscape(s){ return String(s||"").replace(/\\/g,"\\\\").replace(/\(/g,"\\(").replace(/\)/g,"\\)"); }
  async function buildPdf(m){
    if(typeof global.loadHtml2Pdf!=="function") throw new Error("Brak generatora PDF");
    const h2p=await global.loadHtml2Pdf();
    /* html2pdf.bundle zawiera jsPDF, ale nie wystawia go jako osobnego globalu.
       Pobieramy pusty obiekt PDF z jego Worker API i zapisujemy wyłącznie tekst
       wektorowy przez jsPDF — bez html2canvas i bez obrazu całej notatki. */
    const worker=h2p().set({jsPDF:{unit:'mm',format:'a4',putOnlyUsedFonts:true}});
    /* Omijamy etap html2canvas: Worker wymaga jedynie płótna inicjalizującego,
       na którym jsPDF utworzy pierwszą stronę. Cała właściwa treść jest potem
       dodawana jako wektorowe wywołania text()/addImage(). */
    const blank=document.createElement("canvas"); blank.width=1; blank.height=1;
    const blankCtx=blank.getContext&&blank.getContext("2d");
    if(blankCtx){ blankCtx.fillStyle="#fff"; blankCtx.fillRect(0,0,1,1); }
    worker.prop.canvas=blank;
    const doc=await worker.toPdf().get('pdf');
    if(!doc || typeof doc.text!=="function") throw new Error("Nie udało się utworzyć dokumentu PDF");
    const width=doc.internal.pageSize.getWidth(), height=doc.internal.pageSize.getHeight(), margin=18, max=width-margin*2;
    let y=margin;
    const add=(text,size,bold,italic,color,after)=>{
      doc.setFont('helvetica',italic?'italic':(bold?'bold':'normal')); doc.setFontSize(size); if(color) doc.setTextColor(...color); else doc.setTextColor(30,41,59);
      const lines=doc.splitTextToSize(String(text||''),max); const step=size*0.42+2.2;
      lines.forEach(line=>{if(y>height-margin){doc.addPage();y=margin;} doc.text(line,margin,y); y+=step;}); y+=after||0;
    };
    add(m.title,18,true,false,[30,91,70],4); if(m.meta) add(m.meta,9,false,false,[100,116,139],5);
    blocks(m.html).forEach(b=>{
      if(b.image){
        const img=dataImage(b.image);
        if(img){ if(y+70>height-margin){doc.addPage();y=margin;} try{doc.addImage("data:"+img.mime+";base64,"+b.image.split(",")[1],img.ext.toUpperCase(),margin,y,Math.min(max,120),60);y+=66;}catch(_){}}
        return;
      }
      const text=b.runs.map(r=>r.text).join(''); add(text,b.heading?13:10.5,b.runs.some(r=>r.bold),b.runs.some(r=>r.italic),b.heading?[30,91,70]:[30,41,59],b.heading?3:2);
    });
    return doc.output('blob');
  }
  function printHtmlDocument(html){
    return new Promise(resolve=>{
      const ifr=document.createElement("iframe");
      ifr.style.cssText="position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0.01;pointer-events:none";
      document.body.appendChild(ifr);
      let done=false;
      const finish=()=>{ if(done) return; done=true; try{ifr.contentWindow.focus();ifr.contentWindow.print();}catch(_){} setTimeout(()=>ifr.remove(),5000); resolve(true); };
      ifr.onload=()=>setTimeout(finish,350);
      ifr.srcdoc=html;
      setTimeout(finish,2500);
    });
  }
  async function exportOne(format,n){
    const m=model(n), isWord=format==='word', blob=isWord?await buildDocx(m):await buildPdf(m), ext=isWord?'.docx':'.pdf', name=filename(n,ext);
    if(typeof global.saveFile!=="function") throw new Error("Brak funkcji zapisu pliku");
    return global.saveFile(blob,name,isWord?'Notatka (Word)':'Notatka (PDF)');
  }
  async function exportMany(format,list,heading,name,title){
    const items=(Array.isArray(list)?list:[]).filter(Boolean);
    if(!items.length) throw new Error("Brak notatek do eksportu");
    const html=items.map((n,i)=>'<h2>'+xml((i+1)+'. '+(n.t||'Notatka'))+'</h2><p><em>'+xml(typeof global.exportMetaLine==='function'?global.exportMetaLine(n):'')+'</em></p>'+(n.h||'<p>'+xml(n.c||'')+'</p>')).join('');
    const m={title:heading||'Notatki',meta:'',html};
    if(format==='pdf' && /[\u0100-\u017F]/.test(heading+html) && typeof global.notesExportHtml==='function'){
      return printHtmlDocument(global.notesExportHtml(items,heading||'Notatki'));
    }
    const blob=format==='word'?await buildDocx(m):await buildPdf(m), ext=format==='word'?'.docx':'.pdf';
    if(typeof global.saveFile!=="function") throw new Error("Brak funkcji zapisu pliku");
    return global.saveFile(blob,(name||'notatki').replace(/\.(docx|doc|pdf)$/i,'')+ext,title||(format==='word'?'Notatki (Word)':'Notatki (PDF)'));
  }
  global.DocumentExportEngine={buildModel:model,buildDocx,buildPdf,exportOne,exportMany,DOCX_MIME,PDF_MIME};
})(window);
