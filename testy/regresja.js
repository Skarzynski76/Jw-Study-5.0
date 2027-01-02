'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]?path.dirname(process.argv[2]):path.join(__dirname,'..'));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
  /* v866: import/eksport/kopia mieszkaja w modul-plikow.js — testy funkcji
     czytaja rdzen i modul razem, jak wczesniej jeden plik. */
  +'\n'+(fs.existsSync(path.join(root,'modul-plikow.js'))?fs.readFileSync(path.join(root,'modul-plikow.js'),'utf8'):'')
  /* v867: mapy/wersje/roznice mieszkaja w modul-map.js — jak wyzej. */
  +'\n'+(fs.existsSync(path.join(root,'modul-map.js'))?fs.readFileSync(path.join(root,'modul-map.js'),'utf8'):'')
  /* v869: synchronizacja plikowa i Google Drive mieszkaja w modul-sync.js. */
  +'\n'+(fs.existsSync(path.join(root,'modul-sync.js'))?fs.readFileSync(path.join(root,'modul-sync.js'),'utf8'):'')
  /* v870: plany czytania i przypomnienia mieszkaja w modul-planow.js. */
  +'\n'+(fs.existsSync(path.join(root,'modul-planow.js'))?fs.readFileSync(path.join(root,'modul-planow.js'),'utf8'):'')
  /* v871: cele/nawyki i statystyki Centrum mieszkaja w modul-centrum.js. */
  +'\n'+(fs.existsSync(path.join(root,'modul-centrum.js'))?fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8'):'')
  /* v873: style sekcji mieszkaja w style-<sekcja>.css — testy regul CSS
     czytaja rdzen i pliki sekcji razem, jak wczesniej jeden plik. */
  /* v874: narzedzia obrazow i kolorowanie mieszkaja w modul-obrazow.js,
     style narzedzi w style-obrazy.css — jak wyzej. */
  +'\n'+(fs.existsSync(path.join(root,'modul-obrazow.js'))?fs.readFileSync(path.join(root,'modul-obrazow.js'),'utf8'):'')
  +'\n'+['centrum','plany','sync','pliki','mapy','obrazy'].map(n=>fs.existsSync(path.join(root,'style-'+n+'.css'))?fs.readFileSync(path.join(root,'style-'+n+'.css'),'utf8'):'').join('\n');
const tests=[];function test(name,fn){tests.push({name,fn});}
let generatedWordFixture=null;
function fn(name){
  /* v866: zaczepy w rdzeniu maja te same nazwy co funkcje modulu —
     bierzemy ostatnia definicje, czyli wlasciwa funkcje modulu. */
  const wszystkie=[...html.matchAll(new RegExp('^(?:async )?function '+name+'\\(','gm'))];
  const m=wszystkie[wszystkie.length-1];assert(m,'Brak funkcji '+name);
  const lines=html.slice(m.index).split('\n');let code='';
  for(const line of lines){code+=line+'\n';try{new vm.Script(code);return code;}catch{}}
  throw Error('Nie można odczytać funkcji '+name);
}
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dom=require('./dom-testowy')(path.join(root,'lib/smart-import/mammoth.browser.min.js'));
const base={...dom,console,setTimeout,clearTimeout,AbortController,Uint8Array,ArrayBuffer,URL,Date,crypto:require('node:crypto').webcrypto,
 esc:escape,appleEsc:escape,tekstDoPorownania:s=>String(s||'').trim().toLowerCase(),smartTypy:new WeakMap(),smartOcrZasoby:()=>({workerPath:"blob:https://example.test/ocr",langs:[{code:"pol",data:new Uint8Array([1])}]}),smartAbortController:null,smartOcrWorker:null,_stanImportu:null,
 SMART_MAX_STRON_MOBILE:120,SMART_MAX_STRON_DESKTOP:400,MAX_WPISOW_ZIP:5000,
 importNaUrzadzeniuMobilnym:()=>false,ustawPostepImportu(){},oddechImportu:async()=>{},
 location:{href:'https://example.test/jw/index.html'},pokazBrakPamieci(){},reportSaveError(){},idb:null,
 WYTNIJ_Z_ZAWARTOSCIA:['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','FORM','META','LINK','BASE','TEMPLATE','NOSCRIPT','APPLET'],
};
const allFns=['sanitize','bezpiecznyKolor','htmlToPlain','bladBrakuPamieci','idbWrite','idbPut','idbDelKey','idbBulk','saveNote','idbZapiszImportZewnetrzny','szkicOdzyskaj','szkicKlucz','smartFormatujLinieTekstu','matchBookPart',
 'smartSprawdzTyp','smartCzekaj','smartMaTresc','smartTaSamaNotatka','smartHtmlZTekstu','smartPodzielNaglowki','smartNazwaBezRozszerzenia','smartTyp','smartTekstPdf','smartCzytajPdf','smartCzytajDocx','smartCzytajSkanPdf','smartWorkerOcr','smartRozpoznajObraz','smartZakonczOcr','sprawdzAnulowanieImportu','ludzkiRozmiar'];
function context(extra={}){const c=vm.createContext({...base,...extra});vm.runInContext('class ImportAnulowany extends Error {constructor(){super("Anulowano");this.name="ImportAnulowany";}}\n'+allFns.map(fn).join('\n'),c);return c;}
function fakeDb({abort=false}={}){
  let tx;
  const db={transaction(){tx={objectStore(){return {put(){return {};},delete(){return {};}};},abort(){queueMicrotask(()=>tx.onabort?.());}};return tx;}};
  return {db,get tx(){return tx;}};
}
function pdfBytes(texts){
  const objects=[];objects.push('<< /Type /Catalog /Pages 2 0 R >>');
  objects.push('<< /Type /Pages /Kids ['+texts.map((_,i)=>(3+i*2)+' 0 R').join(' ')+'] /Count '+texts.length+' >>');
  const font=3+texts.length*2;
  for(let i=0;i<texts.length;i++){
    const stream='BT /F1 14 Tf 40 700 Td ('+texts[i]+') Tj ET';
    objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 '+font+' 0 R >> >> /Contents '+(4+i*2)+' 0 R >>');
    objects.push('<< /Length '+Buffer.byteLength(stream)+' >>\nstream\n'+stream+'\nendstream');
  }
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  let out='%PDF-1.4\n',offsets=[0];for(let i=0;i<objects.length;i++){offsets.push(Buffer.byteLength(out));out+=(i+1)+' 0 obj\n'+objects[i]+'\nendobj\n';}
  const start=Buffer.byteLength(out);out+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('');
  out+='trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF';return Buffer.from(out);
}
const file=(name,bytes)=>({name,size:bytes.length,arrayBuffer:async()=>Uint8Array.from(bytes).buffer});

test('Składnia wszystkich skryptów i zgodność wersji',()=>{
 let count=0;for(const m of html.matchAll(/^<script(?:\s[^>]*)?>\s*\n([\s\S]*?)<\/script>/gm)){new vm.Script(m[1]);count++;}assert(count>=50,'Liczba blokow script: '+count);
 for(const name of ['sw.js','search-worker.js'])new vm.Script(fs.readFileSync(path.join(root,name),'utf8'));
 new vm.Script(fs.readFileSync(path.join(root,'export-engine.js'),'utf8'));
 new vm.Script(fs.readFileSync(path.join(root,'modul-map.js'),'utf8'));
 new vm.Script(fs.readFileSync(path.join(root,'modul-sync.js'),'utf8'));
 new vm.Script(fs.readFileSync(path.join(root,'modul-planow.js'),'utf8'));
 new vm.Script(fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8'));
 for(const m of fs.readFileSync(path.join(root,'onenote.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g))if(!m[1].includes('src='))new vm.Script(m[2]);
 const wersja=fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim();
 const build=/v(\d+)/.exec(wersja)?.[1];
 assert(build && new RegExp("APP_BUILD\\s*=\\s*[\\\"']v"+build+"[\\\"']").test(html),'Wersja aplikacji i WERSJA muszą wskazywać ten sam build');
});
test('Brak bazy nie daje sukcesu zapisu ani importu',async()=>{
 const c=context();assert.equal(await c.saveNote({g:'n'}),false);await assert.rejects(c.idbPut('notes',{}));await assert.rejects(c.idbZapiszImportZewnetrzny([],[],0,0));
});
test('Zapis czeka na commit; abort po operacji kończy się błędem',async()=>{
 for(const action of ['put','delete','bulk']){
  const db=fakeDb(),c=context({idb:db.db});let state='pending';
  const promise=(action==='put'?c.idbPut('notes',{g:'n'}):action==='delete'?c.idbDelKey('notes','n'):c.idbBulk('notes',[{g:'n'}])).then(()=>state='ok',()=>state='error');
  await Promise.resolve();assert.equal(state,'pending');db.tx.onabort();await promise;assert.equal(state,'error');
 }
 const db=fakeDb(),c=context({idb:db.db});let saved=false;const p=c.idbPut('notes',{}).then(()=>saved=true);await Promise.resolve();assert.equal(saved,false);db.tx.oncomplete();await p;assert.equal(saved,true);
});
test('Szkic z nowym formatowaniem lub ilustracją jest proponowany do odzyskania',async()=>{
 for(const changed of ['<div><b>Tekst</b></div>','<div>Tekst<img src="data:image/png;base64,AA=="></div>']){
  let asked=0,removed=0;const c=context({idb:true,idbGet:async()=>({g:'n',t:'T',h:changed,ts:'2026-09-12T10:00:00Z'}),askConfirm:async()=>{asked++;return true;},szkicUsun(){removed++;},ustawStanZapisu(){},toastOk(){}});
  const title={},body={},card={isConnected:true,classList:{contains:()=>true},querySelector:q=>q==='.ntitle'?title:body};
  assert.equal(await c.szkicOdzyskaj(card,{g:'n',t:'T',h:'<div>Tekst</div>',mo:'2026-09-11T10:00:00Z'}),true);assert.equal(asked,1);assert.equal(removed,0);assert(body.innerHTML);
 }
});
test('Niezmieniony szkic jest usuwany bez pytania',async()=>{
 let removed=0;const c=context({idb:true,idbGet:async()=>({g:'n',t:'T',h:'<div>Tekst</div>',ts:'2026-09-12T10:00:00Z'}),szkicUsun(){removed++;},askConfirm(){throw Error('Niepotrzebne pytanie');}});
 assert.equal(await c.szkicOdzyskaj({}, {g:'n',t:'T',h:'<div>Tekst</div>',mo:'2026-09-11T10:00:00Z'}),false);assert.equal(removed,1);
});
test('Łączenie fragmentów słów i pusty znacznik końca linii PDF',()=>{
 const c=context(),item=(str,x,width=10)=>({str,transform:[1,0,0,1,x,100],width,height:10});
 assert.equal(c.smartTekstPdf([item('Je',0),item('howa',10),{str:'',hasEOL:true},item('Tekst',0)]),'Jehowa\nTekst');
 assert.equal(c.smartTekstPdf([item('Dwa',0),item('slowa',16)]),'Dwa slowa');
});
test('Rzeczywisty PDF: krótki tekst bez OCR oraz podział stron',async()=>{
 const pdfjs=require(path.join(root,'lib/smart-import/pdf.min.js'));
 pdfjs.GlobalWorkerOptions.workerSrc=path.join(root,'lib/smart-import/pdf.worker.min.js');
 const c=context({smartPdfLib:async()=>pdfjs});
 c.smartCzytajSkanPdf=()=>{throw Error('Nie wolno uruchamiać OCR dla poprawnego tekstu');};
 const f=file('krotki.pdf',pdfBytes(['Psalm 23','Druga strona']));
 const one=await c.smartCzytajPdf(f,'file',true);assert.equal(one.length,1);assert(one[0].html.includes('Psalm 23'));assert(one[0].html.includes('Druga strona'));
 const parts=await c.smartCzytajPdf(f,'parts',true);assert.equal(parts.length,2);assert.equal(parts[1].page,2);
 await assert.rejects(c.smartCzytajPdf(file('zly.pdf',Buffer.from('not a pdf')),'file',false));
});
test('PDF zwalnia dokument po limicie stron i błędzie odczytu',async()=>{
 for(const mode of ['limit','page']){
  let destroyed=0,cleaned=0;
  const page={getTextContent:async()=>{throw Error('błąd strony');},cleanup(){cleaned++;}};
  const c=context({smartPdfLib:async()=>({getDocument:()=>({promise:Promise.resolve({numPages:mode==='limit'?401:1,getPage:async()=>page}),destroy:async()=>{destroyed++;}})})});
  await assert.rejects(c.smartCzytajPdf(file('x.pdf',Buffer.from('x')),'file',true));assert.equal(destroyed,1);assert.equal(cleaned,mode==='page'?1:0);
 }
});
test('Skan: zachowany obraz przy awarii OCR; brak pustych notatek',async()=>{
 let released=false;const canvas={width:100,height:100,getContext:()=>({}),toDataURL:()=> 'data:image/jpeg;base64,AA=='};
 const c=context({document:{createElement:()=>canvas}});c.smartRozpoznajObraz=async()=>{throw Error('Brak OCR');};
 const page={getViewport:()=>({width:100,height:100}),render:()=>({promise:Promise.resolve(),cancel(){released=true;}})};
 const r=await c.smartCzytajSkanPdf(page,true,true);assert(r.html.includes('<img'));assert(r.warning.includes('OCR'));assert.equal(canvas.width,1);assert(released);
 await assert.rejects(c.smartCzytajSkanPdf(page,false,false),/Włącz OCR/);
});
test('Anulowanie kończy oczekiwanie nawet gdy biblioteka nie odpowiada',async()=>{
 const controller=new AbortController(),c=context({smartAbortController:controller});
 const p=c.smartCzekaj(new Promise(()=>{}));controller.abort();await assert.rejects(p,{name:'ImportAnulowany'});
 const fresh=context();assert.equal(await fresh.smartCzekaj(Promise.resolve(7)),7);await assert.rejects(fresh.smartCzekaj(new Promise(()=>{}),5),/zbyt długo/);
});
test('OCR używa lokalnego workera zgodnego z CSP',async()=>{
 let options;const c=context({smartWczytajSkrypt:async()=>{},Tesseract:{createWorker:async(lang,oem,opt)=>{assert.equal(lang[0].code,'pol');assert(lang[0].data.length>0);options=opt;return {terminate:async()=>{}};}}});
 await c.smartWorkerOcr();assert.equal(options.workerBlobURL,false);assert.equal(new URL(options.workerPath).origin,'https://example.test');await c.smartZakonczOcr();assert.equal(options.cacheMethod,"none");assert(html.includes("worker-src 'self' blob:;"));
});
test('Spóźniony worker po anulowaniu jest zamykany',async()=>{
 let resolve,terminated=0;const controller=new AbortController(),c=context({smartAbortController:controller,smartWczytajSkrypt:async()=>{},Tesseract:{createWorker:()=>new Promise(r=>resolve=r)}});
 const p=c.smartWorkerOcr();await Promise.resolve();controller.abort();await assert.rejects(p,{name:'ImportAnulowany'});resolve({terminate:async()=>terminated++});await Promise.resolve();assert.equal(terminated,1);
});
test('Word: nagłówki bez akapitów i sekcje z ilustracją nie znikają',()=>{
 const c=context(),parts=c.smartPodzielNaglowki('<h2>Sam nagłówek</h2><h3>Obraz</h3><div><img src="data:image/png;base64,AA=="></div><h3>Koniec</h3>','Dokument');
 assert.equal(parts.length,3);assert(parts[0].html.includes('Sam nagłówek'));assert(/<img/i.test(parts[1].html));assert(parts[2].html.includes('Koniec'));
});
test('Duplikaty uwzględniają obrazy, formatowanie i kosz',()=>{
 const c=context(),n={t:'A',h:'<div>Tekst<img src="data:image/png;base64,AA=="></div>'};
 assert(c.smartTaSamaNotatka(n,{...n}));assert(!c.smartTaSamaNotatka(n,{...n,h:n.h.replace('AA==','BB==')}));assert(!c.smartTaSamaNotatka({...n,del:true},n));
 assert(!c.smartTaSamaNotatka({t:'T',h:'<div>Tekst</div>'},{t:'T',h:'<div><b>Tekst</b></div>'}));
});
test('Rzeczywisty DOCX: polski tekst, nagłówki, tabela, obraz, konwersja i podział',async()=>{
 const JSZip=require(path.join(root,'lib/jszip.min.js')),zip=new JSZip();
 zip.file('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
 zip.file('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
 zip.file('word/styles.xml','<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/></w:style><w:style w:type="paragraph" w:styleId="Heading4"><w:name w:val="heading 4"/></w:style></w:styles>');
 zip.file('word/_rels/document.xml.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="img1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image.png"/></Relationships>');
 zip.file('word/media/image.png','iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a3ioAAAAASUVORK5CYII=',{base64:true});
 zip.file('word/document.xml',`<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Studium</w:t></w:r></w:p><w:p><w:r><w:rPr><w:b/></w:rPr><w:t>Zażółć gęślą jaźń</w:t></w:r></w:p><w:tbl><w:tr><w:tc><w:p><w:r><w:t>Komórka tabeli</w:t></w:r></w:p></w:tc></w:tr></w:tbl><w:p><w:pPr><w:pStyle w:val="Heading4"/></w:pPr><w:r><w:t>Ilustracja</w:t></w:r></w:p><w:p><w:r><w:drawing><wp:inline><wp:docPr id="1" name="Obraz"/><a:graphic><a:graphicData><pic:pic><pic:blipFill><a:blip r:embed="img1"/></pic:blipFill></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p></w:body></w:document>`);
 const bytes=await zip.generateAsync({type:'nodebuffer'}),f=file('studium.docx',bytes);
 const fixtureDir=fs.mkdtempSync(path.join(os.tmpdir(),'jw-study-test-')); generatedWordFixture=fixtureDir;
 fs.writeFileSync(path.join(fixtureDir,'word.docx'),bytes);
 fs.writeFileSync(path.join(fixtureDir,'text.pdf'),pdfBytes(['Test PDF importu']));
 const c=context({JSZip,getZipLib:async()=>JSZip,smartMammoth:async()=>dom.mammoth});
 const one=await c.smartCzytajDocx(f,'file');assert.equal(one.length,1);assert.equal(one[0].title.toLowerCase(),'studium');assert(one[0].html.includes('Zażółć gęślą jaźń'));assert(/<b>/i.test(one[0].html));assert(/<table/i.test(one[0].html));assert(/<img/i.test(one[0].html));
 c.smartRozpoznajObraz=async()=> 'Tekst ze skanu Word';
 const scan=await c.smartCzytajDocx(f,'file',true);assert(scan[0].html.includes('Tekst ze skanu Word'));
 const parts=await c.smartCzytajDocx(f,'parts');assert.equal(parts.length,2);assert.equal(parts[1].title,'Ilustracja');assert(/<img/i.test(parts[1].html));
 await assert.rejects(c.smartCzytajDocx(file('zly.docx',Buffer.from('not a zip')),'file'),/uszkodzony/);
});

test('Rzeczywisty OCR: lokalny WebAssembly i polski model z paczki',()=>{
 const out=require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'ocr.js'),root],{encoding:'utf8',timeout:30000});
 assert(out.includes('Jehowa jest moim Pasterzem.'));
});

function importDb(){
 const stored={notes:new Map([['old',{g:'old',t:'Stara notatka'}]]),tags:new Map()};let tx,staged,aborted;
 const db={transaction(){
  staged={notes:new Map(stored.notes),tags:new Map(stored.tags)};aborted=false;
  tx={abort(){aborted=true;queueMicrotask(()=>tx.onabort?.());},objectStore(name){return {
   put(value){staged[name].set(name==='notes'?value.g:value.id,structuredClone(value));},
   count(){const req={};queueMicrotask(()=>{if(!aborted){req.result=staged[name].size;req.onsuccess?.();}});return req;}
  };}};return tx;
 }};
 return {db,stored,commit(){assert(!aborted);for(const name of ['notes','tags'])stored[name]=staged[name];tx.oncomplete();}};
}
test('Atomowy import: zatwierdzenie całości albo wycofanie przy błędnej liczbie',async()=>{
 const db=importDb(),c=context({idb:db.db});let done=false;
 const p=c.idbZapiszImportZewnetrzny([{g:'new',t:'Nowa'}],[{id:1,name:'Import'}],2,1).then(()=>done=true);
 await Promise.resolve();assert.equal(done,false);assert.equal(db.stored.notes.size,1);db.commit();await p;assert.equal(db.stored.notes.size,2);assert.equal(db.stored.tags.size,1);
 const bad=importDb(),c2=context({idb:bad.db});await assert.rejects(c2.idbZapiszImportZewnetrzny([{g:'new'}],[{id:1}],99,1));assert.equal(bad.stored.notes.size,1);assert.equal(bad.stored.tags.size,0);
});
test('Przycisk dodawania: wybór i tytuł są zapisywane dopiero po commit; błąd zachowuje podgląd',async()=>{
 const db=importDb(),els={smartPreviewList:{querySelectorAll:()=>[{checked:true,dataset:{smartCheck:'0'}},{checked:false,dataset:{smartCheck:'1'}}],querySelector:sel=>sel.includes('data-smart-body')?{innerHTML:'<div>Poprawiona treść</div>'}:{value:'Mój tytuł'}},smartTag:{value:'Dokumenty'},smartSave:{disabled:false}};
 let shown=[],opened=[];
 const c=context({idb:db.db,$:id=>els[id],smartPracuje:false,smartWyniki:[{title:'Pierwszy',html:'<div>Treść</div>',source:'plik.pdf',kind:'pdf'},{title:'Pominięty',html:'<div>Nie dodawaj</div>'}],smartPliki:[{size:50}],notes:[{g:'old',t:'Stara notatka'}],tags:[],
 closeModal(){},openModal:id=>opened.push(id),pokazPostepImportu(){},schowajPostepImportu(){},rozpocznijZapisImportu(){},
 nastepnyNumer:()=>1,norm:s=>s.toLowerCase(),bumpTagsVer(){},bumpDirty(){},renderAll(){},smartPokazZaimportowane(){},sprawdzMiejsceDlaImportu:async()=>{},toast(){},showInfo:async title=>shown.push(title)});
 const start=html.indexOf('$("smartSave").onclick=async()=>{');assert(start>0);vm.runInContext(html.slice(start,html.indexOf('async function handleImportFile(',start)),c);
 const p=els.smartSave.onclick();await new Promise(setImmediate);assert.equal(c.notes.length,1);assert.equal(els.smartSave.disabled,true);db.commit();await p;
 assert.equal(c.notes.length,2);assert.equal(c.notes[1].t,'Mój tytuł');assert(c.notes[1].h.includes('Poprawiona treść'));assert.equal(c.notes[1].importKind,'pdf');assert.equal(els.smartSave.disabled,false);assert(shown.includes('Dokumenty zaimportowane'));
 await els.smartSave.onclick();assert.equal(c.notes.length,2);assert(shown.includes('Nie dodano duplikatów'));
 c.idb=null;shown=[];await els.smartSave.onclick();assert.equal(c.notes.length,2);assert(shown.includes('Nie zapisano dokumentów'));assert(opened.includes('modalSmartImport'));assert.equal(els.smartSave.disabled,false);
});

function serviceWorker(){
 const scope='https://example.test/jw/',prefix='jwstudy-'+encodeURIComponent(scope)+'-',stores=new Map(),listeners={};let offline=false,status=200,badPath='';
 const absolute=k=>new URL(typeof k==='string'?k:k.url,scope).href;
 const cache=name=>{if(!stores.has(name))stores.set(name,new Map());const map=stores.get(name);return {match:async k=>map.get(absolute(k))?.clone(),put:async(k,v)=>map.set(absolute(k),v.clone())};};
 const c=vm.createContext({URL,Response,Request:class extends Request{constructor(k,opts){super(absolute(k),opts);}},setTimeout,clearTimeout,
 caches:{open:async name=>cache(name),keys:async()=>[...stores.keys()],delete:async name=>stores.delete(name)},
 self:{registration:{scope},addEventListener:(k,v)=>listeners[k]=v,skipWaiting(){},clients:{claim:async()=>{}}},
 fetch:async req=>{if(offline)throw Error('offline');const url=new URL(req.url),code=badPath&&url.pathname.endsWith(badPath)?404:status;return new Response(url.pathname.endsWith('onenote.html')?'ONENOTE':'APP',{status:code});}});
 vm.runInContext(fs.readFileSync(path.join(root,'sw.js'),'utf8'),c);
 return {scope,prefix,stores,cache,listeners,set offline(v){offline=v;},set status(v){status=v;},set badPath(v){badPath=v;},async event(type){let p;listeners[type]({waitUntil:x=>p=x});return p;},async navigate(name){let response;const waits=[];listeners.fetch({request:{url:new URL(name,scope).href,method:'GET',mode:'navigate',destination:'document'},respondWith:p=>response=p,waitUntil:p=>waits.push(p)});const res=await response;await Promise.all(waits);return res;},async resource(name,destination='script'){let response;const waits=[];listeners.fetch({request:{url:new URL(name,scope).href,method:'GET',mode:'same-origin',destination},respondWith:p=>response=p,waitUntil:p=>waits.push(p)});const res=await response;await Promise.all(waits);return res;}};
}
test('Offline: OneNote i aplikacja mają oddzielne dokumenty',async()=>{
 const sw=serviceWorker();await sw.event('install');await sw.navigate('onenote.html');sw.offline=true;
 assert.equal(await (await sw.navigate('index.html')).text(),'APP');assert.equal(await (await sw.navigate('onenote.html')).text(),'ONENOTE');assert.equal(await (await sw.navigate('./?x=1')).text(),'APP');assert.equal((await sw.navigate('missing.html')).status,200);
});
test('Aktualizacja usuwa tylko stary cache tej samej instalacji',async()=>{
 const sw=serviceWorker();sw.cache('other-app');sw.cache('jwstudy-v323');sw.cache(sw.prefix+'v323');sw.cache('jwstudy-other-v323');await sw.event('install');await sw.event('activate');
 assert(sw.stores.has('other-app'));assert(sw.stores.has('jwstudy-v323'));assert(sw.stores.has('jwstudy-other-v323'));assert(!sw.stores.has(sw.prefix+'v323'));
});
test('HTTP 404 nie jest zapisywany jako działająca kopia offline',async()=>{
 const sw=serviceWorker();sw.status=404;await sw.event('install');for(const map of sw.stores.values())assert.equal(map.size,0);
});
test('Wszystkie pliki do importu/offline znajdują się w paczce',()=>{
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');for(const m of sw.matchAll(/'\.\/([^']+)'/g))if(!m[1].includes('#'))assert(fs.existsSync(path.join(root,m[1].split('?')[0])),m[1]);
 assert(fs.readFileSync(path.join(root,'lib/smart-import/tesseract-core-lstm.wasm.js'),'utf8').length>3000000);
 const data=require('node:zlib').gunzipSync(fs.readFileSync(path.join(root,'lib/smart-import/lang/pol.traineddata.gz')));assert(data.length>1000000);
});
test('Gotowość offline wymaga pełnego rdzenia i udostępnia zasoby bez sieci',async()=>{
 const tekst=fs.readFileSync(path.join(root,'sw.js'),'utf8'),core=tekst.slice(tekst.indexOf('const CORE'),tekst.indexOf('const OPTIONAL'));
 /* v865: w obowiązkowym precache tylko pliki startu; ciężkie biblioteki
    importu są opcjonalne i zapisują się przy pierwszym użyciu. */
 for(const plik of ['./index.html','./search-worker.js','./manifest.webmanifest','./onenote.html'])assert(core.includes("'"+plik+"'"),plik+' musi należeć do obowiązkowego cache');
 const opt=tekst.slice(tekst.indexOf('const OPTIONAL'));
 for(const plik of ['./lib/jszip.min.js','./lib/sql-wasm.js','./lib/sql-wasm.wasm','./icon-1024.png','./public/audio/las-ambient.mp3','./modul-plikow.js?v=v921','./export-engine.js?v=v921'])assert(opt.includes("'"+plik+"'"),plik+' ma być zasobem opcjonalnym');
 const brakRdzenia=serviceWorker();brakRdzenia.badPath='search-worker.js';await brakRdzenia.event('install');
 const brakOpcjonalny=serviceWorker();brakOpcjonalny.badPath='icon.svg';await brakOpcjonalny.event('install');
 const sw=serviceWorker();await sw.event('install');
 assert.equal((await sw.resource('lib/sql-wasm.wasm','wasm')).status,200,'Pierwsze użycie online pobiera bibliotekę importu');
 assert.equal((await sw.resource('lib/jszip.min.js')).status,200);
 sw.offline=true;
 assert.equal((await sw.resource('search-worker.js','worker')).status,200);
 assert.equal((await sw.resource('lib/sql-wasm.wasm','wasm')).status,200,'Po pierwszym użyciu biblioteka działa offline');
 assert.equal((await sw.resource('lib/jszip.min.js')).status,200);
});
test('Typ pliku pochodzi z zawartości; błędna nazwa nie jest zmieniana',async()=>{
 const JSZip=require(path.join(root,'lib/jszip.min.js')),c=context({JSZip,getZipLib:async()=>JSZip});
 for(const [name,bytes,expected] of [
 ['dokument.json',pdfBytes(['Tekst']),'pdf'],
 ['bez rozszerzenia',fs.readFileSync(path.join(generatedWordFixture||__dirname,'word.docx')),'docx'],
 ['foto.pdf',fs.readFileSync(path.join(__dirname,'fixtures/ocr.png')),'image']]){
  const f=new File([bytes],name);assert.equal(await c.smartSprawdzTyp(f),expected);assert.equal(c.smartTyp(f),expected);assert.equal(f.name,name);
 }
 await assert.rejects(c.smartSprawdzTyp(new File(['nie pdf'],'plik.pdf')),/Nie rozpoznano/);
 await assert.rejects(c.smartSprawdzTyp(new File([new Uint8Array([208,207,17,224])],'plik.doc')),/Starszy format/);
});
test('Dokładny OCR obejmuje PDF mający częściową warstwę tekstową',async()=>{
 const page={getTextContent:async()=>({items:[{str:'Nagłówek'}]}),cleanup(){}};
 const c=context({smartPdfLib:async()=>({getDocument:()=>({promise:Promise.resolve({numPages:1,getPage:async()=>page}),destroy:async()=>{}})})});
 c.smartCzytajSkanPdf=async()=>({tekst:'Cały skan',html:'<div>Cały skan</div>',warning:''});
 const result=await c.smartCzytajPdf(file('skan.pdf',Buffer.from('pdf')),'file',true,0,false,true);
 assert(result[0].html.includes('Cały skan'));
});
test('Wbudowane biblioteki są poza komentarzami HTML i zgodne z plikami',()=>{
 const lokalne=['lib/jszip.min.js','lib/sql-wasm.js','lib/sql-wasm.wasm','lib/smart-import/mammoth.browser.min.js','lib/smart-import/pdf.min.js','lib/smart-import/pdf.worker.min.js','lib/smart-import/tesseract.min.js','lib/smart-import/tesseract.worker.min.js','lib/smart-import/tesseract-core-lstm.wasm.js','lib/smart-import/lang/pol.traineddata.gz'];
 for(const rel of lokalne) assert(fs.existsSync(path.join(root,rel)),rel);
 const zew=[...html.matchAll(/<script[^>]+src=["'](https?:\/\/[^"']+)/gi)].map(m=>m[1]);
 assert(zew.every(u=>u.startsWith('https://accounts.google.com/gsi/')),'Tylko opcjonalna biblioteka Google GIS może być zewnętrzna');
 assert(fn('smartPdfLib').includes('lib/smart-import/pdf.min.js'));
 assert(!fn('smartOcrZasoby').includes('https:'));
});
test('Model OCR inicjalizuje nazwę języka zamiast danych binarnych',()=>{
 const worker=fs.readFileSync(path.join(root,'lib/smart-import/tesseract.worker.min.js'),'utf8');
 assert(worker.includes('f="string"==typeof a?a:a.map((function(t){return"string"==typeof t?t:t.code})).join("+")'));
});
test('Zakresy i listy wersetów tworzą odnośniki do wszystkich wersetów',()=>{
 const books=JSON.parse(/const BOOKS = (\[[^;]+\]);/.exec(html)[1]);
 const c=vm.createContext({BOOKS:books,bibleKs:'nwtsty',norm:s=>String(s||'').toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'')});
 vm.runInContext(fn('matchBookPart')+fn('parseRef')+fn('refText')+fn('finderUrl'),c);
 const zakres=c.parseRef('Mateusza 19:3-5');
 assert.deepEqual(Array.from(zakres.verses),[3,4,5]);
 assert.equal(c.refText(zakres),'Mateusza 19:3-5');
 assert(c.finderUrl(zakres).includes('bible=40019003-40019005'));
 const lista=c.parseRef('Mateusza 18:3,4');
 assert.deepEqual(Array.from(lista.verses),[3,4]);
 assert.equal(c.refText(lista),'Mateusza 18:3-4');
 assert(c.finderUrl(lista).includes('bible=40018003-40018004'));
 const osobno=c.parseRef('Mateusza 18:3,5');
 assert(c.finderUrl(osobno).includes('bible=40018003,40018005'));
});
test('Kolorowanie nie przebudowuje listy i zastępuje wcześniejszy kolor',()=>{
 const zapis=fn('saveContentEl'),kolor=fn('applyMark'),usun=fn('unwrapMarks'),przebudowa=fn('przebudujKolory');
 assert(!/\brenderNotes\s*\(/.test(zapis));
 assert(kolor.includes('przebudujKolory'));assert(usun.includes('przebudujKolory'));
 assert(przebudowa.includes('Uint8Array'));assert(przebudowa.includes('reverse()'));
 assert(!przebudowa.includes('extractContents'));
 assert(/mark \{ padding: 0; margin: 0; border-radius: 2px;/.test(html));
});
test('Centrum skaluje tekst, układa dolne panele w siatce i pokazuje zakładki sekcji',()=>{
 assert(html.includes('r.setProperty("--cenScale"'));
 assert(html.includes('.cenBlokiGrid{'));
 assert(html.includes('data-czakladka-sekcji'));
 assert(html.includes('filt.tag="stb:"+id'));
});
test('Synchronizacja tworzy zakładki sekcji przed etykietami',()=>{
 const zastosuj=fn('syncZastosuj');
 assert(zastosuj.includes('sections:0,secTabs:1,tags:2'));
 const kopia=fn('daneKopii');
 assert(kopia.includes('secTabs:'));
});
test('Menu Plik reaguje także na ikonę i tekst pozycji importu',()=>{
 assert(html.includes('ev.target.closest("[data-m]")'));
 assert(html.includes('placeDropdown(dd, e.currentTarget)'));
 assert(!html.includes('const m=ev.target.dataset.m'));
});
test('Menu etykiety reaguje także na ikonę wewnątrz pozycji',()=>{
 const menu=fn('tagMenu');
 assert(menu.includes('ev.target.closest("[data-tm]")'));
 assert(menu.includes('dd.contains(pozycja)'));
 assert(!menu.includes('const m = ev.target.dataset.tm'));
});
test('iPadOS otrzymuje pusty odstęp pod systemowym szkłem',()=>{
 assert(html.includes('apple-mobile-web-app-status-bar-style'));
 assert(!html.includes('#modernSidebar::before'),'Narożnik nad paskiem ikon nie może wracać (v852: nagłówek na całą szerokość)');
 assert(html.includes('body.ipad-standalone header'));
 assert(html.includes('--ipad-reader-clearance'));
 assert(html.includes('color-mix(in srgb,var(--accent)'));
 assert(html.includes('document.body.classList.add("ipad-standalone")'));
});
test('Tematy automatyczne zostały całkowicie usunięte z aplikacji i bazy',()=>{
 assert(!html.includes('const AUTO_TEMATY ='), 'Moduł AUTO_TEMATY powinien być usunięty');
 assert(!html.includes('id="modalAutoTematy"'), 'Okno modalAutoTematy powinno być usunięte');
 assert(!html.includes('autoTematyZlicz'), 'autoTematyZlicz powinno być usunięte');
 assert(!html.includes('data-act="autoexclude"'), 'Akcja autoexclude powinna być usunięta');
 assert(!html.includes('autoTematKarta'), 'autoTematKarta powinna być usunięta');
 assert(!fn('daneKopii').includes('autoTopics:'), 'autoTopics z kopii zapasowej powinno być usunięte');
 assert(!html.includes('class="autoBadge"'), 'Klasa autoBadge powinna być usunięta');
 assert(!html.includes('data-auto-sec'), 'data-auto-sec powinno być usunięte');
 assert(!html.includes('key.indexOf("auto:")===0?key:+key'), 'Klucz auto: z tagów powinien być usunięty');
});
test('Wyszukiwanie tworzy ciąg: księga, rozdział, etykieta i publikacja',()=>{
 const zapis=[];
 const c=vm.createContext({query:'nadzieja',searchOpts:{scope:'all'},KP:'jws',
  aktywneOpcjeSzukania:()=>false,lsSet:(k,v)=>zapis.push([k,v]),JSON,
  notes:[
   {g:'a',b:43,ch:3,tg:[7],ks:'w',itn:'1',del:false},
   {g:'b',b:43,ch:3,tg:[8],ks:'w',itn:'1',del:false},
   {g:'c',b:43,ch:4,tg:[7],ks:'w',itn:'1',del:false},
   {g:'d',b:19,ch:3,tg:[7],ks:'g',itn:'2',del:false},
   {g:'e',b:43,ch:3,tg:[7],ks:'g',itn:'2',del:false}],
  filt:{tag:'all',book:'all',ch:null,pub:'all'},workerWynikiBiezace:()=>null,noteMatchesQuery:()=>true,
  searchScanLimit:1200,searchMatchLimit:250,searchScannedCount:0,searchWasLimited:false,
  searchTotalMatches:0,searchInProgress:false});
 vm.runInContext(fn('noteMatchesTag')+fn('noteMatchesBook')+fn('noteMatchesPub')+fn('noteMatchesCh')+fn('pubKeyOf')+fn('wlaczZawezenieWynikow')+fn('baseNotes'),c);
 assert.equal(Array.from(c.baseNotes()).length,5,'Wyszukiwanie rozpoczyna się od wszystkich pasujących notatek');
 c.wlaczZawezenieWynikow();
 assert.equal(c.searchOpts.scope,'current');
 assert.equal(zapis.length,1,'Pierwsze zawężenie powinno zostać zapamiętane');
 c.filt.book=43;
 assert.deepEqual(Array.from(c.baseNotes()).map(x=>x.g),['a','b','c','e'],'Księga zawęża wyniki słowa');
 c.filt.ch=3;
 assert.deepEqual(Array.from(c.baseNotes()).map(x=>x.g),['a','b','e'],'Rozdział zachowuje księgę');
 c.filt.tag=7;
 assert.deepEqual(Array.from(c.baseNotes()).map(x=>x.g),['a','e'],'Etykieta zachowuje księgę i rozdział');
 c.filt.pub='pub:w|1';
 assert.deepEqual(Array.from(c.baseNotes()).map(x=>x.g),['a'],'Publikacja zachowuje cały wcześniejszy ciąg');
 const rb=fn('renderBooks'),rt=fn('renderTags'),rp=fn('renderPubPanel');
 assert(rb.includes('noteMatchesPub(n,filt.pub)'),'Liczniki ksiąg muszą uwzględniać publikację');
 assert(rt.includes('noteMatchesPub(n,filt.pub)'),'Liczniki etykiet muszą uwzględniać publikację');
 assert(rp.includes('noteMatchesBook(n,filt.book)')&&rp.includes('noteMatchesCh(n)'),'Publikacje muszą uwzględniać Biblię');
 assert(rp.includes('filt.pub =')&&!rp.includes('filt.ch=null'),'Publikacja nie może kasować rozdziału');
 const rs=fn('renderSearchStatus');
 assert(rs.includes('data-ssfiltersclear'),'Nad wynikami powinien być widoczny cały aktywny zakres');
});
test('Synchronizacja Google ma limit czasu i ponawia błędy chwilowe',()=>{
 const fetcher=fn('gdriveFetch'),czekaj=fn('gdriveCzekajZLimitem'),szukaj=fn('gdriveSzukajPliku'),pobierz=fn('gdrivePobierzTresc'),zapisz=fn('gdriveZapiszPlik');
 assert(fetcher.includes('AbortController')&&fetcher.includes('45000'),'Żądanie Drive musi mieć kontrolowany limit czasu');
 assert(fetcher.includes('429,500,502,503,504'),'Chwilowe błędy Google muszą być ponawiane');
 assert(czekaj.includes('Promise.race')&&czekaj.includes('Przekroczono'),'Potwierdzenie lokalnego zapisu musi mieć własny limit');
 const sync=fn('gdriveSyncTeraz');
 assert(sync.includes('Przygotowywanie zmian do wysłania')&&sync.includes('Zapisywanie potwierdzenia synchronizacji'),'Postęp musi rozróżniać przygotowanie, upload i zapis lokalny');
 assert(szukaj.includes('gdriveFetch')&&pobierz.includes('gdriveFetch')&&zapisz.includes('gdriveFetch'),'Każda operacja Drive musi korzystać z kontrolowanego żądania');
});
test('Document Export Engine tworzy jeden DOCX/PDF i nie dotyka JW Library Export',()=>{
 const pdf=fn('exportNotePdf');
  assert(pdf.includes('DocumentExportEngine.exportOne("pdf", n)'),'Eksport PDF musi korzystać z nowego silnika');
  assert(pdf.includes('printNote(n);')&&pdf.includes('\\u0100-\\u017F'),'Polskie znaki muszą korzystać z ostrego druku HTML');
  const engine=fs.readFileSync(path.join(root,'export-engine.js'),'utf8');
  assert(engine.includes('doc.output(\'blob\')'),'PDF musi powstać bezpośrednio jako Blob');
  assert(!engine.includes('worker.from(')&&!engine.includes('toCanvas('),'PDF nie może rasteryzować treści przez html2canvas');
  assert(engine.includes('DOCX_MIME')&&engine.includes('word/document.xml'),'Word musi być prawdziwym DOCX');
  assert(engine.includes('global.saveFile(blob,name'),'Silnik musi zapisywać dokładnie jeden artefakt');
  assert(engine.includes('printHtmlDocument')&&engine.includes('notesExportHtml(items,heading||\'Notatki\')'),'PDF zbiorczy z polskimi znakami musi korzystać z ostrego druku HTML');
 const dispatcher=fn('uruchomEksportPojedynczejNotatki');
 assert(dispatcher.includes('_eksportPojedynczejNotatkiTrwa')&&dispatcher.includes('finally'),'Pojedynczy eksport musi mieć blokadę zwalnianą także po błędzie');
 assert(html.includes('uruchomEksportPojedynczejNotatki("word", n)')&&html.includes('uruchomEksportPojedynczejNotatki("pdf", n)'),'Menu Word/PDF musi korzystać ze wspólnego dispatchera');
  assert(html.includes('DocumentExportEngine.exportMany("word", list')&&html.includes('DocumentExportEngine.exportMany("pdf", list'),'Eksport etykiet i wyszukiwania musi korzystać z tego samego silnika');
  assert(html.includes('DocumentExportEngine.exportMany("word", wybrane'),'Eksport zaznaczonych notatek musi tworzyć DOCX przez silnik');
  const apply=fn('applyChangesToDb');
  assert(html.includes('chooseSaveOrShare(blob, manifest.name, "Kopia JW Library")'),'JW Library Export musi zachować własny zapis');
  assert(apply.includes('Note')&&apply.includes('Tag')&&apply.includes('Location'),'JW Library Export musi zachować mechanizm bazy JW Library');
  assert(!engine.includes('global.startExport')&&!engine.includes('global.applyChangesToDb')&&!engine.includes('global.chooseSaveOrShare'),'Document Export Engine nie może zależeć od JW Library Export');
});
test('Powrót z tła zachowuje pole edycji nawet bez aktywnego zaznaczenia',()=>{
 const zapis=fn('zapiszStanEdycjiPrzedTlem'),przywroc=fn('przywrocStanEdycjiPoPowrocie');
 assert(zapis.includes('activePole')&&zapis.includes('pole,'),'Stan musi zapamiętać rzeczywiste pole aktywne, nie tylko Selection');
 assert(!zapis.includes('if(offset == null) return;'),'Brak zaznaczenia po powrocie nie może kasować stanu edytora');
 assert(przywroc.includes('stan.pole')&&przywroc.includes('pole.contentEditable = "true"'),'Powrót musi przywrócić edytowalność zapamiętanego pola');
 assert(!html.includes('reaktywujPolePoDotknieciu'),'Dotknięcie po powrocie ma działać natywnie, bez handlera capture blur/focus');
});
test('Nagłówek przełamuje się w dwóch rzędach przy dzieleniu ekranu',()=>{
 assert(html.includes('@media (min-width:431px) and (max-width:900px)'),'Brak reguły nagłówka dla wąskiego okna iPada');
 assert(html.includes('header#appHeader #btnNew .tb-txt{display:inline'),'Napis Nowa notatka nie może znikać w panelu dzielonym');
});
test('Enter tworzy pojedynczy wiersz bez bloku i odstępu akapitowego',()=>{
 const enter=fn('wstawPojedynczyWiersz'),obsluga=fn('obsluzEnterBezOdstepu'),hist=fn('histStart');
 assert(enter.includes('document.createElement("br")'),'Enter powinien wstawiać BR');
 assert(!enter.includes('createElement("div")')&&!enter.includes('createElement("p")'),'Enter nie może tworzyć akapitu DIV/P');
 assert(obsluga.includes('insertParagraph'),'iPadOS beforeinput musi być obsłużony');
 assert(hist.includes('beforeinput')&&hist.includes('obsluzEnterBezOdstepu'),'Edytor musi podpinać obsługę Entera');
 assert(html.includes('.ncontent[contenteditable="true"] > div')&&html.includes('margin-bottom:0!important'),'Stare bloki nie mogą rozsuwać się w trakcie edycji');
 const nowa=fn('zapiszNowaNotatke');
 assert(nowa.includes('replace(/\\r?\\n/g,"<br>")'),'Nowa notatka musi zachować zwarte wiersze');
 assert(html.includes('id="nnSaveEdit"')&&/toggleEdit\(/.test(nowa),'Musi istnieć przejście prosto do pełnego edytora');
});
test('Enter kończy styl poprzedniego wiersza i zachowuje prawą część treści',()=>{
 const enter=fn('wstawPojedynczyWiersz'),reset=fn('wyprowadzEnterPozaStyl');
 assert(enter.includes('createComment("enter-bez-stylu")')&&enter.includes('wyprowadzEnterPozaStyl(marker,ce)'),'Enter musi najpierw utworzyć neutralny punkt podziału');
 assert(reset.includes('cloneNode(false)')&&reset.includes('while(marker.nextSibling)kopia.appendChild'),'Prawa część istniejącego stylu musi zostać zachowana w kopii znacznika');
 assert(reset.includes('rodzic.insertBefore(marker')&&reset.includes('DIV|P|LI|H1|H2|H3'),'Punkt nowego wiersza musi wyjść poza style, ale pozostać w bieżącym bloku');
 assert(enter.includes('marker.replaceWith(br)'),'Podział musi zakończyć się zwykłym BR poza znacznikiem stylu');
});
test('Ilustracja zachowuje miejsce, układ i możliwość dalszego pisania',()=>{
 const ins=fn('insertImageUrl'),pasek=fn('buildEditbar'),sito=fn('sanitize');
 assert(ins.includes('range.cloneRange()'),'Pozycja kursora musi być skopiowana przed odczytem pliku');
 assert(ins.includes('img.classList.add("img-center")')&&ins.includes('img.style.width="60%"'),'Nowa ilustracja powinna być czytelnym blokiem na środku');
 assert(ins.includes('po.setStartAfter(img)'),'Kursor powinien przejść za wstawioną ilustrację');
 assert(ins.includes('document.createElement("br")'),'Na końcu notatki musi pozostać miejsce do pisania');
 assert(ins.includes('img.alt="Ilustracja"')&&sito.includes('node.getAttribute("alt")'),'Opis ilustracji musi przejść przez zapis');
 assert(pasek.includes('zakres.setStartAfter(obraz)'),'Kilka obrazów musi zachować kolejność w miejscu wstawienia');
 assert(html.includes('const f=it.getAsFile(), miejsce=captureRange()'),'Wklejenie obrazu musi zapamiętać kursor przed kompresją');
 assert(html.includes('const IMG_DRAG_HOLD=340'),'Przytrzymanie nie może uruchamiać przypadkowego przeciągania zbyt szybko');
});
test('Wyróżnione bloki, malarz i przesuwanie wierszy przechodzą przez zapis',()=>{
 const callout=fn('insertCallout'),malarz=fn('malarzFormatKlik'),ruch=fn('przesunAkapit'),sito=fn('sanitize');
 assert(callout.includes('callout callout-')&&callout.includes('commitLiveEdit(ce)'),'Wyróżniony blok musi powstać i zostać zapisany');
 assert(/callout-\(goal\|gem\|important\|conclusion\|question\|example\)/.test(sito),'Sito musi zachować wyróżnione bloki');
 for(const typ of ['important','conclusion','question','example'])assert(html.includes('data-ins="callout:'+typ+'"'),'Brak rodzaju bloku '+typ);
 assert(html.includes('data-painter="1"')&&malarz.includes('document.queryCommandState'),'Malarz musi kopiować rzeczywisty format zaznaczenia');
 assert(malarz.includes('unwrapMarks(rr,ce)')&&malarz.includes('commitLiveEdit(ce)'),'Malarz musi zastąpić stare podświetlenie i zapisać wynik');
 assert(ruch.includes('document.createDocumentFragment()')&&ruch.includes('porzadek.flat()'),'Wiersze rozdzielone Enterem muszą dać się przesuwać');
 assert(ruch.includes('ce.insertBefore'),'Osobne akapity muszą dać się przesuwać');
});
test('Podpis, obrót i przenoszenie ilustracji zachowują całą figurę',()=>{
 const podpis=fn('imgPodpis'),obrot=fn('imgObroc'),przenies=fn('przeniesObrazDoRange'),sito=fn('sanitize');
 assert(html.includes('data-irot="-1"')&&html.includes('data-irot="1"')&&html.includes('data-icap="1"'),'Pasek obrazu musi mieć obrót i podpis');
 assert(podpis.includes('document.createElement("figure")')&&podpis.includes('document.createElement("figcaption")'),'Podpis musi tworzyć semantyczną figurę');
 assert(podpis.includes('img.alt=txt'),'Podpis musi być także opisem alternatywnym');
 assert(obrot.includes('img-rot-90')&&obrot.includes('img-rot-180')&&obrot.includes('img-rot-270'),'Obrót musi mieć cztery trwałe położenia');
 assert(sito.includes('tag==="FIGURE"')&&sito.includes('tag==="FIGCAPTION"')&&sito.includes('rot-(90|180|270)'),'Figura, podpis i obrót muszą przejść przez zapis');
 assert(przenies.includes('imgMoveNode(img)'),'Przenoszenie podpisanego obrazu musi objąć podpis');
});
test('Operacje na akapitach i istniejących linkach są trwałe i odwracalne',()=>{
 const op=fn('operacjaAkapitu'),link=fn('edytujIstniejacyLink'),menu=fn('openEbPop');
 assert(menu.includes('data-narz="akapit-copy"')&&menu.includes('data-narz="akapit-delete"'),'Menu musi udostępniać powielenie i usunięcie akapitu');
 assert(op.includes('cloneNode(true)')&&op.includes('grupy[i].forEach(n=>n.remove())'),'Operacje muszą obsługiwać bloki i zwarte wiersze BR');
 assert(op.includes('histZapisz(ce)')&&op.includes('commitLiveEdit(ce)'),'Zmiana akapitu musi trafić do historii i zapisu');
 assert(menu.includes('data-narz="link-edit"')&&menu.includes('data-narz="link-remove"'),'Menu musi pozwalać zmienić i usunąć link');
 assert(link.includes('a.setAttribute("href",href)')&&link.includes('a.replaceWith(frag)'),'Link musi dać się zmienić lub usunąć bez utraty tekstu');
 assert(link.includes('note-ref'),'Odsyłacz do innej notatki nie może przypadkiem zmienić typu');
});
test('Tabela pozwala dodawać i usuwać wiersze oraz kolumny',()=>{
 const tabela=fn('edytujTabele'),menu=fn('openEbPop'),sito=fn('sanitize');
 for(const akcja of ['table-row','table-col','table-del-row','table-del-col','table-delete'])assert(menu.includes('data-narz="'+akcja+'"'),'Brak operacji '+akcja);
 assert(tabela.includes('document.createElement("tr")')&&tabela.includes('table.rows'),'Dodawanie wiersza musi zachować liczbę komórek');
 assert(tabela.includes('tr.insertBefore')&&tabela.includes('tr.cells[idx].remove()'),'Kolumny muszą być dodawane i usuwane we wszystkich wierszach');
 assert(tabela.includes('histZapisz(ce)')&&tabela.includes('commitLiveEdit(ce)'),'Edycja tabeli musi trafić do historii i zapisu');
 assert(sito.includes('tag==="TABLE"')&&sito.includes('tag==="TD"')&&sito.includes('tag==="TH"'),'Tabela musi przechodzić przez sito zapisu');
});
test('Pasek kontekstowy obsługuje format, link, cytat, blok i malarz',()=>{
 const pokaz=fn('pokazPasekZaznaczenia');
 assert(html.includes('id="selEditBar"')&&html.includes('role="toolbar"'),'Pasek zaznaczenia musi być dostępny semantycznie');
 for(const a of ['bold','italic','underline','color','link','quote','callout','painter'])assert(html.includes('data-ctx="'+a+'"'),'Brak działania '+a);
 assert(pokaz.includes('.ncontent[contenteditable="true"]'),'Pasek może działać tylko wewnątrz edytowanej notatki');
 assert(pokaz.includes('widocznyObszar')&&pokaz.includes('getClientRects'),'Pozycja paska musi uwzględniać zaznaczenie i widoczny obszar iPada');
 assert(html.includes('insertUrlLink(ctxCe)')&&html.includes('insertCallout(ctxCe,"important")')&&html.includes('malarzFormatKlik(bar)'),'Pasek musi używać bezpiecznych operacji istniejącego edytora');
});
test('Znajdź i zamień pokazuje wyniki i obsługuje zmianę pojedynczą oraz zbiorczą',()=>{
 const buduj=fn('replaceBuild'),pokaz=fn('replaceShow'),jeden=fn('replaceOne'),wszystkie=fn('replaceAll');
 assert(html.includes('id="replaceFind"')&&html.includes('id="replaceWith"')&&html.includes('id="replaceCase"'),'Okno musi mieć wyszukiwanie, zamianę i wielkość liter');
 assert(buduj.includes('toLocaleLowerCase("pl-PL")')&&buduj.includes('st.ranges.push(r)'),'Wyniki muszą być zebrane jako zakresy bez zmiany HTML');
 assert(pokaz.includes('CSS.highlights.set')&&html.includes('::highlight(jw-find-all)'),'Wszystkie trafienia muszą być podświetlone bez zapisywania znaczników');
 assert(jeden.includes('r.deleteContents()')&&jeden.includes('commitLiveEdit(st.ce)'),'Musi działać zamiana bieżącego trafienia');
 assert(wszystkie.includes('slice().reverse()')&&wszystkie.includes('commitLiveEdit(st.ce)'),'Zamień wszystko musi działać od końca i zapisać wynik');
});
test('Polska korekta obsługuje słownik, cudzysłowy, spacje i puste wiersze',()=>{
 const auto=fn('polskaAutokorektaNaWejsciu'),clean=fn('porzadkujPolskiTekst'),edit=fn('toggleEdit');
 assert(edit.includes('setAttribute("lang","pl")')&&edit.includes('setAttribute("spellcheck","true")')&&edit.includes('setAttribute("autocorrect","on")'),'Edytor musi włączyć polski słownik systemowy');
 assert(auto.includes('e.data===\'"\'')&&auto.includes('"„":"”"'),'Pisanie musi zamieniać proste cudzysłowy na polskie');
 assert(auto.includes('txt[pos-2]===" "')&&auto.includes('/^[,.;:!?]$/'),'Autokorekta musi usuwać podwójną spację i spację przed interpunkcją');
 assert(typeof clean === 'string' && clean.length>0,'Funkcja porządkowania tekstu musi istnieć');
 assert(html.includes('data-narz="cleanup"')&&html.includes('data-narz="empty-lines"'),'Ręczne porządkowanie musi być dostępne w menu');
});
test('Spis nagłówków nawiguje i zwija sekcje bez utraty treści',()=>{
 const open=fn('otworzSpisNotatki'),rysuj=fn('rysujSpisNotatki'),sekcja=fn('przelaczSekcje'),close=fn('zamknijSpisNotatki'),edit=fn('toggleEdit');
 assert(html.includes('id="noteOutline"')&&html.includes('data-rail-act="toc"'),'Edytor musi mieć estetyczny panel spisu dostępny z Nawigacji');
 assert(open.includes('rysujSpisNotatki')&&rysuj.includes('outlineJump')&&rysuj.includes('outlineFold'),'Spis musi tworzyć nawigację i przyciski zwijania');
 assert(sekcja.includes('n.hidden=zamknij')&&sekcja.includes('outline-collapsed'),'Zwijanie ma ukrywać sekcję bez usuwania węzłów');
 assert(close.includes('n.hidden=false')&&edit.includes('zamknijSpisNotatki(true)'),'Przed zapisem wszystkie sekcje muszą zostać rozwinięte');
});
test('Własne fragmenty korzystają z trwałych szablonów i kopii danych',()=>{
 const save=fn('zapiszFragmentZaznaczenia'),insert=fn('wstawFragmentDoNotatki'),lista=fn('szablonyPoKolei'),backup=fn('daneKopii');
 assert(html.includes('id="fragmentPanel"')&&html.includes('data-ins="fragments"')&&html.includes('data-ins="fragment-save"'),'Biblioteka fragmentów musi być dostępna podczas edycji');
 assert(save.includes('typ:"fragment"')&&save.includes('saveSzablony()'),'Fragment musi zostać zapisany w trwałym magazynie');
 assert(insert.includes('wstawCzystyTekst')&&insert.includes('commitLiveEdit(fragmentCe)'),'Fragment wielowierszowy musi zachować układ i zostać zapisany');
 assert(lista.includes('typ!=="fragment"'),'Krótkie fragmenty nie mogą zaśmiecać listy szablonów nowych notatek');
 assert(backup.includes('szablony:')&&html.includes('typ: z.typ==="fragment"?"fragment":"template"'),'Typ fragmentu musi przejść przez eksport i import kopii');
});
test('Kontekst tabel wybiera rozmiar, styl, wyrównanie i łączenie komórek',()=>{
 const size=fn('wstawTabeleRozmiar'),bar=fn('tableBarAction'),show=fn('pokazTableBar'),sito=fn('sanitize');
 assert(html.includes('id="tableSizeGrid"')&&html.includes('for(let r=1;r<=5;r++)for(let c=1;c<=6;c++)'),'Wybór rozmiaru musi oferować siatkę 5 na 6');
 assert(size.includes('for(let r=0;r<rows;r++)')&&size.includes('for(let c=0;c<cols;c++)'),'Tabela musi powstawać w wybranym rozmiarze');
 assert(html.includes('id="tableBar"')&&show.includes('widocznyObszar'),'Kontekstowy pasek tabeli musi mieścić się na ekranie iPada');
 assert(bar.includes('cell.style.textAlign')&&bar.includes('table-head-')&&bar.includes('cell.colSpan'),'Pasek musi obsługiwać wyrównanie, kolor nagłówka i łączenie');
 assert(sito.includes('table-head-[1-4]')&&sito.includes('getAttribute("colspan")')&&sito.includes('style.textAlign'),'Styl i połączenie komórek muszą przejść przez zapis');
});
test('Pełny ekran iPada odsuwa tytuł poniżej szkła systemowego',()=>{
 assert(html.includes('body.ipad-standalone{--ipad-reader-clearance:0px}'),'Czytnik iPada musi mieć własną zmienną odstępu');
 assert(html.includes('body.ipad-standalone #modalFs .fsmodal::before'),'Pełny ekran musi uwzględniać strefę systemową');
 assert(html.includes('body.ipad-standalone #modalFs #fsWrap .nhead'),'Tytuł notatki musi mieć regułę dla iPada');
 assert(html.includes('safe-area-inset-top'),'Przycisk zamknięcia i nagłówek muszą uwzględniać safe area');
});

test('v850: token Google tylko w pamięci, skrypt Google na żądanie',()=>{
 assert(!/<script[^>]+src=["']https:\/\/accounts\.google\.com/.test(html),'Biblioteka Google nie może ładować się przy starcie');
 assert(html.includes('gdriveZapewnijBiblioteke'),'Dynamiczny loader Google musi istnieć');
 assert(!html.includes('lsSet(GDRIVE_K_TOKEN'),'Token Google nie może trafiać do localStorage');
 assert(!html.includes('lsSet(GDRIVE_K_EXP'),'Czas ważności tokenu nie może trafiać do localStorage');
 assert(html.includes('_gdriveToken = resp.access_token'),'Token ma być trzymany w pamięci');
 assert(html.includes('localStorage.removeItem(GDRIVE_K_TOKEN)'),'Migracja musi usuwać stary token z localStorage');
 assert(fn('gdriveCzyZalogowany').includes('GDRIVE_K_AUTO'),'Po restarcie konto ma pozostać połączone (flaga AUTO)');
 assert(html.includes('drive.appdata'),'Zakres uprawnień Google ma pozostać drive.appdata');
});
test('v850: aktualizacja PWA dopiero po zgodzie użytkownika',()=>{
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 const install=sw.slice(sw.indexOf("addEventListener('install'"),sw.indexOf("addEventListener('activate'"));
 assert(!/self\.skipWaiting\(\)/.test(install),'Install service workera nie może sam przejmować kontroli');
 assert(sw.includes("e.data === 'SKIP_WAITING'"),'Komunikat SKIP_WAITING musi istnieć');
 assert(html.includes('postMessage("SKIP_WAITING")'),'Strona musi wysyłać SKIP_WAITING po kliknięciu Aktualizuj');
 assert(sw.includes("const BUILD = 'v921'"),'BUILD service workera ma być v878');
});
test('v850: skróty manifestu, theme_color i ikona maskable',()=>{
 const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8'));
 assert.equal(manifest.theme_color,'#134e38');
 assert(manifest.shortcuts.some(x=>x.url.includes('?v=centrum')),'Skrót Centrum w manifeście');
 assert(manifest.shortcuts.some(x=>x.url.includes('?v=plan')),'Skrót Plan w manifeście');
 assert(html.includes('new URLSearchParams(location.search).get("v")'),'Obsługa parametru v przy starcie');
 assert(html.includes('"czytanie-chronologiczne" : "centrum"'),'Mapowanie skrótów na widoki Centrum');
 assert(manifest.icons.some(i=>i.src==='./icon-maskable.svg'&&i.purpose==='maskable'),'Manifest wskazuje ikonę maskable SVG');
 const svg=fs.readFileSync(path.join(root,'icon-maskable.svg'),'utf8');
 assert(svg.includes('<rect width="512" height="512"'),'Ikona maskable ma tło do krawędzi (pełne płótno)');
 const maskable=fs.readFileSync(path.join(root,'icon-maskable-512.png'));
 assert.equal(maskable.subarray(1,4).toString(),'PNG');
});
test('v850: kontrast wyszukiwarki, cele dotykowe i tekst pomocniczy',()=>{
 assert(html.includes('html[data-theme="dark"] .searchwrap'),'Reguła wyszukiwarki dla motywu ciemnego');
 assert(html.includes('html[data-theme="oled"] .searchwrap'),'Reguła wyszukiwarki dla motywu OLED');
 assert(html.includes('--muted:#55677c'),'Kontrast --muted w motywie jasnym');
 assert(html.includes('--muted:#6f5f45'),'Kontrast --muted w sepii');
 assert(html.includes('header #btnUndo, header #btnRedo{\n    width:44px'),'Cele dotykowe cofnij/ponów 44 px');
 assert(html.includes('height:44px!important; min-height:44px!important'),'Cele dotykowe nagłówka telefonu 44 px');
});
test('v850: limity importu mobilnego, pamięć trwała i cache importu',()=>{
 assert(html.includes('MAX_KOPIA_JSON_MOBILE = 80 * 1024 * 1024'),'Limit kopii JSON na telefonie');
 assert(html.includes('SYNC_MAX_PLIK_MOBILE = 100 * 1024 * 1024'),'Limit pliku synchronizacji na telefonie');
 assert(html.includes('komunikatLimituKopii')&&html.includes('komunikatLimituSync'),'Czytelne komunikaty limitów');
 assert(html.includes('id="bezpPersistDetail"')&&html.includes('navigator.storage.persisted()'),'Status pamięci trwałej w Centrum bezpieczeństwa');
 assert(html.includes('id="bezpClearCache"')&&html.includes('bezpUsunZasobyImportu'),'Czyszczenie zasobów importu z cache');
 assert(html.includes('Powiadomienia systemowe')&&html.includes('Po jej zamknięciu system nie obudzi aplikacji'),'Powiadomienia opisane uczciwie jako lokalne (v902)');
 assert(!html.includes('Powiadomienia przeglądarki (Web Push)'),'Powiadomienia nie mogą udawać Web Push');
});
test('v850: eksport bez innerHTML, ostrzeżenie OneNote i porządki',()=>{
 const exp=fs.readFileSync(path.join(root,'export-engine.js'),'utf8');
 assert(!exp.includes('box.innerHTML'),'plain() nie może używać innerHTML');
 assert(exp.includes('new DOMParser()'),'plain() ma parsować przez DOMParser');
 const one=fs.readFileSync(path.join(root,'onenote.html'),'utf8');
 assert(one.includes('wyłącznie na tej stronie'),'Ostrzeżenie o wklejaniu tokenu OneNote');
 assert(html.includes('property="og:title"')&&html.includes('name="description"'),'Meta description i Open Graph');
 assert(!html.includes('(v830)')&&!html.includes('>v830<'),'Statyczne etykiety wersji zaktualizowane');
 for(const rel of ['public/images/bible-journey/forest-dawn.png','public/images/bible-journey/forest-morning.png','public/images/bible-journey/forest-night.png','podglad_grafiki.html'])
  assert(!fs.existsSync(path.join(root,rel)),rel+' ma być usunięty');
 /* Workflow CI jest dodawany ręcznie przez właściciela (GitHub App nie ma
    uprawnienia workflows), więc test nie może go wymagać w repo. */
 const wfPath=path.join(root,'.github/workflows/testy.yml');
 if(fs.existsSync(wfPath)){
  const wf=fs.readFileSync(wfPath,'utf8');
  assert(wf.includes('node testy/regresja.js'),'Workflow CI uruchamia testy regresji');
 }
});
test('v851: biblioteka Google wczytywana wyprzedzająco po otwarciu synchronizacji',()=>{
 assert(!/<script[^>]+src=["']https:\/\/accounts\.google\.com/.test(html),'Biblioteka Google nie może ładować się przy starcie');
 const centrum=fn('otworzCentrumSynchronizacji');
 assert(centrum.includes('gdriveWczytajBibliotekeWyprzedzajaco'),'Otwarcie Centrum Synchronizacji ma wczytywać bibliotekę Google wyprzedzająco');
 assert(html.includes('gdriveWczytajBibliotekeWyprzedzajaco();\n  pokazStanBibliotek')||html.includes('typeof gdriveWczytajBibliotekeWyprzedzajaco'),'Otwarcie ustawień ma wczytywać bibliotekę Google wyprzedzająco');
 const loader=fn('gdriveZapewnijBiblioteke');
 assert(loader.includes('_gdriveBibliotekaPromise'),'Loader ma deduplikować równoległe wczytywanie');
 assert(loader.includes('s.onerror'),'Loader ma obsługiwać błąd pobrania biblioteki');
 assert(loader.includes('removeChild(s)'),'Uszkodzony znacznik script ma być usuwany, by kolejna próba pobrała bibliotekę od nowa');
 assert(loader.includes('15000'),'Timeout ładowania biblioteki ma dać czas wolniejszej sieci tabletu');
});
test('v851: błędy logowania Google są widoczne, modal zostaje otwarty',()=>{
 assert(html.includes('function gdrivePokazBladLogowania'),'Musi istnieć widoczna diagnostyka błędów logowania');
 assert(html.includes('popup_failed_to_open')&&html.includes('blokadę okien podręcznych'),'Zablokowane okno logowania ma czytelny komunikat o blokadzie popupów');
 assert(html.includes('popup_closed_by_user')&&html.includes('Zamknięto okno logowania Google'),'Zamknięcie okna logowania ma czytelny komunikat');
 assert(html.includes('role="alert"'),'Status błędu ma być widoczny w Centrum Synchronizacji i ustawieniach');
 const centrum=fn('odswiezCentrumSyncUI');
 assert(!centrum.includes('closeModal("modalCentrumSync");\n    if(typeof gdriveZaloguj'),'Centrum nie może zamykać się przed logowaniem');
 assert(centrum.includes('await gdriveZaloguj()'),'Logowanie z Centrum ma czekać na wynik przy otwartym modalu');
 const token=fn('gdriveZapewnijWaznyToken');
 assert(token.includes('180000'),'Limit dokończenia logowania ma dać czas użytkownikowi');
 assert(token.includes("prompt: wymusZgode ? 'consent' : ''"),'Zwykłe łączenie ma używać prompt: \'\' zamiast wymuszania zgody');
 assert(!html.includes('gdriveZaloguj(true)'),'Żadne wywołanie logowania nie może wymuszać zgody');
});
test('v851: karta historii zmian i wpis w CHANGELOG zachowane',()=>{
 assert(html.includes('<span class="cl-ver-num">v851</span>'),'Historia zmian w aplikacji ma kartę v851');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('## 5.0 — 2026-12-23 (Naprawa łączenia z Dyskiem Google — v851)'),'CHANGELOG ma wpis v851');
});
test('v852: nagłówek na całą szerokość, pasek ikon pod nim, bez ciemnego prostokąta',()=>{
 const iHeader=html.indexOf('<header id="appHeader">'),iBody=html.indexOf('<div id="appBody">'),iSidebar=html.indexOf('<aside id="modernSidebar">'),iMain=html.indexOf('<div id="appMainContent">');
 assert(iHeader>0&&iHeader<iBody&&iBody<iSidebar&&iSidebar<iMain,'Nagłówek ma być pierwszym elementem kontenera, pasek ikon i treść w wierszu pod nim');
 assert(!html.includes('#modernSidebar::before'),'Ciemny prostokąt nad paskiem ikon ma być usunięty');
 assert(!html.includes('max(82px'),'Stała wysokość 82 px narożnika ma zniknąć');
 assert(html.includes('#appBody {'),'Wiersz pod nagłówkiem ma mieć własną regułę');
 assert(/flex-direction: column;\n  width: 100%;/.test(html),'Kontener aplikacji ma układać nagłówek nad wierszem treści');
});
test('v852: drawer przy dzieleniu ekranu bez pustego pasa',()=>{
 assert(html.includes('@media (min-width: 901px) {\n  html.ipad-standalone #modernSidebar'),'Pozycjonowanie względne paska iPada tylko przy szerokim oknie');
 assert(!/@media \(max-width: 900px\) \{[\s\S]{0,200}html\.is-ipad #modernSidebar \{[^}]*position: relative/.test(html),'Reguła iPadowa nie może nadpisywać drawera przy <=900 px');
 assert(html.includes('transform: translateX(-105%) !important'),'Drawer ma być wysuwany spoza ekranu');
 assert(html.includes('body.mobile-sidebar-open #modernSidebar'),'Otwarty drawer ma wjeżdżać na ekran');
 assert(html.includes('transform:translateX(-105%)!important;\n    width:280px!important'),'Zwinięty tryb ikon nie może zwężać drawera');
 assert(html.includes('window.innerWidth > 900 && document.body.classList.contains("mobile-sidebar-open")'),'Poszerzenie okna ma zamykać drawer');
});
test('v852: przyciski nagłówka nie nachodzą na siebie',()=>{
 assert(html.includes('"menu search search search search new"'),'Siatka nagłówka <=900 px: pierwszy rząd');
 assert(html.includes('"all centrum sort sort hist font"'),'Siatka nagłówka <=900 px: osobne komórki Wszystkie i Centrum/Notatki');
 assert(html.includes('header#appHeader #btnHeaderWrocDoNotatek:not([hidden]){grid-area:centrum!important;'),'Przycisk Notatki ma własną komórkę siatki');
 assert(html.includes('header #btnHeaderWrocDoNotatek:not([hidden]){grid-area:centrum!important;}'),'Na telefonie Notatki nie dzielą komórki z Wszystkie');
 assert(!html.includes('@container jwstudy-main'),'Container query nagłówka zastąpione progiem szerokości okna');
 assert(html.includes('grid-template-columns:44px 44px minmax(0,1fr) auto auto!important'),'Kompaktowa siatka Slide Over/telefonu mieści cele dotykowe 44 px');
});
test('v852: niższa karta powitalna, karta historii i wpis CHANGELOG zachowane',()=>{
 assert(html.includes('width: 72px;\n  height: 72px;\n  min-width: 72px;'),'Awatar karty powitalnej ma 72 px');
 assert(html.includes('.cenUserHeroRight {\n  display: flex;\n  flex-direction: row;'),'Data i plan czytania w jednym rzędzie');
 assert(html.includes('padding: 12px 18px 10px;'),'Karta powitalna ma ciaśniejsze odstępy');
 assert(html.includes('<span class="cl-ver-num">v852</span>'),'Historia zmian w aplikacji ma kartę v852');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('## 5.0 — 2026-12-23 (Poprawki układu — v852)'),'CHANGELOG ma wpis v852');
});
test('v853: nagłówek iPada w pionie pogrupowany, bez rozstrzelenia',()=>{
 assert(html.includes('@media (min-width:768px) and (max-width:1100px) and (orientation:portrait)'),'Siatka nagłówka dla pionowego iPada 768-1100 px');
 assert(html.includes('"menu search search search new new"'),'Rząd 1: menu, wyszukiwarka, Nowa notatka nad grupą prawą');
 assert(html.includes('"all centrum sort . hist font"'),'Rząd 2: grupa lewa, pusty odstęp, grupa prawa');
 assert(html.includes('header#appHeader:not(:has(#sortSel:not([hidden])))'),'Bez sortowania kolumna sortowania znika');
 assert(html.includes('body.centrum-open header#appHeader{'),'W Centrum (sortowanie ukryte klasą) kolumna sortowania też znika');
 assert(html.includes('"all centrum . hist font"'),'Bez sortowania grupa lewa zostaje zwarta');
 assert(html.includes('header#appHeader #btnNew{grid-area:new!important;justify-self:end;'),'Nowa notatka w pierwszym rzędzie przy prawej krawędzi');
});
test('v853: większa ikona JW Study w pasku ikon i wersja podbita wszędzie',()=>{
 assert(html.includes('.sidebar-logo{width:44px;height:44px;border-radius:11px}'),'Ikona JW ma 44 px');
 assert(html.includes('<img src="icon-192.png" width="44" height="44" class="sidebar-logo"'),'Ikona JW z zasobu 192 px w rozmiarze 44 px');
 assert(html.includes('font-size:9.5px!important'),'Etykieta wersji pod ikoną czytelniejsza');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma być v878');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma być 5.0 (v876)');
 assert(html.includes('<span class="cl-ver-num">v853</span>'),'Historia zmian w aplikacji ma kartę v853');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('## 5.0 — 2026-12-23 (Nagłówek w pionie i większa ikona — v853)'),'CHANGELOG ma wpis v853');
});

test('v854: dolny pasek karty przyjmuje kolor tła notatki',()=>{
 assert(html.includes('#noteList.v-tablica .ncard.wydUbrana.wlasneTlo .wydStopka{'),'Stopka karteczki ma regułę dla własnego tła');
 assert(html.includes('background:color-mix(in srgb,var(--tloKarty) 90%,var(--tekstKarty) 10%)'),'Stopka bierze kolor tła notatki');
 assert(html.includes('.ncard.wlasneTlo .ntools{\n  background:color-mix(in srgb,var(--tloKarty)'),'Pasek w widoku listy też bierze kolor tła');
 assert(html.includes('#noteList.v-tablica .ncard.wydUbrana.wlasneTlo .wydDzialanie{\n  color:var(--tekstKarty)'),'Napisy stopki biorą czytelny kolor tekstu karty');
});
test('v854: każdy blok wyróżniony ma tło, ramkę, kolor i ikonę także zagnieżdżony',()=>{
 assert(html.includes('.ncontent div.callout{'),'Styl bloku nie wymaga bezpośredniego dziecka .ncontent');
 assert(html.includes('border:1px solid color-mix(in srgb,var(--callout) 38%,transparent)'),'Blok ma ramkę');
 assert(html.includes('background:color-mix(in srgb,var(--callout) 9%,var(--panel))'),'Blok ma tło w kolorze funkcji');
 for(const [typ,kolor] of [['goal','#4f46e5'],['gem','#0d9488'],['important','#dc2626'],['conclusion','#a16207'],['question','#d97706'],['example','#2563eb']]){
  assert(html.includes(`.ncontent div.callout-${typ}{--callout:${kolor};`),'Blok '+typ+' ma własny kolor '+kolor);
  assert(html.includes(`#ebPop .calloutIco-${typ}{--callout:${kolor}}`),'Ikona menu bloku '+typ+' ma kolor funkcji');
  assert(html.includes(`data-ins="callout:${typ}"><span class="calloutIco calloutIco-${typ}"`),'Menu wstawiania ma graficzną ikonę bloku '+typ);
 }
 assert(html.includes('#ebPop .calloutIco{'),'Kafelek ikony menu ma własny styl');
 assert(html.includes('html[data-theme="dark"] .ncontent div.callout,'),'Bloki mają wariant motywu ciemnego');
 assert(html.includes('html[data-theme="oled"] .ncontent div.callout{'),'Bloki mają wariant OLED');
});
test('v854: sanityzator zachowuje klasy bloków, także stare bez klasy bazowej',()=>{
 const c=context();
 for(const typ of ['goal','gem','important','conclusion','question','example']){
  assert(c.sanitize(`<div class="callout callout-${typ}"><b>X</b> treść</div>`).includes(`callout callout-${typ}`),'Sanityzator przepuszcza blok '+typ);
  assert(c.sanitize(`<div class="callout-${typ}">treść</div>`).includes(`callout callout-${typ}`),'Stara klasa callout-'+typ+' bez bazy też przechodzi');
  assert(c.sanitize(`<div><div class="callout callout-${typ}">zagnieżdżony</div></div>`).includes(`callout-${typ}`),'Zagnieżdżony blok '+typ+' przechodzi');
 }
 assert(c.sanitize('<div class="callout-idea">wniosek</div>').includes('callout-conclusion'),'Dawne callout-idea mapuje się na Wniosek');
 assert(c.sanitize('<blockquote class="callout-werset">werset</blockquote>').includes('callout-werset'),'Blok cytatu wersetu zachowuje klasę');
 assert(html.includes('callout-(goal|gem|important|conclusion|question|example|idea|werset)'),'Sanityzator wklejania rozpoznaje bloki DIV');
});
test('v854: wersja podbita wszędzie, karta historii i wpis CHANGELOG',()=>{
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma być v878');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma być 5.0 (v876)');
 assert(html.includes('<span class="cl-ver-num">v854</span>'),'Historia zmian w aplikacji ma kartę v854');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('## 5.0 — 2026-12-23 (Dolny pasek w kolorze notatki i bloki wyróżnione — v854)'),'CHANGELOG ma wpis v854');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma być 5.0 (v876)');
 assert(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes("const BUILD = 'v921';"),'sw.js BUILD ma być v878');
});

test('v855: wysyłanie dużego pliku synchronizacji kawałkami (resumable)',()=>{
 const zapisz=fn('gdriveZapiszPlik');
 assert(zapisz.includes('blob.size > GDRIVE_KAWAŁEK_BAJTOW'),'Duży plik ma iść resumable, mały prostym uploadem');
 assert(html.includes('const GDRIVE_KAWAŁEK_BAJTOW = 2 * 1024 * 1024;'),'Kawałek wysyłki ma 2 MiB (wielokrotność 256 KiB)');
 const wyslij=fn('gdriveWyslijResumable');
 assert(wyslij.includes('uploadType=resumable'),'Sesja wysyłania ma być resumable');
 assert(wyslij.includes('"X-Upload-Content-Length": String(total)'),'Start sesji deklaruje rozmiar pliku');
 assert(wyslij.includes('"Content-Range": "bytes " + offset'),'Kawałki mają nagłówek Content-Range z offsetem');
 assert(wyslij.includes('res.status === 308'),'Odpowiedź 308 Resume Incomplete jest obsługiwana');
 assert(wyslij.includes('_gdriveZapytajOffset(sesjaUrl, total)'),'Po błędzie aplikacja pyta Google o potwierdzony offset');
 assert(wyslij.includes('GDRIVE_LIMIT_KAWALKA_MS'),'Limit czasu dotyczy kawałka, nie całości');
 assert(html.includes('const GDRIVE_LIMIT_KAWALKA_MS = 120000;'),'Limit kawałka to 120 s');
 assert(wyslij.includes('bledy > 6'),'Kawałek jest ponawiany kilka razy przed poddaniem się');
 assert(wyslij.includes('onPostep(offset, total)'),'Postęp wysyłania raportowany w bajtach');
 assert(!zapisz.includes('"wysyłanie danych");'),'Wysyłanie nie ma już sztywnego limitu 45 s na całość');
});
test('v855: pobieranie strumieniowe z limitem braku aktywności i postępem',()=>{
 const pobierz=fn('gdrivePobierzTresc');
 assert(pobierz.includes('res.body.getReader()'),'Pobieranie ma być strumieniowe');
 assert(pobierz.includes('45000'),'Limit braku aktywności przy pobieraniu to 45 s');
 assert(pobierz.includes('Pobieranie z Dysku Google zatrzymało się na 45 s'),'Komunikat mówi o zatrzymaniu, nie o przekroczeniu całości');
 assert(pobierz.includes('onPostep(pobrano, total)'),'Postęp pobierania raportowany w bajtach');
 assert(html.includes('postepPobierania'),'Synchronizacja pokazuje postęp pobierania w MB');
 assert(html.includes('postepWysylania'),'Synchronizacja pokazuje postęp wysyłania w MB i procentach');
});
test('v855: timeout małego żądania ponawiany, komunikaty z podpowiedzią',()=>{
 const fetchFn=fn('gdriveFetch');
 assert(!fetchFn.includes('throw new Error("Przekroczono "'),'Abort nie kończy już synchronizacji od razu');
 assert(fetchFn.includes('Sprawdź połączenie z internetem i spróbuj ponownie'),'Komunikat timeoutu ma podpowiedź');
 assert(html.includes('"wyszukiwanie pliku", 30000'),'Wyszukiwanie pliku ma limit 30 s i ponowienia');
 const sync=fn('gdriveSyncTeraz');
 assert(sync.includes('aby spróbować ponownie'),'Błąd synchronizacji mówi, jak ponowić jednym kliknięciem');
 assert(sync.includes('finally {'),'Stan pracuje zwalniany w finally');
});
test('v855: wersja podbita wszędzie, karta historii i wpis CHANGELOG',()=>{
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma być v878');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma być 5.0 (v876)');
 assert(html.includes('<span class="cl-ver-num">v855</span>'),'Historia zmian w aplikacji ma kartę v855');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('## 5.0 — 2026-12-23 (Synchronizacja dużych plików bez limitu 45 s — v855)'),'CHANGELOG ma wpis v855');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma być 5.0 (v876)');
 assert(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes("const BUILD = 'v921';"),'sw.js BUILD ma być v878');
});

test('v856: brak mostu klawiatury i programowego fokusu po powrocie',()=>{
 assert(!html.includes('przygotujMostKlawiaturyIPad'),'Most klawiatury (proxy) ma być usunięty');
 assert(!html.includes('wylaczMostKlawiaturyIPad'),'Nie może zostać martwy kod wyłączania proxy');
 assert(!html.includes('_ipadProxy'),'Nie może zostać ukryta textarea proxy');
 assert(!html.includes('window._jwIpadProxyActive = true'),'Proxy nie może być aktywowane');
 const deb=fn('odblokujWiszaceAkcjePoPowrocieDebounced');
 assert(!deb.includes('.blur('),'Powrót nie może robić blur() na edytorze');
 assert(!deb.includes('.focus('),'Powrót nie może fokusować programowo żadnego pola');
 assert(deb.includes('odblokujWiszaceAkcjePoPowrocie()')&&deb.includes('przywrocStanEdycjiPoPowrocie()'),'Odblokowanie akcji i przywrócenie scrolla zostają');
 const przywroc=fn('przywrocStanEdycjiPoPowrocie');
 assert(przywroc.includes('pole.getAttribute("contenteditable") !== "true"'),'contentEditable ustawiane tylko, gdy jeszcze nie jest ustawione');
 assert(!przywroc.includes('.focus(')&&!przywroc.includes('.blur('),'Przywracanie stanu nie dotyka fokusu');
});
test('v856: dotknięcie natywne, bez handlera capture blur/focus',()=>{
 assert(!html.includes('reaktywujPolePoDotknieciu'),'Handler dotyku capture ma być usunięty');
 assert(!html.includes('addEventListener("touchstart", reaktywuj'),'Brak touchstart capture reaktywującego pole');
});
test('v856: okno nowej notatki bez contenteditable na inpucie tytułu',()=>{
 const odblokuj=fn('odblokujWiszaceAkcjePoPowrocie');
 assert(odblokuj.includes('el.tagName !== "INPUT"'),'Powrót nie ustawia contenteditable na zwykłym inpucie (#nnTitle)');
 assert(odblokuj.includes('$("nnTitle")')&&odblokuj.includes('$("nnContent")'),'Powrót obejmuje tytuł i treść nowej notatki');
 assert(html.includes("#modalNew.show #nnContent[contenteditable='true']"),'Bezpiecznik keydown obejmuje treść nowej notatki');
});
test('v856: brak handlera insertText kradnącego znaki z tytułu',()=>{
 assert(!html.includes('execCommand("insertText", false, e.key)'),'Znak z klawiatury ma wstawiać natywnie WebKit, nie handler keydown');
 assert(html.includes('proxyKlawiatury:false'),'Diagnostyka [2A] raportuje brak proxy');
});
test('v856: wersja podbita wszędzie, karta historii i wpis CHANGELOG',()=>{
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma być v878');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma być 5.0 (v876)');
 assert(html.includes('<span class="cl-ver-num">v856</span>'),'Historia zmian w aplikacji ma kartę v856');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('## 5.0 — 2026-12-23 (Klawiatura zewnętrzna na iPadzie po powrocie do aplikacji — v856)'),'CHANGELOG zachowuje wpis v856');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma być 5.0 (v876)');
 assert(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes("const BUILD = 'v921';"),'sw.js BUILD ma być v878');
});

test('v857: czyste zamknięcie sesji przy ukryciu tylko na iOS i w edycji',()=>{
 const zamknij=fn('zamknijSesjeKlawiaturyPrzedTlem');
 assert(zamknij.includes('czyIOSdoKlawiatury()'),'Blur przy ukryciu tylko na iOS/iPadOS');
 assert(zamknij.includes('kbPoleAktywneEdycji(active)'),'Blur tylko aktywnego pola edycji');
 assert(zamknij.includes('_kbWymagaWznowienia = {'),'Ustawiana jest flaga wznowienia z polem i offsetem');
 assert(zamknij.includes('zapiszDiagEdytora("kb-hide-blur"'),'Marker kb-hide-blur w diagnostyce');
 assert(zamknij.includes('active.blur()'),'Sesja zamykana czystym blur()');
 assert(html.includes('zapiszStanEdycjiPrzedTlem(); zamknijSesjeKlawiaturyPrzedTlem();'),'Blur dopiero po zapisie stanu (pagehide i visibilitychange)');
 const ios=fn('czyIOSdoKlawiatury');
 assert(ios.includes('iPad|iPhone|iPod')&&ios.includes('maxTouchPoints > 1'),'Wykrywanie iPadOS także przy UA macOS');
});
test('v857: przycisk Wznów pisanie po powrocie, klik w geście odtwarza kursor',()=>{
 assert(html.includes('#kbWznowPisanie{position:fixed'),'Przycisk ma style pływające nad dolną belką');
 assert(html.includes('min-height:44px'),'Cel dotykowy przycisku min. 44 px');
 const pokaz=fn('kbPokazPrzyciskWznowienia');
 assert(pokaz.includes('Wznów pisanie'),'Przycisk ma czytelny napis');
 assert(pokaz.includes('kbWznowPisanieKlik'),'Klik przycisku podpięty do wznowienia');
 const klik=fn('kbWznowPisanieKlik');
 assert(klik.includes('rozrusznik.focus({preventScroll:true})'),'Klik synchronicznie fokusuje rozrusznik w geście');
 assert(klik.includes('kbOdtworzKursor(nowy)'),'Transfer odtwarza kursor z offsetu');
 assert(klik.includes('zapiszDiagEdytora("kb-resume-button"'),'Marker kb-resume-button');
 assert(klik.includes('NIE czyscimy stanu przy focusin'),'v858: stan nie czyszczony przy kliku/focusin, przycisk do pierwszego znaku');
 const odtworz=fn('kbOdtworzKursor');
 assert(odtworz.includes('setSelectionRange'),'Tytuł nowej notatki odtwarza zaznaczenie przez setSelectionRange');
 assert(odtworz.includes('kbUstawZaznaczenieOffset'),'Treść odtwarza kursor bez dodatkowego focus()');
 const deb=fn('odblokujWiszaceAkcjePoPowrocieDebounced');
 assert(deb.includes('kbPoPowrociePokazWznowienie()'),'Powrót pokazuje przycisk zamiast fokusować programowo');
 assert(!deb.includes('.focus(')&&!deb.includes('.blur('),'Powrót nadal bez programowego focus/blur');
 const powrot=fn('kbPoPowrociePokazWznowienie');
 assert(powrot.includes('zapiszDiagEdytora("kb-return"'),'Marker kb-return');
});
test('v857/v858: focusin nie chowa przycisku, fallback zombie tylko przy fladze',()=>{
 assert(html.includes('_kbWymagaWznowienia.focusinPoPowrocie = true'),'focusin na polu odnotowywany, stan zostaje do pierwszego znaku');
 assert(html.includes('zapiszDiagEdytora("kb-resume-click-blurfocus"'),'Marker fallbacku zombie');
 assert(html.includes('if(!_kbWymagaWznowienia || _kbWymagaWznowienia.focusinPoPowrocie) return;'),'Fallback tylko przy fladze i bez focusin po powrocie');
 assert(html.includes('_kbPointerDownAktywne !== pole'),'Fallback tylko, gdy element był już aktywny przy pointerdown');
 assert(html.includes('kbWznowPisanieKlik();'),'Fallback uruchamia sekwencję rozrusznika zamiast samego blur/focus');
 assert(!html.includes('przygotujMostKlawiaturyIPad')&&!html.includes('_ipadProxy'),'Brak ukrytego proxy także w v857');
});
test('v857: brak mutacji atrybutów aktywnego pola przy powrocie',()=>{
 const auto=fn('zastosujAutokorekteDoElementu');
 assert(auto.includes('el.getAttribute(nazwa) !== wartosc'),'Autokorekta ustawia atrybut tylko, gdy się różni');
 const odblokuj=fn('odblokujWiszaceAkcjePoPowrocie');
 assert(odblokuj.includes('if(el.style.pointerEvents !== "auto")'),'pointerEvents tylko, gdy się różni');
 assert(odblokuj.includes('if(el.hasAttribute("aria-disabled"))'),'aria-disabled zdejmowane tylko, gdy obecne');
 assert(odblokuj.includes('$("nnTitle")')&&odblokuj.includes('$("nnContent")'),'Nowa notatka objęta powrotem');
});
test('v857: wersja podbita wszędzie, karta historii i wpis CHANGELOG',()=>{
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma być v878');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma być 5.0 (v876)');
 assert(html.includes('<span class="cl-ver-num">v857</span>'),'Historia zmian w aplikacji ma kartę v857');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('## 5.0 — 2026-12-23 (Wznowienie pisania na iPadzie po przełączeniu aplikacji — v857)'),'CHANGELOG zachowuje wpis v857');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma być 5.0 (v876)');
 assert(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes("const BUILD = 'v921';"),'sw.js BUILD ma być v878');
});

test('v858: rozrusznik textarea w geście przycisku, bez inputmode',()=>{
 const klik=fn('kbWznowPisanieKlik');
 assert(klik.includes('document.createElement("textarea")'),'Rozrusznik to prawdziwa textarea');
 assert(klik.includes('font-size:16px'),'Rozrusznik font 16 px (bez zoomu iOS)');
 assert(!klik.includes('inputmode'),'Rozrusznik bez inputmode');
 assert(klik.includes('zapiszDiagEdytora("kb858-starter-focus"'),'Marker kb858-starter-focus');
 assert(klik.includes('}, 120);'),'Transfer po ~120 ms');
 assert(klik.includes('_kbWznawianieWToku'),'Wielokrotne kliknięcia nie dublują sekwencji');
 assert(html.includes('function kbUsunRozrusznik()'),'Rozrusznik usuwany po transferze');
 assert(html.includes('#nnContent {\n  display: block;'),'Puste pole treści nowej notatki widoczne i fokusowalne');
});
test('v858: wymiana węzła edytora zachowuje treść, historię i referencje',()=>{
 const wym=fn('kbWymienWezelEdytora');
 assert(wym.includes('pole.cloneNode(true)'),'Świeży klon węzła edytora');
 assert(wym.includes('pole.replaceWith(nowy)'),'Wymiana węzła w DOM');
 assert(wym.includes('histStart(nowaTresc)'),'Listenery historii podpięte do nowego węzła');
 assert(wym.includes('histMapa.set(nowaTresc, staraHist)'),'Stos cofania przeniesiony na nowy węzeł');
 assert(wym.includes('_stanEdycjiPoPowrocie.ce = nowy'),'Referencja stanu powrotu zaktualizowana');
 assert(wym.includes('outlineCe = nowy'),'Referencja spisu treści zaktualizowana');
 assert(wym.includes('scrollEl.scrollTop = scrollTop'),'Scroll zachowany przy wymianie');
 assert(wym.includes('zapiszDiagEdytora("kb858-node-replaced"'),'Marker kb858-node-replaced');
 assert(wym.includes('pole.tagName === "INPUT"'),'Tytuł nowej notatki (input) bez wymiany');
 const klik=fn('kbWznowPisanieKlik');
 assert(klik.includes('kbWymienWezelEdytora(cel)'),'Klik wymienia węzeł po rozruszniku');
 assert(klik.includes('nowy.focus({preventScroll:true})'),'Transfer fokusu do nowego węzła');
 assert(klik.includes('zapiszDiagEdytora("kb858-transfer"'),'Marker kb858-transfer');
 const hist=fn('histStart');
 assert(hist.includes('karta._hasHistKeyListener'),'Listener cofania karty nie dubluje się po wymianie węzła');
 assert(hist.includes('karta.querySelector(".ncontent")'),'Listenery historii pracują na aktualnym węźle');
});
test('v858: przycisk do pierwszego znaku, markery autosave',()=>{
 assert(html.includes('zapiszDiagEdytora("kb858-first-keydown"'),'Marker pierwszego znaku');
 assert(html.includes('["keydown","beforeinput","input"]'),'Pierwszy znak wykrywany z keydown/beforeinput/input');
 const save=fn('saveNote');
 assert(save.includes('zapiszDiagEdytora("kb-autosave"'),'Marker kb-autosave w saveNote');
 const szkic=fn('szkicZapisz');
 assert(szkic.includes('zapiszDiagEdytora("kb-autosave"'),'Marker kb-autosave w szkicZapisz');
 assert(!html.includes('focusout zapisze treść (commitLiveEdit)'),'Nieścisły komentarz o commitLiveEdit poprawiony');
});
test('v858: wersja podbita wszędzie, karta historii i wpis CHANGELOG',()=>{
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma być v878');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma być 5.0 (v876)');
 assert(html.includes('<span class="cl-ver-num">v858</span>'),'Historia zmian w aplikacji ma kartę v858');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('## 5.0 — 2026-12-25 (Tekst dzienny — v863)'),'CHANGELOG ma wpis v863 na górze');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma być 5.0 (v876)');
 assert(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes("const BUILD = 'v921';"),'sw.js BUILD ma być v878');
});

test('v859: zmiana motywu przelicza nadpisania kolorów i colorScheme',()=>{
 const at=fn('applyTheme');
 assert(at.includes('document.documentElement.dataset.theme = resolved'),'applyTheme ustawia motyw');
 assert(at.includes('document.documentElement.style.colorScheme'),'applyTheme aktualizuje colorScheme');
 assert(at.includes('(resolved==="dark" || resolved==="oled") ? "dark" : "light"'),'colorScheme zgodny z motywem');
 assert(at.includes('if(typeof applyColors === "function") applyColors();'),'applyTheme przelicza kolory dla nowego motywu');
 const st=html.slice(html.indexOf('function setTheme('), html.indexOf('function setTheme(')+120);
 assert(st.includes('applyTheme()'),'setTheme idzie przez applyTheme (menu i ustawienia)');
 assert(html.includes('if(themeMode==="auto") applyTheme();'),'Motyw systemowy też przez applyTheme');
});
test('v859: motyw czytnika nie zostaje poza czytnikiem, wersja v859',()=>{
 const at=fn('applyTheme');
 assert(at.includes('delete document.documentElement.dataset.readerTheme'),'applyTheme czyści zaległy motyw czytnika z html');
 assert(at.includes('delete document.body.dataset.readerTheme'),'applyTheme czyści zaległy motyw czytnika z body');
 assert(at.includes('classList.contains("fs-open")'),'Czyszczenie tylko poza czytnikiem');
 assert(html.includes('<span class="cl-ver-num">v859</span>'),'Historia zmian w aplikacji ma kartę v859');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma być v878');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma być 5.0 (v876)');
 assert(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes("const BUILD = 'v921';"),'sw.js BUILD ma być v878');
});

