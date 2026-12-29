/* ==========================================================================
   JW Study — modul-sync.js (v869, etap 3 podzialu monolitu)
   Synchronizacja plikowa (plik uzgadniania iCloud/OneDrive) i automatyczna
   synchronizacja z Dyskiem Google (appDataFolder), wraz z Centrum
   Synchronizacji i oknem sporow.

   Ten plik NIE laduje sie przy starcie aplikacji, jesli synchronizacja jest
   wylaczona. Rdzen (index.html) wczytuje go leniwie przy pierwszym wejsciu
   w Centrum Synchronizacji / ustawienia synchronizacji, a gdy automatyczna
   synchronizacja jest wlaczona — w tle po starcie, bez blokowania pierwszego
   ekranu. Po pierwszym uzyciu service worker trzyma go w cache urzadzenia
   (lista OPTIONAL w sw.js), wiec offline dziala jak dotad. Pierwsze otwarcie
   bez internetu pokazuje czytelny komunikat w rdzeniu, a nie blad.

   Bez zmian zachowania: biblioteka logowania Google laduje sie wyprzedzajaco
   po otwarciu Centrum Synchronizacji, przed kliknieciem „Polacz” (v851);
   token tylko w pamieci, zakres drive.appdata, kazdy uzytkownik wlasne
   konto; wysylka kawalkami 2 MiB z wznawianiem i postepem (v855); format
   pliku synchronizacji bez zmian. Male zaczepy startowe (status, auto-sync
   w tle, syncNowyUid) zostaly w rdzeniu.
   ========================================================================== */
"use strict";
/* v888 pakiet 1: pomocnicze funkcje roznic (jak w modul-map.js),
   zeby spory synchronizacji dzialaly bez modulu map. */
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
/* ==========================================================================
   JW Study — sync.js
   UZGADNIANIE DANYCH MIĘDZY URZĄDZENIAMI (iPhone ↔ iPad ↔ Mac)

   CO BYŁO NIE TAK

   Dane mieszkają w bazie przeglądarki na urządzeniu. Przeniesienie ich na
   drugie urządzenie znaczyło: zapisz kopię JSON, przenieś plik, wczytaj kopię.
   Wczytanie dołączało notatki po dacie zmiany („nowsza wygrywa") i na tym
   koniec. To wystarcza, żeby PRZENIEŚĆ notatki raz. Nie wystarcza, żeby
   PRACOWAĆ na trzech urządzeniach:

     • Usunięcia nie wracały. Etykieta skasowana na iPadzie wracała z każdą
       kopią z Maca, bo „dołącz" umie tylko dokładać.
     • Kolejność, kolory i przypisania do sekcji przenosiły się tylko wtedy,
       gdy świadomie wybrało się „Dołącz + układ" — i wtedy hurtem, cudzym
       układem na wierzchu.
     • Notatka zmieniona w DWÓCH miejscach naraz przepadała po cichu: starsza
       wersja odpadała, nikt o niej nie słyszał.
     • Historia wersji i powtórki nie jechały wcale.

   JAK JEST TERAZ

   Jeden PLIK UZGADNIANIA w chmurze (iCloud Drive, OneDrive, Dysk Google —
   aplikacji jest to obojętne; to zwykły plik w folderze, który system sam
   podaje dalej). Każde urządzenie ten plik czyta, scala z tym, co ma
   u siebie, i zapisuje wynik.

   TRZY DECYZJE, KTÓRE WARTO ZNAĆ

   1. SCALANIE JEST TRÓJSTRONNE. Po każdym udanym uzgodnieniu zapisujemy
      PODPISY wszystkiego, co wtedy było — to jest „podstawa". Przy kolejnym
      uzgodnieniu porównujemy trzy stany: podstawę, siebie i plik. Dzięki temu
      wiadomo nie tylko ŻE się różnią, ale KTO się zmienił:

        zmiana tylko w pliku      → bierzemy z pliku, bez pytania
        zmiana tylko u nas        → zostawiamy swoje, bez pytania
        zmiana w obu miejscach    → PYTAMY (okno z dwiema treściami)
        zniknęło w pliku, u nas bez zmian → kasujemy też u nas
        zniknęło w pliku, u nas zmienione → PYTAMY

      Bez podstawy (czyli przy zwykłym „dołącz") KAŻDA różnica wyglądałaby na
      spór i przy ośmiu tysiącach notatek trzeba by odpowiedzieć na tysiące
      pytań. Z podstawą pytań jest tyle, ile naprawdę spornych notatek —
      w praktyce zero albo kilka.

   2. REKORDY MAJĄ STAŁE UID. Numery etykiet, sekcji i zakładek są LOKALNE:
      etykieta „Betel" ma na iPadzie numer 3, a na Macu 11. Numer nie nadaje
      się więc do rozpoznawania rekordu między urządzeniami. Każdy rekord
      dostaje własne, niezmienne `uid`, a w pliku wszystkie odsyłacze
      (notatka → etykiety, etykieta → sekcja, zakładka → sekcja) idą po uid.
      Przy PIERWSZYM spotkaniu dwóch urządzeń rekordy o tej samej nazwie
      zostają skojarzone i przyjmują wspólne uid — inaczej powstałyby dwie
      etykiety „Betel".

   3. NOTATKI NIGDY NIE GINĄ PRZEZ SAM BRAK W PLIKU. Etykieta czy zakładka,
      której w pliku nie ma, a była w podstawie, została skasowana na drugim
      urządzeniu — kasujemy ją też u siebie. Przy NOTATKACH tego nie robimy:
      usunięcie notatki i tak zostawia po sobie ślad (`del` + `delAt`, kosz na
      30 dni), więc jedzie normalną drogą, jak każda inna zmiana. Notatka,
      której w pliku nie ma, jest po prostu dopisywana do pliku.

   GDZIE DZIAŁA SAMO, A GDZIE TRZEBA KLIKNĄĆ

   Zapis i odczyt pliku BEZ PYTANIA wymaga File System Access API — jest
   w przeglądarkach opartych na Chromium na komputerze (Chrome, Edge, Brave,
   Arc). Tam plik wskazuje się raz, a potem uzgadnianie chodzi samo: przy
   uruchomieniu, po zmianach i co pół minuty zaglądając, czy plik się zmienił.

   Safari — także na Macu — i wszystkie przeglądarki na iPhonie i iPadzie tego
   nie mają i mieć nie będą: strona nie może tam sięgnąć do iCloud Drive.
   Zostają dwa przyciski: „Wyślij zmiany" (przez systemowe okno udostępniania
   do iCloud Drive) i „Wczytaj zmiany" (wskazanie pliku). Ta sama droga, to
   samo scalanie — różni się tylko tym, kto naciska.
   ========================================================================== */
"use strict";

/* ——— STAŁE ——— */
const SYNC_FORMAT  = "jwstudy-sync";
const SYNC_WERSJA  = 1;
/* Klucze w magazynie „meta" bazy urządzenia. */
const SYNC_K_PLIK  = "syncPlik";        // uchwyt pliku uzgadniania (File System Access)
const SYNC_K_BAZA  = "syncBaza";        // podpisy z ostatniego udanego uzgodnienia
/* Klucze w pamięci ustawień. */
const SYNC_K_AUTO  = KP + "SyncAuto";   // "1" / "0" — czy chodzić samo
const SYNC_K_NAZWA = KP + "SyncNazwa";  // nazwa tego urządzenia w opisach
const SYNC_K_KIEDY = KP + "SyncKiedy";  // kiedy ostatnio się udało

/* Ile czekać po ostatniej zmianie, zanim zapiszemy plik. Pisanie po każdym
   naciśnięciu klawisza znaczyłoby kilkadziesiąt zapisów pliku na minutę. */
const SYNC_ZWLOKA_MS = 15000;
/* Najmniejszy odstęp między dwoma zapisami pliku. Plik z ośmioma tysiącami
   notatek waży kilkanaście megabajtów, a ze zdjęciami znacznie więcej — i za
   każdym razem idzie w całości na dysk, a potem do chmury. Dłuższe pisanie
   z przerwami dawałoby bez tego zapis co piętnaście sekund. */
const SYNC_MIN_ODSTEP_ZAPISU = 90000;
/* Jak często zaglądać, czy plik zmienił się na drugim urządzeniu. iCloud Drive
   podmienia plik na dysku sam; my tylko patrzymy na jego datę. */
const SYNC_ODPYT_MS = 30000;
/* Historia wersji potrafi przerosnąć same notatki: pięćdziesiąt wersji razy
   osiem tysięcy notatek to setki megabajtów. Do pliku idzie tyle, ile ma sens
   przenosić — reszta zostaje lokalnym dziennikiem pracy. */
const SYNC_HIST_NA_NOTATKE = 20;
const SYNC_HIST_BUDZET = 8 * 1024 * 1024;   // znaków treści wersji łącznie
/* Zapory na wczytywany plik — te same, co przy kopii zapasowej. */
const SYNC_MAX_PLIK = 400 * 1024 * 1024;
const SYNC_MAX_PLIK_MOBILE = 100 * 1024 * 1024;
function limitPlikuSync(){
  return (typeof importNaUrzadzeniuMobilnym==="function" && importNaUrzadzeniuMobilnym())
    ? SYNC_MAX_PLIK_MOBILE : SYNC_MAX_PLIK;
}
function komunikatLimituSync(rozmiar){
  const limit = limitPlikuSync();
  return "Plik ma " + ludzkiRozmiar(rozmiar) + ", a na tym urządzeniu dopuszczalne jest do " +
    ludzkiRozmiar(limit) + (limit===SYNC_MAX_PLIK_MOBILE
      ? " — tak duży plik uzgodnij najpierw na komputerze" : "");
}

/* ——— STAN ——— */
let syncPracuje  = false;    // trwa uzgadnianie — drugie nie wchodzi
let syncZnanyMs  = 0;        // data pliku, którą już przetworzyliśmy
let syncZwloka   = null;     // timer zapisu po zmianach
let syncOdpyt    = null;     // timer zaglądania do pliku
let syncOpisStanu = "";      // krótki opis do Ustawień
let syncOstatniZapis = 0;    // kiedy ostatnio zapisaliśmy plik (do odstępu wyżej)

/* ==========================================================================
   1. TOŻSAMOŚĆ: URZĄDZENIE I REKORDY
   ========================================================================== */

/** Nowe, niepowtarzalne uid. */
function syncNowyUid(){
  try{
    if(typeof crypto!=="undefined" && crypto.randomUUID) return crypto.randomUUID();
  }catch(e){}
  return "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
}

