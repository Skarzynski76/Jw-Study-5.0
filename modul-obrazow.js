/* ==========================================================================
   JW Study — modul-obrazow.js (v875; etap 7 podzialu monolitu — v874)
   Narzedzia obrazow (pasek rozmiaru/oblewania, przenoszenie i przeciaganie
   zdjecia, wstawianie i kompresja), odtwarzacze audio/wideo i dyktafon
   oraz kolorowanie zaznaczen.

   Ten plik NIE laduje sie przy starcie aplikacji. Rdzen (index.html)
   wczytuje go leniwie przy pierwszym uzyciu tych narzedzi (albo w tle
   przy pierwszym wejsciu w edycje notatki), w wersji zgodnej z APP_BUILD
   (?v=...), razem ze style-obrazy.css. Po pierwszym uzyciu service
   worker trzyma go w cache urzadzenia (lista OPTIONAL w sw.js), wiec
   offline dziala jak dotad. Pierwsze uzycie bez internetu pokazuje
   czytelny komunikat w rdzeniu, a nie blad.

   Funkcje dziela globalna przestrzen nazw z rdzeniem, tak jak wczesniej
   w jednym pliku. W rdzeniu zostaly: edytor i zapis (toggleEdit,
   sanitize, htmlToPlain, captureRange, handler focusout), wklejanie
   tekstu, caretRangeFromPoint (rysik) i const hlBar. Mechanizm fokusu
   i klawiatury (v856-v858) oraz format danych bez zmian.
   ========================================================================== */
/* ==========================================================================
   JW Study — images.js
   Obrazy w notatce: rozmiar, oblewanie tekstem, wstawianie dotykiem
   ========================================================================== */