test('v860: ikona JW przy ≤900 px zamyka drawer, przy >900 zwija pasek',()=>{
 const i=html.indexOf('sidebarBrand.addEventListener("click"');
 assert(i>0,'Handler kliknięcia ikony istnieje');
 const handler=html.slice(i,i+900);
 assert(handler.includes('if (window.innerWidth > 900)'),'Próg 900 px w handlerze ikony');
 assert(handler.includes('toggleSidebar();'),'Szerokie okno: zwijanie/rozwijanie paska');
 assert(handler.includes('toggleMobileSidebar(false);'),'Dzielony ekran: ikona zamyka drawer');
 assert(handler.includes('closest("#sidebarBrandVer'),'Etykieta wersji nadal otwiera historię zmian');
 assert(handler.includes('closest("#sidebarCloseBtn")'),'Przycisk zamykania drawera pomijany przez handler marki');
 const kbStart=html.indexOf('(e.ctrlKey || e.metaKey)', html.indexOf('initSidebarEvents')); const kb=html.slice(kbStart, kbStart+700);
 assert(kb.includes('window.innerWidth > 900'),'Skrót Ctrl/Cmd+B też rozróżnia próg 900 px');
 assert(kb.includes('toggleMobileSidebar(false)'),'Skrót w dzielonym ekranie zamyka drawer');
 assert(html.includes('#appContainer.sidebar-collapsed #modernSidebar{\n    transform:translateX(-105%)!important;'),'Zwinięty pasek nie zostaje na ekranie po zwężeniu okna');
 assert(html.includes('#appContainer.mobile-sidebar-open.sidebar-collapsed #modernSidebar{transform:translateX(0)!important;}'),'Otwarty drawer pokazuje się mimo stanu zwiniętego');
});
test('v862: wersja podbita wszędzie, karta historii i wpis CHANGELOG',()=>{
 assert(html.includes('<span class="cl-ver-num">v862</span>'),'Historia zmian w aplikacji ma kartę v862');
 assert(html.includes('<span class="cl-ver-num">v861</span>'),'Historia zmian zachowuje kartę v861');
 assert(html.includes('<span class="cl-ver-num">v860</span>'),'Historia zmian zachowuje kartę v860');
 assert(html.includes('<span class="cl-ver-num">v859</span>'),'Historia zmian zachowuje kartę v859');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma być v878');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'Data buildu 2026-12-28');
 assert(html.includes('id="mobileMenuVerBadge">v921<'),'Etykieta wersji przy menu v878');
 assert(html.includes('id="sidebarMiniVer">v921<'),'Etykieta wersji przy ikonie v878');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('## 5.0 — 2026-12-25 (Tekst dzienny — v863)'),'CHANGELOG ma wpis v863 na górze');
 assert(changelog.includes('## 5.0 — 2026-12-25 (Wyszukiwanie na wierzchu i rok w nawykach — v861)'),'CHANGELOG zachowuje wpis v861');
 assert(changelog.includes('## 5.0 — 2026-12-24 (Pasek boczny w dzielonym ekranie — v860)'),'CHANGELOG zachowuje wpis v860');
 assert(changelog.includes('## 5.0 — 2026-12-23 (Tryb dzienny po trybie nocnym — v859)'),'CHANGELOG zachowuje wpis v859');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma być 5.0 (v876)');
 assert(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes("const BUILD = 'v921';"),'sw.js BUILD ma być v878');
});