/** Nazwa tego urządzenia — pokazywana w oknie różnic, żeby wiedzieć, co z czym. */
function syncNazwaUrzadzenia(){
  const zapisana = lsGet(SYNC_K_NAZWA, "");
  if(zapisana) return String(zapisana);
  const ua = navigator.userAgent || "";
  if(/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "iPad";
  if(/iPhone/.test(ua)) return "iPhone";
  if(/Macintosh|Mac OS X/.test(ua)) return "Mac";
  if(/Android/.test(ua)) return "Android";
  if(/Windows/.test(ua)) return "Windows";
  return "To urządzenie";
}
function syncUstawNazweUrzadzenia(nazwa){
  const n = String(nazwa || "").trim().slice(0, 40);
  if(!n) return false;
  lsSet(SYNC_K_NAZWA, n);
  return true;
}
function syncClientId(){
  let id = lsGet(KP + "SyncClientId", "");
  if(!id){
    id = "c_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 9);
    lsSet(KP + "SyncClientId", id);
  }
  return id;
}

/**
 * OPIS KAŻDEJ LISTY, KTÓRĄ UZGADNIAMY.
 *
 * Pięć list — sekcje, etykiety, zakładki publikacji, zakładki sekcji, szablony
 * — różni się nazwami pól i niczym więcej. Bez tej tabeli byłoby pięć prawie
 * identycznych kawałków kodu, a poprawka w jednym z nich zawsze omijałaby
 * cztery pozostałe.
 *
 * • `lista`   — tablica w pamięci aplikacji
 * • `zapis`   — jak zapisać ją na urządzeniu
 * • `klucz`   — po czym rozpoznać TEN SAM rekord przy pierwszym spotkaniu
 * • `wyjscie` — rekord w postaci przenośnej (odsyłacze po uid)
 * • `wejscie` — z postaci przenośnej z powrotem na rekord lokalny
 * • `podpis`  — z czego składa się „stan" rekordu (bez pól czysto lokalnych)
 * • `opis`    — jak nazwać rekord w oknie różnic
 */
function syncListy(){
  const uidNaId = {};            // rodzaj → {uid: lokalne id}, wypełniane w trakcie scalania
  const daj = (rodzaj, uid)=> (uidNaId[rodzaj] && uidNaId[rodzaj][uid]);
  const opisy = [
    {
      rodzaj:"sections", nazwa:"sekcja", nazwaMn:"sekcje",
      lista: ()=> (typeof sections!=="undefined" ? sections : []),
      zapis: ()=> { if(typeof saveSections==="function") saveSections(); },
      klucz: s=> "n:" + norm(s.name),
      kluczP: p=> "n:" + norm(p.name),
      wyjscie: s=> ({uid:s.uid, name:s.name, color:s.color, ord:s.ord, mo:s.mo}),
      wejscie: (p, id)=> ({id, uid:p.uid, name:p.name, color:p.color, ord:p.ord, mo:p.mo, open:true}),
      /* `open` (rozwinięta czy zwinięta) jest stanem ekranu, nie danymi —
         gdyby wchodził do podpisu, dwa urządzenia spierałyby się bez końca
         o to, czy sekcja jest właśnie rozłożona. */
      podpis: p=> [p.name||"", p.color||"", p.ord??""].join(""),
      opis: p=> "Sekcja „" + (p.name||"") + "”"
    },
    {
      rodzaj:"tags", nazwa:"etykieta", nazwaMn:"etykiety",
      lista: ()=> tags,
      zapis: ()=> { if(typeof sortTags==="function") sortTags(); if(typeof saveTags==="function") saveTags(); },
      klucz: t=> "n:" + norm(t.name),
      kluczP: p=> "n:" + norm(p.name),
      wyjscie: t=> ({uid:t.uid, name:t.name, color:t.color, ord:t.ord, orig:t.orig,
                     cproj:t.cproj===true ? true : undefined,
                     parentUid: syncUidPo("tags", t.parent),
                     secUid: syncUidPo("sections", t.sec), stbUid: syncUidPo("secTabs", t.stb)}),
      wejscie: (p, id)=> {
        const t = {id, uid:p.uid, name:p.name};
        if(p.color) t.color = p.color;
        if(p.ord !== undefined) t.ord = p.ord;
        if(p.orig) t.orig = p.orig;
        if(p.cproj === true) t.cproj = true;
        if(p.parentUid) t._pendingParentUid = p.parentUid;
        else if("parentUid" in p && !p.parentUid) delete t.parent;
        const sek = daj("sections", p.secUid); if(sek !== undefined) t.sec = sek;
        const zak = daj("secTabs",  p.stbUid); if(zak !== undefined) t.stb = zak;
        return t;
      },
      podpis: p=> [p.name||"", p.color||"", p.ord??"", p.parentUid||"", p.secUid||"", p.stbUid||"", p.cproj?1:0].join(""),
      opis: p=> "Etykieta „" + (p.name||"") + "”"
    },
    {
      rodzaj:"pubTabs", nazwa:"zakładka publikacji", nazwaMn:"zakładki publikacji",
      lista: ()=> (typeof pubTabs!=="undefined" ? pubTabs : []),
      zapis: ()=> { if(typeof savePubTabs==="function") savePubTabs(); },
      klucz: z=> "k:" + (z.ks||"") + ":" + norm(z.name),
      kluczP: p=> "k:" + (p.ks||"") + ":" + norm(p.name),
      wyjscie: z=> ({uid:z.uid, ks:z.ks, name:z.name, ord:z.ord}),
      wejscie: (p, id)=> ({id, uid:p.uid, ks:p.ks, name:p.name, ord:p.ord}),
      podpis: p=> [p.ks||"", p.name||"", p.ord??""].join(""),
      opis: p=> "Zakładka „" + (p.name||"") + "” w publikacji " + (p.ks||"")
    },
    {
      rodzaj:"secTabs", nazwa:"zakładka sekcji", nazwaMn:"zakładki sekcji",
      lista: ()=> (typeof secTabs!=="undefined" ? secTabs : []),
      zapis: ()=> { if(typeof saveSecTabs==="function") saveSecTabs(); },
      klucz: z=> "s:" + syncUidPo("sections", z.sec) + ":" + norm(z.name),
      kluczP: p=> "s:" + (p.secUid||"") + ":" + norm(p.name),
      wyjscie: z=> ({uid:z.uid, name:z.name, ord:z.ord, color:z.color,
                     secUid: syncUidPo("sections", z.sec)}),
      wejscie: (p, id)=> {
        const z = {id, uid:p.uid, name:p.name, ord:p.ord};
        if(p.color) z.color = p.color;
        const sek = daj("sections", p.secUid); if(sek !== undefined) z.sec = sek;
        return z;
      },
      podpis: p=> [p.name||"", p.ord??"", p.color||"", p.secUid||""].join(""),
      opis: p=> "Zakładka sekcji „" + (p.name||"") + "”"
    },
    {
      rodzaj:"szablony", nazwa:"szablon", nazwaMn:"szablony",
      lista: ()=> (typeof szablony!=="undefined" ? szablony : []),
      zapis: ()=> { if(typeof saveSzablony==="function") saveSzablony();
                    if(typeof rysujSzablony==="function") rysujSzablony(); },
      klucz: z=> "n:" + norm(z.nazwa),
      kluczP: p=> "n:" + norm(p.nazwa),
      wyjscie: z=> ({uid:z.uid, nazwa:z.nazwa, tytul:z.tytul, tresc:z.tresc, ord:z.ord}),
      wejscie: (p, id)=> ({id, uid:p.uid, nazwa:p.nazwa, tytul:p.tytul||"",
                           tresc:p.tresc||"", ord:p.ord}),
      podpis: p=> [p.nazwa||"", p.tytul||"", p.tresc||"", p.ord??""].join(""),
      opis: p=> "Szablon „" + (p.nazwa||"") + "”"
    }
  ];
  opisy.forEach(o=>{ uidNaId[o.rodzaj] = {}; o._mapa = uidNaId[o.rodzaj]; });
  return opisy;
}

/** Uid rekordu o podanym lokalnym numerze — albo pusty napis. */
function syncUidPo(rodzaj, id){
  if(id === undefined || id === null) return "";
  const lista = rodzaj === "sections" ? (typeof sections!=="undefined" ? sections : [])
              : rodzaj === "secTabs"  ? (typeof secTabs !=="undefined" ? secTabs  : [])
              : rodzaj === "tags"     ? (typeof tags    !=="undefined" ? tags     : [])
              : [];
  const r = lista.find(x=>x && x.id === id);
  return (r && r.uid) ? r.uid : "";
}

/**
 * Nadaje brakujące uid i zapisuje listy, które się zmieniły.
 * Wołane raz, na początku każdego uzgadniania — dane starsze niż ta wersja
 * aplikacji uid oczywiście nie mają.
 */
function syncNadajUidy(){
  let razem = 0;
  syncListy().forEach(o=>{
    let ile = 0;
    o.lista().forEach(r=>{ if(r && typeof r==="object" && !r.uid){ r.uid = syncNowyUid(); ile++; } });
    if(ile){ o.zapis(); razem += ile; }
  });
  return razem;
}

/* ==========================================================================
   2. PLIK UZGADNIANIA: POSTAĆ PRZENOŚNA
   ========================================================================== */

/** Historia wersji do pliku — z górnym pułapem, patrz stałe na początku. */
async function syncHistoriaDoPliku(){
  if(!idb) return [];
  let wszystkie;
  try{ wszystkie = await idbAll("wersje"); }catch(e){ return []; }
  /* Najświeższe historie mają pierwszeństwo w budżecie — po nie sięga się
     najczęściej. Bez tego przypadkowa kolejność bazy decydowałaby, czyja
     historia pojedzie, a czyja nie. */
  const posortowane = wszystkie
    .map(r=>({g:r.g, lista:(Array.isArray(r.lista)?r.lista:[]).slice(0, SYNC_HIST_NA_NOTATKE)}))
    .filter(r=>r.g && r.lista.length)
    .sort((a,b)=> String(b.lista[0].t||"").localeCompare(String(a.lista[0].t||"")));
  const wynik = [];
  let znakow = 0, pominietych = 0;
  for(const r of posortowane){
    const waga = r.lista.reduce((s,v)=> s + (v.h||"").length, 0);
    if(znakow + waga > SYNC_HIST_BUDZET){ pominietych++; continue; }
    znakow += waga;
    wynik.push(r);
  }
  if(pominietych) console.info("Uzgadnianie: historia " + pominietych +
    " notatek nie weszła do pliku (przekroczony budżet " + ludzkiRozmiar(SYNC_HIST_BUDZET) + ")");
  return wynik;
}

/**
 * Cała zawartość tego urządzenia w postaci przenośnej.
 * Notatki tracą lokalne numery etykiet i zakładek, a dostają odsyłacze po uid.
 */
async function syncEksport(){
  syncNadajUidy();
  const opisy = syncListy();
  const dane = {
    format: SYNC_FORMAT,
    wersja: SYNC_WERSJA,
    zapisane: new Date().toISOString(),
    clientId: (typeof syncClientId === "function") ? syncClientId() : "",
    urzadzenie: syncNazwaUrzadzenia(),
    kolejnosc: syncKolejnoscDoPliku(),
    historia: await syncHistoriaDoPliku(),
    centrum: (typeof _centrEksportDanych === "function" ? _centrEksportDanych() : null),
    notes: notes.map(syncNotatkaDoPliku)
  };
  opisy.forEach(o=>{ dane[o.rodzaj] = o.lista().map(o.wyjscie); });
  return dane;
}

/** Notatka w postaci przenośnej: bez lokalnych numerów, z uid. */
function syncNotatkaDoPliku(n){
  const p = {};
  for(const k in n){
    if(k === "tg" || k === "ptb" || k === "stb" || k === "nw") continue;
    p[k] = n[k];
  }
  p.tgU = (n.tg || []).map(id=>{ const t = tags.find(x=>x.id===id); return t && t.uid; })
                      .filter(Boolean);
  const ptb = (typeof pubTabs!=="undefined" && n.ptb!==undefined)
    ? pubTabs.find(x=>x.id===n.ptb) : null;
  if(ptb && ptb.uid) p.ptbU = ptb.uid;
  const stb = (typeof secTabs!=="undefined" && n.stb!==undefined)
    ? secTabs.find(x=>x.id===n.stb) : null;
  if(stb && stb.uid) p.stbU = stb.uid;
  return p;
}

/** Własna kolejność w panelu Publikacje — jedna całość, bez rozbierania na części. */
function syncKolejnoscDoPliku(){
  if(typeof pubOrder === "undefined") return null;
  return {pubOrder: pubOrder};
}

/* ==========================================================================
   3. PODPISY I PODSTAWA

   PODSTAWA MA DWIE POŁOWY, I TO JEST TU NAJWAŻNIEJSZE.

   Naturalnym odruchem jest zapisać po uzgodnieniu jeden stan: „na tym się
   zgodziliśmy". Wystarczy jednak jedna sytuacja, żeby to zawiodło, i to
   sytuacja codzienna na iPhonie, gdzie „Wczytaj zmiany" i „Wyślij zmiany" to
   dwa osobne naciśnięcia:

     • w pliku leży stan X, u nas też X — podstawa: X;
     • poprawiamy notatkę u siebie: mamy Y, w pliku nadal X;
     • wczytujemy plik. Zmiana jest tylko u nas, więc słusznie zostaje Y.
       Podstawa zapisuje się jako Y — i tu jest błąd;
     • wysłania zmian nie robimy (albo się nie udaje);
     • wczytujemy TEN SAM plik jeszcze raz. Teraz u nas Y = podstawa, a w pliku
       X ≠ podstawa, czyli „zmiana tylko w pliku" — i nasza poprawka zostaje
       zastąpiona starym X. Po cichu, bez pytania.

   Dlatego podstawa pamięta OSOBNO dwie rzeczy:

     baza.moje  — jaki był NASZ stan przy ostatnim uzgodnieniu
     baza.plik  — co wtedy STAŁO W PLIKU

   Zmianę u siebie rozpoznajemy po różnicy z baza.moje, zmianę w pliku — po
   różnicy z baza.plik. W przykładzie wyżej przy drugim czytaniu wychodzi:
   u nas bez zmian (Y = Y), w pliku bez zmian (X = X) — więc nie dzieje się
   nic, a nasza poprawka czeka na wysłanie. Tak samo działa to przy wersji
   ODRZUCONEJ w oknie sporów: raz odrzucona nie wraca, bo od tego czasu nikt
   jej w pliku nie ruszył.

   Po udanym ZAPISIE pliku obie połowy zrównują się ze sobą — plik ma wtedy
   dokładnie to, co my.
   ========================================================================== */

/**
 * PODPIS TREŚCI NOTATKI.
 *
 * Data zmiany wystarcza: każda zmiana treści przechodzi przez markDirty, który
 * ją podbija. Do tego stan usunięcia, bo skasowanie notatki zostawia ślad
 * (`del`), a nie dziurę.
 */
function syncPodpisTresci(n){
  return [n.mo || "", n.del ? 1 : 0, n.delAt || ""].join("");
}
/**
 * PODPIS DROBIAZGÓW: powtórka, przypięcie, ulubione oraz organizacja Centrum.
 *
 * Te trzy zapisują się BEZ podbijania daty zmiany — i słusznie, bo umówienie
 * powrotu do notatki nie jest zmianą jej treści. Gdyby jednak wchodziły do
 * podpisu treści, ustawienie powtórki na iPadzie wyglądałoby jak spór
 * o treść. Idą więc osobno i scalają się same, bez pytania (patrz
 * syncScalDrobiazgi).
 */
function syncPodpisDrobiazgow(n){
  return [n.pwt ? (n.pwt.d + "/" + n.pwt.o) : "", n.pin ? 1 : 0, n.fav ? 1 : 0,
          n.cenq||"", n.ceni||""].join("");
}

/** Podpisy CAŁEGO stanu tego urządzenia. */
function syncStanTeraz(){
  const s = {notes:{}, listy:{}, kolejnosc:JSON.stringify(syncKolejnoscDoPliku())};
  notes.forEach(n=>{ s.notes[n.g] = [syncPodpisTresci(n), syncPodpisDrobiazgow(n)]; });
  syncListy().forEach(o=>{
    const m = {};
    o.lista().forEach(r=>{ if(r && r.uid) m[r.uid] = o.podpis(o.wyjscie(r)); });
    s.listy[o.rodzaj] = m;
  });
  return s;
}
/** Podpisy stanu, jaki stał w przeczytanym pliku. */
function syncStanZPliku(dane, opisy){
  const s = {notes:{}, listy:{}, kolejnosc:JSON.stringify(
    dane.kolejnosc === undefined ? null : dane.kolejnosc)};
  (dane.notes || []).forEach(n=>{
    if(n && n.g) s.notes[n.g] = [syncPodpisTresci(n), syncPodpisDrobiazgow(n)];
  });
  opisy.forEach(o=>{
    const m = {};
    (dane[o.rodzaj] || []).forEach(r=>{ if(r && r.uid) m[r.uid] = o.podpis(r); });
    s.listy[o.rodzaj] = m;
  });
  return s;
}

/**
 * Podstawa z ostatniego udanego uzgodnienia albo null.
 * Zapis w starszej postaci (jedna połowa) traktujemy jak brak podstawy —
 * lepiej raz zapytać o rozbieżności niż wnioskować z niepełnych danych.
 */
async function syncPodstawa(){
  if(!idb) return null;
  try{
    const b = await idbGet("meta", SYNC_K_BAZA);
    return (b && b.moje && b.plik && b.moje.notes && b.plik.notes) ? b : null;
  }catch(e){ return null; }
}
/**
 * Zapisuje podstawę.
 * @param {Object} [stanPliku]  podpisy stanu z przeczytanego pliku; gdy go nie
 *   ma (bo plik był pusty albo właśnie go nadpisaliśmy naszą treścią),
 *   obie połowy są takie same.
 */
async function syncZapiszPodstawe(stanPliku){
  if(!idb) return;
  const moje = syncStanTeraz();
  const b = {kiedy:new Date().toISOString(), moje, plik: stanPliku || moje};
  try{ await idbPut("meta", b, SYNC_K_BAZA); }
  catch(e){ console.warn("Nie zapisano podstawy uzgadniania", e); }
}
/** Po udanym zapisie pliku obie połowy podstawy są tym samym. */
async function syncPodstawaPoZapisie(){ await syncZapiszPodstawe(null); }
/** Zapomina podstawę — następne uzgodnienie będzie pierwszym. */
async function syncZapomnijPodstawe(){
  if(!idb) return;
  try{ await idbDelKey("meta", SYNC_K_BAZA); }catch(e){}
}

/* ==========================================================================
   4. SCALANIE
   ========================================================================== */

/**
 * CZY REKORD ZMIENIŁ SIĘ U NAS OD OSTATNIEGO UZGODNIENIA.
 *
 * Dwa powody, a nie jeden:
 *
 *  1. nasz obecny podpis różni się od tego, co podstawa pamięta jako nasz —
 *     to oczywisty przypadek;
 *  2. obie POŁOWY podstawy się różnią. To znaczy, że przy ostatnim uzgodnieniu
 *     rozjechaliśmy się z plikiem i rozjazd trwa: albo obroniliśmy swoją wersję
 *     w oknie sporów, albo zmieniliśmy coś u siebie i jeszcze tego nie
 *     wysłaliśmy. Dopóki plik nie dostanie naszej wersji, jesteśmy „zmienieni".
 *
 * Bez drugiego powodu wychodziło tak: obroniona wersja przeżywała powtórne
 * wczytanie TEGO SAMEGO pliku, ale gdy na drugim urządzeniu dopisano do tej
 * notatki cokolwiek nowego, uzgadnianie brało to za „zmianę tylko w pliku"
 * i nadpisywało obronioną pracę bez pytania.
 */
function syncZmienioneUNas(wPodstawieMoje, wPodstawiePlik, teraz){
  if(wPodstawieMoje === undefined) return true;
  if(wPodstawieMoje !== teraz) return true;
  return wPodstawieMoje !== wPodstawiePlik;
}

/**
 * KOJARZENIE PO NAZWIE PRZY PIERWSZYM SPOTKANIU.
 *
 * Dwa urządzenia, które nigdy się nie uzgadniały, mają swoje własne uid dla
 * etykiety „Betel". Bez tego kroku po pierwszym uzgodnieniu byłyby dwie.
 * Rekord lokalny PRZYJMUJE uid z pliku — plik odsyła się do swoich uid
 * w notatkach, więc przepisanie ich wszystkich byłoby robotą na darmo.
 *
 * @returns {number} ile rekordów skojarzono
 */
function syncSkojarzPoNazwie(o, zdalne, podstawa){
  const lokalne = o.lista();
  const uidLokalne = new Set(lokalne.map(r=>r && r.uid).filter(Boolean));
  const bezPary = (zdalne||[]).filter(z=> z && z.uid && !uidLokalne.has(z.uid));
  if(!bezPary.length) return 0;
  /* Kandydat lokalny musi być równie osamotniony: rekord, który już ma parę
     w pliku, nie może zostać skojarzony po raz drugi. */
  const uidZdalne = new Set((zdalne||[]).map(z=>z && z.uid).filter(Boolean));
  const wolne = new Map();
  lokalne.forEach(r=>{
    if(!r || uidZdalne.has(r.uid)) return;
    const k = o.klucz(r);
    if(k && !wolne.has(k)) wolne.set(k, r);
  });
  let ile = 0;
  const przepiszUid = (kandydat, nowyUid) => {
    if(podstawa) ["moje","plik"].forEach(pol=>{
      const m = podstawa[pol] && podstawa[pol].listy && podstawa[pol].listy[o.rodzaj];
      if(m && m[kandydat.uid] !== undefined){ m[nowyUid] = m[kandydat.uid]; delete m[kandydat.uid]; }
    });
    kandydat.uid = nowyUid;
  };

  const bezParyPozostale = [];
  bezPary.forEach(z=>{
    /* Rekord z pliku jest w postaci PRZENOŚNEJ (odsyłacze po uid), więc jego
       klucz liczy kluczP, a nie klucz — ten drugi czyta lokalne numery. */
    const k = o.kluczP(z);
    const kandydat = wolne.get(k);
    if(kandydat){
      wolne.delete(k);
      przepiszUid(kandydat, z.uid);
      ile++;
    } else {
      bezParyPozostale.push(z);
    }
  });

  /* Inteligentne parowanie sekcji / folderów: jeśli nazwa folderu uległa zmianie
     (np. „Audycje Przemówienia” -> „Audycje”) albo foldery były przestawiane,
     kojarzymy je po powiązanych etykietach lub podobieństwie nazwy, aby nie tworzyć duplikatów. */
  if(o.rodzaj === "sections" && bezParyPozostale.length && wolne.size){
    const plikTags = (window._ostatnieDaneDoSync && Array.isArray(window._ostatnieDaneDoSync.tags))
      ? window._ostatnieDaneDoSync.tags : [];
    for(let i = bezParyPozostale.length - 1; i >= 0; i--){
      const z = bezParyPozostale[i];
      const zNorm = norm(z.name || "");
      let najlepszyKandydat = null;
      let najlepszyKlucz = null;

      // 1. Sprawdzenie etykiet należących do tej sekcji w pliku i lokalnie
      if(plikTags.length && typeof tags !== "undefined" && Array.isArray(tags)){
        const tagsDlaZ = plikTags.filter(t => t && t.secUid === z.uid).map(t => norm(t.name || ""));
        if(tagsDlaZ.length){
          for(const [wk, kand] of wolne.entries()){
            const tagsDlaKand = tags.filter(t => t && t.sec === kand.id).map(t => norm(t.name || ""));
            const wspolne = tagsDlaKand.filter(tn => tagsDlaZ.includes(tn)).length;
            if(wspolne > 0 && wspolne >= Math.min(tagsDlaKand.length, tagsDlaZ.length) * 0.4){
              najlepszyKandydat = kand;
              najlepszyKlucz = wk;
              break;
            }
          }
        }
      }

      // 2. Podobieństwo nazw (np. „Audycje” w „Audycje Przemówienia”)
      if(!najlepszyKandydat && zNorm.length >= 3){
        for(const [wk, kand] of wolne.entries()){
          const kNorm = norm(kand.name || "");
          if(kNorm.length >= 3 && (kNorm.includes(zNorm) || zNorm.includes(kNorm))){
            najlepszyKandydat = kand;
            najlepszyKlucz = wk;
            break;
          }
        }
      }

      // 3. Gdy została dokładnie jedna wolna para sekcji
      if(!najlepszyKandydat && bezParyPozostale.length === 1 && wolne.size === 1){
        const [wk, kand] = wolne.entries().next().value;
        if(kand){
          najlepszyKandydat = kand;
          najlepszyKlucz = wk;
        }
      }

      if(najlepszyKandydat && najlepszyKlucz){
        wolne.delete(najlepszyKlucz);
        przepiszUid(najlepszyKandydat, z.uid);
        bezParyPozostale.splice(i, 1);
        ile++;
      }
    }
  }

  if(ile) o.zapis();
  return ile;
}

/**
 * TRÓJSTRONNE SCALANIE JEDNEJ LISTY.
 *
 * Nie zmienia jeszcze niczego w aplikacji — zwraca decyzje. Wprowadza je
 * w życie syncZastosuj, po ewentualnym rozstrzygnięciu sporów.
 *
 * doPliku zlicza to, o czym plik jeszcze nie wie. Zero na wszystkich listach
 * i notatkach znaczy, że pliku nie ma po co przepisywać — przy ośmiu tysiącach
 * notatek to kilkanaście megabajtów zapisu i kolejna wysyłka do chmury.
 */
function syncScalListe(o, zdalne, bazaMoje, bazaPlik){
  const wynik = {rodzaj:o.rodzaj, nowe:[], podmiany:[], usunLokalnie:[], konflikty:[], doPliku:0};
  const bl = bazaMoje || null, bz = bazaPlik || null;
  const zdalneMapa = new Map();
  (zdalne||[]).forEach(z=>{ if(z && z.uid) zdalneMapa.set(z.uid, z); });
  const lokalneMapa = new Map();
  o.lista().forEach(r=>{ if(r && r.uid) lokalneMapa.set(r.uid, r); });

  zdalneMapa.forEach((zd, uid)=>{
    const lo = lokalneMapa.get(uid);
    const pz = o.podpis(zd);
    const wPodstawieZ = bz ? bz[uid] : undefined;
    const zmienioneTam = !bz || wPodstawieZ === undefined || wPodstawieZ !== pz;
    if(!lo){
      /* Rekordu u nas nie ma. Jeśli podstawa go nie znała, jest po prostu nowy
         w pliku. Jeśli znała — skasowaliśmy go po ostatnim uzgodnieniu. */
      const bylUNas = bl && bl[uid] !== undefined;
      if(!bylUNas){ wynik.nowe.push(zd); return; }
      if(!zmienioneTam){ wynik.doPliku++; return; }   // ma zniknąć także w pliku
      wynik.konflikty.push({rodzaj:o.rodzaj, uid, typ:"usuniete-tu",
        opis:o.opis(zd), zdalny:zd, lokalny:null, domyslnie:"moje"});
      return;
    }
    const pl = o.podpis(o.wyjscie(lo));
    const zmienioneTu = syncZmienioneUNas(bl ? bl[uid] : undefined,
                                          bz ? bz[uid] : undefined, pl);
    if(pl === pz) return;                                       // zgodne
    if(zmienioneTam && !zmienioneTu){ wynik.podmiany.push([lo, zd]); return; }
    if(zmienioneTu && !zmienioneTam){ wynik.doPliku++; return; }
    if(!zmienioneTu && !zmienioneTam){ wynik.doPliku++; return; }

    // Weryfikacja daty modyfikacji (mo), gdy dostępna
    if(zd.mo || (lo && lo.mo)){
      if(String(zd.mo || "") > String((lo && lo.mo) || "")){
        wynik.podmiany.push([lo, zd]);
        return;
      } else if(String((lo && lo.mo) || "") > String(zd.mo || "")){
        wynik.doPliku++;
        return;
      }
    }

    if(!bl || !bz){
      /* Pierwsze uzgodnienie — przy braku podstawy, jeśli zdalna nazwa różni się od lokalnej, przyjmij wersję z chmury */
      if(zd.name && (!lo || zd.name !== lo.name)){
        wynik.podmiany.push([lo, zd]);
        return;
      }
      wynik.doPliku++; return;
    }
    wynik.konflikty.push({rodzaj:o.rodzaj, uid, typ:"oba",
      opis:o.opis(zd), zdalny:zd, lokalny:o.wyjscie(lo), domyslnie:"moje"});
  });

  lokalneMapa.forEach((lo, uid)=>{
    if(zdalneMapa.has(uid)) return;
    const bylWPliku = bz && bz[uid] !== undefined;
    if(!bylWPliku){ wynik.doPliku++; return; }        // nowy u nas → pojedzie do pliku
    const pl = o.podpis(o.wyjscie(lo));
    const zmienioneTu = syncZmienioneUNas(bl ? bl[uid] : undefined,
                                          bz ? bz[uid] : undefined, pl);
    if(!zmienioneTu){ wynik.usunLokalnie.push(lo); return; }   // skasowane w pliku
    wynik.konflikty.push({rodzaj:o.rodzaj, uid, typ:"usuniete-tam",
      opis:o.opis(o.wyjscie(lo)), zdalny:null, lokalny:o.wyjscie(lo), domyslnie:"moje"});
  });
  return wynik;
}

/**
 * SCALANIE DROBIAZGÓW NOTATKI (powtórka, przypięcie, ulubione).
 *
 * Nigdy nie pyta. Gdy obie strony zmieniły to samo pole, wybieramy wariant,
 * który niczego nie gubi: wcześniejszy termin powrotu (lepiej dostać
 * przypomnienie za wcześnie niż wcale) i „tak" dla przypięcia i ulubionych.
 */
function syncScalDrobiazgi(n, zd, byloU, byloW){
  let zmiana = false;
  const pl = syncPodpisDrobiazgow(n);
  const pz = syncPodpisDrobiazgow(zd);
  if(pl === pz) return false;
  const zmienioneTu  = byloU === undefined || byloU !== pl;
  const zmienioneTam = byloW === undefined || byloW !== pz;
  if(!zmienioneTam) return false;                      // w pliku bez zmian — nasze zostaje
  if(!zmienioneTu){                                    // zmiana tylko w pliku
    if(zd.pwt && zd.pwt.d) n.pwt = {d:zd.pwt.d, o:zd.pwt.o}; else delete n.pwt;
    n.pin = !!zd.pin;
    n.fav = !!zd.fav;
    if(zd.cenq) n.cenq = zd.cenq; else delete n.cenq;
    if(zd.ceni) n.ceni = zd.ceni; else delete n.ceni;
    return true;
  }
  /* Oba naraz albo brak podstawy — rozstrzygamy bez pytania, na korzyść tego,
     co więcej zachowuje. */
  const dataMoja = n.pwt && n.pwt.d, dataTam = zd.pwt && zd.pwt.d;
  if(dataTam && (!dataMoja || dataTam < dataMoja)){ n.pwt = {d:zd.pwt.d, o:zd.pwt.o}; zmiana = true; }
  if(zd.pin && !n.pin){ n.pin = true; zmiana = true; }
  if(zd.fav && !n.fav){ n.fav = true; zmiana = true; }
  /* Przy równoczesnej zmianie zachowujemy wpis zamiast go zgubić. Jeśli oba
     urządzenia dodały notatkę, wcześniejsza data utrzymuje stabilną kolejność. */
  ["cenq","ceni"].forEach(p=>{
    if(zd[p] && (!n[p] || String(zd[p]) < String(n[p]))){ n[p]=zd[p]; zmiana=true; }
  });
  return zmiana;
}

/**
 * TRÓJSTRONNE SCALANIE NOTATEK.
 *
 * @param {Array} zdalne  notatki z pliku, w postaci przenośnej
 * @param {Object|null} bazaMoje  {guid: [podpisTresci, podpisDrobiazgow]} — nasz stan
 * @param {Object|null} bazaPlik  to samo dla stanu, jaki stał w pliku
 */
function syncScalNotatki(zdalne, bazaMoje, bazaPlik){
  const wynik = {nowe:[], podmiany:[], konflikty:[], drobiazgi:[], pierwsze:0, doPliku:0};
  const moje = new Map();
  notes.forEach(n=>moje.set(n.g, n));
  /* Notatka, której plik w ogóle nie zna, musi do niego pojechać. */
  const wPliku = new Set((zdalne||[]).map(z=>z && z.g).filter(Boolean));
  notes.forEach(n=>{ if(!wPliku.has(n.g)) wynik.doPliku++; });

  (zdalne||[]).forEach(zd=>{
    if(!zd || !zd.g) return;
    const n = moje.get(zd.g);
    if(!n){ wynik.nowe.push(zd); return; }
    const bu = bazaMoje ? bazaMoje[zd.g] : undefined;
    const bw = bazaPlik ? bazaPlik[zd.g] : undefined;
    if(syncScalDrobiazgi(n, zd, Array.isArray(bu) ? bu[1] : undefined,
                                Array.isArray(bw) ? bw[1] : undefined))
      wynik.drobiazgi.push(n);
    else if(syncPodpisDrobiazgow(n) !== syncPodpisDrobiazgow(zd)) wynik.doPliku++;
    /* Data ostatniego otwarcia nie jest sporna — bierzemy późniejszą. */
    if(zd.la && (!n.la || String(zd.la) > String(n.la))) n.la = zd.la;

    const pl = syncPodpisTresci(n), pz = syncPodpisTresci(zd);
    if(pl === pz) return;
    const wU = Array.isArray(bu) ? bu[0] : undefined;
    const wW = Array.isArray(bw) ? bw[0] : undefined;
    if(wU === undefined && wW === undefined){
      /* Brak podstawy dla tej notatki: albo pierwsze uzgodnienie, albo notatka
         powstała po nim po obu stronach. Nie ma jak stwierdzić, kto się
         zmienił, więc stosujemy regułę znaną z wczytywania kopii — wygrywa
         nowsza data zmiany. Sporne pytania zostawiamy na sytuacje, w których
         naprawdę wiadomo, że doszło do rozjazdu. */
      if(String(zd.mo||"") > String(n.mo||"")){ wynik.podmiany.push([n, zd]); wynik.pierwsze++; }
      else wynik.doPliku++;
      return;
    }
    const zmienioneTu  = syncZmienioneUNas(wU, wW, pl);
    const zmienioneTam = wW === undefined || wW !== pz;
    if(zmienioneTam && !zmienioneTu){ wynik.podmiany.push([n, zd]); return; }
    if(!zmienioneTam){ wynik.doPliku++; return; }     // w pliku bez zmian — nasze zostaje
    wynik.konflikty.push({rodzaj:"notes", uid:zd.g, typ:"oba",
      opis: (n.t || zd.t || "Notatka bez tytułu"),
      lokalny:n, zdalny:zd, domyslnie:"moje"});
  });
  return wynik;
}

/** Kolejność w panelu Publikacje — całość, jedna decyzja. */
function syncScalKolejnosc(zdalna, bazaMoje, bazaPlik){
  const moja = JSON.stringify(syncKolejnoscDoPliku());
  const tam  = JSON.stringify(zdalna === undefined ? null : zdalna);
  if(moja === tam) return null;
  if(bazaMoje === undefined || bazaPlik === undefined) return {typ:"doPliku"};
  const zmienioneTu  = syncZmienioneUNas(bazaMoje, bazaPlik, moja);
  const zmienioneTam = bazaPlik !== tam;
  if(zmienioneTam && !zmienioneTu) return {typ:"bierz", zdalna};
  if(!zmienioneTam) return {typ:"doPliku"};
  return {typ:"konflikt", zdalna};
}

/**
 * Historia wersji — dziennik, nie stan. Scala się przez zsumowanie po czasie.
 *
 * Jeden odczyt CAŁEGO magazynu i jeden zapis porcjami, a nie odczyt na każdą
 * notatkę. Przy ośmiu tysiącach notatek historię ma około ośmiuset — osiemset
 * osobnych transakcji zajmowało pół sekundy i było najdroższą częścią całego
 * uzgadniania, także wtedy, gdy nie dochodził ani jeden nowy wpis.
 */
async function syncScalHistorie(zdalna){
  if(!idb || !Array.isArray(zdalna) || !zdalna.length) return 0;
  let moje;
  try{ moje = await idbAll("wersje"); }catch(e){ return 0; }
  const mapa = new Map();
  moje.forEach(r=>{ if(r && r.g) mapa.set(r.g, Array.isArray(r.lista) ? r.lista : []); });
  const doZapisu = [];
  let dolozonych = 0;
  for(const r of zdalna){
    if(!r || !r.g || !Array.isArray(r.lista) || !r.lista.length) continue;
    const lista = mapa.get(r.g) || [];
    const czasy = new Set(lista.map(v=>v.t));
    const nowe = r.lista.filter(v=> v && v.t && typeof v.h === "string" && !czasy.has(v.t));
    if(!nowe.length) continue;
    const razem = [...lista, ...nowe].sort((a,b)=> String(b.t).localeCompare(String(a.t)));
    doZapisu.push({g:r.g, lista: wersjeProzchudz(razem)});
    dolozonych += nowe.length;
  }
  if(doZapisu.length){
    try{ await idbBulkChunked("wersje", doZapisu); }
    catch(e){ console.warn("Nie zapisano scalonej historii wersji", e); return 0; }
  }
  return dolozonych;
}

/* ==========================================================================
   5. WPROWADZANIE DECYZJI W ŻYCIE
   ========================================================================== */

/**
 * Zamienia decyzje na zmiany w pamięci aplikacji i w bazie urządzenia.
 *
 * Kolejność jest istotna: sekcje → zakładki sekcji → etykiety. Etykieta może
 * wskazywać jednocześnie sekcję i zakładkę, więc obie mapy muszą już istnieć.
 * Wszystkie listy powstają przed notatkami, które odsyłają do nich dalej.
 */
async function syncZastosuj(plan){
  const st = {notatekNowych:0, notatekZmienionych:0, etykietNowych:0,
              etykietZmienionych:0, etykietUsunietych:0, innych:0,
              drobiazgow:0, wersji:0, kolejnosc:false};
  const zmienioneNotatki = new Set();

  /* ——— listy ——— */
  const kolejnoscList=[...plan.opisy].sort((a,b)=>{
    const pri={sections:0,secTabs:1,tags:2,pubTabs:3,szablony:4};
    return (pri[a.rodzaj]??9)-(pri[b.rodzaj]??9);
  });
  for(const o of kolejnoscList){
    const w = plan.listy[o.rodzaj];
    if(!w) continue;
    const lista = o.lista();
    let ruszone = false;
    /* Mapa uid→id musi znać rekordy, które JUŻ są, zanim dojdą nowe. */
    lista.forEach(r=>{ if(r && r.uid) o._mapa[r.uid] = r.id; });

    w.usunLokalnie.forEach(r=>{
      const i = lista.indexOf(r);
      if(i >= 0){ lista.splice(i, 1); ruszone = true;
        if(o.rodzaj === "tags"){
          st.etykietUsunietych++;
          if(idb) idbDelKey("tags", r.id).catch(()=>{});
          notes.forEach(n=>{ if(n.tg && n.tg.includes(r.id)){
            n.tg = n.tg.filter(x=>x!==r.id); zmienioneNotatki.add(n); } });
        } else st.innych++;
        delete o._mapa[r.uid];
      }
    });
    w.podmiany.forEach(([lo, zd])=>{
      const nowy = o.wejscie(zd, lo.id);
      /* `open` i `nw` to stan ekranu tego urządzenia — zostają. */
      if(lo.open !== undefined) nowy.open = lo.open;
      Object.keys(lo).forEach(k=>{ if(!(k in nowy)) delete lo[k]; });
      Object.assign(lo, nowy);
      o._mapa[lo.uid] = lo.id;
      ruszone = true;
      if(o.rodzaj === "tags") st.etykietZmienionych++; else st.innych++;
    });
    w.nowe.forEach(zd=>{
      const id = nastepnyNumer(lista);
      const rek = o.wejscie(zd, id);
      lista.push(rek);
      o._mapa[rek.uid] = id;
      ruszone = true;
      if(o.rodzaj === "tags") st.etykietNowych++; else st.innych++;
    });
    if(o.rodzaj === "tags"){
      lista.forEach(t=>{
        if(t && t._pendingParentUid){
          const parId = o._mapa[t._pendingParentUid];
          if(parId !== undefined) t.parent = parId;
          else delete t.parent;
          delete t._pendingParentUid;
        }
      });
    }
    if(ruszone) o.zapis();
  }

  /* ——— notatki ——— */
  const mapaTag = plan.opisy.find(o=>o.rodzaj==="tags")._mapa;
  const mapaPub = plan.opisy.find(o=>o.rodzaj==="pubTabs")._mapa;
  const mapaSek = plan.opisy.find(o=>o.rodzaj==="secTabs")._mapa;
  const doLokalnej = (zd)=>{
    const n = {};
    for(const k in zd){ if(k==="tgU"||k==="ptbU"||k==="stbU") continue; n[k] = zd[k]; }
    n.tg = (zd.tgU || []).map(u=>mapaTag[u]).filter(v=>v!==undefined);
    if(zd.ptbU !== undefined && mapaPub[zd.ptbU] !== undefined) n.ptb = mapaPub[zd.ptbU];
    if(zd.stbU !== undefined && mapaSek[zd.stbU] !== undefined) n.stb = mapaSek[zd.stbU];
    return sanitizeNote(n, true);
  };
  plan.notatki.nowe.forEach(zd=>{
    const n = doLokalnej(zd);
    if(!n) return;
    notes.push(n); zmienioneNotatki.add(n); st.notatekNowych++;
  });
  plan.notatki.podmiany.forEach(([n, zd])=>{
    // Ochrona aktywnie edytowanej notatki w trakcie pisania: nie nadpisujemy jej pod kursorem w tle!
    const edytowanaTeraz = (typeof fsGuid !== "undefined" && fsGuid === n.g) ||
      (typeof document !== "undefined" && document.querySelector('.ncard.editing[data-g="'+n.g+'"]') !== null);
    if(edytowanaTeraz && typeof syncKtosPisze === "function" && syncKtosPisze()){
      return;
    }
    const nowa = doLokalnej(zd);
    if(!nowa) return;
    /* Drobiazgi mają już swój, uzgodniony stan — podmiana treści go nie zdejmuje. */
    const pwt = n.pwt, pin = n.pin, fav = n.fav, la = n.la,
          cenq = n.cenq, ceni = n.ceni;
    Object.keys(n).forEach(k=>{ if(!(k in nowa)) delete n[k]; });
    Object.assign(n, nowa);
    if(pwt) n.pwt = pwt; else delete n.pwt;
    n.pin = pin; n.fav = fav;
    if(cenq) n.cenq = cenq; else delete n.cenq;
    if(ceni) n.ceni = ceni; else delete n.ceni;
    if(la && (!n.la || String(la) > String(n.la))) n.la = la;
    zmienioneNotatki.add(n); st.notatekZmienionych++;
  });
  plan.notatki.drobiazgi.forEach(n=>{ zmienioneNotatki.add(n); st.drobiazgow++; });

  /* ——— rozstrzygnięte spory ——— */
  (plan.rozstrzygniete || []).forEach(k=>{
    if(k.rodzaj !== "notes") return;
    if(k.wybor === "zdalna"){
      const n = notes.find(x=>x.g===k.uid);
      if(!n) return;
      /* To jedyne miejsce, w którym uzgadnianie NADPISUJE pracę użytkownika —
         więc wersja sprzed nadpisania idzie do historii. */
      if(typeof saveVersion === "function") saveVersion(n);
      const nowa = doLokalnej(k.zdalny);
      if(!nowa) return;
      Object.keys(n).forEach(x=>{ if(!(x in nowa)) delete n[x]; });
      Object.assign(n, nowa);
      zmienioneNotatki.add(n); st.notatekZmienionych++;
    } else if(k.wybor === "obie"){
      const n = notes.find(x=>x.g===k.uid);
      const nowa = doLokalnej(k.zdalny);
      if(!nowa) return;
      /* Kopia dostaje NOWY identyfikator — inaczej za chwilę znów byłyby dwie
         notatki o tym samym guid i spór wróciłby przy następnym uzgodnieniu. */
      nowa.g = syncNowyUid().toUpperCase();   // tak samo jak przy nowej notatce
      nowa.t = (nowa.t || "") + " (z " + (plan.skad || "drugiego urządzenia") + ")";
      nowa.cr = nowa.cr || new Date().toISOString();
      notes.push(nowa); zmienioneNotatki.add(nowa); st.notatekNowych++;
      if(n) zmienioneNotatki.add(n);
    }
    /* "moja" — nic nie robimy; nasza wersja pojedzie do pliku przy zapisie. */
  });
  (plan.rozstrzygniete || []).forEach(k=>{
    if(k.rodzaj === "notes" || k.wybor !== "zdalna") return;
    const o = plan.opisy.find(x=>x.rodzaj===k.rodzaj);
    if(!o) return;
    const lista = o.lista();
    const lo = lista.find(r=>r && r.uid===k.uid);
    if(k.typ === "usuniete-tam"){
      const i = lista.indexOf(lo);
      if(i >= 0){ lista.splice(i,1); o.zapis();
        if(o.rodzaj==="tags" && idb) idbDelKey("tags", lo.id).catch(()=>{}); }
      return;
    }
    if(!k.zdalny) return;
    if(lo){
      const nowy = o.wejscie(k.zdalny, lo.id);
      if(lo.open !== undefined) nowy.open = lo.open;
      Object.keys(lo).forEach(x=>{ if(!(x in nowy)) delete lo[x]; });
      Object.assign(lo, nowy);
    } else {
      const id = nastepnyNumer(lista);
      lista.push(o.wejscie(k.zdalny, id));
    }
    o.zapis();
    st.innych++;
  });

  /* ——— kolejność ——— */
  if(plan.kolejnosc && plan.kolejnosc.typ === "bierz" && typeof pubOrder !== "undefined"){
    const z = plan.kolejnosc.zdalna;
    if(z && typeof z.pubOrder === "object" && z.pubOrder){
      pubOrder = z.pubOrder;
      if(typeof savePubOrder === "function") savePubOrder();
      st.kolejnosc = true;
    }
  }

  /* ——— zapis notatek ——— */
  if(idb && zmienioneNotatki.size)
    await idbBulkChunked("notes", [...zmienioneNotatki]).catch(e=>reportSaveError(e,"uzgadnianie"));

  /* ——— historia ——— */
  st.wersji = await syncScalHistorie(plan.historia);
  return st;
}

/* ==========================================================================
   6. JEDNO UZGODNIENIE OD POCZĄTKU DO KOŃCA
   ========================================================================== */

/** Sito na wczytany plik uzgadniania. Rzuca wyjątkiem z czytelnym powodem. */
function syncSprawdzPlik(dane){
  if(!dane || typeof dane !== "object")
    throw new Error("To nie jest plik uzgadniania JW Study");
  if(dane.format !== SYNC_FORMAT){
    if(Array.isArray(dane.notes) && Array.isArray(dane.tags))
      throw new Error("To jest zwykła kopia zapasowa, nie plik uzgadniania — wczytaj ją przez Plik → Wczytaj kopię danych");
    throw new Error("To nie jest plik uzgadniania JW Study");
  }
  if(Number(dane.wersja) > SYNC_WERSJA)
    throw new Error("Plik pochodzi z nowszej wersji aplikacji (" + dane.wersja +
                    "). Zaktualizuj aplikację na tym urządzeniu.");
  if(!Array.isArray(dane.notes)) throw new Error("W pliku brakuje listy notatek");
  if(dane.notes.length > MAX_NOTATEK)
    throw new Error("Plik zawiera " + dane.notes.length + " notatek, a dopuszczalne jest do " + MAX_NOTATEK);
  /* Treść notatek z pliku przechodzi przez ten sam filtr, co treść z kopii —
     plik krąży po chmurze i mógł zostać po drodze zmieniony. */
  dane.notes = dane.notes.filter(n=>{
    if(!n || typeof n!=="object" || !n.g) return false;
    if(typeof n.h === "string" && n.h) n.h = czystyHtmlZObcegoZrodla(n.h);
    if(n.bg != null && !kolorBezpieczny(n.bg)) delete n.bg;
    if(!Array.isArray(n.tgU)) n.tgU = [];
    return true;
  });
  ["sections","tags","pubTabs","secTabs","szablony"].forEach(k=>{
    if(!Array.isArray(dane[k])){ dane[k] = []; return; }
    dane[k] = dane[k].filter(r=>{
      if(!r || typeof r!=="object" || !r.uid) return false;
      if(r.color != null && !kolorBezpieczny(r.color)) delete r.color;
      return true;
    });
  });
  if((dane.tags||[]).length > MAX_ETYKIET)
    throw new Error("Plik zawiera " + dane.tags.length + " etykiet, a dopuszczalne jest do " + MAX_ETYKIET);
  if(!Array.isArray(dane.historia)) dane.historia = [];
  return dane;
}

/**
 * SCALENIE WCZYTANEGO PLIKU Z TYM, CO JEST NA URZĄDZENIU.
 *
 * @param {Object} dane      zawartość pliku uzgadniania
 * @param {boolean} [bezPytania]  nie pokazuj okna sporów (przy uzgadnianiu w tle,
 *                                gdy użytkownik właśnie coś pisze)
 * @returns {Promise<{st:Object, konflikty:number, odlozone:boolean}>}
 */
async function syncScalDane(dane, bezPytania){
  dane = syncSprawdzPlik(dane);
  window._ostatnieDaneDoSync = dane;
  syncNadajUidy();
  const opisy = syncListy();
  const podstawa = await syncPodstawa();
  const bMoje = podstawa ? podstawa.moje : null;
  const bPlik = podstawa ? podstawa.plik : null;

  /* Pierwsze spotkanie: skojarz rekordy po nazwie, żeby nie powstały bliźniaki.
     Robimy to PRZED odczytaniem podpisów pliku, bo kojarzenie zmienia uid. */
  opisy.forEach(o=> syncSkojarzPoNazwie(o, dane[o.rodzaj], podstawa));

  const plan = {opisy, listy:{}, notatki:null, kolejnosc:null,
                historia:dane.historia, skad:(dane.urzadzenie || "drugiego urządzenia"),
                rozstrzygniete:[]};
  let konflikty = [];
  opisy.forEach(o=>{
    const w = syncScalListe(o, dane[o.rodzaj],
                            bMoje ? bMoje.listy[o.rodzaj] : null,
                            bPlik ? bPlik.listy[o.rodzaj] : null);
    plan.listy[o.rodzaj] = w;
    konflikty = konflikty.concat(w.konflikty);
  });
  plan.notatki = syncScalNotatki(dane.notes,
                                 bMoje ? bMoje.notes : null,
                                 bPlik ? bPlik.notes : null);
  konflikty = konflikty.concat(plan.notatki.konflikty);
  const k = syncScalKolejnosc(dane.kolejnosc,
                              bMoje ? bMoje.kolejnosc : undefined,
                              bPlik ? bPlik.kolejnosc : undefined);
  if(k && k.typ === "konflikt"){
    konflikty.push({rodzaj:"kolejnosc", uid:"kolejnosc", typ:"oba",
      opis:"Kolejność pozycji w panelu Publikacje", zdalny:k.zdalna, lokalny:null,
      domyslnie:"moje"});
  } else plan.kolejnosc = k;

  let odlozoneSpory = false;
  if(konflikty.length){
    if(bezPytania){
      odlozoneSpory = true;
    } else {
      const wybory = await pokazSpory(konflikty, dane.urzadzenie || "drugie urządzenie");
      if(wybory === null){
        odlozoneSpory = true;
      } else {
        plan.rozstrzygniete = wybory;
        /* Kolejność rozstrzygana w oknie, nie w planie. */
        const kk = wybory.find(x=>x.rodzaj==="kolejnosc");
        if(kk && kk.wybor === "zdalna") plan.kolejnosc = {typ:"bierz", zdalna:kk.zdalny};
      }
    }
  }

  // WPROWADZENIE W ŻYCIE: foldery (sekcje), etykiety, zakładki i bezsporne notatki
  // wchodzą w życie ZAWSZE, nawet gdy spory o treść notatek zostały odłożone.
  const st = await syncZastosuj(plan);
  st.pierwsze = plan.notatki.pierwsze;
  st.sporow = konflikty.length;

  let stCentrum = null;
  if(dane.centrum && typeof _centrImportDanych === "function"){
    stCentrum = _centrImportDanych(dane.centrum, "merge");
  }

  /* Czy plik trzeba przepisać. Nasza wersja obroniona w sporze też musi tam
     trafić — inaczej drugie urządzenie zapytałoby o to samo jeszcze raz. */
  st.doPliku = plan.notatki.doPliku
    + opisy.reduce((s2, o)=> s2 + ((plan.listy[o.rodzaj] || {}).doPliku || 0), 0)
    + (plan.rozstrzygniete || []).filter(x=>x.wybor !== "zdalna").length
    + ((k && (k.typ === "konflikt" || k.typ === "doPliku")) ? 1 : 0)
    + ((stCentrum && stCentrum.doPliku) ? 1 : 0);
  /* Cokolwiek weszło do naszych danych? Tylko wtedy warto przerysowywać ekran —
     przy ośmiu tysiącach notatek pełne przerysowanie to grubo ponad sto
     milisekund, a uzgadnianie zagląda do pliku samo, w tle. */
  const cosCentrum = stCentrum ? (stCentrum.dniMerged + stCentrum.fragiMerged + stCentrum.tematyMerged + stCentrum.celeMerged) : 0;
  st.centrumZmian = cosCentrum;
  const cosWeszlo = st.notatekNowych + st.notatekZmienionych + st.drobiazgow
    + st.etykietNowych + st.etykietZmienionych + st.etykietUsunietych
    + st.innych + st.wersji + (st.kolejnosc ? 1 : 0) + cosCentrum;
  if(cosWeszlo){
    if(typeof sortTags === "function") sortTags();
    if(typeof renderAll === "function") renderAll();
    /* Do tablicy trafiło naraz dużo notatek — pamięć podręczna szukania
       buduje się od nowa w bezczynności, a nie przy pierwszym klawiszu. */
    setTimeout(()=>{
      if(!(typeof uruchomIndeksWorkerSzukania==="function" && uruchomIndeksWorkerSzukania()) && typeof rozgrzejCacheSzukania==="function") rozgrzejCacheSzukania();
    },300);
    if(typeof centrumOdswiez === "function") centrumOdswiez();
  }
  /* W podstawie zapisujemy OSOBNO nasz stan i stan pliku — po co, mówi
     komentarz na początku rozdziału 3. */
  const stanPliku = syncStanZPliku(dane, opisy);
  if(odlozoneSpory && podstawa && podstawa.plik){
    // Jeśli spory zostały odłożone, zachowaj w podstawie poprzedni stan spornych pozycji,
    // aby spór nie zniknął cicho przy kolejnym uzgodnieniu.
    konflikty.forEach(kf => {
      if(kf && kf.uid && podstawa.plik.notes && podstawa.plik.notes[kf.uid] !== undefined){
        stanPliku.notes[kf.uid] = podstawa.plik.notes[kf.uid];
      }
    });
  }
  await syncZapiszPodstawe(stanPliku);
  return {st, konflikty:konflikty.length, odlozone:odlozoneSpory};
}

/* ==========================================================================
   7. PLIK: AUTOMATYCZNIE (Chromium) I RĘCZNIE (Safari, iPhone, iPad)
   ========================================================================== */

/** Czy ta przeglądarka umie sama pisać do wskazanego pliku. */
function syncPlikAutomatyczny(){
  return typeof window !== "undefined" && typeof window.showSaveFilePicker === "function";
}
/** Zapamiętane wskazanie pliku uzgadniania albo null. */
async function syncUchwyt(){
  if(!idb) return null;
  try{ return (await idbGet("meta", SYNC_K_PLIK)) || null; }catch(e){ return null; }
}
/** Pyta o plik uzgadniania i zapamiętuje wskazanie. */
async function syncWskazPlik(){
  if(!syncPlikAutomatyczny()){
    toast("Ta przeglądarka nie pozwala pisać do wskazanego pliku");
    return false;
  }
  try{
    const uchwyt = await window.showSaveFilePicker({
      suggestedName: "jw-study-uzgadnianie.json",
      types: [{description:"Plik uzgadniania JW Study", accept:{"application/json":[".json"]}}]
    });
    await idbPut("meta", uchwyt, SYNC_K_PLIK);
    lsSet(SYNC_K_AUTO, "1");
    toastOk("Plik uzgadniania: " + (uchwyt.name || "wybrany"));
    syncUruchomOdpytywanie();
    return true;
  }catch(e){
    if(e && e.name === "AbortError") return false;
    console.warn("Nie udało się wskazać pliku uzgadniania", e);
    toastErr("Nie udało się wskazać pliku");
    return false;
  }
}
/** Przestaje używać pliku — zostają przyciski ręczne. */
async function syncZapomnijPlik(){
  if(idb){ try{ await idbDelKey("meta", SYNC_K_PLIK); }catch(e){} }
  lsSet(SYNC_K_AUTO, "0");
  syncZatrzymajOdpytywanie();
  toast("Uzgadnianie automatyczne wyłączone");
}
/** Nazwa wskazanego pliku albo pusty napis. */
async function syncNazwaPliku(){
  const u = await syncUchwyt();
  return u && u.name ? u.name : "";
}

/**
 * UZGODNIENIE PRZEZ WSKAZANY PLIK — czytaj, scal, zapisz.
 * @param {string} powod  do dziennika: "start", "zmiany", "odpytanie", "ręcznie"
 */
async function syncTeraz(powod){
  if(syncPracuje) return null;
  const uchwyt = await syncUchwyt();
  if(!uchwyt){
    if(powod === "ręcznie") toast("Najpierw wskaż plik uzgadniania w Ustawieniach");
    return null;
  }
  /* Bez pytania o prawo do pliku przy uzgadnianiu w tle: pytanie musi wyjść
     z naciśnięcia przycisku, inaczej przeglądarka i tak je odrzuci. */
  const wolno = await prawoDoPliku(uchwyt, powod === "ręcznie");
  if(!wolno){
    syncOpisStanu = "Plik wskazany, ale brak prawa zapisu — kliknij „Uzgodnij teraz”.";
    return null;
  }
  syncPracuje = true;
  try{
    let plik = null;
    try{ plik = await uchwyt.getFile(); }catch(e){ plik = null; }
    /* Plik się nie zmienił od naszego ostatniego przejścia i nie czeka żadna
       nasza zmiana — nie ma czego uzgadniać. Bez tego każde wejście w kartę
       przeliczało osiem tysięcy notatek po nic. */
    if(plik && plik.size && syncZnanyMs && (plik.lastModified || 0) <= syncZnanyMs
       && !syncZwloka && powod !== "ręcznie"){
      return null;
    }
    let wynik = null;
    if(plik && plik.size){
      if(plik.size > limitPlikuSync()) throw new Error(komunikatLimituSync(plik.size));
      const tekst = await plik.text();
      let dane;
      try{ dane = JSON.parse(tekst); }
      catch(e){ throw new Error("Plik uzgadniania jest uszkodzony (błąd formatu JSON)"); }
      /* W tle nie przerywamy pisania oknem sporów — odkładamy je do chwili,
         gdy uzgadnianie ruszy z przycisku. */
      wynik = await syncScalDane(dane, powod !== "ręcznie" && syncKtosPisze());
      syncZnanyMs = plik.lastModified || 0;
      if(wynik.odlozone){
        syncOpisStanu = "Do rozstrzygnięcia: " + wynik.konflikty +
          (wynik.konflikty === 1 ? " rozbieżność" : " rozbieżności") + " — kliknij „Uzgodnij teraz”.";
        if(powod !== "start") toast("Uzgadnianie czeka na Twoją decyzję — otwórz Ustawienia → Synchronizacja");
        return wynik;
      }
    }
    /* ZAPIS TYLKO WTEDY, GDY PLIK CZEGOŚ NIE WIE.
       Plik z ośmioma tysiącami notatek waży kilkanaście megabajtów. Zapis „na
       wszelki wypadek" przy każdym powrocie do karty i przy każdym zajrzeniu
       do pliku znaczyłby kilkanaście megabajtów przepisywanych bez powodu,
       a w folderze chmury — kolejną wysyłkę tego samego. */
    if(plik && plik.size && wynik && wynik.st && !wynik.st.doPliku){
      lsSet(SYNC_K_KIEDY, new Date().toISOString());
      syncOpisStanu = "";
      if(typeof pokazStanSync === "function") pokazStanSync();
      return wynik;
    }
    const tekstDoZapisu = JSON.stringify(await syncEksport());
    const zapis = await uchwyt.createWritable();
    await zapis.write(tekstDoZapisu);
    await zapis.close();
    try{ syncZnanyMs = (await uchwyt.getFile()).lastModified || Date.now(); }
    catch(e){ syncZnanyMs = Date.now(); }
    syncOstatniZapis = Date.now();
    lsSet(SYNC_K_KIEDY, new Date().toISOString());
    /* Plik ma teraz dokładnie to, co my — obie połowy podstawy się zrównują. */
    await syncPodstawaPoZapisie();
    syncOpisStanu = "";
    if(typeof pokazStanSync === "function") pokazStanSync();
    return wynik;
  }catch(e){
    console.warn("Uzgadnianie nie powiodło się (" + powod + ")", e);
    syncOpisStanu = "Ostatnia próba nie wyszła: " + (e && e.message ? e.message : String(e));
    if(powod === "ręcznie") toastErr("Nie udało się uzgodnić: " + (e && e.message ? e.message : e));
    return null;
  }finally{
    syncPracuje = false;
  }
}

/** Czy użytkownik właśnie pisze — wtedy nie wchodzimy mu w drogę. */
function syncKtosPisze(){
  try{
    if(document.querySelector(".ncard.editing")) return true;
    if(typeof fsGuid !== "undefined" && fsGuid) return true;
    if(document.body && document.body.classList.contains("fs-open")) return true;
    const a = document.activeElement;
    if(a && (a.isContentEditable || a.tagName === "TEXTAREA" || a.tagName === "INPUT")) return true;
  }catch(e){}
  return false;
}

/* ——— DROGA RĘCZNA: DWA PRZYCISKI ——— */

/** „Wyślij zmiany" — plik uzgadniania przez systemowe okno udostępniania. */
async function syncWyslij(){
  try{
    const tekst = JSON.stringify(await syncEksport());
    const nazwa = "jw-study-uzgadnianie.json";
    const blob = new Blob([tekst], {type:"application/json"});
    const wyszlo = await saveFile(blob, nazwa, "Plik uzgadniania JW Study");
    if(wyszlo === false) return;
    lsSet(SYNC_K_KIEDY, new Date().toISOString());
    await syncPodstawaPoZapisie();      // plik dostał nasz stan
    if(typeof pokazStanSync === "function") pokazStanSync();
    toastOk("Zapisz go w iCloud Drive — na drugim urządzeniu wybierz „Wczytaj zmiany”");
  }catch(e){
    console.warn("Nie udało się wysłać zmian", e);
    toastErr("Nie udało się przygotować pliku: " + (e && e.message ? e.message : e));
  }
}

/** „Wczytaj zmiany" — plik uzgadniania wskazany ręcznie. */
async function syncWczytajZPliku(plik){
  if(!plik) return;
  try{
    if(plik.size > limitPlikuSync())
      throw new Error(komunikatLimituSync(plik.size));
    if(!plik.size) throw new Error("Plik jest pusty");
    const tekst = await plik.text();
    let dane;
    try{ dane = JSON.parse(tekst); }
    catch(e){ throw new Error("Plik uzgadniania jest uszkodzony (błąd formatu JSON)"); }
    const wynik = await syncScalDane(dane, false);
    if(wynik.odlozone){ toast("Uzgadnianie przerwane — nic nie zmieniono"); return; }
    lsSet(SYNC_K_KIEDY, new Date().toISOString());
    if(typeof pokazStanSync === "function") pokazStanSync();
    pokazPodsumowanieSync(wynik.st, dane.urzadzenie || "drugiego urządzenia", true);
  }catch(e){
    console.warn("Nie udało się wczytać zmian", e);
    showInfo("Nie udało się uzgodnić",
      esc(e && e.message ? e.message : String(e)) +
      "<br><br><b>Dotychczasowe dane pozostały nietknięte.</b>");
  }
}

/** Podsumowanie po uzgodnieniu — krótkie, ale konkretne. */
function pokazPodsumowanieSync(st, skad, oknem){
  if(!st) return;
  const w = [];
  if(st.notatekNowych)      w.push("nowych notatek: <b>" + st.notatekNowych + "</b>");
  if(st.notatekZmienionych) w.push("zaktualizowanych notatek: <b>" + st.notatekZmienionych + "</b>");
  if(st.drobiazgow)         w.push("powtórek i oznaczeń: <b>" + st.drobiazgow + "</b>");
  if(st.etykietNowych)      w.push("nowych etykiet: <b>" + st.etykietNowych + "</b>");
  if(st.etykietZmienionych) w.push("zmienionych etykiet: <b>" + st.etykietZmienionych + "</b>");
  if(st.etykietUsunietych)  w.push("usuniętych etykiet: <b>" + st.etykietUsunietych + "</b>");
  if(st.innych)             w.push("sekcji, zakładek i szablonów: <b>" + st.innych + "</b>");
  if(st.wersji)             w.push("wpisów historii: <b>" + st.wersji + "</b>");
  if(st.kolejnosc)          w.push("przeniesiona kolejność publikacji");
  if(!w.length){
    if(oknem) toastOk("Wszystko już było zgodne");
    return;
  }
  const ogon = st.pierwsze
    ? "<br><br><i>Pierwsze uzgodnienie z " + esc(skad) + ": nie było z czym porównywać, " +
      "więc w " + st.pierwsze + " notatkach wygrała nowsza data zmiany. " +
      "Od następnego razu rozbieżności będą pokazywane do wyboru.</i>"
    : "";
  if(oknem) showInfo("Uzgodniono z " + esc(skad), "• " + w.join("<br>• ") + ogon);
  else toastOk("Uzgodniono: " + w.length + (w.length===1 ? " zmiana" : " zmiany"));
}

/* ==========================================================================
   8. AUTOMATYKA
   ========================================================================== */

/* Czy uzgadnianie ma chodzić samo. Włącza się wraz ze wskazaniem pliku
   (syncWskazPlik), wyłącza wraz z jego zapomnieniem (syncZapomnijPlik) —
   osobny wyłącznik byłby trzecim stanem, którego nikt nie umie wytłumaczyć. */
function syncAutoWlaczone(){ return String(lsGet(SYNC_K_AUTO, "0")) === "1"; }

/** Po zmianie w danych — zapis pliku po chwili spokoju, ale nie za często. */
function syncPoZmianie(){
  if(typeof gdriveSyncPoZmianie === "function") gdriveSyncPoZmianie();
  if(!syncAutoWlaczone() || !syncPlikAutomatyczny()) return;
  if(syncZwloka) clearTimeout(syncZwloka);
  const odOstatniego = Date.now() - syncOstatniZapis;
  const czekaj = Math.max(SYNC_ZWLOKA_MS, SYNC_MIN_ODSTEP_ZAPISU - odOstatniego);
  syncZwloka = setTimeout(()=>{ syncZwloka = null; syncTeraz("zmiany"); }, czekaj);
}

/** Zaglądanie do pliku: zmienił się na drugim urządzeniu? */
function syncUruchomOdpytywanie(){
  if(syncOdpyt || !syncAutoWlaczone() || !syncPlikAutomatyczny()) return;
  syncOdpyt = setInterval(async ()=>{
    if(syncPracuje || document.hidden) return;
    const u = await syncUchwyt(); if(!u) return;
    if(!(await prawoDoPliku(u, false))) return;
    let plik; try{ plik = await u.getFile(); }catch(e){ return; }
    if(!plik || !plik.lastModified) return;
    if(plik.lastModified <= syncZnanyMs) return;      // to nasz własny zapis
    syncTeraz("odpytanie");
  }, SYNC_ODPYT_MS);
}
function syncZatrzymajOdpytywanie(){
  if(syncOdpyt){ clearInterval(syncOdpyt); syncOdpyt = null; }
}

/**
 * Wpięcie w cykl życia aplikacji. Wołane raz, z 03-boot.js.
 * Uruchomienie → uzgodnij; powrót do karty → uzgodnij; wyjście → dopisz zmiany.
 */
function syncStart(){
  /* v869: rdzen moze zawolac syncStart po wczytaniu modulu w tle,
     a modul ma tez wlasny timer startowy — start tylko raz. */
  if(window.__syncStartZrobiony) return;
  window.__syncStartZrobiony = true;
  if(typeof gdriveSyncStart === "function") gdriveSyncStart();
  if(!syncPlikAutomatyczny() || !syncAutoWlaczone()) return;
  syncUruchomOdpytywanie();
  setTimeout(()=>syncTeraz("start"), 1200);
  document.addEventListener("visibilitychange", ()=>{
    if(!document.hidden) syncTeraz("powrót");
  });
  /* Przy zamykaniu karty zapis pliku i tak się nie zmieści — ale zwłoka
     czekająca w kolejce zmieści się, jeśli ją teraz popchniemy. */
  window.addEventListener("pagehide", ()=>{
    if(syncZwloka){ clearTimeout(syncZwloka); syncZwloka = null; syncTeraz("wyjście"); }
  });
}

/* ==========================================================================
   9. OKNO SPORÓW
   ========================================================================== */

let _spory = [], _sporyWybory = {}, _sporySkad = "";

/** Krótki podgląd treści rekordu — tyle, żeby rozpoznać, nie żeby czytać. */
function sporTresc(rodzaj, rek){
  if(!rek) return "<i>(usunięte)</i>";
  if(rodzaj === "notes") return skrotTekstu(rek.c || htmlToPlain(rek.h || ""), 260);
  if(rodzaj === "kolejnosc") return "<i>(inna kolejność pozycji)</i>";
  const czesci = [];
  if(rek.name || rek.nazwa) czesci.push("nazwa: " + (rek.name || rek.nazwa));
  if(rek.color) czesci.push("kolor: " + rek.color);
  if(rek.ord !== undefined && rek.ord !== null) czesci.push("miejsce: " + rek.ord);
  if(rek.tytul) czesci.push("tytuł: " + rek.tytul);
  return esc(czesci.join(" · ")) || "<i>(bez zmian widocznych na liście)</i>";
}

function wierszSporu(s, i){
  const wybor = _sporyWybory[i] || "moje";
  const powod = s.typ === "usuniete-tam"
      ? "Usunięte na drugim urządzeniu, u Ciebie zmienione"
    : s.typ === "usuniete-tu"
      ? "Usunięte tutaj, na drugim urządzeniu zmienione"
      : "Zmienione w dwóch miejscach naraz";
  const trzecia = s.rodzaj === "notes" && s.lokalny && s.zdalny;
  const dataMoja = s.lokalny && s.lokalny.mo ? String(s.lokalny.mo) : "";
  const dataZdalna = s.zdalny && s.zdalny.mo ? String(s.zdalny.mo) : "";
  const zdalnaNowsza = dataZdalna && (!dataMoja || dataZdalna > dataMoja);
  const mojaNowsza = dataMoja && (!dataZdalna || dataMoja > dataZdalna);

  /* Napisy na przyciskach mówią, CO SIĘ STANIE, a nie skąd pochodzi rekord.
     Przy usunięciu „Ta z iPada" nic nie znaczy — nie ma żadnej wersji z iPada,
     bo tam tej rzeczy już nie ma. */
  const mojeNapis = s.typ === "usuniete-tu" ? "Zostaw usunięte tutaj"
                  : s.typ === "usuniete-tam" ? "Zachowaj u siebie"
                  : "Ta z tego urządzenia";
  const zdalnyNapis = s.typ === "usuniete-tu" ? ("Przywróć — na " + _sporySkad + " jeszcze jest")
                    : s.typ === "usuniete-tam" ? ("Usuń też tutaj — na " + _sporySkad + " już nie ma")
                    : ("Ta z " + _sporySkad);
  const tagNowsza = `<span style="display:inline-block;padding:2px 7px;border-radius:6px;font-size:11px;font-weight:700;background:rgba(16,185,129,0.18);color:#10b981;margin-left:6px;">Nowsza ⚡</span>`;

  return `<div class="roz spor" data-spor="${i}">
    <div class="roz-tyt">${skrotTekstu(s.opis, 80)}</div>
    <div class="roz-powod">${esc(powod)}</div>
    <div class="roz-pary">
      <label class="roz-opcja${wybor==="moje"?" wybrana":""}">
        <input type="radio" name="spor-${i}" value="moje"${wybor==="moje"?" checked":""}>
        <span class="roz-skad">${esc(mojeNapis)}${mojaNowsza ? tagNowsza : ""}</span>
        <span class="roz-data">${esc(s.lokalny && s.lokalny.mo ? dataPolska(s.lokalny.mo) : "")}</span>
        <span class="roz-tresc">${sporTresc(s.rodzaj, s.lokalny)}</span>
      </label>
      <label class="roz-opcja${wybor==="zdalna"?" wybrana":""}">
        <input type="radio" name="spor-${i}" value="zdalna"${wybor==="zdalna"?" checked":""}>
        <span class="roz-skad">${esc(zdalnyNapis)}${zdalnaNowsza ? tagNowsza : ""}</span>
        <span class="roz-data">${esc(s.zdalny && s.zdalny.mo ? dataPolska(s.zdalny.mo) : "")}</span>
        <span class="roz-tresc">${sporTresc(s.rodzaj, s.zdalny)}</span>
      </label>
      ${trzecia ? `<label class="roz-opcja roz-obie${wybor==="obie"?" wybrana":""}">
        <input type="radio" name="spor-${i}" value="obie"${wybor==="obie"?" checked":""}>
        <span class="roz-skad">Zachowaj obie</span>
        <span class="roz-tresc">Twoja zostaje bez zmian, druga dojdzie jako nowa notatka.</span>
      </label>` : ""}
    </div>
  </div>`;
}

function rysujSpory(){
  const box = $("syncLista"); if(!box) return;
  setHtml(box, _spory.map(wierszSporu).join(""));
  const ile = _spory.filter((s,i)=>(_sporyWybory[i]||"moje") !== "moje").length;
  setText($("syncPodsum"), ile
    ? "Zmienisz u siebie: " + ile + " z " + _spory.length
    : "Nic się u Ciebie nie zmieni — wszystko zostaje tak, jak tutaj.");
}

/**
 * Pokazuje spory i czeka na decyzje.
 * Domyślnie zaznaczamy wersję NOWSZĄ (⚡), aby użytkownik jednym kliknięciem mógł zatwierdzić najświeższe notatki.
 * @returns {Promise<Array|null>} lista rozstrzygnięć albo null, gdy przerwano
 */
function pokazSpory(lista, skad){
  _spory = Array.isArray(lista) ? lista : [];
  _sporySkad = skad || "drugiego urządzenia";
  _sporyWybory = {};
  _spory.forEach((s,i)=>{
    const dataMoja = s.lokalny && s.lokalny.mo ? String(s.lokalny.mo) : "";
    const dataZdalna = s.zdalny && s.zdalny.mo ? String(s.zdalny.mo) : "";
    if(dataZdalna && (!dataMoja || dataZdalna > dataMoja)){
      _sporyWybory[i] = "zdalna";
    } else {
      _sporyWybory[i] = "moje";
    }
  });
  if(!_spory.length) return Promise.resolve([]);

  return new Promise(zakoncz=>{
    setText($("syncIle"), String(_spory.length));
    setText($("syncSkad"), _sporySkad);
    rysujSpory();
    openModal("modalSync");
    const posprzataj = ()=>{
      const sl = $("syncLista"); if(sl) sl.onchange = null;
      const bMoje = $("syncWszystkieMoje"); if(bMoje) bMoje.onclick = null;
      const bZdalne = $("syncWszystkieZdalne"); if(bZdalne) bZdalne.onclick = null;
      const bNowsze = $("syncWszystkieNowsze"); if(bNowsze) bNowsze.onclick = null;
      const bObie = $("syncWszystkieObie"); if(bObie) bObie.onclick = null;
      const bZast = $("syncZastosuj"); if(bZast) bZast.onclick = null;
      const bAnul = $("syncAnuluj"); if(bAnul) bAnul.onclick = null;
    };
    $("syncLista").onchange = e=>{
      const pole = e.target.closest && e.target.closest('input[type="radio"]');
      const wiersz = pole && pole.closest("[data-spor]");
      if(!pole || !wiersz) return;
      _sporyWybory[+wiersz.dataset.spor] = pole.value;
      rysujSpory();
    };
    if($("syncWszystkieNowsze")){
      $("syncWszystkieNowsze").onclick = ()=>{
        _spory.forEach((s,i)=>{
          const dataMoja = s.lokalny && s.lokalny.mo ? String(s.lokalny.mo) : "";
          const dataZdalna = s.zdalny && s.zdalny.mo ? String(s.zdalny.mo) : "";
          _sporyWybory[i] = (dataZdalna && (!dataMoja || dataZdalna > dataMoja)) ? "zdalna" : "moje";
        });
        rysujSpory();
      };
    }
    $("syncWszystkieMoje").onclick = ()=>{
      _spory.forEach((s,i)=>{ _sporyWybory[i] = "moje"; }); rysujSpory(); };
    $("syncWszystkieZdalne").onclick = ()=>{
      _spory.forEach((s,i)=>{ _sporyWybory[i] = "zdalna"; }); rysujSpory(); };
    if($("syncWszystkieObie")){
      $("syncWszystkieObie").onclick = ()=>{
        _spory.forEach((s,i)=>{
          if(s.rodzaj === "notes" && s.lokalny && s.zdalny) _sporyWybory[i] = "obie";
          else _sporyWybory[i] = "zdalna";
        });
        rysujSpory();
      };
    }
    $("syncAnuluj").onclick = ()=>{
      posprzataj(); closeModal("modalSync"); zakoncz(null); };
    $("syncZastosuj").onclick = ()=>{
      const wybory = _spory.map((s,i)=> Object.assign({}, s, {wybor:_sporyWybory[i] || "moje"}));
      posprzataj(); closeModal("modalSync"); zakoncz(wybory); };
  });
}

/* ==========================================================================
   10. WEJŚCIA Z INTERFEJSU
   ========================================================================== */

/** „Uzgodnij teraz" — jedna droga dla obu trybów. */
async function syncUzgodnijTeraz(){
  if(syncPlikAutomatyczny() && (await syncUchwyt())){
    toast("Uzgadniam…");
    const w = await syncTeraz("ręcznie");
    if(w && !w.odlozone) pokazPodsumowanieSync(w.st, "pliku uzgadniania", true);
    else if(!w) toastOk("Plik uzgadniania zapisany — nie było czego dołożyć");
    if(typeof pokazStanSync === "function") pokazStanSync();
    return;
  }
  /* Bez wskazanego pliku zostaje droga ręczna — pytamy, w którą stronę. */
  const wybor = await askChoice("Uzgodnienie z innym urządzeniem",
    `<p class="ch-lead">Ta przeglądarka nie może sama sięgnąć do iCloud Drive, `+
    `więc plik uzgadniania przechodzi przez Twoje ręce — raz w jedną stronę, raz w drugą.</p>`+
    `<dl class="ch-opts">`+
    `<dt>Wczytaj zmiany</dt><dd>Wskaż plik uzgadniania z iCloud Drive. Zmiany z drugiego urządzenia dojdą tutaj.</dd>`+
    `<dt>Wyślij zmiany</dt><dd>Zapisz plik do iCloud Drive, żeby drugie urządzenie mogło go wczytać.</dd>`+
    `</dl>`,
    [{label:"Wczytaj zmiany", value:"wczytaj", style:"primary"},
     {label:"Wyślij zmiany", value:"wyslij"},
     {label:"Anuluj", value:"cancel"}]);
  if(wybor === "wczytaj"){ const p = $("syncPlikInput"); if(p) p.click(); }
  else if(wybor === "wyslij") syncWyslij();
}

/* Wskazanie pliku uzgadniania w trybie ręcznym. Pole czyścimy PRZED scalaniem,
   żeby wskazanie tego samego pliku po raz drugi znów wywołało zdarzenie. */
if($("syncPlikInput")) $("syncPlikInput").onchange = e=>{
  const plik = e.target.files && e.target.files[0];
  e.target.value = "";
  syncWczytajZPliku(plik);
};

/** Opis stanu uzgadniania — do Ustawień. */
async function syncStanOpis(){
  const kiedy = lsGet(SYNC_K_KIEDY, "");
  const nazwa = await syncNazwaPliku();
  const czesci = [];
  if(nazwa) czesci.push("Plik: " + nazwa);
  else if(syncPlikAutomatyczny()) czesci.push("Plik uzgadniania nie jest wskazany.");
  else czesci.push("Ta przeglądarka nie może sama pisać do pliku — zostają przyciski ręczne.");
  if(kiedy){
    const d = new Date(kiedy);
    czesci.push("Ostatnio uzgodnione: " + (isNaN(d) ? kiedy : dataPolska(kiedy)));
  } else czesci.push("Jeszcze nie uzgadniano.");
  if(syncOpisStanu) czesci.push(syncOpisStanu);
  return czesci.join(" · ");
}


/* ==========================================================================
   JW Study — gdrive-sync.js
   Automatyczna synchronizacja z Dyskiem Google (appDataFolder)
   ========================================================================== */
"use strict";

const GDRIVE_K_CLIENT_ID = KP + "GDriveClientId";
const GDRIVE_K_TOKEN     = KP + "GDriveToken";
const GDRIVE_K_EXP       = KP + "GDriveTokenExp";
const GDRIVE_K_USER      = KP + "GDriveUser";
const GDRIVE_K_FILE_ID   = KP + "GDriveFileId";
const GDRIVE_K_LAST_SYNC = KP + "GDriveLastSync";
const GDRIVE_K_REMOTE_MS = KP + "GDriveRemoteMs";
const GDRIVE_K_CONFLICT  = KP + "GDriveConflict";
const GDRIVE_K_AUTO      = KP + "GDriveAuto";
const GDRIVE_K_PENDING   = KP + "GDrivePending";
const GDRIVE_FILE_NAME   = "jw-study-uzgadnianie.json";
const GDRIVE_DEFAULT_CLIENT_ID = "166477124593-tfcc6htjhgmljfa9ttm482cjph2ijj39.apps.googleusercontent.com";

let _gdriveTokenClient = null;
let _gdriveTokenPromise = null;
/* Token dostępu Google trzymamy WYŁĄCZNIE w pamięci uruchomionej aplikacji.
   W localStorage zostaje tylko flaga włączenia synchronizacji i dane
   niesekretne — tokenu nie da się więc odczytać po restarcie ani wykraść
   z trwałej pamięci przeglądarki. Po ponownym otwarciu aplikacji sesję
   odnawia jedno kliknięcie „Uzgodnij z Dyskiem Google”.
   Migracja: usuń token zapisany przez starsze wersje. */
let _gdriveToken = "";
let _gdriveTokenExp = 0;
try{ localStorage.removeItem(GDRIVE_K_TOKEN); localStorage.removeItem(GDRIVE_K_EXP); }catch(_){}
let _gdriveSyncPracuje = false;
let _gdriveZwloka = null;
let _gdriveStanOpis = "";

/* Zapamiętujemy wersję pliku, dla której odłożono konflikt. Dzięki temu
   synchronizacja w tle nie pyta ponownie o tę samą rozbieżność. */
function gdrivePobierzKonflikt(){
  try{
    const raw = lsGet(GDRIVE_K_CONFLICT, "");
    return raw ? JSON.parse(raw) : null;
  }catch(_){ return null; }
}
function gdriveUstawKonflikt(fileId, remoteMs, count){
  lsSet(GDRIVE_K_CONFLICT, JSON.stringify({fileId:String(fileId||""), remoteMs:Number(remoteMs)||0, count:Number(count)||0, at:Date.now()}));
}
function gdriveWyczyscKonflikt(){
  try{ localStorage.removeItem(GDRIVE_K_CONFLICT); }catch(_){ lsSet(GDRIVE_K_CONFLICT, ""); }
}

function gdrivePobierzClientId(){
  return (lsGet(GDRIVE_K_CLIENT_ID, GDRIVE_DEFAULT_CLIENT_ID) || GDRIVE_DEFAULT_CLIENT_ID).trim();
}
function gdriveUstawClientId(id){
  lsSet(GDRIVE_K_CLIENT_ID, (id || "").trim());
  _gdriveTokenClient = null;
  _gdriveTokenPromise = null;
  _gdriveToken = ""; _gdriveTokenExp = 0;
}
function gdrivePobierzToken(){
  if(!_gdriveToken) return null;
  if(_gdriveTokenExp && Date.now() >= _gdriveTokenExp) return null;
  return _gdriveToken;
}
function gdriveCzyZalogowany(){
  /* Flaga AUTO oznacza „synchronizacja włączona / konto połączone”.
     Sam token żyje tylko w pamięci, więc po restarcie aplikacji konto
     nadal jest połączone, ale sesję trzeba odnowić kliknięciem. */
  return lsGet(GDRIVE_K_AUTO, "0") === "1";
}
function gdrivePobierzUzytkownika(){
  try{
    const raw = lsGet(GDRIVE_K_USER, null);
    return raw ? JSON.parse(raw) : null;
  }catch(_){ return null; }
}

let _gdriveBibliotekaPromise = null;
function gdriveBibliotekaGotowa(){
  return !!(window.google && google.accounts && google.accounts.oauth2);
}
/* v851: biblioteka GIS jest wczytywana wyprzedzająco po otwarciu Centrum
   Synchronizacji / ustawień synchronizacji, a nie dopiero po kliknięciu
   „Połącz”. Na Safari/iPadOS pobranie biblioteki po kliknięciu zużywało
   gest użytkownika i okno logowania było blokowane jako popup spoza gestu.
   Przy starcie aplikacji biblioteka nadal się nie ładuje. */
function gdriveWczytajBibliotekeWyprzedzajaco(){
  if(gdriveBibliotekaGotowa()) return;
  gdriveZapewnijBiblioteke().then(ok=>{
    if(ok && _gdriveStanOpis.indexOf("Nie udało się załadować logowania Google") === 0){
      _gdriveStanOpis = "";
    }
    if(typeof gdriveOdswiezUI === "function") gdriveOdswiezUI();
    const modal = document.getElementById("modalCentrumSync");
    if(modal && modal.classList.contains("show") && typeof odswiezCentrumSyncUI === "function"){
      odswiezCentrumSyncUI();
    }
  });
}
window.gdriveWczytajBibliotekeWyprzedzajaco = gdriveWczytajBibliotekeWyprzedzajaco;

/* Widoczny błąd logowania: status w UI synchronizacji + toast.
   v851: wcześniej błąd ładowania biblioteki był cichy, a modal Centrum
   Synchronizacji zamykał się przed logowaniem, więc użytkownik nie widział
   żadnej reakcji na kliknięcie „Połącz”. */
function gdrivePokazBladLogowania(komunikat){
  _gdriveStanOpis = komunikat;
  if(typeof toastErr === "function") toastErr(komunikat);
  if(typeof gdriveOdswiezUI === "function") gdriveOdswiezUI();
  const modal = document.getElementById("modalCentrumSync");
  if(modal && modal.classList.contains("show") && typeof odswiezCentrumSyncUI === "function"){
    odswiezCentrumSyncUI();
  }
  if(typeof odswiezWskaznikSync === "function") odswiezWskaznikSync();
}

async function gdriveZapewnijBiblioteke(){
  if(gdriveBibliotekaGotowa()) return true;
  if(_gdriveBibliotekaPromise) return _gdriveBibliotekaPromise;
  _gdriveBibliotekaPromise = new Promise(resolve=>{
    /* Usuń ewentualny uszkodzony znacznik po wcześniejszej próbie, żeby
       kolejna próba pobrała bibliotekę od nowa. */
    document.querySelectorAll('script[src*="accounts.google.com/gsi/client"]').forEach(el=>el.remove());
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    let skonczone = false;
    const zakoncz = (ok)=>{
      if(skonczone) return;
      skonczone = true;
      clearInterval(timer);
      clearTimeout(limit);
      _gdriveBibliotekaPromise = null;
      if(!ok && s.parentNode) s.parentNode.removeChild(s);
      resolve(ok);
    };
    const blad = ()=>{
      _gdriveStanOpis = "Nie udało się załadować logowania Google — sprawdź połączenie z internetem i blokadę treści, a potem spróbuj ponownie.";
      if(typeof gdriveOdswiezUI === "function") gdriveOdswiezUI();
      zakoncz(false);
    };
    const timer = setInterval(()=>{
      if(gdriveBibliotekaGotowa()) zakoncz(true);
    }, 100);
    const limit = setTimeout(blad, 15000);
    s.onerror = blad;
    document.head.appendChild(s);
  });
  return _gdriveBibliotekaPromise;
}

/**
 * Zapewnia ważny token dostępu Google OAuth.
 * Jeśli token wygasł (lub wkrótce wygaśnie), w tle bez pytania użytkownika (silent refresh)
 * pobiera nowy token przez Google Identity Services.
 */
async function gdriveZapewnijWaznyToken(wymus = false, interaktywne = false, wymusZgode = false){
  const clientId = gdrivePobierzClientId();
  if(!clientId) return null;

  // Jeśli mamy jeszcze ważny token i nie wymuszono odświeżenia — użyj go
  const obecny = _gdriveToken;
  const exp = _gdriveTokenExp;
  if(obecny && (!exp || Date.now() < exp) && !wymus){
    return obecny;
  }

  // Jeśli token wygasł i to NIE JEST interaktywna akcja użytkownika (np. start, timer, tło):
  // na Safari/iOS (i innych silnikach z blokadą ciasteczek stron trzecich) próba odświeżenia w tle
  // powoduje natychmiastowe otwarcie okna popup i systemowy alert "Ta witryna próbuje otworzyć okno podręczne".
  // W tle nigdy nie wywołujemy requestAccessToken() — odnowienie następuje tylko po kliknięciu użytkownika.
  if(!interaktywne){
    if(!obecny || (exp && Date.now() >= exp)){
      _gdriveStanOpis = "Synchronizacja włączona — kliknij „Uzgodnij z Dyskiem Google”, aby odnowić sesję";
      if(typeof gdriveOdswiezUI === "function") gdriveOdswiezUI();
      if(typeof odswiezWskaznikSync === "function") odswiezWskaznikSync();
      return null;
    }
  }

  // Jeśli synchronizacja nie jest włączona i nie jest to akcja interaktywna, nic nie rób
  if(lsGet(GDRIVE_K_AUTO, "0") !== "1" && !interaktywne){
    return null;
  }
  if(!navigator.onLine && !interaktywne) return null;

  // Jeśli trwa już ciche odświeżanie tokena, podepnij się pod tę samą obietnicę
  if(_gdriveTokenPromise){
    return await _gdriveTokenPromise;
  }

  const zaladowane = await gdriveZapewnijBiblioteke();
  if(!zaladowane){
    if(interaktywne){
      gdrivePokazBladLogowania(_gdriveStanOpis || "Nie udało się załadować logowania Google — spróbuj ponownie.");
    }
    return null;
  }

  _gdriveTokenPromise = new Promise((resolve)=>{
    let skonczone = false;
    const zakoncz = (tok)=>{
      if(skonczone) return;
      skonczone = true;
      _gdriveTokenPromise = null;
      resolve(tok || null);
    };

    /* v851: limit musi dać czas na dokończenie logowania w oknie Google;
       wcześniejsze 14 s kończyło próbę błędem, gdy użytkownik logował się
       wolniej, mimo że okno nadal było otwarte. */
    const timer = setTimeout(()=>{
      if(interaktywne){
        gdrivePokazBladLogowania("Logowanie Google nie odpowiedziało — spróbuj ponownie.");
      } else {
        _gdriveStanOpis = "Logowanie Google nie odpowiedziało. Spróbuj ponownie.";
        if(typeof gdriveOdswiezUI === "function") gdriveOdswiezUI();
      }
      zakoncz(null);
    }, 180000);

    try {
      const client = google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: "https://www.googleapis.com/auth/drive.appdata",
        callback: async (resp) => {
          clearTimeout(timer);
          if(resp && resp.error){
            console.warn("Google Auth refresh error:", resp.error, resp.error_description);
            const komunikaty = {
              popup_failed_to_open: "Przeglądarka zablokowała okno logowania Google. Wyłącz blokadę okien podręcznych dla tej strony w ustawieniach Safari i spróbuj ponownie.",
              popup_closed_by_user: "Zamknięto okno logowania Google przed ukończeniem — kliknij „Połącz” i dokończ logowanie.",
              access_denied: "Nie udzielono dostępu do Dysku Google — bez tej zgody synchronizacja nie zadziała."
            };
            const komunikat = komunikaty[resp.error] || ("Google odrzuciło logowanie: " + (resp.error_description || resp.error));
            if(interaktywne){
              gdrivePokazBladLogowania(komunikat);
            } else {
              _gdriveStanOpis = komunikat;
              if(typeof gdriveOdswiezUI === "function") gdriveOdswiezUI();
            }
            return zakoncz(null);
          }
          if(resp && resp.access_token){
            _gdriveTokenExp = Date.now() + ((Number(resp.expires_in) || 3600) - 120) * 1000;
            _gdriveToken = resp.access_token;
            try{ localStorage.removeItem(GDRIVE_K_TOKEN); localStorage.removeItem(GDRIVE_K_EXP); }catch(_){}
            lsSet(GDRIVE_K_AUTO, "1");

            gdriveOdswiezUI();
            return zakoncz(resp.access_token);
          }
          zakoncz(null);
        },
        error_callback: (err) => {
          clearTimeout(timer);
          console.warn("Google Auth error_callback:", err);
          const typ = err && (err.type || err.error) ? (err.type || err.error) : "nieznany błąd";
          const komunikaty = {
            popup_failed_to_open: "Przeglądarka zablokowała okno logowania Google. Wyłącz blokadę okien podręcznych dla tej strony w ustawieniach Safari i spróbuj ponownie.",
            popup_closed: "Zamknięto okno logowania Google przed ukończeniem — kliknij „Połącz” i dokończ logowanie."
          };
          const komunikat = komunikaty[typ] || ("Google nie otworzyło okna logowania (" + typ + ") — spróbuj ponownie.");
          if(interaktywne){
            gdrivePokazBladLogowania(komunikat);
          } else {
            _gdriveStanOpis = komunikat;
            if(typeof gdriveOdswiezUI === "function") gdriveOdswiezUI();
          }
          zakoncz(null);
        }
      });
      _gdriveTokenClient = client;
      client.requestAccessToken({ prompt: wymusZgode ? 'consent' : '' });
    } catch(err){
      clearTimeout(timer);
      console.warn("Błąd initTokenClient:", err);
      if(interaktywne){
        gdrivePokazBladLogowania("Nie udało się rozpocząć logowania Google — spróbuj ponownie.");
      } else {
        _gdriveStanOpis = "Nie udało się rozpocząć logowania Google.";
        if(typeof gdriveOdswiezUI === "function") gdriveOdswiezUI();
      }
      zakoncz(null);
    }
  });

  return await _gdriveTokenPromise;
}

