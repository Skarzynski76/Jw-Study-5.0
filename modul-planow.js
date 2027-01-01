/* ==========================================================================
   JW Study — modul-planow.js (v870, etap 4 podzialu monolitu)
   Plany czytania Biblii: widoki planu (czytanie aktywnego planu, ekran dnia,
   lista dni, statystyki, kalendarz, wybor i zarzadzanie planami) oraz system
   przypomnien o czytaniu (petla, modal ustawien, powiadomienia).

   Ten plik NIE laduje sie przy starcie aplikacji. Rdzen (index.html) wczytuje
   go leniwie przy pierwszym wejsciu w widok planu albo otwarciu przypomnien,
   razem z danymi planu „Zycie i sluzba Jezusa” (jesus-plan-data.js, tez poza
   startem). Po pierwszym uzyciu service worker trzyma oba pliki w cache
   urzadzenia (lista OPTIONAL w sw.js), wiec offline dziala jak dotad.
   Pierwsze otwarcie bez internetu pokazuje czytelny komunikat w rdzeniu.

   W rdzeniu zostaja: kanon i generatory planow, odczyt postepu i podsumowanie
   aktywnego planu na ekranie powitalnym (dzien X z Y, pierscien, fragment,
   seria, oznaczanie dnia), male zaczepy przypomnien (konfiguracja, czy
   wlaczone, oznaczanie dzisiejszego czytania i synchronizacja z nawykami)
   oraz loader modulu. Gdy aktywny plan to „Zycie i sluzba Jezusa”, rdzen
   doczytuje same dane tego planu w tle po starcie i odswieza powitanie.
   Gdy przypomnienia sa wlaczone, modul doczytuje sie w tle po starcie,
   zeby petla przypomnien dzialala jak dotad; wylaczone nie obciazaja startu.
   Format danych planow, historii i synchronizacji bez zmian.
   ========================================================================== */
"use strict";
/* 7b. SYSTEM PRZYPOMNIEŃ O CZYTANIU BIBLII (PlanPrzypomnieniaManager) */
const BIBLE_REMINDER_QUOTES = [
  { quote: "Niech ta księga Prawa zawsze będzie na twoich ustach i uważnie ją czytaj dniem i nocą, żeby ściśle trzymać się wszystkiego, co jest w niej napisane", ref: "Jozuego 1:8" },
  { quote: "ale rozkoszuje się prawem Jehowy i uważnie je czyta dniem i nocą", ref: "Psalm 1:2" },
  { quote: "Twoje słowo jest lampą dla moich nóg i światłem na mojej ścieżce", ref: "Psalm 119:105" },
  { quote: "Człowiek ma żyć nie samym chlebem, ale każdym słowem, które pochodzi z ust Jehowy", ref: "Mateusza 4:4" },
  { quote: "Całe Pismo jest natchnione przez Boga i pożyteczne do nauczania, do upominania, do prostowania, do karcenia w prawości", ref: "2 Tymoteusza 3:16" },
  { quote: "każdego dnia starannie badali Pisma, czy tak się rzeczy mają", ref: "Dzieje 17:11" }
];

function _centrPobierzCfgPrzypomnienia(){
  try {
    const raw = lsGet(JW_PLAN_REM_KEY, null) || lsGet(KP + "PlanPrzypomnienie", null);
    if(raw){
      const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
      return Object.assign({}, DEFAULT_PLAN_REM_CFG, parsed);
    }
  } catch(e){}
  return Object.assign({}, DEFAULT_PLAN_REM_CFG);
}

function _centrZapiszCfgPrzypomnienia(cfg){
  try {
    const cleanCfg = Object.assign({}, DEFAULT_PLAN_REM_CFG, cfg);
    const json = JSON.stringify(cleanCfg);
    lsSet(JW_PLAN_REM_KEY, json);
    lsSet(KP + "PlanPrzypomnienie", json);
    return cleanCfg;
  } catch(e){
    return cfg;
  }
}

function _centrCzyPrzypomnienieWlaczone(){
  const cfg = _centrPobierzCfgPrzypomnienia();
  return !!cfg.enabled;
}

function _centrZsynchronizujCzytanieZNawykami(czyZaznaczono){
  try {
    const dzis = _centrFormatujDateISO(new Date());
    const cele = (typeof _centrPobierzCele === "function") ? _centrPobierzCele() : [];
    if(!Array.isArray(cele) || !cele.length) return;

    let zmieniono = false;
    let nawykTytul = "";

    cele.forEach(c => {
      if(!c || c.type !== "habit") return;
      // Synchronizujemy WYŁĄCZNIE domyślny nawyk czytania Biblii ("cel_domyslny_1") lub nawyki jawnie dotyczące czytania Biblii.
      // NIGDY nie dotykamy własnych nawyków użytkownika (np. „Czytanie TG”, „Czytanie książki”, „Studium osobiste” itp.)!
      const isBibleReadingHabit = (c.id === "cel_domyslny_1") ||
                                  (c.autoSyncBible === true) ||
                                  (typeof c.title === "string" && (c.title.trim().toLowerCase() === "codzienne czytanie biblii" || c.title.trim().toLowerCase() === "czytanie biblii"));
      if(isBibleReadingHabit){
        if(!c.history || typeof c.history !== "object") c.history = {};
        if(czyZaznaczono){
          if(!c.history[dzis]){
            if(typeof _centrUstawDzienNawyku === "function") _centrUstawDzienNawyku(c, dzis, true);
            else {
              if(!c.historyTs || typeof c.historyTs !== "object") c.historyTs = {};
              c.history[dzis] = true;
              c.historyTs[dzis] = Date.now();
              c.modified = Date.now();
            }
            zmieniono = true;
            if(!nawykTytul) nawykTytul = c.title || "Codzienne czytanie Biblii";
          }
        } else {
          if(c.history[dzis]){
            if(typeof _centrUstawDzienNawyku === "function") _centrUstawDzienNawyku(c, dzis, false);
            else {
              if(!c.historyTs || typeof c.historyTs !== "object") c.historyTs = {};
              delete c.history[dzis];
              c.historyTs[dzis] = Date.now();
              c.modified = Date.now();
            }
            zmieniono = true;
          }
        }
      }
    });

    if(zmieniono){
      _centrZapiszCele(cele);
      const _uIm = (typeof userImie === "function") ? userImie() : "";
      toast("🎯 " + (_uIm ? (_uIm + ", o") : "O") + "dnotowano w nawykach: dzisiejszy dzień w „" + nawykTytul + "” osiągnięty!", "ok", 4000);
    }
  } catch(err){
    console.warn("Błąd synchronizacji czytania z nawykami:", err);
  }
}

function _centrOznaczDzisCzytanieUkonczone(){
  try {
    const dzis = _centrFormatujDateISO(new Date());
    lsSet(JW_PLAN_DZIS_UKONCZONO, dzis);
    _centrZsynchronizujCzytanieZNawykami(true);
  } catch(e){}
}

function _centrCzyDzisUkonczonoCzytanie(planId){
  try {
    const dzis = _centrFormatujDateISO(new Date());
    const oznaczono = lsGet(JW_PLAN_DZIS_UKONCZONO, "");
    if(oznaczono === dzis) return true;

    planId = planId || _centrAktywnyPlanId || "chrono";
    const planInfo = _centrPobierzPlanData(planId);
    if(planInfo){
      const doneSet = _centrPobierzUkonczoneDni(planInfo.id);
      if(doneSet && planInfo.days > 0 && doneSet.size >= planInfo.days) return true;

      const startDate = _centrPobierzPlanStartDate(planInfo.id);
      const now = new Date();
      now.setHours(0,0,0,0);
      const diffDays = Math.round((now.getTime() - startDate.getTime()) / 86400000);
      const calDay = diffDays + 1;
      if(calDay >= 1 && calDay <= planInfo.days && doneSet.has(calDay)){
        return true;
      }
    }
    return false;
  } catch(e){
    return false;
  }
}

function _centrZagrajDzwiekPrzypomnienia(){
  try {
    if(_centrCzyDzwiekWyciszony()) return;
    const ctx = cenGetAudioContext();
    if(!ctx) return;
    if(ctx.state === "suspended"){
      ctx.resume().catch(()=>{});
    }
    const now = ctx.currentTime;
    const tones = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    tones.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + (idx * 0.08));
      gain.gain.setValueAtTime(0.0001, now + (idx * 0.08));
      gain.gain.exponentialRampToValueAtTime(0.12 / (idx + 1), now + (idx * 0.08) + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (idx * 0.08) + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + (idx * 0.08));
      osc.stop(now + (idx * 0.08) + 0.6);
    });
  } catch(e){}
}

/* v902: wysylka powiadomienia systemowego zwraca Promise<boolean>.
   Wczesniej obietnica reg.showNotification() nie byla obslugiwana — gdy
   system ja odrzucil (np. opcje nieobslugiwane na iOS), powiadomienie
   po cichu nie przychodzilo, a petla i tak oznaczala dzien jako wyslany.
   Teraz: service worker, przy odrzuceniu prostsze opcje, potem lokalny
   konstruktor Notification; wynik wraca do wywolujacego (status w oknie). */
async function _centrWyslijNotyfikacjePrzegladarki(tytul, tresc, planId, curDzien){
  try {
    if(!("Notification" in window)) return false;
    if(Notification.permission !== "granted") return false;
    const notifData = {
      widok: "czytanie-chronologiczne",
      planId: planId || _centrAktywnyPlanId || "chrono",
      curDzien: curDzien || null
    };
    const options = {
      body: tresc,
      icon: "icon-192.png",
      badge: "favicon-32.png",
      tag: "jw-study-plan-reminder",
      renotify: true,
      data: notifData
    };
    if("serviceWorker" in navigator && navigator.serviceWorker.ready){
      try {
        const reg = await navigator.serviceWorker.ready;
        if(reg && typeof reg.showNotification === "function"){
          try {
            await reg.showNotification(tytul, options);
            return true;
          } catch(e1){
            // Prostsze opcje: bez badge/renotify (starsze WebKit).
            await reg.showNotification(tytul, { body: tresc, icon: "icon-192.png", tag: "jw-study-plan-reminder", data: notifData });
            return true;
          }
        }
      } catch(e2){ /* ponizej lokalny konstruktor */ }
    }
    return _centrPokazLokalnaNotyfikacjePlanu(tytul, options, planId, curDzien);
  } catch(e){
    return false;
  }
}

function _centrPokazLokalnaNotyfikacjePlanu(tytul, options, planId, curDzien){
  try {
    const notif = new Notification(tytul, options);
    notif.onclick = function(){
      window.focus();
      try {
        if(options && options.data && typeof _centrObsluzAkcjePowiadomienia === "function"){
          _centrObsluzAkcjePowiadomienia(options.data);
        } else if(typeof centrumPokaz === "function"){
          if(planId && planId !== _centrAktywnyPlanId){
            _centrAktywnyPlanId = planId;
            lsSet(KP + "CentrumAktywnyPlan", planId);
          }
          if(curDzien){
            _centrWybranyDzien = curDzien;
            lsSet(KP + "CentrumCurDay", String(curDzien));
          }
          centrWidok = "czytanie-chronologiczne";
          centrumPokaz("czytanie-chronologiczne");
          if(typeof rysujCentrum === "function") rysujCentrum();
        }
      } catch(e){}
      notif.close();
    };
    return true;
  } catch(e){
    return false;
  }
}

function _centrPlanPrzypomnieniaId(cfg){
  /* v903: przypomnienie dotyczy tylko planu aktywnego. "auto" to pierwszy
     aktywny plan z Centrum, nie ostatnio podgladany; plan dezaktywowany
     albo niewystartowany przypomnienia nie dostaje. */
  cfg = cfg || _centrPobierzCfgPrzypomnienia();
  if(cfg.planId && cfg.planId !== "auto")
    return _centrStanPlanu(cfg.planId).aktywny ? cfg.planId : null;
  const aktywne = _centrWybranePlanyIds();
  return aktywne.length ? aktywne[0] : null;
}
async function _centrWyslijPrzypomnienie(opcje){
  opcje = opcje || {};
  const isTest = !!opcje.isTest;
  const cfg = _centrPobierzCfgPrzypomnienia();

  if(!isTest && !cfg.enabled) return;

  const targetPlanId = _centrPlanPrzypomnieniaId(cfg) || (isTest ? (_centrAktywnyPlanId || "chrono") : null);
  if(!targetPlanId) return;
  const planInfo = _centrPobierzPlanData(targetPlanId);
  // v882: plan z przyszla data startu jeszcze sie nie zaczal — bez przypomnienia.
  if(!isTest && typeof _centrPlanStartInfo === "function" && _centrPlanStartInfo(planInfo.id).przyszly) return;
  const curDzien = _centrWybranyDzien || _centrZnajdzBiezacyDzienPlanu(planInfo.id);

  // Inteligentne pomijanie, jeśli dzisiejsze czytanie jest już ukończone
  if(!isTest && cfg.smartSkipIfCompleted && _centrCzyDzisUkonczonoCzytanie(targetPlanId)){
    console.log("[JW-Study Reminder] Pominięto przypomnienie — dzisiejsze czytanie zostało już ukończone.");
    return;
  }

  const planDzis = (planInfo.plan || []).find(x => x.d === curDzien) || { d: curDzien, t: "Czytanie biblijne" };
  const tytul = isTest ? "🔔 Test przypomnienia o czytaniu Biblii" : "📖 Czas na czytanie Biblii (Dzień " + curDzien + ")";
  const domyslnaTresc = (cfg.customMessage || "Czas na codzienne czytanie Biblii!").trim();
  const szczegoly = (planInfo.name || "Plan") + " • " + (planDzis.t || ("Dzień " + curDzien));
  const pelnaTresc = domyslnaTresc + "\n" + szczegoly;

  // 1. Dźwięk
  if(cfg.sound){
    _centrZagrajDzwiekPrzypomnienia();
  }

  // 2. Wewnętrzny Toast w aplikacji
  if(cfg.toastNotify || isTest){
    toast(tytul + ": " + szczegoly, "ok");
  }

  // 3. Powiadomienie systemowe. Test probuje zawsze (nawet przy wylaczonym
  // kanale), zeby od razu bylo widac, czy uprawnienia dzialaja.
  let systemowe = false;
  if(cfg.browserNotify || isTest){
    systemowe = await _centrWyslijNotyfikacjePrzegladarki(tytul, pelnaTresc, targetPlanId, curDzien);
  }
  return { systemowe: systemowe, test: isTest };
}