test('v861: dropdown wyszukiwania nad paskiem bocznym',()=>{
 assert(html.includes('header{ z-index:101; }'),'Nagłówek nad paskiem bocznym (z-index:100)');
 assert(html.includes('header #searchSug{ z-index:102; }'),'Dropdown wyszukiwania nad paskiem');
 assert(html.includes('#dropdown{ z-index:100020 !important; }'),'Pozostałe dropdowny nadal najwyżej');
});
test('v861: widok roku nawyków z historii c.history',()=>{
 const pod=fn('_centrPodsumowanieRokuNawyku');
 const c=vm.createContext({console,Date});
 vm.runInContext(pod,c);
 const hist={'2025-01-01':true,'2025-01-02':true,'2025-12-31':true,'2026-06-15':true,'2025-03-03':false};
 const r=c._centrPodsumowanieRokuNawyku(hist,2025);
 assert.equal(r.wykonane,3,'Wykonane dni tylko z danego roku');
 assert.equal(r.minelo,365,'Rok przeszły liczony w całości');
 assert.equal(r.perMiesiac[0],2,'Styczeń: 2 dni');
 assert.equal(r.perMiesiac[11],1,'Grudzień: 1 dzień');
 assert.equal(r.pct,1,'Procent roku');
 const rok=fn('_centrPokazRokNawyku');
 assert(rok.includes('data-cel-kal-rok-prev'),'Nawigacja: poprzedni rok');
 assert(rok.includes('data-cel-kal-rok-next'),'Nawigacja: następny rok');
 assert(rok.includes('data-cel-kal-miesiac'),'Miesiąc w roku otwiera widok miesiąca');
 assert(html.includes('data-cel-kal-widok="rok"'),'Przełącznik Miesiąc/Rok');
 assert(html.includes('data-cel-kalendarz="'),'Widoczny przycisk kalendarza na karcie nawyku');
 assert(html.includes('_centrHabitKalWidok === "rok"'),'Modal kalendarza renderuje widok roku');
});

test('v862: dolny pasek karty nawyku mieści się w karcie',()=>{
 assert(html.includes('<style id="v862-poprawki">'),'Warstwa CSS v862 istnieje');
 assert(html.includes('.cenCelActionsRow .cenCelPrimaryBtn{'),'Reguła przycisku głównego w pasku akcji');
 assert(html.includes('flex:1 1 auto; min-width:0; height:40px;'),'Przycisk główny może się zwężać poniżej etykiety');
 assert(html.includes('text-overflow:ellipsis;'),'Etykieta przycina się wielokropkiem w skrajnie wąskiej karcie');
 assert(html.includes('.cenCelActionsRow .cenCelIconBtn{'),'Reguła przycisku menu w pasku akcji');
 assert(html.includes('width:40px; height:40px; min-width:40px; min-height:40px; flex-shrink:0;'),'Menu ••• zawsze w całości, cel dotykowy 40 px');
 assert(html.includes('.cenCelActionsRow .cenCelSecBtn{ height:40px; min-width:40px;'),'Przyciski boczne min. 40x40 px');
 assert(html.includes('✓ Wykonano dziś'),'Etykieta wykonania skrocona w v900');
});

test('v863: karta tekstu dziennego na ekranie powitalnym',()=>{
 assert(html.includes('<style id="v863-poprawki">'),'Warstwa CSS v863 istnieje');
 assert(html.includes('_tekstDziennyKartaHtml'),'Karta tekstu dziennego renderowana');
 assert(html.includes('wol.jw.org/pl/wol/dt/r12/lp-p/'),'Link do dzisiejszego tekstu na WOL');
 assert(html.includes('jw_tekst_dzienny_v1'),'Zapis lokalny per dzień');
 assert(html.includes("data-cakcja=\"tekst-dzienny-zapisz\"")||html.includes('tekst-dzienny-zapisz'),'Zapis wklejonego wersetu');
 assert(html.includes('Otwórz w JW Library'),'Przycisk otwierania w JW Library');
});

test('v864: tekst dzienny otwiera JW Library na bieżący dzień',()=>{
 assert(html.includes('alias=daily-text&date='),'Link finder z aliasem daily-text i datą');
 assert(html.includes('wtlocale=P&prefer=lang&alias=daily-text'),'Polski wtlocale=P w linku tekstu dziennego');
 assert(html.includes('_tekstDziennyDataYYYYMMDD'),'Data w formacie YYYYMMDD');
 assert(html.includes('td-btn primary jwl-ref'),'Przycisk przez mechanizm jwl-ref/openUrlJWL jak odnośniki biblijne');
 assert(html.includes('_tekstDziennyUrlStrona'),'Link zapasowy na stronę jw.org');
 assert(html.includes('Otwórz w JW Library'),'Etykieta przycisku po polsku');
});

test('v865: lekki precache i brak duplikatu index w cache',()=>{
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 const core=/const CORE = \[([\s\S]*?)\];/.exec(sw)[1];
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 for(const p of ['./public/audio/las-ambient.mp3','./public/images/bible-journey/forest-night.webp','./lib/jszip.min.js','./lib/sql-wasm.wasm','./icon-1024.png']){
   assert(!core.includes(p),'CORE bez ciężkiego zasobu '+p);
   assert(opt.includes(p),'OPTIONAL zawiera '+p+' (zapis przy pierwszym użyciu)');
 }
 for(const p of ['./index.html','./search-worker.js','./manifest.webmanifest']) /* v870: jesus-plan-data.js poza precache, w OPTIONAL */
   assert(core.includes(p),'CORE nadal zawiera '+p);
 assert(!sw.includes("c.put('./'"),'Bez drugiej kopii index.html pod ./');
 assert(sw.includes('nowy.match(sciezka)'),'Migracja zasobów opcjonalnych ze starego cache przy aktualizacji');
 assert(!/addEventListener\('install'[\s\S]*?skipWaiting/.test(sw.split("addEventListener('activate'")[0].split("addEventListener('install'")[1]||''),'Instalacja nadal bez skipWaiting (aktualizacja po zgodzie)');
 assert(html.includes('Promise.all([idbAll("notes"), idbAll("tags")])'),'Boot czyta notatki i etykiety równolegle');
 const rozmiar=[...core.matchAll(/'\.\/([^']+)'/g)].reduce((a,m)=>a+fs.statSync(path.join(root,m[1])).size,0);
 assert(rozmiar<4500000,'Precache CORE poniżej 4,5 MB, jest '+rozmiar);
});


test('v866: import/eksport/kopia w leniwym module poza startem',()=>{
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 const core=/const CORE = \[([\s\S]*?)\];/.exec(sw)[1];
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(!core.includes('modul-plikow'),'CORE bez modułu plików');
 assert(!core.includes('export-engine'),'CORE bez silnika eksportu (leniwy od v866)');
 assert(opt.includes('./modul-plikow.js?v=v921'),'OPTIONAL: moduł z wersją w adresie');
 assert(opt.includes('./export-engine.js?v=v921'),'OPTIONAL: silnik eksportu z wersją w adresie');
 assert(!html.includes('<script src="./export-engine.js"></script>'),'export-engine nie ładuje się przy starcie');
 assert(html.includes('wczytajModulPlikow'),'Zaczep leniwego ładowania w rdzeniu');
 assert(html.includes('Ta funkcja potrzebuje internetu przy pierwszym użyciu'),'Czytelny komunikat przy pierwszym otwarciu offline');
 assert(html.includes('async function exportJson(){ if(await wczytajModulPlikow())'),'Zaczep kopii JSON');
 assert(html.includes('async function openFilePicker(mode){ if(await wczytajModulPlikow())'),'Zaczep importu');
 assert(html.includes('function saveFile(')||html.includes('async function saveFile('),'saveFile zostaje w rdzeniu');
 assert(html.includes('function openUrlJWL('),'openUrlJWL zostaje w rdzeniu (JW Library)');
 const modul=fs.readFileSync(path.join(root,'modul-plikow.js'),'utf8');
 for(const f of ['async function startExport(','async function exportJson(','async function shareBackup(','function otworzCentrumBezpieczenstwa(','window.__modulPlikow'])
   assert(modul.includes(f),'Moduł zawiera '+f);
 assert(!modul.includes('async function saveFile('),'Moduł nie dubluje saveFile z rdzenia');
 const rozmiar=fs.statSync(path.join(root,'index.html')).size;
 assert(rozmiar<3500000,'index.html poniżej 3,5 MB po wydzieleniu, jest '+rozmiar);
});


test('v867: mapy, wersje i różnice w leniwym module poza startem',()=>{
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 const core=/const CORE = \[([\s\S]*?)\];/.exec(sw)[1];
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(!core.includes('modul-map'),'CORE bez modułu map');
 assert(opt.includes('./modul-map.js?v=v921'),'OPTIONAL: moduł map z wersją w adresie');
 assert(html.includes('wczytajModulMap'),'Zaczep leniwego ładowania modułu map w rdzeniu');
 assert(html.includes('async function pokazRoznice(lista){'),'Zaczep rozstrzygania różnic (woła go import z v866)');
 assert(html.includes('async function openHistory(ce){ if(await wczytajModulMap())'),'Zaczep historii wersji');
 assert(html.includes('async function otworzMapeMysli(n, bezKreatora){'),'Zaczep mapy myśli');
 assert(html.includes('function saveVersion('),'Zapis historii wersji zostaje w rdzeniu');
 assert(html.includes('function wersjePrzenies('),'Migracja historii zostaje w rdzeniu');
 const modul=fs.readFileSync(path.join(root,'modul-map.js'),'utf8');
 for(const f of ['function pokazRoznice(','async function openHistory(','function otworzMape(','function rysujMape(','window.otworzMapeMysli','window.__modulMap'])
   assert(modul.includes(f),'Moduł map zawiera '+f);
 assert(!modul.includes('function saveVersion('),'Moduł nie dubluje zapisu historii z rdzenia');
 const rozmiar=fs.statSync(path.join(root,'index.html')).size;
 assert(rozmiar<3350000,'index.html poniżej 3,35 MB po etapie 2, jest '+rozmiar);
});


test('v868: eksport przenosi położenie istniejącej notatki (przypisany werset)',()=>{
 const modul=fs.readFileSync(path.join(root,'modul-plikow.js'),'utf8');
 assert(modul.includes('function polozenieNotatki('),'Wspólny pomocnik położenia dla nowych i istniejących notatek');
 assert(modul.includes('UPDATE Note SET Title=?, Content=?, LastModified=?, LocationId=?, BlockType=?, BlockIdentifier=? WHERE NoteId=?'),'Aktualizacja istniejącej notatki zmienia też LocationId/BlockType/BlockIdentifier');
 assert(modul.includes('SELECT NoteId, Guid, UserMarkId FROM Note'),'Eksport zna powiązanie z podkreśleniem');
 assert(modul.includes('if(gmark[dbId]!=null)'),'Notatka przy podkreśleniu: położenie nietknięte');
 assert(modul.includes('if(n.ed || n.pw)'),'Ręczne przypisanie wersetu (pw) też wyzwala aktualizację położenia');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma być v878');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma być 5.0 (v876)');
});