async function gdriveZaloguj(wymusZgode){
  const clientId = gdrivePobierzClientId();
  if(!clientId){
    gdrivePokazModalClientId();
    return null;
  }
  _gdriveStanOpis = "";
  /* v851: prompt:'' zamiast 'consent' — Google samo pokaże ekran zgody,
     gdy użytkownik jeszcze jej nie udzielił, a przy odnawianiu sesji nie
     wymusza ponownej zgody. 'consent' zostaje tylko na wyraźne żądanie. */
  const token = await gdriveZapewnijWaznyToken(true, true, !!wymusZgode);
  if(token){
    toastOk("Połączono z Dyskiem Google");
    gdriveOdswiezUI();
    if(typeof odswiezCentrumSyncUI === "function") odswiezCentrumSyncUI();
    setTimeout(()=> gdriveSyncTeraz("login"), 400);
  } else if(!_gdriveStanOpis){
    gdrivePokazBladLogowania("Nie udało się połączyć z kontem Google — spróbuj ponownie.");
  } else {
    /* Błąd został już pokazany przez gdrivePokazBladLogowania albo loader;
       upewnij się, że status jest widoczny także w otwartym Centrum. */
    gdriveOdswiezUI();
    const modal = document.getElementById("modalCentrumSync");
    if(modal && modal.classList.contains("show") && typeof odswiezCentrumSyncUI === "function"){
      odswiezCentrumSyncUI();
    }
  }
  return token;
}