let _centrPlanRemInterval = null;
let _centrPlanRemTimer = null;

/* v902: najblizsze zaplanowane przypomnienie wg konfiguracji (dzis, jesli
   godzina jeszcze nie minela i dzien jest wybrany, inaczej kolejny wybrany
   dzien). null, gdy przypomnienie wylaczone albo brak dni. */
function _centrNastepnePrzypomnienie(cfg){
  cfg = cfg || _centrPobierzCfgPrzypomnienia();
  if(!cfg.enabled || !Array.isArray(cfg.days) || !cfg.days.length) return null;
  const parts = (cfg.time || "20:00").split(":");
  const tH = parseInt(parts[0], 10), tM = parseInt(parts[1], 10);
  const now = new Date();
  for(let add = 0; add < 8; add++){
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + add,
      isNaN(tH) ? 20 : tH, isNaN(tM) ? 0 : tM, 0, 0);
    if(!cfg.days.includes(d.getDay())) continue;
    if(d.getTime() > now.getTime()) return d;
  }
  return null;
}
function _centrOpisNastepnegoPrzypomnienia(cfg){
  const d = _centrNastepnePrzypomnienie(cfg);
  if(!d) return "";
  const dni = ["niedzielę","poniedziałek","wtorek","środę","czwartek","piątek","sobotę"];
  const dzis = new Date(); dzis.setHours(0,0,0,0);
  const dzien = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const roznica = Math.round((dzien - dzis) / 86400000);
  const kiedy = roznica === 0 ? "dziś" : (roznica === 1 ? "jutro" : "w " + dni[d.getDay()]);
  const hh = String(d.getHours()).padStart(2,"0"), mm = String(d.getMinutes()).padStart(2,"0");
  return "Następne przypomnienie: " + kiedy + " o " + hh + ":" + mm + ".";
}

async function _centrSprawdzPrzypomnienieLoop(){
  try {
    const cfg = _centrPobierzCfgPrzypomnienia();
    if(!cfg.enabled) return;

    const now = new Date();
    const curDay = now.getDay(); // 0 = Nd, 1 = Pn, ..., 6 = So
    if(!Array.isArray(cfg.days) || !cfg.days.includes(curDay)) return;

    const curMinutes = now.getHours() * 60 + now.getMinutes();
    const parts = (cfg.time || "20:00").split(":");
    const tH = parseInt(parts[0], 10);
    const tM = parseInt(parts[1], 10);
    const targetMinutes = (isNaN(tH) ? 20 : tH) * 60 + (isNaN(tM) ? 0 : tM);

    // Przypomnienie nie nadeszło jeszcze dzisiaj
    if(curMinutes < targetMinutes) return;

    const dzisStr = _centrFormatujDateISO(now);
    const lastRun = lsGet(JW_PLAN_REM_LAST_RUN, "");
    if(lastRun === dzisStr) return; // Już wysłano dzisiaj

    const targetPlanId = _centrPlanPrzypomnieniaId(cfg);
    if(!targetPlanId) return; // brak aktywnego planu — bez przypomnienia

    // Jeśli dzisiejsze czytanie jest już ukończone, oznaczamy jako obsłużone bez niepotrzebnego przeszkadzania
    if(cfg.smartSkipIfCompleted && _centrCzyDzisUkonczonoCzytanie(targetPlanId)){
      lsSet(JW_PLAN_REM_LAST_RUN, dzisStr);
      return;
    }

    /* v902: dzien oznaczamy dopiero po wysylce. Wczesniej oznaczenie bylo
       przed wysylka, wiec blad wysylki (np. odrzucone showNotification)
       kasowal przypomnienie na caly dzien bez ponownej proby. */
    await _centrWyslijPrzypomnienie({ isTest: false });
    lsSet(JW_PLAN_REM_LAST_RUN, dzisStr);
  } catch(e){
    console.error("[JW-Study Reminder Loop Error]", e);
  }
}

/* v902: dokladny timer na godzine przypomnienia (petla co 30 s zostaje jako
   zabezpieczenie i nadrabianie po powrocie do aplikacji). Timer dziala,
   gdy aplikacja jest otwarta albo w tle; po jej zamknieciu system nie
   obudzi aplikacji bez serwera push (decyzja o pushu odłożona). */
function _centrZaplanujTimerPrzypomnienia(){
  if(_centrPlanRemTimer){ clearTimeout(_centrPlanRemTimer); _centrPlanRemTimer = null; }
  const nastepne = _centrNastepnePrzypomnienie();
  if(!nastepne) return;
  const zaMs = Math.min(nastepne.getTime() - Date.now(), 24 * 3600 * 1000);
  _centrPlanRemTimer = setTimeout(() => {
    _centrSprawdzPrzypomnienieLoop();
    _centrZaplanujTimerPrzypomnienia();
  }, Math.max(zaMs, 250));
}

function _centrZainicjujPetlePrzypomnien(){
  if(_centrPlanRemInterval) clearInterval(_centrPlanRemInterval);
  _centrPlanRemInterval = setInterval(_centrSprawdzPrzypomnienieLoop, 30000); // co 30 sekund
  _centrSprawdzPrzypomnienieLoop();
  _centrZaplanujTimerPrzypomnienia();
}

if(typeof document !== "undefined"){
  document.addEventListener("visibilitychange", () => {
    if(document.visibilityState === "visible"){
      _centrSprawdzPrzypomnienieLoop();
      _centrZaplanujTimerPrzypomnienia();
    }
  });
  window.addEventListener("pageshow", _centrSprawdzPrzypomnienieLoop);
  window.addEventListener("focus", _centrSprawdzPrzypomnienieLoop);
}

function _centrPokazModalPrzypomnienia(){
  const cfg = _centrPobierzCfgPrzypomnienia();
  const plany = _centrPobierzPlany();
  const wybranyPlanId = cfg.planId || "auto";
  const _remPlanId = _centrPlanPrzypomnieniaId(cfg);
  const planInfo = _centrPobierzPlanData(wybranyPlanId !== "auto" ? wybranyPlanId : (_remPlanId || _centrAktywnyPlanId || "chrono"));
  const curDzien = _centrWybranyDzien || _centrZnajdzBiezacyDzienPlanu(planInfo.id);

  const container = $("modalPlanRemBody");
  if(!container) return;

  const dniTyg = [
    { d: 1, label: "Pn", title: "Poniedziałek" },
    { d: 2, label: "Wt", title: "Wtorek" },
    { d: 3, label: "Śr", title: "Środa" },
    { d: 4, label: "Cz", title: "Czwartek" },
    { d: 5, label: "Pt", title: "Piątek" },
    { d: 6, label: "So", title: "Sobota" },
    { d: 0, label: "Nd", title: "Niedziela" }
  ];

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isStandalone = (window.navigator.standalone === true) || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);

  let permBadge = "";
  if("Notification" in window){
    if(Notification.permission === "granted"){
      permBadge = '<span class="plan-rem-badge-perm granted">Udzielono uprawnień ✓</span>';
    } else if(Notification.permission === "denied"){
      permBadge = '<span class="plan-rem-badge-perm denied">Zablokowane w ustawieniach ✕</span>';
    } else {
      permBadge = '<span class="plan-rem-badge-perm">Wymaga zgody</span> <button type="button" class="plan-rem-perm-btn" id="planRemReqPermBtn">Zezwól</button>';
    }
  } else if(isIOS && !isStandalone) {
    permBadge = '<span class="plan-rem-badge-perm" style="background:rgba(234,179,8,0.15);color:#b45309;border-color:rgba(234,179,8,0.3);">Wymaga dodania do ekranu początkowego</span>';
  } else {
    permBadge = '<span class="plan-rem-badge-perm denied">Brak obsługi w tej przeglądarce</span>';
  }

  const html = '<div class="plan-rem-card" style="margin-top:2px;">'
    + '<div class="plan-rem-toggle-wrap">'
    + '<div class="plan-rem-toggle-label">'
    + '<span>Włącz codzienne przypomnienie</span>'
    + '<span class="plan-rem-toggle-sub">Aktywuj system powiadomień dla planów czytania Biblii</span>'
    + '</div>'
    + '<label class="plan-rem-switch">'
    + '<input type="checkbox" id="planRemToggleInp" aria-label="Włącz codzienne przypomnienie"' + (cfg.enabled ? ' checked' : '') + '>'
    + '<span class="plan-rem-slider"></span>'
    + '</label>'
    + '</div>'
    + '</div>'

    + '<div class="plan-rem-card">'
    + '<div class="plan-rem-sec-title">'
    + '<span>Wybór planu czytania</span>'
    + '<span style="font-size:11px;font-weight:normal;text-transform:none;color:var(--cen-text-muted);">Który plan przypominać</span>'
    + '</div>'
    + '<select class="plan-rem-time-input" id="planRemPlanInp" style="width:100%;font-size:13px;font-weight:600;padding:8px 10px;text-align:left;">'
    + '<option value="auto"' + (wybranyPlanId === "auto" ? ' selected' : '') + '>★ Bieżący aktywny plan (' + (_remPlanId ? esc(planInfo.name) : 'brak aktywnego planu') + ')</option>'
    + plany.map(p => '<option value="' + p.id + '"' + (wybranyPlanId === p.id ? ' selected' : '') + '>' + esc(p.name) + ' (' + esc(p.duration || (p.days + ' dni')) + ')' + '</option>').join("")
    + '</select>'
    + '<div class="plan-rem-active-plan-badge" style="margin-top:8px;">'
    + '<span>📖 Powiązany plan: <b>' + esc(planInfo.name) + '</b></span>'
    + '<span>Bieżący Dzień ' + curDzien + '</span>'
    + '</div>'
    + '</div>'

    + '<div class="plan-rem-card">'
    + '<div class="plan-rem-sec-title">'
    + '<span>Godzina przypomnienia</span>'
    + '<span style="font-size:11px;font-weight:normal;text-transform:none;color:var(--cen-text-muted);">Format 24h</span>'
    + '</div>'
    + '<div class="plan-rem-time-row">'
    + '<input type="time" class="plan-rem-time-input" id="planRemTimeInp" value="' + esc(cfg.time || "20:00") + '">'
    + '<div class="plan-rem-presets-grid">'
    + '<button type="button" class="plan-rem-preset-btn" data-rem-preset-time="07:00">07:00 🌅 Rano</button>'
    + '<button type="button" class="plan-rem-preset-btn" data-rem-preset-time="13:00">13:00 ☀️ Południe</button>'
    + '<button type="button" class="plan-rem-preset-btn" data-rem-preset-time="20:00">20:00 🌙 Wieczór</button>'
    + '<button type="button" class="plan-rem-preset-btn" data-rem-preset-time="21:30">21:30 🛌 Przed snem</button>'
    + '</div>'
    + '</div>'
    + '</div>'

    + '<div class="plan-rem-card">'
    + '<div class="plan-rem-sec-title">'
    + '<span>Dni tygodnia</span>'
    + '<div style="display:flex;gap:4px;">'
    + '<button type="button" class="plan-rem-preset-btn" style="padding:2px 6px;font-size:11px;" data-rem-days-quick="all">Codziennie</button>'
    + '<button type="button" class="plan-rem-preset-btn" style="padding:2px 6px;font-size:11px;" data-rem-days-quick="weekdays">Pn – Pt</button>'
    + '<button type="button" class="plan-rem-preset-btn" style="padding:2px 6px;font-size:11px;" data-rem-days-quick="weekend">Weekend</button>'
    + '</div>'
    + '</div>'
    + '<div class="plan-rem-days-wrap" id="planRemDaysWrap">'
    + dniTyg.map(dt => {
        const sel = Array.isArray(cfg.days) && cfg.days.includes(dt.d);
        return '<button type="button" class="plan-rem-day-btn' + (sel ? ' active' : '') + '" data-rem-day="' + dt.d + '" title="' + dt.title + '" aria-pressed="' + (sel ? 'true' : 'false') + '">' + dt.label + '</button>';
      }).join("")
    + '</div>'
    + '</div>'

    + '<div class="plan-rem-card">'
    + '<div class="plan-rem-sec-title">Kanały powiadomień</div>'
    + '<div class="plan-rem-channel-item">'
    + '<div class="plan-rem-channel-info" onclick="const i=$(\'planRemBrowserInp\');if(i)i.click();">'
    + '<span class="icon">🌐</span>'
    + '<div>'
    + '<div>Powiadomienia systemowe</div>'
    + '<div class="plan-rem-channel-sub">Przychodzą o ustawionej godzinie, gdy aplikacja jest otwarta albo działa w tle. Po jej zamknięciu system nie obudzi aplikacji — do tego potrzebny byłby serwer wysyłający (push), którego świadomie nie włączaliśmy.</div>'
    + '<div style="margin-top:2px;">' + permBadge + '</div>'
    + '</div>'
    + '</div>'
    + '<label class="plan-rem-switch">'
    + '<input type="checkbox" id="planRemBrowserInp" aria-label="Powiadomienia systemowe"' + (cfg.browserNotify ? ' checked' : '') + '>'
    + '<span class="plan-rem-slider"></span>'
    + '</label>'
    + '</div>'
    + '<div class="plan-rem-status" id="planRemStatus" role="status"></div>'

    + '<div class="plan-rem-channel-item">'
    + '<label class="plan-rem-channel-info" for="planRemSoundInp">'
    + '<span class="icon">🔔</span>'
    + '<div>'
    + '<div>Dźwięk powiadomienia</div>'
    + '<div style="font-size:11.5px;color:var(--cen-text-muted);">Ciepły, harmoniczny akord harfy</div>'
    + '</div>'
    + '</label>'
    + '<label class="plan-rem-switch">'
    + '<input type="checkbox" id="planRemSoundInp" aria-label="Dźwięk powiadomienia"' + (cfg.sound ? ' checked' : '') + '>'
    + '<span class="plan-rem-slider"></span>'
    + '</label>'
    + '</div>'

    + '<div class="plan-rem-channel-item">'
    + '<label class="plan-rem-channel-info" for="planRemToastInp">'
    + '<span class="icon">💬</span>'
    + '<div>'
    + '<div>Baner w aplikacji (Toast)</div>'
    + '<div style="font-size:11.5px;color:var(--cen-text-muted);">Widoczny komunikat podczas korzystania z programu</div>'
    + '</div>'
    + '</label>'
    + '<label class="plan-rem-switch">'
    + '<input type="checkbox" id="planRemToastInp" aria-label="Baner w aplikacji"' + (cfg.toastNotify ? ' checked' : '') + '>'
    + '<span class="plan-rem-slider"></span>'
    + '</label>'
    + '</div>'

    + '<div class="plan-rem-channel-item">'
    + '<label class="plan-rem-channel-info" for="planRemSmartSkipInp">'
    + '<span class="icon">✨</span>'
    + '<div>'
    + '<div>Inteligentne wyciszanie</div>'
    + '<div style="font-size:11.5px;color:var(--cen-text-muted);">Pomiń przypomnienie, gdy dzisiejsze czytanie jest już przeczytane</div>'
    + '</div>'
    + '</label>'
    + '<label class="plan-rem-switch">'
    + '<input type="checkbox" id="planRemSmartSkipInp" aria-label="Inteligentne wyciszanie"' + (cfg.smartSkipIfCompleted ? ' checked' : '') + '>'
    + '<span class="plan-rem-slider"></span>'
    + '</label>'
    + '</div>'
    + '</div>'

    + '<div class="plan-rem-card" style="margin-bottom:0;">'
    + '<div class="plan-rem-sec-title">Treść przypomnienia</div>'
    + '<textarea class="plan-rem-msg-input" id="planRemMsgInp" rows="2" placeholder="Wpisz treść motywacyjną...">' + esc(cfg.customMessage || "") + '</textarea>'
    + '<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px;">'
    + '<span style="font-size:11px;color:var(--cen-text-muted);display:block;width:100%;margin-bottom:2px;">Wstaw werset motywacyjny:</span>'
    + BIBLE_REMINDER_QUOTES.map(bq => '<button type="button" class="plan-rem-quote-chip" data-rem-quote="' + esc(bq.quote + ' (' + bq.ref + ')') + '">📜 ' + esc(bq.ref) + '</button>').join("")
    + '</div>'
    + '</div>';

  container.innerHTML = html;
  _centrInicjujZdarzeniaModalaPrzypomnienia();
  openModal("modalPlanPrzypomnienie");
  _centrOdswiezStatusPrzypomnienia();
  /* v902: tresc okna zawsze od gory. Wczesniej zachowana pozycja
     przewijania (i fokus na pierwszym przelaczniku w iOS) ucinala
     gorna czesc okna — godzina byla widoczna tylko w polowie. */
  const cialo = document.querySelector("#modalPlanPrzypomnienie .cenGoalBody");
  if(cialo){
    cialo.scrollTop = 0;
    requestAnimationFrame(() => { cialo.scrollTop = 0; });
    setTimeout(() => { cialo.scrollTop = 0; }, 60);
  }
}

