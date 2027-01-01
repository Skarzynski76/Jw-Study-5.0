/* ==========================================================================
   JW Study — modul-plikow.js (v866, etap 1 podzialu monolitu)
   Import (.jwlibrary, Notatki Apple, inteligentny import PDF/Word/zdjec),
   eksport (.jwlibrary, Word/PDF/Markdown, udostepnianie ze stylem),
   kopia zapasowa (JSON, chmura, scalanie) i Centrum bezpieczenstwa danych.

   Ten plik NIE laduje sie przy starcie aplikacji. Rdzen (index.html) wczytuje
   go leniwie przy pierwszym wejsciu w funkcje plikowe, razem z
   export-engine.js, w wersji zgodnej z APP_BUILD (?v=...). Po pierwszym
   uzyciu service worker trzyma go w cache urzadzenia (lista OPTIONAL
   w sw.js), wiec offline dziala jak dotad. Pierwsze otwarcie bez internetu
   pokazuje czytelny komunikat w rdzeniu, a nie blad.

   Funkcje dziela globalna przestrzen nazw z rdzeniem, tak jak wczesniej
   w jednym pliku. Male pomocniki uzywane takze poza modulem (saveFile,
   openUrlJWL, assignVerse, limity kopii, uchwyt pliku kopii) zostaly
   w rdzeniu. Format danych, kopii i synchronizacji bez zmian.
   ========================================================================== */
"use strict";
/* =====================================================================
   BIBLIOTEKI DO IMPORTU Z JW LIBRARY

   Plik .jwlibrary to archiwum ZIP z bazą SQLite w środku. Do jego otwarcia
   potrzebne są dwie biblioteki: JSZip i sql.js.

   Leżą OBOK APLIKACJI, w katalogu lib/, i są wgrywane razem z nią. Aplikacja
   nie sięga po nie do żadnego obcego serwera — nie potrafi tego zrobić, bo
   polityka bezpieczeństwa treści w kodzie strony dopuszcza wyłącznie adresy
   z tego samego miejsca.

   Wcześniej pobierały się z cdnjs. Działało to od pierwszej wersji, po cichu.
   Ryzyko było teoretyczne, ale realne: obcy kod wykonuje się z dostępem do
   wszystkich notatek, więc jego podmiana na serwerze albo po drodze
   oznaczałaby dostęp do nich. Zamiast pytać użytkownika za każdym razem,
   biblioteki są po prostu częścią aplikacji.
   ===================================================================== */
const BIBLIOTEKI = {
  jszip: {pliki: ["./lib/jszip.min.js", "./jszip.min.js"], nazwa: "JSZip"},
  sqljs: {pliki: ["./lib/sql-wasm.js", "./sql-wasm.js"],  nazwa: "sql.js"}
};

/** Wczytuje skrypt z katalogu obok aplikacji. */
function loadScript(src){
  return new Promise((res, rej)=>{
    const jest=document.querySelector(`script[src="${src}"][data-ok="1"]`);
    if(jest) return res();
    const s = document.createElement("script");
    s.src = src;
    const timer=setTimeout(()=>{s.remove();rej(new Error("Przekroczono czas wczytywania: "+src+". Sprawdź połączenie lub kompletność plików aplikacji."));},30000);
    s.onload = ()=>{ clearTimeout(timer);s.dataset.ok="1"; res(); };
    s.onerror = ()=>{ clearTimeout(timer);s.remove(); rej(new Error("Nie można wczytać: "+src+". Wgraj cały katalog lib/ z paczki aplikacji.")); };
    document.head.appendChild(s);
  });
}
let SQL = null;
async function getLibs(){
  let sqlPlik="";
  for(const klucz of ["jszip","sqljs"]){
    const opis = BIBLIOTEKI[klucz];
    let plik="";
    /* Próba wczytania działa także offline z pamięci service workera. Sam test
       HEAD nie działał bez sieci, choć biblioteka była już zapisana na urządzeniu. */
    for(const kandydat of opis.pliki){
      try{ await loadScript(kandydat); plik=kandydat; break; }catch(e){}
    }
    if(!plik)
      throw new Error("Brakuje biblioteki "+opis.nazwa+". Wgraj pliki jszip.min.js, sql-wasm.js i sql-wasm.wasm z paczki obok index.html. Bez nich nie da się otworzyć archiwum .jwlibrary.");
    if(klucz==="sqljs") sqlPlik=plik;
  }
  if(!SQL){
    const baza=sqlPlik.startsWith("./lib/") ? "./lib/" : "./";
    SQL = await initSqlJs({locateFile: f => baza + f});
  }
}
/** Notatki Apple są zwykłym ZIP-em — nie wymagają cięższej biblioteki SQLite. */
async function getZipLib(){
  if(typeof JSZip!=="undefined") return JSZip;
  for(const kandydat of BIBLIOTEKI.jszip.pliki){
    try{ await loadScript(kandydat); if(typeof JSZip!=="undefined") return JSZip; }catch(e){}
  }
  throw new Error("Brakuje biblioteki JSZip. Wgraj cały katalog lib/ razem z index.html.");
}

/* ================= WYBÓR PLIKU (import / kopia JSON) ================= */
function openFilePicker(mode){
  $("mfTitle").textContent = mode==="jwl" ? "📥 Import backupu JW Library"
    : mode==="apple" ? "🍎 Import z Notatek Apple" : "📂 Wczytanie kopii danych";
  $("mfDesc").textContent = mode==="jwl"
    ? "Wybierz plik .jwlibrary (kopię zapasową z aplikacji JW Library). Aplikacja doda tylko nowe notatki — Twoje zmiany zostaną."
    : mode==="apple"
      ? "Wybierz plik ZIP utworzony w aplikacji Pliki z notatek wyeksportowanych jako Markdown. Zachowam tytuły, formatowanie, linki i ilustracje; przed zapisem zobaczysz podsumowanie."
      : "Wybierz zapisany wcześniej plik kopii (.json). W następnym kroku wybierzesz, czy dołączyć brakujące notatki (scalanie), czy zastąpić wszystko.\n\nPrzenosisz notatki z OneNote? Otwórz stronę onenote.html obok aplikacji. Na telefonie skopiuj tam kopię do schowka i użyj poniżej „Wklej treść”.";
  const inp = $("mfInput");
  inp.value = "";
  /* Bez ograniczenia rozszerzeń. Android i część systemów Windows nie zna
     rozszerzenia .jwlibrary i przy ustawionym „accept" po prostu ukrywa plik —
     użytkownik widzi pusty wybór i nie wie dlaczego. Zawartość i tak sprawdzamy
     po otwarciu: archiwum, obecność userData.db i nagłówek bazy SQLite. */
  inp.accept = "";
  inp.dataset.mode = mode;
  openModal("modalFile");
}
/* Droga awaryjna dla telefonu.
   W aplikacji uruchomionej z ikony na ekranie głównym wybór pliku bywa
   nieosiągalny, a przeniesienie z OneNote i tak kończy się tekstem, który
   łatwiej wkleić niż zapisać, odszukać i wskazać. Wklejenie trafia dokładnie
   w to samo sprawdzanie co plik — nie omija żadnego zabezpieczenia. */
$("mfWklej").onclick = async ()=>{
  if($("mfInput").dataset.mode!=="json"){
    const apple=$("mfInput").dataset.mode==="apple";
    showInfo(apple ? "Eksportu z Notatek Apple nie da się wkleić" : "Kopii z JW Library nie da się wkleić",
      apple
        ? "Eksport zawiera wiele plików Markdown i osobne ilustracje. Wskaż cały plik <b>ZIP</b> przyciskiem <b>„Wybierz plik…\"</b>."
        : "Plik <b>.jwlibrary</b> to spakowane archiwum z bazą danych, a nie tekst — trzeba go wskazać przyciskiem <b>„Wybierz plik…\"</b>.<br><br>Wklejanie działa dla kopii <b>.json</b> aplikacji JW Study, w tym dla pliku z przeniesienia notatek z OneNote.");
    return;
  }
  let wklejone = "";
  try{ if(navigator.clipboard && navigator.clipboard.readText) wklejone = await navigator.clipboard.readText(); }
  catch(e){}
  const tekst = await askText({
    title:"Wklej treść kopii",
    value: wklejone,
    placeholder:'{"notes":[…],"tags":[…]}',
    okLabel:"Wczytaj",
    hint:"Wklej całą zawartość pliku .json — sprawdzanie jest takie samo jak przy wyborze pliku."});
  if(tekst===null || !tekst.trim()) return;
  closeModal("modalFile");
  wczytajKopieZTekstu(tekst);
};
$("mfInput").addEventListener("change", e=>{
  closeModal("modalFile");
  if(!e.target.files.length) return;
  if(e.target.dataset.mode==="jwl") handleImportFile(e);
  else if(e.target.dataset.mode==="apple") handleAppleNotesFile(e);
  else handleJsonFile(e);
});

/* ================= IMPORT BACKUPU ================= */
/* ===== LIMITY WCZYTYWANYCH PLIKÓW =====
   Archiwum ZIP potrafi rozpakować się do rozmiaru tysiące razy większego niż sam
   plik („bomba zip"). Baza SQLite wczytywana jest w całości do pamięci, więc
   dla przeglądarki na telefonie kończyłoby się to zawieszeniem karty.
   Dlatego sprawdzamy rozmiar PRZED rozpakowaniem i po nim. */
const MAX_ARCHIWUM   = 300 * 1024 * 1024;   // komputer: sam plik .jwlibrary
const MAX_BAZA       = 400 * 1024 * 1024;   // komputer: userData.db po rozpakowaniu
const MAX_MOBILE_ARCHIWUM = 80 * 1024 * 1024;
const MAX_MOBILE_BAZA     = 120 * 1024 * 1024;
const MAX_WPISOW_ZIP = 5000;                // rozsądna kopia ma ich kilkanaście

function limityImportu(){
  return importNaUrzadzeniuMobilnym()
    ? {archiwum:MAX_MOBILE_ARCHIWUM,baza:MAX_MOBILE_BAZA,mobilne:true}
    : {archiwum:MAX_ARCHIWUM,baza:MAX_BAZA,mobilne:false};
}

class ImportAnulowany extends Error{
  constructor(){ super("Import został anulowany — niczego nie zapisano."); this.name="ImportAnulowany"; }
}
let _stanImportu=null;
let _anulujImportDodatkowo=null;
function pokazPostepImportu(tytul){
  _stanImportu={anulowany:false,zapisRozpoczety:false};
  const m=$("modalImportu"); m.dataset.cancelled="0";
  $("importTitle").textContent=tytul||"Import z JW Library";
  $("importCancel").disabled=false;
  $("importCancel").textContent="Anuluj";
  $("importCancel").onclick=()=>{
    if(!_stanImportu || _stanImportu.zapisRozpoczety) return;
    _stanImportu.anulowany=true; m.dataset.cancelled="1";
    if(typeof _anulujImportDodatkowo==="function")try{_anulujImportDodatkowo();}catch(_){ }
    $("importStage").textContent="Kończę bez zapisywania…";
    $("importCancel").textContent="Anulowanie…";
  };
  ustawPostepImportu(0,"Przygotowanie importu…");
  openModal("modalImportu");
}
function ustawPostepImportu(procent, etap){
  const p=Math.max(0,Math.min(100,Math.round(procent||0)));
  $("importProgress").value=p; $("importPercent").textContent=p+"%";
  if(etap) $("importStage").textContent=etap;
}
function sprawdzAnulowanieImportu(){
  if(_stanImportu && _stanImportu.anulowany) throw new ImportAnulowany();
}
function rozpocznijZapisImportu(){
  sprawdzAnulowanieImportu();
  if(_stanImportu) _stanImportu.zapisRozpoczety=true;
  $("importCancel").disabled=true;
  $("importCancel").textContent="Zapisywanie…";
}
function schowajPostepImportu(){
  $("importCancel").onclick=null; closeModal("modalImportu"); _stanImportu=null; _anulujImportDodatkowo=null;
}
function oddechImportu(){ return new Promise(res=>setTimeout(res,0)); }

async function sprawdzMiejsceDlaImportu(archiwum, baza){
  if(!(navigator.storage && navigator.storage.estimate)) return true;
  try{
    const {usage=0,quota=0}=await navigator.storage.estimate();
    if(!quota) return true;
    const wolne=quota-usage;
    /* W pamięci urządzenia zostaje archiwum bazowe oraz tekst notatek wyjęty
       z SQLite. Zapas chroni przed sytuacją, gdy import zajmie ostatnie bajty
       i zablokuje zapis pierwszej późniejszej notatki. */
    const potrzeba=archiwum + Math.min(baza,200*1024*1024)*.75 + 20*1024*1024;
    if(wolne < potrzeba)
      throw new Error("Za mało wolnego miejsca na bezpieczny import. Potrzeba około "+
        ludzkiRozmiar(potrzeba)+", a dostępne jest "+ludzkiRozmiar(Math.max(0,wolne))+". "+
        "Zrób kopię danych, usuń zbędne zdjęcia lub wykonaj import na urządzeniu z większą ilością miejsca.");
  }catch(e){
    if(/Za mało wolnego miejsca/.test(e&&e.message||"")) throw e;
  }
  return true;
}


/* ================= IMPORT Z NOTATEK APPLE =================
   Eksport z iPada/Maca składa się z plików Markdown i katalogów Attachments.
   Import odbywa się lokalnie; nic nie jest wysyłane do sieci. */
const MAX_APPLE_MD=10*1024*1024;
const MAX_APPLE_OBRAZ=15*1024*1024;
const MAX_APPLE_RAZEM=100*1024*1024;
const MAX_APPLE_MOBILE_RAZEM=40*1024*1024;
const MAX_APPLE_NOTATEK=5000;

function appleNfc(s){
  s=String(s||"");
  return typeof s.normalize==="function" ? s.normalize("NFC") : s;
}
function appleEsc(s){
  return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;")
    .replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}
