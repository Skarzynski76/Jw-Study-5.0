/* JW Study — Service Worker (Obsługa trybu offline) */
const CACHE_PREFIX = 'jwstudy-' + encodeURIComponent(self.registration.scope) + '-';
const BUILD = 'v873';
const CACHE = CACHE_PREFIX + BUILD;

/* v865 (ciężki start): w precache zostaje tylko to, co potrzebne do
   uruchomienia aplikacji offline. Audio ambient (3,8 MB), grafiki lasu
   (1,1 MB), biblioteki importu .jwlibrary (JSZip + sql.js, 0,8 MB) i duża
   ikona 1024 nie są potrzebne przy starcie — przeszły do OPTIONAL i zapisują
   się przy pierwszym użyciu (cache-first poniżej), a przy aktualizacji są
   przenoszone ze starego cache (activate), więc offline po pierwszym użyciu
   działa jak dotąd. Precache: 9,99 MB -> ok. 3,9 MB. */
const CORE = [
  './index.html',
  './search-worker.js',
  './manifest.webmanifest',
  './onenote.html',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon-32.png',
  './icon.svg'
];

/* Ciężkie biblioteki importu są zasobami opcjonalnymi.  Service Worker i tak
   zapisuje je przy pierwszym użyciu (cache-first poniżej), ale nie pobiera ich
   podczas instalacji PWA. Dzięki temu pierwszy start na telefonie nie wymaga
   od razu kilku megabajtów PDF/OCR/WASM. */
const OPTIONAL = [
  /* v866-v873: moduly i style sekcji importu/eksportu/kopii, map i historii wersji,
     synchronizacji, planow czytania, celow/nawykow i statystyk Centrum
     oraz silnik eksportu dokumentow. Adres z wersja (?v=v873) sprawia, ze po aktualizacji stary modul nie przenosi
     sie ze starego cache — pierwsze uzycie pobiera nowy. Dane planu
     „Zycie i sluzba Jezusa” bez wersji: po aktualizacji przenosza sie ze
     starego cache (wczesniej byly w precache), wiec offline dziala od razu. */
  './modul-plikow.js?v=v873',
  './export-engine.js?v=v873',
  './modul-map.js?v=v873',
  './modul-sync.js?v=v873',
  './modul-planow.js?v=v873',
  './modul-centrum.js?v=v873',
  './style-centrum.css?v=v873',
  './style-plany.css?v=v873',
  './style-sync.css?v=v873',
  './style-pliki.css?v=v873',
  './style-mapy.css?v=v873',
  './style-centrum.css?v=v873',
  './style-plany.css?v=v873',
  './style-sync.css?v=v873',
  './style-pliki.css?v=v873',
  './style-mapy.css?v=v873',
  './style-centrum.css?v=v873',
  './style-plany.css?v=v873',
  './style-sync.css?v=v873',
  './style-pliki.css?v=v873',
  './style-mapy.css?v=v873',
  './style-centrum.css?v=v873',
  './style-plany.css?v=v873',
  './style-sync.css?v=v873',
  './style-pliki.css?v=v873',
  './style-mapy.css?v=v873',
  './style-centrum.css?v=v873',
  './style-plany.css?v=v873',
  './style-sync.css?v=v873',
  './style-pliki.css?v=v873',
  './style-mapy.css?v=v873',
  './style-centrum.css?v=v873',
  './style-plany.css?v=v873',
  './style-sync.css?v=v873',
  './style-pliki.css?v=v873',
  './style-mapy.css?v=v873',
  './jesus-plan-data.js',
  './public/audio/las-ambient.mp3',
  './public/images/bible-journey/forest-night.webp',
  './public/images/bible-journey/forest-dawn.webp',
  './public/images/bible-journey/forest-morning.webp',
  './lib/jszip.min.js',
  './lib/sql-wasm.js',
  './lib/sql-wasm.wasm',
  './icon-1024.png',
  './lib/html2pdf.bundle.min.js',
  './lib/smart-import/mammoth.browser.min.js',
  './lib/smart-import/pdf.min.js',
  './lib/smart-import/pdf.worker.min.js',
  './lib/smart-import/tesseract.min.js',
  './lib/smart-import/tesseract.worker.min.js',
  './lib/smart-import/tesseract-core-lstm.wasm.js',
  './lib/smart-import/lang/pol.traineddata.gz'
];