function _centrInicjujZdarzeniaModalaPrzypomnienia(){
  const modal = $("modalPlanPrzypomnienie");
  if(!modal || modal.dataset.remBound === "true") return;
  modal.dataset.remBound = "true";

  modal.addEventListener("click", function(ev){
    // Zapisz ustawienia
    if(ev.target.closest("#modalPlanRemZapiszBtn")){
      _centrZapiszModalPrzypomnienia();
      return;
    }
    // Wyślij testowe
    if(ev.target.closest("#modalPlanRemTestBtn")){
      _centrPrzetestujPrzypomnienie();
      return;
    }
    // Szybkie presety godziny
    const presetBtn = ev.target.closest("[data-rem-preset-time]");
    if(presetBtn){
      const timeInp = $("planRemTimeInp");
      if(timeInp) timeInp.value = presetBtn.dataset.remPresetTime;
      return;
    }
    // Szybkie presety dni tygodnia
    const quickDaysBtn = ev.target.closest("[data-rem-days-quick]");
    if(quickDaysBtn){
      const mode = quickDaysBtn.dataset.remDaysQuick;
      const dayBtns = modal.querySelectorAll(".plan-rem-day-btn");
      dayBtns.forEach(b => {
        const d = parseInt(b.dataset.remDay, 10);
        if(mode === "all") b.classList.add("active");
        else if(mode === "weekdays") b.classList.toggle("active", d >= 1 && d <= 5);
        else if(mode === "weekend") b.classList.toggle("active", d === 0 || d === 6);
        b.setAttribute("aria-pressed", b.classList.contains("active") ? "true" : "false");
      });
      _centrOdswiezStatusPrzypomnienia();
      return;
    }
    // Przełączanie poszczególnych dni tygodnia
    const dayBtn = ev.target.closest(".plan-rem-day-btn");
    if(dayBtn){
      dayBtn.classList.toggle("active");
      const activeBtns = modal.querySelectorAll(".plan-rem-day-btn.active");
      if(activeBtns.length === 0){
        dayBtn.classList.add("active"); // zapobiegaj odznaczeniu wszystkich
      }
      dayBtn.setAttribute("aria-pressed", dayBtn.classList.contains("active") ? "true" : "false");
      _centrOdswiezStatusPrzypomnienia();
      return;
    }
    // Wstawianie cytatu motywacyjnego do pola tekstowego
    const quoteBtn = ev.target.closest("[data-rem-quote]");
    if(quoteBtn){
      const msgInp = $("planRemMsgInp");
      if(msgInp){
        msgInp.value = quoteBtn.dataset.remQuote;
        msgInp.focus();
      }
      return;
    }
    // Prośba o uprawnienia do powiadomień lokalnych
    const permBtn = ev.target.closest("#planRemReqPermBtn, .plan-rem-perm-btn");
    if(permBtn){
      _centrPoprosOUprawnieniaPowiadomien();
      return;
    }
  });

  modal.addEventListener("change", function(ev){
    /* v902: wlaczenie przypomnienia albo kanalu systemowego od razu prosi
       o uprawnienia (gest uzytkownika), zamiast czekac na osobny przycisk. */
    if(ev.target && (ev.target.id === "planRemToggleInp" || ev.target.id === "planRemBrowserInp") && ev.target.checked){
      _centrPoprosOUprawnieniaPowiadomien();
    }
    if(ev.target && ["planRemToggleInp","planRemBrowserInp","planRemTimeInp"].includes(ev.target.id)){
      _centrOdswiezStatusPrzypomnienia();
    }
    if(ev.target && ev.target.id === "planRemPlanInp"){
      const targetPlanId = (ev.target.value && ev.target.value !== "auto") ? ev.target.value : (_centrAktywnyPlanId || "chrono");
      const pInfo = _centrPobierzPlanData(targetPlanId);
      const dCur = _centrWybranyDzien || _centrZnajdzBiezacyDzienPlanu(pInfo.id);
      const badge = modal.querySelector(".plan-rem-active-plan-badge");
      if(badge){
        badge.innerHTML = "<span>📖 Powiązany plan: <b>" + esc(pInfo.name) + "</b></span><span>Bieżący Dzień " + dCur + "</span>";
      }
    }
  });
}

/* v902: czytelny status w oknie: uprawnienia systemowe i najblizsze
   przypomnienie wg biezacych (takze niezapisanych) ustawien okna. */
function _centrOdswiezStatusPrzypomnienia(komunikat){
  const el = $("planRemStatus");
  if(!el) return;
  const czesci = [];
  if(komunikat) czesci.push(komunikat);
  if("Notification" in window){
    if(Notification.permission === "granted") czesci.push("Uprawnienia do powiadomień systemowych: udzielone ✓");
    else if(Notification.permission === "denied") czesci.push("Uprawnienia do powiadomień systemowych: zablokowane w ustawieniach urządzenia ✕");
    else czesci.push("Uprawnienia do powiadomień systemowych: jeszcze nieudzielone — włącz kanał albo wyślij testowe.");
  } else {
    czesci.push("Ta przeglądarka nie obsługuje powiadomień systemowych; na iPhonie/iPadzie dodaj aplikację do ekranu początkowego.");
  }
  try {
    const opis = _centrOpisNastepnegoPrzypomnienia(_centrPobierzWartosciZModalaPrzypomnienia());
    if(opis) czesci.push(opis);
  } catch(e){}
  el.textContent = czesci.join(" ");
}
async function _centrPoprosOUprawnieniaPowiadomien(){
  try {
    if("Notification" in window && Notification.permission === "default"){
      await Notification.requestPermission();
    }
  } catch(e){}
  _centrOdswiezStatusPrzypomnienia();
  const badge = document.querySelector("#modalPlanPrzypomnienie .plan-rem-badge-perm");
  if(badge && "Notification" in window){
    if(Notification.permission === "granted"){
      badge.className = "plan-rem-badge-perm granted";
      badge.textContent = "Udzielono uprawnień ✓";
      const btn = $("planRemReqPermBtn"); if(btn) btn.remove();
    } else if(Notification.permission === "denied"){
      badge.className = "plan-rem-badge-perm denied";
      badge.textContent = "Zablokowane w ustawieniach ✕";
      const btn = $("planRemReqPermBtn"); if(btn) btn.remove();
    }
  }
}

function _centrPobierzWartosciZModalaPrzypomnienia(){
  const enabledInp = $("planRemToggleInp");
  const timeInp = $("planRemTimeInp");
  const planInp = $("planRemPlanInp");
  const browserInp = $("planRemBrowserInp");
  const soundInp = $("planRemSoundInp");
  const toastInp = $("planRemToastInp");
  const smartSkipInp = $("planRemSmartSkipInp");
  const msgInp = $("planRemMsgInp");

  const dayBtns = document.querySelectorAll("#planRemDaysWrap .plan-rem-day-btn.active");
  const days = Array.from(dayBtns).map(b => parseInt(b.dataset.remDay, 10));

  return {
    enabled: enabledInp ? !!enabledInp.checked : false,
    time: timeInp && timeInp.value ? timeInp.value : "20:00",
    planId: planInp && planInp.value ? planInp.value : "auto",
    days: days.length > 0 ? days : [1, 2, 3, 4, 5, 6, 0],
    browserNotify: browserInp ? !!browserInp.checked : true,
    sound: soundInp ? !!soundInp.checked : true,
    toastNotify: toastInp ? !!toastInp.checked : true,
    smartSkipIfCompleted: smartSkipInp ? !!smartSkipInp.checked : true,
    customMessage: msgInp ? msgInp.value.trim() : ""
  };
}