function appleKatalog(path){
  const p=appleNfc(path).replace(/\\/g,"/").split("/"); p.pop(); return p.join("/");
}
function applePolaczSciezke(katalog, wzgledna){
  let rel=String(wzgledna||"").trim().replace(/^<|>$/g,"");
  try{ rel=decodeURIComponent(rel); }catch(_){}
  const wynik=[];
  for(const cz of (appleNfc(katalog+"/"+rel).replace(/\\/g,"/").split("/"))){
    if(!cz||cz===".") continue;
    if(cz===".."){ wynik.pop(); continue; }
    wynik.push(cz);
  }
  return wynik.join("/");
}
function appleMime(path){
  const ext=(String(path).match(/\.([a-z0-9]+)$/i)||[])[1];
  return ({png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",webp:"image/webp"})[(ext||"").toLowerCase()]||"";
}
function appleInline(tekst, obrazy){
  const schowek=[];
  let s=String(tekst||"");
  const token=html=>{const i=schowek.push(html)-1;return "\u0001APPLE"+i+"\u0002";};
  s=s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g,(_,alt,src)=>{
    const i=obrazy.push({src:String(src||"").trim(),alt:String(alt||"")})-1;
    return token("@@APPLEIMG"+i+"@@");
  });
  s=s.replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,label,href)=>{
    const h=String(href||"").trim();
    if(!/^(https?:\/\/|mailto:|jwlibrary:)/i.test(h)) return String(label||"");
    return token('<a href="'+appleEsc(h)+'">'+appleEsc(label)+'</a>');
  });
  s=appleEsc(s)
    .replace(/\*\*([^*\n]+)\*\*/g,"<b>$1</b>")
    .replace(/__([^_\n]+)__/g,"<b>$1</b>")
    .replace(/~~([^~\n]+)~~/g,"<s>$1</s>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g,"$1<i>$2</i>")
    .replace(/(^|[^_])_([^_\n]+)_/g,"$1<i>$2</i>");
  return s.replace(/\u0001APPLE(\d+)\u0002/g,(_,i)=>schowek[+i]||"");
}
function appleMarkdownHtml(markdown){
  const obrazy=[];
  const linie=String(markdown||"").replace(/^\uFEFF/,"").replace(/\r\n?/g,"\n").split("\n");
  let tytul="", html=[], lista="";
  const zamknijListe=()=>{if(lista){html.push("</"+lista+">");lista="";}};
  for(let i=0;i<linie.length;i++){
    const raw=linie[i], trim=raw.trim();
    let m;
    if(!tytul && (m=trim.match(/^#\s+(.+)$/))){tytul=m[1].replace(/[*_~`]/g,"").trim();continue;}
    if(!trim){zamknijListe();if(html.length && html[html.length-1]!=="<div><br></div>")html.push("<div><br></div>");continue;}
    if((m=trim.match(/^(#{1,3})\s+(.+)$/))){zamknijListe();const poziom=m[1].length<=2?"h2":"h3";html.push("<"+poziom+">"+appleInline(m[2],obrazy)+"</"+poziom+">");continue;}
    if((m=trim.match(/^>\s?(.*)$/))){zamknijListe();html.push("<blockquote>"+appleInline(m[1],obrazy)+"</blockquote>");continue;}
    if((m=trim.match(/^[-*+]\s+\[([ xX])\]\s+(.*)$/))){
      if(lista!=="ul"){zamknijListe();lista="ul";html.push('<ul class="tasklist">');}
      html.push('<li'+(m[1].toLowerCase()==="x"?' class="done"':"")+">"+appleInline(m[2],obrazy)+"</li>");continue;
    }
    if((m=trim.match(/^[-*+]\s+(.*)$/))){if(lista!=="ul"){zamknijListe();lista="ul";html.push("<ul>");}html.push("<li>"+appleInline(m[1],obrazy)+"</li>");continue;}
    if((m=trim.match(/^\d+[.)]\s+(.*)$/))){if(lista!=="ol"){zamknijListe();lista="ol";html.push("<ol>");}html.push("<li>"+appleInline(m[1],obrazy)+"</li>");continue;}
    zamknijListe(); html.push("<div>"+appleInline(raw.replace(/\s{2}$/,""),obrazy)+"</div>");
  }
  zamknijListe();
  while(html[0]==="<div><br></div>")html.shift();
  while(html[html.length-1]==="<div><br></div>")html.pop();
  return {tytul:tytul||"Notatka bez tytułu",html:html.join(""),obrazy};
}
function appleTaSamaNotatka(a,b){
  return tekstDoPorownania(a&&a.t)===tekstDoPorownania(b&&b.t) &&
    tekstDoPorownania((a&&a.c)||(a&&a.h?htmlToPlain(a.h):""))===
    tekstDoPorownania((b&&b.c)||(b&&b.h?htmlToPlain(b.h):""));
}

async function handleAppleNotesFile(e){
  const file=e.target.files[0]; e.target.value="";
  if(!file) return;
  const limitRazem=importNaUrzadzeniuMobilnym()?MAX_APPLE_MOBILE_RAZEM:MAX_APPLE_RAZEM;
  if(!/\.zip$/i.test(file.name||"")){showInfo("Nie wczytano notatek","Wskaż plik <b>ZIP</b> utworzony w aplikacji Pliki.");return;}
  if(!file.size||file.size>limityImportu().archiwum){showInfo("Nie wczytano notatek","Archiwum jest puste albo zbyt duże dla tego urządzenia.");return;}
  pokazPostepImportu("Import z Notatek Apple");
  try{
    ustawPostepImportu(5,"Wczytuję obsługę ZIP…"); await getZipLib(); sprawdzAnulowanieImportu();
    ustawPostepImportu(12,"Odczytuję archiwum…");
    let zip; try{zip=await JSZip.loadAsync(await file.arrayBuffer());}
    catch(_){throw new Error("Pliku nie da się otworzyć jako ZIP. Utwórz archiwum ponownie w aplikacji Pliki.");}
    const wszystkie=Object.keys(zip.files);
    if(wszystkie.length>MAX_WPISOW_ZIP)throw new Error("Archiwum zawiera zbyt wiele plików ("+wszystkie.length+").");
    const mapa=new Map();
    for(const p of wszystkie)if(!zip.files[p].dir && !/(^|\/)__MACOSX\//.test(p))mapa.set(appleNfc(p),p);
    const md=[...mapa.keys()].filter(p=>/\.md$/i.test(p));
    if(!md.length)throw new Error("W archiwum nie znaleziono plików Markdown (.md).");
    if(md.length>MAX_APPLE_NOTATEK)throw new Error("Archiwum zawiera więcej niż "+MAX_APPLE_NOTATEK+" notatek.");
    const pierwszy=md[0].split("/")[0].trim();
    const nazwaTagu=pierwszy||"Notatki Apple";
    ustawPostepImportu(18,"Znaleziono "+md.length+" notatek…");
    /* Nie wolno zostawić okna postępu nad pytaniem. Oba są pełnoekranowymi
       warstwami o tym samym priorytecie; na iPadzie późniejsze w DOM okno
       postępu zasłaniało przycisk „Importuj”, więc program wyglądał jak
       zawieszony dokładnie przy 18%. Na czas decyzji postęp znika. */
    schowajPostepImportu();
    const zgoda=await askConfirm("Zaimportować notatki z Apple?",
      "Znaleziono <b>"+md.length+"</b> plików Markdown. Trafią do etykiety <b>"+appleEsc(nazwaTagu)+"</b>.<br><br>"+
      "Identyczne notatki zostaną pominięte, a istniejące nie będą nadpisane. Ilustracje zostaną osadzone w treści.<br><br>"+
      "Przed dużym importem warto użyć <b>Plik → Zapisz kopię danych</b>.",{okLabel:"Importuj"});
    if(!zgoda)return;
    pokazPostepImportu("Import z Notatek Apple");
    ustawPostepImportu(18,"Rozpoczynam import "+md.length+" notatek…");
    sprawdzAnulowanieImportu();
    const tagiNowe=tags.map(t=>Object.assign({},t));
    let tag=tagiNowe.find(t=>appleNfc(t.name).toLocaleLowerCase("pl")===appleNfc(nazwaTagu).toLocaleLowerCase("pl"));
    if(!tag){tag={id:nastepnyNumer(tagiNowe),name:nazwaTagu,nw:true};tagiNowe.push(tag);}
    const nowe=[], znane=notes.slice(); let pominiete=0,brakObrazow=0,obrazy=0,razem=0;
    for(let i=0;i<md.length;i++){
      sprawdzAnulowanieImportu();
      const sciezka=md[i], wpis=zip.files[mapa.get(sciezka)];
      const rozmiar=wpis&&wpis._data&&wpis._data.uncompressedSize;
      if(rozmiar&&rozmiar>MAX_APPLE_MD)throw new Error("Notatka „"+sciezka+"” jest większa niż "+ludzkiRozmiar(MAX_APPLE_MD)+".");
      const parsed=appleMarkdownHtml(await wpis.async("string"));
      const kat=appleKatalog(sciezka); let html=parsed.html;
      for(let j=0;j<parsed.obrazy.length;j++){
        const ref=parsed.obrazy[j], cel=applePolaczSciezke(kat,ref.src), real=mapa.get(cel), mime=appleMime(cel);
        let zamiana="<div>[Brak ilustracji: "+appleEsc(ref.alt||ref.src)+"]</div>";
        if(real&&mime){
          const ob=zip.files[real], wielkosc=(ob._data&&ob._data.uncompressedSize)||0;
          if(wielkosc>MAX_APPLE_OBRAZ)throw new Error("Ilustracja „"+ref.src+"” jest większa niż "+ludzkiRozmiar(MAX_APPLE_OBRAZ)+".");
          razem+=wielkosc;if(razem>limitRazem)throw new Error("Ilustracje po rozpakowaniu przekraczają bezpieczny limit "+ludzkiRozmiar(limitRazem)+" dla tego urządzenia.");
          const b64=await ob.async("base64");
          zamiana='<img src="data:'+mime+';base64,'+b64+'" class="img-center" style="width:60%">';obrazy++;
        }else brakObrazow++;
        html=html.split("@@APPLEIMG"+j+"@@").join(zamiana);
      }
      const clean=sanitize(html), now=new Date().toISOString();
      const n={g:crypto.randomUUID().toUpperCase(),t:parsed.tytul,h:clean,c:htmlToPlain(clean),
        b:0,ch:0,v:0,pub:"",ks:"",doc:0,itn:0,col:0,cr:now,mo:now,tg:[tag.id],nw:true,tgd:true,appleSrc:sciezka};
      if(znane.some(x=>appleTaSamaNotatka(x,n))){pominiete++;continue;}
      if(znane.some(x=>appleNfc(x.appleSrc||"")===sciezka))n.t+=" (ponowny import z Apple)";
      nowe.push(n);znane.push(n);
      ustawPostepImportu(22+Math.round((i+1)/md.length*58),"Przygotowuję notatki "+(i+1)+" z "+md.length+"…");
      if(i%8===0)await oddechImportu();
    }
    if(!nowe.length){schowajPostepImportu();showInfo("Nie dodano duplikatów","Wszystkie notatki z tego archiwum są już w JW Study.");return;}
    await sprawdzMiejsceDlaImportu(file.size,razem);
    rozpocznijZapisImportu();ustawPostepImportu(84,"Zapisuję cały import bezpiecznie…");
    await idbZapiszImportZewnetrzny(nowe,tagiNowe,notes.length+nowe.length,tagiNowe.length);
    notes.push(...nowe);tags=tagiNowe;bumpTagsVer();bumpDirty();
    if(typeof workerOznaczIndeksDoOdbudowy==="function")workerOznaczIndeksDoOdbudowy();
    ustawPostepImportu(100,"Gotowe");renderAll();await oddechImportu();schowajPostepImportu();
    showInfo("Zaimportowano notatki Apple","Dodano <b>"+nowe.length+"</b> notatek i <b>"+obrazy+"</b> ilustracji do etykiety <b>"+appleEsc(tag.name)+"</b>."+
      (pominiete?"<br>Pominięto identyczne: "+pominiete+".":"")+(brakObrazow?"<br>Nie znaleziono ilustracji: "+brakObrazow+".":""));
  }catch(err){
    if(_stanImportu)schowajPostepImportu();
    if(!(err instanceof ImportAnulowany))showInfo("Nie zaimportowano notatek",appleEsc(err&&err.message||"Nieznany błąd")+"<br><br><b>Dotychczasowe dane pozostały bez zmian.</b>");
  }
}

/* ================= INTELIGENTNY IMPORT DOKUMENTÓW =================
   PDF z warstwą tekstową czytamy bez OCR. Skanowane strony i obrazy trafiają
   do Tesseract uruchomionego w Web Workerze. DOCX konwertuje Mammoth. Wszystkie
   biblioteki są lokalne, a zapis całej partii jest atomowy. */
const SMART_MAX_PLIK_MOBILE=45*1024*1024;
const SMART_MAX_PLIK_DESKTOP=120*1024*1024;
const SMART_MAX_PLIKOW=40;
const SMART_MAX_STRON_MOBILE=120;
const SMART_MAX_STRON_DESKTOP=400;
let smartPliki=[];
const smartTypy=new WeakMap();
let smartWybor=0;
let smartWyniki=[];
let smartOcrWorker=null;
let smartPracuje=false;
let smartAbortController=null;
/* terminate() Tesseracta nie odrzuca oczekującego recognize(). Nasza obietnica
   musi zakończyć się także po anulowaniu, inaczej kolejne importy są blokowane. */
function smartCzekaj(praca, limit=120000){
  const signal=smartAbortController&&smartAbortController.signal;
  return new Promise((res,rej)=>{
    let timer;
    const zakoncz=(fn,x)=>{clearTimeout(timer);if(signal)signal.removeEventListener("abort",anuluj);fn(x);};
    const anuluj=()=>zakoncz(rej,new ImportAnulowany());
    Promise.resolve(praca).then(x=>zakoncz(res,x),e=>zakoncz(rej,e));
    if(signal&&signal.aborted){anuluj();return;}
    if(signal)signal.addEventListener("abort",anuluj,{once:true});
    timer=setTimeout(()=>zakoncz(rej,new Error("Odczyt trwał zbyt długo. Spróbuj mniejszego dokumentu lub wyłącz OCR.")),limit);
  });
}
function smartMaTresc(html){return !!htmlToPlain(html).trim()||/<img\b/i.test(html);}
function smartTaSamaNotatka(a,b){
  return !a.del&&tekstDoPorownania(a.t)===tekstDoPorownania(b.t)&&
    sanitize(a.h||esc(a.c||""))===sanitize(b.h||esc(b.c||""));
}

function smartNazwaBezRozszerzenia(nazwa){
  return String(nazwa||"Dokument").replace(/\.(pdf|docx|png|jpe?g|webp)$/i,"").trim()||"Dokument";
}
function smartTyp(file){
  if(smartTypy.has(file))return smartTypy.get(file);
  const n=String(file&&file.name||"").toLowerCase(), t=String(file&&file.type||"").toLowerCase();
  if(t==="application/pdf"||/\.pdf$/.test(n))return "pdf";
  if(t==="application/vnd.openxmlformats-officedocument.wordprocessingml.document"||/\.docx$/.test(n))return "docx";
  if(/^image\/(png|jpeg|webp)$/.test(t)||/\.(png|jpe?g|webp)$/.test(n))return "image";
  return "";
}
async function smartSprawdzTyp(file){
  // Systemy mobilne i pobrane załączniki często podają pusty lub błędny MIME.
  // Rozpoznajemy zawartość; nigdy nie zmieniamy nazwy pliku użytkownika.
  const b=new Uint8Array(await file.slice(0,1024).arrayBuffer());
  const starts=(a)=>a.every((v,i)=>b[i]===v);
  const text=String.fromCharCode(...b);
  let typ="";
  if(text.includes("%PDF-"))typ="pdf";
  else if(starts([0x50,0x4b,3,4])){
    await getZipLib();
    const zip=await JSZip.loadAsync(await file.arrayBuffer());
    if(zip.file("word/document.xml"))typ="docx";
  }else if(starts([137,80,78,71,13,10,26,10])||starts([255,216,255])||
    (text.startsWith("RIFF")&&text.slice(8,12)==="WEBP"))typ="image";
  else if(starts([0xd0,0xcf,0x11,0xe0]))throw new Error("Starszy format Word .doc: zapisz dokument w Wordzie jako .docx i wybierz go ponownie.");
  if(!typ)throw new Error("Nie rozpoznano zawartości pliku. Obsługiwane są PDF, DOCX, PNG, JPEG i WEBP. Sama zmiana rozszerzenia nie konwertuje dokumentu.");
  smartTypy.set(file,typ);return typ;
}
function smartFormatujLinieTekstu(str){
  let s=appleEsc(str);
  s=s.replace(/\*\*([^*\n]+?)\*\*/g,"<b>$1</b>");
  s=s.replace(/__([^_]+?)__/g,"<b>$1</b>");
  s=s.replace(/(^|[^\w*])\*([^*\n]+?)\*(?!\*)/g,"$1<i>$2</i>");
  s=s.replace(/(^|[^\w_])_([^_]+?)_(?!_)/g,"$1<i>$2</i>");
  s=s.replace(/~~([^~\n]+?)~~/g,"<s>$1</s>");
  s=s.replace(/==([^=\n]+?)==/g,'<mark class="hl1">$1</mark>');
  return s;
}
function smartHtmlZTekstu(tekst){
  if(!tekst)return "";
  // Usuwanie myślników dzielących wyrazy na końcach linii w OCR / skanach (de-hyphenation)
  const oczyszczony=String(tekst).replace(/([\p{L}\d])-[\t ]*\r?\n[\t ]*([\p{L}\d])/gu,"$1$2");
  const linie=oczyszczony.replace(/\r\n?/g,"\n").split("\n");
  const out=[];
  let akapit=[];
  let biezacaLista=null;
  let biezacyCytat=[];

  const flushAkapit=()=>{
    if(!akapit.length)return;
    let html="";
    for(let i=0;i<akapit.length;i++){
      const raw=akapit[i],fmt=smartFormatujLinieTekstu(raw.trim());
      if(i>0){
        if(akapit[i-1].endsWith("  "))html+="<br>"+fmt;
        else html+=" "+fmt;
      }else html+=fmt;
    }
    out.push("<div>"+html+"</div>");
    akapit=[];
  };
  const flushLista=()=>{
    if(!biezacaLista)return;
    if(biezacaLista.typ==="task"){
      out.push('<ul class="tasklist">'+biezacaLista.items.map(it=>'<li class="'+(it.done?'done':'')+'">'+smartFormatujLinieTekstu(it.text)+'</li>').join("")+'</ul>');
    }else if(biezacaLista.typ==="ol"){
      out.push('<ol>'+biezacaLista.items.map(it=>'<li>'+smartFormatujLinieTekstu(it.text)+'</li>').join("")+'</ol>');
    }else{
      out.push('<ul>'+biezacaLista.items.map(it=>'<li>'+smartFormatujLinieTekstu(it.text)+'</li>').join("")+'</ul>');
    }
    biezacaLista=null;
  };
  const flushCytat=()=>{
    if(!biezacyCytat.length)return;
    out.push('<blockquote>'+biezacyCytat.map(smartFormatujLinieTekstu).join("<br>")+'</blockquote>');
    biezacyCytat=[];
  };
  const flushWszystko=()=>{flushAkapit();flushLista();flushCytat();};

  for(let i=0;i<linie.length;i++){
    const raw=linie[i],trim=raw.trim();
    if(!trim){
      flushWszystko();
      if(out.length&&out[out.length-1]!=="<div><br></div>")out.push("<div><br></div>");
      continue;
    }

    // Cytaty markdown: > treść
    const cytatMatch=trim.match(/^>\s*(.*)$/);
    if(cytatMatch){
      flushAkapit();flushLista();
      biezacyCytat.push(cytatMatch[1]);
      continue;
    }else{flushCytat();}

    // Zadania: [ ] lub [x]
    const taskMatch=trim.match(/^\[([ xX])\]\s*(.+)$/);
    if(taskMatch){
      flushAkapit();
      if(!biezacaLista||biezacaLista.typ!=="task"){flushLista();biezacaLista={typ:"task",items:[]};}
      biezacaLista.items.push({done:taskMatch[1].toLowerCase()==="x",text:taskMatch[2]});
      continue;
    }

    // Nagłówki markdown (#, ##, ###)
    const mdHMatch=trim.match(/^(#{1,3})\s+(.+)$/);
    if(mdHMatch){
      flushWszystko();
      const tag=mdHMatch[1].length<=2?"h2":"h3";
      out.push("<"+tag+">"+smartFormatujLinieTekstu(mdHMatch[2])+"</"+tag+">");
      continue;
    }

    // Listy nienumerowane (•, ●, ○, ▪, ▫, *, –, —, -)
    const ulMatch=trim.match(/^([•●○▪▫*–—]|-)\s+(.+)$/);
    if(ulMatch){
      flushAkapit();
      if(!biezacaLista||biezacaLista.typ!=="ul"){flushLista();biezacaLista={typ:"ul",items:[]};}
      biezacaLista.items.push({text:ulMatch[2]});
      continue;
    }

    // Listy numerowane (1., 1), a., a))
    const olMatch=trim.match(/^(\d+|[a-zA-Z])[.)]\s+(.+)$/);
    if(olMatch){
      flushAkapit();
      if(!biezacaLista||biezacaLista.typ!=="ol"){flushLista();biezacaLista={typ:"ol",items:[]};}
      biezacaLista.items.push({text:olMatch[2]});
      continue;
    }

    // Nagłówki heurystyczne (wielkie litery, słowa kluczowe, numeracje rzymskie, etykiety z dwukropkiem)
    const isAllCaps=/^[\p{Lu}\d\s.,:;–—\-()„”"']{4,70}$/u.test(trim)&&(trim.match(/[\p{Lu}]/gu)||[]).length>=4&&!trim.endsWith(".");
    const isKeyword=/^(?:Rozdzia[łl]|Cz[ęe][śs][ćc]|Temat:|Lekcja \d+|Pytanie \d+|Wst[ęe]p|Zako[ńn]czenie|Podsumowanie|Wnioski:?|Kluczowe punkty:?)\b/i.test(trim)&&trim.length<=80;
    const isRoman=/^[IVXLCDM]+\.\s+[\p{Lu}]/u.test(trim)&&trim.length<=80&&!trim.endsWith(".");
    const isColon=/^[\p{L}\d\s–—\-()„”"']{3,60}:$/u.test(trim)&&!/^(https?|mailto):$/i.test(trim);

    if(isAllCaps||isKeyword||isRoman||isColon){
      flushWszystko();
      const tag=(isAllCaps||/^(?:Rozdzia[łl]|Cz[ęe][śs][ćc]|Temat:)/i.test(trim))?"h2":"h3";
      out.push("<"+tag+">"+smartFormatujLinieTekstu(trim)+"</"+tag+">");
      continue;
    }

    // Kontynuacja elementu listy (wcięcie spacjami)
    if(biezacaLista&&/^\s{2,}/.test(raw)){
      const last=biezacaLista.items[biezacaLista.items.length-1];
      if(last){last.text+=" "+trim;continue;}
    }

    flushLista();
    akapit.push(raw);
  }
  flushWszystko();
  while(out.length&&out[out.length-1]==="<div><br></div>")out.pop();
  return out.join("");
}
function smartPodzielNaglowki(html, tytulBazowy){
  const box=parsujBezwladnie(html), dzieci=[...box.childNodes];
  const naglowek=n=>n.nodeType===1&&/^H[1-6]$/.test(n.tagName);
  const maNaglowki=dzieci.some(naglowek);
  if(!maNaglowki)return [{title:tytulBazowy,html}];
  const wynik=[];let nazwa=tytulBazowy,buf=[];
  const dodaj=()=>{const h=buf.map(n=>n.outerHTML||appleEsc(n.textContent||"")).join("");if(smartMaTresc(h))wynik.push({title:nazwa,html:h});buf=[];};
  for(const n of dzieci){
    if(naglowek(n)){
      if(buf.length)dodaj(); nazwa=(n.textContent||"").trim()||tytulBazowy;buf.push(n);
    }else buf.push(n);
  }
  if(buf.length)dodaj();
  return wynik.length?wynik:[{title:tytulBazowy,html}];
}
// Biblioteki wczytywane asynchronicznie z katalogu ./lib/ (z pelnym wsparciem offline PWA)
const smartAssetUrls=new Map();
async function smartPobierzBinaria(url){
  const resp = await fetch(url);
  if(!resp.ok) throw new Error("Nie mozna wczytac zasobu: " + url);
  return new Uint8Array(await resp.arrayBuffer());
}
function smartWczytajSkrypt(sciezka,globalName){
  if(window[globalName]) return Promise.resolve(window[globalName]);
  return new Promise((res, rej)=>{
    const el = document.querySelector(`script[src="${sciezka}"]`);
    if(el && window[globalName]) return res(window[globalName]);
    const s = document.createElement("script");
    s.src = sciezka;
    s.onload = ()=>{
      if(window[globalName]) res(window[globalName]);
      else res(window[globalName]);
    };
    s.onerror = ()=>rej(new Error("Blad ladowania skryptu: " + sciezka));
    document.head.appendChild(s);
  });
}
async function smartPdfLib(){
  const lib = await smartWczytajSkrypt("./lib/smart-import/pdf.min.js", "pdfjsLib");
  lib.GlobalWorkerOptions.workerSrc = "./lib/smart-import/pdf.worker.min.js";
  return lib;
}
async function smartOcrZasoby(){
  const key="ocr-combined-worker";
  if(!smartAssetUrls.has(key)){
    const [coreBytes, workerBytes, langBytes] = await Promise.all([
      smartPobierzBinaria("./lib/smart-import/tesseract-core-lstm.wasm.js"),
      smartPobierzBinaria("./lib/smart-import/tesseract.worker.min.js"),
      smartPobierzBinaria("./lib/smart-import/lang/pol.traineddata.gz")
    ]);
    const combinedBlob = new Blob([coreBytes, ";\n", workerBytes], {type: "application/javascript"});
    smartAssetUrls.set(key, {
      workerPath: URL.createObjectURL(combinedBlob),
      langs: [{code: "pol", data: langBytes}]
    });
  }
  return smartAssetUrls.get(key);
}
async function smartMammoth(){return smartWczytajSkrypt("./lib/smart-import/mammoth.browser.min.js","mammoth");}
async function smartWorkerOcr(){
  if(smartOcrWorker)return smartOcrWorker;
  await smartWczytajSkrypt("./lib/smart-import/tesseract.min.js","Tesseract");
  ustawPostepImportu(8,"Uruchamiam polskie rozpoznawanie tekstu…");
  const zasoby=await smartOcrZasoby();
  const signal=smartAbortController&&smartAbortController.signal;
  let porzucony=false;
  const tworzenie=Tesseract.createWorker(zasoby.langs,1,{
    workerPath:zasoby.workerPath,
    workerBlobURL:false,
    cacheMethod:"none",
    errorHandler:()=>{},
    logger:m=>{
      if(!m||typeof m.progress!=="number"||!_stanImportu||(signal&&signal.aborted))return;
      const p=10+Math.round(m.progress*55);
      ustawPostepImportu(p,"OCR: "+String(m.status||"rozpoznawanie tekstu").replace(/_/g," ")+"…");
    }
  });
  tworzenie.then(w=>{if(porzucony||(signal&&signal.aborted))Promise.resolve(w.terminate()).catch(()=>{});},()=>{});
  try{smartOcrWorker=await smartCzekaj(tworzenie);}
  catch(e){porzucony=true;throw e;}
  return smartOcrWorker;
}
async function smartZakonczOcr(){
  if(!smartOcrWorker)return;
  const w=smartOcrWorker;smartOcrWorker=null;
  try{await w.terminate();}catch(_){ }
}
async function smartObraz(blob){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(blob),img=new Image();
    img.onload=()=>{URL.revokeObjectURL(url);res(img);};
    img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("Nie można odczytać obrazu."));};
    img.src=url;
  });
}
function smartCanvas(img,maxBok){
  const sk=Math.min(1,(maxBok||2200)/Math.max(img.naturalWidth||img.width,img.naturalHeight||img.height));
  const c=document.createElement("canvas");c.width=Math.max(1,Math.round((img.naturalWidth||img.width)*sk));c.height=Math.max(1,Math.round((img.naturalHeight||img.height)*sk));
  const ctx=c.getContext("2d",{alpha:false});ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);return c;
}
async function smartRozpoznajObraz(zrodlo){
  sprawdzAnulowanieImportu();const w=await smartWorkerOcr();sprawdzAnulowanieImportu();
  try{
    const r=await smartCzekaj(w.recognize(zrodlo));sprawdzAnulowanieImportu();return String(r&&r.data&&r.data.text||"").trim();
  }catch(e){await smartZakonczOcr();throw e;}
}
function smartStrukturaPdf(items, styles){
  if(!items||!items.length)return "";
  const rozmary=[];
  for(const it of items){
    const s=String(it.str||"").trim();
    if(!s)continue;
    const tr=it.transform||[];
    const fs=Math.round((it.height||(tr.length?Math.hypot(tr[0],tr[1]):10))*10)/10;
    if(fs>0)rozmary.push(fs);
  }
  if(!rozmary.length)return "";
  rozmary.sort((a,b)=>a-b);
  const bazowyFs=rozmary[Math.floor(rozmary.length/2)]||10;

  const wiersze=[];
  let biezacyWiersz=null;
  for(const it of items){
    const str=String(it.str||"");
    if(!str&&!it.hasEOL)continue;
    const tr=it.transform||[];
    const x=Number.isFinite(tr[4])?tr[4]:0;
    const y=Number.isFinite(tr[5])?tr[5]:0;
    const fs=Math.round((it.height||(tr.length?Math.hypot(tr[0],tr[1]):10))*10)/10;
    const st=(styles&&it.fontName&&styles[it.fontName])||{};
    const fn=(st.fontFamily||it.fontName||"").toLowerCase();
    const isBold=/bold|black|heavy|semibold|w[7-9]/i.test(fn);
    const isItalic=/italic|oblique/i.test(fn);

    if(!biezacyWiersz){
      biezacyWiersz={y,fs,items:[{str,x,width:it.width||0,fs,isBold,isItalic}]};
    }else{
      const tolerancja=Math.max(2.5,Math.min(biezacyWiersz.fs,fs)*0.45);
      if(Math.abs(y-biezacyWiersz.y)<=tolerancja){
        biezacyWiersz.items.push({str,x,width:it.width||0,fs,isBold,isItalic});
        biezacyWiersz.y=(biezacyWiersz.y+y)/2;
        biezacyWiersz.fs=Math.max(biezacyWiersz.fs,fs);
      }else{
        wiersze.push(biezacyWiersz);
        biezacyWiersz={y,fs,items:[{str,x,width:it.width||0,fs,isBold,isItalic}]};
      }
    }
    if(it.hasEOL&&biezacyWiersz){
      wiersze.push(biezacyWiersz);
      biezacyWiersz=null;
    }
  }
  if(biezacyWiersz)wiersze.push(biezacyWiersz);
  if(!wiersze.length)return "";

  const linie=[];
  for(const w of wiersze){
    w.items.sort((a,b)=>a.x-b.x);
    let htmlWiersza="",tekstWiersza="",prevKoniec=null,boldCount=0,totalChars=0;
    for(const it of w.items){
      const s=it.str;
      if(!s)continue;
      if(prevKoniec!==null&&(it.x-prevKoniec)>Math.max(1,it.fs*0.18)&&!/\s$/.test(tekstWiersza)&&!/^\s/.test(s)){
        htmlWiersza+=" ";tekstWiersza+=" ";
      }
      let fragment=appleEsc(s);
      if(it.isBold)fragment="<b>"+fragment+"</b>";
      if(it.isItalic)fragment="<i>"+fragment+"</i>";
      htmlWiersza+=fragment;
      tekstWiersza+=s;
      const len=s.trim().length;
      if(it.isBold)boldCount+=len;
      totalChars+=len;
      prevKoniec=it.x+(it.width||0);
    }
    const czystyTekst=tekstWiersza.trim();
    if(!czystyTekst)continue;
    linie.push({
      y:w.y,
      fs:w.fs,
      html:htmlWiersza.trim(),
      tekst:czystyTekst,
      isMostlyBold:totalChars>0&&(boldCount/totalChars>=0.75)
    });
  }
  if(!linie.length)return "";

  // PDF współrzędne Y: góra strony ma większe Y niż dół
  linie.sort((a,b)=>b.y-a.y);

  // De-hyphenation w liniach PDF
  for(let i=0;i<linie.length-1;i++){
    if(linie[i].tekst.endsWith("-")&&!linie[i].tekst.endsWith(" -")){
      const nast=linie[i+1];
      if(nast&&/^\p{L}/u.test(nast.tekst)){
        linie[i].html=linie[i].html.replace(/-<\/b>$/i,"</b>").replace(/-<\/i>$/i,"</i>").replace(/-$/,"");
        linie[i].tekst=linie[i].tekst.slice(0,-1);
        linie[i].zlepNastepna=true;
      }
    }
  }

  const bloki=[];
  let buforAkapitu=[];
  let biezacaLista=null;
  const flushAkapit=()=>{
    if(buforAkapitu.length){bloki.push("<div>"+buforAkapitu.join(" ")+"</div>");buforAkapitu=[];}
  };
  const flushLista=()=>{
    if(biezacaLista){
      const tag=biezacaLista.typ==="ol"?"ol":"ul";
      bloki.push("<"+tag+">"+biezacaLista.items.map(t=>"<li>"+t+"</li>").join("")+"</"+tag+">");
      biezacaLista=null;
    }
  };
  const flushWszystko=()=>{flushAkapit();flushLista();};

  for(let i=0;i<linie.length;i++){
    const cur=linie[i],prev=i>0?linie[i-1]:null;
    const deltaY=prev?(prev.y-cur.y):0,trim=cur.tekst;

    const jestH2=cur.fs>=bazowyFs*1.32;
    const jestH3=(cur.fs>=bazowyFs*1.14)||(cur.isMostlyBold&&cur.fs>=bazowyFs*1.04&&trim.length<80&&!trim.endsWith("."));

    if(jestH2||jestH3){
      flushWszystko();
      const tag=jestH2?"h2":"h3";
      bloki.push("<"+tag+">"+cur.html.replace(/<\/?b>/gi,"")+"</"+tag+">");
      continue;
    }

    const ulMatch=trim.match(/^([•●○▪▫*–—]|-)\s*(.+)$/);
    if(ulMatch){
      flushAkapit();
      if(!biezacaLista||biezacaLista.typ!=="ul"){flushLista();biezacaLista={typ:"ul",items:[]};}
      biezacaLista.items.push(cur.html.replace(/^([•●○▪▫*–—]|-)\s*/,""));
      continue;
    }

    const olMatch=trim.match(/^(\d+|[a-zA-Z])[.)]\s*(.+)$/);
    if(olMatch){
      flushAkapit();
      if(!biezacaLista||biezacaLista.typ!=="ol"){flushLista();biezacaLista={typ:"ol",items:[]};}
      biezacaLista.items.push(cur.html.replace(/^(\d+|[a-zA-Z])[.)]\s*/,""));
      continue;
    }

    if(prev&&deltaY>Math.max(prev.fs,cur.fs)*1.7&&!prev.zlepNastepna){
      flushWszystko();
    }

    if(biezacaLista&&prev&&deltaY<=Math.max(prev.fs,cur.fs)*1.5&&(prev.zlepNastepna||/^\s/.test(cur.tekst)||/^[a-zżźćńółęąś]/.test(trim))){
      const lastIdx=biezacaLista.items.length-1;
      if(lastIdx>=0){
        biezacaLista.items[lastIdx]+=(prev.zlepNastepna?"":" ")+cur.html;
        continue;
      }
    }

    flushLista();
    if(prev&&prev.zlepNastepna){
      if(buforAkapitu.length)buforAkapitu[buforAkapitu.length-1]+=cur.html;
      else buforAkapitu.push(cur.html);
    }else{
      buforAkapitu.push(cur.html);
    }
  }
  flushWszystko();
  return bloki.join("");
}
function smartTekstPdf(items){
  const linie=[];let linia="",poprzedni=null;
  const flush=()=>{if(linia.trim())linie.push(linia.replace(/\s+/g," ").trim());linia="";poprzedni=null;};
  for(const it of (items||[])){
    const s=String(it.str||""),tr=it.transform||[],y=tr[5],x=tr[4];
    if(s){
      if(poprzedni&&Number.isFinite(y)&&Number.isFinite(poprzedni.y)&&
         Math.abs(y-poprzedni.y)>Math.max(3,(it.height||8)*.55))flush();
      if(linia&&!/\s$/.test(linia)&&!/^\s/.test(s)){
        const luka=poprzedni&&Number.isFinite(x)&&Number.isFinite(poprzedni.koniec)?x-poprzedni.koniec:null;
        if(luka===null||luka>Math.max(1,(it.height||8)*.12)||luka<-2)linia+=" ";
      }
      linia+=s;poprzedni={y,koniec:Number.isFinite(x)&&Number.isFinite(it.width)?x+it.width:null};
    }
    if(it.hasEOL)flush(); // PDF.js może oznaczyć koniec wiersza pustym elementem.
  }
  flush();return linie.join("\n");
}
async function smartCzytajSkanPdf(page,ocr,zachowaj){
  const v1=page.getViewport({scale:1}),scale=Math.min(2,2200/Math.max(v1.width,v1.height));
  const vp=page.getViewport({scale}),c=document.createElement("canvas");
  c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);
  let render;
  try{
    render=page.render({canvasContext:c.getContext("2d",{alpha:false}),viewport:vp});
    await smartCzekaj(render.promise);
    const obraz=zachowaj?'<img src="'+c.toDataURL("image/jpeg",.84)+'" class="img-center" style="width:100%">':"";
    let tekst="",warning="";
    if(ocr){
      try{tekst=await smartRozpoznajObraz(c);}
      catch(e){
        if(e instanceof ImportAnulowany)throw e;
        await smartZakonczOcr();
        if(!obraz)throw e;
        warning="OCR nie zadziałał; zachowano obraz strony. "+(e.message||"");
      }
      if(!tekst&&!warning)warning="Nie rozpoznano tekstu na tej stronie.";
    }else warning="OCR wyłączony — zachowano wyłącznie obraz strony.";
    if(!tekst&&!obraz)throw new Error("Strona nie ma tekstu. Włącz OCR lub zachowanie obrazów skanów.");
    return {tekst,html:obraz+(obraz&&tekst?"<div><br></div>":"")+smartHtmlZTekstu(tekst),warning};
  }finally{
    if(render)try{render.cancel();}catch(_){}
    c.width=1;c.height=1;
  }
}
async function smartCzytajPdf(file, dziel, ocr, bazaPostepu=0, zachowaj=true,wymusOcr=false){
  const pdfjs=await smartPdfLib(),buf=await smartCzekaj(file.arrayBuffer());
  sprawdzAnulowanieImportu();
  const task=pdfjs.getDocument({data:new Uint8Array(buf),isEvalSupported:false});
  const strony=[];
  try{
    const doc=await smartCzekaj(task.promise);
    const limit=importNaUrzadzeniuMobilnym()?SMART_MAX_STRON_MOBILE:SMART_MAX_STRON_DESKTOP;
    if(doc.numPages>limit)throw new Error("PDF ma "+doc.numPages+" stron; bezpieczny limit dla tego urządzenia to "+limit+".");
    for(let i=1;i<=doc.numPages;i++){
      sprawdzAnulowanieImportu();ustawPostepImportu(Math.min(90,bazaPostepu+Math.round(i/doc.numPages*58)),"PDF „"+file.name+"”: strona "+i+" z "+doc.numPages+"…");
      const page=await smartCzekaj(doc.getPage(i));
      try{
        const content=await smartCzekaj(page.getTextContent()),tekst=smartTekstPdf(content.items);
        let html="";
        if(tekst.trim()&&!(ocr&&wymusOcr)){
          try{html=smartStrukturaPdf(content.items,content.styles);}catch(_){}
          if(!html)html=smartHtmlZTekstu(tekst);
        }
        // Krótki, ale prawidłowy tekst nie jest skanem i nie wymaga OCR.
        const wynik=tekst.trim()&&!(ocr&&wymusOcr)?{tekst,html,warning:""}:await smartCzytajSkanPdf(page,ocr,zachowaj);
        strony.push({nr:i,...wynik});
      }finally{try{page.cleanup();}catch(_){}}
      if(i%2===0)await oddechImportu();
    }
  }catch(e){
    if(e&&e.name==="PasswordException")throw new Error("PDF jest chroniony hasłem. Otwórz go w czytniku PDF i zapisz kopię bez hasła, a następnie zaimportuj ją ponownie.");
    throw e;
  }finally{try{await task.destroy();}catch(_){}}
  const baza=smartNazwaBezRozszerzenia(file.name);
  if(dziel==="parts")return strony.map(s=>({title:baza+" — strona "+s.nr,html:s.html,source:file.name,page:s.nr,kind:"pdf",warning:s.warning}));
  const html=strony.map(s=>(strony.length>1?"<h2>Strona "+s.nr+"</h2>":"")+s.html).join("");
  return [{title:baza,html,source:file.name,kind:"pdf",warning:strony.filter(s=>s.warning).map(s=>"s. "+s.nr+": "+s.warning).join(" ")}];
}
async function smartCzytajDocx(file,dziel,ocrObrazy=false){
  const buf=await smartCzekaj(file.arrayBuffer());sprawdzAnulowanieImportu();
  /* DOCX też jest archiwum ZIP. Sprawdzamy je przed Mammoth, aby mały plik
     skompresowany nie rozwinął się do setek megabajtów w pamięci iPada. */
  await getZipLib();
  let zip;try{zip=await smartCzekaj(JSZip.loadAsync(buf));}catch(e){if(e instanceof ImportAnulowany)throw e;throw new Error("Plik DOCX jest uszkodzony albo nie jest dokumentem Word.");}
  const wpisy=Object.values(zip.files);if(wpisy.length>MAX_WPISOW_ZIP)throw new Error("Dokument Word zawiera zbyt wiele składników.");
  if(!zip.file("word/document.xml"))throw new Error("W pliku nie znaleziono treści dokumentu Word.");
  const limit=importNaUrzadzeniuMobilnym()?80*1024*1024:250*1024*1024;
  const rozpakowane=wpisy.reduce((s,x)=>s+(x&&x._data&&x._data.uncompressedSize||0),0);
  if(rozpakowane>limit)throw new Error("Dokument po rozpakowaniu przekracza bezpieczny limit "+ludzkiRozmiar(limit)+".");
  const mm=await smartMammoth();
  sprawdzAnulowanieImportu();
  const tekstyObrazow=[],bledyOcr=[];let kolejkaOcr=Promise.resolve();
  const styleMap=[
    "p[style-name='Heading 1'] => h2:fresh",
    "p[style-name='Heading 2'] => h2:fresh",
    "p[style-name='Heading 3'] => h3:fresh",
    "p[style-name='Heading 4'] => h3:fresh",
    "p[style-name='Nagłówek 1'] => h2:fresh",
    "p[style-name='Nagłówek 2'] => h2:fresh",
    "p[style-name='Nagłówek 3'] => h3:fresh",
    "p[style-name='Nagłówek 4'] => h3:fresh",
    "p[style-name='Title'] => h2:fresh",
    "p[style-name='Tytuł'] => h2:fresh",
    "p[style-name='Subtitle'] => h3:fresh",
    "p[style-name='Podtytuł'] => h3:fresh",
    "p[style-name='Quote'] => blockquote:fresh",
    "p[style-name='Cytat'] => blockquote:fresh",
    "p[style-name='Intense Quote'] => blockquote:fresh",
    "p[style-name='List Bullet'] => ul > li:fresh",
    "p[style-name='Punktory'] => ul > li:fresh",
    "p[style-name='List Number'] => ol > li:fresh",
    "p[style-name='Numerowanie'] => ol > li:fresh",
    "r[style-name='Strong'] => strong",
    "r[style-name='Emphasis'] => em"
  ];
  const wynik=await smartCzekaj(mm.convertToHtml({arrayBuffer:buf},{
    styleMap,
    convertImage:mm.images.imgElement(async image=>{
      const src="data:"+image.contentType+";base64,"+await image.read("base64");
      if(ocrObrazy){
        try{const zadanie=kolejkaOcr.then(()=>smartRozpoznajObraz(src));kolejkaOcr=zadanie.catch(()=>{});const tekst=await zadanie;if(tekst)tekstyObrazow.push(tekst);}
        catch(e){if(e instanceof ImportAnulowany)throw e;bledyOcr.push(e.message||"Błąd OCR ilustracji");}
      }
      return {src};
    })
  }),ocrObrazy?1200000:120000);
  sprawdzAnulowanieImportu();
  let raw=String(wynik.value||"");
  if(tekstyObrazow.length)raw+="<h2>Tekst rozpoznany z ilustracji</h2>"+tekstyObrazow.map(smartHtmlZTekstu).join("");
  raw=raw.replace(/\u00AD/g,""); // usuń soft-hyphen
  // Ulepsz tabele: jeśli pierwszy wiersz zawiera pogrubione komórki, przekształć na nagłówki tabeli (th)
  raw=raw.replace(/<table(?:\s[^>]*)?>([\s\S]*?)<\/table>/gi,m=>{
    return m.replace(/<tr(?:\s[^>]*)?>([\s\S]*?)<\/tr>/i,(tr,inner)=>{
      if(!inner.includes("<th")&&/<strong>|<b>/i.test(inner)){
        const converted=inner.replace(/<td(?:\s[^>]*)?>([\s\S]*?)<\/td>/gi,(_,cell)=>"<th>"+cell.replace(/<\/?(?:strong|b)>/gi,"").trim()+"</th>");
        return "<tr>"+converted+"</tr>";
      }
      return tr;
    });
  });
  // Usuń nadmierne puste akapity
  raw=raw.replace(/(?:<p>\s*(?:<br\s*\/?>)?\s*<\/p>\s*){3,}/gi,"<p><br></p>");
  const dom=parsujBezwladnie(raw),h1=dom.querySelector("h1, h2, h3"),nazwa=(h1&&h1.textContent.trim())||smartNazwaBezRozszerzenia(file.name);
  raw=raw.replace(/<h([1-6])(?:\s[^>]*)?>/gi,(_,n)=>+n<=2?"<h2>":"<h3>")
    .replace(/<\/h([1-6])>/gi,(_,n)=>+n<=2?"</h2>":"</h3>");
  const clean=sanitize(raw);
  if(!smartMaTresc(clean))throw new Error("Dokument Word nie zawiera tekstu ani obsługiwanych ilustracji.");
  const czesci=dziel==="parts"?smartPodzielNaglowki(clean,nazwa):[{title:nazwa,html:clean}];
  return czesci.map((x,i)=>({title:x.title||nazwa,html:x.html||"<div>[Pusty dokument]</div>",source:file.name,part:i+1,kind:"docx",warning:[(wynik.messages||[]).length?"Część złożonego formatowania mogła zostać uproszczona.":"",...bledyOcr].filter(Boolean).join(" ")}));
}
async function smartCzytajObraz(file,zachowaj,ocr){
  const img=await smartCzekaj(smartObraz(file)),canvas=smartCanvas(img,2200);let tekst="",warning="";
  try{
    if(ocr)try{tekst=await smartRozpoznajObraz(canvas);}catch(e){
      if(e instanceof ImportAnulowany||!zachowaj)throw e;
      await smartZakonczOcr();warning="OCR nie zadziałał; zachowano obraz. "+(e.message||"");
    }
    const foto=zachowaj?'<img src="'+canvas.toDataURL("image/jpeg",.84)+'" class="img-center" style="width:75%">':"";
    if(!foto&&!tekst)throw new Error("Nie rozpoznano treści. Włącz OCR lub zachowanie obrazu.");
    const html=foto+(foto&&tekst?"<div><br></div>":"")+smartHtmlZTekstu(tekst);
    return [{title:smartNazwaBezRozszerzenia(file.name),html,source:file.name,kind:"image",warning:warning||(ocr&&!tekst?"Nie udało się rozpoznać tekstu.":(!ocr?"OCR był wyłączony.":""))}];
  }finally{canvas.width=1;canvas.height=1;}
}
function smartRenderPliki(){
  const box=$("smartFiles");box.innerHTML=smartPliki.map(f=>'<div class="smart-file"><span aria-hidden="true">'+(smartTyp(f)==="pdf"?"📄":smartTyp(f)==="docx"?"📝":"🖼️")+'</span><b>'+appleEsc(f.name)+'</b><small>'+ludzkiRozmiar(f.size)+'</small></div>').join("");
  $("smartAnalyze").disabled=!smartPliki.length;
}
function smartPokazZaimportowane(tag){
  query="";$("search").value="";
  filt.tag=tag.id;filt.book="all";filt.ch=null;filt.pub="all";
  if(typeof quickFilter!=="undefined")quickFilter="all";
  if(typeof persistFilt==="function")persistFilt();
  renderAll();
  if(innerWidth<=900&&typeof mobileShow==="function")mobileShow("colNotes");
}
function smartRenderPodglad(){
  $("smartSummary").innerHTML="Powstanie <b>"+smartWyniki.length+"</b> notatek. Odznacz te, których nie chcesz dodawać, i popraw tytuły oraz rozpoznaną treść w razie potrzeby.";
  $("smartPreviewList").innerHTML=smartWyniki.map((x,i)=>'<div class="smart-preview-row"><input type="checkbox" aria-label="Dodaj notatkę '+(i+1)+'" data-smart-check="'+i+'" checked><div><input type="text" aria-label="Tytuł notatki '+(i+1)+'" maxlength="180" data-smart-title="'+i+'" value="'+appleEsc(x.title)+'"><small>'+appleEsc(x.source+(x.page?" · strona "+x.page:""))+'</small>'+(x.warning?'<small class="smart-warn">⚠ '+appleEsc(x.warning)+'</small>':"")+'<details class="smart-content"><summary>Pokaż i popraw treść notatki</summary><div contenteditable="true" role="textbox" aria-multiline="true" aria-label="Treść notatki '+(i+1)+'" data-smart-body="'+i+'">'+sanitize(x.html)+'</div></details></div></div>').join("");
  $("smartSetup").hidden=true;$("smartPreview").hidden=false;openModal("modalSmartImport");
}
function otworzSmartImport(){
  if(smartPracuje){toast("Poczekaj na zakończenie lub anulowanie bieżącego importu.");return;}
  smartWybor++;smartPliki=[];smartWyniki=[];$("smartInput").value="";$("smartFiles").innerHTML="";$("smartAnalyze").disabled=true;
  $("smartSetup").hidden=false;$("smartPreview").hidden=true;openModal("modalSmartImport");
}
async function smartWybierzPliki(pliki){
  if(smartPracuje)return;
  const wybor=++smartWybor,lista=[...pliki];
  smartPliki=[];smartWyniki=[];smartRenderPliki();
  if(!lista.length)return;
  try{
    if(lista.length>SMART_MAX_PLIKOW)throw new Error("Jednorazowo wybierz najwyżej "+SMART_MAX_PLIKOW+" plików.");
    const limit=importNaUrzadzeniuMobilnym()?SMART_MAX_PLIK_MOBILE:SMART_MAX_PLIK_DESKTOP;
    for(const f of lista){
      if(!f.size||f.size>limit)throw new Error(f.name+": plik pusty lub większy niż "+ludzkiRozmiar(limit)+".");
      try{await smartSprawdzTyp(f);}catch(err){throw new Error(f.name+": "+err.message);}
      if(wybor!==smartWybor)return;
    }
    smartPliki=lista;smartRenderPliki();
  }catch(err){if(wybor!==smartWybor)return;showInfo("Nie odczytano pliku",appleEsc(err.message));}
}
for(const id of ["smartInput","smartPhotoInput"])$(id).addEventListener("change",e=>{
  const pliki=[...(e.target.files||[])];e.target.value="";
  if(pliki.length)smartWybierzPliki(pliki);
});
$("smartPhotoChoose").onclick=()=>{if(!smartPracuje)$("smartPhotoInput").click();};
$("smartPasteImage").onclick=async()=>{
  if(smartPracuje)return;
  if(!navigator.clipboard||!navigator.clipboard.read){showInfo("Wybierz zapisany zrzut","Ta przeglądarka nie udostępnia obrazów ze schowka. Użyj przycisku <b>Zdjęcie / zrzut ekranu</b>.");return;}
  try{
    const items=await navigator.clipboard.read(),pliki=[];
    for(const item of items){
      const typ=item.types.find(t=>/^image\/(png|jpeg|webp)$/.test(t));
      if(typ){const blob=await item.getType(typ);pliki.push(new File([blob],"Zrzut ekranu "+(pliki.length+1)+"."+(typ==="image/jpeg"?"jpg":typ.split("/")[1]),{type:typ}));}
    }
    if(!pliki.length)throw new Error("W schowku nie ma obrazu PNG, JPEG ani WEBP.");
    await smartWybierzPliki(pliki);
  }catch(err){showInfo("Nie wklejono zrzutu",appleEsc(err.name==="NotAllowedError"?"Brak dostępu do schowka. Wybierz zapisany zrzut przyciskiem Zdjęcie / zrzut ekranu.":err.message));}
};
$("smartAnalyze").onclick=async()=>{
  if(!smartPliki.length||smartPracuje)return;smartPracuje=true;$("smartAnalyze").disabled=true;
  const dziel=$("smartSplit").value,ocr=$("smartOcr").checked,zachowaj=$("smartImages").checked,wymusOcr=$("smartOcrAll").checked;
  closeModal("modalSmartImport");pokazPostepImportu("Inteligentny import");smartWyniki=[];const bledy=[];
  smartAbortController=new AbortController();
  _anulujImportDodatkowo=()=>{smartAbortController.abort();smartZakonczOcr();};
  try{
    for(let i=0;i<smartPliki.length;i++){
      const f=smartPliki[i],typ=smartTyp(f),baza=12+Math.round(i/smartPliki.length*70);sprawdzAnulowanieImportu();
      ustawPostepImportu(baza,"Odczytuję „"+f.name+"” ("+(i+1)+" z "+smartPliki.length+")…");
      try{
        const x=typ==="pdf"?await smartCzytajPdf(f,dziel,ocr,baza,zachowaj,wymusOcr):typ==="docx"?await smartCzytajDocx(f,dziel,ocr&&wymusOcr):await smartCzytajObraz(f,zachowaj,ocr);
        sprawdzAnulowanieImportu();
        smartWyniki.push(...x);
      }catch(err){if(err instanceof ImportAnulowany)throw err;bledy.push(f.name+": "+(err&&err.message||"błąd odczytu"));}
      await oddechImportu();
    }
    await smartZakonczOcr();sprawdzAnulowanieImportu();
    if(!smartWyniki.length)throw new Error(bledy.join(" ")||"Nie znaleziono treści do zaimportowania.");
    if(bledy.length)smartWyniki[0].warning=(smartWyniki[0].warning?smartWyniki[0].warning+" ":"")+"Pominięte pliki: "+bledy.join("; ");
    ustawPostepImportu(100,"Podgląd jest gotowy");await oddechImportu();schowajPostepImportu();smartRenderPodglad();
  }catch(err){const anulowany=err instanceof ImportAnulowany||(_stanImportu&&_stanImportu.anulowany);await smartZakonczOcr();if(_stanImportu)schowajPostepImportu();if(!anulowany)await showInfo("Nie odczytano dokumentów",appleEsc(err&&err.message||"Nieznany błąd")+"<br><br><b>Żadna notatka nie została zapisana.</b>");openModal("modalSmartImport");}
  finally{smartAbortController=null;smartPracuje=false;$("smartAnalyze").disabled=!smartPliki.length;}
};
$("smartBack").onclick=()=>{$("smartPreview").hidden=true;$("smartSetup").hidden=false;};
$("smartSave").onclick=async()=>{
  if(smartPracuje)return;
  const wybrane=[];
  $("smartPreviewList").querySelectorAll("[data-smart-check]").forEach(ch=>{if(!ch.checked)return;const i=+ch.dataset.smartCheck,x=Object.assign({},smartWyniki[i]);const inp=$("smartPreviewList").querySelector('[data-smart-title="'+i+'"]');x.title=(inp&&inp.value.trim())||x.title;const body=$("smartPreviewList").querySelector('[data-smart-body="'+i+'"]');if(body)x.html=sanitize(body.innerHTML);wybrane.push(x);});
  if(!wybrane.length){toast("Zaznacz co najmniej jedną notatkę");return;}
  smartPracuje=true;$("smartSave").disabled=true;closeModal("modalSmartImport");pokazPostepImportu("Zapisywanie dokumentów");
  let zapisano=false;
  try{
    if(!idb){pokazBrakPamieci();throw bladBrakuPamieci();}
    const tagiNowe=tags.map(t=>Object.assign({},t)),nazwaTagu=$("smartTag").value.trim()||"Importowane dokumenty";
    let tag=tagiNowe.find(t=>norm(t.name)===norm(nazwaTagu));if(!tag){tag={id:nastepnyNumer(tagiNowe),name:nazwaTagu,nw:true};tagiNowe.push(tag);}
    const nowe=[],znane=notes.slice();let duplikaty=0,suma=0;
    for(let i=0;i<wybrane.length;i++){
      sprawdzAnulowanieImportu();const x=wybrane[i],clean=sanitize(x.html),now=new Date().toISOString();
      if(!smartMaTresc(clean))throw new Error("Notatka „"+(x.title||"Dokument")+"” jest pusta. Uzupełnij jej treść lub odznacz ją w podglądzie.");
      const n={g:crypto.randomUUID().toUpperCase(),t:String(x.title||"Dokument").slice(0,180),h:clean,c:htmlToPlain(clean),b:0,ch:0,v:0,pub:"",ks:"",doc:0,itn:0,col:0,cr:now,mo:now,tg:[tag.id],nw:true,tgd:true,importSrc:x.source,importKind:x.kind};
      if(x.page)n.importPage=x.page;if(x.part)n.importPart=x.part;
      if(znane.some(a=>smartTaSamaNotatka(a,n))){duplikaty++;continue;}nowe.push(n);znane.push(n);suma+=clean.length*2;
    }
    if(!nowe.length){schowajPostepImportu();showInfo("Nie dodano duplikatów","Wybrane dokumenty są już zapisane w JW Study.");return;}
    await sprawdzMiejsceDlaImportu(smartPliki.reduce((a,f)=>a+f.size,0),suma);rozpocznijZapisImportu();ustawPostepImportu(70,"Zapisuję "+nowe.length+" notatek w jednej transakcji…");
    await idbZapiszImportZewnetrzny(nowe,tagiNowe,notes.length+nowe.length,tagiNowe.length);
    zapisano=true;
    notes.push(...nowe);tags=tagiNowe;bumpTagsVer();bumpDirty();if(typeof workerOznaczIndeksDoOdbudowy==="function")workerOznaczIndeksDoOdbudowy();
    ustawPostepImportu(100,"Gotowe");renderAll();await oddechImportu();schowajPostepImportu();
    smartPokazZaimportowane(tag);
    showInfo("Dokumenty zaimportowane","Dodano <b>"+nowe.length+"</b> notatek do etykiety <b>"+appleEsc(tag.name)+"</b>."+(duplikaty?"<br>Pominięto duplikaty: "+duplikaty+".":"")+"<br><br>Rozpoznane odsyłacze biblijne staną się aktywne podczas wyświetlania notatki.");
  }catch(err){
    if(_stanImportu)schowajPostepImportu();
    if(zapisano){await showInfo("Dokumenty zapisane","Zapis do bazy zakończył się poprawnie, ale nie udało się odświeżyć widoku. Otwórz aplikację ponownie, aby zobaczyć notatki.");}
    else{
      if(!(err instanceof ImportAnulowany))await showInfo("Nie zapisano dokumentów",appleEsc(err&&err.message||"Nieznany błąd")+"<br><br><b>Dotychczasowe dane pozostały bez zmian.</b> Podgląd pozostaje dostępny po zamknięciu tego komunikatu.");
      openModal("modalSmartImport");
    }
  }
  finally{smartPracuje=false;$("smartSave").disabled=false;}
};

async function handleImportFile(e){
  const file=e.target.files[0]; e.target.value="";
  if(!file) return;
  const limity=limityImportu();
  try{
    if(file.size > limity.archiwum)
      throw new Error("Plik ma "+ludzkiRozmiar(file.size)+", a dopuszczalne jest do "+
                      ludzkiRozmiar(limity.archiwum)+". "+
                      (limity.mobilne
                        ? "Na iPhonie i iPadzie większa kopia może zamknąć aplikację z braku pamięci. Otwórz ją na komputerze."
                        : "To nie wygląda na bezpieczną kopię z JW Library."));
    if(file.size === 0) throw new Error("Plik jest pusty.");
  }catch(err){ showInfo("Nie wczytano kopii", esc(err.message)); return; }

  pokazPostepImportu("Import z JW Library");
  let db = null;
  let zapisano=false;
  try{
    ustawPostepImportu(4,"Wczytuję bezpieczne biblioteki…");
    await getLibs();
    sprawdzAnulowanieImportu();
    ustawPostepImportu(12,"Odczytuję archiwum…");
    const buf=await file.arrayBuffer();
    sprawdzAnulowanieImportu();

    let zip;
    try{ zip = await JSZip.loadAsync(buf); }
    catch(err){ throw new Error("Pliku nie da się otworzyć jako archiwum — jest uszkodzony albo to nie jest kopia z JW Library."); }
    sprawdzAnulowanieImportu();
    ustawPostepImportu(25,"Sprawdzam zawartość kopii…");

    const wpisy = Object.keys(zip.files);
    if(wpisy.length > MAX_WPISOW_ZIP)
      throw new Error("Archiwum zawiera "+wpisy.length+" plików. Kopia z JW Library ma ich kilkanaście — to nie jest ten rodzaj pliku.");

    const dbFile=zip.file("userData.db");
    if(!dbFile) throw new Error("W archiwum nie ma pliku userData.db — to nie jest kopia z JW Library.");

    /* Rozmiar po rozpakowaniu znamy z nagłówka archiwum — sprawdzamy go, ZANIM
       zaczniemy rozpakowywać, więc bomba zip nie zdąży zająć pamięci. */
    const zapowiadany = dbFile._data && dbFile._data.uncompressedSize;
    if(zapowiadany && zapowiadany > limity.baza)
      throw new Error("Baza w archiwum ma "+ludzkiRozmiar(zapowiadany)+" po rozpakowaniu, "+
                      "a dopuszczalne jest do "+ludzkiRozmiar(limity.baza)+
                      (limity.mobilne ? " na tym urządzeniu mobilnym." : "."));

    let dbBytes;
    try{
      dbBytes = await dbFile.async("uint8array", meta=>{
        ustawPostepImportu(28+(meta.percent||0)*.27,"Rozpakowuję bazę JW Library…");
        sprawdzAnulowanieImportu();
      });
    }
    catch(err){
      if(err && err.name==="ImportAnulowany") throw err;
      throw new Error("Nie udało się rozpakować bazy z archiwum — plik jest uszkodzony.");
    }

    sprawdzAnulowanieImportu();
    if(dbBytes.length > limity.baza)
      throw new Error("Rozpakowana baza ma "+ludzkiRozmiar(dbBytes.length)+", a dopuszczalne jest do "+ludzkiRozmiar(limity.baza)+".");
    if(dbBytes.length < 100) throw new Error("Baza w archiwum jest pusta lub uszkodzona.");
    /* Każdy plik SQLite zaczyna się od tego napisu. Sprawdzenie kosztuje nic,
       a oszczędza wywrotki wewnątrz sql.js na przypadkowym pliku. */
    const naglowek = String.fromCharCode.apply(null, dbBytes.subarray(0,15));
    if(naglowek !== "SQLite format 3")
      throw new Error("Plik userData.db nie jest bazą SQLite — archiwum jest uszkodzone.");

    try{ db = new SQL.Database(dbBytes); }
    catch(err){ throw new Error("Bazy z archiwum nie da się otworzyć — jest uszkodzona."); }

    ustawPostepImportu(58,"Porównuję notatki i etykiety…");
    await oddechImportu();
    const noweNotes=notes.map(n=>Object.assign({},n,{tg:Array.isArray(n.tg)?n.tg.slice():n.tg}));
    const noweTags=tags.map(t=>Object.assign({},t));
    let res;
    try{ res = importFromDb(db,{notes:noweNotes,tags:noweTags}); }
    catch(err){ throw new Error("Baza otworzyła się, ale nie ma w niej spodziewanych tabel notatek. "+
                                "To może być kopia z innej wersji JW Library."); }
    sprawdzAnulowanieImportu();
    ustawPostepImportu(70,"Sprawdzam wolne miejsce…");
    await sprawdzMiejsceDlaImportu(buf.byteLength,dbBytes.length);
    sprawdzAnulowanieImportu();

    const dataKopii=new Date().toISOString();
    rozpocznijZapisImportu();
    ustawPostepImportu(78,"Zapisuję wszystko jako jedną bezpieczną operację…");
    await idbZapiszImport(res.changed,noweTags,buf,file.name,dataKopii,noweNotes.length,
      czesc=>ustawPostepImportu(78+czesc*12,"Zapisuję dane porcjami…"));
    zapisano=true;
    ustawPostepImportu(91,"Kontroluję zapis w pamięci urządzenia…");
    const kontrola=await sprawdzImport(noweNotes.length,noweTags.length,file.name,dataKopii);
    if(!kontrola.zgadza)
      throw new Error("Import został zapisany, ale kontrolny odczyt nie potwierdził kompletu danych. Zamknij i otwórz aplikację przed dalszą pracą.");

    notes=noweNotes; tags=noweTags;
    if(res.bibleKs){ bibleKs=res.bibleKs; try{localStorage.setItem(KP+"BibleKs",bibleKs);}catch(e){} }
    if(typeof bumpTagsVer==="function") bumpTagsVer();
    ustawPostepImportu(100,"Import zapisany i sprawdzony");
    renderAll();
    schowajPostepImportu();
    /* Do tablicy trafiło naraz dużo notatek — pamięć podręczna szukania
       buduje się od nowa w bezczynności, a nie przy pierwszym klawiszu. */
    setTimeout(()=>{
      if(!(typeof uruchomIndeksWorkerSzukania==="function" && uruchomIndeksWorkerSzukania()) && typeof rozgrzejCacheSzukania==="function") rozgrzejCacheSzukania();
    },300);
    /* NAJPIERW RÓŻNICE, POTEM PODSUMOWANIE.
       Odwrotna kolejność kazałaby zamknąć okno z liczbami, żeby dopiero zobaczyć,
       że coś czeka na decyzję — a podsumowanie bez rozstrzygniętych różnic i tak
       podawałoby liczby nieostateczne. */
    let zastapione = 0;
    if(res.roznice && res.roznice.length && typeof pokazRoznice==="function"){
      zastapione = await pokazRoznice(res.roznice);
    }
    showInfo("Import zakończony", `Kopia z JW Library została <b>dołączona, zapisana i sprawdzona</b> (bez kasowania Twoich danych).<br><br>`+
      `• Nowych notatek: <b>${res.added}</b><br>`+
      `• Zaktualizowanych: <b>${res.updated + zastapione}</b><br>`+
      (res.roznice && res.roznice.length
        ? `• Rozjechanych, pokazanych do wyboru: <b>${res.roznice.length}</b>`+
          (zastapione ? ` — zastąpiono <b>${zastapione}</b>` : ` — zostawiono wszystkie swoje`) + `<br>`
        : "")+
      `• Pominięto (bez zmian): ${res.skipped}`+
      (res.wlasne ? `<br>• Nietknięte miejsca ustawione ręcznie: <b>${res.wlasne}</b>` : "")+
      (res.polozenia ? `<br><br>Poprawiono położenie w publikacji u <b>${res.polozenia}</b> notatek — `+
                       `to naprawia sortowanie „Kolejność w publikacji”.` : ""));
  }catch(err){
    console.warn("Import z JW Library nie powiódł się", err);
    schowajPostepImportu();
    const anulowany=err && err.name==="ImportAnulowany";
    showInfo(anulowany ? "Import anulowany" : "Nie wczytano kopii",
      esc(err && err.message ? err.message : String(err))+
      (zapisano
        ? "<br><br><b>Nie pokazuję fałszywego komunikatu sukcesu.</b> Zapis atomowy się zakończył, ale jego kontrola nie dała pewnego wyniku. Zamknij i ponownie otwórz aplikację."
        : "<br><br><b>Twoje notatki pozostały nietknięte</b> — import zmienia dane dopiero po pomyślnym odczytaniu i zapisaniu całej kopii."));
  }finally{
    if(db){ try{ db.close(); }catch(e){} }   // pamięć bazy zwalniamy także po błędzie
  }
}
/* ==========================================================================
   CZY TO NAPRAWDĘ RÓŻNICA

   Porównujemy sam TEKST, nie zapis. Notatka wyeksportowana stąd i wczytana
   z powrotem ma inne odstępy i łamania wierszy — JW Library przechowuje ją
   jako czysty tekst — więc porównanie znak po znaku pokazywałoby różnicę przy
   każdym wczytaniu tej samej notatki. Pytanie o coś, co się nie zmieniło, jest
   gorsze niż brak pytania: uczy klikać „dalej" bez patrzenia.
   ========================================================================== */
function tekstDoPorownania(x){
  return String(x||"").replace(/\s+/g," ").trim();
}
function toSamaTresc(moja, zBiblioteki){
  const a = tekstDoPorownania(moja.c || (moja.h ? htmlToPlain(moja.h) : ""));
  const b = tekstDoPorownania(zBiblioteki.c);
  return a === b && tekstDoPorownania(moja.t) === tekstDoPorownania(zBiblioteki.t);
}
/** Czy notatka ma coś, czego JW Library nie przechowuje i czego nie odzyska. */
function maFormatowanie(n){
  return !!(n.h && /<(b|i|u|s|mark|img|ul|ol|li|h2|h3|blockquote|font|span)[ >]/i.test(n.h));
}
function opiszRoznice(moja, zBiblioteki, powod){
  return {
    g: moja.g,
    powod,
    zeZdjeciem: !!(moja.h && /<img/i.test(moja.h)),
    zFormatowaniem: maFormatowanie(moja),
    moja:       {t: moja.t||"", c: moja.c || (moja.h?htmlToPlain(moja.h):""), mo: moja.mo||""},
    biblioteka: {t: zBiblioteki.t||"", c: zBiblioteki.c||"", mo: zBiblioteki.mo||""}
  };
}
function importFromDb(db, opcje){
  opcje=opcje||{};
  const docNotes=opcje.notes||notes, docTags=opcje.tags||tags;
  const tagRows=db.exec("SELECT TagId, Name FROM Tag WHERE Type=1");
  const tagIdMap={};
  if(tagRows.length){
    tagRows[0].values.forEach(([tid,name])=>{
      name=(name||"").trim();
      if(deletedTagNames.includes(name)){ return; }
      let t=docTags.find(x=>x.name===name || x.orig===name);
      if(!t){ t={id:Math.max(0,...docTags.map(x=>x.id),tid)+1,name,nw:true}; docTags.push(t); }
      tagIdMap[tid]=t.id;
    });
    docTags.sort(cmpTags);
  }
  const ntags={};
  const tmRows=db.exec("SELECT NoteId, TagId FROM TagMap WHERE NoteId IS NOT NULL");
  if(tmRows.length) tmRows[0].values.forEach(([nid,tid])=>{ if(tagIdMap[tid]!==undefined)(ntags[nid]=ntags[nid]||[]).push(tagIdMap[tid]); });
  const q=`SELECT n.NoteId, n.Guid, n.Title, n.Content, n.Created, n.LastModified, n.BlockType, n.BlockIdentifier,
    l.BookNumber, l.ChapterNumber, l.Title, l.KeySymbol, l.DocumentId, l.IssueTagNumber, u.ColorIndex
    FROM Note n LEFT JOIN Location l ON n.LocationId=l.LocationId LEFT JOIN UserMark u ON n.UserMarkId=u.UserMarkId`;
  const rows=db.exec(q);
  let added=0,updated=0,skipped=0,polozenia=0,wlasne=0;
  const roznice=[];
  const byG={}; docNotes.forEach(n=>byG[n.g]=n);
  const changed=[];
  if(rows.length) rows[0].values.forEach(r=>{
    const [nid,g,title,content,created,mo,btype,bid,book,ch,locTitle,keySym,docId,itn,col]=r;
    const inc={ g, t:(title||"").trim(), c:content||"",
      b:book||0, ch:ch||null, v:(book&&btype===2)?bid:null,
      pub:!book?(locTitle||keySym||""):"", ks:keySym||"", doc:docId||0, itn:itn||0,
      // numer akapitu w publikacji — potrzebny do sortowania „po kolejności w publikacji"
      par:(!book && bid) ? bid : 0,
      col:col||0, cr:created, mo:mo, tg:(ntags[nid]||[]).sort() };
    const ex=byG[g];
    if(!ex){
      if(deletedGuids.includes(g)){ skipped++; }
      else { docNotes.push(inc); changed.push(inc); added++; }
    }
    else if(ex.del){ skipped++; }
    else {
      /* POŁOŻENIE ODŚWIEŻAMY ZAWSZE.
         To nie jest treść użytkownika, tylko fakt z JW Library: w której
         publikacji, w którym wydaniu, artykule i akapicie leży notatka.
         Wcześniej notatka raz zmieniona w aplikacji (ex.ed) była pomijana
         w całości — razem z położeniem. Kto poprawił u siebie choćby literówkę,
         zostawał ze starymi albo pustymi numerami i sortowanie „jak
         w publikacji" ustawiało mu takie notatki byle gdzie. Nadpisanie tych
         pól nie może niczego zgubić, bo użytkownik ich nie tworzy. */
      const polozenie = ["b","ch","v","pub","ks","doc","itn","par"];
      let ruszone = false;
      /* Jedyny wyjątek: miejsce wskazane ręcznie (pw) albo werset przypisany
         przez użytkownika. To JEST jego decyzja, nie fakt z biblioteki, więc
         import jej nie unieważnia — inaczej przypisanie znikałoby przy
         najbliższym wczytaniu kopii i wracalibyśmy do punktu wyjścia. */
      if(!ex.pw) polozenie.forEach(k=>{ if(ex[k]!==inc[k]){ ex[k]=inc[k]; ruszone=true; } });

      if(ex.pw) wlasne++;
      if(ruszone) polozenia++;

      /* ═══ ROZSTRZYGANIE RÓŻNIC ═══

         Dawniej działo się to po cichu i w dwie strony gubiło pracę:

         • notatkę zmienioną TUTAJ import pomijał w całości — wersja z JW
           Library znikała bez słowa, wliczona do „pominięto";
         • notatkę zmienioną TYLKO w JW Library nadpisywał i przy okazji
           kasował `h`, czyli CAŁE FORMATOWANIE I ZDJĘCIA. JW Library trzyma
           notatki jako czysty tekst, więc nie miał ich skąd odtworzyć.

         Obie decyzje bywają słuszne — ale nie da się ich podjąć za kogoś.
         Zbieramy je więc i pokazujemy: oba teksty obok siebie, wybór przy
         każdej notatce. Reszta wchodzi bez pytania, jak dotąd. */
      const tenSamTekst = toSamaTresc(ex, inc);
      const straceFormatowanie = maFormatowanie(ex);

      if(tenSamTekst){
        /* Treść się zgadza — nie ma o czym rozstrzygać. Zapisujemy tylko
           odświeżone położenie, jeśli się zmieniło. */
        if(ruszone) changed.push(ex);
        skipped++;
      } else if(ex.ed || ex.tgd){
        roznice.push(opiszRoznice(ex, inc, "zmienione w obu miejscach"));
        if(ruszone) changed.push(ex);
      } else if((inc.mo||"") > (ex.mo||"")){
        if(straceFormatowanie){
          roznice.push(opiszRoznice(ex, inc, "wersja z JW Library jest nowsza, ale bez formatowania"));
          if(ruszone) changed.push(ex);
        } else {
          const keepCol=ex.col; Object.assign(ex,inc); ex.h=null; if(!inc.col)ex.col=keepCol;
          changed.push(ex); updated++;
        }
      } else { if(ruszone) changed.push(ex); skipped++; }
    }
  });
  // wykryj symbol Biblii używany na tym urządzeniu (nwt / nwtsty / inne), do budowania linków do wersetów
  let wykrytyBibleKs="";
  try{
    const bk=db.exec("SELECT KeySymbol, COUNT(*) c FROM Location WHERE BookNumber IS NOT NULL AND KeySymbol IS NOT NULL GROUP BY KeySymbol ORDER BY c DESC LIMIT 1");
    if(bk.length && bk[0].values[0][0]) wykrytyBibleKs=bk[0].values[0][0];
  }catch(e){}
  return {added,updated,skipped,polozenia,wlasne,roznice,changed,bibleKs:wykrytyBibleKs};
}
/* ================= EKSPORT .JWLIBRARY ================= */
async function startExport(){
  let has=false, bkDate=null, bkName="";
  if(idb){
    has=!!(await idbGet("files","lastBackup"));
    try{ bkDate = await idbGet("meta","lastBackupDate"); bkName = (await idbGet("meta","lastBackupName"))||""; }catch(e){}
  }
  if(!has){
    $("expInfo").innerHTML =
      `Aby wyeksportować do JW Library, najpierw zaimportuj swoją kopię z JW Library (<b>⚙️ Plik → Importuj backup</b>).<br><br>`+
      `Aplikacja zachowa ją jako podstawę i będzie nanosić na nią Twoje zmiany — dzięki temu nie stracisz podkreśleń, playlist ani innych danych.`;
    $("expGo").style.display="none";
    openModal("modalExport"); return;
  }
  const newCnt = notes.filter(n=>!n.del).length;
  let ageTxt="", stale=false;
  if(bkDate){
    const days=Math.floor((Date.now()-Date.parse(bkDate))/86400000);
    stale = days>=14;
    const d=new Date(bkDate);
    const nice=d.toLocaleDateString("pl",{day:"numeric",month:"long",year:"numeric"});
    ageTxt = days===0 ? `dzisiaj (${nice})` : days===1 ? `wczoraj (${nice})` : `${days} dni temu (${nice})`;
  }
  $("expInfo").innerHTML =
    `<div class="exp-steps">
       <div class="exp-step"><span class="exp-n">1</span><div>Powstanie <b>nowy plik .jwlibrary</b>: Twoja zaimportowana kopia + <b>${newCnt}</b> notatek z tej aplikacji.</div></div>
       <div class="exp-step"><span class="exp-n">2</span><div>Przenieś plik na urządzenie z JW Library.</div></div>
       <div class="exp-step"><span class="exp-n">3</span><div>W JW Library: <b>Ustawienia → Kopia zapasowa → Przywróć</b>.</div></div>
     </div>
     ${bkDate?`<div class="exp-base ${stale?"warn":""}">Podstawą jest kopia zaimportowana <b>${ageTxt}</b>${bkName?`<br><span class="exp-file">${esc(bkName)}</span>`:""}</div>`:""}
     <div class="exp-warn">
       <b>⚠️ Ważne:</b> przywrócenie w JW Library <b>zastępuje wszystko</b> na tamtym urządzeniu.
       Jeśli po ${bkDate?"tej dacie":"zaimportowaniu kopii"} dodałeś coś <b>w samym JW Library</b> (podkreślenia, notatki, zakładki) — to przepadnie.
       <br><br>Najbezpieczniej: zrób <b>świeżą kopię w JW Library</b>, zaimportuj ją tutaj, a dopiero potem eksportuj.
     </div>`;
  $("expGo").style.display="";
  openModal("modalExport");
}
$("expGo").onclick = async ()=>{
  closeModal("modalExport");
  toast("Tworzenie pliku .jwlibrary…");
  try{
    await getLibs();
    const buf=await idbGet("files","lastBackup");
    const zip=await JSZip.loadAsync(buf);
    const dbBytes=await zip.file("userData.db").async("uint8array");
    const db=new SQL.Database(dbBytes);
    const expStat = applyChangesToDb(db);
    const outDb=db.export(); db.close();
    zip.file("userData.db",outDb);
    const hashBuf=await crypto.subtle.digest("SHA-256",outDb);
    const hash=[...new Uint8Array(hashBuf)].map(b=>b.toString(16).padStart(2,"0")).join("");
    const mFile = zip.file("manifest.json");
  if(!mFile) throw new Error("Plik .jwlibrary jest niekompletny — brak manifest.json");
  let manifest;
  try{ manifest = JSON.parse(await mFile.async("string")); }
  catch(e){ throw new Error("Plik .jwlibrary ma uszkodzony manifest.json"); }
  if(!manifest || !manifest.userDataBackup) throw new Error("Plik .jwlibrary ma nieoczekiwaną budowę manifestu");
    const now=new Date();
    const iso=now.toISOString().substring(0,19)+"+00:00";
    const dateStr=now.toISOString().substring(0,10);
    manifest.name=`UserdataBackup_${dateStr}_MojeNotatki.jwlibrary`;
    manifest.creationDate=iso;
    manifest.userDataBackup.hash=hash;
    manifest.userDataBackup.lastModifiedDate=iso;
    manifest.userDataBackup.deviceName="MojeNotatki";
    zip.file("manifest.json",JSON.stringify(manifest));
    const zblob=await zip.generateAsync({type:"blob",compression:"DEFLATE"});
    const blob=new Blob([zblob],{type:"application/octet-stream"});
    // NAJPIERW podsumowanie (użytkownik je zamyka), DOPIERO POTEM wybór zapisu —
    // inaczej okno informacyjne zasłaniałoby listę „Zapisz / Udostępnij".
    await showInfo("Plik .jwlibrary gotowy",
      `W pliku znalazło się:<br><br>`+
      `• Notatek dopisanych: <b>${expStat.inserted}</b><br>`+
      `• Notatek zaktualizowanych: <b>${expStat.updated}</b><br>`+
      (expStat.deleted?`• Usuniętych: <b>${expStat.deleted}</b><br>`:"")+
      `<br>Po zamknięciu tego okna wybierz, gdzie zapisać plik.`);
    setTimeout(()=>chooseSaveOrShare(blob, manifest.name, "Kopia JW Library"), 60);
  }catch(err){ console.error(err); toast("Błąd eksportu: "+err.message); }
};
/**
 * Nanosi notatki i etykiety z aplikacji na bazę SQLite z pliku .jwlibrary.
 * Notatki nieznane bazie są wstawiane, istniejące aktualizowane, usunięte kasowane.
 * Daty przechodzą przez jwlDate — JW Library wymaga formatu RRRR-MM-DDTGG:MM:SS+00:00.
 * @param {*} db  baza otwarta przez sql.js
 * @returns {Object} pola: inserted, updated, deleted
 */
function applyChangesToDb(db){
  const one=sql=>{const r=db.exec(sql);return r.length?r[0].values[0][0]:null;};
  let maxNoteId=one("SELECT MAX(NoteId) FROM Note")||0;
  let maxTagId=one("SELECT MAX(TagId) FROM Tag")||0;
  let maxTagMapId=one("SELECT MAX(TagMapId) FROM TagMap")||0;
  const nowIso=new Date().toISOString().substring(0,19)+"+00:00";
  const gid={};
  let insertedCount=0, updatedCount=0, deletedCount=0;
  /* JW Library wymaga pełnego znacznika czasu „RRRR-MM-DDTGG:MM:SS+00:00".
     Nasze notatki bywają zapisane jako sama data albo z milisekundami/Z —
     bez ujednolicenia JWL potrafi pominąć taki wpis. */
  const jwlDate = v => {
    if(!v) return nowIso;
    const d = new Date(v);
    if(!isNaN(d)) return d.toISOString().substring(0,19)+"+00:00";
    const s = String(v);
    if(/^\d{4}-\d{2}-\d{2}$/.test(s)) return s+"T00:00:00+00:00";
    return nowIso;
  };
  const gmark={};
  const r1=db.exec("SELECT NoteId, Guid, UserMarkId FROM Note");
  if(r1.length) r1[0].values.forEach(([id,g,um])=>{ gid[g]=id; gmark[id]=um; });
  const tname={};
  const r2=db.exec("SELECT TagId, Name FROM Tag WHERE Type=1");
  if(r2.length) r2[0].values.forEach(([id,nm])=>tname[(nm||"").trim()]=id);
  const tpos={};
  const r3=db.exec("SELECT TagId, MAX(Position) FROM TagMap GROUP BY TagId");
  if(r3.length) r3[0].values.forEach(([id,p])=>tpos[id]=p);
  const nextPos=tid=>{tpos[tid]=(tpos[tid]===undefined?-1:tpos[tid])+1;return tpos[tid];};
  // powiązanie notatki z wersetem Biblii (Location), żeby JW Library przypięło ją do wersetu
  let maxLocId = one("SELECT MAX(LocationId) FROM Location")||0;
  const locCache={};
  function bibleLocation(book,chapter){
    const kk=book+"_"+chapter;
    if(locCache[kk]!==undefined) return locCache[kk];
    let meps=0, key="nwtsty";
    try{
      const mr=db.exec("SELECT MepsLanguage, KeySymbol FROM Location WHERE KeySymbol IN ('nwtsty','nwt') AND BookNumber IS NOT NULL LIMIT 1");
      if(mr.length){ meps=mr[0].values[0][0]; key=mr[0].values[0][1]||"nwtsty"; }
    }catch(e){}
    try{
      const ex=db.exec(`SELECT LocationId FROM Location WHERE KeySymbol='${key}' AND BookNumber=${book} AND ChapterNumber=${chapter} AND DocumentId IS NULL AND (IssueTagNumber=0 OR IssueTagNumber IS NULL) LIMIT 1`);
      if(ex.length){ locCache[kk]=ex[0].values[0][0]; return locCache[kk]; }
    }catch(e){}
    maxLocId++;
    db.run("INSERT INTO Location (LocationId, BookNumber, ChapterNumber, KeySymbol, MepsLanguage, Type, IssueTagNumber) VALUES (?,?,?,?,?,0,0)",[maxLocId,book,chapter,key,meps]);
    locCache[kk]=maxLocId; return maxLocId;
  }
  /**
   * Miejsce notatki z PUBLIKACJI (nie z Biblii).
   *
   * Wcześniej takie notatki szły do JW Library z pustym LocationId — a notatka
   * bez miejsca nie ma się gdzie pokazać: nie wisi przy żadnym akapicie i nie
   * widać jej w publikacji. Wychodziło to dopiero po przywróceniu kopii na
   * urządzeniu, czyli wtedy, gdy nic już nie dało się poprawić.
   *
   * Miejsce w publikacji opisują: symbol (np. „w"), numer wydania i numer
   * dokumentu. Szukamy istniejącego wiersza po tej trójce, a gdy go nie ma —
   * dopisujemy nowy, w tej samej postaci, w jakiej robi to JW Library.
   */
  function pubLocation(n){
    const key = (n.ks||"").trim();
    if(!key) return null;
    const itn = Number(n.itn)||0;
    const doc = Number(n.doc)||0;
    const kk = "p_"+key+"_"+itn+"_"+doc;
    if(locCache[kk]!==undefined) return locCache[kk];
    let meps = 0;
    try{
      const mr=db.exec("SELECT MepsLanguage FROM Location WHERE MepsLanguage IS NOT NULL LIMIT 1");
      if(mr.length) meps = mr[0].values[0][0];
    }catch(e){}
    try{
      const st = db.prepare(
        "SELECT LocationId FROM Location WHERE KeySymbol=? AND IFNULL(IssueTagNumber,0)=? "+
        "AND IFNULL(DocumentId,0)=? AND BookNumber IS NULL LIMIT 1");
      st.bind([key, itn, doc]);
      if(st.step()){ const id = st.get()[0]; st.free(); locCache[kk]=id; return id; }
      st.free();
    }catch(e){}
    maxLocId++;
    db.run("INSERT INTO Location (LocationId, KeySymbol, IssueTagNumber, DocumentId, MepsLanguage, Type) "+
           "VALUES (?,?,?,?,?,0)", [maxLocId, key, itn, doc||null, meps]);
    locCache[kk]=maxLocId; return maxLocId;
  }
  /* Położenie notatki w bazie JW Library na podstawie pól aplikacji:
     werset (BlockType=2), rozdział (BlockType=1), akapit publikacji
     (BlockType=1) albo brak miejsca (luźna notatka). Używane tak samo
     przy wstawianiu nowej notatki, jak przy aktualizacji istniejącej —
     wcześniej aktualizacja położenia nie ruszała, więc werset przypisany
     notatce pochodzącej z JW Library nie przenosił jej pod ten werset. */
  function polozenieNotatki(n){
    let locId=null, blockType=0, blockId=null;
    try{
      if(n.b && n.ch){
        locId = bibleLocation(n.b, n.ch);
        if(locId!=null){
          if(n.v){ blockType=2; blockId=n.v; }
          else { blockType=1; blockId=n.ch; }
        }
      } else if(n.ks){
        locId = pubLocation(n);
        if(locId!=null && n.par){ blockType=1; blockId=Number(n.par)||null; }
      }
    }catch(e){ locId=null; blockType=0; blockId=null; }
    return {locId, blockType, blockId};
  }
  // zakładki usunięte w aplikacji — usuń też z eksportowanej bazy
  deletedTagNames.forEach(nm=>{
    const did = tname[nm];
    if(did!==undefined){
      db.run("DELETE FROM TagMap WHERE TagId=?",[did]);
      db.run("DELETE FROM Tag WHERE TagId=?",[did]);
      delete tname[nm];
    }
  });
  const appTagToDb={};
  tags.forEach(t=>{
    // szukaj w bazie po nazwie oryginalnej (przed zmianą) lub bieżącej
    let dbid = tname[t.name]!==undefined ? tname[t.name]
             : (t.orig && tname[t.orig]!==undefined) ? tname[t.orig]
             : undefined;
    if(dbid===undefined){
      maxTagId++;
      db.run("INSERT INTO Tag (TagId, Type, Name) VALUES (?,1,?)",[maxTagId,t.name]);
      tname[t.name]=maxTagId; dbid=maxTagId;
    } else if(t.orig && tname[t.name]===undefined){
      // zmiana nazwy istniejącego tagu
      try{ db.run("UPDATE Tag SET Name=? WHERE TagId=?",[t.name,dbid]); tname[t.name]=dbid; }catch(e){}
    }
    appTagToDb[t.id]=dbid;
  });
  notes.forEach(n=>{
    const dbId=gid[n.g];
    if(n.del){
      if(dbId!==undefined){
        db.run("DELETE FROM TagMap WHERE NoteId=?",[dbId]);
        db.run("DELETE FROM Note WHERE NoteId=?",[dbId]);
        deletedCount++;
      }
      return;
    }
    // WSTAW KAŻDĄ notatkę, której nie ma w bazie docelowej — nie tylko oznaczoną jako „nowa".
    // Wcześniej notatki wczytane z kopii JSON z innego urządzenia albo z danych wbudowanych
    // nie miały flagi „nw" i były po cichu POMIJANE (w JW Library pojawiały się same etykiety).
    if(dbId===undefined){
      maxNoteId++;
      const {locId, blockType, blockId} = polozenieNotatki(n);
      db.run("INSERT INTO Note (Guid, Title, Content, LastModified, Created, BlockType, BlockIdentifier, LocationId, NoteId) VALUES (?,?,?,?,?,?,?,?,?)",
        [n.g, n.t||null, (n.c||n.t||" "), jwlDate(n.mo), jwlDate(n.cr), blockType, blockId, locId, maxNoteId]);
      insertedCount++;
      (n.tg||[]).forEach(tid=>{
        const dt=appTagToDb[tid]; if(dt===undefined)return;
        maxTagMapId++;
        db.run("INSERT INTO TagMap (TagMapId, NoteId, TagId, Position) VALUES (?,?,?,?)",[maxTagMapId,maxNoteId,dt,nextPos(dt)]);
      });
      return;
    }
    if(dbId===undefined) return;
    if(n.ed || n.pw){
      if(gmark[dbId]!=null){
        /* Notatka przy podkreśleniu (UserMarkId): jej miejsce w JW Library
           wynika z podkreślenia, więc położenia nie ruszamy — inaczej
           można by zerwać powiązanie z podkreśleniem. Aktualizujemy tylko
           tytuł i treść, jak dotąd. */
        db.run("UPDATE Note SET Title=?, Content=?, LastModified=? WHERE NoteId=?",[n.t||null, n.c||null, jwlDate(n.mo), dbId]);
      } else {
        /* v868: aktualizacja przenosi też położenie. Wcześniej zmieniały się
           tylko tytuł i treść, więc „Przypisz werset" na notatce pochodzącej
           z JW Library nie miało skutku po eksporcie. Usunięcie przypisania
           (puste pola) zdejmuje położenie — notatka staje się luźna, tak
           jak nowa notatka bez miejsca. */
        const {locId, blockType, blockId} = polozenieNotatki(n);
        db.run("UPDATE Note SET Title=?, Content=?, LastModified=?, LocationId=?, BlockType=?, BlockIdentifier=? WHERE NoteId=?",
          [n.t||null, n.c||null, jwlDate(n.mo), locId, blockType, blockId, dbId]);
      }
      updatedCount++;
    }
    if(n.tgd){
      db.run("DELETE FROM TagMap WHERE NoteId=?",[dbId]);
      (n.tg||[]).forEach(tid=>{
        const dt=appTagToDb[tid]; if(dt===undefined)return;
        maxTagMapId++;
        db.run("INSERT INTO TagMap (TagMapId, NoteId, TagId, Position) VALUES (?,?,?,?)",[maxTagMapId,dbId,dt,nextPos(dt)]);
      });
    }
  });
  try{ db.run("UPDATE LastModified SET LastModified=?",[nowIso]); }catch(e){}
  return {inserted:insertedCount, updated:updatedCount, deleted:deletedCount};
}
/* ===== EKSPORT POJEDYNCZEJ NOTATKI DO .JWLIBRARY (z przypięciem do wersetu) ===== */
/* Była tu jeszcze funkcja pomocnicza budująca plik .jwlibrary z JEDNEJ
   notatki. Jej jedynym użytkownikiem był eksport pojedynczej notatki, więc
   odeszła razem z nim. Pełny eksport buduje plik własną drogą — na kopii
   użytkownika, bez kasowania czegokolwiek. */
/* ==========================================================================
   BYŁ TU EKSPORT POJEDYNCZEJ NOTATKI DO .JWLIBRARY — I DOBRZE, ŻE GO NIE MA

   Wyglądał niewinnie: „zapisz tę jedną notatkę do JW Library". W środku robił
   coś zupełnie innego:

       DELETE FROM TagMap, BlockRange, UserMark, Bookmark, InputField, Note

   czyli czyścił kopię ze WSZYSTKIEGO, co użytkownik kiedykolwiek napisał
   i podkreślił, a potem wstawiał tę jedną notatkę. JW Library nie dokleja
   przywracanych kopii — ZASTĘPUJE nimi całą zawartość urządzenia. Przywrócenie
   takiego pliku zostawiłoby więc na telefonie dokładnie jedną notatkę i zero
   podkreśleń.

   Duży eksport ostrzega o tym wprost, wielkim akapitem. Ten nie mówił nic.

   Nie da się tego naprawić ostrzeżeniem, bo sama czynność nie ma sensu: JW
   Library nie potrafi przyjąć pojedynczej notatki. Do przenoszenia jednej
   notatki między urządzeniami służy „Wyślij na inne urządzenie", a do JW
   Library idzie pełny plik z menu „Plik → Eksportuj do JW Library".
   ========================================================================== */
/* ================= EKSPORT NOTATKI (WORD / PDF) ================= */
/* ——— wspólny arkusz stylów eksportu ———
   Wcześniej ten sam zestaw reguł był wpisany osobno w eksporcie pojedynczej notatki
   i w eksporcie całej etykiety. Teraz jest jeden komplet plus krótkie różnice. */
const EXPORT_CSS_BASE = `
@page{size:A4;margin:16mm 18mm}
*{box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,Helvetica,sans-serif;font-size:10.5pt;line-height:1.65;margin:0 auto;padding:24px 20px;color:#1e293b;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.meta{color:#64748b;font-size:9pt;margin-bottom:18px;padding-bottom:10px;border-bottom:1px solid #e2e8f0}
p{margin:0 0 0.75em}
mark{padding:0;border-radius:2px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
mark.hl1{background:#ffe97d}mark.hl2{background:#b7e4a7}mark.hl3{background:#a8d5f2}mark.hl4{background:#d9b8f0}
mark.hl5{background:#f5b0b0}mark.hl6{background:#ffcf8f}mark.hl7{background:#9fe3d5}
blockquote{margin:14px 18px;padding:10px 16px;border-left:3px solid #2e7a5f;border-radius:6px;background:#f4f8f6;font-style:italic;font-size:9.8pt;line-height:1.58;color:#334155;break-inside:avoid;page-break-inside:avoid}
.callout{margin:16px 18px;padding:12px 16px;border:1px solid var(--callout,#2563eb);border-left:4px solid var(--callout,#2563eb);border-radius:8px;background:#f8fafc;font-size:9.8pt;line-height:1.58;break-inside:avoid;page-break-inside:avoid}
.callout b:first-child{color:var(--callout,#1e5b46)}
.callout-goal{--callout:#4f46e5;background:#eef0ff}
.callout-gem{--callout:#0d9488;background:#e6f6f3}
.callout-important{--callout:#dc2626;background:#fdf0f0}
.callout-conclusion{--callout:#a16207;background:#fef9c3}
.callout-question{--callout:#d97706;background:#fdf6e9}
.callout-example{--callout:#2563eb;background:#eef5ff}
h1,h2,h3{break-after:avoid;page-break-after:avoid}
h3{font-size:12pt;color:#0f172a;margin:14px 0 4px}
ul,ol{margin:6px 0 10px 22px;padding:0}
li{margin-bottom:4px}
img{max-width:100%;height:auto;border-radius:6px;break-inside:avoid;page-break-inside:avoid}
.content{word-wrap:break-word;overflow-wrap:break-word}
.content.plain-text{white-space:pre-wrap}
.content::after{content:"";display:block;clear:both}
@media print{
  body{padding:0;max-width:none}
  .note{page-break-inside:avoid}
}`;
/* pojedyncza notatka — czytelna kolumna, elegancki nagłówek */
const EXPORT_CSS_ONE = EXPORT_CSS_BASE + `
body{max-width:700px}
h1{font-size:18pt;line-height:1.25;color:#1e5b46;border-bottom:2px solid #2e7a5f;padding-bottom:6px;margin:0 0 6px}
.meta{margin-bottom:18px}
h2{font-size:14pt;color:#334155;margin:16px 0 6px}`;
/* cała etykieta — nagłówek zbioru, notatki oddzielone linią, oblewanie zdjęć */
const EXPORT_CSS_MANY = EXPORT_CSS_BASE + `
body{max-width:760px}
.doc-title{font-size:24px;color:#1e5b46;margin:0 0 3px;font-weight:bold}
.doc-sub{color:#777;font-size:12px;margin-bottom:22px}
.note{margin:0 0 24px;padding:0 0 18px;border-bottom:1px solid #e2ddd2}
.note:last-child{border-bottom:none}
h1{font-size:19px;color:#1e5b46;border-bottom:2px solid #2e7a5f;padding-bottom:5px;margin:0 0 6px}
.meta{margin-bottom:12px}
img{max-width:100%;height:auto;float:right;margin:4px 0 8px 16px}
img.img-left{float:left;margin:4px 16px 8px 0}
img.img-center{float:none;display:block;margin:10px auto}
img.img-inline{float:none;display:inline;margin:0 4px}
h2{font-size:17px;color:#5b4636;margin:12px 0 4px}`;

/* szkielet dokumentu HTML używany przez oba eksporty */
function exportDocHtml(title, css, body){
  return `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>${css}
</style></head><body>
${body}
</body></html>`;
}

function noteExportHtml(n, isWord = false){
  const ref = refLabel(n);
  const title = n.t || ref || "Notatka";
  const isPlain = !n.h;
  const body = `<h1>${esc(n.t||ref||"Notatka")}</h1>
<div class="meta">${exportMetaLine(n)}</div>
<div class="content${isPlain ? " plain-text" : ""}">${exportNoteBody(n)}</div>`;
  if(isWord){
    return `<!DOCTYPE html><html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40' lang="pl">` +
      `<head><meta charset="utf-8"><title>${esc(title)}</title>` +
      `<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->` +
      `<style>${EXPORT_CSS_ONE}</style></head><body>${body}</body></html>`;
  }
  return exportDocHtml(title, EXPORT_CSS_ONE, body);
}
function chooseSaveOrShare(blob, filename, title){
  const shareIcon=_svg('<path d="M12 3v13M8 7l4-4 4 4"/><path d="M5 12v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6"/>');
  const dd=$("dropdown");
  dd.innerHTML = `<div class="dd-lbl">${esc(filename)}</div>`+
    `<div data-sv="disk">${ICO.file}Zapisz na dysku</div>`+
    (canShareFiles(blob,filename)?`<div data-sv="share">${shareIcon}Udostępnij (Mail, SMS, AirDrop)</div>`:``);
  dd.style.display="block";
  dd.style.maxHeight="none"; dd.style.overflowY="visible";
  const w=dd.offsetWidth||270, h=dd.offsetHeight||140;
  const _ob = (typeof widocznyObszar==="function") ? widocznyObszar()
            : {lewo:0, gora:0, prawo:innerWidth, dol:innerHeight, szer:innerWidth};
  dd.style.left=Math.max(_ob.lewo+10, _ob.lewo+(_ob.szer-w)/2)+"px";
  dd.style.top=Math.max(_ob.gora+10, Math.min(_ob.gora+110, _ob.dol-h-20))+"px";
  dd.onclick=async ev=>{
    const a=ev.target.closest("[data-sv]"); if(!a) return;
    dd.style.display="none";
    if(a.dataset.sv==="disk"){ download(blob, filename); toast("Zapisano na dysku"); }
    else{
      try{ await navigator.share({files:[new File([blob],filename,{type:blob.type})], title:title||filename}); }
      catch(e){ if(!(e&&e.name==="AbortError")){ download(blob, filename); } }
    }
  };
}
async function exportNoteWord(n){
  if(!window.DocumentExportEngine) throw new Error("Silnik eksportu dokumentów nie jest gotowy");
  await window.DocumentExportEngine.exportOne("word", n);
  toast("Przygotowano dokument Word (DOCX)");
}
let _html2pdfPromise = null;
function loadHtml2Pdf(){
  if(typeof window.html2pdf === "function") return Promise.resolve(window.html2pdf);
  if(_html2pdfPromise) return _html2pdfPromise;
  _html2pdfPromise = new Promise((resolve, reject)=>{
    const s = document.createElement("script");
    s.src = "./lib/html2pdf.bundle.min.js";
    s.async = true;
    s.onload = () => {
      if(typeof window.html2pdf === "function") resolve(window.html2pdf);
      else reject(new Error("html2pdf nie załadował się poprawnie"));
    };
    s.onerror = () => { _html2pdfPromise = null; reject(new Error("Nie udało się wczytać biblioteki PDF")); };
    document.head.appendChild(s);
  });
  return _html2pdfPromise;
}

async function exportNotePdf(n){
  if(!window.DocumentExportEngine) throw new Error("Silnik eksportu dokumentów nie jest gotowy");
  /* Domyślne fonty jsPDF nie zawierają pełnego zestawu polskich glifów i na
     części czytników powodują rozstrzelone odstępy oraz zamianę ą/ę/ł/ż.
     Dla notatek z diakrytyką używamy wektorowego druku HTML — tekst pozostaje
     ostry, a Safari/Preview dobiera poprawny font systemowy. To nadal jedna
     ścieżka PDF i nie tworzy dodatkowego pliku. */
  /* v915: notatka z rysunkiem Pencila idzie droga druku HTML, bo tylko
     ona niesie warstwe SVG na wierzchu tekstu (wektorowy jsPDF jej nie ma). */
  if(n && n.rys && Array.isArray(n.rys.kreski) && n.rys.kreski.length){
    toast("Otwieram drukowanie — wybierz „Zapisz jako PDF”");
    printNote(n);
    return true;
  }
  const źródło = String(n && (n.h || n.c || n.t) || "");
  if(/[\u0100-\u017F]/.test(źródło) || /[\u0100-\u017F]/.test(String(n && n.t || ""))){
    toast("Otwieram drukowanie — wybierz „Zapisz jako PDF”");
    printNote(n);
    return true;
  }
  await window.DocumentExportEngine.exportOne("pdf", n);
  toast("Przygotowano dokument PDF");
}

/* Jedno wejście dla eksportu pojedynczej notatki. Safari/iPadOS potrafi w
   krótkim odstępie wysłać ponowione zdarzenie kliknięcia, a użytkownik może
   też dotknąć pozycji ponownie, gdy arkusz udostępniania jeszcze się otwiera.
   Druga próba nie może utworzyć drugiego dokumentu. Eksport zbiorczy ma osobne
   funkcje i nie korzysta z tej blokady. */
let _eksportPojedynczejNotatkiTrwa = false;
async function uruchomEksportPojedynczejNotatki(format, n){
  if(!n || _eksportPojedynczejNotatkiTrwa) {
    if(_eksportPojedynczejNotatkiTrwa && typeof toast === "function") toast("Eksport tej notatki już trwa");
    return false;
  }
  _eksportPojedynczejNotatkiTrwa = true;
  try{
    if(format === "word") await exportNoteWord(n);
    else if(format === "pdf") await exportNotePdf(n);
    else return false;
    return true;
  }finally{
    _eksportPojedynczejNotatkiTrwa = false;
  }
}

function printNote(n){
  const ref = refLabel(n);
  const title = n.t || ref || "Notatka";
  const isPlain = !n.h;

  // Usuń poprzedni kontener druku i styl (z wyższą specyficznością niż body.fs-open #modalFs!)
  let styleEl = document.getElementById("jwPrintOnlyStyle");
  if(!styleEl){
    styleEl = document.createElement("style");
    styleEl.id = "jwPrintOnlyStyle";
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = `
    #jwPrintOnly{display:none}
    @media print{
      @page{size:A4;margin:16mm 18mm}
      html,body{height:auto!important;overflow:visible!important;background:#fff!important;margin:0!important;padding:0!important}
      body.jw-printing-note > *:not(#jwPrintOnly),
      body.jw-printing-note.fs-open #modalFs,
      body.jw-printing-note.fs-open #modalFs .fsmodal,
      body.jw-printing-note.fs-open #fsWrap,
      body.jw-printing-note #modalFs,
      body.jw-printing-note header,
      body.jw-printing-note #mobileTabs,
      body.jw-printing-note #colMenu,
      body.jw-printing-note #colNotes,
      body.jw-printing-note #colCenter,
      body.jw-printing-note #colDetails,
      body.jw-printing-note .overlay,
      body.jw-printing-note .dd,
      body.jw-printing-note .toast{display:none!important}
      body.jw-printing-note #jwPrintOnly{
        display:block!important;
        position:static!important;
        width:100%!important;
        max-width:700px!important;
        margin:0 auto!important;
        padding:0!important;
        background:#fff!important;
        color:#1e293b!important;
        font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif!important;
        font-size:10.5pt!important;
        line-height:1.65!important;
        -webkit-print-color-adjust:exact!important;
        print-color-adjust:exact!important;
      }
      #jwPrintOnly h1{font-size:18pt!important;line-height:1.25!important;color:#1e5b46!important;border-bottom:2px solid #2e7a5f!important;padding-bottom:6px!important;margin:0 0 6px!important;break-after:avoid;page-break-after:avoid}
      #jwPrintOnly .meta{color:#64748b!important;font-size:9pt!important;margin-bottom:18px!important;padding-bottom:10px!important;border-bottom:1px solid #e2e8f0!important}
      #jwPrintOnly p{margin:0 0 0.75em!important}
      #jwPrintOnly mark{padding:0!important;border-radius:2px!important;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
      #jwPrintOnly mark.hl1{background:#ffe97d!important}#jwPrintOnly mark.hl2{background:#b7e4a7!important}#jwPrintOnly mark.hl3{background:#a8d5f2!important}#jwPrintOnly mark.hl4{background:#d9b8f0!important}
      #jwPrintOnly mark.hl5{background:#f5b0b0!important}#jwPrintOnly mark.hl6{background:#ffcf8f!important}#jwPrintOnly mark.hl7{background:#9fe3d5!important}
      #jwPrintOnly blockquote{margin:14px 18px!important;padding:10px 16px!important;border-left:3px solid #2e7a5f!important;border-radius:6px!important;background:#f4f8f6!important;font-style:italic!important;font-size:9.8pt!important;line-height:1.58!important;color:#334155!important;break-inside:avoid;page-break-inside:avoid}
      #jwPrintOnly .callout{margin:16px 18px!important;padding:12px 16px!important;border:1px solid var(--callout,#2563eb)!important;border-left:4px solid var(--callout,#2563eb)!important;border-radius:8px!important;background:#f8fafc!important;font-size:9.8pt!important;line-height:1.58!important;break-inside:avoid;page-break-inside:avoid}
      #jwPrintOnly .callout::before{display:none!important}
      #jwPrintOnly .callout b:first-child{color:var(--callout,#1e5b46)!important}
      #jwPrintOnly .callout-goal{--callout:#4f46e5;background:#eef0ff!important}
      #jwPrintOnly .callout-gem{--callout:#0d9488;background:#e6f6f3!important}
      #jwPrintOnly .callout-important{--callout:#dc2626;background:#fdf0f0!important}
      #jwPrintOnly .callout-conclusion{--callout:#a16207;background:#fef9c3!important}
      #jwPrintOnly .callout-question{--callout:#d97706;background:#fdf6e9!important}
      #jwPrintOnly .callout-example{--callout:#2563eb;background:#eef5ff!important}
      #jwPrintOnly ul,#jwPrintOnly ol{margin:6px 0 10px 22px!important;padding:0!important}
      #jwPrintOnly li{margin-bottom:4px!important}
      #jwPrintOnly img{max-width:100%!important;height:auto!important;border-radius:6px!important;break-inside:avoid;page-break-inside:avoid}
      #jwPrintOnly .content.plain-text{white-space:pre-wrap!important}
    }
  `;

  let box = document.getElementById("jwPrintOnly");
  if(box) box.remove();
  box = document.createElement("div");
  box.id = "jwPrintOnly";
  const rysSvg = (typeof window!=="undefined" && typeof window.rysSvgDoDruku==="function") ? window.rysSvgDoDruku(n) : "";
  box.innerHTML = `<h1>${esc(title)}</h1><div class="meta">${exportMetaLine(n)}</div><div class="content${isPlain ? " plain-text" : ""}" style="position:relative">${exportNoteBody(n)}${rysSvg}</div>`;
  document.body.appendChild(box);
  document.body.classList.add("jw-printing-note");

  const cleanup = () => {
    document.body.classList.remove("jw-printing-note");
    const el = document.getElementById("jwPrintOnly");
    if(el) el.remove();
    window.removeEventListener("afterprint", cleanup);
  };
  window.addEventListener("afterprint", cleanup);

  // Wywołanie synchroniczne w kontekście kliknięcia — wymagane przez Safari/iPadOS
  try{
    window.print();
  }catch(e){
    toast("Nie udało się otworzyć okna drukowania.");
    cleanup();
    return;
  }
  setTimeout(cleanup, 60000);
}

/* ===== UDOSTĘPNIJ / WYŚLIJ ZE STYLEM (PNG dla SMS, Rich HTML dla E-mail) ===== */
function _budujHtmlDoSchowka(n){
  const tytul = (n.t || (typeof refLabel === "function" ? refLabel(n) : "") || "Notatka").trim();
  const ref = (typeof refLabel === "function") ? refLabel(n) : "";
  const bodyHtml = (typeof exportNoteBody === "function") ? exportNoteBody(n) : (n.h || esc(n.c || ""));
  return '<div style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;max-width:640px;margin:0 auto;border:1px solid #cce3d8;border-radius:16px;overflow:hidden;background:#ffffff;color:#0f172a;">'
    + '<div style="background:linear-gradient(180deg,#dff3ea 0%,#edf8f3 100%);border-bottom:1px solid #cce3d8;padding:14px 18px;">'
    + '<div style="font-size:18px;font-weight:800;color:#0b3b2c;line-height:1.3;">' + esc(tytul) + '</div>'
    + (ref ? '<div style="margin-top:5px;display:inline-block;padding:2px 10px;border-radius:999px;background:#ffffff;border:1px solid #b7decb;font-size:12px;font-weight:700;color:#047857;">📖 ' + esc(ref) + '</div>' : '')
    + '</div>'
    + '<div style="padding:16px 18px;font-size:15px;line-height:1.6;color:#1e293b;">' + bodyHtml + '</div>'
    + '<div style="padding:10px 18px;border-top:1px solid #eef2f6;font-size:11px;color:#64748b;background:#f8fafc;">Wysłano z aplikacji JW-Study</div>'
    + '</div>';
}
function _budujTekstSms(n){
  const tytul = (n.t || "").trim();
  const ref = (typeof refLabel === "function") ? refLabel(n) : "";
  const body = (typeof htmlToPlain === "function") ? htmlToPlain(n.h || n.c || "").trim() : (n.c || "").trim();
  const parts = [];
  if(tytul) parts.push("📌 " + tytul);
  if(ref) parts.push("📖 " + ref);
  if(body) parts.push("", body);
  return parts.join("\n");
}
async function _kopiujZeStylemDoSchowka(n){
  const html = _budujHtmlDoSchowka(n);
  const plain = _budujTekstSms(n);
  try{
    if(navigator.clipboard && typeof ClipboardItem !== "undefined"){
      await navigator.clipboard.write([new ClipboardItem({
        "text/html": new Blob([html], {type:"text/html"}),
        "text/plain": new Blob([plain], {type:"text/plain"})
      })]);
      return true;
    }
  }catch(_){}
  try{
    const box = document.createElement("div");
    box.contentEditable = "true";
    box.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0;";
    box.innerHTML = html;
    document.body.appendChild(box);
    const range = document.createRange();
    range.selectNodeContents(box);
    const sel = window.getSelection();
    sel.removeAllRanges(); sel.addRange(range);
    const ok = document.execCommand("copy");
    sel.removeAllRanges();
    box.remove();
    if(ok) return true;
  }catch(_){}
  try{
    await navigator.clipboard.writeText(plain);
    return true;
  }catch(_){}
  return false;
}
function _zawijajLinieCanvas(ctx, tekst, maxW){
  const akapity = String(tekst || "").split(/\r?\n/);
  const linie = [];
  akapity.forEach(ak => {
    const t = ak.trim();
    if(!t){ linie.push(""); return; }
    const slowa = t.split(/\s+/);
    let cur = "";
    slowa.forEach(w => {
      const test = cur ? (cur + " " + w) : w;
      if(ctx.measureText(test).width > maxW && cur){
        linie.push(cur);
        cur = w;
      } else cur = test;
    });
    if(cur) linie.push(cur);
  });
  return linie;
}
function _renderujNotatkeDoPng(n){
  return new Promise(resolve => {
    const tytul = (n.t || (typeof refLabel === "function" ? refLabel(n) : "") || "Notatka").trim();
    const ref = (typeof refLabel === "function") ? refLabel(n) : "";
    const plain = (typeof htmlToPlain === "function") ? htmlToPlain(n.h || n.c || "").trim() : (n.c || "").trim();
    const W = 820, padX = 36, scale = 2;
    const tmp = document.createElement("canvas").getContext("2d");
    tmp.font = "800 26px -apple-system, BlinkMacSystemFont, sans-serif";
    const titleLines = _zawijajLinieCanvas(tmp, tytul, W - padX * 2).slice(0, 4);
    tmp.font = "400 20px -apple-system, BlinkMacSystemFont, sans-serif";
    const bodyLines = _zawijajLinieCanvas(tmp, plain, W - padX * 2).slice(0, 32);

    const headH = 34 + titleLines.length * 34 + (ref ? 36 : 0);
    const bodyH = Math.max(80, bodyLines.length * 30 + 36);
    const footH = 44;
    const H = 26 + headH + bodyH + footH + 18;

    const cvs = document.createElement("canvas");
    cvs.width = W * scale; cvs.height = H * scale;
    const ctx = cvs.getContext("2d");
    ctx.scale(scale, scale);

    ctx.fillStyle = "#eef4f1";
    ctx.fillRect(0, 0, W, H);

    // Zakładka teczki u góry po lewej
    ctx.fillStyle = "#d9efe6";
    ctx.beginPath();
    ctx.roundRect(18, 12, 160, 22, [10, 10, 0, 0]);
    ctx.fill();

    // Główna karta
    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.10)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(18, 26, W - 36, H - 44, [0, 20, 20, 20]);
    ctx.fill();
    ctx.restore();

    // Pastelowy nagłówek w kolorze języczka
    const grad = ctx.createLinearGradient(0, 26, 0, 26 + headH);
    grad.addColorStop(0, "#d9efe6");
    grad.addColorStop(1, "#eaf7f1");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(18, 26, W - 36, headH, [0, 20, 0, 0]);
    ctx.fill();

    ctx.strokeStyle = "#b7decb";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(18, 26 + headH);
    ctx.lineTo(W - 18, 26 + headH);
    ctx.stroke();

    // Tytuł
    ctx.fillStyle = "#0b3b2c";
    ctx.font = "800 26px -apple-system, BlinkMacSystemFont, sans-serif";
    let y = 62;
    titleLines.forEach(ln => { ctx.fillText(ln, 18 + padX, y); y += 34; });

    if(ref){
      ctx.fillStyle = "#047857";
      ctx.font = "700 16px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText("📖 " + ref, 18 + padX, y + 6);
    }

    // Treść
    ctx.fillStyle = "#1e293b";
    ctx.font = "400 20px -apple-system, BlinkMacSystemFont, sans-serif";
    y = 26 + headH + 36;
    bodyLines.forEach(ln => {
      if(ln) ctx.fillText(ln, 18 + padX, y);
      y += 30;
    });

    // Stopka
    ctx.fillStyle = "#64748b";
    ctx.font = "600 14px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("JW-Study • Notatka osobistego studium", 18 + padX, H - 30);

    cvs.toBlob(blob => resolve(blob), "image/png");
  });
}
function otworzModalUdostepnijZeStylem(n){
  if(!n) return;
  let m = document.getElementById("modalShareStyled");
  if(m) m.remove();
  const tytul = (n.t || (typeof refLabel === "function" ? refLabel(n) : "") || "Notatka").trim();
  m = document.createElement("div");
  m.id = "modalShareStyled";
  m.className = "overlay show";
  m.style.zIndex = "200010";
  m.innerHTML = '<div class="modal" style="width:min(460px,92vw);padding:22px 24px;">'
    + '<h3 style="margin:0 0 6px;font-size:17px;">✨ Udostępnij / Wyślij ze stylem</h3>'
    + '<div style="font-size:12.5px;color:var(--muted);margin-bottom:14px;">' + esc(tytul) + '</div>'
    + '<div style="display:flex;flex-direction:column;gap:9px;">'
    + '<button type="button" class="exp-act-btn exp-btn-primary" id="ssBtnPng" style="width:100%;text-align:left;"><span class="exp-act-ico">🖼️</span><span class="exp-act-txt"><b>Karta graficzna PNG (SMS / iMessage / WhatsApp)</b><small>Zachowuje 100% wyglądu teczki i kolorów</small></span></button>'
    + '<button type="button" class="exp-act-btn" id="ssBtnEmail" style="width:100%;text-align:left;"><span class="exp-act-ico">✉️</span><span class="exp-act-txt"><b>Wyślij e-mail ze stylem</b><small>Kopiuje sformatowany HTML i otwiera pocztę (wystarczy „Wklej”)</small></span></button>'
    + '<button type="button" class="exp-act-btn" id="ssBtnCopyRich" style="width:100%;text-align:left;"><span class="exp-act-ico">📋</span><span class="exp-act-txt"><b>Kopiuj ze stylem (HTML / Rich Text)</b><small>Do wklejenia w Mail, Gmail, Pages lub Word</small></span></button>'
    + '<button type="button" class="exp-act-btn" id="ssBtnSms" style="width:100%;text-align:left;"><span class="exp-act-ico">💬</span><span class="exp-act-txt"><b>Szybki SMS (czytelny tekst)</b><small>Otwiera Wiadomości z gotową treścią</small></span></button>'
    + '</div>'
    + '<div style="display:flex;justify-content:flex-end;margin-top:14px;"><button type="button" class="btn" id="ssBtnClose">Zamknij</button></div>'
    + '</div>';
  document.body.appendChild(m);
  const zamknij = ()=> m.remove();
  m.onclick = ev => { if(ev.target === m) zamknij(); };
  m.querySelector("#ssBtnClose").onclick = zamknij;
  m.querySelector("#ssBtnPng").onclick = async ()=>{
    toast("Tworzenie karty PNG…");
    const blob = await _renderujNotatkeDoPng(n);
    zamknij();
    if(blob) saveFile(blob, exportFileName(n) + ".png", tytul);
  };
  m.querySelector("#ssBtnEmail").onclick = async ()=>{
    await _kopiujZeStylemDoSchowka(n);
    zamknij();
    toastOk("Skopiowano ze stylem! Wklej w treści maila.");
    const subj = encodeURIComponent(tytul);
    const body = encodeURIComponent(_budujTekstSms(n));
    location.href = "mailto:?subject=" + subj + "&body=" + body;
  };
  m.querySelector("#ssBtnCopyRich").onclick = async ()=>{
    const ok = await _kopiujZeStylemDoSchowka(n);
    zamknij();
    if(ok) toastOk("Skopiowano notatkę ze stylem!");
    else toast("Nie udało się skopiować do schowka");
  };
  m.querySelector("#ssBtnSms").onclick = ()=>{
    const txt = _budujTekstSms(n);
    zamknij();
    location.href = "sms:?&body=" + encodeURIComponent(txt);
  };
}

/* ===== eksport CAŁEJ ZAKŁADKI (wszystkie notatki) do Word / PDF ===== */
function tagNotesSorted(t){
  return notes.filter(n=>!n.del && n.tg.includes(t.id))
    .sort((a,b)=>(a.b||99)-(b.b||99)||(a.ch||0)-(b.ch||0)||(a.v||0)-(b.v||0)||(a.mo||"").localeCompare(b.mo||""));
}
/* jedna notatka jako sekcja w dokumencie zbiorczym */
function exportNoteSection(n){
  const ref = refLabel(n);
  return `<section class="note"><h1>${esc(n.t||ref||"Notatka")}</h1>
      <div class="meta">${exportMetaLine(n)}</div>
      <div class="content">${exportNoteBody(n)}</div></section>`;
}
function notesExportHtml(list, heading, customSub){
  const countLabel = (typeof formatujLiczbeNotatek==="function") ? formatujLiczbeNotatek(list.length) : (list.length===1 ? "1 notatka" : list.length+" notatek");
  const sub = customSub || `Zakładka · ${countLabel} · ${new Date().toLocaleDateString("pl")}`;
  return exportDocHtml(heading, EXPORT_CSS_MANY,
`<div class="doc-title">${esc(heading)}</div>
<div class="doc-sub">${esc(sub)}</div>
${list.map(exportNoteSection).join("")}`);
}
function xmlEscWord(s){ return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;"); }
async function notesExportDocx(list, heading){
  const Z = await getZipLib(), zip = new Z();
  const para = (text,bold=false)=>`<w:p><w:r>${bold?"<w:rPr><w:b/></w:rPr>":""}<w:t xml:space="preserve">${xmlEscWord(text)}</w:t></w:r></w:p>`;
  let body = para(heading,true);
  list.forEach((n,i)=>{
    body += para(`${i+1}. ${n.t || refLabel(n) || "Notatka"}`,true);
    body += para(exportMetaLine(n));
    const text = htmlToPlain(n.h || n.c || "").trim();
    text.split(/\n+/).filter(Boolean).forEach(line=>{ body += para(line); });
    body += para("");
  });
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>`;
  zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`);
  zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
  zip.file("word/document.xml", documentXml);
  return zip.generateAsync({type:"blob", mimeType:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"});
}
function safeName(s){ return (s||"zakladka").replace(/[^\p{L}\p{N} ,-]/gu,"").trim().substring(0,50)||"zakladka"; }
async function exportTagWord(t){
  const list = tagNotesSorted(t);
  if(!list.length){ toast("Ta zakładka nie ma notatek"); return; }
  await DocumentExportEngine.exportMany("word", list, t.name, safeName(t.name), "Zakładka „"+t.name+"” (Word)");
  toast("Przygotowano Word — "+list.length+" notatek");
}
async function exportTagPdf(t){
  const list = tagNotesSorted(t);
  if(!list.length){ toast("Ta zakładka nie ma notatek"); return; }
  await DocumentExportEngine.exportMany("pdf", list, t.name, safeName(t.name), "Zakładka „"+t.name+"” (PDF)");
  toast("Przygotowano PDF — "+list.length+" notatek");
}

/* ===== EKSPORT WYNIKÓW WYSZUKIWANIA (Word / PDF) ===== */
const EXPORT_CSS_SEARCH = EXPORT_CSS_BASE + `
body{max-width:780px}
.doc-header{border-bottom:2px solid #2e7a5f;padding-bottom:12px;margin-bottom:24px}
.doc-title{font-size:24px;color:#1e5b46;margin:0 0 4px;font-weight:bold}
.doc-sub{color:#666;font-size:12.5px;line-height:1.6;margin-bottom:18px}
.doc-query-badge{display:inline-block;background:#e8f4f0;color:#1e5b46;font-weight:bold;padding:2px 8px;border-radius:4px;margin-right:6px}
.note{margin:0 0 26px;padding:0 0 20px;border-bottom:1px solid #e2ddd2}
.note:last-child{border-bottom:none}
h1{font-size:19px;color:#1e5b46;border-bottom:2px solid #2e7a5f;padding-bottom:5px;margin:0 0 6px}
.meta{margin-bottom:10px;font-size:12px;color:#666}
.search-match-box{background:#f8faf9;border-left:3px solid #2e7a5f;border-radius:0 6px 6px 0;padding:7px 12px;margin:8px 0 12px;font-size:12.5px;color:#333;line-height:1.45}
.search-match-head{margin-bottom:3px}
.search-match-reason{display:inline-block;background:#2e7a5f;color:#fff;font-size:10px;font-weight:700;padding:1px 6px;border-radius:3px;text-transform:uppercase;letter-spacing:0.5px;margin-right:6px}
.search-match-hits{display:inline-block;font-size:11px;color:#777}
.search-match-snippets{color:#444;font-style:italic}
.qhl{background:#ffe58a;color:#111;padding:0 2px;border-radius:2px;font-weight:600}
img{max-width:100%;height:auto;float:right;margin:4px 0 8px 16px;border-radius:4px}
img.img-left{float:left;margin:4px 16px 8px 0}
img.img-center{float:none;display:block;margin:10px auto}
img.img-inline{float:none;display:inline;margin:0 4px}
h2{font-size:17px;color:#5b4636;margin:12px 0 4px}
@media print{
  body{max-width:100%;padding:0;margin:0}
  .note{page-break-inside:avoid}
}`;

let _expSearchResultsCache = [];

function podswietlSlowaSzukaniaBezpiecznie(htmlStr, qStr){
  if(!htmlStr || !qStr) return htmlStr || "";
  try{
    const czysteSlowa = qStr.replace(/[^\p{L}\p{N}\s]/gu, " ")
      .trim().split(/\s+/)
      .filter(w=>w.length >= 2);
    if(!czysteSlowa.length) return htmlStr;

    const tmp = new DOMParser().parseFromString("<body>" + htmlStr, "text/html").body;
    if(!tmp) return htmlStr;

    const wzorce = czysteSlowa.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const rx = new RegExp("(" + wzorce.join("|") + ")", "gi");

    const walker = document.createTreeWalker(tmp, NodeFilter.SHOW_TEXT, null, false);
    const textNodes = [];
    let cur;
    while(cur = walker.nextNode()){
      if(cur.parentElement && !["SCRIPT","STYLE","MARK"].includes(cur.parentElement.tagName)){
        textNodes.push(cur);
      }
    }

    for(const tn of textNodes){
      const val = tn.nodeValue;
      if(val && rx.test(val)){
        rx.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let lastIdx = 0;
        val.replace(rx, (match, p1, offset)=>{
          if(offset > lastIdx) frag.appendChild(document.createTextNode(val.slice(lastIdx, offset)));
          const m = document.createElement("mark");
          m.className = "qhl";
          m.textContent = match;
          frag.appendChild(m);
          lastIdx = offset + match.length;
          return match;
        });
        if(lastIdx < val.length) frag.appendChild(document.createTextNode(val.slice(lastIdx)));
        if(tn.parentNode) tn.parentNode.replaceChild(frag, tn);
      }
    }
    return tmp.innerHTML;
  }catch(err){
    console.warn("Błąd bezpiecznego podświetlania:", err);
    return htmlStr;
  }
}

function pobierzAktualneWynikiSzukania(){
  /* Eksport nie może opierać się na DOM ani fsNavList: oba zawierają tylko
     aktualnie wczytaną partię kart. Liczymy pełną listę z filtrów i zapytania,
     żeby Word/PDF obejmował wszystkie notatki etykiety lub wyszukiwania. */
  const qStr = ($("search") ? $("search").value : (typeof query!=="undefined"?query:"")).trim();
  if(qStr && (!query || query !== qStr)){
    if(typeof parseQuery === "function") parseQuery(qStr);
  }

  const qAktywne = !!query || (typeof aktywneOpcjeSzukania==="function" && aktywneOpcjeSzukania());
  const globalne = qAktywne && (typeof searchOpts!=="undefined" ? searchOpts.scope==="all" : true);

  let arr = notes.filter(n=>{
    if(!n || n.del) return false;
    if(!globalne && typeof noteMatchesTag==="function" && !(noteMatchesTag(n,filt.tag) && noteMatchesBook(n,filt.book) && noteMatchesCh(n) && noteMatchesPub(n,filt.pub))) return false;
    if(qAktywne && typeof noteMatchesQuery==="function" && !noteMatchesQuery(n)) return false;
    return true;
  });

  if(typeof filteredNotes === "function"){
    arr = arr.filter(matchesQuick);
  }
  if(typeof sortNotes === "function"){
    arr = sortNotes(arr);
  }
  return arr;
}

function searchExportMetaLine(n){
  const base = exportMetaLine(n);
  const tagNames = (n.tg||[]).map(tid=>{ const t=tags.find(x=>x.id===tid); return t?t.name:null; }).filter(Boolean);
  return base + (tagNames.length ? ` · 🏷️ ${esc(tagNames.join(", "))}` : "");
}

function searchExportNoteSection(n, optHl, optSnippet){
  const ref = refLabel(n);
  const tytul = n.t || ref || "Notatka bez tytułu";
  const curQ = ($("search") ? $("search").value : (typeof query!=="undefined"?query:"")).trim();

  let matchBox = "";
  if(optSnippet && typeof searchDetails !== "undefined"){
    const sd = curQ ? searchDetails.get(n.g) : null;
    if(sd){
      const fragmenty = (sd.snippets && sd.snippets.length) ? sd.snippets : (sd.snippet ? [sd.snippet] : []);
      const ileTraf = sd.occurrences ? `${sd.occurrences} ${sd.occurrences===1?"trafienie":"trafień"}` : "";
      const snipTxt = fragmenty.filter(Boolean).map(s=>`„…${esc(s)}…”`).join(" · ");
      if(sd.reason || ileTraf || snipTxt){
        matchBox = `<div class="search-match-box">` +
          `<div class="search-match-head">` +
            (sd.reason ? `<span class="search-match-reason">${esc(sd.reason)}</span>` : "") +
            (ileTraf ? `<span class="search-match-hits">${esc(ileTraf)}</span>` : "") +
          `</div>` +
          (snipTxt ? `<div class="search-match-snippets">${snipTxt}</div>` : "") +
        `</div>`;
      }
    }
  }

  let body = exportNoteBody(n);
  if(optHl && curQ){
    body = podswietlSlowaSzukaniaBezpiecznie(body, curQ);
  }

  return `<section class="note">` +
    `<h1>${esc(tytul)}</h1>` +
    `<div class="meta">${searchExportMetaLine(n)}</div>` +
    matchBox +
    `<div class="content">${body}</div>` +
  `</section>`;
}

function searchExportHtml(list, isWord = false){
  const q = ($("search") ? $("search").value : (typeof query!=="undefined"?query:"")).trim();
  const optHl = $("expOptHl") ? $("expOptHl").checked : true;
  const optSnippet = $("expOptSnippet") ? $("expOptSnippet").checked : true;
  const countLabel = list.length===1 ? "notatka" : (list.length%10>=2 && list.length%10<=4 && (list.length%100<12 || list.length%100>14)) ? "notatki" : "notatek";

  const docTitle = q ? `Wyniki wyszukiwania: „${q}”` : "Eksport wyników wyszukiwania";
  const zakres = (typeof opisFiltrowWynikow==="function") ? opisFiltrowWynikow() : "";
  const trybTxt = (typeof searchMode!=="undefined" && searchMode==="smart" ? "Tryb inteligentny" : "Tryb dokładny") + (zakres ? " · " + zakres : "");
  const dataTxt = new Date().toLocaleDateString("pl", {year:"numeric", month:"long", day:"numeric"});

  const headerHtml = `<div class="doc-header">` +
    `<div class="doc-title">${esc(docTitle)}</div>` +
    `<div class="doc-sub">` +
      (q ? `<span class="doc-query-badge">🔍 ${esc(q)}</span> ` : "") +
      `<span>${esc(trybTxt)}</span> · ` +
      `<span>${list.length} ${countLabel}</span> · ` +
      `<span>${dataTxt}</span>` +
    `</div>` +
  `</div>`;

  const notesHtml = list.map(n=>searchExportNoteSection(n, optHl, optSnippet)).join("\n");
  
  if(isWord){
    return `<!DOCTYPE html><html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40' lang="pl">` +
      `<head><meta charset="utf-8"><title>${esc(docTitle)}</title>` +
      `<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->` +
      `<style>${EXPORT_CSS_SEARCH}</style></head>` +
      `<body>${headerHtml}${notesHtml}</body></html>`;
  }

  return exportDocHtml(docTitle, EXPORT_CSS_SEARCH, headerHtml + notesHtml);
}

function ustawZakresEksportu(scope){
  const cards = {
    all: $("expScopeCardAll"),
    top: $("expScopeCardTop"),
    custom: $("expScopeCardCustom")
  };
  const radios = {
    all: $("expRadioAll"),
    top: $("expRadioTop"),
    custom: $("expRadioCustom")
  };
  Object.keys(cards).forEach(k=>{
    if(cards[k]) cards[k].classList.toggle("active", k===scope);
    if(radios[k]) radios[k].checked = (k===scope);
  });
  const customBox = $("expCustomBox");
  if(customBox) customBox.style.display = (scope==="custom" ? "block" : "none");
}

function odswiezLicznikWlasnegoWyboru(){
  const allChks = document.querySelectorAll(".expNoteChk");
  const checked = document.querySelectorAll(".expNoteChk:checked");
  const el = $("expCustomCount");
  if(el) el.textContent = `Zaznaczono: ${checked.length} z ${allChks.length}`;
  const descCustom = $("expDescCustom");
  if(descCustom) descCustom.textContent = `Wybrano ${checked.length} z ${allChks.length}`;
}

function pobierzNotatkiDoEksportu(){
  if(!_expSearchResultsCache || !_expSearchResultsCache.length){
    _expSearchResultsCache = pobierzAktualneWynikiSzukania();
  }
  const isTop = $("expRadioTop") && $("expRadioTop").checked;
  const isCustom = $("expRadioCustom") && $("expRadioCustom").checked;

  if(isTop){
    const limit = parseInt($("expTopCount") ? $("expTopCount").value : "10", 10) || 10;
    return _expSearchResultsCache.slice(0, limit);
  }
  if(isCustom){
    const checkedGuids = new Set([...document.querySelectorAll(".expNoteChk:checked")].map(cb=>cb.dataset.guid));
    const chosen = _expSearchResultsCache.filter(n=>checkedGuids.has(n.g));
    return chosen.length ? chosen : _expSearchResultsCache;
  }
  return _expSearchResultsCache;
}

function otworzEksportWynikow(){
  const results = pobierzAktualneWynikiSzukania();
  if(!results || !results.length){
    toast("Brak wyników do wyeksportowania");
    return;
  }
  _expSearchResultsCache = results;

  const q = ($("search") ? $("search").value : (typeof query!=="undefined"?query:"")).trim();
  const qDisp = $("expQueryDisp");
  if(qDisp) qDisp.textContent = q ? `„${q}”` : (typeof aktywneOpcjeSzukania==="function" && aktywneOpcjeSzukania() ? "Aktywne filtry wyszukiwania" : "Wszystkie notatki");

  const scopeDisp = $("expScopeDisp");
  if(scopeDisp){
    const zakres = (typeof opisFiltrowWynikow==="function") ? opisFiltrowWynikow() : "";
    scopeDisp.textContent = (typeof searchMode!=="undefined" && searchMode==="smart" ? "Tryb inteligentny" : "Tryb dokładny") + (zakres ? " · " + zakres : " · Cała baza");
  }

  const badge = $("expCountBadge");
  if(badge){
    badge.textContent = `${results.length} ${results.length===1 ? "notatka" : (results.length%10>=2 && results.length%10<=4 && (results.length%100<12 || results.length%100>14)) ? "notatki" : "notatek"}`;
  }

  const descAll = $("expDescAll");
  if(descAll) descAll.textContent = `Wszystkie znalezione notatki (${results.length})`;

  ustawZakresEksportu("all");

  const listEl = $("expSearchCustomList");
  if(listEl){
    listEl.innerHTML = results.map(n=>{
      const sd = (typeof query!=="undefined" && query && typeof searchDetails!=="undefined") ? searchDetails.get(n.g) : null;
      let snip = "";
      if(sd && sd.snippets && sd.snippets.length) snip = sd.snippets[0];
      else if(sd && sd.snippet) snip = sd.snippet;
      else snip = (n.c || "").substring(0, 100).replace(/\s+/g, " ");

      const tytul = n.t || refLabel(n) || "Notatka bez tytułu";
      return `<label class="expCustomItem">` +
        `<input type="checkbox" class="expNoteChk" data-guid="${esc(n.g)}" checked>` +
        `<span class="expCustomItemTitle">${esc(tytul)}</span>` +
        `<span class="expCustomItemSnippet">${esc(snip)}</span>` +
      `</label>`;
    }).join("");
    odswiezLicznikWlasnegoWyboru();
  }

  openModal("modalExportSearch");
}

async function exportSearchWord(){
  const list = pobierzNotatkiDoEksportu();
  if(!list.length){
    toast("Wybierz przynajmniej jedną notatkę do eksportu");
    return;
  }
  const q = ($("search") ? $("search").value : (typeof query!=="undefined"?query:"")).trim();
  const safeQ = safeName(q) || "wyniki";
  await DocumentExportEngine.exportMany("word", list, `Wyniki wyszukiwania: ${q || "wszystkie"}`, `Wyniki-${safeQ}-${new Date().toISOString().substring(0,10)}`, "Wyniki wyszukiwania (Word)");
  toast(`Przygotowano dokument Word — ${list.length} notatek`);
  closeModal("modalExportSearch");
}

async function exportSearchPdf(){
  const list = pobierzNotatkiDoEksportu();
  if(!list.length){
    toast("Wybierz przynajmniej jedną notatkę do wydruku");
    return;
  }
  closeModal("modalExportSearch");

  const q = ($("search") ? $("search").value : (typeof query!=="undefined"?query:"" )).trim();
  const safeQ = safeName(q) || "wyniki";
  try{
    await DocumentExportEngine.exportMany("pdf", list, `Wyniki wyszukiwania: ${q || "wszystkie"}`, `Wyniki-${safeQ}-${new Date().toISOString().substring(0,10)}`, "Wyniki wyszukiwania (PDF)");
    toast(`Przygotowano PDF — ${list.length} notatek`);
  }catch(err){ console.warn("Błąd eksportu PDF wyników:",err); toast("Nie udało się przygotować PDF."); }
}

function setupExportSearchUI(){
  const btnExpWord = $("btnDoExportWord");
  if(btnExpWord) btnExpWord.onclick = exportSearchWord;

  const btnExpPdf = $("btnDoExportPdf");
  if(btnExpPdf) btnExpPdf.onclick = exportSearchPdf;

  const cardAll = $("expScopeCardAll");
  const cardTop = $("expScopeCardTop");
  const cardCustom = $("expScopeCardCustom");

  if(cardAll) cardAll.onclick = ()=>ustawZakresEksportu("all");
  if(cardTop) cardTop.onclick = ()=>ustawZakresEksportu("top");
  if(cardCustom) cardCustom.onclick = ()=>ustawZakresEksportu("custom");

  const rAll = $("expRadioAll");
  const rTop = $("expRadioTop");
  const rCustom = $("expRadioCustom");

  if(rAll) rAll.onchange = ()=>ustawZakresEksportu("all");
  if(rTop) rTop.onchange = ()=>ustawZakresEksportu("top");
  if(rCustom) rCustom.onchange = ()=>ustawZakresEksportu("custom");

  const topSel = $("expTopCount");
  if(topSel){
    topSel.onclick = e=>e.stopPropagation();
    topSel.onchange = ()=>{
      ustawZakresEksportu("top");
    };
  }

  const btnSelAll = $("expSelAll");
  if(btnSelAll){
    btnSelAll.onclick = ()=>{
      document.querySelectorAll(".expNoteChk").forEach(cb=>cb.checked=true);
      odswiezLicznikWlasnegoWyboru();
    };
  }

  const btnSelNone = $("expSelNone");
  if(btnSelNone){
    btnSelNone.onclick = ()=>{
      document.querySelectorAll(".expNoteChk").forEach(cb=>cb.checked=false);
      odswiezLicznikWlasnegoWyboru();
    };
  }

  const customList = $("expSearchCustomList");
  if(customList){
    customList.onchange = e=>{
      if(e.target && e.target.classList.contains("expNoteChk")){
        odswiezLicznikWlasnegoWyboru();
      }
    };
  }

  const sExp = $("sExportResults");
  if(sExp){
    sExp.onclick = ()=>{
      closeModal("modalSearch");
      otworzEksportWynikow();
    };
  }
}
setupExportSearchUI();


/* ================= KOPIA DO CHMURY ================= */
/* Zawartość kopii bierze się WYŁĄCZNIE z daneKopii() — patrz komentarz przy tej
   funkcji. Do wydania 2.48 stało tu własne {tags, notes, sections}, więc kopia
   z chmury cicho gubiła zakładki publikacji, zakładki sekcji i wszystkie
   szablony: notatki po przeniesieniu były, a porządek, który ktoś sobie zrobił,
   znikał bez śladu i bez ostrzeżenia. Dwie drogi zapisu muszą zapisywać to samo. */
async function shareBackup(){
  const _uName = (typeof pobierzNazweUzytkownika === "function") ? pobierzNazweUzytkownika() : "";
  const _uSlug = _uName ? ("-" + _uName.toLowerCase().replace(/[^a-z0-9ąćęłńóśźż]+/gi, "_").slice(0, 20)) : "";
  const name = "moje-notatki" + _uSlug + "-kopia-" + new Date().toISOString().substring(0,10) + ".json";
  const blob = new Blob([JSON.stringify(daneKopii())],{type:"application/json"});
  // 1. iPad/iPhone i telefony: systemowy arkusz udostępniania (OneDrive, iCloud Drive, Dysk Google…)
  try{
    const file = new File([blob], name, {type:"application/json"});
    if(navigator.canShare && navigator.canShare({files:[file]})){
      await navigator.share({files:[file], title: "Kopia notatek JW Study" + (_uName ? (" — " + _uName) : "")});
      clearDirty();
      toast("Kopia przekazana do wybranej aplikacji");
      return;
    }
  }catch(e){ if(e && e.name==="AbortError") return; }
  // 2. komputer (Chrome/Edge): okno zapisu — wskaż folder OneDrive / Dysk Google / iCloud
  if(window.showSaveFilePicker){
    try{
      const h = await showSaveFilePicker({suggestedName:name, types:[{description:"Kopia JSON", accept:{"application/json":[".json"]}}]});
      const w = await h.createWritable(); await w.write(blob); await w.close();
      clearDirty();
      toast("Zapisano — jeśli wybrałeś folder OneDrive/iCloud, kopia trafi do chmury automatycznie");
      return;
    }catch(e){ if(e && e.name==="AbortError") return; }
  }
  // 3. awaryjnie: zwykłe pobranie
  download(blob, name);
  showInfo("Kopia pobrana", "Aby mieć ją w chmurze, przenieś pobrany plik do folderu OneDrive, iCloud Drive lub Dysku Google na tym urządzeniu.");
}

/* ================= KOPIA JSON ================= */
/* =====================================================================
   KOPIA ZAPASOWA DO JEDNEGO, STALE NADPISYWANEGO PLIKU

   Codzienne kopie zostawiały na dysku stos plików „…kopia-2026-08-06.json",
   „…(1).json" i tak dalej. Przeglądarka z zasady nie może nadpisać pobranego
   pliku — może jednak dostać od użytkownika wskazanie KONKRETNEGO pliku
   i pisać do niego dalej. Służy do tego showSaveFilePicker.

   Wskazanie zapamiętujemy w bazie na urządzeniu, więc pytanie pada raz.
   Przy każdej kolejnej kopii plik jest po prostu nadpisywany — bez okien,
   bez nowych plików na dysku.

   Działa w przeglądarkach opartych na Chromium (Chrome, Edge, Brave, Arc)
   na komputerze. Safari i przeglądarki mobilne tego nie udostępniają —
   tam zostaje dotychczasowe pobieranie i to jest w porządku.
   ===================================================================== */

/* ===== LIMITY WCZYTYWANEJ KOPII =====
   Zapory przed plikiem, który nie jest kopią notatek, i przed spreparowanym
   plikiem, który miałby zapchać pamięć urządzenia. */
const MAX_KOPIA_JSON = 300 * 1024 * 1024;
const MAX_KOPIA_JSON_MOBILE = 80 * 1024 * 1024;
/* Na telefonie cały plik kopii jest wczytywany do pamięci i parsowany jako
   JSON — limit 300 MB ubiłby kartę zamiast pokazać komunikat. */
function limitKopiiJson(){
  return (typeof importNaUrzadzeniuMobilnym==="function" && importNaUrzadzeniuMobilnym())
    ? MAX_KOPIA_JSON_MOBILE : MAX_KOPIA_JSON;
}
function komunikatLimituKopii(rozmiar){
  const limit = limitKopiiJson();
  return "Plik ma "+ludzkiRozmiar(rozmiar)+", a na tym urządzeniu dopuszczalne jest do "+
    ludzkiRozmiar(limit)+(limit===MAX_KOPIA_JSON_MOBILE
      ? " — tak dużą kopię wczytaj na komputerze, żeby telefon nie zawiesił się przy parsowaniu"
      : " — to nie wygląda na kopię notatek");
}

/** Dane do kopii — jedno miejsce, żeby zapis do pliku i pobranie były identyczne. */
function daneKopii(){
  return {
    userName: (typeof pobierzNazweUzytkownika === "function") ? pobierzNazweUzytkownika() : "",
    userAvatar: (typeof pobierzZdjecieUzytkownika === "function") ? pobierzZdjecieUzytkownika() : "",
    tags,
    notes,
    sections: (Array.isArray(sections) ? sections : []),
    pubTabs: (Array.isArray(pubTabs) ? pubTabs : (typeof pubTabs!=="undefined" ? pubTabs : [])),
    secTabs: (Array.isArray(secTabs) ? secTabs : (typeof secTabs!=="undefined" ? secTabs : [])),
    szablony: (Array.isArray(szablony) ? szablony : (typeof szablony!=="undefined" ? szablony : [])),
    searchSaved: (typeof savedSearches==="function" ? savedSearches() : []),
    searchMode: (typeof searchMode!=="undefined" ? searchMode : "smart"),
    searchOpts: (typeof searchOpts!=="undefined" ? searchOpts : null),
    deletedTags: (Array.isArray(deletedTagNames) ? deletedTagNames : []),
    deletedGuids: (Array.isArray(deletedGuids) ? deletedGuids : []),
    centrumLayout: (typeof centrUklad==="function" ? centrUklad() : ((typeof CENTR_UKLAD_KLUCZ!=="undefined"?lsGet(CENTR_UKLAD_KLUCZ,null):lsGet(KP+"CentrumUklad306",null)) || lsGet("jw_centr_uklad_v1", null) || lsGet("jws_centrum_layout_306", null))),
    centrum: (typeof _centrEksportDanych==="function" ? _centrEksportDanych() : null)
  };
}

function bezpieczneWyszukiwania(data){
  const zapisane=(Array.isArray(data&&data.searchSaved)?data.searchSaved:[]).slice(0,30).map((x,i)=>{
    if(!x || typeof x!=="object" || typeof x.q!=="string") return null;
    const q=x.q.trim().slice(0,300); if(!q && !x.opts) return null;
    return {id:(typeof x.id==="string"?x.id:"s-import-"+i+"-"+Date.now()).slice(0,80),
      name:(typeof x.name==="string"?x.name:q||"Wyszukiwanie").trim().slice(0,80), q,
      mode:x.mode==="exact"?"exact":"smart", opts:bezpieczneOpcjeSzukania(x.opts), pin:!!x.pin};
  }).filter(Boolean);
  return zapisane;
}
function bezpieczneOpcjeSzukania(x){
  x=(x&&typeof x==="object")?x:{};
  return {
    scope:["current","all"].includes(x.scope)?x.scope:"current",
    group:["all","bible","publication","own"].includes(x.group)?x.group:"all",
    dateFrom:/^\d{4}-\d{2}-\d{2}$/.test(x.dateFrom||"")?x.dateFrom:"",
    dateTo:/^\d{4}-\d{2}-\d{2}$/.test(x.dateTo||"")?x.dateTo:"",
    highlight:["all","has","1","2","3","4","5","6","7"].includes(String(x.highlight))?String(x.highlight):"all",
    extra:["all","fav","pin","img","edited","week"].includes(x.extra)?x.extra:"all"
  };
}

/**
 * Zapisuje kopię danych.
 * Gdy wskazano stały plik i jest do niego prawo — nadpisuje go po cichu.
 * W przeciwnym razie pobiera nowy plik z datą w nazwie, jak dotąd.
 */
async function exportJson(){
  const tekst = JSON.stringify(daneKopii());
  const uchwyt = await uchwytKopii();
  if(uchwyt){
    try{
      if(await prawoDoPliku(uchwyt, true)){
        const zapis = await uchwyt.createWritable();
        await zapis.write(tekst);
        await zapis.close();
        clearDirty();
        toastOk("Nadpisano kopię: " + (uchwyt.name || "plik"));
        return;
      }
      toast("Brak prawa do zapisu w tym pliku — pobieram nowy");
    }catch(e){
      console.warn("Nie udało się nadpisać pliku kopii", e);
      toast("Nie udało się nadpisać pliku — pobieram nowy");
    }
  }
  const _uName = (typeof pobierzNazweUzytkownika === "function") ? pobierzNazweUzytkownika() : "";
  const _uSlug = _uName ? ("-" + _uName.toLowerCase().replace(/[^a-z0-9ąćęłńóśźż]+/gi, "_").slice(0, 20)) : "";
  const name = "moje-notatki" + _uSlug + "-kopia-" + new Date().toISOString().substring(0,10) + ".json";
  saveFile(new Blob([tekst], {type:"application/json"}), name, "Kopia notatek (JSON)");
  clearDirty();
  toast("Zapisano kopię danych");
}

/* ================= CENTRUM BEZPIECZEŃSTWA DANYCH ================= */
let _bezpKontrolaCache=null;
function bezpUniewaznijKontrole(){ _bezpKontrolaCache=null; }
function bezpBajty(n){
  n=Number(n)||0;
  if(n>=1073741824) return (n/1073741824).toFixed(n>=10737418240?1:2)+" GB";
  if(n>=1048576) return (n/1048576).toFixed(n>=104857600?0:1)+" MB";
  if(n>=1024) return (n/1024).toFixed(1)+" KB";
  return n+" B";
}
function bezpStan(id,typ,tekst){
  const el=$(id); if(!el)return;
  el.className="bezp-stan"+(typ?" "+typ:""); el.textContent=tekst;
}
function bezpWynik(typ,html){
  const el=$("bezpFileResult"); if(!el)return;
  el.className="bezp-result show "+typ; el.innerHTML=html;
}
function bezpLadnaData(iso){
  if(!iso)return "";
  try{return new Date(iso).toLocaleString("pl-PL",{day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"});}catch(_){return iso;}
}
function bezpOddajKlatke(){ return new Promise(r=>setTimeout(r,0)); }
async function bezpPoliczZdjecia(lista){
  let ile=0;
  for(let i=0;i<lista.length;i++){
    ile+=((lista[i]&&lista[i].h||"").match(/<img\b/gi)||[]).length;
    if(i&&i%500===0) await bezpOddajKlatke();
  }
  return ile;
}
async function bezpPokazPamiec(){
  const det=$("bezpStorageDetail"), meter=$("bezpStorageMeter"), pasek=meter&&meter.querySelector("span");
  try{
    if(!(navigator.storage&&navigator.storage.estimate)) throw new Error("brak estimate");
    const e=await navigator.storage.estimate(), usage=+e.usage||0, quota=+e.quota||0;
    const wolne=Math.max(0,quota-usage), pct=quota?Math.min(100,Math.round(usage/quota*100)):0;
    det.innerHTML=`Zajęte: <strong>${bezpBajty(usage)}</strong>${quota?` · Wolne: <strong>${bezpBajty(wolne)}</strong> · Limit: ${bezpBajty(quota)}`:""}`;
    if(pasek)pasek.style.width=pct+"%";
    if(meter)meter.className="bezp-meter"+(pct>=90?" err":pct>=75?" warn":"");
    bezpStan("bezpStorageState",pct>=90?"err":pct>=75?"warn":"ok",quota?pct+"% zajęte":"Odczytano");
  }catch(e){
    det.textContent="Ta przeglądarka nie udostępnia dokładnych danych o zajętym i wolnym miejscu.";
    if(meter)meter.style.display="none";
    bezpStan("bezpStorageState","warn","Brak danych");
  }
}
/* Zasoby importu pobierane przy pierwszym użyciu (lista OPTIONAL w sw.js).
   Można je usunąć z cache bez ryzyka dla notatek — pobiorą się ponownie
   przy następnym imporcie. */
const BEZP_ZASOBY_IMPORTU = [
  "./lib/html2pdf.bundle.min.js",
  "./lib/smart-import/mammoth.browser.min.js",
  "./lib/smart-import/pdf.min.js",
  "./lib/smart-import/pdf.worker.min.js",
  "./lib/smart-import/tesseract.min.js",
  "./lib/smart-import/tesseract.worker.min.js",
  "./lib/smart-import/tesseract-core-lstm.wasm.js",
  "./lib/smart-import/lang/pol.traineddata.gz"
];
async function bezpPokazTrwalosc(){
  const det=$("bezpPersistDetail"); if(!det) return;
  try{
    if(!(navigator.storage && navigator.storage.persisted)) throw new Error("brak persisted");
    const trwala = await navigator.storage.persisted();
    window._pamiecTrwala = !!trwala;
    det.innerHTML = trwala
      ? "Pamięć trwała: <strong>przyznana</strong> — przeglądarka nie powinna sama usuwać danych aplikacji."
      : "Pamięć trwała: <strong>nieprzyznana</strong> — przeglądarka (zwłaszcza iOS przy dłuższym nieużywaniu) może usunąć dane witryny. <strong>Rób kopie zapasowe lub włącz synchronizację</strong>, a aplikację trzymaj pod tym samym adresem.";
  }catch(e){
    det.textContent = "Ta przeglądarka nie informuje, czy dane są chronione przed automatycznym usunięciem. Rób kopie zapasowe.";
  }
}
async function bezpRozmiarZasobowImportu(){
  if(!window.caches) return null;
  let suma=0, ile=0;
  const nazwy = await caches.keys();
  for(const nazwa of nazwy){
    const c = await caches.open(nazwa);
    for(const rel of BEZP_ZASOBY_IMPORTU){
      const res = await c.match(new URL(rel, location.href).href);
      if(res){ ile++; try{ suma += (await res.clone().blob()).size; }catch(_){} }
    }
  }
  return {suma, ile};
}
async function bezpPokazCache(){
  const det=$("bezpCacheDetail"), btn=$("bezpClearCache");
  if(!det) return;
  try{
    const r = await bezpRozmiarZasobowImportu();
    if(!r) throw new Error("brak caches");
    det.innerHTML = r.ile
      ? "Zasoby importu (PDF/OCR) w pamięci podręcznej: <strong>"+bezpBajty(r.suma)+"</strong>. Usunięcie ich nie rusza notatek — pobiorą się ponownie przy następnym imporcie."
      : "Zasoby importu (PDF/OCR) nie zajmują miejsca w pamięci podręcznej — pobiorą się przy pierwszym imporcie.";
    if(btn) btn.disabled = !r.ile;
  }catch(e){
    det.textContent = "Ta przeglądarka nie udostępnia informacji o pamięci podręcznej aplikacji.";
    if(btn) btn.disabled = true;
  }
}
async function bezpUsunZasobyImportu(){
  const btn=$("bezpClearCache"); if(btn) btn.disabled=true;
  try{
    const nazwy = await caches.keys();
    for(const nazwa of nazwy){
      const c = await caches.open(nazwa);
      for(const rel of BEZP_ZASOBY_IMPORTU){
        await c.delete(new URL(rel, location.href).href);
      }
    }
    toastOk("Usunięto zasoby importu z pamięci podręcznej");
  }catch(e){
    toastErr("Nie udało się usunąć zasobów importu");
  }
  bezpPokazCache(); bezpPokazPamiec();
}
async function odswiezCentrumBezpieczenstwa(){
  const zywe=notes.filter(n=>!n.del).length, kosz=notes.length-zywe;
  $("bezpNotes").textContent=zywe.toLocaleString("pl-PL");
  $("bezpNotesSub").textContent=kosz?kosz+" w koszu":"kosz jest pusty";
  $("bezpTags").textContent=tags.length.toLocaleString("pl-PL");
  $("bezpImages").textContent="…";
  bezpPoliczZdjecia(notes).then(n=>{if($("modalBezpieczenstwo").classList.contains("show")) $("bezpImages").textContent=n.toLocaleString("pl-PL");});
  const iso=lsGet(KP+"LastBkIso",null)||lsGet(KP+"LastBk",null), dni=backupDaysAgo(), dirty=+(lsGet(KP+"Dirty",0)||0);
  $("bezpBackup").textContent=!iso?"Brak":dni===0?"Dzisiaj":dni===1?"Wczoraj":dni+" dni temu";
  $("bezpBackupSub").textContent=!iso?"zrób pierwszą kopię":(bezpLadnaData(iso)+(dirty?" · "+dirty+" zmian poza kopią":" · aktualna"));
  bezpPokazPamiec(); bezpPokazTrwalosc(); bezpPokazCache();
}
function bezpPokazKontrole(w){
  if(!w)return;
  bezpStan("bezpDbState",w.typ,w.tytul);
  $("bezpDbDetail").innerHTML=w.html;
}
async function sprawdzBazeDanych(wymus){
  if(_bezpKontrolaCache&&!wymus){bezpPokazKontrole(_bezpKontrolaCache);return _bezpKontrolaCache;}
  const btn=$("bezpCheckDb"); if(btn)btn.disabled=true;
  bezpStan("bezpDbState","","Sprawdzam…");
  $("bezpDbDetail").textContent="Odczytuję rekordy i sprawdzam ich powiązania.";
  try{
    if(!idb) throw new Error("Trwała pamięć IndexedDB nie jest dostępna");
    const [dbNotes,dbTags,ileWersji]=await Promise.all([
      idbAll("notes"),idbAll("tags"),idb.objectStoreNames.contains("wersje")?idbCount("wersje"):Promise.resolve(0)
    ]);
    const tagIds=new Set(), guidy=new Set(); let bledneTagi=0,bledneNotatki=0,brakTagu=0,duplikaty=0;
    for(const t of dbTags){
      if(!t||!Number.isFinite(+t.id)||typeof t.name!=="string") bledneTagi++;
      else tagIds.add(+t.id);
    }
    for(let i=0;i<dbNotes.length;i++){
      const n=dbNotes[i];
      if(!n||typeof n.g!=="string"||!n.g||!Array.isArray(n.tg)){bledneNotatki++;continue;}
      if(guidy.has(n.g))duplikaty++; else guidy.add(n.g);
      for(const id of n.tg) if(!tagIds.has(+id)) brakTagu++;
      if(i&&i%500===0)await bezpOddajKlatke();
    }
    const rozneN=dbNotes.length!==notes.length, rozneT=dbTags.length!==tags.length;
    const problem=bledneTagi+bledneNotatki+brakTagu+duplikaty;
    const typ=problem?"err":(rozneN||rozneT)?"warn":"ok";
    const tytul=problem?"Wymaga uwagi":(rozneN||rozneT)?"Dane w trakcie zapisu":"Baza poprawna";
    let html=`W pamięci trwałej: <strong>${dbNotes.length.toLocaleString("pl-PL")} notatek</strong>, <strong>${dbTags.length.toLocaleString("pl-PL")} etykiet</strong> i ${ileWersji.toLocaleString("pl-PL")} historii wersji.`;
    if(problem)html+=`<br>Nieprawidłowe rekordy: ${bledneNotatki+bledneTagi}; brakujące powiązania etykiet: ${brakTagu}; duplikaty identyfikatorów: ${duplikaty}. Zrób kopię przed dalszymi zmianami.`;
    else if(rozneN||rozneT)html+=`<br>Liczba na ekranie chwilowo różni się od zapisu. Odczekaj kilka sekund i sprawdź ponownie.`;
    else html+=`<br>Odczyt kontrolny i wszystkie powiązania zakończyły się prawidłowo.`;
    _bezpKontrolaCache={typ,tytul,html}; bezpPokazKontrole(_bezpKontrolaCache); return _bezpKontrolaCache;
  }catch(e){
    _bezpKontrolaCache={typ:"err",tytul:"Nie można sprawdzić",html:`Nie udało się odczytać trwałej pamięci: <strong>${esc(e&&e.message||"nieznany błąd")}</strong>. Zrób kopię danych, jeśli aplikacja nadal je wyświetla.`};
    bezpPokazKontrole(_bezpKontrolaCache); return _bezpKontrolaCache;
  }finally{if(btn)btn.disabled=false;}
}
async function bezpSprawdzPlikKopii(file){
  const btn=$("bezpCheckBackup"); if(btn)btn.disabled=true;
  bezpWynik("warn","Sprawdzam plik — nic nie zostanie wczytane ani nadpisane…");
  try{
    if(!file)throw new Error("Nie wybrano pliku");
    if(!file.size)throw new Error("Plik jest pusty");
    if(file.size>limitKopiiJson())throw new Error(komunikatLimituKopii(file.size));
    let data; try{data=JSON.parse(await file.text());}catch(_){throw new Error("To nie jest poprawny plik JSON");}
    if(!data||typeof data!=="object"||!Array.isArray(data.notes)||!Array.isArray(data.tags))throw new Error("Plik nie ma struktury kopii JW Study");
    if(data.notes.length>MAX_NOTATEK||data.tags.length>MAX_ETYKIET)throw new Error("Plik przekracza bezpieczny limit liczby rekordów");
    const tagIds=new Set(),guidy=new Set();let bledne=0,brakTagu=0,duplikaty=0,zdjecia=0,kosz=0;
    for(const t of data.tags){if(!t||!Number.isFinite(+t.id)||typeof t.name!=="string")bledne++;else tagIds.add(+t.id);}
    for(let i=0;i<data.notes.length;i++){
      const n=data.notes[i];
      if(!n||typeof n.g!=="string"||!n.g||!Array.isArray(n.tg)){bledne++;continue;}
      if(guidy.has(n.g))duplikaty++;else guidy.add(n.g);
      for(const id of n.tg)if(!tagIds.has(+id))brakTagu++;
      zdjecia+=((n.h||"").match(/<img\b/gi)||[]).length;if(n.del)kosz++;
      if(i&&i%500===0)await bezpOddajKlatke();
    }
    if(bledne||duplikaty)throw new Error("Plik zawiera nieprawidłowe rekordy ("+(bledne+duplikaty)+")");
    const typ=brakTagu?"warn":"ok";
    bezpWynik(typ,`<strong>${esc(file.name)}</strong> jest czytelną kopią.<br>${data.notes.length.toLocaleString("pl-PL")} notatek (${kosz} w koszu), ${data.tags.length.toLocaleString("pl-PL")} etykiet i ${zdjecia.toLocaleString("pl-PL")} zdjęć.${brakTagu?`<br>Uwaga: ${brakTagu} przypisań wskazuje nieistniejącą etykietę.`:""}<br><b>Plik został tylko sprawdzony — nie wczytano go.</b>`);
  }catch(e){bezpWynik("err",`Nie można uznać pliku za poprawną kopię: <strong>${esc(e&&e.message||"nieznany błąd")}</strong>.`);}
  finally{if(btn)btn.disabled=false;const inp=$("bezpBackupInput");if(inp)inp.value="";}
}
function otworzCentrumBezpieczenstwa(){
  openModal("modalBezpieczenstwo");
  const r=$("bezpFileResult"); if(r)r.className="bezp-result";
  odswiezCentrumBezpieczenstwa(); sprawdzBazeDanych(false);
}
$("btnBackup").onclick=otworzCentrumBezpieczenstwa;
$("bezpCheckDb").onclick=()=>sprawdzBazeDanych(true);
$("bezpClearCache").onclick=()=>bezpUsunZasobyImportu();
$("bezpMakeBackup").onclick=async()=>{await exportJson();setTimeout(()=>{odswiezCentrumBezpieczenstwa();bezpWynik("ok","Kopia została przygotowana. Zachowaj plik poza tym urządzeniem — najlepiej także w iCloud, OneDrive lub Dysku Google.");},120);};
$("bezpCheckBackup").onclick=()=>$("bezpBackupInput").click();
$("bezpBackupInput").onchange=e=>bezpSprawdzPlikKopii(e.target.files&&e.target.files[0]);
/* ===== SCALANIE KOPII (dołącz brakujące, zachowaj to, co masz) =====
   Etykiety i sekcje z innego urządzenia mogą mieć INNE numery, więc dopasowujemy je
   po nazwie i przenumerowujemy w wczytywanych notatkach. */
/* takeLayout=true → przenosi też UKŁAD: przypisanie etykiet do sekcji, kolory i kolejność.
   Dzięki temu porządek zrobiony na jednym urządzeniu pojawia się na pozostałych. */
/**
 * @param {Object} data  wczytana kopia
 * @param {boolean} takeLayout  przenieś też układ etykiet
 * @param {boolean} [nadpisuj]  nadpisz notatki o tym samym identyfikatorze
 *   NIEZALEŻNIE od dat. Potrzebne, gdy powtarzasz przenoszenie z innego programu:
 *   data zmiany pochodzi wtedy ze źródła i się nie zmienia, więc bez tego
 *   poprawiona treść nigdy by nie weszła.
 */
function mergeBackup(data, takeLayout, nadpisuj){
  const st = {notesAdded:0, notesUpdated:0, notesKept:0, tagsAdded:0, secAdded:0, tabsAdded:0, zakSekAdded:0, organized:0};

  // 1) Sekcje — dopasuj po nazwie
  const secMap = {};
  (Array.isArray(data.sections)?data.sections:[]).forEach(s=>{
    let mine = sections.find(x=>norm(x.name)===norm(s.name));
    if(!mine){
      mine = {id:nextSecId(), name:s.name, ord:(s.ord??sections.length), open:true, color:s.color};
      sections.push(mine);
      st.secAdded++;
    } else if(takeLayout){
      if(s.color) mine.color = s.color;
      if(s.ord !== undefined) mine.ord = s.ord;
    }
    secMap[s.id] = mine.id;
  });

  // 2) Etykiety — dopasuj po nazwie, przenieś też projekty Centrum (cproj)
  const tagMap = {};
  (data.tags||[]).forEach(t=>{
    let mine = tags.find(x=>norm(x.name)===norm(t.name));
    if(!mine){
      if(!nadpisuj && deletedTagNames.includes(t.name)){ return; }
      if(nadpisuj && deletedTagNames.includes(t.name)){
        deletedTagNames = deletedTagNames.filter(x=>x!==t.name);
        saveDeletedTags();
      }
      mine = {id: nastepnyNumer(tags), name:t.name, color:t.color, nw:true};
      if(t.cproj) mine.cproj = true;
      if(t.sec !== undefined && secMap[t.sec] !== undefined) mine.sec = secMap[t.sec];
      if(t.ord !== undefined) mine.ord = t.ord;
      tags.push(mine);
      st.tagsAdded++;
    } else {
      if(t.cproj) mine.cproj = true;
      if(takeLayout){
        const wantSec = (t.sec !== undefined && secMap[t.sec] !== undefined) ? secMap[t.sec] : undefined;
        if(wantSec !== undefined && mine.sec !== wantSec){ mine.sec = wantSec; st.organized++; }
        else if(wantSec === undefined && mine.sec !== undefined && data.sections){ delete mine.sec; st.organized++; }
        if(t.color && t.color !== mine.color) mine.color = t.color;
        if(t.ord !== undefined) mine.ord = t.ord;
      }
    }
    tagMap[t.id] = mine.id;
  });

  // 3) Zakładki publikacji — dopasuj po parze (publikacja, nazwa)
  const tabMap = {};
  if(typeof pubTabs !== "undefined"){
    (Array.isArray(data.pubTabs)?data.pubTabs:[]).forEach(t=>{
      if(!t || !t.ks || !t.name) return;
      let mine = pubTabs.find(x=>x.ks===t.ks && norm(x.name)===norm(t.name));
      if(!mine){
        mine = {id: nastepnyNumer(pubTabs), ks:t.ks, name:t.name,
                ord:(t.ord!==undefined?t.ord:pubTabs.filter(x=>x.ks===t.ks).length)};
        pubTabs.push(mine);
        st.tabsAdded = (st.tabsAdded||0)+1;
      } else if(takeLayout && t.ord !== undefined){
        mine.ord = t.ord;
      }
      tabMap[t.id] = mine.id;
    });
    if(st.tabsAdded && typeof savePubTabs === "function") savePubTabs();
  }

  // 3b) Zakładki sekcji
  const zakMap = {};
  if(typeof secTabs !== "undefined"){
    (Array.isArray(data.secTabs)?data.secTabs:[]).forEach(z=>{
      if(!z || !z.name) return;
      const docelowaSekcja = (z.sec!==undefined && secMap[z.sec]!==undefined) ? secMap[z.sec] : z.sec;
      let mine = secTabs.find(x=>x.sec===docelowaSekcja && norm(x.name)===norm(z.name));
      if(!mine){
        mine = {id: nastepnyNumer(secTabs), sec: docelowaSekcja, name: z.name,
                ord: (z.ord!==undefined ? z.ord : secTabs.filter(x=>x.sec===docelowaSekcja).length)};
        if(z.color) mine.color = z.color;
        secTabs.push(mine);
        st.zakSekAdded = (st.zakSekAdded||0)+1;
      } else if(takeLayout){
        if(z.ord !== undefined) mine.ord = z.ord;
        if(z.color) mine.color = z.color;
      }
      zakMap[z.id] = mine.id;
    });
    if(st.zakSekAdded && typeof saveSecTabs === "function") saveSecTabs();
  }

  // 3c) Etykiety przypisane do zakładek sekcji
  (Array.isArray(data.tags)?data.tags:[]).forEach(t=>{
    if(t.stb===undefined || tagMap[t.id]===undefined) return;
    const moja = tags.find(x=>x.id===tagMap[t.id]);
    if(moja && zakMap[t.stb]!==undefined) moja.stb = zakMap[t.stb];
  });

  // 3d) Szablony
  if(typeof szablony !== "undefined" && Array.isArray(data.szablony)){
    let doszlo = 0;
    data.szablony.forEach(z=>{
      if(!z || typeof z!=="object") return;
      const nazwa = typeof z.nazwa==="string" ? z.nazwa.trim() : "";
      if(!nazwa) return;
      if(szablony.some(x=>norm(x.nazwa)===norm(nazwa))) return;
      szablony.push({
        id: nastepnyNumer(szablony),
        typ: z.typ==="fragment"?"fragment":"template",
        nazwa: nazwa.slice(0,60),
        tytul: typeof z.tytul==="string" ? z.tytul.slice(0,200) : "",
        tresc: typeof z.tresc==="string" ? z.tresc.slice(0,20000) : "",
        ord: szablony.length * 10
      });
      doszlo++;
    });
    if(doszlo){ saveSzablony(); st.szablonyAdded = doszlo; }
  }

  // 3e) Układ Centrum
  if(takeLayout && (data.centrumLayout || (data.centrum && data.centrum.layout))){
    try{
      const cl = data.centrumLayout || (data.centrum && data.centrum.layout);
      if(typeof centrZapiszUklad === "function") centrZapiszUklad(cl);
      else {
        const json = JSON.stringify(cl);
        lsSet(KP + "CentrumUklad306", json);
        lsSet("jw_centr_uklad_v1", json);
        lsSet("jws_centrum_layout_306", json);
      }
    }catch(_){}
  }

  // 4) Notatki — identyfikator, data zmiany oraz zachowanie Centrum (cenq, ceni, pwt, rb)
  const byG = {};
  notes.forEach(n=>byG[n.g]=n);
  const changed = [];

  (Array.isArray(data.notes)?data.notes:[]).forEach(inc=>{
    const mapped = {...inc, tg:(inc.tg||[]).map(id=>tagMap[id]).filter(v=>v!==undefined)};
    if(mapped.ptb !== undefined){
      if(tabMap[mapped.ptb] !== undefined) mapped.ptb = tabMap[mapped.ptb];
      else delete mapped.ptb;
    }
    if(mapped.stb !== undefined){
      if(zakMap[mapped.stb] !== undefined) mapped.stb = zakMap[mapped.stb];
      else delete mapped.stb;
    }
    const mine = byG[inc.g];
    if(!mine){
      notes.push(mapped);
      changed.push(mapped);
      st.notesAdded++;
      return;
    }
    const a = (mapped.mo || "");
    const b = (mine.mo || "");
    if(nadpisuj || a > b){
      Object.assign(mine, mapped);
      changed.push(mine);
      st.notesUpdated++;
    } else {
      // WAŻNE: Przeniesienie statusów Centrum Studium, zakładek i powtórek nawet gdy data notatki jest taka sama!
      let zaktualizowano = false;
      if(mapped.cenq && mine.cenq !== mapped.cenq){ mine.cenq = mapped.cenq; zaktualizowano = true; }
      if(mapped.ceni && mine.ceni !== mapped.ceni){ mine.ceni = mapped.ceni; zaktualizowano = true; }
      if(mapped.pwt && JSON.stringify(mine.pwt) !== JSON.stringify(mapped.pwt)){ mine.pwt = mapped.pwt; zaktualizowano = true; }
      if(mapped.rb && Array.isArray(mapped.rb) && (!mine.rb || !mine.rb.length)){ mine.rb = mapped.rb; zaktualizowano = true; }
      if(mapped.ptb !== undefined && mine.ptb !== mapped.ptb){ mine.ptb = mapped.ptb; zaktualizowano = true; }
      if(mapped.stb !== undefined && mine.stb !== mapped.stb){ mine.stb = mapped.stb; zaktualizowano = true; }
      if(zaktualizowano){
        changed.push(mine);
        st.notesUpdated++;
      } else {
        st.notesKept++;
      }
    }
  });

  return {st, changed};
}
/**
 * Obsługa wybranego pliku kopii JSON: sprawdzenie formatu, przepuszczenie przez sito
 * i pytanie o sposób wczytania (dołącz, dołącz z układem, zastąp wszystko).
 * @param {Event} e  zdarzenie zmiany pola wyboru pliku
 */
async function handleJsonFile(e){
  const f=e.target.files[0]; e.target.value="";
  if(!f) return;
  let tekstPliku;
  try{
    if(f.size > limitKopiiJson())
      throw new Error(komunikatLimituKopii(f.size));
    if(f.size === 0) throw new Error("Plik jest pusty");
    tekstPliku = await f.text();
  }catch(err){ toastErr("Nie wczytano kopii: "+err.message); return; }
  return wczytajKopieZTekstu(tekstPliku);
}

/**
 * Wczytanie kopii z gotowego tekstu.
 *
 * Wydzielone z obsługi pliku, bo na telefonie plik bywa nieosiągalny: aplikacja
 * uruchomiona z ikony na ekranie głównym nie zawsze dogaduje się z wyborem
 * pliku, a przeniesienie z OneNote kończy się tekstem, który łatwiej wkleić niż
 * zapisać i odszukać. Ta sama droga, to samo sprawdzanie — inne tylko wejście.
 */
async function wczytajKopieZTekstu(tekstPliku){
  let data;
  try{
    if(!idb && typeof otworzBaze === "function"){
      try { await otworzBaze(); } catch(_) {}
    }
    if(!idb){ pokazBrakPamieci(); throw bladBrakuPamieci(); }
    const f = {size: (tekstPliku||"").length};
    if(f.size > limitKopiiJson())
      throw new Error(komunikatLimituKopii(f.size));
    const tekst = (tekstPliku||"").trim();
    if(!tekst) throw new Error("Nie ma czego wczytać — plik jest pusty");
    try{ data = JSON.parse(tekst); }
    catch(e){ throw new Error("To nie jest poprawny plik formatu JSON (błąd składni)"); }
    if(!data || typeof data!=="object") throw new Error("Plik nie zawiera obiektu lub listy notatek");

    // Elastyczna normalizacja formatów (obsługa tablicy [], {notes:[]}, {notatki:[]}, {items:[]}, {data:[]}, itp.)
    if(Array.isArray(data)){
      data = { notes: data, tags: [] };
    } else {
      if(!Array.isArray(data.notes)){
        if(Array.isArray(data.notatki)) data.notes = data.notatki;
        else if(Array.isArray(data.items)) data.notes = data.items;
        else if(Array.isArray(data.data)) data.notes = data.data;
        else if(Array.isArray(data.cards)) data.notes = data.cards;
        else if(Array.isArray(data.records)) data.notes = data.records;
        else data.notes = [];
      }
      if(!Array.isArray(data.tags)){
        if(Array.isArray(data.etykiety)) data.tags = data.etykiety;
        else if(Array.isArray(data.categories)) data.tags = data.categories;
        else data.tags = [];
      }
    }

    // Normalizacja pól notatek
    let noteIdx = 1;
    data.notes = (data.notes || []).map(n => {
      if(!n || typeof n !== "object") return null;
      const c = Object.assign({}, n);
      if(c.title !== undefined && !c.t) c.t = c.title;
      if(c.tytul !== undefined && !c.t) c.t = c.tytul;
      if(c.name !== undefined && !c.t) c.t = c.name;
      if(c.subject !== undefined && !c.t) c.t = c.subject;

      if(c.content !== undefined && !c.c) c.c = c.content;
      if(c.tresc !== undefined && !c.c) c.c = c.tresc;
      if(c.body !== undefined && !c.c) c.c = c.body;
      if(c.text !== undefined && !c.c) c.c = c.text;

      if(c.html !== undefined && !c.h) c.h = c.html;

      if(!c.g){
        c.g = c.id || c.guid || c.uuid || c.key || ("note_" + Date.now() + "_" + (noteIdx++) + "_" + Math.random().toString(36).slice(2, 6));
      }
      return c;
    }).filter(Boolean);

    // Normalizacja pól etykiet
    let tagIdx = 1;
    data.tags = (data.tags || []).map(t => {
      if(!t || typeof t !== "object") return null;
      const copy = Object.assign({}, t);
      if(copy.name === undefined && copy.nazwa !== undefined) copy.name = copy.nazwa;
      if(copy.name === undefined && copy.title !== undefined) copy.name = copy.title;
      if(copy.id === undefined) copy.id = tagIdx++;
      return copy;
    }).filter(Boolean);

    // Sito na wejściu: uszkodzone rekordy odpadają, zanim trafią do aplikacji
    data.notes = sanitizeNotes(data.notes, "wczytana kopia", true);
    data.tags  = sanitizeTags(data.tags, "wczytana kopia", true);

    if(Array.isArray(data.sections)) data.sections = data.sections.filter(sek=>{
      if(!sek || typeof sek!=="object") return false;
      if(typeof sek.name!=="string" || !sek.name.trim()) return false;
      if(sek.color!=null && !kolorBezpieczny(sek.color)) delete sek.color;
      return true;
    });
    if(Array.isArray(data.pubTabs)) data.pubTabs = data.pubTabs.filter(z=>
      z && typeof z==="object" && typeof z.name==="string" && z.name.trim());
    if(Array.isArray(data.secTabs)) data.secTabs = data.secTabs.filter(z=>{
      if(!z || typeof z!=="object" || typeof z.name!=="string" || !z.name.trim()) return false;
      if(!isFinite(Number(z.id))) return false;
      if(z.color!=null && !kolorBezpieczny(z.color)) delete z.color;
      return true;
    });
    data.searchSaved = bezpieczneWyszukiwania(data);
    data.searchOpts = bezpieczneOpcjeSzukania(data.searchOpts);
    data.searchMode = data.searchMode==="exact" ? "exact" : "smart";

    if(Array.isArray(data.szablony)) data.szablony = data.szablony.reduce((lista, z)=>{
      if(!z || typeof z!=="object") return lista;
      const nazwa = typeof z.nazwa==="string" ? z.nazwa.trim() : "";
      if(!nazwa) return lista;
      lista.push({
        id: isFinite(Number(z.id)) ? Number(z.id) : lista.length+1,
        typ: z.typ==="fragment"?"fragment":"template",
        nazwa: nazwa.slice(0,60),
        tytul: typeof z.tytul==="string" ? z.tytul.slice(0,200) : "",
        tresc: typeof z.tresc==="string" ? z.tresc.replace(/<[^>]*>/g,"").slice(0,20000) : "",
        ord: isFinite(Number(z.ord)) ? Number(z.ord) : lista.length*10
      });
      return lista;
    }, []);

    if(data.notes.length > MAX_NOTATEK)
      throw new Error("Plik zawiera "+data.notes.length+" notatek, a dopuszczalne jest do "+MAX_NOTATEK);
    if(data.tags.length > MAX_ETYKIET)
      throw new Error("Plik zawiera "+data.tags.length+" etykiet, a dopuszczalne jest do "+MAX_ETYKIET);
    const ileZakladek = (data.pubTabs||[]).length + (data.secTabs||[]).length;
    if(ileZakladek > MAX_ZAKLADEK)
      throw new Error("Plik zawiera "+ileZakladek+" zakładek, a dopuszczalne jest do "+MAX_ZAKLADEK);
    if((data.szablony||[]).length > MAX_SZABLONOW)
      throw new Error("Plik zawiera "+data.szablony.length+" szablonów, a dopuszczalne jest do "+MAX_SZABLONOW);
    if(!data.notes.length && !data.tags.length)
      throw new Error("Plik nie zawiera ani jednej czytelnej notatki lub etykiety");
  }catch(err){
    console.error("Błąd wczytywania kopii:", err);
    if(typeof toastErr === "function") toastErr("Nie wczytano kopii: "+err.message);
    else alert("Nie wczytano kopii: "+err.message);
    return;
  }

  const incoming=(data.notes||[]).filter(n=>!n.del).length;
  const mineCount=notes.filter(n=>!n.del).length;
  const hasLayout = (Array.isArray(data.sections) && data.sections.length)
    || (Array.isArray(data.secTabs) && data.secTabs.length)
    || (data.tags||[]).some(t=>t.sec!==undefined||t.stb!==undefined||t.color);
  const choice = await askChoice("Wczytanie kopii danych",
    `<p class="ch-lead">W pliku: <b>${incoming}</b> notatek · na tym urządzeniu: <b>${mineCount}</b></p>`+
    `<dl class="ch-opts">`+
    `<dt>Dołącz + układ</dt><dd>Dokłada notatki i przenosi cały porządek: sekcje, przypisania, kolory oraz zakładki sekcji i publikacji. Wybierz, żeby na wszystkich urządzeniach było tak samo.</dd>`+
    `<dt>Dołącz (same notatki)</dt><dd>Dokłada tylko treść. Układ etykiet na tym urządzeniu zostaje bez zmian.</dd>`+
    `<dt>Dołącz + nadpisz istniejące</dt><dd>Jak wyżej, ale notatki, które już masz, dostają treść z pliku — nawet gdy daty są takie same. Wybierz, gdy <b>powtarzasz przenoszenie z innego programu</b> i chcesz poprawioną wersję.</dd>`+
    `<dt class="ch-danger">Zastąp wszystko</dt><dd>Usuwa obecne dane i wstawia zawartość pliku. <b>Tego nie da się cofnąć.</b></dd>`+
    `</dl>`,
    /* Kolejność od tego, co wybiera się najczęściej, po działanie nieodwracalne.
       Przyciski układają się w pionie, więc kolejność w tablicy = kolejność na ekranie. */
    [{label:"Dołącz + układ", value:"mergeLayout", style:"primary"},
     {label:"Dołącz + nadpisz istniejące", value:"mergeNadpisz"},
     {label:"Dołącz (same notatki)", value:"merge"},
     {label:"Zastąp wszystko", value:"replace", style:"danger"},
     {label:"Anuluj", value:"cancel"}]);
  if(choice==="cancel" || !choice) return;

  try{
    if(choice==="merge" || choice==="mergeLayout" || choice==="mergeNadpisz"){
      const {st, changed} = mergeBackup(data, choice!=="merge", choice==="mergeNadpisz");
      sortTags();
      if(idb){
        await idbBulkChunked("tags", tags);
        if(changed.length) await idbBulkChunked("notes", changed);
        saveSections();
        if(typeof savePubTabs==="function") savePubTabs();   // zakładki publikacji z kopii
      }
      let stCentrum = null;
      if((data.centrum || data.centrumLayout) && typeof _centrImportDanych === "function"){
        try {
          const cPayload = data.centrum || (data.centrumLayout ? { layout: data.centrumLayout } : null);
          stCentrum = _centrImportDanych(cPayload, choice);
        } catch(eCentr){ console.warn("Błąd importu centrum:", eCentr); }
      }
      if(data.userName && typeof ustawNazweUzytkownika === "function"){
        if(!pobierzNazweUzytkownika()){
          ustawNazweUzytkownika(data.userName, true);
        }
      }
      if(data.userAvatar && typeof ustawZdjecieUzytkownika === "function"){
        if(!pobierzZdjecieUzytkownika()){
          ustawZdjecieUzytkownika(data.userAvatar, true);
        }
      }
      const kontrolaM = idb ? await sprawdzZapis(notes.length, tags.length) : null;
      renderAll();
      /* Do tablicy trafiło naraz dużo notatek — pamięć podręczna szukania
         buduje się od nowa w bezczynności, a nie przy pierwszym klawiszu. */
      setTimeout(()=>{
        if(!(typeof uruchomIndeksWorkerSzukania==="function" && uruchomIndeksWorkerSzukania()) && typeof rozgrzejCacheSzukania==="function") rozgrzejCacheSzukania();
      },300);
      showInfo("Kopia dołączona",
        (kontrolaM
          ? (kontrolaM.zgadza
              ? `<p class="ch-lead">Zapisano i sprawdzono: <b>${kontrolaM.notatki}</b> notatek · <b>${kontrolaM.etykiety}</b> etykiet</p>`
              : `<p class="ch-lead" style="color:#c0392b">Uwaga: w bazie jest <b>${kontrolaM.notatki}</b> notatek zamiast <b>${notes.length}</b>. Sprawdź miejsce na urządzeniu.</p>`)
          : "")+
        `• Nowych notatek: <b>${st.notesAdded}</b><br>`+
        `• Zaktualizowanych (nowsza wersja z pliku): <b>${st.notesUpdated}</b><br>`+
        `• Zachowanych bez zmian (Twoja wersja nowsza lub taka sama): <b>${st.notesKept}</b><br>`+
        (st.notesKept && !st.notesUpdated
          ? `<br><b>Nic się nie zmieniło?</b> Notatki z pliku miały tę samą datę co Twoje, `+
            `więc zostały pominięte. Jeśli chcesz wersję z pliku, wczytaj go ponownie `+
            `i wybierz <b>„Dołącz + nadpisz istniejące"</b>.<br>`
          : "")+
        `• Nowych etykiet: <b>${st.tagsAdded}</b>${st.secAdded?` · sekcji: <b>${st.secAdded}</b>`:""}`+
        (st.tabsAdded?`<br>• Nowych zakładek w publikacjach: <b>${st.tabsAdded}</b>`:"")+
        (st.zakSekAdded?`<br>• Nowych zakładek w sekcjach: <b>${st.zakSekAdded}</b>`:"")+
        (stCentrum && stCentrum.dniMerged ? `<br>• Dni w planach czytania: <b>+${stCentrum.dniMerged}</b>` : "")+
        (stCentrum && stCentrum.tematyMerged ? `<br>• Tematów studium: <b>+${stCentrum.tematyMerged}</b>` : "")+
        (choice==="mergeLayout" ? `<br>• Etykiet uporządkowanych wg układu z pliku: <b>${st.organized}</b>` : ""));
      return;
    }
    /* ===== ZASTĄP WSZYSTKO =====
       Kolejność jest tu istotna. Najpierw przygotowujemy komplet nowych danych,
       potem zapisujemy je do bazy JEDNĄ transakcją, a dopiero po jej udanym
       zakończeniu podmieniamy to, co widać na ekranie.

       Wcześniej było odwrotnie: pamięć podmieniana od razu, baza czyszczona
       osobno, zapis osobno. Gdy zapis padł, na urządzeniu zostawała pusta baza,
       a na ekranie dane, które po odświeżeniu znikały. Teraz nieudany zapis
       nie rusza ani bazy, ani ekranu. */
    const noweNotes = data.notes;
    const noweTags  = data.tags;
    const noweSekcje = (Array.isArray(data.sections)?data.sections:[])
      .filter(x=>x&&typeof x==="object"&&isFinite(Number(x.id))&&typeof x.name==="string");
    const noweZakladki = (Array.isArray(data.pubTabs)?data.pubTabs:[])
      .filter(x=>x&&typeof x==="object"&&x.ks&&typeof x.name==="string"&&x.name.trim());
    const noweZakladkiSekcji = (Array.isArray(data.secTabs)?data.secTabs:[])
      .filter(x=>x&&typeof x==="object"&&typeof x.name==="string"&&x.name.trim());
    /* Szablony też są zawartością kopii. Wcześniej ta droga ich nie ruszała:
       po „Zastąp wszystko" wszystko było z pliku, a szablony zostawały stare —
       czyli z urządzenia, którego reszty danych już nie ma. */
    const noweSzablony = Array.isArray(data.szablony) ? data.szablony : [];

    let kontrola = null;
    if(idb){
      await idbZastapWszystko(noweNotes, noweTags, noweSekcje, noweZakladki,
                              noweZakladkiSekcji, noweSzablony,
                              Array.isArray(data.deletedTags)?data.deletedTags:[],
                              Array.isArray(data.deletedGuids)?data.deletedGuids:[]);
      kontrola = await sprawdzZapis(noweNotes.length, noweTags.length);
      if(kontrola && !kontrola.zgadza){
        showInfo("Zapis niepełny",
          `Do bazy trafiło <b>${kontrola.notatki}</b> notatek i <b>${kontrola.etykiety}</b> etykiet, `+
          `a plik zawierał <b>${noweNotes.length}</b> i <b>${noweTags.length}</b>.<br><br>`+
          `Dane na ekranie <b>nie zostały podmienione</b>. Najczęstsza przyczyna to brak miejsca `+
          `na urządzeniu — zwolnij je i spróbuj ponownie.`);
        return;
      }
    }
    // dopiero teraz, po potwierdzonym zapisie, podmieniamy to, co widać
    /* Zapis do bazy zrobiła już transakcja wyżej — tutaj tylko zrównujemy z nią
       pamięć aplikacji. Żadnego save…() z osobna: to właśnie osobny zapis
       zakładek sekcji wyłamywał je z „wszystko albo nic". */
    notes = noweNotes; tags = noweTags; sections = noweSekcje;
    if(typeof pubTabs!=="undefined")  pubTabs  = noweZakladki;
    if(typeof secTabs!=="undefined")  secTabs  = noweZakladkiSekcji;
    if(typeof szablony!=="undefined"){ szablony = noweSzablony;
      if(typeof rysujSzablony==="function") rysujSzablony(); }
    if(typeof storeSavedSearches==="function"){
      storeSavedSearches(Array.isArray(data.searchSaved)?data.searchSaved:[]);
      searchMode=data.searchMode==="exact"?"exact":"smart";
      searchOpts=bezpieczneOpcjeSzukania(data.searchOpts);
      lsSet(KP+"SearchMode",searchMode); lsSet(KP+"SearchOpts",JSON.stringify(searchOpts));
    }
    if((data.centrum || data.centrumLayout) && typeof _centrImportDanych === "function"){
      try {
        const cPayload = data.centrum || (data.centrumLayout ? { layout: data.centrumLayout } : null);
        _centrImportDanych(cPayload, "replace");
      } catch(eCentr){ console.warn("Błąd importu centrum:", eCentr); }
    }
    if(data.userName && typeof ustawNazweUzytkownika === "function"){
      ustawNazweUzytkownika(data.userName, true);
    }
    if(data.userAvatar && typeof ustawZdjecieUzytkownika === "function"){
      ustawZdjecieUzytkownika(data.userAvatar, true);
    }
    renderAll();
    /* Do tablicy trafiło naraz dużo notatek — pamięć podręczna szukania
       buduje się od nowa w bezczynności, a nie przy pierwszym klawiszu. */
    setTimeout(()=>{
      if(!(typeof uruchomIndeksWorkerSzukania==="function" && uruchomIndeksWorkerSzukania()) && typeof rozgrzejCacheSzukania==="function") rozgrzejCacheSzukania();
    },300);
    showInfo("Zastąpiono dane",
      `Zapisano i sprawdzono w bazie urządzenia:<br>`+
      `• Notatek: <b>${kontrola ? kontrola.notatki : noweNotes.length}</b><br>`+
      `• Etykiet: <b>${kontrola ? kontrola.etykiety : noweTags.length}</b>`+
      (noweSekcje.length ? `<br>• Sekcji: <b>${noweSekcje.length}</b>` : "")+
      (noweZakladki.length ? `<br>• Zakładek w publikacjach: <b>${noweZakladki.length}</b>` : "")+
      (noweZakladkiSekcji.length ? `<br>• Zakładek w sekcjach: <b>${noweZakladkiSekcji.length}</b>` : "")+
      (noweSzablony.length ? `<br>• Szablonów: <b>${noweSzablony.length}</b>` : "")+
      (data.centrum ? `<br>• Dane Centrum Studium i Planów: <b>przywrócone</b>` : "")+
      (kontrola ? "" : "<br><br><i>Baza urządzenia niedostępna — dane działają do zamknięcia karty.</i>"));
  }catch(err){
    console.warn("Wczytywanie kopii nie powiodło się", err);
    showInfo("Nie udało się wczytać kopii",
      `${esc(err && err.message ? err.message : String(err))}<br><br>`+
      `<b>Dotychczasowe dane pozostały nietknięte</b> — zapis odbywa się w całości albo wcale.`);
  }
}


/* Rejestr wejsc modulu dla zaczepow w rdzeniu (index.html). */
window.__modulPlikow = {
  openFilePicker, otworzSmartImport, startExport, exportJson, shareBackup,
  otworzCentrumBezpieczenstwa, exportTagWord, exportTagPdf,
  uruchomEksportPojedynczejNotatki, printNote, exportNotePdf,
  otworzModalUdostepnijZeStylem, otworzEksportWynikow
};
window.__modulPlikowGotowy = true;