"use strict";
/* ===== pasek narzędzi obrazu (rozmiar / oblewanie tekstem — jak w Wordzie) ===== */
let selImg = null;
function imgFigure(img){return img&&img.closest?img.closest("figure.note-figure"):null;}
function imgLayoutTarget(img){return imgFigure(img)||img;}
function imgMoveNode(img){return imgFigure(img)||img;}
function imgUstawWyrownanie(img,klasa){
  const cel=imgLayoutTarget(img);["img-left","img-right","img-center","img-inline"].forEach(c=>cel.classList.remove(c));cel.classList.add(klasa);
  if(cel!==img)["img-left","img-right","img-center","img-inline"].forEach(c=>img.classList.remove(c));
}
function imgObroc(img,kier){
  const klasy=["","img-rot-90","img-rot-180","img-rot-270"];let i=klasy.findIndex(c=>c&&img.classList.contains(c));if(i<0)i=0;
  klasy.slice(1).forEach(c=>img.classList.remove(c));i=(i+(kier>0?1:3))%4;if(klasy[i])img.classList.add(klasy[i]);
  commitLiveEdit(img.closest(".ncontent"));showImgBar(img);
}
async function imgPodpis(img){
  const dotychczas=imgFigure(img)?.querySelector("figcaption")?.textContent||"";
  const txt=await askText({title:"Podpis ilustracji",value:dotychczas,placeholder:"Krótki opis ilustracji",okLabel:"Zapisz"});if(txt===null)return;
  let fig=imgFigure(img);
  if(!fig){
    fig=document.createElement("figure");fig.className="note-figure";
    const al=["img-left","img-right","img-center","img-inline"].find(c=>img.classList.contains(c))||"img-center";fig.classList.add(al);
    fig.style.width=img.style.width||"60%";img.parentNode.insertBefore(fig,img);fig.appendChild(img);
    ["img-left","img-right","img-center","img-inline"].forEach(c=>img.classList.remove(c));img.style.width="100%";
  }
  let cap=fig.querySelector("figcaption");if(!txt){if(cap)cap.remove();}else{if(!cap){cap=document.createElement("figcaption");fig.appendChild(cap);}cap.textContent=txt;img.alt=txt;}
  commitLiveEdit(img.closest(".ncontent"));showImgBar(img);toast(txt?"Dodano podpis":"Usunięto podpis");
}
let _imgBarScrollBound = false;
function _onImgBarScroll(){
  if(selImg && $("imgBar") && $("imgBar").style.display === "flex") showImgBar(selImg);
}
function _onImgBarHideEvent(){
  if(selImg && selImg.isConnected){
    const update = ()=>{
      if(selImg && selImg.isConnected){
        repositionImgBar(selImg);
        positionHandles(selImg);
      } else {
        hideImgBar();
      }
    };
    requestAnimationFrame(update);
    setTimeout(update, 100);
    setTimeout(update, 350);
  } else {
    hideImgBar();
  }
}
function _bindImgBarListeners(wlacz){
  if(wlacz && !_imgBarScrollBound){
    addEventListener("scroll", _onImgBarScroll, {capture:true, passive:true});
    addEventListener("resize", _onImgBarHideEvent);
    addEventListener("orientationchange", _onImgBarHideEvent);
    _imgBarScrollBound = true;
  }else if(!wlacz && _imgBarScrollBound){
    removeEventListener("scroll", _onImgBarScroll, {capture:true, passive:true});
    removeEventListener("resize", _onImgBarHideEvent);
    removeEventListener("orientationchange", _onImgBarHideEvent);
    _imgBarScrollBound = false;
  }
}
function repositionImgBar(img){
  const bar = $("imgBar"); if(!bar || bar.style.display !== "flex") return;
  const targetImg = img || selImg; if(!targetImg || !targetImg.isConnected) return;
  const r = targetImg.getBoundingClientRect();
  const bw = bar.offsetWidth || 320, bh = bar.offsetHeight || 44;
  const _ob = (typeof widocznyObszar==="function") ? widocznyObszar()
            : {lewo:0, gora:0, prawo:innerWidth, dol:innerHeight, szer:innerWidth};
  bar.style.left = Math.max(_ob.lewo + 8, Math.min(r.left, _ob.prawo - bw - 8)) + "px";
  let top = r.top - bh - 8; if(top < 8) top = r.bottom + 8;
  bar.style.top = Math.max(_ob.gora + 8, Math.min(top, _ob.dol - bh - 8)) + "px";
}
function showImgBar(img){
  selImg = img;
  document.querySelectorAll(".ncontent img.imgsel").forEach(i=>{ if(i!==img) i.classList.remove("imgsel"); });
  img.classList.add("imgsel");
  const bar = $("imgBar"); bar.style.display = "flex";
  _bindImgBarListeners(true);
  repositionImgBar(img);
  const si = document.getElementById("imgSize");
  if(si){
    const cel=imgLayoutTarget(img);let wv = parseInt(cel.style.width);
    if(!wv){ const pw = cel.parentElement ? cel.parentElement.getBoundingClientRect().width : 1; wv = Math.round(cel.getBoundingClientRect().width / (pw||1) * 100); }
    si.value = Math.max(10, Math.min(100, wv || 60));
  }
  positionHandles(img);
}
function positionHandles(img){
  const h = document.getElementById("imgHandles"); if(!h) return;
  const targetImg = img || selImg;
  if(!targetImg || !targetImg.isConnected){ h.style.display = "none"; return; }
  const r = targetImg.getBoundingClientRect();
  h.style.display = "block";
  h.style.left = r.left + "px"; h.style.top = r.top + "px";
  h.style.width = r.width + "px"; h.style.height = r.height + "px";
}
function hideImgBar(){
  _bindImgBarListeners(false);
  const b = $("imgBar"); if(b) b.style.display = "none";
  const h = document.getElementById("imgHandles"); if(h) h.style.display = "none";
  document.querySelectorAll(".ncontent img.imgsel").forEach(i=>i.classList.remove("imgsel"));
  selImg = null;
}
document.querySelectorAll("#imgHandles .h").forEach(handle=>{
  handle.addEventListener("pointerdown", e=>{
    if(!selImg) return;
    e.preventDefault(); e.stopPropagation();
    const leftSide = handle.classList.contains("tl") || handle.classList.contains("bl");
    const startX = e.clientX;
    const cel=imgLayoutTarget(selImg);
    const parentW = (cel.parentElement ? cel.parentElement.getBoundingClientRect().width : cel.getBoundingClientRect().width) || 1;
    const startW = cel.getBoundingClientRect().width;
    try{ handle.setPointerCapture(e.pointerId); }catch(_){}
    const move = ev=>{
      let dx = ev.clientX - startX; if(leftSide) dx = -dx;
      let pct = Math.round((startW + dx) / parentW * 100);
      pct = Math.max(10, Math.min(100, pct));
      cel.classList.remove("img-s","img-m","img-l");
      cel.style.width = pct + "%";
      positionHandles(selImg);
      repositionImgBar(selImg);
      const si = document.getElementById("imgSize"); if(si) si.value = pct;
    };
    const up = ()=>{
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      handle.removeEventListener("pointercancel", up);
      commitLiveEdit(selImg && selImg.closest(".ncontent"));
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
    handle.addEventListener("pointercancel", up);
  });
});
$("imgBar").addEventListener("pointerdown", e=>{
  if(e.target.closest("#imgSize")) return;   // pozwól przeciągać suwak
  e.preventDefault();
  if(!selImg) return;
  if(e.target.closest("[data-imove]")){ startImgMove(); return; }
  const w = e.target.closest("[data-iw]"), del = e.target.closest("[data-idel]"),rot=e.target.closest("[data-irot]"),cap=e.target.closest("[data-icap]");
  if(w){imgUstawWyrownanie(selImg,w.dataset.iw);commitLiveEdit(selImg.closest(".ncontent"));}
  else if(rot){imgObroc(selImg,+rot.dataset.irot);return;}
  else if(cap){const im=selImg;imgPodpis(im);return;}
  else if(del){ const im = selImg; const ce = im.closest(".ncontent"),node=imgMoveNode(im); hideImgBar(); node.remove(); commitLiveEdit(ce); return; }
  showImgBar(selImg);
});
document.getElementById("imgSize").addEventListener("input", e=>{
  if(!selImg) return;
  const cel=imgLayoutTarget(selImg);cel.classList.remove("img-s","img-m","img-l");
  cel.style.width = e.target.value + "%";
  positionHandles(selImg);
  repositionImgBar(selImg);
});
document.getElementById("imgSize").addEventListener("change", e=>{
  if(selImg) commitLiveEdit(selImg.closest(".ncontent"));
});
let suppressImgClick = false;
document.addEventListener("click", e=>{
  if(movePending) return;   // w trybie przenoszenia obsługą zajmuje się placeImgAt
  if(suppressImgClick){ suppressImgClick = false; return; }
  const img = e.target && e.target.closest ? e.target.closest(".ncontent img") : null;
  if(img && img.closest('[contenteditable="true"]')){ e.preventDefault(); showImgBar(img); return; }
  const c = e.target && e.target.closest ? e.target : null;
  if(!c || (!c.closest("#imgBar") && !c.closest("#imgHandles"))) hideImgBar();
});

/* ===== przenoszenie zdjęcia: „dotknij, by umieścić” (niezawodne na dotyku) ===== */
let movePending = null;
function startImgMoveFor(img){
  if(!img) return;
  movePending = img;
  document.body.classList.add("img-placing");
  hideImgBar();
  toast("Dotknij dokładnego miejsca w tekście. Możesz też przytrzymać ilustrację i przeciągnąć ją.");
}
function startImgMove(){ startImgMoveFor(selImg); }
function cancelImgMove(){ movePending=null; document.body.classList.remove("img-placing"); }
/* Najpierw umieszczamy nieruchomy znacznik, dopiero potem przenosimy istniejący
   węzeł obrazu. Bez tego zakres wskazujący rodzica potrafi przesunąć swój offset
   w chwili wyjęcia zdjęcia i wstawić je o akapit za daleko. */
function przeniesObrazDoRange(img,range,ce){
  try{
    const node=imgMoveNode(img),zn=document.createComment("miejsce-ilustracji");range.insertNode(zn);
    zn.parentNode.insertBefore(node,zn);zn.remove();return true;
  }catch(_){try{ce.appendChild(img);return true;}catch(__){return false;}}
}
/* wstawienie zdjęcia (z pliku, wklejenia lub upuszczenia) — jedna wspólna funkcja */
function insertImageUrl(ce, url, range){
  if(!ce) return null;
  const img=document.createElement("img"); img.src=url; img.alt="Ilustracja";
  /* Obraz jest częścią układu tekstu. Lazy-load w edytorze i kafelkach
     powodował późne doładowanie oraz jednorazowe przesunięcie kolejnych linii. */
  img.loading="eager"; img.decoding="sync";
  /* Zapamiętaj naturalny rozmiar bitmapy.  Atrybuty width/height rezerwują
     proporcjonalne miejsce zanim Safari zakończy dekodowanie obrazu, więc
     ponowne zbudowanie kafelka nie przesuwa już tekstu po chwili. */
  const utrwalWymiary=()=>{
    try{
      const w=Number(img.naturalWidth)||0, h=Number(img.naturalHeight)||0;
      if(!w||!h) return;
      let zmieniono=false;
      if(!img.getAttribute("width")){ img.setAttribute("width",String(Math.min(w,10000))); zmieniono=true; }
      if(!img.getAttribute("height")){ img.setAttribute("height",String(Math.min(h,10000))); zmieniono=true; }
      if(zmieniono && ce.isContentEditable) commitLiveEdit(ce);
    }catch(_){ }
  };
  img.addEventListener("load",utrwalWymiary,{once:true});
  /* Bezpieczny układ startowy: ilustracja jest osobnym, środkowym blokiem.
     Oblewanie tekstem można włączyć jednym przyciskiem po zaznaczeniu obrazu. */
  img.classList.add("img-center"); img.style.width="60%";
  if(typeof histZapisz==="function")histZapisz(ce);
  try{
    let r=(range && ce.contains(range.startContainer))?range.cloneRange():null;
    if(!r){ const sel=getSelection(); if(sel && sel.rangeCount && ce.contains(sel.getRangeAt(0).startContainer)) r=sel.getRangeAt(0).cloneRange(); }
    if(r){ r.deleteContents(); r.collapse(false); r.insertNode(img); }
    else ce.appendChild(img);
    /* Gdy obraz kończy notatkę, końcowy BR daje pewne miejsce do dalszego pisania
       na iPadzie. Ustawiamy kursor zaraz za ilustracją. */
    if(!img.nextSibling)img.parentNode.insertBefore(document.createElement("br"),img.nextSibling);
    const sel=getSelection(),po=document.createRange();po.setStartAfter(img);po.collapse(true);
    if(sel){sel.removeAllRanges();sel.addRange(po);}
  }catch(_){ try{ ce.appendChild(img); }catch(__){} }
  if(img.complete) setTimeout(utrwalWymiary,0);
  if(typeof histZapisz==="function")histZapisz(ce);
  commitLiveEdit(ce); showImgBar(img); toast("Wstawiono ilustrację — przeciągnij ją albo użyj przycisku przenoszenia");
  return img;
}
// umieszczenie: kliknij/dotknij miejsca w tekście, a zdjęcie tam wskoczy
function placeImgAt(e){
  if(!movePending) return;
  if(suppressImgClick){ suppressImgClick=false; return; }   // pomiń klik-zwolnienie po long-press
  if(e.target.closest("#imgBar") || e.target.closest("#imgHandles")) return;
  const ce = e.target.closest(".ncontent");
  if(!ce || !ce.isContentEditable) return;   // klik poza treścią — nie anuluj, pozwól spróbować ponownie
  const img = movePending;
  // 1) najpewniejsze: pozycja kursora z punktu kliknięcia
  let range = caretRangeFromPoint(e.clientX, e.clientY);
  if(!range || !ce.contains(range.startContainer)){
    const sel = getSelection();
    if(sel && sel.rangeCount && ce.contains(sel.getRangeAt(0).startContainer)) range = sel.getRangeAt(0).cloneRange();
  }
  // 2) ostatecznie: koniec treści (żeby zawsze coś się stało)
  if(!range || !ce.contains(range.startContainer)){
    range = document.createRange(); range.selectNodeContents(ce); range.collapse(false);
  }
  cancelImgMove();
  range.collapse(true);
  przeniesObrazDoRange(img,range,ce);
  commitLiveEdit(ce);
  showImgBar(img);
  toast("Przeniesiono zdjęcie");
}
document.addEventListener("click", placeImgAt);
/* nie pozwól iOS uruchomić natywnego przeciągania obrazka w edytowanej notatce */
document.addEventListener("dragstart", e=>{ if(e.target && e.target.closest && e.target.closest('.ncontent[contenteditable="true"] img')) e.preventDefault(); });
/* ===== BEZPOŚREDNIE PRZECIĄGANIE ZDJĘCIA =====
   Mysz/gładzik: chwyć i przesuń. Palec/rysik: krótkie przytrzymanie, potem
   przesuń bez odrywania. Klasa opływania (lewo/prawo/środek/w linii) nie jest
   zmieniana — przenosimy tylko pozycję obrazu w treści. */
const IMG_DRAG_HOLD=340, IMG_DRAG_PROG=6, IMG_DRAG_EDGE=72;
let imgDrag=null;
function imgDragRange(x,y,ce){
  let r=caretRangeFromPoint(x,y);
  if(!r || !ce.contains(r.startContainer)) return null;
  if(imgDrag){const node=imgMoveNode(imgDrag.img);if(r.startContainer===node||node.contains(r.startContainer))return null;}
  try{r=r.cloneRange();r.collapse(true);return r;}catch(_){return null;}
}
function imgDragCaret(r,x,y){
  const c=$("dropCaret"); if(!c)return;
  if(!r){c.style.display="none";return;}
  let rr=null;
  try{const rs=typeof r.getClientRects==="function"?[...r.getClientRects()]:[];rr=rs[0]||null;}catch(_){}
  const el=r.startContainer&&r.startContainer.nodeType===1?r.startContainer:r.startContainer&&r.startContainer.parentElement;
  if(!rr&&el&&el.getBoundingClientRect)rr=el.getBoundingClientRect();
  const ob=(typeof widocznyObszar==="function")?widocznyObszar():{lewo:0,gora:0,prawo:innerWidth,dol:innerHeight};
  const left=Math.max(ob.lewo+3,Math.min((rr&&isFinite(rr.left)?rr.left:x),ob.prawo-7));
  const top=Math.max(ob.gora+3,Math.min((rr&&isFinite(rr.top)?rr.top:y-12),ob.dol-29));
  c.style.left=left+"px";c.style.top=top+"px";c.style.height=Math.max(25,Math.min(44,(rr&&rr.height)||28))+"px";c.style.display="block";
}
function imgDragScrollHost(ce){
  return ce.closest(".fsmodal")||ce.closest(".list")||document.scrollingElement||document.documentElement;
}
function imgDragAt(x,y){
  const s=imgDrag;if(!s||!s.active)return;
  s.x=x;s.y=y;s.ghost.style.left=x+"px";s.ghost.style.top=y+"px";
  const r=imgDragRange(x,y,s.ce);if(r)s.range=r;
  imgDragCaret(r,x,y);
}
function imgDragKlatka(){
  const s=imgDrag;if(!s||!s.active)return;
  const ob=(typeof widocznyObszar==="function")?widocznyObszar():{gora:0,dol:innerHeight};
  let krok=0;
  if(s.y<ob.gora+IMG_DRAG_EDGE)krok=-Math.ceil((ob.gora+IMG_DRAG_EDGE-s.y)/7);
  else if(s.y>ob.dol-IMG_DRAG_EDGE)krok=Math.ceil((s.y-(ob.dol-IMG_DRAG_EDGE))/7);
  krok=Math.max(-16,Math.min(16,krok));
  if(krok){const h=s.scrollHost;if(h===document.scrollingElement||h===document.documentElement)scrollBy(0,krok);else if(h&&typeof h.scrollBy==="function")h.scrollBy(0,krok);else if(h)h.scrollTop+=krok;imgDragAt(s.x,s.y);}
  s.raf=requestAnimationFrame(imgDragKlatka);
}
function imgDragAktywuj(){
  const s=imgDrag;if(!s||s.active)return;
  clearTimeout(s.timer);s.active=true;suppressImgClick=true;
  if(typeof histZapisz==="function")histZapisz(s.ce);
  const n=notes.find(x=>x.g===(s.ce.closest(".ncard")||{}).dataset?.g);
  s.before=n&&typeof cloneNote==="function"?cloneNote(n):null;
  hideImgBar();document.body.classList.add("img-dragging");s.img.classList.add("img-drag-source");s.img.setAttribute("aria-grabbed","true");
  const ghost=s.img.cloneNode(true);ghost.className="img-drag-ghost";ghost.removeAttribute("style");document.body.appendChild(ghost);s.ghost=ghost;
  try{const sel=getSelection();if(sel&&sel.removeAllRanges)sel.removeAllRanges();}catch(_){}
  imgDragAt(s.x,s.y);s.raf=requestAnimationFrame(imgDragKlatka);
}
function imgDragSprzataj(pokaz){
  _imgDragBindListeners(false);
  const s=imgDrag;if(!s)return;
  clearTimeout(s.timer);if(s.raf)cancelAnimationFrame(s.raf);
  if(s.ghost)s.ghost.remove();$("dropCaret").style.display="none";
  s.img.classList.remove("img-drag-source");s.img.removeAttribute("aria-grabbed");document.body.classList.remove("img-dragging");
  imgDrag=null;if(pokaz&&s.img.isConnected)showImgBar(s.img);
}
function imgDragUp(e,anuluj){
  const s=imgDrag;if(!s||e.pointerId!==s.pointerId)return;
  if(!s.active){imgDragSprzataj(true);return;}
  e.preventDefault();
  if(!anuluj&&s.range){
    przeniesObrazDoRange(s.img,s.range,s.ce);
    if(s.before&&typeof pushUndo==="function")pushUndo({type:"note",label:"przeniesienie ilustracji",before:s.before});
    if(typeof histZapisz==="function")histZapisz(s.ce);
    commitLiveEdit(s.ce);imgDragSprzataj(true);toast("Przeniesiono zdjęcie");
  }else{imgDragSprzataj(true);if(anuluj)toast("Przenoszenie anulowane");}
}
let _imgDragListenersBound=false;
function _imgDragBindListeners(wlacz){
  if(wlacz&&!_imgDragListenersBound){
    document.addEventListener("pointermove",imgDragMove,{capture:true,passive:false});
    document.addEventListener("pointerup",imgDragPointerUp,true);
    document.addEventListener("pointercancel",imgDragPointerCancel,true);
    _imgDragListenersBound=true;
  }else if(!wlacz&&_imgDragListenersBound){
    document.removeEventListener("pointermove",imgDragMove,{capture:true,passive:false});
    document.removeEventListener("pointerup",imgDragPointerUp,true);
    document.removeEventListener("pointercancel",imgDragPointerCancel,true);
    _imgDragListenersBound=false;
  }
}
function imgDragMove(e){
  const s=imgDrag;if(!s||e.pointerId!==s.pointerId)return;
  s.x=e.clientX;s.y=e.clientY;
  const dyst=Math.hypot(e.clientX-s.startX,e.clientY-s.startY);
  if(!s.active&&s.pointerType==="mouse"&&dyst>=IMG_DRAG_PROG)imgDragAktywuj();
  if(s.active){e.preventDefault();imgDragAt(e.clientX,e.clientY);}
}
function imgDragPointerUp(e){imgDragUp(e,false);}
function imgDragPointerCancel(e){imgDragUp(e,true);}
document.addEventListener("pointerdown",e=>{
  if(e.button!==undefined&&e.button!==0)return;
  const img=e.target.closest&&e.target.closest('.ncontent[contenteditable="true"] img');
  if(!img||e.target.closest("#imgHandles")||movePending)return;
  if(imgDrag)imgDragSprzataj(false);
  const ce=img.closest('.ncontent[contenteditable="true"]');
  imgDrag={img,ce,pointerId:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,
    active:false,range:null,ghost:null,timer:0,raf:0,scrollHost:imgDragScrollHost(ce),pointerType:e.pointerType||"mouse"};
  _imgDragBindListeners(true);
  try{img.setPointerCapture(e.pointerId);}catch(_){}
  if(imgDrag.pointerType==="mouse"){}else imgDrag.timer=setTimeout(imgDragAktywuj,IMG_DRAG_HOLD);
  e.preventDefault();
},true);
document.addEventListener("contextmenu",e=>{if(e.target.closest&&e.target.closest('.ncontent[contenteditable="true"] img'))e.preventDefault();},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&imgDrag){e.preventDefault();imgDragUp({pointerId:imgDrag.pointerId,preventDefault(){}},true);}});
addEventListener("blur",()=>{if(imgDrag)imgDragUp({pointerId:imgDrag.pointerId,preventDefault(){}},true);});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&imgDrag)imgDragUp({pointerId:imgDrag.pointerId,preventDefault(){}},true);});
let _canWebpCache = null;
function checkWebpSupport(){
  if(_canWebpCache !== null) return _canWebpCache;
  try {
    const cv = document.createElement("canvas");
    cv.width = 1; cv.height = 1;
    _canWebpCache = cv.toDataURL("image/webp").startsWith("data:image/webp");
  } catch(_) { _canWebpCache = false; }
  return _canWebpCache;
}