test('v869: synchronizacja w leniwym module poza startem',()=>{
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 const core=/const CORE = \[([\s\S]*?)\];/.exec(sw)[1];
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(!core.includes('modul-sync'),'CORE bez modułu synchronizacji');
 assert(opt.includes('./modul-sync.js?v=v921'),'OPTIONAL: moduł sync z wersją w adresie');
 assert(html.includes('wczytajModulSync'),'Zaczep leniwego ładowania modułu sync w rdzeniu');
 assert(html.includes('async function otworzCentrumSynchronizacji(){ if(await wczytajModulSync())'),'Zaczep Centrum Synchronizacji');
 assert(html.includes('function syncStart(){'),'Mały zaczep auto-sync zostaje w rdzeniu');
 assert(html.includes('if(!syncWlaczona()) return;'),'Wyłączona synchronizacja nie pobiera modułu przy starcie');
 assert(html.includes('function syncNowyUid(){'),'syncNowyUid zostaje w rdzeniu (zapis notatki)');
 assert(html.includes('function odswiezWskaznikSync(){'),'Kropka statusu zostaje w rdzeniu');
 const modul=fs.readFileSync(path.join(root,'modul-sync.js'),'utf8');
 for(const f of ['function syncStart(','async function syncTeraz(','function otworzCentrumSynchronizacji(','function gdriveWczytajBibliotekeWyprzedzajaco(','window.__modulSync'])
   assert(modul.includes(f),'Moduł sync zawiera '+f);
 assert(modul.includes('drive.appdata'),'Zakres drive.appdata bez zmian');
 assert(modul.includes('gdriveWczytajBibliotekeWyprzedzajaco'),'Preload GIS po otwarciu Centrum (v851)');
 assert(!modul.includes('localStorage.setItem(GDRIVE_K_TOKEN'),'Token Google nie trafia do localStorage');
 const rozmiar=fs.statSync(path.join(root,'index.html')).size;
 assert(rozmiar<3250000,'index.html poniżej 3,25 MB po etapie 3, jest '+rozmiar);
});

test('v870: plany czytania w leniwym module poza startem',()=>{
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 const core=/const CORE = \[([\s\S]*?)\];/.exec(sw)[1];
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(!core.includes('modul-planow'),'CORE bez modułu planów');
 assert(!core.includes('jesus-plan-data'),'CORE bez danych planu Jezusa (poza startem)');
 assert(opt.includes('./modul-planow.js?v=v921'),'OPTIONAL: moduł planów z wersją w adresie');
 assert(opt.includes("'./jesus-plan-data.js'"),'OPTIONAL: dane planu Jezusa bez wersji (migracja ze starego cache)');
 const rdzen=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert(!rdzen.includes('<script src="./jesus-plan-data.js"></script>'),'index.html nie ładuje danych Jezusa przy starcie');
 assert(rdzen.includes('wczytajModulPlanow'),'Zaczep leniwego ładowania modułu planów w rdzeniu');
 assert(rdzen.includes('_CENTR_WIDOKI_PLANOW'),'Router Centrum zna widoki planów');
 assert(rdzen.includes('_centrPlaceholderPlanow()'),'Placeholder widoku planu do czasu wczytania modułu');
 assert(rdzen.includes('function _centrPobierzPlanData('),'Podsumowanie aktywnego planu zostaje w rdzeniu');
 assert(rdzen.includes('function _centrOznaczDzisCzytanieUkonczone('),'Oznaczanie dzisiejszego czytania zostaje w rdzeniu');
 assert(rdzen.includes('function _centrCzyPrzypomnienieWlaczone('),'Czy przypomnienie włączone — zaczep w rdzeniu');
 assert(rdzen.includes('zycie-jezusa-90dni'),'Aktywny plan Jezusa doczytuje dane w tle');
 const modul=fs.readFileSync(path.join(root,'modul-planow.js'),'utf8');
 for(const f of ['function centrWidokCzytanieChrono(','function centrWidokMojePlany(','function _centrPokazModalPrzypomnienia(','function _centrZainicjujPetlePrzypomnien(','window.__modulPlanow'])
   assert(modul.includes(f),'Moduł planów zawiera '+f);
 assert(!modul.includes('const JW_PLAN_REM_KEY'),'Klucze przypomnień tylko w rdzeniu (bez redeklaracji const)');
 const rozmiar=fs.statSync(path.join(root,'index.html')).size;
 assert(rozmiar<3180000,'index.html poniżej 3,18 MB po etapie 4, jest '+rozmiar);
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma być v878');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma być 5.0 (v876)');
 assert(html.includes('<span class="cl-ver-num">v870</span>'),'Historia zmian w aplikacji ma kartę v870');
});

test('v871: cele, nawyki i statystyki Centrum w leniwym module poza startem',()=>{
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 const core=/const CORE = \[([\s\S]*?)\];/.exec(sw)[1];
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(!core.includes('modul-centrum'),'CORE bez modułu Centrum');
 assert(opt.includes('./modul-centrum.js?v=v921'),'OPTIONAL: moduł Centrum z wersją w adresie');
 const rdzen=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert(rdzen.includes('wczytajModulCentrum'),'Zaczep leniwego ładowania modułu Centrum w rdzeniu');
 assert(rdzen.includes('_CENTR_WIDOKI_CENTRUM'),'Router Centrum zna widoki modułu Centrum');
 assert(rdzen.includes('_centrPlaceholderCentrum()'),'Placeholder widoku Centrum do czasu wczytania modułu');
 assert(rdzen.includes('function _centrPobierzCele('),'Odczyt celów z historią zostaje w rdzeniu (mini-karty powitania)');
 assert(rdzen.includes('function _centrZapiszCele('),'Zapis celów zostaje w rdzeniu');
 assert(rdzen.includes('function _centrUstawDzienNawyku('),'Oznaczanie dnia nawyku zostaje w rdzeniu (synchronizacja czytania)');
 assert(rdzen.includes('function _centrObliczPostepTygodniowyNawyku('),'Postęp tygodniowy mini-kart zostaje w rdzeniu');
 assert(rdzen.includes('CentrumCele_v1')&&rdzen.includes('jw_centr_cele_v1'),'Klucze historii nawyków bez zmian');
 assert(rdzen.includes('async function centrumToggleNotatki('),'Zaczep kolejki/skrzynki z menu notatki');
 assert(rdzen.includes('CentrumStoperStan'),'Aktywny stoper doczytuje moduł w tle po starcie');
 const modul=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 for(const f of ['function centrWidokCele(','function _centrPokazKalendarzNawyku(','function _centrPodsumowanieRokuNawyku(','function _centrPokazModalCelu(','function renderCentrumWidok(','function centrStatystyki(','function centrOrganizator(','window.__modulCentrum'])
   assert(modul.includes(f),'Moduł Centrum zawiera '+f);
 assert(!modul.includes('function _centrPobierzCele('),'Moduł nie dubluje odczytu celów z rdzenia');
 assert(!modul.includes('const CEN_IKO'),'Ikony CEN_IKO tylko w rdzeniu (bez redeklaracji const)');
 const rozmiar=fs.statSync(path.join(root,'index.html')).size;
 assert(rozmiar<2980000,'index.html poniżej 2,98 MB po etapie 5, jest '+rozmiar);
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma być v878');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma być 5.0 (v876)');
 assert(html.includes('<span class="cl-ver-num">v871</span>'),'Historia zmian w aplikacji ma kartę v871');
});

test('v872: pelny ekran notatki respektuje motyw aplikacji',()=>{
 const sync=fn('synchronizujMotywCzytnikaZApp');
 assert(sync.includes('readerTheme="app"'),'Synchronizacja ustawia tlo czytnika na Aplikacja');
 assert(sync.includes('lsSet(READER_THEME_KEY,"app")'),'Synchronizacja zapisuje wybor Aplikacja');
 assert(sync.includes('applyReaderTheme()'),'Synchronizacja odswieza otwarty czytnik od razu');
 assert(html.includes('KP+"ReaderThemeV872"'),'Jednorazowe ustawienie tla czytnika po aktualizacji (zapisane jasne tlo nie wraca)');
 const at=fn('applyTheme');
 assert(at.includes('zmianaMotywuApp'),'applyTheme wykrywa zmiane rozwiazanego motywu (menu, ustawienia, system auto)');
 assert(at.includes('_poprzedniMotywApp!==null'),'Pierwsza aplikacja przy starcie nie rusza tla czytnika');
 assert(at.includes('synchronizujMotywCzytnikaZApp()'),'Zmiana motywu synchronizuje czytnik takze przy otwartej notatce');
 const st=html.slice(html.indexOf('function setTheme('), html.indexOf('function setTheme(')+260);
 assert(st.includes('synchronizujMotywCzytnikaZApp()'),'setTheme synchronizuje nawet przy ponownym wyborze tego samego motywu');
 assert(html.includes('<style id="v872-poprawki">'),'Warstwa CSS v872 istnieje');
 assert(html.includes('#modalFs #fsWrap .ncard.wlasneTlo{'),'Wlasny kolor notatki w czytniku ma regule powierzchni');
 assert(html.includes('color-mix(in srgb,var(--bg) 90%,var(--tloKarty) 10%)'),'Kolor notatki jako odcien tla czytnika (w nocy ciemny wariant)');
 assert(html.includes('#modalFs #fsWrap .ncard.wlasneTlo .ncontent'),'Tekst kolorowej notatki w czytniku trzyma kolor motywu');
 assert(html.includes('data-reader-theme="app"'),'Wariant Aplikacja tla czytnika nadal istnieje (osobny wybor w Aa)');
 assert(html.includes('<span class="cl-ver-num">v872</span>'),'Historia zmian w aplikacji ma karte v872');
 assert(html.includes('<span class="cl-ver-num">v871</span>'),'Historia zmian zachowuje karte v871');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma być v878');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'Data buildu 2026-12-28');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma być 5.0 (v876)');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma być v878');
 for(const m of ['modul-plikow','export-engine','modul-map','modul-sync','modul-planow','modul-centrum'])
   assert(sw.includes('./'+m+'.js?v=v921'),'OPTIONAL: '+m+' z wersja v881 w adresie');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Notatka na pełnym ekranie w motywie aplikacji — v872)'),'CHANGELOG ma wpis v872');
});

test('v873: style sekcji w osobnych plikach CSS poza startem',()=>{
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 const core=/const CORE = \[([\s\S]*?)\];/.exec(sw)[1];
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 const rdzen=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert(rdzen.includes('function _wczytajStylModulu('),'Loader stylow sekcji w rdzeniu');
 assert(rdzen.includes('soft-visual-refresh'),'Style sekcji wstawiane przed warstwa soft-visual-refresh (kaskada poznych warstw)');
 for(const sekcja of ['centrum','plany','sync','pliki','mapy']){
   const css=fs.readFileSync(path.join(root,'style-'+sekcja+'.css'),'utf8');
   assert(css.length>2000,'style-'+sekcja+'.css istnieje i ma tresc: '+css.length);
   assert(!core.includes('style-'+sekcja),'CORE bez style-'+sekcja);
   assert(opt.includes('./style-'+sekcja+'.css?v=v921'),'OPTIONAL: style-'+sekcja+' z wersja w adresie');
   assert(rdzen.includes('_wczytajStylModulu(\"'+sekcja+'\")'),'Loader modulu laduje style-'+sekcja);
 }
 const centrum=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const plany=fs.readFileSync(path.join(root,'style-plany.css'),'utf8');
 const pliki=fs.readFileSync(path.join(root,'style-pliki.css'),'utf8');
 const sync=fs.readFileSync(path.join(root,'style-sync.css'),'utf8');
 const mapy=fs.readFileSync(path.join(root,'style-mapy.css'),'utf8');
 assert(centrum.includes('.cenCelCard'),'Style kart nawykow w style-centrum.css');
 assert(plany.includes('.cenPlanCard'),'Style kart planow w style-plany.css');
 assert(pliki.includes('.smart-modal'),'Style inteligentnego importu w style-pliki.css');
 assert(sync.includes('.sync-card-block'),'Style Centrum Synchronizacji w style-sync.css');
 assert(mapy.includes('.histWiersz'),'Style historii wersji w style-mapy.css');
 assert(!rdzen.includes('.cenCelCard{'),'Rdzen bez stylow kart nawykow');
 assert(!rdzen.includes('.cenPlanCard{'),'Rdzen bez stylow kart planow');
 /* powitanie, powloka i pozne warstwy zostaja w rdzeniu (bez FOUC) */
 for(const keep of ['.cenWelcomeCard','.cenTekstDzienny','.cenCentrumShell','id=\"soft-visual-refresh\"','id=\"v861-poprawki\"','id=\"v862-poprawki\"','id=\"v872-poprawki\"','#motywMenu .mm-opt'])
   assert(rdzen.includes(keep),'Rdzen zachowuje '+keep);
 assert(!centrum.includes('.cenWelcomeCard'),'Style powitania nie wyszly z rdzenia');
 const rozmiar=fs.statSync(path.join(root,'index.html')).size;
 assert(rozmiar<2840000,'index.html ponizej 2,84 MB po v921 (migracja pytan w rdzeniu), wczesniej 2,83 MB po etapie 6, v904, v918 i v918 (rysowanie Pencila w rdzeniu), jest '+rozmiar);
 assert(html.includes('const APP_BUILD = \"v921\"'),'APP_BUILD ma byc v881');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v877)');
 assert(html.includes('<span class=\"cl-ver-num\">v873</span>'),'Historia zmian w aplikacji ma karte v873');
 assert(html.includes('<span class=\"cl-ver-num\">v872</span>'),'Historia zmian zachowuje karte v872');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Podział monolitu, etap 6: style sekcji poza startem — v873)'),'CHANGELOG ma wpis v873');
});

test('v874: narzedzia obrazow i kolorowanie w leniwym module poza startem',()=>{
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 const core=/const CORE = \[([\s\S]*?)\];/.exec(sw)[1];
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(!core.includes('modul-obrazow'),'CORE bez modulu obrazow');
 assert(!core.includes('style-obrazy'),'CORE bez stylow obrazow');
 assert(opt.includes('./modul-obrazow.js?v=v921'),'OPTIONAL: modul obrazow z wersja w adresie');
 assert(opt.includes('./style-obrazy.css?v=v921'),'OPTIONAL: style obrazow z wersja w adresie');
 const rdzen=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert(rdzen.includes('async function wczytajModulObrazow('),'Zaczep leniwego ladowania modulu obrazow w rdzeniu');
 assert(rdzen.includes('_wczytajStylModulu("obrazy")'),'Loader laduje style-obrazy.css z modulem');
 assert(rdzen.includes('const hlBar = $("hlBar");'),'const hlBar zostaje w rdzeniu (skroty wyszukiwania)');
 assert(rdzen.includes('function captureRange('),'captureRange zostaje w rdzeniu (edytor)');
 assert(rdzen.includes('function caretRangeFromPoint('),'caretRangeFromPoint zostaje w rdzeniu (rysik)');
 assert(rdzen.includes('function toggleEdit('),'toggleEdit zostaje w rdzeniu');
 assert(rdzen.includes('function sanitize('),'sanitize zostaje w rdzeniu');
 assert(rdzen.includes('function htmlToPlain('),'htmlToPlain zostaje w rdzeniu');
 assert(rdzen.includes('async function compressImage('),'Zaczep kompresji obrazu w rdzeniu');
 assert(rdzen.includes('async function applyMark('),'Zaczep kolorowania w rdzeniu');
 assert(rdzen.includes('function podepnijOdtwarzaczeWKontenerze('),'Zaczep odtwarzaczy w rdzeniu');
 assert(!rdzen.includes('function showImgBar('),'Pasek narzedzi obrazu poza rdzeniem');
 assert(rdzen.includes('function budujElementOdtwarzacza('),'Konstruktor odtwarzacza w rdzeniu (sanitize przy starcie)');
 assert(!rdzen.includes('function podepnijZdarzeniaOdtwarzacza('),'Zdarzenia odtwarzacza poza rdzeniem');
 assert(!rdzen.includes('function przebudujKolory('),'Kolorowanie poza rdzeniem');
 const modul=fs.readFileSync(path.join(root,'modul-obrazow.js'),'utf8');
 for(const f of ['function showImgBar(','function insertImageUrl(','async function compressImage(',
   'function podepnijZdarzeniaOdtwarzacza(','function otworzDyktafon(','function showHlBar(',
   'function applyMark(','function unwrapMarks(','window.__modulObrazow'])
   assert(modul.includes(f),'Modul obrazow zawiera '+f);
 assert(!modul.includes('const hlBar ='),'Modul nie dubluje const hlBar z rdzenia');
 assert(!modul.includes('function toggleEdit('),'Modul nie dubluje toggleEdit z rdzenia');
 const css=fs.readFileSync(path.join(root,'style-obrazy.css'),'utf8');
 assert(css.includes('#imgBar'),'Style paska obrazu w style-obrazy.css');
 assert(css.includes('#hlBar'),'Style palety kolorowania w style-obrazy.css');
 assert(rdzen.includes('#imgBar,#hlBar,#imgHandles,#dropCaret{display:none}'),'Rdzen ukrywa paski narzedzi przed wczytaniem style-obrazy.css (v875)');
 const rozmiar=fs.statSync(path.join(root,'index.html')).size;
 assert(rozmiar<2840000,'index.html ponizej 2,84 MB po v921 (migracja pytan w rdzeniu), wczesniej 2,83 MB po etapie 7 i v918 (rysowanie Pencila w rdzeniu), jest '+rozmiar);
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v881');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v877)');
 assert(html.includes('<span class="cl-ver-num">v874</span>'),'Historia zmian w aplikacji ma karte v874');
 assert(html.includes('<span class="cl-ver-num">v873</span>'),'Historia zmian zachowuje karte v873');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Podział monolitu, etap 7: narzędzia obrazów i kolorowanie poza startem — v874)'),'CHANGELOG ma wpis v874');
});

test('v875: pasek narzedzi obrazu ukryty bez wybranego obrazu',()=>{
 const rdzen=fs.readFileSync(path.join(root,'index.html'),'utf8');
 /* elementy paskow sa w DOM od startu... */
 for(const id of ['id="imgBar"','id="hlBar"','id="imgHandles"','id="dropCaret"'])
   assert(rdzen.includes(id),'DOM zawiera '+id);
 /* ...wiec regula ukrywajaca musi byc w rdzeniu, nie tylko w leniwym CSS */
 assert(rdzen.includes('id="v875-poprawki"'),'Warstwa v875-poprawki w rdzeniu');
 assert(rdzen.includes('#imgBar,#hlBar,#imgHandles,#dropCaret{display:none}'),
   'Rdzen ukrywa imgBar/hlBar/imgHandles/dropCaret przed pierwszym uzyciem narzedzi');
 const css=fs.readFileSync(path.join(root,'style-obrazy.css'),'utf8');
 assert(css.includes('#imgBar'),'Wlasciwe style paska nadal w style-obrazy.css');
 const modul=fs.readFileSync(path.join(root,'modul-obrazow.js'),'utf8');
 assert(modul.includes('bar.style.display = "flex"'),'Pokazywanie paska przez inline display (nadpisuje regule rdzenia)');
 assert(modul.includes('b.style.display = "none"'),'Ukrywanie paska przez inline display');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v881');
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(opt.includes('./modul-obrazow.js?v=v921'),'OPTIONAL: modul obrazow z wersja v881');
 assert(opt.includes('./style-obrazy.css?v=v921'),'OPTIONAL: style obrazow z wersja v881');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v881');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v877)');
 assert(html.includes('<span class="cl-ver-num">v875</span>'),'Historia zmian w aplikacji ma karte v875');
 assert(html.includes('<span class="cl-ver-num">v874</span>'),'Historia zmian zachowuje karte v874');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Pasek narzędzi obrazu ukryty bez wybranego obrazu — v875)'),'CHANGELOG ma wpis v875');
});

test('v876: pigulka statusu synchronizacji miesci sie w karcie na telefonie',()=>{
 const css=fs.readFileSync(path.join(root,'style-sync.css'),'utf8');
 assert(css.includes('.sync-card-actions .btn'),'Style przyciskow Centrum Synchronizacji w style-sync.css');
 assert(css.includes('white-space:normal'),'Przycisk statusu zawija dlugi komunikat zamiast nowrap z .btn');
 assert(css.includes('max-width:100%'),'Przycisk statusu ograniczony do szerokosci karty');
 assert(css.includes('min-width:0'),'Przycisk statusu moze sie kurczyc w flexie');
 assert(css.includes('.sync-progress-row .sync-progress-opis'),'Wiersz postepu: opis moze sie zawijac');
 assert(css.includes('.sync-progress-row .sync-progress-pct'),'Wiersz postepu: procent nie kurczy sie');
 const modul=fs.readFileSync(path.join(root,'modul-sync.js'),'utf8');
 assert(modul.includes('class="sync-progress-row"'),'Centrum i ustawienia uzywaja klasy wiersza postepu');
 assert(modul.includes('class="sync-modal-foot"'),'Stopka Centrum z klasa zawijajaca przyciski');
 assert(modul.includes('id="cenSyncGdriveNow"'),'Przycisk statusu synchronizacji bez zmian logiki');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v881');
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(opt.includes('./modul-sync.js?v=v921'),'OPTIONAL: modul sync z wersja v881');
 assert(opt.includes('./style-sync.css?v=v921'),'OPTIONAL: style sync z wersja v881');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v881');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v877)');
 assert(html.includes('<span class="cl-ver-num">v876</span>'),'Historia zmian w aplikacji ma karte v876');
 assert(html.includes('<span class="cl-ver-num">v875</span>'),'Historia zmian zachowuje karte v875');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Pasek synchronizacji mieści się w oknie na telefonie — v876)'),'CHANGELOG ma wpis v876');
});

test('v877: kontrast jasnych motywow i nocy (pakiet 1 audytu czytelnosci)',()=>{
 assert(html.includes('<style id="v877-poprawki">'),'Warstwa v877 w index.html');
 assert(html.includes('--muted:#52665a'),'--muted dzien przyciemniony do >=4,5:1');
 assert(html.includes('--kat-bursztyn:#92400e'),'Tokeny kolorow kategorii jasnych motywow');
 assert(html.includes('--kat-bursztyn:#fbbf24'),'Tokeny kolorow kategorii noc/OLED');
 assert(html.includes('header .searchwrap #search::placeholder'),'Placeholder wyszukiwarki w warstwie v877');
 assert(html.includes('#quickFilters .qf.empty{ opacity:1 !important'),'Puste chipy filtrow bez przygaszania opacity');
 assert(html.includes('html[data-theme="dark"] .btn.primary'),'Przycisk glowny noc/OLED ciemny tekst na akcencie');
 assert(html.includes('header #btnUndo:disabled'),'Wylaczone Cofnij/Ponow nadal widoczne');
 const cen=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 assert(cen.includes('.cenExecKicker.k-amber{color:var(--kat-pomarancz)}'),'Kickery kategorii per motyw');
 assert(cen.includes('.cenCelKalStatVal[style*="#f59e0b"]'),'Statystyki serii bursztyn per motyw');
 assert(cen.includes('.cenCelPrimaryBtn.done{'),'Dzisiaj wykonano per motyw');
 const plany=fs.readFileSync(path.join(root,'style-plany.css'),'utf8');
 assert(!plany.includes('color: #d97706;'),'Bursztynowe teksty planow ciemniejsze w jasnych motywach');
 const sync=fs.readFileSync(path.join(root,'modul-sync.js'),'utf8');
 assert(sync.includes('color:var(--kat-bursztyn)'),'Ostrzezenie synchronizacji w kolorze motywu');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v881');
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(opt.includes('./modul-centrum.js?v=v921'),'OPTIONAL: modul centrum z wersja v881');
 assert(opt.includes('./style-centrum.css?v=v921'),'OPTIONAL: style centrum z wersja v881');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v881');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v877)');
 assert(html.includes('<span class="cl-ver-num">v877</span>'),'Historia zmian w aplikacji ma karte v877');
 assert(html.includes('<span class="cl-ver-num">v876</span>'),'Historia zmian zachowuje karte v876');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Czytelniejszy kontrast w dzień i w nocy — v877)'),'CHANGELOG ma wpis v877');
});

test('v878: cele dotykowe (pakiet 2 audytu czytelnosci)',()=>{
 assert(html.includes('<style id="v878-poprawki">'),'Warstwa v878 w index.html');
 assert(html.includes('.ntools .sbtn.ico,#modalFs #fsWrap .ntools .sbtn.ico{'),'Pasek karty: ikony 44x44');
 assert(html.includes('width:44px !important;min-width:44px !important'),'Pasek karty: szerokosc 44');
 assert(html.includes('.ntools .btnrow{display:flex;flex-wrap:wrap'),'Pasek karty zawija sie na waskiej karcie');
 assert(html.includes('.cenWeekMatrixDot{width:36px !important;height:36px !important'),'Kropki matrycy tygodnia 36x36');
 assert(html.includes('.modal-close{width:44px;height:44px'),'Zamykanie okien 44x44');
 assert(html.includes('.sidebarSearchClear{width:40px !important;height:40px !important'),'Czyszczenie filtra 40x40');
 assert(html.includes('.nsel{width:40px;height:40px'),'Checkbox notatki 40x40');
 assert(html.includes('label:has(>input[type="checkbox"])'),'Etykieta checkboxa celem dotyku');
 assert(html.includes('.exp-link-btn{min-height:40px'),'Akcje importu/eksportu min. 40 px');
 assert(html.includes('.cenProjBtnAction{width:40px !important'),'Akcje projektu 40x40');
 assert(html.includes('.cenProjBtnAction.danger{margin-left:8px}'),'Kosz projektu oddzielony odstepem');
 assert(html.includes('.cenDzienTileBtnCheck{min-width:40px;min-height:40px'),'Ptaszek planu 40x40');
 assert(html.includes('min-height:44px !important}'),'Menu glowne min. 44 px wysokosci');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v881');
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(opt.includes('./modul-centrum.js?v=v921'),'OPTIONAL: modul centrum z wersja v881');
 assert(opt.includes('./style-centrum.css?v=v921'),'OPTIONAL: style centrum z wersja v881');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v881');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v878)');
 assert(html.includes('<span class="cl-ver-num">v878</span>'),'Historia zmian w aplikacji ma karte v878');
 assert(html.includes('<span class="cl-ver-num">v877</span>'),'Historia zmian zachowuje karte v877');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Większe cele dotykowe — v878)'),'CHANGELOG ma wpis v878');
});


test('v879: tytul nowej notatki widoczny na telefonie',()=>{
 assert(html.includes('<style id="v879-poprawki">'),'Warstwa v879 w index.html');
 assert(html.includes('#modalNew .nn-studio-grid{\n    display:block !important;'),'Okno nowej notatki: jedna przewijana kolumna na waskich ekranach');
 assert(html.includes('#modalNew .nn-studio-main,\n  #modalNew .nn-studio-side{'),'Obie kolumny bez osobnego przewijania na telefonie');
 assert(html.includes('#nnTitle{min-height:48px'),'Pole tytulu min. 48 px');
 assert(html.includes('#nnTitle::placeholder{color:var(--muted);opacity:1}'),'Placeholder tytulu bez przygaszania');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v881');
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(opt.includes('./modul-centrum.js?v=v921'),'OPTIONAL: modul centrum z wersja v881');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v881');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v881)');
 assert(html.includes('<span class="cl-ver-num">v879</span>'),'Historia zmian w aplikacji ma karte v879');
 assert(html.includes('<span class="cl-ver-num">v878</span>'),'Historia zmian zachowuje karte v878');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Tytuł nowej notatki widoczny na telefonie — v879)'),'CHANGELOG ma wpis v879');
});

test('v880: plany Biblia chronologicznie 2 i 4 lata',()=>{
 const dane=fs.readFileSync(path.join(root,'plan-chrono-data.js'),'utf8');
 assert(html.includes('"biblia-chrono-2lata"'),'Katalog: plan chronologiczny 2 lata');
 assert(html.includes('"biblia-chrono-4lata"'),'Katalog: plan chronologiczny 4 lata');
 assert(html.includes('Biblia chronologicznie (2 lata)'),'Nazwa planu 2 lata');
 assert(html.includes('Biblia chronologicznie (4 lata)'),'Nazwa planu 4 lata');
 assert(html.includes('_wczytajDaneChrono'),'Loader danych planow chronologicznych');
 assert(html.includes('./plan-chrono-data.js'),'Leniwe ladowanie plan-chrono-data.js');
 assert(html.includes('NWT Reading'),'Nota o zrodle kolejnosci w opisie planu');
 assert(dane.includes('JWS_PLAN_CHRONO_2LATA'),'Dane: plan 2 lata');
 assert(dane.includes('JWS_PLAN_CHRONO_4LATA'),'Dane: plan 4 lata');
 assert(dane.includes('AGPL-3.0'),'Dane: uwaga licencyjna w naglowku pliku');
 // audyt danych: 730/1460 dni, pokrycie 66 ksiag i 1189 rozdzialow
 const BOOKS=["","Rodzaju","Wyjścia","Kapłańska","Liczb","Powtórzonego Prawa","Jozuego","Sędziów","Rut","1 Samuela","2 Samuela","1 Królów","2 Królów","1 Kronik","2 Kronik","Ezdrasza","Nehemiasza","Estery","Hioba","Psalmy","Przysłów","Kaznodziei","Pieśń Salomona","Izajasza","Jeremiasza","Lamentacje","Ezechiela","Daniela","Ozeasza","Joela","Amosa","Abdiasza","Jonasza","Micheasza","Nahuma","Habakuka","Sofoniasza","Aggeusza","Zachariasza","Malachiasza","Mateusza","Marka","Łukasza","Jana","Dzieje","Rzymian","1 Koryntian","2 Koryntian","Galatów","Efezjan","Filipian","Kolosan","1 Tesaloniczan","2 Tesaloniczan","1 Tymoteusza","2 Tymoteusza","Tytusa","Filemona","Hebrajczyków","Jakuba","1 Piotra","2 Piotra","1 Jana","2 Jana","3 Jana","Judy","Objawienie"];
 const c=vm.createContext({BOOKS,console});
 vm.runInContext(dane.replace(/const JWS_/g,'globalThis.JWS_'),c);
 assert.equal(c.JWS_PLAN_CHRONO_2LATA.length,730,'Plan 2 lata ma 730 dni');
 assert.equal(c.JWS_PLAN_CHRONO_4LATA.length,1460,'Plan 4 lata ma 1460 dni');
 assert(c.JWS_PLAN_CHRONO_2LATA.every(d=>d.f.length>0),'Plan 2 lata: kazdy dzien ma fragmenty');
 assert(c.JWS_PLAN_CHRONO_4LATA.every(d=>d.f.length>0),'Plan 4 lata: kazdy dzien ma fragmenty');
 assert.equal(c.JWS_PLAN_CHRONO_2LATA[0].f[0].r,'Rodzaju 1','Plan zaczyna sie od Rodzaju 1');
 assert(c.JWS_PLAN_CHRONO_2LATA[0].f[0].t.includes('4026 p.n.e.'),'Data wydarzenia przy pierwszym fragmencie');
 const kawalki=c.JWS_PLAN_CHRONO_KAWALKI;
 assert.equal(new Set(kawalki.map(p=>p[0])).size,66,'Wszystkie 66 ksiag w planie');
 const pokryte=new Set();
 kawalki.forEach(p=>{for(let ch=p[1];ch<=p[3];ch++)pokryte.add(p[0]+':'+ch);});
 assert.equal(pokryte.size,1189,'Wszystkie 1189 rozdzialow objete planem');
 // parser zakresu miedzy rozdzialami + odnosnik finder z wersetami granicznymi
 const c2=vm.createContext({BOOKS:BOOKS,bibleKs:'nwtsty',norm:s=>String(s||'').toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'')});
 vm.runInContext(fn('matchBookPart')+fn('parseRef')+fn('finderUrl'),c2);
 const ref=c2.parseRef('Rodzaju 11:27-15:21');
 assert(ref&&ref.b===1&&ref.ch===11&&ref.v===27&&ref.ch2===15&&ref.v2===21,'parseRef: zakres miedzy rozdzialami');
 assert(c2.finderUrl(ref).includes('bible=01011027-01015021'),'finderUrl: wersety graniczne zakresu');
 const refCh=c2.parseRef('Rodzaju 1-3');
 assert(c2.finderUrl(refCh).includes('bible=01001000-01003000'),'finderUrl: zakres rozdzialow bez wersetow jak dotad');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v881');
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(opt.includes('./plan-chrono-data.js'),'OPTIONAL: dane planow chronologicznych offline po pierwszym uzyciu');
 assert(opt.includes('./modul-planow.js?v=v921'),'OPTIONAL: modul planow z wersja v881');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v881');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v881)');
 assert(html.includes('<span class="cl-ver-num">v880</span>'),'Historia zmian w aplikacji ma karte v880');
 assert(html.includes('<span class="cl-ver-num">v879</span>'),'Historia zmian zachowuje karte v879');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Biblia chronologicznie na 2 i 4 lata — v880)'),'CHANGELOG ma wpis v880');
});