function gdriveWyloguj(){
  const token = _gdriveToken;
  if(token && window.google && google.accounts && google.accounts.oauth2 && google.accounts.oauth2.revoke){
    try { google.accounts.oauth2.revoke(token, ()=>{}); } catch(_){}
  }
  _gdriveTokenPromise = null;
  _gdriveToken = ""; _gdriveTokenExp = 0;
  try { localStorage.removeItem(GDRIVE_K_TOKEN); } catch(_){}
  try { localStorage.removeItem(GDRIVE_K_EXP); } catch(_){}
  try { localStorage.removeItem(GDRIVE_K_USER); } catch(_){}
  try { localStorage.removeItem(GDRIVE_K_AUTO); } catch(_){}
  try { localStorage.removeItem(GDRIVE_K_FILE_ID); } catch(_){}
  _gdriveStanOpis = "";
  toast("Rozłączono konto Dysku Google");
  gdriveOdswiezUI();
}

/* Google może pozostawić fetch w stanie oczekiwania, szczególnie po powrocie
   Safari/iPadOS z tła. Każde żądanie dostaje limit czasu i najwyżej dwa ciche
   ponowienia dla chwilowych odpowiedzi 429/5xx. Dzięki temu kolejka nie blokuje
   się bez końca i pozostaje jeden konkretny komunikat diagnostyczny. */