function _centrZapiszModalPrzypomnienia(){
  const cfg = _centrPobierzWartosciZModalaPrzypomnienia();
  const oldCfg = _centrPobierzCfgPrzypomnienia();
  if(oldCfg.time !== cfg.time || (!oldCfg.enabled && cfg.enabled)){
    lsSet(JW_PLAN_REM_LAST_RUN, "");
  }
  _centrZapiszCfgPrzypomnienia(cfg);
  if(typeof _centrZainicjujPetlePrzypomnien === "function"){
    _centrZainicjujPetlePrzypomnien(); // petla + dokladny timer na godzine
  }
  closeModal("modalPlanPrzypomnienie");
  toast(cfg.enabled ? ("✓ Zapisano przypomnienia o czytaniu (" + cfg.time + ")") : "Zapisano ustawienia (przypomnienie wyłączone)", "ok");
  if(typeof rysujCentrum === "function") rysujCentrum();
}

function _centrOtworzModalPrzypomnienia(){
  _centrPokazModalPrzypomnienia();
}

function _centrZamknijModalPrzypomnienia(){
  closeModal("modalPlanPrzypomnienie");
}

async function _centrPrzetestujPrzypomnienie(){
  const cfg = _centrPobierzWartosciZModalaPrzypomnienia();
  _centrZapiszCfgPrzypomnienia(cfg);
  _centrZainicjujPetlePrzypomnien();
  /* v902: test dziala od razu i mowi, co sie stalo. Wczesniej przy
     nieudzielonych uprawnieniach okno przebudowywalo sie z zapisanej
     konfiguracji (niezapisane zmiany znikaly), a porazka wysylki byla cicha. */
  if("Notification" in window && Notification.permission === "default"){
    await _centrPoprosOUprawnieniaPowiadomien();
  }
  const wynik = await _centrWyslijPrzypomnienie({ isTest: true });
  if(wynik && wynik.systemowe){
    _centrOdswiezStatusPrzypomnienia("Wysłano powiadomienie testowe ✓");
  } else if(!("Notification" in window)){
    _centrOdswiezStatusPrzypomnienia("Nie wysłano: ta przeglądarka nie obsługuje powiadomień systemowych.");
  } else if(Notification.permission === "denied"){
    _centrOdswiezStatusPrzypomnienia("Nie wysłano: powiadomienia są zablokowane w ustawieniach urządzenia.");
  } else if(Notification.permission !== "granted"){
    _centrOdswiezStatusPrzypomnienia("Nie wysłano: najpierw udziel uprawnień do powiadomień.");
  } else {
    _centrOdswiezStatusPrzypomnienia("System nie pokazał powiadomienia testowego — spróbuj ponownie przy otwartej aplikacji.");
  }
}

const PlanPrzypomnieniaManager = {
  pobierz: _centrPobierzCfgPrzypomnienia,
  zapisz: _centrZapiszCfgPrzypomnienia,
  czyWlaczone: _centrCzyPrzypomnienieWlaczone,
  otworzModal: _centrPokazModalPrzypomnienia,
  pokazModal: _centrPokazModalPrzypomnienia,
  zamknijModal: _centrZamknijModalPrzypomnienia,
  zapiszModal: _centrZapiszModalPrzypomnienia,
  wyslijTest: _centrPrzetestujPrzypomnienie,
  wyslij: _centrWyslijPrzypomnienie,
  grajDzwiek: _centrZagrajDzwiekPrzypomnienia,
  inicjalizuj: _centrZainicjujPetlePrzypomnien,
  sprawdzPrzypomnienie: _centrSprawdzPrzypomnienieLoop,
  poprosOPozwolenie: async function(){
    if(!("Notification" in window)) return "unsupported";
    try {
      const p = await Notification.requestPermission();
      return p;
    } catch(e){
      return Notification.permission;
    }
  }
};
window.PlanPrzypomnieniaManager = PlanPrzypomnieniaManager;
window._centrOtworzModalPrzypomnienia = _centrPokazModalPrzypomnienia;
window._centrPokazModalPrzypomnienia = _centrPokazModalPrzypomnienia;
window._centrZamknijModalPrzypomnienia = _centrZamknijModalPrzypomnienia;
window._centrZapiszModalPrzypomnienia = _centrZapiszModalPrzypomnienia;
window._centrPrzetestujPrzypomnienie = _centrPrzetestujPrzypomnienie;
try {
  _centrInicjujZdarzeniaModalaPrzypomnienia();
  _centrZainicjujPetlePrzypomnien();
} catch(e){}


/* 2. CZYTANIE AKTYWNEGO PLANU BIBLIJNEGO */
/* v903: banner podgladu planu nieaktywnego — jasny przycisk startu
   i informacja, ze samo przegladanie planu nie uruchamia. */
function _centrBannerPodgladuPlanu(planInfo){
  const stan = _centrStanPlanu(planInfo.id);
  if(stan.aktywny) return '';
  const przycisk = stan.kod === 'niewystartowany' ? 'Rozpocznij plan'
    : stan.kod === 'przeczytany' ? 'Aktywuj ponownie' : 'Aktywuj plan';
  const opis = stan.kod === 'niewystartowany'
    ? 'Ten plan nie został jeszcze rozpoczęty. Przeglądanie go nie uruchamia i nie liczy zaległości — startuje dopiero przyciskiem obok, wyborem daty startu albo oznaczeniem dnia jako przeczytanego.'
    : stan.kod === 'przeczytany'
      ? 'Ten plan został już przeczytany. Możesz aktywować go ponownie — postęp i data startu zostaną zachowane.'
      : 'Ten plan jest nieaktywny: nie ma karty w Centrum i nie dostaje przypomnień. Postęp i data startu są zachowane.';
  return '<div class="cenPlanPodgladBanner" role="status">'
    + '<div class="cenPlanPodgladTekst"><b>👁 Podgląd planu — ' + esc(stan.label.toLowerCase()) + '.</b> ' + opis + '</div>'
    + '<button type="button" class="cenPlanPodgladBtn" data-cplan-przelacz-wybor="' + planInfo.id + '">' + przycisk + '</button>'
    + '</div>';
}
function centrWidokCzytanieChrono(){
  const planInfo = _centrPobierzPlanData(_centrAktywnyPlanId);
  const dniDone = _centrPobierzUkonczoneDni(planInfo.id);
  const totalDni = planInfo.days;
  const planList = planInfo.plan || [];
  const curDzien = Math.min(totalDni, _centrWybranyDzien || _centrZnajdzBiezacyDzienPlanu(planInfo.id));
  const planDzis = planList.find(x=>x.d===curDzien) || planList[0] || { d: 1, t: "Czytanie biblijne", f: [] };
  const doneCount = dniDone.size;
  const _stanPlanu = _centrStanPlanu(planInfo.id);
  const missedDays = _stanPlanu.aktywny
    ? planList.filter(x => x.d < curDzien && !dniDone.has(x.d)) : [];
  const pctNum = totalDni > 0 ? (doneCount / totalDni) * 100 : 0;
  const pct = pctNum.toFixed(1).replace(".", ",");
  const nastDni = planList.filter(x=>x.d > curDzien && x.d <= curDzien + 3);
  const u = (typeof pobierzNazweUzytkownika === "function") ? pobierzNazweUzytkownika() : "";

  return '<div class="cenSubHeader">'
    + '<div class="cenSubHeaderLewo">'
    + '<button type="button" class="cenSubWsteczBtn" data-cwidok="centrum">' + CEN_MODERN_ICO.chevronLeft + ' <span>Centrum</span></button>'
    + '<div class="cenSubTytulBox">'
    + '<div class="cenSubTytul">' + (u ? ('Plan czytania — ' + esc(u)) : 'Plan czytania Biblii') + '</div>'
    + '<div class="cenSubPodtytul">' + esc(planInfo.name) + ' • ' + esc(planInfo.duration || (planInfo.days + ' dni')) + '</div>'
    + '</div></div>'
    + '<div style="display:flex;align-items:center;gap:8px;">'
    + '<button type="button" class="cenHeroChangePlanBtn" data-cwidok="moje-plany" title="Wybierz plany czytania">Moje plany (' + esc(planInfo.duration || (planInfo.days + ' dni')) + ') ▾</button>'
    + '<button type="button" class="cenNaglBtnIko" data-cakcja="przypomnienie-planu" title="Przypomnienia o czytaniu Biblii" style="position:relative;">' + (CEN_MODERN_ICO.bell || '🔔') + (_centrCzyPrzypomnienieWlaczone() ? '<span class="plan-rem-active-dot" title="Przypomnienie aktywne"></span>' : '') + '</button>'
    + '<button type="button" class="cenNaglBtnIko" data-cakcja="ustawienia-planu" title="Wybór i ustawienia planów">' + CEN_MODERN_ICO.gear + '</button>'
    + '</div></div>'

    + _centrBannerPodgladuPlanu(planInfo)
    + _centrGenerujSciezkaSwiatlaHero(planInfo, dniDone, curDzien)

    + '<div class="cenChronoAkcjeRow">'
    + '<button type="button" class="cenChronoAkcjaBtn" data-cwidok="kalendarz"><span class="cenChronoIko3d">' + CEN_MODERN_ICO.calendar + '</span><span>Kalendarz / Siatka</span></button>'
    + '<button type="button" class="cenChronoAkcjaBtn" data-cwidok="lista-dni"><span class="cenChronoIko3d is-emerald">' + CEN_MODERN_ICO.list + '</span><span>Lista dni' + (missedDays.length ? ' (' + missedDays.length + ' ⚠️)' : '') + '</span></button>'
    + '<button type="button" class="cenChronoAkcjaBtn" data-cwidok="statystyki"><span class="cenChronoIko3d">' + CEN_MODERN_ICO.chart + '</span><span>Statystyki</span></button>'
    + '<button type="button" class="cenChronoAkcjaBtn" data-cwidok="statystyki" data-cstat-tab="sciezka"><span class="cenChronoIko3d is-amber"><span class="cenLanternOrb3d" style="margin:0;width:16px;height:16px;background:radial-gradient(circle at 32% 32%, #fef9c3 0%, #fbbf24 45%, #ea580c 100%);box-shadow:0 0 10px rgba(245,158,11,0.6);"></span></span><span>Ścieżka</span></button>'
    + '<button type="button" class="cenChronoAkcjaBtn" data-cakcja="przypomnienie-planu" title="Przypomnienia o czytaniu Biblii" style="position:relative;"><span class="cenChronoIko3d is-amber">' + (CEN_MODERN_ICO.bell || '🔔') + '</span><span>Przypomnij' + (_centrCzyPrzypomnienieWlaczone() ? ' •' : '') + '</span></button>'
    + '<button type="button" class="cenChronoAkcjaBtn" data-cwidok="moje-plany"><span class="cenChronoIko3d is-emerald">' + CEN_MODERN_ICO.clipboard + '</span><span>Moje plany</span></button>'
    + '<button type="button" class="cenChronoAkcjaBtn" data-cakcja="resetuj-postep-planu" title="Wyczyść postęp i zacznij plan od nowa"><span class="cenChronoIko3d is-slate" style="font-size:17px;font-weight:800;color:#475569;">↺</span><span>Od nowa</span></button>'
    + '</div>'

    + (missedDays.length > 0 ? (
        '<div class="cenZadanieCard" style="margin-bottom:14px;border:1.5px solid rgba(239,68,68,0.45);background:rgba(239,68,68,0.06);">'
        + '<div class="cenZadanieLewo">'
        + '<div class="cenZadanieIko" style="background:rgba(239,68,68,0.15);color:#ef4444;">⚠️</div>'
        + '<div><div class="cenZadanieTyt" style="color:#ef4444;">Masz ' + missedDays.length + ' ' + (missedDays.length === 1 ? 'nieprzeczytany dzień' : 'nieprzeczytane dni') + '</div>'
        + '<div class="cenZadaniePodtyt">Zaległe: ' + missedDays.slice(0, 5).map(m => 'Dzień ' + m.d).join(', ') + (missedDays.length > 5 ? '…' : '') + '</div>'
        + '</div></div>'
        + '<button type="button" class="cenZadanieBtn" style="background:#ef4444;color:#fff;" data-cwidok="lista-dni" data-clista-tab="zalegle">Zobacz zaległe ›</button>'
        + '</div>'
      ) : '')

    + (doneCount >= totalDni && totalDni > 0 ? (
        '<div class="cenZadanieCard" style="margin-bottom:14px;border:1.5px solid rgba(16,185,129,0.5);background:rgba(16,185,129,0.08);">'
        + '<div class="cenZadanieLewo">'
        + '<div class="cenZadanieIko" style="background:rgba(16,185,129,0.18);color:#10b981;">🎉</div>'
        + '<div><div class="cenZadanieTyt" style="color:#059669;">Wspaniale! Cały plan został ukończony!</div>'
        + '<div class="cenZadaniePodtyt">Przeczytano wszystkie ' + totalDni + ' dni. Możesz zresetować postęp i czytać ponownie.</div>'
        + '</div></div>'
        + '<button type="button" class="cenZadanieBtn" data-cakcja="resetuj-postep-planu" style="background:#059669;color:#fff;">↺ Zacznij od nowa</button>'
        + '</div>'
      ) : '')

    + '<div style="margin-bottom:20px;">'
    + '<div class="cenSecHeadTyt">Czytanie na dziś</div>'
    + '<div class="cenPlanTodayHero">'
    + '<div class="cenZadanieLewo" style="gap:15px;">'
    + '<div class="cenExecPed ped-blue"><div class="cenExecBook3d"></div></div>'
    + '<div>'
    + '<div class="cenZadanieTyt" style="font-size:16.5px;font-weight:800;">Dzień ' + curDzien + '</div>'
    + '<div class="cenZadaniePodtyt" style="margin-top:2px;">' + (planDzis.f ? planDzis.f.length : 0) + ' fragmenty • ' + esc(planDzis.t) + '</div>'
    + '</div></div>'
    + '<button type="button" class="cenPlanTodayBtn" data-cwidok="dzien" data-cdzien="' + curDzien + '">Otwórz dzień ' + CEN_MODERN_ICO.chevron + '</button>'
    + '</div></div>'

    + '<div>'
    + '<div class="cenSecHeadTyt">Następne dni</div>'
    + (!nastDni.length ? '<div class="cenPusto">Dotarłeś do końca planu lub to ostatni dzień! Gratulacje!</div>' : '')
    + nastDni.map(nd=>'<div class="cenRowItem" style="border-radius:16px;padding:13px 16px;box-shadow:0 6px 16px rgba(15,23,42,0.04);" data-cwidok="dzien" data-cdzien="'+nd.d+'">'
      + '<div class="cenRowLewo" style="gap:12px;">'
      + '<span class="cenPlanDayBadge3d">Dzień '+nd.d+'</span>'
      + '<div><div class="cenRowPodtyt" style="font-size:13.5px;font-weight:650;color:var(--cen-text);">'+esc(nd.t)+'</div><div class="cenRowPodtyt" style="font-size:11.5px;margin-top:2px;">'+nd.f.length+' fragmenty</div></div>'
      + '</div>'
      + '<span class="cenPozStrz">'+CEN_MODERN_ICO.chevron+'</span>'
      + '</div>').join('')
    + '</div>'

    + (function(){
        const wszystkiePlany = _centrPobierzPlany();
        const innePlanyWTok = wszystkiePlany.filter(p => p.id !== planInfo.id && _centrPobierzUkonczoneDni(p.id).size > 0);
        if(innePlanyWTok.length > 0){
          return '<div style="margin-top:24px;">'
            + '<div class="cenSecHeadTyt" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">'
            + '<span>📚 Twoje równoległe plany czytania (' + innePlanyWTok.length + ')</span>'
            + '<button type="button" class="cenHeroChangePlanBtn" data-cwidok="moje-plany" style="font-size:12px;padding:3px 10px;">Wszystkie plany ▾</button>'
            + '</div>'
            + '<div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(260px, 1fr));gap:10px;">'
            + innePlanyWTok.map(ip => {
                const dSet = _centrPobierzUkonczoneDni(ip.id);
                const cD = _centrZnajdzBiezacyDzienPlanu(ip.id);
                const pNum = ip.days > 0 ? (dSet.size / ip.days) * 100 : 0;
                return '<div class="cenRowItem" style="margin-bottom:0;flex-direction:column;align-items:stretch;gap:8px;cursor:pointer;" data-cwidok="czytanie-chronologiczne" data-cplan-otworz="' + ip.id + '" title="Przełącz na plan: ' + esc(ip.name) + '">'
                  + '<div style="display:flex;justify-content:space-between;align-items:center;">'
                  + '<div style="font-weight:700;font-size:14px;color:var(--cen-text-main);">' + esc(ip.name) + '</div>'
                  + '<span class="cenPlanDurationBadge">' + esc(ip.duration || (ip.days + ' dni')) + '</span>'
                  + '</div>'
                  + '<div style="display:flex;justify-content:space-between;font-size:12px;color:var(--cen-text-muted);">'
                  + '<span>Bieżący: Dzień ' + cD + '</span>'
                  + '<span>' + dSet.size + ' / ' + ip.days + ' dni (' + Math.round(pNum) + '%)</span>'
                  + '</div>'
                  + '<div class="cenProgressBar" style="margin:2px 0;"><div class="cenProgressFill" style="width:' + Math.min(100, Math.max(dSet.size>0?3:0, pNum)) + '%;"></div></div>'
                  + '<button type="button" class="btn primary" style="font-size:12.5px;padding:6px 12px;margin-top:2px;align-self:flex-start;" data-cwidok="czytanie-chronologiczne" data-cplan-otworz="' + ip.id + '">Przełącz na ten plan ›</button>'
                  + '</div>';
              }).join('')
            + '</div></div>';
        }
        return '<div class="cenFruitPlanBanner" style="cursor:pointer;margin-top:22px;" data-cwidok="moje-plany" title="Otwórz wybór planów czytania">'
          + '<div class="cenFruitPlanBannerLewo">'
          + '<div class="cenFruitPlanBannerIko">📚</div>'
          + '<div>'
          + '<div class="cenFruitPlanBannerTyt">Możesz czytać kilka planów równolegle!</div>'
          + '<div class="cenFruitPlanBannerSub">Chcesz czytać np. 90-dniowy plan o życiu Jezusa rano oraz równolegle plan roczny wieczorem? Każdy plan pamięta swój postęp! Kliknij, aby wybrać kolejny plan ›</div>'
          + '</div></div>'
          + '<button type="button" class="cenZadanieBtn" data-cwidok="moje-plany" style="font-size:12.5px;padding:6px 14px;">Wybierz plan ›</button>'
          + '</div>';
      })();
}