test('v881: osobne karty wybranych planow czytania',()=>{
 // statyka: karty, przelaczanie wyboru, eksport/import wybranych planow
 assert(html.includes('data-plan-karta='),'Karta kazdego wybranego planu w Centrum');
 assert(html.includes('Moje plany czytania ('),'Naglowek sekcji wybranych planow');
 assert(html.includes('Wybierz plany'),'Przycisk wyboru planow w Centrum');
 assert(html.includes('data-cplan-przelacz-wybor'),'Przelaczanie wyboru planu (dodaj/usun z widoku)');
 assert(html.includes('Rozpocznij plan'),'Katalog: rozpocznij plan (v903)');
 assert(html.includes('Dezaktywuj'),'Katalog i karta: dezaktywacja planu (v903)');
 assert(html.includes('wybranePlany: _centrWybranePlanyIds()'),'Eksport Centrum zawiera wybrane plany');
 assert(html.includes('centrumData.wybranePlany'),'Import Centrum czyta wybrane plany');
 assert(html.includes('planów dziś'),'Pulpit liczy wszystkie wybrane plany na dzis');
 // migracja i zachowanie postepu na sztucznym zapisie jak u uzytkownika (87/90)
 const store={
   'jwsCentrumAktywnyPlan':'nt',
   'jwsCentrumDniDone_nt':JSON.stringify(Array.from({length:87},(_,i)=>i+1))
 };
 const katalog={
   'nt':{id:'nt',name:'Chrzescijanskie Pisma Greckie (90 dni)',days:90,plan:[{d:88,t:'Objawienie 12-14',f:[{r:'Objawienie 12'}]}]},
   'biblia-chrono-2lata':{id:'biblia-chrono-2lata',name:'Biblia chronologicznie (2 lata)',days:730,plan:[]},
   'biblia-chrono-4lata':{id:'biblia-chrono-4lata',name:'Biblia chronologicznie (4 lata)',days:1460,plan:[]}
 };
 const c=vm.createContext({
   console, KP:'jws', CENTR_WYBRANE_PLANY_KLUCZ:'jwsCentrumWybranePlany',
   _centrAktywnyPlanId:'nt', _centrWybranyDzien:88,
   lsGet:(k,d)=>Object.prototype.hasOwnProperty.call(store,k)?store[k]:(d===undefined?null:d),
   lsSet:(k,v)=>{store[k]=String(v);},
   bumpDirty(){},
   _centrPobierzWszystkiePlanyDane:()=>katalog,
   _centrPobierzPlanData:id=>katalog[id]||katalog['nt'],
   _centrPobierzUkonczoneDni:id=>{
     try{return new Set(JSON.parse(store['jwsCentrumDniDone_'+id]||'[]'));}catch(e){return new Set();}
   },
   _centrZnajdzBiezacyDzienPlanu:id=>{
     const done=new Set(JSON.parse(store['jwsCentrumDniDone_'+id]||'[]'));
     for(let d=1;d<=katalog[id].days;d++) if(!done.has(d)) return d;
     return katalog[id].days;
   },
   _centrPobierzPlanStartDate:()=>new Date(),
   _centrPlanStartISO:()=>null,
   _centrPlanStartInfo:()=>({iso:'2026-12-28',przyszly:false,zaDni:0,zalegle:0,calDay:1})
 });
 vm.runInContext([
   '_centrZnaneIdPlanow','_centrWybranePlanyIds','_centrZapiszWybranePlany',
   '_centrCzyPlanWybrany','_centrDodajPlanDoWybranych','_centrPrzelaczWybranyPlan',
   '_centrStanyPlanow','_centrZapiszStanPlanu','_centrStanPlanu','_centrAktywujPlan',
   '_centrDezaktywujPlan','_centrZapewnijStartPlanu','_centrUstawPlanStart','_centrFormatujDateISO',
   '_centrPostepPlanu','_centrCzyDzisPlanWykonany','_centrPodsumowanieWybranychPlanow'
 ].map(fn).join('\n'),c);
 // migracja: aktywny plan nt staje sie pierwszym wybranym, postep 87/90 zachowany
 assert.deepEqual([...c._centrWybranePlanyIds()],['nt'],'Migracja: aktywny plan pierwszym wybranym');
 assert.equal(store['jwsCentrumWybranePlany'],'["nt"]','Migracja zapisuje liste wybranych planow');
 const postNt=c._centrPostepPlanu('nt');
 assert.equal(postNt.done,87,'Postep 87 zachowany po migracji');
 assert.equal(postNt.total,90,'Plan 90 dni');
 assert.equal(postNt.cur,88,'Nastepny dzien 88');
 assert.equal(postNt.nastepny,'Objawienie 12','Nastepny fragment z danych planu');
 // wybor 3 planow
 assert.equal(c._centrPrzelaczWybranyPlan('biblia-chrono-2lata').ok,true,'Dodanie planu 2 lata');
 assert.equal(c._centrPrzelaczWybranyPlan('biblia-chrono-4lata').ok,true,'Dodanie planu 4 lata');
 assert.deepEqual([...c._centrWybranePlanyIds()],['nt','biblia-chrono-2lata','biblia-chrono-4lata'],'Trzy wybrane plany');
 const podsum=c._centrPodsumowanieWybranychPlanow();
 assert.equal(podsum.liczba,3,'Podsumowanie: 3 plany');
 assert.equal(podsum.postepy.map(p=>p.done+'/'+p.total).join(','),'87/90,0/730,0/1460','Postepy trzech planow osobno');
 // usuniecie aktywnego z widoku: aktywny przechodzi na pierwszy pozostaly, postep zostaje
 const usun=c._centrPrzelaczWybranyPlan('nt');
 assert.equal(usun.ok,true,'Usuniecie karty nt z widoku');
 assert.equal(c._centrAktywnyPlanId,'biblia-chrono-2lata','Aktywny plan po usunieciu nt');
 assert.equal(c._centrPostepPlanu('nt').done,87,'Postep nt zachowany po usunieciu z widoku');
 // ponowne dodanie: postep wraca na karte
 assert.equal(c._centrPrzelaczWybranyPlan('nt').wybrany,true,'Ponowne dodanie nt');
 assert.equal(c._centrPostepPlanu('nt').done,87,'Postep nt po ponownym dodaniu');
 // v903: ostatni aktywny plan tez mozna dezaktywowac (pusta lista dozwolona)
 c._centrPrzelaczWybranyPlan('biblia-chrono-2lata');
 c._centrPrzelaczWybranyPlan('biblia-chrono-4lata');
 const ostatni=c._centrPrzelaczWybranyPlan('nt');
 assert.equal(ostatni.ok,true,'Ostatni aktywny plan mozna dezaktywowac (v903)');
 assert.deepEqual([...c._centrWybranePlanyIds()],[],'Po dezaktywacji brak aktywnych planow');
 assert.equal(c._centrPostepPlanu('nt').done,87,'Postep zachowany po dezaktywacji ostatniego');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v881');
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(opt.includes('./modul-centrum.js?v=v921'),'OPTIONAL: modul centrum z wersja v881');
 assert(opt.includes('./modul-planow.js?v=v921'),'OPTIONAL: modul planow z wersja v881');
 assert(opt.includes('./style-centrum.css?v=v921'),'OPTIONAL: style centrum z wersja v881');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v881');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v881)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v881)');
 assert(html.includes('<span class="cl-ver-num">v881</span>'),'Historia zmian w aplikacji ma karte v881');
 assert(html.includes('<span class="cl-ver-num">v880</span>'),'Historia zmian zachowuje karte v880');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Osobne karty wybranych planów czytania — v881)'),'CHANGELOG ma wpis v881');
});


test('v882: data startu planu (przyszla, przeszla, zaleglosci, kopia)',()=>{
 // statyka: pole daty na karcie i w katalogu, eksport/import dat, przypomnienia
 assert(html.includes('data-cplan-start'),'Pole daty startu planu');
 assert(html.includes('Data startu'),'Etykieta daty startu');
 assert(html.includes('zaczyna się za'),'Karta planu przyszlego pokazuje start');
 assert(html.includes('datyStartu:'),'Eksport Centrum zawiera daty startu');
 assert(html.includes('centrumData.datyStartu'),'Import Centrum czyta daty startu');
 assert(html.includes('_centrPlanStartInfo(planInfo.id).przyszly'),'Przypomnienie pomija plan przyszly');
 const store={
   'jwsCentrumAktywnyPlan':'nt',
   'jwsCentrumWybranePlany':'["nt","biblia-chrono-2lata"]',
   'jwsCentrumDniDone_nt':JSON.stringify(Array.from({length:87},(_,i)=>i+1)),
   'jwsCentrumPlanStart_nt':'2026-10-03'
 };
 const katalog={
   'nt':{id:'nt',name:'Pisma Greckie (90 dni)',days:90,plan:[{d:88,t:'Objawienie 12-14',f:[{r:'Objawienie 12'}]}]},
   'biblia-chrono-2lata':{id:'biblia-chrono-2lata',name:'Biblia chronologicznie (2 lata)',days:730,plan:[{d:1,t:'Rodzaju 1-2',f:[{r:'Rodzaju 1'}]}]},
   'biblia-chrono-4lata':{id:'biblia-chrono-4lata',name:'Biblia chronologicznie (4 lata)',days:1460,plan:[]}
 };
 const c=vm.createContext({
   console, KP:'jws', CENTR_WYBRANE_PLANY_KLUCZ:'jwsCentrumWybranePlany',
   _centrAktywnyPlanId:'nt', _centrWybranyDzien:88,
   lsGet:(k,d)=>Object.prototype.hasOwnProperty.call(store,k)?store[k]:(d===undefined?null:d),
   lsSet:(k,v)=>{store[k]=String(v);},
   lsRem:k=>{delete store[k];},
   bumpDirty(){},
   _centrPobierzWszystkiePlanyDane:()=>katalog,
   _centrPobierzPlanData:id=>katalog[id]||katalog['nt'],
   _centrPobierzUkonczoneDni:id=>{
     try{return new Set(JSON.parse(store['jwsCentrumDniDone_'+id]||'[]'));}catch(e){return new Set();}
   },
   _centrZnajdzBiezacyDzienPlanu:id=>{
     const done=new Set(JSON.parse(store['jwsCentrumDniDone_'+id]||'[]'));
     for(let d=1;d<=katalog[id].days;d++) if(!done.has(d)) return d;
     return katalog[id].days;
   }
 });
 vm.runInContext([
   '_centrFormatujDateISO','_centrPobierzPlanStartDate','_centrPlanStartISO',
   '_centrUstawPlanStart','_centrPlanStartInfo','_centrZnaneIdPlanow',
   '_centrWybranePlanyIds','_centrZapiszWybranePlany','_centrCzyPlanWybrany',
   '_centrStanyPlanow','_centrZapiszStanPlanu','_centrStanPlanu','_centrAktywujPlan',
   '_centrDezaktywujPlan','_centrZapewnijStartPlanu',
   '_centrDodajPlanDoWybranych','_centrPrzelaczWybranyPlan','_centrPostepPlanu',
   '_centrCzyDzisPlanWykonany','_centrPodsumowanieWybranychPlanow'
 ].map(fn).join('\n'),c);
 const dzisISO=c._centrFormatujDateISO(new Date());
 const za4=c._centrFormatujDateISO(new Date(Date.now()+4*86400000));
 const przed10=c._centrFormatujDateISO(new Date(Date.now()-10*86400000));
 // istniejacy plan: data i postep 87/90 bez zmian
 assert.equal(c._centrPlanStartISO('nt'),'2026-10-03','Migracja: dotychczasowa data startu zachowana');
 assert.equal(c._centrPostepPlanu('nt').done,87,'Migracja: postep 87/90 zachowany');
 // data przyszla: plan jeszcze sie nie zaczal, bez zaleglosci, poza licznikiem dzis
 assert.equal(c._centrUstawPlanStart('biblia-chrono-2lata',za4),true,'Ustawienie daty przyszlej');
 const infoPrz=c._centrPlanStartInfo('biblia-chrono-2lata');
 assert.equal(infoPrz.przyszly,true,'Plan przyszly oznaczony');
 assert.equal(infoPrz.zaDni,4,'Zaczyna sie za 4 dni');
 assert.equal(infoPrz.zalegle,0,'Brak zaleglosci przed startem');
 const podsum=c._centrPodsumowanieWybranychPlanow();
 assert.equal(podsum.liczba,2,'Dwa wybrane plany');
 assert.equal(podsum.dzisRazem,1,'Plan przyszly nie liczy sie do dzis');
 assert.equal(podsum.najblizszyStart,za4,'Najblizszy start w podsumowaniu');
 // zmiana daty na dzis: plan aktywny od dzis, odhaczenia nietkniete
 assert.equal(c._centrUstawPlanStart('biblia-chrono-2lata',dzisISO),true,'Zmiana daty na dzis');
 assert.equal(c._centrPlanStartInfo('biblia-chrono-2lata').calDay,1,'Dzis to dzien 1');
 assert.equal(c._centrPodsumowanieWybranychPlanow().dzisRazem,2,'Oba plany licza sie do dzis');
 // data przeszla: zaleglosci licza sie od niej
 assert.equal(c._centrUstawPlanStart('biblia-chrono-2lata',przed10),true,'Zmiana daty w przeszlosc');
 const infoPrzesz=c._centrPlanStartInfo('biblia-chrono-2lata');
 assert.equal(infoPrzesz.calDay,11,'Dzis to dzien 11 planu');
 assert.equal(infoPrzesz.zalegle,10,'10 zaleglych dni bez odhaczen');
 assert.equal(c._centrPostepPlanu('biblia-chrono-2lata').zalegle,10,'Zaleglosci na karcie planu');
 // nieprawidlowa data odrzucona
 assert.equal(c._centrUstawPlanStart('biblia-chrono-2lata','2027-02-30'),false,'Nieistniejaca data odrzucona');
 assert.equal(c._centrUstawPlanStart('nieznany',dzisISO),false,'Nieznany plan odrzucony');
 // dodanie nowego planu ustala date startu od razu (dzis)
 c._centrPrzelaczWybranyPlan('biblia-chrono-4lata');
 assert.equal(c._centrPlanStartISO('biblia-chrono-4lata'),dzisISO,'Nowy plan startuje dzis');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v890');
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(opt.includes('./modul-centrum.js?v=v921'),'OPTIONAL: modul centrum z wersja v890');
 assert(opt.includes('./modul-planow.js?v=v921'),'OPTIONAL: modul planow z wersja v890');
 assert(opt.includes('./style-centrum.css?v=v921'),'OPTIONAL: style centrum z wersja v890');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v890');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v886)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v886)');
 assert(html.includes('<span class="cl-ver-num">v882</span>'),'Historia zmian w aplikacji ma karte v882');
 assert(html.includes('<span class="cl-ver-num">v881</span>'),'Historia zmian zachowuje karte v881');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Data startu planu czytania — v882)'),'CHANGELOG ma wpis v882');
 assert(changelog.includes('(Osobne karty wybranych planów czytania — v881)'),'CHANGELOG zachowuje wpis v881');
});

test('v883: miekki gradient celow z koloru przewodniego motywu',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const css=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const modul=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 // wrapper tylko widoku celow
 assert(modul.includes("cenCeleWidok"),'Widok celow ma wrapper cenCeleWidok');
 const i=modul.indexOf('function centrWidokCele');
 const seg=modul.slice(i, modul.indexOf('function _centrSyncModalCeluVisuals', i));
 assert(seg.includes("cenCeleWidok") && seg.includes("cenPanelOtwarty"),'Wrapper otwiera widok celow (v918: opcjonalna klasa panelu)');
 // gradient z koloru przewodniego, nie stala lawenda
 assert(css.includes('--cele-akcent:var(--th-accent, var(--accent))'),'Akcent z koloru przewodniego motywu');
 assert(css.includes('color-mix(in srgb, var(--cele-akcent) 30%, var(--cen-bg))'),'Gradient liczony z akcentu');
 assert(!/cenCeleWidok[^}]*#a78bfa|cenCeleWidok[^}]*lavender/i.test(css),'Bez stalej lawendy w warstwie v883');
 assert(css.includes('html[data-theme="dark"] .cenCeleWidok'),'Wariant nocny gradientu');
 assert(css.includes('html[data-theme="oled"] .cenCeleWidok'),'Wariant OLED gradientu');
 // miekkosc: unoszace sie karty, pigulki, cele dotykowe
 assert(css.includes('.cenCeleWidok .cenCelCard{'),'Karty nawykow w warstwie v883');
 assert(css.includes('border-radius:26px'),'Duze zaokraglenia kart');
 assert(css.includes('.cenCeleWidok .cenCelPrimaryBtn{'),'Przycisk wykonania w warstwie v883');
 assert(css.includes('min-height:44px'),'Przyciski co najmniej 44 px');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v890');
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(opt.includes('./modul-centrum.js?v=v921'),'OPTIONAL: modul centrum z wersja v890');
 assert(opt.includes('./style-centrum.css?v=v921'),'OPTIONAL: style centrum z wersja v890');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v890');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v886)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v886)');
 assert(html.includes('<span class="cl-ver-num">v883</span>'),'Historia zmian w aplikacji ma karte v883');
 assert(html.includes('<span class="cl-ver-num">v882</span>'),'Historia zmian zachowuje karte v882');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Miękki gradient celów i nawyków — v883)'),'CHANGELOG ma wpis v883');
 assert(changelog.includes('(Data startu planu czytania — v882)'),'CHANGELOG zachowuje wpis v882');
});


test('v884: kompaktowe okno celow, 3 karty w rzedzie, cele dotykowe zachowane',()=>{
 const css=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const i=css.indexOf('/* v884:');
 assert(i>0,'Warstwa kompaktowa v884 istnieje');
 const seg=css.slice(i);
 // siatka kart: min. 250 px zamiast 320 -> 3 karty przy 1180
 assert(seg.includes('minmax(min(100%,250px),1fr)'),'Siatka kart min. 250 px');
 assert(seg.includes('.cenCeleWidok .cenPlanGrid'),'Siatka tylko w oknie celow');
 // mniejsze paddingi i odstepy
 assert(seg.includes('.cenCeleWidok{padding:12px 12px 14px'),'Mniejszy padding okna');
 assert(seg.includes('.cenCeleWidok .cenCelCard{padding:14px'),'Mniejszy padding karty nawyku');
 assert(seg.includes('.cenCeleWidok .cenCeleStatTile{padding:10px 12px'),'Mniejszy padding karty statystyki');
 assert(seg.includes('.cenCeleWidok .cenRing3d{width:44px;height:44px}'),'Mniejszy pierscien rytmu');
 // gradient v883 nadal z koloru przewodniego
 assert(css.includes('--cele-akcent:var(--th-accent, var(--accent))'),'Gradient nadal z koloru przewodniego');
 // cele dotykowe: warstwa v884 nie obniza przyciskow ponizej 44 ani kropek ponizej 36
 assert(!/cenTabBtn\{[^}]*min-height:3[0-9]px/.test(seg),'Zakladki nadal >=40 px');
 assert(!/cenWeekMatrixDot\{[^}]*(width|height):(2[0-9]|3[0-5])px/.test(seg),'Kropki matrycy nadal 36 px');
 assert(!/cenCelPrimaryBtn\{[^}]*min-height:3[0-9]px/.test(seg),'Przycisk glowny nadal >=40 px (v900: mniejszy, jeden rzad)');
 // gorna czesc: statystyki w jednej linii, nizszy naglowek/zakladki/przeglad
 assert(seg.includes('grid-template-columns:auto 1fr auto'),'Statystyki w jednej linii: ikona+etykieta+liczba');
 assert(seg.includes('.cenCeleWidok .cenCeleStatTile{\n  padding:7px 11px'),'Kompaktowy padding statystyk');
 assert(seg.includes('.cenCeleWidok .cenRing3d{width:38px;height:38px}'),'Pierscien rytmu 38 px');
 assert(seg.includes('.cenCeleWidok .cenSubHeader{margin-bottom:8px'),'Nizszy naglowek okna');
 assert(seg.includes('.cenCeleWidok .cenWeekMatrixBox{padding:8px 11px'),'Nizszy przeglad tygodnia');
 assert(!/\.btn\[data-cel-cat\]\{[^}]*min-height:3[0-9]px/.test(seg),'Chipy nadal >=40 px');
 // telefon: jedna kolumna kart
 assert(seg.includes('@media (max-width:640px)'),'Reguly telefoniczne v884');
 // przeglad tygodnia o polowe: nawyki w kolumnach, etykieta dnia na kropce
 assert(seg.includes('przeglad tygodnia o polowe'),'Warstwa przegladu o polowe istnieje');
 assert(seg.includes('grid-template-columns:repeat(auto-fit,minmax(min(100%,252px),1fr))'),'Nawyki przegladu w kolumnach obok siebie');
 assert(seg.includes('.cenCeleWidok .cenWeekMatrixTable thead{display:none}'),'Naglowek tabeli nie zajmuje wysokosci');
 assert(seg.includes('content:attr(data-day)'),'Etykieta dnia na kropce przegladu');
 // sekcje nad przegladem o ok. 30% nizsze, cele >=40 px
 assert(seg.includes('sekcje NAD przegladem tygodnia o ok. 30%'),'Warstwa sekcji nad przegladem istnieje');
 assert(seg.includes('.cenCeleWidok .cenTabBtn{min-height:40px'),'Zakladki 40 px');
 assert(seg.includes('.cenCeleWidok .btn[data-cel-cat]{min-height:40px'),'Chipy 40 px');
 assert(seg.includes('.cenCeleWidok .cenRing3d{width:28px;height:28px}'),'Pierscien rytmu 28 px');
 assert(seg.includes('min-height:34px;column-gap:6px'),'Karty statystyk 34 px');
 assert(!/cenNaglBtnIko\{[^}]*min-height:3[0-9]px/.test(seg),'Ikony naglowka nadal >=40 px');
 const modulCentrum=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 assert(modulCentrum.includes('data-day="\' + wd.lbl + \'"'),'Kropka przegladu ma data-day');
});


test('v885: odstepy w gornej czesci okna celow',()=>{
 const css=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const i=css.indexOf('/* v885:');
 assert(i>0,'Warstwa odstepow v885 istnieje');
 const seg=css.slice(i);
 // odstepy pionowe miedzy liniami sekcji 12 px
 assert(seg.includes('.cenCeleWidok .cenSubHeader{margin-bottom:12px'),'Odstep naglowek -> statystyki 12 px');
 assert(seg.includes('.cenCeleWidok .cenCeleStatsRow{gap:12px;margin-bottom:12px}'),'Odstep statystyki -> zakladki 12 px, karty statystyk 12 px');
 assert(seg.includes('margin-bottom:12px !important;gap:12px !important'),'Odstep zakladki -> chipy 12 px');
 assert(seg.includes('margin-bottom:12px !important;gap:8px !important'),'Odstep chipy -> przeglad 12 px, chipy 8 px');
 // odstepy poziome miedzy elementami w linii
 assert(seg.includes('.cenCeleWidok .cenNaglAkcje{gap:8px}'),'Przyciski naglowka 8 px');
 assert(seg.includes('.cenCeleWidok .cenTabsRow{gap:6px'),'Zakladki 6 px');
 // oddech wewnatrz kart statystyk
 assert(seg.includes('padding:5px 14px;min-height:40px;column-gap:10px'),'Karta statystyki: padding i odstep ikona-etykieta-liczba');
 // kompaktowosc i cele dotykowe bez regresji
 assert(css.includes('minmax(min(100%,250px),1fr)'),'Siatka kart nadal min. 250 px (3 w rzedzie)');
 assert(!/cenTabBtn\{[^}]*min-height:3[0-9]px/.test(seg),'Zakladki nadal >=40 px');
 assert(!/\.btn\[data-cel-cat\]\{[^}]*min-height:3[0-9]px/.test(seg),'Chipy nadal >=40 px');
 assert(css.includes('--cele-akcent:var(--th-accent, var(--accent))'),'Gradient nadal z koloru przewodniego');
 assert(seg.includes('@media (max-width:640px)'),'Reguly telefoniczne v885');
 // wersja
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v890');
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(opt.includes('./modul-centrum.js?v=v921'),'OPTIONAL: modul centrum z wersja v890');
 assert(opt.includes('./style-centrum.css?v=v921'),'OPTIONAL: style centrum z wersja v890');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v890');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-28');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v886)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v886)');
 assert(html.includes('<span class="cl-ver-num">v885</span>'),'Historia zmian w aplikacji ma karte v885');
 assert(html.includes('<span class="cl-ver-num">v884</span>'),'Historia zmian zachowuje karte v884');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Odstępy w oknie celów i nawyków — v885)'),'CHANGELOG ma wpis v885');
 assert(changelog.includes('(Kompaktowe cele i nawyki — v884)'),'CHANGELOG zachowuje wpis v884');
});


test('v886: karty nawykow rownej wielkosci',()=>{
 const css=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const js=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 const i=css.indexOf('/* v886:');
 assert(i>0,'Warstwa rownych kart v886 istnieje');
 const seg=css.slice(i);
 // siatka rozciaga karty, rzedy rownej wysokosci
 assert(seg.includes('.cenCeleWidok .cenPlanGrid{align-items:stretch}'),'Siatka rozciaga karty');
 assert(seg.includes('grid-auto-rows:1fr'),'Rzedy rownej wysokosci');
 assert(seg.includes('height:100%;justify-content:flex-start'),'Karta wypelnia komorke, tresc od gory');
 // rezerwacje sekcji: opis 2 linie, slot werset/wyzwanie, matryca do dolu
 assert(seg.includes('.cenCeleWidok .cenCelOpis{min-height:35px}'),'Opis rezerwuje 2 linie');
 assert(seg.includes('.cenCeleWidok .cenCelSlotPusty'),'Pusty slot wersetu/wyzwania');
 assert(seg.includes('min-height:56px;box-sizing:border-box;margin-bottom:10px'),'Slot werset/wyzwanie 56 px');
 assert(seg.includes('.cenCeleWidok .cenCelWeekRow{margin-top:auto}'),'Matryca dociskana do dolu');
 assert(seg.includes('.cenCeleWidok .cenCelTop{min-height:24px'),'Naglowek karty rownej wysokosci');
 // stopka przy 3 kolumnach zawsze w dwoch rzedach tak samo
 assert(seg.includes('@media (min-width:1024px) and (max-width:1500px)'),'Stopka 2 rzedy przy 3 kolumnach');
 assert(seg.includes('flex:1 0 calc(100% - 47px)'),'Glowny przycisk wymusza zawiniecie stopki');
 // telefon: wysokosc tresci, bez pustych slotow
 assert(seg.includes('@media (max-width:480px)'),'Reguly telefoniczne v886');
 assert(seg.includes('.cenCeleWidok .cenCelSlotPusty{display:none}')||seg.includes('.cenCeleWidok .cenCelSlotPusty{\n  display:none')||/cenCelOpisPusty,\s*\n?\s*\.cenCeleWidok \.cenCelSlotPusty\{display:none\}/.test(seg),'Puste sloty ukryte na telefonie');
 // JS: klasy sekcji i puste sloty
 assert(js.includes('class="cenCelTydzien"'),'Klasa bloku tygodnia');
 assert(js.includes('class="cenCelWyzwanie"'),'Klasa paska wyzwania');
 assert(js.includes('class="cenCelSeria"'),'Klasa linii serii');
 assert(js.includes('cenCelOpis cenCelOpisPusty'),'Pusty slot opisu renderowany');
 assert(js.includes('cenCelSlotPusty'),'Pusty slot wersetu renderowany');
 // bez regresji: siatka 250 px, gradient z motywu, cele dotykowe
 assert(css.includes('minmax(min(100%,250px),1fr)'),'Siatka kart nadal min. 250 px (3 w rzedzie)');
 assert(css.includes('--cele-akcent:var(--th-accent, var(--accent))'),'Gradient nadal z koloru przewodniego');
 assert(!/cenCelPrimaryBtn\{[^}]*min-height:3[0-9]px/.test(seg),'Przyciski kart nadal >=44 px');
 // wersja
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v890');
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(opt.includes('./modul-centrum.js?v=v921'),'OPTIONAL: modul centrum z wersja v890');
 assert(opt.includes('./style-centrum.css?v=v921'),'OPTIONAL: style centrum z wersja v890');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v890');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-28');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v886)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v886)');
 assert(html.includes('<span class="cl-ver-num">v886</span>'),'Historia zmian w aplikacji ma karte v886');
 assert(html.includes('<span class="cl-ver-num">v885</span>'),'Historia zmian zachowuje karte v885');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Karty nawyków równej wielkości — v886)'),'CHANGELOG ma wpis v886');
 assert(changelog.includes('(Odstępy w oknie celów i nawyków — v885)'),'CHANGELOG zachowuje wpis v885');
});


test('v887: kolejnosc kart celow i nawykow',()=>{
 const css=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const js=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const i=css.indexOf('/* v887:');
 assert(i>0,'Warstwa kolejnosci v887 istnieje');
 const seg=css.slice(i);
 // uchwyt 44x44, touch-action none, karta przeciagana uniesiona
 assert(seg.includes('.cenCeleWidok .cenCelUchwyt{'),'Uchwyt przeciagania ma style');
 assert(seg.includes('flex:0 0 44px;width:44px;height:44px;min-height:44px'),'Uchwyt 44x44');
 assert(seg.includes('touch-action:none'),'Przeciaganie nie przewija strony');
 assert(seg.includes('.cenCelCard.cenCelPrzeciagana'),'Karta przeciagana uniesiona');
 assert(seg.includes('z-index:30'),'Karta przeciagana nad siatka');
 // JS modulu: uchwyt, data-cel-id, zapis pola kolejnosc, przeciaganie
 assert(js.includes('data-cel-uchwyt='),'Uchwyt renderowany na karcie');
 assert(js.includes('data-cel-id='),'Karta ma data-cel-id');
 assert(js.includes('function _centrPrzestawCeleWidoczne('),'Zapis kolejnosci widocznych kart');
 assert(js.includes('c.kolejnosc = i; c.modified = teraz;'),'Numerowanie kolejnosci i modified');
 assert(js.includes('function _centrPrzesunCel('),'Przesuwanie przyciskami/strzalkami');
 assert(js.includes('pointerdown')&&js.includes('pointermove')&&js.includes('pointerup'),'Przeciaganie Pointer Events');
 assert(js.includes('setPointerCapture'),'Przechwycenie wskaznika');
 assert(js.includes('ArrowLeft')&&js.includes('ArrowRight'),'Strzalki klawiatury na uchwycie');
 // nowy cel na koncu, nie na poczatku
 assert(js.includes('cele.push(newCel)'),'Nowy cel na koncu listy');
 assert(!js.includes('cele.unshift(newCel)'),'Nowy cel nie laduje na poczatku');
 // rdzen: sortowanie przy odczycie, laczenie sync, menu karty
 assert(html.includes('typeof a.c.kolejnosc === "number"'),'Odczyt sortuje wg pola kolejnosc');
 assert(html.includes('istniejacy.kolejnosc = incC.kolejnosc'),'Laczenie synchronizacji niesie kolejnosc');
 assert(html.includes('data-cm="wczesniej"')&&html.includes('data-cm="pozniej"'),'Menu karty: przenies wczesniej/pozniej');
 assert(html.includes('_centrPrzesunCel(celId'),'Menu wola przesuwanie');
 assert(html.includes('function lsRem('),'Rdzen definiuje lsRem (import zastepujacy bez bledu)');
 // bez regresji: gradient, rowne karty, siatka 250
 assert(css.includes('--cele-akcent:var(--th-accent, var(--accent))'),'Gradient nadal z koloru przewodniego');
 assert(css.includes('grid-auto-rows:1fr'),'Rowne karty v886 bez regresji');
 assert(css.includes('minmax(min(100%,250px),1fr)'),'Siatka kart nadal min. 250 px');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v890');
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(opt.includes('./modul-centrum.js?v=v921'),'OPTIONAL: modul centrum z wersja v890');
 assert(opt.includes('./style-centrum.css?v=v921'),'OPTIONAL: style centrum z wersja v890');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v890');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-28');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v887)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v887)');
 assert(html.includes('<span class="cl-ver-num">v887</span>'),'Historia zmian w aplikacji ma karte v887');
 assert(html.includes('<span class="cl-ver-num">v886</span>'),'Historia zmian zachowuje karte v886');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Kolejność celów i nawyków — v887)'),'CHANGELOG ma wpis v887');
 assert(changelog.includes('(Karty nawyków równej wielkości — v886)'),'CHANGELOG zachowuje wpis v886');
});

test('v888: wspolny styl Centrum (pakiet 2) i usterki stylu (pakiet 1)',()=>{
 const cssC=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const cssP=fs.readFileSync(path.join(root,'style-plany.css'),'utf8');
 const cssM=fs.readFileSync(path.join(root,'style-mapy.css'),'utf8');
 const jsC=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 const jsP=fs.readFileSync(path.join(root,'modul-planow.js'),'utf8');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 // pakiet 2: token akcentu i kontener okna
 assert(html.includes('--cen-akcent: var(--th-accent, var(--accent));'),'Token --cen-akcent z koloru przewodniego');
 assert(html.includes('--cen-akcent-ciemny:'),'Ciemniejsza odmiana akcentu pod bialy tekst');
 assert(cssC.includes('.cenOknoWidok{'),'Wspolny kontener okna Centrum');
 assert(cssC.includes('color-mix(in srgb, var(--cen-akcent) 30%, var(--cen-bg))'),'Gradient kontenera dzien 30%');
 assert(cssC.includes('html[data-theme="dark"] .cenOknoWidok'),'Gradient kontenera noc');
 assert(cssC.includes('html[data-theme="oled"] .cenOknoWidok'),'Gradient kontenera OLED');
 assert(html.includes("'<div class=\"cenOknoWidok\">' + tresc + '</div>'"),'Router opakowuje widoki Centrum');
 assert(html.includes('centrWidok === "powitanie"'),'Powitanie bez kontenera (pakiet 6)');
 // pakiet 2: brak stalego niebieskiego akcji w arkuszach Centrum/planow
 for(const [nazwa,css] of [['style-centrum',cssC],['style-plany',cssP]]){
   assert(!/#2563eb|#3b82f6|#1d4ed8|#60a5fa|#93c5fd/i.test(css),nazwa+': brak stalego niebieskiego');
   assert(!/rgba\(37,\s*99,\s*235|rgba\(59,\s*130,\s*246/.test(css),nazwa+': brak niebieskich rgba');
 }
 assert(!html.includes('--cen-zadanie-podtyt: #2563eb'),'Zmienne cen bez niebieskiego');
 assert(html.includes('.cenTabBtn.active {\n  background: var(--cen-akcent-ciemny);'),'Aktywna zakladka z akcentu');
 assert(jsP.includes('border-color:var(--cen-akcent)'),'Biezacy dzien planu z akcentu');
 assert(!jsP.includes('border-color:#3b82f6'),'Brak inline niebieskiego w planach');
 assert(jsC.includes('color:var(--cen-akcent);\">🗓 Start:'),'Data startu planu z akcentu');
 // kolory kategorii celow zostaja (dane, nie akcja)
 assert(jsC.includes('czytanie: { name: "Czytanie Biblii", icon: "📖", color: "#3b82f6" }'),'Kolor kategorii celow bez zmian');
 // pakiet 1: nocny pasek ikon i pigulki naglowka
 assert(html.includes('html:not([data-theme=dark]):not([data-theme=oled]) #modernSidebar{background:#fbfcfa'),'Jasny pasek ikon tylko w motywach jasnych');
 assert(html.includes('html[data-theme="oled"] #modernSidebar {'),'OLED pasek ikon czarny (regula motywu)');
 assert(html.includes('html:not([data-theme=dark]):not([data-theme=oled]) header .btn{'),'Jasne przyciski naglowka tylko w motywach jasnych');
 // pakiet 1: stylowane zamykanie
 assert(/\.modal-close\{[^}]*border-radius:999px/.test(html),'Zamykanie okragle w stylu aplikacji');
 assert(/\.modal-close\{[^}]*background:var\(--panel\)/.test(html),'Zamykanie z tlem panelu');
 // pakiet 1: banner planow
 assert(cssP.includes('.cenFruitPlanBanner{'),'Banner planow ma CSS');
 assert(cssP.includes('.cenFruitPlanBannerTyt{'),'Banner: tytul');
 assert(!jsP.includes('background:rgba(59,130,246'),'Banner bez inline niebieskiego');
 // pakiet 1: pusty stan Ostatnich
 assert(jsC.includes('cenOstatniePuste'),'Pusty stan Ostatnich renderowany');
 assert(cssC.includes('.cenOstatniePuste{'),'Pusty stan Ostatnich ma style');
 // pakiet 1: literalne U0001f
 assert(!jsP.includes('U0001'),'Brak literalnego U0001f w planach');
 assert(jsP.includes('🔥')&&jsP.includes('🏆'),'Serie z emoji ognia i pucharu');
 // pakiet 1: zaleznosc sync<->mapa
 const jsS=fs.readFileSync(path.join(root,'modul-sync.js'),'utf8');
 assert(jsS.includes('function skrotTekstu(t, ile){'),'skrotTekstu w module sync');
 assert(jsS.includes('function dataPolska(iso){'),'dataPolska w module sync');
 assert(cssM.includes('.roz-opcja{'),'Style kart roznic tez w style-mapy');
 // bez regresji: okno celow
 assert(cssC.includes('--cele-akcent:var(--th-accent, var(--accent))'),'Gradient celow bez regresji');
 assert(cssC.includes('grid-auto-rows:1fr'),'Rowne karty v886 bez regresji');
 assert(jsC.includes('function _centrPrzestawCeleWidoczne('),'Kolejnosc kart v887 bez regresji');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v890');
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(opt.includes('./modul-centrum.js?v=v921'),'OPTIONAL: modul centrum z wersja v890');
 assert(opt.includes('./style-centrum.css?v=v921'),'OPTIONAL: style centrum z wersja v890');
 assert(opt.includes('./style-plany.css?v=v921'),'OPTIONAL: style planow z wersja v890');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v890');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-30');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v890)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v890)');
 assert(html.includes('<span class="cl-ver-num">v890</span>'),'Historia zmian w aplikacji ma karte v890');
 assert(html.includes('<span class="cl-ver-num">v889</span>'),'Historia zmian zachowuje karte v889');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Import programu z PDF — v890)'),'CHANGELOG ma wpis v888');
 assert(changelog.includes('(Kolejność celów i nawyków — v887)'),'CHANGELOG zachowuje wpis v887');
});