async function gdriveFetch(url, options, etap, customLimitMs){
  const maxProb=3, limitMs=Number(customLimitMs) > 0 ? Number(customLimitMs) : 45000;
  let ostatni=null;
  for(let prob=0; prob<maxProb; prob++){
    const ctrl=typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer=setTimeout(()=>{ if(ctrl) ctrl.abort(); }, limitMs);
    try{
      const op=Object.assign({}, options||{});
      if(ctrl) op.signal=ctrl.signal;
      const res=await fetch(url, op);
      if(res.ok || ![408,429,500,502,503,504].includes(res.status) || prob===maxProb-1) return res;
      try{ if(res.body && res.body.cancel) res.body.cancel(); }catch(_){}
      ostatni=new Error("Google chwilowo niedostępne ("+res.status+")");
    }catch(err){
      if(err && err.name === "AbortError"){
        /* v855: timeout małego żądania (np. wyszukiwania pliku) ponawiamy
           jak błąd sieci — wcześniej abort kończył synchronizację od razu. */
        ostatni=new Error("Przekroczono " + Math.round(limitMs/1000) + " s podczas "+(etap||"operacji")+" Dysku Google. Sprawdź połączenie z internetem i spróbuj ponownie.");
      } else {
        ostatni=err;
      }
      if(prob===maxProb-1) break;
    }finally{ clearTimeout(timer); }
    await new Promise(resolve=>setTimeout(resolve, 700*(prob+1)));
  }
  throw ostatni || new Error("Nie udało się połączyć z Dyskiem Google");
}