/* 3. EKRAN KONKRETNEGO DNIA */
function centrWidokDzien(dNr){
  const planInfo = _centrPobierzPlanData(_centrAktywnyPlanId);
  const planList = planInfo.plan || [];
  dNr = Math.min(planInfo.days, dNr || _centrWybranyDzien || 1);
  _centrWybranyDzien = dNr;
  const plan = planList.find(x=>x.d===dNr) || planList[0] || { d: 1, t: "Czytanie biblijne", f: [] };
  const fragiDone = _centrPobierzUkonczoneFragi();
  const dniDone = _centrPobierzUkonczoneDni(planInfo.id);
  const jestDzienUkonczony = dniDone.has(dNr);

  const isJesusPlan = (planInfo.id === "zycie-jezusa-90dni" || !!plan.etap);
  const savedGems = lsGet(KP + "CentrumGems_" + planInfo.id + "_" + dNr, "");

  // 1. Specjalny nagłówek z kartą etapu, czasu, miejsca i wersetów
  let jesusHeaderHtml = "";
  if(isJesusPlan){
    jesusHeaderHtml = '<div class="cenJesusHeader">'
      + '<div class="cenJesusBadges">'
      + '<span class="cenJesusBadge badge-etap">' + esc(plan.etap || ("Etap " + planInfo.name)) + '</span>'
      + (plan.timeLoc ? '<span class="cenJesusBadge badge-time">📍 ' + esc(plan.timeLoc) + '</span>' : '')
      + (plan.w ? '<span class="cenJesusBadge badge-verses">📜 ' + plan.w + ' wersetów</span>' : '')
      + '</div>'
      + '<div style="font-size:16px;font-weight:700;color:var(--cen-text);">' + esc(plan.t) + '</div>'
      + '</div>';
  }

  // 2. Interaktywne chipy z wersetami
  let chipsHtml = "";
  if(plan.f && plan.f.length > 0){
    chipsHtml = '<div class="cenChipsBar">'
      + plan.f.map((frag, idx) => {
          const key = planInfo.id + "_" + dNr + "_" + idx;
          const checked = fragiDone.has(key) || jestDzienUkonczony;
          const label = frag.chip || frag.r;
          return '<button type="button" class="cenVerseChip' + (checked ? ' done' : '') + '" data-copen-jw="' + esc(frag.r) + '" data-cfrag-key="' + key + '" data-cdzien="' + dNr + '" title="Otwórz ' + esc(frag.r) + ' w JW Library">'
            + '<span class="chip-ico">📖</span>'
            + '<span class="chip-text">[' + esc(label) + ']</span>'
            + (checked ? '<span class="chip-check">✓</span>' : '')
            + '</button>';
        }).join('')
      + '</div>';
  }

  // 3. Widok „Synopsy” (Porównaj relacje)
  let synopsaHtml = "";
  if(plan.synopsa && plan.synopsa.length > 1){
    synopsaHtml = '<details class="cenSynopsaCard" open>'
      + '<summary class="cenSynopsaHeader">'
      + '<span>⚖️ <b>Porównaj relacje ewangelistów (Synopsa)</b> — ' + plan.synopsa.length + ' relacje</span>'
      + '<span class="cenSynopsaArrow">▾</span>'
      + '</summary>'
      + '<div class="cenSynopsaBody">'
      + '<div class="cenSynopsaGrid">'
      + plan.synopsa.map(s => {
          return '<div class="cenSynopsaCol col-' + esc(s.b) + '">'
            + '<div class="cenSynopsaColHead">'
            + '<span class="cenSynopsaWriterTag writer-' + esc(s.b) + '">' + esc(s.writer) + '</span>'
            + '<button type="button" class="cenSynopsaRefBtn" data-copen-jw="' + esc(s.ref) + '" title="Otwórz w JW Library">' + esc(s.chip || s.ref) + ' ↗</button>'
            + '</div>'
            + '<div class="cenSynopsaNote">' + esc(s.note) + '</div>'
            + '</div>';
        }).join('')
      + '</div></div>'
      + '</details>';
  }

  // 4. Kontekst geograficzny (Mini-mapa)
  let mapHtml = "";
  if(plan.mapa){
    const mMatch = (plan.etap || "").match(/A7-([A-H])/i);
    const codeLetter = mMatch ? mMatch[1].toUpperCase() : "A";
    const a7Code = "A7-" + codeLetter;
    const a7Docids = {
      "A": 1001070207,
      "B": 1001070208,
      "C": 1001070209,
      "D": 1001070210,
      "E": 1001070211,
      "F": 1001070212,
      "G": 1001070213,
      "H": 1001070214
    };
    const docid = a7Docids[codeLetter] || 1001070207;
    const jwlMapUrl = "https://www.jw.org/finder?srcid=jwlshare&wtlocale=P&prefer=lang&docid=" + docid;
    const webMapUrl = "https://www.jw.org/pl/biblioteka/biblia/nwt/dodatki/dodatek-a7-" + codeLetter.toLowerCase() + "/";

    mapHtml = '<div class="cenMapCard">'
      + '<div class="cenMapIconBox">🗺️</div>'
      + '<div class="cenMapInfo">'
      + '<div class="cenMapTyt">' + esc(plan.mapa) + ' <span style="opacity:0.75;font-weight:400;font-size:12px;">(Dodatek ' + a7Code + ')</span></div>'
      + '<div class="cenMapLoc">Miejsca wydarzeń: <b>' + esc(plan.timeLoc || "Tereny działalności Jezusa") + '</b></div>'
      + '</div>'
      + '<div class="cenMapBtns">'
      + '<a href="' + jwlMapUrl + '" target="_blank" rel="noopener noreferrer" class="cenMapLinkBtn primary" data-copen-map-docid="' + docid + '" title="Otwórz mapę tego etapu w aplikacji JW Library">' + (CEN_MODERN_ICO.jw || '📱') + ' Otwórz mapę w JW Library (' + a7Code + ') ↗</a>'
      + '<a href="' + webMapUrl + '" target="_blank" rel="noopener noreferrer" class="cenMapLinkBtn" title="Otwórz wersję online na stronie JW.ORG">🌐 Otwórz na JW.ORG ↗</a>'
      + '</div>'
      + '</div>';
  }

  // 5. Notatnik „Klejnoty duchowe”
  let gemsHtml = "";
  if(isJesusPlan){
    gemsHtml = '<div class="cenGemsCard">'
      + '<div class="cenGemsHead">'
      + '<span>💎 <b>Klejnoty duchowe i osobiste zastosowanie</b></span>'
      + '<span style="font-size:12px;color:var(--cen-text-muted);font-weight:400;">Dzień ' + dNr + ' z ' + planInfo.days + '</span>'
      + '</div>'
      + '<div class="cenGemsPrompts">'
      + '<div>💡 <b>Czego ten fragment uczy o Jehowie i Jezusie?</b></div>'
      + '<div>🎯 <b>Jak mogę to zastosować w służbie lub życiu osobistym?</b></div>'
      + '</div>'
      + '<textarea class="cenGemsTextarea" data-cgems-day="' + dNr + '" placeholder="Zapisz swoje przemyślenia, klejnoty duchowe i wnioski z dzisiejszego czytania…">' + esc(savedGems) + '</textarea>'
      + '<div class="cenGemsFooter">'
      + '<span class="cenGemsSaveStatus" id="gemsStatus_' + dNr + '">' + (savedGems ? '✓ Zapisano automatycznie' : 'Zapisuje się na bieżąco') + '</span>'
      + '<button type="button" class="cenGemsExportNoteBtn" data-cgems-export="' + dNr + '" title="Utwórz trwałą notatkę z tymi wnioskami w aplikacji">💾 Zapisz jako notatkę studium</button>'
      + '</div>'
      + '</div>';
  }

  return '<div class="cenSubHeader">'
    + '<div class="cenSubHeaderLewo">'
    + '<button type="button" class="cenSubWsteczBtn" data-cwidok="czytanie-chronologiczne">' + CEN_MODERN_ICO.chevronLeft + ' <span>Plan czytania</span></button>'
    + '<div class="cenSubTytulBox">'
    + '<div class="cenSubTytul">Dzień ' + dNr + ' <span style="font-weight:400;opacity:0.75;font-size:0.9em;">(' + esc(planInfo.name) + ')</span></div>'
    + '<div class="cenSubPodtytul">' + (plan.f ? plan.f.length : 0) + ' fragmenty • ' + esc(plan.t) + '</div>'
    + '</div></div>'
    + '<div class="cenNaglAkcje">'
    + '<button type="button" class="cenNaglBtnIko" data-cakcja="przypomnienie-planu" title="Przypomnienia o czytaniu Biblii" style="position:relative;">' + (CEN_MODERN_ICO.bell || '🔔') + (_centrCzyPrzypomnienieWlaczone() ? '<span class="plan-rem-active-dot" title="Przypomnienie aktywne"></span>' : '') + '</button>'
    + '<button type="button" class="cenNaglBtnIko" data-cakcja="notatka-dnia" title="Dodaj notatkę">' + CEN_MODERN_ICO.note + '</button>'
    + '</div></div>'

    + jesusHeaderHtml

    + '<div style="margin-bottom:12px;">'
    + '<div class="cenSecHeadTyt" style="margin-bottom:4px;">Fragmenty do przeczytania</div>'
    + chipsHtml
    + '</div>'

    + '<div class="cenFragiLista">'
    + (plan.f || []).map((frag, idx)=>{
        const key = planInfo.id + "_" + dNr + "_" + idx;
        const checked = fragiDone.has(key) || jestDzienUkonczony;
        return '<div class="cenFragCard' + (checked ? ' done' : '') + '">'
          + '<div class="cenFragLewo">'
          + '<div class="cenFragCheck' + (checked ? ' checked' : '') + '" data-cfrag-toggle="' + key + '" data-cdzien="' + dNr + '">'
          + (checked ? CEN_MODERN_ICO.check : '')
          + '</div>'
          + '<div>'
          + '<div class="cenFragWerset">' + esc(frag.r) + '</div>'
          + '<div class="cenFragTemat">' + esc(frag.t) + '</div>'
          + '</div></div>'
          + '<div class="cenFragPrawo">'
          + '<button type="button" class="cenFragBtnJW" data-copen-jw="' + esc(frag.r) + '" data-cfrag-key="' + key + '" data-cdzien="' + dNr + '" title="Otwórz fragment w JW Library i oznacz jako przeczytany">' + CEN_MODERN_ICO.jw + ' Otwórz w JW Library</button>'
          + '<button type="button" class="cenNaglBtnIko" data-cnotatka-werset="' + esc(frag.r) + '" title="Dodaj notatkę do wersetu">' + CEN_MODERN_ICO.note + '</button>'
          + '</div>'
          + '</div>';
      }).join('')
    + '</div>'

    + synopsaHtml
    + mapHtml
    + gemsHtml

    + '<div class="cenDzienUkonczWrap">'
    + '<button type="button" class="cenDzienUkonczBtn' + (jestDzienUkonczony ? ' done' : '') + '" data-cdzien-ukoncz="' + dNr + '">'
    + (jestDzienUkonczony ? '✓ Dzień oznaczony jako przeczytany (kliknij, aby cofnąć)' : ('📖 Oznacz Dzień ' + dNr + ' jako przeczytany'))
    + '</button>'
    + '</div>';
}

