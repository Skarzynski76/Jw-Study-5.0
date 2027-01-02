/* ==========================================================================
   JW Study — modul-centrum.js (v871, etap 5 podzialu monolitu)
   Cele i nawyki (silnik, katalog szablonow, karty, kalendarz Miesiac/Rok,
   edycja celu, stoper skupienia), dashboard Centrum poza powitaniem,
   studium osobiste, organizator, statystyki i podstrony Centrum
   (projekty, kolejka, skrzynka, ostatnie, bezpieczenstwo).

   Ten plik NIE laduje sie przy starcie aplikacji. Rdzen (index.html)
   wczytuje go leniwie przy pierwszym wejsciu w widok Centrum poza
   powitaniem (cele/nawyki, pulpit, projekty...). Po pierwszym uzyciu
   service worker trzyma plik w cache urzadzenia (lista OPTIONAL
   w sw.js), wiec offline dziala jak dotad. Pierwsze otwarcie bez
   internetu pokazuje czytelny komunikat w rdzeniu.

   W rdzeniu zostaja: odczyt i zapis celow z historia (c.history,
   klucze CentrumCele_v1 / jw_centr_cele_v1 — format bez zmian),
   mini-karty nawykow na ekranie powitalnym, oznaczanie dnia nawyku
   (woła je synchronizacja czytania z planow), dzwiek, ikony CEN_IKO,
   router Centrum z placeholderem oraz loader modulu. Aktywny stoper
   skupienia zapisany w pamieci doczytuje modul w tle po starcie.
   ========================================================================== */
"use strict";
/* 7a. DUCHOWE CELE I NAWYKI — SILNIK AUDIO/CELEBRACJI, KATALOG SZABLONÓW, PERSYSTENCJA I LOGIKA */

function cenCelebration(opts){
  try {
    opts = opts || {};
    const count = opts.count || 55;
    const canvas = document.createElement("canvas");
    canvas.id = "cenCelebrationCanvas";
    canvas.style.position = "fixed";
    canvas.style.top = "0";
    canvas.style.left = "0";
    canvas.style.width = "100vw";
    canvas.style.height = "100vh";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "999999";
    document.body.appendChild(canvas);

    const w = canvas.width = window.innerWidth;
    const h = canvas.height = window.innerHeight;
    const ctx = canvas.getContext("2d");
    if(!ctx){ canvas.remove(); return; }

    const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#06b6d4", "#eab308"];
    const particles = [];
    for(let i = 0; i < count; i++){
      particles.push({
        x: w * 0.5 + (Math.random() - 0.5) * (w * 0.4),
        y: h * 0.45 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 12,
        vy: -Math.random() * 9 - 4,
        size: Math.random() * 7 + 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 10,
        opacity: 1
      });
    }

    let start = null;
    const duration = 2400;

    function step(timestamp){
      if(!start) start = timestamp;
      const elapsed = timestamp - start;
      const progress = elapsed / duration;
      ctx.clearRect(0, 0, w, h);

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.vx *= 0.985;
        p.rotation += p.vRot;
        if(progress > 0.6){
          p.opacity = Math.max(0, 1 - (progress - 0.6) / 0.4);
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      });

      if(elapsed < duration){
        requestAnimationFrame(step);
      } else {
        canvas.remove();
      }
    }
    requestAnimationFrame(step);
  } catch(e){}
}

const BIBLE_SPIRITUAL_GOALS_TEMPLATES = [
  {
    title: "Codzienne czytanie Biblii",
    desc: "Przeczytanie przynajmniej jednego rozdziału lub wyznaczonego fragmentu każdego dnia.",
    category: "czytanie",
    type: "habit",
    color: "#3b82f6",
    verse: "Jozuego 1:8",
    habitTarget: 7,
    habitTime: 15,
    habitAutoRenew: true,
    history: {}
  },
  {
    title: "Tekst dzienny i komentarz każdego poranka",
    desc: "Codzienne rozważenie wersetu dnia i komentarza z broszury „Codzienne badanie Pism”.",
    category: "czytanie",
    type: "habit",
    color: "#06b6d4",
    verse: "Dzieje 17:11",
    habitTarget: 7,
    habitTime: 10,
    habitAutoRenew: true,
    history: {}
  },
  {
    title: "Żarliwa, codzienna modlitwa",
    desc: "Znalezienie spokojnego czasu każdego dnia na szczerą i niepospieszną rozmowę z Jehową.",
    category: "modlitwa",
    type: "habit",
    color: "#a855f7",
    verse: "1 Tesaloniczan 5:17",
    habitTarget: 7,
    habitTime: 15,
    habitAutoRenew: true,
    history: {}
  },
  {
    title: "Przygotowanie do zebrań z wyprzedzeniem",
    desc: "Zaznaczanie odpowiedzi i wyszukiwanie wersetów przed zebraniem w tygodniu („Chrześcijańskie życie i służba”) oraz w weekend („Studium Strażnicy”).",
    category: "zebrania",
    type: "habit",
    color: "#ec4899",
    verse: "Hebrajczyków 10:24-25",
    habitTarget: 2,
    habitTime: 30,
    habitAutoRenew: true,
    history: {}
  },
  {
    title: "Wypowiedź na każdym zebraniu w miesiącu",
    desc: "Zgłaszanie się i budowanie zboru przemyślanymi, osobistymi komentarzami.",
    category: "zebrania",
    type: "numeric",
    color: "#f59e0b",
    current: 0,
    target: 8,
    unit: "wypowiedzi",
    verse: "Psalm 35:18"
  },
  {
    title: "Pionier pomocniczy (15 godzin)",
    desc: "Poświęcenie 15 godzin na głoszenie dobrej nowiny w wybranym miesiącu kampanii.",
    category: "sluzba",
    type: "numeric",
    color: "#10b981",
    current: 0,
    target: 15,
    unit: "godz.",
    verse: "Rzymian 12:11"
  },
  {
    title: "Pionier pomocniczy (30 godzin)",
    desc: "Poświęcenie 30 godzin na służbę kaznodziejską i dzielenie się prawdą z bliźnimi.",
    category: "sluzba",
    type: "numeric",
    color: "#059669",
    current: 0,
    target: 30,
    unit: "godz.",
    verse: "Kolosan 3:23"
  },
  {
    title: "Służba kaznodziejska co tydzień",
    desc: "Systematyczny udział w głoszeniu od domu do domu lub ze stojakiem w każdym tygodniu.",
    category: "sluzba",
    type: "habit",
    color: "#10b981",
    verse: "2 Tymoteusza 4:5",
    habitTarget: 1,
    habitTime: 60,
    habitAutoRenew: true,
    history: {}
  },
  {
    title: "Przeczytanie Chrześcijańskich Pism Greckich",
    desc: "Przeczytanie wszystkich 260 rozdziałów Ewangelii, Dziejów, Listów i Objawienia.",
    category: "czytanie",
    type: "numeric",
    color: "#3b82f6",
    current: 0,
    target: 260,
    unit: "rozdziałów",
    verse: "Jana 20:31"
  },
  {
    title: "Przeczytanie całej Biblii w rok",
    desc: "Systematyczne czytanie ~3-4 rozdziałów dziennie, by poznać całe Słowo Boże od Rodzaju do Objawienia.",
    category: "czytanie",
    type: "numeric",
    color: "#6366f1",
    current: 0,
    target: 1189,
    unit: "rozdziałów",
    verse: "Psalm 119:105"
  },
  {
    title: "Wieczór wielbienia Boga w gronie rodziny",
    desc: "Cotygodniowe studium rodzinne z dziećmi lub współmałżonkiem w przyjaznej, ciepłej atmosferze.",
    category: "studium",
    type: "habit",
    color: "#f59e0b",
    verse: "Powtórzonego Prawa 6:6-7",
    habitTarget: 1,
    habitTime: 45,
    habitAutoRenew: true,
    history: {}
  },
  {
    title: "Studium o 9 cechach owocu ducha",
    desc: "Głębokie rozważenie i zastosowanie każdego aspektu owocu ducha świętego w codziennym życiu.",
    category: "owoce",
    type: "steps",
    color: "#ea580c",
    verse: "Galatów 5:22-23",
    steps: [
      { t: "1. Miłość (agape) — niesamolubna troska o drugich", done: false },
      { t: "2. Radość — źródło wewnętrznej siły od Jehowy", done: false },
      { t: "3. Pokój — spokój serca i umysłu w próbach", done: false },
      { t: "4. Cierpliwość — wyrozumiałość i wielkoduszność wobec innych", done: false },
      { t: "5. Życzliwość — aktywne wyświadczanie dobra w zborze", done: false },
      { t: "6. Dobroć — prawe postępowanie i czyste intencje serca", done: false },
      { t: "7. Wiara — niezłomne zaufanie obietnicom Boga", done: false },
      { t: "8. Łagodność — panowanie nad emocjami i delikatność", done: false },
      { t: "9. Panowanie nad sobą — samokontrola w mowie i czynach", done: false }
    ]
  },
  {
    title: "Zapamiętanie 20 kluczowych wersetów",
    desc: "Nauka na pamięć wersetów przydatnych w służbie kaznodziejskiej i do pocieszania innych.",
    category: "studium",
    type: "numeric",
    color: "#a855f7",
    current: 0,
    target: 20,
    unit: "wersetów",
    verse: "Psalm 119:11"
  },
  {
    title: "Rozpoczęcie studium biblijnego",
    desc: "Kultywowanie zainteresowania u napotkanej osoby i rozpoczęcie regularnego studium z podręcznika.",
    category: "sluzba",
    type: "boolean",
    color: "#10b981",
    completed: false,
    verse: "Mateusza 28:19-20"
  },
  {
    title: "Odwiedzenie i zbudowanie kogoś w potrzebie",
    desc: "Odwiedziny, telefon lub serdeczna pomoc dla osoby starszej, chorej lub samotnej w zborze.",
    category: "inne",
    type: "boolean",
    color: "#f59e0b",
    completed: false,
    verse: "Jakuba 1:27"
  }
];

const _centrKategorieMap = {
  czytanie: { name: "Czytanie Biblii", icon: "📖", color: "#3b82f6" },
  modlitwa: { name: "Modlitwa", icon: "🙏", color: "#a855f7" },
  sluzba: { name: "Służba kaznodziejska", icon: "👥", color: "#10b981" },
  studium: { name: "Studium osobiste", icon: "📝", color: "#6366f1" },
  zebrania: { name: "Zebrania", icon: "🏛️", color: "#f59e0b" },
  owoce: { name: "Owoce ducha & nawyki", icon: "🍎", color: "#ea580c" },
  inne: { name: "Osobiste", icon: "🎯", color: "#06b6d4" }
};

function _centrDodajLubEdytujCel(dane){
  if(dane) _centrUsunZUsunietychCelow(dane.id, dane.title);
  const cele = _centrPobierzCele();
  if(dane.id){
    const idx = cele.findIndex(c => c.id === dane.id);
    if(idx >= 0){
      cele[idx] = { ...cele[idx], ...dane, modified: Date.now() };
      if(cele[idx].type === "habit"){
        if(!cele[idx].history || typeof cele[idx].history !== "object") cele[idx].history = {};
        cele[idx].habitTarget = Math.min(7, Math.max(1, Number(dane.habitTarget || cele[idx].habitTarget) || 7));
        cele[idx].habitDuration = Math.max(0, Number(dane.habitDuration !== undefined ? dane.habitDuration : (cele[idx].habitDuration || 0)) || 0);
        cele[idx].habitTime = Math.max(0, Number(dane.habitTime !== undefined ? dane.habitTime : (cele[idx].habitTime || 0)) || 0);
        cele[idx].habitAutoRenew = dane.habitAutoRenew !== undefined ? !!dane.habitAutoRenew : (cele[idx].habitAutoRenew !== undefined ? !!cele[idx].habitAutoRenew : true);
      }
    }
  } else {
    const newId = "cel_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5);
    const newCel = {
      title: dane.title || "Nowy cel",
      desc: dane.desc || "",
      category: dane.category || "inne",
      type: dane.type || "habit",
      color: dane.color || "#3b82f6",
      verse: dane.verse || "",
      completed: !!dane.completed,
      created: Date.now(),
      ...dane,
      id: newId
    };
    if(newCel.type === "habit"){
      if(!newCel.history) newCel.history = {};
      newCel.habitTarget = Math.min(7, Math.max(1, Number(dane.habitTarget) || 7));
      newCel.habitDuration = Math.max(0, Number(dane.habitDuration) || 0);
      newCel.habitTime = Math.max(0, Number(dane.habitTime) || 0);
      newCel.habitAutoRenew = dane.habitAutoRenew !== undefined ? !!dane.habitAutoRenew : true;
    }
    if(newCel.type === "numeric"){
      newCel.current = Number(dane.current) || 0;
      newCel.target = Number(dane.target) || 10;
      newCel.unit = dane.unit || "godz.";
    }
    if(newCel.type === "steps" && (!newCel.steps || !Array.isArray(newCel.steps))){
      newCel.steps = [];
    }
    // v887: nowy cel dodaje sie na koncu listy.
    newCel.kolejnosc = cele.reduce((m, c) => Math.max(m, (typeof c.kolejnosc === "number" ? c.kolejnosc : -1)), -1) + 1;
    newCel.modified = Date.now();
    cele.push(newCel);
    if(typeof _centrCeleTab !== "undefined" && _centrCeleTab === "ukonczone" && !newCel.completed){
      _centrCeleTab = "aktywne";
    }
  }
  _centrZapiszCele(cele);
}

function _centrUsunCel(celId){
  const cele = _centrPobierzCele();
  const cDoUsuniecia = cele.find(x => x.id === celId || (x.title && x.title === celId));
  const tytul = cDoUsuniecia ? cDoUsuniecia.title : "";
  const filtered = cele.filter(c => c.id !== celId && (!tytul || c.title !== tytul));

  if(cDoUsuniecia || celId){
    _centrDodajDoUsunietychCelow(cDoUsuniecia || { id: celId, title: tytul });
  }

  _centrZapiszCele(filtered);
  try {
    if(typeof _centrStoperStan !== "undefined" && _centrStoperStan && (_centrStoperStan.celId === celId || _centrStoperStan.celId === (cDoUsuniecia && cDoUsuniecia.id))){
      if(typeof _centrZatrzymajIUkryjStoper === "function") _centrZatrzymajIUkryjStoper();
      if(typeof closeModal === "function") closeModal("modalCelTimer");
    }
  } catch(e){}
}

function _centrPrzelaczCelUkonczony(celId){
  const cele = _centrPobierzCele();
  const c = cele.find(x => x.id === celId);
  if(c){
    c.completed = !c.completed;
    c.completedAt = c.completed ? Date.now() : null;
    c.modified = Date.now();
    _centrZapiszCele(cele);
    if(c.completed){
      cenCelebration();
      cenPlaySound("complete");
      const _uIm = (typeof userImie === "function") ? userImie() : "";
      const _prefix = _uIm ? ("🎉 Gratulacje, " + _uIm + "! ") : "🎉 Gratulacje! ";
      toast(_prefix + "Ukończono cel duchowy: „" + c.title + "”", "ok");
    } else {
      cenPlaySound("uncheck");
      toast("Przywrócono „" + c.title + "” do zakładki Aktywne ✓", "ok");
    }
  }
}

function _centrZmienLicznikCelu(celId, delta){
  const cele = _centrPobierzCele();
  const c = cele.find(x => x.id === celId);
  if(c && c.type === "numeric"){
    const prevCompleted = !!c.completed;
    c.current = Math.round(Math.max(0, (Number(c.current) || 0) + delta) * 10) / 10;
    if(c.target > 0 && c.current >= c.target){
      c.completed = true;
      c.completedAt = Date.now();
    } else {
      c.completed = false;
      c.completedAt = null;
    }
    c.modified = Date.now();
    _centrZapiszCele(cele);
    if(!prevCompleted && c.completed){
      cenCelebration();
      cenPlaySound("complete");
      const _uIm = (typeof userImie === "function") ? userImie() : "";
      const _prefix = _uIm ? ("🎉 Wspaniale, " + _uIm + "! ") : "🎉 Wspaniale! ";
      toast(_prefix + "Osiągnięto cel: „" + c.title + "” (" + c.current + "/" + c.target + " " + (c.unit || "") + ")", "ok");
    } else if(delta > 0){
      cenPlaySound("check");
    } else {
      cenPlaySound("uncheck");
    }
  }
}

function _centrPrzelaczKrokCelu(celId, stepIdx){
  const cele = _centrPobierzCele();
  const c = cele.find(x => x.id === celId);
  if(c && c.type === "steps" && Array.isArray(c.steps) && c.steps[stepIdx]){
    const prevCompleted = !!c.completed;
    c.steps[stepIdx].done = !c.steps[stepIdx].done;
    const allDone = c.steps.length > 0 && c.steps.every(s => s.done);
    c.completed = allDone;
    c.completedAt = allDone ? Date.now() : null;
    c.modified = Date.now();
    _centrZapiszCele(cele);
    if(!prevCompleted && allDone){
      cenCelebration();
      cenPlaySound("complete");
      const _uIm = (typeof userImie === "function") ? userImie() : "";
      const _prefix = _uIm ? ("🎉 Brawo, " + _uIm + "! ") : "🎉 Wspaniale! ";
      toast(_prefix + "Wszystkie etapy celu „" + c.title + "” ukończone!", "ok");
    } else if(c.steps[stepIdx].done){
      cenPlaySound("check");
    } else {
      cenPlaySound("uncheck");
    }
  }
}

function _centrPrzelaczDzienNawyku(celId, dateStr){
  const cele = _centrPobierzCele();
  const c = cele.find(x => x.id === celId);
  if(c && c.type === "habit"){
    const willBeDone = !(c.history && c.history[dateStr]);
    _centrUstawDzienNawyku(c, dateStr, willBeDone);
    _centrZapiszCele(cele);

    if(willBeDone){
      cenPlaySound("check");
      const weekProgress = _centrObliczPostepTygodniowyNawyku(c);
      const weekStreak = _centrObliczSerieTygodniowa(c);
      const streak = _centrObliczSerieNawyku(c.history);
      const habitTarget = weekProgress.target;
      const _uIm = (typeof userImie === "function") ? userImie() : "";

      if(weekProgress.doneThisWeek === habitTarget){
        cenCelebration();
        cenPlaySound("complete");
        const _pfx = _uIm ? ("🎉 Gratulacje, " + _uIm + "! ") : "🎉 Gratulacje! ";
        toast(_pfx + "Cel na ten tydzień osiągnięty (" + habitTarget + " " + (habitTarget === 1 ? "dzień" : "dni") + ")! Wspaniała konsekwencja!", "ok");
      } else if(habitTarget === 7 && streak.current > 0 && (streak.current % 7 === 0 || streak.current === 21 || streak.current === 30 || (streak.current === streak.best && streak.current >= 5))){
        cenCelebration();
        cenPlaySound("streak");
        toast("🔥 Wspaniała seria" + (_uIm ? (", " + _uIm) : "") + "! Już " + streak.current + " " + (streak.current === 1 ? "dzień" : "dni") + " z rzędu!", "ok");
      } else if(habitTarget < 7 && weekStreak.current > 0 && (weekStreak.current % 4 === 0 || (weekStreak.current === weekStreak.best && weekStreak.current >= 2))){
        cenCelebration();
        cenPlaySound("streak");
        toast("🔥 Wspaniała seria" + (_uIm ? (", " + _uIm) : "") + "! Już " + weekStreak.current + " " + (weekStreak.current === 1 ? "tydzień" : (weekStreak.current < 5 ? "tygodnie" : "tygodni")) + " z rzędu z osiągniętym celem!", "ok");
      }
    } else {
      cenPlaySound("uncheck");
    }
  }
}

function _centrObliczSerieTygodniowa(c){
  if(!c || !c.history || typeof c.history !== "object") return { current: 0, best: 0, totalWeeksMet: 0 };
  const target = Math.min(7, Math.max(1, parseInt(c.habitTarget, 10) || 7));
  
  const weekCounts = {};
  Object.keys(c.history).forEach(dStr => {
    if(c.history[dStr]){
      const wKey = _centrGetWeekKey(dStr);
      weekCounts[wKey] = (weekCounts[wKey] || 0) + 1;
    }
  });

  const curMon = _centrPobierzPoniedzialekTygodnia(new Date());
  const curWeekKey = _centrFormatujDateISO(curMon);
  const curWeekDone = weekCounts[curWeekKey] || 0;
  const curWeekMet = curWeekDone >= target;

  let totalWeeksMet = 0;
  Object.keys(weekCounts).forEach(wKey => {
    if(weekCounts[wKey] >= target) totalWeeksMet++;
  });

  let curStreak = 0;
  let checkMon = new Date(curMon.getTime());
  if(curWeekMet){
    curStreak++;
    checkMon.setDate(checkMon.getDate() - 7);
  } else {
    checkMon.setDate(checkMon.getDate() - 7);
  }

  while(true){
    const wKey = _centrFormatujDateISO(checkMon);
    if(weekCounts[wKey] && weekCounts[wKey] >= target){
      curStreak++;
      checkMon.setDate(checkMon.getDate() - 7);
    } else {
      break;
    }
  }

  const metWeeks = Object.keys(weekCounts).filter(k => weekCounts[k] >= target).sort();
  let bestStreak = 0;
  let tempStreak = 0;
  let prevTime = null;

  for(const wKey of metWeeks){
    const dTime = new Date(wKey + "T12:00:00").getTime();
    if(prevTime === null){
      tempStreak = 1;
    } else {
      const diffWeeks = Math.round((dTime - prevTime) / 604800000);
      if(diffWeeks === 1){
        tempStreak++;
      } else if(diffWeeks > 1){
        tempStreak = 1;
      }
    }
    prevTime = dTime;
    if(tempStreak > bestStreak) bestStreak = tempStreak;
  }
  bestStreak = Math.max(bestStreak, curStreak);

  return { current: curStreak, best: bestStreak, totalWeeksMet: totalWeeksMet };
}

function _centrObliczSerieNawyku(history){
  if(!history || typeof history !== "object") return { current: 0, best: 0, total: 0 };
  const doneDates = Object.keys(history).filter(k => history[k]);
  const total = doneDates.length;
  if(!total) return { current: 0, best: 0, total: 0 };

  const set = new Set(doneDates);
  let curStreak = 0;
  const now = new Date();
  
  const getStr = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  
  let checkDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let todayStr = getStr(checkDate);
  
  if(!set.has(todayStr)){
    checkDate.setDate(checkDate.getDate() - 1);
  }
  
  while(set.has(getStr(checkDate))){
    curStreak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }

  const sorted = Array.from(set).sort();
  let bestStreak = 0;
  let tempStreak = 0;
  let prevTime = null;

  for(const dStr of sorted){
    const parts = dStr.split("-").map(Number);
    const dTime = new Date(parts[0], parts[1]-1, parts[2]).getTime();
    if(prevTime === null){
      tempStreak = 1;
    } else {
      const diffDays = Math.round((dTime - prevTime) / 86400000);
      if(diffDays === 1){
        tempStreak++;
      } else if(diffDays > 1){
        tempStreak = 1;
      }
    }
    prevTime = dTime;
    if(tempStreak > bestStreak) bestStreak = tempStreak;
  }

  return { current: curStreak, best: Math.max(bestStreak, curStreak), total: total };
}

function _centrOdmianaTygodni(n){
  if(n === 1) return "tydzień";
  const rem10 = n % 10;
  const rem100 = n % 100;
  if(rem10 >= 2 && rem10 <= 4 && (rem100 < 10 || rem100 >= 20)) return "tygodnie";
  return "tygodni";
}

function _centrOdmianaDni(n){
  return n === 1 ? "dzień" : "dni";
}


/* v861: przełącznik Miesiąc/Rok w kalendarzu nawyku. Historia dni jest
   zapisywana od dawna w c.history ({"RRRR-MM-DD": true}) i jedzie
   z synchronizacją celów, więc widok roku pokazuje też przeszłe miesiące
   bez zmiany formatu danych. */
function _centrKalWidokSegHtml(){
  const w = _centrHabitKalWidok === "rok" ? "rok" : "miesiac";
  return '<div class="cenKalWidokSeg" role="tablist" aria-label="Widok kalendarza nawyku">'
    + '<button type="button" role="tab" aria-selected="' + (w === "miesiac") + '" class="' + (w === "miesiac" ? "on" : "") + '" data-cel-kal-widok="miesiac">Miesiąc</button>'
    + '<button type="button" role="tab" aria-selected="' + (w === "rok") + '" class="' + (w === "rok" ? "on" : "") + '" data-cel-kal-widok="rok">Rok</button>'
    + '</div>';
}

/* Podsumowanie roku nawyku: wykonane dni, dni, które już minęły w tym roku
   (dla lat przeszłych cały rok), procent i liczniki per miesiąc. */
function _centrPodsumowanieRokuNawyku(history, year){
  const now = new Date();
  const dniWRoku = ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0) ? 366 : 365;
  let minelo = dniWRoku;
  if(year === now.getFullYear()){
    minelo = Math.floor((new Date(year, now.getMonth(), now.getDate()) - new Date(year, 0, 0)) / 86400000);
  } else if(year > now.getFullYear()){
    minelo = 0;
  }
  const perMiesiac = new Array(12).fill(0);
  let wykonane = 0;
  if(history && typeof history === "object"){
    Object.keys(history).forEach(k => {
      if(!history[k]) return;
      const cz = k.split("-");
      if(parseInt(cz[0], 10) !== year) return;
      const m = parseInt(cz[1], 10) - 1;
      if(m >= 0 && m < 12){ perMiesiac[m]++; wykonane++; }
    });
  }
  const pct = minelo > 0 ? Math.round((wykonane / minelo) * 100) : 0;
  return { wykonane: wykonane, minelo: minelo, dniWRoku: dniWRoku, pct: pct, perMiesiac: perMiesiac };
}

function _centrPokazRokNawyku(c, color, year){
  const nazwyMiesiecy = ["Styczeń","Luty","Marzec","Kwiecień","Maj","Czerwiec","Lipiec","Sierpień","Wrzesień","Październik","Listopad","Grudzień"];
  const now = new Date();
  const pod = _centrPodsumowanieRokuNawyku(c.history, year);
  const streakInfo = _centrObliczSerieNawyku(c.history);
  const habitTarget = Math.min(7, Math.max(1, parseInt(c.habitTarget, 10) || 7));
  const isDaily = (habitTarget === 7);
  const weekStreak = _centrObliczSerieTygodniowa(c);
  const streakBest = isDaily ? streakInfo.best : weekStreak.best;
  const streakUnitBest = isDaily ? "dni" : _centrOdmianaTygodni(streakBest);
  const isCurrentYear = (now.getFullYear() === year);
  const dzisStr = _centrFormatujDateISO(now);

  let miesiaceHtml = '';
  for(let m = 0; m < 12; m++){
    const dniWMies = new Date(year, m + 1, 0).getDate();
    const firstDow = (new Date(year, m, 1).getDay() + 6) % 7;
    let dniHtml = '';
    for(let i = 0; i < firstDow; i++) dniHtml += '<span class="cenKalRokDzien pusty"></span>';
    for(let d = 1; d <= dniWMies; d++){
      const dStr = year + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
      const done = !!(c.history && c.history[dStr]);
      const cls = "cenKalRokDzien" + (done ? " done" : "") + (dStr === dzisStr ? " dzis" : "") + (dStr > dzisStr ? " przyszly" : "");
      dniHtml += '<span class="' + cls + '" title="' + dStr + (done ? " — wykonano ✓" : "") + '"></span>';
    }
    miesiaceHtml += '<button type="button" class="cenKalRokMies' + (isCurrentYear && now.getMonth() === m ? " biezacy" : "") + '" data-cel-kal-miesiac="' + m + '" title="Otwórz ' + nazwyMiesiecy[m] + ' ' + year + '">'
      + '<span class="cenKalRokMiesNag"><span class="cenKalRokMiesNazwa">' + nazwyMiesiecy[m] + '</span>'
      + '<span class="cenKalRokMiesLicznik">' + pod.perMiesiac[m] + ' / ' + dniWMies + '</span></span>'
      + '<span class="cenKalRokDni">' + dniHtml + '</span>'
      + '</button>';
  }

  return '<div class="cenCelKalStatsGrid">'
    + '<div class="cenCelKalStatBox"><span class="cenCelKalStatVal" style="color:' + color + ';">' + pod.wykonane + ' <small style="font-size:11px;font-weight:600;opacity:0.75;">/ ' + pod.minelo + '</small></span><span class="cenCelKalStatLbl">W ' + year + ' roku (' + pod.pct + '%)</span></div>'
    + '<div class="cenCelKalStatBox"><span class="cenCelKalStatVal" style="color:#f59e0b;">🔥 ' + (isDaily ? streakInfo.current : weekStreak.current) + ' <small style="font-size:11px;font-weight:600;opacity:0.75;">' + (isDaily ? _centrOdmianaDni(streakInfo.current) : _centrOdmianaTygodni(weekStreak.current)) + '</small></span><span class="cenCelKalStatLbl">Bieżąca seria (' + (isDaily ? 'dni' : 'tyg.') + ')</span></div>'
    + '<div class="cenCelKalStatBox"><span class="cenCelKalStatVal" style="color:#10b981;">🏆 ' + streakBest + ' <small style="font-size:11px;font-weight:600;opacity:0.75;">' + streakUnitBest + '</small></span><span class="cenCelKalStatLbl">Najdłuższa seria</span></div>'
    + '<div class="cenCelKalStatBox"><span class="cenCelKalStatVal" style="color:#8b5cf6;">✨ ' + streakInfo.total + ' <small style="font-size:11px;font-weight:600;opacity:0.75;">dni</small></span><span class="cenCelKalStatLbl">Łącznie wykonano</span></div>'
    + '</div>'
    + '<div class="cenCelKalMiesBar">'
    + '<button type="button" class="btn" data-cel-kal-rok-prev="1" style="font-size:12px;padding:5px 10px;border-radius:8px;">◀ Poprzedni rok</button>'
    + '<div class="cenCelKalMiesTyt"><span>' + year + '</span></div>'
    + '<div style="display:flex;gap:6px;align-items:center;">'
    + '<button type="button" class="btn' + (isCurrentYear ? ' primary' : '') + '" data-cel-kal-rok-today="1" style="font-size:12px;padding:5px 10px;border-radius:8px;">Bieżący</button>'
    + '<button type="button" class="btn" data-cel-kal-rok-next="1" style="font-size:12px;padding:5px 10px;border-radius:8px;">Następny rok ▶</button>'
    + '</div></div>'
    + '<div class="cenKalRokSiatka" style="--cel-color:' + color + ';">' + miesiaceHtml + '</div>'
    + '<div style="display:flex;align-items:center;justify-content:center;gap:14px;font-size:11.5px;color:var(--cen-text-muted);margin-top:10px;padding:8px 12px;background:var(--cen-btn-bg);border:1px solid var(--cen-card-border);border-radius:10px;flex-wrap:wrap;">'
    + '<span style="display:inline-flex;align-items:center;gap:5px;"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:' + color + ';"></span> Wykonano</span>'
    + '<span style="display:inline-flex;align-items:center;gap:5px;"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:var(--cen-card-bg);border:1px solid var(--cen-card-border);"></span> Brak</span>'
    + '<span>Dotknij miesiąca, aby otworzyć jego kalendarz</span>'
    + '</div>';
}

/* Kalendarz miesięczny nawyku w modalCelKalendarz */
function _centrPokazKalendarzNawyku(celId, year, month){
  const cele = _centrPobierzCele();
  const c = cele.find(x => x.id === celId);
  if(!c) return;

  const now = new Date();
  if(year === undefined || year === null) year = (_centrHabitKalRok !== undefined && _centrHabitKalRok !== null) ? _centrHabitKalRok : now.getFullYear();
  if(month === undefined || month === null) month = (_centrHabitKalMies !== undefined && _centrHabitKalMies !== null) ? _centrHabitKalMies : now.getMonth();

  _centrHabitKalCelId = c.id;
  _centrHabitKalRok = year;
  _centrHabitKalMies = month;

  const cat = _centrKategorieMap[c.category] || { name: "Nawyk", icon: "🔥", color: "#3b82f6" };
  const color = c.color || cat.color || "#3b82f6";

  const modal = $("modalCelKalendarz");
  if(!modal) return;
  modal.style.setProperty("--cel-color", color);

  const iconBadge = $("modalCelKalIconBadge");
  if(iconBadge){
    iconBadge.textContent = cat.icon || "📅";
    iconBadge.style.setProperty("--goal-color", color);
  }
  const kicker = $("modalCelKalKicker");
  if(kicker){
    kicker.textContent = "✦ KALENDARZ NAWYKU • " + cat.name.toUpperCase();
    kicker.style.color = color;
  }
  const habitTime = parseInt(c.habitTime, 10) || 0;
  const habitDuration = parseInt(c.habitDuration, 10) || 0;

  const tytul = $("modalCelKalTytul");
  if(tytul) tytul.textContent = c.title || "Historia nawyku";
  const sub = $("modalCelKalSub");
  if(sub){
    const timeTxt = (habitTime > 0) ? " • ⏱️ Sesja: " + habitTime + " min" : "";
    const durTxt = (habitDuration > 0) ? " • 🏆 Wyzwanie: " + habitDuration + " dni" : " • 🔄 Cykl: 7 dni";
    sub.textContent = (c.verse ? "📖 " + c.verse + (c.desc ? " — " + c.desc : "") : (c.desc || "Kliknij dowolny dzień, aby zaznaczyć lub cofnąć wykonanie nawyku")) + timeTxt + durTxt;
  }

  const nazwyMiesiecy = [
    "Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec",
    "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"
  ];
  const nazwaMiesiaca = nazwyMiesiecy[month] || "";

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDow = (new Date(year, month, 1).getDay() + 6) % 7; // 0 = Poniedziałek, 6 = Niedziela

  const isCurrentMonth = (now.getFullYear() === year && now.getMonth() === month);
  const todayDayNum = now.getDate();

  let doneThisMonth = 0;
  for(let d = 1; d <= daysInMonth; d++){
    const dStr = year + "-" + String(month + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
    if(c.history && c.history[dStr]) doneThisMonth++;
  }
  const monthPct = daysInMonth > 0 ? Math.round((doneThisMonth / daysInMonth) * 100) : 0;

  const streakInfo = _centrObliczSerieNawyku(c.history);
  const habitTarget = Math.min(7, Math.max(1, parseInt(c.habitTarget, 10) || 7));
  const isDaily = (habitTarget === 7);
  const weekProgress = _centrObliczPostepTygodniowyNawyku(c);
  const weekStreak = _centrObliczSerieTygodniowa(c);

  const streakCurrent = isDaily ? streakInfo.current : weekStreak.current;
  const streakBest = isDaily ? streakInfo.best : weekStreak.best;
  const streakUnitCurrent = isDaily ? _centrOdmianaDni(streakCurrent) : _centrOdmianaTygodni(streakCurrent);
  const streakUnitBest = isDaily ? "dni" : _centrOdmianaTygodni(streakBest);

  const dniNaglowki = ["Pn", "Wt", "Śr", "Cz", "Pt", "Sb", "Nd"];
  const headCellsHtml = dniNaglowki.map(dn => '<div class="cenCelKalHeadCell">' + dn + '</div>').join('');

  let emptyCellsHtml = '';
  for(let i = 0; i < firstDow; i++){
    emptyCellsHtml += '<div class="cenKalCelEmpty"></div>';
  }

  let dayCellsHtml = '';
  for(let d = 1; d <= daysInMonth; d++){
    const dStr = year + "-" + String(month + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
    const isDone = !!(c.history && c.history[dStr]);
    const isToday = (isCurrentMonth && d === todayDayNum);

    dayCellsHtml += '<button type="button" class="cenKalCelCell' + (isToday ? ' today' : '') + (isDone ? ' done' : '') + '" data-cel-kal-toggle="' + dStr + '" title="' + dStr + (isToday ? ' (Dzisiaj)' : '') + (isDone ? ' — Kliknij, aby odznaczyć' : ' — Kliknij, aby zaznaczyć') + '">'
      + '<span class="cenKalCelNum">' + d + '</span>'
      + '<span class="cenKalCelIko">' + (isDone ? '✓' : (isToday ? '•' : '')) + '</span>'
      + '</button>';
  }

  const bodyEl = $("modalCelKalBody");
  if(bodyEl && _centrHabitKalWidok === "rok"){
    bodyEl.innerHTML = _centrKalWidokSegHtml() + _centrPokazRokNawyku(c, color, year);
  } else if(bodyEl){
    bodyEl.innerHTML = _centrKalWidokSegHtml() + '<div class="cenCelKalStatsGrid">'
      + '<div class="cenCelKalStatBox">'
      + '<span class="cenCelKalStatVal" style="color:' + color + ';">' + doneThisMonth + ' <small style="font-size:11px;font-weight:600;opacity:0.75;">/ ' + daysInMonth + '</small></span>'
      + '<span class="cenCelKalStatLbl">W tym miesiącu (' + monthPct + '%)</span>'
      + '</div>'
      + '<div class="cenCelKalStatBox">'
      + '<span class="cenCelKalStatVal" style="color:#f59e0b;">🔥 ' + streakCurrent + ' <small style="font-size:11px;font-weight:600;opacity:0.75;">' + streakUnitCurrent + '</small></span>'
      + '<span class="cenCelKalStatLbl">Bieżąca seria (' + (isDaily ? 'dni' : 'tyg.') + ')</span>'
      + '</div>'
      + '<div class="cenCelKalStatBox">'
      + '<span class="cenCelKalStatVal" style="color:#10b981;">🏆 ' + streakBest + ' <small style="font-size:11px;font-weight:600;opacity:0.75;">' + streakUnitBest + '</small></span>'
      + '<span class="cenCelKalStatLbl">Najdłuższa seria</span>'
      + '</div>'
      + '<div class="cenCelKalStatBox">'
      + '<span class="cenCelKalStatVal" style="color:#8b5cf6;">✨ ' + (isDaily ? streakInfo.total : weekStreak.totalWeeksMet) + ' <small style="font-size:11px;font-weight:600;opacity:0.75;">' + (isDaily ? 'dni' : _centrOdmianaTygodni(weekStreak.totalWeeksMet)) + '</small></span>'
      + '<span class="cenCelKalStatLbl">' + (isDaily ? 'Łącznie wykonano' : 'Zrealizowane tyg. (' + streakInfo.total + ' dni)') + '</span>'
      + '</div>'
      + '</div>'

      + '<div class="cenCelKalMiesBar">'
      + '<button type="button" class="btn" data-cel-kal-prev="1" style="font-size:12px;padding:5px 10px;border-radius:8px;">◀ Poprzedni</button>'
      + '<div class="cenCelKalMiesTyt">'
      + '<span>' + nazwaMiesiaca + ' ' + year + '</span>'
      + '</div>'
      + '<div style="display:flex;gap:6px;align-items:center;">'
      + '<button type="button" class="btn' + (isCurrentMonth ? ' primary' : '') + '" data-cel-kal-today="1" style="font-size:12px;padding:5px 10px;border-radius:8px;">Bieżący</button>'
      + '<button type="button" class="btn" data-cel-kal-next="1" style="font-size:12px;padding:5px 10px;border-radius:8px;">Następny ▶</button>'
      + '<button type="button" class="btn" data-cel-timer="' + c.id + '" style="font-size:12px;padding:5px 10px;border-radius:8px;border-color:color-mix(in srgb, ' + color + ' 35%, var(--border-soft));color:' + color + ';font-weight:700;" title="Uruchom stoper / minutnik sesji">⏱️ Stoper</button>'
      + '</div>'
      + '</div>'

      + '<div class="cenCelKalGrid" style="--cel-color:' + color + ';">'
      + headCellsHtml
      + emptyCellsHtml
      + dayCellsHtml
      + '</div>'

      + '<div style="background:var(--cen-btn-bg);border:1px solid var(--cen-card-border);border-radius:14px;padding:12px 14px;margin-top:12px;">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-bottom:6px;gap:8px;flex-wrap:wrap;">'
      + '<span style="font-weight:700;color:var(--cen-text);display:inline-flex;align-items:center;gap:6px;">'
      + '<span>🎯 Cel w bieżącym tygodniu:</span>'
      + '<b style="color:' + color + ';">' + weekProgress.doneThisWeek + ' / ' + habitTarget + ' ' + (habitTarget === 1 ? 'dzień' : 'dni') + '</b>'
      + '</span>'
      + '<span style="font-size:11.5px;color:var(--cen-text-muted);font-weight:600;">'
      + (weekProgress.isTargetMet ? '<span style="color:#10b981;font-weight:700;">🎉 Cel osiągnięty!</span> • ' : '')
      + (!isDaily && weekStreak.totalWeeksMet > 0 ? '🏆 Zrealizowano: <b>' + weekStreak.totalWeeksMet + ' ' + _centrOdmianaTygodni(weekStreak.totalWeeksMet) + '</b> • ' : '')
      + weekProgress.pct + '%'
      + '</span>'
      + '</div>'
      + '<div class="cenProgressBar" style="height:8px;border-radius:6px;"><div class="cenProgressFill" style="width:' + weekProgress.pct + '%;background:' + (weekProgress.isTargetMet ? '#10b981' : color) + ';border-radius:6px;"></div></div>'
      + '</div>'

      + (habitDuration > 0 ? (
        '<div style="background:var(--cen-btn-bg);border:1px solid var(--cen-card-border);border-radius:14px;padding:12px 14px;margin-top:10px;">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-bottom:6px;gap:8px;flex-wrap:wrap;">'
        + '<span style="font-weight:700;color:var(--cen-text);display:inline-flex;align-items:center;gap:6px;">'
        + '<span>🏆 Wyzwanie nawyku (' + habitDuration + ' dni):</span>'
        + '<b style="color:' + (streakInfo.total >= habitDuration ? '#10b981' : color) + ';">' + streakInfo.total + ' / ' + habitDuration + ' dni</b>'
        + '</span>'
        + '<span style="font-size:11.5px;color:var(--cen-text-muted);font-weight:600;">'
        + (streakInfo.total >= habitDuration ? '<span style="color:#10b981;font-weight:700;">🎉 Wyzwanie zrealizowane!</span> • ' : '')
        + Math.min(100, Math.round((streakInfo.total / habitDuration) * 100)) + '%'
        + '</span>'
        + '</div>'
        + '<div class="cenProgressBar" style="height:8px;border-radius:6px;"><div class="cenProgressFill" style="width:' + Math.min(100, Math.round((streakInfo.total / habitDuration) * 100)) + '%;background:' + (streakInfo.total >= habitDuration ? '#10b981' : color) + ';border-radius:6px;"></div></div>'
        + '</div>'
      ) : '')

      + '<div style="display:flex;align-items:center;justify-content:center;gap:14px;font-size:11.5px;color:var(--cen-text-muted);margin-top:10px;padding:8px 12px;background:var(--cen-btn-bg);border:1px solid var(--cen-card-border);border-radius:10px;flex-wrap:wrap;">'
      + '<span style="display:inline-flex;align-items:center;gap:5px;"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:' + color + ';"></span> Wykonano (✓)</span>'
      + '<span style="display:inline-flex;align-items:center;gap:5px;"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:var(--cen-card-bg);border:1px solid var(--cen-card-border);"></span> Brak</span>'
      + '<span style="display:inline-flex;align-items:center;gap:5px;"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:var(--cen-card-bg);box-shadow:0 0 0 2px ' + color + ';"></span> Dzisiaj (•)</span>'
      + '<button type="button" class="cenCelKalBtn" data-cel-timer="' + c.id + '" style="font-weight:700;color:' + color + ';cursor:pointer;" title="Uruchom sesję skupienia">⏱️ ' + (habitTime > 0 ? ('Sesja: ' + habitTime + ' min') : 'Stoper skupienia') + '</button>'
      + (habitDuration > 0 ? '<span style="display:inline-flex;align-items:center;gap:4px;color:var(--cen-text);font-weight:600;">🏆 Wyzwanie: <b>' + streakInfo.total + '/' + habitDuration + ' dni</b></span>' : '<span style="display:inline-flex;align-items:center;gap:4px;color:var(--cen-text-muted);font-weight:600;">🔄 Cykl: 7 dni</span>')
      + '</div>';
  }

  const footerStats = $("modalCelKalFooterStats");
  if(footerStats){
    const timeBadge = '<button type="button" class="cenCelKalBtn" data-cel-timer="' + c.id + '" style="cursor:pointer;" title="Uruchom stoper skupienia dla tego celu">⏱️ ' + (habitTime > 0 ? ('Sesja: ' + habitTime + ' min') : 'Stoper') + '</button>';
    const chalBadge = habitDuration > 0
      ? '<span>🏆 Wyzwanie: <b>' + streakInfo.total + ' / ' + habitDuration + ' dni</b></span>'
      : '<span>🔄 Odnawia się co tydzień</span>';
    if(isDaily){
      footerStats.innerHTML = '<span style="display:inline-flex;align-items:center;gap:4px;color:#f59e0b;font-weight:700;">🔥 ' + streakInfo.current + ' ' + _centrOdmianaDni(streakInfo.current) + ' z rzędu</span>'
        + '<span>🏆 Rekord: <b>' + streakInfo.best + ' dni</b></span>'
        + '<span>🎯 W tym tygodniu: <b>' + weekProgress.doneThisWeek + ' / 7 dni</b>' + (weekProgress.isTargetMet ? ' (🎉 Osiągnięty)' : '') + '</span>'
        + chalBadge
        + timeBadge;
    } else {
      footerStats.innerHTML = '<span style="display:inline-flex;align-items:center;gap:4px;color:#f59e0b;font-weight:700;">🔥 ' + weekStreak.current + ' ' + _centrOdmianaTygodni(weekStreak.current) + ' z rzędu</span>'
        + '<span>🏆 Rekord: <b>' + weekStreak.best + ' ' + _centrOdmianaTygodni(weekStreak.best) + '</b></span>'
        + '<span>🎯 W tym tygodniu: <b>' + weekProgress.doneThisWeek + ' / ' + habitTarget + ' dni</b>' + (weekProgress.isTargetMet ? ' (🎉 Osiągnięty)' : '') + '</span>'
        + chalBadge
        + timeBadge;
    }
  }

  /* v900: kalendarz nie ma pol tekstowych, wiec pomiar klawiatury z
     poprzedniego ekranu nie moze zmniejszac okna (na iPadzie zawyzone
     --kb splaszczalo modal do linii na srodku rozmytego tla). */
  document.documentElement.style.setProperty("--kb", "0px");
  document.documentElement.classList.remove("kb-open", "kb-hw-bar");
  openModal("modalCelKalendarz");
  const pudloKal = modal.querySelector(".cenGoalModal");
  if(pudloKal && pudloKal.getBoundingClientRect().height < 240){
    pudloKal.style.setProperty("height", "min(calc(100dvh - 20px), 980px)", "important");
  }
}

function _centrPrzelaczDzienWKalendarzu(celId, dateStr, ev){
  const cele = _centrPobierzCele();
  const c = cele.find(x => x.id === celId);
  if(!c || c.type !== "habit") return;

  const willBeDone = !(c.history && c.history[dateStr]);
  _centrUstawDzienNawyku(c, dateStr, willBeDone);

  _centrZapiszCele(cele);

  if(willBeDone){
    cenPlaySound("check");
    const habitTarget = Math.min(7, Math.max(1, parseInt(c.habitTarget, 10) || 7));
    const isDaily = (habitTarget === 7);
    const weekProgress = _centrObliczPostepTygodniowyNawyku(c);
    const weekStreak = _centrObliczSerieTygodniowa(c);
    const dayStreak = _centrObliczSerieNawyku(c.history);

    if(weekProgress.doneThisWeek === habitTarget){
      cenCelebration();
      cenPlaySound("complete");
      toast(isDaily ? "🎉 Brawo! Wszystkie 7 dni w tym tygodniu zrealizowane!" : "🎉 Wspaniale! Cel na ten tydzień osiągnięty (" + habitTarget + "/" + habitTarget + " dni)! Gratulacje!", "ok");
    } else if(isDaily && dayStreak.current > 0 && (dayStreak.current % 7 === 0 || dayStreak.current === 21 || dayStreak.current === 30 || (dayStreak.current === dayStreak.best && dayStreak.current >= 5))){
      cenCelebration();
      cenPlaySound("streak");
      toast("🔥 Wspaniała seria! Już " + dayStreak.current + " " + _centrOdmianaDni(dayStreak.current) + " z rzędu!", "ok");
    } else if(!isDaily && weekStreak.current > 0 && (weekStreak.current % 4 === 0 || (weekStreak.current === weekStreak.best && weekStreak.current >= 2))){
      cenCelebration();
      cenPlaySound("streak");
      toast("🔥 Wspaniała seria! Już " + weekStreak.current + " " + _centrOdmianaTygodni(weekStreak.current) + " z rzędu z osiągniętym celem!", "ok");
    }
  } else {
    cenPlaySound("uncheck");
  }

  _centrPokazKalendarzNawyku(celId, _centrHabitKalRok, _centrHabitKalMies);
  if(typeof rysujCentrum === "function") rysujCentrum();
}

function _centrZmienMiesiacKalendarza(delta){
  if(delta === 0){
    const now = new Date();
    _centrHabitKalRok = now.getFullYear();
    _centrHabitKalMies = now.getMonth();
  } else {
    _centrHabitKalMies += delta;
    if(_centrHabitKalMies < 0){
      _centrHabitKalMies = 11;
      _centrHabitKalRok--;
    } else if(_centrHabitKalMies > 11){
      _centrHabitKalMies = 0;
      _centrHabitKalRok++;
    }
  }
  if(_centrHabitKalCelId){
    _centrPokazKalendarzNawyku(_centrHabitKalCelId, _centrHabitKalRok, _centrHabitKalMies);
  }
}

function _centrObliczStatusTerminu(deadlineStr, isDone){
  if(!deadlineStr) return null;
  const parts = deadlineStr.split("-");
  if(parts.length !== 3) return null;
  const target = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  if(isNaN(target.getTime())) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - today.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  const displayDate = target.toLocaleDateString("pl-PL", { day: "numeric", month: "short" });
  if(isDone){
    return { text: "📅 " + displayDate, color: "#10b981", bg: "rgba(16,185,129,0.12)" };
  }
  if(diffDays < 0){
    const daysLate = Math.abs(diffDays);
    return { text: "⚠️ " + daysLate + " " + _centrOdmianaDni(daysLate) + " po terminie", color: "#ef4444", bg: "rgba(239,68,68,0.15)" };
  } else if(diffDays === 0){
    return { text: "⏰ Dziś termin", color: "#f59e0b", bg: "rgba(245,158,11,0.18)" };
  } else if(diffDays === 1){
    return { text: "⏳ Jutro (" + displayDate + ")", color: "#3b82f6", bg: "rgba(59,130,246,0.15)" };
  } else if(diffDays <= 7){
    return { text: "⏳ " + diffDays + " " + _centrOdmianaDni(diffDays) + " (" + displayDate + ")", color: "#06b6d4", bg: "rgba(6,182,212,0.12)" };
  } else {
    return { text: "📅 " + displayDate, color: "var(--cen-text-muted, #94a3b8)", bg: "rgba(148,163,184,0.12)" };
  }
}

function _centrStonujKolor(hex){
  const map = {
    "#3b82f6": "#2946a4",
    "#06b6d4": "#117fb8",
    "#10b981": "#0d6f53",
    "#a855f7": "#7035cc",
    "#8b5cf6": "#7035cc",
    "#ec4899": "#941d3e",
    "#f59e0b": "#a75516",
    "#ef4444": "#902424",
    "#14b8a6": "#176e67"
  };
  const lc = String(hex || "").toLowerCase().trim();
  return map[lc] || hex || "#2946a4";
}

function _centrKartaCeluHtml(c){
  const cat = _centrKategorieMap[c.category] || { name: "Cel", icon: "🎯", color: "#2946a4" };
  const color = _centrStonujKolor(c.color || cat.color);
  const isDone = !!c.completed;
  const isTimerActive = !!(_centrStoperStan && _centrStoperStan.celId === c.id && (_centrStoperStan.dziala || _centrStoperStan.uplyneloSek > 0));
  const activeTimerDisplay = isTimerActive 
    ? _centrFormatujCzasStoper(_centrStoperStan.trybOdliczania ? _centrStoperStan.pozostaloSek : _centrStoperStan.uplyneloSek) 
    : '';

  let bodyHtml = '';
  let footerBtnHtml = '';
  let isTodayDoneCard = false;
  let isWeekMetCard = false;

  if(c.type === "habit"){
    const streakInfo = _centrObliczSerieNawyku(c.history);
    const habitTarget = Math.min(7, Math.max(1, parseInt(c.habitTarget, 10) || 7));
    const isDaily = (habitTarget === 7);
    const habitDuration = Math.max(0, parseInt(c.habitDuration, 10) || 0);
    const habitTime = parseInt(c.habitTime, 10) || 0;

    const weekProgress = _centrObliczPostepTygodniowyNawyku(c);
    const weekStreak = _centrObliczSerieTygodniowa(c);

    const todayStr = _centrFormatujDateISO(new Date());
    const isTodayDone = !!(c.history && c.history[todayStr]);
    isTodayDoneCard = isTodayDone;
    isWeekMetCard = weekProgress.isTargetMet;

    const weekButtonsHtml = weekProgress.days.map(d => {
      const ringContent = d.isDone ? '✓' : (d.isToday ? '●' : (isDaily ? '○' : '·'));
      const dayClasses = 'cenCelDayBtn'
        + (d.isToday ? ' today' : '')
        + (d.isDone ? ' done' : '')
        + (d.isFuture ? ' future' : '')
        + (!isDaily && !d.isDone && !d.isToday ? ' rest' : '');
      const tooltip = d.dateStr + ' (' + d.dayName + ')' + (d.isDone ? ' — Wykonano ✓ (kliknij aby cofnąć)' : (d.isToday ? ' — Dzisiaj (kliknij aby zaliczyć)' : ' — Kliknij aby zaliczyć'));
      return '<button type="button" class="' + dayClasses + '" data-cel-habit-day="' + c.id + '" data-date="' + d.dateStr + '" title="' + tooltip + '">'
        + '<span class="cenCelDayLbl">' + d.dayName + '</span>'
        + '<span class="cenCelRingCircle">' + ringContent + '</span>'
        + '<span class="cenCelDayNum">' + d.dayNum + '</span>'
        + '</button>';
    }).join('');

    const weekTargetMet = weekProgress.isTargetMet;
    const weekTargetValue = weekProgress.doneThisWeek + '/' + habitTarget + ' ' + (habitTarget === 1 ? 'dzień' : 'dni');

    bodyHtml = '<div class="cenCelTydzien" style="margin-bottom:10px;">'
      + '<div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:12px;margin-bottom:5px;">'
      + '<span style="color:var(--cen-text-muted);font-weight:550;">Tydzień: <b style="color:' + (weekTargetMet ? '#0d6f53' : color) + ';">' + weekTargetValue + '</b></span>'
      + '<span style="font-size:11px;font-weight:650;color:' + (weekTargetMet ? '#0d6f53' : 'var(--cen-text-muted)') + ';white-space:nowrap;">'
      + (weekTargetMet ? '✓ Cel osiągnięty' : (weekProgress.pct + '%'))
      + '</span>'
      + '</div>'
      + '<div class="cenProgressBar" style="height:5px;border-radius:999px;"><div class="cenProgressFill" style="width:' + weekProgress.pct + '%;background:' + (weekTargetMet ? '#0d6f53' : color) + ';border-radius:999px;"></div></div>'
      + '</div>';

    if(habitDuration > 0){
      const chalPct = Math.min(100, Math.round((streakInfo.total / habitDuration) * 100));
      const chalMet = streakInfo.total >= habitDuration;
      bodyHtml += '<div class="cenCelWyzwanie" style="margin-bottom:10px;padding:6px 10px;background:var(--cen-btn-bg);border:1px solid var(--cen-card-border);border-radius:8px;">'
        + '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;margin-bottom:4px;">'
        + '<span style="font-weight:650;color:var(--cen-text);">Wyzwanie: <b style="color:' + (chalMet ? '#0d6f53' : color) + ';">' + streakInfo.total + ' / ' + habitDuration + ' dni</b></span>'
        + '<span style="font-size:10.5px;color:' + (chalMet ? '#0d6f53' : 'var(--cen-text-muted)') + ';font-weight:650;">' + (chalMet ? '✓ Zrobione' : (chalPct + '%')) + '</span>'
        + '</div>'
        + '<div class="cenProgressBar" style="height:4px;border-radius:999px;"><div class="cenProgressFill" style="width:' + chalPct + '%;background:' + (chalMet ? '#0d6f53' : color) + ';border-radius:999px;"></div></div>'
        + '</div>';
    }

    bodyHtml += '<div class="cenCelWeekRow" style="--cel-color:' + color + ';">' + weekButtonsHtml + '</div>';

    const streakDisplay = isDaily
      ? (streakInfo.current + ' ' + _centrOdmianaDni(streakInfo.current))
      : (weekStreak.current + ' ' + _centrOdmianaTygodni(weekStreak.current) + (streakInfo.current > 0 ? (' • ' + streakInfo.current + 'd') : ''));

    bodyHtml += '<div class="cenCelSeria" style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;color:var(--cen-text-muted);margin-bottom:12px;gap:8px;">'
      + '<span style="display:inline-flex;align-items:center;gap:4px;font-weight:650;color:' + (streakInfo.current > 0 || weekStreak.current > 0 ? '#a75516' : 'var(--cen-text-muted)') + ';" title="Bieżąca nieprzerwana seria">'
      + '🔥 Seria: ' + streakDisplay
      + '</span>'
      + '<span style="font-size:11px;opacity:0.8;">Kliknij dzień, by zmienić</span>'
      + '</div>';

    const timerLabel = isTimerActive
      ? ('⏱ ' + activeTimerDisplay + (_centrStoperStan.dziala ? ' ⏸' : ' ▶'))
      : ('⏱ ' + (habitTime > 0 ? (habitTime + 'm') : 'Stoper'));

    if(isDone){
      footerBtnHtml = '<button type="button" class="cenCelPrimaryBtn done" data-cel-toggle-done="' + c.id + '" style="--cel-color:' + color + ';" title="Przywróć nawyk do zakładki Aktywne">'
        + '↺ Przywróć do aktywnych'
        + '</button>'
        + '<button type="button" class="cenCelSecBtn' + (isTimerActive ? ' cenCelTimerActive' : '') + '" data-cel-timer="' + c.id + '" data-cel-stoper="' + c.id + '" title="Otwórz stoper / minutnik sesji">' + timerLabel + '</button>'
        + '<button type="button" class="cenCelSecBtn" data-cel-kalendarz="' + c.id + '" title="Kalendarz nawyku: widok miesiąca i roku" aria-label="Kalendarz nawyku: widok miesiąca i roku">📅</button>';
    } else {
      footerBtnHtml = '<button type="button" class="cenCelPrimaryBtn' + (isTodayDone ? ' done' : '') + '" data-cel-habit-day="' + c.id + '" data-date="' + todayStr + '" style="--cel-color:' + color + ';" title="' + (isTodayDone ? 'Dzisiaj wykonano — kliknij, by cofnąć' : 'Kliknij, aby zaliczyć dzisiejszy dzień') + '">'
        + (isTodayDone ? '✓ Wykonano dziś' : 'Wykonaj dziś')
        + '</button>'
        + '<button type="button" class="cenCelSecBtn' + (isTimerActive ? ' cenCelTimerActive' : '') + '" data-cel-timer="' + c.id + '" data-cel-stoper="' + c.id + '" title="Otwórz stoper / minutnik sesji">' + timerLabel + '</button>'
        + '<button type="button" class="cenCelSecBtn" data-cel-kalendarz="' + c.id + '" title="Kalendarz nawyku: widok miesiąca i roku" aria-label="Kalendarz nawyku: widok miesiąca i roku">📅</button>';
    }
  } else if(c.type === "numeric"){
    const cur = Number(c.current) || 0;
    const tgt = Number(c.target) || 10;
    const unit = c.unit || "razy";
    const pctNum = tgt > 0 ? Math.min(100, Math.round((cur / tgt) * 100)) : 0;

    bodyHtml = '<div class="cenCelNumWrap">'
      + '<div class="cenCelNumDisplay">'
      + '<div class="cenCelNumVal">' + cur + ' <small>/ ' + tgt + ' ' + esc(unit) + '</small></div>'
      + '</div>'
      + '<div class="cenCelNumBtns" style="--cel-color:' + color + ';">'
      + '<button type="button" class="cenCelNumBtn" data-cel-num-delta="' + c.id + '" data-delta="-1" title="Odejmij 1">-1</button>'
      + '<button type="button" class="cenCelNumBtn" data-cel-num-delta="' + c.id + '" data-delta="1" title="Dodaj 1">+1</button>'
      + '<button type="button" class="cenCelNumBtn" data-cel-num-delta="' + c.id + '" data-delta="5" title="Dodaj 5">+5</button>'
      + '</div>'
      + '</div>'
      + '<div style="margin-bottom:12px;">'
      + '<div class="cenCelProgressMeta" style="margin-bottom:4px;"><span>Postęp celu:</span><b>' + pctNum + '%</b></div>'
      + '<div class="cenProgressBar"><div class="cenProgressFill" style="width:' + pctNum + '%;background:' + color + ';"></div></div>'
      + '</div>';

    if(isDone){
      footerBtnHtml = '<button type="button" class="cenCelPrimaryBtn done" data-cel-toggle-done="' + c.id + '" style="--cel-color:' + color + ';">'
        + '↺ Przywróć do aktywnych'
        + '</button>'
        + '<button type="button" class="cenCelSecBtn' + (isTimerActive ? ' cenCelTimerActive' : '') + '" data-cel-timer="' + c.id + '" data-cel-stoper="' + c.id + '" title="Stoper / minutnik skupienia">' + (isTimerActive ? ('⏱ ' + activeTimerDisplay) : '⏱ Stoper') + '</button>';
    } else {
      footerBtnHtml = '<button type="button" class="cenCelPrimaryBtn' + (cur >= tgt ? ' done' : '') + '" data-cel-num-delta="' + c.id + '" data-delta="1" style="--cel-color:' + color + ';">'
        + (cur >= tgt ? '✓ Cel osiągnięty (' + cur + '/' + tgt + ')' : '+1 ' + esc(unit))
        + '</button>'
        + '<button type="button" class="cenCelSecBtn' + (isTimerActive ? ' cenCelTimerActive' : '') + '" data-cel-timer="' + c.id + '" data-cel-stoper="' + c.id + '" title="Stoper / minutnik skupienia">' + (isTimerActive ? ('⏱ ' + activeTimerDisplay) : '⏱ Stoper') + '</button>';
    }
  } else if(c.type === "steps"){
    const steps = Array.isArray(c.steps) ? c.steps : [];
    const doneCount = steps.filter(s => s.done).length;
    const totalSteps = steps.length;
    const pctNum = totalSteps > 0 ? Math.round((doneCount / totalSteps) * 100) : 0;

    const stepsListHtml = steps.map((s, idx) => {
      return '<div class="cenCelStepItem' + (s.done ? ' done' : '') + '" data-cel-step-toggle="' + c.id + '" data-step-idx="' + idx + '">'
        + '<div class="cenCelStepCheck">' + (s.done ? '✓' : '') + '</div>'
        + '<span>' + esc(s.t) + '</span>'
        + '</div>';
    }).join('');

    bodyHtml = '<div class="cenCelStepsList">' + stepsListHtml + '</div>'
      + '<div style="margin-bottom:12px;">'
      + '<div class="cenCelProgressMeta" style="margin-bottom:4px;"><span>Etapy (' + doneCount + ' / ' + totalSteps + '):</span><b>' + pctNum + '%</b></div>'
      + '<div class="cenProgressBar"><div class="cenProgressFill" style="width:' + pctNum + '%;background:' + color + ';"></div></div>'
      + '</div>';

    if(isDone){
      footerBtnHtml = '<button type="button" class="cenCelPrimaryBtn done" data-cel-toggle-done="' + c.id + '" style="--cel-color:' + color + ';">'
        + '↺ Przywróć do aktywnych'
        + '</button>'
        + '<button type="button" class="cenCelSecBtn' + (isTimerActive ? ' cenCelTimerActive' : '') + '" data-cel-timer="' + c.id + '" data-cel-stoper="' + c.id + '" title="Stoper / minutnik skupienia">' + (isTimerActive ? ('⏱ ' + activeTimerDisplay) : '⏱ Stoper') + '</button>';
    } else {
      footerBtnHtml = '<button type="button" class="cenCelPrimaryBtn" data-cel-toggle-done="' + c.id + '" style="--cel-color:' + color + ';">'
        + (doneCount === totalSteps && totalSteps > 0 ? '✓ Ukończone — przenieś' : 'Oznacz jako ukończone')
        + '</button>'
        + '<button type="button" class="cenCelSecBtn' + (isTimerActive ? ' cenCelTimerActive' : '') + '" data-cel-timer="' + c.id + '" data-cel-stoper="' + c.id + '" title="Stoper / minutnik skupienia">' + (isTimerActive ? ('⏱ ' + activeTimerDisplay) : '⏱ Stoper') + '</button>';
    }
  } else {
    bodyHtml = '<div style="padding:10px 14px;background:var(--cen-btn-bg);border-radius:10px;margin-bottom:12px;display:flex;align-items:center;gap:10px;">'
      + '<span style="font-size:20px;">' + (isDone ? '✓' : '🎯') + '</span>'
      + '<div style="font-size:13px;color:var(--cen-text-sub);">' + (isDone ? 'Cel został pomyślnie zrealizowany!' : 'W trakcie realizacji — oznacz po osiągnięciu celu.') + '</div>'
      + '</div>';

    footerBtnHtml = '<button type="button" class="cenCelPrimaryBtn' + (isDone ? ' done' : '') + '" data-cel-toggle-done="' + c.id + '" style="--cel-color:' + color + ';">'
      + (isDone ? '↺ Przywróć do aktywnych' : '✓ Zrealizuj ten cel')
      + '</button>'
      + '<button type="button" class="cenCelSecBtn' + (isTimerActive ? ' cenCelTimerActive' : '') + '" data-cel-timer="' + c.id + '" data-cel-stoper="' + c.id + '" title="Stoper / minutnik skupienia">' + (isTimerActive ? ('⏱ ' + activeTimerDisplay) : '⏱ Stoper') + '</button>';
  }

  let metaParts = [];
  if(c.type === "habit"){
    const habitTarget = Math.min(7, Math.max(1, parseInt(c.habitTarget, 10) || 7));
    metaParts.push(habitTarget === 7 ? 'Codziennie' : (habitTarget + 'd/tydz.'));
  }
  if(c.deadline){
    const termInfo = _centrObliczStatusTerminu(c.deadline, isDone);
    if(termInfo && termInfo.text){
      metaParts.push(termInfo.text.replace(/^📅\s*/, 'do '));
    }
  }
  if(isDone) metaParts.push('✓ Ukończony');

  return '<div class="cenCelCard cenGoalCard' + (isDone ? ' completed done' : '') + (isTodayDoneCard && !isDone ? ' today-done' : '') + (isWeekMetCard && !isDone ? ' week-met' : '') + '" data-cel-id="' + c.id + '" style="--cel-color:' + color + ';">'
    + '<div class="cenCelTop">'
    + '<span class="cenCelCatBadge" style="background:color-mix(in srgb, ' + color + ' 12%, transparent);color:' + color + ';">'
    + esc(cat.name)
    + '</span>'
    + (metaParts.length ? '<span class="cenCelMetaLine">' + esc(metaParts.join(' · ')) + '</span>' : '')
    + '<button type="button" class="cenCelUchwyt" data-cel-uchwyt="' + c.id + '" title="Przeciągnij, aby przestawić kartę (strzałki na klawiaturze też działają)" aria-label="Przestaw kartę: przeciągnij albo użyj strzałek">⠿</button>'
    + '</div>'

    + '<div class="cenCelTyt" data-cel-edytuj="' + c.id + '" style="cursor:pointer;" title="Kliknij, aby edytować cel">' + esc(c.title) + '</div>'
    + (c.desc ? '<div class="cenCelOpis" data-cel-edytuj="' + c.id + '" style="cursor:pointer;" title="Kliknij, aby edytować cel">' + esc(c.desc) + '</div>' : '<div class="cenCelOpis cenCelOpisPusty" aria-hidden="true"></div>')
    + (c.verse ? '<div class="cenCelVerseBox" style="--cel-color:' + color + ';">'
        + '<span style="display:inline-flex;align-items:center;gap:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">'
        + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;flex-shrink:0;opacity:0.75;"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
        + '<b>' + esc(c.verse) + '</b></span>'
        + '<button type="button" class="cenCelVerseBtn" data-copen-jw="' + esc(c.verse) + '" title="Otwórz werset w JW Library">' + CEN_MODERN_ICO.jw + ' JW Library</button>'
        + '</div>' : ((c.type === "habit" && (parseInt(c.habitDuration, 10) || 0) > 0) ? '' : '<div class="cenCelSlotPusty" aria-hidden="true"></div>'))

    + bodyHtml

    + '<div class="cenCelFooter">'
    + '<div class="cenCelActionsRow">'
    + footerBtnHtml
    + '<button type="button" class="cenCelIconBtn" data-cel-menu="' + c.id + '" title="Więcej opcji: kalendarz, edytuj, zakończ, usuń" aria-label="Więcej opcji">•••</button>'
    + '</div>'
    + '</div>'
    + '</div>';
}

/* v887: kolejnosc kart celow i nawykow. Zapisywana w polu
   "kolejnosc" przy celu (0,1,2,...); odczyt sortuje w rdzeniu
   (_centrPobierzCele), wiec siatka kart, przeglad tygodnia i
   mini-karty powitania pokazuja te sama kolejnosc, a kopia
   zapasowa i synchronizacja Centrum niosa pole razem z celem.
   Przestawianie dziala takze w widoku filtrowanym: widoczne
   karty zajmuja te same miejsca w pelnej liscie, ukryte cele
   zostaja na swoich pozycjach. */
function _centrPrzestawCeleWidoczne(ids){
  if(!Array.isArray(ids) || ids.length < 2) return false;
  const cele = _centrPobierzCele();
  const byId = {};
  cele.forEach(c => { byId[c.id] = c; });
  const slots = [];
  cele.forEach((c, i) => { if(ids.indexOf(c.id) >= 0) slots.push(i); });
  if(slots.length !== ids.length || ids.some(id => !byId[id])) return false;
  const ordered = ids.map(id => byId[id]);
  slots.forEach((slot, i) => { cele[slot] = ordered[i]; });
  const teraz = Date.now();
  cele.forEach((c, i) => { c.kolejnosc = i; c.modified = teraz; });
  _centrZapiszCele(cele);
  return true;
}

function _centrPrzesunCel(celId, kierunek){
  let ids = Array.prototype.map.call(
    document.querySelectorAll("#cenCeleGridWrap .cenCelCard[data-cel-id]"),
    el => el.dataset.celId);
  let idx = ids.indexOf(celId);
  if(idx < 0){
    ids = _centrPobierzCele().map(c => c.id);
    idx = ids.indexOf(celId);
  }
  const j = idx + kierunek;
  if(idx < 0 || j < 0 || j >= ids.length) return false;
  const tmp = ids[idx]; ids[idx] = ids[j]; ids[j] = tmp;
  if(_centrPrzestawCeleWidoczne(ids) && typeof rysujCentrum === "function") rysujCentrum();
  return true;
}

/* Przeciaganie karty za uchwyt ⠿ (Pointer Events: dotyk i mysz).
   Uchwyt ma touch-action:none, wiec przeciaganie nie przewija
   strony; reszta karty (przyciski, przewijanie) dziala jak dotad.
   Karta podaza za palcem, pozostale karty przesuwaja sie w
   siatce, po puszczeniu kolejnosc zapisuje sie trwale. */
let _centrPrzeciaganieCelu = null;
if(typeof document !== "undefined" && !window._centrKolejnoscInit){
  window._centrKolejnoscInit = true;
  document.addEventListener("pointerdown", ev => {
    const uchwyt = (ev.target && ev.target.closest) ? ev.target.closest("[data-cel-uchwyt]") : null;
    if(!uchwyt) return;
    if(ev.pointerType === "mouse" && ev.button !== 0) return;
    const karta = uchwyt.closest(".cenCelCard");
    const grid = karta && karta.parentElement;
    if(!karta || !grid) return;
    ev.preventDefault();
    _centrPrzeciaganieCelu = {
      karta: karta, grid: grid, pointerId: ev.pointerId,
      startX: ev.clientX, startY: ev.clientY, ruszyl: false
    };
    karta.classList.add("cenCelPrzeciagana");
    grid.classList.add("cenCelePrzeciaganie");
    try { uchwyt.setPointerCapture(ev.pointerId); } catch(e){}
  }, { passive: false });
  document.addEventListener("pointermove", ev => {
    const st = _centrPrzeciaganieCelu;
    if(!st || ev.pointerId !== st.pointerId) return;
    ev.preventDefault();
    const dx = ev.clientX - st.startX;
    const dy = ev.clientY - st.startY;
    if(Math.hypot(dx, dy) > 4) st.ruszyl = true;
    st.karta.style.transform = "translate(" + dx + "px," + dy + "px)";
    const pod = document.elementsFromPoint(ev.clientX, ev.clientY);
    let cel = null;
    for(let i = 0; i < pod.length; i++){
      const k = pod[i].closest ? pod[i].closest(".cenCelCard[data-cel-id]") : null;
      if(k && k !== st.karta && k.parentElement === st.grid){ cel = k; break; }
    }
    if(cel){
      const r = cel.getBoundingClientRect();
      const po = (ev.clientY > r.top + r.height / 2)
        || (Math.abs(ev.clientY - (r.top + r.height / 2)) < r.height / 2
            && ev.clientX > r.left + r.width / 2);
      const przed = st.karta.getBoundingClientRect();
      if(po) st.grid.insertBefore(st.karta, cel.nextSibling);
      else st.grid.insertBefore(st.karta, cel);
      const poRect = st.karta.getBoundingClientRect();
      st.startX += poRect.left - przed.left;
      st.startY += poRect.top - przed.top;
      st.karta.style.transform = "translate(" + (ev.clientX - st.startX) + "px," + (ev.clientY - st.startY) + "px)";
    }
  }, { passive: false });
  const koniecPrzeciagania = ev => {
    const st = _centrPrzeciaganieCelu;
    if(!st || (ev && ev.pointerId !== undefined && ev.pointerId !== st.pointerId)) return;
    _centrPrzeciaganieCelu = null;
    st.karta.classList.remove("cenCelPrzeciagana");
    st.karta.style.transform = "";
    st.grid.classList.remove("cenCelePrzeciaganie");
    if(st.ruszyl){
      const ids = Array.prototype.map.call(
        st.grid.querySelectorAll(".cenCelCard[data-cel-id]"),
        el => el.dataset.celId);
      if(_centrPrzestawCeleWidoczne(ids) && typeof rysujCentrum === "function") rysujCentrum();
    }
  };
  document.addEventListener("pointerup", koniecPrzeciagania);
  document.addEventListener("pointercancel", koniecPrzeciagania);
  document.addEventListener("keydown", ev => {
    const uchwyt = (ev.target && ev.target.closest) ? ev.target.closest("[data-cel-uchwyt]") : null;
    if(!uchwyt) return;
    let kierunek = 0;
    if(ev.key === "ArrowLeft" || ev.key === "ArrowUp") kierunek = -1;
    else if(ev.key === "ArrowRight" || ev.key === "ArrowDown") kierunek = 1;
    if(!kierunek) return;
    ev.preventDefault();
    _centrPrzesunCel(uchwyt.dataset.celUchwyt, kierunek);
  });
}

/* v918: nowoczesny przeglad nawykow w wariancie A „Pierscienie”
   (wybor użytkownika 2027-01-01 z trzech makiet; makieta A jest
   specyfikacja). Przelacznik Tydzien/Miesiac/Rok w naglowku sekcji,
   jeden widok naraz, wybrany widok zapamietany. Tydzien: kafelki
   z wiekszym, cienszym pierscieniem w gradiencie koloru nawyku,
   ulamkiem w srodku i kropkami dni PN-ND (dzis z obwodka), kropki
   zaznaczaja dzien jak dotad (v906/v907). Miesiac: kalendarz
   kropek, natezenie koloru = ile nawykow wykonano tego dnia;
   dotkniecie dnia wybiera go i pod kalendarzem mozna zaznaczyc
   nawyki tego dnia. Rok: 12 mini-pierscieni miesiecy z procentem
   z prawdziwych danych; miesiac bez danych ma pusty pierscien
   i kreske zamiast wymyslonego procentu. */
let _centrPrzegladMiesOffset = 0;
let _centrPrzegladRokOffset = 0;
let _centrPrzegladWybranyDzien = null;

function _centrPrzegladWidok(){
  const w = lsGet(KP + "CentrPrzegladWidok", "tydzien");
  return (w === "miesiac" || w === "rok") ? w : "tydzien";
}

/* v919: gradient pierscienia zmienia kolor im dalej postepy
   (prosba użytkownika 2027-01-01 ze zdjeciem FitRest „Osiagniecia
   i rekordy” — zywe kolory kolek i paskow: blekit, magenta, roz,
   pomarancz, zolc; nie kopiujemy wygladu FitRest, tylko zasade
   koloru). Luk sklada sie z segmentow; kolor segmentu zalezy od
   jego miejsca na drodze do 100%: start w kolorze nawyku, potem
   blekit, magenta, roz, pomarancz i zolc, a przy 100% koncowka
   zloto-zielona. Dzieki temu 1/7, 2/7, 4/7, 6/7 i 7/7 roznia sie
   nie tylko dlugoscia luku, ale i kolorem koncowki. Ta sama zasada
   dla mini-pierscieni roku (procent miesiaca) i paska celu. */
function _centrPrzegladKolorPostepu(kolor, t){
  const przystanki = [
    [0,    kolor],
    [0.18, 'color-mix(in srgb,' + kolor + ' 52%,#0ea5e9)'],
    [0.38, 'color-mix(in srgb,' + kolor + ' 26%,#d946ef)'],
    [0.58, '#f43f5e'],
    [0.76, '#f97316'],
    [0.90, '#facc15'],
    [1,    'color-mix(in srgb,#facc15 42%,#22c55e)']
  ];
  t = Math.max(0, Math.min(1, t));
  for(let i = 1; i < przystanki.length; i++){
    if(t <= przystanki[i][0]){
      const [t0, k0] = przystanki[i - 1], [t1, k1] = przystanki[i];
      const f = t1 === t0 ? 0 : (t - t0) / (t1 - t0);
      if(f <= 0) return k0;
      if(f >= 1) return k1;
      return 'color-mix(in srgb,' + k1 + ' ' + Math.round(f * 100) + '%,' + k0 + ')';
    }
  }
  return przystanki[przystanki.length - 1][1];
}

/* v919 poprawka: kolko z grafik dzien/noc wybranych przez użytkownika
   2027-01-01 („Buduj takie kolko w v919”): grubszy luk z zaokraglonymi
   koncami, duzy procent w srodku z ulamkiem pod spodem, troche szkla
   (dysk z jasna krawedzia i refleksem w CSS), dzien czysty z jasnoszarym
   torem, noc kolory swieca z lekka poswiata (CSS dark/oled). */
function _centrPrzegladPierscien(pct, srodek, rozmiar, gradId, kolor, ulamek){
  const r = 26, obwod = 163.4;
  let luk = '';
  if(pct !== null && pct > 0){
    const czesc = Math.max(0, Math.min(100, pct)) / 100;
    const calosc = obwod * czesc;
    const segmenty = Math.max(2, Math.round(czesc * 48));
    const seg = calosc / segmenty;
    for(let i = 0; i < segmenty; i++){
      const srodekSeg = czesc * (i + 0.5) / segmenty;
      luk += '<circle class="cenPrzegRingLuk" cx="32" cy="32" r="' + r + '"'
        + ' stroke="' + _centrPrzegladKolorPostepu(kolor, srodekSeg) + '"'
        + ' stroke-dasharray="' + (seg + 0.7).toFixed(2) + ' ' + obwod + '"'
        + ' stroke-dashoffset="' + (-(i * seg)).toFixed(2) + '"></circle>';
    }
    const kat = czesc * 2 * Math.PI;
    const kx = (32 + r * Math.cos(kat)).toFixed(2), ky = (32 + r * Math.sin(kat)).toFixed(2);
    luk += '<circle class="cenPrzegRingStart" cx="' + (32 + r) + '" cy="32" r="3.9" fill="' + _centrPrzegladKolorPostepu(kolor, 0) + '"></circle>'
      + '<circle class="cenPrzegRingKoniec" cx="' + kx + '" cy="' + ky + '" r="3.9" fill="' + _centrPrzegladKolorPostepu(kolor, czesc) + '"></circle>';
  }
  return '<div class="cenPrzegRingWrap" style="width:' + rozmiar + 'px;height:' + rozmiar + 'px">'
    + '<svg class="cenPrzegRingSvg" viewBox="0 0 64 64" aria-hidden="true">'
    + '<circle class="cenPrzegRingDysk" cx="32" cy="32" r="30.6"></circle>'
    + '<circle class="cenPrzegRingTor" cx="32" cy="32" r="' + r + '"></circle>'
    + luk
    + '</svg>'
    + '<span class="cenPrzegRingSrodek"><span class="cenPrzegRingPct">' + srodek + '</span>'
    + (ulamek ? '<span class="cenPrzegRingUla">' + ulamek + '</span>' : '')
    + '</span>'
    + '</div>';
}

/* v920: wariant C „Koncentryczne luki” wybrany przez uzytkownika
   2027-01-02 z grafik A/B/C (inspiracja: pierscienie aktywnosci
   z kalendarza na zdjeciu uzytkownika; nie kopiujemy wygladu 1:1).
   Miesiac: jedno duze szklane kolko, kazdy luk = jeden nawyk,
   procent miesiaca w srodku, obok lista nawykow z paskami.
   Rok: 12 mini koncentrycznych kolek miesiecy. Gradient lukow
   zmienia kolor z postepem jak w v919, konce zaokraglone kropkami. */
function _centrPrzegladLukSegmenty(r, pct, kolor, grubosc){
  const obwod = 2 * Math.PI * r;
  let luk = '';
  if(pct !== null && pct > 0){
    const czesc = Math.max(0, Math.min(100, pct)) / 100;
    const calosc = obwod * czesc;
    const segmenty = Math.max(2, Math.round(czesc * 48));
    const seg = calosc / segmenty;
    for(let i = 0; i < segmenty; i++){
      const srodekSeg = czesc * (i + 0.5) / segmenty;
      luk += '<circle class="cenKoncLuk" cx="50" cy="50" r="' + r + '"'
        + ' stroke="' + _centrPrzegladKolorPostepu(kolor, srodekSeg) + '"'
        + ' stroke-width="' + grubosc + '"'
        + ' stroke-dasharray="' + (seg + 0.7).toFixed(2) + ' ' + obwod.toFixed(2) + '"'
        + ' stroke-dashoffset="' + (-(i * seg)).toFixed(2) + '"></circle>';
    }
    const kat = czesc * 2 * Math.PI;
    const kx = (50 + r * Math.cos(kat)).toFixed(2), ky = (50 + r * Math.sin(kat)).toFixed(2);
    const kr = (grubosc / 2).toFixed(2);
    luk += '<circle cx="' + (50 + r) + '" cy="50" r="' + kr + '" fill="' + _centrPrzegladKolorPostepu(kolor, 0) + '"></circle>'
      + '<circle cx="' + kx + '" cy="' + ky + '" r="' + kr + '" fill="' + _centrPrzegladKolorPostepu(kolor, czesc) + '"></circle>';
  }
  return luk;
}

/* wpisy: [{pct, kolor}] od zewnatrz do srodka; srodekPct null = kreska */
function _centrPrzegladKoncentryczne(wpisy, rozmiar, srodekPct, podpis, mala){
  const n = Math.max(1, wpisy.length);
  const krok = n <= 4 ? 10 : (n <= 6 ? 9 : Math.max(6.5, 40 / n));
  const grubosc = Math.max(4.5, krok - 2.6);
  let tory = '', luki = '';
  wpisy.forEach((w, i) => {
    const r = 44 - i * krok;
    tory += '<circle class="cenKoncTor" cx="50" cy="50" r="' + r + '" stroke-width="' + grubosc + '"></circle>';
    luki += _centrPrzegladLukSegmenty(r, w.pct, w.kolor, grubosc);
  });
  if(!wpisy.length){
    tory = '<circle class="cenKoncTor" cx="50" cy="50" r="44" stroke-width="8.4"></circle>';
  }
  return '<div class="cenKoncWrap' + (mala ? ' mala' : '') + '" style="width:' + rozmiar + 'px;height:' + rozmiar + 'px">'
    + '<svg class="cenKoncSvg" viewBox="0 0 100 100" aria-hidden="true">'
    + '<circle class="cenPrzegRingDysk" cx="50" cy="50" r="48.6"></circle>'
    + tory + luki
    + '</svg>'
    + '<span class="cenKoncSrodek"><span class="cenKoncPct">' + (srodekPct === null ? '—' : srodekPct + '%') + '</span>'
    + (podpis ? '<span class="cenKoncPodpis">' + podpis + '</span>' : '')
    + '</span>'
    + '</div>';
}

/* Postep nawyku w okresie: wykonane dni wobec oczekiwanych
   (cel tygodniowy / 7 * uplyniete dni), jak w widoku roku v918. */
function _centrPrzegladPostepOkresu(c, poczatek, koniec, todayStr, uplyneloDni){
  const target = Math.min(7, Math.max(1, parseInt(c.habitTarget, 10) || 7));
  const oczekiwane = (target / 7) * uplyneloDni;
  let done = 0;
  Object.keys(c.history || {}).forEach(d => {
    if(c.history[d] && d >= poczatek && d <= koniec && d <= todayStr) done++;
  });
  return { done, oczekiwane,
    pct: oczekiwane > 0 ? Math.min(100, Math.round((done / oczekiwane) * 100)) : null };
}

function _centrPrzegladTydzienHtml(habits, otherGoals, weekDates){
  const tiles = habits.map((c, i) => {
    const cat = _centrKategorieMap[c.category] || { color: "#2946a4" };
    const color = _centrStonujKolor(c.color || cat.color);
    const wp = _centrObliczPostepTygodniowyNawyku(c);
    const pct = wp.target > 0 ? Math.min(100, Math.round((wp.doneThisWeek / wp.target) * 100)) : 0;
    const kropki = weekDates.map(wd => {
      const done = !!(c.history && c.history[wd.iso]);
      return '<button type="button" class="cenPrzegKropka' + (done ? ' on' : '') + (wd.isToday ? ' today' : '') + '" data-day="' + wd.lbl + '" data-cel-habit-day="' + c.id + '" data-date="' + wd.iso + '" aria-pressed="' + (done ? 'true' : 'false') + '" title="' + esc(c.title) + ' — ' + wd.lbl + ' (' + wd.iso + ')" aria-label="' + esc(c.title) + ' — ' + wd.lbl + ' (' + wd.iso + ')"><span class="cenPrzegKropkaDot"></span><span class="cenPrzegKropkaLbl">' + wd.lbl + '</span></button>';
    }).join('');
    return '<article class="cenPrzegTile" style="--cel-color:' + color + ';">'
      + _centrPrzegladPierscien(pct, pct + '%', 92, 'cenGradT' + i, color, wp.doneThisWeek + ' / ' + wp.target)
      + '<div class="cenPrzegTyt" data-cel-edytuj="' + c.id + '" title="' + esc(c.title) + '">' + esc(c.title) + '</div>'
      + '<div class="cenPrzegSub">' + (wp.isTargetMet ? '✓ Cel osiągnięty' : ('Tydzień: ' + pct + '%')) + '</div>'
      + '<div class="cenPrzegKropki">' + kropki + '</div>'
      + '</article>';
  }).join('')
  + otherGoals.map((c, i) => {
    const cat = _centrKategorieMap[c.category] || { color: "#2946a4" };
    const color = _centrStonujKolor(c.color || cat.color);
    let pct = 0, statTxt = "W toku";
    if(c.type === "numeric"){
      const cur = Number(c.current) || 0, tgt = Number(c.target) || 10;
      pct = tgt > 0 ? Math.min(100, Math.round((cur / tgt) * 100)) : 0;
      statTxt = cur + "/" + tgt;
    } else if(c.type === "steps"){
      const steps = Array.isArray(c.steps) ? c.steps : [];
      const done = steps.filter(s => s.done).length;
      pct = steps.length ? Math.round((done / steps.length) * 100) : 0;
      statTxt = done + "/" + steps.length;
    }
    return '<article class="cenPrzegTile" style="--cel-color:' + color + ';">'
      + _centrPrzegladPierscien(pct, pct + '%', 92, 'cenGradG' + i, color, statTxt.replace('/', ' / '))
      + '<div class="cenPrzegTyt" data-cel-edytuj="' + c.id + '" title="' + esc(c.title) + '">' + esc(c.title) + '</div>'
      + '<div class="cenPrzegSub">' + (pct >= 100 ? '✓ Cel osiągnięty' : ('Postęp: ' + pct + '%')) + '</div>'
      + '<div class="cenPrzegKropki cenPrzegGoalRow"><div class="cenProgressBar"><div class="cenProgressFill" style="width:' + pct + '%;background:linear-gradient(90deg,' + color + ',#0ea5e9 18%,#d946ef 38%,#f43f5e 58%,#f97316 76%,#facc15 90%,color-mix(in srgb,#facc15 42%,#22c55e));background-size:' + (pct > 0 ? Math.round(10000 / pct) : 100) + '% 100%;"></div></div>'
      + (c.type === "numeric" ? '<button type="button" class="cenCelNumBtn cenWeekPlusBtn" data-cel-num-delta="' + c.id + '" data-delta="1" aria-label="Dodaj 1 do celu ' + esc(c.title) + '">+1</button>' : '')
      + '</div>'
      + '</article>';
  }).join('');
  return '<div class="cenPrzegTiles">' + tiles + '</div>';
}

/* v920 trzecia czesc: wariant A „Dni jako mini kolka” wybrany przez
   uzytkownika 2027-01-02 („Rok jest ok tylko ... cos nie pasuja te
   zielone kropki”, potem „Wybieram A: dni jako mini kolka”). Kazdy
   dzien miesiaca to male szklane kolko jak kolka tygodnia v919:
   numer w srodku, luk gradientu = ile nawykow wykonano tego dnia
   (pelne = wszystkie), wybrany dzien z gradientowa otoczka, dzis
   obwiedzione, chipy zaznaczania pod kalendarzem. Zielone kropki
   znikaja calkowicie; rok bez zmian. */
function _centrPrzegladDzienKolko(done, total, numer){
  const r = 26, obwod = 163.4, kolor = '#0ea5e9';
  const czesc = total > 0 ? Math.max(0, Math.min(1, done / total)) : 0;
  let luk = '';
  if(czesc > 0){
    const calosc = obwod * czesc;
    const segmenty = Math.max(2, Math.round(czesc * 48));
    const seg = calosc / segmenty;
    for(let i = 0; i < segmenty; i++){
      const srodekSeg = czesc * (i + 0.5) / segmenty;
      luk += '<circle class="cenPrzegDzienLuk" cx="32" cy="32" r="' + r + '"'
        + ' stroke="' + _centrPrzegladKolorPostepu(kolor, srodekSeg) + '"'
        + ' stroke-dasharray="' + (seg + 0.7).toFixed(2) + ' ' + obwod + '"'
        + ' stroke-dashoffset="' + (-(i * seg)).toFixed(2) + '"></circle>';
    }
    const kat = czesc * 2 * Math.PI;
    const kx = (32 + r * Math.cos(kat)).toFixed(2), ky = (32 + r * Math.sin(kat)).toFixed(2);
    luk += '<circle cx="' + (32 + r) + '" cy="32" r="3.9" fill="' + _centrPrzegladKolorPostepu(kolor, 0) + '"></circle>'
      + '<circle cx="' + kx + '" cy="' + ky + '" r="3.9" fill="' + _centrPrzegladKolorPostepu(kolor, czesc) + '"></circle>';
  }
  return '<svg class="cenPrzegDzienSvg" viewBox="0 0 64 64" aria-hidden="true">'
    + '<circle class="cenPrzegRingDysk" cx="32" cy="32" r="30.6"></circle>'
    + '<circle class="cenPrzegDzienTor" cx="32" cy="32" r="' + r + '"></circle>'
    + luk
    + '</svg><span class="cenPrzegDzienNumer">' + numer + '</span>';
}

function _centrPrzegladMiesiacHtml(habits){
  const now = new Date();
  const baza = new Date(now.getFullYear(), now.getMonth() + _centrPrzegladMiesOffset, 1);
  const rok = baza.getFullYear(), mies = baza.getMonth();
  const dniWMies = new Date(rok, mies + 1, 0).getDate();
  const pierwszyDzienTyg = (baza.getDay() + 6) % 7;
  const todayStr = _centrFormatujDateISO(now);
  const nazwyMies = ["styczeń","luty","marzec","kwiecień","maj","czerwiec","lipiec","sierpień","wrzesień","październik","listopad","grudzień"];
  let wybrany = _centrPrzegladWybranyDzien;
  const prefiks = rok + '-' + String(mies + 1).padStart(2, '0') + '-';
  if(!wybrany || !wybrany.startsWith(prefiks)){
    wybrany = todayStr.startsWith(prefiks) ? todayStr : prefiks + '01';
  }
  let komorki = '';
  for(let i = 0; i < pierwszyDzienTyg; i++) komorki += '<span class="cenPrzegMiesPusta"></span>';
  for(let d = 1; d <= dniWMies; d++){
    const iso = prefiks + String(d).padStart(2, '0');
    const done = habits.filter(c => c.history && c.history[iso]).length;
    const przyszly = iso > todayStr;
    komorki += '<button type="button" class="cenPrzegMiesDzien' + (iso === todayStr ? ' today' : '') + (iso === wybrany ? ' wybrany' : '') + (przyszly ? ' przyszly' : '') + '" data-cen-przeglad-dzien="' + iso + '" aria-pressed="' + (iso === wybrany ? 'true' : 'false') + '" title="' + iso + ' — wykonano ' + done + ' z ' + habits.length + '" aria-label="' + iso + ', wykonano ' + done + ' z ' + habits.length + ' nawyków">' + _centrPrzegladDzienKolko(done, habits.length, d) + '</button>';
  }
  const naglowki = ["PN","WT","ŚR","CZ","PT","SB","ND"].map(x => '<span class="cenPrzegMiesNag">' + x + '</span>').join('');
  const chipy = habits.map(c => {
    const cat = _centrKategorieMap[c.category] || { color: "#2946a4" };
    const color = _centrStonujKolor(c.color || cat.color);
    const done = !!(c.history && c.history[wybrany]);
    return '<button type="button" class="cenPrzegDzienChip' + (done ? ' on' : '') + '" style="--cel-color:' + color + '" data-cel-habit-day="' + c.id + '" data-date="' + wybrany + '" aria-pressed="' + (done ? 'true' : 'false') + '">' + (done ? '✓ ' : '') + esc(c.title) + '</button>';
  }).join('');
  /* v920 wariant C: koncentryczne luki nawykow + lista z paskami;
     kalendarz i panel chipow dnia zostaja pod kolkiem, zeby dalej
     mozna bylo wybierac i zaznaczac dni jak dotad. */
  const koniecMies = prefiks + String(dniWMies).padStart(2, '0');
  const uplynelo = koniecMies <= todayStr ? dniWMies
    : (prefiks + '01' <= todayStr ? now.getDate() : 0);
  let sumaDone = 0, sumaOczekiwane = 0;
  const wpisy = habits.map(c => {
    const cat = _centrKategorieMap[c.category] || { color: "#2946a4" };
    const color = _centrStonujKolor(c.color || cat.color);
    const postep = _centrPrzegladPostepOkresu(c, prefiks + '01', koniecMies, todayStr, uplynelo);
    sumaDone += postep.done; sumaOczekiwane += postep.oczekiwane;
    return { c, color, kolor: color, pct: uplynelo > 0 ? postep.pct : null };
  });
  /* procent miesiaca = srednia procentow nawykow (jak makieta C:
     82/68/90/55 -> 74%), zeby nawyk o niskim celu tygodniowym
     nie zawyzal calosci ponad 100% */
  const pctMiesiaca = (uplynelo > 0 && wpisy.length)
    ? Math.round(wpisy.reduce((s, w) => s + (w.pct || 0), 0) / wpisy.length) : null;
  const lista = wpisy.map(w => {
    const pct = w.pct === null ? 0 : w.pct;
    return '<div class="cenKoncWiersz">'
      + '<span class="cenKoncKropka" style="background:' + w.color + '"></span>'
      + '<span class="cenKoncNazwa" title="' + esc(w.c.title) + '">' + esc(w.c.title) + '</span>'
      + '<span class="cenKoncPctWiersz">' + (w.pct === null ? '—' : w.pct + '%') + '</span>'
      + '<span class="cenKoncPasek"><span class="cenKoncPasekFill" style="width:' + pct + '%;background:linear-gradient(90deg,' + w.color + ',#0ea5e9 18%,#d946ef 38%,#f43f5e 58%,#f97316 76%,#facc15 90%,color-mix(in srgb,#facc15 42%,#22c55e));background-size:' + (pct > 0 ? Math.round(10000 / pct) : 100) + '% 100%;"></span></span>'
      + '</div>';
  }).join('');
  return '<div class="cenPrzegMies">'
    + '<div class="cenPrzegNav"><button type="button" class="cenPrzegNavBtn" data-cen-przeglad-nav="mies-1" aria-label="Poprzedni miesiąc">‹</button>'
    + '<span class="cenPrzegNavTyt">Miesiąc — ' + nazwyMies[mies] + ' ' + rok + '</span>'
    + '<button type="button" class="cenPrzegNavBtn" data-cen-przeglad-nav="mies+1" aria-label="Następny miesiąc">›</button></div>'
    + '<div class="cenKoncMies">'
    + _centrPrzegladKoncentryczne(wpisy, 264, pctMiesiaca, 'miesiąc', false)
    + '<div class="cenKoncLista">' + lista + '</div>'
    + '</div>'
    + '<div class="cenPrzegMiesSiatka cenKoncKalendarz">' + naglowki + komorki + '</div>'
    + '<div class="cenPrzegDzienPanel"><div class="cenPrzegDzienData">' + wybrany + '</div>'
    + '<div class="cenPrzegDzienChipy">' + chipy + '</div></div>'
    + '</div>';
}

function _centrPrzegladRokHtml(habits){
  const now = new Date();
  const rok = now.getFullYear() + _centrPrzegladRokOffset;
  const todayStr = _centrFormatujDateISO(now);
  const skroty = ["STY","LUT","MAR","KWI","MAJ","CZE","LIP","SIE","WRZ","PAŹ","LIS","GRU"];
  const najwczesniejsza = habits.reduce((min, c) => {
    Object.keys(c.history || {}).forEach(d => { if(c.history[d] && (!min || d < min)) min = d; });
    return min;
  }, null);
  const kafelki = skroty.map((skrot, mies) => {
    const dniWMies = new Date(rok, mies + 1, 0).getDate();
    const koniecMies = rok + '-' + String(mies + 1).padStart(2, '0') + '-' + String(dniWMies).padStart(2, '0');
    const poczatekMies = rok + '-' + String(mies + 1).padStart(2, '0') + '-01';
    let pct = null;
    let wpisy = habits.map(c => {
      const cat = _centrKategorieMap[c.category] || { color: "#2946a4" };
      return { pct: null, color: _centrStonujKolor(c.color || cat.color), kolor: _centrStonujKolor(c.color || cat.color), c };
    });
    if(habits.length && poczatekMies <= todayStr && najwczesniejsza && najwczesniejsza <= koniecMies){
      const uplynelo = koniecMies <= todayStr ? dniWMies : now.getDate();
      let done = 0, oczekiwane = 0;
      wpisy = wpisy.map(w => {
        const postep = _centrPrzegladPostepOkresu(w.c, poczatekMies, koniecMies, todayStr, uplynelo);
        done += postep.done; oczekiwane += postep.oczekiwane;
        return { pct: postep.pct, color: w.color, kolor: w.color };
      });
      pct = wpisy.length ? Math.round(wpisy.reduce((s, w) => s + (w.pct || 0), 0) / wpisy.length) : null;
    }
    /* v920 wariant C: mini koncentryczne kolko miesiaca z lukami
       nawykow; miesiac bez danych ma puste tory i kreske. */
    return '<div class="cenPrzegRokTile">'
      + _centrPrzegladKoncentryczne(wpisy, 92, pct, '', true)
      + '<div class="cenPrzegRokLbl">' + skrot + (pct === null ? '' : ' · ' + pct + '%') + '</div>'
      + '</div>';
  }).join('');
  return '<div class="cenPrzegRok">'
    + '<div class="cenPrzegNav"><button type="button" class="cenPrzegNavBtn" data-cen-przeglad-nav="rok-1" aria-label="Poprzedni rok">‹</button>'
    + '<span class="cenPrzegNavTyt">Rok — ' + rok + '</span>'
    + '<button type="button" class="cenPrzegNavBtn" data-cen-przeglad-nav="rok+1" aria-label="Następny rok">›</button></div>'
    + '<div class="cenPrzegRokSiatka">' + kafelki + '</div>'
    + '</div>';
}

function _centrPrzegladTygodniaHtml(cele){
  const aktywne = (cele || []).filter(c => !c.completed);
  if(!aktywne.length) return '';

  const collapsed = lsGet(KP + "CentrWeekMatrixCollapsed", "0") === "1";
  const widok = _centrPrzegladWidok();
  const now = new Date();
  const mon = _centrPobierzPoniedzialekTygodnia(now);
  const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
  const todayStr = _centrFormatujDateISO(now);
  const dayNames = ["PN", "WT", "ŚR", "CZ", "PT", "SB", "ND"];
  const weekDates = [];
  for(let i=0; i<7; i++){
    const d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
    const iso = _centrFormatujDateISO(d);
    weekDates.push({ lbl: dayNames[i], iso, isToday: iso === todayStr });
  }
  const habits = aktywne.filter(c => c.type === "habit");
  const otherGoals = aktywne.filter(c => c.type !== "habit");
  const rangeStr = mon.getDate() + '–' + sun.getDate() + '.' + String(sun.getMonth() + 1).padStart(2, '0');
  const tytul = widok === "miesiac" ? "Przegląd miesiąca" : (widok === "rok" ? "Przegląd roku" : "Przegląd tygodnia");
  const przelacznik = [["tydzien","Tydzień"],["miesiac","Miesiąc"],["rok","Rok"]].map(([id, lbl]) =>
    '<button type="button" class="cenPrzegSegBtn' + (widok === id ? ' on' : '') + '" data-cen-przeglad-widok="' + id + '" aria-pressed="' + (widok === id ? 'true' : 'false') + '">' + lbl + '</button>'
  ).join('');
  const tresc = widok === "miesiac"
    ? _centrPrzegladMiesiacHtml(habits)
    : (widok === "rok" ? _centrPrzegladRokHtml(habits) : _centrPrzegladTydzienHtml(habits, otherGoals, weekDates));

  return '<div class="cenWeekMatrixBox cenPrzegBox' + (collapsed ? ' collapsed' : '') + '">'
    + '<div class="cenWeekMatrixHead cenPrzegHead">'
    + '<div class="cenWeekMatrixTitle">'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:15px;height:15px;color:var(--accent);"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'
    + '<span>' + tytul + '</span>'
    + '<span style="font-size:11px;font-weight:500;color:var(--cen-text-muted);">(' + rangeStr + ' · ' + aktywne.length + ')</span>'
    + '</div>'
    + '<div class="cenPrzegSeg" role="group" aria-label="Widok przeglądu">' + przelacznik + '</div>'
    + '<button type="button" class="cenWeekMatrixToggle" id="cenWeekMatrixToggle">' + (collapsed ? 'Rozwiń ▾' : 'Zwiń ▴') + '</button>'
    + '</div>'
    + (collapsed ? '' : tresc)
    + '</div>';
}

function centrWidokCele(tab, cat, q){
  tab = tab || _centrCeleTab || "aktywne";
  cat = cat || _centrCeleKategoria || "wszystkie";
  q = (q !== undefined ? q : (_centrCeleSzukaj || "")).toLowerCase().trim();

  const cele = _centrPobierzCele();
  const totalCount = cele.length;
  const activeCount = cele.filter(c => !c.completed).length;
  const doneCount = cele.filter(c => c.completed).length;
  const activeHabits = cele.filter(c => c.type === "habit" && !c.completed);
  const habitsCount = activeHabits.length;

  const todayStr = _centrFormatujDateISO(new Date());
  const doneTodayCount = activeHabits.filter(c => c.history && c.history[todayStr]).length;
  const weekMetCount = activeHabits.filter(c => _centrObliczPostepTygodniowyNawyku(c).isTargetMet).length;
  const ringCirc = 113.1;
  const ringOffset = habitsCount > 0 ? (ringCirc * (1 - doneTodayCount / habitsCount)).toFixed(1) : ringCirc.toFixed(1);

  let maxStreak = 0;
  cele.forEach(c => {
    if(c.type === "habit"){
      const s = _centrObliczSerieNawyku(c.history);
      if(s.current > maxStreak) maxStreak = s.current;
    }
  });

  const filtered = cele.filter(c => {
    if(tab === "aktywne" && c.completed) return false;
    if(tab === "nawyki" && (c.type !== "habit" || c.completed)) return false;
    if(tab === "ukonczone" && !c.completed) return false;
    if(cat !== "wszystkie" && c.category !== cat) return false;
    if(q){
      const str = (c.title + " " + (c.desc || "") + " " + (c.verse || "")).toLowerCase();
      if(!str.includes(q)) return false;
    }
    return true;
  });

  const katsList = [
    { id: "wszystkie", name: "Wszystkie", icon: "✨" },
    { id: "czytanie", name: "Czytanie", icon: "📖" },
    { id: "modlitwa", name: "Modlitwa", icon: "🙏" },
    { id: "sluzba", name: "Służba", icon: "👥" },
    { id: "studium", name: "Studium", icon: "📝" },
    { id: "zebrania", name: "Zebrania", icon: "🏛️" },
    { id: "owoce", name: "Owoce ducha", icon: "🍎" },
    { id: "inne", name: "Inne", icon: "🎯" }
  ];

  const isAudioMuted = _centrCzyDzwiekWyciszony();

  const panelOtwarty = !!(_centrCeleSzukaj || (cat && cat !== "wszystkie"));
  return '<div class="cenCeleWidok' + (panelOtwarty ? ' cenPanelOtwarty' : '') + '">'
    + '<div class="cenSubHeader">'
    + '<div class="cenSubHeaderLewo">'
    + '<button type="button" class="cenSubWsteczBtn" data-cwidok="centrum" aria-label="Centrum">' + CEN_MODERN_ICO.chevronLeft + ' <span>Centrum</span></button>'
    + '<div class="cenSubTytulBox">'
    + '<div class="cenSubTytul">Duchowe cele i nawyki</div>'
    + '<div class="cenSubPodtytul">Wyznaczaj cele, buduj nawyki i śledź swój wzrost duchowy</div>'
    + '</div></div>'
    + '<div class="cenNaglAkcje">'
    + '<button type="button" class="cenNaglBtnIko' + (isAudioMuted ? ' cenMuted' : '') + '" id="cenBtnPrzelaczDzwiek" title="' + (isAudioMuted ? 'Dźwięki wyciszone — kliknij, aby włączyć' : 'Dźwięki włączone — kliknij, aby wyciszyć') + '">' + (isAudioMuted ? (CEN_MODERN_ICO.bellOff || '🔇') : (CEN_MODERN_ICO.bell || '🔔')) + '</button>'
    + '<button type="button" class="cenNaglBtnIko" data-cakcja="eksport-cele" title="Eksportuj kopię zapasową celów i nawyków (JSON)" style="font-size:14px;">' + CEN_MODERN_ICO.download + '</button>'
    + '<button type="button" class="cenNaglBtnIko" data-cakcja="import-cele" title="Importuj cele i nawyki z pliku JSON" style="font-size:14px;">' + CEN_MODERN_ICO.upload + '</button>'
    + '<button type="button" class="cenFragBtnJW" data-cakcja="szablony-celow" title="Wybierz z katalogu gotowych celów">✨ Szablony celów</button>'
    + '<button type="button" class="cenNaglBtnIko cenCelePlusBtn" data-cakcja="nowy-cel" title="Dodaj nowy cel" aria-label="Dodaj nowy cel">' + CEN_MODERN_ICO.plus + '</button>'
    + '<button type="button" class="cenNaglBtnIko cenCeleMenuBtn" aria-label="Filtry, kategorie i akcje" aria-expanded="' + (panelOtwarty ? 'true' : 'false') + '" onclick="var w=this.closest(\'.cenCeleWidok\');var o=w.classList.toggle(\'cenPanelOtwarty\');w.querySelectorAll(\'.cenCeleMenuBtn,.cenCelePanelBar\').forEach(function(b){b.setAttribute(\'aria-expanded\',o?\'true\':\'false\')})">•••</button>'
    + '</div></div>'
    + '<div class="cenCeleStatsLine">Dziś <b>' + doneTodayCount + ' z ' + habitsCount + '</b> &nbsp;·&nbsp; aktywne <b>' + activeCount + '</b> &nbsp;·&nbsp; seria <b>' + maxStreak + ' ' + _centrOdmianaDni(maxStreak) + '</b></div>'

    + '<div class="cenCeleStatsRow">'
    + '<div class="cenCeleStatTile" style="display:flex;flex-direction:row;align-items:center;gap:12px;">'
    + '<div class="cenRing3d" style="--pct:' + (habitsCount > 0 ? Math.round((doneTodayCount / habitsCount) * 100) : 0) + '%;">'
    + '<div class="cenRing3dIn">' + doneTodayCount + '/' + habitsCount + '</div>'
    + '</div>'
    + '<div>'
    + '<div class="cenCeleStatLbl">Dzisiejszy rytm</div>'
    + '<div class="cenCeleStatVal" style="font-size:16px;">' + doneTodayCount + ' z ' + habitsCount + ' dziś</div>'
    + '</div>'
    + '</div>'

    + '<div class="cenCeleStatTile">'
    + '<div class="cenCeleStatTop">'
    + '<div class="cenCeleStatIko" style="background:rgba(41,70,164,0.12);color:#2946a4;">' + CEN_MODERN_ICO.target + '</div>'
    + '<div class="cenCeleStatVal">' + activeCount + '</div>'
    + '</div>'
    + '<div class="cenCeleStatLbl">Aktywne cele</div>'
    + '</div>'

    + '<div class="cenCeleStatTile">'
    + '<div class="cenCeleStatTop">'
    + '<div class="cenCeleStatIko" style="background:rgba(13,111,83,0.12);color:#0d6f53;">' + CEN_MODERN_ICO.check + '</div>'
    + '<div class="cenCeleStatVal">' + weekMetCount + ' <small style="font-size:12px;font-weight:600;opacity:0.75;">/ ' + habitsCount + '</small></div>'
    + '</div>'
    + '<div class="cenCeleStatLbl">Cele tygodnia</div>'
    + '</div>'

    + '<div class="cenCeleStatTile">'
    + '<div class="cenCeleStatTop">'
    + '<div class="cenCeleStatIko" style="background:rgba(167,85,22,0.12);color:#a75516;">' + CEN_MODERN_ICO.flame + '</div>'
    + '<div class="cenCeleStatVal">' + maxStreak + ' <small style="font-size:12px;font-weight:600;opacity:0.8;">' + _centrOdmianaDni(maxStreak) + '</small></div>'
    + '</div>'
    + '<div class="cenCeleStatLbl">Najdłuższa seria</div>'
    + '</div>'
    + '</div>'

    + '<div class="cenCeleTabsWrap" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px;">'
    + '<div class="cenTabsRow" style="overflow-x:auto;margin-bottom:0;">'
    + '<button type="button" class="cenTabBtn' + (tab==="aktywne"?' active':'') + '" data-cel-tab="aktywne">Aktywne (' + activeCount + ')</button>'
    + '<button type="button" class="cenTabBtn' + (tab==="nawyki"?' active':'') + '" data-cel-tab="nawyki">🔥 Nawyki (' + habitsCount + ')</button>'
    + '<button type="button" class="cenTabBtn' + (tab==="ukonczone"?' active':'') + '" data-cel-tab="ukonczone">Ukończone (' + doneCount + ')</button>'
    + '<button type="button" class="cenTabBtn' + (tab==="wszystkie"?' active':'') + '" data-cel-tab="wszystkie">Wszystkie (' + totalCount + ')</button>'
    + '</div>'

    + '<div style="position:relative;min-width:200px;flex:1;max-width:320px;">'
    + '<input type="search" id="cenCeleSzukajInp" class="cenSzukajInp" placeholder="Szukaj celów, wersetów..." value="' + esc(_centrCeleSzukaj || "") + '" style="width:100%;padding:7px 12px 7px 32px;font-size:12.5px;border-radius:20px;border:1px solid var(--border-soft);background:var(--cen-card-bg);color:var(--cen-text);box-sizing:border-box;">'
    + '<span style="position:absolute;left:10px;top:50%;transform:translateY(-50%);font-size:13px;opacity:0.5;pointer-events:none;">🔍</span>'
    + '<button type="button" id="cenCeleWyczyscSzukaj" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:none;color:var(--cen-text-muted);font-size:14px;cursor:pointer;padding:2px 6px;display:' + (_centrCeleSzukaj ? 'block' : 'none') + ';" title="Wyczyść szukanie">✕</button>'
    + '</div>'
    + '</div>'

    + '<button type="button" class="cenCelePanelBar" aria-expanded="' + (panelOtwarty ? 'true' : 'false') + '" onclick="var w=this.closest(\'.cenCeleWidok\');var o=w.classList.toggle(\'cenPanelOtwarty\');w.querySelectorAll(\'.cenCeleMenuBtn,.cenCelePanelBar\').forEach(function(b){b.setAttribute(\'aria-expanded\',o?\'true\':\'false\')})"><span>Filtry, kategorie i akcje</span><span class="cenCelePanelBarStrz">▾</span></button>'
    + '<div class="cenCeleChipyRow" style="display:flex;align-items:center;gap:6px;overflow-x:auto;padding-bottom:10px;margin-bottom:14px;">'
    + katsList.map(k => {
        const isSel = (cat === k.id);
        return '<button type="button" class="btn' + (isSel ? ' primary' : '') + '" data-cel-cat="' + k.id + '" style="font-size:12px;padding:5px 11px;border-radius:20px;white-space:nowrap;gap:4px;">'
          + k.icon + ' ' + esc(k.name)
          + '</button>';
      }).join('')
    + '</div>'

    + (tab !== "ukonczone" ? _centrPrzegladTygodniaHtml(cele) : '')

    + '<div id="cenCeleGridWrap">'
    + (!filtered.length
        ? '<div class="cenPusto" style="padding:40px 20px;text-align:center;">'
          + '<div style="font-size:36px;margin-bottom:10px;">🎯</div>'
          + '<div style="font-size:16px;font-weight:700;color:var(--cen-text);margin-bottom:6px;">' + (_centrCeleSzukaj ? 'Brak pasujących celów' : 'Brak celów w tej kategorii') + '</div>'
          + '<div style="font-size:13px;color:var(--cen-text-muted);margin-bottom:18px;">' + (_centrCeleSzukaj ? 'Spróbuj wpisać inną frazę lub wyczyść wyszukiwanie.' : 'Dodaj swój pierwszy cel lub skorzystaj z gotowych inspirujących szablonów.') + '</div>'
          + '<div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">'
          + '<button type="button" class="btn primary" data-cakcja="szablony-celow">✨ Wybierz z katalogu szablonów</button>'
          + '<button type="button" class="btn" data-cakcja="nowy-cel">+ Własny cel</button>'
          + (cele.length === 0 ? '<button type="button" class="btn" data-cakcja="import-cele">' + CEN_MODERN_ICO.upload + ' Przywróć z kopii JSON</button>' : '')
          + '</div></div>'
        : '<div class="cenPlanGrid" style="grid-template-columns:repeat(auto-fill, minmax(min(100%, 320px), 1fr));gap:16px;">'
          + filtered.map(c => _centrKartaCeluHtml(c)).join('')
          + '</div>')
    + '</div>'
    + '</div>';
}

function _centrSyncModalCeluVisuals(catVal, typeVal, colorVal){
  catVal = catVal || "czytanie";
  typeVal = typeVal || "habit";
  colorVal = colorVal || "#3b82f6";

  const inpCat = $("celInpCategory");
  const inpType = $("celInpType");
  const inpColor = $("celInpColor");
  if(inpCat) inpCat.value = catVal;
  if(inpType) inpType.value = typeVal;
  if(inpColor) inpColor.value = colorVal;

  const catChips = document.querySelectorAll("#celCatChips .cenGoalCatChip");
  catChips.forEach(chip => {
    if(chip.dataset.cat === catVal){
      chip.classList.add("active");
    } else {
      chip.classList.remove("active");
    }
  });

  const typeCards = document.querySelectorAll("#celTypeCards .cenGoalTypeCard");
  typeCards.forEach(card => {
    if(card.dataset.type === typeVal){
      card.classList.add("active");
    } else {
      card.classList.remove("active");
    }
  });

  const colorDots = document.querySelectorAll("#celColorSwatches .cenColorDot");
  colorDots.forEach(dot => {
    if(dot.dataset.color === colorVal){
      dot.classList.add("active");
    } else {
      dot.classList.remove("active");
    }
  });

  const numFields = $("celNumericFields");
  const stepsFields = $("celStepsFields");
  const habitFields = $("celHabitFields");
  if(numFields) numFields.style.display = (typeVal === "numeric") ? "block" : "none";
  if(stepsFields) stepsFields.style.display = (typeVal === "steps") ? "block" : "none";
  if(habitFields) habitFields.style.display = (typeVal === "habit") ? "block" : "none";

  const iconBadge = $("modalCelIconBadge");
  const catInfo = _centrKategorieMap[catVal] || { name: "Cel", icon: "🎯", color: colorVal };
  if(iconBadge){
    iconBadge.textContent = catInfo.icon || "🎯";
    iconBadge.style.setProperty("--goal-color", colorVal || catInfo.color || "#3b82f6");
  }
}

function _centrPokazModalCelu(celIdOrData){
  const modal = $("modalCelEdycja");
  if(!modal) return;
  const tytul = $("modalCelEdycjaTytul");
  const subtext = $("modalCelEdycjaSub");
  const kicker = $("modalCelKicker");
  const inpId = $("celInpId");
  const inpTitle = $("celInpTitle");
  const inpDesc = $("celInpDesc");
  const inpCurrent = $("celInpCurrent");
  const inpTarget = $("celInpTarget");
  const inpUnit = $("celInpUnit");
  const inpStepsText = $("celInpStepsText");
  const inpVerse = $("celInpVerse");
  const inpDeadline = $("celInpDeadline");
  const inpHabitTarget = $("celInpHabitTarget");
  const inpHabitDuration = $("celInpHabitDuration");
  const inpHabitAutoRenew = $("celInpHabitAutoRenew");
  const inpHabitTime = $("celInpHabitTime");

  if(typeof celIdOrData === "string"){
    const cele = _centrPobierzCele();
    const c = cele.find(x => x.id === celIdOrData);
    if(c){
      if(tytul) tytul.textContent = "Edytuj cel duchowy";
      if(subtext) subtext.textContent = "Modyfikuj parametry, etapy lub cel duchowy";
      if(kicker) kicker.textContent = "✦ EDYCJA CELU DUCHOWEGO";
      if(inpId) inpId.value = c.id;
      if(inpTitle) inpTitle.value = c.title || "";
      if(inpDesc) inpDesc.value = c.desc || "";
      if(inpCurrent) inpCurrent.value = c.current || 0;
      if(inpTarget) inpTarget.value = c.target || 10;
      if(inpUnit) inpUnit.value = c.unit || "godz.";
      if(inpStepsText) inpStepsText.value = (c.steps || []).map(s => (typeof s === "string" ? s : s.t)).join("\n");
      if(inpVerse) inpVerse.value = c.verse || "";
      if(inpDeadline) inpDeadline.value = c.deadline || "";
      if(inpHabitTarget) inpHabitTarget.value = c.habitTarget || 7;
      if(inpHabitDuration) inpHabitDuration.value = c.habitDuration !== undefined ? c.habitDuration : "0";
      if(inpHabitAutoRenew) inpHabitAutoRenew.checked = c.habitAutoRenew !== false;
      if(inpHabitTime) inpHabitTime.value = c.habitTime !== undefined ? c.habitTime : "15";
      _centrSyncModalCeluVisuals(c.category || "czytanie", c.type || "habit", c.color || "#3b82f6");
      openModal("modalCelEdycja");
      setTimeout(() => { if(inpTitle) inpTitle.focus(); }, 80);
      return;
    }
  } else if(celIdOrData && typeof celIdOrData === "object"){
    const isEdit = !!celIdOrData.id;
    if(tytul) tytul.textContent = isEdit ? "Edytuj cel duchowy" : "Nowy cel duchowy";
    if(subtext) subtext.textContent = isEdit ? "Modyfikuj parametry, etapy lub cel duchowy" : "Wzmacniaj wiarę i buduj trwałe nawyki duchowe";
    if(kicker) kicker.textContent = isEdit ? "✦ EDYCJA CELU DUCHOWEGO" : "✦ DUCHOWE CELE I NAWYKI";
    if(inpId) inpId.value = celIdOrData.id || "";
    if(inpTitle) inpTitle.value = celIdOrData.title || "";
    if(inpDesc) inpDesc.value = celIdOrData.desc || "";
    if(inpCurrent) inpCurrent.value = celIdOrData.current || 0;
    if(inpTarget) inpTarget.value = celIdOrData.target || 10;
    if(inpUnit) inpUnit.value = celIdOrData.unit || "godz.";
    if(inpStepsText) inpStepsText.value = (celIdOrData.steps || []).map(s => (typeof s === "string" ? s : s.t)).join("\n");
    if(inpVerse) inpVerse.value = celIdOrData.verse || "";
    if(inpDeadline) inpDeadline.value = celIdOrData.deadline || "";
    if(inpHabitTarget) inpHabitTarget.value = celIdOrData.habitTarget || 7;
    if(inpHabitDuration) inpHabitDuration.value = celIdOrData.habitDuration !== undefined ? celIdOrData.habitDuration : "0";
    if(inpHabitAutoRenew) inpHabitAutoRenew.checked = celIdOrData.habitAutoRenew !== false;
    if(inpHabitTime) inpHabitTime.value = celIdOrData.habitTime !== undefined ? celIdOrData.habitTime : "15";
    _centrSyncModalCeluVisuals(celIdOrData.category || "czytanie", celIdOrData.type || "habit", celIdOrData.color || "#3b82f6");
    openModal("modalCelEdycja");
    setTimeout(() => { if(inpTitle) inpTitle.focus(); }, 80);
    return;
  }

  if(tytul) tytul.textContent = "Nowy cel duchowy";
  if(subtext) subtext.textContent = "Wzmacniaj wiarę i buduj trwałe nawyki duchowe";
  if(kicker) kicker.textContent = "✦ DUCHOWE CELE I NAWYKI";
  if(inpId) inpId.value = "";
  if(inpTitle) inpTitle.value = "";
  if(inpDesc) inpDesc.value = "";
  if(inpCurrent) inpCurrent.value = 0;
  if(inpTarget) inpTarget.value = 10;
  if(inpUnit) inpUnit.value = "godz.";
  if(inpStepsText) inpStepsText.value = "";
  if(inpVerse) inpVerse.value = "";
  if(inpDeadline) inpDeadline.value = "";
  if(inpHabitTarget) inpHabitTarget.value = 7;
  if(inpHabitDuration) inpHabitDuration.value = "0";
  if(inpHabitAutoRenew) inpHabitAutoRenew.checked = true;
  if(inpHabitTime) inpHabitTime.value = "15";
  _centrSyncModalCeluVisuals("czytanie", "habit", "#3b82f6");
  openModal("modalCelEdycja");
  setTimeout(() => { if(inpTitle) inpTitle.focus(); }, 80);
}

function _centrZapiszFormularzCelu(){
  const inpId = $("celInpId");
  const inpTitle = $("celInpTitle");
  const inpDesc = $("celInpDesc");
  const inpCat = $("celInpCategory");
  const inpType = $("celInpType");
  const inpCurrent = $("celInpCurrent");
  const inpTarget = $("celInpTarget");
  const inpUnit = $("celInpUnit");
  const inpStepsText = $("celInpStepsText");
  const inpVerse = $("celInpVerse");
  const inpDeadline = $("celInpDeadline");
  const inpColor = $("celInpColor");
  const inpHabitTarget = $("celInpHabitTarget");
  const inpHabitDuration = $("celInpHabitDuration");
  const inpHabitAutoRenew = $("celInpHabitAutoRenew");
  const inpHabitTime = $("celInpHabitTime");

  const titleVal = (inpTitle ? inpTitle.value : "").trim();
  if(!titleVal){
    if(inpTitle) {
      inpTitle.focus();
      inpTitle.classList.add("shake-error");
      setTimeout(() => inpTitle.classList.remove("shake-error"), 500);
    }
    toast("Wpisz tytuł celu", "err");
    return;
  }

  const typeVal = inpType ? inpType.value : "habit";
  const dane = {
    id: inpId ? inpId.value : "",
    title: titleVal,
    desc: (inpDesc ? inpDesc.value : "").trim(),
    category: inpCat ? inpCat.value : "inne",
    type: typeVal,
    verse: (inpVerse ? inpVerse.value : "").trim(),
    deadline: (inpDeadline ? inpDeadline.value : "").trim(),
    color: inpColor ? inpColor.value : "#3b82f6"
  };

  if(typeVal === "habit"){
    dane.habitTarget = Math.min(7, Math.max(1, Number(inpHabitTarget ? inpHabitTarget.value : 7) || 7));
    dane.habitDuration = Math.max(0, Number(inpHabitDuration ? inpHabitDuration.value : 0) || 0);
    dane.habitAutoRenew = inpHabitAutoRenew ? inpHabitAutoRenew.checked : true;
    dane.habitTime = Math.max(0, Number(inpHabitTime ? inpHabitTime.value : 0) || 0);
  } else if(typeVal === "numeric"){
    dane.current = Number(inpCurrent ? inpCurrent.value : 0) || 0;
    dane.target = Math.max(1, Number(inpTarget ? inpTarget.value : 10) || 10);
    dane.unit = (inpUnit ? inpUnit.value : "").trim() || "godz.";
  } else if(typeVal === "steps"){
    const rawLines = (inpStepsText ? inpStepsText.value : "").split("\n").map(s => s.trim()).filter(Boolean);
    let existingSteps = [];
    if(dane.id){
      const cur = _centrPobierzCele().find(x => x.id === dane.id);
      if(cur && Array.isArray(cur.steps)) existingSteps = cur.steps;
    }
    dane.steps = rawLines.map((line, idx) => {
      const prev = existingSteps[idx];
      return {
        t: line,
        done: (prev && prev.t === line) ? prev.done : false
      };
    });
  }

  _centrDodajLubEdytujCel(dane);
  closeModal("modalCelEdycja");
  toast(dane.id ? "Zaktualizowano cel duchowy" : "Dodano nowy cel duchowy", "ok");
  rysujCentrum();
}

function _centrPokazModalSzablonow(){
  const kontener = $("cenSzablonyLista");
  if(kontener){
    kontener.innerHTML = BIBLE_SPIRITUAL_GOALS_TEMPLATES.map((tpl, idx) => {
      const catInfo = _centrKategorieMap[tpl.category] || { name: "Cel", icon: "🎯", color: "#3b82f6" };
      let typeLabel = "🔥 Nawyk powtarzalny";
      if(tpl.type === "numeric") typeLabel = "🎯 Cel liczbowy (" + tpl.target + " " + tpl.unit + ")";
      else if(tpl.type === "steps") typeLabel = "📋 Zadanie etapowe (" + (tpl.steps ? tpl.steps.length : 0) + " etapów)";
      else if(tpl.type === "boolean") typeLabel = "✅ Cel jednoetapowy";

      return '<div class="cenTemplateCard">'
        + '<div>'
        + '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:8px;">'
        + '<span class="cenCelCatBadge" style="background:color-mix(in srgb, ' + (tpl.color || catInfo.color) + ' 16%, transparent);color:' + (tpl.color || catInfo.color) + ';">'
        + catInfo.icon + ' ' + catInfo.name
        + '</span>'
        + '<span style="font-size:11.5px;color:var(--cen-text-muted);font-weight:600;">' + typeLabel + '</span>'
        + '</div>'
        + '<div style="font-size:14.5px;font-weight:700;color:var(--cen-text);margin-bottom:5px;line-height:1.35;">' + esc(tpl.title) + '</div>'
        + '<div style="font-size:12.5px;color:var(--cen-text-sub);line-height:1.45;">' + esc(tpl.desc) + '</div>'
        + (tpl.verse ? '<div style="font-size:11.5px;font-style:italic;color:var(--cen-text-muted);margin-top:7px;display:flex;align-items:center;gap:5px;"><span>📖</span> <b>' + esc(tpl.verse) + '</b></div>' : '')
        + '</div>'
        + '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px;padding-top:10px;border-top:1px solid var(--border-soft);">'
        + '<button type="button" class="btn" style="font-size:12px;padding:6px 12px;border-radius:8px;" data-szablon-dostosuj="' + idx + '">Dostosuj…</button>'
        + '<button type="button" class="btn primary" style="font-size:12px;padding:6px 14px;border-radius:8px;" data-szablon-dodaj="' + idx + '">+ Dodaj od razu</button>'
        + '</div>'
        + '</div>';
    }).join("");
  }
  openModal("modalCelSzablony");
}

/* Eksport i import celów duchowych i nawyków do pliku JSON */
function _centrEksportujCele(){
  try {
    const cele = _centrPobierzCele();
    const backup = {
      version: 1,
      app: "JW-Study",
      type: "jw_centr_cele_duchowe",
      exportDate: new Date().toISOString(),
      cele: cele
    };
    const jsonStr = JSON.stringify(backup, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const dStr = new Date().toISOString().slice(0, 10);
    download(blob, "jw_cele_i_nawyki_" + dStr + ".json");
    toast("Wyeksportowano " + cele.length + " celów i nawyków do pliku JSON", "ok");
  } catch(e) {
    toast("Błąd podczas eksportu: " + (e.message || e), "err");
  }
}

function _centrImportujCele(file){
  if(!file) return;
  const reader = new FileReader();
  reader.onload = async function(e){
    try {
      const data = JSON.parse(e.target.result);
      let incoming = [];
      if(Array.isArray(data)){
        incoming = data;
      } else if(data && Array.isArray(data.cele)){
        incoming = data.cele;
      } else if(data && typeof data === "object" && Array.isArray(data.goals)){
        incoming = data.goals;
      } else {
        throw new Error("Plik nie zawiera listy celów duchowych.");
      }

      if(!incoming.length){
        toast("Plik nie zawiera żadnych celów duchowych", "warn");
        return;
      }

      const curCele = _centrPobierzCele();
      let scalic = true;
      if(curCele.length > 0){
        const promptMsg = "Znaleziono " + incoming.length + " celów w pliku kopii zapasowej.\nCzy chcesz połączyć je z obecnymi celami (" + curCele.length + "), czy zastąpić wszystkie obecne cele?";
        if(typeof askConfirm === "function"){
          scalic = await askConfirm("Import celów duchowych", promptMsg, {
            okLabel: "Połącz (dodaj nowe)",
            cancelLabel: "Zastąp wszystkie"
          });
        } else {
          scalic = confirm(promptMsg + "\n\nKliknij OK, aby połączyć (zalecane), lub Anuluj, aby zastąpić.");
        }
      }

      let wynikowe = [];
      if(scalic && curCele.length > 0){
        const map = new Map();
        curCele.forEach(c => { if(c && c.id) map.set(c.id, c); });
        let dodanoLicznik = 0;
        incoming.forEach(c => {
          if(!c || !c.title) return;
          if(!c.id || map.has(c.id)){
            if(c.id && map.has(c.id)){
              const istn = map.get(c.id);
              if(istn.type === "habit" && c.history && typeof c.history === "object"){
                if(!istn.history || typeof istn.history !== "object") istn.history = {};
                Object.keys(c.history).forEach(d => { if(c.history[d]) istn.history[d] = true; });
              }
              return;
            }
            c.id = "cel_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6);
          }
          map.set(c.id, c);
          dodanoLicznik++;
        });
        wynikowe = Array.from(map.values());
      } else {
        wynikowe = incoming.map(c => {
          if(!c.id) c.id = "cel_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6);
          return c;
        });
      }

      _centrZapiszCele(wynikowe);
      if(typeof cenCelebration === "function") cenCelebration();
      if(typeof cenPlaySound === "function") cenPlaySound("complete");
      toast("Pomyślnie zaimportowano cele duchowe (" + incoming.length + ")!", "ok");
      if(typeof rysujCentrum === "function") rysujCentrum();
    } catch(err){
      toast("Błąd importu celów: " + (err.message || "Niepoprawny format pliku JSON"), "err");
    }
  };
  reader.readAsText(file, "UTF-8");
}

function _centrOtworzDialogImportu(){
  let inp = $("cenInputImportCele");
  if(!inp){
    inp = document.createElement("input");
    inp.type = "file";
    inp.id = "cenInputImportCele";
    inp.accept = ".json,application/json";
    inp.style.display = "none";
    document.body.appendChild(inp);
    inp.addEventListener("change", function(e){
      const file = e.target.files && e.target.files[0];
      if(file) _centrImportujCele(file);
      inp.value = "";
    });
  }
  inp.click();
}

/* ==========================================================================
   7a-2. STOPER I MINUTNIK SKUPIENIA DLA CELÓW I NAWYKÓW (v5.0)
   ========================================================================== */

let _centrStoperStan = {
  celId: null,
  trybOdliczania: true, // true = Minutnik (odliczanie w dół), false = Stoper (naliczanie w górę)
  calkowityCzasSek: 1500, // domyślnie 25 min (lub pobrane z c.habitTime * 60)
  pozostaloSek: 1500,
  uplyneloSek: 0,
  dziala: false,
  zakonczony: false,
  timerId: null,
  lastTick: 0,
  startTimestamp: null,
  initialPozostaloSek: 1500,
  initialUplyneloSek: 0,
  notifiedDone: false
};
window._centrStoperStan = _centrStoperStan;

function _centrFormatujCzasStoper(sek){
  sek = Math.max(0, Math.floor(sek || 0));
  const h = Math.floor(sek / 3600);
  const m = Math.floor((sek % 3600) / 60);
  const s = sek % 60;
  const pad = (n) => String(n).padStart(2, '0');
  if(h > 0){
    return h + ':' + pad(m) + ':' + pad(s);
  }
  return pad(m) + ':' + pad(s);
}

function _centrObliczDelteDlaCeluNumerycznego(c, uplyneloSek){
  if(!c || c.type !== "numeric") return 1;
  const unit = String(c.unit || "").trim().toLowerCase();

  let sek = parseInt(uplyneloSek, 10) || 0;
  if(sek <= 0 && _centrStoperStan && _centrStoperStan.trybOdliczania && _centrStoperStan.calkowityCzasSek > 0){
    sek = _centrStoperStan.calkowityCzasSek;
  }
  sek = Math.max(0, sek);

  // Godziny (np. "godz", "godz.", "godziny", "godzin", "h", "godz/mies")
  const isGodz = /^(h|godz\.?|godzin[ay]?)$/i.test(unit) || /\b(godz|godzin|hours?)\b/i.test(unit);

  // Minuty (np. "min", "min.", "minuty", "minut", "m")
  const isMin = /^(m|min\.?|minut[ay]?)$/i.test(unit) || /\b(min|minut|minutes?)\b/i.test(unit);

  if(isGodz){
    if(sek === 0) return 0.1;
    const h = sek / 3600;
    const rounded = Math.round(h * 10) / 10;
    return Math.max(0.1, rounded);
  }

  if(isMin){
    if(sek === 0) return 1;
    const m = Math.round(sek / 60);
    return Math.max(1, m);
  }

  return 1;
}

function _centrWyczyscStoperZLS(){
  try {
    if(typeof lsRem === "function") lsRem(KP + "CentrumStoperStan");
    else if(typeof lsRemove === "function") lsRemove(KP + "CentrumStoperStan");
    else if(typeof localStorage !== "undefined") localStorage.removeItem(KP + "CentrumStoperStan");
    if(typeof localStorage !== "undefined") localStorage.removeItem("jw_cen_stoper_state");
  } catch(e){}
}

function _centrZapiszStoperDoLS(){
  try {
    const stan = _centrStoperStan;
    if(!stan || (!stan.celId && !stan.dziala && stan.uplyneloSek === 0 && !stan.zakonczony)){
      _centrWyczyscStoperZLS();
      return;
    }
    const data = {
      celId: stan.celId,
      trybOdliczania: stan.trybOdliczania,
      calkowityCzasSek: stan.calkowityCzasSek,
      pozostaloSek: stan.pozostaloSek,
      uplyneloSek: stan.uplyneloSek,
      dziala: stan.dziala,
      zakonczony: stan.zakonczony,
      startTimestamp: stan.startTimestamp,
      initialPozostaloSek: stan.initialPozostaloSek,
      initialUplyneloSek: stan.initialUplyneloSek,
      notifiedDone: !!stan.notifiedDone,
      lastTimestamp: Date.now()
    };
    const jsonStr = JSON.stringify(data);
    if(typeof lsSet === "function") lsSet(KP + "CentrumStoperStan", jsonStr);
    else if(typeof localStorage !== "undefined") localStorage.setItem(KP + "CentrumStoperStan", jsonStr);
    if(typeof localStorage !== "undefined") localStorage.setItem("jw_cen_stoper_state", jsonStr);
  } catch(e){}
}


function _centrPrzywrocPozycjeFloatingTimer(){
  const floatEl = $("cenFloatingTimer");
  if(!floatEl) return;
  if(window.innerWidth <= 600){
    floatEl.style.left = "";
    floatEl.style.top = "";
    floatEl.style.right = "";
    floatEl.style.bottom = "";
    return;
  }
  let pos = null;
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem("jw_cen_stoper_pos") : null;
    if(raw) pos = JSON.parse(raw);
  } catch(e){}

  if(pos && typeof pos.left === "number" && typeof pos.top === "number"){
    const pad = 10;
    const w = floatEl.offsetWidth || 260;
    const h = floatEl.offsetHeight || 50;
    const maxLeft = Math.max(pad, window.innerWidth - w - pad);
    const maxTop = Math.max(pad, window.innerHeight - h - pad);
    const left = Math.max(pad, Math.min(maxLeft, pos.left));
    const top = Math.max(pad, Math.min(maxTop, pos.top));
    floatEl.style.left = left + "px";
    floatEl.style.top = top + "px";
    floatEl.style.right = "auto";
    floatEl.style.bottom = "auto";
  } else {
    floatEl.style.left = "";
    floatEl.style.top = "";
    floatEl.style.right = "";
    floatEl.style.bottom = "";
  }
}

let _cenFloatJustDragged = false;
window._cenFloatJustDragged = false;

function _centrInicjalizujDraggableFloatingTimer(){
  const floatEl = $("cenFloatingTimer");
  if(!floatEl || floatEl._dragInitialized) return;
  floatEl._dragInitialized = true;

  _centrPrzywrocPozycjeFloatingTimer();

  let startX = 0, startY = 0;
  let initLeft = 0, initTop = 0;
  let isDragging = false;
  let currentPointerId = null;

  const onPointerDown = (e) => {
    if(window.innerWidth <= 600) return;
    if(e.button !== undefined && e.button !== 0) return;
    if(e.target.closest("button, .cenFloatTimerBtn")) return;

    const rect = floatEl.getBoundingClientRect();
    startX = e.clientX;
    startY = e.clientY;
    initLeft = rect.left;
    initTop = rect.top;
    isDragging = false;
    currentPointerId = e.pointerId;

    try {
      floatEl.setPointerCapture(e.pointerId);
    } catch(_){}

    // Upewnij się, że nie zostały żadne wiszące nasłuchiwacze z poprzedniego gestu
    document.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("pointerup", onPointerUp);
    document.removeEventListener("pointercancel", onPointerUp);
    window.removeEventListener("touchend", onPointerUp);
    window.removeEventListener("touchcancel", onPointerUp);
    window.removeEventListener("blur", onPointerUp);

    document.addEventListener("pointermove", onPointerMove, { passive: false });
    document.addEventListener("pointerup", onPointerUp, { passive: false });
    document.addEventListener("pointercancel", onPointerUp, { passive: false });
    window.addEventListener("touchend", onPointerUp, { passive: false });
    window.addEventListener("touchcancel", onPointerUp, { passive: false });
    window.addEventListener("blur", onPointerUp);
  };

  const onPointerMove = (e) => {
    if(currentPointerId !== null && e.pointerId !== currentPointerId) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if(!isDragging){
      if(Math.hypot(dx, dy) > 5){
        isDragging = true;
        floatEl.classList.add("dragging");
      }
    }

    if(isDragging){
      e.preventDefault();
      const pad = 10;
      const w = floatEl.offsetWidth || 260;
      const h = floatEl.offsetHeight || 50;
      const maxLeft = Math.max(pad, window.innerWidth - w - pad);
      const maxTop = Math.max(pad, window.innerHeight - h - pad);

      const targetLeft = Math.max(pad, Math.min(maxLeft, initLeft + dx));
      const targetTop = Math.max(pad, Math.min(maxTop, initTop + dy));

      floatEl.style.left = targetLeft + "px";
      floatEl.style.top = targetTop + "px";
      floatEl.style.right = "auto";
      floatEl.style.bottom = "auto";
    }
  };

  const onPointerUp = (e) => {
    if(e && e.type !== "blur" && e.type !== "touchcancel" && currentPointerId !== null && e.pointerId !== undefined && e.pointerId !== currentPointerId) return;

    document.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("pointerup", onPointerUp);
    document.removeEventListener("pointercancel", onPointerUp);
    window.removeEventListener("touchend", onPointerUp);
    window.removeEventListener("touchcancel", onPointerUp);
    window.removeEventListener("blur", onPointerUp);

    document.body.classList.remove("wTrakcieChwytu", "przenoszenieNotatki");
    document.querySelectorAll(".chwytDuszek").forEach(x=>x.remove());

    try {
      if(currentPointerId !== null) floatEl.releasePointerCapture(currentPointerId);
    } catch(_){}
    currentPointerId = null;

    floatEl.classList.remove("dragging");
    if(isDragging){
      _cenFloatJustDragged = true;
      window._cenFloatJustDragged = true;
      setTimeout(() => {
        _cenFloatJustDragged = false;
        window._cenFloatJustDragged = false;
      }, 200);

      const rect = floatEl.getBoundingClientRect();
      const pos = { left: Math.round(rect.left), top: Math.round(rect.top) };
      try {
        localStorage.setItem("jw_cen_stoper_pos", JSON.stringify(pos));
      } catch(_) {}
      isDragging = false;
    }
  };

  floatEl.addEventListener("pointerdown", onPointerDown);

  window.addEventListener("resize", () => {
    _centrPrzywrocPozycjeFloatingTimer();
  });
}

function _centrMinimalizujStoper(){
  if(typeof closeModal === "function") closeModal("modalCelTimer");
  _centrNaZamkniecieStopera();
}

let _centrStoperWorker = null;

function _centrPobierzLubStworzWorker(){
  if(_centrStoperWorker) return _centrStoperWorker;
  try {
    if(typeof Worker !== "undefined" && typeof Blob !== "undefined" && typeof URL !== "undefined"){
      const workerCode = "let t = null;\n"
        + "self.onmessage = function(e){\n"
        + "  if(e.data === 'start'){\n"
        + "    if(t) clearInterval(t);\n"
        + "    t = setInterval(function(){ self.postMessage('tick'); }, 1000);\n"
        + "  } else if(e.data === 'stop'){\n"
        + "    if(t) clearInterval(t);\n"
        + "    t = null;\n"
        + "  }\n"
        + "};";
      const blob = new Blob([workerCode], { type: "application/javascript" });
      const workerUrl = URL.createObjectURL(blob);
      _centrStoperWorker = new Worker(workerUrl);
      setTimeout(()=>{ try { URL.revokeObjectURL(workerUrl); } catch(_e){} }, 2000);
      _centrStoperWorker.onmessage = function(e){
        if(e.data === "tick"){
          _centrStoperTickKrok();
        }
      };
      _centrStoperWorker.onerror = function(){
        try { _centrStoperWorker.terminate(); }catch(err){}
        _centrStoperWorker = null;
        if (!_centrStoperStan.timerId && _centrStoperStan.dziala) {
          _centrStoperStan.timerId = setInterval(function(){ _centrStoperTickKrok(); }, 1000);
        }
      };
    }
  } catch(e){
    _centrStoperWorker = null;
  }
  return _centrStoperWorker;
}

/* Ciche audio w tle zapobiega usypianiu wątku JS na urządzeniach mobilnych (iOS Safari, Android) podczas przełączania na aplikację JW Library */
let _centrSilentAudio = null;

function _centrUruchomSilentAudio(){
  try {
    if(!_centrSilentAudio){
      const silentWav = "data:audio/wav;base64,UklGRjIAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YRAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";
      _centrSilentAudio = new Audio(silentWav);
      _centrSilentAudio.loop = true;
      _centrSilentAudio.volume = 0.001;
    }
    const p = _centrSilentAudio.play();
    if(p && typeof p.catch === "function"){
      p.catch(() => {});
    }
    if(typeof navigator !== "undefined" && "mediaSession" in navigator && typeof MediaMetadata !== "undefined"){
      let nazwa = "Sesja skupienia";
      try {
        if(_centrStoperStan && _centrStoperStan.celId && typeof _centrPobierzCele === "function"){
          const c = _centrPobierzCele().find(x => x.id === _centrStoperStan.celId);
          if(c && c.title) nazwa = c.title;
        }
      } catch(_){}
      navigator.mediaSession.metadata = new MediaMetadata({
        title: "⏱️ " + nazwa,
        artist: "JW Study",
        album: "Cele duchowe"
      });
      navigator.mediaSession.playbackState = "playing";
    }
  } catch(e){}
}

function _centrZatrzymajSilentAudio(){
  try {
    if(_centrSilentAudio){
      _centrSilentAudio.pause();
      _centrSilentAudio.currentTime = 0;
    }
    if(typeof navigator !== "undefined" && "mediaSession" in navigator){
      navigator.mediaSession.playbackState = "paused";
    }
  } catch(e){}
}

/* Aktualizacja tytułu zakładki/okna — użytkownik widzi odliczanie nawet czytając w innej aplikacji na podzielonym ekranie lub pasku */
let _centrOryginalnyTytulStrony = "";

function _centrAktualizujTytulStrony(displaySek){
  try {
    if(typeof document === "undefined") return;
    if(!_centrOryginalnyTytulStrony){
      _centrOryginalnyTytulStrony = document.title || "JW Study";
    }
    const stan = _centrStoperStan;
    if(!stan || (!stan.dziala && !stan.zakonczony)){
      document.title = _centrOryginalnyTytulStrony;
      return;
    }
    if(stan.zakonczony){
      document.title = "🎉 Czas minął! — " + _centrOryginalnyTytulStrony;
      return;
    }
    const czasStr = _centrFormatujCzasStoper(displaySek);
    document.title = "⏱️ " + czasStr + " — " + _centrOryginalnyTytulStrony;
  } catch(e){}
}

function _centrPrzywrocTytulStrony(){
  try {
    if(typeof document !== "undefined" && _centrOryginalnyTytulStrony){
      document.title = _centrOryginalnyTytulStrony;
    }
  } catch(e){}
}

function _centrUruchomTimerWatek(){
  _centrZatrzymajTimerWatek();
  const worker = _centrPobierzLubStworzWorker();
  let workerAktywny = false;
  if(worker){
    try {
      worker.postMessage("start");
      workerAktywny = true;
    } catch(e){
      _centrStoperWorker = null;
      workerAktywny = false;
    }
  }
  // Fallback na setInterval tylko wtedy, gdy Worker nie jest aktywny
  if(!workerAktywny){
    _centrStoperStan.timerId = setInterval(function(){
      _centrStoperTickKrok();
    }, 1000);
  }
}

function _centrZatrzymajTimerWatek(){
  if(_centrStoperWorker){
    try {
      _centrStoperWorker.postMessage("stop");
    } catch(e){}
  }
  if(_centrStoperStan.timerId){
    clearInterval(_centrStoperStan.timerId);
    _centrStoperStan.timerId = null;
  }
}

function _centrWyslijNotyfikacjeUkonczeniaStopera(nazwaCelu){
  try {
    if(typeof navigator !== "undefined" && typeof navigator.vibrate === "function"){
      navigator.vibrate([300, 150, 300, 150, 400]);
    }
  } catch(e){}

  try {
    if(!("Notification" in window)) return;
    if(Notification.permission !== "granted") return;
    const tytul = "⏱️ Czas sesji skupienia minął! 🎉";
    const tresc = nazwaCelu ? ("Ukończono czas dla: „" + nazwaCelu + "”. Dotknij, aby zaliczyć postęp!") : "Czas sesji skupienia dobiegł końca. Dotknij, aby zaliczyć postęp!";
    const options = {
      body: tresc,
      icon: "icon-192.png",
      badge: "favicon-32.png",
      tag: "jw-study-timer-done",
      renotify: true,
      requireInteraction: true,
      data: { widok: "cele", celId: (_centrStoperStan && _centrStoperStan.celId) || null, stoper: true }
    };
    if("serviceWorker" in navigator && navigator.serviceWorker.ready){
      navigator.serviceWorker.ready.then(reg => {
        if(reg && typeof reg.showNotification === "function"){
          reg.showNotification(tytul, options);
        } else {
          _centrPokazLokalnaNotyfikacje(tytul, options);
        }
      }).catch(() => {
        _centrPokazLokalnaNotyfikacje(tytul, options);
      });
    } else {
      _centrPokazLokalnaNotyfikacje(tytul, options);
    }
  } catch(e){}
}

function _centrPokazLokalnaNotyfikacje(tytul, options){
  try {
    const notif = new Notification(tytul, options);
    notif.onclick = function(){
      window.focus();
      try {
        if(options && options.data && typeof _centrObsluzAkcjePowiadomienia === "function"){
          _centrObsluzAkcjePowiadomienia(options.data);
        } else if(typeof _centrOtworzStoper === "function"){
          _centrOtworzStoper(_centrStoperStan.celId);
        }
      } catch(e){}
      notif.close();
    };
  } catch(e){}
}

function _centrOdswiezAktywnePrzyciskiKartyCelu(){
  const stan = _centrStoperStan;
  const activeBtns = document.querySelectorAll(".cenCelTimerActive");
  if(activeBtns.length && stan.celId){
    const dSek = stan.trybOdliczania ? stan.pozostaloSek : stan.uplyneloSek;
    const dStr = _centrFormatujCzasStoper(dSek);
    activeBtns.forEach(btn => {
      if(btn.classList.contains("cenCelKalBtn")){
        btn.textContent = '⏱️ ' + dStr + (stan.dziala ? ' ⏸' : ' ▶');
      } else {
        btn.title = 'Stoper aktywny: ' + dStr + (stan.dziala ? ' (w toku)' : ' (pauza)');
      }
    });
  }
}

function _centrStoperTickKrok(){
  const stan = _centrStoperStan;
  if(!stan.dziala) return;

  const now = Date.now();
  if(!stan.startTimestamp){
    stan.startTimestamp = now;
    stan.initialPozostaloSek = stan.pozostaloSek;
    stan.initialUplyneloSek = stan.uplyneloSek;
  }

  const elapsed = Math.max(0, Math.floor((now - stan.startTimestamp) / 1000));

  if(stan.trybOdliczania){
    const nowaPozostala = Math.max(0, stan.initialPozostaloSek - elapsed);
    if(nowaPozostala === stan.pozostaloSek && !stan.zakonczony){
      return;
    }
    stan.pozostaloSek = nowaPozostala;
    stan.uplyneloSek = stan.initialUplyneloSek + (stan.initialPozostaloSek - nowaPozostala);

    if(stan.pozostaloSek <= 0){
      stan.pozostaloSek = 0;
      stan.dziala = false;
      stan.zakonczony = true;
      _centrZatrzymajTimerWatek();
      _centrZatrzymajSilentAudio();
      _centrAktualizujTytulStrony(0);
      _centrZapiszStoperDoLS();
      _centrAktualizujWskazaniaStopera();
      _centrAktualizujFloatingTimer();
      _centrOdswiezAktywnePrzyciskiKartyCelu();
      if(!stan.notifiedDone){
        stan.notifiedDone = true;
        let nazwaCelu = "";
        try {
          if(stan.celId && typeof _centrPobierzCele === "function"){
            const c = _centrPobierzCele().find(x => x.id === stan.celId);
            if(c) nazwaCelu = c.title || "";
          }
        } catch(e){}
        _centrWyslijNotyfikacjeUkonczeniaStopera(nazwaCelu);
      }
      _centrZakonczSesjeStopera();
      return;
    }
  } else {
    const nowaUplynelo = stan.initialUplyneloSek + elapsed;
    if(nowaUplynelo === stan.uplyneloSek) return;
    stan.uplyneloSek = nowaUplynelo;
  }

  stan.lastTick = now;

  _centrAktualizujTytulStrony(stan.trybOdliczania ? stan.pozostaloSek : stan.uplyneloSek);

  if(stan.uplyneloSek % 5 === 0){
    _centrZapiszStoperDoLS();
  }

  _centrAktualizujWskazaniaStopera();
  _centrAktualizujFloatingTimer();
  _centrOdswiezAktywnePrzyciskiKartyCelu();
}

function _centrResynchronizujStoperWTle(){
  const stan = _centrStoperStan;
  if(!stan.dziala) return;
  _centrStoperTickKrok();
  if(!stan.zakonczony && stan.dziala){
    _centrUruchomTimerWatek();
  }
}

if(typeof document !== "undefined"){
  document.addEventListener("visibilitychange", () => {
    if(document.hidden){
      if(_centrStoperStan.dziala){
        _centrStoperTickKrok();
      }
      _centrZapiszStoperDoLS();
    } else {
      _centrResynchronizujStoperWTle();
    }
  });
  document.addEventListener("resume", _centrResynchronizujStoperWTle, false);
}
if(typeof window !== "undefined"){
  window.addEventListener("focus", _centrResynchronizujStoperWTle);
  window.addEventListener("pageshow", _centrResynchronizujStoperWTle);
  window.addEventListener("blur", () => {
    if(_centrStoperStan.dziala){
      _centrStoperTickKrok();
      _centrZapiszStoperDoLS();
    }
  });
  window.addEventListener("touchstart", () => {
    if(_centrStoperStan && _centrStoperStan.dziala){
      _centrStoperTickKrok();
    }
  }, { passive: true });
}

function _centrWczytajStoperZLS(){
  try {
    let raw = typeof lsGet === "function" ? lsGet(KP + "CentrumStoperStan", null) : null;
    if(!raw && typeof localStorage !== "undefined"){
      raw = localStorage.getItem("jw_cen_stoper_state") || localStorage.getItem(KP + "CentrumStoperStan");
    }
    if(!raw) return;
    const data = JSON.parse(raw);
    if(!data || (!data.celId && !data.dziala && !data.uplyneloSek && !data.zakonczony)) return;

    _centrStoperStan.celId = data.celId || null;
    _centrStoperStan.trybOdliczania = data.trybOdliczania !== false;
    _centrStoperStan.calkowityCzasSek = Number(data.calkowityCzasSek) || 1500;
    _centrStoperStan.zakonczony = !!data.zakonczony;
    _centrStoperStan.notifiedDone = !!data.notifiedDone;

    let pozostalo = Number(data.pozostaloSek) || 0;
    let uplynelo = Number(data.uplyneloSek) || 0;
    let initialPozostalo = (data.initialPozostaloSek !== undefined) ? Number(data.initialPozostaloSek) : pozostalo;
    let initialUplynelo = (data.initialUplyneloSek !== undefined) ? Number(data.initialUplyneloSek) : uplynelo;
    let startTimestamp = data.startTimestamp || null;

    if(data.dziala && (startTimestamp || data.lastTimestamp)){
      const baseTime = startTimestamp || data.lastTimestamp;
      const elapsed = Math.max(0, Math.floor((Date.now() - baseTime) / 1000));
      if(_centrStoperStan.trybOdliczania){
        pozostalo = Math.max(0, initialPozostalo - elapsed);
        uplynelo = initialUplynelo + (initialPozostalo - pozostalo);
        if(pozostalo === 0){
          _centrStoperStan.zakonczony = true;
          data.dziala = false;
        }
      } else {
        uplynelo = initialUplynelo + elapsed;
      }
    }

    _centrStoperStan.pozostaloSek = pozostalo;
    _centrStoperStan.uplyneloSek = uplynelo;
    _centrStoperStan.initialPozostaloSek = pozostalo;
    _centrStoperStan.initialUplyneloSek = uplynelo;
    _centrStoperStan.startTimestamp = data.dziala ? Date.now() : null;
    _centrStoperStan.dziala = false;
    _centrStoperStan.lastTick = Date.now();

    if(typeof _centrInicjalizujDraggableFloatingTimer === "function"){
      _centrInicjalizujDraggableFloatingTimer();
    }
    _centrPrzywrocPozycjeFloatingTimer();

    if(data.dziala && !_centrStoperStan.zakonczony){
      _centrStoperStan.dziala = true;
      _centrUruchomSilentAudio();
      _centrUruchomTimerWatek();
      _centrAktualizujWskazaniaStopera();
      _centrAktualizujTytulStrony(_centrStoperStan.trybOdliczania ? _centrStoperStan.pozostaloSek : _centrStoperStan.uplyneloSek);
    } else {
      _centrAktualizujWskazaniaStopera();
    }

    const modal = $("modalCelTimer");
    const modalOtwarte = modal && modal.classList.contains("show");
    if(!modalOtwarte && (_centrStoperStan.dziala || _centrStoperStan.uplyneloSek > 0 || _centrStoperStan.zakonczony)){
      _centrPokazFloatingTimer();
    }

    if(_centrStoperStan.zakonczony && !_centrStoperStan.notifiedDone){
      _centrStoperStan.notifiedDone = true;
      _centrZapiszStoperDoLS();
      let nazwaCelu = "";
      try {
        if(_centrStoperStan.celId && typeof _centrPobierzCele === "function"){
          const c = _centrPobierzCele().find(x => x.id === _centrStoperStan.celId);
          if(c) nazwaCelu = c.title || "";
        }
      } catch(e){}
      _centrWyslijNotyfikacjeUkonczeniaStopera(nazwaCelu);
      _centrZakonczSesjeStopera();
    }
  } catch(e){}
}

// Inicjalizacja stopera z LocalStorage przy ładowaniu
if(typeof document !== "undefined"){
  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", _centrWczytajStoperZLS);
  } else {
    _centrWczytajStoperZLS();
  }
}

// Ochrona aktywnego stopera przed przypadkowym odświeżeniem lub zamknięciem karty
if(typeof window !== "undefined"){
  window.addEventListener("beforeunload", function(e){
    if(typeof _centrStoperStan !== "undefined" && _centrStoperStan && _centrStoperStan.dziala){
      e.preventDefault();
      e.returnValue = "";
      return "";
    }
  });
}

function _centrZatrzymajStoper(){
  _centrZatrzymajTimerWatek();
  _centrZatrzymajSilentAudio();
  _centrPrzywrocTytulStrony();
  _centrStoperStan.dziala = false;
  _centrStoperStan.startTimestamp = null;
  _centrStoperStan.lastTick = 0;
  _centrZapiszStoperDoLS();
  _centrAktualizujWskazaniaStopera();
  _centrAktualizujFloatingTimer();
  _centrOdswiezAktywnePrzyciskiKartyCelu();
}

function _centrZatrzymajIUkryjStoper(){
  _centrZatrzymajTimerWatek();
  _centrZatrzymajSilentAudio();
  _centrPrzywrocTytulStrony();
  _centrStoperStan.dziala = false;
  _centrStoperStan.zakonczony = false;
  _centrStoperStan.uplyneloSek = 0;
  _centrStoperStan.pozostaloSek = _centrStoperStan.calkowityCzasSek;
  _centrStoperStan.initialPozostaloSek = _centrStoperStan.calkowityCzasSek;
  _centrStoperStan.initialUplyneloSek = 0;
  _centrStoperStan.startTimestamp = null;
  _centrStoperStan.notifiedDone = false;
  _centrStoperStan.celId = null;
  _centrStoperStan.lastTick = 0;

  _centrZapiszStoperDoLS();
  _centrUkryjFloatingTimer();
  _centrAktualizujWskazaniaStopera();
  _centrOdswiezAktywnePrzyciskiKartyCelu();
  if(typeof rysujCentrum === "function") rysujCentrum();
}

function _centrPokazFloatingTimer(){
  const floatEl = $("cenFloatingTimer");
  if(!floatEl) return;
  if(typeof _centrInicjalizujDraggableFloatingTimer === "function"){
    _centrInicjalizujDraggableFloatingTimer();
  }
  floatEl.style.display = "flex";
  if(typeof _centrPrzywrocPozycjeFloatingTimer === "function"){
    _centrPrzywrocPozycjeFloatingTimer();
  }
  _centrAktualizujFloatingTimer();
}

function _centrUkryjFloatingTimer(){
  const floatEl = $("cenFloatingTimer");
  if(!floatEl) return;
  floatEl.style.display = "none";
  floatEl.classList.remove("done");
}

function _centrNaZamkniecieStopera(){
  const stan = _centrStoperStan;
  const modal = $("modalCelTimer");
  const modalOtwarte = modal && modal.classList.contains("show");
  const floatEl = $("cenFloatingTimer");
  const alreadyShowing = floatEl && floatEl.style.display === "flex";
  if(!modalOtwarte && (stan.dziala || (stan.uplyneloSek > 0 && !stan.zakonczony) || stan.zakonczony)){
    _centrPokazFloatingTimer();
    if(stan.dziala && !alreadyShowing){
      toast("Stoper odlicza czas w tle ⏱️", "info", 2000);
    }
  } else {
    _centrUkryjFloatingTimer();
  }
  if(typeof rysujCentrum === "function") rysujCentrum();
}

function _centrAktualizujFloatingTimer(){
  const floatEl = $("cenFloatingTimer");
  if(!floatEl) return;

  const modal = $("modalCelTimer");
  const modalOtwarte = modal && modal.classList.contains("show");
  const stan = _centrStoperStan;
  const maSesje = stan.dziala || stan.uplyneloSek > 0 || stan.zakonczony;

  if(modalOtwarte || !maSesje){
    floatEl.style.display = "none";
    return;
  }

  floatEl.style.display = "flex";

  const cele = _centrPobierzCele();
  const c = cele.find(x => x.id === stan.celId) || { title: "Sesja skupienia", category: "inne", color: "#3b82f6" };
  const cat = _centrKategorieMap[c.category] || { name: "Cel duchowy", icon: "🎯", color: "#3b82f6" };
  const color = c.color || cat.color || "#3b82f6";

  floatEl.style.setProperty("--cel-color", color);

  const timeEl = $("cenFloatTimerTime");
  const titleEl = $("cenFloatTimerTitle");
  const iconEl = $("cenFloatTimerIcon");
  const dotEl = $("cenFloatTimerDot");
  const toggleBtn = $("cenFloatTimerToggleBtn");
  const doneBtn = $("cenFloatTimerDoneBtn");
  const pctEl = $("cenFloatTimerPct");
  const progFill = $("cenFloatTimerProgressFill");

  const displaySek = stan.trybOdliczania ? stan.pozostaloSek : stan.uplyneloSek;
  if(timeEl) timeEl.textContent = _centrFormatujCzasStoper(displaySek);

  // Obliczenie postępu procentowego do wyświetlenia na wskaźniku i pasku
  let pct = 0;
  let showPct = false;

  if(stan.zakonczony){
    pct = 100;
    showPct = true;
  } else if(stan.trybOdliczania && stan.calkowityCzasSek > 0){
    const elapsed = Math.max(0, stan.calkowityCzasSek - stan.pozostaloSek);
    pct = Math.min(100, Math.max(0, Math.round((elapsed / stan.calkowityCzasSek) * 100)));
    showPct = true;
  } else if(!stan.trybOdliczania){
    const habitMin = parseInt(c.habitTime, 10) || 0;
    const targetSek = habitMin > 0 ? (habitMin * 60) : (stan.calkowityCzasSek > 0 ? stan.calkowityCzasSek : 0);
    if(targetSek > 0){
      pct = Math.min(100, Math.max(0, Math.round((stan.uplyneloSek / targetSek) * 100)));
      showPct = true;
    }
  }

  if(pctEl){
    if(showPct){
      pctEl.style.display = "inline-block";
      pctEl.textContent = pct + "%";
    } else {
      pctEl.style.display = "none";
    }
  }

  if(progFill){
    progFill.style.width = showPct ? (pct + "%") : "0%";
  }

  if(titleEl){
    titleEl.textContent = c.title || "Sesja skupienia";
    titleEl.title = (c.title || "Sesja skupienia") + " • Kliknij, aby rozwinąć stoper";
  }

  if(iconEl) iconEl.textContent = cat.icon || "⏱️";

  if(dotEl){
    if(stan.dziala){
      dotEl.classList.remove("paused");
    } else {
      dotEl.classList.add("paused");
    }
  }

  if(toggleBtn){
    if(stan.dziala){
      toggleBtn.innerHTML = "⏸";
      toggleBtn.title = "Wstrzymaj stoper";
    } else {
      toggleBtn.innerHTML = "▶";
      toggleBtn.title = "Wznów stoper";
    }
  }

  if(doneBtn){
    if(c.type === "habit"){
      const todayStr = _centrFormatujDateISO(new Date());
      const isTodayDone = !!(c.history && c.history[todayStr]);
      doneBtn.title = isTodayDone ? "Dzisiejszy dzień już zaliczony" : "Zalicz dzisiejszy dzień nawyku";
    } else if(c.type === "numeric"){
      const delta = _centrObliczDelteDlaCeluNumerycznego(c, stan.uplyneloSek);
      const deltaStr = (delta % 1 === 0) ? String(delta) : delta.toFixed(1);
      doneBtn.title = "Dodaj +" + deltaStr + (c.unit ? (' ' + c.unit) : '') + " do celu";
    } else if(c.type === "steps"){
      const steps = Array.isArray(c.steps) ? c.steps : [];
      const nextStep = steps.find(s => !s.done);
      doneBtn.title = nextStep ? ("Zalicz etap: „" + nextStep.t + "”") : "Wszystkie etapy ukończone";
    } else {
      doneBtn.title = c.completed ? "Sesja skupienia (cel już ukończony)" : "Zalicz i oznacz cel jako ukończony";
    }
  }

  if(stan.zakonczony){
    floatEl.classList.add("done");
    if(doneBtn) doneBtn.style.animation = "cenTimerPulse 1.2s infinite";
  } else {
    floatEl.classList.remove("done");
    if(doneBtn) doneBtn.style.animation = "";
  }
}

function _centrOtworzStoper(celId){
  const cele = _centrPobierzCele();
  let c = cele.find(x => x.id === celId);
  if(!c){
    c = {
      id: null,
      title: "Sesja skupienia",
      category: "inne",
      type: "focus",
      habitTime: 25,
      color: "#3b82f6"
    };
  }

  const toTenSamCel = (_centrStoperStan.celId === c.id) && (_centrStoperStan.dziala || _centrStoperStan.uplyneloSek > 0 || _centrStoperStan.zakonczony);

  if(!toTenSamCel){
    if(_centrStoperStan.dziala || _centrStoperStan.uplyneloSek > 0){
      if(!confirm("Trwa już sesja skupienia dla innego celu. Czy chcesz ją przerwać i rozpocząć nową?")){
        return;
      }
    }
    _centrZatrzymajTimerWatek();

    const habitMinutes = parseInt(c.habitTime, 10) || 0;
    const defaultMinutes = habitMinutes > 0 ? habitMinutes : 25;

    _centrStoperStan.celId = c.id;
    _centrStoperStan.trybOdliczania = true;
    _centrStoperStan.calkowityCzasSek = defaultMinutes * 60;
    _centrStoperStan.pozostaloSek = _centrStoperStan.calkowityCzasSek;
    _centrStoperStan.initialPozostaloSek = _centrStoperStan.calkowityCzasSek;
    _centrStoperStan.initialUplyneloSek = 0;
    _centrStoperStan.startTimestamp = null;
    _centrStoperStan.uplyneloSek = 0;
    _centrStoperStan.dziala = false;
    _centrStoperStan.zakonczony = false;
    _centrStoperStan.notifiedDone = false;
    _centrStoperStan.lastTick = 0;
  }

  _centrUkryjFloatingTimer();

  const cat = _centrKategorieMap[c.category] || { name: "Cel duchowy", icon: "🎯", color: "#3b82f6" };
  const color = c.color || cat.color || "#3b82f6";

  const modal = $("modalCelTimer");
  if(modal){
    modal.style.setProperty("--cel-color", color);
  }

  const badge = $("modalCelTimerIconBadge");
  if(badge) badge.textContent = cat.icon || "⏱️";

  const kicker = $("modalCelTimerKicker");
  if(kicker){
    kicker.style.color = color;
    kicker.textContent = c.type === "habit" ? "✦ SESJA NAWYKU" : "✦ STOPER SKUPIENIA";
  }

  const tytul = $("modalCelTimerTytul");
  if(tytul) tytul.textContent = c.title || "Sesja skupienia";

  const sub = $("modalCelTimerSub");
  if(sub){
    sub.textContent = c.type === "habit" 
      ? "Skup się na realizacji tego nawyku duchowego"
      : "Czas skupienia na realizacji celu";
  }

  _centrRenderujCialoStopera(c, color);
  _centrOdswiezPrzyciskZaliczStopera(c);
  openModal("modalCelTimer");
  _centrAktualizujWskazaniaStopera();
}

function _centrRenderujCialoStopera(c, color){
  const body = $("modalCelTimerBody");
  if(!body) return;

  const curMinutes = Math.round(_centrStoperStan.calkowityCzasSek / 60);
  const presets = [5, 10, 15, 20, 25, 30, 45, 60];

  const presetsHtml = presets.map(p => {
    const isActive = _centrStoperStan.trybOdliczania && (p === curMinutes);
    const label = p === 25 ? "25 min 🍅" : (p + " min");
    return '<button type="button" class="cenTimerPresetChip' + (isActive ? ' active' : '') + '" data-stoper-preset="' + p + '">' + label + '</button>';
  }).join('');

  body.innerHTML = '<div class="cenTimerWrap" style="--cel-color:' + color + ';">'
    + '<div class="cenTimerModeToggle">'
    + '<button type="button" class="cenTimerModeBtn' + (_centrStoperStan.trybOdliczania ? ' active' : '') + '" data-stoper-mode="odliczanie">Minutnik</button>'
    + '<button type="button" class="cenTimerModeBtn' + (!_centrStoperStan.trybOdliczania ? ' active' : '') + '" data-stoper-mode="stoper">Stoper</button>'
    + '</div>'

    + '<div class="cenTimerPresetsRow" id="cenTimerPresetsRow" style="' + (_centrStoperStan.trybOdliczania ? '' : 'display:none;') + '">'
    + presetsHtml
    + '</div>'

    + '<div class="cenTimerCircleBox">'
    + '<svg class="cenTimerSvg" viewBox="0 0 190 190">'
    + '<circle class="cenTimerSvgBg" cx="95" cy="95" r="82" />'
    + '<circle class="cenTimerSvgProgress" id="cenTimerSvgRing" cx="95" cy="95" r="82" stroke-dasharray="515.22" stroke-dashoffset="0" />'
    + '</svg>'
    + '<div class="cenTimerTextWrap">'
    + '<div class="cenTimerDigits" id="cenTimerDigits">00:00</div>'
    + '<div class="cenTimerStatusLbl" id="cenTimerStatusLbl">Gotowy</div>'
    + '</div>'
    + '</div>'

    + '<div class="cenTimerControlsRow">'
    + '<button type="button" class="cenTimerAdjBtn" data-stoper-akcja="reset" title="Zresetuj stoper">↺ Reset</button>'
    + '<button type="button" class="cenTimerMainBtn" data-stoper-akcja="startStop" id="cenTimerStartBtn">▶ Start</button>'
    + '<button type="button" class="cenTimerAdjBtn" data-stoper-akcja="plus5" title="Dodaj 5 minut">+5 min</button>'
    + '</div>'

    + '<div id="cenTimerBgHint" style="font-size:12px;color:var(--cen-text-muted);text-align:center;margin-top:8px;' + (_centrStoperStan.dziala || _centrStoperStan.uplyneloSek > 0 ? '' : 'display:none;') + '">'
    + '💡 Możesz <button type="button" id="cenTimerBgMinLink" style="background:none;border:none;padding:0;color:var(--cel-color, #3b82f6);text-decoration:underline;cursor:pointer;font-size:12px;font-weight:600;">zminimalizować to okno do paska</button> — stoper będzie odliczał czas w tle.'
    + '</div>'

    + '<div id="cenTimerDoneBanner" class="cenTimerDoneBanner" style="display:' + (_centrStoperStan.zakonczony ? 'block' : 'none') + ';">'
    + '<div style="font-size:14px;font-weight:700;color:#10b981;margin-bottom:4px;display:flex;align-items:center;justify-content:center;gap:6px;">'
    + '<span>🎉</span><span>Świetna robota! Sesja ukończona!</span>'
    + '</div>'
    + '<div style="font-size:12.5px;color:var(--cen-text-sub);line-height:1.4;">'
    + 'Zaplanowany czas skupienia minął pomyślnie. Kliknij poniżej, aby zapisać postęp w swoim celu.'
    + '</div>'
    + '</div>'
    + '</div>';

  _centrAktualizujWskazaniaStopera();
}

function _centrAktualizujWskazaniaStopera(){
  const digitsEl = $("cenTimerDigits");
  const statusEl = $("cenTimerStatusLbl");
  const startBtn = $("cenTimerStartBtn");
  const ringEl = $("cenTimerSvgRing");
  const minFooterBtn = $("modalCelTimerMinFooterBtn");
  const hintEl = $("cenTimerBgHint");

  const stan = _centrStoperStan;
  const displaySek = stan.trybOdliczania ? stan.pozostaloSek : stan.uplyneloSek;

  if(digitsEl){
    digitsEl.textContent = _centrFormatujCzasStoper(displaySek);
  }

  if(statusEl){
    if(stan.zakonczony){
      statusEl.textContent = "Ukończono! 🎉";
      statusEl.style.color = "#10b981";
    } else if(stan.dziala){
      statusEl.textContent = stan.trybOdliczania ? "Skupienie w toku..." : "Czas płynie...";
      statusEl.style.color = "var(--cel-color, #3b82f6)";
    } else if(stan.uplyneloSek > 0 || (stan.trybOdliczania && stan.pozostaloSek < stan.calkowityCzasSek)){
      statusEl.textContent = "Wstrzymany (Pauza)";
      statusEl.style.color = "#f59e0b";
    } else {
      statusEl.textContent = "Gotowy";
      statusEl.style.color = "var(--cen-text-muted, #64748b)";
    }
  }

  if(startBtn){
    if(stan.dziala){
      startBtn.innerHTML = '⏸ Pauza';
      startBtn.style.background = '#f59e0b';
    } else {
      startBtn.innerHTML = '▶ Start';
      startBtn.style.background = 'var(--cel-color, #3b82f6)';
    }
  }

  if(minFooterBtn){
    minFooterBtn.style.display = (stan.dziala || stan.uplyneloSek > 0) ? "inline-flex" : "none";
  }

  if(hintEl){
    hintEl.style.display = (stan.dziala || stan.uplyneloSek > 0) ? "block" : "none";
  }

  if(ringEl){
    const circumference = 515.22;
    let offset = 0;
    if(stan.trybOdliczania){
      const progress = stan.calkowityCzasSek > 0 ? (stan.pozostaloSek / stan.calkowityCzasSek) : 0;
      offset = circumference * (1 - Math.max(0, Math.min(1, progress)));
    } else {
      const targetSek = stan.calkowityCzasSek > 0 ? stan.calkowityCzasSek : 1500;
      const progress = Math.min(1, stan.uplyneloSek / targetSek);
      offset = circumference * (1 - progress);
    }
    ringEl.style.strokeDashoffset = String(offset);
  }

  const modal = $("modalCelTimer");
  if(modal && modal.classList.contains("show") && stan.celId){
    const cele = _centrPobierzCele();
    const c = cele.find(x => x.id === stan.celId);
    if(c) _centrOdswiezPrzyciskZaliczStopera(c);
  }
}

function _centrStartStopStoper(){
  const stan = _centrStoperStan;

  // 1. Jeśli stoper już działa -> WSTRZYMAJ (PAUZA)
  if(stan.dziala){
    _centrZatrzymajTimerWatek();
    _centrZatrzymajSilentAudio();
    stan.dziala = false;
    stan.startTimestamp = null;
    _centrPrzywrocTytulStrony();
    _centrZapiszStoperDoLS();
    _centrAktualizujWskazaniaStopera();
    _centrAktualizujFloatingTimer();
    _centrOdswiezAktywnePrzyciskiKartyCelu();
    return;
  }

  // 2. Jeśli stoper był zakończony -> Zresetuj przed ponownym startem
  if(stan.zakonczony){
    _centrResetStoper();
  }

  // 3. Prośba o uprawnienia do powiadomień przeglądarki i odblokowanie AudioContext (w reakcji na kliknięcie użytkownika)
  try {
    if("Notification" in window && Notification.permission === "default"){
      Notification.requestPermission().catch(() => {});
    }
  } catch(e){}
  try {
    if(typeof cenGetAudioContext === "function"){
      const ctx = cenGetAudioContext();
      if(ctx && ctx.state === "suspended"){
        ctx.resume().catch(() => {});
      }
    }
  } catch(e){}

  // 4. Inicjalizacja czasu rzeczywistego dla idealnej synchronizacji w tle i między aplikacjami
  const now = Date.now();
  stan.dziala = true;
  stan.zakonczony = false;
  stan.notifiedDone = false;
  stan.startTimestamp = now;
  stan.initialPozostaloSek = stan.pozostaloSek;
  stan.initialUplyneloSek = stan.uplyneloSek;
  stan.lastTick = now;

  const banner = $("cenTimerDoneBanner");
  if(banner) banner.style.display = "none";

  // 5. Uruchomienie pętli audio w tle (zapobiega usypianiu wątku JS na iOS / Android przy przejściu do JW Library)
  _centrUruchomSilentAudio();

  // 6. Uruchomienie dedykowanego Web Workera z fallbackiem na setInterval
  _centrUruchomTimerWatek();

  _centrAktualizujTytulStrony(stan.trybOdliczania ? stan.pozostaloSek : stan.uplyneloSek);
  _centrZapiszStoperDoLS();
  _centrAktualizujWskazaniaStopera();
  _centrAktualizujFloatingTimer();
  _centrOdswiezAktywnePrzyciskiKartyCelu();
}

function _centrZakonczSesjeStopera(){
  if(typeof cenPlaySound === "function") cenPlaySound("timer_done");
  if(typeof cenCelebration === "function") cenCelebration();

  const modal = $("modalCelTimer");
  const modalOtwarte = modal && modal.classList.contains("show");

  if(!modalOtwarte){
    toast("Czas sesji skupienia minął! 🎉 Gratulacje! Kliknij stoper, aby zaliczyć.", "ok", 6000);
  }

  const banner = $("cenTimerDoneBanner");
  if(banner){
    banner.style.display = "block";
  }

  const zaliczBtn = $("modalCelTimerZaliczBtn");
  if(zaliczBtn){
    zaliczBtn.classList.add("pulse");
    setTimeout(() => zaliczBtn.classList.remove("pulse"), 5000);
  }

  _centrAktualizujFloatingTimer();
}

function _centrResetStoper(){
  _centrZatrzymajTimerWatek();
  _centrZatrzymajSilentAudio();
  _centrPrzywrocTytulStrony();

  const stan = _centrStoperStan;
  stan.dziala = false;
  stan.zakonczony = false;
  stan.pozostaloSek = stan.calkowityCzasSek;
  stan.uplyneloSek = 0;
  stan.initialPozostaloSek = stan.calkowityCzasSek;
  stan.initialUplyneloSek = 0;
  stan.startTimestamp = null;
  stan.notifiedDone = false;
  stan.lastTick = 0;

  const banner = $("cenTimerDoneBanner");
  if(banner) banner.style.display = "none";

  _centrZapiszStoperDoLS();
  _centrAktualizujWskazaniaStopera();
  _centrAktualizujFloatingTimer();
  _centrOdswiezAktywnePrzyciskiKartyCelu();
}

function _centrZmienPresetStopera(min){
  min = parseInt(min, 10) || 25;
  _centrZatrzymajTimerWatek();
  _centrZatrzymajSilentAudio();
  _centrPrzywrocTytulStrony();

  const stan = _centrStoperStan;
  stan.dziala = false;
  stan.zakonczony = false;
  stan.calkowityCzasSek = min * 60;
  stan.pozostaloSek = stan.calkowityCzasSek;
  stan.uplyneloSek = 0;
  stan.initialPozostaloSek = stan.calkowityCzasSek;
  stan.initialUplyneloSek = 0;
  stan.startTimestamp = null;
  stan.notifiedDone = false;
  stan.lastTick = 0;

  const banner = $("cenTimerDoneBanner");
  if(banner) banner.style.display = "none";

  const chips = document.querySelectorAll(".cenTimerPresetChip");
  chips.forEach(chip => {
    const val = parseInt(chip.dataset.stoperPreset, 10);
    chip.classList.toggle("active", val === min);
  });

  _centrZapiszStoperDoLS();
  _centrAktualizujWskazaniaStopera();
  _centrAktualizujFloatingTimer();
  _centrOdswiezAktywnePrzyciskiKartyCelu();
}

function _centrZmienTrybStopera(mode){
  const odliczanie = (mode === "odliczanie");
  _centrZatrzymajTimerWatek();
  _centrZatrzymajSilentAudio();
  _centrPrzywrocTytulStrony();

  const stan = _centrStoperStan;
  stan.dziala = false;
  stan.zakonczony = false;
  stan.trybOdliczania = odliczanie;
  stan.uplyneloSek = 0;
  stan.pozostaloSek = stan.calkowityCzasSek;
  stan.initialPozostaloSek = stan.calkowityCzasSek;
  stan.initialUplyneloSek = 0;
  stan.startTimestamp = null;
  stan.notifiedDone = false;
  stan.lastTick = 0;

  const banner = $("cenTimerDoneBanner");
  if(banner) banner.style.display = "none";

  const modeBtns = document.querySelectorAll(".cenTimerModeBtn");
  modeBtns.forEach(b => {
    b.classList.toggle("active", b.dataset.stoperMode === mode);
  });

  const presetsRow = $("cenTimerPresetsRow");
  if(presetsRow){
    presetsRow.style.display = odliczanie ? "flex" : "none";
  }

  _centrZapiszStoperDoLS();
  _centrAktualizujWskazaniaStopera();
  _centrAktualizujFloatingTimer();
  _centrOdswiezAktywnePrzyciskiKartyCelu();
}

function _centrDodajCzasStoper(sek){
  sek = parseInt(sek, 10) || 300;
  const stan = _centrStoperStan;
  if(stan.dziala){
    _centrStoperTickKrok();
    stan.calkowityCzasSek += sek;
    stan.pozostaloSek += sek;
    stan.initialPozostaloSek = stan.pozostaloSek;
    stan.initialUplyneloSek = stan.uplyneloSek;
    stan.startTimestamp = Date.now();
    stan.zakonczony = false;
    stan.notifiedDone = false;
  } else {
    stan.calkowityCzasSek += sek;
    stan.pozostaloSek += sek;
    stan.initialPozostaloSek = stan.pozostaloSek;
    stan.zakonczony = false;
    stan.notifiedDone = false;
  }

  const banner = $("cenTimerDoneBanner");
  if(banner) banner.style.display = "none";

  _centrZapiszStoperDoLS();
  _centrAktualizujWskazaniaStopera();
  _centrAktualizujFloatingTimer();
  _centrOdswiezAktywnePrzyciskiKartyCelu();
}

function _centrOdswiezPrzyciskZaliczStopera(c){
  const btn = $("modalCelTimerZaliczBtn");
  if(!btn || !c) return;

  if(!c.id){
    btn.innerHTML = '✓ Zakończ sesję skupienia';
    btn.classList.remove("done");
    return;
  }

  if(c.type === "habit"){
    const todayStr = _centrFormatujDateISO(new Date());
    const isTodayDone = !!(c.history && c.history[todayStr]);
    if(isTodayDone){
      btn.innerHTML = '✓ Dzisiaj już zaliczone';
      btn.classList.add("done");
    } else {
      btn.innerHTML = '✓ Zalicz dzisiejszy dzień nawyku';
      btn.classList.remove("done");
    }
  } else if(c.type === "numeric"){
    const cur = Number(c.current) || 0;
    const tgt = Number(c.target) || 10;
    const delta = _centrObliczDelteDlaCeluNumerycznego(c, _centrStoperStan.uplyneloSek);
    const deltaStr = (delta % 1 === 0) ? String(delta) : delta.toFixed(1);
    const curStr = (cur % 1 === 0) ? String(cur) : cur.toFixed(1);
    const tgtStr = (tgt % 1 === 0) ? String(tgt) : tgt.toFixed(1);
    const isDone = c.completed || (tgt > 0 && cur >= tgt);
    if(isDone){
      btn.innerHTML = '🎉 Cel osiągnięty (' + curStr + '/' + tgtStr + (c.unit ? (' ' + esc(c.unit)) : '') + ') • Dodaj +' + deltaStr;
      btn.classList.remove("done");
    } else {
      btn.innerHTML = '+ ' + deltaStr + (c.unit ? (' ' + esc(c.unit)) : '') + ' do celu (' + curStr + '/' + tgtStr + ')';
      btn.classList.remove("done");
    }
  } else if(c.type === "steps"){
    const steps = Array.isArray(c.steps) ? c.steps : [];
    const nextStep = steps.find(s => !s.done);
    if(nextStep){
      const t = String(nextStep.t || "");
      btn.innerHTML = '✓ Zalicz etap: „' + esc(t.length > 24 ? (t.substring(0, 24) + '…') : t) + '”';
      btn.classList.remove("done");
    } else {
      btn.innerHTML = '🎉 Wszystkie etapy ukończone';
      btn.classList.add("done");
    }
  } else {
    if(c.completed){
      btn.innerHTML = '🎉 Cel już ukończony';
      btn.classList.add("done");
    } else {
      btn.innerHTML = '✓ Zrealizuj ten cel';
      btn.classList.remove("done");
    }
  }
}

function _centrZaliczZeStopera(){
  const celId = _centrStoperStan.celId;
  if(!celId){
    toast("Świetna sesja skupienia! Gratulacje! 🎉", "ok");
    _centrZatrzymajIUkryjStoper();
    closeModal("modalCelTimer");
    return;
  }

  const cele = _centrPobierzCele();
  const c = cele.find(x => x.id === celId);
  if(!c){
    toast("Zakończono sesję skupienia! 🎉", "ok");
    _centrZatrzymajIUkryjStoper();
    closeModal("modalCelTimer");
    return;
  }

  if(c.type === "habit"){
    const todayStr = _centrFormatujDateISO(new Date());
    if(c.history && c.history[todayStr]){
      toast("Dzisiejszy dzień tego nawyku był już wcześniej zaliczony! ✓", "info");
    } else {
      _centrPrzelaczDzienNawyku(celId, todayStr);
      toast("Zaliczono dzisiejszy dzień nawyku! 🎉", "ok");
    }
  } else if(c.type === "numeric"){
    const delta = _centrObliczDelteDlaCeluNumerycznego(c, _centrStoperStan.uplyneloSek);
    _centrZmienLicznikCelu(celId, delta);
    const odswiezony = _centrPobierzCele().find(x => x.id === celId);
    if(odswiezony && !odswiezony.completed){
      const deltaStr = (delta % 1 === 0) ? String(delta) : delta.toFixed(1);
      const curStr = (odswiezony.current % 1 === 0) ? String(odswiezony.current) : odswiezony.current.toFixed(1);
      const tgtStr = (odswiezony.target % 1 === 0) ? String(odswiezony.target) : odswiezony.target.toFixed(1);
      toast("Dodano +" + deltaStr + (c.unit ? (" " + c.unit) : "") + " do celu! 📈 (" + curStr + "/" + tgtStr + ")", "ok");
    }
  } else if(c.type === "steps"){
    const steps = Array.isArray(c.steps) ? c.steps : [];
    const stepIdx = steps.findIndex(s => !s.done);
    if(stepIdx !== -1){
      const nazwaKroku = steps[stepIdx].t || ("Etap " + (stepIdx + 1));
      _centrPrzelaczKrokCelu(celId, stepIdx);
      const odswiezony = _centrPobierzCele().find(x => x.id === celId);
      if(odswiezony && !odswiezony.completed){
        toast("Zaliczono etap: „" + nazwaKroku + "”! ✓", "ok");
      }
    } else {
      toast("Wszystkie etapy tego celu zostały już ukończone!", "info");
    }
  } else {
    if(!c.completed){
      _centrPrzelaczCelUkonczony(celId);
    } else {
      toast("Ten cel jest już oznaczony jako ukończony!", "info");
    }
  }

  // Zakończ stoper i zamknij okno
  _centrZatrzymajIUkryjStoper();
  closeModal("modalCelTimer");

  // Odśwież stan przycisku oraz widok Centrum
  const odswiezoneCele = _centrPobierzCele();
  const odswiezonyCel = odswiezoneCele.find(x => x.id === celId);
  if(odswiezonyCel) _centrOdswiezPrzyciskZaliczStopera(odswiezonyCel);

  if(typeof rysujCentrum === "function") rysujCentrum();
  if(_centrHabitKalCelId && _centrHabitKalCelId === celId && typeof _centrPokazKalendarzNawyku === "function"){
    _centrPokazKalendarzNawyku(celId, _centrHabitKalRok, _centrHabitKalMies);
  }
}

window._centrZatrzymajStoper = _centrZatrzymajStoper;
window._centrZatrzymajIUkryjStoper = _centrZatrzymajIUkryjStoper;
window._centrOtworzStoper = _centrOtworzStoper;
window.cenOpenTimerModal = _centrOtworzStoper;
window._centrZaliczZeStopera = _centrZaliczZeStopera;
window._centrNaZamkniecieStopera = _centrNaZamkniecieStopera;
window._centrAktualizujFloatingTimer = _centrAktualizujFloatingTimer;
window._centrPokazFloatingTimer = _centrPokazFloatingTimer;
window._centrUkryjFloatingTimer = _centrUkryjFloatingTimer;


function renderCentrumWidok(){
  const _podsumWstep = _centrPodsumowanieWybranychPlanow();
  const curPlan = _centrPobierzPlanData(
    _podsumWstep.ids.includes(_centrAktywnyPlanId)
      ? _centrAktywnyPlanId : (_podsumWstep.ids[0] || _centrAktywnyPlanId));
  const dniDone = _centrPobierzUkonczoneDni(curPlan.id);
  const totalDni = curPlan.days;
  const doneCount = dniDone.size;
  const pctNum = totalDni > 0 ? (doneCount / totalDni) * 100 : 0;
  const pct = pctNum.toFixed(1).replace(".", ",");
  const pctRound = Math.round(pctNum);
  const curDzienPlanu = Math.min(totalDni, _centrWybranyDzien || _centrZnajdzBiezacyDzienPlanu(curPlan.id));
  /* v881: kazdy wybrany plan ma osobna karte; podsumowanie Pulpitu liczy
     wszystkie wybrane plany, nie tylko aktywny. */
  const wybranePodsum = _centrPodsumowanieWybranychPlanow();
  const czyDzisCzytano = wybranePodsum.dzisWszystkie;

  const tematy = _centrPobierzTematyStudium();
  const tCount = tematy.length;
  const celeList = _centrPobierzCele();
  const celeAktywneCount = celeList.filter(c => !c.completed).length;

  const teraz = new Date();
  const todayIso = (typeof _centrFormatujDateISO === "function") ? _centrFormatujDateISO(teraz) : "";
  const activeHabits = celeList.filter(c => c.type === "habit" && !c.completed);
  const doneHabitsToday = todayIso ? activeHabits.filter(c => c.history && c.history[todayIso]).length : 0;

  const userName = (typeof pobierzNazweUzytkownika === "function") ? pobierzNazweUzytkownika() : "";
  const userAvatar = (typeof pobierzZdjecieUzytkownika === "function") ? pobierzZdjecieUzytkownika() : "";
  const greeting = (typeof pobierzPowitanieUzytkownika === "function") ? pobierzPowitanieUzytkownika(userName) : "Dzień dobry";
  const initials = (typeof userInicjaly === "function") ? userInicjaly(userName) : "👤";
  const nameEsc = esc(userName);

  const dzisiajStr = teraz.toLocaleDateString('pl-PL', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const dzisiajCap = dzisiajStr.charAt(0).toUpperCase() + dzisiajStr.slice(1);

  let avatarInlineStyle = "";
  let avatarClass = "cenUserAvatar";
  let avatarHtmlContent = esc(initials);
  if(userAvatar && userAvatar.startsWith("data:image/")){
    avatarInlineStyle = ' style="background-image:url(\'' + userAvatar + '\');"';
    avatarClass += " has-custom-img";
    avatarHtmlContent = "";
  } else if(userAvatar && userAvatar.startsWith("emoji:")){
    avatarHtmlContent = esc(userAvatar.slice(6));
  }

  const userBannerHtml = '<div class="cenCompactLightHero">'
    + '<div class="cenCompactLightLeft">'
    + '<div class="cenExecPed ped-emerald" style="width:42px;height:42px;border-radius:13px;"><div class="cenExecBars3d" style="height:18px;"><span></span><span></span><span></span></div></div>'
    + '<div>'
    + '<div style="font-size:17px;font-weight:800;color:var(--text,#0f172a);letter-spacing:-0.015em;">Pulpit Studium</div>'
    + '<div style="font-size:12px;color:var(--cen-text-muted,#64748b);margin-top:1px;">Przegląd postępów i modułów</div>'
    + '</div></div>'
    + '<div class="cenCompactLightPills">'
    + '<div class="cenCompactLightPill" data-cwidok="duchowe-cele">Zadania <strong style="color:#7c3aed;">' + doneHabitsToday + ' z ' + Math.max(activeHabits.length, celeAktywneCount) + ' dziś</strong></div>'
    + '<div class="cenCompactLightPill" data-cwidok="centrum">Czytanie ' + (wybranePodsum.liczba === 0
        ? '<strong style="color:var(--cen-akcent);">brak aktywnego planu</strong>'
        : wybranePodsum.dzisRazem === 0
        ? '<strong style="color:var(--cen-akcent);">🗓 Start: ' + esc(_centrPlanStartDataStr(wybranePodsum.najblizszyStart)) + '</strong>'
        : czyDzisCzytano
          ? '<strong style="color:#059669;">✓ Wykonano' + (wybranePodsum.dzisRazem > 1 ? (' (' + wybranePodsum.dzisWykonane + '/' + wybranePodsum.dzisRazem + ')') : '') + '</strong>'
          : '<strong style="color:#d97706;">' + (wybranePodsum.dzisRazem > 1 ? (wybranePodsum.dzisWykonane + ' z ' + wybranePodsum.dzisRazem + ' planów dziś') : 'Oczekuje') + '</strong>') + '</div>'
    + (wybranePodsum.liczba > 1
        ? '<div class="cenCompactLightPill" data-cwidok="moje-plany">Plany <strong style="color:#059669;">' + wybranePodsum.liczba + ' aktywne</strong></div>'
        : wybranePodsum.liczba === 1
        ? '<div class="cenCompactLightPill" data-cwidok="czytanie-chronologiczne">Plan <strong style="color:#059669;">' + doneCount + '/' + totalDni + ' (' + pctRound + '%)</strong></div>'
        : '<div class="cenCompactLightPill" data-cwidok="moje-plany">Plan <strong style="color:var(--cen-akcent);">wybierz plan ›</strong></div>')
    + '</div></div>';

  /* v881: osobna karta kazdego wybranego planu czytania. Dotkniecie karty
     otwiera plan; przycisk usuwa karte z widoku bez kasowania postepu.
     Dane planow leniwych (Jezus, chronologiczne) nie sa potrzebne do
     postepu — nastepny fragment pokazuje sie, gdy dane sa juz wczytane. */
  const planCardColors = [
    { top: "top-blue", ped: "ped-blue", kicker: "k-blue", ring: "var(--cen-akcent)" },
    { top: "top-emerald", ped: "ped-emerald", kicker: "k-emerald", ring: "#059669" },
    { top: "top-violet", ped: "ped-violet", kicker: "k-violet", ring: "#7c3aed" },
    { top: "top-amber", ped: "ped-amber", kicker: "k-amber", ring: "#ea580c" }
  ];
  const planCardsHtml = wybranePodsum.postepy.map((p, idx) => {
    const col = planCardColors[idx % planCardColors.length];
    const pPctRound = Math.round(p.pct);
    const pRing = 'conic-gradient(' + col.ring + ' 0% ' + Math.min(100, p.pct).toFixed(1) + '%, rgba(148,163,184,0.28) ' + Math.min(100, p.pct).toFixed(1) + '% 100%)';
    const isAktywny = (p.plan.id === _centrAktywnyPlanId); // ostatnio otwarty
    const nastepnyHtml = p.ukonczony
      ? '<div class="cenPlanCardNext">🎉 <b>Plan ukończony</b> — wszystkie dni przeczytane.</div>'
      : p.przyszly
        ? '<div class="cenPlanCardNext">🗓 <b>Start: ' + esc(_centrPlanStartDataStr(p.startISO)) + '</b> • zaczyna się za ' + p.zaDni + (p.zaDni === 1 ? ' dzień' : ' dni') + ' • Dzień 1: ' + esc(p.nastepny || 'otwórz plan, aby zobaczyć fragment') + '</div>'
        : '<div class="cenPlanCardNext">Następny: <b>Dzień ' + p.cur + '</b>'
          + (p.nastepny ? (' • ' + esc(p.nastepny)) : ' • otwórz plan, aby zobaczyć fragment')
          + (p.zalegle > 0 ? (' • <b>zaległe dni: ' + p.zalegle + '</b>') : '')
          + '</div>';
    const startRowHtml = '<label class="cenPlanCardStart"><span>Data startu</span>'
      + '<input type="date" data-cplan-start="' + p.plan.id + '" value="' + esc(p.startISO) + '" aria-label="Data startu planu ' + esc(p.plan.name) + '">'
      + '</label>';
    return '<div class="cenExecCard ' + col.top + '" data-cwidok="czytanie-chronologiczne" data-cplan-otworz="' + p.plan.id + '" data-plan-karta="' + p.plan.id + '">'
      + '<div class="cenExecCardHead">'
      + '<div class="cenExecPed ' + col.ped + '"><div class="cenExecBook3d"></div></div>'
      + '<div class="cenHeroInfo">'
      + '<div class="cenExecKickerRow">'
      + '<span class="cenExecKicker ' + col.kicker + '">' + esc(p.plan.catName || "Plan") + ' • ' + esc(p.plan.duration || (p.plan.days + ' dni')) + ' • ● Aktywny' + (isAktywny ? ' • ★ Otwarty' : '') + '</span>'
      + '</div>'
      + '<div class="cenExecTitle">' + esc(p.plan.name) + '</div>'
      + '<div class="cenExecDesc">' + esc(p.plan.desc || "") + '</div>'
      + '</div></div>'
      + nastepnyHtml
      + '<div class="cenExecFoot">'
      + '<div style="flex:1;min-width:0;">'
      + '<div class="cenHeroMetaRow" style="margin-bottom:7px;">'
      + '<span class="cenHeroMetaLabel">Postęp planu</span>'
      + '<span class="cenHeroMetaVal"><b>' + p.done + ' / ' + p.total + ' dni</b></span>'
      + '</div>'
      + '<div class="cenExecBarTrack"><div class="cenExecBarFill" style="width:' + Math.min(100, Math.max(p.done>0?3:0, p.pct)) + '%;"></div></div>'
      + '</div>'
      + '<div class="cenExecRing3d" style="background:' + pRing + ';"><div class="cenExecRing3dInner">' + pPctRound + '%</div></div>'
      + '</div>'
      + startRowHtml
      + '<div class="cenPlanCardAkcje">'
      + '<button type="button" class="cenPlanCardBtn primary" data-cwidok="czytanie-chronologiczne" data-cplan-otworz="' + p.plan.id + '">Otwórz plan ›</button>'
      + '<button type="button" class="cenPlanCardBtn" data-cplan-przelacz-wybor="' + p.plan.id + '" title="Dezaktywuj plan — karta zniknie z Centrum, przypomnienia ustaną, postęp i data startu zostaną">Dezaktywuj</button>'
      + '</div>'
      + '</div>';
  }).join('');

  const planSectionHtml = '<div class="cenPlanCardsHead">'
    + '<div class="cenPlanCardsTyt">Moje plany czytania (' + wybranePodsum.liczba + ')</div>'
    + '<button type="button" class="cenHeroChangePlanBtn" data-cwidok="moje-plany" title="Wybierz plany, które mają mieć własne karty w Centrum">Wybierz plany ▾</button>'
    + '</div>'
    + (wybranePodsum.liczba === 0
        ? '<div class="cenPusto" style="padding:22px;text-align:center;">Brak aktywnego planu czytania. Przeglądanie planów ich nie uruchamia — rozpocznij plan przyciskiem „Rozpocznij plan” na liście planów.</div>'
        : '<div class="cenExecGrid cenPlanCardsGrid">' + planCardsHtml + '</div>');

  const modulesGridHtml = '<div class="cenExecGrid">'

    // Karta 2: Studium osobiste
    + '<div class="cenExecCard top-emerald" data-cwidok="studium-osobiste">'
    + '<div class="cenExecCardHead">'
    + '<div class="cenExecPed ped-emerald"><div class="cenExecNotes3d"></div></div>'
    + '<div class="cenHeroInfo">'
    + '<div class="cenExecKicker k-emerald">Badania i notatki</div>'
    + '<div class="cenExecTitle">Studium osobiste</div>'
    + '<div class="cenExecDesc">Prowadź tematyczne badania biblijne, gromadź wersety i własne przemyślenia.</div>'
    + '</div></div>'
    + '<div class="cenExecFoot">'
    + '<span class="cenHeroMetaLabel">Aktywne tematy</span>'
    + '<span class="cenHeroMetaVal val-green">' + tCount + ' tematów studium</span>'
    + '</div></div>'

    // Karta 3: Duchowe cele i nawyki
    + '<div class="cenExecCard top-violet" data-cwidok="duchowe-cele">'
    + '<div class="cenExecCardHead">'
    + '<div class="cenExecPed ped-violet"><div class="cenExecTarget3d"></div></div>'
    + '<div class="cenHeroInfo">'
    + '<div class="cenExecKicker k-violet">Nawyki i konsekwencja</div>'
    + '<div class="cenExecTitle">Duchowe cele i nawyki</div>'
    + '<div class="cenExecDesc">Wyznaczaj cele osobiste, służby i studium, buduj dobre nawyki i śledź postępy.</div>'
    + '</div></div>'
    + '<div class="cenExecFoot">'
    + '<span class="cenHeroMetaLabel">Aktywne cele</span>'
    + '<span class="cenHeroMetaVal val-purple">' + celeAktywneCount + ' aktywnych celów</span>'
    + '</div></div>'

    // Karta 4: Statystyki i postęp
    + '<div class="cenExecCard top-amber" data-cwidok="statystyki">'
    + '<div class="cenExecCardHead">'
    + '<div class="cenExecPed ped-amber"><div class="cenExecBars3d"><span></span><span></span><span></span></div></div>'
    + '<div class="cenHeroInfo">'
    + '<div class="cenExecKicker k-amber">Historia i wykresy</div>'
    + '<div class="cenExecTitle">Statystyki i postęp</div>'
    + '<div class="cenExecDesc">Śledź tempo czytania, ukończone fragmenty, serie dni i Światło na ścieżce.</div>'
    + '</div></div>'
    + '<div class="cenExecFoot">'
    + '<span class="cenHeroMetaLabel">' + (wybranePodsum.liczba > 1 ? 'Ukończone dni (aktywny plan)' : 'Ukończone dni') + '</span>'
    + '<span class="cenHeroMetaVal val-orange">' + doneCount + ' z ' + totalDni + ' dni</span>'
    + '</div></div>'
    + '</div>';

  return userBannerHtml
    + planSectionHtml
    + modulesGridHtml
    + _centrGenerujStopkeWersji();
}

/* v870: widoki planów czytania mieszkają w modul-planow.js (wczytajModulPlanow);
   router Centrum pokazuje placeholder do czasu wczytania modułu. */
/* 8. STUDIUM OSOBISTE */
function centrWidokStudiumOsobiste(tab){
  tab = tab || _centrStudiumTab || "tematy";
  const tematy = _centrPobierzTematyStudium();


    // Rozgałęzienie na zakładki studium osobistego
  let _soTresc = '';
  if(tab === "ostatnie"){
    const _tNorms = new Set(tematy.map(t2 => (typeof norm==="function"?norm(t2.name):t2.name.toLowerCase())));
    const _tTagIds = new Set();
    if(typeof tags !== "undefined" && Array.isArray(tags)){
      tags.filter(tg2 => _tNorms.has(typeof norm==="function"?norm(tg2.name):tg2.name.toLowerCase())).forEach(tg2 => _tTagIds.add(tg2.id));
    }
    const _ostatnie = (typeof notes !== "undefined" && Array.isArray(notes))
      ? notes.filter(_on => {
          if(_on.del) return false;
          if(Array.isArray(_on.tg) && _on.tg.some(_otid => _tTagIds.has(_otid))) return true;
          if(_on.t && tematy.some(_ot => (typeof norm==="function"?norm(_on.t):_on.t.toLowerCase()).includes(typeof norm==="function"?norm(_ot.name):_ot.name.toLowerCase()))) return true;
          return false;
        }).sort((a,b) => (b.mo||b.cr||0)-(a.mo||a.cr||0)).slice(0,15)
      : [];
    if(!_ostatnie.length){
      _soTresc = '<div class="cenPusto">Brak ostatnio edytowanych notatek powiązanych z Twoimi tematami. Dodaj notatki do tematów aby pojawiły się tutaj.</div>';
    } else {
      _soTresc = _ostatnie.map(_on2 => {
        const _snip2 = (_on2.c || (_on2.h ? String(_on2.h).replace(/<[^>]*>/g," ") : "")).trim().slice(0,100);
        return '<div class="cenRowItem" data-cnotatka-otworz="'+_on2.g+'">'
          + '<div class="cenRowLewo">'
          + '<div style="width:36px;height:36px;border-radius:10px;background:var(--cen-btn-bg);display:flex;align-items:center;justify-content:center;color:var(--cen-akcent);flex-shrink:0;">' + CEN_MODERN_ICO.note + '</div>'
          + '<div><div class="cenRowTyt">'+esc(_on2.t||"Bez tytułu")+'</div><div class="cenRowPodtyt">'+esc(_snip2)+(_snip2.length>=100?'…':'')+'</div></div>'
          + '</div><span class="cenPozStrz">' + CEN_MODERN_ICO.chevron + '</span></div>';
      }).join('');
    }
  } else {
    if(!tematy.length){
      _soTresc = '<div class="cenPusto">Nie masz jeszcze tematów studium. Naciśnij + aby dodać pierwszy temat.</div>';
    } else {
      _soTresc = tematy.map(t=>{
        const vCount = Array.isArray(t.verses) ? t.verses.length : (t.verses || 0);
        const myNotes = _centrPobierzNotatkiTematu(t);
        const nCount = myNotes.length || t.notes || 0;
        return '<div class="cenRowItem" data-cwidok="temat-szczegoly" data-ctemat-id="'+t.id+'">'
          + '<div class="cenRowLewo">'
          + '<span class="cenRowDot" style="background:'+t.color+';box-shadow:0 0 10px '+t.color+';"></span>'
          + '<div><div class="cenRowTyt">'+esc(t.name)+'</div><div class="cenRowPodtyt">'+vCount+' wersetów • '+nCount+' '+(nCount===1?'notatka':nCount<5?'notatki':'notatek')+'</div></div>'
          + '</div><span class="cenPozStrz">'+CEN_MODERN_ICO.chevron+'</span></div>';
      }).join('');
    }
  }
  return '<div class="cenSubHeader">'
    + '<div class="cenSubHeaderLewo">'
    + '<button type="button" class="cenSubWsteczBtn" data-cwidok="centrum">' + CEN_MODERN_ICO.chevronLeft + ' <span>Centrum</span></button>'
    + '<div class="cenSubTytulBox">'
    + '<div class="cenSubTytul">Studium osobiste</div>'
    + '<div class="cenSubPodtytul">' + tematy.length + ' tematów • Zbiory wersetów i notatek</div>'
    + '</div></div>'
    + '<div class="cenNaglAkcje">'
    + '<button type="button" class="cenNaglBtnIko" data-cakcja="nowy-temat" title="Dodaj nowy temat studium">' + CEN_MODERN_ICO.plus + '</button>'
    + '</div></div>'
    + '<div class="cenTabsRow">'
    + '<button type="button" class="cenTabBtn' + (tab==="tematy"?' active':'') + '" data-cstudium-tab="tematy">Moje tematy (' + tematy.length + ')</button>'
    + '<button type="button" class="cenTabBtn' + (tab==="ostatnie"?' active':'') + '" data-cstudium-tab="ostatnie">Ostatnie</button>'
    + '</div>'
    + '<div class="cenTematyLista">' + _soTresc + '</div>';
}

/* 9. SZCZEGÓŁY TEMATU STUDIUM OSOBISTEGO */
function centrWidokTematSzczegoly(tematId){
  tematId = tematId || _centrWybranyTematId || "wiara-abrahama";
  const tematy = _centrPobierzTematyStudium();
  const t = tematy.find(x=>x.id===tematId) || tematy[0];
  const verses = Array.isArray(t.verses) ? t.verses : [];
  const myNotes = _centrPobierzNotatkiTematu(t);

  return '<div class="cenSubHeader">'
    + '<div class="cenSubHeaderLewo">'
    + '<button type="button" class="cenSubWsteczBtn" data-cwidok="studium-osobiste">' + CEN_MODERN_ICO.chevronLeft + ' <span>Studium</span></button>'
    + '<div class="cenSubTytulBox">'
    + '<div class="cenSubTytul">' + esc(t.name) + '</div>'
    + '<div class="cenSubPodtytul">' + verses.length + ' wersetów • ' + myNotes.length + ' ' + (myNotes.length===1?'notatka':myNotes.length<5?'notatki':'notatek') + '</div>'
    + '</div></div>'
    + '<div class="cenNaglAkcje">'
    + '<button type="button" class="cenFragBtnJW" data-ctemat-nowanota="'+t.id+'" title="Napisz nową notatkę do tego tematu">' + CEN_MODERN_ICO.note + ' Nowa notatka</button>'
    + '<button type="button" class="cenNaglBtnIko" data-ctemat-dodajwers="'+t.id+'" title="Dodaj werset do tematu">' + CEN_MODERN_ICO.plus + '</button>'
    + '<button type="button" class="cenNaglBtnIko" data-ctemat-edytuj="'+t.id+'" title="Edytuj temat">' + CEN_MODERN_ICO.gear + '</button>'
    + '</div></div>'

    + '<div class="cenHeroCard" style="border-color:color-mix(in srgb, '+t.color+' 35%, rgba(255,255,255,0.1));margin-bottom:24px;cursor:default;">'
    + '<div class="cenHeroCardTop">'
    + '<div class="cenHeroIkoBox" style="background:linear-gradient(135deg, '+t.color+', color-mix(in srgb, '+t.color+' 60%, #000));box-shadow:0 6px 18px color-mix(in srgb, '+t.color+' 40%, transparent);">' + CEN_MODERN_ICO.note + '</div>'
    + '<div class="cenHeroInfo">'
    + '<div class="cenHeroTyt" style="font-size:18px;">' + esc(t.name) + '</div>'
    + '<div class="cenHeroOpis" style="font-size:13.5px;">' + esc(t.desc || "Zbiór wersetów, komentarzy i notatek do głębszego studium.") + '</div>'
    + '</div></div>'
    + '<div class="cenHeroBottom">'
    + '<div class="cenHeroMetaRow">'
    + '<span class="cenHeroMetaLabel">Zawartość tematu</span>'
    + '<span class="cenHeroMetaVal"><b>' + verses.length + ' wersetów</b> • <b>' + myNotes.length + ' ' + (myNotes.length===1?'notatka':myNotes.length<5?'notatki':'notatek') + '</b></span>'
    + '</div></div></div>'

    + '<div style="margin-bottom:26px;">'
    + '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">'
    + '<div class="cenSecHeadTyt">Kluczowe wersety biblijne (' + verses.length + ')</div>'
    + '<button type="button" class="btn" data-ctemat-dodajwers="'+t.id+'" style="font-size:12px;padding:4px 10px;">+ Dodaj werset</button>'
    + '</div>'
    + '<div class="cenFragiLista">'
    + (!verses.length ? '<div class="cenPusto">Brak przypisanych wersetów. Kliknij „+ Dodaj werset”, aby dodać pierwszy fragment.</div>' : '')
    + verses.map((v, vIdx)=>{
        return '<div class="cenFragCard">'
          + '<div class="cenFragLewo">'
          + '<div style="width:32px;height:32px;border-radius:10px;background:var(--cen-btn-bg);display:flex;align-items:center;justify-content:center;color:'+t.color+';flex-shrink:0;">'
          + CEN_MODERN_ICO.book
          + '</div>'
          + '<div>'
          + '<div class="cenFragWerset">' + esc(v.r) + '</div>'
          + '<div class="cenFragTemat">' + esc(v.t || "") + '</div>'
          + '</div></div>'
          + '<div class="cenFragPrawo">'
          + '<button type="button" class="cenFragBtnJW" data-copen-jw="' + esc(v.r) + '" title="Otwórz fragment">' + CEN_MODERN_ICO.jw + ' Otwórz w JW Library</button>'
          + '<button type="button" class="cenNaglBtnIko" data-cnotatka-werset="' + esc(v.r) + '" title="Napisz notatkę do tego wersetu">' + CEN_MODERN_ICO.note + '</button>'
          + '<button type="button" class="cenNaglBtnIko" data-ctemat-usunwers="'+t.id+'" data-cv-idx="'+vIdx+'" title="Usuń werset z tematu" style="color:#f87171;">✕</button>'
          + '</div></div>';
      }).join('')
    + '</div></div>'

    + '<div style="margin-bottom:26px;">'
    + '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">'
    + '<div class="cenSecHeadTyt">Twoje notatki w tym temacie (' + myNotes.length + ')</div>'
    + '<button type="button" class="btn" data-ctemat-nowanota="'+t.id+'" style="font-size:12px;padding:4px 10px;">+ Nowa notatka</button>'
    + '</div>'
    + '<div class="cenNotatkiLista">'
    + (!myNotes.length ? '<div class="cenPusto" style="cursor:pointer;" data-ctemat-nowanota="'+t.id+'">Nie masz jeszcze własnych notatek w tym temacie.<br><b style="color:#60a5fa;display:inline-block;margin-top:6px;">+ Kliknij tutaj, aby napisać pierwszą notatkę</b></div>' : '')
    + myNotes.map(n=>{
        const snippet = (n.c || (n.h ? String(n.h).replace(/<[^>]*>/g," ") : "")).slice(0, 110);
        return '<div class="cenRowItem" data-cnotatka-otworz="'+n.g+'">'
          + '<div class="cenRowLewo">'
          + '<div style="width:36px;height:36px;border-radius:10px;background:var(--cen-btn-bg);display:flex;align-items:center;justify-content:center;color:var(--cen-akcent);flex-shrink:0;">'
          + CEN_MODERN_ICO.note
          + '</div>'
          + '<div>'
          + '<div class="cenRowTyt">' + esc(n.t || "Bez tytułu") + '</div>'
          + '<div class="cenRowPodtyt">' + esc(snippet) + '…</div>'
          + '</div></div>'
          + '<span class="cenPozStrz">' + CEN_MODERN_ICO.chevron + '</span>'
          + '</div>';
      }).join('')
    + '</div></div>';
}


/* ══════════════ ORGANIZATOR CENTRUM (v3.06) ══════════════ */
function centrKolejka(pole){
  return centrZywe().filter(n=>n[pole])
    .sort((a,b)=>String(b[pole]).localeCompare(String(a[pole])));
}
function centrProjekty(){
  return tags.filter(t=>t.cproj).map(t=>({
    tag:t,
    ile:centrZywe().reduce((s,n)=>s+(n.tg&&n.tg.includes(t.id)?1:0),0)
  })).sort((a,b)=>(b.ile-a.ile)||a.tag.name.localeCompare(b.tag.name,"pl"));
}
function centrPowodPowrotu(n){
  const p=[];
  if(n.fav) p.push("ulubiona"); else if(n.pin) p.push("przypięta");
  const k=centrKiedy(n.la||n.mo||n.cr); if(k) p.push(k);
  return p.join(" · ") || "warto odświeżyć";
}
/** Kilka wartościowych notatek, do których dawno nie zaglądano. Jedna pętla,
    żadnego wyszukiwania semantycznego — panel ma otwierać się natychmiast. */
function centrWartoWrocic(){
  const teraz=Date.now(), dzien=Math.floor(teraz/86400000);
  return centrZywe().filter(n=>{
    const t=Date.parse(n.la||n.mo||n.cr||"");
    return isFinite(t) && teraz-t>30*86400000 && (n.fav||n.pin||(n.rb&&n.rb.length));
  }).map(n=>{
    const dni=Math.floor((teraz-Date.parse(n.la||n.mo||n.cr))/86400000);
    let h=0; for(const c of String(n.g)) h=(h*31+c.charCodeAt(0))>>>0;
    return {n, wynik:dni+(n.fav?90:0)+(n.pin?45:0)+(n.rb&&n.rb.length?25:0)+((h+dzien)%17)};
  }).sort((a,b)=>b.wynik-a.wynik).slice(0,3).map(x=>x.n);
}
function centrumToggleNotatki(n,pole){
  if(!n || (pole!=="cenq"&&pole!=="ceni")) return;
  pushUndo({type:"note",label:pole==="cenq"?"zmianę kolejki czytania":"zmianę skrzynki do opracowania",before:cloneNote(n)});
  if(n[pole]) delete n[pole]; else n[pole]=new Date().toISOString();
  /* To ustawienie organizacyjne, nie zmiana treści. Nie podbijamy `mo`, bo
     synchronizacja potrafi scalić je osobno i nie zgłosi fałszywego sporu. */
  saveNote(n); bumpDirty(); renderAll();
  toast(n[pole] ? (pole==="cenq"?"Dodano do kolejki czytania":"Dodano do „Do opracowania”")
                : (pole==="cenq"?"Usunięto z kolejki":"Usunięto ze skrzynki"), n[pole]?"ok":null);
}
async function centrumNowyProjekt(n){
  const name=await askText({title:"Nowy projekt w Centrum",placeholder:"np. Wykład we wtorek",okLabel:"Utwórz",
    hint:"Projekt jest zwykłą etykietą, więc przechodzi do kopii i można przypisać go wielu notatkom."});
  if(!name) return null;
  const t=createTag(name); if(!t) return null;
  t.cproj=true; if(!t.color) t.color=["#4d8875","#b78845","#70799d","#8d6f91"][t.id%4];
  saveTags();
  if(n && !n.tg.includes(t.id)){
    pushUndo({type:"note",label:"dodanie notatki do projektu",before:cloneNote(n)});
    n.tg.push(t.id); n.tgd=true; markDirty(n);
  }
  renderAll(); toast("Utworzono projekt „"+t.name+"”","ok"); return t;
}
async function centrumEdytujProjekt(t){
  if(!t) return;
  const name = await askText({title:"Zmień nazwę projektu", value:t.name, okLabel:"Zapisz", placeholder:"Nazwa projektu"});
  if(!name || !name.trim() || name.trim() === t.name) return;
  const nowaNazwa = name.trim();
  if(tags.some(x => x.id !== t.id && x.name.toLowerCase() === nowaNazwa.toLowerCase())){
    toast("Projekt lub etykieta o tej nazwie już istnieje.");
    return;
  }
  pushUndo({type:"tags", label:"zmianę nazwy projektu", tags:cloneTags()});
  if(!t.orig) t.orig = t.name;
  t.name = nowaNazwa;
  if(typeof deletedTagNames !== "undefined" && Array.isArray(deletedTagNames)){
    deletedTagNames = deletedTagNames.filter(nm => nm !== t.name);
    if(typeof saveDeletedTags === "function") saveDeletedTags();
  }
  if(typeof sortTags === "function") sortTags();
  saveTags();
  renderAll();
  toast("Zmieniono nazwę projektu na „" + t.name + "”", "ok");
}
async function centrumUsunProjekt(t){
  if(!t) return;
  const cnt = notes.filter(n => !n.del && n.tg && n.tg.includes(t.id)).length;
  if(!(await askConfirm("Usunąć projekt?", "Projekt „" + esc(t.name) + "”." + (cnt ? "<br><br>Notatki (" + cnt + ") NIE zostaną usunięte — zostaną jedynie odpięte z tego projektu." : ""), {okLabel:"Usuń projekt", danger:true}))) return;
  pushUndo({type:"delTag", label:"usunięcie projektu „" + t.name + "”", name:t.name, orig:t.orig, tags:cloneTags(), notes:notes.filter(n => n.tg && n.tg.includes(t.id)).map(cloneNote)});
  if(typeof deletedTagNames !== "undefined" && Array.isArray(deletedTagNames)){
    if(t.name && !deletedTagNames.includes(t.name)) deletedTagNames.push(t.name);
    if(t.orig && !deletedTagNames.includes(t.orig)) deletedTagNames.push(t.orig);
    if(typeof saveDeletedTags === "function") saveDeletedTags();
  }
  tags = tags.filter(x => x.id !== t.id);
  const affected = [];
  notes.forEach(n => {
    if(n.tg && n.tg.includes(t.id)){
      n.tg = n.tg.filter(x => x !== t.id);
      n.tgd = true;
      affected.push(n);
    }
  });
  if(typeof idb !== "undefined" && idb){
    idbDelKey("tags", t.id).catch(()=>{});
    if(affected.length && typeof idbBulkChunked === "function") idbBulkChunked("notes", affected).catch(e => reportSaveError(e, "notatki"));
  }
  bumpDirty();
  if(filt.tag === t.id){ filt.tag = "all"; persistFilt(); }
  renderAll();
  toast("Usunięto projekt „" + t.name + "”", "ok");
}
function centrumKolorProjektu(t, kotwica){
  if(!t) return;
  const dd = $("dropdown");
  if(!dd) return;
  const projKol = t.color || "var(--accent)";
  const projColors = [
    "#3b82f6", "#06b6d4", "#10b981", "#84cc16", "#eab308",
    "#f97316", "#ef4444", "#ec4899", "#8b5cf6", "#6366f1",
    "#4d8875", "#b78845", "#70799d", "#8d6f91", "#5e8392"
  ];
  const pal = (c)=>{
    const s = (c || "").toLowerCase() === (t.color || "").toLowerCase();
    return '<span class="pal ' + (c ? "" : "pal-none") + ' ' + (s ? "sel" : "") + '" data-pc="' + (c || "") + '" style="' + (c ? 'background:' + c : '') + '" title="' + (c || "Domyślny") + '">' + (c ? "" : "✕") + '</span>';
  };
  dd.innerHTML = 
    '<div class="cenProjMenuHdr" role="presentation" style="--proj-kol:' + esc(projKol) + '">'
    + '<span class="cenProjMenuIko" style="color:' + esc(projKol) + ';background:color-mix(in srgb, ' + esc(projKol) + ' 16%, var(--panel));"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg></span>'
    + '<span class="cenProjMenuHdrInfo">'
    +   '<span class="cenProjMenuHdrNad">Wybierz kolor</span>'
    +   '<span class="cenProjMenuHdrTyt">' + esc(t.name) + '</span>'
    + '</span>'
    + '</div>'
    + '<div class="cenProjPalrow" role="presentation">' + pal("") + projColors.map(c=>pal(c)).join("") + '</div>'
    + '<div class="dd-sep"></div>'
    + '<label class="tloWlasny dd-it" style="margin:1px 0;">'
    + '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px;"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.563-2.512 5.563-5.563C22 6.5 17.5 2 12 2z"/></svg>'
    + '<span>Inny kolor…</span>'
    + '<input type="color" data-proj-wlasny-kolor value="' + esc(t.color || "#3b82f6") + '">'
    + '</label>';
  dd.style.display = "block";
  if(typeof oznaczPozycjeMenu === "function") oznaczPozycjeMenu(dd);
  placeDropdown(dd, kotwica || document.body);

  const zastosuj = (kol)=>{
    pushUndo({type:"tags", label:"zmianę koloru projektu", tags:cloneTags()});
    if(!kol) delete t.color;
    else if(typeof kolorBezpieczny === "function" && kolorBezpieczny(kol)) t.color = kol;
    else t.color = kol;
    saveTags();
    dd.style.display = "none";
    renderAll();
    toast("Zaktualizowano kolor projektu", "ok");
  };

  dd.onclick = ev => {
    if(ev.target.closest("label.tloWlasny")) return;
    const it = ev.target.closest("[data-pc]");
    if(it){
      zastosuj(it.dataset.pc || null);
    }
  };

  const inp = dd.querySelector("[data-proj-wlasny-kolor]");
  if(inp){
    inp.onchange = () => {
      zastosuj(inp.value);
    };
  }
}
function centrumMenuProjektow(n,kotwica){
  const dd=$("dropdown"), projekty=centrProjekty();
  dd.innerHTML='<div class="dd-lbl">Projekty tej notatki</div>'
    + projekty.map(x=>{
        const kol = x.tag.color || 'var(--accent)';
        const iko = '<svg viewBox="0 0 24 24" fill="none" stroke="' + esc(kol) + '" stroke-width="2" style="width:14px;height:14px;flex-shrink:0;margin-right:6px;"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>';
        return '<div data-cenproj="'+x.tag.id+'" style="display:flex;align-items:center;">'+iko+'<span>'+esc(x.tag.name)+'</span>'
          +(n.tg.includes(x.tag.id)?' <span class="ddZnak" style="margin-left:auto;">✓</span>':'')+'</div>';
      }).join('')
    + (!projekty.length?'<div class="dd-info">Nie masz jeszcze projektu.</div>':'')
    + '<div class="dd-sep"></div><div data-cenproj="new">'+ICO.plus+'Nowy projekt…</div>';
  dd.style.display="block";
  const a=kotwica&&kotwica.querySelector?kotwica.querySelector('[data-act="more"]'):null;
  placeDropdown(dd,a||kotwica||document.body);
  dd.onclick=ev=>{
    const it=ev.target.closest('[data-cenproj]'); if(!it) return;
    dd.style.display="none";
    if(it.dataset.cenproj==="new"){ centrumNowyProjekt(n); return; }
    const id=+it.dataset.cenproj, t=tags.find(x=>x.id===id&&x.cproj); if(!t) return;
    pushUndo({type:"note",label:"zmianę projektu notatki",before:cloneNote(n)});
    if(n.tg.includes(id)) n.tg=n.tg.filter(x=>x!==id); else n.tg.push(id);
    n.tgd=true; markDirty(n); renderAll();
    toast(n.tg.includes(id)?"Dodano do projektu „"+t.name+"”":"Usunięto z projektu „"+t.name+"”");
  };
}
function centrMiniLista(lista,pole){
  if(!lista.length) return '<span class="cenOrgPusto">Dodasz tu notatkę przez <b>Więcej → Centrum Studium</b>.</span>';
  return lista.slice(0,3).map(n=>'<button type="button" class="cenOrgPoz" data-cnota="'+esc(n.g)+'">'
    +'<span>'+esc(centrTytulNotatki(n))+'</span><small>'+esc(centrKiedy(n[pole]||n.mo||n.cr))+'</small></button>').join('');
}
function centrBezpieczenstwoMini(){
  const iso=lsGet(KP+"LastBkIso",null)||lsGet(KP+"LastBk",null), dirty=+(lsGet(KP+"Dirty",0)||0);
  const opis=iso ? "Ostatnia kopia "+centrKiedy(iso) : "Nie zapisano jeszcze kopii";
  return '<button type="button" class="cenBezMini" data-cakcja="bezpieczenstwo">'+ICO.save
    +'<span><b>Bezpieczeństwo danych</b><small>'+esc(opis)+(dirty?' · '+dirty+' zmian od kopii':' · wszystko zabezpieczone')
    +'</small></span>'+CEN_IKO.strz+'</button>';
}
function centrOrganizator(){
  const projekty=centrProjekty(), kolejka=centrKolejka("cenq"), inbox=centrKolejka("ceni"), powroty=centrWartoWrocic();
  const projektHtml=projekty.length ? projekty.slice(0,5).map(x=>
    '<button type="button" class="cenProjekt" data-cprojekt="'+x.tag.id+'" style="--proj:'+(x.tag.color||'var(--accent)')+'">'
    +'<i></i><span>'+esc(x.tag.name)+'</span><small>'+x.ile+'</small></button>').join('')
    : '<span class="cenOrgPusto">Projekt łączy notatki z różnych wersetów i publikacji.</span>';
  const powrotHtml=powroty.length ? powroty.map(n=>'<button type="button" class="cenOrgPoz" data-cnota="'+esc(n.g)+'">'
    +'<span>'+esc(centrTytulNotatki(n))+'</span><small>'+esc(centrPowodPowrotu(n))+'</small></button>').join('')
    : '<span class="cenOrgPusto">Gdy ulubiona notatka odleży miesiąc, pojawi się tutaj.</span>';
  return '<section class="cenOrgan"><div class="cenSekcjaHeader"><div><span class="cenSekNad">Przestrzeń robocza</span><h2>Twój warsztat</h2></div>'
    +'<button type="button" class="cenLink" data-cakcja="nowy-projekt">＋ Nowy projekt</button></div>'
    +'<div class="cenOrganGrid">'
    +'<article class="cenOrganProjekty"><h3>'+ICO.tag+'<span>Moje projekty</span><b>'+projekty.length+'</b></h3><div class="cenProjektLista">'+projektHtml+'</div></article>'
    +'<article class="cenOrganKolejka"><h3>'+ICO.bookOpen+'<span>Do przeczytania</span><b>'+kolejka.length+'</b></h3><div class="cenOrgLista">'+centrMiniLista(kolejka,"cenq")+'</div>'
    +(kolejka.length>3?'<button type="button" class="cenOrgWiecej" data-cszyb="kolejka">Pokaż całą kolejkę</button>':'')+'</article>'
    +'<article class="cenOrganKolejka"><h3>'+ICO.notePen+'<span>Do opracowania</span><b>'+inbox.length+'</b></h3><div class="cenOrgLista">'+centrMiniLista(inbox,"ceni")+'</div>'
    +(inbox.length>3?'<button type="button" class="cenOrgWiecej" data-cszyb="inbox">Pokaż wszystkie</button>':'')+'</article>'
    +'<article class="cenOrganPowrot"><h3>'+ICO.clock+'<span>Warto wrócić</span></h3><div class="cenProjektLista cenPowrotLista">'+powrotHtml+'</div></article>'
    +'</div>'+centrBezpieczenstwoMini()+'</section>';
}

/**
 * Nowa górna część Centrum: kolekcje są regałem, a Czytelnia miejscem pracy.
 * Korzysta z istniejących zakładek ogólnych (`ks === "*"`), więc wszystko,
 * co użytkownik przeniósł w kolumnie Publikacje, natychmiast widać także tu.
 */
function centrBiblioteka(kont, dzis){
  /* Centrum pokazuje oba rodzaje kolekcji. Wcześniej widziało wyłącznie
     zakładki ogólne z kolumny Publikacje, więc zakładki przypisane do sekcji
     były zapisane i przenoszone w kopii, ale znikały z samego Centrum. */
  const ogolne = (typeof pubTabsFor === "function" ? pubTabsFor("*") : [])
    .map(z=>({rodzaj:"pub", z, sekcja:""}));
  const sekcyjne = (typeof secTabs !== "undefined" ? secTabs : []).slice()
    .sort((a,b)=>{
      const sa=sections.find(s=>s.id===a.sec), sb=sections.find(s=>s.id===b.sec);
      return ((sa&&sa.ord)||0)-((sb&&sb.ord)||0) || (a.ord||0)-(b.ord||0);
    }).map(z=>({rodzaj:"sek", z, sekcja:(sections.find(s=>s.id===z.sec)||{}).name||"Sekcja"}));
  const kolekcje = [...ogolne,...sekcyjne].slice(0, 8);
  const kolory = ["#4d8875", "#b78845", "#70799d", "#8d6f91", "#5e8392", "#9b705b"];
  const kafle = kolekcje.map((w, i)=>{
    const t=w.z, sek=w.rodzaj==="sek";
    const ile = sek ? (typeof secTabCount==="function"?secTabCount(t.id):0)
                    : (typeof pubTabCount === "function" ? pubTabCount(t.id) : 0);
    const kolor=(t.color&&typeof kolorBezpieczny==="function"&&kolorBezpieczny(t.color))?t.color:kolory[i % kolory.length];
    const atrybut=sek?' data-czakladka-sekcji="'+esc(t.id)+'"':' data-ckolekcja="'+esc(t.id)+'"';
    const opis=(sek?w.sekcja+' · ':'')+ile+' '+centrOdmiana(ile,"notatka","notatki","notatek");
    return '<button type="button" class="cenKol" style="--kol:' + kolor + '"'+atrybut+'>'
      + '<span class="cenKolPas"></span><span class="cenKolIk">' + (sek?CEN_IKO.wers:CEN_IKO.pub) + '</span>'
      + '<span class="cenKolTxt"><b>' + esc(t.name) + '</b><small>' + esc(opis) + '</small></span>'
      + '<span class="cenKolStrz">' + CEN_IKO.strz + '</span></button>';
  }).join("");

  const n = kont ? kont.n : (centrPoDacie("la")[0] || centrPoDacie("cr")[0] || null);
  const mysl = centrLosowaMysl(n && n.g);
  const zapisane = (typeof savedSearches === "function" ? savedSearches() : [])
    .slice().sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)).slice(0, 3);
  const szukania = zapisane.length ? zapisane.map(x=>({q:x.q || x.name || "", name:x.name || x.q || ""}))
                                   : centrSzukania().slice(0, 3).map(q=>({q,name:q}));

  const czytelnia = n
    ? '<div class="cenCzytGl" data-cnota="' + esc(n.g) + '">'
      + '<span class="cenCzytEty">' + CEN_IKO.czyt + '<span>Czytelnia</span></span>'
      + '<h2>' + esc(centrTytulNotatki(n)) + '</h2>'
      + '<p>' + esc(centrFragment(n, 300) || "Otwórz notatkę i wróć do miejsca, w którym skończyłeś.") + '</p>'
      + '<button type="button" class="cenCzytBtn" data-cnota="' + esc(n.g) + '">'
      + (kont ? "Kontynuuj ostatnie studium" : "Otwórz notatkę") + '<span>' + CEN_IKO.strz + '</span></button></div>'
    : '<div class="cenCzytPusto"><b>Czytelnia czeka na pierwszą notatkę.</b><span>Dodaj notatkę, a pojawi się tu miejsce do spokojnego powrotu.</span></div>';

  const dzisHtml = dzis.length
    ? dzis.slice(0, 3).map(x=>'<button type="button" data-cnota="' + esc(x.g) + '"><span>'
        + esc(centrTytulNotatki(x)) + '</span><small>' + esc(x.pwt && x.pwt.d || "na dziś") + '</small></button>').join("")
    : '<span class="cenMiniPusto">Nic nie zalega. Nowy powrót ustawisz w menu notatki.</span>';
  const myslHtml = mysl
    ? '<button type="button" class="cenMysl" data-cnota="' + esc(mysl.g) + '"><q>'
      + esc(centrFragment(mysl, 150) || centrTytulNotatki(mysl)) + '</q><small>'
      + esc(centrTytulNotatki(mysl)) + '</small></button>'
    : '<span class="cenMiniPusto">Oznacz notatki jako ulubione, a Centrum będzie do nich wracać.</span>';
  const szukHtml = szukania.length
    ? szukania.map(x=>'<button type="button" data-cszuk="' + esc(x.q) + '">' + CEN_IKO.szuk + '<span>' + esc(x.name) + '</span></button>').join("")
    : '<span class="cenMiniPusto">Zapisane wyszukiwania pojawią się tutaj.</span>';

  return '<div class="cenBiblioteka">'
    + '<section class="cenKolekcje"><div class="cenSekcjaHeader"><div><span class="cenSekNad">Twoja biblioteka</span><h2>Moje kolekcje</h2></div>'
    + '<button type="button" class="cenLink" data-cakcja="nowa-kolekcja">＋ Nowa kolekcja</button></div>'
    + '<div class="cenKolGrid">' + kafle
    + '<button type="button" class="cenKol cenKolNowa" data-cakcja="nowa-kolekcja"><span class="cenKolPlus">＋</span>'
    + '<span class="cenKolTxt"><b>Utwórz kolekcję</b><small>Dowolne notatki i publikacje</small></span></button></div>'
    + (!kolekcje.length ? '<p class="cenKolPomoc">Kolekcje pomagają zebrać w jednym miejscu np. wykłady, ulubione tematy albo materiały na zebranie.</p>' : '')
    + '</section>'
    + '<section class="cenCzytelnia">' + czytelnia
    + '<div class="cenCzytMini"><article><h3>' + CEN_IKO.dzis + '<span>Na dziś</span><b>' + dzis.length + '</b></h3><div class="cenDzisLista">' + dzisHtml + '</div></article>'
    + '<article><h3>' + CEN_IKO.zarow + '<span>Losowa myśl</span></h3>' + myslHtml + '</article></div>'
    + '<div class="cenZapisane"><h3>Zapisane wyszukiwania</h3><div>' + szukHtml + '</div></div>'
    + '</section></div>';
}

/* ——— RYSOWANIE ——— */

function centrTytulNotatki(n){
  const t = (n.t || "").trim();
  if(t) return t;
  const c = (n.c || "").replace(/\s+/g, " ").trim();
  return c ? c.slice(0, 60) + (c.length > 60 ? "…" : "") : "(bez tytułu)";
}
/**
 * DRUGA LINIA W WIERSZU: skąd ta notatka jest.
 *
 * Sam tytuł nie wystarcza do rozpoznania. „Pokora Dawida" i „Pokora
 * w codziennym życiu" różnią się dopiero tym, że jedna wisi przy 1 Samuela 24,
 * a druga przy Strażnicy. Bierzemy najwyżej dwie rzeczy — etykietę (z jej
 * kolorem, tym samym co w kolumnie po lewej) i werset ALBO publikację. Więcej
 * zamienia wiersz z powrotem w papkę, przed którą uciekamy.
 */
function centrSkadNotatka(n){
  /* Każdy kawałek w osobnym spanie: druga linia ma zostać JEDNĄ linią.
     Gdy części były gołym tekstem, „Ciekawostki · 1 Samuela 24:6" zawijało się
     na dwa wiersze i wiersz notatki rósł z 52 do 72 px — czyli oszczędność
     miejsca, po którą tu przyszliśmy, znikała. */
  const czesci = [];
  const t = (n.tg && n.tg.length) ? tags.find(x=>x.id === n.tg[0]) : null;
  /* Tekst zawsze w osobnym <span class="cenCzT">. Goły tekst wewnątrz elementu
     flex staje się „anonimowym elementem" — a do takiego przeglądarka nie
     stosuje text-overflow, więc nazwa ucinała się w pół litery, bez wielokropka
     („Poranne Wiell"). Własny span dostaje wielokropek jak należy. */
  const kawalek = (tresc, kropka) => '<span class="cenCz">'
    + (kropka ? '<span class="cenKropka" style="background:' + esc(kropka) + '"></span>' : '')
    + '<span class="cenCzT">' + esc(tresc) + '</span></span>';
  if(t) czesci.push(kawalek(t.name, t.color || "var(--accent2)"));
  if(n.b && typeof BOOKS !== "undefined" && BOOKS[n.b])
    czesci.push(kawalek(BOOKS[n.b] + (n.ch ? " " + n.ch + (n.v ? ":" + n.v : "") : ""), ""));
  else if(n.pub) czesci.push(kawalek(String(n.pub), ""));
  if(!czesci.length) return "";
  return '<span class="cenMeta">' + czesci.join('<span class="cenSep">·</span>') + '</span>';
}
/** Wiersz z notatką — wszędzie ten sam, więc wszędzie klika się tak samo. */
function centrWierszNotatki(n, opis, pilne){
  return '<button type="button" class="cenPoz cenPozN" data-cnota="' + esc(n.g) + '">'
    + '<span class="cenNazwa">' + esc(centrTytulNotatki(n)) + '</span>'
    + '<span class="cenOpis' + (pilne ? " cenZal" : "") + '">' + esc(opis || "") + '</span>'
    + centrSkadNotatka(n)
    + '</button>';
}
/**
 * Karta sekcji.
 *
 * Kolejność w nagłówku jest ustalona i sprawdzana przez zestaw „centrum":
 * PIERWSZY span to zawsze tytuł. Plakietka z liczbą i dopisek idą po nim.
 */
function centrSekcja(id, tytul, ikona, wiersze, opcje){
  if(!wiersze.length) return "";
  const o = opcje || {};
  return '<section class="cenKarta" data-sek="' + id + '">'
    /* Ikona zostaje GOŁA, bez opakowania w span. Pierwszy span w nagłówku musi
       być tytułem — po tym rozpoznaje sekcje zestaw „centrum", a opakowanie
       ikony przesunęłoby tytuł na drugie miejsce i wszystkie nazwy sekcji
       zniknęłyby z pomiarów. Kafelek pod ikoną robi arkusz stylów. */
    + '<h3>' + ikona + '<span>' + esc(tytul) + '</span>'
    + (o.plakietka ? '<span class="cenPlak">' + esc(String(o.plakietka)) + '</span>' : '')
    + (o.dopisek ? '<span class="cenLicz">' + esc(o.dopisek) + '</span>' : '')
    + '</h3>'
    + '<div class="cenLista' + (o.klasa ? " " + o.klasa : "") + '">' + wiersze.join("") + '</div>'
    /* Stopka karty. Sekcja pokazuje sześć pozycji — bez tego wyjścia sześć
       wyglądało jak WSZYSTKO, co jest, a nie jak początek listy. */
    + (o.wszystkie
        ? '<button type="button" class="cenWiecej" data-cwszystkie="' + esc(o.wszystkie) + '">'
          + '<span>Zobacz wszystkie</span><span class="cenWiecejStrz">' + CEN_IKO.strz + '</span></button>'
        : '')
    + '</section>';
}

/* ——— IKONY ———
   Do 2.64 Centrum miało własne rysunki, bo „jest jedynym miejscem, gdzie
   występują". Przestało to być prawdą, gdy te same rzeczy — księga, gwiazdka,
   etykieta — zaczęły się pojawiać i tu, i na kartach notatek, i w oknach.
   Dwa rysunki tej samej rzeczy to nie jest wybór stylu, tylko usterka, więc
   od 2.65 Centrum bierze ikony ze wspólnego zbioru ICO (moduł 09).

   Zbiór jest w module 09, a Centrum w 52 — czyli wcześniej, więc w chwili
   rysowania na pewno już istnieje. Wolno tu na niego patrzeć, ale NIE wolno
   liczyć na moduły o wyższym numerze (patrz centrOdmiana wyżej). */

/* ——— ILUSTRACJE ———
   Rysowane w kodzie, nie wczytywane z sieci: aplikacja ma działać bez połączenia,
   a dwa obrazki w PNG kosztowałyby więcej niż cały ten plik. Kolory biorą się
   z `currentColor` i z półprzezroczystej bieli, więc te same kształty pasują do
   motywu jasnego, ciemnego i sepii bez trzech osobnych wersji. */
const CEN_ILU = {
  /* BRYLA, NIE KONTUR.
     Ksztalt buduje roznica walorow, a nie kreska — tak jak na rysunku
     wzorcowym. Gradienty sa zbudowane z `currentColor` przy roznym kryciu,
     wiec ilustracja nadal przyjmuje kolor karty i sama dopasowuje sie do
     motywu ciemnego i sepii. Stale barwy sa wpisane tylko tam, gdzie material
     jest materialem: papier jest bialy, a wstazka zlota, niezaleznie od motywu.
     Wstazka ma wciecie w ksztalcie V i drugi odcinek opadajacy poza krawedz
     ksiazki — to najbardziej rozpoznawalny detal calej ilustracji. */
  ksiega: '<div class="cenBook3d" aria-hidden="true"><div class="cenBookCover"></div><div class="cenBookPage left"></div><div class="cenBookPage right"></div><div class="cenBookRibbon"></div></div>',
  budzik: '<div class="cenClock3d" aria-hidden="true"><div class="cenClockTicks"></div><div class="cenClockHandH"></div><div class="cenClockHandM"></div><div class="cenClockDot"></div></div>'
};

/* ════════════════════════════════════════════════════════════════════════
   DWIE DUŻE KARTY U GÓRY

   Panel odpowiada na dwa pytania, które zadaje się po włączeniu aplikacji:
   „na czym skończyłem" i „co mam dziś powtórzyć". Do wydania 2.63 obie
   odpowiedzi leżały w tym samym szeregu co „ostatnie wyszukiwania" — czyli
   rzecz, po którą się przyszło, miała ten sam głos co rzecz, która wpadła po
   drodze. Teraz mają własne miejsce, własny kolor i własny przycisk.
   ════════════════════════════════════════════════════════════════════════ */

/** „Wczoraj o 18:42" — przy ostatnim studium liczy się też pora dnia. */
function centrKiedyGodz(iso){
  const kiedy = centrKiedy(iso);
  if(!kiedy) return "";
  const d = new Date(iso);
  if(isNaN(d) || (kiedy !== "dziś" && kiedy !== "wczoraj")) return kiedy;
  const dwie = (x)=>String(x).padStart(2, "0");
  return kiedy + " o " + dwie(d.getHours()) + ":" + dwie(d.getMinutes());
}

/**
 * OTOCZENIE OSTATNIEJ NOTATKI — czym właściwie było to studium.
 *
 * Sama nazwa notatki nie mówi, do czego się wraca. Etykieta, przy której
 * wisi, ma zwykle jeszcze kilkanaście innych notatek i kilka wersetów — i to
 * dopiero jest „studium", a nie pojedyncza kartka.
 */
function centrKontekstStudium(n){
  const t = (n.tg && n.tg.length) ? tags.find(x=>x.id === n.tg[0]) : null;
  let ile = 0;
  const wers = new Set();
  if(t) for(const x of notes){
    if(x.del || !x.tg || x.tg.indexOf(t.id) < 0) continue;
    ile++;
    if(x.b && x.ch) wers.add(x.b + ":" + x.ch + ":" + (x.v || 0));
  }
  let pubNazwa = "", pubWyd = "";
  if(n.ks && typeof pubFullName === "function"){
    pubNazwa = pubFullName(n.ks);
    if(n.itn && typeof issueLabel === "function") pubWyd = issueLabel(n.itn);
  }else if(n.pub){ pubNazwa = String(n.pub); }
  else if(n.b && typeof BOOKS !== "undefined" && BOOKS[n.b]){
    pubNazwa = BOOKS[n.b]; pubWyd = n.ch ? String(n.ch) : "";
  }
  return {tag:t, ile, wersetow:wers.size, pubNazwa, pubWyd};
}

function centrHeroKafel(iko, glowne, pod, male){
  return '<span class="cenHeroKafel">' + iko
    + '<span class="cenHeroKafelTxt">'
    + '<b' + (male ? ' class="male"' : '') + '>' + esc(glowne) + '</b>'
    + '<i>' + esc(pod || "") + '</i></span></span>';
}

/** LEWA KARTA: wróć tam, gdzie skończyłeś. */
function centrHeroStudium(kont){
  if(!kont) return "";
  const n = kont.n;
  const k = centrKontekstStudium(n);
  const kafle = [];
  if(k.ile) kafle.push(centrHeroKafel(CEN_IKO.nota, String(k.ile),
    centrOdmiana(k.ile, "notatka", "notatki", "notatek")));
  if(k.wersetow) kafle.push(centrHeroKafel(CEN_IKO.wers, String(k.wersetow),
    centrOdmiana(k.wersetow, "werset", "wersety", "wersetów")));
  if(k.pubNazwa) kafle.push(centrHeroKafel(CEN_IKO.pub, k.pubNazwa, k.pubWyd, true));

  return '<section class="cenHero cenHeroStud">'
    + '<div class="cenHeroTresc">'
    + '<span class="cenChip">' + CEN_IKO.dzis + '<span>Dzisiejsze studium</span></span>'
    + '<h2 class="cenHeroTyt">Kontynuuj ostatnie studium</h2>'
    + '<p class="cenHeroPod">' + esc(k.tag ? k.tag.name : centrTytulNotatki(n)) + '</p>'
    + '<p class="cenHeroMal">Ostatnio studiowane: ' + esc(centrKiedyGodz(n.la) || "niedawno")
    + (kont.wMiejscu ? " · wrócisz tam, gdzie skończyłeś" : "") + '</p>'
    + (kafle.length ? '<div class="cenHeroKafle">' + kafle.join("") + '</div>' : '')
    + '<button type="button" class="cenHeroBtn" data-cnota="' + esc(n.g) + '">'
    + '<span>Otwórz studium</span><span class="cenHeroStrz">' + CEN_IKO.strz + '</span></button>'
    + '</div>'
    + '<div class="cenHeroObraz">' + CEN_ILU.ksiega + '</div>'
    + '</section>';
}

/** PRAWA KARTA: powtórki na dziś. */
function centrHeroPowtorki(dzis){
  const dzien = (typeof dzisRRMMDD === "function") ? dzisRRMMDD()
              : new Date().toISOString().slice(0, 10);
  const ileDni = (d)=>Math.round((Date.parse(dzien) - Date.parse(d)) / 86400000);
  let srodek, dol;

  if(dzis.length){
    srodek = '<div class="cenHeroLicz"><b>' + dzis.length + '</b><span>'
      + esc(centrOdmiana(dzis.length, "notatka", "notatki", "notatek")) + '</span></div>';
    dol = '<div class="cenPowtLista">'
      + dzis.slice(0, 3).map(n=>{
          const ile = ileDni(String(n.pwt.d));
          const kiedy = (isFinite(ile) && ile > 0)
            ? ile + " " + centrOdmiana(ile, "dzień", "dni", "dni") + " temu" : "na dziś";
          return '<button type="button" class="cenPowtPoz" data-cnota="' + esc(n.g) + '">'
            + '<span class="cenPowtNazwa">' + esc(centrTytulNotatki(n)) + '</span>'
            + '<span class="cenPowtKiedy' + (ile > 0 ? " zal" : "") + '">' + esc(kiedy) + '</span>'
            + '</button>';
        }).join("")
      + '</div>'
      + '<button type="button" class="cenHeroBtn cenHeroBtnP" data-cakcja="powtorki">'
      + '<span>Rozpocznij powtórki</span><span class="cenHeroStrz">' + CEN_IKO.strz + '</span></button>';
  }else{
    /* Zero powtórek to dobra wiadomość, więc nie pokazujemy wielkiego zera —
       zero wygląda jak zaległość, a jest jej brakiem. */
    const przyszle = centrZywe().filter(n=>n.pwt && n.pwt.d && String(n.pwt.d) > dzien)
      .sort((a, b)=>String(a.pwt.d).localeCompare(String(b.pwt.d)));
    const za = przyszle.length ? -ileDni(String(przyszle[0].pwt.d)) : 0;
    srodek = '<div class="cenHeroLicz cenHeroLiczOk"><b>✓</b><span>nic na dziś</span></div>';
    dol = '<p class="cenHeroMal">' + (przyszle.length
      ? "Najbliższa powtórka za " + za + " " + esc(centrOdmiana(za, "dzień", "dni", "dni"))
        + ": " + esc(centrTytulNotatki(przyszle[0]))
      : "Powtórkę ustawia się w notatce: ⋯ → Powróć do tego za…") + '</p>';
  }

  /* Karta powtórek dzieli się na dwa piętra: kolorowy pas z liczbą i budzikiem,
     pod nim spokojna lista. Gdy budzik leżał na całej karcie, wchodził na
     pierwszy wiersz listy i zasłaniał „6 dni temu" — czyli akurat to, po co
     ta lista jest. Pas zamyka rysunek w miejscu, gdzie nie ma tekstu. */
  return '<section class="cenHero cenHeroPowt">'
    + '<div class="cenHeroTresc">'
    + '<div class="cenHeroPas">'
    + '<span class="cenChip">' + CEN_IKO.powt + '<span>Do powtórki dziś</span></span>'
    + srodek
    + '<div class="cenHeroObraz">' + CEN_ILU.budzik + '</div>'
    + '</div>'
    + '<div class="cenHeroDol">' + dol + '</div>'
    + '</div>'
    + '</section>';
}

/* ════════════════════════════════════════════════════════════════════════
   TWOJE STUDIUM — CZTERY LICZBY I WYKRES

   Liczby liczą się z notatek przy każdym rysowaniu, jednym przebiegiem.
   Nic nie jest zapisywane „od teraz": ktoś, kto wgrał osiem tysięcy notatek
   z JW Library, ma pełną statystykę od pierwszego uruchomienia.
   ════════════════════════════════════════════════════════════════════════ */

const CENTR_ZAKRESY = [7, 30, 90];

/**
 * Cztery liczby razem z przyrostem z ostatniego tygodnia — wszystko jednym
 * przebiegiem po notatkach, bo przy ośmiu tysiącach cztery osobne przebiegi
 * to cztery razy ta sama praca.
 *
 * „+3 w tym tygodniu" przy wersetach znaczy: tyle wersetów pojawiło się
 * w notatkach z tego tygodnia, a NIE występowało w żadnej starszej. Inaczej
 * przyrost pokazywałby powroty do wersetów, które są w bazie od lat.
 */
function centrStatystyki(){
  const tydzien = Date.now() - 7 * 86400000;
  const wersStare = new Set(), wersNowe = new Set();
  const tagStare = new Set(), tagNowe = new Set();
  let notatek = 0, notatekNowych = 0, ulubione = 0, ulubioneNowe = 0;
  for(const n of notes){
    if(n.del) continue;
    notatek++;
    const cr = Date.parse(n.cr || "");
    const swieza = isFinite(cr) && cr >= tydzien;
    if(swieza) notatekNowych++;
    if(n.fav){ ulubione++; if(swieza) ulubioneNowe++; }
    if(n.b && n.ch) (swieza ? wersNowe : wersStare).add(n.b + ":" + n.ch + ":" + (n.v || 0));
    if(n.tg) for(const id of n.tg) (swieza ? tagNowe : tagStare).add(id);
  }
  let wersDelta = 0;
  wersNowe.forEach(w=>{ if(!wersStare.has(w)) wersDelta++; });
  let tagDelta = 0;
  tagNowe.forEach(id=>{ if(!tagStare.has(id)) tagDelta++; });
  return {
    notatek, notatekNowych,
    wersetow:wersStare.size + wersDelta, wersDelta,
    tematow:tags.length, tagDelta,
    ulubione, ulubioneNowe
  };
}

/**
 * AKTYWNOŚĆ DZIEŃ PO DNIU: ile notatek danego dnia doszło albo było zmienionych.
 *
 * Same „dodane" pokazywałyby dzień spędzony na poprawianiu starych notatek
 * jako dzień pusty — a to najczęstszy rodzaj studium po pierwszym roku.
 * Notatka dodana i zmieniona tego samego dnia liczy się raz.
 */
function centrAktywnosc(dni){
  const kubelki = new Array(dni).fill(0);
  const t = new Date();
  const baza = new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime();
  const gdzie = (iso)=>{
    const ms = Date.parse(iso || "");
    if(!isFinite(ms)) return -1;
    const d = new Date(ms);
    const doba = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const wstecz = Math.round((baza - doba) / 86400000);
    return (wstecz >= 0 && wstecz < dni) ? (dni - 1 - wstecz) : -1;
  };
  for(const n of notes){
    if(n.del) continue;
    const a = gdzie(n.cr);
    if(a >= 0) kubelki[a]++;
    const b = gdzie(n.mo);
    if(b >= 0 && b !== a) kubelki[b]++;
  }
  return kubelki;
}

function centrDataKrotka(przesun){
  const t = new Date();
  const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - przesun);
  return d.getDate() + "." + String(d.getMonth() + 1).padStart(2, "0");
}

/** Sam rysunek — osobno, bo przełącznik 7/30/90 odświeża tylko jego. */
function centrWykresRys(dni){
  const dane = centrAktywnosc(dni);
  const max = Math.max(1, ...dane);
  const W = 320, H = 96, mX = 6, mY = 10;
  const x = (i)=>mX + (dane.length === 1 ? (W - 2 * mX) / 2 : i * (W - 2 * mX) / (dane.length - 1));
  const y = (v)=>mY + (H - 2 * mY) * (1 - v / max);
  const punkty = dane.map((v, i)=>x(i).toFixed(1) + "," + y(v).toFixed(1));
  const obszar = "M" + x(0).toFixed(1) + "," + (H - mY).toFixed(1)
    + "L" + punkty.join("L") + "L" + x(dane.length - 1).toFixed(1) + "," + (H - mY).toFixed(1) + "Z";
  /* Kropki tylko przy krótkich zakresach: dziewięćdziesiąt kółek na 320 px
     zlewa się w pasek i zamiast pokazywać dni, zamazuje linię. */
  const kropki = dni <= 30
    ? dane.map((v, i)=>'<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1)
        + '" r="2.6"><title>' + centrDataKrotka(dane.length - 1 - i) + ": " + v + " "
        + centrOdmiana(v, "notatka", "notatki", "notatek") + '</title></circle>').join("")
    : "";
  const suma = dane.reduce((a, b)=>a + b, 0);
  return '<svg class="cenWykresRys" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"'
    + ' role="img" aria-label="Aktywność z ostatnich ' + dni + ' dni: razem ' + suma
    + ' notatek, najwięcej ' + max + ' jednego dnia">'
    + '<path class="cenWykresPole" d="' + obszar + '"/>'
    + '<polyline class="cenWykresLinia" points="' + punkty.join(" ") + '"/>'
    + '<g class="cenWykresKropki">' + kropki + '</g>'
    + '</svg>'
    + '<div class="cenWykresOsie"><span>' + esc(centrDataKrotka(dni - 1)) + '</span>'
    + '<span class="cenWykresMax">najwięcej ' + max + ' dziennie · razem ' + suma + '</span>'
    + '<span>dziś</span></div>';
}

function centrWykres(){
  let dni = parseInt(lsGet(CENTR_ZAKRES_KLUCZ, "30"), 10);
  if(CENTR_ZAKRESY.indexOf(dni) < 0) dni = 30;
  return '<div class="cenWykres" id="cenWykres">'
    + '<div class="cenWykresGl"><b>Twoja aktywność</b></div>'
    + '<div class="cenWykresPlot">' + centrWykresRys(dni) + '</div>'
    + '<div class="cenZakres">' + CENTR_ZAKRESY.map(d=>
        '<button type="button" class="cenZakresB' + (d === dni ? " on" : "") + '" data-czakres="'
        + d + '">' + d + ' dni</button>').join("") + '</div>'
    + '</div>';
}

function centrStatKafel(id, iko, ile, tyt, delta){
  return '<button type="button" class="cenKafel" data-cstat="' + id + '">'
    + '<span class="cenKafelIko">' + iko + '</span>'
    + '<span class="cenKafelIle">' + ile + '</span>'
    + '<span class="cenKafelTyt">' + esc(tyt) + '</span>'
    + '<span class="cenKafelOpis">' + (delta > 0 ? "+" + delta + " w tym tygodniu" : "bez zmian") + '</span>'
    + '</button>';
}

/* ════════════════════════════════════════════════════════════════════════
   PASEK SZYBKICH DZIAŁAŃ

   Sześć rzeczy, które robi się najczęściej, a do których dotąd trzeba było
   wiedzieć, gdzie iść: nowa notatka siedzi w pasku górnym, ulubione pod
   szybkim filtrem w kolumnie etykiet, uzgadnianie w Ustawieniach, postępy
   na samym dole panelu. Każdy kafelek prowadzi TAM, GDZIE TA RZECZ SIĘ DZIEJE
   — żaden nie jest ozdobą ani drugą drogą do tego samego okna.
   ════════════════════════════════════════════════════════════════════════ */
/* `napis` to pełna nazwa — idzie do podpowiedzi i do czytnika ekranu.
   `krotki` to napis widoczny na pasku: w rzędzie plakietek liczy się jedno
   słowo, bo sześć pełnych nazw robi z paska drugą listę do przeczytania. */
const CENTR_SZYBKIE = [
  {id:"notatka",  iko:"notePen",   napis:"Szybka notatka",   krotki:"Notatka"},
  {id:"biblia",   iko:"books",     napis:"Studium biblijne", krotki:"Studium"},
  {id:"kolejka",  iko:"bookOpen",  napis:"Kolejka czytania", krotki:"Kolejka"},
  {id:"inbox",    iko:"notes",     napis:"Do opracowania",   krotki:"Opracuj"},
  {id:"powtorki", iko:"target",    napis:"Powtórki",         krotki:"Powtórki"},
  {id:"sync",     iko:"cloudSync", napis:"Synchronizacja",   krotki:"Synchronizacja"},
  {id:"ulubione", iko:"heart",     napis:"Ulubione",         krotki:"Ulubione"},
  {id:"postepy",  iko:"trend",     napis:"Postępy",          krotki:"Postępy"}
];
function centrSzybkie(){
  return '<div class="cenSzybkie">'
    + '<div class="cenSzybEt">Szybkie akcje</div>'
    + '<div class="cenSzybRzad">' + CENTR_SZYBKIE.map(k=>
      '<button type="button" class="cenSzyb" data-cszyb="' + k.id + '"'
      + ' title="' + esc(k.napis) + '" aria-label="' + esc(k.napis) + '">'
      + '<span class="cenSzybIko">' + ICO[k.iko] + '</span>'
      + '<span class="cenSzybTxt">' + esc(k.krotki) + '</span>'
      + '</button>').join("") + '</div></div>';
}

/**
 * Dokąd prowadzi kafelek. Wydzielone z obsługi kliknięć, bo to jest cała
 * treść tej funkcji — reszta to tylko znalezienie, w co kliknięto.
 */
function centrSzybkieDzialanie(co){
  const naListe = ()=>{
    centrumSchowaj();
    if(innerWidth <= 900 && typeof mobileShow === "function") mobileShow("colNotes");
  };
  if(co === "notatka"){ const b = $("btnNew"); if(b) b.click(); return; }
  if(co === "biblia"){
    if(typeof quickFilter !== "undefined") quickFilter = "all";
    if(typeof sortMode !== "undefined"){
      sortMode = "bible";
      const sel = $("sortSel");
      if(sel && [...sel.options].some(o=>o.value === "bible")){ sel.value = "bible"; lsSet(KP + "Sort", "bible"); }
    }
    centrumSchowaj();
    /* Na telefonie kolumny są jedna na raz, więc „studium biblijne" musi
       pokazać KSIĘGI, a nie listę notatek posortowaną biblijnie — inaczej
       kafelek wyglądałby, jakby nic nie zrobił. */
    if(innerWidth <= 900 && typeof mobileShow === "function") mobileShow("colBooks");
    return;
  }
  if(co === "powtorki"){
    if(typeof quickFilter !== "undefined") quickFilter = "powtorka";
    naListe(); return;
  }
  if(co === "kolejka" || co === "inbox"){
    if(typeof quickFilter !== "undefined") quickFilter = co==="kolejka" ? "cenq" : "ceni";
    naListe(); return;
  }
  if(co === "bezpieczenstwo"){
    if(typeof otworzCentrumBezpieczenstwa==="function") otworzCentrumBezpieczenstwa();
    return;
  }
  if(co === "ulubione"){
    if(typeof quickFilter !== "undefined") quickFilter = "fav";
    naListe(); return;
  }
  if(co === "sync"){
    /* Gdy plik uzgadniania jest wskazany — uzgadniamy od razu. Gdy nie ma go
       jeszcze wcale, sam komunikat „wskaż plik w Ustawieniach" byłby ślepym
       zaułkiem, więc otwieramy te Ustawienia. */
    if(typeof syncUchwyt === "function" && typeof syncTeraz === "function"){
      syncUchwyt().then(u=>{
        if(u) syncTeraz("ręcznie");
        else if(typeof openSettings === "function") openSettings();
      }).catch(()=>{ if(typeof openSettings === "function") openSettings(); });
    }else if(typeof openSettings === "function") openSettings();
    return;
  }
  if(co === "postepy"){
    const cel = $("centrum") && $("centrum").querySelector('.cenKarta[data-sek="statystyki"]');
    if(cel){
      cel.scrollIntoView({block:"nearest", behavior:"smooth"});
      cel.classList.remove("cenMrug");
      void cel.offsetWidth;
      cel.classList.add("cenMrug");
      setTimeout(()=>cel.classList.remove("cenMrug"), 1400);
    }
  }
}

function centrTwojeStudium(){
  const s = centrStatystyki();
  /* Ta sama klasa co karty sekcji — nagłówek, ramka, pasek koloru u góry
     i zachowanie na telefonie mają być te same, więc nie ma po co pisać ich
     drugi raz. `cenStat` dokłada tylko własny środek. */
  return '<section class="cenKarta cenStat" data-sek="statystyki">'
    + '<h3>' + CEN_IKO.wykr + '<span>Twoje studium</span></h3>'
    + '<div class="cenStatTresc">'
    + '<div class="cenStatKafle">'
    + centrStatKafel("notatki", CEN_IKO.nota, s.notatek,
        centrOdmiana(s.notatek, "notatka", "notatki", "notatek"), s.notatekNowych)
    /* Otwarta ksiega, nie zakladka: zakladka zostaje sekcji „Ostatnio uzywane
       wersety", zeby dwie rozne rzeczy nie mialy tego samego rysunku. */
    + centrStatKafel("wersety", CEN_IKO.czyt, s.wersetow,
        centrOdmiana(s.wersetow, "werset", "wersety", "wersetów"), s.wersDelta)
    + centrStatKafel("etykiety", CEN_IKO.etyk, s.tematow,
        centrOdmiana(s.tematow, "etykieta", "etykiety", "etykiet"), s.tagDelta)
    + centrStatKafel("ulubione", CEN_IKO.gwiazd, s.ulubione,
        centrOdmiana(s.ulubione, "ulubiona", "ulubione", "ulubionych"), s.ulubioneNowe)
    + '</div>'
    + centrWykres()
    + '</div></section>';
}

/**
 * PASEK NA DOLE.
 *
 * Świadomie NIE cytuje tu Pisma. Aplikacja nie ma w sobie tekstu biblijnego —
 * ma tylko nazwy ksiąg — więc każdy „werset" w tym miejscu byłby wpisany
 * z pamięci, a wpisany z pamięci werset w narzędziu do studium to ostatnia
 * rzecz, jakiej ktokolwiek tu potrzebuje. Zamiast tego krótkie zdanie
 * o samym studiowaniu, zmieniane co dzień.
 */
const CENTR_ZDANIA = [
  "Krótkie i regularne studium zostawia więcej niż długie i rzadkie.",
  "Notatka zapisana dziś jest warta więcej niż doskonała notatka za tydzień.",
  "Powtórka po kilku dniach utrwala więcej niż ponowne czytanie tego samego.",
  "Własnymi słowami zapamiętuje się lepiej niż cudzymi.",
  "Jedno dobrze zrozumiane zagadnienie znaczy więcej niż dziesięć przejrzanych.",
  "Warto zapisać pytanie, nawet gdy odpowiedź przyjdzie później.",
  "Studium bez notatek ulatuje szybciej, niż się wydaje."
];
function centrStopka(){
  const t = new Date();
  const dzien = Math.floor((t - new Date(t.getFullYear(), 0, 0)) / 86400000);
  return '<div class="cenStopka">'
    + '<span class="cenStopkaL">' + CEN_IKO.zarow
    + '<span>' + esc(CENTR_ZDANIA[dzien % CENTR_ZDANIA.length]) + '</span></span>'
    + '<span class="cenStopkaP">' + ICO.heart + '<span>Miłego studium!</span></span>'
    + '</div>';
}

/* ——— WIERSZE O WŁASNYM KSZTAŁCIE ———
   Trzy sekcje pokazują co innego niż samą nazwę, więc mają własne wiersze.
   Wszystkie zostają przy klasie `.cenPoz`: po niej liczy się pozycje w karcie
   (sekcja pokazuje najwyżej sześć, i to jest sprawdzane). */

/** OSTATNIO STUDIOWANE — z paskiem „ile z notatki za mną". */
function centrWierszStudiowane(n, ulamek){
  const skad = [];
  if(n.ks && typeof pubFullName === "function") skad.push(pubFullName(n.ks));
  else if(n.b && typeof BOOKS !== "undefined" && BOOKS[n.b])
    skad.push(BOOKS[n.b] + (n.ch ? " " + n.ch : ""));
  skad.push(centrKiedy(n.la));
  return '<button type="button" class="cenPoz cenPozS" data-cnota="' + esc(n.g) + '">'
    + '<span class="cenPozIko">' + CEN_IKO.nota + '</span>'
    + '<span class="cenNazwa">' + esc(centrTytulNotatki(n)) + '</span>'
    + '<span class="cenOpis">' + esc(skad.filter(Boolean).join(" · ")) + '</span>'
    + '<span class="cenPozStrz">' + CEN_IKO.strz + '</span>'
    + (ulamek
        ? '<span class="cenPasek"><i style="width:' + ulamek + '%"></i></span>'
          + '<span class="cenPasekP">' + ulamek + '%</span>'
        : '')
    + '</button>';
}

/** OSTATNIO DODANE — data z przodu, bo tu pytanie brzmi KIEDY, nie SKĄD. */
function centrWierszDodane(n){
  const d = new Date(n.cr);
  /* Rok tylko wtedy, gdy inny niż bieżący. W karcie szerokiej na 259 px pełna
     data zabierała 80 px i tytuł zostawał w postaci „Chwast i pszenic…" —
     a rok „2026" przy notatce sprzed dwóch dni i tak niczego nie wnosi. */
  const teraz = new Date().getFullYear();
  const data = isNaN(d) ? "" : String(d.getDate()).padStart(2, "0") + "."
    + String(d.getMonth() + 1).padStart(2, "0")
    + (d.getFullYear() === teraz ? "" : "." + String(d.getFullYear()).slice(2));
  return '<button type="button" class="cenPoz cenPozD" data-cnota="' + esc(n.g) + '">'
    + '<span class="cenData">' + esc(data) + '</span>'
    + '<span class="cenNazwa">' + esc(centrTytulNotatki(n)) + '</span>'
    + '<span class="cenOpis">' + esc(centrKiedy(n.cr)) + '</span>'
    + '</button>';
}

/* Kolor okładki bierze się z symbolu publikacji, więc ta sama publikacja ma
   zawsze ten sam kolor — inaczej okładki zmieniałyby barwę przy każdym
   przerysowaniu i przestałyby cokolwiek znaczyć. */
const CEN_OKLADKI = ["#2e7d32", "#1565c0", "#8e24aa", "#c62828", "#00796b", "#ef6c00", "#4527a0", "#5d4037"];
function centrPubKolor(klucz){
  let h = 0;
  const s = String(klucz);
  for(let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return CEN_OKLADKI[h % CEN_OKLADKI.length];
}

/** ULUBIONE PUBLIKACJE — okładki, bo publikację rozpoznaje się po wyglądzie. */
function centrKafelPublikacji(pu){
  const [ks, itn] = String(pu.klucz).split("|");
  const nazwa = (ks === "—" || !ks) ? "Bez oznaczenia"
    : (typeof pubFullName === "function" ? pubFullName(ks) : ks);
  const wyd = (itn && typeof issueLabel === "function") ? issueLabel(itn) : "";
  /* Okładka złożona z czterech warstw, bo tak wygląda książka postawiona na
     półce i obrócona lekko do widza: przednia okładka, ciemniejszy GRZBIET po
     prawej, jasny BLOK KARTEK u góry i biała ETYKIETA z symbolem publikacji.
     Jednowarstwowy prostokąt z gradientem czytał się jak kolorowa płytka. */
  return '<button type="button" class="cenPoz cenPozP" data-cpub="' + esc(pu.klucz) + '">'
    + '<span class="cenOkladka" style="--ok:' + centrPubKolor(pu.klucz) + '">'
    + '<span class="cenOkladkaGora"></span>'
    + '<span class="cenOkladkaGrz"></span>'
    + '<span class="cenOkladkaEt">' + esc((ks || "?").slice(0, 4)) + '</span></span>'
    + '<span class="cenNazwa">' + esc(nazwa) + (wyd ? '<i>' + esc(wyd) + '</i>' : '') + '</span>'
    + '<span class="cenOpis">' + pu.ile + " " + esc(centrOdmiana(pu.ile, "notatka", "notatki", "notatek")) + '</span>'
    + '</button>';
}


function centrOstatnieSekcje(kont){
  const ulamki=(typeof readFracAll==="function")?readFracAll():{};
  /* v888 (pakiet 1 audytu stylu): pusty widok "Ostatnie" pokazywal
     sama belke naglowka i pusta przestrzen. Gdy nie ma zadnej
     ostatniej pracy, pokazujemy karte z wyjasnieniem. */
  const _studiowane = centrOstatnioStudiowane(kont?kont.n.g:null);
  const _dodane = centrOstatnioDodane();
  const _wersety = centrWersety();
  if(!_studiowane.length && !_dodane.length && !_wersety.length){
    return '<div class="cenOstatniePuste">'
      + '<div class="cenOstatniePusteIko">🕘</div>'
      + '<div class="cenOstatniePusteTyt">Nie ma tu jeszcze ostatniej pracy</div>'
      + '<div class="cenOstatniePusteOpis">Gdy otworzysz albo dodasz notatki, '
      + 'pojawią się tutaj ostatnio studiowane materiały, nowe notatki '
      + 'i ostatnio używane wersety — żeby łatwo wrócić do tego miejsca.</div>'
      + '</div>';
  }
  let h='<div class="cenSiatka cenSiatkaTrio">';
  h+=centrSekcja("studiowane","Ostatnio studiowane",CEN_IKO.czyt,
    _studiowane.map(n=>centrWierszStudiowane(n,ulamki[n.g]||0)),{wszystkie:"studiowane"});
  h+=centrSekcja("dodane","Ostatnio dodane",CEN_IKO.nowe,
    _dodane.map(centrWierszDodane),{wszystkie:"dodane"});
  h+=centrSekcja("wersety","Ostatnio używane wersety",CEN_IKO.wers,
    _wersety.map(w=>
      '<button type="button" class="cenPoz" data-cwers="'+w.b+':'+w.ch+'"><span class="cenPozIko">'+CEN_IKO.wers+'</span><span class="cenNazwa">'+esc(w.etykieta)+'</span>'
      +'<span class="cenOpis">'+w.ile+' '+esc(centrOdmiana(w.ile,"notatka","notatki","notatek"))+'</span><span class="cenPozStrz">'+CEN_IKO.strz+'</span></button>'),
    {wszystkie:"wersety"});
  return h+'</div>';
}

function centrPodstronaProjektow(){
  const projekty = centrProjekty();
  const notesWszystkie = centrZywe();
  
  const totalCount = projekty.length;
  const activeCount = projekty.filter(p => p.ile > 0).length;
  const totalNotesCount = projekty.reduce((sum, p) => sum + p.ile, 0);

  const heroHtml = '<div class="cenProjHeroCard">'
    + '<div class="cenProjHeroLewo">'
    + '<div class="cenExecPed ped-emerald"><div class="cenFolder3d"></div></div>'
    + '<div>'
    + '<div class="cenProjHeroTyt">Centrum Twoich Projektów</div>'
    + '<div class="cenProjHeroOpis">Teczki tematyczne do osobistego studium, badań biblijnych i wystąpień.</div>'
    + '</div>'
    + '</div>'
    + '<div class="cenProjHeroPrawo">'
    + '<button type="button" class="cenPlanTodayBtn" data-cakcja="nowy-projekt" style="padding:10px 18px;font-size:13px;">'
    + '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="width:16px;height:16px;min-width:16px;min-height:16px;max-width:16px;max-height:16px;display:block;flex-shrink:0;"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> <span>Nowy projekt</span>'
    + '</button>'
    + '</div>'
    + '</div>';

  const statsHtml = '<div class="cenProjStatsRow">'
    + '<div class="cenProjStatTile">'
    + '<div class="cenProjStatTop">'
    + '<div class="cenProjStatIko" style="background:color-mix(in srgb, var(--cen-akcent) 12%, transparent);color:var(--cen-akcent);">'
    + '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px;min-width:18px;min-height:18px;max-width:18px;max-height:18px;display:block;flex-shrink:0;"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>'
    + '</div>'
    + '<div class="cenProjStatVal">' + totalCount + '</div>'
    + '</div>'
    + '<div class="cenProjStatLbl">Wszystkie projekty</div>'
    + '</div>'
    + '<div class="cenProjStatTile">'
    + '<div class="cenProjStatTop">'
    + '<div class="cenProjStatIko" style="background:rgba(16,185,129,0.12);color:#10b981;">'
    + '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px;min-width:18px;min-height:18px;max-width:18px;max-height:18px;display:block;flex-shrink:0;"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>'
    + '</div>'
    + '<div class="cenProjStatVal">' + activeCount + '</div>'
    + '</div>'
    + '<div class="cenProjStatLbl">Aktywne projekty</div>'
    + '</div>'
    + '<div class="cenProjStatTile">'
    + '<div class="cenProjStatTop">'
    + '<div class="cenProjStatIko" style="background:rgba(245,158,11,0.12);color:#f59e0b;">'
    + '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px;min-width:18px;min-height:18px;max-width:18px;max-height:18px;display:block;flex-shrink:0;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>'
    + '</div>'
    + '<div class="cenProjStatVal">' + totalNotesCount + '</div>'
    + '</div>'
    + '<div class="cenProjStatLbl">Powiązane notatki</div>'
    + '</div>'
    + '</div>';

  let gridHtml = '';
  if(!projekty.length){
    gridHtml = '<div class="cenProjEmpty">'
      + '<div class="cenProjEmptyIko">📁</div>'
      + '<div class="cenProjEmptyTyt">Nie masz jeszcze żadnego projektu</div>'
      + '<div class="cenProjEmptyOpis">Projekt to zbiór notatek skupionych wokół jednego tematu, przygotowania do zebrania lub studium osobistego.</div>'
      + '<button type="button" class="cenProjHeroBtn" data-cakcja="nowy-projekt">'
      + '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="width:16px;height:16px;min-width:16px;min-height:16px;max-width:16px;max-height:16px;display:block;flex-shrink:0;"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> <span>Utwórz swój pierwszy projekt</span>'
      + '</button>'
      + '</div>';
  } else {
    gridHtml = '<div class="cenProjGrid">'
      + projekty.map(x => {
          const kol = x.tag.color || 'var(--accent)';
          const projNotes = notesWszystkie.filter(n => !n.del && n.tg && n.tg.includes(x.tag.id)).slice(0, 2);
          const snippetsHtml = projNotes.length
            ? '<div class="cenProjSnippets">'
              + projNotes.map(n => {
                  const tyt = centrTytulNotatki(n);
                  return '<div class="cenProjSnippetItem" title="' + esc(tyt) + '">' + esc(tyt) + '</div>';
                }).join('')
              + '</div>'
            : '<div class="cenProjSnippets"><span style="font-size:11.5px;color:var(--cen-text-muted);font-style:italic;">Brak powiązanych notatek</span></div>';

          return '<div class="cenProjCard" data-cprojekt="' + x.tag.id + '" style="--proj-kol:' + esc(kol) + ';">'
            + '<div class="cenProjFolderTab"></div>'
            + '<div>'
            + '<div class="cenProjCardTop">'
            + '<div class="cenProjCardLewo">'
            + '<div class="cenProjPed3d"><div class="cenFolder3d"></div></div>'
            + '<div class="cenProjTytBox">'
            + '<div class="cenProjNazwa" title="' + esc(x.tag.name) + '">' + esc(x.tag.name) + '</div>'
            + '<div class="cenProjIle">' + x.ile + ' ' + esc(centrOdmiana(x.ile, "notatka", "notatki", "notatek")) + '</div>'
            + '</div>'
            + '</div>'
            + '</div>'
            + snippetsHtml
            + '</div>'
            + '<div class="cenProjCardFooter" style="justify-content:space-between;gap:8px;">'
            + '<span style="display:inline-flex;align-items:center;gap:4px;">Otwórz teczkę <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="width:14px;height:14px;min-width:14px;min-height:14px;max-width:14px;max-height:14px;display:inline-block;flex-shrink:0;"><polyline points="9 18 15 12 9 6"/></svg></span>'
            + '<div class="cenProjActions">'
            + '<button type="button" class="cenProjBtnAction" data-cproj-akcja="kolor" data-cproj-id="' + x.tag.id + '" title="Zmień kolor projektu"' + (x.tag.color ? ' style="color:' + esc(x.tag.color) + ';"' : '') + '><svg width="13.5" height="13.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:13.5px;height:13.5px;min-width:13.5px;min-height:13.5px;max-width:13.5px;max-height:13.5px;display:block;flex-shrink:0;"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.563-2.512 5.563-5.563C22 6.5 17.5 2 12 2z"/></svg></button>'
            + '<button type="button" class="cenProjBtnAction" data-cproj-akcja="edytuj" data-cproj-id="' + x.tag.id + '" title="Zmień nazwę projektu"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;min-width:14px;min-height:14px;max-width:14px;max-height:14px;display:block;flex-shrink:0;"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>'
            + '<button type="button" class="cenProjBtnAction danger" data-cproj-akcja="usun" data-cproj-id="' + x.tag.id + '" title="Usuń projekt"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;min-width:14px;min-height:14px;max-width:14px;max-height:14px;display:block;flex-shrink:0;"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg></button>'
            + '</div>'
            + '</div>'
            + '</div>';
        }).join('')
      + '</div>';
  }

  return '<div class="cenProjektyWidok">'
    + heroHtml
    + statsHtml
    + gridHtml
    + '</div>';
}

function centrPodstronaKolejki(pole){
  const lista=centrKolejka(pole), jestKolejka=pole==="cenq";
  const wiersze=lista.slice(0,80).map(n=>centrWierszNotatki(n,centrKiedy(n[pole]||n.mo||n.cr))).join('');
  const pusto='<div class="cenPodPusto">Dodasz tu notatkę przez <b>Więcej → Centrum Studium</b>.</div>';
  const pedCls = jestKolejka ? "ped-blue" : "ped-amber";
  const ikoHtml = jestKolejka ? '<div class="cenExecBook3d"></div>' : '<div class="cenExecNotes3d"></div>';
  const podStyle = jestKolejka ? '--pod-c1:var(--cen-akcent);--pod-c2:var(--cen-akcent2);' : '--pod-c1:#d97706;--pod-c2:#fbbf24;';
  const tyt = jestKolejka ? "Do przeczytania" : "Do opracowania";
  const opis = jestKolejka ? "Materiały odłożone do spokojnego przeczytania." : "Pomysły i szkice czekające na rozwinięcie.";
  return '<section class="cenPodstrona cenSpatialPod" style="' + podStyle + '">'
    +'<div class="cenPodHeroRow">'
    +'<div style="display:flex;align-items:center;gap:14px;">'
    +'<div class="cenExecPed ' + pedCls + '">' + ikoHtml + '</div>'
    +'<div><div style="font-size:17px;font-weight:800;color:var(--text);">' + tyt + '</div>'
    +'<div style="font-size:12.5px;color:var(--cen-text-muted,var(--muted));margin-top:2px;">' + opis + '</div></div>'
    +'</div>'
    +'<span class="cenPodCountPill">' + lista.length + ' ' + esc(centrOdmiana(lista.length,"notatka","notatki","notatek")) + '</span>'
    +'</div>'
    +'<div class="cenPodLista">'+(wiersze||pusto)+'</div>'
    +(lista.length>80?'<div class="cenPodStop"><button type="button" class="btn" data-cszyb="'+(jestKolejka?'kolejka':'inbox')+'">Pokaż pełną listę</button></div>':'')
    +'</section>';
}

function centrPodstronaBezpieczenstwa(){
  return '<section class="cenPodstrona cenSpatialPod" style="--pod-c1:#059669;--pod-c2:#34d399;">'
    +'<div class="cenPodHeroRow">'
    +'<div style="display:flex;align-items:center;gap:14px;">'
    +'<div class="cenExecPed ped-emerald"><div class="cenCssShield3d"></div></div>'
    +'<div><div style="font-size:17px;font-weight:800;color:var(--text);">Ochrona i kopie zapasowe</div>'
    +'<div style="font-size:12.5px;color:var(--cen-text-muted,var(--muted));margin-top:2px;">Szybka weryfikacja stanu bazy notatek bez zmiany danych.</div></div>'
    +'</div>'
    +'</div>'
    +'<div class="cenBezPelne">'+centrBezpieczenstwoMini()+'</div></section>';
}

/** Kompozycja 3.06 rozwinięta o boczną nawigację w 3.08. Każdy duży blok powstaje dopiero wtedy, gdy jest widoczny,
    więc ukrycie statystyk lub sekcji z zadaniami oszczędza również obliczenia. */
function centrWidokPulpitGlowny(){ return renderCentrumWidok(); }



/* =====================================================================
   v889: PROGRAM WYDARZENIA (etap 1) — widoki i obsluga.
   Lista wydarzen i program punkt po punkcie: sesje, punkty
   (godzina, tytul, mowca, wersety jako odnosniki,
   stan teraz/ukonczony), przestawianie punktow
   przeciąganiem za uchwyt ⠿, notatka kazdego punktu
   w istniejacym systemie notatek (etykieta wydarzenia, powiazanie
   n.wyd, powrot do programu z pelnego ekranu). Dane i synchronizacja:
   rdzen (_centrPobierzWydarzenia / _centrZapiszWydarzenia, kopia
   i laczenie Centrum). Wlasny kod i teksty; import struktury
   z PDF to etap 2.
   ===================================================================== */
const _WYD_RODZAJE = {
  kongres: "Kongres regionalny",
  zgromadzenie: "Zgromadzenie obwodowe",
  kurs: "Kurs",
  zebranie: "Zebranie",
  inne: "Inne wydarzenie"
};
let _wydFormularz = null;      // {id?} edycja wydarzenia
let _wydSesjaFormularz = null; // {sesjaId?}
let _wydPunktFormularz = null; // {sesjaId, punktId?}
let _wydWybrany = null; // {wydId, sesjaId, punktId} wariant B: okno punktu obok programu
let _wydOknoNota = null; let _wydOknoTimer = null;

function _wydDataStr(iso){
  if(!iso) return "";
  const d = new Date(iso + "T12:00:00");
  if(isNaN(d)) return iso;
  return d.toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" });
}
function _wydZakresDat(w){
  if(w.dataOd && w.dataDo && w.dataDo !== w.dataOd)
    return _wydDataStr(w.dataOd) + " – " + _wydDataStr(w.dataDo);
  return _wydDataStr(w.dataOd || w.dataDo);
}
function _wydPunkty(w){
  const out = [];
  (w.sesje || []).forEach(s => (s.punkty || []).forEach(p => out.push({ sesja: s, punkt: p })));
  return out;
}
/* v891: napis „Muzyka i pieśń” nie jest punktem ani wpisem programu.
   Między punktami zostaje wyłącznie chip pieśni z linkiem do JW Library
   (flaga info + numer pieśni); czysta muzyka bez numeru jest pomijana.
   Bez notatki, bez stanu teraz/ukończony i bez liczenia do postępu. */
function _wydCzyInfo(p){ return !!(p && p.info); }
/* v892: sympozjum jest naglowkiem grupy, czesci sa wlasciwymi
   punktami (wlasna notatka, postep liczy czesci, nie naglowek). */
function _wydCzySympozjum(p){ return !!(p && p.sympozjum); }
function _wydCzyCzesc(p){ return !!(p && p.czescSympozjum); }
function _wydPunktyWlasciwe(w){
  return _wydPunkty(w).filter(x => !_wydCzyInfo(x.punkt) && !_wydCzySympozjum(x.punkt));
}
function _wydZnajdz(id){
  return _centrPobierzWydarzenia().find(w => w.id === id) || null;
}
/* Mutacja jednego wydarzenia: odczyt, zmiana, modified, zapis, rysunek. */
function _wydMutuj(id, fn){
  const lista = _centrPobierzWydarzenia();
  const w = lista.find(x => x.id === id);
  if(!w) return null;
  const wynik = fn(w, lista);
  w.modified = Date.now();
  _centrZapiszWydarzenia(lista);
  if(typeof rysujCentrum === "function") rysujCentrum();
  return wynik === undefined ? w : wynik;
}
function _wydNaglowek(tytul, podtytul, wsteczWidok, wsteczEtykieta, akcje){
  return '<div class="cenSubHeader"><div class="cenSubHeaderLewo">'
    + '<button type="button" class="cenSubWsteczBtn" data-cwidok="' + wsteczWidok + '">'
    + CEN_MODERN_ICO.chevronLeft + ' <span>' + esc(wsteczEtykieta) + '</span></button>'
    + '<div class="cenSubTytulBox"><div class="cenSubTytul">' + esc(tytul) + '</div>'
    + '<div class="cenSubPodtytul">' + esc(podtytul) + '</div></div></div>'
    + '<div class="cenNaglAkcje">' + (akcje || "") + '</div></div>';
}
function _wydFormularzHtml(w){
  const v = w || { nazwa: "", rodzaj: "kongres", dataOd: "", dataDo: "", miejsce: "", uwagi: "" };
  const opcje = Object.keys(_WYD_RODZAJE).map(k =>
    '<option value="' + k + '"' + (v.rodzaj === k ? " selected" : "") + '>' + _WYD_RODZAJE[k] + '</option>').join("");
  return '<section class="cenWydForm" aria-label="Formularz wydarzenia">'
    + '<div class="cenWydFormTyt">' + (w ? "Edytuj wydarzenie" : "Nowe wydarzenie") + '</div>'
    + '<label class="cenWydPole cenWydPoleSzer"><span>Nazwa</span>'
    + '<input id="wydInpNazwa" type="text" value="' + esc(v.nazwa) + '" placeholder="np. Kongres regionalny 2027" autocomplete="off"></label>'
    + '<div class="cenWydFormSiatka">'
    + '<label class="cenWydPole"><span>Rodzaj</span><select id="wydInpRodzaj">' + opcje + '</select></label>'
    + '<label class="cenWydPole"><span>Data od</span><input id="wydInpDataOd" type="date" value="' + esc(v.dataOd || "") + '"></label>'
    + '<label class="cenWydPole"><span>Data do</span><input id="wydInpDataDo" type="date" value="' + esc(v.dataDo || "") + '"></label>'
    + '<label class="cenWydPole"><span>Miejsce (opcjonalnie)</span>'
    + '<input id="wydInpMiejsce" type="text" value="' + esc(v.miejsce || "") + '" placeholder="np. Hala kongresowa" autocomplete="off"></label>'
    + '</div>'
    + '<label class="cenWydPole cenWydPoleSzer"><span>Uwagi (opcjonalnie)</span>'
    + '<textarea id="wydInpUwagi" rows="2" placeholder="np. temat przewodni, dojazd, nocleg">' + esc(v.uwagi || "") + '</textarea></label>'
    + '<div class="cenWydFormAkcje">'
    + '<button type="button" class="cenWydBtn" data-wyd-akcja="anuluj-formularz">Anuluj</button>'
    + '<button type="button" class="cenWydBtn primary" data-wyd-akcja="zapisz-formularz">'
    + (w ? "Zapisz zmiany" : "Utwórz wydarzenie") + '</button>'
    + '</div></section>';
}
function centrWidokWydarzenia(){
  const lista = _centrPobierzWydarzenia();
  const akcje = '<button type="button" class="cenWydBtn" data-wyd-akcja="import-pdf">📄 Importuj program z PDF</button>'
    + '<button type="button" class="cenWydBtn primary" data-wyd-akcja="nowe">+ Nowe wydarzenie</button>'
    + '<input type="file" id="wydPdfPlik" accept="application/pdf,.pdf" hidden>';
  let tresc = _wydNaglowek("Program wydarzenia",
    lista.length ? (lista.length + " " + centrOdmiana(lista.length, "wydarzenie", "wydarzenia", "wydarzeń")
      + " • program punkt po punkcie, notatka do każdego punktu")
      : "Kongresy, zgromadzenia i kursy punkt po punkcie",
    "centrum", "Centrum", akcje);
  if(_wydImportStan) tresc += _wydImportStanHtml();
  if(_wydFormularz) tresc += _wydFormularzHtml(_wydFormularz.id ? _wydZnajdz(_wydFormularz.id) : null);
  if(_wydImportStan) return tresc;
  if(!lista.length && !_wydFormularz){
    tresc += '<div class="cenWydPusto"><div class="cenWydPustoIko">🗓️</div>'
      + '<div class="cenWydPustoTyt">Nie masz jeszcze wydarzeń</div>'
      + '<div class="cenWydPustoOpis">Utwórz wydarzenie, dodaj sesje i punkty programu, '
      + 'a każdy punkt dostanie własną notatkę z etykietą wydarzenia.</div>'
      + '<div class="cenWydPustoAkcje"><button type="button" class="cenWydBtn primary" data-wyd-akcja="nowe">+ Nowe wydarzenie</button>'
      + '<button type="button" class="cenWydBtn" data-wyd-akcja="import-pdf">📄 Importuj program z PDF</button></div></div>';
    return tresc;
  }
  tresc += '<div class="cenWydSiatka">' + lista.map(w => {
    const punkty = _wydPunktyWlasciwe(w);
    const ukonczone = punkty.filter(x => x.punkt.stan === "ukonczony").length;
    const teraz = punkty.find(x => x.punkt.stan === "teraz");
    const daty = _wydZakresDat(w);
    return '<article class="cenWydKarta">'
      + '<div class="cenWydKartaGora"><span class="cenWydRodzaj">' + esc(_WYD_RODZAJE[w.rodzaj] || _WYD_RODZAJE.inne) + '</span>'
      + (teraz ? '<span class="cenWydTerazKropka" title="Punkt bieżący: ' + esc(teraz.punkt.tytul) + '">● teraz</span>' : '')
      + '</div>'
      + '<div class="cenWydKartaTyt">' + esc(w.nazwa) + '</div>'
      + '<div class="cenWydKartaMeta">'
      + (daty ? '<span>🗓 ' + esc(daty) + '</span>' : '')
      + (w.miejsce ? '<span>📍 ' + esc(w.miejsce) + '</span>' : '')
      + '<span>' + punkty.length + ' ' + centrOdmiana(punkty.length, "punkt", "punkty", "punktów")
      + (punkty.length ? ' • ukończone ' + ukonczone + '/' + punkty.length : '') + '</span>'
      + '</div>'
      + (punkty.length
        ? '<div class="cenWydPasek"><div class="cenWydPasekWyp" style="width:'
          + Math.round(ukonczone / punkty.length * 100) + '%"></div></div>' : '')
      + '<div class="cenWydKartaAkcje">'
      + '<button type="button" class="cenWydBtn primary" data-cwidok="wydarzenie" data-cwyd-id="' + w.id + '">Otwórz program ›</button>'
      + '<button type="button" class="cenWydBtn" data-wyd-akcja="edytuj" data-wyd-id="' + w.id + '">Edytuj</button>'
      + '<button type="button" class="cenWydBtn danger" data-wyd-akcja="usun" data-wyd-id="' + w.id + '">Usuń</button>'
      + '</div></article>';
  }).join("") + '</div>';
  return tresc;
}
function _wydSesjaFormularzHtml(sesja){
  return '<section class="cenWydForm" aria-label="Formularz sesji">'
    + '<div class="cenWydFormTyt">' + (sesja ? "Edytuj sesję" : "Nowa sesja") + '</div>'
    + '<label class="cenWydPole cenWydPoleSzer"><span>Tytuł sesji</span>'
    + '<input id="wydInpSesjaTytul" type="text" value="' + esc(sesja ? sesja.tytul : "")
    + '" placeholder="np. Piątek — sesja poranna" autocomplete="off"></label>'
    + '<div class="cenWydFormAkcje">'
    + '<button type="button" class="cenWydBtn" data-wyd-akcja="anuluj-sesje">Anuluj</button>'
    + '<button type="button" class="cenWydBtn primary" data-wyd-akcja="zapisz-sesje">'
    + (sesja ? "Zapisz zmiany" : "Dodaj sesję") + '</button></div></section>';
}
function _wydPunktFormularzHtml(punkt){
  const v = punkt || { godzina: "", tytul: "", mowca: "", wersety: "", piesn: "", pytania: "" };
  const info = _wydCzyInfo(punkt) || !!(_wydPunktFormularz && _wydPunktFormularz.info);
  const symp = _wydCzySympozjum(punkt) || !!(_wydPunktFormularz && _wydPunktFormularz.sympozjum);
  const czesc = _wydCzyCzesc(punkt) || !!(_wydPunktFormularz && _wydPunktFormularz.czescSympozjum);
  const sympTytul = (punkt && punkt.sympozjumTytul)
    || (_wydPunktFormularz && _wydPunktFormularz.sympozjumTytul) || "";
  return '<section class="cenWydForm cenWydFormPunkt" aria-label="'
    + (info ? "Formularz pieśni" : "Formularz punktu programu") + '">'
    + '<div class="cenWydFormTyt">' + (info
        ? (punkt ? "Edytuj pieśń" : "Dodaj pieśń")
        : symp ? (punkt ? "Edytuj sympozjum" : "Nowe sympozjum")
        : czesc ? (punkt ? "Edytuj część sympozjum" : "Nowa część sympozjum")
        : (punkt ? "Edytuj punkt" : "Nowy punkt programu")) + '</div>'
    + (symp ? '<div class="cenWydInfoOpis">Sympozjum jest nagłówkiem grupy. '
        + 'Części dodasz w menu ••• przy sympozjum; każda część ma własną notatkę.</div>' : '')
    + (czesc && sympTytul ? '<div class="cenWydInfoOpis">Część: '
        + esc(sympTytul) + '</div>' : '')
    + (info ? '<div class="cenWydInfoOpis">Między punktami pokaże się tylko '
        + 'link do pieśni w JW Library — bez napisu „Muzyka i pieśń”, bez notatki i bez postępu.</div>' : '')
    + '<div class="cenWydFormSiatka">'
    + '<label class="cenWydPole"><span>Godzina</span>'
    + '<input id="wydInpPunktGodzina" type="time" value="' + esc(v.godzina || "") + '"></label>'
    + (info ? '' : '<label class="cenWydPole cenWydPoleSzer2"><span>'
    + (symp ? "Tytuł sympozjum" : czesc ? "Tytuł części" : "Tytuł punktu") + '</span>' 
    + '<input id="wydInpPunktTytul" type="text" value="' + esc(v.tytul)
    + '" placeholder="np. Przemówienie przewodniczącego" autocomplete="off"></label>')
    + (info ? '' : '<label class="cenWydPole"><span>Mówca</span>'
    + '<input id="wydInpPunktMowca" type="text" value="' + esc(v.mowca || "") + '" autocomplete="off"></label>')
    + (info ? '<label class="cenWydPole"><span>Pieśń (numer)</span>'
    + '<input id="wydInpPunktPiesn" type="text" inputmode="numeric" value="' + esc(v.piesn || "")
    + '" placeholder="np. 123" autocomplete="off"></label>' : '')
    + (info ? '' : '<label class="cenWydPole cenWydPoleSzer2"><span>Wersety (odnośniki, oddziel średnikiem)</span>'
    + '<input id="wydInpPunktWersety" type="text" value="' + esc(v.wersety || "")
    + '" placeholder="np. Rzymian 12:12; Psalm 37:5" autocomplete="off"></label>')
    + '</div>'
    + (info || symp ? '' : '<label class="cenWydPole cenWydPoleSzer"><span>Pytania powtórkowe (opcjonalnie)</span>' 
    + '<textarea id="wydInpPunktPytania" rows="2" placeholder="Pytania z programu do tego punktu">'
    + esc(v.pytania || "") + '</textarea></label>')
    + '<div class="cenWydFormAkcje">'
    + '<button type="button" class="cenWydBtn" data-wyd-akcja="anuluj-punkt">Anuluj</button>'
    + '<button type="button" class="cenWydBtn primary" data-wyd-akcja="zapisz-punkt">'
    + (punkt ? "Zapisz zmiany" : (info ? "Dodaj pieśń"
        : symp ? "Dodaj sympozjum" : czesc ? "Dodaj część" : "Dodaj punkt"))
    + '</button></div></section>';
}
function _wydWersetyChipy(wersety, dopisek){
  const refs = String(wersety || "").split(/[;\n]/).map(s => s.trim()).filter(Boolean);
  if(!refs.length) return "";
  return '<span class="cenWydWersety">' + refs.map(r =>
    '<button type="button" class="cenWydWerset" data-copen-jw="' + esc(r)
    + '" title="Otwórz w JW Library">' + (dopisek ? "" : "📖 ") + esc(r)
    + (dopisek ? " · JW Library" : "") + '</button>').join("") + '</span>';
}
/* Odnosnik do piesni w JW Library: finder jw.org z docid dokumentu
   spiewnika (na urzadzeniu z JW Library otwiera aplikacje, bez niej
   strone jw.org). Docid piesni 1-151 to 1102016800 + numer;
   piesni 152-163 maja docid z serii 11020229xx (sprawdzone na
   oficjalnych stronach piesni 2026-12-30; formula dla nich
   otwierala strone glowna jw.org zamiast piesni). */
const _WYD_PIESN_DOCID_WYJATKI = {
  152: 1102022952, 153: 1102022953, 154: 1102022954, 155: 1102022955,
  156: 1102022956, 157: 1102022957, 158: 1102022958, 159: 1102022959,
  160: 1102022960, 161: 1102022961, 162: 1102022962, 163: 1102022963
};
function _wydPiesnUrl(nr){
  const n = parseInt(nr, 10);
  if(!n || n < 1 || n > 999) return null;
  const docid = _WYD_PIESN_DOCID_WYJATKI[n] || (1102016800 + n);
  return "https://www.jw.org/finder?srcid=jwlshare&wtlocale=P&prefer=lang&docid=" + docid;
}
function _wydPiesniChipy(piesn, dopisek){
  const numery = String(piesn || "").match(/\d{1,3}/g) || [];
  if(!numery.length) return "";
  return '<span class="cenWydWersety">' + numery.map(nr =>
    '<button type="button" class="cenWydWerset cenWydPiesn" data-wyd-piesn="' + nr
    + '" title="Otwórz pieśń ' + nr + ' w JW Library">'
    + (dopisek ? "Pieśń " + nr + " · JW Library" : "🎵 Pieśń " + nr)
    + '</button>').join("") + '</span>';
}
/* Menu •••: akcje punktu/sesji/wydarzenia schowane, zeby lista programu
   wygladala jak makieta B (same wiersze), a funkcje zostaly. */
function _wydMenuHtml(etykieta, przyciski){
  return '<details class="cenWydMenu"><summary aria-label="' + esc(etykieta)
    + '" title="' + esc(etykieta) + '">•••</summary>'
    + '<div class="cenWydMenuPanel">' + przyciski + '</div></details>';
}
/* Między punktami zostaje wyłącznie chip pieśni z linkiem do
   JW Library. Napis „Muzyka i pieśń” ani czysta muzyka bez numeru
   pieśni nie tworzą żadnego wpisu programu. */
function _wydInfoHtml(w, sesja, punkt, idx, ile){
  const chipy = _wydPiesniChipy(punkt.piesn);
  if(!chipy) return "";
  return '<div class="cenWydInfo" data-wyd-wiersz="' + punkt.id + '">'
    + '<button type="button" class="cenWydUchwyt" data-wyd-uchwyt="' + punkt.id
    + '" data-wyd-sesja="' + sesja.id + '" title="Przeciągnij, aby przestawić pieśń"'
    + ' aria-label="Przestaw pieśń: przeciągnij albo użyj strzałek na klawiaturze">⠿</button>'
    + (punkt.godzina ? '<span class="cenWydGodzina">' + esc(punkt.godzina) + '</span>' : '')
    + chipy
    + _wydMenuHtml("Akcje pieśni",
        '<button type="button" class="cenWydBtn" data-wyd-akcja="edytuj-punkt" data-wyd-sesja="' + sesja.id
        + '" data-wyd-punkt="' + punkt.id + '">Edytuj pieśń</button>'
        + '<button type="button" class="cenWydBtn danger" data-wyd-akcja="usun-punkt" data-wyd-sesja="' + sesja.id
        + '" data-wyd-punkt="' + punkt.id + '">Usuń pieśń</button>')
    + '</div>';
}
function _wydSympozjumHtml(w, sesja, punkt){
  const meta = [];
  if(punkt.mowca) meta.push('<span class="cenWydMowca">' + esc(punkt.mowca) + '</span>');
  if(punkt.wersety) meta.push(_wydWersetyChipy(punkt.wersety));
  return '<article class="cenWydSympozjum" data-wyd-wiersz="' + punkt.id + '">'
    + '<button type="button" class="cenWydUchwyt" data-wyd-uchwyt="' + punkt.id
    + '" data-wyd-sesja="' + sesja.id + '" title="Przeciągnij, aby przestawić sympozjum"'
    + ' aria-label="Przestaw sympozjum: przeciągnij albo użyj strzałek">⠿</button>'
    + (punkt.godzina ? '<span class="cenWydGodzina">' + esc(punkt.godzina) + '</span>'
                      : '<span class="cenWydGodzina"></span>')
    + '<div class="cenWydPunktTresc">'
    + '<div class="cenWydSympozjumTyt">' + esc(punkt.tytul) + '</div>'
    + (meta.length ? '<div class="cenWydPunktMeta">' + meta.join('<span class="cenWydMetaSep">·</span>') + '</div>' : '')
    + '</div>'
    + _wydMenuHtml("Akcje sympozjum",
        '<button type="button" class="cenWydBtn" data-wyd-akcja="dodaj-czesc" data-wyd-sesja="' + sesja.id
        + '" data-wyd-punkt="' + punkt.id + '">+ Dodaj część sympozjum</button>'
        + '<button type="button" class="cenWydBtn" data-wyd-akcja="edytuj-punkt" data-wyd-sesja="' + sesja.id
        + '" data-wyd-punkt="' + punkt.id + '">Edytuj sympozjum</button>'
        + '<button type="button" class="cenWydBtn danger" data-wyd-akcja="usun-punkt" data-wyd-sesja="' + sesja.id
        + '" data-wyd-punkt="' + punkt.id + '">Usuń nagłówek sympozjum</button>')
    + '</article>';
}
function _wydPunktHtml(w, sesja, punkt, idx, ile){
  if(_wydCzyInfo(punkt)) return _wydInfoHtml(w, sesja, punkt, idx, ile);
  if(_wydCzySympozjum(punkt)) return _wydSympozjumHtml(w, sesja, punkt);
  const nota = punkt.notatkaGuid && typeof notes !== "undefined"
    ? notes.find(n => n.g === punkt.notatkaGuid && !n.del) : null;
  const wybrany = _wydWybrany && _wydWybrany.wydId === w.id && _wydWybrany.punktId === punkt.id;
  const stanKlasa = (punkt.stan === "teraz" ? " teraz" : (punkt.stan === "ukonczony" ? " ukonczony" : ""))
    + (wybrany ? " wybrany" : "");
  const meta = [];
  if(punkt.mowca) meta.push('<span class="cenWydMowca">' + esc(punkt.mowca) + '</span>');
  if(punkt.wersety) meta.push(_wydWersetyChipy(punkt.wersety));
  return '<article class="cenWydPunkt' + (_wydCzyCzesc(punkt) ? " czesc" : "")
    + stanKlasa + '" data-wyd-punkt="' + punkt.id
    + '" data-wyd-wiersz="' + punkt.id + '">'
    + '<button type="button" class="cenWydUchwyt" data-wyd-uchwyt="' + punkt.id
    + '" data-wyd-sesja="' + sesja.id + '" title="Przeciągnij, aby przestawić punkt (strzałki na klawiaturze też działają)"'
    + ' aria-label="Przestaw punkt: przeciągnij albo użyj strzałek">⠿</button>'
    + (punkt.godzina ? '<span class="cenWydGodzina">' + esc(punkt.godzina) + '</span>'
                      : '<span class="cenWydGodzina">' + (_wydCzyCzesc(punkt) ? "•" : "") + '</span>')
    + '<div class="cenWydPunktTresc">'
    + '<button type="button" class="cenWydPunktTyt cenWydPunktTytBtn" data-wyd-akcja="wybierz-punkt"'
    + ' data-wyd-id="' + w.id + '" data-wyd-sesja="' + sesja.id + '" data-wyd-punkt="' + punkt.id
    + '" title="' + (_wydCzyCzesc(punkt)
        ? "Otwórz notatkę tej części sympozjum" : "Otwórz okno tego punktu")
    + '">' + esc(punkt.tytul) + '</button>' 
    + (meta.length ? '<div class="cenWydPunktMeta">' + meta.join('<span class="cenWydMetaSep">·</span>') + '</div>' : '')
    + (punkt.pytania
      ? '<div class="cenWydPytania">'
        + esc(punkt.pytania).replace(/\n/g, "<br>") + '</div>' : '')
    + '</div>'
    + (punkt.stan === "ukonczony"
        ? '<span class="cenWydUkonczonyZnak" title="Ukończony" aria-label="Ukończony">✓</span>' : '')
    + (punkt.stan === "teraz"
        ? '<span class="cenWydTerazKropka" title="Punkt bieżący">● teraz</span>' : '')
    + (wybrany ? '<span class="cenWydWybranyZnak" aria-hidden="true">›</span>' : '')
    + _wydMenuHtml(_wydCzyCzesc(punkt) ? "Akcje części sympozjum" : "Akcje punktu",
        '<button type="button" class="cenWydBtn" data-wyd-akcja="punkt-notatka" data-wyd-id="' + w.id
        + '" data-wyd-sesja="' + sesja.id + '" data-wyd-punkt="' + punkt.id + '">'
        + (nota ? "📝 Otwórz notatkę na cały ekran" : "📝 Utwórz notatkę") + '</button>'
        + '<button type="button" class="cenWydBtn' + (punkt.stan === "teraz" ? " on" : "")
        + '" data-wyd-akcja="punkt-teraz" data-wyd-sesja="' + sesja.id + '" data-wyd-punkt="' + punkt.id
        + '" aria-pressed="' + (punkt.stan === "teraz") + '">● Teraz</button>'
        + '<button type="button" class="cenWydBtn' + (punkt.stan === "ukonczony" ? " on" : "")
        + '" data-wyd-akcja="punkt-ukonczony" data-wyd-sesja="' + sesja.id + '" data-wyd-punkt="' + punkt.id
        + '" aria-pressed="' + (punkt.stan === "ukonczony") + '">✓ Ukończony</button>'
        + '<button type="button" class="cenWydBtn" data-wyd-akcja="edytuj-punkt" data-wyd-sesja="' + sesja.id
        + '" data-wyd-punkt="' + punkt.id + '">'
        + (_wydCzyCzesc(punkt) ? "Edytuj część" : "Edytuj punkt") + '</button>'
        + '<button type="button" class="cenWydBtn danger" data-wyd-akcja="usun-punkt" data-wyd-sesja="' + sesja.id
        + '" data-wyd-punkt="' + punkt.id + '">'
        + (_wydCzyCzesc(punkt) ? "Usuń część" : "Usuń punkt") + '</button>')
    + '</article>';
}
function centrWidokWydarzenie(id){
  const w = _wydZnajdz(id) || _centrPobierzWydarzenia()[0] || null;
  if(!w){
    return _wydNaglowek("Program wydarzenia", "Nie ma jeszcze wydarzeń",
      "wydarzenia", "Wydarzenia",
      '<button type="button" class="cenWydBtn primary" data-wyd-akcja="nowe">+ Nowe wydarzenie</button>')
      + (_wydFormularz ? _wydFormularzHtml(null) : "")
      + '<div class="cenWydPusto"><div class="cenWydPustoIko">🗓️</div>'
      + '<div class="cenWydPustoTyt">Brak wydarzenia do pokazania</div>'
      + '<div class="cenWydPustoOpis">Utwórz wydarzenie na liście programów.</div></div>';
  }
  if(_centrWybraneWydarzenieId !== w.id) _centrUstawWybraneWydarzenie(w.id);
  const punkty = _wydPunktyWlasciwe(w);
  const ukonczone = punkty.filter(x => x.punkt.stan === "ukonczony").length;
  const daty = _wydZakresDat(w);
  const akcje = _wydMenuHtml("Akcje wydarzenia",
    '<button type="button" class="cenWydBtn" data-wyd-akcja="dodaj-sesje">+ Dodaj sesję</button>'
    + '<button type="button" class="cenWydBtn" data-wyd-akcja="edytuj" data-wyd-id="' + w.id + '">Edytuj wydarzenie</button>'
    + '<button type="button" class="cenWydBtn danger" data-wyd-akcja="usun" data-wyd-id="' + w.id + '">Usuń wydarzenie</button>');
  let tresc = _wydNaglowek(w.nazwa,
    (_WYD_RODZAJE[w.rodzaj] || _WYD_RODZAJE.inne)
      + (daty ? " • " + daty : "") + (w.miejsce ? " • " + w.miejsce : "")
      + (punkty.length ? " • ukończone " + ukonczone + "/" + punkty.length : ""),
    "wydarzenia", "Wydarzenia", akcje);
  if(_wydFormularz && _wydFormularz.id === w.id) tresc += _wydFormularzHtml(w);
  if(w.uwagi) tresc += '<div class="cenWydUwagi">' + esc(w.uwagi).replace(/\n/g, "<br>") + '</div>';
  if(_wydSesjaFormularz && !_wydSesjaFormularz.sesjaId) tresc += _wydSesjaFormularzHtml(null);
  if(!w.sesje.length && !_wydSesjaFormularz){
    tresc += '<div class="cenWydPusto"><div class="cenWydPustoIko">🗓️</div>'
      + '<div class="cenWydPustoTyt">Program jest pusty</div>'
      + '<div class="cenWydPustoOpis">Dodaj pierwszą sesję, np. „Piątek — sesja poranna”, '
      + 'a potem punkty programu z godziną, mówcą i wersetami.</div>'
      + '<button type="button" class="cenWydBtn primary" data-wyd-akcja="dodaj-sesje">+ Dodaj sesję</button></div>';
  }
  tresc += '<div class="cenWydUklad"><div class="cenWydProgramKol">'
    + '<div class="cenWydProgramNag"><span class="cenWydProgramTyt">Program</span>'
    + (punkty.length ? '<span class="cenWydProgramPostep">ukończone '
        + ukonczone + '/' + punkty.length + '</span>' : '')
    + '</div>'
    + w.sesje.map((sesja, sIdx) => {
    const sWlasciwe = sesja.punkty.filter(p => !_wydCzyInfo(p) && !_wydCzySympozjum(p));
    const sUkonczone = sWlasciwe.filter(p => p.stan === "ukonczony").length;
    let html = '<section class="cenWydSesja" data-wyd-sesja-sekcja="' + sesja.id + '">'
      + '<div class="cenWydSesjaNaglowek">'
      + '<div class="cenWydSesjaTyt">' + esc(sesja.tytul)
      + (sWlasciwe.length
        ? ' <span class="cenWydSesjaPostep">' + sUkonczone + '/' + sWlasciwe.length + '</span>' : '')
      + '</div>'
      + '<button type="button" class="cenWydUchwyt cenWydSesjaUchwyt" data-wyd-sesja-uchwyt="' + sesja.id + '"'
      + ' title="Przestaw sesję strzałkami na klawiaturze"'
      + ' aria-label="Przestaw sesję: użyj strzałek na klawiaturze">⠿</button>'
      + _wydMenuHtml("Akcje sesji",
          '<button type="button" class="cenWydBtn" data-wyd-akcja="dodaj-punkt" data-wyd-sesja="' + sesja.id + '">+ Dodaj punkt</button>'
          + '<button type="button" class="cenWydBtn" data-wyd-akcja="dodaj-sympozjum" data-wyd-sesja="' + sesja.id + '">+ Dodaj sympozjum</button>'
          + '<button type="button" class="cenWydBtn" data-wyd-akcja="dodaj-info" data-wyd-sesja="' + sesja.id + '">+ Dodaj pieśń</button>' 
          + '<button type="button" class="cenWydBtn" data-wyd-akcja="edytuj-sesje" data-wyd-sesja="' + sesja.id + '">Edytuj sesję</button>'
          + '<button type="button" class="cenWydBtn danger" data-wyd-akcja="usun-sesje" data-wyd-sesja="' + sesja.id + '">Usuń sesję</button>')
      + '</div>';
    if(_wydSesjaFormularz && _wydSesjaFormularz.sesjaId === sesja.id)
      html += _wydSesjaFormularzHtml(sesja);
    if(_wydPunktFormularz && _wydPunktFormularz.sesjaId === sesja.id && !_wydPunktFormularz.punktId)
      html += _wydPunktFormularzHtml(null);
    html += '<div class="cenWydPunkty" data-wyd-punkty="' + sesja.id + '">'
      + sesja.punkty.map((p, i) => {
          let h = _wydPunktHtml(w, sesja, p, i, sesja.punkty.length);
          if(_wydPunktFormularz && _wydPunktFormularz.punktId === p.id)
            h += _wydPunktFormularzHtml(p);
          return h;
        }).join("")
      + '</div>';
    if(!sesja.punkty.length)
      html += '<div class="cenWydSesjaPusta">Brak punktów w tej sesji. Dodaj pierwszy punkt programu.</div>';
    return html + '</section>';
  }).join("");
  tresc += _wydPytaniaSekcjaHtml(w) + '</div>'
    + '<aside class="cenWydOkno' + (_wydPytaniaWybrane(w) ? ' pytania-wybrane' : '')
    + '" id="wydOknoPunktu" aria-label="Okno punktu programu">'
    + _wydOknoHtml(w) + '</aside></div>';
  return tresc;
}

/* v891 wariant B: wąski program po lewej, duże okno punktu po prawej
   (tablet w poziomie). Kliknięcie tytułu punktu przełącza okno obok;
   edytor to istniejąca karta notatki (noteCard + toggleEdit), więc
   pasek narzędzi, bloki, wersety, multimedia i szkice działają jak
   w pełnym ekranie. Zapis automatyczny przy pisaniu i przy przełączeniu. */
function _wydSzeroki(){ return typeof window !== "undefined" && window.innerWidth >= 1024; }
function _wydWybranyPunkt(w){
  if(!_wydWybrany || _wydWybrany.wydId !== w.id) return null;
  for(const s of w.sesje){ const p = s.punkty.find(x => x.id === _wydWybrany.punktId);
    if(p && !_wydCzyInfo(p) && !_wydCzySympozjum(p)) return { sesja: s, punkt: p }; }
  return null;
}

/* v921: sekcja „Pytania powtórkowe” na koncu programu (po ostatniej
   piesni), jak makieta wybrana przez uzytkownika. Po wybraniu prawe
   okno pokazuje pytania z chipami wersetow i aktywnym polem
   odpowiedzi pod kazdym; odpowiedzi zapisuja sie automatycznie. */
function _wydPytaniaWybrane(w){
  return !!(_wydWybrany && _wydWybrany.wydId === w.id && _wydWybrany.pytania);
}
function _wydPytaniaPostep(w){
  const lista = w.pytaniaPowtorkowe || [];
  const odp = lista.filter(q => String(q.odpowiedz || "").trim()).length;
  return { ile: lista.length, odp: odp,
    tekst: lista.length
      ? lista.length + " " + centrOdmiana(lista.length, "pytanie", "pytania", "pytań")
        + " · odpowiedzi " + odp + "/" + lista.length
      : "brak pytań — dodaj z programu" };
}
function _wydPytaniaSekcjaHtml(w){
  const postep = _wydPytaniaPostep(w);
  const wybrana = _wydPytaniaWybrane(w);
  return '<button type="button" class="cenWydPytaniaSekcja'
    + (wybrana ? " wybrana" : "") + '" data-wyd-akcja="wybierz-pytania"'
    + ' data-wyd-id="' + w.id + '" aria-pressed="' + wybrana + '">'
    + '<span class="cenWydPytaniaIko" aria-hidden="true">?</span>'
    + '<span class="cenWydPytaniaSekcjaTresc">'
    + '<span class="cenWydPytaniaSekcjaTyt">Pytania powtórkowe</span>'
    + '<span class="cenWydPytaniaPostep">' + esc(postep.tekst) + '</span></span>'
    + '<span class="cenWydPytaniaStrzalka" aria-hidden="true">›</span></button>';
}
function _wydPytaniaOknoHtml(w){
  const lista = w.pytaniaPowtorkowe || [];
  let html = '<div class="cenWydPytaniaOkno">'
    + '<div class="cenWydPytaniaMeta">Na końcu programu · pytania i odpowiedzi zapisują się automatycznie</div>'
    + '<div class="cenWydPytaniaPasek" aria-hidden="true"></div>'
    + '<div class="cenWydPytaniaNaglowek">Znajdź odpowiedzi<br>na poniższe pytania:</div>';
  if(!lista.length){
    html += '<div class="cenWydPytaniaPusto">Ten program nie ma jeszcze pytań powtórkowych. '
      + 'Wklej je z programu (każde pytanie w osobnej linii, werset w nawiasie), '
      + 'a pojawią się tutaj z polem odpowiedzi pod każdym.</div>'
      + '<textarea id="wydInpPytaniaWklej" rows="5" '
      + 'placeholder="1. Pierwsze pytanie? (Psalm 37:4)"></textarea>'
      + '<div class="cenWydFormAkcje">'
      + '<button type="button" class="cenWydBtn primary" data-wyd-akcja="dodaj-pytania" '
      + 'data-wyd-id="' + w.id + '">Dodaj pytania</button></div>';
  } else {
    html += lista.map((q, i) =>
      '<div class="cenWydPytanie">'
      + '<div class="cenWydPytanieTresc"><span class="cenWydPytanieNr">' + (i + 1) + '.</span>'
      + '<span class="cenWydPytanieTekst">' + esc(q.tresc) + '</span>'
      + (q.wersety ? _wydWersetyChipy(q.wersety, true) : '')
      + '</div>'
      + '<textarea class="cenWydOdpowiedz" data-wyd-odpowiedz="' + esc(q.id) + '"'
      + ' rows="2" placeholder="Wpisz odpowiedź…" aria-label="Odpowiedź na pytanie '
      + (i + 1) + '">' + esc(q.odpowiedz || "") + '</textarea></div>'
    ).join("");
  }
  return html + '</div>'
    + '<div class="cenWydOknoStopka" id="wydOknoZapis">zapisano automatycznie</div>';
}
function _wydOdpowiedzZapisz(el){
  if(!el || !el.dataset || !_wydWybrany) return;
  const lista = _centrPobierzWydarzenia();
  const w = lista.find(x => x.id === _wydWybrany.wydId);
  const q = w && (w.pytaniaPowtorkowe || [])
    .find(x => x.id === el.dataset.wydOdpowiedz);
  if(!q || q.odpowiedz === el.value) return;
  q.odpowiedz = el.value;
  w.modified = Date.now();
  _centrZapiszWydarzenia(lista);
  const postep = document.querySelector(".cenWydPytaniaPostep");
  if(postep) postep.textContent = _wydPytaniaPostep(w).tekst;
  const zapis = document.getElementById("wydOknoZapis");
  if(zapis) zapis.textContent = "zapisano automatycznie";
}
function _wydOknoHtml(w){
  if(_wydPytaniaWybrane(w)) return _wydPytaniaOknoHtml(w);
  const sel = _wydWybranyPunkt(w);
  if(!sel) return '<div class="cenWydOknoPusto"><div class="cenWydPustoIko">📝</div>'
    + '<div class="cenWydPustoTyt">Wybierz punkt programu</div>'
    + '<div class="cenWydPustoOpis">Kliknij tytuł punktu po lewej, a jego notatka '
    + 'otworzy się tutaj, obok programu.</div></div>';
  const { sesja, punkt } = sel;
  /* v916: okno punktu NIE dokleja najblizszej piesni do kazdego punktu
     (użytkownik: „po co piesni przy kazdym punkcie skoro sa one co jakis
     czas jako osobny punkt”). Piesn istnieje wylacznie jako chip miedzy
     punktami na liscie programu, tam gdzie wystepuje w programie. */
  const chipy = _wydWersetyChipy(punkt.wersety, true);
  return '<div class="cenWydOknoNaglowek">'
    + '<div class="cenWydOknoMeta">'
    + (punkt.godzina ? esc(punkt.godzina) + ' · ' : '') + esc(sesja.tytul) + '</div>'
    + (_wydCzyCzesc(punkt) && punkt.sympozjumTytul
        ? '<div class="cenWydOknoSympozjum">' + esc(punkt.sympozjumTytul) + '</div>' : '')
    + '<div class="cenWydOknoTyt">' + esc(punkt.tytul) + '</div>'
    + '<div class="cenWydOknoPola">'
    + '<label class="cenWydOknoPole"><span>Mówca</span>'
    + '<input type="text" id="wydOknoMowca" data-wyd-okno-pole="mowca" value="'
    + esc(punkt.mowca || "") + '" placeholder="Wpisz mówcę" autocomplete="off"></label>'
    + '<label class="cenWydOknoPole"><span>Wersety</span>'
    + '<input type="text" id="wydOknoWersety" data-wyd-okno-pole="wersety" value="'
    + esc(punkt.wersety || "") + '" placeholder="np. Psalm 37:4" autocomplete="off"></label>'
    + '</div>'
    + '<div class="cenWydOknoChipy" id="wydOknoChipy"' + (chipy ? '' : ' hidden') + '>'
    + chipy + '</div>'
    + '</div><div class="cenWydOknoEdytor" id="wydOknoEdytor"></div>'
    + '<div class="cenWydOknoStopka" id="wydOknoZapis">zapisano automatycznie</div>';
}
/* Mowca i wersety wpisywane u gory okna punktu: zapis automatyczny przy
   kazdym znaku, bez przerysowania (fokus zostaje w polu); wiersz punktu
   na liscie i chipy wersetow odswiezaja sie w miejscu. */
function _wydOknoPoleZapisz(el){
  if(!el || !el.dataset || !_wydWybrany) return;
  const pole = el.dataset.wydOknoPole;
  if(pole !== "mowca" && pole !== "wersety") return;
  const lista = _centrPobierzWydarzenia();
  const w = lista.find(x => x.id === _wydWybrany.wydId);
  const sel = w ? _wydWybranyPunkt(w) : null;
  if(!sel) return;
  const punkt = sel.punkt;
  if(punkt[pole] === el.value) return;
  punkt[pole] = el.value;
  w.modified = Date.now();
  _centrZapiszWydarzenia(lista);
  const wiersz = document.querySelector(".cenWydPunkt.wybrany .cenWydPunktTresc");
  if(wiersz){
    let meta = wiersz.querySelector(".cenWydPunktMeta");
    const html = (punkt.mowca ? '<span class="cenWydMowca">' + esc(punkt.mowca)
        + '</span>' : '')
      + (punkt.mowca && punkt.wersety ? '<span class="cenWydSep">·</span>' : '')
      + _wydWersetyChipy(punkt.wersety);
    if(html){
      if(!meta){
        meta = document.createElement("div");
        meta.className = "cenWydPunktMeta";
        wiersz.appendChild(meta);
      }
      meta.innerHTML = html;
    } else if(meta) meta.remove();
  }
  const chipyEl = document.getElementById("wydOknoChipy");
  if(chipyEl){
    const html = _wydWersetyChipy(punkt.wersety, true); /* v916: bez piesni w oknie punktu */
    chipyEl.innerHTML = html;
    chipyEl.hidden = !html;
  }
  const zapis = document.getElementById("wydOknoZapis");
  if(zapis) zapis.textContent = "zapisano automatycznie";
}
function _wydZapiszOkno(){
  const pane = document.getElementById("wydOknoPunktu");
  const card = pane && pane.querySelector(".ncard.editing");
  const n = _wydOknoNota;
  if(!card || !n) return;
  const titleEl = card.querySelector(".ntitle"), contEl = card.querySelector(".ncontent");
  if(!contEl) return;
  if(typeof przPrzenumeruj === "function") przPrzenumeruj(contEl);
  let clean = sanitize(contEl.innerHTML), plain = htmlToPlain(clean);
  if(plain.trim() === "Brak dodatkowej treści"){ clean = ""; plain = ""; }
  const tytul = titleEl ? titleEl.textContent.trim() : n.t;
  if(clean === n.h && plain === n.c && tytul === n.t) return;
  n.t = tytul; n.h = clean; n.c = plain;
  if(typeof markDirty === "function") markDirty(n); else if(typeof saveNote === "function") saveNote(n);
  if(typeof szkicUsun === "function") szkicUsun(n.g);
  if(typeof ustawStanZapisu === "function") ustawStanZapisu(contEl, "saved");
  const stopka = document.getElementById("wydOknoZapis");
  if(stopka) stopka.textContent = "zapisano automatycznie";
}
function _wydMontujOkno(){
  const pane = document.getElementById("wydOknoPunktu");
  if(!pane || !_wydSzeroki()) return;
  const w = _wydZnajdz(_centrWybraneWydarzenieId);
  if(w && _wydPytaniaWybrane(w)) return;
  const sel = w && _wydWybranyPunkt(w);
  const host = document.getElementById("wydOknoEdytor");
  if(!sel || !host) return;
  const nota = _wydNotatkaPunktu(w, sel.sesja, sel.punkt, false);
  if(!nota || typeof noteCard !== "function") return;
  _wydOknoNota = nota;
  host.innerHTML = "";
  const card = noteCard(nota);
  card.classList.add("cenWydOknoKarta");
  host.appendChild(card);
  /* Szkic awaryjny o tej samej treści co zapisana notatka (autosave okna)
     nie ma pytać o odzyskanie przy każdym otwarciu punktu. */
  const wlacz = () => { if(typeof toggleEdit === "function" && !card.classList.contains("editing"))
    toggleEdit(card, nota); };
  if(typeof szkicUsun === "function" && typeof sanitize === "function"){
    Promise.resolve(szkicUsun(nota.g)).then(wlacz, wlacz);
  } else wlacz();
  card.addEventListener("input", () => {
    clearTimeout(_wydOknoTimer);
    _wydOknoTimer = setTimeout(_wydZapiszOkno, 700);
  });
}
function _wydNotatkaPunktu(w, sesja, punkt, otworz){
  let nota = punkt.notatkaGuid && typeof notes !== "undefined"
    ? notes.find(n => n.g === punkt.notatkaGuid && !n.del) : null;
  if(!nota && typeof notes !== "undefined"){
    nota = notes.find(n => !n.del && n.wyd
      && n.wyd.wydarzenieId === w.id && n.wyd.punktId === punkt.id) || null;
  }
  if(nota){
    if(punkt.notatkaGuid !== nota.g)
      _wydMutuj(w.id, ev => {
        const s = ev.sesje.find(x => x.id === sesja.id);
        const p = s && s.punkty.find(x => x.id === punkt.id);
        if(p) p.notatkaGuid = nota.g;
      });
    if(otworz !== false && typeof selectNote === "function") selectNote(nota.g);
    return nota;
  }
  if(typeof createNote !== "function") return null;
  const tag = typeof createTag === "function" ? createTag(w.nazwa) : null;
  let h = '<p><br></p>'
    + '<div class="callout callout-gem"><b>Klejnot duchowy</b><br><br></div>'
    + '<div class="callout callout-conclusion"><b>Wniosek</b><br><br></div>';
  nota = createNote({
    t: punkt.tytul,
    h: h,
    tg: tag ? [tag.id] : [],
    wyd: { wydarzenieId: w.id, punktId: punkt.id }
  });
  if(typeof saveNote === "function") saveNote(nota);
  _wydMutuj(w.id, ev => {
    const s = ev.sesje.find(x => x.id === sesja.id);
    const p = s && s.punkty.find(x => x.id === punkt.id);
    if(p) p.notatkaGuid = nota.g;
  });
  toast("Utworzono notatkę punktu „" + punkt.tytul + "”", "ok");
  if(otworz !== false && typeof selectNote === "function") selectNote(nota.g);
  return nota;
}
async function _wydUsunWydarzenie(id){
  const w = _wydZnajdz(id);
  if(!w) return;
  const guidy = _wydPunkty(w).map(x => x.punkt.notatkaGuid).filter(Boolean);
  const notatki = typeof notes !== "undefined"
    ? notes.filter(n => !n.del && (guidy.includes(n.g)
        || (n.wyd && n.wyd.wydarzenieId === w.id))) : [];
  const zgoda = typeof askConfirm === "function"
    ? await askConfirm("Usunąć wydarzenie?",
        "Program „<b>" + esc(w.nazwa) + "</b>” zostanie usunięty. Notatki punktów ("
        + notatki.length + ") <b>nie zostaną usunięte</b>, chyba że wybierzesz to w następnym kroku.",
        { okLabel: "Usuń wydarzenie", danger: true })
    : confirm("Usunąć wydarzenie „" + w.nazwa + "”? Notatki punktów zostaną.");
  if(!zgoda) return;
  let usunNotatki = false;
  if(notatki.length && typeof askConfirm === "function"){
    usunNotatki = await askConfirm("Usunąć też notatki punktów?",
      "Wydarzenie ma <b>" + notatki.length + "</b> "
      + centrOdmiana(notatki.length, "notatkę", "notatki", "notatek")
      + " punktów. Możesz je usunąć razem z wydarzeniem albo zostawić w notatkach "
      + "z etykietą „" + esc(w.nazwa) + "”.",
      { okLabel: "Usuń notatki", cancelLabel: "Zostaw notatki", danger: true });
  }
  if(usunNotatki){
    notatki.forEach(n => {
      n.del = true;
      n.delAt = new Date().toISOString();
      if(typeof saveNote === "function") saveNote(n);
    });
    if(typeof renderAll === "function") renderAll();
  }
  _centrZapiszWydarzenia(_centrPobierzWydarzenia().filter(x => x.id !== w.id));
  _centrDodajDoUsunietychWydarzen(w.id);
  _wydFormularz = null; _wydSesjaFormularz = null; _wydPunktFormularz = null;
  centrWidok = "wydarzenia";
  lsSet(CENTR_WIDOK_KLUCZ, centrWidok);
  toast("Usunięto wydarzenie „" + w.nazwa + "”"
    + (usunNotatki ? " wraz z notatkami punktów" : " — notatki punktów zostały"), "ok");
  if(typeof rysujCentrum === "function") rysujCentrum();
}
function _wydPrzesunSesje(wydId, sesjaId, kierunek){
  if(!kierunek) return;
  _wydMutuj(wydId, w => {
    const i = w.sesje.findIndex(x => x.id === sesjaId);
    const j = i + kierunek;
    if(i < 0 || j < 0 || j >= w.sesje.length) return;
    const tmp = w.sesje[i]; w.sesje[i] = w.sesje[j]; w.sesje[j] = tmp;
  });
}
function _wydPrzesunPunkt(sesjaId, punktId, kierunek){
  const w = _wydZnajdz(_centrWybraneWydarzenieId);
  if(!w) return;
  _wydMutuj(w.id, ev => {
    const s = ev.sesje.find(x => x.id === sesjaId);
    if(!s) return;
    const i = s.punkty.findIndex(p => p.id === punktId);
    const j = i + kierunek;
    if(i < 0 || j < 0 || j >= s.punkty.length) return;
    const tmp = s.punkty[i]; s.punkty[i] = s.punkty[j]; s.punkty[j] = tmp;
  });
}
if(typeof document !== "undefined" && !window._wydarzeniaInit){
  window._wydarzeniaInit = true;
  document.addEventListener("input", ev => {
    const pole = ev.target && ev.target.closest
      ? ev.target.closest("[data-wyd-okno-pole]") : null;
    if(pole) _wydOknoPoleZapisz(pole);
    const odp = ev.target && ev.target.closest
      ? ev.target.closest("[data-wyd-odpowiedz]") : null;
    if(odp) _wydOdpowiedzZapisz(odp);
  });
  document.addEventListener("click", async ev => {
    const piesnBtn = ev.target && ev.target.closest ? ev.target.closest("[data-wyd-piesn]") : null;
    if(piesnBtn){
      const url = _wydPiesnUrl(piesnBtn.dataset.wydPiesn);
      if(url){
        toast("Otwieranie pieśni " + piesnBtn.dataset.wydPiesn + " w aplikacji JW Library…");
        if(typeof openUrlJWL === "function") openUrlJWL(url);
        else window.open(url, "_blank");
      }
      return;
    }
    const btn = ev.target && ev.target.closest ? ev.target.closest("[data-wyd-akcja]") : null;
    if(!btn || btn.disabled) return;
    const akcja = btn.dataset.wydAkcja;
    if(akcja !== "wybierz-punkt") _wydZapiszOkno();
    const wydId = btn.dataset.wydId || _centrWybraneWydarzenieId;
    const sesjaId = btn.dataset.wydSesja;
    const punktId = btn.dataset.wydPunkt;
    const val = id => { const el = document.getElementById(id); return el ? el.value.trim() : ""; };
    if(akcja === "import-pdf"){
      const inp = document.getElementById("wydPdfPlik");
      if(inp) inp.click();
      return;
    }
    if(akcja === "import-zamknij"){ _wydImportStan = null; rysujCentrum(); return; }
    if(akcja === "nowe"){ _wydFormularz = {}; rysujCentrum(); return; }
    if(akcja === "edytuj"){ _wydFormularz = { id: wydId }; rysujCentrum(); return; }
    if(akcja === "anuluj-formularz"){ _wydFormularz = null; rysujCentrum(); return; }
    if(akcja === "zapisz-formularz"){
      const nazwa = val("wydInpNazwa");
      if(!nazwa){ toast("Wpisz nazwę wydarzenia", "err"); return; }
      const dane = {
        nazwa: nazwa,
        rodzaj: val("wydInpRodzaj") || "inne",
        dataOd: val("wydInpDataOd"),
        dataDo: val("wydInpDataDo"),
        miejsce: val("wydInpMiejsce"),
        uwagi: val("wydInpUwagi")
      };
      if(_wydFormularz && _wydFormularz.id){
        _wydMutuj(_wydFormularz.id, w => { Object.assign(w, dane); });
        toast("Zapisano wydarzenie „" + nazwa + "”", "ok");
      } else {
        const lista = _centrPobierzWydarzenia();
        const nowe = _centrNormWydarzenie(Object.assign(dane, {
          id: _centrNowyIdWydarzenia("wyd_"), sesje: [],
          created: Date.now(), modified: Date.now()
        }));
        lista.push(nowe);
        _centrZapiszWydarzenia(lista);
        _centrUstawWybraneWydarzenie(nowe.id);
        centrWidok = "wydarzenie";
        lsSet(CENTR_WIDOK_KLUCZ, centrWidok);
        toast("Utworzono wydarzenie „" + nazwa + "” — dodaj sesje i punkty programu", "ok");
        rysujCentrum();
      }
      _wydFormularz = null;
      rysujCentrum();
      return;
    }
    if(akcja === "usun"){ await _wydUsunWydarzenie(wydId); return; }
    if(akcja === "dodaj-sesje"){ _wydSesjaFormularz = {}; rysujCentrum(); return; }
    if(akcja === "edytuj-sesje"){ _wydSesjaFormularz = { sesjaId: sesjaId }; rysujCentrum(); return; }
    if(akcja === "anuluj-sesje"){ _wydSesjaFormularz = null; rysujCentrum(); return; }
    if(akcja === "zapisz-sesje"){
      const tytul = val("wydInpSesjaTytul");
      if(!tytul){ toast("Wpisz tytuł sesji", "err"); return; }
      _wydMutuj(wydId, w => {
        if(_wydSesjaFormularz && _wydSesjaFormularz.sesjaId){
          const s = w.sesje.find(x => x.id === _wydSesjaFormularz.sesjaId);
          if(s) s.tytul = tytul;
        } else {
          w.sesje.push({ id: _centrNowyIdWydarzenia("ses_"), tytul: tytul, punkty: [] });
        }
      });
      _wydSesjaFormularz = null;
      rysujCentrum();
      return;
    }
    if(akcja === "usun-sesje"){
      const w = _wydZnajdz(wydId);
      const s = w && w.sesje.find(x => x.id === sesjaId);
      if(!s) return;
      const zgoda = typeof askConfirm === "function"
        ? await askConfirm("Usunąć sesję?",
            "Sesja „<b>" + esc(s.tytul) + "</b>” i jej punkty (" + s.punkty.length
            + ") znikną z programu. Notatki punktów <b>zostaną</b> w notatkach.",
            { okLabel: "Usuń sesję", danger: true })
        : confirm("Usunąć sesję „" + s.tytul + "”? Notatki punktów zostaną.");
      if(!zgoda) return;
      _wydMutuj(wydId, ev2 => { ev2.sesje = ev2.sesje.filter(x => x.id !== sesjaId); });
      return;
    }
    if(akcja === "sesja-przesun"){
      _wydPrzesunSesje(wydId, sesjaId, +btn.dataset.kier || 0);
      return;
    }
    if(akcja === "dodaj-punkt"){ _wydPunktFormularz = { sesjaId: sesjaId }; rysujCentrum(); return; }
    if(akcja === "dodaj-sympozjum"){ _wydPunktFormularz = { sesjaId: sesjaId, sympozjum: true }; rysujCentrum(); return; }
    if(akcja === "dodaj-czesc"){
      const w0 = _wydZnajdz(wydId);
      const s0 = w0 && w0.sesje.find(x => x.id === sesjaId);
      const h0 = s0 && s0.punkty.find(x => x.id === punktId);
      _wydPunktFormularz = { sesjaId: sesjaId, czescSympozjum: true,
        sympozjumTytul: h0 ? h0.tytul : "", poPunkcie: punktId };
      rysujCentrum(); return; }
    if(akcja === "dodaj-info"){ _wydPunktFormularz = { sesjaId: sesjaId, info: true }; rysujCentrum(); return; }
    if(akcja === "edytuj-punkt"){ _wydPunktFormularz = { sesjaId: sesjaId, punktId: punktId }; rysujCentrum(); return; }
    if(akcja === "anuluj-punkt"){ _wydPunktFormularz = null; rysujCentrum(); return; }
    if(akcja === "zapisz-punkt"){
      const czyInfo = !!(_wydPunktFormularz && _wydPunktFormularz.info);
      const tytul = czyInfo ? "" : val("wydInpPunktTytul");
      if(!czyInfo && !tytul){ toast("Wpisz tytuł", "err"); return; }
      if(czyInfo && !/\d{1,3}/.test(val("wydInpPunktPiesn"))){
        toast("Wpisz numer pieśni — sama muzyka bez numeru nie jest dodawana", "err"); return; }
      const dane = {
        godzina: val("wydInpPunktGodzina"),
        tytul: tytul,
        mowca: czyInfo ? "" : val("wydInpPunktMowca"),
        wersety: czyInfo ? "" : val("wydInpPunktWersety"),
        pytania: czyInfo ? "" : val("wydInpPunktPytania")
      };
      /* Pieśń nie jest polem punktu: istnieje wyłącznie jako chip
         pomiędzy punktami. Stary punkt z polem piesn zachowuje dane,
         a normalizacja w rdzeniu wydziela z niego chip. */
      if(czyInfo){ dane.piesn = val("wydInpPunktPiesn"); dane.info = true; }
      _wydMutuj(wydId, w => {
        const s = w.sesje.find(x => x.id === (_wydPunktFormularz && _wydPunktFormularz.sesjaId));
        if(!s) return;
        if(_wydPunktFormularz.punktId){
          const p = s.punkty.find(x => x.id === _wydPunktFormularz.punktId);
          if(p){
            const staryTytul = p.tytul;
            Object.assign(p, dane);
            /* Zmiana tytulu sympozjum aktualizuje jego czesci. */
            if(_wydCzySympozjum(p) && staryTytul !== p.tytul)
              s.punkty.forEach(x => { if(_wydCzyCzesc(x)
                && x.sympozjumTytul === staryTytul) x.sympozjumTytul = p.tytul; });
          }
        } else {
          const nowy = Object.assign(dane, {
            id: _centrNowyIdWydarzenia("pkt_"), stan: "", notatkaGuid: "",
            info: czyInfo,
            sympozjum: !!(_wydPunktFormularz && _wydPunktFormularz.sympozjum),
            czescSympozjum: !!(_wydPunktFormularz && _wydPunktFormularz.czescSympozjum),
            sympozjumTytul: (_wydPunktFormularz && _wydPunktFormularz.sympozjumTytul) || ""
          });
          if(nowy.czescSympozjum && _wydPunktFormularz.poPunkcie){
            /* Czesc wstaw za naglowek i dotychczasowe czesci grupy. */
            let i = s.punkty.findIndex(x => x.id === _wydPunktFormularz.poPunkcie);
            if(i >= 0){
              i++;
              while(i < s.punkty.length && _wydCzyCzesc(s.punkty[i])
                && s.punkty[i].sympozjumTytul === nowy.sympozjumTytul) i++;
              s.punkty.splice(i, 0, nowy);
            } else s.punkty.push(nowy);
          } else s.punkty.push(nowy);
        }
      });
      _wydPunktFormularz = null;
      rysujCentrum();
      return;
    }
    if(akcja === "usun-punkt"){
      const w = _wydZnajdz(wydId);
      const s = w && w.sesje.find(x => x.id === sesjaId);
      const p = s && s.punkty.find(x => x.id === punktId);
      if(!p) return;
      const zgoda = typeof askConfirm === "function"
        ? await askConfirm(_wydCzyInfo(p) ? "Usunąć pieśń?"
              : _wydCzySympozjum(p) ? "Usunąć nagłówek sympozjum?"
              : _wydCzyCzesc(p) ? "Usunąć część sympozjum?" : "Usunąć punkt?",
            _wydCzyInfo(p) ? "Link do pieśni zniknie z programu."
            : _wydCzySympozjum(p)
              ? "Nagłówek „<b>" + esc(p.tytul) + "</b>” zniknie, a jego części "
                + "zostaną w programie jako osobne punkty z notatkami."
              : (_wydCzyCzesc(p) ? "Część „<b>" : "Punkt „<b>") + esc(p.tytul)
                + "</b>” zniknie z programu. "
                + (p.notatkaGuid ? "Jego notatka <b>zostanie</b> w notatkach." : ""),
            { okLabel: _wydCzyInfo(p) ? "Usuń pieśń"
                : _wydCzySympozjum(p) ? "Usuń nagłówek"
                : _wydCzyCzesc(p) ? "Usuń część" : "Usuń punkt", danger: true })
        : confirm("Usunąć ten wpis z programu?");
      if(!zgoda) return;
      _wydMutuj(wydId, ev2 => {
        const s2 = ev2.sesje.find(x => x.id === sesjaId);
        if(!s2) return;
        if(_wydCzySympozjum(p)) s2.punkty.forEach(x => {
          if(_wydCzyCzesc(x) && x.sympozjumTytul === p.tytul){
            x.czescSympozjum = false; x.sympozjumTytul = ""; } });
        s2.punkty = s2.punkty.filter(x => x.id !== punktId);
      });
      return;
    }
    if(akcja === "punkt-teraz" || akcja === "punkt-ukonczony"){
      const nowyStan = akcja === "punkt-teraz" ? "teraz" : "ukonczony";
      _wydMutuj(wydId, w => {
        w.sesje.forEach(s => s.punkty.forEach(p => {
          if(_wydCzyInfo(p) || _wydCzySympozjum(p)){ p.stan = ""; return; }
          if(s.id === sesjaId && p.id === punktId)
            p.stan = (p.stan === nowyStan) ? "" : nowyStan;
          else if(nowyStan === "teraz" && p.stan === "teraz") p.stan = "";
        }));
      });
      return;
    }
    if(akcja === "punkt-notatka" || akcja === "wybierz-punkt"){
      const w = _wydZnajdz(wydId);
      const s = w && w.sesje.find(x => x.id === sesjaId);
      const p = s && s.punkty.find(x => x.id === punktId);
      if(!w || !s || !p || _wydCzyInfo(p) || _wydCzySympozjum(p)) return;
      _wydZapiszOkno();
      _wydWybrany = { wydId: w.id, sesjaId: s.id, punktId: p.id };
      if(_wydSzeroki()){ rysujCentrum(); }
      else _wydNotatkaPunktu(w, s, p);
      return;
    }
    if(akcja === "wybierz-pytania"){
      const w = _wydZnajdz(wydId);
      if(!w) return;
      _wydZapiszOkno();
      _wydWybrany = { wydId: w.id, pytania: true };
      rysujCentrum();
      return;
    }
    if(akcja === "dodaj-pytania"){
      const tekst = val("wydInpPytaniaWklej");
      if(!tekst.trim()){ toast("Wklej pytania z programu", "err"); return; }
      _wydMutuj(wydId, w => { w.pytania = tekst; });
      toast("Dodano pytania powtórkowe", "ok");
      return;
    }
  });
  document.addEventListener("change", ev => {
    const inp = ev.target;
    if(!inp || inp.id !== "wydPdfPlik") return;
    const file = inp.files && inp.files[0];
    inp.value = "";
    if(file) _wydImportujPdf(file);
  });
  /* Przeciąganie punktu za uchwyt ⠿ w obrębie sesji (Pointer Events:
     dotyk i mysz; uchwyt ma touch-action:none, więc nie przewija strony). */
  let _wydPrzeciaganie = null;
  document.addEventListener("pointerdown", ev => {
    const uchwyt = ev.target && ev.target.closest ? ev.target.closest("[data-wyd-uchwyt]") : null;
    if(!uchwyt) return;
    if(ev.pointerType === "mouse" && ev.button !== 0) return;
    const karta = uchwyt.closest("[data-wyd-wiersz]");
    const lista = karta && karta.parentElement;
    if(!karta || !lista) return;
    ev.preventDefault();
    _wydPrzeciaganie = {
      karta: karta, lista: lista, pointerId: ev.pointerId,
      sesjaId: uchwyt.dataset.wydSesja,
      startX: ev.clientX, startY: ev.clientY, ruszyl: false
    };
    karta.classList.add("cenWydPrzeciagany");
    try { uchwyt.setPointerCapture(ev.pointerId); } catch(e){}
  }, { passive: false });
  document.addEventListener("pointermove", ev => {
    const st = _wydPrzeciaganie;
    if(!st || ev.pointerId !== st.pointerId) return;
    ev.preventDefault();
    const dx = ev.clientX - st.startX, dy = ev.clientY - st.startY;
    if(Math.hypot(dx, dy) > 4) st.ruszyl = true;
    st.karta.style.transform = "translate(" + dx + "px," + dy + "px)";
    const pod = document.elementsFromPoint(ev.clientX, ev.clientY);
    let cel = null;
    for(let i = 0; i < pod.length; i++){
        const k = pod[i].closest ? pod[i].closest("[data-wyd-wiersz]") : null;
      if(k && k !== st.karta && k.parentElement === st.lista){ cel = k; break; }
    }
    if(cel){
      const r = cel.getBoundingClientRect();
      const po = ev.clientY > r.top + r.height / 2;
      const przed = st.karta.getBoundingClientRect();
      if(po) st.lista.insertBefore(st.karta, cel.nextSibling);
      else st.lista.insertBefore(st.karta, cel);
      const poRect = st.karta.getBoundingClientRect();
      st.startX += poRect.left - przed.left;
      st.startY += poRect.top - przed.top;
      st.karta.style.transform = "translate(" + (ev.clientX - st.startX) + "px,"
        + (ev.clientY - st.startY) + "px)";
    }
  }, { passive: false });
  const koniecWydPrzeciagania = ev => {
    const st = _wydPrzeciaganie;
    if(!st || (ev && ev.pointerId !== undefined && ev.pointerId !== st.pointerId)) return;
    _wydPrzeciaganie = null;
    st.karta.classList.remove("cenWydPrzeciagany");
    st.karta.style.transform = "";
    if(st.ruszyl){
      const ids = Array.prototype.map.call(
        st.lista.querySelectorAll("[data-wyd-wiersz]"),
        el => el.dataset.wydWiersz);
      const w = _wydZnajdz(_centrWybraneWydarzenieId);
      if(w) _wydMutuj(w.id, ev2 => {
        const s = ev2.sesje.find(x => x.id === st.sesjaId);
        if(!s) return;
        const byId = {};
        s.punkty.forEach(p => { byId[p.id] = p; });
        if(ids.length === s.punkty.length && ids.every(id => byId[id]))
          s.punkty = ids.map(id => byId[id]);
      });
    }
  };
  document.addEventListener("pointerup", koniecWydPrzeciagania);
  document.addEventListener("pointercancel", koniecWydPrzeciagania);
  document.addEventListener("keydown", ev => {
    let kier = 0;
    if(ev.key === "ArrowUp" || ev.key === "ArrowLeft") kier = -1;
    else if(ev.key === "ArrowDown" || ev.key === "ArrowRight") kier = 1;
    if(!kier) return;
    const uchwyt = ev.target && ev.target.closest ? ev.target.closest("[data-wyd-uchwyt]") : null;
    if(uchwyt){
      ev.preventDefault();
      _wydPrzesunPunkt(uchwyt.dataset.wydSesja, uchwyt.dataset.wydUchwyt, kier);
      return;
    }
    const uchwytSesji = ev.target && ev.target.closest
      ? ev.target.closest("[data-wyd-sesja-uchwyt]") : null;
    if(uchwytSesji){
      ev.preventDefault();
      _wydPrzesunSesje(_centrWybraneWydarzenieId,
        uchwytSesji.dataset.wydSesjaUchwyt, kier);
    }
  });
}

/* =====================================================================
   v890: IMPORT PROGRAMU WYDARZENIA Z PDF (etap 2).
   Uzytkownik sam wskazuje plik PDF programu (np. pobrany z jw.org);
   aplikacja czyta go lokalnie PDF.js (leniwa biblioteka inteligentnego
   importu, offline po pierwszym uzyciu), program od razu staje sie wydarzeniem w widoku B
   (bez okna roboczego); poprawki w menu ••• i u gory okna punktu.
   Zadnego pobierania z wol.jw.org (CORS), zadnego JWPUB; wersety tylko
   jako odnosniki rozpoznane z tekstu programu, bez cytatow.
   ===================================================================== */
let _wydImportStan = null;  // {etap} postep albo {blad} komunikat bledu

/* Parser struktury programu (czysta funkcja, testowalna): tekst PDF ->
   {nazwa, rodzaj, dataOd, dataDo, miejsce, pytania, sesje:[{tytul,
   punkty:[{godzina,tytul,mowca,wersety,pytania}]}]}. Linie nierozpoznane (napisy koncowe, stopki) sa odrzucane. */
function _wydParsujProgramPdf(tekst, nazwaPliku){
  const MIESIACE = { stycznia:1, lutego:2, marca:3, kwietnia:4, maja:5,
    czerwca:6, lipca:7, sierpnia:8, wrzesnia:9, "września":9,
    pazdziernika:10, "października":10, listopada:11, grudnia:12 };
  const DNI = ["poniedzialek","poniedziałek","wtorek","sroda","środa",
    "czwartek","piatek","piątek","sobota","sobote","sobotę","niedziela","niedziele","niedzielę"];
  const KSIEGI = ["Powtorzonego Prawa","Powtórzonego Prawa","Dzieje Apostolskie",
    "1 Samuela","2 Samuela","1 Krolow","2 Krolow","1 Królów","2 Królów",
    "1 Kronik","2 Kronik","1 Koryntian","2 Koryntian","1 Tesaloniczan",
    "2 Tesaloniczan","1 Tymoteusza","2 Tymoteusza","1 Piotra","2 Piotra",
    "1 Jana","2 Jana","3 Jana","Rodzaju","Wyjscia","Wyjścia","Kaplanska",
    "Kapłańska","Liczb","Jozuego","Sedziow","Sędziów","Rut","Ezdrasza",
    "Nehemiasza","Estery","Hioba","Psalm","Psalmy","Przyslow","Przysłów",
    "Kaznodziei","Piesn nad Piesniami","Pieśń nad Pieśniami","Izajasza",
    "Jeremiasza","Lamentacje","Ezechiela","Daniela","Ozeasza","Joela",
    "Amosa","Abdiasza","Jonasza","Micheasza","Nahuma","Habakuka",
    "Sofoniasza","Aggeusza","Zachariasza","Malachiasza","Mateusza","Marka",
    "Lukasza","Łukasza","Jana","Rzymian","Galatow","Galatów","Efezjan",
    "Filipian","Kolosan","Tytusa","Filemona","Hebrajczykow","Hebrajczyków",
    "Jakuba","Judy","Objawienie","Rodz","Wyj","Kapl","Kapł","Powt","Joz",
    "Sedz","Sędz","1 Sam","2 Sam","1 Krol","2 Krol","1 Król","2 Król",
    "1 Kron","2 Kron","Ezd","Neh","Est","Ps","Prz","Kazn","Iz","Jer","Lam",
    "Ezech","Dan","Oz","Am","Abd","Jon","Mich","Nah","Hab","Sof","Agg",
    "Zach","Mal","Mat","Mar","Luk","Łuk","Jan","Dz","Rzym","1 Kor","2 Kor",
    "Gal","Ef","Filip","Kol","1 Tes","2 Tes","1 Tym","2 Tym","Tyt","Filem",
    "Hebr","Jak","Obj"];
  const wersetRe = new RegExp("(?:^|[\\s(„\"'])((" +
    KSIEGI.slice().sort((a,b)=>b.length-a.length)
      .map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|") +
    ")\\.?\\s+\\d{1,3}:\\d{1,3}(?:\\s*[-–—]\\s*\\d{1,3})?(?:\\s*,\\s*\\d{1,3})*)", "g");
  const czysc = s => String(s || "").replace(/\s+/g, " ").trim();
  const iso = (r,m,d) => r + "-" + String(m).padStart(2,"0") + "-" + String(d).padStart(2,"0");
  function wyciagnijWersety(s){
    const refs = [];
    const reszta = String(s || "").replace(wersetRe, (caly, ref) => {
      refs.push(czysc(ref)); return " ";
    });
    return { refs: refs, reszta: czysc(reszta.replace(/\(\s*\)/g, " ").replace(/\)(?=\s*[—–-])/g, "")
      .replace(/\s+([,;:.)])/g, "$1").replace(/[(,;:\-–—)]\s*$/, "")) };
  }
  function datyZNaglowka(s){
    s = " " + czysc(s).toLowerCase() + " ";
    let m = s.match(/(\d{1,2})\s*[–—-]\s*(\d{1,2})\s+([a-ząćęłńóśźż]+)\s+(\d{4})/);
    if(m && MIESIACE[m[3]]) return { od: iso(m[4], MIESIACE[m[3]], m[1]),
      do: iso(m[4], MIESIACE[m[3]], m[2]) };
    m = s.match(/(\d{1,2})\s+([a-ząćęłńóśźż]+)\s*[–—-]\s*(\d{1,2})\s+([a-ząćęłńóśźż]+)\s+(\d{4})/);
    if(m && MIESIACE[m[2]] && MIESIACE[m[4]]) return {
      od: iso(m[5], MIESIACE[m[2]], m[1]), do: iso(m[5], MIESIACE[m[4]], m[3]) };
    m = s.match(/(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})\s*[–—-]\s*(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})/);
    if(m) return { od: iso(m[3], m[2], m[1]), do: iso(m[6], m[5], m[4]) };
    m = s.match(/(\d{1,2})\s+([a-ząćęłńóśźż]+)\s+(\d{4})/);
    if(m && MIESIACE[m[2]]) return { od: iso(m[3], MIESIACE[m[2]], m[1]), do: "" };
    m = s.match(/(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})/);
    if(m) return { od: iso(m[3], m[2], m[1]), do: "" };
    return { od: "", do: "" };
  }
  const napraw = l => czysc(String(l || "")
    .replace(/©/g, "ę").replace(/§/g, "ą").replace(/[\u0002\u0004]/g, "„")
    .replace(/\bpie\s+s\s+n\b/gi, "Pieśń")
    .replace(/\bpie\s+sn\b/gi, "Pieśń")
    .replace(/(\wę)\s+s([a-ząćęłńóśźż])/g, "$1ś$2")
    .replace(/\b(ktory|ktora|ktorzy|ktorego|ktorej|mozesz|mozemy|zycia|zyciu|szczescie|szczescia|swiadkow|straz|strazni\w*|jednosci|przezycia|skrocone)\b/gi,
      m2 => ({ ktory:"który", ktora:"która", ktorzy:"którzy", ktorego:"którego",
        ktorej:"której", mozesz:"możesz", mozemy:"możemy", zycia:"życia",
        zyciu:"życiu", szczescie:"szczęście", szczescia:"szczęścia",
        swiadkow:"świadków", straz:"straż", jednosci:"jedności",
        przezycia:"przeżycia", skrocone:"skrócone" }[m2.toLowerCase()] || m2)));
  const smiec = l => !l || /^\d{1,3}$/.test(l) || /^strona \d+/i.test(l)
    || /^[\s´˙˘ˇ^~¨¯.,;:·•\-–—_]+$/.test(l)
    || /watch\s*tower/i.test(l) || /society of pennsylvania/i.test(l)
    || /^[˘©]\s*\d{4}\b/.test(l)
    || /^[A-Z]{1,3}-[a-z]{2,}\d{1,3}-[A-Z]$/.test(l)
    || /^(©|copyright|wszelkie prawa)/i.test(l);
  const linie = String(tekst || "").split(/\r?\n/).map(napraw)
    .filter(l => !smiec(l));
  const szkic = { nazwa: "", rodzaj: "inne", dataOd: "", dataDo: "",
    miejsce: "", pytania: "", sesje: [] };
  let biezacyDzien = "", biezacaSesja = null, ostatniPunkt = null;
  let trybPytan = false, naglowek = [];
  /* v892: biezace sympozjum. tryb "punkty": naglowek z godzina,
     czesci oznaczone punktorami •; tryb "godziny": naglowek bez
     godziny, czesci to kolejne punkty z godzinami az do piesni
     albo nowej sesji. */
  let biezaceSympozjum = null;
  const czySympozjumTytul = t => /^sympozjum\b/i.test(czysc(t));
  const nowaSesja = tytul => {
    biezacaSesja = { tytul: czysc(tytul) || "Program", punkty: [] };
    szkic.sesje.push(biezacaSesja); ostatniPunkt = null;
    biezaceSympozjum = null; return biezacaSesja;
  };
  const zapewnijSesje = () => biezacaSesja || nowaSesja(biezacyDzien || "Program");
  const dodajPunkt = p => {
    /* Napis „Muzyka i pieśń” nie jest punktem ani wpisem programu:
       zostaje wyłącznie chip pieśni, a czysta muzyka bez numeru
       pieśni jest pomijana jak napisy końcowe. */
    if(p.info && !/\d{1,3}/.test(String(p.piesn || ""))) return null;
    if(p.info) p.tytul = "";
    zapewnijSesje().punkty.push(p);
    if(!p.info) ostatniPunkt = p; return p; };
  const dodajCzescSympozjum = (godzina, tekst) => {
    const piesni = wyciagnijPiesni(tekst);
    const w = wyciagnijWersety(tekst);
    const mm = rozdzielMowce(w.reszta || tekst);
    const czesc = dodajPunkt({ godzina: godzina || "",
      tytul: mm.tytul || tekst, mowca: mm.mowca,
      wersety: w.refs.join("; "), piesn: "", pytania: "",
      czescSympozjum: true, sympozjumTytul: biezaceSympozjum.tytul });
    if(biezaceSympozjum) biezaceSympozjum.czesci++;
    if(piesni.numery.length)
      dodajPunkt({ godzina: "", tytul: "", mowca: "", wersety: "",
        piesn: piesni.numery.join(", "), pytania: "", info: true });
    return czesc;
  };
  const czyInfoTytul = t => {
    const s = czysc(t);
    return /^pie(?:ś|s)(?:ń|n)\s*(?:nr\.?\s*)?\d{1,3}(\s+i\s+(modlitwa|ogłoszenia|ogloszenia)(\s+i\s+(modlitwa|ogłoszenia|ogloszenia))?)?\s*\.?$/i.test(s)
      || /^muzyka(\s+(wstępna|wstepna|końcowa|koncowa|i\s+pie(?:ś|s)(?:ń|n).*))?\s*\.?$/i.test(s)
      || /^przerwa(\s+.*(muzyk|pie(?:ś|s)(?:ń|n)).*)?\s*\.?$/i.test(s);
  };
  function wyciagnijPiesni(s){
    const numery = [];
    const reszta = String(s || "").replace(
      /pie(?:ś|s)(?:ń|n)\s*(?:nr\.?\s*)?(\d{1,3})/gi,
      (caly, nr) => { numery.push(nr); return " "; });
    return { numery: numery, reszta: czysc(reszta) };
  }
  function rozdzielMowce(tytul){
    let m = tytul.match(/^(.*?)\s*[—–-]\s*([A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż]+(?:\s+[A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż]+){1,3})$/);
    if(m && m[1].length >= 4) return { tytul: czysc(m[1]), mowca: czysc(m[2]) };
    m = tytul.match(/^(.*?)\s*\(([A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż]+(?:\s+[A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż]+){1,3})\)$/);
    if(m && m[1].length >= 4) return { tytul: czysc(m[1]), mowca: czysc(m[2]) };
    return { tytul: tytul, mowca: "" };
  }
  for(let i = 0; i < linie.length; i++){
    const linia = linie[i];
    const niska = linia.toLowerCase();
    /* Naglowek wydarzenia: pierwsze linie przed programem. */
    if(!szkic.sesje.length && !ostatniPunkt && naglowek.length < 8 &&
       !/^\d{1,2}[:.]\d{2}\b/.test(linia) &&
       !DNI.some(d => niska === d || niska.startsWith(d + " ") || niska.startsWith(d + ",")) &&
       !/sesja\s+(poranna|poludniowa|południowa|popoludniowa|popołudniowa|wieczorna)/.test(niska) &&
       !/^(przed\s+południem|przed\s+poludniem|po\s+południu|po\s+poludniu)\b/.test(niska) &&
       !/pytania/.test(niska)){
      naglowek.push(linia);
      if(/kongres/.test(niska)) szkic.rodzaj = "kongres";
      else if(/zgromadzenie/.test(niska)) szkic.rodzaj = "zgromadzenie";
      else if(/\bkurs\b/.test(niska)) szkic.rodzaj = "kurs";
      else if(/zebranie/.test(niska)) szkic.rodzaj = "zebranie";
      if((!szkic.nazwa || /^program\b/i.test(szkic.nazwa)) && /(kongres|zgromadzenie|kurs)/.test(niska) && linia.length >= 8)
        szkic.nazwa = czysc(linia.replace(/program\s*(kongresu|zgromadzenia|kursu)?\s*[:\-–—]?\s*/i, m2 =>
          /kongres|zgromadzenie|kurs/i.test(m2) ? m2 : ""));
      const d = datyZNaglowka(linia);
      if(d.od && !szkic.dataOd){ szkic.dataOd = d.od; szkic.dataDo = d.do; }
      continue;
    }
    /* Pytania powtorkowe calego wydarzenia. */
    if(/^pytania(\s+powtorkowe|\s+powtórkowe|\s+do\s+powtorki|\s+do\s+powtórki)?\s*:?$/.test(niska) ||
       /znajd[źz]\s+odpowiedzi.*pytania/.test(niska) ||
       /^pytania\s+powt[óo]rkowe\b/.test(niska)){
      trybPytan = true; biezaceSympozjum = null; continue;
    }
    /* Sesje prawdziwych programow: PRZED POLUDNIEM / PO POLUDNIU. */
    const polM = niska.match(/^(przed\s+południem|przed\s+poludniem|po\s+południu|po\s+poludniu)\b/);
    if(polM && linia.length <= 70){
      trybPytan = false;
      const tyt = /^przed/.test(polM[1]) ? "Przed południem" : "Po południu";
      nowaSesja((biezacyDzien ? biezacyDzien + " — " : "") + tyt);
      continue;
    }
    /* Dzien tygodnia / sesja. */
    const dzien = DNI.find(d => niska === d || niska.startsWith(d + " ") || niska.startsWith(d + ","));
    const sesjaM = niska.match(/sesja\s+(poranna|poludniowa|południowa|popoludniowa|popołudniowa|wieczorna)/)
      || niska.match(/^(poranna|poludniowa|południowa|popoludniowa|popołudniowa|wieczorna)\s+sesja/);
    if(dzien && linia.length <= 60 && !/^\d/.test(linia)){
      biezacyDzien = czysc(linia.replace(/\s*\d{1,2}\s+[a-ząćęłńóśźż]+\s+\d{4}\s*$/i, "")
        .replace(/[,:\-–—]\s*$/, ""));
      biezacyDzien = biezacyDzien.charAt(0).toUpperCase() + biezacyDzien.slice(1);
      const d = datyZNaglowka(linia);
      if(d.od && !szkic.dataOd) szkic.dataOd = d.od;
      if(d.od && (!szkic.dataDo || d.od > szkic.dataDo)) szkic.dataDo = d.od;
      trybPytan = false;
      if(sesjaM) nowaSesja(biezacyDzien + " — sesja " + sesjaM[1]);
      else { biezacaSesja = null; ostatniPunkt = null; biezaceSympozjum = null; }
      continue;
    }
    if(sesjaM && linia.length <= 70){
      trybPytan = false;
      nowaSesja((biezacyDzien ? biezacyDzien + " — " : "") + "Sesja " + sesjaM[1]);
      continue;
    }
    if(/^czesc\s+\d|^część\s+\d/i.test(linia) && linia.length <= 70){
      trybPytan = false; nowaSesja(linia); continue;
    }
    /* Punkt z godzina na poczatku linii. */
    const godzM = linia.match(/^(\d{1,2})[:.](\d{2})(?:\s*[–—-]\s*\d{1,2}[:.]\d{2})?\s*[.)\-–—:]?\s+(.+)$/);
    if(godzM && +godzM[1] <= 23 && +godzM[2] <= 59){
      trybPytan = false;
      const piesni = wyciagnijPiesni(godzM[3]);
      const godzinaPunktu = String(+godzM[1]).padStart(2,"0") + ":" + godzM[2];
      if(czyInfoTytul(godzM[3])){
        biezaceSympozjum = null;
        dodajPunkt({ godzina: godzinaPunktu,
          tytul: czysc(godzM[3]), mowca: "", wersety: "",
          piesn: piesni.numery.join(", "), pytania: "", info: true });
        continue;
      }
      const w = wyciagnijWersety(godzM[3]);
      const mm = rozdzielMowce(w.reszta || godzM[3]);
      if(czySympozjumTytul(mm.tytul)){
        const nagl = dodajPunkt({ godzina: godzinaPunktu,
          tytul: mm.tytul, mowca: mm.mowca,
          wersety: w.refs.join("; "), piesn: "", pytania: "",
          sympozjum: true });
        biezaceSympozjum = { tytul: nagl.tytul, tryb: "punkty", czesci: 0 };
        continue;
      }
      if(biezaceSympozjum && biezaceSympozjum.tryb === "godziny"){
        dodajCzescSympozjum(godzinaPunktu, godzM[3]);
        continue;
      }
      biezaceSympozjum = null;
      const tytulPunktu = (piesni.numery.length &&
          (!mm.tytul || /^i\s/i.test(mm.tytul))) ? czysc(godzM[3]) : mm.tytul;
      /* Pieśń nie jest polem punktu: numer z tytułu punktu staje się
         chipem pomiędzy punktami, zaraz po tym punkcie. */
      dodajPunkt({ godzina: godzinaPunktu,
        tytul: tytulPunktu || godzM[3], mowca: mm.mowca,
        wersety: w.refs.join("; "), piesn: "", pytania: "" });
      if(piesni.numery.length)
        dodajPunkt({ godzina: "", tytul: "", mowca: "", wersety: "",
          piesn: piesni.numery.join(", "), pytania: "", info: true });
      continue;
    }
    if(trybPytan){
      /* Tylko pytania i ich ciag dalszy; napisy koncowe po sekcji
         pytan sa odrzucane. */
      if(/^\d+[.)]/.test(linia) || /^[a-ząćęłńóśźż(]/.test(linia) || /\?$/.test(linia))
        szkic.pytania = (szkic.pytania ? szkic.pytania + "\n" : "") + linia;
      continue;
    }
    const piesnLinia = linia.match(/^pie(?:ś|s)(?:ń|n)\s*(?:nr\.?\s*)?(\d{1,3})\b\s*(.*)$/i);
    if(piesnLinia && linia.length <= 60 && czyInfoTytul(linia)){
      biezaceSympozjum = null;
      /* Piesn/muzyka/przerwa bez godziny: wstawka informacyjna. */
      dodajPunkt({ godzina: "", tytul: linia, mowca: "", wersety: "",
        piesn: piesnLinia[1], pytania: "", info: true });
      continue;
    }
    if(linia.length <= 60 && czyInfoTytul(linia)){
      biezaceSympozjum = null;
      dodajPunkt({ godzina: "", tytul: linia, mowca: "", wersety: "",
        piesn: wyciagnijPiesni(linia).numery.join(", "), pytania: "", info: true });
      continue;
    }
    /* Naglowek sympozjum bez godziny: kolejne punkty z godzinami
       sa jego czesciami az do piesni albo nowej sesji. */
    if(czySympozjumTytul(linia) && linia.length <= 140){
      const wSymp = wyciagnijWersety(linia);
      const mmSymp = rozdzielMowce(wSymp.reszta || linia);
      const nagl = dodajPunkt({ godzina: "", tytul: mmSymp.tytul || linia,
        mowca: mmSymp.mowca, wersety: wSymp.refs.join("; "),
        piesn: "", pytania: "", sympozjum: true });
      biezaceSympozjum = { tytul: nagl.tytul, tryb: "godziny", czesci: 0 };
      continue;
    }
    /* Czesci sympozjum oznaczone punktorami: kazda czesc jest
       osobnym punktem pod naglowkiem, z wlasna notatka. */
    if(/^[•·\-]\s+/.test(linia)
       && (biezaceSympozjum
           || (ostatniPunkt && czySympozjumTytul(ostatniPunkt.tytul)))){
      if(!biezaceSympozjum){
        ostatniPunkt.sympozjum = true;
        biezaceSympozjum = { tytul: ostatniPunkt.tytul, tryb: "punkty", czesci: 0 };
      }
      dodajCzescSympozjum("", czysc(linia.replace(/^[•·\-]\s+/, "")));
      continue;
    }
    /* Linie pomocnicze punktu: mowca / wersety / zawiniety tytul. */
    const mowcaM = linia.match(/^mowca\s*:\s*(.+)$/i) || linia.match(/^mówca\s*:\s*(.+)$/i);
    if(mowcaM && ostatniPunkt){ ostatniPunkt.mowca = czysc(mowcaM[1]); continue; }
    const w = wyciagnijWersety(linia);
    if(w.refs.length && !w.reszta && ostatniPunkt){
      ostatniPunkt.wersety = [ostatniPunkt.wersety].concat(w.refs)
        .filter(Boolean).join("; ");
      continue;
    }
    if(ostatniPunkt && (/^[a-ząćęłńóśźż]/.test(linia) ||
       /[,;:]$/.test(ostatniPunkt.tytul) ||
       /\b(i|oraz|a|w|na|do|z|ze|o|u|po|za|jak|ktory|który|ktora|która)$/i.test(ostatniPunkt.tytul))){
      const mm = rozdzielMowce(czysc(ostatniPunkt.tytul + " " + (w.reszta || linia)));
      ostatniPunkt.tytul = mm.tytul;
      if(biezaceSympozjum && ostatniPunkt.sympozjum)
        biezaceSympozjum.tytul = ostatniPunkt.tytul;
      if(mm.mowca && !ostatniPunkt.mowca) ostatniPunkt.mowca = mm.mowca;
      if(w.refs.length) ostatniPunkt.wersety =
        [ostatniPunkt.wersety].concat(w.refs).filter(Boolean).join("; ");
      continue;
    }
    /* Punkty listy przy zwyklym punkcie (nie sympozjum) zostaja
       przy tym punkcie jak dotychczas. */
    if(/^[•·\-]\s+/.test(linia) && ostatniPunkt){
      const pod = czysc(linia.replace(/^[•·\-]\s+/, ""));
      ostatniPunkt.pytania = (ostatniPunkt.pytania
        ? ostatniPunkt.pytania + "\n" : "") + "• " + pod;
      continue;
    }
    /* Linia niebedaca punktem programu (napisy koncowe, podpisy,
       informacje organizacyjne, urwane fragmenty) jest odrzucana:
       punktem jest tylko linia z godzina albo piesn/modlitwa sesji.
       Wersety/piesn z takiej linii dolaczaja jeszcze do biezacego punktu. */
    if(ostatniPunkt){
      if(w.refs.length) ostatniPunkt.wersety =
        [ostatniPunkt.wersety].concat(w.refs).filter(Boolean).join("; ");
      const pp = wyciagnijPiesni(linia).numery;
      if(pp.length) dodajPunkt({ godzina: "", tytul: "", mowca: "",
        wersety: "", piesn: pp.join(", "), pytania: "", info: true });
    }
    continue;
  }
  if(!szkic.nazwa){
    szkic.nazwa = czysc(naglowek.find(l => l.length >= 8) ||
      String(nazwaPliku || "").replace(/\.pdf$/i, "").replace(/[-_]+/g, " ")) ||
      "Wydarzenie z PDF";
  }
  if(szkic.rodzaj === "inne"){
    const n = szkic.nazwa.toLowerCase();
    if(/kongres/.test(n)) szkic.rodzaj = "kongres";
    else if(/zgromadzenie/.test(n)) szkic.rodzaj = "zgromadzenie";
    else if(/\bkurs\b/.test(n)) szkic.rodzaj = "kurs";
  }
  szkic.sesje = szkic.sesje.filter(s2 => s2.punkty.length);
  if(!szkic.sesje.length) szkic.sesje = [{ tytul: "Program", punkty: [] }];
  /* Sympozjum bez rozpoznanych czesci jest zwyklym punktem
     z wlasna notatka (np. jeden wyklad o tej nazwie). */
  szkic.sesje.forEach(s2 => s2.punkty.forEach((p, i) => {
    if(!p.sympozjum) return;
    const maCzesci = s2.punkty.slice(i + 1).some(x =>
      x.czescSympozjum && x.sympozjumTytul === p.tytul);
    if(!maCzesci) delete p.sympozjum;
  }));
  /* v921: pytania powtorkowe trafiaja do osobnej sekcji na koncu
     programu (nie do ostatniego punktu): lista pytan z wersetami
     wydzielonymi na chipy, zawiniete linie doklejone do pytania. */
  szkic.pytaniaPowtorkowe = [];
  if(szkic.pytania){
    const surowe = [];
    szkic.pytania.split("\n").forEach(l => {
      const mm = l.match(/^\d{1,2}[.)]\s+(.+)$/);
      if(mm || !surowe.length) surowe.push(mm ? mm[1] : l);
      else surowe[surowe.length - 1] += " " + l;
    });
    szkic.pytaniaPowtorkowe = surowe.map(t => {
      const w = wyciagnijWersety(t);
      return { tresc: w.reszta || czysc(t),
        wersety: w.refs.join("; "), odpowiedz: "" };
    }).filter(q => q.tresc);
    szkic.pytania = "";
  }
  return szkic;
}

function _wydImportStanHtml(){
  const st = _wydImportStan || {};
  if(st.blad) return '<section class="cenWydImportStan blad" role="alert">'
    + '<div class="cenWydImportStanTyt">Nie udało się zaimportować programu</div>'
    + '<div class="cenWydImportStanOpis">' + esc(st.blad) + '</div>'
    + '<div class="cenWydFormAkcje"><button type="button" class="cenWydBtn" '
    + 'data-wyd-akcja="import-zamknij">Zamknij</button></div></section>';
  return '<section class="cenWydImportStan" aria-live="polite">'
    + '<div class="cenWydImportStanTyt">📄 Import programu z PDF</div>'
    + '<div class="cenWydImportStanOpis">' + esc(st.etap || "Czytam plik…") + '</div>'
    + '<div class="cenWydPasek"><div class="cenWydPasekWyp" style="width:'
    + Math.max(4, Math.min(100, st.procent || 8)) + '%"></div></div></section>';
}
/* Czytnik PDF (leniwy). Import nie ma okna roboczego: rozpoznany
   program od razu staje sie wydarzeniem w widoku B. */
function _wydPdfLib(){
  if(window.pdfjsLib){
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = "./lib/smart-import/pdf.worker.min.js";
    return Promise.resolve(window.pdfjsLib);
  }
  return new Promise((res, rej) => {
    const el = document.createElement("script");
    el.src = "./lib/smart-import/pdf.min.js";
    el.onload = () => {
      if(!window.pdfjsLib){ rej(new Error("Nie udało się wczytać czytnika PDF.")); return; }
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = "./lib/smart-import/pdf.worker.min.js";
      res(window.pdfjsLib);
    };
    el.onerror = () => rej(new Error("Nie udało się wczytać czytnika PDF. "
      + "Przy pierwszym imporcie potrzebne jest połączenie z internetem; potem działa offline."));
    document.head.appendChild(el);
  });
}
/* Linie tekstu strony PDF: grupowanie elementow po wspolrzednej y.
   Prawdziwe programy z jw.org zapisuja polskie znaki diakrytyczne jako
   osobne elementy-akcenty (´ ˙) nad litera bazowa, a tekst jest pocięty
   na fragmenty ("Pie " + "s " + "n nr 7"); ę/ą trafiaja jako ©/§.
   Laczymy fragmenty po geometrii i nakladamy akcenty na litery, zeby
   parser widzial "Pieśń", "Szczęśliwy", "który" itd. */
function _wydLiniePdf(items){
  const AKCENTY = { "´": { s:"ś", n:"ń", c:"ć", o:"ó", z:"ź",
      S:"Ś", N:"Ń", C:"Ć", O:"Ó", Z:"Ź" },
    "˙": { z:"ż", Z:"Ż" } };
  const baza = [], akcenty = [];
  (items || []).forEach(it => {
    const t = String(it.str || "");
    if(!t.trim()) return;
    const tr = it.transform || [];
    const el = { x: tr[4] || 0, y: tr[5] || 0, w: it.width || 0,
      h: it.height || 0, s: t };
    const czysty = t.trim();
    if(czysty === "´" || (czysty === "˙" && (el.w < 1 || el.h >= 7))) akcenty.push(el);
    else if(czysty === "˙") { el.s = "•"; baza.push(el); } /* punkt listy */
    else baza.push(el);
  });
  /* Nakladanie akcentow na najblizsza litere bazowa w tej samej linii. */
  akcenty.forEach(ak => {
    const mapa = AKCENTY[ak.s.trim()] || {};
    let najlepszy = null;
    baza.forEach(el => {
      const dy = ak.y - el.y;
      if(dy < 1.5 || dy > 9) return;
      if(ak.x < el.x - 2 || ak.x > el.x + el.w + 2) return;
      const cw = el.s.length ? el.w / el.s.length : 0;
      for(let i = 0; i < el.s.length; i++){
        if(!mapa[el.s[i]]) continue;
        const srodek = el.x + cw * (i + 0.5);
        const d = Math.abs(srodek - ak.x);
        if(!najlepszy || d < najlepszy.d) najlepszy = { el: el, i: i, d: d };
      }
    });
    if(najlepszy && najlepszy.d <= 6){
      const el = najlepszy.el;
      el.s = el.s.slice(0, najlepszy.i) + mapa[el.s[najlepszy.i]]
        + el.s.slice(najlepszy.i + 1);
      el.akcent = true;
    }
  });
  const wiersze = new Map();
  baza.forEach(el => {
    const y = Math.round(el.y / 3) * 3;
    if(!wiersze.has(y)) wiersze.set(y, []);
    wiersze.get(y).push(el);
  });
  const KROTKIE = ["i","a","w","z","ze","do","na","po","za","o","u","od",
    "dla","jak","nie","sie","się","oraz","ale","to","jest","sa","są","tryb"];
  return Array.from(wiersze.keys()).sort((a, b) => b - a).map(y => {
    const els = wiersze.get(y).sort((a, b) => a.x - b.x);
    let linia = "", poprz = null;
    els.forEach(el => {
      let t = el.s.replace(/©/g, "ę").replace(/§/g, "ą")
        .replace(/[\u0002\u0004]/g, "„");
      if(!poprz){ linia = t; poprz = el; return; }
      const przerwa = el.x - (poprz.x + poprz.w);
      if(przerwa > 1.2){
        linia += (/\s$/.test(linia) || /^\s/.test(t) ? "" : " ") + t;
      } else if(/\s$/.test(linia) && /^\S/.test(t)){
        /* Fragment konczy sie spacja-placeholderem przed litera z akcentem:
           zwykle to srodek slowa ("Pie " + "ś..."), laczymy bez spacji.
           Wyjatek: dlugie kompletne slowo przed nowym slowem z wielkiej
           litery ("obwodowe " + "Świadków") i krotkie slowa funkcyjne. */
        const ostatnie = (linia.trim().split(/\s+/).pop() || "");
        const nastepne = (t.trim().split(/\s+/)[0] || "");
        const noweSlowo = /^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(t.trim())
          && ostatnie.length >= 6 && nastepne.length >= 4;
        const funkcyjne = KROTKIE.indexOf(ostatnie.toLowerCase()) >= 0
          && (/^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(t.trim())
            || ["i","w","z","do","tryb"].indexOf(ostatnie.toLowerCase()) >= 0);
        linia = linia.replace(/\s+$/, "") + ((noweSlowo || funkcyjne) ? " " : "") + t;
      } else {
        linia += t;
      }
      poprz = el;
    });
    return linia.replace(/\s+/g, " ").trim();
  }).filter(Boolean);
}
async function _wydImportujPdf(file){
  const mobilny = typeof importNaUrzadzeniuMobilnym === "function"
    && importNaUrzadzeniuMobilnym();
  const limitBajtow = (mobilny ? 45 : 120) * 1024 * 1024;
  const limitStron = mobilny ? 120 : 400;
  const rozmiar = b => typeof ludzkiRozmiar === "function"
    ? ludzkiRozmiar(b) : Math.round(b / 1048576) + " MB";
  try {
    if(!file) return;
    if(!/\.pdf$/i.test(file.name) && file.type !== "application/pdf")
      throw new Error("Wybrany plik nie jest plikiem PDF. Wskaż program wydarzenia "
        + "pobrany jako PDF, np. ze strony jw.org.");
    if(!file.size) throw new Error("Wybrany plik PDF jest pusty.");
    if(file.size > limitBajtow)
      throw new Error("Plik ma " + rozmiar(file.size) + ", a bezpieczny limit dla tego "
        + "urządzenia to " + rozmiar(limitBajtow) + ".");
    _wydImportStan = { etap: "Wczytuję czytnik PDF…", procent: 6 };
    rysujCentrum();
    const pdfjs = await _wydPdfLib();
    const buf = await file.arrayBuffer();
    const task = pdfjs.getDocument({ data: new Uint8Array(buf), isEvalSupported: false });
    let tekst = "";
    try {
      const doc = await task.promise;
      if(doc.numPages > limitStron)
        throw new Error("PDF ma " + doc.numPages + " stron; bezpieczny limit dla tego "
          + "urządzenia to " + limitStron + " stron.");
      for(let i = 1; i <= doc.numPages; i++){
        _wydImportStan = { etap: "Czytam program „" + file.name + "”: strona "
          + i + " z " + doc.numPages + "…",
          procent: 10 + Math.round(i / doc.numPages * 80) };
        rysujCentrum();
        const page = await doc.getPage(i);
        try {
          const content = await page.getTextContent();
          tekst += _wydLiniePdf(content.items).join("\n") + "\n";
        } finally { try { page.cleanup(); } catch(e){} }
      }
    } catch(e) {
      if(e && e.name === "PasswordException")
        throw new Error("PDF jest chroniony hasłem. Otwórz go w czytniku PDF, zapisz kopię "
          + "bez hasła i zaimportuj ją ponownie.");
      if(e && (e.name === "InvalidPDFException" || e.name === "MissingPDFException"))
        throw new Error("Nie udało się odczytać tego pliku jako PDF — może być uszkodzony "
          + "albo nie jest programem wydarzenia.");
      throw e;
    } finally { try { await task.destroy(); } catch(e){} }
    if(tekst.replace(/\s/g, "").length < 40)
      throw new Error("Ten PDF nie ma warstwy tekstu — wygląda na skan. Program z jw.org "
        + "pobierz jako PDF z tekstem; skan możesz najpierw zamienić na notatkę inteligentnym "
        + "importem z OCR, a program ułożyć ręcznie.");
    _wydImportStan = { etap: "Rozpoznaję program…", procent: 96 };
    rysujCentrum();
    const program = _wydParsujProgramPdf(tekst, file.name);
    const wlasciwe = program.sesje.reduce((n, s2) =>
      n + s2.punkty.filter(p => !p.info && !p.sympozjum).length, 0);
    if(!wlasciwe)
      throw new Error("Nie rozpoznano punktów programu w tym PDF. Sprawdź, czy to "
        + "program wydarzenia z jw.org (z godzinami punktów), albo utwórz wydarzenie ręcznie.");
    _wydImportStan = null;
    _wydUtworzZImportu(program);
  } catch(e) {
    _wydImportStan = { blad: (e && e.message) || "Nieznany błąd importu PDF." };
    rysujCentrum();
  }
}
/* Import bez okna roboczego: program z PDF od razu staje sie wydarzeniem
   i otwiera w widoku B; nazwe/rodzaj/date poprawia sie w menu •••
   wydarzenia, mowcow i wersety u gory okna punktu, a bledny import
   usuwa sie jak kazde wydarzenie. */
function _wydUtworzZImportu(sz){
  if(!sz) return;
  if(!sz.nazwa) sz.nazwa = "Wydarzenie z PDF";
  const sesje = sz.sesje.map(s2 => ({
    id: _centrNowyIdWydarzenia("ses_"), tytul: s2.tytul || "Program",
    punkty: s2.punkty.filter(p => p.info ? /\d{1,3}/.test(String(p.piesn || "")) : p.tytul).map(p => ({
      id: _centrNowyIdWydarzenia("pkt_"), godzina: p.godzina || "",
      tytul: p.info ? "" : p.tytul, mowca: p.mowca || "", wersety: p.wersety || "",
      piesn: p.info ? (p.piesn || "") : "",
      pytania: p.info || p.sympozjum ? "" : (p.pytania || ""),
      info: !!p.info, sympozjum: !!p.sympozjum,
      czescSympozjum: !!p.czescSympozjum,
      sympozjumTytul: p.czescSympozjum ? (p.sympozjumTytul || "") : "",
      stan: "", notatkaGuid: ""
    }))
  })).filter(s2 => s2.punkty.length);
  const lista = _centrPobierzWydarzenia();
  const nowe = _centrNormWydarzenie({
    id: _centrNowyIdWydarzenia("wyd_"), nazwa: sz.nazwa, rodzaj: sz.rodzaj,
    dataOd: sz.dataOd || "", dataDo: sz.dataDo || "", miejsce: sz.miejsce || "",
    uwagi: "", pytania: "", pytaniaPowtorkowe: sz.pytaniaPowtorkowe || [], sesje: sesje,
    created: Date.now(), modified: Date.now()
  });
  if(!nowe){ toast("Nie udało się utworzyć wydarzenia z importu", "err"); return; }
  lista.push(nowe);
  _centrZapiszWydarzenia(lista);
  _centrUstawWybraneWydarzenie(nowe.id);
  centrWidok = "wydarzenie";
  lsSet(CENTR_WIDOK_KLUCZ, centrWidok);
  /* Od razu widok B z pierwszym punktem i oknem notatki gotowym
     do pisania (na telefonie punkt jest zaznaczony na liscie). */
  const pierwszy = _wydPunktyWlasciwe(nowe)[0];
  _wydWybrany = pierwszy
    ? { wydId: nowe.id, sesjaId: pierwszy.sesja.id, punktId: pierwszy.punkt.id }
    : null;
  toast("Zaimportowano program „" + nowe.nazwa + "” — "
    + (_wydSzeroki() ? "wpisz mówcę u góry okna punktu i rób notatki"
                     : "kliknij tytuł punktu, żeby robić notatki"), "ok");
  rysujCentrum();
  if(pierwszy && _wydSzeroki())
    setTimeout(() => {
      const ed = document.querySelector("#wydOknoEdytor .ncontent");
      if(ed) ed.focus();
    }, 350);
}



/* =====================================================================
   v895: KLEJNOTY CALEJ BAZY — zbiorczy widok blokow „Klejnot duchowy”
   ze wszystkich notatek (pomysl z porownania notink, rekomendacja
   z porownania czytnika v894). Tylko odczyt istniejacych notatek:
   format, kopia i synchronizacja bez zmian. Indeks buduje sie
   leniwie partiami po otwarciu widoku (sito tekstowe callout-gem,
   parsowanie tylko kandydatow), wiec start aplikacji i rysowanie
   innych widokow Centrum nie placa za skanowanie calej bazy.
   ===================================================================== */
let _klejnotyIndeks = null; /* {klucz, lista, gotowe, przerobione, razem} */

function _klejnotyKluczBazy(){
  let suma = 0, ostatnia = "";
  for(const n of notes){
    if(n.del) continue;
    suma += (n.h ? n.h.length : 0);
    const mo = String(n.mo || n.cr || "");
    if(mo > ostatnia) ostatnia = mo;
  }
  return notes.length + "|" + suma + "|" + ostatnia;
}
function _klejnotyTekstBloku(el){
  const kopia = el.cloneNode(true);
  kopia.querySelectorAll(".calloutIco,script,style").forEach(x=>x.remove());
  kopia.querySelectorAll("br").forEach(br=>br.replaceWith(document.createTextNode("\n")));
  kopia.querySelectorAll("p,div,li,h1,h2,h3,h4,blockquote,tr").forEach(x=>{
    x.appendChild(document.createTextNode("\n"));
  });
  let tekst = (kopia.textContent || "")
    .split("\n").map(l=>l.replace(/\s+/g," ").trim()).filter(Boolean).join("\n");
  /* Naglowek bloku nie jest trescia klejnotu. */
  tekst = tekst.replace(/^Klejnot duchowy\s*/i, "").trim();
  return tekst;
}
function _klejnotyWersety(tekst){
  const wynik = [], widziane = new Set();
  if(typeof REF_RX === "undefined" || typeof parseRef !== "function") return wynik;
  REF_RX.lastIndex = 0;
  let m;
  while((m = REF_RX.exec(tekst)) && wynik.length < 4){
    const ref = parseRef(m[0]);
    if(!ref || !ref.b) continue;
    const etykieta = (typeof refText === "function") ? refText(ref) : m[0].trim();
    const url = (typeof finderUrl === "function") ? finderUrl(ref) : null;
    if(!url || widziane.has(etykieta)) continue;
    widziane.add(etykieta);
    wynik.push({ etykieta, url });
  }
  REF_RX.lastIndex = 0;
  return wynik;
}
function _klejnotyHasztagi(tekst){
  const wynik = [], widziane = new Set();
  const rx = /#([\p{L}\p{N}][\p{L}\p{N}_-]{1,40})/gu;
  let m;
  while((m = rx.exec(tekst || ""))){
    const tag = "#" + m[1];
    const klucz = tag.toLowerCase();
    if(widziane.has(klucz)) continue;
    widziane.add(klucz);
    wynik.push(tag);
    if(wynik.length >= 8) break;
  }
  return wynik;
}
function _klejnotyZNotatki(n){
  if(!n || n.del || !n.h || n.h.indexOf("callout-gem") < 0) return [];
  const korzen = (typeof parsujBezwladnie === "function")
    ? parsujBezwladnie(n.h)
    : new DOMParser().parseFromString("<body>" + n.h, "text/html").body;
  const bloki = [...korzen.querySelectorAll(".callout-gem")]
    .filter(el=>!(el.parentElement && el.parentElement.closest(".callout-gem")));
  const etykiety = (Array.isArray(n.tg) ? n.tg : [])
    .map(id=>{ const t = (typeof tags !== "undefined") ? tags.find(x=>x.id === id) : null;
               return t ? { nazwa: t.name, kolor: t.color || "" } : null; })
    .filter(Boolean);
  const hasztagiNotatki = _klejnotyHasztagi((n.t || "") + " " + (n.c || ""));
  const wynik = [];
  bloki.forEach((el, idx)=>{
    const tekst = _klejnotyTekstBloku(el);
    if(!tekst) return; /* pusty blok z samego szablonu to nie klejnot */
    const hasztagi = [...new Set([..._klejnotyHasztagi(tekst), ...hasztagiNotatki])].slice(0, 8);
    wynik.push({
      guid: n.g, idx, tekst,
      tytul: centrTytulNotatki(n),
      data: String(n.mo || n.cr || ""),
      etykiety, hasztagi,
      wersety: _klejnotyWersety(tekst),
      szukaj: (typeof norm === "function" ? norm : (s=>String(s).toLowerCase()))(
        tekst + " " + centrTytulNotatki(n) + " "
        + etykiety.map(e=>e.nazwa).join(" ") + " " + hasztagi.join(" "))
    });
  });
  return wynik;
}
/* Budowa indeksu partiami: po 400 notatek na turę, z oddechem dla
   przeglądarki. Po każdej partii odświeżamy tylko listę widoku. */
function _klejnotyZbudujIndeks(){
  const klucz = _klejnotyKluczBazy();
  if(_klejnotyIndeks && _klejnotyIndeks.klucz === klucz) return _klejnotyIndeks;
  const zywe = centrZywe();
  const indeks = { klucz, lista: [], gotowe: false, przerobione: 0, razem: zywe.length };
  _klejnotyIndeks = indeks;
  let i = 0;
  const krok = ()=>{
    if(_klejnotyIndeks !== indeks) return; /* baza zmieniła się w trakcie */
    const koniec = Math.min(zywe.length, i + 400);
    for(; i < koniec; i++){
      const znalezione = _klejnotyZNotatki(zywe[i]);
      for(const k of znalezione) indeks.lista.push(k);
    }
    indeks.przerobione = i;
    if(i < zywe.length){
      const wrap = document.getElementById("cenKlejnotyWrap");
      if(wrap) wrap.innerHTML = _centrKlejnotyListaHtml();
      setTimeout(krok, 0);
    } else {
      indeks.gotowe = true;
      if(typeof centrWidok !== "undefined" && centrWidok === "klejnoty"
         && typeof rysujCentrum === "function") rysujCentrum();
    }
  };
  setTimeout(krok, 0);
  return indeks;
}
function _klejnotyPrzefiltrowane(){
  const indeks = _klejnotyIndeks;
  if(!indeks) return [];
  const q = (typeof norm === "function" ? norm : (s=>String(s).toLowerCase()))(
    (_centrKlejnotySzukaj || "").trim());
  const filtr = _centrKlejnotyFiltr || "";
  let lista = indeks.lista.filter(k=>{
    if(q && !k.szukaj.includes(q)) return false;
    if(filtr){
      if(filtr.startsWith("#")){
        if(!k.hasztagi.some(h=>h.toLowerCase() === filtr.toLowerCase())) return false;
      } else if(!k.etykiety.some(e=>e.nazwa === filtr)) return false;
    }
    return true;
  });
  lista = lista.slice().sort((a,b)=> _centrKlejnotySort === "stare"
    ? String(a.data).localeCompare(String(b.data))
    : String(b.data).localeCompare(String(a.data)));
  return lista;
}
function _klejnotyDnia(lista){
  if(!lista.length) return null;
  /* Ten sam klejnot przez cały dzień, inny następnego. */
  const dzis = new Date();
  const ziarno = dzis.getFullYear() * 372 + (dzis.getMonth() + 1) * 31 + dzis.getDate();
  let h = ziarno;
  for(let i = 0; i < 5; i++) h = (h * 1103515245 + 12345) % 2147483648;
  return lista[h % lista.length];
}
function _klejnotyDataPl(iso){
  if(!iso) return "";
  const d = new Date(iso);
  if(isNaN(d)) return String(iso).slice(0, 10);
  return d.toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" });
}
function _klejnotyKartaHtml(k, dnia){
  const wersety = k.wersety.map(w=>
    '<a class="cenKlejnotWerset" href="' + esc(w.url) + '" target="_blank" rel="noopener noreferrer"'
    + ' title="Otwórz w JW Library">' + esc(w.etykieta) + ' · JW Library</a>').join("");
  const chipy = k.etykiety.map(e=>
    '<button type="button" class="cenKlejnotChip" data-cklejnot-filtr="' + esc(e.nazwa) + '"'
    + ' title="Filtruj po etykiecie">' 
    + (e.kolor ? '<span class="cenKlejnotKropka" style="background:' + esc(e.kolor) + '"></span>' : '')
    + esc(e.nazwa) + '</button>').join("")
    + k.hasztagi.map(h=>
    '<button type="button" class="cenKlejnotChip" data-cklejnot-filtr="' + esc(h) + '"'
    + ' title="Filtruj po hasztagu">' + esc(h) + '</button>').join("");
  return '<article class="cenKlejnotKarta' + (dnia ? " cenKlejnotDnia" : "") + '"'
    + ' data-cklejnot="' + esc(k.guid) + '|' + k.idx + '" tabindex="0" role="button"'
    + ' aria-label="Otwórz notatkę w miejscu klejnotu: ' + esc(k.tytul) + '">'
    + '<div class="cenKlejnotNag"><span class="cenKlejnotIko" aria-hidden="true">💎</span>'
    + '<span>' + (dnia ? "Klejnot dnia" : "Klejnot duchowy") + '</span>'
    + (k.data ? '<span class="cenKlejnotData">' + esc(_klejnotyDataPl(k.data)) + '</span>' : '')
    + '</div>'
    + '<div class="cenKlejnotTekst">' + esc(k.tekst).replace(/\n/g, "<br>") + '</div>'
    + (wersety ? '<div class="cenKlejnotWersety">' + wersety + '</div>' : '')
    + '<div class="cenKlejnotStopka"><span class="cenKlejnotZrodlo">📖 ' + esc(k.tytul) + '</span>'
    + (chipy ? '<span class="cenKlejnotChipy">' + chipy + '</span>' : '')
    + '</div></article>';
}
function _centrKlejnotyListaHtml(){
  const indeks = _klejnotyIndeks;
  if(!indeks) return "";
  const lista = _klejnotyPrzefiltrowane();
  const widoczne = lista.slice(0, _centrKlejnotyLimit);
  let html = "";
  if(!indeks.gotowe){
    html += '<div class="cenKlejnotyPostep" role="status">Szukam klejnotów w notatkach… '
      + indeks.przerobione.toLocaleString("pl-PL") + " / "
      + indeks.razem.toLocaleString("pl-PL")
      + " — znaleziono dotąd " + indeks.lista.length + "</div>";
  }
  if(!lista.length){
    if(indeks.gotowe && !indeks.lista.length){
      html += '<div class="cenKlejnotyPusto"><div class="cenKlejnotyPustoIko">💎</div>'
        + '<div class="cenKlejnotyPustoTyt">Nie masz jeszcze klejnotów</div>'
        + '<div class="cenKlejnotyPustoOpis">Wstaw w notatce blok „Klejnot duchowy” '
        + '(menu wstawiania w edytorze) i wpisz w nim cenną myśl. '
        + 'Wszystkie takie bloki ze wszystkich notatek pojawią się tutaj, '
        + 'z odnośnikiem do notatki i wersetów.</div></div>';
    } else if(indeks.gotowe){
      html += '<div class="cenKlejnotyPusto"><div class="cenKlejnotyPustoIko">🔎</div>'
        + '<div class="cenKlejnotyPustoTyt">Brak klejnotów dla tego wyszukiwania</div>'
        + '<div class="cenKlejnotyPustoOpis">Spróbuj innej frazy albo wyczyść filtr '
        + 'etykiety/hasztagu.</div></div>';
    }
    return html;
  }
  html += '<div class="cenKlejnotySiatka">'
    + widoczne.map(k=>_klejnotyKartaHtml(k, false)).join("") + '</div>';
  if(lista.length > widoczne.length){
    html += '<div class="cenKlejnotyWiecej"><button type="button" class="cenWydBtn"'
      + ' data-cklejnot-wiecej="1">Pokaż więcej ('
      + widoczne.length + " z " + lista.length + ")</button></div>";
  }
  return html;
}
function centrWidokKlejnoty(){
  const indeks = _klejnotyZbudujIndeks();
  const lista = _klejnotyPrzefiltrowane();
  const dnia = indeks.gotowe ? _klejnotyDnia(indeks.lista) : null;
  /* Filtry: najczęstsze etykiety i hasztagi z klejnotów. */
  const liczniki = new Map();
  for(const k of indeks.lista){
    for(const e of k.etykiety) liczniki.set(e.nazwa, (liczniki.get(e.nazwa) || 0) + 1);
    for(const h of k.hasztagi) liczniki.set(h, (liczniki.get(h) || 0) + 1);
  }
  const filtry = [...liczniki.entries()].sort((a,b)=>b[1]-a[1]).slice(0, 14);
  const filtrHtml = filtry.length
    ? '<div class="cenKlejnotyFiltry" role="group" aria-label="Filtr etykiety lub hasztagu">'
      + filtry.map(([nazwa, ile])=>
        '<button type="button" class="cenKlejnotChip cenKlejnotChipFiltr'
        + (_centrKlejnotyFiltr === nazwa ? " on" : "") + '" data-cklejnot-filtr="'
        + esc(nazwa) + '" aria-pressed="' + (_centrKlejnotyFiltr === nazwa) + '">'
        + esc(nazwa) + ' <small>' + ile + '</small></button>').join("")
      + '</div>' : "";
  return '<section class="cenKlejnotyWidok" aria-label="Klejnoty duchowe ze wszystkich notatek">'
    + (dnia ? _klejnotyKartaHtml(dnia, true) : "")
    + '<div class="cenKlejnotyPasek">'
    + '<label class="cenKlejnotySzukaj"><span aria-hidden="true">🔎</span>'
    + '<input id="cenKlejnotySzukajInp" type="search" value="' + esc(_centrKlejnotySzukaj || "") + '"'
    + ' placeholder="Szukaj w klejnotach…" autocomplete="off" aria-label="Szukaj w klejnotach"></label>'
    + '<div class="cenKlejnotySort" role="group" aria-label="Sortowanie klejnotów">'
    + '<button type="button" class="cenKlejnotChip cenKlejnotChipFiltr'
    + (_centrKlejnotySort !== "stare" ? " on" : "") + '" data-cklejnot-sort="nowe">Najnowsze</button>'
    + '<button type="button" class="cenKlejnotChip cenKlejnotChipFiltr'
    + (_centrKlejnotySort === "stare" ? " on" : "") + '" data-cklejnot-sort="stare">Najstarsze</button>'
    + '</div>'
    + '<span class="cenKlejnotyLicznik">' + indeks.lista.length + " "
    + centrOdmiana(indeks.lista.length, "klejnot", "klejnoty", "klejnotów")
    + (lista.length !== indeks.lista.length ? " • pokazano " + lista.length : "")
    + '</span></div>'
    + filtrHtml
    + '<div id="cenKlejnotyWrap">' + _centrKlejnotyListaHtml() + '</div>'
    + '</section>';
}


/* Rejestr wejsc modulu dla zaczepow w rdzeniu (index.html). */
window.__modulCentrum = {
  centrWidokCele, renderCentrumWidok, centrWidokStudiumOsobiste,
  centrWidokTematSzczegoly, centrPodstronaProjektow, centrPodstronaKolejki,
  centrOstatnieSekcje, centrPodstronaBezpieczenstwa,
  centrWidokWydarzenia, centrWidokWydarzenie, _wydParsujProgramPdf,
  centrWidokKlejnoty, _centrKlejnotyListaHtml, _klejnotyZNotatki,
  centrumToggleNotatki, centrumMenuProjektow, centrumNowyProjekt,
  centrumEdytujProjekt, centrumKolorProjektu, centrumUsunProjekt,
  _centrOtworzStoper, _centrPokazModalCelu, _centrPokazKalendarzNawyku
};
window.__modulCentrumGotowy = true;