async function compressImage(file){
  const dataUrl = await new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=rej; r.readAsDataURL(file); });
  const img = await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=dataUrl; });
  const max = 1100; let w=img.width, h=img.height;
  if(Math.max(w,h)>max){ const k=max/Math.max(w,h); w=Math.round(w*k); h=Math.round(h*k); }
  const cv = document.createElement("canvas"); cv.width=w; cv.height=h;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img,0,0,w,h);

  if(checkWebpSupport()){
    try {
      const webpUrl = cv.toDataURL("image/webp", 0.76);
      if(webpUrl && webpUrl.startsWith("data:image/webp") && webpUrl.length < dataUrl.length){
        return webpUrl;
      }
    } catch(_) {}
  }
  return cv.toDataURL("image/jpeg", 0.74);
}

function podepnijZdarzeniaOdtwarzacza(wrap){
  if(!wrap || wrap._jmpBound) return;
  const media = wrap.querySelector("audio, video");
  if(!media) return;
  wrap._jmpBound = true;
  media.classList.add("jmp-media");

  const isVideo = media.tagName === "VIDEO";
  const durEl = wrap.querySelector(".jmp-dur");
  const durSub = wrap.querySelector(".jmp-dur-sub");
  const curEl = wrap.querySelector(".jmp-cur");
  const fill = wrap.querySelector(".jmp-bar-fill");
  const timeline = wrap.querySelector(".jmp-timeline");
  const playCircle = wrap.querySelector(".jmp-play-circle");
  const playIco = wrap.querySelector(".jmp-play-ico");
  const pauseIco = wrap.querySelector(".jmp-pause-ico");
  const centerPlayBtn = wrap.querySelector(".jmp-center-play-btn");
  const viewport = wrap.querySelector(".jmp-video-viewport");
  const prevBtn = wrap.querySelector(".jmp-btn-prev");
  const nextBtn = wrap.querySelector(".jmp-btn-next");
  const speedBtn = wrap.querySelector(".jmp-speed-btn");
  const moreBtn = wrap.querySelector(".jmp-more-btn");
  const popMenu = wrap.querySelector(".jmp-pop-menu");

  let updateWaveVisuals = null;

  const zaktualizujCzas = () => {
    if(durEl && isFinite(media.duration) && media.duration > 0){
      const fmt = formatujCzasMedia(media.duration);
      durEl.textContent = fmt;
      if(durSub) durSub.textContent = fmt;
      if(!isVideo && typeof updateWaveVisuals === "function") updateWaveVisuals(undefined, false);
    }
  };

  media.addEventListener("loadedmetadata", zaktualizujCzas);
  if(isFinite(media.duration) && media.duration > 0) zaktualizujCzas();

  if(isVideo){
    const toggleVideo = (ev) => {
      if(ev) ev.stopPropagation();
      if(media.paused){
        document.querySelectorAll("audio, video").forEach(other => {
          if(other !== media && !other.paused) other.pause();
        });
        media.play().catch(e => console.warn("Video play:", e));
      } else {
        media.pause();
      }
    };
    if(centerPlayBtn) centerPlayBtn.onclick = toggleVideo;
    if(viewport) viewport.onclick = (ev) => {
      if(ev.target.tagName !== "VIDEO" && ev.target.closest("button")) return;
      toggleVideo(ev);
    };
    media.addEventListener("play", () => {
      wrap.classList.add("playing");
      if(centerPlayBtn) centerPlayBtn.style.display = "none";
      media.setAttribute("controls", "controls");
    });
    media.addEventListener("pause", () => {
      wrap.classList.remove("playing");
      if(centerPlayBtn) centerPlayBtn.style.display = "flex";
    });
    media.addEventListener("ended", () => {
      wrap.classList.remove("playing");
      if(centerPlayBtn) centerPlayBtn.style.display = "flex";
    });
  } else {
    // AUDIO - Falujący potencjometr dostosowany do głosu
    const waveBars = wrap.querySelectorAll(".jmp-wave-bar");
    const playheadDot = wrap.querySelector(".jmp-playhead-dot");
    const numBars = waveBars.length;
    let animFrameId = null;
    let analyser = null;
    let dataArray = null;

    const setupAudioAnalyser = () => {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!window._jmpGlobalAudioCtx) {
          window._jmpGlobalAudioCtx = new AudioCtx();
        }
        const ctx = window._jmpGlobalAudioCtx;
        if (ctx.state === "suspended") {
          ctx.resume().catch(() => {});
        }
        if (!media._jmpSource) {
          const src = media.currentSrc || media.src || "";
          const isLocalOrData = /^blob:|^data:/i.test(src) || (location.origin && src.startsWith(location.origin));
          if (isLocalOrData) {
            const source = ctx.createMediaElementSource(media);
            const ana = ctx.createAnalyser();
            ana.fftSize = 64;
            ana.smoothingTimeConstant = 0.72;
            source.connect(ana);
            ana.connect(ctx.destination);
            media._jmpSource = source;
            media._jmpAnalyser = ana;
            analyser = ana;
          }
        } else {
          analyser = media._jmpAnalyser;
        }
        if (analyser && !dataArray) {
          dataArray = new Uint8Array(analyser.frequencyBinCount);
        }
      } catch (err) {
        console.warn("JMP Analyser setup:", err);
      }
    };

    updateWaveVisuals = (ratio, isDynamic) => {
      const dur = (isFinite(media.duration) && media.duration > 0) ? media.duration : 1;
      const progress = (ratio !== undefined) ? ratio : Math.max(0, Math.min(1, (media.currentTime || 0) / dur));
      const activeIdx = Math.floor(progress * numBars);

      if (playheadDot) {
        playheadDot.style.left = (progress * 100) + "%";
      }

      if (!isDynamic) {
        for (let i = 0; i < numBars; i++) {
          const bar = waveBars[i];
          const baseH = bar.dataset.baseH || "8";
          bar.style.height = baseH + "px";
          if (i < activeIdx) {
            bar.classList.add("played");
            bar.classList.remove("active");
          } else if (i === activeIdx && (media.currentTime > 0 || progress > 0)) {
            bar.classList.add("played", "active");
          } else {
            bar.classList.remove("played", "active");
          }
        }
      }
    };

    const stepWaveAnimation = () => {
      if (media.paused || media.ended) return;

      const curTime = media.currentTime || 0;
      const dur = (isFinite(media.duration) && media.duration > 0) ? media.duration : 1;
      const progress = Math.max(0, Math.min(1, curTime / dur));
      const activeIdx = Math.floor(progress * numBars);

      if (playheadDot) {
        playheadDot.style.left = (progress * 100) + "%";
      }

      let hasFreq = false;
      if (analyser && dataArray) {
        try {
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let k = 0; k < dataArray.length; k++) sum += dataArray[k];
          if (sum > 0) hasFreq = true;
        } catch (_) {
          hasFreq = false;
        }
      }

      const t = performance.now() * 0.005;

      for (let i = 0; i < numBars; i++) {
        const bar = waveBars[i];
        const baseH = parseFloat(bar.dataset.baseH) || 8;
        let targetH = baseH;

        if (hasFreq) {
          const binIdx = Math.min(dataArray.length - 1, Math.floor((i / numBars) * (dataArray.length * 0.85)));
          const freqVal = dataArray[binIdx] / 255;
          targetH = Math.max(3, Math.min(22, baseH * 0.35 + freqVal * 19));
        } else {
          // Organiczne falowanie potencjometru dostosowane do głosu (kadencja mowy, modulacja)
          const syllable = Math.sin(t * 5.2 + (curTime * 4.2)) * Math.cos(t * 2.8);
          const ripple = Math.sin(t * 7.5 - i * 0.42) * 0.4 + Math.cos(t * 4.1 + i * 0.28) * 0.25;
          const voiceMod = Math.max(0.15, (syllable > -0.2 ? 0.72 + syllable * 0.45 : 0.25) + ripple);
          targetH = Math.max(3, Math.min(22, baseH * (0.35 + voiceMod * 0.85)));
        }

        bar.style.height = targetH.toFixed(1) + "px";

        if (i < activeIdx) {
          bar.classList.add("played");
          bar.classList.remove("active");
        } else if (i === activeIdx) {
          bar.classList.add("played", "active");
        } else {
          bar.classList.remove("played", "active");
        }
      }

      animFrameId = requestAnimationFrame(stepWaveAnimation);
    };

    const stopWaveAnimation = () => {
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
      updateWaveVisuals(undefined, false);
    };

    const toggleAudio = (ev) => {
      if(ev) ev.stopPropagation();
      if(media.paused){
        document.querySelectorAll("audio, video").forEach(other => {
          if(other !== media && !other.paused) other.pause();
        });
        setupAudioAnalyser();
        media.play().catch(e => console.warn("Audio play:", e));
      } else {
        media.pause();
      }
    };
    if(playCircle) playCircle.onclick = toggleAudio;

    media.addEventListener("play", () => {
      wrap.classList.add("playing");
      if(playIco) playIco.style.display = "none";
      if(pauseIco) pauseIco.style.display = "block";
      setupAudioAnalyser();
      if(animFrameId) cancelAnimationFrame(animFrameId);
      animFrameId = requestAnimationFrame(stepWaveAnimation);
    });

    media.addEventListener("pause", () => {
      wrap.classList.remove("playing");
      if(playIco) playIco.style.display = "block";
      if(pauseIco) pauseIco.style.display = "none";
      stopWaveAnimation();
    });

    media.addEventListener("ended", () => {
      wrap.classList.remove("playing");
      if(playIco) playIco.style.display = "block";
      if(pauseIco) pauseIco.style.display = "none";
      if(fill) fill.style.width = "0%";
      if(curEl) curEl.textContent = "00:00";
      stopWaveAnimation();
    });

    media.addEventListener("timeupdate", () => {
      if(!wrap._isSeeking && isFinite(media.duration) && media.duration > 0){
        const pct = (media.currentTime / media.duration) * 100;
        if(fill) fill.style.width = pct + "%";
        if(curEl) curEl.textContent = formatujCzasMedia(media.currentTime);
        if(media.paused){
          updateWaveVisuals(undefined, false);
        }
      }
    });

    if(prevBtn) prevBtn.onclick = (ev) => {
      ev.stopPropagation();
      media.currentTime = Math.max(0, media.currentTime - 10);
      updateWaveVisuals(undefined, false);
    };
    if(nextBtn) nextBtn.onclick = (ev) => {
      ev.stopPropagation();
      media.currentTime = Math.min(media.duration || Infinity, media.currentTime + 10);
      updateWaveVisuals(undefined, false);
    };

    const speeds = [1, 1.25, 1.5, 2];
    if(speedBtn) speedBtn.onclick = (ev) => {
      ev.stopPropagation();
      const cur = media.playbackRate || 1;
      const idx = speeds.findIndex(s => Math.abs(s - cur) < 0.05);
      const next = speeds[(idx + 1) % speeds.length];
      media.playbackRate = next;
      speedBtn.textContent = next + "x";
    };

    const seekTo = (clientX) => {
      if(!isFinite(media.duration) || media.duration <= 0) return;
      const rect = timeline.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      if(fill) fill.style.width = (ratio * 100) + "%";
      if(curEl) curEl.textContent = formatujCzasMedia(ratio * media.duration);
      media.currentTime = ratio * media.duration;
      updateWaveVisuals(ratio, false);
    };

    if(timeline){
      timeline.addEventListener("pointerdown", (ev) => {
        ev.stopPropagation();
        wrap._isSeeking = true;
        seekTo(ev.clientX);
        const onMove = (e) => { seekTo(e.clientX); };
        const onUp = (e) => {
          seekTo(e.clientX);
          wrap._isSeeking = false;
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    }

    updateWaveVisuals(0, false);
  }

  // Menu Więcej (...)
  if(moreBtn && popMenu){
    moreBtn.onclick = (ev) => {
      ev.stopPropagation();
      document.querySelectorAll(".jmp-pop-menu").forEach(m => {
        if(m !== popMenu) m.style.display = "none";
      });
      popMenu.style.display = popMenu.style.display === "none" ? "flex" : "none";
    };

    const menuSize = popMenu.querySelector(".jmp-menu-size");
    if(menuSize){
      menuSize.onclick = (ev) => {
        ev.stopPropagation();
        popMenu.style.display = "none";
        const sizes = ["s", "m", "full"];
        const curSize = wrap.dataset.size || "m";
        const nextIdx = (sizes.indexOf(curSize) + 1) % sizes.length;
        const nextSize = sizes[nextIdx];
        wrap.dataset.size = nextSize;
        wrap.classList.remove("jmp-size-s", "jmp-size-m", "jmp-size-full");
        wrap.classList.add("jmp-size-" + nextSize);
        wrap.style.removeProperty("width");

        const lbl = nextSize === "s" ? "Kompaktowy (S)" : (nextSize === "m" ? "Średni (M)" : "Pełny (100%)");
        const b = menuSize.querySelector("b");
        if(b) b.textContent = lbl;
        toast("Rozmiar odtwarzacza: " + lbl);

        const ce = wrap.closest(".ncontent");
        const card = wrap.closest(".ncard");
        zapiszZmianeOdtwarzacza(wrap, ce, card);
      };
    }

    const menuAlign = popMenu.querySelector(".jmp-menu-align");
    if(menuAlign){
      menuAlign.onclick = (ev) => {
        ev.stopPropagation();
        popMenu.style.display = "none";
        const aligns = ["center", "left", "right"];
        const curAlign = wrap.dataset.align || "center";
        const nextIdx = (aligns.indexOf(curAlign) + 1) % aligns.length;
        const nextAlign = aligns[nextIdx];
        wrap.dataset.align = nextAlign;
        wrap.classList.remove("jmp-align-center", "jmp-align-left", "jmp-align-right");
        wrap.classList.add("jmp-align-" + nextAlign);

        const lbl = nextAlign === "center" ? "Środek" : (nextAlign === "left" ? "Do lewej" : "Do prawej");
        const b = menuAlign.querySelector("b");
        if(b) b.textContent = lbl;
        toast("Układ odtwarzacza: " + lbl);

        const ce = wrap.closest(".ncontent");
        const card = wrap.closest(".ncard");
        zapiszZmianeOdtwarzacza(wrap, ce, card);
      };
    }

    const menuRec = popMenu.querySelector(".jmp-menu-rec");
    if(menuRec){
      menuRec.onclick = (ev) => {
        ev.stopPropagation();
        popMenu.style.display = "none";
        const ce = wrap.closest(".ncontent");
        otworzDyktafon(ce);
      };
    }

    const menuDl = popMenu.querySelector(".jmp-menu-download");
    if(menuDl){
      menuDl.onclick = (ev) => {
        ev.stopPropagation();
        popMenu.style.display = "none";
        const src = media.getAttribute("src") || "";
        if(!src){ toast("Brak źródła pliku do pobrania"); return; }
        const a = document.createElement("a");
        a.href = src;
        const ext = isVideo ? "mp4" : "mp3";
        a.download = (wrap.getAttribute("data-title") || "multimedia") + "." + ext;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        toast("Rozpoczęto pobieranie pliku");
      };
    }

    const menuDel = popMenu.querySelector(".jmp-menu-del");
    if(menuDel){
      menuDel.onclick = (ev) => {
        ev.stopPropagation();
        popMenu.style.display = "none";
        const label = isVideo ? "plik wideo" : "nagranie audio";
        if(!confirm(`Czy na pewno chcesz usunąć to ${label} z notatki?`)) return;
        try {
          media.pause();
          media.removeAttribute("src");
          media.load();
        }catch(_){}

        const ce = wrap.closest(".ncontent");
        const card = wrap.closest(".ncard");
        const isEditing = card && card.classList.contains("editing");

        if(ce && isEditing){
          if(typeof histZapisz === "function") histZapisz(ce);
          wrap.remove();
          commitLiveEdit(ce);
          toast(`Usunięto ${label}`);
        } else if(card) {
          const g = card.dataset.g;
          const n = (typeof notes !== "undefined" && Array.isArray(notes)) ? notes.find(x => x.g === g) : null;
          wrap.remove();
          if(ce && n){
            const clean = sanitize(ce.innerHTML);
            n.h = clean;
            n.c = htmlToPlain(clean);
            n.ed = true;
            n.mo = new Date().toISOString();
            if(typeof saveNote === "function"){
              saveNote(n).then(ok => {
                if(ok) toast(`Usunięto ${label}`);
              });
            }
            if(typeof bumpDirty === "function") bumpDirty();
          } else {
            toast(`Usunięto ${label}`);
          }
        } else {
          wrap.remove();
          toast(`Usunięto ${label}`);
        }
      };
    }
  }

  wrap.addEventListener("pointerup", () => {
    if(wrap.style.width){
      const ce = wrap.closest(".ncontent");
      const card = wrap.closest(".ncard");
      zapiszZmianeOdtwarzacza(wrap, ce, card);
    }
  });
}

// Zamykanie menu po kliknięciu poza odtwarzaczem
if(!window._jmpDocMenuBound){
  window._jmpDocMenuBound = true;
  document.addEventListener("pointerdown", (ev) => {
    if(!ev.target.closest(".jmp-footer-right")){
      document.querySelectorAll(".jmp-pop-menu").forEach(m => m.style.display = "none");
    }
  });
}

function podepnijOdtwarzaczeWKontenerze(cont){
  if(!cont) return;
  const surowe = cont.querySelectorAll("audio:not(.jmp-media), video:not(.jmp-media)");
  surowe.forEach(m => {
    if(m.closest(".jw-media-player")) return;
    const isVid = m.tagName === "VIDEO";
    const src = m.getAttribute("src") || (m.querySelector("source") && m.querySelector("source").getAttribute("src")) || "";
    if(!src) return;
    const title = m.getAttribute("data-title") || m.getAttribute("title") || (isVid ? "Materiał filmowy" : "Nagranie – komentarz");
    const sz = m.getAttribute("data-size") || "m";
    const al = m.getAttribute("data-align") || "center";
    const wrap = budujElementOdtwarzacza(isVid ? "video" : "audio", src, title, sz, al);
    m.replaceWith(wrap);
  });
  cont.querySelectorAll(".jw-media-player").forEach(wrap => {
    if(wrap.classList.contains("jw-media-audio")){
      wrap.style.removeProperty("height");
      const a = wrap.querySelector("audio");
      if(a && (!wrap.querySelector(".jmp-audio-row1") || !wrap.querySelector(".jmp-audio-row2") || !wrap.querySelector(".jmp-waveform-wrap"))){
        const src = a.getAttribute("src") || "";
        if(src){
          const tit = wrap.getAttribute("data-title") || a.getAttribute("data-title") || "Nagranie – komentarz";
          const sz = wrap.getAttribute("data-size") || "m";
          const al = wrap.getAttribute("data-align") || "center";
          const cw = (wrap.style && wrap.style.width && /^\d+(px|%)$/.test(wrap.style.width)) ? wrap.style.width : null;
          const fresh = budujElementOdtwarzacza("audio", src, tit, sz, al, cw);
          wrap.replaceWith(fresh);
          wrap = fresh;
        }
      }
    }
    podepnijZdarzeniaOdtwarzacza(wrap);
  });
}

function insertMediaElement(ce, type, src, title, range){
  if(!ce) return null;
  const isVideo = type === "video";
  const defSize = "m";
  const mediaWrap = budujElementOdtwarzacza(isVideo ? "video" : "audio", src, title, defSize, "center");
  if(typeof histZapisz === "function") histZapisz(ce);
  try{
    let r = (range && ce.contains(range.startContainer)) ? range.cloneRange() : null;
    if(!r){
      const sel = getSelection();
      if(sel && sel.rangeCount && ce.contains(sel.getRangeAt(0).startContainer)) r = sel.getRangeAt(0).cloneRange();
    }
    if(r){
      r.deleteContents();
      r.collapse(false);
      r.insertNode(mediaWrap);
    } else {
      ce.appendChild(mediaWrap);
    }
    if(!mediaWrap.nextSibling) mediaWrap.parentNode.insertBefore(document.createElement("br"), mediaWrap.nextSibling);
    const sel = getSelection(), po = document.createRange();
    po.setStartAfter(mediaWrap);
    po.collapse(true);
    if(sel){ sel.removeAllRanges(); sel.addRange(po); }
  }catch(_){
    try{ ce.appendChild(mediaWrap); }catch(__){}
  }
  podepnijZdarzeniaOdtwarzacza(mediaWrap);
  if(typeof histZapisz === "function") histZapisz(ce);
  commitLiveEdit(ce);
  toastOk("Wstawiono " + (isVideo ? "plik wideo" : "plik audio"));
  return mediaWrap;
}

async function obsluzWyborPlikowMedia(plikiList, typDomyslny, ce){
  const pliki = [...(plikiList || [])];
  if(!pliki.length) return;
  const ceTarget = ce || (document.querySelector(".ncard.editing .ncontent") || document.querySelector("#fsWrap .ncontent"));
  if(!ceTarget){ toast("Najpierw włącz edycję notatki"); return; }
  let wstawione = 0, zakres = edSavedRange;

  for(const f of pliki){
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    const isVideo = (f.type && f.type.startsWith("video")) || typDomyslny === "video" || /^(mp4|webm|mov|m4v|mkv|avi|ogv)$/i.test(ext);
    if(f.size > 100 * 1024 * 1024){
      const mb = Math.round(f.size / (1024 * 1024));
      if(!confirm("Plik " + f.name + " ma " + mb + " MB. Duże pliki mogą obciążyć pamięć podręczną. Czy na pewno wstawić?")) continue;
    }
    try{
      let dataUrl = await new Promise((res, rej)=>{
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.onerror = rej;
        r.readAsDataURL(f);
      });
      if(typeof dataUrl === "string"){
        if(isVideo){
          if(!dataUrl.startsWith("data:video/")){
            const vMime = f.type && f.type.startsWith("video/") ? f.type : (ext === 'webm' ? 'video/webm' : (ext === 'mov' ? 'video/quicktime' : 'video/mp4'));
            dataUrl = dataUrl.replace(/^data:[^;]*;base64,/, `data:${vMime};base64,`);
          }
        } else {
          if(!dataUrl.startsWith("data:audio/")){
            const aMime = f.type && f.type.startsWith("audio/") ? f.type : (ext === 'ogg' ? 'audio/ogg' : (ext === 'wav' ? 'audio/wav' : (ext === 'm4a' ? 'audio/mp4' : 'audio/mpeg')));
            dataUrl = dataUrl.replace(/^data:[^;]*;base64,/, `data:${aMime};base64,`);
          }
        }
      }
      const tytul = f.name.replace(/\.[^/.]+$/, "");
      const elem = insertMediaElement(ceTarget, isVideo ? "video" : "audio", dataUrl, tytul, zakres);
      if(elem){
        zakres = document.createRange();
        zakres.setStartAfter(elem);
        zakres.collapse(true);
        wstawione++;
      }
    }catch(err){
      console.warn("Błąd wczytywania pliku multimedialnego:", f.name, err);
    }
  }
  if(!wstawione && pliki.length > 0) toast("Nie udało się wczytać pliku");
  else if(wstawione > 1) toastOk("Wstawiono plików: " + wstawione);
}

function dokumentDozwolony(file){
  const ext=(file.name.split(".").pop()||"").toLowerCase();
  return /^(pdf|doc|docx|odt|rtf|txt|csv|zip)$/i.test(ext) ||
    /^(application\/pdf|application\/msword|application\/vnd\.openxmlformats|application\/vnd\.oasis|application\/rtf|text\/plain|text\/csv|application\/zip)/i.test(file.type||"");
}
function insertDocumentAttachment(ce, file, dataUrl, range){
  if(!ce || !file || !dataUrl) return null;
  const wrap=document.createElement("div");
  wrap.className="jw-file-attachment";
  wrap.dataset.zalacznik="1";
  wrap.dataset.name=String(file.name||"dokument").slice(0,180);
  wrap.dataset.type=String(file.type||"application/octet-stream").slice(0,100);
  wrap.dataset.size=String(file.size||0);
  const ext=(file.name.split(".").pop()||"plik").toUpperCase();
  wrap.innerHTML='<span class="jw-file-icon" aria-hidden="true">📄</span>'+
    '<a class="jw-file-link" target="_blank" rel="noopener noreferrer" download>'+
      '<span class="jw-file-name"></span><span class="jw-file-meta"></span></a>'+
    '<a class="jw-file-open" target="_blank" rel="noopener noreferrer" download>Otwórz</a>';
  const link=wrap.querySelector(".jw-file-link"), open=wrap.querySelector(".jw-file-open");
  link.href=dataUrl; open.href=dataUrl; link.download=file.name; open.download=file.name;
  wrap.querySelector(".jw-file-name").textContent=file.name;
  wrap.querySelector(".jw-file-meta").textContent=ext+" • "+rozmiarPlikuCzytelny(file.size);
  const r=(range && ce.contains(range.startContainer)) ? range.cloneRange() : null;
  try{
    const rr=r || document.createRange();
    if(!r){ rr.selectNodeContents(ce); rr.collapse(false); }
    rr.deleteContents(); rr.insertNode(wrap);
    if(!wrap.nextSibling) wrap.parentNode.insertBefore(document.createElement("br"),wrap.nextSibling);
    const sel=getSelection(), po=document.createRange(); po.setStartAfter(wrap); po.collapse(true);
    if(sel){sel.removeAllRanges();sel.addRange(po);}
  }catch(_){ ce.appendChild(wrap); }
  commitLiveEdit(ce);
  return wrap;
}
async function obsluzWyborPlikowDokumentow(plikiList, ce){
  const pliki=[...(plikiList||[])].filter(dokumentDozwolony);
  const ceTarget=ce || document.querySelector(".ncard.editing .ncontent");
  if(!ceTarget){toast("Najpierw włącz edycję notatki");return;}
  if(!pliki.length){toast("Wybierz PDF albo obsługiwany dokument");return;}
  let count=0, zakres=edSavedRange;
  for(const file of pliki){
    if(file.size>25*1024*1024){
      toast("Dokument "+file.name+" jest większy niż 25 MB"); continue;
    }
    try{
      const dataUrl=await new Promise((resolve,reject)=>{
        const rd=new FileReader(); rd.onload=()=>resolve(rd.result); rd.onerror=reject; rd.readAsDataURL(file);
      });
      const el=insertDocumentAttachment(ceTarget,file,dataUrl,zakres);
      if(el){zakres=document.createRange();zakres.setStartAfter(el);zakres.collapse(true);count++;}
    }catch(err){console.warn("Nie udało się wczytać dokumentu",file.name,err);}
  }
  if(count) toastOk("Dodano dokument"+(count>1?"y":""));
}

function wybierzPlikMedia(typ, ce){
  const inp = document.createElement("input");
  inp.type = "file";
  inp.accept = typ === "video" ? "video/*,.mp4,.webm,.mov,.m4v" : "audio/*,.mp3,.m4a,.wav,.ogg,.aac";
  inp.multiple = true;
  inp.style.display = "none";
  inp.onchange = ev => {
    obsluzWyborPlikowMedia(ev.target.files, typ, ce);
    inp.remove();
  };
  document.body.appendChild(inp);
  inp.click();
}

/* --- Dyktafon --- */
let _vrStream = null, _vrRecorder = null, _vrChunks = [], _vrTimerInt = null, _vrSecs = 0;
let _vrAudioCtx = null, _vrAnalyser = null, _vrAnimId = null, _vrBlob = null, _vrTargetCe = null;

function otworzDyktafon(ce){
  _vrTargetCe = ce || (document.querySelector(".ncard.editing .ncontent") || document.querySelector("#fsWrap .ncontent"));
  _vrResetStan();
  openModal("modalVoiceRec");
}

function _vrFormatujSekundy(sek){
  const s = Math.floor(sek % 60);
  const m = Math.floor(sek / 60);
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

function _vrAktualizujCzas(){
  const t = $("vrTimer");
  if(t) t.textContent = _vrFormatujSekundy(_vrSecs);
}

function _vrUstawStatus(txt, bg, col){
  const b = $("vrStatusBadge");
  if(b){
    b.textContent = txt;
    if(bg) b.style.background = bg;
    if(col) b.style.color = col;
  }
}

async function vrRozpocznijNagrywanie(){
  if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
    toast("Twoja przeglądarka nie obsługuje nagrywania głosu");
    return;
  }
  try{
    _vrStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  }catch(err){
    console.warn("Brak uprawnień mikrofonu:", err);
    toast("Brak dostępu do mikrofonu — sprawdź uprawnienia w przeglądarce");
    return;
  }
  if(typeof MediaRecorder === "undefined"){
    _vrStream.getTracks().forEach(t=>t.stop());
    _vrStream = null;
    toast("Ta przeglądarka nie obsługuje nagrywania audio. Użyj Safari 14.5+ albo nowszej przeglądarki.");
    return;
  }
  _vrChunks = [];
  let mimeType = "";
  if(typeof MediaRecorder !== "undefined"){
    if(MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) mimeType = "audio/webm;codecs=opus";
    else if(MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/mp4")) mimeType = "audio/mp4";
    else if(MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/webm")) mimeType = "audio/webm";
    else if(MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/ogg")) mimeType = "audio/ogg";
  }

  try{
    _vrRecorder = mimeType ? new MediaRecorder(_vrStream, { mimeType }) : new MediaRecorder(_vrStream);
  }catch(e){
    _vrRecorder = new MediaRecorder(_vrStream);
  }

  _vrRecorder.ondataavailable = e => {
    if(e.data && e.data.size > 0) _vrChunks.push(e.data);
  };

  _vrRecorder.onstop = () => {
    _vrZatrzymajAnimacje();
    const type = _vrRecorder.mimeType || mimeType || "audio/webm";
    _vrBlob = new Blob(_vrChunks, { type });
    const preview = $("vrAudioPreview");
    if(preview){
      try{ preview.src = URL.createObjectURL(_vrBlob); }catch(_){}
      const pw = $("vrPreviewWrap");
      if(pw) pw.style.display = "block";
    }
    _vrUstawStatus("Gotowe", "rgba(46, 204, 113, 0.2)", "#2ecc71");
    const bStart = $("vrBtnStart");
    if(bStart){ bStart.style.display = "inline-flex"; bStart.textContent = "🔄 Ponów"; }
    if($("vrBtnPause")) $("vrBtnPause").style.display = "none";
    if($("vrBtnResume")) $("vrBtnResume").style.display = "none";
    const bStop = $("vrBtnStop");
    if(bStop) bStop.style.display = "none";
    const bIns = $("vrBtnInsert");
    if(bIns) bIns.style.display = "inline-flex";
  };

  _vrRecorder.start(250);
  _vrSecs = 0;
  _vrAktualizujCzas();
  _vrTimerInt = setInterval(()=>{
    _vrSecs++;
    _vrAktualizujCzas();
    if(_vrSecs >= 1800){
      vrZatrzymajNagrywanie();
      toast("Osiągnięto limit 30 minut nagrania");
    }
  }, 1000);

  _vrUruchomVisualizer(_vrStream);
  _vrUstawStatus("Nagrywanie…", "rgba(231, 76, 60, 0.2)", "#e74c3c");

  if($("vrBtnStart")) $("vrBtnStart").style.display = "none";
  if($("vrBtnPause")) $("vrBtnPause").style.display = "inline-flex";
  if($("vrBtnResume")) $("vrBtnResume").style.display = "none";
  if($("vrBtnStop")) $("vrBtnStop").style.display = "inline-flex";
  if($("vrBtnInsert")) $("vrBtnInsert").style.display = "none";
  if($("vrPreviewWrap")) $("vrPreviewWrap").style.display = "none";
}

function vrPauzaNagrywania(){
  if(_vrRecorder && _vrRecorder.state === "recording"){
    try{ _vrRecorder.pause(); }catch(e){ console.warn("Błąd pauzy nagrywania:", e); }
    if(_vrTimerInt){ clearInterval(_vrTimerInt); _vrTimerInt = null; }
    _vrUstawStatus("Pauza", "rgba(243, 156, 18, 0.2)", "#f39c12");
    if($("vrBtnPause")) $("vrBtnPause").style.display = "none";
    if($("vrBtnResume")) $("vrBtnResume").style.display = "inline-flex";
  }
}

function vrWznowNagrywanie(){
  if(_vrRecorder && _vrRecorder.state === "paused"){
    try{ _vrRecorder.resume(); }catch(e){ console.warn("Błąd wznowienia nagrywania:", e); }
    _vrTimerInt = setInterval(()=>{
      _vrSecs++;
      _vrAktualizujCzas();
      if(_vrSecs >= 1800){
        vrZatrzymajNagrywanie();
        toast("Osiągnięto limit 30 minut nagrania");
      }
    }, 1000);
    _vrUstawStatus("Nagrywanie…", "rgba(231, 76, 60, 0.2)", "#e74c3c");
    if($("vrBtnPause")) $("vrBtnPause").style.display = "inline-flex";
    if($("vrBtnResume")) $("vrBtnResume").style.display = "none";
  }
}

function vrZatrzymajNagrywanie(){
  if(_vrRecorder && _vrRecorder.state !== "inactive"){
    try{ _vrRecorder.stop(); }catch(_){}
  }
  if(_vrTimerInt){ clearInterval(_vrTimerInt); _vrTimerInt = null; }
  if(_vrStream){
    _vrStream.getTracks().forEach(t=>t.stop());
    _vrStream = null;
  }
}

function vrWstawNagranieDoNotatki(){
  if(!_vrBlob){ toast("Brak nagrania do wstawienia"); return; }
  const reader = new FileReader();
  reader.onload = e => {
    const dataUrl = e.target.result;
    const dataStr = new Date();
    const dd = String(dataStr.getDate()).padStart(2, "0");
    const mm = String(dataStr.getMonth() + 1).padStart(2, "0");
    const hh = String(dataStr.getHours()).padStart(2, "0");
    const min = String(dataStr.getMinutes()).padStart(2, "0");
    const title = `Nagranie (${dd}.${mm} ${hh}:${min})`;
    insertMediaElement(_vrTargetCe, "audio", dataUrl, title, edSavedRange);
    closeModal("modalVoiceRec");
    _vrResetStan();
  };
  reader.readAsDataURL(_vrBlob);
}

function _vrUruchomVisualizer(stream){
  try{
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if(!AudioCtx) return;
    _vrAudioCtx = new AudioCtx();
    const source = _vrAudioCtx.createMediaStreamSource(stream);
    _vrAnalyser = _vrAudioCtx.createAnalyser();
    _vrAnalyser.fftSize = 64;
    source.connect(_vrAnalyser);
    const canvas = $("vrCanvas");
    if(!canvas) return;
    const ctx = canvas.getContext("2d");
    const bufferLength = _vrAnalyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    function draw(){
      _vrAnimId = requestAnimationFrame(draw);
      _vrAnalyser.getByteFrequencyData(dataArray);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const barWidth = (canvas.width / bufferLength) * 1.8;
      let x = 0;
      for(let i = 0; i < bufferLength; i++){
        const barHeight = Math.max(3, (dataArray[i] / 255) * canvas.height * 0.88);
        const y = (canvas.height - barHeight) / 2;
        ctx.fillStyle = "rgba(46, 204, 113, 0.85)";
        ctx.beginPath();
        if(ctx.roundRect) ctx.roundRect(x, y, Math.max(2, barWidth - 2), barHeight, 2);
        else ctx.rect(x, y, Math.max(2, barWidth - 2), barHeight);
        ctx.fill();
        x += barWidth;
      }
    }
    draw();
  }catch(e){
    console.warn("Visualizer audio context:", e);
  }
}

function _vrZatrzymajAnimacje(){
  if(_vrAnimId){ cancelAnimationFrame(_vrAnimId); _vrAnimId = null; }
  if(_vrAudioCtx){ try{ _vrAudioCtx.close(); }catch(_){} _vrAudioCtx = null; }
  const canvas = $("vrCanvas");
  if(canvas){
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function _vrResetStan(){
  vrZatrzymajNagrywanie();
  _vrZatrzymajAnimacje();
  _vrChunks = [];
  _vrBlob = null;
  _vrSecs = 0;
  _vrUstawStatus("Gotowy", "var(--sel)", "var(--muted)");
  if($("vrTimer")) $("vrTimer").textContent = "00:00";
  if($("vrBtnStart")){
    $("vrBtnStart").style.display = "inline-flex";
    $("vrBtnStart").textContent = "🔴 Nagraj";
  }
  if($("vrBtnPause")) $("vrBtnPause").style.display = "none";
  if($("vrBtnResume")) $("vrBtnResume").style.display = "none";
  if($("vrBtnStop")) $("vrBtnStop").style.display = "none";
  if($("vrBtnInsert")) $("vrBtnInsert").style.display = "none";
  if($("vrPreviewWrap")){
    $("vrPreviewWrap").style.display = "none";
    const prev = $("vrAudioPreview");
    if(prev){ prev.pause(); prev.removeAttribute("src"); prev.load(); }
  }
}

document.addEventListener("DOMContentLoaded", ()=>{
  $("vrBtnStart")?.addEventListener("click", vrRozpocznijNagrywanie);
  $("vrBtnPause")?.addEventListener("click", vrPauzaNagrywania);
  $("vrBtnResume")?.addEventListener("click", vrWznowNagrywanie);
  $("vrBtnStop")?.addEventListener("click", vrZatrzymajNagrywanie);
  $("vrBtnInsert")?.addEventListener("click", vrWstawNagranieDoNotatki);
});
/* ==========================================================================
   JW Study — highlight.js
   Kolorowanie zaznaczonego tekstu
   ========================================================================== */
"use strict";
/* ================= KOLOROWANIE ZAZNACZEŃ ================= */
const touchUI = ()=> matchMedia("(hover: none)").matches || isIOS();
function zapamietajKolor(i){
  let stare=[]; try{ stare=JSON.parse(lsGet(KP+"HlRecent","[]")); }catch(_){}
  const a=[+i,...(Array.isArray(stare)?stare:[]).map(Number).filter(x=>x!==+i)].slice(0,7);
  lsSet(KP+"HlRecent",JSON.stringify(a));
}
function renderHlBar(){
  const wybrany=+(lsGet(KP+"HlColor","1")||1);
  hlBar.innerHTML = [1,2,3,4,5,6,7].map(i=>`<div class="sw${i===wybrany?" sel":""}" style="background:var(--hl${i})" data-hl="${i}" title="Podświetl"></div>`).join("") +
    `<button type="button" class="tb" data-hl="0" title="Usuń kolor">⌫</button>
     <span class="sep"></span>
     <button type="button" class="tb fmt" data-fmt="b" title="Pogrubienie"><b>B</b></button>
     <button type="button" class="tb fmt" data-fmt="i" title="Kursywa"><i>I</i></button>
     <button type="button" class="tb fmt" data-fmt="u" title="Podkreślenie"><u>U</u></button>
     <button type="button" class="tb" data-search-selection title="Szukaj na podstawie zaznaczenia" aria-label="Szukaj na podstawie zaznaczenia">⌕</button>`;
}
renderHlBar();
function showHlBar(){
  const sel=getSelection();
  if(sel.isCollapsed||!sel.rangeCount){
    hlBar.style.display="none";
    document.body.classList.remove("ma-zaznaczenie");
    return;
  }
  const range=sel.getRangeAt(0);
  const cac=range.commonAncestorContainer;
  const el=cac.nodeType===1?cac:cac.parentElement;
  const cont=el?el.closest(".ncard .ncontent"):null;
  if(!cont){ hlBar.style.display="none"; document.body.classList.remove("ma-zaznaczenie"); return; }
  // podczas edycji (także pisania Apple Pencil) nie wyskakuj z paskiem kolorów —
  // formatowanie jest wtedy w pasku edycji, a Scribble musi mieć spokój
  if(cont.isContentEditable){ hlBar.style.display="none"; document.body.classList.remove("ma-zaznaczenie"); return; }
  /* Safari potrafi zwrócić pusty prostokąt dla zaznaczenia przez kilka wierszy.
     Bierzemy wtedy rzeczywisty, widoczny fragment zakresu, nie punkt 0×0. */
  const prostokaty = range.getClientRects ? [...range.getClientRects()].filter(x=>x.width||x.height) : [];
  const pierwszy = prostokaty.length ? prostokaty[0] : range.getBoundingClientRect();
  const ostatni = prostokaty.length ? prostokaty[prostokaty.length-1] : pierwszy;
  const granice = prostokaty.length ? prostokaty.reduce((a,x)=>({
    left:Math.min(a.left,x.left), right:Math.max(a.right,x.right),
    top:Math.min(a.top,x.top), bottom:Math.max(a.bottom,x.bottom)
  }),{left:pierwszy.left,right:pierwszy.right,top:pierwszy.top,bottom:pierwszy.bottom})
  : {left:pierwszy.left,right:pierwszy.right,top:pierwszy.top,bottom:pierwszy.bottom};
  hlBar.style.display="flex";
  document.body.classList.add("ma-zaznaczenie");
  const w = Math.min(hlBar.offsetWidth || 380, innerWidth-16);
  const h = hlBar.offsetHeight || 52;
  /* Granice bierzemy z obszaru FAKTYCZNIE widocznego, nie z wysokości okna.
     Przy otwartej klawiaturze okno zostaje tej samej wysokości, tylko dolna
     część jest zasłonięta — pasek liczony ze starych granic lądował pod nią. */
  const ob = (typeof widocznyObszar==="function") ? widocznyObszar()
           : {lewo:0, gora:0, prawo:innerWidth, dol:innerHeight};
  const wLewo = (x)=>Math.max(ob.lewo+8, Math.min(x, ob.prawo-w-8));
  hlBar.style.bottom="auto";
  hlBar.classList.remove("pod-zazn","nad-zazn","obok-zazn");
  if(touchUI()){
    /* Systemowy callout jest w czytniku wyłączony. Paleta trzyma się jednej,
       przewidywalnej zasady: nad tekstem, a tylko przy górnej krawędzi pod nim. */
    const dok=document.querySelector("#fsWrap .ncard:not(.editing) .ntools");
    const dokRect=dok ? dok.getBoundingClientRect() : null;
    const dokTop=dokRect && dokRect.height>0 ? dokRect.top : ob.dol;
    const bezpiecznyDol=Math.min(ob.dol,dokTop)-8;
    /* iOS pokazuje własne menu „Kopiuj / Tłumacz / …” tuż przy zaznaczeniu.
       Gdy paleta aplikacji była tylko 16 px od tekstu, oba paski nachodziły
       na siebie. Rezerwujemy dodatkową przestrzeń wyłącznie na iOS; na
       Androidzie i komputerze zachowujemy dotychczasowe pozycjonowanie. */
    const odstep=16+(isIOS()?58:0);
    const pod=granice.bottom+odstep;
    const nad=granice.top-h-odstep;
    let y=(nad>=ob.gora+8) ? nad : pod;
    if(y+h>bezpiecznyDol) y=Math.max(ob.gora+8,granice.top-h-odstep);
    y=Math.max(ob.gora+8,Math.min(y,bezpiecznyDol-h));
    const cx=(granice.left+granice.right)/2;
    const lewo=wLewo(cx-w/2);
    hlBar.style.left=lewo+"px";
    hlBar.style.top=y+"px";
    hlBar.classList.add(y>=granice.bottom?"pod-zazn":"nad-zazn");
  } else {
    const lewo=wLewo(pierwszy.left+pierwszy.width/2-w/2);
    hlBar.style.left=lewo+"px";
    hlBar.style.setProperty("--hlWsk", Math.max(14,Math.min(w-14,pierwszy.left+pierwszy.width/2-lewo))+"px");
    hlBar.style.top = Math.max(ob.gora + 8,
                        Math.min(pierwszy.top - h - 8, ob.dol - h - 8)) + "px";
    hlBar.classList.add("nad-zazn");
  }
}
document.addEventListener("mouseup", e=>{
  if(e.target && e.target.closest && e.target.closest("#hlBar")) return;
  setTimeout(showHlBar,10);
});
// iPad/iPhone: pasek kolorów pojawia się szybko po zaznaczeniu palcem lub rysikiem
let selTimer=null;
document.addEventListener("selectionchange", ()=>{
  clearTimeout(selTimer);
  selTimer=setTimeout(showHlBar, touchUI()?90:30);
});
// po puszczeniu palca/rysika pokaż pasek od razu (bez wyczuwalnego opóźnienia)
document.addEventListener("touchend", ()=>{ setTimeout(showHlBar, 70); }, {passive:true});
document.addEventListener("pointerup", e=>{ if(e.pointerType==="pen"||e.pointerType==="touch") setTimeout(showHlBar, 70); }, {passive:true});
/* iOS potrafi pokazać menu systemowe niezależnie od media query, zwłaszcza
   z gładzikiem. Blokujemy zdarzenie wyłącznie w nieedytowanym czytniku. */
document.addEventListener("contextmenu", e=>{
  const cont=e.target && e.target.closest ? e.target.closest("#modalFs #fsWrap .ncard:not(.editing) .ncontent") : null;
  if(cont) e.preventDefault();
}, true);
// kliknięcie w pokolorowany fragment (poza edycją) → zaznacz go i pokaż paletę do zmiany koloru
document.addEventListener("click", e=>{
  const m = e.target && e.target.closest ? e.target.closest(".ncard .ncontent mark") : null;
  if(!m || m.closest('[contenteditable="true"]')) return;
  const range=document.createRange(); range.selectNodeContents(m);
  const sel=getSelection(); sel.removeAllRanges(); sel.addRange(range);
  setTimeout(showHlBar, 0);
});
function saveContentEl(contEl, n){
  pushUndo({type:"note", label:"zmianę w treści notatki", before:cloneNote(n)});
  contEl.querySelectorAll(".qhl").forEach(s=>{ s.replaceWith(...s.childNodes); });
  if(typeof przPrzenumeruj==="function") przPrzenumeruj(contEl);
  const clean=sanitize(contEl.innerHTML);
  contEl.innerHTML=hilite(clean);
  autolinkRefs(contEl);
  if(typeof odswiezOdnosnikiNotatek==="function") odswiezOdnosnikiNotatek(contEl);
  if(typeof przPrzenumeruj==="function") przPrzenumeruj(contEl);
  n.h=clean; n.c=htmlToPlain(clean);
  markDirty(n);
  /* Kolor został już naniesiony bezpośrednio w bieżącym DOM. Przerysowanie listy
     zmieniało kolejność wg daty modyfikacji i przesuwało kartę spod palca.
     Zostawiamy więc kartę dokładnie na miejscu i aktualizujemy jej wpis w cache. */
  const card=contEl.closest && contEl.closest(".ncard");
  if(fsGuid){ fsListDirty=true; }
  else if(card){
    const data=card.querySelector(".pill.date");
    if(data){
      const tmp=document.createElement("div"); tmp.innerHTML=noteCardDate(n);
      if(tmp.firstElementChild) data.replaceWith(tmp.firstElementChild);
    }
    const hit=_cardCache.get(n.g);
    if(hit && hit.node===card){ hit.sig=noteCardSig(n); hit.note=n; }
  }
}
hlBar.addEventListener("pointerdown", e=>{
  e.preventDefault();
  const t = e.target.closest("[data-hl],[data-fmt]");
  if(!t) return;
  const sel=getSelection();
  if(!sel.rangeCount||sel.isCollapsed) return;
  const range=sel.getRangeAt(0);
  const base=range.commonAncestorContainer;
  const el=base.nodeType===1?base:base.parentElement;
  const contEl=el?el.closest(".ncard .ncontent"):null;
  if(!contEl) return;
  const card=contEl.closest(".ncard");
  const n=notes.find(x=>x.g===card.dataset.g);
  const hl=t.dataset.hl, fmt=t.dataset.fmt;
  if(fmt){ wrapTag(range, fmt); }
  else if(hl==="0") unwrapMarks(range,contEl);
  else { applyMark(range,+hl); lsSet(KP+"HlColor",String(hl)); zapamietajKolor(+hl); }
  if(sel.rangeCount) sel.removeAllRanges();
  hlBar.style.display="none";
  document.body.classList.remove("ma-zaznaczenie");
  renderHlBar();
  saveContentEl(contEl, n);
}, true);
function przesuniecieTekstu(cont,node,offset){
  const r=document.createRange(); r.selectNodeContents(cont); r.setEnd(node,offset);
  return r.toString().length;
}
function nalozKolorNaPrzedzial(cont,pocz,kon,color){
  if(kon<=pocz) return;
  const walker=document.createTreeWalker(cont,NodeFilter.SHOW_TEXT);
  const trafione=[]; let node,pozycja=0;
  while(node=walker.nextNode()){
    const nast=pozycja+node.nodeValue.length;
    const a=Math.max(0,pocz-pozycja), b=Math.min(node.nodeValue.length,kon-pozycja);
    if(b>a) trafione.push({node,a,b});
    pozycja=nast; if(pozycja>=kon) break;
  }
  /* Od końca, aby splitText nie przesuwał granic wcześniejszych fragmentów. */
  for(let i=trafione.length-1;i>=0;i--){
    const x=trafione[i]; let tekst=x.node;
    if(x.b<tekst.nodeValue.length) tekst.splitText(x.b);
    if(x.a>0) tekst=tekst.splitText(x.a);
    const mark=document.createElement("mark"); mark.className="hl"+color;
    tekst.parentNode.insertBefore(mark,tekst); mark.appendChild(tekst);
  }
}
function przebudujKolory(range,cont,color){
  /* Zapisujemy kolory jako przedziały znaków, zdejmujemy WSZYSTKIE znaczniki,
     a potem budujemy je od nowa. Dzięki temu zaznaczenie zaczynające się
     wewnątrz starego <mark> nie może utworzyć drugiego <mark> w jego środku. */
  const dl=(cont.textContent||"").length, kolory=new Uint8Array(dl);
  [...cont.querySelectorAll("mark")].forEach(m=>{
    const k=+(((m.className||"").match(/hl([1-7])/)||[])[1]||0); if(!k) return;
    const r=document.createRange(); r.selectNodeContents(m);
    const a=przesuniecieTekstu(cont,r.startContainer,r.startOffset);
    const b=przesuniecieTekstu(cont,r.endContainer,r.endOffset);
    kolory.fill(k,Math.max(0,a),Math.min(dl,b));
  });
  const pocz=przesuniecieTekstu(cont,range.startContainer,range.startOffset);
  const kon=przesuniecieTekstu(cont,range.endContainer,range.endOffset);
  kolory.fill(color||0,Math.max(0,pocz),Math.min(dl,kon));
  [...cont.querySelectorAll("mark")].reverse().forEach(m=>m.replaceWith(...m.childNodes));
  cont.normalize();
  const przedzialy=[]; let i=0;
  while(i<dl){
    const k=kolory[i], a=i; while(i<dl&&kolory[i]===k)i++;
    if(k) przedzialy.push({a,b:i,k});
  }
  for(let j=przedzialy.length-1;j>=0;j--){
    const x=przedzialy[j]; nalozKolorNaPrzedzial(cont,x.a,x.b,x.k);
  }
  cont.querySelectorAll("mark:empty").forEach(m=>m.remove());
}
function applyMark(range,color){
  const cont=(range.commonAncestorContainer.nodeType===1
    ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement).closest(".ncontent");
  if(cont) przebudujKolory(range,cont,color);
}
function wrapTag(range,tag){
  const el=document.createElement(tag);
  try{ range.surroundContents(el); }
  catch(err){ const frag=range.extractContents(); el.appendChild(frag); range.insertNode(el); }
}
function unwrapMarks(range,contEl){
  przebudujKolory(range,contEl,0);
}


/* Rejestr wejsc modulu dla zaczepow w rdzeniu (index.html). */
window.__modulObrazow = {
  showImgBar, hideImgBar, insertImageUrl, compressImage,
  insertMediaElement, obsluzWyborPlikowMedia, obsluzWyborPlikowDokumentow,
  wybierzPlikMedia, otworzDyktafon, _vrResetStan, imgDragSprzataj,
  podepnijOdtwarzaczeWKontenerze, showHlBar, applyMark, unwrapMarks,
  renderHlBar, startImgMoveFor, cancelImgMove
};
window.__modulObrazowGotowy = true;