test('v890: program wydarzenia (etap 1)',()=>{
 const jsC=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 const cssC=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 // dane w rdzeniu, widoki w leniwym module
 assert(html.includes('function _centrPobierzWydarzenia()'),'Odczyt wydarzen w rdzeniu');
 assert(html.includes('function _centrZapiszWydarzenia('),'Zapis wydarzen w rdzeniu');
 assert(html.includes('CentrumWydarzenia_v1'),'Klucz wydarzen');
 assert(html.includes('CentrumWydarzeniaDeleted_v1'),'Tombstones wydarzen');
 assert(html.includes('_CENTR_RODZAJE_WYDARZEN = ["kongres","zgromadzenie","kurs","zebranie","inne"]'),'Rodzaje wydarzen');
 assert(jsC.includes('function centrWidokWydarzenia()'),'Lista wydarzen w module');
 assert(jsC.includes('function centrWidokWydarzenie('),'Program wydarzenia w module');
 assert(jsC.includes('data-wyd-uchwyt'),'Uchwyt przestawiania punktu');
 assert(jsC.includes('punkt-notatka'),'Notatka punktu');
 assert(jsC.includes('wybierz-pytania'),'Sekcja pytan powtorkowych wydarzenia');
 assert(cssC.includes('.cenWydPunkt{'),'Style punktow programu');
 assert(cssC.includes('.cenWydBtn{min-height:44px'),'Przyciski wydarzen 44px');
 // nawigacja i router
 assert(html.includes('"wydarzenia","wydarzenie"'),'Widoki wydarzen w CENTR_WIDOKI');
 assert(html.includes('"wydarzenia": ["Program wydarzenia",ICO.calendar,lic.wydarzenia]'),'Pozycja w bocznej nawigacji');
 assert(html.includes('centrWidok === "wydarzenie") tresc = centrWidokWydarzenie'),'Router programu');
 // kopia i synchronizacja Centrum
 assert(html.includes('wydarzenia: (typeof _centrPobierzWydarzenia'),'Eksport Centrum niesie wydarzenia');
 assert(html.includes('wydarzeniaDeleted:'),'Eksport Centrum niesie tombstones wydarzen');
 assert(html.includes('st.wydarzeniaMerged'),'Import Centrum laczy wydarzenia');
 // powiazanie notatki
 assert(html.includes('n.wyd.wydarzenieId.slice(0,80)'),'Sanitize powiazania notatki z punktem');
 assert(html.includes('Wróć do programu wydarzenia'),'Powrot z notatki do programu');
 assert(jsC.includes('wyd: { wydarzenieId: w.id, punktId: punkt.id }'),'Notatka punktu z powiazaniem');
 assert(jsC.includes('createTag(w.nazwa)'),'Etykieta wydarzenia na notatce punktu');
 // normalizacja: jeden punkt teraz, limity, stare dane
 const ctx={console,Date,Math,JSON,lsGet:()=>null,lsSet(){},KP:'jws'};
 vm.createContext(ctx);
 vm.runInContext('const _CENTR_RODZAJE_WYDARZEN=["kongres","zgromadzenie","kurs","zebranie","inne"];'
   +'const _CENTR_KSIEGI_PYTAN=["Psalm","Ps","Rzymian","Rzym"];'
   +fn('_centrNowyIdWydarzenia')+fn('_centrCzyTytulInfoWydarzenia')
   +fn('_centrWydzielWersetyPytania')+fn('_centrPodzielPytaniaPowtorkowe')
   +fn('_centrNormPytaniaPowtorkowe')
   +fn('_centrNormPunktWydarzenia')+fn('_centrNormWydarzenie'),ctx);
 const w=ctx._centrNormWydarzenie({id:'wyd_1',nazwa:'Kongres',rodzaj:'kongres',
   dataOd:'2027-07-02',dataDo:'2027-07-04',sesje:[{id:'ses_1',tytul:'Piatek',punkty:[
     {id:'pkt_1',tytul:'A',stan:'teraz'},{id:'pkt_2',tytul:'B',stan:'teraz'},
     {id:'pkt_3',tytul:'',stan:'ukonczony'}]}]});
 assert.equal(w.sesje[0].punkty.length,2,'Punkt bez tytulu odrzucony');
 assert.equal(w.sesje[0].punkty[0].stan,'teraz','Pierwszy punkt teraz zostaje');
 assert.equal(w.sesje[0].punkty[1].stan,'','Drugi punkt teraz zdjety');
 assert.equal(ctx._centrNormWydarzenie({nazwa:''}),null,'Wydarzenie bez nazwy odrzucone');
 // v891: stare wydarzenie z piesnia/muzyka jako punktem -> wstawka info
 const stare=ctx._centrNormWydarzenie({id:'wyd_2',nazwa:'Zgromadzenie',rodzaj:'zgromadzenie',
   sesje:[{id:'ses_2',tytul:'Przed południem',punkty:[
     {id:'pkt_a',tytul:'Muzyka',stan:'ukonczony'},
     {id:'pkt_b',tytul:'Pieśń nr 12 i modlitwa',piesn:'12',stan:'teraz',notatkaGuid:'nota1'},
     {id:'pkt_c',tytul:'Wykład o muzyce w życiu chrześcijanina',stan:'teraz'},
     {id:'pkt_d',tytul:'Przerwa i muzyka'}]}]});
 const sp=stare.sesje[0].punkty;
 assert.equal(sp[0].info,true,'Stara Muzyka nie jest punktem');
 assert.equal(sp[0].tytul,'','Napis Muzyka znika, bez numeru piesni nic sie nie pokazuje');
 assert.equal(sp[0].stan,'','Wstawka bez stanu ukonczony');
 assert.equal(sp[1].info,true,'Stara piesn tylko jako chip');
 assert.equal(sp[1].tytul,'','Napis piesni znika, zostaje sam chip');
 assert.equal(sp[1].stan,'','Wstawka bez stanu teraz');
 assert.equal(sp[1].notatkaGuid,'nota1','Powiazana notatka starej piesni zachowana');
 assert.equal(sp[2].info,false,'Wyklad o muzyce zostaje punktem');
 assert.equal(sp[2].stan,'teraz','Prawdziwy punkt teraz zostaje');
 assert.equal(sp[3].info,true,'Przerwa z muzyka nie jest punktem');
 assert.equal(sp[3].piesn,'','Przerwa z muzyka bez numeru piesni: nic sie nie pokazuje');
 assert.equal(ctx._centrNormWydarzenie({nazwa:'X',rodzaj:'cos',dataOd:'zla'}).rodzaj,'inne','Nieznany rodzaj -> inne');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v890');
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(opt.includes('./modul-centrum.js?v=v921'),'OPTIONAL: modul centrum z wersja v890');
 assert(opt.includes('./style-centrum.css?v=v921'),'OPTIONAL: style centrum z wersja v890');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v890');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-30');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v890)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v890)');
 assert(html.includes('<span class="cl-ver-num">v890</span>'),'Historia zmian w aplikacji ma karte v890');
 assert(html.includes('<span class="cl-ver-num">v889</span>'),'Historia zmian zachowuje karte v889');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Program wydarzenia — v889)'),'CHANGELOG ma wpis v890');
 assert(changelog.includes('(Import programu z PDF — v890)'),'CHANGELOG zachowuje wpis v888');
});


test('v890: import programu wydarzenia z PDF (etap 2)',()=>{
 const jsC=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 const cssC=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const html2=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert(jsC.includes('Importuj program z PDF'),'Przycisk importu programu z PDF');
 assert(jsC.includes('id="wydPdfPlik"'),'Ukryty wybor pliku PDF');
 assert(jsC.includes('accept="application/pdf,.pdf"'),'Wybor tylko PDF');
 assert(jsC.includes('function _wydParsujProgramPdf('),'Parser programu w module Centrum');
 assert(jsC.includes('function _wydImportujPdf('),'Czytanie PDF w module Centrum');
 assert(jsC.includes('./lib/smart-import/pdf.min.js'),'PDF.js inteligentnego importu');
 assert(jsC.includes('pdf.worker.min.js'),'Worker PDF.js');
 assert(jsC.includes('nie ma warstwy tekstu'),'Komunikat skanu bez tekstu');
 assert(jsC.includes('chroniony hasłem'),'Komunikat PDF z haslem');
 assert(jsC.includes('_wydUtworzZImportu(program)'),'Import od razu tworzy wydarzenie (v894, bez szkicu)');
 assert(!jsC.includes('cenWydSzkic'),'Bez okna roboczego importu (v894)');
 assert(!/fetch\([^)]*wol\.jw\.org/.test(jsC),'Bez pobierania z wol.jw.org w module');
 // parser: kongres 3-dniowy
 const ctx={console};vm.createContext(ctx);
 vm.runInContext(fn('_wydParsujProgramPdf'),ctx);
 const k=ctx._wydParsujProgramPdf([
  'Program kongresu regionalnego','Kongres regionalny 2027','2–4 lipca 2027',
  'Piątek','Sesja poranna',
  '9:30 Przemówienie przewodniczącego — Jan Kowalski',
  '9:50 Sympozjum: przykłady wiary (Hebrajczyków 11:1) — Piotr Nowak',
  '10:50 Wykład: jak zachować radość','Rzymian 12:12','Mówca: Adam Zieliński',
  'Sesja południowa','13:30 Dramat biblijny: część pierwsza',
  'Sobota, 3 lipca 2027','Sesja poranna','9:30 Wykład poranny — Jan Kowalski',
  'Pytania powtórkowe','Jakie myśli zastosujesz w służbie?'].join('\n'),'program.pdf');
 assert.equal(k.nazwa,'Kongres regionalny 2027','Nazwa kongresu z naglowka');
 assert.equal(k.rodzaj,'kongres','Rodzaj kongres');
 assert.equal(k.dataOd,'2027-07-02','Data od z zakresu');
 assert.equal(k.dataDo,'2027-07-04','Data do z zakresu');
 assert.equal(k.sesje.length,3,'Trzy sesje kongresu');
 assert.equal(k.sesje[0].tytul,'Piątek — Sesja poranna','Sesja piatkowa poranna');
 assert.equal(k.sesje[0].punkty[0].godzina,'09:30','Godzina punktu');
 assert.equal(k.sesje[0].punkty[0].mowca,'Jan Kowalski','Mowca po myslniku');
 assert.equal(k.sesje[0].punkty[1].wersety,'Hebrajczyków 11:1','Werset z tytulu');
 assert.equal(k.sesje[0].punkty[1].tytul,'Sympozjum: przykłady wiary','Tytul bez wersetu');
 assert.equal(k.sesje[0].punkty[2].wersety,'Rzymian 12:12','Werset z osobnej linii');
 assert.equal(k.sesje[0].punkty[2].mowca,'Adam Zieliński','Mowca z linii Mowca:');
 assert(k.pytaniaPowtorkowe.length===1&&k.pytaniaPowtorkowe[0].tresc.includes('Jakie myśli'),'Pytania powtorkowe w sekcji pytan wydarzenia');
 assert(!k.sesje[k.sesje.length-1].punkty.slice(-1)[0].pytania.includes('Jakie myśli'),'Pytania nie przy ostatnim punkcie');
 // zgromadzenie 1-dniowe + linia nierozpoznana nie ginie
 const z=ctx._wydParsujProgramPdf([
  'Zgromadzenie obwodowe','5 lipca 2027','Sesja poranna',
  '9:30 Wykład otwierający — Jan Kowalski',
  'Dziwna linia bez godziny','10:15 Drugi punkt (Ps 37:5)'].join('\n'),'z.pdf');
 assert.equal(z.rodzaj,'zgromadzenie','Rodzaj zgromadzenie');
 assert.equal(z.dataOd,'2027-07-05','Data zgromadzenia');
 assert.equal(z.sesje[0].punkty.length,2,'Linia niebedaca punktem odrzucona');
 assert.equal(z.sesje[0].punkty[1].wersety,'Ps 37:5','Skrot ksiedgi jako werset');
 // piesni: osobne punkty na poczatku/koncu sesji i odwolanie przy punkcie
 const ps=ctx._wydParsujProgramPdf([
  'Kongres regionalny 2027','2–4 lipca 2027','Piątek','Sesja poranna',
  '9:30 Pieśń 123 i modlitwa','9:40 Wykład (Rzymian 12:12) — Jan Kowalski',
  'Pieśń nr 45','Sesja południowa','13:30 Pieśń 160','13:40 Drugi wykład',
  'Pieśń 7'].join('\n'),'x.pdf');
 assert.equal(ps.sesje[0].punkty.length,3,'Sesja: chip piesni, punkt, chip piesni');
 assert.equal(ps.sesje[0].punkty[0].info,true,'Piesn z modlitwa to sam chip, nie punkt');
 assert.equal(ps.sesje[0].punkty[0].tytul,'','Bez napisu Muzyka i piesn przy chipie');
 assert.equal(ps.sesje[0].punkty[0].piesn,'123','Piesn z modlitwa rozpoznana');
 assert.equal(ps.sesje[0].punkty[1].info,undefined,'Wyklad zostaje prawdziwym punktem');
 assert.equal(ps.sesje[0].punkty[1].wersety,'Rzymian 12:12','Werset punktu do JW Library');
 assert.equal(ps.sesje[0].punkty[2].piesn,'45','Piesn nr na koncu sesji');
 assert.equal(ps.sesje[0].punkty[2].info,true,'Piesn koncowa to wstawka');
 assert.equal(ps.sesje[1].punkty[0].piesn,'160','Piesn na poczatku sesji');
 assert.equal(ps.sesje[1].punkty[0].info,true,'Piesn poczatkowa to wstawka');
 assert.equal(ps.sesje[1].punkty[2].piesn,'7','Piesn zamykajaca wydarzenie');
 assert.equal(ps.sesje[1].punkty[2].info,true,'Piesn zamykajaca to wstawka');
 assert.equal(ps.sesje.flatMap(s2=>s2.punkty).filter(p2=>!p2.info).length,2,
   'Tylko 2 prawdziwe punkty, piesnie nie licza sie do postepu');
 assert(jsC.includes('data-wyd-piesn'),'Chip piesni przy punkcie');
 assert(jsC.includes('1102016800'),'Docid spiewnika w adresie finder piesni');
 assert(jsC.includes('1102022960'),'Wyjatek docid piesni 160');
 assert(!jsC.includes('data-szkic-piesn'),'Bez pola piesni przy punkcie');
 // wariant B: waski program, duze okno punktu obok
 assert(jsC.includes('cenWydUklad')&&jsC.includes('cenWydProgramKol')&&jsC.includes('wydOknoPunktu'),
   'Wariant B: uklad dwoch kolumn z oknem punktu');
 assert(jsC.includes('wybierz-punkt')&&jsC.includes('_wydMontujOkno')&&jsC.includes('_wydZapiszOkno'),
   'Wariant B: klikniecie tytulu przelacza okno, zapis automatyczny');
 assert(fs.readFileSync(path.join(root,'style-centrum.css'),'utf8').includes('@media (min-width:1024px)')&&fs.readFileSync(path.join(root,'style-centrum.css'),'utf8').includes('minmax(300px,355px)'),
   'Wariant B: waska kolumna programu od 1024px');
 const htmlP=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert(htmlP.includes('piesn: piesn'),'Pole piesni w normalizacji punktu');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v890');
 const opt=/const OPTIONAL = \[([\s\S]*?)\];/.exec(sw)[1];
 assert(opt.includes('./modul-centrum.js?v=v921'),'OPTIONAL: modul centrum z wersja v890');
 assert(opt.includes('./style-centrum.css?v=v921'),'OPTIONAL: style centrum z wersja v890');
 assert(html2.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v890');
 assert(html2.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-30');
 assert(html2.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v890)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v890)');
 assert(html2.includes('<span class="cl-ver-num">v890</span>'),'Historia zmian w aplikacji ma karte v890');
 assert(html2.includes('<span class="cl-ver-num">v889</span>'),'Historia zmian zachowuje karte v889');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Import programu z PDF — v890)'),'CHANGELOG ma wpis v890');
 assert(changelog.includes('(Program wydarzenia — v889)'),'CHANGELOG zachowuje wpis v889');
});


test('v891: import prawdziwych programow PDF',()=>{
 const jsC=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 const ctx=context();
 vm.runInContext(fn('_wydParsujProgramPdf')+'\n'+fn('_wydLiniePdf'),ctx);
 // geometria prawdziwego PDF: akcenty jako osobne elementy nad litera
 const el=(s,x,y,w,h)=>({str:s,transform:[1,0,0,1,x,y],width:w,height:h||9});
 const linie=ctx._wydLiniePdf([
  el('9.50',40,321,17),el(' ',57,321,2),el('Pie ',74.19,321.36,14.24),
  el('´',88.43,325.94,0.18),el('s ',86.24,321.36,6.67),
  el('´',92.91,325.94,0.18),el('n nr 7 i modlitwa',90.42,321.36,66.05),
  el('10.15',40,280,21),el('„Szcz© ',74,280.13,26),
  el('´',100.18,284.71,0.18),el('sliwy jest ten, kt ',98,280.13,65),
  el('´',163.12,284.71,0.18),el('ory ufa Jehow§”',160.73,280.13,60),
  el('Zgromadzenie obwodowe ',22.71,70.01,119.4,10),
  el('´',142.11,77.08,0.2,10),el('Swiadk ',139.22,70.01,34.36,10),
  el('´',173.58,75.29,0.2,10),el('ow Jehowy',170.79,70.01,48.51,10)]);
 assert(linie.includes('9.50 Pieśń nr 7 i modlitwa'),'Akcenty lacza Pieśń: '+linie.join(' | '));
 assert(linie.some(l=>l.includes('Szczęśliwy jest ten, który ufa Jehową')),
   'Akcenty i ©/§ naprawione: '+linie.join(' | '));
 assert(linie.includes('Zgromadzenie obwodowe Świadków Jehowy'),
   'Granica slow przed Świadków zachowana: '+linie.join(' | '));
 // uklad prawdziwego zgromadzenia: sesje, smieci, pytania na koncu
 const g=ctx._wydParsujProgramPdf([
  '„Ciesz się życiem”','PSALM 37:4','Zgromadzenie obwodowe Świadków Jehowy',
  'Z PRZEDSTAWICIELEM BIURA ODDZIAŁU 2026-2027','PRZED POŁUDNIEM',
  '9.40 Muzyka','9.50 Pie s n nr 12 i modlitwa',
  '10.00 Jak możesz cieszyć się życiem?',
  '10.15 „Szcz© sliwy jest ten, ktory ufa Jehow§”',
  '10.55 Pieśń nr 45 i ogłoszenia','12.05 Pieśń nr 67',
  'PO POŁUDNIU','13.20 Muzyka','13.30 Pieśń nr 89',
  '14.15 Sympozjum: Co przynosi szczęście?','• Prosty tryb życia',
  '• Jedność w rodzinie','15.00 Pieśń nr 101 i ogłoszenia',
  '15.55 Pieśń nr 160 i modlitwa',
  'Znajdź odpowiedzi na poniższe pytania:',
  '1. W jaki sposób możemy cieszyć się życiem?','(Ps. 37:4)',
  '2. Jak możemy być szczęśliwi mimo problemów?','(Ps. 34:8)',
  '˘ 2026 Watch Tower Bible and Tract','Society of Pennsylvania',
  'CA-przyklad27-P','Informacja organizacyjna na końcu programu',
  '´ ˙ ´'].join('\n'),'program.pdf');
 assert.equal(g.sesje.length,2,'Dwie sesje przed/po poludniu');
 assert.equal(g.sesje[0].tytul,'Przed południem','Sesja przed poludniem');
 assert.equal(g.sesje[1].tytul,'Po południu','Sesja po poludniu');
 const wszystkie=g.sesje.flatMap(s2=>s2.punkty);
 assert.equal(wszystkie.length,11,'Punkty, naglowek sympozjum, czesci i chipy, bez smieci');
 assert.equal(wszystkie.filter(p2=>!p2.info&&!p2.sympozjum).length,4,'4 prawdziwe punkty z czesciami sympozjum');
 assert.equal(wszystkie.filter(p2=>p2.info).length,6,'6 chipow piesni, czysta muzyka pominieta');
 assert(wszystkie.filter(p2=>p2.info).every(p2=>p2.tytul===''&&/\d/.test(p2.piesn)),
   'Bez napisu Muzyka i piesn, zostaja same chipy z numerem');
 assert.equal(wszystkie.map(p2=>p2.piesn).filter(Boolean).join(','),
   '12,45,67,89,101,160','Szesc piesni rozpoznanych');
 assert(wszystkie.some(p2=>p2.tytul.includes('Szczęśliwy jest ten')),
   'Polskie znaki w tytulach');
 assert(!wszystkie.some(p2=>/Watch Tower|CA-przyklad|Informacja organizacyjna|©/.test(p2.tytul)),
   'Napisy koncowe odrzucone');
 const ostatni=wszystkie.filter(p2=>!p2.info&&!p2.sympozjum).slice(-1)[0];
 assert.equal(ostatni.czescSympozjum,true,'Ostatni prawdziwy punkt to czesc sympozjum, nie piesn koncowa');
 assert.equal(g.pytaniaPowtorkowe.length,2,'Dwa pytania w sekcji pytan wydarzenia');
 assert(g.pytaniaPowtorkowe[0].tresc.includes('W jaki sposób możemy')
   &&g.pytaniaPowtorkowe[0].wersety==='Ps. 37:4'
   &&g.pytaniaPowtorkowe[1].tresc.includes('szczęśliwi mimo problemów')
   &&g.pytaniaPowtorkowe[1].wersety==='Ps. 34:8',
   'Pytania powtorkowe w sekcji z wersetami na chipy');
 assert(!JSON.stringify(g.pytaniaPowtorkowe).includes('Informacja organizacyjna'),
   'Napis koncowy po pytaniach odrzucony');
 assert(!ostatni.pytania.includes('W jaki sposób'),'Pytania nie doklejone do ostatniego punktu');
 assert.equal(g.pytania,'','Pytania nie zostaja w polu tekstowym wydarzenia');
 const symp=wszystkie.find(p2=>p2.tytul.startsWith('Sympozjum'));
 assert.equal(symp.sympozjum,true,'Naglowek sympozjum jako grupa');
 assert(wszystkie.some(p2=>p2.czescSympozjum&&p2.tytul==='Prosty tryb życia'),
   'Czesci sympozjum jako osobne punkty');
 assert(jsC.includes('wydInpPunktPytania'),'Pole pytan w edycji punktu z menu');
 assert(jsC.includes('cenWydInfo'),'Sam chip piesni miedzy punktami w programie');
 assert(jsC.includes('cenWydInfo'),'Sam chip piesni miedzy punktami');
 assert(jsC.includes('dodaj-info'),'Reczne dodawanie piesni');
 assert(!jsC.includes('ℹ️ informacyjnie'),'Bez napisu informacyjnego przy piesni');
 assert(!jsC.includes('+ Pieśń/muzyka'),'Bez przycisku Piesn/muzyka');
 // bez pola piesni przy punkcie i bez strzalek
 assert(!jsC.includes('punkt-gora')&&!jsC.includes('punkt-dol')
   &&!jsC.includes('sesja-gora')&&!jsC.includes('sesja-dol')
   &&!jsC.includes('szkic-punkt-gora')&&!jsC.includes('>↑<')&&!jsC.includes('>↓<'),
   'Bez przyciskow strzalek w programie');
 assert(!jsC.includes('data-szkic-piesn'),
   'Bez pola numeru piesni: sam chip miedzy punktami');
 assert(jsC.includes('data-wyd-uchwyt'),'Przestawianie punktow przeciąganiem za uchwyt');
 const tp=ctx._wydParsujProgramPdf([
  'Kongres regionalny 2027','2–4 lipca 2027','Sesja poranna',
  '9:30 Wykład o radości, Pieśń 88 — Jan Kowalski',
  '10:00 Drugi wykład','Pieśń 99'].join('\n'),'t.pdf');
 const tpP=tp.sesje[0].punkty;
 assert.equal(tpP[0].piesn,'','Piesn nie jest polem punktu z tytulu');
 assert.equal(tpP[1].info,true,'Piesn z tytulu punktu to chip po punkcie');
 assert.equal(tpP[1].piesn,'88','Numer chipa z tytulu punktu');
 assert.equal(tpP[2].piesn,'','Piesn z linii pomocniczej nie jest polem punktu');
 assert.equal(tpP[3].info,true,'Piesn z linii pomocniczej to chip po punkcie');
 assert.equal(tpP[3].piesn,'99','Numer chipa z linii pomocniczej');
 // migracja: stary punkt z polem piesn -> chip miedzy punktami
 const ctxN={console,Date,Math,JSON,lsGet:()=>null,lsSet(){},KP:'jws'};
 vm.createContext(ctxN);
 vm.runInContext('const _CENTR_RODZAJE_WYDARZEN=["kongres","zgromadzenie","kurs","zebranie","inne"];'
   +'const _CENTR_KSIEGI_PYTAN=["Psalm","Ps","Rzymian","Rzym"];'
   +fn('_centrNowyIdWydarzenia')+fn('_centrCzyTytulInfoWydarzenia')
   +fn('_centrWydzielWersetyPytania')+fn('_centrPodzielPytaniaPowtorkowe')
   +fn('_centrNormPytaniaPowtorkowe')
   +fn('_centrNormPunktWydarzenia')+fn('_centrNormWydarzenie'),ctxN);
 const mig=ctxN._centrNormWydarzenie({id:'wyd_3',nazwa:'Kongres',rodzaj:'kongres',
   sesje:[{id:'ses_3',tytul:'Sesja',punkty:[
     {id:'pkt_x',tytul:'Wykład',piesn:'88',notatkaGuid:'nota9'},
     {id:'pkt_y',tytul:'Drugi wykład'}]}]});
 const mp=mig.sesje[0].punkty;
 assert.equal(mp.length,3,'Stare pole piesn wydzielone do chipa');
 assert.equal(mp[0].piesn,'','Punkt bez pola piesn po migracji');
 assert.equal(mp[0].notatkaGuid,'nota9','Notatka punktu zachowana w migracji');
 assert.equal(mp[1].info,true,'Chip piesni miedzy punktami po migracji');
 assert.equal(mp[1].piesn,'88','Numer chipa po migracji');
 assert.equal(mp[2].tytul,'Drugi wykład','Kolejnosc punktow zachowana');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v894');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v894');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v897)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v897)');
 assert(html.includes('<span class="cl-ver-num">v891</span>'),'Historia zmian ma karte v891');
 assert(html.includes('<span class="cl-ver-num">v890</span>'),'Historia zmian zachowuje karte v890');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Import prawdziwych programów PDF — v891)'),'CHANGELOG ma wpis v894');
});



test('v892: import bez szkicu, sympozjum jako grupa, zolty Wniosek',()=>{
 const jsC=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 const cssC=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const ctx={console};vm.createContext(ctx);
 vm.runInContext(fn('_wydParsujProgramPdf'),ctx);
 // prawdziwy uklad: sympozjum z czesciami punktorowymi
 const g=ctx._wydParsujProgramPdf([
  'Zgromadzenie obwodowe Świadków Jehowy','PRZED POŁUDNIEM',
  '9.50 Pieśń nr 7 i modlitwa','10.00 Jak możesz cieszyć się życiem?',
  '10.15 „Szczęśliwy jest ten, który ufa Jehowie”',
  '10.30 „Szczęśliwi są ci, którzy mieszkają w Twoim domu!”',
  '10.55 Pieśń nr 37 i ogłoszenia','PO POŁUDNIU',
  '13.30 Pieśń nr 111','13.35 Ciekawe przeżycia',
  '14.15 Sympozjum: Co przynosi prawdziwe','szczęście?',
  '• Prosty tryb życia','• Prawdziwi przyjaciele — Jan Kowalski',
  '• Jedność w rodzinie (Ps. 133:1)',
  '15.00 Pieśń nr 88 i ogłoszenia',
  '15.10 „Szczęśliwy jest lud, którego Bogiem jest Jehowa!”',
  '15.55 Pieśń nr 161 i modlitwa',
  'Znajdź odpowiedzi na poniższe pytania:',
  '1. Jak możemy być szczęśliwi?','(Ps. 37:4)'].join('\n'),'program.pdf');
 const wszystkie=g.sesje.flatMap(s2=>s2.punkty);
 const nagl=wszystkie.find(p=>p.sympozjum);
 assert(nagl&&nagl.tytul==='Sympozjum: Co przynosi prawdziwe szczęście?',
   'Naglowek sympozjum z zawinietym tytulem');
 assert.equal(nagl.godzina,'14:15','Godzina sympozjum');
 const czesci=wszystkie.filter(p=>p.czescSympozjum);
 assert.equal(czesci.length,3,'Trzy czesci sympozjum jako osobne punkty');
 assert.equal(JSON.stringify(czesci.map(p=>p.tytul)),JSON.stringify(
   ['Prosty tryb życia','Prawdziwi przyjaciele','Jedność w rodzinie']),
   'Tytuly czesci sympozjum');
 assert(czesci.every(p=>p.sympozjumTytul===nagl.tytul),
   'Czesci znaja swoje sympozjum');
 assert.equal(czesci[1].mowca,'Jan Kowalski','Mowca czesci sympozjum');
 assert.equal(czesci[2].wersety,'Ps. 133:1','Werset czesci sympozjum');
 const wlasciwe=wszystkie.filter(p=>!p.info&&!p.sympozjum);
 assert.equal(wlasciwe.length,8,'Postep liczy czesci, nie naglowek (5 rano + przezycia + 3 czesci + wyklad - 1)');
 const ostatni=wlasciwe[wlasciwe.length-1];
 assert(ostatni.tytul.includes('Szczęśliwy jest lud')
   &&!ostatni.pytania.includes('Jak możemy być szczęśliwi?'),
   'Pytania nie przy ostatnim prawdziwym punkcie');
 assert(g.pytaniaPowtorkowe.length===1
   &&g.pytaniaPowtorkowe[0].tresc.includes('Jak możemy być szczęśliwi?')
   &&g.pytaniaPowtorkowe[0].wersety==='Ps. 37:4',
   'Pytania powtorkowe w sekcji pytan wydarzenia (v892 uklad)');
 // czesci z godzinami pod naglowkiem bez godziny
 const t=ctx._wydParsujProgramPdf([
  'Kongres regionalny 2027','Sesja poranna',
  '9:30 Przemówienie przewodniczącego',
  'Sympozjum: Przykłady wiary',
  '10:15 Wiara Noego — Jan Kowalski','10:30 Wiara Abrahama',
  '10:45 Pieśń 88','11:00 Wykład końcowy'].join('\n'),'k.pdf');
 const tp=t.sesje[0].punkty;
 const tNagl=tp.find(p=>p.sympozjum);
 assert(tNagl&&tNagl.tytul==='Sympozjum: Przykłady wiary',
   'Naglowek sympozjum bez godziny');
 const tCzesci=tp.filter(p=>p.czescSympozjum);
 assert.equal(JSON.stringify(tCzesci.map(p=>p.godzina+':'+p.tytul)),JSON.stringify(
   ['10:15:Wiara Noego','10:30:Wiara Abrahama']),
   'Punkty z godzinami pod naglowkiem sa czesciami sympozjum');
 assert.equal(tp[tp.length-1].czescSympozjum,undefined,
   'Wyklad po piesni nie jest czescia sympozjum');
 // sympozjum bez czesci zostaje zwyklym punktem
 const j=ctx._wydParsujProgramPdf([
  'Kongres regionalny 2027','Sesja poranna',
  '9:50 Sympozjum: przykłady wiary (Hebrajczyków 11:1) — Piotr Nowak',
  '10:50 Wykład: jak zachować radość'].join('\n'),'j.pdf');
 assert.equal(j.sesje[0].punkty[0].sympozjum,undefined,
   'Sympozjum bez czesci to zwykly punkt z notatka');
 assert.equal(j.sesje[0].punkty[1].czescSympozjum,undefined,
   'Nastepny wyklad nie jest czescia sympozjum z godzina');
 // migracja starego wydarzenia: czesci w polu pytan
 const ctxN={console,Date,Math,JSON,lsGet:()=>null,lsSet(){},KP:'jws'};
 vm.createContext(ctxN);
 vm.runInContext('const _CENTR_RODZAJE_WYDARZEN=["kongres","zgromadzenie","kurs","zebranie","inne"];'
   +fn('_centrNowyIdWydarzenia')+fn('_centrCzyTytulInfoWydarzenia')
   +'const _CENTR_KSIEGI_PYTAN=["Psalm","Ps","Rzymian","Rzym"];'
   +fn('_centrWydzielWersetyPytania')+fn('_centrPodzielPytaniaPowtorkowe')
   +fn('_centrNormPytaniaPowtorkowe')
   +fn('_centrNormPunktWydarzenia')+fn('_centrNormWydarzenie'),ctxN);
 const mig=ctxN._centrNormWydarzenie({id:'wyd_9',nazwa:'Zgromadzenie',rodzaj:'zgromadzenie',
   sesje:[{id:'ses_9',tytul:'Po południu',punkty:[
     {id:'pkt_s',godzina:'14:15',tytul:'Sympozjum: Co przynosi szczęście?',
      pytania:'• Prosty tryb życia\n• Jedność w rodzinie\n1. Pytanie powtórkowe?',
      stan:'teraz',notatkaGuid:'notaS'},
     {id:'pkt_k',godzina:'15:10',tytul:'Wykład końcowy'}]}]});
 const mp=mig.sesje[0].punkty;
 assert.equal(mp.length,4,'Stare sympozjum rozdzielone na naglowek i czesci');
 assert.equal(mp[0].sympozjum,true,'Naglowek grupy po migracji');
 assert.equal(mp[0].stan,'','Naglowek bez stanu teraz');
 assert.equal(JSON.stringify(mp.slice(1,3).map(p=>p.tytul)),JSON.stringify(
   ['Prosty tryb życia','Jedność w rodzinie']),'Czesci po migracji');
 assert(mp.slice(1,3).every(p=>p.czescSympozjum
   &&p.sympozjumTytul==='Sympozjum: Co przynosi szczęście?'),
   'Czesci po migracji znaja sympozjum');
 assert.equal(mp[1].notatkaGuid,'notaS','Notatka przechodzi na pierwsza czesc');
 assert.equal(mp[1].stan,'teraz','Stan teraz przechodzi na pierwsza czesc');
 assert(!mp[2].pytania.includes('Pytanie powtórkowe')
   &&mig.pytaniaPowtorkowe.length===1
   &&mig.pytaniaPowtorkowe[0].tresc.includes('Pytanie powtórkowe'),
   'Pytania powtorkowe migruja do sekcji, nie na ostatnia czesc');
 const mig2=ctxN._centrNormWydarzenie(mig);
 assert.equal(mig2.sesje[0].punkty.length,4,'Migracja stabilna przy ponownym zapisie');
 // import bez okna roboczego: od razu wydarzenie w widoku B
 assert(jsC.includes('_wydUtworzZImportu(program)')
   &&jsC.includes('Zaimportowano program'),
   'Import PDF od razu tworzy wydarzenie');
 assert(!jsC.includes('cenWydSzkic')&&!cssC.includes('.cenWydSzkic')
   &&!jsC.includes('szkic-utworz')&&!jsC.includes('data-szkic-'),
   'Bez okna roboczego/szkicu importu');
 assert(jsC.includes('Nie rozpoznano punktów programu'),
   'Czytelny blad, gdy PDF nie jest programem');
 // mowca i wersety u gory okna punktu, zapis automatyczny
 assert(jsC.includes('id="wydOknoMowca"')&&jsC.includes('data-wyd-okno-pole="mowca"')
   &&jsC.includes('id="wydOknoWersety"')&&jsC.includes('data-wyd-okno-pole="wersety"'),
   'Pola mowcy i wersetow w naglowku okna punktu');
 assert(jsC.includes('_wydOknoPoleZapisz')&&jsC.includes('cenWydOknoPola'),
   'Zapis automatyczny pol okna i odswiezenie wiersza');
 assert(cssC.includes('.cenWydOknoPole input{')&&cssC.includes('.cenWydPunkt.czesc{')
   &&cssC.includes('.cenWydSympozjum{'),
   'Style pol okna i sympozjum');
 // zolty Wniosek wszedzie, Klejnot teal bez zmian
 assert(html.includes('.ncontent div.callout-conclusion{--callout:#a16207'),
   'Wniosek bursztynowo-zolty w edytorze i czytniku');
 assert(html.includes('background:color-mix(in srgb,#eab308 17%,var(--panel))'),
   'Miekkie zolte tlo Wniosku');
 assert(html.includes('.ncontent div.callout-gem{--callout:#0d9488'),
   'Klejnot duchowy nadal teal');
 assert(html.includes('#ebPop .calloutIco-conclusion{--callout:#a16207}'),
   'Zolty Wniosek w menu wstawiania');
 const pliki=fs.readFileSync(path.join(root,'modul-plikow.js'),'utf8');
 assert(pliki.includes('.callout-conclusion{--callout:#a16207;background:#fef9c3}'),
   'Zolty Wniosek w eksporcie');
 assert(pliki.includes('#jwPrintOnly .callout-conclusion{--callout:#a16207;background:#fef9c3!important}'),
   'Zolty Wniosek w druku');
 assert(!pliki.includes('.callout-conclusion{--callout:#059669'),
   'Bez zielonego Wniosku w eksporcie');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v894');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v894');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v897)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v897)');
 assert(html.includes('<span class="cl-ver-num">v892</span>'),'Historia zmian ma karte v892');
 assert(html.includes('<span class="cl-ver-num">v891</span>'),'Historia zmian zachowuje karte v891');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Import bez okna roboczego i sympozjum — v892)'),'CHANGELOG ma wpis v894');
});