// Operacje lokalne wykonywane po udanym uploadzie nie mają własnego sygnału
// przerwania. Limit jest potrzebny, żeby synchronizacja nie wisiała w UI na
// zawsze, gdy IndexedDB nie domknie transakcji po powrocie aplikacji z tła.
async function gdriveCzekajZLimitem(promise, etap, limitMs){
  const limit = Number(limitMs) > 0 ? Number(limitMs) : 30000;
  let timer = null;
  try{
    return await Promise.race([
      Promise.resolve(promise),
      new Promise((_, reject)=>{
        timer = setTimeout(()=>reject(new Error("Przekroczono " + Math.round(limit/1000) + " s podczas " + etap)), limit);
      })
    ]);
  }finally{
    if(timer) clearTimeout(timer);
  }
}

async function gdriveSzukajPliku(token){
  const url = "https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=name%3D%27" +
              encodeURIComponent(GDRIVE_FILE_NAME) + "%27+and+trashed%3Dfalse&fields=files(id%2Cname%2CmodifiedTime%2Csize)&pageSize=1";
  const res = await gdriveFetch(url, { headers: { Authorization: "Bearer " + token } }, "wyszukiwanie pliku", 30000);
  if(!res.ok){
    if(res.status === 401) throw new Error("TOKEN_EXPIRED");
    throw new Error("Błąd wyszukiwania pliku (" + res.status + ")");
  }
  const data = await res.json();
  return (data && data.files && data.files[0]) ? data.files[0] : null;
}

function _gdriveMB(bajty){
  const mb=(Number(bajty)||0)/1048576;
  return (mb>=10 ? Math.round(mb) : mb.toFixed(1).replace(".",",")) + " MB";
}

/* v855: pobieranie strumieniowe. Limit 45 s dotyczy BRAKU aktywności
   (żaden kawałek danych przez 45 s), a nie całego pobierania — duży plik
   synchronizacji na wolnym łączu nie jest już ubijany w połowie, o ile
   dane płyną. Postęp raportujemy w bajtach. */
async function gdrivePobierzTresc(fileId, token, rozmiar, onPostep){
  const res = await gdriveFetch("https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(fileId) + "?alt=media", {
    headers: { Authorization: "Bearer " + token }
  }, "pobieranie danych", 60000);
  if(!res.ok){
    if(res.status === 401) throw new Error("TOKEN_EXPIRED");
    throw new Error("Błąd pobierania pliku (" + res.status + "). Spróbuj ponownie za chwilę.");
  }
  const total = Number(rozmiar) || Number(res.headers && res.headers.get && res.headers.get("Content-Length")) || 0;
  if(!res.body || typeof res.body.getReader !== "function"){
    const tekst = await res.text();
    if(onPostep) onPostep(tekst.length, total || tekst.length);
    return tekst;
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let tekst = "", pobrano = 0, ostatniPostep = 0;
  for(;;){
    let timer = null;
    let wynik;
    try{
      wynik = await Promise.race([
        reader.read(),
        new Promise((_, reject)=>{
          timer = setTimeout(()=>reject(new Error("Pobieranie z Dysku Google zatrzymało się na 45 s (pobrano " + _gdriveMB(pobrano) + (total ? " z " + _gdriveMB(total) : "") + "). Sprawdź połączenie z internetem i spróbuj ponownie.")), 45000);
        })
      ]);
    }catch(err){
      try{ await reader.cancel(); }catch(_){}
      throw err;
    }finally{
      if(timer) clearTimeout(timer);
    }
    if(wynik.done) break;
    pobrano += wynik.value ? wynik.value.byteLength : 0;
    tekst += decoder.decode(wynik.value, { stream:true });
    if(onPostep && Date.now() - ostatniPostep > 250){
      ostatniPostep = Date.now();
      onPostep(pobrano, total);
    }
  }
  tekst += decoder.decode();
  if(onPostep) onPostep(pobrano, total || pobrano);
  return tekst;
}

/* v855: wysyłanie dużego pliku synchronizacji w częściach (resumable
   upload Google Drive). Wcześniej cały JSON (przy 12 tys. notatek wiele MB)
   szedł jednym żądaniem z limitem 45 s — na wolniejszym łączu abort kasował
   całość i synchronizacja kończyła się komunikatem o przekroczeniu 45 s.
   Teraz: sesja resumable, kawałki po 2 MiB, limit 120 s na kawałek,
   po błędzie sieci/5xx pytamy Google o offset i wznawiamy od miejsca,
   w którym serwer potwierdził dane. Format pliku bez zmian. */
const GDRIVE_KAWAŁEK_BAJTOW = 2 * 1024 * 1024;
const GDRIVE_LIMIT_KAWALKA_MS = 120000;

async function _gdriveZapytajOffset(sesjaUrl, total){
  const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = setTimeout(()=>{ if(ctrl) ctrl.abort(); }, 30000);
  try{
    const res = await fetch(sesjaUrl, {
      method: "PUT",
      headers: { "Content-Range": "bytes */" + total },
      signal: ctrl ? ctrl.signal : undefined
    });
    if(res.status === 200 || res.status === 201){
      let dane = {};
      try{ dane = await res.json(); }catch(_){}
      return { gotowe:true, dane };
    }
    if(res.status === 308){
      const range = res.headers && res.headers.get ? res.headers.get("Range") : "";
      const m = range && range.match(/bytes=0-(\d+)/);
      return { gotowe:false, offset: m ? Number(m[1]) + 1 : 0 };
    }
    if(res.status === 404 || res.status === 410) return { sesjaWygasla:true };
    if(res.status === 401) throw new Error("TOKEN_EXPIRED");
    throw new Error("Google chwilowo niedostępne (" + res.status + ")");
  }finally{ clearTimeout(timer); }
}

async function gdriveWyslijResumable(blob, fileId, token, onPostep){
  const total = blob.size;
  for(let probaSesji=0; probaSesji<2; probaSesji++){
    const urlStart = fileId
      ? "https://www.googleapis.com/upload/drive/v3/files/" + encodeURIComponent(fileId) + "?uploadType=resumable&fields=id,name,modifiedTime"
      : "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,modifiedTime";
    const resStart = await gdriveFetch(urlStart, {
      method: fileId ? "PATCH" : "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Length": String(total)
      },
      body: fileId ? "{}" : JSON.stringify({ name: GDRIVE_FILE_NAME, parents: ["appDataFolder"] })
    }, fileId ? "wysyłanie danych" : "tworzenie pliku", 60000);
    if(!resStart.ok){
      if(resStart.status === 401) throw new Error("TOKEN_EXPIRED");
      throw new Error((fileId ? "Błąd zapisu pliku (" : "Błąd tworzenia pliku (") + resStart.status + "). Spróbuj ponownie za chwilę.");
    }
    const sesjaUrl = resStart.headers && resStart.headers.get ? resStart.headers.get("Location") : "";
    if(!sesjaUrl) throw new Error("Google nie otworzyło sesji wysyłania. Spróbuj ponownie za chwilę.");

    let offset = 0, bledy = 0;
    if(onPostep) onPostep(0, total);
    while(offset < total){
      const koniec = Math.min(offset + GDRIVE_KAWAŁEK_BAJTOW, total);
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = setTimeout(()=>{ if(ctrl) ctrl.abort(); }, GDRIVE_LIMIT_KAWALKA_MS);
      try{
        const res = await fetch(sesjaUrl, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json; charset=UTF-8",
            "Content-Range": "bytes " + offset + "-" + (koniec - 1) + "/" + total
          },
          body: blob.slice(offset, koniec),
          signal: ctrl ? ctrl.signal : undefined
        });
        if(res.status === 200 || res.status === 201){
          let dane = {};
          try{ dane = await res.json(); }catch(_){}
          if(onPostep) onPostep(total, total);
          return dane;
        }
        if(res.status === 308){
          const range = res.headers && res.headers.get ? res.headers.get("Range") : "";
          const m = range && range.match(/bytes=0-(\d+)/);
          offset = m ? Number(m[1]) + 1 : koniec;
          bledy = 0;
          if(onPostep) onPostep(offset, total);
          continue;
        }
        if(res.status === 401) throw new Error("TOKEN_EXPIRED");
        if(res.status === 404 || res.status === 410) break; // sesja wygasła — nowa sesja
        if([408,429,500,502,503,504].includes(res.status)){
          throw new Error("Google chwilowo niedostępne (" + res.status + ")");
        }
        throw new Error("Błąd zapisu pliku (" + res.status + "). Spróbuj ponownie za chwilę.");
      }catch(err){
        if(err && (err.message === "TOKEN_EXPIRED" || /^Błąd zapisu/.test(err.message))) throw err;
        bledy++;
        if(bledy > 6){
          throw new Error("Wysyłanie na Dysk Google przerwane po " + _gdriveMB(offset) + " z " + _gdriveMB(total) + ". Sprawdź połączenie z internetem i kliknij synchronizację ponownie.");
        }
        await new Promise(resolve=>setTimeout(resolve, Math.min(1000 * Math.pow(2, bledy - 1), 15000)));
        try{
          const stan = await _gdriveZapytajOffset(sesjaUrl, total);
          if(stan.gotowe){
            if(onPostep) onPostep(total, total);
            return stan.dane;
          }
          if(stan.sesjaWygasla) break;
          offset = stan.offset;
          if(onPostep) onPostep(offset, total);
        }catch(err2){
          if(err2 && err2.message === "TOKEN_EXPIRED") throw err2;
          /* zapytanie o offset też się nie udało — kolejna próba kawałka
             od znanego offsetu; Google odrzuci duplikat zakresem 308 */
        }
      }finally{ clearTimeout(timer); }
    }
    if(offset >= total){
      const stan = await _gdriveZapytajOffset(sesjaUrl, total);
      if(stan.gotowe) return stan.dane;
    }
    /* sesja wygasła — jedna próba z nową sesją */
  }
  throw new Error("Sesja wysyłania na Dysk Google wygasła. Kliknij synchronizację ponownie.");
}