/* 4. LISTA DNI */
function centrWidokListaDni(filtr, szukaj){
  filtr = filtr || _centrListaTab || "wszystkie";
  szukaj = (szukaj != null ? szukaj : _centrListaSzukaj || "").toLowerCase().trim();
  const planInfo = _centrPobierzPlanData(_centrAktywnyPlanId);
  const planList = planInfo.plan || [];
  const dniDone = _centrPobierzUkonczoneDni(planInfo.id);
  const curDzien = Math.min(planInfo.days, _centrWybranyDzien || _centrZnajdzBiezacyDzienPlanu(planInfo.id));
  const _stanLista = _centrStanPlanu(planInfo.id);
  const zalegleDni = _stanLista.aktywny
    ? planList.filter(x => x.d < curDzien && !dniDone.has(x.d)) : [];

  let filtered = planList.filter(item=>{
    const isDone = dniDone.has(item.d);
    if(filtr === "ukonczone" && !isDone) return false;
    if(filtr === "nieukonczone" && isDone) return false;
    if(filtr === "zalegle" && (isDone || item.d >= curDzien)) return false;
    if(szukaj){
      const str = ("dzień " + item.d + " " + item.t + " " + (item.f||[]).map(x=>x.r+" "+x.t).join(" ")).toLowerCase();
      if(!str.includes(szukaj)) return false;
    }
    return true;
  });

  return '<div class="cenSubHeader">'
    + '<div class="cenSubHeaderLewo">'
    + '<button type="button" class="cenSubWsteczBtn" data-cwidok="czytanie-chronologiczne">' + CEN_MODERN_ICO.chevronLeft + ' <span>Plan czytania</span></button>'
    + '<div class="cenSubTytulBox">'
    + '<div class="cenSubTytul">Lista dni czytania</div>'
    + '<div class="cenSubPodtytul">' + esc(planInfo.name) + ' • ' + planList.length + ' dni' + (zalegleDni.length ? (' • <span style="color:#ef4444;font-weight:600;">' + zalegleDni.length + ' zaległych</span>') : '') + '</div>'
    + '</div></div>'
    + '<div class="cenNaglAkcje" style="display:flex;align-items:center;gap:8px;">'
    + '<div style="position:relative;">'
    + '<input type="text" id="cenSzukajDniInp" class="cenSearchInp" placeholder="Szukaj dnia, wersetu..." value="' + esc(_centrListaSzukaj||'') + '">'
    + '</div>'
    + '<button type="button" class="cenNaglBtnIko" data-cakcja="przypomnienie-planu" title="Przypomnienia o czytaniu Biblii" style="position:relative;">' + (CEN_MODERN_ICO.bell || '🔔') + (_centrCzyPrzypomnienieWlaczone() ? '<span class="plan-rem-active-dot" title="Przypomnienie aktywne"></span>' : '') + '</button>'
    + '</div></div>'

    + _centrBannerPodgladuPlanu(planInfo)
    + '<div class="cenTabsRow">'
    + '<button type="button" class="cenTabBtn' + (filtr==="wszystkie"?' active':'') + '" data-clista-tab="wszystkie">Wszystkie (' + planList.length + ')</button>'
    + '<button type="button" class="cenTabBtn' + (filtr==="ukonczone"?' active':'') + '" data-clista-tab="ukonczone">Ukończone (' + dniDone.size + ')</button>'
    + '<button type="button" class="cenTabBtn' + (filtr==="zalegle"?' active':'') + '" data-clista-tab="zalegle" style="' + (zalegleDni.length ? 'color:#ef4444;font-weight:700;' : '') + '">⚠️ Nieprzeczytane (' + zalegleDni.length + ')</button>'
    + '<button type="button" class="cenTabBtn' + (filtr==="nieukonczone"?' active':'') + '" data-clista-tab="nieukonczone">Pozostałe (' + (planList.length - dniDone.size) + ')</button>'
    + '</div>'

    + '<div class="cenListaDniContainer">'
    + (!filtered.length ? '<div class="cenPusto">Brak dni spełniających wybrane kryteria.</div>' : '')
    + filtered.map(item=>{
        const isDone = dniDone.has(item.d);
        const isCur = item.d === curDzien;
        const isMissed = _stanLista.aktywny && !isDone && (item.d < curDzien);
        return '<div class="cenRowItem' + (isMissed ? ' is-missed' : '') + '" style="' + (isCur ? 'border-color:var(--cen-akcent);background:color-mix(in srgb, var(--cen-akcent) 8%, transparent);' : (isMissed ? 'border-left:4px solid #ef4444;background:rgba(239,68,68,0.05);' : '')) + '" data-cwidok="dzien" data-cdzien="' + item.d + '">'
          + '<div class="cenRowLewo">'
          + '<div>'
          + '<div class="cenRowTyt" style="' + (isCur ? 'color:var(--cen-akcent);font-weight:700;' : (isMissed ? 'color:#dc2626;font-weight:700;' : '')) + '">Dzień ' + item.d + (isCur ? ' (Bieżący)' : (isMissed ? ' (Nieprzeczytane)' : '')) + '</div>'
          + '<div class="cenRowPodtyt">' + (item.f ? item.f.length : 0) + ' fragmenty • ' + esc(item.t) + '</div>'
          + '</div></div>'
          + '<div style="display:flex;align-items:center;gap:10px;">'
          + (isDone
              ? '<span style="color:#10b981;display:flex;align-items:center;gap:4px;font-size:13px;font-weight:600;">' + CEN_MODERN_ICO.check + ' Ukończono</span>'
              : (isMissed
                  ? '<span class="cenBadgeMissed">⚠️ Nieprzeczytane</span>'
                  : '<span style="color:var(--cen-text-muted);font-size:12px;">Zaplanowane</span>'
                )
            )
          + '<button type="button" class="cenDzienTileBtnCheck ' + (isDone ? 'is-done' : (isMissed ? 'is-missed' : '')) + '" data-cdzien-toggle="' + item.d + '" title="' + (isDone ? 'Kliknij, aby odznaczyć' : 'Kliknij, aby oznaczyć jako przeczytane') + '">'
          + (isDone ? '✓' : '○')
          + '</button>'
          + '<span class="cenPozStrz">' + CEN_MODERN_ICO.chevron + '</span>'
          + '</div>'
          + '</div>';
      }).join('')
    + '</div>';
}