test('v893: linki do piesni 152-163',()=>{
 const fs=require('fs'),path=require('path');
 const root=path.join(__dirname,'..');
 const jsC=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 // mapa wyjatkow: cala seria 152-163
 for(let nr=152;nr<=163;nr++){
   assert(jsC.includes(nr+': '+(1102022800+nr)),
     'Wyjatek docid piesni '+nr+' z serii 11020229xx');
 }
 // docid liczony ta sama logika co _wydPiesnUrl
 const m=jsC.match(/const _WYD_PIESN_DOCID_WYJATKI = \{([^}]*)\};/);
 assert(m,'Mapa wyjatkow docid istnieje');
 const wyjatki={};
 m[1].split(',').forEach(w=>{const p=w.split(':').map(x=>x.trim());
   if(p.length===2)wyjatki[parseInt(p[0],10)]=parseInt(p[1],10);});
 const docid=nr=>wyjatki[nr]||(1102016800+nr);
 assert.equal(docid(1),1102016801,'Piesn 1 z formuly');
 assert.equal(docid(151),1102016951,'Piesn 151 jeszcze z formuly');
 assert.equal(docid(152),1102022952,'Piesn 152 z serii 11020229xx');
 assert.equal(docid(160),1102022960,'Piesn 160 z serii 11020229xx');
 assert.equal(docid(163),1102022963,'Piesn 163 z serii 11020229xx');
 assert(jsC.includes('const docid = _WYD_PIESN_DOCID_WYJATKI[n] || (1102016800 + n);'),
   'Formula 1-151 i wyjatkow 152-163 w _wydPiesnUrl');
 // chip piesni w programie uzywa tego adresu
 assert(jsC.includes('data-wyd-piesn'),'Chip piesni w programie wydarzenia');
 assert(jsC.includes('_wydPiesnUrl('),'Klik chipu otwiera adres piesni');
 // wersja
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v894');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v894');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-30');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v897)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v897)');
 assert(html.includes('<span class="cl-ver-num">v896</span>'),'Historia zmian ma karte v894');
 assert(html.includes('<span class="cl-ver-num">v892</span>'),'Historia zmian zachowuje karte v892');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Linki do pieśni 152–163 — v893)'),'CHANGELOG ma wpis v893');
});

test('v894: podswietlenie kolorem bez rozjezdzania tekstu',()=>{
 const fs=require('fs'),path=require('path');
 const root=path.join(__dirname,'..');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const pliki=fs.readFileSync(path.join(root,'modul-plikow.js'),'utf8');
 // mark bez paddingu/marginesu: kolor nie doklada szerokosci
 assert(html.includes('mark { padding: 0; margin: 0; border-radius: 2px;'),
   'mark bez paddingu w rdzeniu');
 assert(!html.includes('mark { padding: 1px 3px'),
   'Bez starego paddingu 1px 3px na mark');
 assert(html.includes('box-decoration-break: clone'),
   'Podswietlenie lamane miedzy wierszami z klonowaniem tla');
 // trafienia wyszukiwania i puls tez bez paddingu
 assert(html.includes('.ncontent mark.fsHit{background:#ffe58a;color:inherit;border-radius:2px;padding:0}'),
   'mark.fsHit bez paddingu');
 assert(html.includes('mark.szukajTrafieniePuls{ background:#fde047; color:#1c1917; border-radius:2px; padding:0;'),
   'Puls trafienia bez paddingu');
 // eksport i druk
 assert(pliki.includes('mark{padding:0;border-radius:2px;'),
   'mark bez paddingu w eksporcie');
 assert(pliki.includes('#jwPrintOnly mark{padding:0!important;border-radius:2px!important;'),
   'mark bez paddingu w druku');
 assert(!pliki.includes('mark{padding:0 2px'),
   'Bez paddingu mark w modul-plikow');
 // kolory podswietlen bez zmian
 assert(html.includes('mark.hl1 { background: var(--hl1); color: var(--hl1-text); }'),'Kolor hl1 w rdzeniu z kolorem tekstu');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v894');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v894');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-30');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v897)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v897)');
 assert(html.includes('<span class="cl-ver-num">v896</span>'),'Historia zmian ma karte v894');
 assert(html.includes('<span class="cl-ver-num">v893</span>'),'Historia zmian zachowuje karte v893');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Podświetlenie bez rozjeżdżania tekstu — v894)'),'CHANGELOG ma wpis v894');
 assert(changelog.includes('(Linki do pieśni 152–163 — v893)'),'CHANGELOG zachowuje wpis v893');
});

test('v895: Klejnoty calej bazy (widok, indeks, otwarcie bloku)',()=>{
 const fs=require('fs'),path=require('path');
 const root=path.join(__dirname,'..');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const jsC=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 const cssC=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 // router, nawigacja, naglowek
 assert(html.includes('"klejnoty","projekty"'),'CENTR_WIDOKI ma klejnoty');
 assert(html.includes('"wydarzenie","klejnoty","studium-osobiste"'),'Widok klejnoty leniwy z modulem Centrum');
 assert(html.includes('"klejnoty": ["Klejnoty"'),'Pozycja Klejnoty w bocznej nawigacji');
 assert(html.includes('klejnoty:["Klejnoty"'),'Naglowek widoku Klejnoty');
 assert(html.includes('centrWidok === "klejnoty") tresc = centrNaglowekWidoku() + centrWidokKlejnoty()'),
   'Router rysuje widok Klejnoty');
 // indeks partiami, sito tekstowe, tylko odczyt
 assert(jsC.includes('function _klejnotyZbudujIndeks()'),'Budowa indeksu klejnotow');
 assert(jsC.includes('i + 400'),'Indeks partiami po 400 notatek');
 assert(jsC.includes('n.h.indexOf("callout-gem") < 0'),'Sito tekstowe przed parsowaniem');
 assert(jsC.includes('querySelectorAll(".callout-gem")'),'Ekstrakcja blokow Klejnot');
 assert(!/function _klejnoty[\s\S]{0,4000}saveNote/.test(jsC),'Indeks klejnotow tylko odczyt, bez zapisu notatek');
 // tresc karty: wersety, hasztagi, etykiety, klejnot dnia, pusty stan
 assert(jsC.includes('function _klejnotyWersety(tekst)'),'Wersety z bloku');
 assert(jsC.includes('finderUrl(ref)'),'Chipy wersetow otwieraja JW Library');
 assert(jsC.includes('function _klejnotyHasztagi(tekst)'),'Hasztagi notatki i bloku');
 assert(jsC.includes('function _klejnotyDnia(lista)'),'Klejnot dnia');
 assert(jsC.includes('Nie masz jeszcze klejnotów'),'Pusty stan z wyjasnieniem');
 assert(jsC.includes('data-cklejnot-filtr'),'Filtr etykiety/hasztagu');
 assert(jsC.includes('data-cklejnot-sort'),'Sortowanie najnowsze/najstarsze');
 assert(jsC.includes('cenKlejnotySzukajInp'),'Wyszukiwanie w klejnotach');
 // otwarcie notatki w miejscu bloku
 assert(html.includes('data-cklejnot'),'Klik karty klejnotu w rdzeniu');
 assert(html.includes('querySelectorAll(".callout-gem")'),'Przewiniecie do bloku w czytniku');
 assert(html.includes('scrollIntoView({behavior:"smooth",block:"center"})'),'Blok na srodku czytnika');
 // style
 assert(cssC.includes('.cenKlejnotySiatka{display:grid'),'Siatka kart klejnotow');
 assert(cssC.includes('.cenKlejnotKarta{'),'Karta klejnotu');
 assert(!/#2563eb|#3b82f6/i.test(cssC.slice(cssC.indexOf('v895: Klejnoty'))),'Bez stalego niebieskiego w stylach v895');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v896');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v896');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-30');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v897)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v897)');
 assert(html.includes('<span class="cl-ver-num">v895</span>'),'Historia zmian ma karte v895');
 assert(html.includes('<span class="cl-ver-num">v894</span>'),'Historia zmian zachowuje karte v894');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Klejnoty całej bazy — v895)'),'CHANGELOG ma wpis v895');
 assert(changelog.includes('(Podświetlenie bez rozjeżdżania tekstu — v894)'),'CHANGELOG zachowuje wpis v894');
});


test('v896: telefon 390 px (uklad waskich ekranow, toast-karta)',()=>{
 const fs=require('fs'),path=require('path');
 const root=path.join(__dirname,'..');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const cssC=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const cssP=fs.readFileSync(path.join(root,'style-plany.css'),'utf8');
 // warstwa telefonu w rdzeniu: naglowki, zakladki, toast, siatki
 assert(html.includes('v896: pakiet 1 "telefon 390 px"'),'Warstwa CSS telefonu w rdzeniu');
 assert(html.includes('.cenSubTytul,.cenSubPodtytul{white-space:normal'),'Naglowki widokow zawijane zamiast wielokropka');
 assert(html.includes('.cenTabsRow{flex-wrap:wrap'),'Zakladki zawijane w wierszach');
 assert(html.includes('#toast{left:12px;right:12px;max-width:none;min-width:0;'),'Toast jako karta mieszczaca sie w ekranie');
 assert(html.includes('border-radius:16px;padding:12px 16px;text-align:left'),'Toast prostokatny, nie owal');
 assert(html.includes('mask-image:linear-gradient(90deg,#000 calc(100% - 28px),transparent)'),'Wskazowka przewijania szybkich filtrow');
 assert(html.includes('.cenProjGrid{grid-template-columns:1fr}'),'Siatka Projektow jednokolumnowa na telefonie');
 assert(html.includes('#centrum .cenSiatkaTrio{grid-template-columns:1fr}'),'Siatka Ostatnich jednokolumnowa na telefonie');
 // toast: czas proporcjonalny do dlugosci
 assert(html.includes('Math.min(9000, Math.max(typ==="err" ? 5200 : 2600, String(msg||"").length * 55))'),
   'Czas toastu proporcjonalny do dlugosci komunikatu');
 // cele/nawyki i kalendarz nawyku
 assert(cssC.includes('v896: pakiet 1 "telefon 390 px"'),'Warstwa CSS telefonu w Centrum');
 assert(cssC.includes('.cenCeleWidok .cenWeekMatrixNameTxt{white-space:normal'),'Nazwa nawyku w przegladzie tygodnia bez wielokropka');
 assert(cssC.includes('.cenCeleWidok .cenWeekMatrixTable td:first-child{flex:1 1 100%;order:1}'),
   'Nazwa nawyku na cala szerokosc wiersza');
 assert(cssC.includes('.cenCelKalMiesBar{flex-wrap:wrap'),'Pasek miesiaca kalendarza zawijany');
 assert(cssC.includes('.cenKalCelCell{min-height:40px'),'Komorki dni kalendarza min. 40 px');
 assert(cssC.includes('.cenKlejnotZrodlo{white-space:normal'),'Zrodlo klejnotu zawijane');
 // plany
 assert(cssP.includes('v896: pakiet 1 "telefon 390 px"'),'Warstwa CSS telefonu w planach');
 assert(cssP.includes('.cenSciezkaTrackItems{grid-template-columns:repeat(4,minmax(0,1fr))'),'Tor latarni zawijany');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v896');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v896');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-30');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v897)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v897)');
 assert(html.includes('<span class="cl-ver-num">v896</span>'),'Historia zmian ma karte v896');
 assert(html.includes('<span class="cl-ver-num">v895</span>'),'Historia zmian zachowuje karte v895');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Telefon 390 px — v896)'),'CHANGELOG ma wpis v896');
 assert(changelog.includes('(Klejnoty całej bazy — v895)'),'CHANGELOG zachowuje wpis v895');
});


test('v897: kolory podswietlen hl1-hl7 w rdzeniu i paleta nocna',()=>{
 const fs=require('fs'),path=require('path');
 const root=path.join(__dirname,'..');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const cssPliki=fs.readFileSync(path.join(root,'style-pliki.css'),'utf8');
 // wszystkie style hl1-hl7 w rdzeniu, zaden w leniwym style-pliki.css
 for(let i=1;i<=7;i++){
   assert(html.includes('mark.hl'+i+' { background: var(--hl'+i+'); color: var(--hl'+i+'-text); }'),
     'mark.hl'+i+' w rdzeniu z kolorem tekstu');
   assert(!cssPliki.includes('mark.hl'+i+' {'),'mark.hl'+i+' nie ma w leniwym style-pliki.css');
 }
 // paleta dzienna pastelowa jak dotychczas
 assert(html.includes('--hl1:#ffe97d; --hl2:#b7e4a7; --hl3:#a8d5f2; --hl4:#d9b8f0; --hl5:#f5b0b0; --hl6:#ffcf8f; --hl7:#9fe3d5;'),
   'Paleta dzienna bez zmian');
 // paleta nocna i OLED: te same odcienie, ciemniejsze i nasycone
 assert(html.includes('html[data-theme="dark"], html[data-reader-theme="dark"]'),'Paleta nocna aplikacji i czytnika');
 assert(html.includes('--hl1:#c99a00; --hl2:#4c9a2a; --hl3:#2563a8; --hl4:#9457d6;'),'Noc: zolty/zielony/niebieski/fioletowy');
 assert(html.includes('--hl5:#b23a48; --hl6:#dd7e1f; --hl7:#0ea5a4;'),'Noc: czerwony/pomaranczowy/turkusowy');
 assert(html.includes('html[data-theme="oled"], html[data-reader-theme="oled"]'),'Paleta OLED aplikacji i czytnika');
 assert(html.includes('--hl1:#b98a00; --hl2:#4c9a2a; --hl3:#1d5490; --hl4:#7c4dbd;'),'OLED: glebsze odcienie');
 // jasny czytnik przy nocnej aplikacji wraca do pasteli
 assert(html.includes('#modalFs[data-reader-theme="light"]'),'Jasny czytnik ma wlasna palete');
 assert(html.includes('#modalFs[data-reader-theme="dark"]'),'Nocny czytnik ma wlasna palete');
 // nocny mark bez klasy nie nadpisuje koloru tekstu podswietlen
 assert(!html.includes('html[data-theme="dark"] mark{\n  color:'),'Brak nadpisywania koloru tekstu mark w nocy');
 // bez rozjezdzania tekstu (v894)
 assert(html.includes('mark { padding: 0; margin: 0;'),'mark nadal bez paddingu');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v897');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v897');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-30');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v897)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v897)');
 assert(html.includes('<span class="cl-ver-num">v897</span>'),'Historia zmian ma karte v897');
 assert(html.includes('<span class="cl-ver-num">v896</span>'),'Historia zmian zachowuje karte v896');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Kolory podświetleń w nocnym czytniku — v897)'),'CHANGELOG ma wpis v897');
 assert(changelog.includes('(Telefon 390 px — v896)'),'CHANGELOG zachowuje wpis v896');
});


test('v898: cala notatka w czytniku bez wysokosci karty z listy',()=>{
 const fs=require('fs'),path=require('path');
 const root=path.join(__dirname,'..');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 // CSS czytnika: bez limitu wysokosci, wewnetrznego przewijania i maski
 assert(html.includes('v898: wlasna wysokosc karty (pole wys) dotyczy TYLKO listy'),'Komentarz v898 w CSS czytnika');
 assert(html.includes('#fsWrap .ncontent{max-height:none!important;overflow:visible!important;'),'Czytnik bez limitu wysokosci tresci');
 assert(html.includes('-webkit-mask-image:none!important;mask-image:none!important'),'Czytnik bez maski przygaszania');
 // renderFs zdejmuje inline wysokosc i klasy z karty czytnika
 assert(html.includes('card.classList.remove("wlasnaWys","pelnaWys");'),'renderFs zdejmuje klasy wysokosci');
 assert(html.includes('_fsCont.style.maxHeight=""; _fsCont.style.overflowY="";'),'renderFs zdejmuje inline wysokosc');
 // lista nadal stosuje zapisana wysokosc (pole wys nietkniete)
 assert(html.includes('tresc.style.maxHeight = w + "px";'),'Lista nadal stosuje wlasna wysokosc');
 // pozycja czytania: dol zapisuje tylko wynik 100%, otwarcie od poczatku
 assert(html.includes('if(max>200 && fm.scrollTop>=max-8){'),'saveReadPos sprawdza dol przed zapisem pozycji');
 assert(html.includes('fr[fsGuid]=Math.max(1, Math.min(99,'),'Ulamkowa pozycja w srodku max 99%');
 assert(html.includes('if((+frac||0)>=100 || (pos && max>200 && pos>=max-8)){'),'restoreReadPos: 100% otwiera od poczatku');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v900');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v900');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-30');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v903)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v903)');
 assert(html.includes('<span class="cl-ver-num">v900</span>'),'Historia zmian ma karte v900');
 assert(html.includes('<span class="cl-ver-num">v898</span>'),'Historia zmian zachowuje karte v898');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Cała notatka w czytniku — v898)'),'CHANGELOG ma wpis v898');
 assert(changelog.includes('(Kolory podświetleń w nocnym czytniku — v897)'),'CHANGELOG zachowuje wpis v897');
});


test('v899: zwijany wiersz szczegolow czytnika i trzy kropki na koncu paska',()=>{
 const fs=require('fs'),path=require('path');
 const root=path.join(__dirname,'..');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 // waski wiersz 40 px, panel, chevron
 assert(html.includes('.fsSzczegolyBtn{display:flex;'),'Wiersz szczegolow ma styl');
 assert(html.includes('height:40px;min-height:40px'),'Wiersz ma 40 px wysokosci');
 assert(html.includes('.fsSzczegolyPanel[hidden]{display:none!important}'),'Panel ukryty gdy zwiniety');
 assert(html.includes('#modalFs .fsSzczegolyPanel .fsBar{'),'Pasek przyciskow w panelu');
 // JS: budowa wiersza i panelu, wstazka i pasek w panelu, stan zapamietany
 assert(html.includes('szBtn.className = "fsSzczegolyBtn";'),'renderFs buduje wiersz');
 assert(html.includes('Szczegóły i narzędzia'),'Napis wiersza');
 assert(html.includes('szPanel.appendChild(ribbonEl);'),'Wstazka metadanych w panelu');
 assert(html.includes('szPanel.appendChild(bar);'),'Pasek przyciskow w panelu');
 assert(!html.includes('card.insertBefore(bar, cont);'),'Pasek nie stoi juz przed trescia');
 assert(html.includes('localStorage.getItem(KP+"FsSzczegoly")==="1"'),'Stan zwiniecia odczytywany');
 assert(html.includes('lsSet(KP+"FsSzczegoly", open ? "1" : "0")'),'Stan zwiniecia zapisywany');
 assert(html.includes('fsSzczegolyPct'),'Procent w wierszu');
 // panele poza panelem szczegolow
 assert(html.includes('card.insertBefore(fbox, cont);'),'Panel Znajdz poza panelem szczegolow');
 assert(html.includes('card.insertBefore(toc, cont);'),'Spis poza panelem szczegolow');
 assert(html.includes('card.insertBefore(marks, cont);'),'Zakladki poza panelem szczegolow');
 // dolny pasek: same trzy kropki, bez napisu, na koncu po Aa
 assert(!html.includes('content:"Więcej"'),'Brak napisu Wiekszej na przycisku');
 assert(html.includes('moreBtn.setAttribute("aria-label","Więcej");'),'Etykieta aria Wiekszej');
 assert(html.includes('if(br) br.appendChild(moreBtn);'),'Kropki przeniesione na koniec paska');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v900');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v900');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-30');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v903)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v903)');
 assert(html.includes('<span class="cl-ver-num">v899</span>'),'Historia zmian ma karte v899');
 assert(html.includes('<span class="cl-ver-num">v898</span>'),'Historia zmian zachowuje karte v898');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Węższy nagłówek czytnika i trzy kropki na końcu paska — v899)'),'CHANGELOG ma wpis v899');
 assert(changelog.includes('(Cała notatka w czytniku — v898)'),'CHANGELOG zachowuje wpis v898');
});


test('v900: kalendarz nawyku, stopka w jednym rzedzie, mniejsze karty',()=>{
 const fs=require('fs'),path=require('path');
 const root=path.join(__dirname,'..');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const cen=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const modul=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 // przyczyna: --kb bez limitu splaszczal modal kalendarza
 assert(html.includes('if(zajete > window.innerHeight * 0.65) return 0;'),'Pomiar klawiatury odrzuca anomalie viewportu');
 assert(html.includes('min(var(--kb, 0px), 45dvh)'),'Limit wysokosci modala z limitem --kb');
 assert(modul.includes('document.documentElement.style.setProperty("--kb", "0px");'),'Kalendarz zeruje --kb przed otwarciem');
 assert(modul.includes('pudloKal.getBoundingClientRect().height < 240'),'Kalendarz wymusza wysokosc gdy pudelko zwiniete');
 assert(cen.includes('#modalCelKalendarz .cenGoalModal{'),'Kalendarz ma wlasna warstwe v900');
 assert(cen.includes('height:min(calc(100dvh - 20px),980px) !important;'),'Kalendarz ma pewna wysokosc');
 assert(cen.includes('flex:1 1 auto;min-height:0;overflow-y:auto;'),'Tresc kalendarza nie zwija sie');
 assert(html.includes('cel.focus({preventScroll:true})'),'Fokus modala bez przewijania');
 // stopka w jednym rzedzie, mniejszy przycisk wykonania
 assert(cen.includes('.cenCeleWidok .cenCelActionsRow{flex-wrap:nowrap !important;gap:4px}'),'Stopka zawsze w jednym rzedzie');
 assert(cen.includes('.cenCeleWidok .cenCelPrimaryBtn{'),'Mniejszy przycisk glowny');
 assert(modul.includes("'✓ Wykonano dziś'"),'Krotszy napis wykonania');
 assert(!modul.includes("'✓ Dzisiaj wykonano'"),'Stary dlugi napis usuniety z karty');
 // mniejsze karty
 assert(cen.includes('.cenCeleWidok .cenCelCard{padding:10px;border-radius:18px}'),'Karta z mniejszym paddingiem');
 assert(cen.includes('.cenCeleWidok .cenCelWeekRow{padding:3px 4px;margin-bottom:5px;'),'Nizsza matryca tygodnia');
 assert(cen.includes('.cenCeleWidok .cenCelDayBtn{min-height:40px;'),'Kropki dni 40 px');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v900');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v900');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-30');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v903)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v903)');
 assert(html.includes('<span class="cl-ver-num">v900</span>'),'Historia zmian ma karte v900');
 assert(html.includes('<span class="cl-ver-num">v899</span>'),'Historia zmian zachowuje karte v899');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Kalendarz nawyku, przycisk wykonania i mniejsze karty celów — v900)'),'CHANGELOG ma wpis v900');
 assert(changelog.includes('(Węższy nagłówek czytnika i trzy kropki na końcu paska — v899)'),'CHANGELOG zachowuje wpis v899');
});


test('v901: kompaktowa kropka zapisu w pasku edytora',()=>{
 const fs=require('fs'),path=require('path');
 const root=path.join(__dirname,'..');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const modul=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 // sama kropka, bez napisu i bez stalej szerokosci 104/78 px
 assert(html.includes('class="editSaveDot"'),'Kropka zapisu w pasku edytora');
 assert(!html.includes('inline-size:104px'),'Brak stalej szerokosci napisu 104 px');
 assert(!html.includes('inline-size:78px'),'Brak mobilnej szerokosci napisu 78 px');
 assert(html.includes('<button type="button" class="editSaveState"'),'Kropka jest przyciskiem');
 assert(html.includes('aria-label="Stan zapisu: Zapisano"'),'Aria-label stanu zapisu');
 // kolory stanow: pomaranczowa pulsujaca w trakcie, zielona po zapisaniu
 assert(html.includes('.editSaveState[data-state="saving"] .editSaveDot{ background:#e8890c; animation:savePulse'),'Zapisywanie pomaranczowe pulsujace');
 assert(html.includes('.editSaveState[data-state="dirty"] .editSaveDot,'),'Niezapisane tez pomaranczowe');
 assert(html.includes('.editSaveState[data-state="saved"] .editSaveDot{ background:#1f9d55; }'),'Zapisano zielone');
 assert(html.includes('.editSaveState[data-state="error"] .editSaveDot{ background:#d92d20; }'),'Blad zapisu czerwony');
 assert(html.includes('prefers-reduced-motion'),'Pulsowanie wylaczane przy reduced motion');
 // etykieta nad kropka po kliknieciu
 assert(html.includes('class="editSaveTip"'),'Etykieta nad kropka');
 assert(html.includes('function przelaczEtykieteZapisu'),'Przelaczanie etykiety');
 assert(html.includes('el._etykietaTimer=setTimeout(()=>ukryjEtykieteZapisu(el),2400);'),'Etykieta znika sama');
 assert(html.includes('dirty:"Zapisuje…"'),'Etykieta zapisywania');
 assert(html.includes('saved:"Zapisano"'),'Etykieta zapisania');
 // nikt nie nadpisuje dzieci kropki tekstem
 assert(!html.includes('el.textContent = "Zapisano"'),'Brak nadpisywania kropki tekstem w rdzeniu');
 assert(!modul.includes('stan.textContent = "Zapisano"'),'Brak nadpisywania kropki tekstem w module Centrum');
 assert(modul.includes('ustawStanZapisu(contEl, "saved")'),'Modul Centrum ustawia stan przez helper');
 // kompaktowa prawa czesc paska
 assert(html.includes('flex:0 0 40px!important;\n  width:40px!important;'),'Przycisk zapisu 40 px w czytniku');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v903');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v903');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-31');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v903)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v903)');
 assert(html.includes('<span class="cl-ver-num">v901</span>'),'Historia zmian ma karte v901');
 assert(html.includes('<span class="cl-ver-num">v900</span>'),'Historia zmian zachowuje karte v900');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Kompaktowa kropka zapisu w pasku edytora — v901)'),'CHANGELOG ma wpis v901');
 assert(changelog.includes('(Kalendarz nawyku, przycisk wykonania i mniejsze karty celów — v900)'),'CHANGELOG zachowuje wpis v900');
});

test('v902: okno przypomnienia planu czytania i powiadomienia systemowe',()=>{
 const fs=require('fs'),path=require('path');
 const root=path.join(__dirname,'..');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const modul=fs.readFileSync(path.join(root,'modul-planow.js'),'utf8');
 const css=fs.readFileSync(path.join(root,'style-plany.css'),'utf8');
 // okno: gradient z koloru motywu, kompaktowe karty, nic ucietego
 assert(css.includes('#modalPlanPrzypomnienie .cenGoalModal{'),'Warstwa v903 okna przypomnienia');
 assert(css.includes('color-mix(in srgb, var(--cen-akcent) 16%, var(--cen-bg))'),'Gradient z koloru motywu');
 assert(css.includes('html[data-theme="oled"] #modalPlanPrzypomnienie .cenGoalModal'),'Gradient OLED');
 assert(modul.includes('cialo.scrollTop = 0;'),'Tresc okna od gory, godzina nieucieta');
 // przelacznik: cel 52x44, tor 48x28 (nie wielkie kolo z reguly rdzenia)
 assert(css.includes('#modalPlanPrzypomnienie label.plan-rem-switch{'),'Przelacznik okna');
 assert(css.includes('width:52px;height:44px;min-height:44px'),'Cel przelacznika 52x44');
 assert(css.includes('top:8px;left:2px;right:2px;bottom:8px'),'Tor przelacznika wysrodkowany');
 // cele dotykowe przyciskow okna
 assert(css.includes('#modalPlanPrzypomnienie .plan-rem-preset-btn,'),'Presety okna');
 assert(css.includes('min-height:40px;padding:8px 12px;border-radius:999px'),'Presety i cytaty min. 40 px');
 assert(css.includes('height:44px;min-height:44px;border-radius:13px'),'Dni tygodnia 44 px');
 assert(css.includes('height:48px;min-height:48px;width:132px'),'Pole godziny 48 px');
 assert(css.includes('#modalPlanPrzypomnienie .cenGoalFooter .btn{'),'Stopka okna');
 // powiadomienia: wynik wysylki, prostsze opcje, bez requireInteraction
 assert(modul.includes('async function _centrWyslijNotyfikacjePrzegladarki'),'Wysylka zwraca wynik');
 assert(modul.includes('await reg.showNotification(tytul, options);'),'showNotification oczekiwane');
 assert(!modul.includes('requireInteraction'),'Bez requireInteraction (iOS)');
 assert(modul.includes('body: tresc, icon: "icon-192.png", tag: "jw-study-plan-reminder"'),'Prostsze opcje po odrzuceniu');
 // dzien oznaczany dopiero po wysylce
 const iWysylka=modul.indexOf('await _centrWyslijPrzypomnienie({ isTest: false });');
 const iOznaczenie=modul.indexOf('lsSet(JW_PLAN_REM_LAST_RUN, dzisStr);', iWysylka);
 assert(iWysylka>0 && iOznaczenie>iWysylka,'Dzien oznaczany po wysylce');
 // dokladny timer + nastepne przypomnienie + status w oknie
 assert(modul.includes('function _centrZaplanujTimerPrzypomnienia()'),'Dokladny timer na godzine');
 assert(modul.includes('function _centrNastepnePrzypomnienie(cfg)'),'Nastepne przypomnienie');
 assert(modul.includes('id="planRemStatus"'),'Status w oknie');
 assert(modul.includes('function _centrOdswiezStatusPrzypomnienia(komunikat)'),'Odswiezanie statusu');
 assert(modul.includes('Po jej zamknięciu system nie obudzi aplikacji'),'Uczciwe ograniczenie bez serwera w oknie');
 // test od razu z wynikiem, bez przebudowy okna
 assert(modul.includes('async function _centrPrzetestujPrzypomnienie()'),'Test asynchroniczny');
 assert(modul.includes('Wysłano powiadomienie testowe ✓'),'Wynik testu w statusie');
 assert(modul.includes('if(cfg.browserNotify || isTest){'),'Test probuje powiadomienia systemowego zawsze');
 assert(modul.includes('_centrPoprosOUprawnieniaPowiadomien();'),'Uprawnienia w gescie wlaczenia');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v903');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v903');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-31');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v903)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v903)');
 assert(html.includes('<span class="cl-ver-num">v902</span>'),'Historia zmian ma karte v902');
 assert(html.includes('<span class="cl-ver-num">v901</span>'),'Historia zmian zachowuje karte v901');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Okno przypomnienia planu czytania i powiadomienia systemowe — v902)'),'CHANGELOG ma wpis v902');
 assert(changelog.includes('(Kompaktowa kropka zapisu w pasku edytora — v901)'),'CHANGELOG zachowuje wpis v901');
});


test('v903: stany planow czytania i przeglad bez startu',()=>{
 // statyka: odznaki stanow, banner podgladu, odstep daty, kopia stanow
 assert(html.includes('cenPlanStanBadge'),'Odznaki stanow planu w katalogu');
 assert(html.includes('stan-niewystartowany'),'Styl stanu niewystartowanego');
 assert(html.includes('Podgląd planu —'),'Banner podgladu planu nieaktywnego');
 assert(html.includes('Rozpocznij plan'),'Przycisk wyraznego startu');
 assert(html.includes('Aktywuj ponownie'),'Plan przeczytany mozna aktywowac ponownie');
 assert(html.includes('stanyPlanow: _centrStanyPlanow()'),'Eksport Centrum zawiera stany planow');
 assert(html.includes('centrumData.stanyPlanow'),'Import Centrum czyta stany planow');
 assert(html.includes('.cenPlanCardStart{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:14px 0 12px'),
   'Data startu z odstepem od przyciskow ponizej');
 // handlery otwarcia planu nie aktywuja (podglad bez startu)
 assert(!html.includes('_centrDodajPlanDoWybranych(planOtw)'),'Otwarcie widoku planu nie dodaje karty');
 assert(html.includes('podglad planu bez startu (aktywacja osobnym przyciskiem)'),'Podglad planu bez aktywacji');
 assert(!html.includes('_centrDodajPlanDoWybranych(data.planId)'),'Klik powiadomienia nie aktywuje planu');
 assert(!html.includes('_centrDodajPlanDoWybranych(_aktPoImporcie)'),'Import nie aktywuje otwartego planu');
 const store={
   'jwsCentrumAktywnyPlan':'nt',
   'jwsCentrumWybranePlany':'["nt"]',
   'jwsCentrumDniDone_nt':JSON.stringify(Array.from({length:87},(_,i)=>i+1)),
   'jwsCentrumPlanStart_nt':'2026-10-03',
   // automatyczny zapis sprzed v903 przy planie 0/730 (jak na zrzucie)
   'jwsCentrumPlanStart_biblia-chrono-2lata':'2026-12-28',
   'jwsCentrumDniDone_stary':JSON.stringify([1,2,3])
 };
 const katalog={
   'nt':{id:'nt',name:'Pisma Greckie (90 dni)',days:90,plan:[{d:88,t:'Objawienie 12',f:[{r:'Objawienie 12'}]}]},
   'biblia-chrono-2lata':{id:'biblia-chrono-2lata',name:'Biblia chronologicznie (2 lata)',days:730,plan:[{d:1,t:'Rodzaju 1',f:[{r:'Rodzaju 1'}]}]},
   'biblia-chrono-4lata':{id:'biblia-chrono-4lata',name:'Biblia chronologicznie (4 lata)',days:1460,plan:[]},
   'stary':{id:'stary',name:'Plan ukonczony',days:3,plan:[]}
 };
 const c=vm.createContext({
   console, KP:'jws', CENTR_WYBRANE_PLANY_KLUCZ:'jwsCentrumWybranePlany',
   _centrAktywnyPlanId:'nt', _centrWybranyDzien:88,
   lsGet:(k,d)=>Object.prototype.hasOwnProperty.call(store,k)?store[k]:(d===undefined?null:d),
   lsSet:(k,v)=>{store[k]=String(v);},
   lsRem:k=>{delete store[k];},
   bumpDirty(){},
   _centrPobierzWszystkiePlanyDane:()=>katalog,
   _centrPobierzPlanData:id=>katalog[id]||katalog['nt'],
   _centrPobierzUkonczoneDni:id=>{
     try{return new Set(JSON.parse(store['jwsCentrumDniDone_'+id]||'[]'));}catch(e){return new Set();}
   },
   _centrZnajdzBiezacyDzienPlanu:id=>{
     const done=new Set(JSON.parse(store['jwsCentrumDniDone_'+id]||'[]'));
     for(let d=1;d<=katalog[id].days;d++) if(!done.has(d)) return d;
     return katalog[id].days;
   }
 });
 vm.runInContext([
   '_centrFormatujDateISO','_centrPobierzPlanStartDate','_centrPlanStartISO',
   '_centrUstawPlanStart','_centrPlanStartInfo','_centrZnaneIdPlanow',
   '_centrWybranePlanyIds','_centrZapiszWybranePlany','_centrCzyPlanWybrany',
   '_centrStanyPlanow','_centrZapiszStanPlanu','_centrStanPlanu','_centrAktywujPlan',
   '_centrDezaktywujPlan','_centrZapewnijStartPlanu',
   '_centrDodajPlanDoWybranych','_centrPrzelaczWybranyPlan','_centrPostepPlanu',
   '_centrCzyDzisPlanWykonany','_centrPodsumowanieWybranychPlanow'
 ].map(fn).join('\n'),c);
 const dzisISO=c._centrFormatujDateISO(new Date());
 // stany z danych sprzed v903
 assert.equal(c._centrStanPlanu('nt').kod,'aktywny','Wybrany plan z postepem jest aktywny');
 assert.equal(c._centrStanPlanu('biblia-chrono-2lata').kod,'niewystartowany',
   'Sama automatyczna data startu nie uruchamia planu');
 assert.equal(c._centrStanPlanu('biblia-chrono-4lata').kod,'niewystartowany','Plan bez danych niewystartowany');
 assert.equal(c._centrStanPlanu('stary').kod,'przeczytany','Plan 3/3 przeczytany');
 // przeglad: odczyt daty i informacji niczego nie zapisuje
 const przed=JSON.stringify(store);
 c._centrPobierzPlanStartDate('biblia-chrono-4lata');
 const infoPodglad=c._centrPlanStartInfo('biblia-chrono-4lata');
 assert.equal(infoPodglad.iso,'','Pole daty planu niewystartowanego puste');
 assert.equal(infoPodglad.zalegle,0,'Podglad nie liczy zaleglosci');
 assert.equal(infoPodglad.przyszly,false,'Podglad nie udaje przyszlego startu');
 assert.equal(JSON.stringify(store),przed,'Odczyt daty startu niczego nie zapisuje');
 // wyrazny start: aktywacja + data dzis + karta
 assert.equal(c._centrPrzelaczWybranyPlan('biblia-chrono-4lata').wybrany,true,'Rozpocznij plan aktywuje');
 assert.equal(c._centrStanPlanu('biblia-chrono-4lata').kod,'aktywny','Plan aktywny po starcie');
 assert.equal(c._centrPlanStartISO('biblia-chrono-4lata'),dzisISO,'Data startu zapisana przy starcie');
 // dezaktywacja: postep i data zostaja, karta znika
 assert.equal(c._centrPrzelaczWybranyPlan('nt').wybrany,false,'Dezaktywacja nt');
 assert.equal(c._centrStanPlanu('nt').kod,'nieaktywny','nt nieaktywny');
 assert.equal(c._centrPostepPlanu('nt').done,87,'Postep 87 zachowany po dezaktywacji');
 assert.equal(c._centrPlanStartISO('nt'),'2026-10-03','Data startu zachowana po dezaktywacji');
 assert(!c._centrWybranePlanyIds().includes('nt'),'Karta nt znikla z Centrum');
 assert.equal(c._centrPlanStartInfo('nt').zalegle,0,'Plan nieaktywny bez zaleglosci');
 // ponowna aktywacja przywraca karte i date
 assert.equal(c._centrPrzelaczWybranyPlan('nt').wybrany,true,'Ponowna aktywacja nt');
 assert.equal(c._centrPlanStartISO('nt'),'2026-10-03','Data startu po reaktywacji bez zmian');
 // plan przeczytany: aktywacja ponownie
 assert.equal(c._centrPrzelaczWybranyPlan('stary').wybrany,true,'Aktywuj ponownie plan przeczytany');
 assert.equal(c._centrStanPlanu('stary').kod,'aktywny-przeczytany','Aktywny i przeczytany');
 // dezaktywacja wszystkich: pusta lista, podsumowanie bez bledow
 ['nt','biblia-chrono-4lata','stary'].forEach(id=>c._centrPrzelaczWybranyPlan(id));
 assert.deepEqual([...c._centrWybranePlanyIds()],[],'Brak aktywnych planow dozwolony');
 const podsum=c._centrPodsumowanieWybranychPlanow();
 assert.equal(podsum.liczba,0,'Podsumowanie: 0 planow');
 assert.equal(podsum.dzisRazem,0,'Podsumowanie: nic na dzis');
 // wersja
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v903');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v903');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-31');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v903)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v903)');
 assert(html.includes('<span class="cl-ver-num">v903</span>'),'Historia zmian ma karte v903');
 assert(html.includes('<span class="cl-ver-num">v902</span>'),'Historia zmian zachowuje karte v902');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Stany planów czytania i przegląd bez startu — v903)'),'CHANGELOG ma wpis v903');
 assert(changelog.includes('(Okno przypomnienia planu czytania i powiadomienia systemowe — v902)'),'CHANGELOG zachowuje wpis v902');
});



