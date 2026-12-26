/* ==========================================================================
   JW Study — modul-map.js (v867, etap 2 podzialu monolitu)
   Mapa mysli (Karty Flow), mapa tematow, okno historii wersji notatki
   z porownaniem roznic slowo w slowo oraz rozstrzyganie roznic po
   wczytaniu kopii z JW Library.

   Ten plik NIE laduje sie przy starcie aplikacji. Rdzen (index.html)
   wczytuje go leniwie przy pierwszym wejsciu w ktorys z tych widokow,
   w wersji zgodnej z APP_BUILD (?v=...). Po pierwszym uzyciu service
   worker trzyma go w cache urzadzenia (lista OPTIONAL w sw.js), wiec
   offline dziala jak dotad. Pierwsze otwarcie bez internetu pokazuje
   czytelny komunikat w rdzeniu, a nie blad.

   Funkcje dziela globalna przestrzen nazw z rdzeniem, tak jak wczesniej
   w jednym pliku. Zapis historii wersji (saveVersion, magazyn wersji,
   migracja starej historii) zostal w rdzeniu, bo wola go zapis notatki
   takze zanim widok historii zostanie otwarty po raz pierwszy.
   Format danych, kopii i synchronizacji bez zmian.
   ========================================================================== */
/* ==========================================================================
   JW Study — roznice.js
   ROZSTRZYGANIE RÓŻNIC PO WCZYTANIU KOPII Z JW LIBRARY

   Droga powrotna z JW Library istniała od dawna, ale rozstrzygała po cichu
   i w obie strony gubiła pracę:

   • notatkę zmienioną TUTAJ import pomijał w całości — wersja z JW Library
     znikała bez słowa, doliczona do „pominięto";
   • notatkę zmienioną TYLKO w JW Library nadpisywał i przy okazji kasował
     formatowanie oraz zdjęcia. JW Library trzyma notatki jako czysty tekst,
     więc nie miał ich skąd odtworzyć — i nikt się o tym nie dowiadywał.

   Obie decyzje bywają słuszne. Żadnej nie da się podjąć za kogoś, bo tylko
   autor wie, która wersja jest tą właściwą. Pokazujemy więc oba teksty obok
   siebie i pytamy — ale TYLKO o notatki, które naprawdę się rozjechały.
   Nowe i niezmienione wchodzą bez pytania, jak dotąd.
   ========================================================================== */
"use strict";

let _roznice = [];          // lista do rozstrzygnięcia
let _wybory  = {};          // guid → "moja" | "biblioteka"

/** Krótki podgląd tekstu — tyle, żeby rozpoznać notatkę, nie żeby ją czytać. */
function skrotTekstu(t, ile){
  const czysty = String(t||"").replace(/\s+/g," ").trim();
  if(!czysty) return "<i>(pusta)</i>";
  return esc(czysty.length > ile ? czysty.slice(0, ile) + "…" : czysty);
}
function dataPolska(iso){
  if(!iso) return "—";
  const d = new Date(iso);
  if(isNaN(d)) return "—";
  return d.toLocaleDateString("pl", {day:"numeric", month:"long", year:"numeric"}) +
         " " + d.toTimeString().slice(0,5);
}

/** Buduje wiersz jednej różnicy. */
function wierszRoznicy(r){
  const wybor = _wybory[r.g] || "moja";
  /* Ostrzeżenie pokazujemy tylko tam, gdzie jest co stracić — przy notatce bez
     formatowania byłoby szumem, a szum uczy klikać bez czytania. */
  const strata = r.zeZdjeciem ? "formatowanie i zdjęcia"
               : r.zFormatowaniem ? "formatowanie" : "";
  return `<div class="roz" data-roz="${esc(r.g)}">
    <div class="roz-tyt">${skrotTekstu(r.moja.t || r.biblioteka.t, 70)}</div>
    <div class="roz-powod">${esc(r.powod)}</div>
    <div class="roz-pary">
      <label class="roz-opcja${wybor==="moja"?" wybrana":""}">
        <input type="radio" name="roz-${esc(r.g)}" value="moja"${wybor==="moja"?" checked":""}>
        <span class="roz-skad">Ta z aplikacji</span>
        <span class="roz-data">${esc(dataPolska(r.moja.mo))}</span>
        <span class="roz-tresc">${skrotTekstu(r.moja.c, 260)}</span>
        ${strata?`<span class="roz-uwaga">zachowuje ${esc(strata)}</span>`:""}
      </label>
      <label class="roz-opcja${wybor==="biblioteka"?" wybrana":""}">
        <input type="radio" name="roz-${esc(r.g)}" value="biblioteka"${wybor==="biblioteka"?" checked":""}>
        <span class="roz-skad">Ta z JW Library</span>
        <span class="roz-data">${esc(dataPolska(r.biblioteka.mo))}</span>
        <span class="roz-tresc">${skrotTekstu(r.biblioteka.c, 260)}</span>
        ${strata?`<span class="roz-uwaga ostrz">usunie ${esc(strata)}</span>`:""}
      </label>
    </div>
  </div>`;
}

function rysujRoznice(){
  const box = $("rozLista"); if(!box) return;
  setHtml(box, _roznice.map(wierszRoznicy).join(""));
  const ile = _roznice.filter(r=>(_wybory[r.g]||"moja")==="biblioteka").length;
  setText($("rozPodsum"), ile
    ? "Zastąpisz notatek: " + ile + " z " + _roznice.length
    : "Nic nie zostanie zastąpione — wszystkie zostają takie, jak tutaj.");
}

/** Pokazuje okno różnic. Zwraca liczbę notatek faktycznie zastąpionych. */
function pokazRoznice(lista){
  _roznice = Array.isArray(lista) ? lista : [];
  _wybory = {};
  /* DOMYŚLNIE ZOSTAJE TO, CO TUTAJ. Wybór domyślny musi być tym, który niczego
     nie niszczy — zamknięcie okna bez czytania ma zostawić notatki w spokoju,
     a nie skasować formatowanie kilkudziesięciu z nich. */
  _roznice.forEach(r=>{ _wybory[r.g] = "moja"; });
  if(!_roznice.length) return Promise.resolve(0);

  return new Promise(zakoncz=>{
    setText($("rozIle"), String(_roznice.length));
    rysujRoznice();
    openModal("modalRoznice");

    const posprzataj = ()=>{
      $("rozLista").onchange = null;
      $("rozWszystkieMoje").onclick = null;
      $("rozWszystkieBiblioteka").onclick = null;
      $("rozZastosuj").onclick = null;
      $("rozAnuluj").onclick = null;
    };

    $("rozLista").onchange = e=>{
      const pole = e.target.closest && e.target.closest('input[type="radio"]');
      const wiersz = pole && pole.closest("[data-roz]");
      if(!pole || !wiersz) return;
      _wybory[wiersz.dataset.roz] = pole.value;
      rysujRoznice();
    };
    $("rozWszystkieMoje").onclick = ()=>{
      _roznice.forEach(r=>{ _wybory[r.g]="moja"; }); rysujRoznice(); };
    $("rozWszystkieBiblioteka").onclick = ()=>{
      _roznice.forEach(r=>{ _wybory[r.g]="biblioteka"; }); rysujRoznice(); };
    $("rozAnuluj").onclick = ()=>{
      posprzataj(); closeModal("modalRoznice"); zakoncz(0); };
    $("rozZastosuj").onclick = async ()=>{
      const przycisk = $("rozZastosuj");
      przycisk.disabled = true;
      try{
        const ile = await zastosujWybory();
        posprzataj(); closeModal("modalRoznice"); zakoncz(ile);
      }catch(e){
        przycisk.disabled = false;
        reportSaveError(e, "różnice z JW Library");
      }
    };
  });
}

/** Wprowadza wybory w życie. Zwraca liczbę zastąpionych notatek. */
async function zastosujWybory(){
  const operacje = [];
  _roznice.forEach(r=>{
    if((_wybory[r.g]||"moja") !== "biblioteka") return;
    const n = notes.find(x=>x.g===r.g);
    if(!n) return;
    const nowa = Object.assign({}, n, {
      t: r.biblioteka.t,
      c: r.biblioteka.c,
      h: null,                  // JW Library nie ma formatowania — nie ma czego wstawić
      mo: r.biblioteka.mo || n.mo,
      ed: false                 // od tej chwili zgadza się z biblioteką
    });
    operacje.push({stara:n, nowa});
  });
  if(operacje.length){
    /* Najpierw zapisujemy wszystkie wybrane wersje, a dopiero po potwierdzeniu
       transakcji zmieniamy obiekty widoczne w aplikacji. Błąd miejsca lub
       przerwanie zapisu nie może zostawić ekranu w stanie innym niż baza. */
    if(idb) await idbBulkChunked("notes", operacje.map(x=>x.nowa));
    operacje.forEach(({stara, nowa})=>{
      if(typeof saveVersion==="function") saveVersion(stara);
      if(typeof pushUndo==="function" && typeof cloneNote==="function")
        pushUndo({type:"note", label:"zastąpienie notatki wersją z JW Library", before:cloneNote(stara)});
      Object.assign(stara, nowa);
    });
    renderAll();
  }
  return operacje.length;
}


/* ——— RÓŻNICE SŁOWO W SŁOWO ——— */

/** Tekst na słowa, z zachowaniem podziału na akapity jako osobnych „słów". */
function naSlowa(tekst){
  return String(tekst || "")
    .replace(/\r/g, "")
    .split(/(\n+|\s+)/)
    .filter(s=>s !== "" && !/^[ \t]+$/.test(s))
    .map(s=>/^\n+$/.test(s) ? "\n" : s);
}

/* Ile najwyżej kroków edycji szukamy. Koszt szukania rośnie z kwadratem tej
   liczby, więc jest to zawór bezpieczeństwa, nie ustawienie jakości: przy 3000
   przepisana od zera notatka na 2500 słów liczyła się 1,2 SEKUNDY, czyli okno
   otwierało się z wyraźnym zawahaniem. Przy 1200 to ułamek tego, a zwykła
   poprawka w notatce ma kilkanaście kroków i mieści się w kilku milisekundach. */
const ROZNICE_GRANICA = 1200;

/**
 * NAJKRÓTSZA ŚCIEŻKA EDYCJI (algorytm Myersa) na dowolnych tablicach.
 *
 * Zwraca listę kroków [typ, element] albo null, gdy różnic jest więcej niż
 * granica — wtedy woła się mnie po raz drugi, na akapitach zamiast słów.
 *
 * Brakujące przekątne trzeba czytać jako MINUS NIESKOŃCZONOŚĆ, nie jako zero.
 * Pierwsza wersja tej funkcji używała `map.get(k) || 0` i przy dwóch zupełnie
 * różnych tekstach cofanie po ścieżce wychodziło na złą przekątną: „Zupełnie
 * inny tekst tutaj" kontra „Nic wspólnego z poprzednim" dawało w wyniku słowo
 * „Zupełnie" trzy razy, a „tutaj" oznaczone jako wspólne z „poprzednim".
 */
function myersKroki(a, b, granica){
  const N = a.length, M = b.length;
  const MAX = Math.min(N + M, granica);
  const v = new Map([[1, 0]]);
  const g = (map, k)=>map.has(k) ? map.get(k) : -Infinity;
  const slady = [];
  let koniec = -1;
  for(let d = 0; d <= MAX && koniec < 0; d++){
    slady.push(new Map(v));            // stan PRZED krokiem d — potrzebny przy cofaniu
    for(let k = -d; k <= d; k += 2){
      const wDol = (k === -d) || (k !== d && g(v, k - 1) < g(v, k + 1));
      let x = wDol ? g(v, k + 1) : g(v, k - 1) + 1;
      if(!isFinite(x)) x = 0;
      let y = x - k;
      while(x < N && y < M && a[x] === b[y]){ x++; y++; }
      v.set(k, x);
      if(x >= N && y >= M){ koniec = d; break; }
    }
  }
  if(koniec < 0) return null;
  /* Cofanie po zapisanych stanach: dla danego d najpierw zdejmujemy wspólny
     odcinek (przekątną), potem jeden krok edycji — odwrotnie niż szło szukanie. */
  const kroki = [];
  let x = N, y = M;
  for(let d = koniec; d > 0; d--){
    const vp = slady[d];
    const k = x - y;
    const wDol = (k === -d) || (k !== d && g(vp, k - 1) < g(vp, k + 1));
    const kPrev = wDol ? k + 1 : k - 1;
    let xPrev = g(vp, kPrev);
    if(!isFinite(xPrev)) xPrev = 0;
    const yPrev = xPrev - kPrev;
    while(x > xPrev && y > yPrev){ kroki.push(["=", a[x - 1]]); x--; y--; }
    if(wDol) kroki.push(["+", b[yPrev]]);
    else     kroki.push(["-", a[xPrev]]);
    x = xPrev; y = yPrev;
  }
  while(x > 0 && y > 0){ kroki.push(["=", a[x - 1]]); x--; y--; }
  while(x > 0) kroki.push(["-", a[--x]]);
  while(y > 0) kroki.push(["+", b[--y]]);
  kroki.reverse();
  return kroki;
}

/**
 * RÓŻNICA SŁOWO W SŁOWO między dwiema tablicami słów.
 * Zwraca listę odcinków: {typ:"=", "-" albo "+", slowa:[...]}.
 *
 * Dlaczego Myers, a nie proste „porównaj wiersz do wiersza": wstawienie jednego
 * zdania na początku notatki przesuwa wszystko poniżej i porównanie
 * pozycja-do-pozycji pokazałoby CAŁĄ notatkę jako zmienioną. Myers znajduje
 * najdłuższy wspólny podciąg, więc pokazuje to jedno zdanie.
 *
 * Gdy notatka została przepisana od zera, dokładne szukanie po słowach jest
 * i kosztowne, i bezużyteczne — każde słowo inne. Wtedy schodzimy na poziom
 * AKAPITÓW: widać, które akapity wymieniono, a to jest cała informacja, jaka
 * w takiej sytuacji istnieje. Dopiero gdy i to nie wyjdzie, mówimy wprost:
 * cała stara treść usunięta, cała nowa dodana.
 */