/* 5. STATYSTYKI & CELE I POSTĘP */
function centrWidokStatystyki(tab){
  tab = tab || _centrStatTab || "ogolny";
  const planInfo = _centrPobierzPlanData(_centrAktywnyPlanId);
  const planList = planInfo.plan || [];
  const dniDone = _centrPobierzUkonczoneDni(planInfo.id);
  const totalDni = planInfo.days;
  const doneCount = dniDone.size;
  const pctNum = totalDni > 0 ? (doneCount / totalDni) * 100 : 0;
  const pctStr = pctNum.toFixed(1).replace(".", ",");
  const circumference = 2 * Math.PI * 80;
  const strokeOffset = circumference - (pctNum / 100) * circumference;

  const dniArr = Array.from(dniDone).sort((a,b) => a-b);
  let _bestSer = 0, _curCh = 0, _prevD = -99;
  for(const _dd of dniArr){
    _curCh = (_dd === _prevD + 1) ? _curCh + 1 : 1;
    if(_curCh > _bestSer) _bestSer = _curCh;
    _prevD = _dd;
  }
  let _curSer = 0;
  if(dniArr.length > 0){
    const _maxD = dniArr[dniArr.length - 1];
    for(let _dd2 = _maxD; _dd2 >= 1; _dd2--){
      if(dniDone.has(_dd2)) _curSer++; else break;
    }
  }
  const _totalFragy = planList.reduce((s, day) => s + (day.f ? day.f.length : 0), 0);
  const _fragiDone = _centrPobierzUkonczoneFragi().size;

  const _nagl = '<div class="cenSubHeader">'
    + '<div class="cenSubHeaderLewo">'
    + '<button type="button" class="cenSubWsteczBtn" data-cwidok="czytanie-chronologiczne">' + CEN_MODERN_ICO.chevronLeft + ' <span>Plan czytania</span></button>'
    + '<div class="cenSubTytulBox">'
    + '<div class="cenSubTytul">Statystyki i postęp</div>'
    + '<div class="cenSubPodtytul">' + esc(planInfo.name) + ' • ' + doneCount + ' z ' + totalDni + ' dni (' + pctStr + '%)</div>'
    + '</div></div>'
    + '<div class="cenNaglAkcje">'
    + '<button type="button" class="cenNaglBtnIko" data-cakcja="przypomnienie-planu" title="Przypomnienia o czytaniu Biblii" style="position:relative;">' + (CEN_MODERN_ICO.bell || '🔔') + (_centrCzyPrzypomnienieWlaczone() ? '<span class="plan-rem-active-dot" title="Przypomnienie aktywne"></span>' : '') + '</button>'
    + '</div></div>'
    + '<div class="cenTabsRow">'
    + '<button type="button" class="cenTabBtn' + (tab==="ogolny"?' active':'') + '" data-cstat-tab="ogolny">Ogólny</button>'
    + '<button type="button" class="cenTabBtn' + (tab==="sciezka"?' active':'') + '" data-cstat-tab="sciezka">🏮 Światło na ścieżce</button>'
    + '<button type="button" class="cenTabBtn' + (tab==="ksiegi"?' active':'') + '" data-cstat-tab="ksiegi">Według sekcji</button>'
    + '<button type="button" class="cenTabBtn' + (tab==="serie"?' active':'') + '" data-cstat-tab="serie">Serie dni</button>'
    + '</div>';

  if(tab === "sciezka" || tab === "drzewo"){
    return _nagl + _centrWidokSciezkaSwiatla(planInfo, dniDone, _curSer, _bestSer);
  }

  if(tab === "ksiegi"){
    const _krok = Math.max(7, Math.floor(totalDni / 10));
    let _sHtml = '';
    for(let _s = 1; _s <= totalDni; _s += _krok){
      const _e = Math.min(_s + _krok - 1, totalDni);
      const _sd = dniArr.filter(_d => _d >= _s && _d <= _e).length;
      const _st = _e - _s + 1;
      const _sp = Math.round(_sd / _st * 100);
      _sHtml += '<div class="cenStatCard" style="flex-direction:column;align-items:stretch;gap:8px;">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;">'
        + '<span class="cenStatLabel">Dni ' + _s + '\u2013' + _e + '</span>'
        + '<span class="cenStatVal" style="font-size:14px;">' + _sd + ' / ' + _st + ' (' + _sp + '%)</span>'
        + '</div>'
        + '<div class="cenProgressBar"><div class="cenProgressFill" style="width:' + Math.max(2,_sp) + '%;background:' + (_sp===100?'#10b981':'var(--cen-akcent)') + ';"></div></div>'
        + '</div>';
    }
    return _nagl + '<div class="cenStatsGrid" style="grid-template-columns:1fr;">' + _sHtml + '</div>';
  }

  if(tab === "serie"){
    const _serArr = [];
    let _sCh = 0, _sChStart = -1;
    for(let _sd2 = 1; _sd2 <= totalDni; _sd2++){
      if(dniDone.has(_sd2)){ if(_sCh === 0) _sChStart = _sd2; _sCh++; }
      else { if(_sCh > 0) _serArr.push({ start: _sChStart, len: _sCh }); _sCh = 0; }
    }
    if(_sCh > 0) _serArr.push({ start: _sChStart, len: _sCh });
    _serArr.sort((a,b) => b.len - a.len);
    const _serHtml = _serArr.length ? _serArr.slice(0,10).map((_sr,i) => {
      const _med = i===0 ? '🏆 ' : i===1 ? '🥈 ' : i===2 ? '🥉 ' : (i+1)+'. ';
      return '<div class="cenStatCard">'
        + '<span class="cenStatLabel">' + _med + 'Dni ' + _sr.start + '\u2013' + (_sr.start+_sr.len-1) + '</span>'
        + '<span class="cenStatVal" style="color:' + (i===0?'#10b981':'var(--cen-text-muted)') + ';">' + _sr.len + ' dni</span>'
        + '</div>';
    }).join('') : '<div class="cenPusto">Brak ukończonych serii. Zacznij czytać, aby zobaczyć swój postęp!</div>';
    return _nagl
      + '<div class="cenStatCard" style="margin-bottom:16px;flex-direction:column;align-items:stretch;gap:8px;">'
      + '<div style="display:flex;justify-content:space-between;"><span class="cenStatLabel">Obecna seria</span><span class="cenStatVal" style="color:#fb923c;">' + (_curSer > 0 ? _curSer + ' dni 🔥' : 'Zacznij dzi\u015b!') + '</span></div>'
      + '<div style="display:flex;justify-content:space-between;"><span class="cenStatLabel">Najd\u0142u\u017csza seria</span><span class="cenStatVal" style="color:#10b981;">' + (_bestSer > 0 ? _bestSer + ' dni 🏆' : '\u2014') + '</span></div>'
      + '</div>'
      + '<div class="cenSecHeadTyt">Wszystkie serie</div>'
      + '<div class="cenStatsGrid">' + _serHtml + '</div>';
  }

  const ringGrad = 'conic-gradient(var(--accent, #10b981) 0% ' + Math.min(100, pctNum).toFixed(1) + '%, color-mix(in srgb, var(--border, #cbd5e1) 55%, transparent) ' + Math.min(100, pctNum).toFixed(1) + '% 100%)';
  return _nagl
    + '<div class="cenStatsShell">'
    + '<div class="cenStatRing3d" style="background:' + ringGrad + ';">'
    + '<div class="cenStatRing3dInner">'
    + '<span class="cenRadialPct">' + pctStr + '%</span>'
    + '<span class="cenRadialSub">' + doneCount + ' / ' + totalDni + ' dni<br>uko\u0144czone</span>'
    + '</div></div></div>'
    + '<div class="cenStatsGrid">'
    + '<div class="cenStatCard"><span class="cenStatLabel">Uko\u0144czone dni</span><span class="cenStatVal" style="color:var(--accent,#10b981);">' + doneCount + ' / ' + totalDni + '</span></div>'
    + '<div class="cenStatCard"><span class="cenStatLabel">Uko\u0144czone fragmenty</span><span class="cenStatVal">' + _fragiDone + ' / ' + _totalFragy + '</span></div>'
    + '<div class="cenStatCard"><span class="cenStatLabel">Obecna seria</span><span class="cenStatVal" style="color:var(--kat-bursztyn);">' + (_curSer > 0 ? _curSer + ' dni' : 'Zacznij dzi\u015b!') + '</span></div>'
    + '<div class="cenStatCard"><span class="cenStatLabel">Najd\u0142u\u017csza seria</span><span class="cenStatVal" style="color:#10b981;">' + (_bestSer > 0 ? _bestSer + ' dni' : '\u2014') + '</span></div>'
    + '</div>';
}

/* 6. KALENDARZ */
function centrWidokKalendarz(rok, mies){
  rok = rok || _centrKalRok;
  mies = (mies !== undefined) ? mies : _centrKalMies;
  const nazwyMies = ["Styczeń","Luty","Marzec","Kwiecień","Maj","Czerwiec","Lipiec","Sierpień","Wrzesień","Październik","Listopad","Grudzień"];
  const planInfo = _centrPobierzPlanData(_centrAktywnyPlanId);
  const planList = planInfo.plan || [];
  const dniDoneKal = _centrPobierzUkonczoneDni(planInfo.id);
  const curDzienKal = Math.min(planInfo.days, _centrWybranyDzien || _centrZnajdzBiezacyDzienPlanu(planInfo.id));
  const _stanKal = _centrStanPlanu(planInfo.id);
  const zalegleList = _stanKal.aktywny
    ? planList.filter(x => x.d < curDzienKal && !dniDoneKal.has(x.d)) : [];
  const tryb = _centrKalWidokTryb || "siatka";

  let zawartoscGlownaHtml = "";
  if(tryb === "siatka"){
    let kafelkiHtml = "";
    for(let d = 1; d <= planInfo.days; d++){
      const planDay = planList.find(x => x.d === d) || { d, t: "Czytanie biblijne", f: [] };
      const czyDone = dniDoneKal.has(d);
      const isCur = (d === curDzienKal);
      const isMissed = _stanKal.aktywny && !czyDone && (d < curDzienKal);

      let tileClass = "cenDzienTile";
      let badgeHtml = "";
      if(czyDone){
        tileClass += " is-done";
        badgeHtml = '<span class="cenDzienTileBadge badge-done">✓ Ukończono</span>';
      } else if(isCur){
        tileClass += " is-cur";
        badgeHtml = '<span class="cenDzienTileBadge badge-cur">◉ Dzisiaj</span>';
      } else if(isMissed){
        tileClass += " is-missed";
        badgeHtml = '<span class="cenDzienTileBadge badge-missed">⚠️ Nieprzeczytane</span>';
      } else {
        badgeHtml = '<span class="cenDzienTileBadge badge-future">⏳ Zaplanowane</span>';
      }

      const fragTekst = (planDay.f && planDay.f.length)
        ? planDay.f.map(f => f.r).join(", ")
        : (planDay.t || "");

      kafelkiHtml += '<div class="' + tileClass + '" data-cwidok="dzien" data-cdzien="' + d + '">'
        + '<div class="cenDzienTileGora">'
        + '<span class="cenDzienTileNr">Dzień ' + d + '</span>'
        + '<button type="button" class="cenDzienTileBtnCheck ' + (czyDone ? 'is-done' : (isMissed ? 'is-missed' : '')) + '" data-cdzien-toggle="' + d + '" title="' + (czyDone ? 'Odznacz ten dzień' : 'Oznacz ten dzień jako przeczytany') + '">'
        + (czyDone ? '✓' : (isMissed ? '⚠️' : '○'))
        + '</button>'
        + '</div>'
        + '<div class="cenDzienTileFragment" title="' + esc(fragTekst) + '">' + esc(fragTekst) + '</div>'
        + badgeHtml
        + '</div>';
    }

    zawartoscGlownaHtml = '<div class="cenPlanGrid90">' + kafelkiHtml + '</div>';
  } else {
    const firstDay = new Date(rok, mies, 1).getDay();
    const dniWPrzedziale = (firstDay === 0 ? 6 : firstDay - 1);
    const totalDays = new Date(rok, mies + 1, 0).getDate();

    const today = new Date();
    today.setHours(0,0,0,0);
    const startDate = _centrPobierzPlanStartDate(planInfo.id);

    let gridHtml = '';
    for(let i=0; i<dniWPrzedziale; i++){
      gridHtml += '<div class="cenKalDzienKomorka is-outside" style="opacity:0.18;"></div>';
    }
    for(let d=1; d<=totalDays; d++){
      const cellDate = new Date(rok, mies, d);
      cellDate.setHours(0,0,0,0);

      // Oblicz numer dnia planu na podstawie daty kalendarza
      const diffDays = Math.round((cellDate.getTime() - startDate.getTime()) / 86400000);
      const planDay = diffDays + 1; // 1-based dzień planu

      const isFuture = cellDate.getTime() > today.getTime();
      const isToday = cellDate.getTime() === today.getTime();
      const isPast = cellDate.getTime() < today.getTime();

      let komorkaClass = 'cenKalDzienKomorka';
      let dotClass = 'dot-future';
      let titleTxt = d + ' ' + nazwyMies[mies] + ' ' + rok;
      let canClick = false;

      if(planDay < 1){
        komorkaClass += ' is-outside';
        dotClass = 'dot-empty';
        titleTxt += ' (Przed startem planu)';
      } else if(planDay > planInfo.days){
        komorkaClass += ' is-outside';
        dotClass = 'dot-empty';
        titleTxt += ' (Po zakończeniu planu)';
      } else {
        canClick = true;
        const czyDone = dniDoneKal.has(planDay);
        titleTxt = 'Dzień planu ' + planDay + ' (' + d + ' ' + nazwyMies[mies] + ')';

        if(czyDone){
          komorkaClass += ' is-done';
          dotClass = 'dot-done';
          titleTxt += ': Ukończono ✓';
        } else if(isToday){
          komorkaClass += ' active';
          dotClass = 'dot-part';
          titleTxt += ': Czytanie na dziś ◉';
        } else if(isPast){
          komorkaClass += ' is-missed';
          dotClass = 'dot-missed';
          titleTxt += ': ⚠️ Nieprzeczytane (zaległe)';
        } else {
          // Przyszły dzień (np. grudzień, gdy dziś jest listopad) — ZAWSZE dot-future!
          dotClass = 'dot-future';
          titleTxt += ': Zaplanowane ⏳';
        }
      }

      gridHtml += '<div class="' + komorkaClass + '"'
        + (canClick ? (' data-cwidok="dzien" data-cdzien="' + planDay + '"') : '')
        + ' title="' + esc(titleTxt) + '">'
        + '<span class="cenKalDzienNr">' + d + '</span>'
        + '<span class="cenKalDzienKropka ' + dotClass + '"></span>'
        + '</div>';
    }

    zawartoscGlownaHtml = '<div class="cenKalendarzMiesiac">'
      + '<button type="button" class="cenNaglBtnIko" data-ckal-naw="-1">' + CEN_MODERN_ICO.chevronLeft + '</button>'
      + '<div class="cenKalendarzMiesiacTyt">' + nazwyMies[mies] + ' ' + rok + '</div>'
      + '<button type="button" class="cenNaglBtnIko" data-ckal-naw="1">' + CEN_MODERN_ICO.chevron + '</button>'
      + '</div>'
      + '<div class="cenKalendarzGrid">'
      + '<div class="cenKalNaglowekDnia">Pn</div><div class="cenKalNaglowekDnia">Wt</div><div class="cenKalNaglowekDnia">Śr</div>'
      + '<div class="cenKalNaglowekDnia">Cz</div><div class="cenKalNaglowekDnia">Pt</div><div class="cenKalNaglowekDnia">Sb</div><div class="cenKalNaglowekDnia">Nd</div>'
      + gridHtml
      + '</div>';
  }

  return '<div class="cenSubHeader">'
    + '<div class="cenSubHeaderLewo">'
    + '<button type="button" class="cenSubWsteczBtn" data-cwidok="czytanie-chronologiczne">' + CEN_MODERN_ICO.chevronLeft + ' <span>Plan czytania</span></button>'
    + '<div class="cenSubTytulBox">'
    + '<div class="cenSubTytul">Kalendarz i dni planu</div>'
    + '<div class="cenSubPodtytul">' + esc(planInfo.name) + ' • ' + dniDoneKal.size + ' z ' + planInfo.days + ' dni ukończonych' + (zalegleList.length ? (' • <span style="color:#ef4444;font-weight:600;">' + zalegleList.length + ' zaległych</span>') : '') + '</div>'
    + '</div></div>'
    + '<div style="display:flex;align-items:center;gap:8px;">'
    + '<button type="button" class="cenSubWsteczBtn" data-cakcja="resetuj-postep-planu" title="Wyczyść postęp i zacznij ten plan od nowa" style="color:var(--cen-text-muted);font-size:12px;padding:5px 9px;">↺ Resetuj postęp</button>'
    + '</div></div>'

    + '<div class="cenTabsRow" style="margin-bottom:12px;">'
    + '<button type="button" class="cenTabBtn' + (tryb==="siatka"?' active':'') + '" data-ckal-tryb="siatka">Siatka planu (1–' + planInfo.days + ')</button>'
    + '<button type="button" class="cenTabBtn' + (tryb==="miesiac"?' active':'') + '" data-ckal-tryb="miesiac">Widok miesiąca</button>'
    + '</div>'

    + (zalegleList.length > 0 ? (
        '<div class="cenZadanieCard" style="margin-bottom:14px;border:1.5px solid rgba(239,68,68,0.45);background:rgba(239,68,68,0.06);">'
        + '<div class="cenZadanieLewo">'
        + '<div class="cenZadanieIko" style="background:rgba(239,68,68,0.15);color:#ef4444;">⚠️</div>'
        + '<div><div class="cenZadanieTyt" style="color:#ef4444;">Masz ' + zalegleList.length + ' ' + (zalegleList.length===1?'nieprzeczytany dzień':'nieprzeczytane dni') + '</div>'
        + '<div class="cenZadaniePodtyt">Zaległe dni: ' + zalegleList.slice(0, 8).map(m=>'Dzień '+m.d).join(', ') + (zalegleList.length > 8 ? '…' : '') + '</div>'
        + '</div></div>'
        + '<button type="button" class="cenZadanieBtn" data-cwidok="dzien" data-cdzien="' + zalegleList[0].d + '" style="background:#ef4444;color:#fff;">Otwórz Dzień ' + zalegleList[0].d + ' ›</button>'
        + '</div>'
      ) : '')

    + zawartoscGlownaHtml

    + '<div class="cenKalLegenda">'
    + '<div class="cenKalLegendaItem"><span class="cenKalDzienKropka dot-done" style="margin:0;"></span> <span>Ukończone (' + dniDoneKal.size + ')</span></div>'
    + '<div class="cenKalLegendaItem"><span class="cenKalDzienKropka dot-missed" style="margin:0;"></span> <span style="color:#ef4444;font-weight:600;">⚠️ Nieprzeczytane (' + zalegleList.length + ')</span></div>'
    + '<div class="cenKalLegendaItem"><span class="cenKalDzienKropka dot-part" style="margin:0;"></span> <span>Bieżący dzień (Dzień ' + curDzienKal + ')</span></div>'
    + '<div class="cenKalLegendaItem"><span class="cenKalDzienKropka dot-future" style="margin:0;"></span> <span>Zaplanowane</span></div>'
    + '</div>';
}