function pobierzSwieze(req){
  return fetch(new Request(req, {cache:'no-store'}));
}

self.addEventListener('message', e=>{
  if(e.data === 'SKIP_WAITING' || e.data === 'skipWaiting') self.skipWaiting();
  if(e.data === 'GET_VERSION' && e.source){
    e.source.postMessage({ type: 'VERSION_INFO', cache: CACHE, build: BUILD, version: '5.0' });
  }
});

self.addEventListener('install', e=>{
  /* Bez skipWaiting(): nowa wersja czeka w stanie "waiting", aż użytkownik
     kliknie „Aktualizuj" w aplikacji (komunikat SKIP_WAITING powyżej).
     Dzięki temu wybór „Później" naprawdę wstrzymuje podmianę plików. */
  e.waitUntil(caches.open(CACHE).then(async c=>{
    // Główny dokument index.html
    try{
      const glownaRes = await pobierzSwieze('./index.html');
      if(glownaRes && glownaRes.ok){
        /* v865: bez drugiej kopii pod './' — nawigacja offline i tak sięga
           po wpis './index.html' (fallback w fetch), a duplikat kosztował
           drugie 3,6 MB miejsca w cache urządzenia. */
        await c.put('./index.html', glownaRes);
      }
    }catch(err){
      console.warn("Błąd pobierania index.html do cache:", err);
    }

    // Wszystkie pozostałe pliki pobieramy z allSettled — brak pojedynczego pliku nie psuje instalacji
    const pliki = CORE.filter(a=>a!=='./index.html');
    await Promise.allSettled(pliki.map(async a=>{
      try{
        const res = await pobierzSwieze(a);
        if(res && res.ok){
          await c.put(a, res.clone());
        }
      }catch(_){}
    }));
  }));
});