test('v904: optymalizacja gornego menu na telefonie',()=>{
 const css=html.slice(html.indexOf('<style id="v904-poprawki">'),html.indexOf('</style>',html.indexOf('<style id="v904-poprawki">')));
 assert(css.includes('@media (max-width:560px)'),'warstwa tylko waskie ekrany');
 assert(css.includes('grid-template-columns:40px 40px'),'naglowek rzedy 40 px');
 assert(css.includes('#btnHeaderCentrum:not([hidden])'),'dublujacy przycisk Centrum ukryty na telefonie');
 assert(css.includes('"all sort sort hist font"'),'sortowanie szersze w rzedzie 2');
 assert(css.includes('.mobile-menu-ver-badge'),'badge wersji wewnatrz przycisku');
 assert(css.includes('#mobileTabs button'),'zakladki 40 px');
 assert(css.includes('min-height:40px!important;height:40px!important;\n    padding:0 2px'),'zakladki cel 40 px');
 assert(css.includes('#pasekListy > #counts'),'licznik w rzedzie widoku');
 assert(css.includes('#pasekListy > #quickFilters'),'filtry w drugim rzedzie');
 assert(css.includes('scroll-snap-type:x proximity'),'filtry przewijane ze wskazowka');
 assert(css.includes('@media (max-width:380px)'),'bardzo waskie telefony osobno');
 assert(css.includes('header#appHeader .fontctl{display:none!important}'),'A-/A+ ukryte na bardzo waskich');
 assert(html.includes('custom:"Własna kolejność"'),'krotka etykieta sortowania');
 assert(html.includes('inp.placeholder = mq340.matches ? "Szukaj…"'),'krotki placeholder na bardzo waskich');
 assert(html.includes('mq560.addEventListener')||html.includes('addEventListener("change",dopasuj)'),'etykiety dopasowywane przy zmianie szerokosci');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v904');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v904');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-31');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v904)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v904)');
 assert(html.includes('<span class="cl-ver-num">v904</span>'),'Historia zmian ma karte v904');
 assert(html.includes('<span class="cl-ver-num">v903</span>'),'Historia zmian zachowuje karte v903');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Optymalizacja górnego menu na telefonie — v904)'),'CHANGELOG ma wpis v904');
 assert(changelog.includes('— v903)'),'CHANGELOG zachowuje wpis v903');
});


test('v905: kursor po wklejeniu notatki — akapity jako bloki',()=>{
 assert(html.includes('function normalizujBlokiEdytora(kontener)'),'normalizacja blokow edytora istnieje');
 assert(html.includes('normalizujBlokiEdytora(frag)'),'wklejanie normalizuje fragment przed wstawieniem');
 assert(html.includes('normalizujBlokiEdytora(nowyFrag)'),'przelaczanie formatu wklejania normalizuje');
 assert((html.match(/normalizujBlokiEdytora\(contEl\)/g)||[]).length>=2,'wejscie w edycje i odzyskanie szkicu normalizuja juz wklejona notatke');
 assert(html.includes('button.secFoldBtn'),'przyciski zwijania usuwane przy normalizacji');
 assert(html.includes('tag==="BUTTON" && /(^|\\s)secFoldBtn(\\s|$)/'),'sanitize usuwa przycisk zwijania zamiast zapisywac trojkat');
 assert(html.includes('nd.nodeType===8'),'znaczniki komentarzy wklejania usuwane');
 assert(html.includes('document.createElement("div")'),'akapity owijane w prawdziwe bloki div');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v918');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v918');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-31');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v918)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v918)');
 assert(html.includes('<span class="cl-ver-num">v905</span>'),'Historia zmian ma karte v905');
 assert(html.includes('<span class="cl-ver-num">v904</span>'),'Historia zmian zachowuje karte v904');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Kursor po wklejeniu notatki — v905)'),'CHANGELOG ma wpis v905');
 assert(changelog.includes('— v904)'),'CHANGELOG zachowuje wpis v904');
});

test('v906: zaznaczanie dnia nawyku bez przewijania do gory',()=>{
 assert(html.includes('function rysujCentrumZachowujacPrzewijanie(kotwica)'),'helper zachowania przewijania istnieje');
 assert(html.includes('const scrollTop = el.scrollTop;'),'pozycja przewijania zapisywana przed renderem');
 assert(html.includes('el.scrollTop = scrollTop;'),'pozycja przewijania przywracana po renderze');
 assert(html.includes('button[data-cel-habit-day="'),'kotwica na kliknietym przycisku dnia');
 assert(html.includes('"cenHabitDayBtn","cenCelDayBtn","cenCelPrimaryBtn","cenWeekMatrixDot"'),'kotwica rozroznia mini-karte, przycisk wykonania i przeglad tygodnia');
 assert(html.includes('rysujCentrumZachowujacPrzewijanie(celHabitDayBtn)'),'handler dnia nawyku zachowuje przewijanie');
 assert(!html.includes('_centrPrzelaczDzienNawyku(celId, dateStr);\\n      rysujCentrum();'),'handler dnia nie przerysowuje juz bez zachowania pozycji');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v918');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v918');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-31');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v918)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v918)');
 assert(html.includes('<span class="cl-ver-num">v918</span>'),'Historia zmian ma karte v918');
 assert(html.includes('<span class="cl-ver-num">v905</span>'),'Historia zmian zachowuje karte v905');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Zaznaczanie dnia nawyku bez przewijania do góry — v906)'),'CHANGELOG ma wpis v906');
 assert(changelog.includes('— v905)'),'CHANGELOG zachowuje wpis v905');
});

test('v907: zaznaczanie dnia nawyku znów dziala',()=>{
 assert(html.includes('__ostatniePrzelaczenieDnia'),'straznik podwojnego przelaczenia dnia istnieje');
 assert(html.includes('teraz - window.__ostatniePrzelaczenieDnia.czas < 500'),'drugie przelaczenie tego samego dnia w 500 ms ignorowane');
 assert(!html.includes('requestAnimationFrame(przywroc)'),'brak przywracania przewijania w nastepnej klatce');
 assert(html.includes('try{ przywroc(); }catch(e){}'),'przywracanie przewijania tylko synchronicznie i bez blokowania zaznaczenia');
 assert(html.includes('function rysujCentrumZachowujacPrzewijanie(kotwica)'),'helper zachowania przewijania z v906 zostaje');
 assert(html.includes('rysujCentrumZachowujacPrzewijanie(celHabitDayBtn)'),'handler dnia nadal zachowuje pozycje widoku');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v918');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v918');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-31');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v918)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v918)');
 assert(html.includes('<span class="cl-ver-num">v918</span>'),'Historia zmian ma karte v918');
 assert(html.includes('<span class="cl-ver-num">v906</span>'),'Historia zmian zachowuje karte v906');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Zaznaczanie dnia nawyku znów działa — v907)'),'CHANGELOG ma wpis v907');
 assert(changelog.includes('— v906)'),'CHANGELOG zachowuje wpis v906');
});

test('v908: kompaktowe okna menu Centrum na telefonie',()=>{
 const cssC=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const i=cssC.indexOf('/* v908:');
 assert(i>=0,'warstwa v908 istnieje w style-centrum.css');
 const seg=cssC.slice(i);
 assert(seg.includes('@media (max-width:560px)'),'tylko telefon <=560 px');
 assert(seg.includes('.cenCeleWidok .cenSubPodtytul{display:none}'),'podtytul ukryty na telefonie');
 assert(seg.includes('.cenCeleWidok .cenSubTytul{font-size:16px'),'tytul bez ucinania');
 assert(seg.includes('.cenCeleWidok .cenNaglAkcje{flex-wrap:nowrap'),'akcje naglowka w jednym rzedzie');
 assert(seg.includes('flex-wrap:nowrap !important;overflow-x:auto !important'),'chipy kategorii w jednym przewijanym rzedzie');
 assert(seg.includes('mask-image:linear-gradient(90deg'),'zanikanie prawej krawedzi chipow');
 assert(seg.includes('.cenCeleWidok .btn[data-cel-cat]{flex:0 0 auto;min-height:40px'),'chipy min. 40 px');
 assert(seg.includes('.cenOknoWidok .cenSubTytul{font-size:16px'),'analogiczne okna Centrum z tym samym naglowkiem');
 assert(seg.includes('v908 runda 2'),'runda 2: menu o polowe');
 assert(seg.includes('.cenCeleWidok .cenCeleStatsRow{display:flex;flex-wrap:nowrap;overflow-x:auto;'),'statystyki w jednym przewijanym rzedzie');
 assert(seg.includes('flex:0 0 40px !important;min-width:40px !important'),'wyszukiwarka zwinieta do lupy 40 px');
 assert(seg.includes(':has(.cenSzukajInp:not(:placeholder-shown))'),'wyszukiwarka rozwinieta przy wpisanej frazie');
 assert(seg.includes('.cenCeleWidok .cenWeekMatrixBox{padding:0 10px'),'przeglad tygodnia 40 px');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v918');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v918');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-31');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v918)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v918)');
 assert(html.includes('<span class="cl-ver-num">v918</span>'),'Historia zmian ma karte v918');
 assert(html.includes('<span class="cl-ver-num">v907</span>'),'Historia zmian zachowuje karte v907');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Kompaktowe okna menu na iPhonie — v908)'),'CHANGELOG ma wpis v907');
 assert(changelog.includes('— v907)'),'CHANGELOG zachowuje wpis v907');
});


test('v909: mniejsze marginesy boczne Centrum na telefonie',()=>{
 const cssC=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const i=cssC.indexOf('/* v909:');
 assert(i>=0,'warstwa v909 istnieje w style-centrum.css');
 const seg=cssC.slice(i);
 assert(seg.includes('@media (max-width:560px)'),'tylko telefon <=560 px');
 assert(seg.includes('#centrum .cenCentrumShell{padding-left:2px;padding-right:2px}'),'powloka Centrum 2 px po bokach');
 assert(seg.includes('#centrum .cenCentrumMain{padding-left:0;padding-right:0}'),'tresc Centrum bez marginesu bocznego');
 assert(seg.includes('.cenCeleWidok{margin-left:0;margin-right:0;padding-left:6px;padding-right:6px}'),'okno celow padding boczny 6 px');
 assert(seg.includes('.cenOknoWidok{margin-left:0;margin-right:0;padding-left:6px;padding-right:6px}'),'analogiczne okna Centrum tak samo');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v918');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v918');
 assert(html.includes('const APP_BUILD_DATE = "2026-12-31"'),'APP_BUILD_DATE 2026-12-31');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v918)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v918)');
 assert(html.includes('<span class="cl-ver-num">v918</span>'),'Historia zmian ma karte v918');
 assert(html.includes('<span class="cl-ver-num">v908</span>'),'Historia zmian zachowuje karte v908');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Mniejsze marginesy boczne na iPhonie — v909)'),'CHANGELOG ma wpis v907');
 assert(changelog.includes('— v908)'),'CHANGELOG zachowuje wpis v908');
});


test('v911: kompaktowe menu celow na telefonie w wariancie A',()=>{
 const cssC=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const i=cssC.indexOf('/* v911:');
 assert(i>=0,'warstwa v911 istnieje w style-centrum.css');
 const warstwa=cssC.slice(i);
 assert(warstwa.includes('@media (max-width:560px)'),'v918 tylko telefon <=560 px');
 assert(warstwa.includes('.cenCeleStatsLine'),'statystyki jako wiersz tekstu');
 assert(warstwa.includes('.cenCelePanelBar'),'zwijany pasek filtrow');
 assert(warstwa.includes('cenPanelOtwarty'),'panel zwijany klasa cenPanelOtwarty');
 const mod=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 assert(mod.includes('cenCeleStatsLine'),'modul renderuje wiersz statystyk');
 assert(mod.includes('Filtry, kategorie i akcje'),'modul renderuje pasek panelu');
 assert(mod.includes('cenCeleMenuBtn'),'modul renderuje przycisk ...');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v918');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v918');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v918)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v918)');
 assert(html.includes('<span class="cl-ver-num">v918</span>'),'Historia zmian ma karte v918');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Kompaktowe menu celów na iPhonie, wariant A — v911)'),'CHANGELOG ma wpis v911');
 assert(changelog.includes('— v909)'),'CHANGELOG zachowuje wpis v909');
});

test('v912: przeglad tygodnia wariant C - kafelki z pierscieniami',()=>{
 const cssC=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const i=cssC.indexOf('/* v912:');
 assert(i>=0,'warstwa v912 istnieje w style-centrum.css');
 const warstwa=cssC.slice(i);
 assert(warstwa.includes('.cenWeekRings'),'kafelki w siatce cenWeekRings');
 assert(warstwa.includes('.cenWeekRingTile'),'kafelek nawyku cenWeekRingTile');
 assert(warstwa.includes('width:52px;height:52px'),'pierscien 52 px (ramki o 30% nizsze)');
 assert(warstwa.includes('height:40px')&&warstwa.includes('min-height:40px'),'mini-dni cel dotykowy wys. 40 px');
 assert(warstwa.includes('@media (max-width:560px)'),'telefon: kafelki w dwoch kolumnach');
 const mod=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 assert(mod.includes('cenPrzegTile'),'modul renderuje kafelki z pierscieniem (v918 wariant A)');
 assert(mod.includes('cenPrzegRingSrodek'),'modul renderuje ulamek postepu (v918)');
 assert(mod.includes('Cel osiągnięty'),'modul renderuje podpis Cel osiagniety');
 assert(!mod.includes('cenWeekMatrixTable'),'stara tabela przegladu usunieta z modulu');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v918');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v918');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v918)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v918)');
 assert(html.includes('<span class="cl-ver-num">v918</span>'),'Historia zmian ma karte v918');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Przegląd tygodnia z pierścieniami postępu, wariant C — v912)'),'CHANGELOG ma wpis v912');
 assert(changelog.includes('— v911)'),'CHANGELOG zachowuje wpis v911');
});

test('v913: kropka hover Apple Pencil Pro w edytorze',()=>{
 assert(html.includes('#pencilHoverDot'),'styl kropki hover istnieje w rdzeniu');
 assert(html.includes('background:#e02424'),'kropka czerwona');
 assert(html.includes('pointer-events:none'),'kropka nie przechwytuje dotyku');
 assert(html.includes('function pencilHoverPokaz(x, y)'),'pokazywanie kropki istnieje');
 assert(html.includes('e.pointerType !== "pen"'),'tylko rysik, palec i mysz bez kropki');
 assert(html.includes('e.buttons || (e.pressure && e.pressure > 0)'),'dotkniecie/nacisk ukrywa kropke');
 assert(html.includes('_PENCIL_HOVER_EDYTOR'),'kropka tylko nad edytorem notatki');
 assert(html.includes('"pointerout","pointerleave","pointercancel"'),'odsuniecie rysika ukrywa kropke');
 assert(html.includes('aria-hidden'),'kropka aria-hidden');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v918');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v918');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v918)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v918)');
 assert(html.includes('<span class="cl-ver-num">v913</span>'),'Historia zmian ma karte v913');
 assert(html.includes('<span class="cl-ver-num">v912</span>'),'Historia zmian zachowuje karte v912');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Kropka hover Apple Pencil Pro w edytorze — v913)'),'CHANGELOG ma wpis v913');
 assert(changelog.includes('— v912)'),'CHANGELOG zachowuje wpis v912');
});

test('v914: kropka hover Apple Pencil Pro takze w czytniku',()=>{
 assert(html.includes('#modalFs.show #fsWrap .ncard .ncontent'),'kropka hover nad tekstem czytnika');
 assert(html.includes('#modalFs.show #fsWrap .ncard .ntitle'),'kropka hover nad tytulem czytnika');
 assert(html.includes('.ncard.editing .ncontent[contenteditable="true"]'),'kropka hover w edytorze jak v913');
 assert(html.includes('e.pointerType !== "pen"'),'tylko rysik, palec i mysz bez kropki');
 assert(html.includes('pointer-events:none'),'kropka nie przechwytuje dotyku');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v918');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v918');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v918)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v918)');
 assert(html.includes('<span class="cl-ver-num">v918</span>'),'Historia zmian ma karte v918');
 assert(html.includes('<span class="cl-ver-num">v913</span>'),'Historia zmian zachowuje karte v913');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Kropka hover Apple Pencil Pro także w czytniku — v914)'),'CHANGELOG ma wpis v914');
 assert(changelog.includes('— v913)'),'CHANGELOG zachowuje wpis v913');
});

test('v915: rysowanie Apple Pencil po tekscie, styl D1 tylko dla rysunku',()=>{
 assert(html.includes('rysNaglowek')&&html.includes('data-rys-tryb="rysuj"'),'przelacznik Tekst/Rysuj w edytorze');
 assert(html.includes('Eksport PDF')&&html.includes('data-rys-pdf'),'przycisk Eksport PDF');
 assert(html.includes('.rysPasek{position:fixed')&&html.includes('width:54px'),'waski szklany pasek 54 px po prawej');
 assert(html.includes('data-rys-narz="pioro"')&&html.includes('data-rys-narz="zakreslacz"')&&html.includes('data-rys-narz="gumka"'),'pioro, zakreslacz i gumka');
 assert(html.includes('rysPaleta')&&html.includes('}, 400);'),'mala zakrzywiona paleta po przytrzymaniu 400 ms');
 assert(html.includes('n.rys')&&html.includes('kreski'),'rysunek w opcjonalnym polu rys notatki');
 assert(html.includes('rysPokazWCzytniku'),'rysunek pokazuje sie w czytniku');
 assert(html.includes('.ncard.editing.rys-tryb .rysWarstwa'),'kropka hover takze nad warstwa rysunku');
 const pliki=fs.readFileSync(path.join(root,'modul-plikow.js'),'utf8');
 assert(pliki.includes('rysSvgDoDruku'),'PDF/druku niesie warstwe rysunku');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v918');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v918');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v918)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v918)');
 assert(html.includes('<span class="cl-ver-num">v918</span>'),'Historia zmian ma karte v918');
 assert(html.includes('<span class="cl-ver-num">v914</span>'),'Historia zmian zachowuje karte v914');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('(Rysowanie Apple Pencil po tekście notatki, styl D1 — v915)'),'CHANGELOG ma wpis v918');
 assert(changelog.includes('— v914)'),'CHANGELOG zachowuje wpis v914');
});

test('v916: plan Nieaktywny i piesni tylko miedzy punktami',()=>{
 assert(html.includes('label = "Nieaktywny"; ikona = "○"'),'plan jeszcze nie rozpoczetny nazywa sie Nieaktywny');
 assert(!html.includes('label = "Niewystartowany"'),'bez etykiety Niewystartowany');
 assert(html.includes('kod = "niewystartowany"'),'kod stanu bez zmian (dane i logika)');
 const plany=fs.readFileSync(path.join(root,'modul-planow.js'),'utf8');
 assert(!plany.includes('<b>niewystartowany</b>'),'banner katalogu bez Niewystartowany');
 const centrum=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 assert(!centrum.includes('sasiednie'),'okno punktu nie dokleja najblizszej piesni');
 assert(centrum.includes('cenWydInfo'),'chip piesni miedzy punktami zostaje');
 assert(centrum.includes('_wydPiesniChipy(punkt.piesn)'),'chip piesni tylko dla wpisu info');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v918');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v918');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v918)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v918)');
 assert(html.includes('<span class="cl-ver-num">v916</span>'),'Historia zmian ma karte v916');
 assert(html.includes('<span class="cl-ver-num">v915</span>'),'Historia zmian zachowuje karte v915');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('pieśni tylko między punktami — v916)'),'CHANGELOG ma wpis v918');
 assert(changelog.includes('— v915)'),'CHANGELOG zachowuje wpis v915');
});

test('v917: plany w menu Studium i ukladanie kolejnosci',()=>{
 assert(html.includes('"moje-plany": ["Plany czytania Biblii",ICO.bookOpen,lic.plany]'),'pozycja planow w menu Studium');
 assert(html.includes('["dzien", "Dzień i Cele", ["powitanie","centrum","moje-plany","duchowe-cele","wydarzenia"]]'),'wariant A: po Pulpicie, przed Celami');
 assert(html.includes('_centrLiczbaAktywnychPlanow'),'licznik aktywnych planow');
 assert(html.includes('data-cakcja="menu-uloz"'),'przycisk Uloz przy naglowku Studium');
 assert(html.includes('data-cmenu-uchwyt'),'uchwyty przeciagania w trybie ukladania');
 assert(html.includes('centrMenuUkladanie && widokBtn.classList.contains("cenBoczPoz")'),'dotkniecie w trybie ukladania nie otwiera pozycji');
 assert(html.includes('CentrumMenuKolejnosc'),'kolejnosc zapisywana trwale');
 assert(html.includes('menuKolejnosc'),'kolejnosc jedzie w kopii/sync Centrum');
 assert(html.includes('data-cakcja="menu-reset"'),'powrot do domyslnej kolejnosci');
 assert(html.includes('_centrMenuNormKolejnosc'),'walidacja kolejnosci, brakujace pozycje wracaja');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v918');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v918');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v918)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v918)');
 assert(html.includes('<span class="cl-ver-num">v918</span>'),'Historia zmian ma karte v918');
 assert(html.includes('<span class="cl-ver-num">v916</span>'),'Historia zmian zachowuje karte v916');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('układanie kolejności — v917)'),'CHANGELOG ma wpis v918');
 assert(changelog.includes('— v916)'),'CHANGELOG zachowuje wpis v916');
});

test('v918: przeglad nawykow Tydzien/Miesiac/Rok wariant A',()=>{
 const centrum=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 const style=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 assert(centrum.includes('data-cen-przeglad-widok'),'przelacznik Tydzien/Miesiac/Rok');
 assert(centrum.includes('CentrPrzegladWidok'),'wybrany widok zapamietany');
 assert(centrum.includes('cenPrzegKropka'),'kropki dni tygodnia');
 assert(centrum.includes('data-cel-habit-day'),'kropki zaznaczaja dzien istniejaca logika');
 assert(centrum.includes('_centrPrzegladMiesiacHtml'),'widok miesiaca');
 assert(centrum.includes('data-cen-przeglad-dzien'),'wybor dnia w miesiacu');
 assert(centrum.includes('_centrPrzegladRokHtml'),'widok roku');
 assert(centrum.includes("pct === null ? '—'"),'miesiac bez danych bez wymyslonego procentu');
 assert(style.includes('.cenPrzegTiles'),'style kafelkow wariantu A');
 assert(style.includes('.cenPrzegMiesSiatka'),'style kalendarza miesiaca');
 assert(style.includes('.cenPrzegRokSiatka'),'style pierscieni roku');
 assert(html.includes('data-cen-przeglad-nav'),'obsluga nawigacji miesiaca/roku');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v918');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v918');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v918)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v918)');
 assert(html.includes('<span class="cl-ver-num">v918</span>'),'Historia zmian ma karte v918');
 assert(html.includes('<span class="cl-ver-num">v917</span>'),'Historia zmian zachowuje karte v917');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('Tydzień / Miesiąc / Rok — v918)'),'CHANGELOG ma wpis v918');
 assert(changelog.includes('— v917)'),'CHANGELOG zachowuje wpis v917');
});

test('v919: pierscienie zmieniaja kolor gradientu z postepem',()=>{
 const centrum=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 const style=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 assert(centrum.includes('_centrPrzegladKolorPostepu'),'kolor zalezy od miejsca na drodze do 100%');
 for(const hex of ['#0ea5e9','#d946ef','#f43f5e','#f97316','#facc15','#22c55e'])
   assert(centrum.includes(hex),'przystanek gradientu '+hex);
 assert(centrum.includes('cenPrzegRingKoniec'),'koncowka luku pokazuje poziom postepu');
 assert(centrum.includes('stroke-dashoffset'),'luk z segmentow gradientu');
 assert(style.includes('.cenPrzegRingLuk{fill:none;stroke-width:7.8'),'grubszy luk kolka dzien/noc w stylu');
 assert(centrum.includes('cenPrzegRingPct')&&centrum.includes('cenPrzegRingUla'),'duzy procent z ulamkiem w srodku kolka');
 assert(style.includes('.cenPrzegRingDysk')&&style.includes('cenPrzegRingWrap::before'),'dysk szkla i refleks kolka');
 assert(style.includes('html[data-theme="dark"] .cenPrzegRingSvg'),'nocna poswiata kolka');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v919');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v919');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v919)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v919)');
 assert(html.includes('<span class="cl-ver-num">v919</span>'),'Historia zmian ma karte v919');
 assert(html.includes('<span class="cl-ver-num">v918</span>'),'Historia zmian zachowuje karte v918');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('zmieniają kolor z postępem — v919)'),'CHANGELOG ma wpis v919');
 assert(changelog.includes('Tydzień / Miesiąc / Rok — v918)'),'CHANGELOG zachowuje wpis v918');
});

test('v920: neutralne przyklady zamiast osobistych nazw',()=>{
 const pliki=['index.html','modul-planow.js','modul-centrum.js','style-centrum.css','CHANGELOG.md','sw.js'];
 for(const f of pliki){
   const tresc=fs.readFileSync(path.join(root,f),'utf8');
   assert(!tresc.includes('Czytanie '+'TG'),f+' bez osobistej nazwy nawyku');
   assert(!tresc.includes('Studium '+'Paście'),f+' bez osobistej nazwy nawyku 2');
   assert(!tresc.includes('Grze'+'gorz'),f+' bez imienia wlasciciela w przykladach');
   assert(!tresc.includes('12 '+'186'),f+' bez liczby notatek wlasciciela');
   assert(!tresc.includes('55 '+'etykiet'),f+' bez liczby etykiet wlasciciela');
   assert(!tresc.includes('87'+'/90'),f+' bez postepu planu wlasciciela');
 }
 assert(html.includes('Własny nawyk'),'neutralny przyklad wlasnego nawyku w pomocy');
 assert(html.includes('placeholder="np. Jan…"'),'neutralne imie przykladowe w ustawieniach');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert(sw.includes("const BUILD = 'v921';"),'sw.js BUILD ma byc v921');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v921');
 assert(html.includes('const APP_FULL_VERSION = "5.0 (v921)"'),'APP_FULL_VERSION ma byc 5.0 (v921)');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)','WERSJA ma byc 5.0 (v921)');
 assert(html.includes('<span class="cl-ver-num">v920</span>'),'Historia zmian ma karte v920');
 assert(html.includes('<span class="cl-ver-num">v919</span>'),'Historia zmian zachowuje karte v919');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('oraz neutralne przykłady — v920)'),'CHANGELOG ma wpis v920');
 assert(changelog.includes('zmieniają kolor z postępem — v919)'),'CHANGELOG zachowuje wpis v919');
});


test('v920: koncentryczne luki miesiaca i roku (wariant C)',()=>{
 const centrum=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 const style=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 assert(centrum.includes('_centrPrzegladKoncentryczne'),'kolko koncentryczne istnieje');
 assert(centrum.includes('_centrPrzegladLukSegmenty'),'luki z segmentow gradientu');
 assert(centrum.includes('_centrPrzegladPostepOkresu'),'postep okresu z prawdziwej historii');
 assert(centrum.includes('cenKoncLista')&&centrum.includes('cenKoncPasekFill'),'lista nawykow z paskami obok kolka miesiaca');
 assert(centrum.includes("'miesiąc'"),'procent miesiaca z podpisem w srodku kolka');
 assert(centrum.includes('cenKoncKalendarz'),'kalendarz i zaznaczanie dni zostaja pod kolkiem');
 assert(centrum.includes('_centrPrzegladDzienKolko'),'dni miesiaca jako mini kolka (wariant A)');
 assert(centrum.includes('cenPrzegDzienNumer')&&centrum.includes('cenPrzegDzienLuk'),'numer dnia w srodku mini kolka i luk gradientu');
 assert(!centrum.includes('25 + frac * 75'),'zielone kropki kalendarza usuniete');
 assert(style.includes('.cenKoncKalendarz .cenPrzegMiesDzien.wybrany'),'wybrany dzien z gradientowa otoczka');
 assert(style.includes('html[data-theme="dark"] .cenPrzegDzienSvg'),'nocna poswiata mini kolek dni');
 assert(centrum.includes('cenPrzegDzienChipy'),'panel chipow dnia zachowany');
 assert(style.includes('.cenKoncMies{')&&style.includes('.cenKoncTor{'),'style lukow koncentrycznych');
 assert(style.includes('html[data-theme="dark"] .cenKoncSvg'),'nocna poswiata lukow');
 assert(style.includes('.cenPrzegRokSiatka{grid-template-columns:repeat(4,1fr)'),'rok: 12 mini kolek 4x3');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('Koncentryczne łuki miesiąca i roku oraz neutralne przykłady — v920)'),'CHANGELOG ma wpis v920 z lukami');
 assert(html.includes('Koncentryczne łuki miesiąca i roku:'),'historia zmian ma opis lukow v921');
});

test('v921: pytania powtorkowe jako sekcja na koncu programu',()=>{
 const jsC=fs.readFileSync(path.join(root,'modul-centrum.js'),'utf8');
 const cssC=fs.readFileSync(path.join(root,'style-centrum.css'),'utf8');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert(jsC.includes('_wydPytaniaSekcjaHtml')&&jsC.includes('cenWydPytaniaSekcja'),
   'Sekcja pytan na koncu lewej szpalty');
 assert(jsC.includes('Znajdź odpowiedzi<br>na poniższe pytania:'),
   'Naglowek okna pytan jak makieta');
 assert(jsC.includes('data-wyd-odpowiedz')&&jsC.includes('_wydOdpowiedzZapisz'),
   'Aktywne pole odpowiedzi z zapisem automatycznym');
 assert(jsC.includes('odpowiedzi " + odp + "/" + lista.length'),
   'Postep odpowiedzi w sekcji');
 assert(!jsC.includes('wydInpPytaniaWydarzenia')&&!jsC.includes('zapisz-pytania'),
   'Zwijane textarea pytan usuniete');
 assert(!jsC.includes("'<h3>Pytania powtórkowe</h3>'"),
   'Bez doklejania pytan do szablonu notatki punktu');
 assert(cssC.includes('.cenWydPytaniaPasek{')&&cssC.includes('.cenWydOdpowiedz{'),
   'Zloty pasek i pola odpowiedzi');
 assert(cssC.includes('.cenWydOkno.pytania-wybrane{display:flex'),
   'Okno pytan widoczne na telefonie pod programem');
 assert(html.includes('function _centrNormPytaniaPowtorkowe'),
   'Normalizacja i migracja pytan w rdzeniu');
 // migracja: tekstowe pole wydarzenia + numerowane pytania ostatniego punktu
 const ctxN={console,Date,Math,JSON,lsGet:()=>null,lsSet(){},KP:'jws'};
 vm.createContext(ctxN);
 vm.runInContext('const _CENTR_RODZAJE_WYDARZEN=["kongres","zgromadzenie","kurs","zebranie","inne"];'
   +'const _CENTR_KSIEGI_PYTAN=["Psalm","Ps","Rzymian","Rzym"];'
   +fn('_centrNowyIdWydarzenia')+fn('_centrCzyTytulInfoWydarzenia')
   +fn('_centrWydzielWersetyPytania')+fn('_centrPodzielPytaniaPowtorkowe')
   +fn('_centrNormPytaniaPowtorkowe')
   +fn('_centrNormPunktWydarzenia')+fn('_centrNormWydarzenie'),ctxN);
 const mig=ctxN._centrNormWydarzenie({id:'wyd_p',nazwa:'Zgromadzenie',rodzaj:'zgromadzenie',
   pytania:'1. Pytanie z pola wydarzenia? (Ps. 37:4)',
   sesje:[{id:'ses_p',tytul:'Po południu',punkty:[
     {id:'pkt_1',godzina:'15:10',tytul:'Wykład końcowy',
      pytania:'• Podpunkt zostaje\n2. Pytanie z ostatniego punktu?\n(Ps. 34:8)'}]}]});
 assert.equal(mig.pytaniaPowtorkowe.length,2,'Migracja: pole wydarzenia i ostatni punkt');
 assert.equal(mig.pytaniaPowtorkowe[0].wersety,'Ps. 37:4','Werset z pola wydarzenia na chip');
 assert.equal(mig.pytaniaPowtorkowe[1].wersety,'Ps. 34:8','Werset z linii pod pytaniem na chip');
 assert.equal(mig.sesje[0].punkty[0].pytania,'• Podpunkt zostaje',
   'Podpunkty zostaja przy punkcie');
 assert.equal(mig.pytania,'','Tekstowe pole pytan opróżnione po migracji');
 const mig2=ctxN._centrNormWydarzenie(JSON.parse(JSON.stringify(
   Object.assign({},mig,{pytaniaPowtorkowe:mig.pytaniaPowtorkowe.map(
     (q,i)=>Object.assign({},q,{odpowiedz:i===0?'Moja odpowiedź':''}))}))));
 assert.equal(mig2.pytaniaPowtorkowe.length,2,'Migracja stabilna, bez duplikatow');
 assert.equal(mig2.pytaniaPowtorkowe[0].odpowiedz,'Moja odpowiedź',
   'Odpowiedz przezywa normalizacje (kopia/sync)');
 const changelog=fs.readFileSync(path.join(root,'CHANGELOG.md'),'utf8');
 assert(changelog.includes('Pytania powtórkowe na końcu programu — v921)'),
   'CHANGELOG ma wpis v921');
 assert(html.includes('<span class="cl-ver-num">v921</span>'),
   'Historia zmian ma karte v921');
 assert(html.includes('const APP_BUILD = "v921"'),'APP_BUILD ma byc v921');
 assert(fs.readFileSync(path.join(root,'WERSJA'),'utf8').trim()==='5.0 (v921)',
   'WERSJA ma byc 5.0 (v921)');
});

(async()=>{let failed=0;for(const t of tests){try{let timer;try{await Promise.race([Promise.resolve().then(t.fn),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Przekroczono czas testu')),10000);})]);}finally{clearTimeout(timer);}console.log('OK  '+t.name);}catch(e){failed++;console.error('FAIL '+t.name+'\n'+e.stack);}}console.log('\n'+(tests.length-failed)+'/'+tests.length+' testów OK');if(failed)process.exitCode=1;})();