/* 7. WYBÓR I ZARZĄDZANIE PLANAMI CZYTANIA (SELEKTOR PLANÓW) */
function centrWidokMojePlany(tab){
  tab = tab || _centrPlanTab || "wszystkie";
  _centrPlanTab = tab;
  const plany = _centrPobierzPlany();

  let filtered = plany.filter(p => {
    if(tab === "chrono") return p.cat === "chrono";
    if(tab === "pokolei") return p.cat === "pokolei";
    if(tab === "zbalansowany") return p.cat === "zbalansowany";
    if(tab === "temat") return p.cat === "temat";
    return true;
  });

  return '<div class="cenSubHeader">'
    + '<div class="cenSubHeaderLewo">'
    + '<button type="button" class="cenSubWsteczBtn" data-cwidok="centrum">' + CEN_MODERN_ICO.chevronLeft + ' <span>Centrum</span></button>'
    + '<div class="cenSubTytulBox">'
    + '<div class="cenSubTytul">Plany czytania Biblii</div>'
    + '<div class="cenSubPodtytul">Zaznacz plany, które mają mieć własne karty w Centrum</div>'
    + '</div></div>'
    + '<div class="cenNaglAkcje">'
    + '<button type="button" class="cenNaglBtnIko" data-cakcja="przypomnienie-planu" title="Przypomnienia o czytaniu Biblii" style="position:relative;">' + (CEN_MODERN_ICO.bell || '🔔') + (_centrCzyPrzypomnienieWlaczone() ? '<span class="plan-rem-active-dot" title="Przypomnienie aktywne"></span>' : '') + '</button>'
    + '<button type="button" class="cenNaglBtnIko" data-cakcja="nowy-plan" title="Dodaj własny plan czytania">' + CEN_MODERN_ICO.plus + '</button>'
    + '</div></div>'

    + '<div class="cenTabsRow" style="overflow-x:auto;">'
    + '<button type="button" class="cenTabBtn' + (tab==="wszystkie"?' active':'') + '" data-cplan-tab="wszystkie">Wszystkie (' + plany.length + ')</button>'
    + '<button type="button" class="cenTabBtn' + (tab==="chrono"?' active':'') + '" data-cplan-tab="chrono">Chronologiczne (1–4 lata)</button>'
    + '<button type="button" class="cenTabBtn' + (tab==="pokolei"?' active':'') + '" data-cplan-tab="pokolei">Księgi po kolei (1, 2, 3 lata)</button>'
    + '<button type="button" class="cenTabBtn' + (tab==="zbalansowany"?' active':'') + '" data-cplan-tab="zbalansowany">Pisma Hebr. i Greckie (1, 2, 3 lata)</button>'
    + '<button type="button" class="cenTabBtn' + (tab==="temat"?' active':'') + '" data-cplan-tab="temat">Pisma Greckie i Tematyczne</button>'
    + '</div>'

    + '<div class="cenFruitPlanBanner" style="margin-bottom:16px;cursor:default;">'
    + '<div class="cenFruitPlanBannerLewo">'
    + '<div class="cenFruitPlanBannerIko">💡</div>'
    + '<div>'
    + '<div class="cenFruitPlanBannerTyt">Równoległe czytanie wielu planów</div>'
    + '<div class="cenFruitPlanBannerSub">Każdy plan ma stan: <b>aktywny</b> (karta w Centrum, zaległości i przypomnienia), <b>przeczytany</b>, <b>nieaktywny</b> ◐ (dezaktywowany, z postępem) albo <b>nieaktywny</b> ○ (jeszcze nie rozpoczęty). Sam podgląd planu i lista dni niczego nie uruchamiają — plan startuje dopiero przyciskiem „Rozpocznij plan”, wyborem daty startu albo oznaczeniem dnia jako przeczytanego. Dezaktywacja usuwa kartę z Centrum i wyłącza przypomnienia, ale postęp i data startu zostają.</div>'
    + '</div></div></div>'

    + '<div class="cenPlanGrid">'
    + filtered.map(p => {
        const doneSet = _centrPobierzUkonczoneDni(p.id);
        const doneCount = doneSet.size;
        const totalDni = p.days;
        const pctNum = totalDni > 0 ? (doneCount / totalDni) * 100 : 0;
        const pct = pctNum.toFixed(1).replace(".", ",");
        const stan = _centrStanPlanu(p.id);
        const isGlowny = stan.aktywny;
        const isOtwarty = (p.id === _centrAktywnyPlanId);
        const curDzien = _centrZnajdzBiezacyDzienPlanu(p.id);
        const isDone = doneCount >= totalDni && totalDni > 0;
        const startInfo = _centrPlanStartInfo(p.id);
        const catClass = 'card-' + (p.cat || 'chrono');
        const ico = p.cat === 'pokolei' ? CEN_MODERN_ICO.book : p.cat === 'zbalansowany' ? CEN_MODERN_ICO.clipboard : p.cat === 'temat' ? CEN_MODERN_ICO.target : CEN_MODERN_ICO.calendar;

        return '<div class="cenPlanCard ' + catClass + (isGlowny ? ' active' : '') + '">'
          + '<div>'
          + '<div class="cenPlanCardHeader">'
          + '<div class="cenPlanIkoBox">' + ico + '</div>'
          + '<div class="cenPlanHeaderInfo">'
          + '<div class="cenPlanBadgeRow">'
          + '<span class="cenPlanCatBadge">' + esc(p.catName || "Plan") + '</span>'
          + '<span class="cenPlanDurationBadge">' + esc(p.duration || (p.days + ' dni')) + '</span>'
          + '<span class="cenPlanStanBadge stan-' + stan.kod + '">' + stan.ikona + ' ' + stan.label + '</span>'
          + (isOtwarty && stan.aktywny ? '<span class="cenPlanActiveBadge">★ Otwarty</span>' : '')
          + '</div>'
          + '<div class="cenPlanTyt">' + esc(p.name) + '</div>'
          + '</div></div>'

          + '<div class="cenPlanPaceRow">'
          + '<span class="cenPlanPaceTag">⚡ ' + esc(p.pace || "~1 rozdz./dzień") + '</span>'
          + '<span class="cenPlanTimeTag">' + esc(p.timeEst || "⏱ 10 min") + '</span>'
          + '</div>'

          + '<div class="cenPlanDesc">' + esc(p.desc || "") + '</div>'
          + '</div>'

          + '<div class="cenPlanCardFooter">'
          + '<div class="cenPlanProgressWrap">'
          + '<div class="cenPlanProgressMeta">'
          + '<span>Postęp: <b>' + doneCount + ' z ' + totalDni + ' dni</b> (' + pct + '%)</span>'
          + '<span>' + (isDone ? '🎉 Ukończono 100%'
              : stan.kod === 'niewystartowany' ? 'Jeszcze nie rozpoczęty'
              : !stan.aktywny ? 'Nieaktywny • następny: Dzień ' + curDzien
              : startInfo.przyszly ? 'Start: ' + esc(_centrPlanStartDataStr(startInfo.iso))
              : 'Bieżący: Dzień ' + curDzien) + '</span>'
          + '</div>'
          + '<div class="cenProgressBar"><div class="cenProgressFill" style="width:' + Math.min(100, Math.max(doneCount>0?3:0, pctNum)) + '%;"></div></div>'
          + '</div>'

          + '<label class="cenPlanCardStart"><span>Data startu</span>'
          + '<input type="date" data-cplan-start="' + p.id + '" value="' + esc(startInfo.iso) + '" aria-label="Data startu planu ' + esc(p.name) + '">'
          + (stan.kod === 'niewystartowany' ? '<span class="cenPlanCardStartHint">Wybór daty rozpoczyna plan</span>' : '')
          + '</label>'
          + '<div class="cenPlanActionsRow">'
          + (stan.aktywny
              ? '<button type="button" class="cenPlanBtnPrimary active" data-cplan-wybierz="' + p.id + '">Czytaj Dzień ' + curDzien + ' →</button>'
                + '<button type="button" class="cenPlanBtnSec" data-cplan-przelacz-wybor="' + p.id + '" title="Dezaktywuj plan — karta zniknie z Centrum, przypomnienia ustaną, postęp i data startu zostaną">Dezaktywuj</button>'
              : '<button type="button" class="cenPlanBtnPrimary" data-cplan-przelacz-wybor="' + p.id + '" title="Rozpocznij plan — dostanie kartę w Centrum i datę startu">'
                + (stan.kod === 'niewystartowany' ? 'Rozpocznij plan' : stan.kod === 'przeczytany' ? 'Aktywuj ponownie' : 'Aktywuj plan') + '</button>'
                + '<button type="button" class="cenPlanBtnSec" data-cplan-wybierz="' + p.id + '" title="Zobacz plan bez uruchamiania go">Podgląd planu</button>')
          + '<button type="button" class="cenPlanBtnSec" data-cwidok="lista-dni" data-cplan-otworz="' + p.id + '" title="Spis wszystkich dni (podgląd bez startu)">Lista dni</button>'
          + (doneCount > 0 ? '<button type="button" class="cenPlanBtnSec" data-cplan-reset="' + p.id + '" title="Zresetuj postęp tego planu">Resetuj</button>' : '')
          + '</div>'
          + '</div>'
          + '</div>';
      }).join('')
    + '</div>';
}



/* Rejestr wejsc modulu dla zaczepow w rdzeniu (index.html). */
window.__modulPlanow = {
  centrWidokCzytanieChrono, centrWidokDzien, centrWidokListaDni,
  centrWidokStatystyki, centrWidokKalendarz, centrWidokMojePlany,
  _centrPokazModalPrzypomnienia, _centrOtworzModalPrzypomnienia,
  _centrZamknijModalPrzypomnienia, _centrZapiszModalPrzypomnienia,
  _centrPrzetestujPrzypomnienie, _centrZainicjujPetlePrzypomnien
};
window.__modulPlanowGotowy = true;