self.addEventListener('activate', e=>{
  e.waitUntil((async ()=>{
    /* v865: zasoby opcjonalne zapisane przy pierwszym użyciu (audio, grafiki,
       biblioteki importu) przenosimy ze starego cache do nowego, zanim stary
       usuniemy — inaczej każda aktualizacja kasowałaby je i offline po
       pierwszym użyciu przestałoby działać do ponownego pobrania online. */
    const keys = await caches.keys();
    const stare = keys.filter(k=>k.startsWith(CACHE_PREFIX) && k!==CACHE);
    if(stare.length){
      try{
        const nowy = await caches.open(CACHE);
        for(const klucz of stare){
          const stary = await caches.open(klucz);
          for(const sciezka of OPTIONAL){
            try{
              if(await nowy.match(sciezka)) continue;
              const odp = await stary.match(sciezka);
              if(odp) await nowy.put(sciezka, odp);
            }catch(_){}
          }
        }
      }catch(_){}
    }
    await Promise.all(stare.map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e=>{
  const req = e.request, url = new URL(req.url), scope = new URL(self.registration.scope);
  if(req.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;

  // 1. Dokumenty HTML — najpierw sieć (Network First), a w razie braku sieci natychmiast cache
  if(req.mode === 'navigate' || req.destination === 'document'){
    const index = new URL('./index.html', scope).href;
    const glowna = url.pathname === scope.pathname || url.pathname === new URL(index).pathname;
    const key = glowna ? index : url.origin + url.pathname;

    const net = pobierzSwieze(req).then(async res=>{
      if(res && res.ok){
        const copy = res.clone();
        try{ const c = await caches.open(CACHE); await c.put(key, copy); }catch(_){}
      }
      return res;
    });

    e.waitUntil(net.then(()=>{}, ()=>{}));

    e.respondWith(new Promise(resolve=>{
      let done = false;
      const fallback = async ()=>{
        const cached = await (await caches.open(CACHE)).match(key);
        if(cached) return cached;
        const mainCached = await (await caches.open(CACHE)).match(index);
        if(mainCached) return mainCached;
        return new Response('JW Study jest gotowe do pracy offline. Wróć na stronę główną.',
          {status: 200, headers: {'Content-Type': 'text/html; charset=utf-8'}});
      };
      const timer = setTimeout(()=>{ if(!done){ done=true; resolve(fallback()); } }, 2500);
      net.then(res=>{
        clearTimeout(timer);
        if(!done){ done=true; resolve(res); }
      }, ()=>{
        clearTimeout(timer);
        if(!done){ done=true; resolve(fallback()); }
      });
    }));
    return;
  }

  // 2. Pliki dynamiczne (search-worker.js, manifest.webmanifest) — Stale-While-Revalidate z odpytywaniem sieci
  const isDynamicNetworkFile = url.pathname.endsWith('/search-worker.js') || 
                               url.pathname.endsWith('/manifest.webmanifest');

  if(isDynamicNetworkFile){
    const cachePromise = caches.open(CACHE);
    const netPromise = pobierzSwieze(req).then(async res=>{
      if(res && res.ok && res.type === 'basic'){
        const copy = res.clone();
        try{ const c = await cachePromise; await c.put(req, copy); }catch(_){}
      }
      return res;
    });

    e.waitUntil(netPromise.then(()=>{}, ()=>{}));

    e.respondWith(cachePromise.then(async c=>{
      const cached = await c.match(req);
      return cached || netPromise.catch(()=>Response.error());
    }));
    return;
  }

  // 3. Ścisłe Cache First: zasoby statyczne (katalog ./lib/ np. sql-wasm.wasm, sql-wasm.js, jszip.min.js oraz ikony i grafiki)
  // Jeśli plik znajduje się w bieżącym CACHE, zwracamy go natychmiast bez odpytywania sieci w tle.
  e.respondWith((async ()=>{
    const c = await caches.open(CACHE);
    let cached = await c.match(req);
    if(!cached){
      cached = await c.match(url.pathname);
    }
    if(!cached){
      const rel = url.pathname.slice(scope.pathname.length).replace(/^\.\//, '');
      if(rel) cached = await c.match('./' + rel);
    }
    if(cached) return cached;

    // Brak w cache — pobierz z sieci (cache miss) i zachowaj na przyszłość
    try{
      const res = await pobierzSwieze(req);
      /* Handler obsługuje wyłącznie własne origin (warunek na górze fetch),
         więc res.ok wystarcza; typ 'basic'/'default' zależy od środowiska. */
      if(res && res.ok){
        /* v865: czekamy na zapis — zasób opcjonalny ma być pewnie w cache,
           zanim oddamy odpowiedź, inaczej offline po pierwszym użyciu
           zależałoby od wyścigu z zamknięciem pracownika. */
        try{ await c.put(req, res.clone()); }catch(_){}
      }
      return res;
    }catch(_){
      return Response.error();
    }
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const notifData = e.notification ? e.notification.data : null;

  e.waitUntil((async () => {
    const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    let targetClient = null;

    for (const client of clientList) {
      if (client.url && 'focus' in client) {
        try {
          targetClient = await client.focus();
          break;
        } catch (_) {}
      }
    }

    if (targetClient) {
      if (notifData) {
        try {
          targetClient.postMessage({ type: 'NOTIFICATION_ACTION', data: notifData });
          targetClient.postMessage({ type: 'JW_NOTIF_CLICK', data: notifData });
        } catch (_) {}
      }
      return targetClient;
    }

    if (self.clients.openWindow) {
      let openUrl = './index.html';
      if (notifData) {
        try {
          openUrl = './index.html#notif=' + encodeURIComponent(JSON.stringify(notifData));
        } catch (_) {}
      }
      const newClient = await self.clients.openWindow(openUrl);
      if (newClient && notifData) {
        setTimeout(() => {
          try {
            newClient.postMessage({ type: 'NOTIFICATION_ACTION', data: notifData });
            newClient.postMessage({ type: 'JW_NOTIF_CLICK', data: notifData });
          } catch (_) {}
        }, 1200);
      }
      return newClient;
    }
  })());
});