function roznicaSlow(staraTab, nowaTab){
  const a = staraTab, b = nowaTab;
  /* Wspólny początek i koniec odcinamy od razu — to najtańsza część roboty
     i przy zwykłej poprawce zostaje po niej kilka słów do porównania. */
  let p = 0;
  while(p < a.length && p < b.length && a[p] === b[p]) p++;
  let s = 0;
  while(s < a.length - p && s < b.length - p
        && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
  const aSrodek = a.slice(p, a.length - s);
  const bSrodek = b.slice(p, b.length - s);

  const wynik = [];
  const dopisz = (typ, slowa)=>{
    if(!slowa.length) return;
    const ost = wynik[wynik.length - 1];
    if(ost && ost.typ === typ) ost.slowa.push(...slowa);
    else wynik.push({typ, slowa:[...slowa]});
  };
  dopisz("=", a.slice(0, p));

  if(!aSrodek.length || !bSrodek.length){
    dopisz("-", aSrodek);
    dopisz("+", bSrodek);
  }else{
    const kroki = myersKroki(aSrodek, bSrodek, ROZNICE_GRANICA);
    if(kroki){
      kroki.forEach(([typ, slowo])=>dopisz(typ, [slowo]));
    }else{
      const naAkapity = (tab)=>{
        const ak = [[]];
        tab.forEach(w=>{ if(w === "\n") ak.push([]); else ak[ak.length - 1].push(w); });
        return ak.map(x=>x.join(" ")).filter(x=>x !== "");
      };
      const aA = naAkapity(aSrodek), bA = naAkapity(bSrodek);
      const krokiA = (aA.length && bA.length) ? myersKroki(aA, bA, ROZNICE_GRANICA) : null;
      if(krokiA){
        krokiA.forEach(([typ, akapit], i)=>{
          if(i) dopisz(typ, ["\n"]);
          dopisz(typ, akapit.split(" "));
        });
      }else{
        dopisz("-", aSrodek);
        dopisz("+", bSrodek);
      }
    }
  }
  dopisz("=", a.slice(a.length - s));
  return wynik;
}

/**
 * Odcinki różnic na HTML do pokazania.
 *
 * Odstęp między odcinkami wychodzi NA ZEWNĄTRZ znaczników. Gdy siedział
 * w środku, zdanie „…wrócił z pola. Sługa nie kłócił…" pokazywało się jako
 * „…z pola.Sługa nie kłócił…": spacja przed wstawionym fragmentem należała do
 * poprzedniego odcinka, a ten kończył się na kropce. Teraz spacja jest
 * doklejana pomiędzy, więc widać ją niezależnie od tego, gdzie wypadła granica.
 */
function roznicaHtml(odcinki){
  const znacznik = {"=":"span", "-":"del", "+":"ins"};
  const czesci = [];
  odcinki.forEach(o=>{
    const t = znacznik[o.typ] || "span";
    /* Akapit („\n") wychodzi z odcinka osobno, żeby przełamanie wiersza nie
       trafiło w środek podświetlenia — inaczej zielone tło ciągnęłoby się przez
       pustą przestrzeń do końca wiersza. */
    let biezacy = [];
    const wypchnij = ()=>{
      if(!biezacy.length) return;
      const tekst = biezacy.join(" ");
      czesci.push(o.typ === "=" ? esc(tekst) : "<" + t + ">" + esc(tekst) + "</" + t + ">");
      biezacy = [];
    };
    o.slowa.forEach(w=>{
      if(w === "\n"){ wypchnij(); czesci.push("<br>"); }
      else biezacy.push(w);
    });
    wypchnij();
  });
  /* Spacje wstawiamy tylko pomiędzy sąsiadującymi kawałkami tekstu — nie po
     przełamaniu wiersza i nie przed nim. */
  let html = "";
  czesci.forEach((c, i)=>{
    const poprzedni = czesci[i - 1];
    if(i > 0 && poprzedni !== "<br>" && c !== "<br>") html += " ";
    html += c;
  });
  return html.trim() ? html : "<i>(bez treści)</i>";
}

/* Polska odmiana po liczbie: 1 słowo, 2–4 słowa, 5+ słów, ale 12 słów i 22 słowa.
   Bez tego okno pisało „+1 słów", co wygląda jak niedokończona robota. */
function odmianaSlow(n){
  const x = Math.abs(n) % 100, y = Math.abs(n) % 10;
  if(x === 1) return "słowo";
  if(y >= 2 && y <= 4 && !(x >= 12 && x <= 14)) return "słowa";
  return "słów";
}

/** Ile słów doszło, ile zniknęło — podsumowanie nad porównaniem. */
function roznicaPodsumowanie(odcinki){
  let dodane = 0, usuniete = 0, wspolne = 0;
  odcinki.forEach(o=>{
    const ile = o.slowa.filter(s=>s !== "\n").length;
    if(o.typ === "+") dodane += ile;
    else if(o.typ === "-") usuniete += ile;
    else wspolne += ile;
  });
  return {dodane, usuniete, wspolne};
}

/* ——— OKNO HISTORII ——— */

let _histNota = null;      // notatka, której historię pokazujemy
let _histWybor = {a:null, b:null};   // wybrane wersje w karcie „Porównaj”
let _histLista = [];       // jej wersje, od najnowszej
let _histKarta = "lista";  // "lista" albo "porownanie"

function histCzas(iso){
  const d = new Date(iso);
  if(isNaN(d)) return String(iso || "");
  const dwie = (x)=>String(x).padStart(2, "0");
  return dwie(d.getDate()) + "." + dwie(d.getMonth() + 1) + "." + d.getFullYear()
       + " " + dwie(d.getHours()) + ":" + dwie(d.getMinutes());
}
function histSlowa(html){
  return (String(html || "").replace(/<[^>]*>/g, " ").match(/\S+/g) || []).length;
}
/* Wersje z tej samej doby dostają podpis „dziś" / „wczoraj" — data w postaci
   19.08.2026 jest precyzyjna, ale przy szukaniu wczorajszej wersji trzeba ją
   najpierw przeliczyć w głowie. */
function histDzien(iso){
  const d = new Date(iso); if(isNaN(d)) return "";
  const doba = (x)=>new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const roznica = Math.round((doba(new Date()) - doba(d)) / 86400000);
  if(roznica === 0) return "dziś";
  if(roznica === 1) return "wczoraj";
  if(roznica < 7) return roznica + " dni temu";
  return "";
}

/** Treść notatki „teraz" — zawsze pierwsza pozycja do porównania. */
function histTeraz(){
  return {t:null, h:(_histNota && _histNota.h) || "", ttl:(_histNota && _histNota.t) || "",
          teraz:true};
}
function histWszystkieDoWyboru(){
  return [histTeraz(), ..._histLista];
}
function histPodpis(v, i){
  if(v.teraz) return "Teraz (bieżąca treść)";
  const dzien = histDzien(v.t);
  return histCzas(v.t) + (dzien ? " · " + dzien : "");
}

async function openHistory(ce){
  /* Wołane z paska edycji (ce = pole treści), ale ma działać i bez niego. */
  let n = null;
  if(ce){
    const karta = ce.closest(".ncard");
    if(karta) n = notes.find(x=>x.g === karta.dataset.g);
  }
  if(!n && typeof fsGuid !== "undefined" && fsGuid) n = notes.find(x=>x.g === fsGuid);
  if(!n){ toast("Nie wiadomo, której notatki dotyczy historia"); return; }
  _histNota = n;
  _histLista = await wersjeNotatki(n.g);
  _histKarta = "lista";
  rysujHistorie();
  openModal("modalHist");
}

function rysujHistorie(){
  const naglowek = $("modalHist").querySelector(".nn-head h3");
  if(naglowek) naglowek.textContent = "Historia wersji";
  const zak = $("histZakladki");
  if(zak){
    zak.innerHTML =
      '<button type="button" class="st-zak' + (_histKarta === "lista" ? " on" : "") + '" '
      + 'role="tab" data-hk="lista">Wersje (' + _histLista.length + ')</button>'
      + '<button type="button" class="st-zak' + (_histKarta === "porownanie" ? " on" : "") + '" '
      + 'role="tab" data-hk="porownanie">Porównaj</button>';
  }
  const lista = $("histLista"), por = $("histPorownanie");
  lista.style.display = _histKarta === "lista" ? "block" : "none";
  por.style.display   = _histKarta === "porownanie" ? "block" : "none";
  if(_histKarta === "lista") rysujListeWersji();
  else rysujPorownanie();
}

function rysujListeWersji(){
  const el = $("histLista");
  if(!_histLista.length){
    setHtml(el,
      '<div class="histPusto">Nie ma jeszcze zapisanych wcześniejszych wersji tej notatki.'
      + '<br><br>Wersja odkłada się przy zakończeniu edycji — nie częściej niż raz na '
      + WERSJE_ODSTEP_MIN + ' minut, żeby jedno posiedzenie nie zajęło całej historii.</div>');
    return;
  }
  const teraz = histTeraz();
  let html = '<div class="histWiersz histTeraz">'
    + '<div class="histKiedy"><b>Teraz</b><span>' + histSlowa(teraz.h) + ' słów</span></div>'
    + '<div class="histAkcje"><span class="histInfo">bieżąca treść notatki</span></div></div>';
  html += _histLista.map((v, i)=>{
    const dzien = histDzien(v.t);
    return '<div class="histWiersz" data-wers="' + i + '">'
      + '<div class="histKiedy"><b>' + esc(histCzas(v.t)) + '</b>'
      + '<span>' + histSlowa(v.h) + ' słów' + (dzien ? ' · ' + dzien : '')
      + (v.img ? ' · <span class="histZdj">było zdjęcie</span>' : '') + '</span></div>'
      + '<div class="histAkcje">'
      + '<button type="button" class="btn" data-hpor="' + i + '">Porównaj</button>'
      + '<button type="button" class="btn" data-hprzyw="' + i + '">Przywróć</button>'
      + '</div></div>';
  }).join("");
  setHtml(el, html);
}

function rysujPorownanie(){
  const el = $("histPorownanie");
  const wszystkie = histWszystkieDoWyboru();
  if(wszystkie.length < 2){
    setHtml(el, '<div class="histPusto">Do porównania potrzebne są dwie wersje. '
      + 'Na razie jest tylko bieżąca treść notatki.</div>');
    return;
  }
  /* Domyślnie: najnowsza zapisana wersja obok bieżącej treści — to porównanie,
     po które sięga się najczęściej („co zmieniłem ostatnio?"). */
  if(_histWybor.a == null || _histWybor.a >= wszystkie.length) _histWybor.a = 1;
  if(_histWybor.b == null || _histWybor.b >= wszystkie.length) _histWybor.b = 0;
  const opcje = (wybrany)=>wszystkie.map((v, i)=>
    '<option value="' + i + '"' + (i === wybrany ? " selected" : "") + '>'
    + esc(histPodpis(v, i)) + '</option>').join("");
  const a = wszystkie[_histWybor.a], b = wszystkie[_histWybor.b];
  const odcinki = roznicaSlow(naSlowa(htmlToPlain(a.h)), naSlowa(htmlToPlain(b.h)));
  const p = roznicaPodsumowanie(odcinki);
  setHtml(el,
    '<div class="histWybor">'
    + '<label>Starsza<select id="histA">' + opcje(_histWybor.a) + '</select></label>'
    + '<label>Nowsza<select id="histB">' + opcje(_histWybor.b) + '</select></label>'
    + '</div>'
    + '<div class="histBilans">'
    /* Pokazujemy tylko to, co się naprawdę zdarzyło. „−0 słów" obok „+12 słów"
       to zdanie o niczym, a przy każdym porównaniu jedna z tych liczb bywa zerem. */
    + (p.dodane   ? '<span class="histPlus">+' + p.dodane + ' ' + odmianaSlow(p.dodane) + '</span>' : '')
    + (p.usuniete ? '<span class="histMinus">−' + p.usuniete + ' ' + odmianaSlow(p.usuniete) + '</span>' : '')
    + (p.dodane === 0 && p.usuniete === 0
        ? '<span class="histInfo">te wersje mają tę samą treść</span>' : '')
    + '</div>'
    + '<div class="histDiff">' + roznicaHtml(odcinki) + '</div>'
    + '<div class="histLegenda"><ins>tak wygląda tekst dodany</ins> · '
    + '<del>tak wygląda usunięty</del> · porównanie dotyczy samego tekstu, '
    + 'nie pogrubień i kolorów</div>');
  const sa = $("histA"), sb = $("histB");
  if(sa) sa.onchange = ()=>{ _histWybor.a = +sa.value; rysujPorownanie(); };
  if(sb) sb.onchange = ()=>{ _histWybor.b = +sb.value; rysujPorownanie(); };
}

/* ——— OBSŁUGA OKNA ——— */
if($("modalHist")){
  $("modalHist").addEventListener("click", async ev=>{
    const zak = ev.target.closest("[data-hk]");
    if(zak){ _histKarta = zak.dataset.hk; rysujHistorie(); return; }

    const por = ev.target.closest("[data-hpor]");
    if(por){
      /* „Porównaj" przy wersji ustawia ją jako starszą, a bieżącą treść jako
         nowszą — czyli odpowiada na pytanie „co się od tego czasu zmieniło". */
      _histWybor.a = +por.dataset.hpor + 1;   // +1, bo na liście wyboru pierwsza jest bieżąca
      _histWybor.b = 0;
      _histKarta = "porownanie";
      rysujHistorie();
      return;
    }
    const przyw = ev.target.closest("[data-hprzyw]");
    if(przyw){
      const v = _histLista[+przyw.dataset.hprzyw];
      const n = _histNota;
      if(!v || !n) return;
      const ostrzZdj = v.img
        ? "<br><br>⚠️ Ta wersja zawierała <b>zdjęcia</b> — historia ich nie przechowuje "
          + "(zajmowałyby zbyt dużo miejsca), więc po przywróceniu trzeba je wstawić ponownie."
        : "";
      const zgoda = await askConfirm("Przywrócić tę wersję?",
        "Obecna treść notatki zostanie zastąpiona wersją z " + histCzas(v.t)
        + ".<br><br>Bieżącą treść zapiszemy w historii, więc będzie można wrócić." + ostrzZdj,
        {okLabel:"Przywróć", danger:!!v.img});
      if(!zgoda) return;
      /* Zapis bieżącej treści MUSI pójść przed podmianą i musi się dokończyć —
         inaczej próg czasowy mógłby go pominąć i droga powrotna by nie istniała. */
      await wersjeZapiszTeraz(n);
      pushUndo({type:"note", label:"przywrócenie wersji", before:cloneNote(n)});
      n.h = v.h; n.c = htmlToPlain(v.h); markDirty(n); renderAll();
      _histLista = await wersjeNotatki(n.g);
      rysujHistorie();
      toast("Przywrócono wersję z " + histCzas(v.t));
      return;
    }
  });
}

/**
 * Zapis wersji z pominięciem progu czasowego i z czekaniem na koniec.
 * Używany tam, gdzie treść zaraz zniknie (przywracanie), więc „za wcześnie"
 * nie jest powodem do pominięcia.
 */
async function wersjeZapiszTeraz(n){
  if(!n || !n.h || !idb) return;
  const light = wersjaBezZdjec(n.h);
  if(light.length > WERSJA_MAX_ZNAKOW) return;
  try{
    const lista = await wersjeNotatki(n.g);
    if(lista.length && lista[0].h === light) return;
    const nowa = {t:new Date().toISOString(), h:light, ttl:n.t || "", img:/<img/i.test(n.h)};
    await idbPut("wersje", {g:n.g, lista:wersjeProzchudz([nowa, ...lista])});
  }catch(e){}
}

/* ==========================================================================
   JW Study — mapa.js
   MAPA TEMATÓW — osobista encyklopedia notatek

   CO BYŁO NIE TAK

   Etykiet jest kilkadziesiąt i leżą w jednej kolumnie, jedna pod drugą. Ta
   kolumna świetnie nadaje się do JEDNEJ rzeczy: zawężenia listy notatek do
   wybranej etykiety. Nie nadaje się do drugiej, wcale nie rzadszej: zobaczenia,
   JAK TO WSZYSTKO SIĘ ZE SOBĄ TRZYMA.

     • przy czterdziestu paru pozycjach nie widać, które są o tym samym;
     • sekcje istniały (grupują etykiety), ale w wąskiej kolumnie wyglądały jak
       kolejny wiersz listy, a nie jak temat z podtematami;
     • nie było jak zapytać „co mam o WIERZE" — trzeba było klikać po kolei
       Ufność, Modlitwę, Próby i za każdym razem patrzeć na osobną listę;
     • licznik przy etykiecie mówił, ile jest notatek, ale nic nie mówił o tym,
       ile ich jest w całym temacie.

   JAK JEST TERAZ

   Osobny ekran: po lewej drzewo tematów, po prawej notatki wybranego miejsca.

       WIARA                    107
         ↳ Ufność                34
         ↳ Modlitwa              61
         ↳ Próby                 12

   Kliknięcie WIARY pokazuje notatki z WSZYSTKICH podtematów naraz — i to jest
   ta „encyklopedia": jedno miejsce, w którym widać cały temat. Kliknięcie
   podtematu zawęża do niego.

   TRZY DECYZJE, KTÓRE WARTO ZNAĆ

   1. MAPA NIE MA WŁASNYCH DANYCH. Temat główny to SEKCJA, podtemat to
      ETYKIETA — czyli dokładnie to, co już jest w aplikacji i co jedzie
      w kopii zapasowej oraz w pliku uzgadniania. Osobne drzewo tematów
      znaczyłoby DRUGĄ ewidencję tego samego: notatka musiałaby być przypisana
      dwa razy, a po miesiącu jedno z przypisań byłoby nieaktualne. Tu nie ma
      czego rozjechać, bo nie ma drugiego zapisu. Skutek uboczny jest
      przyjemny: mapa działa od pierwszego otwarcia, na etykietach, które już
      masz — nie trzeba niczego przepisywać.

   2. LICZNIK TEMATU TO NOTATKI, NIE SUMA PODTEMATÓW. Notatka z etykietami
      „Ufność" i „Modlitwa" liczy się w temacie WIARA RAZ. Suma podtematów
      (34 + 61 + 12) dawałaby liczbę większą od liczby notatek, jakich w ogóle
      jest — a to jedyna rzecz, której licznik nie może robić, bo wtedy nikt mu
      już nie wierzy.

   3. DRZEWO MA DWA POZIOMY, NIE DOWOLNIE WIELE. Głębsze drzewa wyglądają
      bogato na komputerze i rozpadają się na telefonie: siódmy poziom to
      wcięcie na pół szerokości ekranu i nazwa łamana w środku wyrazu. Dwa
      poziomy to też dokładnie tyle, ile ma ludzka pamięć do takich rzeczy:
      temat i jego części.
   ========================================================================== */
"use strict";

/* Ile notatek pokazujemy naraz w prawym panelu. Temat może mieć ich tysiące,
   a nikt nie przewija tysiąca pozycji — do tego jest szukanie. */
const MAPA_ILE = 60;
/* Zapamiętane miejsce w mapie: wraca się do tego samego tematu. */
const MAPA_KLUCZ = KP + "Mapa";
/* Ile trwa uniesienie karty po naciśnięciu. Tyle, co jedno mrugnięcie —
   dłużej i zamiast potwierdzenia robi się z tego czekanie. */
const MAPA_KLIK_MS = 180;

let mapaWybor = null;      // {rodzaj:"temat"|"podtemat"|"poza"|"bez", id}
let mapaSzukane = "";
let mapaIle = MAPA_ILE;

/* ==========================================================================
   LICZENIE
   ========================================================================== */

/**
 * Liczniki dla całej mapy w JEDNYM przebiegu po notatkach.
 *
 * Przy ośmiu tysiącach notatek i czterdziestu etykietach osobne liczenie dla
 * każdego węzła znaczyłoby czterdzieści przebiegów. Tutaj jest jeden: dla
 * każdej notatki dopisujemy jedynkę jej etykietom i — po jednej — każdemu
 * tematowi, którego dotknęła (patrz decyzja 2 w nagłówku pliku).
 *
 * Zwraca: tag (id etykiety → ile), sek (id sekcji → ile), poza, bez, razem.
 * Bez zapisu typu w nawiasach klamrowych — podwójna klamra w pliku wywraca
 * budowanie strony na GitHub Pages (pilnuje tego testy/audyt.js).
 */
function mapaLiczniki(){
  const tag = {}, sek = {};
  let poza = 0, bez = 0, razem = 0;
  const sekEtykiety = new Map();
  tags.forEach(t=>sekEtykiety.set(t.id, t.sec));
  const tematyTej = new Set();
  for(const n of notes){
    if(n.del) continue;
    razem++;
    const tg = Array.isArray(n.tg) ? n.tg : [];
    if(!tg.length){ bez++; continue; }
    tematyTej.clear();
    let maSekcje = false;
    for(const id of tg){
      tag[id] = (tag[id] || 0) + 1;
      const s = sekEtykiety.get(id);
      if(s !== undefined){ tematyTej.add(s); maSekcje = true; }
    }
    tematyTej.forEach(s=>{ sek[s] = (sek[s] || 0) + 1; });
    if(!maSekcje) poza++;
  }
  return {tag, sek, poza, bez, razem};
}

/** Drzewo do wyświetlenia: sekcje w swojej kolejności, w środku ich etykiety. */
function mapaDrzewo(licz){
  const q = norm(mapaSzukane);
  const posortowane = sections.slice().sort((a,b)=>(a.ord ?? 0) - (b.ord ?? 0));
  const wynik = [];
  posortowane.forEach(s=>{
    const pod = tags.filter(t=>t.sec === s.id).sort(cmpTags);
    /* Szukanie: temat zostaje, gdy pasuje sam ALBO gdy pasuje którykolwiek
       z jego podtematów — inaczej wpisanie „modlit" ukrywałoby WIARĘ i nie
       byłoby widać, gdzie znaleziony podtemat należy. */
    const pasujeTemat = !q || norm(s.name).indexOf(q) >= 0;
    const pasujacePod = pod.filter(t=>!q || norm(t.name).indexOf(q) >= 0);
    if(!pasujeTemat && !pasujacePod.length) return;
    wynik.push({rodzaj:"temat", sek:s, ile:licz.sek[s.id] || 0,
                pod: pasujeTemat ? pod : pasujacePod});
  });
  const luzne = tags.filter(t=>t.sec === undefined).sort(cmpTags)
    .filter(t=>!q || norm(t.name).indexOf(q) >= 0);
  if(luzne.length) wynik.push({rodzaj:"poza", sek:null, ile:licz.poza, pod:luzne});
  return wynik;
}

/** Notatki wybranego miejsca w mapie. */
function mapaNotatkiWybranego(){
  if(!mapaWybor) return [];
  const w = mapaWybor;
  let pasuje;
  if(w.rodzaj === "podtemat")      pasuje = n=>n.tg && n.tg.indexOf(w.id) >= 0;
  else if(w.rodzaj === "temat"){
    const wTemacie = new Set(tags.filter(t=>t.sec === w.id).map(t=>t.id));
    pasuje = n=>(n.tg || []).some(id=>wTemacie.has(id));
  }
  else if(w.rodzaj === "poza"){
    const luzne = new Set(tags.filter(t=>t.sec === undefined).map(t=>t.id));
    pasuje = n=>(n.tg || []).some(id=>luzne.has(id));
  }
  else pasuje = n=>!n.tg || !n.tg.length;
  return notes.filter(n=>!n.del && pasuje(n))
    .sort((a,b)=>String(b.mo || "").localeCompare(String(a.mo || "")));
}

/** Nazwa wybranego miejsca — do nagłówka prawego panelu. */
function mapaNazwaWyboru(){
  if(!mapaWybor) return "";
  if(mapaWybor.rodzaj === "temat")
    return ((sections.find(s=>s.id === mapaWybor.id) || {}).name) || "Temat";
  if(mapaWybor.rodzaj === "podtemat")
    return ((tags.find(t=>t.id === mapaWybor.id) || {}).name) || "Podtemat";
  if(mapaWybor.rodzaj === "poza") return "Poza tematami";
  return "Notatki bez etykiety";
}

/* ==========================================================================
   RYSOWANIE
   ========================================================================== */

/**
 * Polska odmiana po liczbie: 1 temat · 2 tematy · 5 tematów.
 * Bez tego podsumowanie mówiło „3 tematów", co przy każdym otwarciu mapy kłuje
 * w oczy. Trzy formy wystarczą na wszystkie słowa, których tu używamy.
 */
function mapaOdmiana(n, jeden, dwa, wiele){
  const x = Math.abs(n) % 100, y = Math.abs(n) % 10;
  if(x === 1) return jeden;
  if(y >= 2 && y <= 4 && !(x >= 12 && x <= 14)) return dwa;
  return wiele;
}
function mapaNotatek(n){ return n + " " + mapaOdmiana(n, "notatka", "notatki", "notatek"); }
function mapaTematow(n){ return n + " " + mapaOdmiana(n, "temat", "tematy", "tematów"); }
function mapaPodtematow(n){ return n + " " + mapaOdmiana(n, "podtemat", "podtematy", "podtematów"); }

function mapaWybrany(rodzaj, id){
  return !!mapaWybor && mapaWybor.rodzaj === rodzaj &&
         (id === undefined || mapaWybor.id === id);
}

function rysujMape(){
  const okno = $("modalMapa"); if(!okno) return;
  const licz = mapaLiczniki();
  const drzewo = mapaDrzewo(licz);

  /* ——— lewa strona: drzewo ——— */
  let html = "";
  if(!sections.length && !tags.length){
    html = `<div class="mapaPusto">Nie masz jeszcze ani jednej etykiety.
      Mapa buduje się z <b>sekcji</b> (temat główny) i <b>etykiet</b> (podtematy),
      więc zacznij od nadania notatkom etykiet.</div>`;
  } else if(!drzewo.length){
    html = `<div class="mapaPusto">Nic nie pasuje do „${esc(mapaSzukane)}”.</div>`;
  } else {
    html = drzewo.map(w=>{
      const idT = w.rodzaj === "temat" ? w.sek.id : "poza";
      const wybT = w.rodzaj === "temat" ? mapaWybrany("temat", w.sek.id) : mapaWybrany("poza");
      const nazwa = w.rodzaj === "temat" ? w.sek.name : "Poza tematami";
      const kolor = w.rodzaj === "temat" && w.sek.color ? w.sek.color : "";
      return `<div class="mapaGrupa">
        <div class="mapaTemat${wybT ? " wybrany" : ""}" data-temat="${esc(String(idT))}"
             role="treeitem" tabindex="0">
          ${kolor ? `<span class="mapaPasek" style="background:${esc(kolor)}"></span>` : ""}
          <span class="mapaNazwa">${esc(nazwa)}</span>
          <span class="mapaIle">${w.ile}</span>
          ${w.rodzaj === "temat"
            ? `<button class="mapaMenu" type="button" data-menuTemat="${w.sek.id}"
                       title="Działania na temacie" aria-label="Działania na temacie">${IC_DOTS}</button>`
            : ""}
        </div>
        ${w.pod.map(t=>`
          <div class="mapaPod${mapaWybrany("podtemat", t.id) ? " wybrany" : ""}"
               data-pod="${t.id}" role="treeitem" tabindex="0">
            <span class="mapaStrzalka">↳</span>
            <span class="mapaKropka" style="background:${esc(t.color || "var(--accent2)")}"></span>
            <span class="mapaNazwa">${esc(t.name)}</span>
            <span class="mapaIle">${licz.tag[t.id] || 0}</span>
            <button class="mapaMenu" type="button" data-menuPod="${t.id}"
                    title="Działania na podtemacie" aria-label="Działania na podtemacie">${IC_DOTS}</button>
          </div>`).join("")}
      </div>`;
    }).join("");
  }
  if(licz.bez){
    html += `<div class="mapaGrupa">
      <div class="mapaTemat mapaBez${mapaWybrany("bez") ? " wybrany" : ""}" data-temat="bez"
           role="treeitem" tabindex="0">
        <span class="mapaNazwa">Notatki bez etykiety</span>
        <span class="mapaIle">${licz.bez}</span>
      </div></div>`;
  }
  setHtml($("mapaDrzewo"), html);
  setText($("mapaPodsum"), mapaNotatek(licz.razem) + " · " + mapaTematow(sections.length) +
    " · " + mapaPodtematow(tags.length));

  /* ——— prawa strona: notatki wybranego miejsca ——— */
  rysujMapePrawa(licz);
}

/* ══════════════════════════════════════════════════════════════════════════
   SIATKA KART TEMATÓW

   Prawa strona mapy była pusta, dopóki nie wybrało się czegoś po lewej —
   zamiast czegokolwiek stało tam zdanie „Wybierz temat po lewej". Strona
   otwierała się więc pusta i najpierw trzeba było ją obsłużyć, żeby coś
   pokazała. A tematy MOŻNA pokazać od razu: jest ich kilka, każdy ma nazwę,
   kolor, liczbę notatek i swoje podtematy.

   Karta pokazuje też UDZIAŁ tematu w całości — cienki pasek pod liczbą.
   Bez niego „75" i „14" to dwie liczby; z nim widać, że jeden temat to
   połowa wszystkiego, a drugi margines.
   ══════════════════════════════════════════════════════════════════════════ */
function mapaKartyTematow(licz){
  const drzewo = mapaDrzewo(licz);
  const razem = Math.max(1, licz.razem);
  if(!drzewo.length && !licz.bez){
    return `<div class="mapaPusto mapaZacheta">
      <b>Nie masz jeszcze ani jednej etykiety.</b><br><br>
      Mapa buduje się z <b>sekcji</b> (temat główny) i <b>etykiet</b> (podtematy),
      więc zacznij od nadania notatkom etykiet.</div>`;
  }
  /* Kolejność kart = kolejność tematów w drzewie. Pierwsza karta pojawia się
     bez zwłoki, każda następna o 45 ms później — stąd `--i`. */
  const karty = drzewo.map((w, i)=>{
    const temat = w.rodzaj === "temat";
    const nazwa = temat ? w.sek.name : "Poza tematami";
    const kolor = (temat && w.sek.color) ? w.sek.color : "var(--muted)";
    const udzial = Math.round(w.ile / razem * 100);
    const chipy = w.pod.slice(0, 6).map(t=>
      `<span class="mapaKartaChip"><span class="mapaKropka" style="background:${
        esc(t.color || "var(--accent2)")}"></span>${esc(t.name)}<i>${licz.tag[t.id] || 0}</i></span>`).join("");
    return `<button type="button" class="mapaKarta" style="--kolT:${esc(kolor)};--i:${i}"
             data-karta="${esc(temat ? String(w.sek.id) : "poza")}">
      <span class="mapaKartaGora"></span>
      <span class="mapaKartaTyt">${esc(nazwa)}</span>
      <span class="mapaKartaIle"><b>${w.ile}</b>${esc(mapaOdmiana(w.ile, "notatka", "notatki", "notatek"))}</span>
      <span class="mapaKartaPasek"><i style="width:${Math.max(2, udzial)}%"></i></span>
      <span class="mapaKartaUdzial">${udzial}% wszystkich notatek</span>
      ${chipy ? `<span class="mapaKartaChipy">${chipy}${
        w.pod.length > 6 ? `<span class="mapaKartaChip mapaKartaWiecej">+${w.pod.length - 6}</span>` : ""
      }</span>` : `<span class="mapaKartaBrak">bez podtematów</span>`}
    </button>`;
  }).join("");
  const bez = licz.bez
    ? `<button type="button" class="mapaKarta mapaKartaBez" style="--kolT:var(--muted);--i:${drzewo.length}"
         data-karta="bez">
        <span class="mapaKartaGora"></span>
        <span class="mapaKartaTyt">Notatki bez etykiety</span>
        <span class="mapaKartaIle"><b>${licz.bez}</b>${esc(mapaOdmiana(licz.bez, "notatka", "notatki", "notatek"))}</span>
        <span class="mapaKartaUdzial">nie należą do żadnego tematu</span>
      </button>`
    : "";
  return `<div class="mapaWstep">
      <h3>Twoje tematy</h3>
      <p>Temat główny pokazuje notatki ze <b>wszystkich swoich podtematów</b> naraz —
         po to, żeby dało się zobaczyć cały temat w jednym miejscu.
         Podtemat zawęża do siebie.</p>
    </div>
    <div class="mapaKarty">${karty}${bez}</div>`;
}

function rysujMapePrawa(licz){
  const box = $("mapaTresc"); if(!box) return;
  if(!mapaWybor){ setHtml(box, mapaKartyTematow(licz)); return; }
  const lista = mapaNotatkiWybranego();
  const nazwa = mapaNazwaWyboru();
  /* Przy temacie pokazujemy jego podtematy jako plakietki — stąd wchodzi się
     głębiej bez wracania wzrokiem do drzewa. */
  let plakietki = "";
  if(mapaWybor.rodzaj === "temat"){
    const pod = tags.filter(t=>t.sec === mapaWybor.id).sort(cmpTags);
    if(pod.length) plakietki = `<div class="mapaChipy">` + pod.map(t=>
      `<button class="mapaChip" type="button" data-chip="${t.id}">
         <span class="mapaKropka" style="background:${esc(t.color || "var(--accent2)")}"></span>
         ${esc(t.name)} <span class="mapaIle">${(licz.tag[t.id] || 0)}</span></button>`).join("") + `</div>`;
  }
  const widoczne = lista.slice(0, mapaIle);
  const wiersze = widoczne.map(n=>{
    const gdzie = n.b && BOOKS[n.b]
      ? BOOKS[n.b] + (n.ch ? " " + n.ch + (n.v ? ":" + n.v : "") : "")
      : (n.pub ? String(n.pub) : "");
    const skrot = String(n.c || "").replace(/\s+/g, " ").trim().slice(0, 150);
    return `<button class="mapaWiersz" type="button" data-notatka="${esc(n.g)}">
      <span class="mapaTyt">${esc(n.t || "Bez tytułu")}</span>
      ${gdzie ? `<span class="mapaGdzie">${esc(gdzie)}</span>` : ""}
      ${skrot ? `<span class="mapaSkrot">${esc(skrot)}</span>` : ""}
    </button>`;
  }).join("");
  setHtml(box, `
    <div class="mapaNagl">
      <button class="mapaDoKart" type="button" id="mapaDoKart">‹ Wszystkie tematy</button>
      <h3>${esc(nazwa)}</h3>
      <div class="mapaNaglIle">${esc(mapaNotatek(lista.length))}${
        mapaWybor.rodzaj === "temat"
          ? " · " + esc(mapaPodtematow(tags.filter(t=>t.sec === mapaWybor.id).length))
          : ""}</div>
      <button class="btn" type="button" id="mapaNaListe">Pokaż na liście notatek</button>
    </div>
    ${plakietki}
    ${lista.length ? `<div class="mapaLista">${wiersze}</div>` : `<div class="mapaPusto">
       W tym miejscu nie ma jeszcze żadnej notatki.</div>`}
    ${lista.length > mapaIle
      ? `<div class="mapaWiecej"><button class="btn" type="button" id="mapaWiecej">Pokaż więcej (${lista.length - mapaIle})</button></div>`
      : ""}`);
}

/* ==========================================================================
   DZIAŁANIA
   ========================================================================== */

function mapaUstawWybor(rodzaj, id){
  mapaWybor = {rodzaj, id};
  mapaIle = MAPA_ILE;
  lsSet(MAPA_KLUCZ, JSON.stringify(mapaWybor));
  rysujMape();
  const p = $("mapaTresc"); if(p) p.scrollTop = 0;
}

/** Powrót ze środka tematu do siatki kart.
    Mapa pamięta ostatni temat między otwarciami, więc bez tej drogi powrotnej
    siatka kart pokazałaby się raz w życiu — przy pierwszym otwarciu — i nigdy
    więcej. Zapominamy też zapamiętany wybór, żeby następne wejście na mapę
    zaczynało się od widoku całości. */
function mapaWrocDoKart(){
  mapaWybor = null;
  mapaIle = MAPA_ILE;
  lsSet(MAPA_KLUCZ, "null");   /* „null", nie "" — otwieranie robi tu JSON.parse */
  rysujMape();
  const p = $("mapaTresc"); if(p) p.scrollTop = 0;
}

/** Menu działań na temacie głównym. */
function mapaMenuTematu(secId, kotwica){
  const s = sections.find(x=>x.id === secId); if(!s) return;
  const dd = $("dropdown");
  dd.innerHTML =
    `<div class="dd-lbl">${esc(s.name)}</div>` +
    `<div data-m="nowyPod">${ICO.tag}Nowy podtemat w tym temacie…</div>` +
    `<div data-m="zmien">${ICO.edit}Zmień nazwę tematu…</div>` +
    `<div class="dd-sep"></div>` +
    `<div data-m="gora">${IE_GORNY}Przenieś wyżej</div>` +
    `<div data-m="dol">${IE_DOLNY}Przenieś niżej</div>` +
    `<div class="dd-sep"></div>` +
    `<div data-m="usun" class="dd-danger">${ICO.trash}Usuń temat (podtematy zostają)</div>`;
  dd.style.display = "block";
  if(typeof oznaczPozycjeMenu === "function") oznaczPozycjeMenu(dd);
  placeDropdown(dd, kotwica);
  dd.onclick = async ev=>{
    const it = ev.target.closest("[data-m]"); if(!it) return;
    dd.style.display = "none";
    const m = it.dataset.m;
    if(m === "nowyPod"){
      const nazwa = await askText({title:"Nowy podtemat w „" + s.name + "”",
        placeholder:"np. Ufność", okLabel:"Utwórz"});
      if(!nazwa || !nazwa.trim()) return;
      const t = createTag(nazwa.trim());
      if(t){ setTagSection(t.id, s.id); rysujMape(); }
      return;
    }
    if(m === "zmien"){ await renameSection(s.id); rysujMape(); return; }
    if(m === "gora"){ moveSection(s.id, -1); rysujMape(); return; }
    if(m === "dol"){ moveSection(s.id, +1); rysujMape(); return; }
    if(m === "usun"){
      await deleteSection(s.id);
      if(!sections.some(x=>x.id === s.id) && mapaWybrany("temat", s.id)) mapaWybor = null;
      rysujMape();
    }
  };
}

/** Menu działań na podtemacie (etykiecie). */
function mapaMenuPodtematu(tagId, kotwica){
  const t = tags.find(x=>x.id === tagId); if(!t) return;
  const dd = $("dropdown");
  const inne = sections.slice().sort((a,b)=>(a.ord ?? 0) - (b.ord ?? 0))
    .filter(s=>s.id !== t.sec);
  dd.innerHTML =
    `<div class="dd-lbl">${esc(t.name)}</div>` +
    `<div data-m="zmien">${ICO.edit}Zmień nazwę podtematu…</div>` +
    `<div data-m="naListe">${ICO.search}Pokaż na liście notatek</div>` +
    (inne.length || t.sec !== undefined ? `<div class="dd-sep"></div><div class="dd-lbl">Przenieś do tematu</div>` : "") +
    inne.map(s=>`<div data-sec="${s.id}">${ICO.bookmark}${esc(s.name)}</div>`).join("") +
    (t.sec !== undefined ? `<div data-sec="brak">${IE_PUSTO}Poza tematami</div>` : "") +
    `<div class="dd-sep"></div><div data-m="nowyTemat">${ICO.plus}Nowy temat i przenieś tutaj…</div>`;
  dd.style.display = "block";
  if(typeof oznaczPozycjeMenu === "function") oznaczPozycjeMenu(dd);
  placeDropdown(dd, kotwica);
  dd.onclick = async ev=>{
    const sec = ev.target.closest("[data-sec]");
    if(sec){
      dd.style.display = "none";
      setTagSection(t.id, sec.dataset.sec === "brak" ? null : +sec.dataset.sec);
      rysujMape();
      return;
    }
    const it = ev.target.closest("[data-m]"); if(!it) return;
    dd.style.display = "none";
    if(it.dataset.m === "zmien"){ await renameTag(t.id); rysujMape(); return; }
    if(it.dataset.m === "naListe"){ mapaNaListe("podtemat", t.id); return; }
    if(it.dataset.m === "nowyTemat"){
      const nazwa = await askText({title:"Nowy temat główny",
        placeholder:"np. WIARA", okLabel:"Utwórz i przenieś"});
      if(!nazwa || !nazwa.trim()) return;
      const nm = nazwa.trim();
      if(sections.some(x=>norm(x.name) === norm(nm))){ toast("Taki temat już jest"); return; }
      const nowa = {id:nextSecId(), name:nm, ord:sections.length, open:true};
      sections.push(nowa); saveSections();
      setTagSection(t.id, nowa.id);
      rysujMape();
    }
  };
}

/**
 * Przejście z mapy na zwykłą listę notatek z nałożonym filtrem.
 * Temat główny korzysta z filtru „sec:<id>", dodanego w 04-filters.js — dzięki
 * temu cały temat da się pokazać na liście, a nie tylko jeden podtemat.
 */
function mapaNaListe(rodzaj, id){
  if(rodzaj === "temat")          filt.tag = "sec:" + id;
  else if(rodzaj === "podtemat")  filt.tag = id;
  else if(rodzaj === "bez")       filt.tag = "none";
  else                            filt.tag = "all";
  filt.book = "all"; filt.ch = null; filt.pub = "all";
  if(typeof expandedBook !== "undefined") expandedBook = null;
  if(typeof persistFilt === "function") persistFilt();
  if(typeof centrumSchowaj === "function") centrumSchowaj();
  zamknijMape();
  renderAll();
}

/* ==========================================================================
   OTWIERANIE I ZAMYKANIE
   ========================================================================== */

function otworzMape(){
  mapaIle = MAPA_ILE;
  mapaSzukane = "";
  const pole = $("mapaSzukaj"); if(pole) pole.value = "";
  /* Wracamy tam, gdzie się skończyło — mapa służy do wracania do tematu. */
  if(!mapaWybor){
    try{
      const z = JSON.parse(lsGet(MAPA_KLUCZ, "null"));
      if(z && z.rodzaj) mapaWybor = z;
    }catch(e){ mapaWybor = null; }
  }
  /* Zapamiętany temat mógł zostać w międzyczasie usunięty. */
  if(mapaWybor){
    const zyje = mapaWybor.rodzaj === "temat"    ? sections.some(s=>s.id === mapaWybor.id)
               : mapaWybor.rodzaj === "podtemat" ? tags.some(t=>t.id === mapaWybor.id)
               : true;
    if(!zyje) mapaWybor = null;
  }
  rysujMape();
  openModal("modalMapa");
}
function zamknijMape(){ closeModal("modalMapa"); }

/* ——— wpięcie w interfejs ——— */
if($("btnMapa")) $("btnMapa").onclick = otworzMape;

if($("modalMapa")){
  $("mapaDrzewo").onclick = e=>{
    const menuT = e.target.closest("[data-menuTemat]");
    if(menuT){ e.stopPropagation(); mapaMenuTematu(+menuT.dataset.menutemat, menuT); return; }
    const menuP = e.target.closest("[data-menuPod]");
    if(menuP){ e.stopPropagation(); mapaMenuPodtematu(+menuP.dataset.menupod, menuP); return; }
    const pod = e.target.closest("[data-pod]");
    if(pod){ mapaUstawWybor("podtemat", +pod.dataset.pod); return; }
    const temat = e.target.closest("[data-temat]");
    if(temat){
      const v = temat.dataset.temat;
      if(v === "poza") mapaUstawWybor("poza", null);
      else if(v === "bez") mapaUstawWybor("bez", null);
      else mapaUstawWybor("temat", +v);
    }
  };
  /* Klawiatura: Enter i spacja wybierają węzeł, na którym stoi ognisko. */
  $("mapaDrzewo").onkeydown = e=>{
    if(e.key !== "Enter" && e.key !== " ") return;
    const w = e.target.closest("[data-pod],[data-temat]");
    if(!w) return;
    e.preventDefault();
    w.click();
  };
  $("mapaTresc").onclick = e=>{
    /* KARTA TEMATU. Zanim widok się zmieni, karta na moment unosi się i dostaje
       mocniejszy cień — ruch trwa tyle, co jedno mrugnięcie, i mówi „to
       nacisnąłeś". Bez tego przejście wygląda, jakby strona podmieniła się sama
       z siebie. Zmiana widoku czeka na koniec ruchu, nie odwrotnie. */
    const karta = e.target.closest("[data-karta]");
    if(karta){
      const co = karta.dataset.karta;
      karta.classList.add("klik");
      const idz = ()=>{
        if(co === "poza") mapaUstawWybor("poza", null);
        else if(co === "bez") mapaUstawWybor("bez", null);
        else mapaUstawWybor("temat", +co);
      };
      if(matchMedia("(prefers-reduced-motion: reduce)").matches) idz();
      else setTimeout(idz, MAPA_KLIK_MS);
      return;
    }
    if(e.target.closest("#mapaDoKart")){ mapaWrocDoKart(); return; }
    const chip = e.target.closest("[data-chip]");
    if(chip){ mapaUstawWybor("podtemat", +chip.dataset.chip); return; }
    const wiersz = e.target.closest("[data-notatka]");
    if(wiersz){
      const n = notes.find(x=>x.g === wiersz.dataset.notatka);
      /* Czytnik otwiera się NA mapie, nie zamiast niej: po zamknięciu notatki
         wracasz do tego samego tematu, a nie do listy wszystkich notatek. */
      if(n && typeof openFs === "function") openFs(n);
      return;
    }
    if(e.target.closest("#mapaWiecej")){ mapaIle += MAPA_ILE; rysujMape(); return; }
    if(e.target.closest("#mapaNaListe") && mapaWybor){
      mapaNaListe(mapaWybor.rodzaj, mapaWybor.id);
    }
  };
  $("mapaSzukaj").oninput = e=>{ mapaSzukane = e.target.value || ""; rysujMape(); };
  $("mapaNowyTemat").onclick = async ()=>{
    await createSection();
    rysujMape();
  };
}


/* ==========================================================================
   MAPA MYŚLI HTML5 CANVAS (PROPOZYCJA 3 — NOWOCZESNE KARTY FLOW, v682)
   ========================================================================== */
(function(){
  "use strict";
  const MM_COLORS = ["#0f7653", "#d97706", "#2563eb", "#7c3aed", "#e11d48", "#0891b2", "#4f46e5", "#475569"];
  const MM_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  let _mmNote = null;
  let _mmData = null;
  let _mmSelId = "root";
  let _mmZoom = 1;
  let _mmPanX = 0;
  let _mmPanY = 0;
  let _mmDragId = null;
  let _mmPanning = false;
  let _mmLastPt = null;

  function _mmClone(obj){
    return JSON.parse(JSON.stringify(obj));
  }

  function _mmWyodrebnijBlokiZNotatki(n, strategia){
    const strat = strategia || "headings";
    const tmp = document.createElement("div");
    tmp.innerHTML = (n && n.c) ? n.c : "";
    const out = [];
    const pushBlk = (text, role) => {
      const clean = String(text || "").replace(/\s+/g, " ").trim();
      if(!clean) return;
      out.push({ id: "blk_" + out.length, text: clean, role });
    };

    const children = Array.from(tmp.children);
    if(children.length){
      children.forEach(el => {
        const tag = el.tagName;
        const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
        if(!txt) return;
        const isBoldOnly = (tag === "P" || tag === "DIV") && el.children.length === 1 && (el.children[0].tagName === "B" || el.children[0].tagName === "STRONG");
        const isHead = /^H[1-2]$/.test(tag) || isBoldOnly || /:$/.test(txt) || (txt.length <= 28 && !/[.!?]$/.test(txt));
        const isSubHead = /^H[3-4]$/.test(tag);

        if(tag === "UL" || tag === "OL"){
          Array.from(el.querySelectorAll("li")).forEach((li, liIdx) => {
            const liTxt = (li.textContent || "").replace(/\s+/g, " ").trim();
            if(!liTxt) return;
            const nested = li.closest("ul ul, ol ol, ul ol, ol ul");
            if(strat === "paragraphs") pushBlk(liTxt, liIdx === 0 && !out.length ? "branch" : "item");
            else if(strat === "lists") pushBlk(liTxt, nested ? "item" : "subbranch");
            else pushBlk(liTxt, "item");
          });
        } else if(strat === "paragraphs"){
          pushBlk(txt.replace(/:$/, ""), "branch");
        } else if(strat === "lists"){
          if(isHead) pushBlk(txt.replace(/:$/, ""), "branch");
          else if(isSubHead) pushBlk(txt.replace(/:$/, ""), "subbranch");
          else pushBlk(txt, "item");
        } else {
          if(isHead || isSubHead) pushBlk(txt.replace(/:$/, ""), isSubHead ? "subbranch" : "branch");
          else pushBlk(txt, "item");
        }
      });
    } else {
      const rawLines = (tmp.textContent || "").split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      rawLines.forEach(line => {
        const isHead = /:$/.test(line) || (line.length <= 28 && !/[.!?]$/.test(line));
        if(strat === "paragraphs") pushBlk(line.replace(/:$/, ""), "branch");
        else if(isHead) pushBlk(line.replace(/:$/, ""), "branch");
        else pushBlk(line.replace(/^[-•*]\s*/, ""), "item");
      });
    }
    if(out.length && !out.some(b => b.role === "branch")){
      out[0].role = "branch";
    }
    return out;
  }

  function mindmapZNotatki(n, opcje){
    const opt = opcje || {};
    const title = (n && n.t ? n.t : "").trim() || (typeof refLabel === "function" && n ? refLabel(n) : "") || "Mapa myśli";
    const sub = (typeof refLabel === "function" && n ? refLabel(n) : "") || "";
    const maxBranches = Number(opt.maxBranches) > 0 ? Number(opt.maxBranches) : 99;
    const maxItems = Number(opt.maxItems) > 0 ? Number(opt.maxItems) : 6;
    const maxItemLen = (opt.maxItemLen !== undefined) ? Number(opt.maxItemLen) : 55;
    const bloki = Array.isArray(opt.blocks) ? opt.blocks : _mmWyodrebnijBlokiZNotatki(n, opt.strategia || "headings");

    const branches = [];
    let curMain = null;
    let cur = null;
    let mainCount = 0;

    const pushBranch = (bTitle, asSub) => {
      const cleanTitle = (bTitle || ("Wątek " + (branches.length + 1))).replace(/:$/, "").slice(0, 56);
      const isSub = !!(asSub && curMain) || (mainCount >= maxBranches && curMain);
      const idx = branches.length;
      if(!isSub){
        const b = {
          id: "b_" + Date.now() + "_" + idx,
          parentId: "root",
          letter: MM_LETTERS[mainCount % MM_LETTERS.length],
          title: cleanTitle,
          color: MM_COLORS[mainCount % MM_COLORS.length],
          items: [],
          x: 0,
          y: 0
        };
        mainCount++;
        curMain = b;
        cur = b;
        branches.push(b);
      } else {
        const subIdx = branches.filter(x => x.parentId === curMain.id).length;
        const b = {
          id: "b_" + Date.now() + "_" + idx,
          parentId: curMain.id,
          letter: (curMain.letter || "A") + "." + (subIdx + 1),
          title: cleanTitle,
          color: curMain.color,
          items: [],
          x: 0,
          y: 0
        };
        cur = b;
        branches.push(b);
      }
    };

    const addItem = (txt) => {
      const clean = String(txt || "").replace(/\s+/g, " ").trim();
      if(!clean) return;
      if(!cur) pushBranch("Główne myśli", false);
      const parts = (maxItemLen > 0 && clean.length > maxItemLen * 1.7)
        ? clean.split(/(?<=[.!?])\s+/).filter(Boolean)
        : [clean];
      parts.forEach(p => {
        if(cur.items.length < maxItems){
          cur.items.push(maxItemLen > 0 && p.length > maxItemLen ? p.slice(0, maxItemLen - 2) + "…" : p);
        }
      });
    };

    bloki.forEach(blk => {
      if(!blk || blk.role === "skip") return;
      if(blk.role === "branch") pushBranch(blk.text, false);
      else if(blk.role === "subbranch") pushBranch(blk.text, true);
      else addItem(blk.text);
    });

    if(!branches.length){
      pushBranch("Główna myśl A", false);
      cur.items.push("Dodaj pierwszy podpunkt");
      pushBranch("Główna myśl B", false);
      cur.items.push("Rozwiń zagadnienie");
    }

    const data = { title, sub, branches };
    _mmAutoLayout(data);
    return data;
  }

  function _mmWrapWords(str, maxChars, maxLines){
    const words = String(str || "").trim().split(/\s+/).filter(Boolean);
    if(!words.length) return [""];
    const lines = [];
    let cur = "";
    for(let i = 0; i < words.length; i++){
      const w = words[i];
      if(!cur){
        cur = w.length > maxChars ? (w.slice(0, maxChars - 1) + "…") : w;
      } else if(cur.length + 1 + w.length <= maxChars){
        cur += " " + w;
      } else {
        lines.push(cur);
        if(lines.length >= maxLines){
          lines[lines.length - 1] = lines[lines.length - 1].replace(/…?$/, "…");
          return lines;
        }
        cur = w.length > maxChars ? (w.slice(0, maxChars - 1) + "…") : w;
      }
    }
    if(cur) lines.push(cur);
    return lines.slice(0, maxLines);
  }

  function _mmCardMetrics(b){
    const tLines = _mmWrapWords((b && b.title) || "Bez nazwy", 20, 2);
    const items = (b && Array.isArray(b.items) && b.items.length) ? b.items : [];
    const itemBlocks = items.map(it => {
      const maWerset = _mmZnajdzWersety(it).length > 0;
      return {
        maWerset,
        lines: _mmWrapWords(it, 28, 2)
      };
    });
    const headerH = tLines.length > 1 ? 54 : 38;
    const totalItemLines = itemBlocks.reduce((s, ib) => s + ib.lines.length, 0);
    const bodyH = items.length ? (10 + totalItemLines * 18 + Math.max(0, items.length - 1) * 5 + 12) : 14;
    return { tLines, itemBlocks, headerH, height: Math.max(54, headerH + bodyH) };
  }

  function _mmCardHeight(b){
    return _mmCardMetrics(b).height;
  }

  let _mmUndo = [];
  let _mmRedo = [];
  let _mmToggleBadges = [];

  function _mmUpdateUndoBtns(){
    const u = document.getElementById("mmUndoBtn");
    const r = document.getElementById("mmRedoBtn");
    if(u) u.disabled = !_mmUndo.length;
    if(r) r.disabled = !_mmRedo.length;
  }
  function _mmPushUndo(){
    if(!_mmData) return;
    _mmUndo.push(_mmClone(_mmData));
    if(_mmUndo.length > 30) _mmUndo.shift();
    _mmRedo = [];
    _mmUpdateUndoBtns();
  }
  function _mmHiddenIds(data){
    const hidden = new Set();
    if(!data || !Array.isArray(data.branches)) return hidden;
    const byId = new Map(data.branches.map(x => [x.id, x]));
    data.branches.forEach(b => {
      let cur = b;
      const seen = new Set();
      while(cur && cur.parentId && cur.parentId !== "root"){
        if(seen.has(cur.parentId)) break;
        seen.add(cur.parentId);
        const p = byId.get(cur.parentId);
        if(!p) break;
        if(p.collapsed){ hidden.add(b.id); break; }
        cur = p;
      }
    });
    return hidden;
  }
  function _mmZnajdzWersety(tekst){
    const res = [];
    if(!tekst || typeof REF_RX === "undefined" || typeof parseRef !== "function") return res;
    try{
      REF_RX.lastIndex = 0;
      let m;
      while((m = REF_RX.exec(tekst))){
        const ref = parseRef(m[0]);
        const url = ref && typeof finderUrl === "function" ? finderUrl(ref) : null;
        if(url && !res.some(x => x.label === m[0])) res.push({ label: m[0], url });
      }
    }catch(e){}
    return res;
  }
  function _mmRenderVerseChips(el, texts){
    if(!el) return;
    const seen = new Set();
    const list = [];
    (texts || []).forEach(t => {
      _mmZnajdzWersety(t).forEach(v => {
        if(!seen.has(v.label)){ seen.add(v.label); list.push(v); }
      });
    });
    el.innerHTML = "";
    list.forEach(v => {
      const a = document.createElement("a");
      a.className = "mm-verse-chip";
      a.href = v.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "📖 " + v.label;
      a.title = "Otwórz werset " + v.label;
      el.appendChild(a);
    });
    return list.length;
  }

  function _mmAutoLayout(data){
    if(!data || !Array.isArray(data.branches)) return;
    data.branches.forEach(b => { if(!b.parentId) b.parentId = "root"; });
    const hidden = _mmHiddenIds(data);
    const childrenOf = (pid) => data.branches.filter(b => b.parentId === pid && !hidden.has(b.id));
    const layout = data.layout || "tree";
    const gapY = 20;
    const cw = 236;

    const topAll = data.branches.filter(b => b.parentId === "root");
    topAll.forEach((b, i) => { b.letter = MM_LETTERS[i % MM_LETTERS.length]; });

    if(layout === "topdown"){
      const gapX = 24;
      const subtreeW = (pid) => {
        const kids = childrenOf(pid);
        if(!kids.length) return cw;
        const w = kids.reduce((s, k) => s + subtreeW(k.id), 0) + (kids.length - 1) * gapX;
        return Math.max(cw, w);
      };
      const placeDown = (pid, px, py, depth) => {
        const kids = childrenOf(pid);
        if(!kids.length) return;
        const parentH = pid === "root" ? 88 : _mmCardHeight(data.branches.find(x => x.id === pid));
        const totalW = kids.reduce((s, k) => s + subtreeW(k.id), 0) + (kids.length - 1) * gapX;
        let cx = px - totalW / 2;
        kids.forEach(k => {
          const sw = subtreeW(k.id);
          const kh = _mmCardHeight(k);
          k.side = 1;
          k.x = cx + sw / 2;
          k.y = py + parentH / 2 + 64 + kh / 2;
          placeDown(k.id, k.x, k.y, depth + 1);
          cx += sw + gapX;
        });
      };
      placeDown("root", 0, 0, 1);
      return;
    }

    const subtreeH = (pid) => {
      const kids = childrenOf(pid);
      const selfH = pid === "root" ? 88 : _mmCardHeight(data.branches.find(x => x.id === pid));
      if(!kids.length) return selfH;
      const kidsH = kids.reduce((s, k) => s + subtreeH(k.id), 0) + (kids.length - 1) * gapY;
      return Math.max(selfH, kidsH);
    };

    const placeChildren = (pid, px, py, side, depth) => {
      const kids = childrenOf(pid);
      if(!kids.length) return;
      const totalH = kids.reduce((s, k) => s + subtreeH(k.id), 0) + (kids.length - 1) * gapY;
      let cy = py - totalH / 2;
      const stepX = depth === 1 ? 315 : 280;
      kids.forEach(k => {
        const sh = subtreeH(k.id);
        k.side = side;
        k.x = px + side * stepX;
        k.y = cy + sh / 2;
        placeChildren(k.id, k.x, k.y, side, depth + 1);
        cy += sh + gapY;
      });
    };

    const top = childrenOf("root");
    const left = [], right = [];
    top.forEach((b, i) => {
      if(layout === "right") right.push(b);
      else if(i % 2 === 0) left.push(b);
      else right.push(b);
    });

    const placeRootSide = (arr, side) => {
      if(!arr.length) return;
      const totalH = arr.reduce((s, b) => s + subtreeH(b.id), 0) + (arr.length - 1) * gapY;
      let cy = -totalH / 2;
      arr.forEach(b => {
        const sh = subtreeH(b.id);
        b.side = side;
        b.x = side * (layout === "right" ? 280 : 315);
        b.y = cy + sh / 2;
        placeChildren(b.id, b.x, b.y, side, 2);
        cy += sh + gapY;
      });
    };
    placeRootSide(left, -1);
    placeRootSide(right, 1);
  }

  function _mmCanvas(){ return document.getElementById("mmCanvas"); }

  function _mmResize(){
    const c = _mmCanvas();
    if(!c) return;
    const r = c.getBoundingClientRect();
    if(!r.width || !r.height) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = r.width * dpr;
    c.height = r.height * dpr;
    const ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if(_mmFitPending){
      _mmFitPending = false;
      _mmZoom = Math.max(0.55, Math.min(1.05, (r.width - 36) / 920));
      _mmPanX = 0; _mmPanY = 0;
    }
    _mmDraw();
  }
  let _mmFitPending = false;

  function _mmRenderScene(ctx, w, h, opts){
    if(!ctx || !_mmData) return;
    const o = opts || {};
    const panX = o.panX || 0;
    const panY = o.panY || 0;
    const zoom = o.zoom || 1;
    const th = document.documentElement.getAttribute("data-theme") || "";
    const isDark = th === "dark" || th === "oled";
    const isOled = th === "oled";
    const layout = _mmData.layout || "tree";
    const hidden = _mmHiddenIds(_mmData);
    const visibleBranches = (_mmData.branches || []).filter(b => !hidden.has(b.id));
    const childCountMap = new Map();
    (_mmData.branches || []).forEach(x => {
      const p = x.parentId || "root";
      childCountMap.set(p, (childCountMap.get(p) || 0) + 1);
    });
    if(o.collectBadges) _mmToggleBadges = [];

    const accentRaw = (typeof getComputedStyle === "function" ? getComputedStyle(document.documentElement).getPropertyValue("--accent") : "").trim();
    const rootBg = /^#[0-9a-f]{6}$/i.test(accentRaw) ? accentRaw : "#0f7653";
    const rootBgDark = (typeof shade === "function") ? shade(rootBg, -.22) : rootBg;
    const rootTxt = (typeof czytelnyTekst === "function") ? czytelnyTekst(rootBg) : "#ffffff";
    const rootSubTxt = rootTxt === "#ffffff" ? "rgba(255,255,255,0.84)" : "rgba(28,43,36,0.74)";

    // Aktywna ścieżka od wybranej karty do środka
    const activePath = new Set();
    if(_mmSelId && _mmSelId !== "root"){
      let curId = _mmSelId;
      const seen = new Set();
      while(curId && curId !== "root" && !seen.has(curId)){
        seen.add(curId);
        activePath.add(curId);
        const node = (_mmData.branches || []).find(x => x.id === curId);
        curId = node ? (node.parentId || "root") : "root";
      }
    }

    if(o.grid){
      ctx.save();
      ctx.fillStyle = isDark ? "rgba(255,255,255,0.06)" : (typeof hexA === "function" ? hexA(rootBg, 0.11) : "rgba(15,118,83,0.07)");
      const step = 26 * zoom;
      const ox = (w / 2 + panX) % step;
      const oy = (h / 2 + panY) % step;
      for(let gx = ox; gx < w; gx += step){
        for(let gy = oy; gy < h; gy += step){
          ctx.fillRect(gx, gy, 1.5, 1.5);
        }
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(w / 2 + panX, h / 2 + panY);
    ctx.scale(zoom, zoom);

    const cw = 236;
    const byId = new Map(visibleBranches.map(x => [x.id, x]));

    // Organiczne gałęzie z gradientem i zwężaniem
    visibleBranches.forEach(b => {
      const parent = (b.parentId && b.parentId !== "root") ? byId.get(b.parentId) : null;
      const px = parent ? parent.x : 0;
      const py = parent ? parent.y : 0;
      const startColor = parent ? parent.color : rootBg;
      const endColor = b.color || rootBg;
      const onPath = activePath.has(b.id);

      let sx, sy, c1x, c1y, c2x, c2y, ex, ey;
      if(layout === "topdown"){
        const pH = parent ? _mmCardHeight(parent) : 88;
        const bH = _mmCardHeight(b);
        sx = px; sy = py + pH / 2;
        ex = b.x; ey = b.y - bH / 2;
        c1x = px; c1y = (sy + ey) / 2;
        c2x = b.x; c2y = (sy + ey) / 2;
      } else {
        const side = (b.x - px) < 0 ? -1 : 1;
        const pH = parent ? _mmCardHeight(parent) : 92;
        const bH = _mmCardHeight(b);
        sx = px + side * (parent ? (cw / 2) : 104);
        sy = parent ? Math.min(py, py - pH / 2 + 42) : py;
        ex = b.x - side * (cw / 2);
        ey = Math.min(b.y, b.y - bH / 2 + 42);
        c1x = (sx + ex) / 2; c1y = sy;
        c2x = (sx + ex) / 2; c2y = ey;
      }

      const grad = ctx.createLinearGradient(sx, sy, ex, ey);
      grad.addColorStop(0, startColor);
      grad.addColorStop(1, endColor);

      ctx.save();
      if(onPath){
        ctx.shadowColor = (typeof hexA === "function") ? hexA(endColor, 0.45) : endColor;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, ex, ey);
      ctx.strokeStyle = grad;
      ctx.lineCap = "round";
      ctx.lineWidth = onPath ? 3.5 : (parent ? 2.2 : 2.8);
      ctx.stroke();
      ctx.restore();
    });

    // Karty 3D z głębią, gradientowym nagłówkiem, pigułką i szklanym refleksem
    visibleBranches.forEach(b => {
      const m = _mmCardMetrics(b);
      const ch = m.height;
      const rx = b.x - cw / 2, ry = b.y - ch / 2;
      const isSel = (_mmSelId === b.id);
      const bDark = (typeof shade === "function") ? shade(b.color, -.22) : b.color;

      ctx.save();
      ctx.shadowColor = isSel
        ? ((typeof hexA === "function") ? hexA(b.color, 0.38) : b.color)
        : (isDark ? "rgba(0, 0, 0, 0.42)" : "rgba(15, 23, 42, 0.12)");
      ctx.shadowBlur = isSel ? 22 : 16;
      ctx.shadowOffsetY = isSel ? 8 : 5;
      ctx.beginPath();
      ctx.roundRect(rx, ry, cw, ch, 15);
      const cardGrad = ctx.createLinearGradient(rx, ry, rx, ry + ch);
      if(isOled){
        cardGrad.addColorStop(0, "#171820");
        cardGrad.addColorStop(1, "#0f1015");
      } else if(isDark){
        cardGrad.addColorStop(0, "#212e27");
        cardGrad.addColorStop(1, "#18221d");
      } else {
        cardGrad.addColorStop(0, "#ffffff");
        cardGrad.addColorStop(1, "#f7f9fb");
      }
      ctx.fillStyle = cardGrad;
      ctx.fill();
      ctx.restore();

      // Obramowanie + górny szklany refleks
      ctx.beginPath();
      ctx.roundRect(rx, ry, cw, ch, 15);
      ctx.strokeStyle = isSel ? b.color : (isDark ? "rgba(255,255,255,0.13)" : "rgba(15,23,42,0.09)");
      ctx.lineWidth = isSel ? 2.2 : 1;
      ctx.stroke();

      // Gradientowy pasek nagłówka karty + górny kolorowy akcent 4px (przycięte do zaokrągleń karty, żeby nie odstawały w Safari)
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(rx, ry, cw, ch, 15);
      ctx.clip();

      const hdrGrad = ctx.createLinearGradient(rx, ry, rx + cw, ry + m.headerH);
      hdrGrad.addColorStop(0, (typeof hexA === "function") ? hexA(b.color, isDark ? 0.24 : 0.14) : b.color);
      hdrGrad.addColorStop(1, (typeof hexA === "function") ? hexA(bDark, isDark ? 0.10 : 0.05) : b.color);
      ctx.fillStyle = hdrGrad;
      ctx.fillRect(rx, ry, cw, m.headerH);

      const topBarGrad = ctx.createLinearGradient(rx, ry, rx + cw, ry);
      topBarGrad.addColorStop(0, b.color);
      topBarGrad.addColorStop(1, bDark);
      ctx.fillStyle = topBarGrad;
      ctx.fillRect(rx, ry, cw, 4);

      // Wewnętrzny szklany połysk
      ctx.beginPath();
      ctx.moveTo(rx + 14, ry + 5);
      ctx.lineTo(rx + cw - 14, ry + 5);
      ctx.strokeStyle = isDark ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.72)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Pigułka oznaczenia (A / B.1) + wielowierszowy tytuł
      let textLeft = rx + 12;
      if(b.letter){
        ctx.font = "800 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
        const bw = Math.max(20, Math.ceil(ctx.measureText(b.letter).width) + 12);
        ctx.beginPath();
        ctx.roundRect(rx + 11, ry + 12, bw, 19, 9.5);
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(b.letter, rx + 11 + bw / 2, ry + 22);
        textLeft = rx + 11 + bw + 7;
      }

      ctx.fillStyle = isDark ? "#f8fafc" : "#0f172a";
      ctx.font = "750 12.8px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      m.tLines.forEach((tl, li) => {
        const lx = li === 0 ? textLeft : (rx + 12);
        ctx.fillText(tl, lx, ry + 21.5 + li * 16);
      });

      // Zawijane podpunkty (z oznaczeniem wersetów)
      let curY = ry + m.headerH + 13;
      ctx.font = "500 11.6px -apple-system, BlinkMacSystemFont, sans-serif";
      m.itemBlocks.forEach((ib) => {
        ctx.fillStyle = ib.maWerset ? (isDark ? "#c4b5fd" : "#6d28d9") : (isDark ? "#cbd5e1" : "#334155");
        ib.lines.forEach((lineTxt, li) => {
          const prefix = li === 0 ? (ib.maWerset ? "📖 " : "• ") : "   ";
          ctx.fillText(prefix + lineTxt, rx + 12, curY);
          curY += 18;
        });
        curY += 5;
      });

      // Przycisk zwijania/rozwijania podgałęzi na karcie
      const kidsCnt = childCountMap.get(b.id) || 0;
      if(kidsCnt > 0){
        const bx = layout === "topdown" ? b.x : (b.x + (b.side < 0 ? -cw / 2 - 12 : cw / 2 + 12));
        const by = layout === "topdown" ? (ry + ch + 11) : b.y;
        const label = b.collapsed ? ("+" + kidsCnt) : "−";
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.22)";
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(bx, by, 10.5, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 11px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, bx, by + 0.5);
        if(o.collectBadges) _mmToggleBadges.push({ id: b.id, x: bx, y: by, r: 13 });
      }
    });

    // Karta centralna 3D (gradient z aktywnej kompozycji + refleks)
    ctx.save();
    ctx.shadowColor = (typeof hexA === "function") ? hexA(rootBg, 0.34) : "rgba(15, 118, 83, 0.32)";
    ctx.shadowBlur = _mmSelId === "root" ? 26 : 18;
    ctx.shadowOffsetY = 6;
    ctx.beginPath();
    ctx.roundRect(-104, -46, 208, 92, 20);
    const rootGrad = ctx.createLinearGradient(-104, -46, 104, 46);
    rootGrad.addColorStop(0, rootBg);
    rootGrad.addColorStop(1, rootBgDark);
    ctx.fillStyle = rootGrad;
    ctx.fill();
    ctx.restore();

    // Szklana krawędź na karcie centralnej
    ctx.beginPath();
    ctx.roundRect(-104, -46, 208, 92, 20);
    ctx.strokeStyle = _mmSelId === "root" ? rootTxt : "rgba(255,255,255,0.28)";
    ctx.lineWidth = _mmSelId === "root" ? 2.4 : 1;
    ctx.stroke();

    ctx.fillStyle = rootTxt;
    ctx.font = "800 13.5px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const rootLines = _mmWrapWords(_mmData.title || "Mapa myśli", 23, 2);
    if(rootLines.length === 1){
      ctx.fillText(rootLines[0], 0, _mmData.sub ? -10 : 0);
    } else {
      ctx.fillText(rootLines[0], 0, -16);
      ctx.fillText(rootLines[1], 0, 4);
    }
    if(_mmData.sub){
      ctx.fillStyle = rootSubTxt;
      ctx.font = "600 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(_mmData.sub.slice(0, 28), 0, 27);
    }

    ctx.restore();
  }

  function _mmDraw(){
    const c = _mmCanvas();
    if(!c || !_mmData) return;
    const r = c.getBoundingClientRect();
    const w = r.width, h = r.height;
    if(!w || !h) return;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    _mmRenderScene(ctx, w, h, { panX: _mmPanX, panY: _mmPanY, zoom: _mmZoom, grid: true, collectBadges: true });
  }

  function _mmIsDescendant(candidateId, ancestorId){
    if(!_mmData || !candidateId || !ancestorId) return false;
    let cur = (_mmData.branches || []).find(x => x.id === candidateId);
    const seen = new Set();
    while(cur && cur.parentId && cur.parentId !== "root"){
      if(cur.parentId === ancestorId) return true;
      if(seen.has(cur.parentId)) break;
      seen.add(cur.parentId);
      cur = (_mmData.branches || []).find(x => x.id === cur.parentId);
    }
    return false;
  }

  function _mmSyncSidePanel(){
    const roleEl = document.getElementById("mmSelRole");
    const tInp = document.getElementById("mmNodeTitleInp");
    const subWrap = document.getElementById("mmRootSubWrap");
    const subInp = document.getElementById("mmNodeSubInp");
    const bWrap = document.getElementById("mmBranchEditWrap");
    const listEl = document.getElementById("mmItemsList");
    const parentSel = document.getElementById("mmParentSel");
    const subListEl = document.getElementById("mmSubBranchesList");
    if(!_mmData || !tInp) return;

    if(_mmSelId === "root"){
      roleEl.textContent = "Temat centralny mapy";
      tInp.value = _mmData.title || "";
      subWrap.style.display = "block";
      subInp.value = _mmData.sub || "";
      bWrap.style.display = "none";
    } else {
      const b = (_mmData.branches || []).find(x => x.id === _mmSelId);
      if(!b){ _mmSelId = "root"; return _mmSyncSidePanel(); }
      const isMain = (!b.parentId || b.parentId === "root");
      roleEl.textContent = (isMain ? "Gałąź główna " : "Podgałąź ") + (b.letter || "");
      tInp.value = b.title || "";
      subWrap.style.display = "none";
      bWrap.style.display = "block";

      if(parentSel){
        parentSel.innerHTML = `<option value="root">Środek mapy (gałąź główna)</option>` +
          (_mmData.branches || [])
            .filter(x => x.id !== b.id && !_mmIsDescendant(x.id, b.id))
            .map(x => `<option value="${x.id}">${esc((x.letter ? x.letter + " · " : "") + (x.title || "Karta"))}</option>`)
            .join("");
        parentSel.value = b.parentId || "root";
        parentSel.onchange = () => {
          _mmPushUndo();
          b.parentId = parentSel.value || "root";
          _mmAutoLayout(_mmData);
          _mmSyncSidePanel();
          _mmDraw();
        };
      }

      if(subListEl){
        const kids = (_mmData.branches || []).filter(x => x.parentId === b.id);
        const colBtn = document.getElementById("mmToggleCollapseBtn");
        if(colBtn){
          colBtn.style.display = kids.length ? "" : "none";
          colBtn.textContent = b.collapsed ? ("＋ Rozwiń (" + kids.length + ")") : "− Zwiń";
          colBtn.onclick = () => {
            _mmPushUndo();
            b.collapsed = !b.collapsed;
            _mmAutoLayout(_mmData);
            _mmSyncSidePanel();
            _mmDraw();
          };
        }
        subListEl.innerHTML = "";
        if(!kids.length){
          subListEl.innerHTML = `<span style="font-size:11.5px;color:var(--muted);">Brak podgałęzi — dodaj poniżej</span>`;
        } else {
          kids.forEach(k => {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "mm-sub-chip";
            chip.textContent = (k.letter ? k.letter + " " : "") + (k.title || "Podgałąź");
            chip.title = "Kliknij, aby edytować tę podgałąź";
            chip.onclick = () => { _mmSelId = k.id; _mmSyncSidePanel(); _mmDraw(); };
            subListEl.appendChild(chip);
          });
        }
      }

      const versesWrap = document.getElementById("mmVersesWrap");
      const sideVerses = document.getElementById("mmSideVerses");
      if(versesWrap && sideVerses){
        const vCnt = _mmRenderVerseChips(sideVerses, [b.title || ""].concat(b.items || []));
        versesWrap.style.display = vCnt > 0 ? "block" : "none";
      }

      listEl.innerHTML = "";
      (b.items || []).forEach((it, idx) => {
        const row = document.createElement("div");
        row.className = "mm-item-row";
        const inp = document.createElement("textarea");
        inp.rows = 2;
        inp.value = it;
        inp.placeholder = "Treść punktu…";
        inp.oninput = () => {
          b.items[idx] = inp.value;
          if(versesWrap && sideVerses){
            const vCnt = _mmRenderVerseChips(sideVerses, [b.title || ""].concat(b.items || []));
            versesWrap.style.display = vCnt > 0 ? "block" : "none";
          }
          _mmDraw();
        };
        const actions = document.createElement("div");
        actions.className = "mm-item-actions";
        const up = document.createElement("button");
        up.type = "button"; up.className = "btn small"; up.textContent = "▲";
        up.disabled = (idx === 0);
        up.title = "Przesuń punkt wyżej";
        up.onclick = () => {
          if(idx <= 0) return;
          _mmPushUndo();
          [b.items[idx - 1], b.items[idx]] = [b.items[idx], b.items[idx - 1]];
          _mmSyncSidePanel(); _mmDraw();
        };
        const dn = document.createElement("button");
        dn.type = "button"; dn.className = "btn small"; dn.textContent = "▼";
        dn.disabled = (idx >= b.items.length - 1);
        dn.title = "Przesuń punkt niżej";
        dn.onclick = () => {
          if(idx >= b.items.length - 1) return;
          _mmPushUndo();
          [b.items[idx], b.items[idx + 1]] = [b.items[idx + 1], b.items[idx]];
          _mmSyncSidePanel(); _mmDraw();
        };
        const del = document.createElement("button");
        del.type = "button";
        del.className = "btn small";
        del.textContent = "✕";
        del.title = "Usuń punkt";
        del.onclick = () => { _mmPushUndo(); b.items.splice(idx, 1); _mmSyncSidePanel(); _mmDraw(); };
        actions.appendChild(up);
        actions.appendChild(dn);
        actions.appendChild(del);
        row.appendChild(inp);
        row.appendChild(actions);
        listEl.appendChild(row);
      });
    }
  }

  function _mmScreenToWorld(sx, sy){
    const c = _mmCanvas();
    const r = c.getBoundingClientRect();
    return {
      x: (sx - r.width / 2 - _mmPanX) / _mmZoom,
      y: (sy - r.height / 2 - _mmPanY) / _mmZoom
    };
  }

  function _mmHit(wx, wy){
    if(Math.abs(wx) <= 104 && Math.abs(wy) <= 46) return "root";
    const hidden = _mmHiddenIds(_mmData);
    const bs = ((_mmData && _mmData.branches) || []).filter(b => !hidden.has(b.id));
    for(let i = bs.length - 1; i >= 0; i--){
      const b = bs[i];
      const ch = _mmCardHeight(b);
      if(Math.abs(wx - b.x) <= 120 && Math.abs(wy - b.y) <= ch / 2) return b.id;
    }
    return null;
  }

  function _mmHitBadge(wx, wy){
    for(let i = _mmToggleBadges.length - 1; i >= 0; i--){
      const g = _mmToggleBadges[i];
      if(Math.hypot(wx - g.x, wy - g.y) <= g.r) return g.id;
    }
    return null;
  }

  function _mmBindOnce(){
    const c = _mmCanvas();
    if(!c || c._mmBound) return;
    c._mmBound = true;

    window.addEventListener("resize", () => {
      if(document.getElementById("modalMindMap")?.classList.contains("show")) _mmResize();
    });

    let _mmDrawRaf = 0;
    const _mmScheduleDraw = () => {
      if(_mmDrawRaf) return;
      _mmDrawRaf = requestAnimationFrame(() => {
        _mmDrawRaf = 0;
        _mmDraw();
      });
    };

    const _mmPtrs = new Map();
    let _mmPinchPrev = null;
    let _mmDragUndoSaved = false;

    const _mmPinchMetrics = () => {
      const pts = Array.from(_mmPtrs.values());
      if(pts.length < 2) return null;
      const dx = pts[1].x - pts[0].x;
      const dy = pts[1].y - pts[0].y;
      return {
        dist: Math.max(10, Math.hypot(dx, dy)),
        mx: (pts[0].x + pts[1].x) / 2,
        my: (pts[0].y + pts[1].y) / 2
      };
    };

    c.addEventListener("pointerdown", e => {
      const r = c.getBoundingClientRect();
      const sx = e.clientX - r.left, sy = e.clientY - r.top;
      _mmPtrs.set(e.pointerId, { x: sx, y: sy });
      try { c.setPointerCapture(e.pointerId); } catch(_){}

      if(_mmPtrs.size >= 2){
        _mmDragId = null;
        _mmPanning = false;
        _mmPinchPrev = _mmPinchMetrics();
        return;
      }

      const w = _mmScreenToWorld(sx, sy);
      const badgeId = _mmHitBadge(w.x, w.y);
      if(badgeId){
        _mmPtrs.delete(e.pointerId);
        const br = (_mmData && _mmData.branches || []).find(x => x.id === badgeId);
        if(br){
          _mmPushUndo();
          br.collapsed = !br.collapsed;
          _mmAutoLayout(_mmData);
          _mmSyncSidePanel();
          _mmDraw();
        }
        return;
      }
      const hit = _mmHit(w.x, w.y);
      _mmLastPt = { x: sx, y: sy };
      _mmDragUndoSaved = false;
      if(hit){
        _mmSelId = hit;
        _mmDragId = (hit === "root") ? null : hit;
        _mmSyncSidePanel();
        _mmDraw();
      } else {
        _mmPanning = true;
      }
    });

    c.addEventListener("dblclick", e => {
      const r = c.getBoundingClientRect();
      const sx = e.clientX - r.left, sy = e.clientY - r.top;
      const w = _mmScreenToWorld(sx, sy);
      const hit = _mmHit(w.x, w.y);
      const inp = document.getElementById("mmInlineEditInp");
      if(!hit || !inp || !_mmData) return;
      const isRoot = (hit === "root");
      const node = isRoot ? null : (_mmData.branches || []).find(x => x.id === hit);
      if(!isRoot && !node) return;
      const wx = isRoot ? 0 : node.x;
      const wy = isRoot ? 0 : (node.y - _mmCardHeight(node) / 2 + 22);
      const px = r.width / 2 + _mmPanX + wx * _mmZoom;
      const py = r.height / 2 + _mmPanY + wy * _mmZoom;
      const boxW = Math.min(240, Math.max(170, 220 * _mmZoom));
      inp.style.left = Math.max(8, Math.min(r.width - boxW - 8, px - boxW / 2)) + "px";
      inp.style.top = Math.max(8, Math.min(r.height - 40, py - 16)) + "px";
      inp.style.width = boxW + "px";
      inp.value = isRoot ? (_mmData.title || "") : (node.title || "");
      inp.style.display = "block";
      inp.focus();
      inp.select();
      const commit = (save) => {
        inp.style.display = "none";
        inp.onkeydown = null;
        inp.onblur = null;
        if(!save) return;
        const val = inp.value.trim();
        if(!val) return;
        _mmPushUndo();
        if(isRoot) _mmData.title = val;
        else node.title = val;
        _mmSyncSidePanel();
        _mmDraw();
      };
      inp.onkeydown = (ev) => {
        if(ev.key === "Enter"){ ev.preventDefault(); commit(true); }
        else if(ev.key === "Escape"){ ev.preventDefault(); commit(false); }
      };
      inp.onblur = () => commit(true);
    });

    c.addEventListener("pointermove", e => {
      if(!_mmPtrs.has(e.pointerId)) return;
      const r = c.getBoundingClientRect();
      const sx = e.clientX - r.left, sy = e.clientY - r.top;
      const prev = _mmPtrs.get(e.pointerId);
      _mmPtrs.set(e.pointerId, { x: sx, y: sy });

      if(_mmPtrs.size >= 2){
        const curPinch = _mmPinchMetrics();
        if(curPinch && _mmPinchPrev){
          const scale = curPinch.dist / _mmPinchPrev.dist;
          const nextZoom = Math.max(0.30, Math.min(2.4, _mmZoom * scale));
          const wx = (_mmPinchPrev.mx - r.width / 2 - _mmPanX) / _mmZoom;
          const wy = (_mmPinchPrev.my - r.height / 2 - _mmPanY) / _mmZoom;
          _mmZoom = nextZoom;
          _mmPanX = curPinch.mx - r.width / 2 - wx * nextZoom;
          _mmPanY = curPinch.my - r.height / 2 - wy * nextZoom;
          _mmScheduleDraw();
        }
        _mmPinchPrev = curPinch;
        return;
      }

      if(!prev) return;
      const dx = sx - prev.x, dy = sy - prev.y;
      _mmLastPt = { x: sx, y: sy };
      if(_mmDragId && _mmData){
        const b = _mmData.branches.find(x => x.id === _mmDragId);
        if(b){
          if(!_mmDragUndoSaved && (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5)){
            _mmPushUndo();
            _mmDragUndoSaved = true;
          }
          b.x += dx / _mmZoom;
          b.y += dy / _mmZoom;
          _mmScheduleDraw();
        }
      } else if(_mmPanning){
        _mmPanX += dx;
        _mmPanY += dy;
        _mmScheduleDraw();
      }
    });

    const _mmEndPtr = (e) => {
      _mmPtrs.delete(e.pointerId);
      if(_mmPtrs.size < 2) _mmPinchPrev = null;
      if(_mmPtrs.size === 1){
        const rem = Array.from(_mmPtrs.values())[0];
        _mmLastPt = { x: rem.x, y: rem.y };
      } else if(_mmPtrs.size === 0){
        _mmDragId = null;
        _mmPanning = false;
        _mmLastPt = null;
      }
    };
    c.addEventListener("pointerup", _mmEndPtr);
    c.addEventListener("pointercancel", _mmEndPtr);

    c.addEventListener("wheel", e => {
      e.preventDefault();
      const r = c.getBoundingClientRect();
      const sx = e.clientX - r.left, sy = e.clientY - r.top;
      let dy = e.deltaY;
      if(e.deltaMode === 1) dy *= 16;
      else if(e.deltaMode === 2) dy *= 120;
      dy = Math.max(-90, Math.min(90, dy));
      const sens = e.ctrlKey ? 0.0065 : 0.0022;
      const factor = Math.exp(-dy * sens);
      const nextZoom = Math.max(0.30, Math.min(2.4, _mmZoom * factor));
      if(Math.abs(nextZoom - _mmZoom) < 0.0005) return;
      const wx = (sx - r.width / 2 - _mmPanX) / _mmZoom;
      const wy = (sy - r.height / 2 - _mmPanY) / _mmZoom;
      _mmZoom = nextZoom;
      _mmPanX = sx - r.width / 2 - wx * nextZoom;
      _mmPanY = sy - r.height / 2 - wy * nextZoom;
      _mmScheduleDraw();
    }, { passive: false });

    document.getElementById("mmNodeTitleInp").oninput = e => {
      if(!_mmData) return;
      if(_mmSelId === "root") _mmData.title = e.target.value;
      else {
        const b = _mmData.branches.find(x => x.id === _mmSelId);
        if(b) b.title = e.target.value;
      }
      _mmDraw();
    };

    document.getElementById("mmNodeSubInp").oninput = e => {
      if(_mmData){ _mmData.sub = e.target.value; _mmDraw(); }
    };

    const swBox = document.getElementById("mmSwatches");
    MM_COLORS.forEach(col => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mm-sw";
      btn.style.background = col;
      btn.onclick = () => {
        if(!_mmData || _mmSelId === "root") return;
        const b = _mmData.branches.find(x => x.id === _mmSelId);
        if(b){ b.color = col; _mmDraw(); }
      };
      swBox.appendChild(btn);
    });

    document.getElementById("mmAddItemBtn").onclick = () => {
      if(!_mmData || _mmSelId === "root") return;
      const b = _mmData.branches.find(x => x.id === _mmSelId);
      if(b){
        _mmPushUndo();
        b.items = b.items || [];
        b.items.push("Nowy punkt");
        _mmSyncSidePanel();
        _mmDraw();
      }
    };

    document.getElementById("mmDelBranchBtn").onclick = () => {
      if(!_mmData || _mmSelId === "root") return;
      _mmPushUndo();
      const toRemove = new Set([_mmSelId]);
      let added = true;
      while(added){
        added = false;
        _mmData.branches.forEach(x => {
          if(x.parentId && toRemove.has(x.parentId) && !toRemove.has(x.id)){
            toRemove.add(x.id);
            added = true;
          }
        });
      }
      _mmData.branches = _mmData.branches.filter(x => !toRemove.has(x.id));
      _mmSelId = "root";
      _mmAutoLayout(_mmData);
      _mmSyncSidePanel();
      _mmDraw();
    };

    const _mmMoveBranch = (dir) => {
      if(!_mmData || !_mmSelId || _mmSelId === "root") return;
      const b = _mmData.branches.find(x => x.id === _mmSelId);
      if(!b) return;
      const pid = b.parentId || "root";
      const sibIdxs = [];
      _mmData.branches.forEach((x, idx) => { if((x.parentId || "root") === pid) sibIdxs.push(idx); });
      const pos = sibIdxs.indexOf(_mmData.branches.indexOf(b));
      const targetPos = pos + dir;
      if(pos < 0 || targetPos < 0 || targetPos >= sibIdxs.length) return;
      _mmPushUndo();
      const iA = sibIdxs[pos], iB = sibIdxs[targetPos];
      [_mmData.branches[iA], _mmData.branches[iB]] = [_mmData.branches[iB], _mmData.branches[iA]];
      _mmAutoLayout(_mmData);
      _mmSyncSidePanel();
      _mmDraw();
    };
    const mvUp = document.getElementById("mmMoveUpBtn");
    const mvDn = document.getElementById("mmMoveDownBtn");
    if(mvUp) mvUp.onclick = () => _mmMoveBranch(-1);
    if(mvDn) mvDn.onclick = () => _mmMoveBranch(1);

    const _mmCreateCard = (parentId, customTitle, keepParentSelected) => {
      if(!_mmData) return;
      _mmPushUndo();
      const pid = parentId || "root";
      const parent = (pid !== "root") ? _mmData.branches.find(x => x.id === pid) : null;
      if(parent && parent.collapsed) parent.collapsed = false;
      const idx = _mmData.branches.filter(x => (x.parentId || "root") === pid).length;
      const side = parent ? (parent.x < 0 ? -1 : 1) : (idx % 2 === 0 ? -1 : 1);
      const b = {
        id: "b_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
        parentId: parent ? parent.id : "root",
        letter: parent ? ((parent.letter || "") + "." + (idx + 1)) : MM_LETTERS[idx % MM_LETTERS.length],
        title: (customTitle && customTitle.trim()) ? customTitle.trim().slice(0, 56) : (parent ? "Nowe odgałęzienie" : "Nowy wątek"),
        color: parent ? parent.color : MM_COLORS[idx % MM_COLORS.length],
        items: ["Pierwsza myśl"],
        side,
        x: parent ? (parent.x + side * 280) : (side * 315),
        y: parent ? parent.y : 0
      };
      _mmData.branches.push(b);
      if(!keepParentSelected) _mmSelId = b.id;
      _mmAutoLayout(_mmData);
      _mmSyncSidePanel();
      _mmDraw();
    };

    document.getElementById("mmAddBranchBtn").onclick = () => _mmCreateCard("root");
    document.getElementById("mmAddChildBtn").onclick = () => _mmCreateCard(_mmSelId || "root");
    document.getElementById("mmSideAddChildBtn").onclick = () => _mmCreateCard(_mmSelId || "root");
    const quickSubInp = document.getElementById("mmQuickSubInp");
    const quickSubBtn = document.getElementById("mmQuickSubBtn");
    const dodajSzybkaPodgalaz = () => {
      if(!_mmSelId || _mmSelId === "root") return;
      const txt = quickSubInp ? quickSubInp.value.trim() : "";
      _mmCreateCard(_mmSelId, txt || "Nowa podgałąź", true);
      if(quickSubInp) quickSubInp.value = "";
    };
    if(quickSubBtn) quickSubBtn.onclick = dodajSzybkaPodgalaz;
    if(quickSubInp) quickSubInp.onkeydown = (ev) => { if(ev.key === "Enter"){ ev.preventDefault(); dodajSzybkaPodgalaz(); } };

    const _mmDoUndo = () => {
      if(!_mmUndo.length || !_mmData) return;
      _mmRedo.push(_mmClone(_mmData));
      _mmData = _mmUndo.pop();
      _mmUpdateUndoBtns();
      const laySel = document.getElementById("mmLayoutSel");
      if(laySel) laySel.value = _mmData.layout || "tree";
      _mmSyncSidePanel();
      _mmDraw();
    };
    const _mmDoRedo = () => {
      if(!_mmRedo.length || !_mmData) return;
      _mmUndo.push(_mmClone(_mmData));
      _mmData = _mmRedo.pop();
      _mmUpdateUndoBtns();
      const laySel = document.getElementById("mmLayoutSel");
      if(laySel) laySel.value = _mmData.layout || "tree";
      _mmSyncSidePanel();
      _mmDraw();
    };
    const undoBtn = document.getElementById("mmUndoBtn");
    const redoBtn = document.getElementById("mmRedoBtn");
    if(undoBtn) undoBtn.onclick = _mmDoUndo;
    if(redoBtn) redoBtn.onclick = _mmDoRedo;

    const laySel = document.getElementById("mmLayoutSel");
    if(laySel){
      laySel.onchange = () => {
        if(!_mmData) return;
        _mmPushUndo();
        _mmData.layout = laySel.value || "tree";
        _mmAutoLayout(_mmData);
        _mmFitPending = true;
        _mmResize();
      };
    }

    let _mmCamRaf = 0;
    const _mmAnimateTo = (tZoom, tPanX, tPanY) => {
      if(_mmCamRaf){ cancelAnimationFrame(_mmCamRaf); _mmCamRaf = 0; }
      const noAnim = document.documentElement.getAttribute("data-anim") === "off" ||
        (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      if(noAnim){
        _mmZoom = tZoom; _mmPanX = tPanX; _mmPanY = tPanY;
        _mmDraw();
        return;
      }
      const sZoom = _mmZoom, sPanX = _mmPanX, sPanY = _mmPanY;
      const t0 = performance.now();
      const dur = 240;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        _mmZoom = sZoom + (tZoom - sZoom) * e;
        _mmPanX = sPanX + (tPanX - sPanX) * e;
        _mmPanY = sPanY + (tPanY - sPanY) * e;
        _mmDraw();
        if(p < 1) _mmCamRaf = requestAnimationFrame(step);
        else _mmCamRaf = 0;
      };
      _mmCamRaf = requestAnimationFrame(step);
    };

    document.getElementById("mmAutoLayoutBtn").onclick = () => { _mmPushUndo(); _mmAutoLayout(_mmData); _mmDraw(); };
    document.getElementById("mmZoomInBtn").onclick = () => { _mmAnimateTo(Math.min(2.4, _mmZoom * 1.12), _mmPanX, _mmPanY); };
    document.getElementById("mmZoomOutBtn").onclick = () => { _mmAnimateTo(Math.max(0.30, _mmZoom * 0.89), _mmPanX, _mmPanY); };
    document.getElementById("mmResetViewBtn").onclick = () => { _mmAnimateTo(1, 0, 0); };
    const fitBtn = document.getElementById("mmFitViewBtn");
    if(fitBtn) fitBtn.onclick = () => { _mmFitPending = true; _mmDraw(); };

    document.getElementById("mmFromNoteBtn").onclick = () => {
      if(!_mmNote) return;
      otworzKreatorMapyZNotatki(_mmNote, (data) => {
        _mmPushUndo();
        _mmData = data;
        _mmSelId = "root";
        _mmFitPending = true;
        _mmSyncSidePanel();
        _mmResize();
        if(typeof toastOk === "function") toastOk("Wygenerowano mapę z treści notatki");
      });
    };

    const toNoteBtn = document.getElementById("mmToNoteBtn");
    if(toNoteBtn){
      toNoteBtn.onclick = () => {
        if(!_mmNote || !_mmData) return;
        const bs = _mmData.branches || [];
        const renderTreeHtml = (pid, depth) => {
          const kids = bs.filter(x => (x.parentId || "root") === pid);
          if(!kids.length) return "";
          const hTag = depth <= 1 ? "h2" : (depth === 2 ? "h3" : "h4");
          return kids.map(k => {
            const items = (k.items || []).filter(Boolean).map(it => `<li>${esc(it)}</li>`).join("");
            return `<${hTag}>${esc(k.title || "Wątek")}</${hTag}>` + (items ? `<ul>${items}</ul>` : "") + renderTreeHtml(k.id, depth + 1);
          }).join("");
        };
        const subHtml = _mmData.sub ? `<p><i>${esc(_mmData.sub)}</i></p>` : "";
        const outlineHtml = subHtml + renderTreeHtml("root", 1);
        const curHtml = (_mmNote.c || "").trim();
        _mmNote.c = curHtml ? (curHtml + `<hr><h2>Konspekt z Mapy Myśli</h2>` + outlineHtml) : outlineHtml;
        _mmNote.mo = new Date().toISOString();
        if(typeof saveNotes === "function") saveNotes();
        if(typeof bumpDirty === "function") bumpDirty();
        if(typeof renderAll === "function") renderAll();
        if(typeof fsGuid !== "undefined" && fsGuid === _mmNote.g && typeof renderFs === "function") renderFs();
        if(typeof toastOk === "function") toastOk("Wstawiono konspekt z Mapy Myśli do notatki ✓");
      };
    }

    document.getElementById("mmExportPngBtn").onclick = () => {
      if(!_mmData) return;
      const hidden = _mmHiddenIds(_mmData);
      const vis = (_mmData.branches || []).filter(b => !hidden.has(b.id));
      let minX = -114, maxX = 114, minY = -56, maxY = 56;
      vis.forEach(b => {
        const ch = _mmCardHeight(b);
        minX = Math.min(minX, b.x - 134);
        maxX = Math.max(maxX, b.x + 134);
        minY = Math.min(minY, b.y - ch / 2 - 18);
        maxY = Math.max(maxY, b.y + ch / 2 + 18);
      });
      const pad = 42;
      const expW = Math.max(600, Math.ceil((maxX - minX) + pad * 2));
      const expH = Math.max(400, Math.ceil((maxY - minY) + pad * 2));
      const scale = 2; // Retina 2x
      const off = document.createElement("canvas");
      off.width = expW * scale;
      off.height = expH * scale;
      const octx = off.getContext("2d");
      octx.setTransform(scale, 0, 0, scale, 0, 0);
      const th = document.documentElement.getAttribute("data-theme") || "";
      octx.fillStyle = th === "oled" ? "#000000" : (th === "dark" ? "#11171e" : (th === "sepia" ? "#f2ebd9" : (th === "sage" ? "#eaf1ec" : "#f4f5f8")));
      octx.fillRect(0, 0, expW, expH);
      const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
      _mmRenderScene(octx, expW, expH, { panX: -cx, panY: -cy, zoom: 1, grid: true, collectBadges: false });
      const a = document.createElement("a");
      a.download = ((_mmData && _mmData.title) ? _mmData.title.replace(/[^\w\d\-]+/g, "_") : "mapa-mysli") + "-HD.png";
      a.href = off.toDataURL("image/png");
      a.click();
      if(typeof toastOk === "function") toastOk("Wyeksportowano pełną mapę Retina PNG ✓");
    };

    document.getElementById("mmSaveBtn").onclick = () => {
      if(!_mmNote || !_mmData) return;
      _mmNote.mindmap = _mmClone(_mmData);
      if(!_mmNote.t && _mmData.title) _mmNote.t = _mmData.title;
      _mmNote.mo = new Date().toISOString();
      if(typeof saveNotes === "function") saveNotes();
      if(typeof bumpDirty === "function") bumpDirty();
      if(typeof renderAll === "function") renderAll();
      if(typeof fsGuid !== "undefined" && fsGuid === _mmNote.g && typeof renderFs === "function") renderFs();
      if(typeof toastOk === "function") toastOk("Zapisano Mapę Myśli w notatce ✓");
    };

    const _mmOrderIds = () => {
      if(!_mmData || !Array.isArray(_mmData.branches)) return ["root"];
      const hidden = _mmHiddenIds(_mmData);
      const out = ["root"];
      const walk = (pid) => {
        _mmData.branches.forEach(b => {
          if((b.parentId || "root") === pid && !hidden.has(b.id)){
            out.push(b.id);
            walk(b.id);
          }
        });
      };
      walk("root");
      return out;
    };
    const _mmFocusNode = (id) => {
      _mmSelId = id || "root";
      const lbl = document.getElementById("mmPresLabel");
      const pv = document.getElementById("mmPresVerses");
      let tZoom = _mmZoom, tPanX = 0, tPanY = 0;
      if(_mmSelId === "root"){
        tZoom = Math.max(0.95, Math.min(1.15, _mmZoom));
        if(lbl) lbl.textContent = (_mmData && _mmData.title) ? _mmData.title : "Temat główny";
        if(pv) _mmRenderVerseChips(pv, [(_mmData && _mmData.title) || "", (_mmData && _mmData.sub) || ""]);
      } else {
        const b = (_mmData && _mmData.branches || []).find(x => x.id === _mmSelId);
        if(b){
          tZoom = Math.max(_mmZoom, 1.05);
          tPanX = -b.x * tZoom;
          tPanY = -b.y * tZoom;
          if(lbl) lbl.textContent = (b.letter ? (b.letter + " · ") : "") + (b.title || "Karta");
          if(pv) _mmRenderVerseChips(pv, [b.title || ""].concat(b.items || []));
        }
      }
      _mmSyncSidePanel();
      _mmAnimateTo(tZoom, tPanX, tPanY);
    };
    const _mmStepPresent = (dir) => {
      const ids = _mmOrderIds();
      const idx = ids.indexOf(_mmSelId);
      const next = ids[(idx + dir + ids.length) % ids.length];
      _mmFocusNode(next);
    };
    const _mmSetPresentMode = (on) => {
      const ov = document.getElementById("modalMindMap");
      if(!ov) return;
      ov.classList.toggle("mm-present-mode", !!on);
      if(on) _mmFocusNode(_mmSelId || "root");
      else _mmFitPending = true;
      setTimeout(_mmResize, 40);
    };

    document.getElementById("mmPresentBtn").onclick = () => _mmSetPresentMode(true);
    document.getElementById("mmPresExitBtn").onclick = () => _mmSetPresentMode(false);
    document.getElementById("mmPresPrevBtn").onclick = () => _mmStepPresent(-1);
    document.getElementById("mmPresNextBtn").onclick = () => _mmStepPresent(1);
    document.getElementById("mmPresFitBtn").onclick = () => {
      _mmSelId = "root";
      _mmFitPending = true;
      const lbl = document.getElementById("mmPresLabel");
      if(lbl) lbl.textContent = (_mmData && _mmData.title) ? _mmData.title : "Cały szkic";
      _mmResize();
    };

    document.getElementById("mmTalkTemplateBtn").onclick = () => {
      const curTitle = (_mmData && _mmData.title) || (_mmNote && _mmNote.t) || "Tytuł wystąpienia";
      const curSub = (_mmData && _mmData.sub) || "";
      const ts = Date.now();
      _mmData = {
        title: curTitle,
        sub: curSub,
        branches: [
          { id: "b_" + ts + "_0", parentId: "root", letter: "A", title: "1. Wstęp", color: MM_COLORS[0], items: ["Przyciągnięcie uwagi", "Cel wystąpienia"], x: 0, y: 0 },
          { id: "b_" + ts + "_1", parentId: "root", letter: "B", title: "2. Myśl główna I", color: MM_COLORS[1], items: ["Kluczowy werset", "Zastosowanie praktyczne"], x: 0, y: 0 },
          { id: "b_" + ts + "_2", parentId: "root", letter: "C", title: "3. Myśl główna II", color: MM_COLORS[2], items: ["Argument / przykład", "Wniosek dla słuchaczy"], x: 0, y: 0 },
          { id: "b_" + ts + "_3", parentId: "root", letter: "D", title: "4. Zakończenie", color: MM_COLORS[3], items: ["Podsumowanie myśli", "Zachęta do działania"], x: 0, y: 0 }
        ]
      };
      _mmSelId = "root";
      _mmAutoLayout(_mmData);
      _mmFitPending = true;
      _mmSyncSidePanel();
      _mmResize();
      if(typeof toastOk === "function") toastOk("Wczytano szablon szkicu wystąpienia ✓");
    };

    document.addEventListener("keydown", e => {
      const ov = document.getElementById("modalMindMap");
      if(!ov || !ov.classList.contains("show")) return;
      const inInput = (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName));
      if(!inInput && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z"){
        e.preventDefault();
        if(e.shiftKey) _mmDoRedo(); else _mmDoUndo();
        return;
      }
      if(!ov.classList.contains("mm-present-mode")) return;
      if(e.key === "ArrowRight"){ e.preventDefault(); _mmStepPresent(1); }
      else if(e.key === "ArrowLeft"){ e.preventDefault(); _mmStepPresent(-1); }
      else if(e.key === "Escape"){ e.preventDefault(); _mmSetPresentMode(false); }
    });
  }

  function otworzKreatorMapyZNotatki(n, onApply){
    const stratSel = document.getElementById("mmcStrategySel");
    const maxBrInp = document.getElementById("mmcMaxBranches");
    const maxBrVal = document.getElementById("mmcMaxBranchesVal");
    const lenSel = document.getElementById("mmcItemLenSel");
    const maxItSel = document.getElementById("mmcMaxItemsSel");
    const listEl = document.getElementById("mmcBlocksList");
    const statsEl = document.getElementById("mmcStats");
    const applyBtn = document.getElementById("mmcApplyBtn");
    if(!listEl || !applyBtn){
      if(typeof onApply === "function") onApply(mindmapZNotatki(n));
      return;
    }

    let bloki = _mmWyodrebnijBlokiZNotatki(n, stratSel ? stratSel.value : "headings");

    const aktualizujStat = () => {
      const maxBr = Number(maxBrInp ? maxBrInp.value : 8) || 8;
      if(maxBrVal) maxBrVal.textContent = String(maxBr);
      let bCnt = 0, sCnt = 0, iCnt = 0;
      bloki.forEach(b => {
        if(b.role === "branch"){
          if(bCnt < maxBr) bCnt++; else sCnt++;
        } else if(b.role === "subbranch") sCnt++;
        else if(b.role === "item") iCnt++;
      });
      if(statsEl) statsEl.textContent = `Wybrane: ${bCnt} gałęzi głównych • ${sCnt} podgałęzi • ${iCnt} podpunktów`;
    };

    const rysujListe = () => {
      listEl.innerHTML = "";
      if(!bloki.length){
        listEl.innerHTML = `<div style="padding:16px;text-align:center;color:var(--muted);font-size:12.5px;">Notatka jest pusta — utworzona zostanie domyślna mapa z 2 gałęziami, do których możesz dopisywać myśli.</div>`;
        aktualizujStat();
        return;
      }
      const roles = [
        ["branch", "Gałąź"],
        ["subbranch", "Podgałąź"],
        ["item", "Podpunkt"],
        ["skip", "Pomiń"]
      ];
      bloki.forEach(blk => {
        const row = document.createElement("div");
        row.className = "mmc-row is-" + blk.role;
        const txt = document.createElement("div");
        txt.className = "mmc-row-txt";
        txt.textContent = blk.text;
        txt.title = blk.text;
        const btns = document.createElement("div");
        btns.className = "mmc-roles";
        roles.forEach(([rVal, rLbl]) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "mmc-role-btn" + (blk.role === rVal ? " on" : "");
          btn.textContent = rLbl;
          btn.onclick = () => {
            blk.role = rVal;
            row.className = "mmc-row is-" + rVal;
            btns.querySelectorAll(".mmc-role-btn").forEach(b => b.classList.remove("on"));
            btn.classList.add("on");
            aktualizujStat();
          };
          btns.appendChild(btn);
        });
        row.appendChild(txt);
        row.appendChild(btns);
        listEl.appendChild(row);
      });
      aktualizujStat();
    };

    if(stratSel){
      stratSel.onchange = () => {
        bloki = _mmWyodrebnijBlokiZNotatki(n, stratSel.value);
        rysujListe();
      };
    }
    if(maxBrInp) maxBrInp.oninput = aktualizujStat;

    rysujListe();
    applyBtn.onclick = () => {
      const data = mindmapZNotatki(n, {
        blocks: bloki,
        maxBranches: Number(maxBrInp ? maxBrInp.value : 8),
        maxItemLen: Number(lenSel ? lenSel.value : 55),
        maxItems: Number(maxItSel ? maxItSel.value : 6)
      });
      if(typeof closeModal === "function") closeModal("modalMindMapCfg");
      if(typeof onApply === "function") onApply(data);
    };
    if(typeof openModal === "function") openModal("modalMindMapCfg");
  }

  function otworzMapeMysli(n, bezKreatora){
    if(!n) return;
    _mmNote = n;
    const pokazMape = (data) => {
      _mmData = data;
      _mmUndo = [];
      _mmRedo = [];
      _mmUpdateUndoBtns();
      _mmSelId = "root";
      _mmZoom = 1; _mmPanX = 0; _mmPanY = 0;
      _mmFitPending = true;
      const laySel = document.getElementById("mmLayoutSel");
      if(laySel) laySel.value = _mmData.layout || "tree";
      document.getElementById("modalMindMap")?.classList.remove("mm-present-mode");
      _mmBindOnce();
      if(typeof openModal === "function") openModal("modalMindMap");
      _mmSyncSidePanel();
      setTimeout(_mmResize, 50);
    };
    if(n.mindmap && Array.isArray(n.mindmap.branches)){
      pokazMape(_mmClone(n.mindmap));
    } else if(bezKreatora){
      pokazMape(mindmapZNotatki(n));
    } else {
      otworzKreatorMapyZNotatki(n, pokazMape);
    }
  }

  window.mindmapZNotatki = mindmapZNotatki;
  window.otworzMapeMysli = otworzMapeMysli;
})();

/* Rejestr wejsc modulu dla zaczepow w rdzeniu (index.html). */
window.__modulMap = {
  pokazRoznice, openHistory, otworzMape, zamknijMape, rysujMape,
  otworzMapeMysli: window.otworzMapeMysli,
  mindmapZNotatki: window.mindmapZNotatki
};
window.__modulMapGotowy = true;