async function gdriveZapiszPlik(trescJson, fileId, token, onPostep){
  const blob = new Blob([trescJson], { type: "application/json; charset=UTF-8" });
  if(blob.size > GDRIVE_KAWAŁEK_BAJTOW){
    return await gdriveWyslijResumable(blob, fileId, token, onPostep);
  }
  if(fileId){
    const res = await gdriveFetch("https://www.googleapis.com/upload/drive/v3/files/" + encodeURIComponent(fileId) + "?uploadType=media&fields=id,name,modifiedTime", {
      method: "PATCH",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json; charset=UTF-8"
      },
      body: blob
    }, "wysyłanie danych", 90000);
    if(!res.ok){
      if(res.status === 401) throw new Error("TOKEN_EXPIRED");
      throw new Error("Błąd zapisu pliku (" + res.status + "). Spróbuj ponownie za chwilę.");
    }
    if(onPostep) onPostep(blob.size, blob.size);
    return await res.json();
  } else {
    const boundary = "JWSTUDY_GDRIVE_" + Date.now();
    const meta = JSON.stringify({
      name: GDRIVE_FILE_NAME,
      parents: ["appDataFolder"]
    });
    const multipartBody =
      "--" + boundary + "\r\n" +
      "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
      meta + "\r\n" +
      "--" + boundary + "\r\n" +
      "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
      trescJson + "\r\n" +
      "--" + boundary + "--";

    const res = await gdriveFetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,modifiedTime", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "multipart/related; boundary=" + boundary
      },
      body: multipartBody
    }, "tworzenie pliku", 90000);
    if(!res.ok){
      if(res.status === 401) throw new Error("TOKEN_EXPIRED");
      throw new Error("Błąd tworzenia pliku (" + res.status + "). Spróbuj ponownie za chwilę.");
    }
    if(onPostep) onPostep(blob.size, blob.size);
    return await res.json();
  }
}

let _gdrivePostepPct = 0;
function _gdriveUstawPostep(pct, opis){
  _gdrivePostepPct = pct;
  _gdriveStanOpis = opis;
  if(typeof gdriveOdswiezUI === "function") gdriveOdswiezUI();
  if(typeof odswiezCentrumSyncUI === "function") odswiezCentrumSyncUI();
  if(typeof odswiezWskaznikSync === "function") odswiezWskaznikSync();
}

async function gdriveSyncTeraz(powod){
  if(_gdriveSyncPracuje) return null;
  if(lsGet(GDRIVE_K_AUTO, "0") !== "1") return null;
  if(!navigator.onLine && powod !== "ręcznie") return null;

  _gdriveSyncPracuje = true;
  _gdriveUstawPostep(12, "Łączenie z kontem Google…");

  try {
    // Ciche odświeżenie tokena, jeśli wygasł
    let token = await gdriveZapewnijWaznyToken(false, powod === "ręcznie");
    if(!token){
      _gdriveSyncPracuje = false;
      if(powod === "ręcznie"){
        /* v851: próba logowania już się odbyła powyżej (interaktywna),
           a ewentualny błąd został pokazany — nie otwieraj okna drugi raz. */
        if(typeof odswiezCentrumSyncUI === "function") odswiezCentrumSyncUI();
      } else if(powod === "zmiany"){
        const teraz = Date.now();
        if(!window._gdriveLastExpiredToast || (teraz - window._gdriveLastExpiredToast) > 60000){
          window._gdriveLastExpiredToast = teraz;
          toastErr("Sesja Google do odnowienia — otwórz Synchronizację i kliknij „Uzgodnij z Dyskiem Google”, aby wysłać zmiany");
        }
      }
      return null;
    }

    _gdriveUstawPostep(30, "Sprawdzanie pliku na Dysku Google…");
    let zdalny = null;
    try {
      zdalny = await gdriveSzukajPliku(token);
    } catch(err){
      if(err && err.message === "TOKEN_EXPIRED"){
        token = await gdriveZapewnijWaznyToken(true, powod === "ręcznie");
        if(token){
          zdalny = await gdriveSzukajPliku(token);
        } else {
          /* v851: błąd odnowienia sesji został już pokazany powyżej. */
          return null;
        }
      } else {
        throw err;
      }
    }

    let wynik = null;
    let pobranoZdalne = false;
    if(zdalny && zdalny.id){
      lsSet(GDRIVE_K_FILE_ID, zdalny.id);
      const remoteMs = Date.parse(zdalny.modifiedTime) || 0;
      const znanyMs = Number(lsGet(GDRIVE_K_REMOTE_MS, "0"));

      if(remoteMs > znanyMs || powod === "ręcznie" || powod === "login"){
        _gdriveUstawPostep(55, "Pobieranie i scalanie zmian z chmury…");
        let tekst = null;
        const postepPobierania = (pobrano, calosc)=>{
          const udzial = calosc > 0 ? Math.min(1, pobrano / calosc) : 0;
          _gdriveUstawPostep(Math.round(55 + 15 * udzial),
            "Pobieranie zmian z chmury… " + _gdriveMB(pobrano) + (calosc ? " z " + _gdriveMB(calosc) : ""));
        };
        try {
          tekst = await gdrivePobierzTresc(zdalny.id, token, zdalny.size, postepPobierania);
        } catch(err){
          if(err && err.message === "TOKEN_EXPIRED"){
            token = await gdriveZapewnijWaznyToken(true, powod === "ręcznie");
            if(token){
              tekst = await gdrivePobierzTresc(zdalny.id, token, zdalny.size, postepPobierania);
            } else {
              throw err;
            }
          } else {
            throw err;
          }
        }
        if(tekst){
          let dane;
          try { dane = JSON.parse(tekst); } catch(e){ throw new Error("Plik w chmurze jest uszkodzony (błąd formatu JSON)"); }

          // Jeśli plik w chmurze pochodzi z tej samej instancji (zapisaliśmy go przed chwilą) — nie importujemy ponownie
          if(dane && dane.clientId && typeof syncClientId === "function" && dane.clientId === syncClientId()){
            lsSet(GDRIVE_K_REMOTE_MS, String(remoteMs));
            pobranoZdalne = true;
          } else {
            // W tle ZAWSZE bezPytania=true (nigdy nie przerywamy pisania/czytania wyskakującym oknem!)
            // Okno sporów otwiera się WYŁĄCZNIE, gdy użytkownik ręcznie kliknie "Synchronizuj".
            wynik = await syncScalDane(dane, powod !== "ręcznie");
            lsSet(GDRIVE_K_REMOTE_MS, String(remoteMs));
            pobranoZdalne = true;
            if(wynik && wynik.odlozone){
              gdriveUstawKonflikt(zdalny.id, remoteMs, wynik.konflikty);
              _gdriveStanOpis = "Wykryto rozbieżności notatek (" + wynik.konflikty + ") — kliknij Synchronizuj, aby przejrzeć.";
              if(typeof odswiezCentrumSyncUI === "function") odswiezCentrumSyncUI();
              if(typeof odswiezWskaznikSync === "function") odswiezWskaznikSync();
              return wynik;
            }
          }
        }
      }
    }

    const dirty = +(lsGet(KP + "Dirty", 0) || 0);
    // Kluczowe zabezpieczenie przed zapętleniem (ping-pong) między otwartym komputerem i iPadem:
    // Plik wysyłamy do chmury TYLKO wtedy, gdy:
    // 1. W chmurze nie ma jeszcze pliku (!zdalny)
    // 2. Ręczne wywołanie ("ręcznie" / "login")
    // 3. Zmiany lokalne wywołane edycją na tym urządzeniu (powod === "zmiany")
    // 4. Mamy RZECZYWISTE lokalne niezapisane edycje (dirty > 0)
    // W tle przy zwykłym odpytaniu ("odpytanie" / "powrót") GDY DIRTY === 0 NIGDY nie wysyłamy niczego do chmury!
    const trzebaWyslac = !zdalny 
      || powod === "ręcznie" 
      || powod === "login" 
      || powod === "zmiany" 
      || (dirty > 0 && (powod === "start" || (wynik && wynik.st && wynik.st.doPliku > 0)));

    if(trzebaWyslac){
      _gdriveUstawPostep(72, "Przygotowywanie zmian do wysłania…");
      const exportData = await syncEksport();
      _gdriveUstawPostep(80, "Wysyłanie zmian na Dysk Google…");
      const fileId = zdalny ? zdalny.id : (lsGet(GDRIVE_K_FILE_ID, "") || null);
      let saved = null;
      const postepWysylania = (wyslano, calosc)=>{
        const udzial = calosc > 0 ? Math.min(1, wyslano / calosc) : 0;
        _gdriveUstawPostep(Math.round(80 + 13 * udzial),
          "Wysyłanie zmian na Dysk Google… " + _gdriveMB(wyslano) + " z " + _gdriveMB(calosc) + " (" + Math.round(udzial * 100) + "%)");
      };
      try {
        saved = await gdriveZapiszPlik(JSON.stringify(exportData), fileId, token, postepWysylania);
      } catch(err){
        if(err && err.message === "TOKEN_EXPIRED"){
          token = await gdriveZapewnijWaznyToken(true, powod === "ręcznie");
          if(token){
            saved = await gdriveZapiszPlik(JSON.stringify(exportData), fileId, token, postepWysylania);
          } else {
            throw err;
          }
        } else {
          throw err;
        }
      }
      if(saved && saved.id){
        lsSet(GDRIVE_K_FILE_ID, saved.id);
        const remoteTime = saved.modifiedTime ? Date.parse(saved.modifiedTime) : Date.now();
        lsSet(GDRIVE_K_REMOTE_MS, String(remoteTime));
      }
      _gdriveUstawPostep(94, "Zapisywanie potwierdzenia synchronizacji…");
      await gdriveCzekajZLimitem(syncPodstawaPoZapisie(), "zapisywaniem potwierdzenia synchronizacji", 15000);
      if(typeof clearDirty === "function") clearDirty();
      lsSet(GDRIVE_K_PENDING, "0");
      gdriveWyczyscKonflikt();
    }

    const terazIso = new Date().toISOString();
    lsSet(GDRIVE_K_LAST_SYNC, terazIso);
    if(!wynik || !wynik.odlozone){
      gdriveWyczyscKonflikt();
      if(+(lsGet(KP + "Dirty", 0) || 0) === 0) lsSet(GDRIVE_K_PENDING, "0");
    }
    _gdrivePostepPct = 100;
    _gdriveStanOpis = "Zsynchronizowano pomyślnie ✓";
    if(powod === "ręcznie") {
      toastOk("Zsynchronizowano z Dyskiem Google");
    } else if(pobranoZdalne && wynik && wynik.st && (wynik.st.notatekZmienionych || wynik.st.notatekNowych || wynik.st.innych || wynik.st.etykietZmienionych || wynik.st.etykietNowych || wynik.st.centrumZmian)){
      toastOk("Pobrano aktualizacje z Dysku Google ✓");
    }
    return wynik;
  } catch(err){
    console.warn("Błąd gdriveSyncTeraz (" + powod + "):", err);
    let komunikat = err && err.message ? err.message : String(err);
    if(/Failed to fetch|NetworkError|Load failed/i.test(komunikat)){
      komunikat = "Brak połączenia z Dyskiem Google. Sprawdź internet i kliknij „Uzgodnij z Dyskiem Google”, aby spróbować ponownie.";
    } else if(!/spróbuj ponownie|kliknij/i.test(komunikat)){
      komunikat += " Kliknij „Uzgodnij z Dyskiem Google”, aby spróbować ponownie.";
    }
    _gdriveStanOpis = "Ostatnia próba nie wyszła: " + komunikat;
    if(powod === "ręcznie") toastErr("Błąd synchronizacji: " + komunikat);
    return null;
  } finally {
    _gdriveSyncPracuje = false;
    _gdrivePostepPct = 0;
    gdriveOdswiezUI();
    if(typeof odswiezWskaznikSync === "function") odswiezWskaznikSync();
    if(typeof odswiezCentrumSyncUI === "function") odswiezCentrumSyncUI();
  }
}

function gdriveSyncPoZmianie(){
  if(lsGet(GDRIVE_K_AUTO, "0") !== "1") return;
  lsSet(GDRIVE_K_PENDING, "1");
  if(_gdriveSyncPracuje) return;
  if(_gdriveZwloka) clearTimeout(_gdriveZwloka);
  _gdriveZwloka = setTimeout(()=>{
    _gdriveZwloka = null;
    gdriveSyncTeraz("zmiany");
  }, 1800);
}

function gdriveFlushZmian(){
  if(+(lsGet(KP + "Dirty", 0) || 0) > 0) lsSet(GDRIVE_K_PENDING, "1");
  if(_gdriveZwloka){
    clearTimeout(_gdriveZwloka);
    _gdriveZwloka = null;
    gdriveSyncTeraz("zmiany");
  }
}
window.addEventListener("pagehide", gdriveFlushZmian);
document.addEventListener("visibilitychange", ()=>{
  if(document.visibilityState === "hidden") gdriveFlushZmian();
  else if(document.visibilityState === "visible") gdriveSprawdzPowrot();
});

function gdriveMaOczekujaceZmiany(){
  return lsGet(GDRIVE_K_PENDING, "0") === "1" || +(lsGet(KP + "Dirty", 0) || 0) > 0;
}

function gdriveSyncStart(){
  if(lsGet(GDRIVE_K_AUTO, "0") === "1" && gdriveMaOczekujaceZmiany()){
    setTimeout(()=> gdriveSyncTeraz("zmiany"), 600);
  }
}

function gdriveSprawdzPowrot(){
  if(lsGet(GDRIVE_K_AUTO, "0") === "1" && navigator.onLine && gdriveMaOczekujaceZmiany()){
    setTimeout(()=> gdriveSyncTeraz("zmiany"), 300);
  }
}

/* Powrót sieci nie zawsze wywołuje visibilitychange (częste na iOS przy
   krótkiej utracie LTE/Wi‑Fi). Ponawiamy tylko, gdy aplikacja ma połączone
   konto i nie trwa już inna synchronizacja. */
window.addEventListener("online", ()=>{
  if(lsGet(GDRIVE_K_AUTO, "0") !== "1") return;
  setTimeout(()=>{
    if(!document.hidden && navigator.onLine) gdriveSprawdzPowrot();
  }, 250);
}, {passive:true});

setInterval(()=>{
  if(lsGet(GDRIVE_K_AUTO, "0") === "1" && !document.hidden && navigator.onLine && !syncKtosPisze() && gdriveMaOczekujaceZmiany()){
    gdriveSyncTeraz("zmiany");
  }
}, 90000);

// Uruchomienie automatycznej synchronizacji po załadowaniu modułów (v658)
setTimeout(() => {
  try {
    if (typeof syncStart === "function") syncStart();
    else if (typeof gdriveSyncStart === "function") gdriveSyncStart();
  } catch(e) {
    console.warn("Błąd auto-sync start:", e);
  }
}, 800);

function gdrivePokazModalClientId(){
  const aktualny = gdrivePobierzClientId();
  const html = `
    <div style="font-size:13px;line-height:1.5;display:flex;flex-direction:column;gap:12px;">
      <div>Aby aplikacja mogła łączyć się bezpośrednio z Twoim Dyskiem Google (bez żadnych zewnętrznych serwerów), podaj swój darmowy <b>Google Client ID</b>.</div>
      <div style="background:var(--sel);padding:10px 12px;border-radius:8px;font-size:12px;">
        <b>Jak uzyskać Client ID w 3 minuty:</b>
        <ol style="margin:6px 0 0 18px;padding:0;line-height:1.6;">
          <li>Wejdź na <a href="https://console.cloud.google.com/" target="_blank" style="color:var(--accent);font-weight:600;">console.cloud.google.com</a></li>
          <li>Utwórz projekt (np. <i>JW Study</i>) i włącz w nim <b>Google Drive API</b>.</li>
          <li>W <i>Dane logowania → Utwórz dane logowania</i> wybierz <b>Identyfikator klienta OAuth</b> (Aplikacja internetowa).</li>
          <li>W polu <i>Autoryzowane źródła JavaScript</i> wpisz:<br><code style="background:var(--panel);padding:1px 5px;border-radius:4px;user-select:all;">${window.location.origin}</code></li>
          <li>Skopiuj wygenerowany Identyfikator klienta i wklej poniżej.</li>
        </ol>
      </div>
      <div>
        <label style="font-weight:600;display:block;margin-bottom:4px;">Google Client ID:</label>
        <input type="text" id="gdriveModalInpClientId" class="cenQuickNameInp" value="${esc(aktualny)}" placeholder="np. 123456789-xxx.apps.googleusercontent.com" style="width:100%;box-sizing:border-box;height:38px;">
      </div>
    </div>
  `;
  showInfo("Konfiguracja Dysku Google", html).then(()=>{
    const inp = document.getElementById("gdriveModalInpClientId");
    if(inp && inp.value.trim()){
      gdriveUstawClientId(inp.value.trim());
      gdriveOdswiezUI();
      toastOk("Zapisano Client ID");
    }
  });
}

function gdriveOdswiezUI(){
  const kontener = document.getElementById("stGDriveContent");
  if(!kontener) return;
  const clientId = gdrivePobierzClientId();
  const zalogowany = gdriveCzyZalogowany();
  const user = gdrivePobierzUzytkownika();
  const lastSyncIso = lsGet(GDRIVE_K_LAST_SYNC, "");
  let lastSyncTxt = "jeszcze nie";
  if(lastSyncIso){
    try {
      const d = new Date(lastSyncIso);
      lastSyncTxt = isNaN(d) ? lastSyncIso : dataPolska(lastSyncIso);
    } catch(_){ lastSyncTxt = lastSyncIso; }
  }

  if(zalogowany){
    let avatarHtml = `<div class="gdrive-avatar" style="background:rgba(52,168,83,0.14);color:#34a853;display:flex;align-items:center;justify-content:center;">
      <svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="width:20px;height:20px"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>
    </div>`;
    if(user && user.picture){
      avatarHtml = `<div class="gdrive-avatar" style="background-image:url('${esc(user.picture)}');"></div>`;
    }
    const tokenWazny = !!gdrivePobierzToken();
    const oczekujeKonflikt = !!gdrivePobierzKonflikt();
    const dotClass = _gdriveSyncPracuje ? "syncing" : (tokenWazny ? "online" : "idle");
    const statusTxt = _gdriveSyncPracuje ? "Trwa synchronizacja…" : (oczekujeKonflikt ? "Czeka decyzja o rozbieżnościach" : (tokenWazny ? "Połączono z Dyskiem Google" : "Synchronizacja włączona — kliknij „Uzgodnij z Dyskiem Google”, aby odnowić sesję"));
    const tytulKarty = user && (user.name || user.email) ? (user.name || user.email) : statusTxt;

    kontener.innerHTML = `
      <div class="gdrive-card connected">
        <div class="gdrive-user-row">
          ${avatarHtml}
          <div style="flex:1;min-width:0;">
            <div style="font-size:13.5px;font-weight:600;color:var(--text);display:flex;align-items:center;">
              <span class="gdrive-dot ${dotClass}"></span>
              ${esc(tytulKarty)}
            </div>
            <div style="font-size:11.5px;color:var(--muted);margin-top:2px;">
              Ostatnia synchronizacja: <b>${lastSyncTxt}</b>
              ${_gdriveStanOpis ? ` · <span style="color:var(--text);">${esc(_gdriveStanOpis)}</span>` : ""}
            </div>
          </div>
        </div>
        ${_gdriveSyncPracuje ? `
        <div style="margin:6px 0 4px;">
          <div class="sync-progress-row" style="font-size:11.5px;margin-bottom:4px;">
            <span class="sync-progress-opis">${esc(_gdriveStanOpis || "Trwa synchronizacja…")}</span>
            <span class="sync-progress-pct">${Math.max(10, _gdrivePostepPct || 15)}%</span>
          </div>
          <div style="height:6px;border-radius:999px;background:color-mix(in srgb,var(--border) 65%,transparent);overflow:hidden;">
            <div style="height:100%;width:${Math.max(10, _gdrivePostepPct || 15)}%;background:linear-gradient(90deg,var(--accent),#10b981);border-radius:999px;transition:width .28s ease;"></div>
          </div>
        </div>` : ""}
        <div class="st-row" style="margin-top:4px;">
          <button type="button" class="btn primary" id="btnGDriveSyncNow" ${_gdriveSyncPracuje ? "disabled" : ""}>
            ${_gdriveSyncPracuje ? "⏳ " + esc(_gdriveStanOpis || "Synchronizuję…") : (oczekujeKonflikt ? "Rozwiąż rozbieżności" : "Uzgodnij z Dyskiem Google")}
          </button>
          <button type="button" class="btn" id="btnGDriveLogout">Rozłącz konto</button>
        </div>
        <div class="st-hint">Notatki, etykiety i zakładki synchronizują się prywatnie przez ukryty folder aplikacji na Twoim Dysku Google (bez dostępu do profilu, e-maila ani prywatnych plików). Token dostępu jest trzymany tylko w pamięci aplikacji — po jej ponownym otwarciu odnowisz sesję jednym kliknięciem „Uzgodnij z Dyskiem Google”.</div>
      </div>
    `;
    const btnSync = kontener.querySelector("#btnGDriveSyncNow");
    if(btnSync) btnSync.onclick = ()=> gdriveSyncTeraz("ręcznie");
    const btnLogout = kontener.querySelector("#btnGDriveLogout");
    if(btnLogout) btnLogout.onclick = ()=> gdriveWyloguj();
  } else if(clientId){
    kontener.innerHTML = `
      <div class="gdrive-card">
        <div class="st-hint">Połącz aplikację ze swoim kontem Google, aby notatki synchronizowały się automatycznie w tle. <b>Aplikacja prosi tylko o dostęp do własnego ukrytego folderu (nie ma dostępu do Twojego e-maila, nazwiska ani prywatnych plików).</b></div>
        ${_gdriveStanOpis ? `<div class="st-hint" role="alert" style="color:#dc2626;font-weight:600">${esc(_gdriveStanOpis)}</div>` : ""}
        <div class="st-row" style="align-items:center;gap:10px;">
          <button type="button" class="btn primary" id="btnGDriveLogin" style="display:inline-flex;align-items:center;gap:8px;padding:9px 16px;">
            <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/></svg>
            Połącz z Dyskiem Google
          </button>
          <button type="button" class="btn" id="btnGDriveChangeId" style="font-size:12px;opacity:0.85;">Zmień Client ID</button>
        </div>
      </div>
    `;
    const btnLogin = kontener.querySelector("#btnGDriveLogin");
    if(btnLogin) btnLogin.onclick = ()=> gdriveZaloguj();
    const btnChg = kontener.querySelector("#btnGDriveChangeId");
    if(btnChg) btnChg.onclick = ()=> gdrivePokazModalClientId();
  } else {
    kontener.innerHTML = `
      <div class="gdrive-card">
        <div class="st-hint">Wklej swój bezpłatny <b>Google Client ID</b>, aby włączyć bezpośrednią synchronizację z Dyskiem Google:</div>
        <div class="st-row" style="gap:8px;align-items:center;">
          <input type="text" id="stGDriveInpId" class="cenQuickNameInp" placeholder="np. 123456789-xxx.apps.googleusercontent.com" style="flex:1;max-width:320px;height:38px;">
          <button type="button" class="btn primary" id="stGDriveSaveIdBtn" style="height:38px;">Zapisz i połącz</button>
        </div>
        <div style="margin-top:4px;">
          <button type="button" class="btn" id="btnGDriveHowTo" style="font-size:12px;">ℹ️ Jak uzyskać bezpłatny Client ID w 3 minuty?</button>
        </div>
      </div>
    `;
    const btnSave = kontener.querySelector("#stGDriveSaveIdBtn");
    if(btnSave) btnSave.onclick = ()=>{
      const inp = kontener.querySelector("#stGDriveInpId");
      if(inp && inp.value.trim()){
        gdriveUstawClientId(inp.value.trim());
        gdriveOdswiezUI();
        gdriveZaloguj();
      } else {
        toast("Wpisz Client ID");
      }
    };
    const btnHow = kontener.querySelector("#btnGDriveHowTo");
    if(btnHow) btnHow.onclick = ()=> gdrivePokazModalClientId();
  }
}
window.gdriveOdswiezUI = gdriveOdswiezUI;
window.gdriveSyncTeraz = gdriveSyncTeraz;
window.gdriveZaloguj = gdriveZaloguj;
window.gdriveWyloguj = gdriveWyloguj;
window.gdriveZapewnijWaznyToken = gdriveZapewnijWaznyToken;
window.gdriveCzyZalogowany = gdriveCzyZalogowany;

/* ══════════════ CENTRUM SYNCHRONIZACJI I WSKAŹNIK STATUSU (v657) ══════════════ */
function odswiezWskaznikSync(){
  const dot = document.getElementById("sidebarSyncDot");
  const hDot = document.getElementById("headerSyncDot");
  const dots = [dot, hDot].filter(Boolean);
  if(!dots.length) return;
  const isGdrive = (typeof gdriveCzyZalogowany === "function") && gdriveCzyZalogowany();
  const dirty = +(lsGet(KP + "Dirty", 0) || 0);
  const isWorking = (typeof _gdriveSyncPracuje !== "undefined") && _gdriveSyncPracuje;

  let opis = "";
  let klasa = "";
  let anim = false;

  if(isWorking){
    klasa = "sync-yellow";
    anim = true;
    opis = "Trwa synchronizacja…";
  } else if(isGdrive){
    const tokenWazny = (typeof gdrivePobierzToken === "function") ? !!gdrivePobierzToken() : true;
    if(!tokenWazny){
      klasa = "sync-red";
      opis = dirty > 0
        ? "Sesja Google do odnowienia (" + dirty + " zmian oczekuje) — kliknij, aby odnowić"
        : "Sesja Google do odnowienia — kliknij, aby odświeżyć synchronizację";
    } else if(dirty > 0){
      klasa = "sync-yellow";
      opis = "Dysk Google: " + dirty + " zmian oczekuje na zapis";
    } else {
      klasa = "sync-green";
      opis = "Dysk Google: wszystko zsynchronizowane ✓";
    }
  } else if(window._syncFileHandle){
    if(dirty > 0){
      klasa = "sync-yellow";
      opis = "Plik powiązany: " + dirty + " zmian oczekuje";
    } else {
      klasa = "sync-green";
      opis = "Plik powiązany: zsynchronizowany ✓";
    }
  } else {
    if(dirty > 50){
      klasa = "sync-red";
      opis = "Brak chmury — zrób kopię zapasową!";
    } else {
      klasa = "sync-yellow";
      opis = "Lokalna pamięć podręczna — połącz Dysk Google lub utwórz kopię";
    }
  }

  dots.forEach(d => {
    d.classList.remove("sync-green", "sync-yellow", "sync-red", "sync-active");
    if(klasa) d.classList.add(klasa);
    if(anim) d.classList.add("sync-active");
    d.title = opis;
  });

  const syncBtn = document.getElementById("navItemSync");
  if(syncBtn){
    syncBtn.title = "Centrum synchronizacji: " + opis;
  }
}
window.odswiezWskaznikSync = odswiezWskaznikSync;

function otworzCentrumSynchronizacji(){
  odswiezCentrumSyncUI();
  if(typeof openModal === "function") openModal("modalCentrumSync");
  /* v851: otwarcie Centrum to wyraźna intencja synchronizacji — wczytaj
     bibliotekę logowania Google wyprzedzająco, żeby kliknięcie „Połącz”
     otwierało okno logowania w ramach gestu (Safari/iPadOS). */
  if(typeof gdriveWczytajBibliotekeWyprzedzajaco === "function") gdriveWczytajBibliotekeWyprzedzajaco();
}
window.otworzCentrumSynchronizacji = otworzCentrumSynchronizacji;

function odswiezCentrumSyncUI(){
  const body = $("syncModalBody");
  if(!body) return;

  const zalogowany = (typeof gdriveCzyZalogowany === "function") && gdriveCzyZalogowany();
  const user = (typeof gdrivePobierzUzytkownika === "function") ? gdrivePobierzUzytkownika() : null;
  const lastSyncIso = lsGet(GDRIVE_K_LAST_SYNC, "");
  let lastSyncTxt = "jeszcze nie";
  if(lastSyncIso){
    try {
      lastSyncTxt = (typeof dataPolska === "function") ? dataPolska(lastSyncIso) : lastSyncIso;
    } catch(_){ lastSyncTxt = lastSyncIso; }
  }

  const dirty = +(lsGet(KP + "Dirty", 0) || 0);
  const lb = lsGet(KP + "LastBk", null);
  const nCnt = Array.isArray(notes) ? notes.filter(n=>!n.del).length : 0;
  const tCnt = Array.isArray(tags) ? tags.length : 0;

  let gdriveHtml = "";
  if(zalogowany){
    const userTxt = user && (user.name || user.email) ? (user.name || user.email) : "Połączono";
    const isWorking = (typeof _gdriveSyncPracuje !== "undefined") && _gdriveSyncPracuje;
    const tokenWazny = (typeof gdrivePobierzToken === "function") ? !!gdrivePobierzToken() : true;
    const oczekujeKonflikt = (typeof gdrivePobierzKonflikt === "function") && !!gdrivePobierzKonflikt();
    const statusKolor = isWorking ? "#3b82f6" : (tokenWazny ? "#10b981" : "#ef4444");
    const statusTyt = isWorking
      ? "Dysk Google: Trwa synchronizacja…"
      : (oczekujeKonflikt ? "Dysk Google: oczekuje decyzja o rozbieżnościach" : (tokenWazny ? "Dysk Google: Aktywny i połączony" : "Dysk Google: Sesja wygasła — kliknij Synchronizuj"));
    const pct = (typeof _gdrivePostepPct !== "undefined" && _gdrivePostepPct) ? Math.max(10, _gdrivePostepPct) : 15;
    const opisKroku = (typeof _gdriveStanOpis !== "undefined" && _gdriveStanOpis) ? _gdriveStanOpis : "Trwa synchronizacja…";
    gdriveHtml = `
      <div class="sync-card-block" style="border-left: 3px solid ${statusKolor};">
        <div class="sync-card-tit">
          <span style="color:${statusKolor};font-size:15px;">●</span> ${statusTyt}
        </div>
        <div class="sync-card-sub">
          Konto: <b>${esc(userTxt)}</b><br>
          Ostatnia synchronizacja: <b>${lastSyncTxt}</b>
          ${dirty > 0 ? `<br><span style="color:var(--kat-bursztyn);font-weight:600;">Oczekujące zmiany do wysłania: ${dirty}</span>` : `<br><span style="color:var(--kat-zielony);">Wszystkie notatki są aktualne w chmurze ✓</span>`}
        </div>
        ${isWorking ? `
        <div style="margin:10px 0 4px;">
          <div class="sync-progress-row" style="font-size:12px;margin-bottom:5px;">
            <span class="sync-progress-opis">${esc(opisKroku)}</span>
            <span class="sync-progress-pct">${pct}%</span>
          </div>
          <div style="height:7px;border-radius:999px;background:color-mix(in srgb,var(--border) 65%,transparent);overflow:hidden;">
            <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,var(--accent),#10b981);border-radius:999px;transition:width .28s ease;"></div>
          </div>
        </div>` : ""}
        <div class="sync-card-actions">
          <button type="button" class="btn primary" id="cenSyncGdriveNow" ${isWorking ? "disabled" : ""}>
            <svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;margin-right:4px;"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
            ${isWorking ? "⏳ " + esc(opisKroku) : (oczekujeKonflikt ? "Rozwiąż rozbieżności" : "Synchronizuj z Google teraz")}
          </button>
          ${isWorking ? `<button type="button" class="btn" id="cenSyncRunInBg">⬇️ Działaj w tle</button>` : `<button type="button" class="btn" id="cenSyncGdriveLogout">Rozłącz konto</button>`}
        </div>
      </div>
    `;
  } else {
    gdriveHtml = `
      <div class="sync-card-block">
        <div class="sync-card-tit">
          <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/></svg>
          Automatyczna chmura w tle (Dysk Google)
        </div>
        <div class="sync-card-sub">
          Automatycznie synchronizuje notatki między iPadem, iPhonem i komputerem. Aplikacja korzysta z prywatnego folderu aplikacji na Twoim Dysku Google.
        </div>
        ${_gdriveStanOpis ? `<div class="sync-card-sub" role="alert" style="color:#dc2626;font-weight:600">${esc(_gdriveStanOpis)}</div>` : ""}
        <div class="sync-card-actions">
          <button type="button" class="btn primary" id="cenSyncGdriveLogin">🔑 Połącz z Dyskiem Google</button>
        </div>
      </div>
    `;
  }

  body.innerHTML = `
    ${gdriveHtml}

    <div class="sync-card-block">
      <div class="sync-card-tit">
        <svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        Synchronizacja z plikiem (iCloud Drive / OneDrive)
      </div>
      <div class="sync-card-sub">
        Uzgadnianie za pomocą wspólnego pliku <code>notatki.json</code> w folderze iCloud Drive lub OneDrive.
      </div>
      <div class="sync-card-actions">
        <button type="button" class="btn" id="cenSyncFileLoad">📥 Wczytaj zmiany z pliku</button>
        <button type="button" class="btn" id="cenSyncFileSave">📤 Wyślij zmiany do pliku</button>
      </div>
    </div>

    <div class="sync-card-block">
      <div class="sync-card-tit">
        <svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
        Trwała kopia zapasowa (Offline)
      </div>
      <div class="sync-card-sub">
        W bazie znajduje się <b>${nCnt}</b> notatek i <b>${tCnt}</b> etykiet.<br>
        Ostatnia utworzona kopia: <b>${lb || "brak"}</b>.
      </div>
      <div class="sync-card-actions">
        <button type="button" class="btn" id="cenSyncMakeBk">💾 Pobierz kopię (.json)</button>
        <button type="button" class="btn" id="cenSyncRestoreBk">Restauruj lub scal kopię…</button>
      </div>
    </div>

    <div class="sync-modal-foot">
      <button type="button" class="btn" id="cenSyncGoBezp">🛡️ Zaawansowane centrum bezpieczeństwa</button>
      <button type="button" class="btn" data-zamknij="modalCentrumSync">Gotowe</button>
    </div>
  `;

  const btnSyncNow = body.querySelector("#cenSyncGdriveNow");
  if(btnSyncNow) btnSyncNow.onclick = () => {
    if(typeof gdriveSyncTeraz === "function") gdriveSyncTeraz("ręcznie");
  };

  const btnRunInBg = body.querySelector("#cenSyncRunInBg");
  if(btnRunInBg) btnRunInBg.onclick = () => {
    closeModal("modalCentrumSync");
    if(typeof toast === "function") toast("Synchronizacja działa dalej w tle…");
  };

  const btnLogout = body.querySelector("#cenSyncGdriveLogout");
  if(btnLogout) btnLogout.onclick = () => {
    if(typeof gdriveWyloguj === "function") gdriveWyloguj();
    odswiezCentrumSyncUI();
    odswiezWskaznikSync();
  };

  const btnLogin = body.querySelector("#cenSyncGdriveLogin");
  if(btnLogin) btnLogin.onclick = async () => {
    /* v851: nie zamykaj Centrum przed logowaniem — status i ewentualny
       błąd mają być widoczne, a po sukcesie widać połączone konto. */
    btnLogin.disabled = true;
    btnLogin.textContent = "Łączenie z Google…";
    if(typeof gdriveZaloguj === "function") await gdriveZaloguj();
    odswiezCentrumSyncUI();
    odswiezWskaznikSync();
  };

  const btnFileLoad = body.querySelector("#cenSyncFileLoad");
  if(btnFileLoad) btnFileLoad.onclick = () => {
    closeModal("modalCentrumSync");
    if(typeof syncWczytajZPliku === "function") syncWczytajZPliku();
    else if(typeof syncUzgodnijTeraz === "function") syncUzgodnijTeraz();
  };

  const btnFileSave = body.querySelector("#cenSyncFileSave");
  if(btnFileSave) btnFileSave.onclick = () => {
    closeModal("modalCentrumSync");
    if(typeof syncZapiszDoPliku === "function") syncZapiszDoPliku();
    else if(typeof syncUzgodnijTeraz === "function") syncUzgodnijTeraz();
  };

  const btnMakeBk = body.querySelector("#cenSyncMakeBk");
  if(btnMakeBk) btnMakeBk.onclick = async () => {
    if(typeof exportJson === "function") await exportJson();
    odswiezCentrumSyncUI();
    odswiezWskaznikSync();
  };

  const btnRestoreBk = body.querySelector("#cenSyncRestoreBk");
  if(btnRestoreBk) btnRestoreBk.onclick = () => {
    closeModal("modalCentrumSync");
    if(typeof otworzImportWybierz === "function") otworzImportWybierz();
    else {
      const inp = $("bezpBackupInput");
      if(inp) inp.click();
    }
  };

  const btnGoBezp = body.querySelector("#cenSyncGoBezp");
  if(btnGoBezp) btnGoBezp.onclick = () => {
    closeModal("modalCentrumSync");
    if(typeof otworzCentrumBezpieczenstwa === "function") otworzCentrumBezpieczenstwa();
  };
}
window.odswiezCentrumSyncUI = odswiezCentrumSyncUI;

/* Rejestr wejsc modulu dla zaczepow w rdzeniu (index.html). */
window.__modulSync = {
  syncStart, syncPoZmianie, syncUzgodnijTeraz, syncWskazPlik, syncZapomnijPlik,
  syncWyslij, syncWczytajZPliku, syncNazwaUrzadzenia, syncUstawNazweUrzadzenia,
  syncZapomnijPodstawe, syncStanOpis, syncPlikAutomatyczny, syncNazwaPliku,
  syncUchwyt, syncTeraz, otworzCentrumSynchronizacji, gdriveSyncTeraz,
  gdriveCzyZalogowany, gdriveWczytajBibliotekeWyprzedzajaco, gdriveOdswiezUI,
  gdriveSprawdzPowrot, odswiezWskaznikSync
};
window.__modulSyncGotowy = true;
