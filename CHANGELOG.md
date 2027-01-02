## 5.0 — 2027-01-02 (Pytania powtórkowe na końcu programu — v921)

- **Zgłoszenie:** użytkownik, ze zdjęciem strony „Znajdź odpowiedzi na poniższe pytania:” z polami odpowiedzi: „kiedy widzisz na końcu programu powtórka to ostatnią sekcję w programie zrób tak: z boku lewej szpalcie napisz Pytania powtórkowe, a w oknie do notatek zrób to co ci dałem w grafice pytanie i pod spodem aktywne okno do pisania”, oraz „Pokaż zanim coś zrobisz”. Po grafikach dzień/noc: „Buduj pytania powtórkowe jak na grafice”.
- **Widok:** na końcu lewej szpalty programu, po ostatniej pieśni, osobna sekcja „Pytania powtórkowe” z ikoną ?, liczbą pytań i postępem odpowiedzi. Po wybraniu prawe okno pokazuje złoty pasek, nagłówek „Znajdź odpowiedzi na poniższe pytania:”, numerowane pytania z chipami wersetów do JW Library i aktywne pole odpowiedzi pod każdym; odpowiedzi zapisują się automatycznie, postęp w sekcji odświeża się w miejscu. Na telefonie okno pytań pokazuje się pod programem. Puste wydarzenie pozwala wkleić pytania z programu.
- **Parser i dane:** import PDF nie dokleja już pytań do ostatniego punktu — pytania trafiają do sekcji wydarzenia jako strukturalna lista (treść, wersety wydzielone na chipy, odpowiedź), zawinięte linie i linie z wersetem doklejone do pytania. Normalizacja w rdzeniu migruje istniejące wydarzenia bez utraty: tekstowe pole wydarzenia i numerowane pytania z ostatniego punktu przechodzą do sekcji, podpunkty • zostają przy punkcie. Kopia i synchronizacja niosą listę z wydarzeniem. Usunięte zwijane textarea pytań i doklejanie pytań do okna oraz szablonu notatki ostatniego punktu; pieśni tylko chipy między punktami, sympozjum grupa i mówca u góry okna punktu bez zmian.
- **Testy:** regresja zaktualizowana z „przy ostatnim punkcie” na „w sekcji pytań wydarzenia” plus nowy test v921; praktyczny Chromium na syntetycznych PDF z pytaniami: import tworzy sekcję, odpowiedzi zapisują się i przeżywają zamknięcie, migracja starego wydarzenia, dzień/noc, telefon 390 i tablet 1180 bez przelewu i błędów strony. Zrzuty poza repo.

## 5.0 — 2027-01-02 (Koncentryczne łuki miesiąca i roku oraz neutralne przykłady — v920)

- **Zgłoszenie:** użytkownik poprosił, by w aplikacji nie umieszczać jego osobistych rzeczy — nazw własnych nawyków ani imienia w przykładach.
- **Zakres:** w `index.html`, `modul-planow.js`, `modul-centrum.js`, `style-centrum.css` i `CHANGELOG.md` przykłady własnych nawyków zastąpiono neutralnym „Własny nawyk”, przykładowe imię w ustawieniach i historii zmian neutralnym „Jan”, a odwołania do właściciela w komentarzach i historii — słowem „użytkownik”. „Studium osobiste” zostaje wyłącznie jako generyczna nazwa kategorii i karty. Adres repozytorium w dokumentach audytu bez zmian.
- **Koncentryczne łuki (druga część v920, decyzja użytkownika „Poczekaj i opublikuj razem z łukami”):** po grafikach A/B/C użytkownik wybrał wariant C. Miesiąc: jedno duże szklane kółko z koncentrycznymi łukami nawyków (każdy łuk = jeden nawyk, gradient zmienia kolor z postępem jak v919, zaokrąglone końce, refleks szkła, nocna poświata), procent miesiąca w środku, obok lista nawyków z kropką koloru, paskiem i procentem; procent nawyku liczony z prawdziwej historii wobec celu tygodniowego i upłyniętych dni. Pod łukami kalendarz dni jako mini szklane kółka (wariant A wybrany przez użytkownika 2027-01-02 po uwadze, że zielone kropki nie pasują; rok bez zmian): numer dnia w środku, łuk gradientu = ile nawyków wykonano tego dnia, wybrany dzień z gradientową otoczką, dziś obwiedzione, panel chipów zaznaczania pod kalendarzem — wybieranie i zaznaczanie dni bez zmian, zielone kropki znikają całkowicie. Rok: 12 mini koncentrycznych kółek miesięcy z nazwą i procentem; miesiąc przyszły albo sprzed pierwszej historii ma puste tory i „—”. Przełącznik Tydzień/Miesiąc/Rok, strzałki miesięcy/lat, telefon 390 i tablet 1180 bez przelewu.
- **Bez zmian:** funkcje, dane celów i nawyków, format kopii/sync, ochrona własnych nawyków przed automatycznym oznaczaniem, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).
- **Testy:** regresja z nowym testem v920 (grep czysty: brak osobistych nazw w plikach aplikacji); praktyczny Chromium: pomoc i historia zmian otwierają się, cele i nawyki działają, brak błędów strony. Zrzuty poza repo.

## 5.0 — 2027-01-01 (Pierścienie zmieniają kolor z postępem — v919)

- **Zgłoszenie:** użytkownik, ze zdjęciem FitRest „Osiągnięcia i rekordy” o żywych kolorach kółek i pasków: „A coś podbobnego - chodzi o kolory kółek niech bezie kolor gradient niech zmienia kolor im dalej postępy w danym nawyku”. Nie kopiujemy wyglądu FitRest, tylko zasadę koloru.
- **Gradient postępu (`modul-centrum.js`, `style-centrum.css`):** łuk pierścienia składa się z segmentów, a kolor segmentu zależy od jego miejsca na drodze do 100%: start w kolorze nawyku (nadal rozpoznawalny), potem błękit (#0ea5e9), magenta (#d946ef), róż (#f43f5e), pomarańcz (#f97316) i żółć (#facc15), a przy 100% końcówka złoto-zielona. Końcówka łuku pokazuje więc poziom postępu kolorem: 1/7, 2/7, 4/7, 6/7 i 7/7 wyglądają wyraźnie inaczej, nie tylko dłuższym łukiem. Kropki startu i końcówki zaokrąglają łuk, kropki dni i statusy bez zmian.
- **Ta sama zasada** w mini-pierścieniach miesięcy w widoku roku (procent miesiąca; miesiąc bez danych nadal pusty, z „—”) i na pasku celu liczbowego/etapowego. Dzień, noc i pozostałe motywy, telefon 390 i tablet 1180, zaznaczanie dni i przełącznik Tydzień/Miesiąc/Rok bez regresji.
- **Kółko dzień/noc (poprawka przed publikacją):** użytkownik pokazał kółko FitRest w wersji dzień i noc, poprosił o trochę szkła i grafikę najpierw, a po grafikach dzien/noc wybrał: „Buduj takie kółko w v919”. Łuk jest grubszy z zaokrąglonymi końcami, w środku duży procent z ułamkiem pod spodem, dysk ma jasną krawędź i refleks szkła; w dzień tor jasnoszary i czyste kolory, w nocy kolory łuku świecą z lekką poświatą. Ta sama zasada w mini-pierścieniach roku.
- **Testy:** regresja z nowym testem v919; praktyczny Chromium 1180 dzień i noc oraz 390: kafelki o różnym postępie (w tym 100%), rok z różnymi procentami, brak przelewu i błędów strony; zrzuty obejrzane pod kątem zmiany koloru z postępem. Zrzuty poza repo.
- Bez zmian: dane nawyków i celów, format kopii/sync, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2027-01-01 (Nowoczesny przegląd nawyków: Tydzień / Miesiąc / Rok — v918)

- **Zgłoszenie:** użytkownik (ze zdjęciem okna „Duchowe cele i nawyki” z v917): „Czy możesz jeszcze łądniejzą grfikę tygodnia zrobić by to wyglądało nowocześnie i dodaj możliowśc zobaczenia miesiąc ani roku zaczerpnij pomysły z innych aplikacji - pokaż najpierw grafikę”, a po trzech makietach: „Wariant A”.
- **Przegląd w wariancie A „Pierścienie” (`modul-centrum.js`, `style-centrum.css`):** sekcja przeglądu zastępuje „Przegląd tygodnia” z v912. Nagłówek z zakresem, przełącznikiem Tydzień / Miesiąc / Rok (jeden widok naraz, wybrany zapamiętany w `CentrPrzegladWidok`) i zwijaniem jak dotąd. Tydzień: kafelki nawyków z większym (92 px), cieńszym pierścieniem w gradiencie koloru nawyku, ułamkiem w środku, nazwą, statusem „✓ Cel osiągnięty”/„Tydzień: N%” i kropkami dni PN–ND pod spodem (dziś z obwódką); kropki zaznaczają dzień jak dotąd (jedno dotknięcie = jedno przełączenie, widok nie przewija się do góry — v906/v907 bez zmian). Cele liczbowe/etapowe zachowują kafelek z paskiem postępu i przyciskiem +1.
- **Miesiąc:** kalendarz kropek bieżącego miesiąca ze strzałkami poprzedni/następny; natężenie koloru kropki dnia pokazuje, ile nawyków wykonano tego dnia (z prawdziwej historii), dziś z obwódką. Dotknięcie dnia wybiera go, a pod kalendarzem chipy nawyków tego dnia zaznaczają/odznaczają wykonanie tą samą logiką co kalendarz nawyku.
- **Rok:** 12 mini-pierścieni miesięcy bieżącego roku ze strzałkami lat; procent liczony z prawdziwych danych (wykonane dni nawyków wobec oczekiwanych wg celu tygodniowego każdego nawyku, bieżący miesiąc do dziś). Miesiąc bez danych (przyszły albo sprzed pierwszej historii) ma pusty pierścień i „—” zamiast wymyślonego procentu.
- **Testy:** regresja z nowym testem v918; praktyczny Chromium 1180 dzień i noc oraz 390: trzy widoki przełącznika, zaznaczenie dnia z kropek tygodnia i z panelu miesiąca, procenty roku z danych testowych, zapamiętany widok, brak przelewu i błędów strony; zrzut tygodnia porównany z makietą A element po elemencie. Zrzuty poza repo.
- Bez zmian: dane nawyków i celów, format kopii/sync poza opcjonalnym kluczem widoku, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2027-01-01 (Plany czytania w menu Studium i układanie kolejności — v917)

- **Zgłoszenie:** użytkownik (ze zdjęciem menu Centrum): „Dodaj do tej sekcji zakładkę wyboru planu czytania Biblii”, potem „Pokaż Grafikę najpierw”, a po trzech makietach: „Daj wariant A ale chce sam układać kolejność”.
- **Pozycja planów (wariant A):** w menu Studium, w grupie „Dzień i cele” po „Pulpit studium” i przed „Cele i nawyki”, jest „Plany czytania Biblii” z ikoną otwartej księgi i licznikiem aktywnych planów (przy zerze licznik ukryty, jak przy sąsiadach). Dotknięcie otwiera katalog/wybór planów ze stanami; samo otwarcie nie startuje żadnego planu (v903/v916 bez zmian), a licznik liczony jest tylko odczytem z wybranych planów i ich stanów.
- **Samodzielne układanie kolejności:** mały przycisk „Ułóż” przy nagłówku „Studium” włącza tryb układania — przy pozycjach pojawiają się uchwyty ⠿, pozycje przeciąga się palcem/myszą także między grupami (klawiatura: strzałki góra/dół na zaznaczonej pozycji), „Gotowe” kończy tryb, a dotknięcie pozycji w trybie układania jej nie otwiera. Kolejność zapisuje się w `CentrumMenuKolejnosc` (`{ts, dzien, baza, system}`), przeżywa zamknięcie aplikacji i jedzie w kopii/synchronizacji Centrum (`menuKolejnosc`; kopia zastępująca ustawia ją dokładnie, łączenie bierze nowszą wg `ts`). Stare dane bez kolejności pokazują układ domyślny z wariantem A, brakujące pozycje wracają do swojej domyślnej grupy, a w trybie układania jest „Przywróć domyślną kolejność”.
- **Testy:** regresja z nowym testem v917; praktyczny Chromium 390 (noc, jak zdjęcie użytkownika) i 1180 (dzień i noc): pozycja jak makieta A, otwarcie katalogu bez startu planu, tryb układania (przestawienie w grupie i między grupami, kolejność po ponownym otwarciu, powrót do domyślnej), brak przelewu i błędów strony. Zrzuty poza repo.
- Bez zmian: dane planów i notatek, format kopii poza nowym opcjonalnym polem `menuKolejnosc`, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2027-01-01 (Plan „Nieaktywny” i pieśni tylko między punktami — v916)

- **Zgłoszenie:** użytkownik: „Zmień nazwę w planach w moje apliakcji z "Niewystartowany" na "NIeaktywny". Popracuj też nad programem zgroamdzenia - po co pieśni przy każdym punkcie skoro są one co jakiś czas jako osobny punkt”.
- **Nazwa stanu planu (`index.html`, `modul-planow.js`):** plan jeszcze nie rozpoczęty pokazuje się teraz jako „Nieaktywny” (katalog, banner, pomoc). Konsekwencja nazwana wprost: tę samą nazwę ma plan dezaktywowany z postępem — rozróżniają je ikony (○ jeszcze nie rozpoczęty, ◐ dezaktywowany/rozpoczęty, przy postępie dopisek „(rozpoczęty)”) i zachowanie; kod stanu, logika i dane bez zmian.
- **Przyczyna pieśni przy każdym punkcie (`modul-centrum.js`):** lista programu od v891/v892 pokazuje pieśń poprawnie, tylko jako chip między punktami, ale okno punktu doklejało do chipów wersetów najbliższą pieśń z sesji (następną, a gdy jej nie było — poprzednią), więc każdy otwarty punkt pokazywał pieśń. Usunięte w obu miejscach (render okna i odświeżanie chipów po edycji mówcy/wersetów): okno punktu pokazuje tylko wersety punktu, a pieśń zostaje wyłącznie chipem między punktami tam, gdzie występuje w programie, z linkiem do JW Library. Import PDF, migracja starych wydarzeń i notatki przy punktach bez zmian.
- **Testy:** regresja z nowym testem v916; praktyczny Chromium 1180 i 390: katalog planów z „Nieaktywny”, stany i dezaktywacja bez regresji, program z importu (punkty i chipy pieśni policzone), okno każdego punktu bez chipa pieśni, stare wydarzenie po migracji, notatki zachowane. Zrzuty poza repo.
- Bez zmian: dane planów i wydarzeń, format kopii/sync, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2027-01-01 (Rysowanie Apple Pencil po tekście notatki, styl D1 — v915)

- **Decyzja:** użytkownik po makietach wybrał wariant B (tryb „Rysuj” w edytorze) z wąskim paskiem po prawej, odrzucił wygląd B2 jako „ze starego komputera”, z trzech nowoczesnych propozycji wybrał D1 „Płynące szkło” i doprecyzował: „Zbuduj D1 tylko dla rysunku” — styl D1 dotyczy tylko nowych elementów, reszta okna bez zmian.
- **Zmiana (`index.html`, rdzeń przy obsłudze rysika; `modul-plikow.js`):** w edytorze przełącznik Tekst/Rysuj i „Eksport PDF” jako szklane pigułki D1. Tryb Rysuj: przezroczysta warstwa SVG na tekście, kreski z naciskiem Pencila (też palec/mysz), pióro, zakreślacz półprzezroczysty, gumka, 5 kolorów, cofnij/ponów, czyszczenie z potwierdzeniem; wąski szklany pasek 54 px po prawej, tylko ikony i kropki kolorów. Mała zakrzywiona paleta jak w Notatkach Apple otwiera się przytrzymaniem Pencila w miejscu (ok. 400 ms), bo ściśnięcie Pencila Pro nie dociera do PWA w Safari. Kropka hover v913/v914 działa dalej, także nad warstwą rysunku.
- **Dane:** rysunek zapisuje się w nowym opcjonalnym polu `rys` notatki (kreski: narzędzie, kolor, grubość, punkty z naciskiem, rozmiar odniesienia), więc jedzie w kopii zapasowej i synchronizacji jak reszta notatki; `sanitizeNote` waliduje pole (kolor hex, limity punktów), starsze notatki bez pola działają bez zmian, eksport do JW Library pola nie używa. Rysunek pokazuje się też w czytniku. Ograniczenie znane i nazwane: po zmianie tekstu rysunek zostaje w miejscu; rysunek nie jest tekstem (nie da się go przeszukiwać).
- **PDF:** „Eksport PDF” i drukowanie niosą warstwę SVG na wierzchu tekstu (droga druku HTML, w Safari „Zapisz jako PDF”); notatka z rysunkiem zawsze idzie tą drogą, bo wektorowy jsPDF warstwy nie ma.
- **Testy:** regresja z nowym testem v915; praktyczny Chromium 1180 dzień/noc i 390 z symulowanymi zdarzeniami pen: tryb Rysuj, kreska, zakreślacz, gumka, cofnij/ponów, paleta po przytrzymaniu, zapis i ponowne otwarcie, rysunek w czytniku, PDF z rysunkiem, tryb Tekst bez regresji. Uczciwie: prawdziwy Pencil, nacisk i przytrzymanie potwierdzi iPad użytkownika. Zrzuty poza repo.
- Bez zmian: format istniejących danych poza opcjonalnym polem `rys`, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-31 (Kropka hover Apple Pencil Pro także w czytniku — v914)

- **Zgłoszenie:** użytkownik po teście v913 na iPadzie: „funkcja działa ale tylko przy edycji tektu czemu nie działa przy czytniku by pokreślać kolorami”. Kropka hover działała w edycji, w czytniku jej nie było, bo obszar kropki obejmował tylko edytor.
- **Zmiana (`index.html`, rdzeń przy obsłudze rysika):** obszar kropki hover rozszerzony o tekst czytnika na pełnym ekranie (`#modalFs.show #fsWrap .ncard .ncontent` i tytuł). Ta sama mała czerwona kropka podąża za Pencilem nad tekstem, znika przy dotknięciu ekranu, przy odsunięciu rysika (`pointerout`/`pointerleave`/`pointercancel`), poza czytnikiem i przy przewijaniu. Palec i mysz bez kropki. Kropka nadal tylko wskaźnikiem (`pointer-events: none`, `aria-hidden`): bez wpływu na zaznaczanie tekstu, podkreślanie kolorami, przewijanie i edycję.
- **Testy:** regresja z nowym testem v914; praktyczny Chromium 1180 i 390 z symulowanymi zdarzeniami wskaźnika: hover pen w czytniku pokazuje kropkę we właściwym miejscu, dotknięcie ją ukrywa, podkreślenie kolorem działa, brak błędów. Uczciwie: hover w czytniku potwierdzi iPad użytkownika. Zrzuty poza repo.
- Bez zmian: dane notatek, format kopii/sync, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-31 (Kropka hover Apple Pencil Pro w edytorze — v913)

- **Wybór:** użytkownik zapytał, czy da się zrobić funkcję Apple Pencil Pro, że jak zbliżasz rysik, ekran reaguje i pojawia się mała czerwona kropka określająca, gdzie zbliżasz Pencil; odpowiedział: „Ok zróbmy”.
- **Zmiana (`index.html`, rdzeń przy obsłudze rysika):** w edytorze notatki (karta w edycji i okno nowej notatki) mała czerwona kropka podąża za Pencilem nad ekranem (`pointermove` z `pointerType: "pen"` bez przycisków i nacisku) i pokazuje miejsce zbliżenia rysika. Znika przy dotknięciu ekranu, przy odsunięciu rysika (`pointerout`/`pointerleave`/`pointercancel`), poza edytorem i przy przewijaniu. Palec i mysz bez kropki. Kropka jest tylko wskaźnikiem (`pointer-events: none`, `aria-hidden`): bez `preventDefault`, fokusu i zaznaczenia, więc pisanie Scribble, zaznaczanie, przewijanie i mechanizm klawiatury v858 działają jak dotąd.
- **Testy:** regresja z nowym testem v913; praktyczny Chromium 1180 i 390 z symulowanymi zdarzeniami wskaźnika: hover pen pokazuje kropkę we właściwym miejscu, dotknięcie i nacisk ją ukrywają, palec/mysz i ruch poza edytorem bez kropki, brak błędów. Uczciwie: prawdziwy hover Pencila potwierdzi dopiero iPad Pro z Pencilem Pro użytkownika. Zrzuty poza repo.
- Bez zmian: dane notatek, format kopii/sync, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-31 (Przegląd tygodnia z pierścieniami postępu, wariant C — v912)

- **Wybór:** użytkownik zgłosił, że w przeglądzie tygodnia jest dużo wolnej przestrzeni i słabo to wygląda, poprosił o pomysły graficzne, a z trzech makiet wybrał: „Wariant c ale rozumiem że pkazałeś wersje noc a bedzie też dzień”. Dodatkowo: „Możesz dać te ramki z postępem 30 procent mniejsze szcególnie góra - dół. Ale zachowaj by ładnie to sie komponowało”. Wybrana makieta (nocna) jest specyfikacją wdrożenia we wszystkich motywach.
- **Zmiana (`modul-centrum.js` + warstwa v912 w `style-centrum.css`):** przegląd tygodnia w oknie „Duchowe cele i nawyki” to teraz kafelki nawyków w jednym rzędzie, każdy z pierścieniem postępu (ułamek w środku, np. 3/7), tytułem, podpisem „✓ Cel osiągnięty” albo „Tydzień: 43%” i rzędem mini-dni PN–ND pod spodem; wykonane dni w kolorze nawyku, dziś obrysowane. Kafelki o ok. 30% niższe niż na makiecie (pierścień 52 px zamiast ok. 86 px, zwarte odstępy). Mini-dni to przyciski o wysokości celu dotykowego 40 px i szerokości kolumny dnia, z wizualną pigułką jak na makiecie; zaznaczanie dnia (v907) bez zmian. Cele liczbowe i etapowe mają kafelek z pierścieniem, paskiem postępu i przyciskiem +1. Przy większej liczbie nawyków kafelki zawijają się w kolejne rzędy, na telefonie układają się w dwie kolumny. Dzień, noc, OLED, sepia, szałwia i własny kolor; gradient z koloru motywu i kontrast AA. Menu wariant A (v911) i marginesy (v909) bez regresji.
- **Testy:** regresja z nowym testem v912; praktyczny Chromium 1180 dzień/noc, 820, 590 i 390 dzień/noc: kafelki i pierścienie jak makieta, mini-dni o wysokości 40 px, zaznaczanie dnia działa, zawijanie przy 8 nawykach, brak przelewu i błędów. Zrzuty poza repo.
- Bez zmian: dane celów i nawyków, funkcje okna, format kopii/sync, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-31 (Kompaktowe menu celów na iPhonie, wariant A — v911)

- **Wybór:** użytkownik odrzucił wygląd v910 (górne okna o połowę węższe, chipy po ikonach; PR #61 zostaje otwarty i niescalony) i poprosił o pomysły graficzne przed kolejną zmianą, a z trzech makiet wybrał: „Wybieram wariant A: jeden pasek, reszta zwinięta”. Wybrana makieta jest specyfikacją wdrożenia.
- **Zmiana (tylko ≤560 px, `modul-centrum.js` + warstwa v911 w `style-centrum.css`):** okno „Duchowe cele i nawyki” na telefonie jak makieta A element po elemencie: nagłówek (wstecz jako koło ze strzałką, tytuł w dwóch liniach, + i •••), statystyki jako jeden wiersz tekstu („Dziś 3 z 4 · aktywne 4 · seria 9 dni”) zamiast kart statystyk, zakładki w pigułce, jeden zwijany pasek „Filtry, kategorie i akcje ▾”, wąski przegląd tygodnia i pierwsza karta celu wysoko. W zwijanym panelu: szukanie, kategorie z pełnymi nazwami, szablony celów, dzwonek oraz import/eksport; panel otwiera pasek albo przycisk •••, a przy wpisanej frazie albo wybranej kategorii startuje otwarty. Cele dotykowe min. 40 px, gradient z koloru motywu i kontrast bez zmian; marginesy v909 i zaznaczanie dnia v907 bez regresji. Tablet 1180/820 i dzielony ekran 590 px bez zmian.
- **Testy:** regresja z nowym testem v911; praktyczny Chromium 390 dzień/noc i 320: zgodność z makietą element po elemencie, zwijanie/rozwijanie panelu, brak ucięć i przelewu, cele ≥40 px, zaznaczanie dnia działa; 1180/820/590 bez regresji. Zrzuty poza repo.
- Bez zmian: dane celów i nawyków, funkcje okna, format kopii/sync, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-31 (Mniejsze marginesy boczne na iPhonie — v909)

- **Zgłoszenie:** użytkownik po v908 napisał „Po tyle marginesów po bokach” i pokazał okno „Duchowe cele i nawyki” na iPhonie: szerokie marginesy po bokach kontenera i kart, treść ściśnięta w środku.
- **Pomiar v908 przy 390×844:** krawędź karty celu 35 px od każdej krawędzi ekranu, treść karty 44 px (rama aplikacji 6 px + powłoka Centrum 12 px + treść Centrum 10 px + okno 8 px + karta 8 px). Po zmianie: krawędź karty 15 px, treść karty 24 px; przy 320 px tak samo 35 → 15 px i 44 → 24 px.
- **Zmiana (tylko ≤560 px, `style-centrum.css`):** powłoka Centrum 2 px po bokach zamiast 12 px, treść Centrum 0 zamiast 10 px, okno celów i analogiczne okna Centrum bez marginesu bocznego i z paddingiem bocznym 6 px zamiast 8 px; padding karty celu bez zmian. Bezpieczny odstęp od krawędzi ekranu zachowany (rama aplikacji i powłoka). Cele dotykowe min. 40 px, kolory, gradient z koloru motywu i kontrast bez zmian; kompaktowe menu z v908 i zaznaczanie dnia z v907 bez regresji. Tablet 1180/820 i dzielony ekran 590 px bez zmian.
- **Testy:** regresja z nowym testem v909; praktyczny Chromium 390 dzień/noc i 320: pomiary marginesów, brak przelewu i błędów, cele ≥40 px, zaznaczanie dnia działa; 1180/820/590 bez regresji. Zrzuty poza repo.
- Bez zmian: dane celów i nawyków, funkcje okien, format kopii/sync, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-31 (Kompaktowe okna menu na iPhonie — v908)

- **Zgłoszenie:** użytkownik napisał „Dużo miejsce na iPhonie zajmują okna menu” i pokazał okno „Duchowe cele i nawyki” na iPhonie: tytuł ucięty na górze, wielkie koła akcji, cztery karty statystyk, zakładki, wyszukiwarka celów, trzy rzędy chipów kategorii i przegląd tygodnia — pierwsza karta celu zaczynała się dopiero przy dole ekranu.
- **Pomiar v907 przy 390×844:** menu od góry okna do pierwszej karty celu 576 px przy zwiniętym przeglądzie tygodnia jak na zrzucie (nagłówek 144 px z akcjami zawiniętymi w dwa rzędy i widocznym podtytułem, statystyki 90 px, chipy kategorii 136 px w trzech rzędach); przy 320 px menu 665 px i chipy w czterech rzędach. Po rundzie 1: 392 px przy 390 px i 401 px przy 320 px; po rundzie 2 (menu o połowę): 272 px przy 390 px i 272 px przy 320 px.
- **Zmiana (tylko ≤560 px, `style-centrum.css`):** nagłówek okna celów w dwóch zwartych rzędach po 40 px — wstecz i tytuł w całości (bez ucinania), podtytuł ukryty na telefonie, akcje (dzwonek, eksport, import, „Szablony celów”, +) w jednym rzędzie 40 px; statystyki 2×2 po 40 px; zakładki i wyszukiwarka po 40 px; chipy kategorii w jednym rzędzie przewijanym w bok z zanikaniem prawej krawędzi zamiast zawijania (cofa zawijanie z v896 tylko dla chipów kategorii); przegląd tygodnia niższy. Analogiczne okna Centrum mają ten sam zwarty nagłówek z tytułem bez ucinania. Cele dotykowe min. 40 px, kolory, gradient z koloru motywu i kontrast bez zmian. Tablet 1180/820 i dzielony ekran 590 px bez zmian; zaznaczanie dnia z v907 bez regresji.
- **Runda 2 (menu o połowę):** użytkownik po zrzucie rundy 1 napisał „Duże te okna menu zmniejsz o połowę” (menu 576 px przed v908, 392 px po rundzie 1, cel ok. 288 px). Statystyki w jednym rzędzie przewijanym w bok z zanikaniem krawędzi zamiast układu 2×2 (pierścień 32 px); zakładki i wyszukiwarka w jednym rzędzie — wyszukiwarka zwinięta do lupy 40×40 px, rozwija się po dotknięciu i zostaje rozwinięta przy wpisanej frazie; przegląd tygodnia 40 px; odstępy 4 px. Cele dotykowe nadal min. 40 px, funkcje bez utraty.
- **Testy:** regresja z nowym testem v908; praktyczny Chromium 390 dzień/noc i 320: pomiary wysokości menu, tytuł w całości, chipy w jednym przewijanym rzędzie, cele ≥40 px, brak przelewu i błędów, zaznaczanie dnia działa; 1180/820/590 bez regresji. Zrzuty poza repo.
- Bez zmian: dane celów i nawyków, funkcje okna, format kopii/sync, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-31 (Zaznaczanie dnia nawyku znów działa — v907)

- **Zgłoszenie:** po publikacji v906 użytkownik napisał „Teraz nie mogę znaczyć dnia” — na iPhonie dnia nawyku nie da się zaznaczyć.
- **Diagnoza:** w Chromium v906 zaznacza i odznacza dzień poprawnie na wszystkich czterech powierzchniach (mini-karta powitania, kropka karty celu, przycisk wykonania, przegląd tygodnia), dotykiem i kliknięciem, handler raz na dotknięcie — objawu nie udało się odtworzyć w symulacji, więc jest to zachowanie Safari/WebKita po mechanizmach v906: podmianie całego DOM widoku w obsłudze kliknięcia i programowym ustawianiu `scrollTop` jeszcze w następnej klatce (`requestAnimationFrame`). Drugie, syntetyczne kliknięcie (ghost click) w nowy przycisk w tym samym miejscu przełącza dzień z powrotem, a ustawianie przewijania po podmianie DOM wchodzi w drogę kolejnemu dotknięciu. Potwierdzi to dopiero test użytkownika na iPhonie.
- **Poprawka:** jedno dotknięcie = jedno przełączenie — drugie przełączenie tego samego dnia w ciągu 500 ms jest ignorowane (świadome cofnięcie po chwili działa); przywracanie pozycji widoku tylko synchronicznie w obsłudze kliknięcia, bez `requestAnimationFrame`, a błąd przywracania nie może zablokować zaznaczenia. Widok nadal zostaje w tym samym miejscu jak w v906.
- **Testy:** regresja z nowym testem v907; praktyczny Chromium 390/1180 dzień i noc: zaznaczanie i odznaczanie każdej z czterech powierzchni dotykiem i kliknięciem po przewinięciu w dół, stan historii przełączony dokładnie raz, pozycja przewijania bez zmiany, brak błędów strony. Zrzuty poza repo.
- Bez zmian: dane nawyków i historia, dźwięki i celebracja, kalendarz nawyku, format kopii/sync, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-31 (Zaznaczanie dnia nawyku bez przewijania do góry — v906)

- **Zgłoszenie:** na iPhonie w Centrum po zaznaczeniu dnia osiągniętego na mini-karcie nawyku „wszystko się przewija do góry” (zrzut: mini-karty z kropkami tygodnia, „Cel osiągnięty”, dzień 31 zaznaczony).
- **Przyczyna w kodzie:** handler `[data-cel-habit-day]` (kropki mini-kart powitania, kropki i przycisk wykonania karty celu, kropki przeglądu tygodnia) po przełączeniu dnia woła `rysujCentrum()`, które przez `setHtml` podmienia całe `innerHTML` kontenera `#centrum` — a to `#centrum` jest kontenerem przewijania (`overflow:auto`), a kliknięty przycisk znika z DOM. Żaden kod nie zapisywał ani nie przywracał pozycji przewijania. W Chromium pozycja przy takiej podmianie zostaje (pomiar: powitanie 1489 → 1489 px, cele 1405 → 1405 px przy 390×844), więc objaw jest zachowaniem Safari/WebKita na iPhonie i iPadzie — potwierdzi go dopiero test użytkownika na urządzeniu.
- **Poprawka:** nowa `rysujCentrumZachowujacPrzewijanie(kotwica)` zapisuje `scrollTop` kontenera i położenie klikniętego przycisku przed renderem, a po renderze przywraca pozycję i koryguje ją o przesunięcie tego samego przycisku (cel + data + rodzaj powierzchni: mini-karta, przycisk wykonania, przegląd tygodnia), także gdy karta zmieni wysokość (plakietka „Cel osiągnięty”). Przywrócenie powtarza się w następnej klatce, bo Safari potrafi zresetować przewijanie po podmianie DOM. Handler dnia nawyku używa jej zamiast gołego `rysujCentrum()`; nawigacja między widokami działa jak dotąd (nowy widok od góry).
- **Testy:** regresja z nowym testem v906; praktyczny Chromium 390/1180 dzień i noc: przewinięcie widoku w dół i zaznaczenie/odznaczenie dnia kropką mini-karty, kropką karty, przyciskiem wykonania i kropką przeglądu tygodnia — pozycja przewijania i położenie karty bez zmiany, brak błędów strony. Zrzuty poza repo.
- Bez zmian: dane nawyków i historia, dźwięki i celebracja, kalendarz nawyku, format kopii/sync, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-31 (Kursor po wklejeniu notatki — v905)

- **Zgłoszenie:** na iPadzie po wklejeniu gotowej notatki z innego czatu (blok Cel, nagłówki z trójkątami zwijania, linki wersetów, listy, cytat) kursor „dziwnie się zachowuje, nie pojawia się tam, gdzie klikam, tylko w innych miejscach”; na zrzucie kursor stoi na początku akapitu pod listą, a nagłówki mają podwójne „▾▾”.
- **Potwierdzona przyczyna w kodzie:** `oczyscWklejanyHtml` spłaszcza akapity `<p>`/`<div>` do gołego tekstu oddzielonego `<br><br>`, więc po wklejeniu akapity są anonimowymi blokami między `<ul>`, `<h2>` i calloutem, inaczej niż w notatce pisanej w aplikacji (akapity jako `<div>`). Do tego przycisk zwijania nagłówka `.secFoldBtn` (`contenteditable="false"`) nie był na białej liście `sanitize`, więc zapisywał się do treści jako sam znak „▾”, a przy ponownym otwarciu dokładany był kolejny przycisk — stąd podwójne trójkąty. Znaczniki komentarzy wklejania zostawały na granicach fragmentu do zamknięcia paska opcji. Sam zapis automatyczny (`commitLiveEdit`) DOM edytora nie podmienia i kursora nie przesuwa. W Chromium (mysz i dotyk, 1180 i 390) kliknięcia w taką strukturę trafiały dokładnie, więc samo złe trafianie jest zachowaniem WebKita na iPadzie — potwierdzi je dopiero test użytkownika na urządzeniu.
- **Poprawka:** nowa `normalizujBlokiEdytora` owija ciągi gołego tekstu i elementów liniowych na najwyższym poziomie w prawdziwe bloki `<div>` (podział na podwójnych `<br>`), usuwa znaczniki komentarzy i przyciski zwijania oraz literalny trójkąt na początku nagłówka. Działa przy wklejaniu (fragment przed wstawieniem, także przy przełączaniu formatu wklejania), przy wejściu w edycję (już wklejona notatka porządkuje się przed włączeniem edycji, zanim kursor stanie) i po odzyskaniu szkicu. `sanitize` usuwa `.secFoldBtn` w całości zamiast rozpakowywać go do „▾”. Treść, kolejność, bloki wyróżnione, listy, nagłówki, cytaty i linki wersetów bez zmian; obrazki nietknięte.
- **Testy:** regresja z nowym testem v905 (normalizacja akapitów do bloków, podział na podwójnym `<br>`, usunięcie znaczników i przycisku zwijania, jeden trójkąt nagłówka, `sanitize` bez „▾” z przycisku, wywołania przy wklejaniu i wejściu w edycję); praktyczny Chromium 1180/390: wklejenie notatki o strukturze ze zrzutu, kliknięcia w nagłówek, akapit, listę, link i blok Cel stawiają kursor w klikniętym miejscu, pisanie ląduje tam, zapis automatyczny nie przesuwa kursora, ponowne otwarcie zapisanej notatki bez podwójnych trójkątów, brak błędów strony. Zrzuty poza repo.
- Bez zmian: mechanizm klawiatury zewnętrznej v858 (nadal bez werdyktu urządzenia), czytnik, bloki wyróżnione, format danych i kopii (zapisana treść ma po prostu akapity jako `<div>`), aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-31 (Optymalizacja górnego menu na telefonie — v904)

- **Zgłoszenie:** na telefonie nie wszystko w górnym menu się mieściło — placeholder wyszukiwarki ucięty („Szukaj w notatkacr”), sortowanie „Własna kolej…”, filtry z uciętym „Ulub…”, odznaka wersji przycinana, a duże przyciski i odstępy zabierały pół ekranu przed treścią.
- **Pomiar v903 przy 390×844 (lista notatek):** nagłówek 109 px (dwa rzędy po 44 px), zakładki 37 px (przyciski 30 px), pasek listy 120 px (widok 46 px + filtry 45 px + licznik w osobnym rzędzie); pierwsza notatka na 285 px. Pole wyszukiwania 156 px przy napisie 154 px i ikonach; sortowanie 80 px przy napisie 192 px.
- **Zmiana (tylko ≤560 px):** nagłówek w rzędach po 40 px z mniejszymi odstępami, wyszukiwarka szersza i placeholder w całości (na ≤340 px krótki „Szukaj…”), sortowanie z krótkimi napisami („Własna kolejność”, „Zmienione: nowe” itd., pełne wracają na szerszych ekranach), odznaka wersji w całości wewnątrz przycisku menu. Zakładki mają cel 40 px i napisy bez ucinania; na ≤380 px przewijają się w bok z zanikaniem krawędzi, a A−/A+ chowa się z nagłówka (rozmiar tekstu jest w czytniku Aa i ustawieniach), żeby sortowanie zachowało szerokość. Pasek listy ma dwa rzędy zamiast trzech: widok i licznik w jednym, filtry pod nimi przewijane ze wskazówką i przyciąganiem do początku chipa. Cele dotykowe min. 40 px, kontrast bez zmian (kolory nietknięte). Tablet 820/1180 i dzielony ekran 590 px bez zmian.

## 5.0 — 2026-12-31 (Stany planów czytania i przegląd bez startu — v903)

- **Zgłoszenie:** „Data startu” na kartach planów była przyklejona do przycisków poniżej; na ekranie wyboru planów nie było widać, który plan jest aktywny, a który już przeczytany (z możliwością ponownego wybrania); brakowało dezaktywacji; wejście w widok planu tylko po to, by porównać, jak wygląda, od razu go uruchamiało.
- **Co samo startowało plan:** (1) `_centrPobierzPlanStartDate()` przy braku zapisu wyliczała datę startu i **zapisywała ją** — a katalog planów renderował pole daty każdego planu, więc samo otwarcie katalogu ustawiało datę startu wszystkim planom (stąd daty przy planach 0/730 i 0/1095); (2) otwarcie planu, „Otwórz plan”, „Lista dni”, klik w wiersz planu i kliknięcie powiadomienia dodawały plan do wybranych w Centrum (karta + data startu); (3) import kopii Centrum na końcu aktywował ostatnio otwarty plan; (4) przypomnienie „auto” celowało w ostatnio otwarty (podglądany) plan; (5) zaległości liczyły się w widoku każdego planu, także niewystartowanego.
- **Stany planów:** jawny stan zapisuje się w `CentrumStanyPlanow` (`aktywny`/`nieaktywny`); brak wpisu to dane sprzed v903 — stan wynika wtedy z wyboru do Centrum i postępu, a sama automatycznie zapisana data startu planu nie uruchamia (plan z postępem 0 pokazuje się jako niewystartowany, data nie jest kasowana). Katalog pokazuje odznakę z ikoną i napisem: ● Aktywny, ✓ Przeczytany, ◐ Nieaktywny, ○ Niewystartowany (aktywny po ponownej aktywacji planu przeczytanego: „Aktywny • przeczytany”); plan przeczytany można aktywować ponownie.
- **Dezaktywacja:** przycisk „Dezaktywuj” w katalogu i na karcie Centrum (także dla ostatniego aktywnego planu — pusta lista wybranych jest respektowana, Centrum i powitanie pokazują pusty stan z przyciskiem wyboru). Postęp i data startu zostają, karta znika z Centrum, przypomnienia ustają; ponowna aktywacja przywraca kartę.
- **Przegląd bez startu:** odczyt daty startu niczego nie zapisuje (data wirtualna, pole daty planu niewystartowanego jest puste); otwarcie planu/listy dni/kalendarza to podgląd z bannerem „👁 Podgląd planu” i przyciskiem Rozpocznij/Aktywuj/Aktywuj ponownie; zaległości tylko dla planu aktywnego. Wyraźne akcje startujące plan: „Rozpocznij plan”/„Aktywuj”, wybór daty startu, oznaczenie dnia/fragmentu jako przeczytanego. Przypomnienie dotyczy tylko planu aktywnego („auto” = pierwszy aktywny z Centrum; brak aktywnego = brak przypomnienia, testowe działa jak w v902).
- **Wygląd:** „Data startu” ma odstęp 14 px nad i 12 px pod polem (katalog i karta Centrum), podpowiedź „Wybór daty rozpoczyna plan” przy planie niewystartowanym; odznaki stanów i banner podglądu w kolorze motywu, kontrast AA w dniu/nocy/OLED/sepii/szałwii i własnym kolorze, przyciski co najmniej 40–44 px.
- **Kopia/synchronizacja:** eksport dokłada `stanyPlanow`, a data startu planu niewystartowanego nie jedzie do kopii; kopia zastępująca ustawia stany i listę wybranych dokładnie (także pustą), łączenie uzupełnia brakujące stany, przy konflikcie wygrywa jawna dezaktywacja; import nie aktywuje ostatnio otwartego planu.
- **Testy:** regresja z nowym testem v903 (brak zapisu daty przy odczycie, stany, dezaktywacja ostatniego planu z zachowaniem postępu, ponowna aktywacja, zaległości tylko dla aktywnego, kopia stanów, brak samostartu w handlerach); praktyczny Chromium 1180/820/390 dzień i noc oraz sepia/szałwia/OLED: katalog ze stanami, podgląd bez zmiany zapisów, start z bannera, dezaktywacja i ponowna aktywacja, odstęp daty startu, kontrast odznak, bez błędów strony. Zrzuty poza repo.
- Bez zmian: postęp i daty startu istniejących planów, karty aktywnych planów w Centrum, przypomnienia v902 dla planów aktywnych, format notatek, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-31 (Okno przypomnienia planu czytania i powiadomienia systemowe — v902)

- **Zgłoszenie:** okno przypomnienia przy planie czytania Biblii (dzwonek) wyglądało jak zapomniane — brzydka grafika i przyciski, godzina ucięta na górze, wielkie przełączniki-koła; miało zostać dostosowane do poziomu całej aplikacji, a powiadomienia przypominające w systemie miały wrócić. Uprawnienia były udzielone, a powiadomienia nie przychodziły.
- **Przyczyny wyglądu:** reguła rdzenia `label:has(>input[type=checkbox])` (min-height 40 px, inline-flex) rozciągała etykietę przełącznika, więc tor 44×24 rósł do 40 px wysokości i wyglądał jak wielkie koło; treść okna zachowywała pozycję przewijania, więc górne karty i połowa pola godziny były ucięte; przyciski presetów, dni i cytatów miały 26–34 px, poniżej celów dotykowych reszty aplikacji.
- **Przyczyny powiadomień:** obietnica `reg.showNotification()` nie była obsługiwana — odrzucenie przez system (np. nieobsługiwane opcje na iOS, w tym `requireInteraction`) po cichu kasowało powiadomienie, a pętla oznaczała dzień jako wysłany jeszcze przed wysyłką, więc nie było ponownej próby; testowe powiadomienie przy nieudzielonych uprawnieniach przebudowywało okno z zapisanej konfiguracji (niezapisane zmiany znikały), a porażka wysyłki była cicha; nie było dokładnego timera na godzinę, tylko pętla co 30 s.
- **Poprawka wyglądu:** miękki gradient z koloru motywu jak Centrum (dzień/noc/OLED/sepia/szałwia i własny kolor), kompaktowe karty o promieniu 18 px, przełącznik z celem dotyku 52×44 i torem 48×28, przyciski presetów/dni/cytatów co najmniej 40 px, dni 44 px, pole godziny 48 px w całości, stopka i zamykanie 44 px, treść okna zawsze od góry, status uprawnień i następnego przypomnienia w oknie.
- **Poprawka powiadomień:** wysyłka zwraca wynik — service worker, przy odrzuceniu prostsze opcje, potem lokalny konstruktor; dzień oznaczany dopiero po wysyłce; dokładny timer na ustawioną godzinę obok pętli co 30 s i nadrabiania po powrocie do aplikacji; włączenie przypomnienia/kanału od razu prosi o uprawnienia w geście użytkownika; testowe powiadomienie działa od razu (także przy wyłączonym kanale) i pokazuje wynik w oknie, bez utraty niezapisanych zmian.
- **Ograniczenie bez serwera:** powiadomienie przychodzi, gdy aplikacja jest otwarta albo działa w tle. Po jej zamknięciu system nie obudzi aplikacji — prawdziwy Web Push wymaga serwera wysyłającego (np. darmowy Cloudflare Worker), co użytkownik odłożył 2026-12-28; ta decyzja bez zmian i nic nie zostało nigdzie zapisane.
- **Testy:** regresja z nowym testem v902 (gradient i przełączniki okna, cele dotykowe, timer, oznaczanie dnia po wysyłce, wynik testowego powiadomienia, status w oknie); praktyczny Chromium 1180/820/390 dzień i noc oraz sepia/szałwia/OLED: okno bez ucięć, zapis ustawień, testowe powiadomienie wywołane, kontrast, bez błędów strony. Zrzuty poza repo.
- Bez zmian: funkcje okna (godzina i presety, dni tygodnia, kanały, treść, testowe, zapis), dane i synchronizacja, plany czytania, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-31 (Kompaktowa kropka zapisu w pasku edytora — v901)

- **Zgłoszenie:** prawa część paska formatowania edytora (ikona zapisu, „• Zapisano” i „…”) zajmowała dużo miejsca, choć to tylko trzy komendy. Kropka zapisu miała zostać samą kropką bez napisu: w trakcie zapisu automatycznego pomarańczowa i pulsująca jak dotychczas, po zapisaniu zielona, a po kliknięciu mała etykieta nad kropką („Zapisano” / „Zapisuje…”).
- **Pomiar przed (Chromium, czytnik w edycji):** prawa część paska 226 px przy 1180 i 820 (przycisk zapisu 76 px z samą ikoną, wskaźnik stanu o stałej szerokości 104 px z napisem, „…” 40 px) i 154 px przy 390; przy 820 cały pasek miał 883 px treści przy 794 px okna i musiał się przewijać w poziomie.
- **Poprawka:** wskaźnik stanu to teraz przycisk 40×40 px z samą kropką 10 px, bez napisu obok. Stany: niezapisane/zapisywanie — pomarańczowa pulsująca, szkic zapisany/zapisano — zielona, błąd zapisu — czerwona (jaśniejsze odcienie w nocy i OLED, pulsowanie wyłączone przy `prefers-reduced-motion`). Kliknięcie kropki pokazuje nad nią etykietę „Zapisuje…” albo „Zapisano” (pozycja `fixed`, bo pasek przewija się w poziomie i uciąłby etykietę), znika sama po 2,4 s, po ponownym kliknięciu albo przy przewijaniu; stan jest też w `aria-label` i ukrytej strefie `aria-live`. Przycisk zapisu w czytniku ma 40 px (napis był tam i tak ukryty). Prawa część paska ma teraz 126 px przy 1180/820 i 120 px przy 390, a pasek przy 820 mieści się bez przewijania.
- **Testy:** regresja z nowym testem v901 (kropka bez napisu, kolory i pulsowanie stanów, etykieta po kliknięciu, kompaktowa prawa część paska); praktyczny Chromium 1180/820/390 dzień i noc oraz sepia/szałwia/OLED: stany kropki, etykieta nad kropką i jej znikanie, pomiary paska przed/po, pisanie wywołujące zapis automatyczny, bez błędów strony. Zrzuty poza repo.
- Bez zmian: zapis automatyczny i ręczny, szkice awaryjne, edytor i klawiatura, czytnik v899, cała treść notatki v898, dane i synchronizacja, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-30 (Kalendarz nawyku, przycisk wykonania i mniejsze karty celów — v900)

- **Zgłoszenie:** na iPadzie po kliknięciu kalendarza 📅 pod kartą nawyku ekran robił się rozmyty i nic się nie pokazywało („ekran się zamraża i nic nie ma”); przycisk wykonania miał być mniejszy, tak by wszystkie przyciski stopki mieściły się w jednym rzędzie, a karty celów o 30% mniejsze, bo dojdą kolejne cele.
- **Przyczyna kalendarza:** globalny limit wysokości modala odejmował zmienną `--kb` (pomiar klawiatury ekranowej) bez ograniczenia, a zawyżony pomiar z anomalii `visualViewport` (powrót ze Split View, zoom, zmiana okna) spłaszczał okno kalendarza do cienkiej linii na środku rozmytego tła — dokładnie jak na zrzucie. W Chromium kalendarz otwierał się poprawnie; objaw odtworzono dopiero przy `--kb` bliskim wysokości ekranu (okno 540×0 px na środku). Dodatkowo treść modala miała `flex:1` z bazą 0%, co w WebKit przy nieokreślonej wysokości okna potrafi zwijać treść.
- **Poprawka kalendarza:** pomiar klawiatury odrzuca różnice większe niż 65% wysokości okna (to nie klawiatura), limit wysokości modala odejmuje co najwyżej 45dvh, otwarcie kalendarza zeruje `--kb` (nie ma pól tekstowych), a okno kalendarza ma pewną, określoną wysokość `min(100dvh-20px, 980px)`, treść z `min-height:0` i bazą `auto`, nagłówek i stopkę bez kurczenia oraz bez animacji transform; gdyby pudełko mimo to było niższe niż 240 px, wysokość jest wymuszana. Fokus w modalach nie przewija już strony (`preventScroll`). Widoki Miesiąc/Rok, nawigacja i przełączanie dni bez zmian.
- **Karty i stopka:** karty celów/nawyków są o około 30% niższe (niższe sekcje: nagłówek karty, opis, slot wersetu/wyzwania, matryca tygodnia z kropkami, seria i odstępy; równe wysokości kart i gradient z koloru motywu bez zmian). Przycisk wykonania jest mniejszy i ma krótszy napis „✓ Wykonano dziś”; wszystkie przyciski stopki — wykonanie, stoper, kalendarz 📅 i menu ••• — stoją w jednym rzędzie na iPadzie (także w pionie i przy trzech kolumnach, gdzie v886 wymuszała dwa rzędy) i na telefonie, każdy co najmniej 40 px.
- **Testy:** regresja z nowym testem v900 (limit `--kb`, pewna wysokość kalendarza, stopka w jednym rzędzie, mniejsze karty, krótszy napis); praktyczny Chromium 1180/1032/820/390 dzień i noc: kalendarz otwiera się z treścią także przy zawyżonym `--kb`, zamyka się, Miesiąc/Rok działa, stopka w jednym rzędzie, pomiary kart przed/po, przegląd tygodnia i kolejność kart bez regresji, bez błędów strony. Zrzuty poza repo.
- Bez zmian: dane i synchronizacja, historia nawyków, gradient i motywy, edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-30 (Węższy nagłówek czytnika i trzy kropki na końcu paska — v899)

- **Zgłoszenie:** pod tytułem notatki w czytniku było za dużo informacji przed treścią (werset, data, słowa i trzy rzędy przycisków na telefonie, dwa na iPadzie). użytkownik wybrał wariant A z makiet (jeden zwijany wiersz), z doprecyzowaniem, że pasek może być jeszcze węższy, oraz że w dolnym pasku przycisk „Więcej” ma być samymi trzema kropkami bez napisu i stać na końcu paska.
- **Poprawka:** pod tytułem jest jeden wąski wiersz „Szczegóły i narzędzia · N słów · P%” o wysokości 40 px (węższy niż na makiecie, cel dotykowy zachowany), domyślnie zwinięty, więc treść zaczyna się od razu. Dotknięcie rozwija panel z wersetem do JW Library, datą, słowami i przyciskami Spis, Znajdź, Zakładki, Mapa myśli, Kopiuj, Drukuj, Góra i Dół; stan zwinięcia jest zapamiętywany, a procent w wierszu aktualizuje się przy przewijaniu. Panele Spis, Znajdź i Zakładki otwierają się także przy zwiniętym wierszu. W dolnym pasku czytnika przycisk „Więcej” nie ma już napisu ani akcentowego tła — same trzy kropki jak dotychczasowa ikona, przeniesione na sam koniec paska, po Aa, na telefonie i iPadzie, z etykietą dla czytników ekranu; menu pod kropkami działa jak dotychczas.
- **Testy:** regresja z nowym testem v899 (zwijany wiersz i panel, zapamiętywany stan, procent w wierszu, trzy kropki bez napisu na końcu paska); praktyczny Chromium — telefon 390 noc/dzień i iPad 1180 dzień: wiersz zwinięty i rozwinięty, wysokość paska 40 px, treść wyżej niż przed poprawką, panele przy zwiniętym wierszu, dolny pasek z kropkami na końcu, cała treść notatki jak w v898, bez błędów strony. Zrzuty poza repo, porównane z makietą A.
- Bez zmian: dane i synchronizacja, kolory podświetleń v897, przewijanie i pozycja czytania v898, tryb skupienia, edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-30 (Cała notatka w czytniku — v898)

- **Przyczyna:** własna wysokość karty notatki na liście (pole `wys`, ustawiana przeciągnięciem dolnej krawędzi karty albo z menu „Wysokość notatki”) była nakładana przez `noteCard()` inline na `.ncontent` (`max-height` + `overflow-y:auto`, klasa `wlasnaWys` z maską przygaszania dołu), a czytnik używa tej samej karty — więc ograniczenie z listy przechodziło do czytnika. Zgłoszenie z iPhone'a (nocny czytnik, notatka Łukasza 15:20, 272 słowa): widać było tylko fragment treści przycięty i przygaszony, sekcję „Powiązane notatki” nad resztą tekstu, dużą pustą przestrzeń i postęp 100%, bo czytnik miał tylko ok. 24 px własnego przewijania. Inne notatki (bez `wys`) wyświetlały się dobrze. Pomiar w Chromium przed poprawką (390×844, `wys=180`): treść 180 px przy 1484 px zawartości, maska `linear-gradient`, ostatni akapit poza zasięgiem przewijania czytnika. Dodatkowo pozycja czytania na samym dole zapisywała się jak każda inna (warunek `scrollTop>60` przed sprawdzeniem końca), więc notatka przeczytana do końca otwierała się na samym dole z postępem 100%.
- **Poprawka:** w czytniku treść jest zawsze w całości — `renderFs()` zdejmuje inline wysokość i klasy `wlasnaWys`/`pelnaWys` z karty czytnika, a CSS `#fsWrap .ncontent` wymusza `max-height:none`, `overflow-y:visible` i brak maski; zapisana wysokość zostaje przy notatce i działa dalej na liście. Powiązane notatki są po treści. Pozycja czytania: na samym dole zapisuje się tylko wynik 100% bez pozycji, a otwarcie notatki przeczytanej do końca (także ze starym zapisem pozycji końca) zaczyna od początku z postępem zgodnym z pozycją; powrót do miejsca w środku notatki działa jak dotychczas.
- **Testy:** regresja z nowym testem v898 (czytnik bez limitu wysokości/maski, pozycja 100% od początku, lista zachowuje `wys`); praktyczny Chromium — notatka z `wys=180` w czytniku noc/dzień 390 i noc 1180 (cała treść, ostatni akapit osiągalny przewijaniem, powiązane po treści, postęp 100% dopiero na końcu), zapamiętana pozycja 100% otwiera od początku, zwykła notatka bez zmian, bez błędów strony. Zrzuty przed/po poza repo.
- Bez zmian: funkcje, dane i synchronizacja (pole `wys` nietknięte), edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-30 (Kolory podświetleń w nocnym czytniku — v897)

- **Przyczyna:** style `mark.hl2`–`mark.hl7` mieszkały w `style-pliki.css`, arkuszu ładowanym leniwie dopiero przy pierwszym otwarciu sekcji plików (podział monolitu v873); w rdzeniu był tylko `mark.hl1`. Do czasu wczytania modułu plików przeglądarka malowała podświetlenia kolorów 2–7 domyślnym żółtym tłem elementu `mark` (`rgb(255,255,0)`), więc w czytniku — zgłoszenie z iPhone'a w trybie nocnym — wszystkie podkreślenia wyglądały na żółte/jasnożółte i nie rozróżniały się. Pomiar w Chromium przed poprawką: hl1 `rgb(255,233,125)`, hl2–hl7 wszystkie `rgb(255,255,0)`, we wszystkich motywach (dzień/noc/OLED/sepia/szałwia), dopóki sekcja plików nie została otwarta.
- **Poprawka:** wszystkie style `mark.hl1`–`hl7` są teraz w rdzeniu (`index.html`), a duplikaty usunięto z `style-pliki.css`. Paleta jest na zmiennych `--hl1`–`--hl7` z osobnym kolorem tekstu `--hlN-text`: dzień/sepia/szałwia pastelowa jak dotychczas, noc ciemniejsza i nasycona w tych samych odcieniach (żółty `#c99a00`, zielony `#4c9a2a`, niebieski `#2563a8`, fioletowy `#9457d6`, czerwony `#b23a48`, pomarańczowy `#dd7e1f`, turkusowy `#0ea5a4`), OLED jeszcze głębsza; tekst jasny albo ciemny dobrany do kontrastu AA (min. 4,57:1 w nocy). Osobny motyw czytnika też działa: nocny czytnik przy jasnej aplikacji dostaje paletę nocną, jasny/sepia/szałwia przy nocnej aplikacji wraca do pastelowej. Bez paddingu jak v894 (tekst się nie rozjeżdża), format zapisu `mark.hl1`–`hl7`, eksport i druk bez zmian.
- **Testy:** regresja z nowym testem v897 (style hl1–hl7 w rdzeniu, brak w style-pliki, palety noc/OLED/czytnika); praktyczny Chromium — 7 kolorów w czytniku noc/OLED/dzień/sepia/szałwia, czytnik nocny przy jasnej aplikacji i odwrotnie, własna kompozycja kolorów, telefon 390 w nocy, pomiary kontrastu i rozróżnialności, bez błędów strony. Zrzuty przed/po poza repo.
- Bez zmian: funkcje, dane i synchronizacja, edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-30 (Telefon 390 px — v896)

- **Pomiar przed (Chromium 390×844, dzień i noc, dane syntetyczne):** dokument bez poziomego przewijania, ale lokalne przepełnienia: przegląd tygodnia nawyków — nazwa nawyku w kolumnie 80 px ucinana wielokropkiem (treść 266–416 px), kropki PN–WT poza widocznym rzędem; kalendarz nawyku — treść modala 410 px przy 311 px okna, przycisk „Następny” ucięty przy prawej krawędzi, komórki dni 36 px; zakładki celów 437 px, chipy kategorii 811 px, zakładki planów 480–1010 px i szybkie filtry notatek 1697 px w przewijanych wierszach bez wskazówki; nagłówki widoków Centrum — tytuł i podtytuł ucinane do 171–201 px (dzień planu: tytuł 303 px w 171 px, kalendarz planu: 148 px w 40 px); toast błędu — owal 240×129 px o promieniu 9999 px zasłaniający środek ekranu; Projekty — treść 540 px w 320 px, Ostatnie — siatka 360 px w 320 px; plan — tor latarni 291 px w 268 px; wyszukiwarka nagłówka ucinana („Szukaj w nc…”).
- **Poprawka (tylko układ przy ≤640 px, tablet 1180/820 i dzielony ekran bez regresji):** przegląd tygodnia — nazwa nawyku na całą szerokość wiersza (do dwóch linii, bez wielokropka), kropki PN–ND 36 px w rzędzie pod nazwą; kalendarz nawyku — pasek miesiąca zawijany (Poprzedni / miesiąc / Bieżący / Następny / Stoper mieszczą się w oknie), komórki dni min. 40 px, statystyki i stopka zawijane; zakładki i chipy kategorii zawijają się w wierszach, a przewijane wiersze (szybkie filtry, akcje nagłówka celów) mają zanikanie prawej krawędzi jako wskazówkę; nagłówki widoków Centrum — akcje pod tytułem, tytuł i podtytuł zawijane do dwóch linii bez wielokropka (też dzień planu, kalendarz planu i wydarzenie); toast — prostokątna karta o promieniu 16 px, szerokość do ekranu z marginesami, czas proporcjonalny do długości komunikatu; Projekty i Ostatnie — siatki jednokolumnowe mieszczące się w widoku; plan — tor latarni i karta zadania zawijane; wyszukiwarka nagłówka ma miejsce na cały placeholder. Gradient z koloru motywu, dzień/noc/OLED/sepia/szałwia i własny kolor, kontrast AA i cele dotykowe min. 40 px (kropki nawyków 36 px jak dotychczas).
- **Testy:** regresja z nowym testem v896 (warstwa CSS telefonu, toast-karta i czas komunikatu); praktyczny Chromium 390×844 dzień/noc — brak przelewu poziomego i elementów poza ekranem we wszystkich oknach pakietu (Centrum i sekcje, cele/nawyki, kalendarz nawyku miesiąc/rok, plany i dzień planu, program wydarzenia, Klejnoty, czytnik, modale i formularze), 1180/820/590 bez regresji, bez błędów strony. Zrzuty przed/po i grafika przed/po poza repo.
- Bez zmian: funkcje, dane i synchronizacja, import PDF, edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-30 (Klejnoty całej bazy — v895)

- **Nowy widok:** w Centrum, w grupie „Baza Wiedzy”, widok „Klejnoty” zbiera wszystkie bloki „Klejnot duchowy” ze wszystkich notatek w jednym miejscu. Karta klejnotu pokazuje treść bloku, tytuł notatki źródłowej, datę, etykiety i hasztagi notatki oraz wersety z bloku jako chipy otwierające JW Library. Na górze jest klejnot dnia (ten sam przez cały dzień), a listę można przeszukiwać, filtrować po etykiecie albo hasztagu i sortować od najnowszych albo najstarszych; licznik pokazuje liczbę klejnotów, pusty stan tłumaczy, jak dodać pierwszy blok.
- **Otwarcie w miejscu bloku:** dotknięcie karty otwiera notatkę w czytniku i przewija do tego bloku Klejnot z podświetleniem miejsca, jak zakładki wewnątrz notatki.
- **Wydajność:** indeks buduje się leniwie dopiero po otwarciu widoku, partiami po 400 notatek z oddechem dla przeglądarki; sito tekstowe `callout-gem` sprawia, że parsowane są tylko notatki z blokiem, a puste bloki z szablonu są pomijane. Indeks żyje tylko w pamięci i odbudowuje się po zmianie bazy. Tylko odczyt istniejących notatek — format danych, kopia i synchronizacja bez zmian; treść klejnotów to własne notatki użytkownika, wersety otwierają się w JW Library.
- **Styl:** miękki gradient kontenera Centrum z koloru motywu, kompaktowe karty równej wysokości w siatce (telefon jedna kolumna), tealowy akcent bloku Klejnot, dzień/noc/OLED/sepia/szałwia i własny kolor, cele dotykowe min. 40–44 px.
- **Testy:** regresja z nowym testem v895 (router i nawigacja, indeks partiami, ekstrakcja bloków/wersetów/hasztagów, klejnot dnia, otwarcie w miejscu bloku, style); praktyczny Chromium z bazą testową (notatki z blokami, bez bloków, hasztagi, wersety, symulowana duża baza) — lista, wyszukiwanie, filtr, sortowanie, otwarcie notatki w miejscu bloku, dzień/noc 1180 i telefon 390, bez błędów strony.

## 5.0 — 2026-12-30 (Podświetlenie bez rozjeżdżania tekstu — v894)

- **Przyczyna:** element podświetlenia `mark` miał `padding: 1px 3px`, więc każde pokolorowanie dokładało 6 px szerokości (3 px z każdej strony) i przesuwało dalszy tekst w wierszu; przy zaznaczeniu części wyrazu wyraz robił się szerszy o 6 px, a przy zaznaczeniu przez granicę formatowania (osobne segmenty `mark`) przesunięcie rosło do 9 px. Pomiary w Chromium przed poprawką: następny wyraz +6,00 px, szerokość wyrazu przy częściowym zaznaczeniu 78,94 → 84,95 px.
- **Poprawka:** `mark` bez paddingu i marginesu (`padding:0; margin:0`, zaokrąglenie 2 px, `box-decoration-break:clone` dla podświetleń łamanych między wierszami) — kolor tła i tekstu jak dotychczas, w motywach dzień/noc/OLED/sepia/szałwia i przy własnym kolorze. Tak samo bez paddingu: trafienia wyszukiwania w czytniku (`mark.fsHit`), puls trafienia (`mark.szukajTrafieniePuls`, halo daje cień) oraz style eksportu i druku w `modul-plikow.js`. Format zapisu bez zmian (`mark.hl1`–`hl7`), eksport do JW Library i kopia bez zmian; usunięcie podświetlenia przywraca tekst bez śladu.
- **Testy:** regresja z nowym testem v894 (brak paddingu w stylach mark/fsHit/pulsu/eksportu); praktyczny Chromium z pomiarami pozycji wyrazów przed/po w czytniku — cały wyraz, część wyrazu bez jednej litery, kilka wyrazów i zaznaczenie przez granicę pogrubienia, dzień/noc 1180 i telefon 390, bez błędów strony.

## 5.0 — 2026-12-30 (Linki do pieśni 152–163 — v893)

- **Przyczyna:** chip pieśni w programie wydarzenia budował adres finder formułą docid = 1102016800 + numer, z wyjątkiem tylko dla pieśni 160. Sprawdzenie na oficjalnych stronach jw.org (2026-12-30) pokazało ostrą granicę: formuła działa dla pieśni 1–151, a dla 152–159 i 161–163 link nie otwierał żadnej pieśni, tylko polską stronę główną jw.org. Właściwe docid pieśni 152–163 są z serii 11020229xx i zostały zweryfikowane otwarciem linków finder.
- **Poprawka:** w `_WYD_PIESN_DOCID_WYJATKI` (`modul-centrum.js`) dopisane wyjątki dla pieśni 152–163 (152→1102022952 … 163→1102022963; 160 już była). Formuła dla pieśni 1–151 bez zmian. Nic więcej nie zmieniono: import PDF, widok B, chipy pieśni między punktami, dane i synchronizacja bez zmian.
- **Testy:** regresja z nowym testem v893 (docid pieśni 1, 151, 152, 160 i 163 oraz chip pieśni w programie); praktyczny Chromium — chipy pieśni 152 i 163 w programie wydarzenia otwierają finder z właściwym docid, bez błędów strony.

## 5.0 — 2026-12-29 (Import bez okna roboczego i sympozjum — v892)

- **Przyczyna:** po imporcie prawdziwego programu zgromadzenia szkic był ogromnym formularzem pól (nazwa, rodzaj, daty, miejsce i przy każdym punkcie godzina/tytuł/mówca/wersety oraz „Usuń”), przycisk utworzenia był dopiero na dole po przewinięciu, nie było widać, gdzie robić notatki z przemówienia, a części sympozjum (punkty • pod nagłówkiem „Sympozjum: …”) trafiały do pola pytań zamiast być osobnymi punktami. Do tego bloki „Klejnot duchowy” i „Wniosek” w oknie punktu miały to samo miętowe tło.
- **Import bez okna roboczego:** wskazany plik PDF od razu tworzy wydarzenie i otwiera je w widoku B (program po lewej, okno punktu po prawej, pierwszy punkt wybrany i gotowy do pisania; na telefonie pierwszy punkt zaznaczony na liście). Nazwę, rodzaj i datę ustala parser z pliku, a poprawia się je w menu ••• wydarzenia; błędny import usuwa się jak każde wydarzenie. Mówcę i wersety każdego punktu wpisuje się u góry okna punktu — zapisują się automatycznie przy każdym znaku i od razu pokazują przy punkcie na liście programu oraz jako chipy wersetów w oknie. PDF bez rozpoznanych punktów kończy się czytelnym błędem i niczego nie tworzy.
- **Sympozjum jako grupa:** parser rozpoznaje nagłówek „Sympozjum: …” z częściami oznaczonymi punktorami • (prawdziwe programy zgromadzeń i kongresów) oraz nagłówek sympozjum bez godziny, pod którym kolejne punkty z godzinami są jego częściami aż do pieśni albo nowej sesji. Każda część jest osobnym, wciętym punktem pod nagłówkiem, z własną godziną, tytułem, mówcą, wersetami i własną notatką; kliknięcie części otwiera jej okno obok programu, a nagłówek okna pokazuje sympozjum i część. Postęp liczy części, nie nagłówek. Sympozjum bez rozpoznanych części zostaje zwykłym punktem z notatką. Ręcznie: „+ Dodaj sympozjum” w menu sesji, „+ Dodaj część sympozjum” w menu ••• przy sympozjum, edycja i usuwanie w menu (usunięcie nagłówka zostawia części jako osobne punkty z notatkami). Stare wydarzenia z v889–v891, w których części sympozjum siedziały w polu pytań, rozdzielają się przy wczytaniu na nagłówek i części; notatka i stan przechodzą na pierwszą część, pytania powtórkowe na ostatnią, bez utraty danych. Dane grupy jadą w kopii i synchronizacji Centrum jak reszta punktu.
- **Wniosek w odcieniu żółtym:** blok „Wniosek” ma teraz miękkie żółte tło, bursztynową ramkę i nagłówek (#a16207, kontrast AA) — w oknie punktu, edytorze pełnoekranowym, czytniku, menu wstawiania, eksporcie i druku, w motywach dzień/noc/OLED/sepia/szałwia i przy własnym kolorze. „Klejnot duchowy” zostaje teal, pozostałe bloki (Cel, Ważne, Pytanie, Przykład) bez zmian, każdy w wyraźnie innym kolorze; stary blok „Wniosek” (klasa callout-idea) też jest żółty.
- **Testy:** regresja z nowym testem v892 (parser sympozjum z punktorami i z częściami o godzinach, migracja starego sympozjum, import bez okna roboczego, pola mówcy i wersetów w oknie punktu, żółty Wniosek w rdzeniu i eksporcie); praktyczny Chromium na syntetycznym PDF w układzie prawdziwego programu z sympozjum — import od razu otwiera widok B bez okna roboczego, części wcięte, wpisanie mówcy i wersetów u góry okna pokazuje się na liście, kliknięcie części otwiera jej notatkę, treść wraca po przełączeniu, bloki Klejnot/Wniosek w różnych kolorach, dzień/noc przy 1180 i telefon 390. Prawdziwy program PDF nie jest dołączany do repozytorium.
- Bez zmian: import PDF (polskie znaki, sesje, napisy końcowe odrzucane, czysta muzyka pomijana, chipy pieśni, pytania przy ostatnim prawdziwym punkcie), widok B, edytor i autosave, dane i synchronizacja, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-29 (Import prawdziwych programów PDF — v891)

- **Przyczyna:** prawdziwe programy z jw.org (sprawdzone na oficjalnym programie zgromadzenia obwodowego 2026–2027) zapisują polskie znaki diakrytyczne jako osobne elementy-akcenty (´ ˙) nad literą bazową, tekst jest pocięty na fragmenty („Pie ” + „s ” + „n nr 7”), a ę/ą trafiają jako ©/§. Import v890 widział więc „Pie s n” i „Szcz© sliwy”: żadna z 6 pieśni nie została rozpoznana, nagłówki „PRZED POŁUDNIEM”/„PO POŁUDNIU” nie tworzyły sesji, a szkic miał 60 punktów, w tym 22 śmieciowe linie.
- **Naprawa znaków po geometrii:** linie strony PDF są teraz łączone po współrzędnych fragmentów, a akcenty nakładane na najbliższą literę bazową (ś/ń/ć/ó/ź/ż), z mapowaniem ©→ę i §→ą — parser widzi „Pieśń”, „Szczęśliwy”, „który”, „możesz”, „Strażnicy”. Dodatkowo tekstowa naprawa „Pie s n” → „Pieśń” na wypadek innego zapisu.
- **Sesje i tylko prawdziwe punkty:** nagłówki „PRZED POŁUDNIEM”/„PO POŁUDNIU” (też bez znaków) tworzą sesje; punktem szkicu jest tylko linia z godziną i tytułem.
- **Muzyka i pieśni tylko informacyjnie:** linie „Pieśń nr 7 i modlitwa”, „Muzyka”, muzyka wstępna/końcowa i przerwa z muzyką nie są punktami programu — w szkicu i w programie pokazują się jako wiersze informacyjne pomiędzy punktami, z chipem otwierającym pieśń w JW Library, bez własnej notatki, bez oznaczania „teraz”/ukończony i bez liczenia do postępu punktów. W ręcznym programie wstawkę dodaje przycisk „+ Pieśń/muzyka” przy sesji. Stare wydarzenia z v889/v890, w których pieśń była punktem, wyświetlają się informacyjnie bez utraty danych (powiązana notatka zostaje w notatkach); pole pieśni przy prawdziwym punkcie jest przy normalizacji wydzielane do osobnego chipu pomiędzy punktami. Szkic importu jest lżejszy: punkt ma tylko godzinę, tytuł, mówcę, wersety i usunięcie — bez pola „Pieśń nr” przy każdym punkcie (też w ręcznym formularzu punktu) i bez przycisków strzałek ↑/↓ w szkicu i programie; punkty i chipy pieśni przestawia się przeciąganiem za uchwyt ⠿ (sesje strzałkami na klawiaturze na uchwycie), a w szkicu kolejność jest jak w pliku PDF. Napisy końcowe, stopki z prawami autorskimi, kody publikacji, numery stron, podpisy i urwane fragmenty są odrzucane; mówca, wersety i pieśń z linii pomocniczych oraz podpunkty sympozjum (•) dołączają do bieżącego punktu. Tytuł punktu z pieśnią zachowuje pełne brzmienie („Pieśń nr 7 i modlitwa”), chip pieśni jak w v890.
- **Pytania powtórkowe w ostatnim oknie:** sekcja pytań z końca programu („Znajdź odpowiedzi na poniższe pytania:” albo „Pytania powtórkowe”) trafia jako pytania powtórkowe przy ostatnim prawdziwym punkcie wydarzenia (nie przy końcowej pieśni) — widoczne w jego oknie i notatce, do poprawki w szkicu przy tym punkcie — a nie jako osobne punkty ani osobna sekcja w środku programu.
- **Wariant B widoku programu (wybór użytkownika z makiet):** na tablecie w poziomie (od 1024 px) widok wygląda jak wybrana makieta — dwie pływające karty na gradiencie motywu: wąska karta „Program” po lewej (nagłówek z postępem, sesje jako małe nagłówki z linią, punkty jako czyste wiersze godzina + tytuł + mówca/werset, wybrany punkt w obrysie ze znakiem ›, ukończony z zielonym ✓, same chipy pieśni między punktami) i duże okno punktu po prawej (godzina i sesja, tytuł, chipy mówcy, wersetu i pieśni z dopiskiem „· JW Library”, edytor notatki bez nagłówka/metadanych/etykiet karty notatki, pasek narzędzi jako pigułki, stopka „zapisano automatycznie”). Akcje wydarzenia, sesji, punktów i pieśni są schowane w menu •••, więc lista nie ma rzędów przycisków. Kliknięcie tytułu punktu przełącza okno obok z automatycznym zapisem przy pisaniu i przełączaniu; nowa notatka punktu zaczyna się od bloków „Klejnot duchowy” i „Wniosek”, bez metadanych w treści. Telefon, dzielony ekran i pion tabletu: jedna kolumna jak dotychczas, notatka na cały ekran. Zachowanie klawiatury Bluetooth w osadzonym edytorze potwierdzi test na iPadzie.
- **Testy:** regresja z nowym testem v891; praktyczny Chromium na syntetycznym PDF odtwarzającym układ i uszkodzony zapis znaków prawdziwego programu zgromadzenia (2 sesje, 9 prawdziwych punktów i 6 pieśni jako same chipy między punktami, bez napisu „Muzyka i pieśń” i bez wpisów czystej muzyki, poprawne polskie znaki, napisy końcowe odrzucone, pytania przy ostatnim prawdziwym punkcie) oraz importy z v890 bez regresji, dzień/noc przy 1180 i telefon 390. Prawdziwy program PDF nie jest dołączany do repozytorium.
- Bez zmian: ręczny kreator wydarzeń, dane i synchronizacja, cele i nawyki, plany czytania, notatki i ich eksport, edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-29 (Import programu z PDF — v890)

- **Program wydarzenia (etap 2: import struktury z PDF):** w sekcji „Program wydarzenia” w Centrum, obok ręcznego tworzenia, jest przycisk „Importuj program z PDF” (44 px, też w pustym stanie listy). Użytkownik sam wskazuje plik PDF programu pobrany np. ze strony jw.org; aplikacja czyta go lokalnie istniejącym PDF.js inteligentnego importu (leniwa biblioteka, offline po pierwszym użyciu), z postępem strona po stronie i limitami jak w imporcie mobilnym (45 MB i 120 stron na urządzeniu mobilnym, 120 MB i 400 stron na komputerze).
- **Osobne punkty, wersety i pieśni jako odnośniki:** każdy punkt programu jest osobnym punktem utworzonego wydarzenia z własną notatką (jak w etapie 1), a wersety rozpoznane w punkcie są chipami otwierającymi się w aplikacji JW Library istniejącym mechanizmem finder (jak odnośniki biblijne i tekst dzienny; bez aplikacji finder prowadzi na jw.org). Numery pieśni z programu („Pieśń 123”, „Pieśń nr 123 i modlitwa”, pieśń na początku i końcu sesji) parser rozpoznaje jako osobne odwołanie przy punkcie — widoczne w szkicu importu do poprawki i jako chip „🎵 Pieśń 123” przy punkcie; dotknięcie otwiera pieśń w JW Library przez finder z docid dokumentu śpiewnika (1102016800 + numer, znany wyjątek pieśń 160), z fallbackiem strony jw.org. Pole pieśni jest też w ręcznym formularzu punktu i jedzie w kopii/synchronizacji jak reszta punktu.
- **Parser programu po polsku:** z nagłówka bierze nazwę wydarzenia, rodzaj (kongres/zgromadzenie/kurs/zebranie) i daty (zakresy „2–4 lipca 2027”, „2 lipca – 4 lipca 2027”, daty liczbowe); rozpoznaje dni tygodnia i sesje (poranna/południowa/wieczorna, części), punkty z godziną na początku linii (też zakres godzin), mówcę po myślniku, w nawiasie albo z linii „Mówca:”, wersety jako odnośniki rozpoznane z tytułu i osobnych linii (pełne nazwy ksiąg i skróty, bez cytatów), zawinięte tytuły i sekcję pytań powtórkowych. Linie nierozpoznane trafiają do szkicu jako punkty do poprawki — nic nie ginie po cichu.
- **Szkic przed zapisem:** podgląd sesji i punktów z edycją nazwy, rodzaju, dat i miejsca wydarzenia oraz tytułu sesji, godziny, tytułu, mówcy i wersetów każdego punktu; usuwanie sesji i punktów, przestawianie punktów przyciskami ↑/↓, dodawanie sesji i punktów. „Utwórz wydarzenie” tworzy wydarzenie działające jak ręczne (notatki punktów, „teraz”, kolejność, kopia i synchronizacja Centrum bez zmian formatu); „Anuluj” usuwa szkic bez śladu.
- **Błędy czytelnie:** plik nie-PDF, pusty, za duży, za dużo stron, PDF chroniony hasłem, uszkodzony oraz skan bez warstwy tekstu (z podpowiedzią pobrania programu z tekstem albo inteligentnego importu z OCR) pokazują komunikat w sekcji, bez tworzenia wydarzenia. Żadnego pobierania z wol.jw.org (CORS) i żadnego JWPUB; treść publikacji nie jest kopiowana — struktura programu pochodzi z pliku użytkownika.
- **Wygląd:** styl v888/v889 — gradient z koloru motywu, kompaktowe karty, cele dotykowe co najmniej 44 px, kontrast AA, dzień/noc/OLED/sepia/szałwia i własny kolor; szkic na telefonie układa pola punktów w węższej siatce bez przepełnienia.
- **Testy:** regresja z nowym testem v890 (parser na przykładowych programach: kongres 3-dniowy, zgromadzenie 1-dniowe, wersety i mówcy, linie nierozpoznane); praktyczny Chromium na syntetycznych plikach PDF — import każdego programu, poprawka punktu w szkicu, utworzenie wydarzenia i notatka punktu, anulowanie bez śladu, skan bez tekstu i zły plik, dzień/noc przy 1180, telefon 390, brak przepełnień i błędów.
- Bez zmian: ręczny kreator wydarzeń i dane v889, cele i nawyki, plany czytania, notatki i ich eksport, edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-29 (Program wydarzenia — v889)

- **Program wydarzenia (etap 1: ręczny kreator + notatki punktów):** nowa sekcja „Program wydarzenia” w Centrum (boczna nawigacja, grupa „Dzień i Cele”). Wydarzenie ma nazwę, rodzaj (kongres regionalny / zgromadzenie obwodowe / kurs / zebranie / inne), datę lub zakres dat, opcjonalnie miejsce i uwagi; lista wydarzeń pokazuje postęp punktów i punkt bieżący. Program buduje się ręcznie: sesje (np. „Piątek — sesja poranna”) i punkty z godziną, tytułem, mówcą, wersetami jako odnośnikami otwieranymi w JW Library oraz pytaniami powtórkowymi przy punkcie i przy całym wydarzeniu. Punkt można oznaczyć jako bieżący („teraz”, jeden w wydarzeniu) i ukończony, a kolejność punktów i sesji przestawiać przeciąganiem za uchwyt ⠿ (palec/mysz, strzałki klawiatury) albo przyciskami ↑/↓.
- **Notatka każdego punktu:** tworzona przy pierwszym otwarciu w istniejącym systemie notatek (szablon z metadanymi punktu, blok „Klejnot duchowy”, lista zadań, pytania powtórkowe), z etykietą o nazwie wydarzenia i powiązaniem `n.wyd` (wydarzenie + punkt), które jedzie w kopii i synchronizacji notatek; z pełnego ekranu notatki wraca przycisk „Program wydarzenia”. Notatka działa jak zwykła (bloki, wersety, eksport do JW Library bez zmian). Usunięcie wydarzenia pyta osobno, czy usunąć też notatki punktów — bez wyraźnego wyboru notatki zostają; usunięcie sesji/punktu nie kasuje notatek.
- **Dane i synchronizacja:** wydarzenia w `localStorage` jak cele (klucze `CentrumWydarzenia_v1` / `jw_centr_wydarzenia_v1`, tombstones usuniętych), objęte kopią zapasową i synchronizacją Centrum/Google Drive (`wydarzenia` + `wydarzeniaDeleted` w eksporcie Centrum; łączenie po id, nowsza wersja wydarzenia wg `modified` wygrywa w całości, kopia zastępująca ustawia listę dokładnie jak w pliku). Stare dane bez wydarzeń działają jak dotychczas; format istniejących notatek bez zmian (nowe opcjonalne pole `wyd`).
- **Wygląd:** styl v888 — wspólne okno Centrum z gradientem z koloru motywu, kompaktowe karty, cele dotykowe co najmniej 44 px (wersety 40 px), kontrast AA, dzień/noc/OLED/sepia/szałwia i własny kolor; widoki i obsługa w leniwym module Centrum, więc start aplikacji bez regresji ciężkości. Import struktury programu z PDF to etap 2, świadomie poza tą wersją.
- **Testy:** regresja z nowym testem v889; praktyczny Chromium — utworzenie wydarzenia z sesjami i punktami, przestawienie punktu, oznaczenie „teraz”, notatka punktu (utworzenie, treść, powrót), pytania powtórkowe, eksport/import Centrum i łączenie synchronizacji z wydarzeniami, usunięcie wydarzenia z zachowaniem notatek, dzień/noc przy 1180, telefon 390, własny kolor, brak przepełnień i błędów.
- Bez zmian: cele i nawyki, plany czytania, notatki i ich eksport, edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-29 (Spójny styl Centrum i naprawa usterek stylu — v888)

- **Pakiet 2 audytu zgodności stylu — wspólny kontener okna Centrum:** Pulpit, plany czytania, statystyki i podstrony Centrum (projekty, kolejka, skrzynka, ostatnie, bezpieczeństwo, studium osobiste) mają wspólne okno `.cenOknoWidok` z miękkim gradientem z koloru przewodniego motywu, w tych samych proporcjach co okno „Duchowe cele i nawyki” z v883 (dzień 30%→16%→5%, noc 24%→12%→4%, OLED 18%→8% na czerni). Ekran powitalny świadomie bez kontenera (pakiet 6), cele zachowują własny kontener.
- **Akcent zamiast stałego niebieskiego:** nowy token `--cen-akcent` (własna kompozycja `--th-accent`, inaczej `--accent` motywu dzień/noc/OLED/sepia/szałwia) zastępuje stały niebieski `#2563eb`/`#3b82f6` w akcjach i aktywnych zakładkach widoków Centrum poza celami (`style-centrum.css`, `style-plany.css`, zmienne `--cen-*` w rdzeniu oraz inline w `modul-centrum.js`/`modul-planow.js`). Biały tekst przycisków i aktywnych zakładek stoi na ciemniejszej odmianie `--cen-akcent-ciemny`, więc kontrast AA trzyma się także w nocy. Kolory kategorii celów i palety wyboru koloru bez zmian — to dane użytkownika, nie kolor akcji.
- **Pakiet 1 — naprawione usterki stylu:** nocny jasny pasek ikon i jasne pigułki nagłówka (warstwa `soft-visual-refresh` nadpisywała motyw nocny; noc/OLED mają teraz ciemne powierzchnie z akcentem motywu, dzień bez zmian); niestylowane zamykanie Centrum synchronizacji i map (domyślny szary przycisk przeglądarki → okrągły przycisk w stylu aplikacji, 44×44); banner katalogu planów `.cenFruitPlanBanner` bez żadnego CSS dostał kartę w języku Centrum (ten sam banner w widoku planu); pusty widok „Ostatnie” pokazuje kartę z wyjaśnieniem zamiast samej belki nagłówka; literalne `U0001f525`/`U0001f3c6` w statystykach serii zamienione na 🔥/🏆 (medale 🥈/🥉 też); zależność sync↔mapa — `skrotTekstu()`/`dataPolska()` są teraz także w module synchronizacji, więc spory synchronizacji otwierają się bez wcześniejszego ładowania modułu map, a style kart różnic są też w `style-mapy.css`, więc okno różnic JW Library wygląda tak samo niezależnie od kolejności ładowania modułów.
- **Świadomie bez zmian (pakiety 3–7):** jeden nagłówek i zakładki, kompaktowanie kart dashboardu/katalogu, modal wzorcowy i zdjęcie ścięcia modali do 540 px, powitanie i tekst dzienny oraz decyzje smakowe (hero lasu ścieżki/planu, emoji vs SVG, martwe okna eksport/import/QR) — czekają na osobne decyzje.
- **Czytelność i dotyk bez regresji:** kontrast v877, cele dotykowe v878 (przyciski co najmniej 40–44 px, kropki matrycy 36 px), okno celów v883–v887 (gradient, kompaktowość, równe karty, kolejność) bez zmian.
- **Testy:** regresja z nowym testem v888; praktyczny Chromium — wszystkie widoki Centrum dzień/noc przy 1180, telefon 390, własny kolor (zielony/pomarańczowy) zmienia gradient i akcenty w całym Centrum, pomiar computed braku stałego niebieskiego akcji, naprawione usterki pakietu 1 pojedynczo, kontrast AA, cele dotykowe, brak przepełnień i błędów.
- Bez zmian: funkcje i dane (notatki, cele i historia, plany i postęp, synchronizacja), edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-28 (Kolejność celów i nawyków — v887)

- **Przestawianie kart:** w oknie „Duchowe cele i nawyki” każdą kartę można przeciągnąć za uchwyt ⠿ w jej prawym górnym rogu (palcem na iPadzie i telefonie albo myszą; przeciąganie nie przewija strony i nie koliduje z przyciskami karty). Bez przeciągania działa menu ••• karty: „◀ Przenieś wcześniej” / „▶ Przenieś później”, a na uchwycie także strzałki klawiatury. Przestawianie działa również w widoku filtrowanym (zakładki, kategorie, szukanie) — ukryte cele zostają na swoich miejscach.
- **Trwała kolejność:** zapisywana w polu `kolejnosc` przy celu; przeżywa zamknięcie aplikacji, obowiązuje w siatce kart, przeglądzie tygodnia i mini-kartach ekranu powitalnego, a kopia zapasowa i synchronizacja Centrum niosą ją razem z celami. Stare dane bez pola działają jak dotychczas (kolejność tablicy), pierwsze przestawienie numeruje wszystkie cele. Nowe cele dodają się na końcu listy.
- **Czytelność i dotyk:** gradient z koloru przewodniego motywu, równe karty v886, odstępy v885, kompaktowość v884, uchwyt 44×44 px i kontrast AA bez zmian.
- **Import zastępujący Centrum:** naprawiony stary błąd — import kończył się komunikatem `lsRem is not defined` (brakująca funkcja usuwania klucza w rdzeniu), więc po imporcie celów dalsza część kopii (m.in. daty startu planów) się nie wczytywała.
- **Testy:** regresja z nowym testem v887; praktyczny Chromium — przestawianie przeciąganiem i menu, zapis po przeładowaniu, przegląd tygodnia i powitanie, eksport/import Centrum, stare dane bez pola kolejności, przy 1180 dzień/noc, 820, 590 i 390, brak przepełnień i błędów.
- Bez zmian: historia nawyków i pozostałe dane celów, notatki i ich dane, edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-28 (Karty nawyków równej wielkości — v886)

- **Równe karty w oknie celów i nawyków:** wysokość i położenie sekcji karty zależały od treści — opis 0/1/2 linie, pole wersetu albo pasek wyzwania, stopka w jednym albo dwóch rzędach — więc matryce tygodnia i przyciski były na różnych wysokościach, a karta w drugim rzędzie była niższa. Teraz siatka rozciąga karty i wszystkie rzędy mają równą wysokość, opis rezerwuje dwie linie (dłuższy rośnie, nic nie jest ucinane), pole wersetu i pasek wyzwania mają równą wysokość, a matryca tygodnia jest dociskana do dołu karty, więc matryce, serie i stopki są na tej samej wysokości w całym rzędzie. Przy trzech kolumnach stopka zawsze układa się w dwa rzędy, tak samo w każdej karcie; karta w drugim rzędzie ma tę samą szerokość co powyżej. Na telefonie karta zachowuje wysokość treści.
- **Czytelność i dotyk:** gradient z koloru przewodniego motywu, odstępy v885, kompaktowość v884, cele dotykowe (przyciski co najmniej 44 px, kropki matrycy 36 px, górna część co najmniej 40 px) i kontrast AA bez zmian.
- **Testy:** regresja z nowym testem v886; praktyczny Chromium z czterema nawykami o różnej treści — pomiary prostokątów kart, matryc i stopek przed/po przy 1180 dzień/noc, 820, 590 i 390 dzień/noc, cele dotykowe, kontrast, brak przepełnień i błędów.
- Bez zmian: funkcje okna, cele i nawyki oraz ich historia, notatki i ich dane, synchronizacja, edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-28 (Odstępy w oknie celów i nawyków — v885)

- **Odstępy w górnej części okna:** po zmniejszeniu okien w v884 górne sekcje okna „Duchowe cele i nawyki” były zbyt gęsto. Teraz odstępy pionowe między liniami sekcji (nagłówek, statystyki, zakładki z wyszukiwarką, chipy kategorii, przegląd tygodnia) wynoszą 12 px, a poziome między elementami w linii 8–12 px; karty statystyk mają więcej oddechu wewnątrz. Kompaktowość v884 zasadniczo zachowana — wysokość rośnie tylko o odstępy, trzy karty nawyków nadal mieszczą się w jednym rzędzie na iPadzie w poziomie.
- **Czytelność i dotyk:** cele dotykowe górnej części co najmniej 40 px, przyciski kart 44 px, kropki matrycy tygodnia 36 px, kontrast AA i gradient z koloru przewodniego motywu bez zmian.
- **Testy:** regresja z nowym testem v885; praktyczny Chromium — pomiary odstępów pionowych i poziomych przed/po przy 1180 dzień/noc, 820, 590 i 390 dzień/noc, cele dotykowe, kontrast, brak przepełnień i błędów.
- Bez zmian: funkcje okna, cele i nawyki oraz ich historia, notatki i ich dane, synchronizacja, edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-28 (Kompaktowe cele i nawyki — v884)

- **Mniejsze okna w „Duchowe cele i nawyki”:** mniejsze paddingi kart statystyk i nawyków, mniejsze odstępy sekcji, niższe zakładki i chipy kategorii, mniejszy pierścień rytmu i ikony statystyk, węższe przyciski stopki karty. Siatka kart nawyków ma minimum 250 px zamiast 320 px, więc na iPadzie w poziomie znów mieszczą się trzy karty w jednym rzędzie, a całe okno wymaga znacznie mniej przewijania.
- **Wygląd v883 zachowany:** miękki gradient z koloru przewodniego motywu, unoszące się karty i pastelowe kropki tygodnia bez zmian; zmiana motywu i własnego koloru nadal zmienia okno spójnie, w nocy i OLED ciemno.
- **Czytelność i dotyk:** kompaktowość z paddingów i odstępów, nie z celów dotykowych — przyciski co najmniej 44 px, kropki matrycy tygodnia 36 px (v878 bez regresji), kontrast AA (v877 bez regresji), dolny pasek karty nawyku bez regresji.
- **Testy:** regresja z nowym testem v884; praktyczny Chromium — 1180 dzień/noc (trzy karty w jednym rzędzie, pomiary przed/po), 820, 590 i 390 dzień/noc, cele dotykowe, kontrast, brak przepełnień i błędów, wykonanie nawyku działa.
- Bez zmian: funkcje okna, cele i nawyki oraz ich historia, notatki i ich dane, synchronizacja, edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-28 (Miękki gradient celów i nawyków — v883)

- **Wariant B okna „Duchowe cele i nawyki”:** miękki gradient górnej części okna przechodzący w tło, unoszące się karty statystyk i nawyków z miękkimi cieniami zamiast ciężkich ramek, pastelowe kropki tygodnia, duże zaokrąglenia i pigułkowe przyciski. Tylko wygląd tego okna; funkcje, dane, układ informacji i kolejność bez zmian, inne okna bez zmian.
- **Kolor podąża za motywem przewodnim:** gradient i akcenty liczą się z koloru przewodniego (`--th-accent` własnej kompozycji, inaczej `--accent` motywu), nie ze stałej lawendy. Zmiana motywu dzień/noc/OLED/sepia/szałwia i własnego koloru przewodniego zmienia okno spójnie; w nocy i OLED gradient jest ciemny, karty ciemne, bez jasnych plam.
- **Czytelność i dotyk:** kontrast tekstu co najmniej AA we wszystkich motywach (v877 bez regresji), przyciski co najmniej 44 px i kropki matrycy tygodnia 36 px (v878 bez regresji), dolny pasek karty nawyku bez regresji.
- **Testy:** regresja z nowym testem v883; praktyczny Chromium — okno celów 1180 dzień/noc/OLED/sepia/szałwia, 820, 590 i 390 dzień/noc, własny kolor przewodni zielony i pomarańczowy (gradient zmienia się), kontrast AA, brak przepełnień i błędów, wykonanie nawyku działa.
- Bez zmian: notatki i ich dane, cele i nawyki oraz ich historia, synchronizacja, edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-28 (Data startu planu czytania — v882)

- **Wybór daty startu:** każdy plan czytania ma własną datę startu, ustawianą polem daty na karcie planu w Centrum i na liście planów (domyślnie dziś). Data może być przyszła (np. 1 stycznia 2027) — karta pokazuje wtedy „Start: <data> • zaczyna się za X dni”, dzień 1 nie jest zaległy, a Pulpit Studium, powitanie i przypomnienia nie liczą planu do dzisiejszego czytania, dopóki się nie zacznie. Data przeszła przelicza dzisiejszy dzień i zaległe dni; karta pokazuje liczbę zaległych dni. Zmiana daty nie kasuje odhaczeń ani postępu.
- **Dane i migracja:** data startu zapisuje się w dotychczasowym kluczu `CentrumPlanStart_<id>` osobno dla każdego planu; istniejące plany zachowują dotychczasową datę i postęp (postęp bez zmian), a nowo dodany plan dostaje datę startu od razu (dziś, albo wyliczoną z bieżącego dnia, gdy ma już postęp). Daty startu wchodzą do kopii i synchronizacji Centrum (`datyStartu` w eksporcie): kopia zastępująca ustawia je dokładnie jak w pliku, łączenie uzupełnia brakujące.
- **Przypomnienia:** przypomnienie o czytaniu nie przychodzi dla planu, którego data startu jest w przyszłości. Poza tym przypomnienia działają jak dotąd — tylko przy otwartej aplikacji (to nie jest Web Push z serwera).
- **Testy:** regresja z nowym testem v882 (data przyszła/przeszła, zaległości, podsumowanie bez planów przyszłych, eksport/import dat); praktyczny Chromium — dodanie planu chronologicznego 2 lata ze startem 2027-01-01, zmiana daty na dziś i w przeszłość, istniejący plan bez zmian, szerokości 390/1180, dzień i noc, brak błędów.
- Bez zmian: notatki i ich dane, format postępu planów, edytor i klawiatura, kontrast v877 i cele dotykowe v878, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-28 (Osobne karty wybranych planów czytania — v881)

- **Karty planów w Centrum:** każdy wybrany plan czytania ma osobną kartę w Centrum (nazwa, kategoria i czas trwania, opis, następny dzień z fragmentem, postęp X/Y dni z paskiem i procentem, przycisk otwarcia). Można wybrać kilka planów jednocześnie, np. „Chrześcijańskie Pisma Greckie (90 dni)” oraz „Biblia chronologicznie” na 2 i 4 lata. Wybór przez „Wybierz plany” w Centrum i „Dodaj do widoku” / „Usuń z widoku” na liście planów; otwarcie planu z katalogu też dodaje jego kartę. Usunięcie karty nie kasuje postępu — po ponownym dodaniu postęp wraca. Zostaje co najmniej jeden wybrany plan.
- **Migracja danych:** nowy klucz `jwsCentrumWybranePlany` (lista id planów). Przy pierwszym uruchomieniu dotychczasowy aktywny plan staje się pierwszym wybranym, a jego postęp zostaje bez zmian. Postęp każdego planu zapisuje się jak dotąd osobno (`CentrumDniDone_<id>`). Wybrane plany wchodzą do kopii i synchronizacji Centrum (`wybranePlany` w eksporcie): kopia zastępująca ustawia listę dokładnie jak w pliku, łączenie dokłada brakujące plany. Aktywny plan nadal oznacza plan otwarty w widokach planu, na powitaniu i w przypomnieniach; usunięcie aktywnego planu z widoku przełącza aktywny na pierwszy z pozostałych wybranych.
- **Pulpit i powitanie:** pigułka „Czytanie” liczy wszystkie wybrane plany (np. „1 z 3 planów dziś”, „✓ Wykonano (3/3)”), zamiast licznika jednego planu przy kilku planach pokazuje liczbę wybranych, karta statystyk dopisuje „(aktywny plan)”. Ekran powitalny pokazuje liczbę planów i dzisiejszy stan w karcie postępu oraz listę wybranych planów z postępami pod nazwą aktywnego planu.
- **Start i dane leniwe:** karty pokazują postęp bez ładowania danych planów Jezusa i chronologicznych; następny fragment pokazuje się, gdy dane planu są już wczytane, inaczej karta podpowiada otwarcie planu. Start aplikacji bez regresji.
- **Testy:** regresja z nowym testem v881 (migracja starego zapisu postępu planu, dodawanie/usuwanie planów z zachowaniem postępu, ostatni plan nie znika); praktyczny Chromium — wybór 3 planów, 3 osobne karty z postępami, otwarcie każdego, odhaczenie dnia w jednym bez wpływu na pozostałe, odznaczenie i ponowne zaznaczenie z zachowaniem postępu, szerokości 390/820/1180, dzień i noc, brak przepełnień i błędów.
- Bez zmian: notatki i ich dane, format postępu planów, synchronizacja poza nowym polem wybranych planów, edytor i klawiatura, kontrast v877 i cele dotykowe v878, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-28 (Biblia chronologicznie na 2 i 4 lata — v880)

- **Nowe plany czytania:** „Biblia chronologicznie (2 lata)” (730 dni, średnio ok. 1,7 rozdziału dziennie) i „Biblia chronologicznie (4 lata)” (1460 dni, ok. 0,8 rozdziału dziennie) w zakładce Chronologiczne. Cała Biblia w kolejności wydarzeń, fragmentami często co do wersetu: Hiob w czasach patriarchów, Psalmy rozrzucone według czasów powstania (np. Psalm 90 przy Mojżeszu, Psalmy 6, 32, 51 i 103 po 2 Samuela 11–12), prorocy przy królach, z którymi żyli, Ewangelie zharmonizowane w jedną opowieść, listy wplecione w Dzieje Apostolskie. Przy 118 fragmentach data wydarzenia po polsku (np. „4026 p.n.e.”). Odnośniki fragmentów otwierają JW Library istniejącym mechanizmem; odhaczanie dni i fragmentów, statystyki i kalendarz działają jak w pozostałych planach, postęp każdego planu zapisuje się niezależnie.
- **Dane:** nowy plik `plan-chrono-data.js` (ok. 33 KB) ładowany leniwie z modułem planów, poza startem aplikacji; service worker trzyma go w cache po pierwszym użyciu (OPTIONAL), więc plany działają offline. Kolejność fragmentów i daty wydarzeń zgodne z planem chronologicznym aplikacji NWT Reading (https://github.com/searchwork/nwt-reading); to własne dane w formacie Jw-Study ułożone na podstawie faktograficznej kolejności fragmentów Biblii — plik danych ani kod NWT Reading (licencja AGPL-3.0) nie są kopiowane, nie ma tekstów publikacji ani komentarzy. Audyt pokrycia: 66 ksiąg, wszystkie 1189 rozdziałów objęte co najmniej raz (226 rozdziałów występuje w kilku fragmentach — harmonia Ewangelii i równoległe relacje Kronik), 1542 fragmenty planu po podziale bloków całych rozdziałów na pojedyncze rozdziały i długich zakresów wersetowych na części, dla równego tempa dziennego.
- **Parser odnośników:** `parseRef` rozpoznaje teraz zakres wersetowy między rozdziałami (np. „Rodzaju 11:27-15:21”), a odnośnik finder zachowuje wersety graniczne takiego zakresu. Dotyczy też odnośników wpisywanych ręcznie w notatkach.
- **Testy:** regresja z nowym testem v880; praktyczny Chromium — oba plany na liście, dzień 1 i dni ze środka (prorocy przy królach, Dzieje z listami), odnośniki fragmentów, odhaczenie dnia, szerokości 1180/820/390, dzień i noc, brak przepełnień i błędów.
- Bez zmian: dotychczasowe plany (w tym aktywny plan użytkownika), postęp czytania, format danych i synchronizacja, edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-28 (Tytuł nowej notatki widoczny na telefonie — v879)

- **Diagnoza:** przy tworzeniu notatki na telefonie nie dawało się dodać tytułu (zgłoszenie ze zrzutem z iPhone'a): pod uchwytem okna był tylko prawie niewidoczny jasny pasek pola tytułu bez placeholdera, a od razu niżej „METADANE I KONTEKST” zajmowały cały ekran. Zreprodukowane w Chromium (telefon 390×844, UA iPhone'a) identycznie w v876, v877 i v878 — błąd istniał przed pakietami kontrastu i celów dotykowych, nie powstał w nich. Przyczyna: na wąskich ekranach siatka okna nowej notatki ma jedną kolumnę i wysokość okna; kolumna metadanych bez `min-height:0` brała wysokość swojej treści (915 px przy oknie 793 px), a kolumna tytułu i treści — jedyna z `min-height:0` i własnym przewijaniem — kurczyła się do 29 px. Autofokus pola tytułu przewijał tę ściśniętą kolumnę (scrollTop 123), więc nagłówek i etykieta „Tytuł” były nad ekranem, placeholder ucięty w pasku 29 px, a treść notatki całkowicie poza widokiem. Kolory pola były poprawne (tekst i placeholder w kolorach motywu); placeholder dodatkowo przygaszany `opacity:.75`.
- **Poprawka:** warstwa `v879-poprawki` w `index.html` — przy szerokości do 768 px okno nowej notatki przewija się jako jedna kolumna (siatka jako blok z własnym przewijaniem, obie kolumny bez osobnych pasków przewijania): najpierw nagłówek, tytuł i treść, potem metadane i przyciski. Pole tytułu min. 48 px wysokości z marginesem przewijania, placeholder bez przygaszania opacity (kontrast AA w każdym motywie). Przy otwartej klawiaturze metadane nadal ukrywają się jak dotąd (`kb-open`). Tablet bez zmian; kontrast v877 i cele dotykowe v878 bez regresji.
- **Testy:** regresja z nowym testem v879; praktyczny Chromium — otwarcie nowej notatki przy 390, 430, 820 (pion) i 1180 px, dzień i noc (oraz sepia/szałwia przy 390), pole tytułu w całości widoczne na górze okna (pomiar prostokąta i kontrastu placeholdera/tekstu), wpisanie tytułu i treści, utworzenie notatki z tytułem, brak przepełnień i błędów strony, zrzuty przed/po.
- Bez zmian: format danych, synchronizacja, import/eksport, edytor i klawiatura (mechanizm fokusu bez zmian), aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-28 (Większe cele dotykowe — v878)

- **Zakres:** pakiet 2 audytu czytelności v876 (`audyt-czytelnosci-v876.md`), zatwierdzony przez użytkownika po grafice przed/po („Zrób pakiet 2: cele dotykowe”). Tylko rozmiary obszarów trafienia; układ i kolory (pakiet 1/v877) bez zmian. Kolejne pakiety (telefon-przepełnienia, etykiety menu, skalowanie) świadomie poza tą wersją.
- **Diagnoza (pomiary v876):** pasek akcji karty notatki 36×34 px ×7 ikon bez etykiet, kropki matrycy tygodnia nawyków 24×24, zamykanie modali 27×21, czyszczenie filtra ✕ 18×18 (poniżej WCAG AA 24×24), checkbox wyboru notatki 22×22, akcje importu/eksportu 18–19 px wysokości, menu główne 44×39, akcje projektu 32×32, ptaszek dnia planu 25×23, zakładki 31–35 px, Cofnij/Ponów i A−/A+ 36×36.
- **Poprawka:** warstwa `v878-poprawki` w `index.html` — ikony paska karty 44×44 (wiersz zawija się na wąskiej karcie, kosz nadal oddzielony marginesem), kropki matrycy 36×36, dni nawyku min. 44 px wysokości, zamykanie okien 44×44, czyszczenie filtra 40×40, checkbox notatki 40×40 (pudełko 20 px), checkboxy z etykietą: cała etykieta celem dotyku min. 40 px, akcje importu/eksportu jako przyciski min. 40 px, menu główne min. 44 px wysokości (etykiety to pakiet 4), akcje projektu 40×40 z koszem oddzielonym odstępem, ptaszek planu 40×40, zakładki min. 40 px, przyciski nagłówka 44×44, chipy filtrów i przełącznik widoku min. 40 px, awatary 44 px. Dolny pasek karty nawyku (v862) i pigułka synchronizacji (v876) bez zmian.
- **Testy:** regresja z nowym testem v878; praktyczny Chromium z pomiarami `getBoundingClientRect` celów przed/po przy 1180×820, 820 (pion), 590 (dzielony) i 390 (telefon), dzień i noc, brak przepełnień poza kartę/okno i błędów strony, zrzuty przed/po.
- Bez zmian: format danych, synchronizacja, import/eksport (logika), edytor i klawiatura (fokus bez zmian), aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-27 (Czytelniejszy kontrast w dzień i w nocy — v877)

- **Zakres:** pakiet 1 audytu czytelności v876 (`audyt-czytelnosci-v876.md`), zatwierdzony przez użytkownika po grafikach przed/po („Ok działaj i zastosuj dla dnia i dostosuj do nocy”). Tylko kolory tekstu, ikon i tła; układ, rozmiary i cele dotykowe bez zmian. Kolejne pakiety (cele dotykowe, telefon, etykiety menu, skalowanie) świadomie poza tą wersją.
- **Diagnoza (pomiary v876):** wyszukiwarka w dzień — tekst 1,12:1, placeholder 1,09:1, lupa 1,10:1, Cofnij/Ponów 1,06:1 (białe reguły z `!important` wygrywały z jasną warstwą nagłówka); sepia placeholder 3,14:1, szałwia 3,60:1. `--muted` dzień 3,82/4,11/3,69:1 (tło/panel/wybór), szałwia na `--sel` 4,46:1, `--cen-text-muted` sepia 4,22:1 i szałwia 4,45:1. Puste chipy filtrów przygaszane `opacity:.42` — 2,13–2,45:1 w jasnych motywach, „Pytania” noc 1,32:1. A−/A+ noc/OLED 1,18:1, sepia 1,46:1, szałwia 1,28:1. Biały na zielonym akcencie noc/OLED 2,54:1. Kolory kategorii bez wariantów motywu: bursztyn statystyk 1,91–2,13:1, fiolet noc 2,98:1, „Dzisiaj wykonano” sepia 2,03:1 i szałwia 2,07:1 (dzień 2,18:1).
- **Poprawka:** warstwa `v877-poprawki` w `index.html` — ciemny tekst/placeholder/lupa wyszukiwarki w jasnych motywach i jasny w noc/OLED; Cofnij/Ponów i A−/A+ per motyw, wyłączone strzałki widoczne (≥3:1, bez inline `opacity:.45`); `--muted` dzień `#52665a`, sepia/szałwia i tokeny Centrum przyciemnione do ≥4,5:1; puste chipy bez przygaszania opacity, „Pytania” per motyw, aktywny chip noc/OLED z ciemnym tekstem; przycisk główny noc/OLED z ciemnym tekstem na akcencie; czerwone akcje per motyw. Tokeny `--kat-*` (niebieski/zielony/fiolet/bursztyn/pomarańcz/czerwień) w wariantach jasnym i ciemnym używane w `style-centrum.css` (kickery, statystyki serii, pigułki dashboardu, „Dzisiaj wykonano”), bursztynowe teksty planów ciemniejsze, ostrzeżenie i status synchronizacji w kolorach motywu. Własne kompozycje kolorów zachowują czytelny tekst przycisków i strzałek na kolorowym nagłówku (`buildColorCSS`).
- **Testy:** regresja z nowym testem v877; praktyczny Chromium z pomiarami kontrastu computed-style przed/po dla każdego poprawionego elementu w 5 motywach (dzień/noc/OLED/sepia/szałwia) przy 1180×820 oraz dzień/noc przy 820 (pion) i 390 (telefon), zrzuty przed/po.
- Bez zmian: format danych, synchronizacja, import/eksport, edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-27 (Pasek synchronizacji mieści się w oknie na telefonie — v876)

- **Diagnoza:** w Centrum Synchronizacji na telefonie pigułka statusu z długim komunikatem postępu („Wysyłanie zmian na Dysk Google… X MB z 50 MB (95%)”) wychodziła poza prawą krawędź okna, a tekst był ucięty (zgłoszenie ze zrzutem z iPhone'a; pasek obrazu z v875 potwierdzony jako naprawiony). Przycisk `#cenSyncGdriveNow` dziedziczy z `.btn` regułę `white-space:nowrap` bez `max-width`/`min-width`, więc długi komunikat robił go szerszym niż karta; `flex-wrap` w `.sync-card-actions` nie pomaga, bo sam przycisk nie może się zwęzić. Zreprodukowane w Chromium (telefon 390×844, mock wysyłania 48/50 MB): przycisk 404 px przy karcie 346 px, prawa krawędź 445 px przy oknie 390 px, `modalScrollWidth` 437 px. Błąd istniał przed podziałem stylów (v873): `nowrap` w `.btn` i długa etykieta postępu są starsze, a Centrum otwiera się dopiero po wczytaniu `modul-sync.js` razem ze `style-sync.css`, więc leniwe style nie były przyczyną (inaczej niż v875).
- **Poprawka:** w `style-sync.css` przyciski Centrum Synchronizacji, stopki okna i karty Dysku Google w ustawieniach mają `max-width:100%`, `min-width:0`, `white-space:normal`, `overflow-wrap:anywhere` i `min-height:40px` — długi komunikat zawija się w obrębie karty. Wiersz postępu (Centrum i ustawienia) ma klasę `.sync-progress-row`: opis zawija się, procent zostaje przy prawej krawędzi i nie kurczy się. Tytuł i opis karty też zawijają długie ciągi. Wygląd na tablecie bez zmian na gorsze; dzień i noc bez regresji.
- **Testy:** regresja 112/112 (nowy test v876), praktyczny Chromium z mockiem synchronizacji 48/50 MB (95%) — pigułka i wszystkie przyciski Centrum w karcie i oknie przy 390, 430, 820 (pion) i 1180 px, cele dotykowe co najmniej 40 px, brak poziomego przewijania okna, długi komunikat pobierania w nocy, stan bez pracy, brak błędów strony.
- Bez zmian: logika synchronizacji, token tylko w pamięci, zakres `drive.appdata`, format danych, edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-27 (Pasek narzędzi obrazu ukryty bez wybranego obrazu — v875)

- **Diagnoza:** pasek narzędzi obrazu (`#imgBar`: „Rozmiar”, suwak, oblewanie, „Podpis”, kosz) był widoczny na dole ekranu bez wybranej ilustracji (zgłoszenie ze zrzutem z iPada, tryb samolotowy, lista notatek i powiększona karteczka bez ilustracji). Elementy `#imgBar`, `#hlBar`, `#imgHandles` i `#dropCaret` istnieją w DOM od startu, a ich `display:none` przeszło w v874 do leniwego `style-obrazy.css`, ładowanego dopiero przy pierwszym użyciu narzędzi. Przed pierwszym użyciem — zwłaszcza offline, gdy plik nie może się pobrać — pasek renderował się w normalnym układzie na całą szerokość przy dolnej krawędzi. Zreprodukowane w Chromium (iPad 1180×820): świeży start v874 bez użycia narzędzi, moduł niepobrany, `#imgBar` ma `display:block`, `position:static`, prostokąt 1180×27 przy dolnej krawędzi. Loader modułu i stan zaznaczenia obrazu nie były przyczyną; po wczytaniu modułu pasek ukrywał się poprawnie.
- **Poprawka:** reguła ukrywająca `#imgBar,#hlBar,#imgHandles,#dropCaret{display:none}` wraca do rdzenia `index.html` (warstwa `v875-poprawki`), jak style wyświetlania treści. Pokazywanie działa jak dotąd przez inline `style.display` (`flex`/`block`) w module, a właściwe style narzędzi zostają w `style-obrazy.css`; kaskada bez zmian. Pasek widoczny tylko przy faktycznie wybranej ilustracji w edycji; ukryty przy starcie, na liście, w czytniku, w powiększonej karteczce bez wyboru obrazu, po zamknięciu edycji/karteczki i po odznaczeniu — także offline i przed pierwszym użyciem narzędzi.
- **Testy:** regresja 111/111 (nowy test v875), praktyczny Chromium 22/22 — reprodukcja na v874 i brak paska przy starcie/na liście/w karteczce bez ilustracji (też offline i przed pierwszym użyciem narzędzi), pasek po dotknięciu ilustracji w edycji i znikanie po odznaczeniu/zamknięciu, wstawienie obrazu i kolorowanie jak w v874, dzień/noc, tablet/pion/telefon, brak błędów strony.
- Bez zmian: format danych, synchronizacja, import/eksport, edytor i klawiatura, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-27 (Podział monolitu, etap 7: narzędzia obrazów i kolorowanie poza startem — v874)

- **Zakres (etap 7, ostatni etap planu podziału monolitu):** pasek narzędzi obrazu (rozmiar/oblewanie/podpis/obrót), przenoszenie i bezpośrednie przeciąganie ilustracji, wstawianie i kompresja zdjęć, odtwarzacze audio/wideo, wstawianie multimediów i dokumentów, dyktafon oraz kolorowanie zaznaczeń wydzielone z `index.html` do `modul-obrazow.js` (69 618 B), ładowanego leniwie przy pierwszym użyciu narzędzi, razem ze `style-obrazy.css` (7 535 B). Adresy z wersją (`?v=v874`, zgodne z `APP_BUILD`), lista OPTIONAL w `sw.js` — po pierwszym użyciu narzędzia działają offline, także po kolejnych aktualizacjach. `index.html`: 2 720 850 → 2 659 656 B (−61 194 B). Cały podział: plik startowy z 3 590 KB (v865) do 2 660 KB.
- **Edytor i klawiatura bez zmian:** w rdzeniu zostają `toggleEdit`, `sanitize`, `htmlToPlain`, `captureRange`, `caretRangeFromPoint` (rysik), zapis przy `focusout`, wklejanie tekstu (natychmiastowe, bez ładowania modułu), `const hlBar` oraz konstruktor odtwarzacza (sanitize buduje odtwarzacze już przy starcie dla notatek z audio/wideo; zdarzenia odtwarzacza podpina moduł). Zaczepy nie ruszają fokusu ani zaznaczenia (mechanizm v856–v858 nietknięty); wejście w edycję notatki doczytuje moduł w tle, zaznaczenie tekstu w czytniku ładuje kolorowanie, notatka z odtwarzaczem doczytuje moduł przy wyświetleniu. Pierwsze użycie bez internetu pokazuje czytelny komunikat po polsku i nic nie zmienia w notatce; ponowna próba jest możliwa.
- **Style:** reguły paska obrazu, uchwytów, palety kolorowania i przeciągania w `style-obrazy.css`, wstawiane przed warstwą `#soft-visual-refresh` jak w v873, więc późne warstwy poprawek nadal wygrywają. Style wyświetlania treści (`mark.hl*`, `note-figure`, odtwarzacz w liście) zostają w rdzeniu — istniejące notatki wyglądają jak dotąd od startu.
- **Pomiary** (Chromium 1180×820, UA iPada, CPU ×4, syntetyczna duża baza notatek z etykietami, mediana): ciepły start 6 171 → 5 794 ms (różnica w granicach szumu przy obciążonej maszynie pomiarowej, bez mierzalnego skrócenia w symulacji), cache urządzenia 2 985 707 → 2 924 513 B. Zysk etapu to mniejszy plik startowy i mniejsze aktualizacje.
- **Testy:** regresja 110/110 (nowy test v874), praktyczny Chromium 26/26 — start bez modułu i stylów narzędzi, notatka z ilustracją i kolorem renderuje się bez modułu, zaznaczenie ładuje kolorowanie (paleta computed-style jak v873), kolorowanie z zapisem, pisanie i wklejanie tekstu, wstawienie obrazu z kompresją i paskiem (computed-style jak v873), wyrównanie, odtwarzacz audio, dyktafon, sekcje poprzednich etapów bez regresji (nawyki, plany, synchronizacja, import, mapa), noc, narzędzia offline po pierwszym użyciu, komunikat przy pierwszym użyciu bez sieci i ponowna próba, telefon i pion, brak błędów strony.
- Bez zmian: format danych, synchronizacja, import/eksport, style sekcji z v873, aktualizacja po zgodzie użytkownika (bez `skipWaiting`). Podział monolitu zakończony; kolejne prace osobno, po decyzji.

## 5.0 — 2026-12-27 (Podział monolitu, etap 6: style sekcji poza startem — v873)

- **Zakres (etap 6 planu podziału monolitu):** style sekcji wydzielonych wcześniej do modułów JS przeniesione z `index.html` do osobnych plików CSS ładowanych razem z modułem sekcji przy pierwszym wejściu: `style-centrum.css` (142 325 B, cele/nawyki/statystyki/organizator Centrum), `style-plany.css` (49 774 B), `style-pliki.css` (20 817 B, import/eksport/kopia/Centrum bezpieczeństwa), `style-mapy.css` (12 984 B, mapa myśli/historia wersji/różnice) i `style-sync.css` (4 405 B, Centrum Synchronizacji). Adresy z wersją (`?v=v873`, zgodne z `APP_BUILD`), lista OPTIONAL w `sw.js` — po pierwszym użyciu sekcje działają offline, także po kolejnych aktualizacjach. `index.html`: 2 916 989 → 2 720 850 B (−196 139 B).
- **Rdzeń bez zmian:** style powitania (w tym karta tekstu dziennego, mini-karty nawyków i karta aktywnego planu), listy notatek, wyszukiwarki, edytora, nagłówka, motywów i powłoki Centrum zostają w `index.html`, więc pierwszy ekran nie miga (bez FOUC) i nie pobiera stylów sekcji przy starcie.
- **Kaskada:** pliki sekcji są wstawiane przed warstwą `#soft-visual-refresh`, więc późne warstwy poprawek v850–v872 (m.in. dropdown wyszukiwania v861, pasek karty nawyku v862, motywy v859, czytnik v872) nadal wygrywają tam, gdzie wygrywały; kolejność reguł wewnątrz każdego pliku sekcji jest oryginalna. Motywy dzień/noc/OLED/sepia/szałwia i własne kolory (`#colorOverrides`) bez regresji.
- **Pomiary** (Chromium 1180×820, UA iPada, CPU ×4, syntetyczna duża baza notatek z etykietami, mediana): ciepły start 4 550 → 4 477 ms (różnica w granicach szumu, bez mierzalnego skrócenia w symulacji), cache urządzenia 3 181 846 → 2 985 707 B. Zysk etapu to mniejszy plik startowy i mniejsze aktualizacje.
- **Testy:** regresja 109/109 (nowy test v873), praktyczny Chromium 18/18 — start bez stylów sekcji, powitanie/nawyki/plany z computed-style identycznym jak v872 (zrzuty przed/po), widok roku nawyków, Centrum Synchronizacji, import, mapa myśli, dzień i noc, tablet/pion/telefon, sekcje offline po pierwszym użyciu, brak błędów strony.
- Bez zmian: format danych, synchronizacja, import/eksport, edytor i klawiatura, obrazy (etap 7), aktualizacja po zgodzie użytkownika (bez `skipWaiting`). Kolejny etap podziału osobno, po decyzji.

## 5.0 — 2026-12-26 (Notatka na pełnym ekranie w motywie aplikacji — v872)

- **Diagnoza:** tło czytnika (`data-reader-theme`, klucz `jwsReaderTheme`) było niezależne od motywu aplikacji i zapisane na stałe. Przy domyślnym „Aplikacja" pełny ekran był ciemny w nocy, ale raz wybrane w czytniku jasne tło („Dzień") zostawało jasne także po zmianie motywu aplikacji na noc/OLED — cała aplikacja ciemna, notatka na pełnym ekranie jasna. Zreprodukowane w Chromium (iPad 1180×820 i telefon 390×844): motyw aplikacji `dark`/`oled` + zapisane tło czytnika `light` = powierzchnia czytnika `rgb(255,255,255)`; przy tle „Aplikacja" ta sama notatka miała `rgb(21,21,23)`. Nadpisania kolorów (`#colorOverrides`, v859) i własny kolor notatki nie były przyczyną.
- **Poprawka:** zmiana motywu aplikacji (menu, ustawienia, system w trybie „jak w systemie", także ponowny wybór tego samego motywu) ustawia tło czytnika na „Aplikacja", więc pełny ekran notatki respektuje motyw: noc/OLED ciemny, dzień jasny, sepia/szałwia w swoich odcieniach — także przy już otwartej notatce. Po aktualizacji zapisane wcześniej osobne tło czytnika jest jednorazowo ustawiane na „Aplikacja", żeby jasny ekran nie wracał bez przełączania motywu. Osobne tło nadal można wybrać w czytniku (Aa → Tło czytnika, np. sepia tylko do czytania); obowiązuje do kolejnej zmiany motywu aplikacji.
- **Własny kolor notatki:** na pełnym ekranie kolor tła notatki pokazuje się jako odcień zmieszany z tłem czytnika (`color-mix` 90% tła czytnika + 10% koloru notatki) — w nocy przygaszony ciemny wariant zamiast jasnego pastelu, tekst w kolorze motywu; dolny pasek czytnika w tym samym odcieniu. Wcześniej kolor notatki na pełnym ekranie znikał całkowicie (przezroczysta karta).
- **Testy:** regresja 108/108 (nowy test v872), praktyczny Chromium 26/26 — motywy noc/OLED/dzień/sepia/szałwia × pełny ekran (tablet, telefon, pion), zapisane jasne tło czytnika po aktualizacji, przełączenie motywu przy otwartej notatce, osobne tło czytnika do kolejnej zmiany motywu, notatka z własnym jasnym kolorem w nocy i w dzień, kontrast tekstu, brak błędów strony.
- Bez zmian: format danych, synchronizacja, import/eksport, edytor i klawiatura, etapy podziału monolitu (etap 6 — style — przesuwa się na v873), aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-26 (Podział monolitu, etap 5: cele, nawyki i statystyki Centrum poza startem — v871)

- **Zakres (etap 5 planu podziału monolitu):** silnik celów i nawyków (katalog szablonów, karty, kalendarz Miesiąc/Rok z v861, edycja celu, stoper skupienia), dashboard Centrum poza powitaniem, studium osobiste, organizator, statystyki i podstrony Centrum (projekty, kolejka, skrzynka, ostatnie, bezpieczeństwo) wydzielone z `index.html` do `modul-centrum.js`, ładowanego leniwie przy pierwszym wejściu w widok Centrum poza powitaniem. Adres modułu z wersją (`?v=v871`, zgodny z `APP_BUILD`). `index.html`: 3 123 873 → 2 913 542 B (−210 331 B); moduł 219 115 B.
- **Powitanie i historia bez zmian:** odczyt i zapis celów z historią (`c.history`, klucze `CentrumCele_v1` / `jw_centr_cele_v1`), mini-karty nawyków na ekranie powitalnym, oznaczanie dnia nawyku (synchronizacja czytania z planów) i dolny pasek karty (v862) działają jak dotąd; format historii, synchronizacja i kopia bez zmian, widok roku pokazuje przeszłość od razu. Aktywny stoper skupienia zapisany w pamięci doczytuje moduł w tle po starcie.
- **Offline:** po pierwszym użyciu moduł jest w cache urządzenia (lista OPTIONAL w `sw.js`) i działa offline, także po kolejnych aktualizacjach. Pierwsze otwarcie bez internetu pokazuje placeholder z przyciskiem ponownej próby i czytelny komunikat po polsku.
- **Pomiary** (Chromium 1180×820, UA iPada, CPU ×4, syntetyczna duża baza notatek z etykietami i nawykami z historią, mediana): ciepły start 4 511 → 4 531 ms (różnica w granicach szumu, bez mierzalnego skrócenia w symulacji), cache urządzenia 3 388 730 → 3 178 399 B. Zysk etapu to mniejszy plik startowy i mniejsze aktualizacje.
- **Testy:** regresja 107/107 (nowy test v871), praktyczny Chromium 26/26 — start bez modułu, powitanie z mini-kartami, karty i oznaczanie dziś, kalendarz Miesiąc/Rok z historią, edycja celu, dashboard i podstrony, plany i Centrum Synchronizacji bez zmian, nawyki offline po pierwszym użyciu, komunikat przy pierwszym otwarciu offline, telefon 390 px, pion 820 px i motyw ciemny, brak błędów strony.
- Bez zmian: style (etap 6), obrazy (etap 7), plany czytania, synchronizacja, import/eksport, edytor i klawiatura, karta tekstu dziennego, aktualizacja po zgodzie użytkownika (bez `skipWaiting`). Kolejne etapy podziału osobno, po decyzji.

## 5.0 — 2026-12-26 (Podział monolitu, etap 4: plany czytania poza startem — v870)

- **Zakres (etap 4 planu podziału monolitu):** widoki planów czytania (czytanie aktywnego planu, ekran dnia, lista dni, statystyki, kalendarz, wybór i zarządzanie planami) oraz system przypomnień o czytaniu (pętla, modal ustawień, powiadomienia) wydzielone z `index.html` do `modul-planow.js`, ładowanego leniwie przy pierwszym wejściu w widok planu / otwarciu przypomnień, razem z danymi planu „Życie i służba Jezusa” (`jesus-plan-data.js` też poza startem, wcześniej w precache). Adres modułu z wersją (`?v=v870`, zgodny z `APP_BUILD`); dane Jezusa bez wersji, więc po aktualizacji przenoszą się ze starego cache i offline działa od razu. `index.html`: 3 188 055 → 3 123 873 B (−64 182 B); moduł 76 730 B; pliki startowe razem lżejsze o ok. 171 KB (z danymi Jezusa 106 888 B poza startem).
- **Powitanie bez zmian:** kanon, generatory planów, odczyt postępu i podsumowanie aktywnego planu na ekranie powitalnym (dzień X z Y, pierścień, fragment na dziś/jutro, seria, oznaczanie dnia) zostają w rdzeniu i działają bez pobierania modułu. Gdy aktywny plan to „Życie i służba Jezusa”, same dane tego planu doczytują się w tle po starcie i powitanie się odświeża.
- **Przypomnienia:** małe zaczepy w rdzeniu (klucze, konfiguracja, czy włączone, oznaczanie dzisiejszego czytania i synchronizacja z nawykami). Gdy przypomnienia są włączone, moduł doczytuje się w tle po starcie, żeby pętla przypomnień działała jak dotąd; wyłączone nie obciążają startu.
- **Offline:** po pierwszym użyciu moduł i dane Jezusa są w cache urządzenia (lista OPTIONAL w `sw.js`) i działają offline, także po kolejnych aktualizacjach. Pierwsze otwarcie bez internetu pokazuje placeholder z przyciskiem ponownej próby i czytelny komunikat po polsku.
- **Pomiary** (Chromium 1180×820, UA iPada, CPU ×4, syntetyczna duża baza notatek z etykietami i aktywnym planem czytania, mediana): ciepły start 4 644 → 4 679 ms (różnica w granicach szumu, bez mierzalnego skrócenia w symulacji), cache urządzenia 3 559 800 → 3 388 730 B. Zysk etapu to mniejszy plik startowy i mniejsze aktualizacje.
- Bez zmian: format danych planów, historii i synchronizacji, nawyki/statystyki (etap 5), style, obrazy, synchronizacja, import/eksport, edytor i klawiatura, karta tekstu dziennego, aktualizacja po zgodzie użytkownika (bez `skipWaiting`). Kolejne etapy podziału osobno, po decyzji.

## 5.0 — 2026-12-26 (Podział monolitu, etap 3: synchronizacja poza startem — v869)

- **Zakres (etap 3 planu podziału monolitu):** synchronizacja plikowa (plik uzgadniania iCloud/OneDrive, okno sporów) i automatyczna synchronizacja z Dyskiem Google wraz z Centrum Synchronizacji wydzielone z `index.html` do `modul-sync.js`, ładowanego leniwie przy pierwszym wejściu w Centrum Synchronizacji / ustawienia synchronizacji. Adres z wersją (`?v=v869`, zgodny z `APP_BUILD`), więc po aktualizacji stary moduł nie przenosi się ze starego cache. `index.html`: 3 314 018 → 3 186 985 B (−127 033 B); moduł 137 882 B.
- **Auto-sync bez zmian:** gdy synchronizacja jest włączona, moduł doczytuje się w tle po starcie / po zmianie / po powrocie do aplikacji i uzgadnia jak dotąd, bez blokowania pierwszego ekranu; gdy jest wyłączona, przy starcie się nie pobiera. W rdzeniu zostały małe zaczepy: kropka statusu liczona z flag, `syncNowyUid`, nazwa urządzenia.
- **Logowanie Google (lekcja v851):** biblioteka GIS nadal ładuje się wyprzedzająco po otwarciu Centrum Synchronizacji, przed kliknięciem „Połącz”, więc okno logowania otwiera się w ramach gestu użytkownika. Token tylko w pamięci, zakres `drive.appdata`, każdy użytkownik na własnym koncie; wysyłka kawałkami 2 MiB z wznawianiem i postępem (v855) bez zmian.
- **Offline:** po pierwszym użyciu moduł jest w cache urządzenia (lista OPTIONAL w `sw.js`) i działa offline, także po kolejnych aktualizacjach. Pierwsze otwarcie bez internetu pokazuje czytelny komunikat po polsku i pozwala ponowić próbę.
- **Pomiary** (Chromium 1180×820, UA iPada, CPU ×4, syntetyczna duża baza notatek z etykietami, mediana): ciepły start 4 609 → 4 522 ms (różnica w granicach szumu), cache urządzenia 3 685 763 → 3 559 800 B. Zysk etapu to mniejszy plik startowy i mniejsze aktualizacje.
- Bez zmian: format danych/kopii/synchronizacji, import/eksport .jwlibrary (v868), edytor i klawiatura (v856–v858), ekran powitalny, lista, wyszukiwarka, moduły plików i map, aktualizacja po zgodzie użytkownika (bez `skipWaiting`). Kolejne etapy podziału osobno, po decyzji.

## 5.0 — 2026-12-26 (Przypisany werset w eksporcie do JW Library — v868)

- **Diagnoza:** funkcja „Przypisz werset" działała, ale eksport `.jwlibrary` dla notatki już istniejącej w kopii podstawowej aktualizował tylko tytuł i treść (`UPDATE Note SET Title, Content, LastModified`), bez `LocationId/BlockType/BlockIdentifier`. Werset przypisany notatce pochodzącej z JW Library nie przenosił jej więc pod ten werset po przywróceniu kopii; dla notatek nowych wobec kopii działało to od dawna. Luka starsza niż podział monolitu (v866/v867 jej nie wprowadziły).
- **Naprawa (`modul-plikow.js`):** wspólny pomocnik `polozenieNotatki` (werset: `BlockType=2`, rozdział/akapit publikacji: `BlockType=1`, brak miejsca: luźna notatka) używany przy wstawianiu i aktualizacji; aktualizacja istniejącej notatki (`n.ed` albo ręczne przypisanie `n.pw`) zapisuje też położenie, a usunięcie przypisania je zdejmuje. Notatki przy podkreśleniu (`UserMarkId`) mają położenie nietknięte — aktualizują się tylko tytuł i treść, żeby nie zerwać powiązania z podkreśleniem.
- **Uwaga o numeracji:** w planie podziału monolitu v868 był etapem synchronizacji; ta naprawa zajmuje numer v868, więc etapy podziału przesuwają się o jeden (synchronizacja będzie v869).
- Bez zmian: format danych aplikacji i kopii, import z JW Library (ochrona miejsc ręcznych `pw`), synchronizacja Google Drive, edytor i klawiatura, etapy podziału, aktualizacja po zgodzie użytkownika (bez `skipWaiting`).

## 5.0 — 2026-12-26 (Podział monolitu, etap 2: mapy, wersje i różnice poza startem — v867)

- **Zakres (etap 2 planu podziału monolitu):** mapa myśli (Karty Flow), mapa tematów, okno historii wersji notatki z porównaniem różnic słowo w słowo oraz rozstrzyganie różnic po wczytaniu kopii z JW Library wydzielone z `index.html` do `modul-map.js`, ładowanego leniwie przy pierwszym wejściu w któryś z tych widoków. Adres z wersją (`?v=v867`, zgodny z `APP_BUILD`), więc po aktualizacji stary moduł nie przenosi się ze starego cache. `index.html`: 3 418 868 → 3 312 171 B (−106 697 B); moduł 111 115 B.
- **Offline:** po pierwszym użyciu moduł jest w cache urządzenia (lista OPTIONAL w `sw.js`) i działa offline, także po kolejnych aktualizacjach. Pierwsze otwarcie bez internetu pokazuje czytelny komunikat po polsku i pozwala ponowić próbę; rozstrzyganie różnic bez modułu niczego nie zastępuje po cichu (jak anulowanie okna).
- **W rdzeniu zostały** zaczepy wejść modułu oraz zapis historii wersji (`saveVersion`, magazyn wersji w IndexedDB, migracja starej historii) — woła go zapis notatki także przed pierwszym otwarciem widoku historii, więc wersje odkładają się jak dotąd.
- Bez zmian: format danych IndexedDB/kopii/synchronizacji, synchronizacja Google Drive (token tylko w pamięci, `drive.appdata`), edytor i klawiatura (v856–v858), ekran powitalny z kartą tekstu dziennego, lista, wyszukiwarka, moduł plików z v866, aktualizacja po zgodzie użytkownika (bez `skipWaiting`), poprawki v850–v866. Kolejne etapy podziału osobno, po decyzji.

## 5.0 — 2026-12-26 (Podział monolitu, etap 1: import/eksport/kopia poza startem — v866)

- **Zakres (etap 1 planu podziału monolitu):** import (.jwlibrary, Notatki Apple, inteligentny import PDF/Word/zdjęć), eksport (.jwlibrary, Word/PDF/Markdown, udostępnianie ze stylem), kopia zapasowa (JSON, chmura, scalanie) i Centrum bezpieczeństwa danych wydzielone z `index.html` do `modul-plikow.js`, ładowanego leniwie przy pierwszym wejściu w funkcję plikową, razem z `export-engine.js` (wcześniej przy każdym starcie). Adresy z wersją (`?v=v866`, zgodne z `APP_BUILD`), więc po aktualizacji stary moduł nie przenosi się ze starego cache.
- **Offline:** po pierwszym użyciu moduł i silnik eksportu są w cache urządzenia (lista OPTIONAL w `sw.js`, cache-first z zapisem przed odpowiedzią jak w v865) i działają offline, także po kolejnych aktualizacjach. Pierwsze otwarcie bez internetu pokazuje czytelny komunikat po polsku i pozwala ponowić próbę po połączeniu.
- **W rdzeniu zostały** menu Plik, zaczepy wejść modułu oraz małe pomocniki używane poza modułem (`saveFile`, `openUrlJWL` z przechwytywaniem `jwl-ref`, `assignVerse`, `exportMetaLine`, limity kopii, uchwyt pliku kopii) — treść bez zmian.
- Bez zmian: format danych IndexedDB/kopii/synchronizacji, synchronizacja Google Drive (token tylko w pamięci, `drive.appdata`), edytor i klawiatura (v856–v858), ekran powitalny z kartą tekstu dziennego, lista, wyszukiwarka, aktualizacja po zgodzie użytkownika (bez `skipWaiting`), poprawki v850–v865. Kolejne etapy podziału osobno, po decyzji.

## 5.0 — 2026-12-26 (Lżejszy start i mniejsze aktualizacje — v865)

- **Pomiary (Chromium, widok tabletu 1180×820, UA iPada, CPU ×4, syntetyczna duża baza notatek z etykietami, mediana):** ciepły start do ukrycia ekranu ładowania ok. 4,6 s, z czego parsowanie `index.html` (3,59 MB) ok. 2,0 s, odczyt notatek z IndexedDB ok. 1,5 s, sanityzacja ok. 0,7 s, pierwszy render ok. 0,6 s. Instalacja/aktualizacja pobierała precache 9,99 MB, a cache urządzenia zajmował 13,58 MB, bo `index.html` był zapisany dwa razy (`./index.html` i `./`).
- **Poprawka (service worker):** w precache CORE zostaje tylko to, co potrzebne do startu offline (ok. 3,9 MB). Audio ambient (3,81 MB), grafiki lasu (1,15 MB), biblioteki importu .jwlibrary JSZip + sql.js (0,80 MB) i ikona 1024 przeszły do OPTIONAL: zapisują się przy pierwszym użyciu (cache-first) i przy aktualizacji są przenoszone ze starego cache do nowego, więc offline po pierwszym użyciu działa jak dotąd. Usunięto duplikat `index.html` pod `./` (nawigacja offline sięga po wpis `./index.html`).
- **Poprawka (boot):** notatki i etykiety oraz trzy odczyty meta czytane równolegle (`Promise.all`) zamiast po kolei.
- Bez zmian: format danych IndexedDB/kopii/synchronizacji, aktualizacja po zgodzie użytkownika (bez `skipWaiting`), token Google tylko w pamięci, zakres `drive.appdata`, poprawki v850–v864. Podział monolitu `index.html` nadal odłożony jako osobny etap.

## 5.0 — 2026-12-25 (Tekst dzienny w JW Library — v864)

- **Zmiana:** przycisk karty tekstu dziennego otwiera teraz aplikację JW Library na tekst dzienny z bieżącego dnia, zamiast strony Biblioteki Internetowej. Link ma format przycisku Udostępnij z JW Library: `https://www.jw.org/finder?srcid=jwlshare&wtlocale=P&prefer=lang&alias=daily-text&date=RRRRMMDD` i jest otwierany tym samym mechanizmem co odnośniki biblijne w notatkach (klasa `jwl-ref` → `openUrlJWL`, na iPadzie/iPhonie bezpośrednie przejście, które system przekierowuje do JW Library). Obok mały link zapasowy „strona jw.org” prowadzi do dzisiejszego tekstu na wol.jw.org, gdyby aplikacji nie było na urządzeniu.
- Bez zmian: format danych, zapis wklejonego wersetu, ciężki start nadal odłożony.

## 5.0 — 2026-12-25 (Tekst dzienny — v863)

- **Nowa funkcja:** karta „Tekst dzienny” na ekranie powitalnym. Przycisk otwiera dzisiejszy tekst w Bibliotece Internetowej Strażnicy (wol.jw.org/pl/wol/dt/r12/lp-p/RRRR/M/D). Automatyczne pobieranie treści do aplikacji jest technicznie zablokowane: wol.jw.org nie wysyła nagłówków CORS (sprawdzone 2026-12-25 z Origin GitHub Pages), a CSP aplikacji nie dopuszcza connect-src do jw.org. Dlatego werset wkleja użytkownik — zapisuje się lokalnie per dzień (`jw_tekst_dzienny_v1`), offline widać ostatni zapisany z datą, a komentarz czyta się w JW Library / na jw.org (zakres bezpieczny prawnie, bez kopiowania publikacji do aplikacji).

## 5.0 — 2026-12-25 (Dolny pasek karty nawyku — v862)

- **Przyczyna:** dolny pasek karty celu/nawyku (`.cenCelActionsRow`) składa się z przycisku głównego, stopera, kalendarza 📅 (od v861) i menu •••. Przycisk główny miał `flex:1` i `white-space:nowrap`, ale bez `min-width:0`, więc nie mógł zwęzić się poniżej szerokości etykiety; przyciski boczne miały `flex-shrink:0`. Po zaznaczeniu wykonania etykieta rośnie z „Wykonaj dziś” do „✓ Dzisiaj wykonano” i suma szerokości przekraczała kartę — przycisk ••• był ucinany na prawej krawędzi (zrzut użytkownika, v861, iPad poziomo, 3 karty w rzędzie). Ten sam mechanizm dotyczył dłuższych etykiet innych kart: „↺ Przywróć do aktywnych”, „✓ Cel osiągnięty (x/y)”, „Oznacz jako ukończone”.
- **Poprawka (warstwa `v862-poprawki`):** przycisk główny `flex:1 1 auto; min-width:0` z przycinaniem etykiety wielokropkiem tylko w skrajnie wąskiej karcie, węższe przyciski boczne (`padding:0 9px`), mniejszy odstęp (`gap:6px`), wszystkie przyciski paska 40 px wysokości (było 36/34 px) — lepsze cele dotykowe. Etykiety bez zmian.
- Bez zmian: format danych, synchronizacja, ciężki start nadal odłożony.

## 5.0 — 2026-12-25 (Wyszukiwanie na wierzchu i rok w nawykach — v861)

- **Dropdown wyszukiwania (przyczyna):** `#searchSug` ma `z-index:60`, ale mieszka w nagłówku, który miał `z-index:20` i `isolation:isolate` — cały nagłówek wraz z dropdownem był więc rysowany poniżej paska bocznego (`#modernSidebar` `z-index:100`), a lewa krawędź listy ostatnich wyszukiwań chowała się za paskiem ikon. Objaw ze zrzutu użytkownika (v860, iPad poziomo).
- **Poprawka:** nagłówek podniesiony nad pasek (`header{z-index:101}`, `header #searchSug{z-index:102}` w warstwie `v861-poprawki`). Pasek zaczyna się pod nagłówkiem, więc układ się nie zmienia; drawer ≤900 px (`z-index:10005`), backdrop i modale nadal są wyżej. Inne dropdowny nagłówka (`#dropdown`, `#motywMenu`, `#colorMenu`) mają `z-index:100020` i problemu nie miały.
- **Nawyki — historia już była:** wykonane dni zapisują się od dawna w `c.history` (`{"RRRR-MM-DD": true}`) w celach (`CentrumCele_v1`), jadą z synchronizacją i kopią zapasową; widok miesiąca istniał w modalu kalendarza, ale był schowany w menu karty. Format danych bez zmian, bez migracji — widok roku pokazuje też przeszłe miesiące.
- **Widok roku:** przełącznik Miesiąc / Rok w kalendarzu nawyku; rok to siatka 12 mini-miesięcy (dzień wykonany = kolor nawyku, brak = pusta komórka, dziś = obwódka, przyszłość przygaszona), licznik X/Y każdego miesiąca, nawigacja poprzedni/następny/bieżący rok, podsumowanie: wykonane dni z dni, które minęły w roku, procent, bieżąca i najdłuższa seria, łączna liczba dni. Dotknięcie miesiąca otwiera jego widok miesiąca. Na karcie nawyku doszedł widoczny przycisk 📅 otwierający kalendarz.
- Bez zmian: format danych, synchronizacja, ciężki start nadal odłożony.

## 5.0 — 2026-12-24 (Pasek boczny w dzielonym ekranie — v860)

- **Przyczyna:** handler kliknięcia ikony/marki `#sidebarBrand` wołał `toggleSidebar()` tylko przy `window.innerWidth > 900`. Przy ≤900 px (Split View/Slide Over/telefon) pasek jest wysuwanym drawerem (`body.mobile-sidebar-open`), a kliknięcie ikony JW było ignorowane — drawer zostawał otwarty i zasłaniał treść pod spodem. Objaw zreprodukowany w Chromium przy 590 px: po dotknięciu ikony drawer nadal otwarty (280 px), backdrop aktywny.
- **Poprawka u źródła:** przy ≤900 px dotknięcie ikony JW zamyka drawer (`toggleMobileSidebar(false)`), odsłaniając treść — odpowiednik zwężenia paska z pełnego ekranu. Ten sam podział dotyczy skrótu Ctrl/Cmd+B. Przy >900 px zachowanie bez zmian (zwijanie/rozwijanie), etykieta wersji nadal otwiera historię zmian, przycisk zamykania i backdrop działają jak dotychczas, a resize przez próg 900 px nie zostawia zawieszonej nakładki.
- **Stan zwinięty a drawer:** reguła zwiniętego paska (`transform:none !important`) wygrywała z wysunięciem drawera, więc po zwinięciu paska na szerokim oknie i zwężeniu do ≤900 px pasek zostawał na ekranie mimo zamkniętego drawera. Przy ≤900 px zamknięty drawer jest teraz zawsze wysunięty poza ekran, a otwarty pokazuje się niezależnie od stanu zwinięcia (z widocznym przyciskiem zamykania).
- Bez zmian: format danych i zapisane ustawienia.

## 5.0 — 2026-12-23 (Tryb dzienny po trybie nocnym — v859)

- **Przyczyna (zreprodukowana w Chromium, widok telefonu 390×844):** `setTheme()`/`applyTheme()` zmieniały tylko `data-theme`, ale nie przeliczały nadpisań kolorów `#colorOverrides`. Przy własnej kompozycji z zabarwieniem tła (tint) ciemny wariant wpisywał ciemne `--bg`/`--panel`/`--sel` i `body,main{background:ciemny tint !important}`; po przełączeniu na „Dzień” te reguły zostawały — menu jaśniało, a tło, kolumny i notatki były szarociemne. Bez własnych kolorów objaw nie występował. `colorScheme` też zostawał z poprzedniego motywu (ustawiany tylko w skrypcie startowym w `<head>`).
- **Poprawka u źródła:** `applyTheme()` — wspólna droga menu Wygląd, ustawień i motywu systemowego (`mqDark`) — po ustawieniu motywu aktualizuje `colorScheme`, usuwa ewentualny zaległy motyw czytnika spoza czytnika (`data-reader-theme` na `html`/`body`, gdy czytnik zamknięty) i woła `applyColors()`, które przelicza nadpisania, tło `html` i kolor paska stanu dla nowego motywu.
- Bez zmian: format danych, zapisane ustawienia i kompozycja użytkownika — działa teraz w obu motywach.

## 5.0 — 2026-12-23 (Rozrusznik sesji pisania na iPadzie — v858)

- **Przyczyna (potwierdzona raportem [2A] z v857):** wszystkie warstwy v857 wykonały się (blur przy ukryciu, przycisk po powrocie, `focusin` w geście dotknięcia), a mimo to żaden `keydown` z klawiatury Bluetooth nie dotarł do aplikacji. Automatyczny zapis wykluczony: szkic, historia i `commitLiveEdit` nie ruszają fokusu ani DOM edytora, a po kliknięciu „Wznów pisanie” nie było zapisu ani `focusout`. Sesja wejścia UIKit jest przywiązana do tożsamości węzła `.ncontent`; blur+focus tego samego elementu jej nie resetuje.
- **Rozrusznik sesji:** klik „Wznów pisanie” synchronicznie w geście użytkownika fokusuje prawdziwą `<textarea>` (2×2 px, font 16 px, bez `inputmode`), co wymusza reset delegata wejścia (`reloadInputViews`). Rozrusznik znika po transferze fokusu (ok. 120–270 ms).
- **Wymiana węzła edytora:** po ~120 ms edytor (`.ncontent`/`#nnContent`, tytuł `.ntitle`; `#nnTitle` bez wymiany) jest wymieniany na świeży klon o tej samej treści, z przeniesieniem historii cofania, referencji i scrolla. Fokus i kursor/zaznaczenie odtwarzane są raz, bez podwójnego `focus()` z `ustawKursorOffset`.
- **Przycisk do pierwszego znaku:** stan wznowienia nie jest już czyszczony przy `focusin`; przycisk zostaje do pierwszego `keydown`/`input`, a drugie kliknięcie powtarza sekwencję. Fallback zombie uruchamia tę samą sekwencję zamiast samego blur/focus.
- **Diagnostyka [2A]:** markery `kb858-starter-focus`, `kb858-node-replaced`, `kb858-transfer`, `kb858-first-keydown` oraz `kb-autosave` przy zapisach podczas edycji.
- Bez zmian: format danych i kopii zapasowych, zapis szkicu przy ukryciu, blur przy ukryciu i przycisk z v857.

## 5.0 — 2026-12-23 (Wznowienie pisania na iPadzie po przełączeniu aplikacji — v857)

- **Przyczyna (potwierdzona raportem [2A] z v856):** samo usunięcie mostu klawiatury nie wystarczyło. Po powrocie z innej aplikacji edytor nadal był aktywny w DOM (brak `focusout`/`focusin`), dotknięcia tekstu nie wywoływały `focusin` (brak przejścia fokusu) i nie docierał żaden `keydown` z klawiatury Bluetooth — „zombie input session” WebKit/UIKit. Pomagało tylko usunięcie aplikacji z tła.
- **Czyste zamknięcie sesji przy ukryciu:** na iOS/iPadOS, gdy aktywna jest edycja istniejącej notatki albo okno nowej notatki, przy `visibilitychange` hidden i `pagehide` aplikacja po zapisie szkicu i stanu (pole, offset kursora/zaznaczenia, scroll) robi `blur()` aktywnego pola (`.ncontent`, `.ntitle`, `#nnContent`, `#nnTitle`) i ustawia flagę wymagającą wznowienia. `focusout` zapisuje treść przez `commitLiveEdit`; edycja zostaje otwarta.
- **Przycisk „Wznów pisanie” po powrocie:** niczego nie fokusujemy programowo. Przycisk (min. 44 px, nad dolną belką, motywy jasny/ciemny/OLED) pokazuje się tylko, gdy flaga jest ustawiona; klik synchronicznie w geście użytkownika fokusuje pole i odtwarza kursor/zaznaczenie z zapisanego offsetu (`ustawKursorOffset`, dla `#nnTitle` `setSelectionRange`). Dotknięcie tekstu działa natywnie jako pierwszy fokus — `focusin` czyści flagę i chowa przycisk. Przycisk znika też po zamknięciu edycji/notatki.
- **Fallback zombie:** gdy flaga jest ustawiona, a dotknięcie nie wywołało przejścia fokusu (element był już aktywny przy `pointerdown` i od powrotu nie było `focusin`), klik na polu wymusza `blur()` i po ~90 ms `focus()` z odtworzeniem kursora. Bez flagi zaznaczanie tekstu działa jak dotychczas.
- **Bez mutacji atrybutów aktywnego pola przy powrocie:** autokorekta/lang/spellcheck oraz `userSelect`/`pointerEvents`/`inert`/`aria-disabled` ustawiane są tylko, gdy wartość faktycznie się różni.
- **Diagnostyka [2A]:** nowe markery `kb-hide-blur`, `kb-return`, `kb-resume-button`, `kb-resume-click-blurfocus` pokazują, która warstwa zadziałała.
- Bez zmian: format danych i kopii zapasowych, zapis szkicu przy ukryciu, odblokowywanie wiszących akcji. Rozrusznik textarea w geście świadomie odłożony na ewentualną v858, gdyby v857 nie zadziałała na urządzeniu.

## 5.0 — 2026-12-23 (Klawiatura zewnętrzna na iPadzie po powrocie do aplikacji — v856)

- **Przyczyna (potwierdzona raportem diagnostycznym [2A]):** po powrocie z innej aplikacji kod robił `blur()` na edytorze i po ~140 ms programowo fokusował ukrytą textarea „mostu klawiatury” (`jwIpadKeyboardProxy`) bez gestu użytkownika. Sesja wejścia UIKit/WebKit umierała: mimo fokusu w DOM nie docierał żaden `keydown`/`beforeinput` z klawiatury Bluetooth, kursor nie migał, dotknięcie tekstu nie przywracało pisania (handler dotyku w fazie capture robił sztuczne `blur()`/`focus()` przed natywną obsługą dotyku), pomagało tylko usunięcie aplikacji z tła. Przed ingerencją kodu aktywny był nadal edytor.
- **Usunięto most klawiatury:** aplikacja po powrocie nie tworzy i nie fokusuje ukrytego pola, nie robi `blur()` na edytorze i nie przypisuje bezwarunkowo `contentEditable`. WebKit sam przywraca first respondera; pisanie z klawiatury zewnętrznej ma działać od razu albo po jednym dotknięciu tekstu.
- **Dotknięcie tekstu natywne:** usunięto handler `pointerdown`/`touchstart` capture ze sztucznym `blur()`/`focus()`. Zaznaczanie tekstu, ustawianie kursora i klawiatura ekranowa bez zmian.
- **Okno nowej notatki:** powrót nie zabiera fokusu `#nnTitle`/`#nnContent`; na zwykłym `<input>` tytułu nie ustawia się już błędnie `contenteditable`.
- **Handler insertText usunięty:** przed przełączeniem aplikacji natywna ścieżka `keydown → beforeinput → input` działała poprawnie, a handler wstawiający znaki przez `execCommand("insertText")` mógł ukraść znak z pola tytułu do treści notatki i omijał autokorektę. Zostaje tylko bezpiecznik oddający fokus edytorowi (także nowej notatce), gdy fokus jest na `body`.
- Bez zmian: zapis szkicu przy ukryciu, odblokowywanie wiszących akcji po powrocie, diagnostyka [2A] (pole `proxyKlawiatury` zawsze `false`), dane i format kopii zapasowych.

## 5.0 — 2026-12-23 (Synchronizacja dużych plików bez limitu 45 s — v855)

- **Przyczyna:** cały plik synchronizacji (przy 12 tys. notatek wiele MB) był wysyłany jednym żądaniem z limitem 45 s; na wolniejszym łączu abort kasował całość i synchronizacja kończyła się komunikatem „Przekroczono 45 s podczas wysyłania danych Dysku Google”, bez ponowienia i bez postępu.
- **Wysyłanie w częściach (resumable upload):** pliki powyżej 2 MiB wysyłają się sesją resumable Google Drive kawałkami po 2 MiB, z limitem 120 s na kawałek. Po błędzie sieci lub 5xx aplikacja pyta Google o potwierdzony offset i wznawia od tego miejsca (do 6 ponowień z rosnącą przerwą); wygasła sesja jest otwierana od nowa. Pasek synchronizacji pokazuje realny postęp w MB i procentach. Małe pliki wysyłają się jak dotychczas, z limitem 90 s.
- **Pobieranie strumieniowe:** limit 45 s dotyczy teraz braku aktywności (żaden kawałek danych przez 45 s), a nie całego pobierania — duży plik na wolnym łączu pobiera się do końca, o ile dane płyną, z postępem w MB.
- **Wyszukiwanie pliku** ma limit 30 s i jest ponawiane przy timeoutcie jak błąd sieci (wcześniej abort kończył synchronizację od razu).
- **Komunikaty błędów** mówią po polsku, co się stało i co zrobić; po błędzie synchronizację można ponowić jednym kliknięciem bez restartu aplikacji, a stan „pracuje” jest zawsze zwalniany.
- **Bez kompresji pliku synchronizacji:** gzip zmieniłby format pliku na Dysku i starsza wersja aplikacji na innym urządzeniu nie umiałaby go odczytać (błąd JSON). Wysyłanie w częściach rozwiązuje problem limitu bez zmiany formatu, więc zgodność między wersjami jest pełna.
- Bez zmian: format pliku synchronizacji i scalania, token tylko w pamięci, zakres `drive.appdata`, dane i format kopii zapasowych.

## 5.0 — 2026-12-23 (Dolny pasek w kolorze notatki i bloki wyróżnione — v854)

- **Dolny pasek karty w kolorze tła notatki:** stopka powiększonej karteczki („NARZĘDZIA NOTATKI”) miała stały jasny kolor panelu, więc przy kolorowym tle notatki odcinała się białą belką. Teraz przyjmuje `--tloKarty` lekko przyciemnione kolorem tekstu karty, a napisy i ikony biorą `--tekstKarty` liczony z jasności tła (kontrast jak treść karty). Ten sam pasek w widoku listy (`.ntools`) też bierze kolor tła. Przy domyślnym tle wygląd bez zmian; działa w motywach jasnym, ciemnym, OLED i sepii.
- **Bloki wyróżnione działają wszędzie:** Cel, Klejnot duchowy, Wniosek i Przykład miały styl wyłącznie jako bezpośrednie dzieci `.ncontent` (`.ncontent > div.callout-*`), więc blok wstawiony wewnątrz akapitu/diva albo w czytniku tracił tło i ramkę; Ważne i Pytanie działały dzięki dodatkowym regułom ogólnym. Teraz każdy z sześciu bloków ma własny kolor, tło, ramkę z lewym akcentem i ikonę w kafelku: Cel — indygo, Klejnot duchowy — turkus, Ważne — czerwień, Wniosek — zieleń, Pytanie — bursztyn, Przykład — niebieski. Motywy ciemny i OLED mają mocniejsze tła i jaśniejsze nagłówki.
- **Ikony w menu wstawiania:** pozycje sekcji „Wyróżniony blok” mają graficzne ikony SVG w kolorowych kafelkach w kolorze funkcji, zamiast samych znaków tekstowych.
- **Zgodność wsteczna:** sanityzator zachowuje klasy bloków także bez klasy bazowej `callout` (np. `callout-gem` ze starych notatek), mapuje dawne `callout-idea` na Wniosek i zachowuje `callout-werset`; sanityzator wklejania nie gubi już bloków DIV. Nazwy klas i format danych bez zmian. Eksport i druk mają tę samą paletę bloków i ramkę.
- Bez zmian: funkcje poza powyższymi, dane, format IndexedDB i kopii zapasowych.

## 5.0 — 2026-12-23 (Nagłówek w pionie i większa ikona — v853)

- **Nagłówek iPada w pionie (768–1100 px, orientacja pionowa):** przyciski nie są już rozstrzelone po całej szerokości. Wcześniejszy flex z `justify-content:space-between` rozciągał drugi rząd z wielkimi pustymi przerwami, a „Nowa notatka” lądowała w drugim rzędzie. Teraz stała siatka: rząd 1 menu + wyszukiwarka + „Nowa notatka”, rząd 2 zwarta grupa lewa („Wszystkie”, „Centrum”/„Notatki”, sortowanie) i grupa prawa (cofnij/ponów, rozmiar tekstu) przy prawej krawędzi; jedyna elastyczna kolumna jest pustym odstępem między grupami, a bez widocznego sortowania jego kolumna znika. Cele dotykowe min. 44 px, bez nachodzeń i poziomego scrolla; inne szerokości (poziom, Split View, Slide Over, telefon) bez zmian.
- **Większa ikona aplikacji:** ikona JW Study na górze paska ikon powiększona z 30 do 44 px (zasób `icon-192.png`, ostra na Retinie), etykieta wersji pod nią czytelniejsza; szerokość paska ikon bez zmian.
- Bez zmian: funkcje, dane, format IndexedDB i kopii zapasowych.

## 5.0 — 2026-12-23 (Poprawki układu — v852)

- **Nagłówek na całą szerokość:** górny pasek ciągnie się do samej lewej krawędzi okna, a pionowy pasek ikon zaczyna się pod nim. Usunięto ciemny prostokąt (`::before` o stałej wysokości 82 px), który udawał przedłużenie nagłówka nad paskiem ikon i wystawał poniżej niego jako „ząb” w lewym górnym rogu. Szkielet: nagłówek 100% szerokości, pod nim wiersz `#appBody` (pasek ikon + treść); safe-area obsługuje tylko nagłówek.
- **Dzielenie ekranu na iPadzie (≤900 px):** naprawiono konflikt reguł — późniejsza reguła iPadowa nadpisywała `position:fixed` drawera, więc przy Split View / Slide Over panel znikał z widoku, ale nadal zajmował 280 px, zostawiając pusty pas i ściskając treść. Panel jest teraz wysuwanym drawerem z przyciemnieniem tła i zamykaniem (przycisk, tło, Esc, poszerzenie okna), a treść zajmuje całą szerokość. Zwinięty tryb ikon nie zwęża drawera.
- **Przyciski nagłówka bez nachodzeń:** siatka nagłówka przy ≤900 px daje osobne komórki przyciskom „Wszystkie” oraz „Centrum”/„Notatki” (wcześniej dzieliły jedną komórkę container query i nachodziły na siebie); na telefonie (≤430 px) „Notatki” ma własną komórkę, a kolumny mieszczą cele dotykowe 44 px.
- **Niższa karta powitalna:** awatar 104→72 px, data i plan czytania w jednym rzędzie z powitaniem, ciaśniejsze odstępy — „Zadanie na dziś” widać bez przewijania przy pełnym tablecie. Wszystkie informacje zachowane, chipy dni tygodnia wyższe.
- Bez zmian: funkcje, dane, format IndexedDB i kopii zapasowych, bezpieczeństwo Google Drive z v850/v851.

## 5.0 — 2026-12-23 (Naprawa łączenia z Dyskiem Google — v851)

- **Łączenie z Dyskiem Google na tablecie:** biblioteka logowania Google wczytuje się teraz wyprzedzająco po otwarciu Centrum Synchronizacji (lub ustawień synchronizacji), a nie dopiero po kliknięciu „Połącz”. Dzięki temu okno logowania otwiera się w ramach gestu użytkownika i Safari/iPadOS nie blokuje go jako okna podręcznego spoza gestu. Przy starcie aplikacji biblioteka nadal się nie ładuje.
- **Widoczne błędy logowania:** timeout ładowania biblioteki, zablokowane okno podręczne, zamknięcie okna logowania i błędy Google pokazują czytelny komunikat (toast i status w Centrum Synchronizacji), a Centrum zostaje otwarte podczas łączenia. Po nieudanym pobraniu biblioteki kolejna próba pobiera ją od nowa.
- **Spokojniejsze odnawianie sesji:** logowanie używa `prompt: ''` zamiast wymuszania zgody przy każdej próbie; ekran zgody Google pokazuje się tylko, gdy użytkownik jeszcze jej nie udzielił. Limit oczekiwania na dokończenie logowania wydłużono, żeby wolniejsze logowanie nie kończyło się fałszywym błędem.
- Bezpieczeństwo bez zmian: token dostępu nadal tylko w pamięci aplikacji, zakres `drive.appdata`, każdy użytkownik loguje się na własne konto.

## 5.0 — 2026-12-23 (Poprawki po audycie — v850)

- **Dysk Google bezpieczniej:** token dostępu jest trzymany wyłącznie w pamięci uruchomionej aplikacji (nie w `localStorage`), a biblioteka logowania Google ładuje się dopiero przy łączeniu konta. Każdy użytkownik nadal loguje się na własne konto; po ponownym otwarciu aplikacji sesję odnawia kliknięcie „Uzgodnij z Dyskiem Google”. Starszy token zapisany przez poprzednie wersje jest usuwany przy starcie.
- **Aktualizacja PWA dopiero po zgodzie:** service worker nie wywołuje już bezwarunkowo `skipWaiting()` — nowa wersja czeka na kliknięcie „Aktualizuj”, a „Później” naprawdę wstrzymuje podmianę plików.
- **Grafika i dostępność:** naprawiono kontrast wyszukiwarki w motywach ciemnym/OLED, powiększono cele dotykowe w nagłówku telefonu do min. 44 px, przyciemniono tekst pomocniczy (`--muted`) do kontrastu powyżej 4,5:1 i podniesiono najmniejsze etykiety.
- **Skróty z ikony aplikacji** (`?v=centrum`, `?v=plan`) prowadzą do właściwych widoków; manifest ma `theme_color`, a ikona maskable ma pełne tło i bezpieczną strefę.
- **Centrum bezpieczeństwa** pokazuje status pamięci trwałej oraz rozmiar zasobów importu (PDF/OCR) w cache z możliwością ich usunięcia bez ruszania notatek.
- **Limity importu na telefonie:** kopia JSON do 80 MB i plik synchronizacji do 100 MB (na komputerze bez zmian), z czytelnym komunikatem zamiast zawieszenia karty.
- **Powiadomienia:** jasna informacja, że przypomnienia są lokalne i działają, gdy aplikacja jest otwarta — to nie jest Web Push z serwera.
- **Eksport i OneNote:** parsowanie HTML w silniku eksportu przez `DOMParser`; wyraźne ostrzeżenie, by token OneNote wklejać wyłącznie na stronie importu.
- **Porządki:** meta description/Open Graph, aktualne etykiety wersji, naprawione linki w dokumentacji, usunięte nieużywane grafiki PNG i plik podglądu z katalogu głównego, usunięty fragment z dawnym tokenem z dokumentacji audytu.
- **Testy:** dodano workflow GitHub Actions uruchamiający testy regresji przy pushu i pull requeście oraz testy nowych zachowań.
- Świadomie odłożono: odchudzenie ciężkiego startu (precache i podział `index.html`), aktualizację PDF.js do nowej linii, pełne logowanie OAuth dla OneNote, Web Push z serwerem i ekrany startowe iOS.

## 5.0 — 2026-12-10 (Nawigacja i krótsze menu edytora — v764)

- dodano mały przycisk „Nawigacja” z menu spisu treści, wersetów, historii, wyszukiwania i ustawień tekstu;
- pozostawiono ustawienia wcięcia i wyrównania w menu „Akapit”;
- usunięto organizację notatki oraz duplikaty nawigacji z menu „Więcej”;
- naprawiono przewijanie długiego menu na iPadzie.

## 5.0 — 2026-12-10 (Audyt i stabilizacja — v763)

- zaktualizowano testy regresji do bieżącej wersji i przywrócono wynik 50/50;
- rozdzielono krytyczny cache offline od ciężkich bibliotek importu PDF/OCR;
- opóźniono cięższe panele po pierwszym renderowaniu na telefonie;
- usunięto zduplikowany identyfikator ikony dźwięków lasu;
- dodano kolejkę zapisów jednej notatki i usunięto konkurencyjny timeout `Promise.race`.

## 5.0 — 2026-12-09 (Naprawa ikon paska Multimedia — v757)

- usunięto literalny tekst ${IE_PAPERCLIP} i ${IE_STRZ} wyświetlany zamiast ikon;
- przycisk Multimedia renderuje teraz poprawnie spinacz i strzałkę.

## 5.0 — 2026-12-09 (Tekst i akapit w górnej belce — v756)

- dodano przycisk „Aa” dla ustawień tekstu bezpośrednio na górnej belce;
- menu ustawień tekstu jest kotwiczone przy faktycznie klikniętym przycisku;
- menu „Akapit” zawiera interlinię, odstępy, wcięcia i wyrównanie.

## 5.0 — 2026-12-09 (Multimedia w jednym menu — v755)

- dodano przycisk „Multimedia” z ikoną spinacza w głównym pasku edytora;
- audio, dyktafon, film, zdjęcie i dokument są dostępne z jednego menu;
- dodano załączniki dokumentów z nazwą, typem, rozmiarem i przyciskiem „Otwórz”;
- zachowano istniejący zapis treści notatek i odtwarzacze audio/wideo.

## 5.0 — 2026-12-08 (Stabilniejsze Split View na iPadzie — v754)

- poszerzono niewidoczny obszar uchwytu podziału dla dotyku;
- wyłączono przejścia CSS podczas zmiany szerokości okna;
- dodano fallback pointer events dla Safari/iPadOS;
- limit szerokości kolumny jest liczony dynamicznie podczas przeciągania.

- Połączono główne narzędzia edycji w jedną górną belkę.
- Dodano status zapisu i menu „Więcej funkcji” z organizacją, nawigacją i zarządzaniem notatką.
- Zachowano istniejący zapis IndexedDB, historię, multimedia oraz funkcje prawego i dolnego paska.
- Ukryto stare belki podczas edycji; kopiowanie formatowania i spis treści są dostępne w „Więcej funkcji”.
- Wycentrowano belkę względem obszaru notatki zamiast przyklejać ją do lewej krawędzi.
- Belka dopasowuje szerokość do zawartości; na telefonie zachowuje pełną szerokość roboczą i przewijanie poziome.
- Usunięto obcinanie końca belki przy wąskiej szerokości tekstu; całość jest dostępna przez przewijanie poziome.
- Zablokowano automatyczne przewijanie edytora podczas zaznaczania tekstu.
## 5.0 — 2026-12-04 (Lżejszy pulpit i stonowane kompozycje — v729)

- Usunięto kartę „Myśl przewodnia rozmyślania” z ekranu powitalnego Centrum Studium.
- Zmieniono gotowe kompozycje na łagodniejsze, przygaszone kolory z ciemnym tekstem.
- Zachowano możliwość dalszego dopasowania koloru własnego i ustawień zaawansowanych.
- Podniesiono wersję pamięci podręcznej Service Workera do v729.

## 5.0 — 2026-12-04 (Spokojniejsza warstwa wizualna — v728)

- Dodano delikatniejszą paletę jasnego interfejsu: ciepłą biel, szałwię, przygaszoną zieleń i grafit.
- Uspokojono nagłówek, wyszukiwarkę, filtry, karty notatek i pasek boczny.
- Zmniejszono wizualną siłę obramowań oraz cieni bez zmiany logiki, danych i funkcji aplikacji.
- Podniesiono wersję pamięci podręcznej Service Workera do v728.

## 5.0 — 2026-11-17 (Trwałe usunięcie tekstu „Brak dodatkowej treści” — v634)

- **Całkowita likwidacja sztucznego tekstu w nowo tworzonych i edytowanych notatkach:**
  - Usunięto wstawianie napisu `Brak dodatkowej treści` do kart i edytora notatek. Notatki bez treści głównej są od razu całkowicie czyste i gotowe do pisania.
  - W czytniku pełnoekranowym (`#fsWrap`) pusta notatka wyświetla delikatną podpowiedź *„Zacznij pisać…”* generowaną czysto przez CSS (`:empty::before`), która nie trafia do treści dokumentu i natychmiast znika przy wpisywaniu tekstu.
  - Wprowadzono automatyczne oczyszczanie tego napisu przy otwieraniu i edycji starszych notatek, które mogły mieć go wcześniej zapisany.
  - Naprawiono naliczanie słów w nagłówku notatki (pusta notatka nie wyświetla już fałszywych *„3 słów”*).
- Podniesiono wersję pamięci podręcznej Service Workera do `v634`.

## 5.0 — 2026-11-17 (Naprawa automatycznego zaznaczania własnych nawyków — v633)

- **Ochrona własnych nawyków użytkownika (np. „Własny nawyk”):**
  - Naprawiono zbyt szeroki filtr w funkcji automatycznej synchronizacji czytania z nawykami (`_centrZsynchronizujCzytanieZNawykami`), który traktował każdy nawyk z wyrazem „czytanie” w tytule lub kategorii jako nawyk czytania Biblii.
  - Własne cele i nawyki użytkownika (takie jak *„Własny nawyk”*) nie są już nigdy automatycznie oznaczane jako ukończone.
  - Wyłączono przedwczesne oznaczanie ukończenia dnia przy zaznaczeniu pojedynczego fragmentu.
  - Wycofanie oznaczenia dnia w planie czytania Biblii poprawnie odznacza również dzień w domyślnym nawyku czytania Biblii.
- Podniesiono wersję pamięci podręcznej Service Workera do `v633`.

## 5.0 — 2026-11-16 (Całkowita likwidacja systemowej mgły Apple na iPadzie — v632)

- **Definitywna eliminacja systemowej mgły i rozmycia na iPadOS/iOS:**
  - Przywrócono meta tag `<meta name="apple-mobile-web-app-status-bar-style" content="default">` (zamiast `black-translucent`), co wyłącza wymuszoną przez silnik Apple taflę rozmycia (frosted glass) nakładaną na górny pasek stanu.
  - Zlikwidowano białą plamę i rozmycie w lewym górnym rogu ekranu iPada poprzez zintegrowanie paska stanu nad dockiem bocznym (`#modernSidebar::before`) w tym samym, pełnym kolorze motywu (`#134e38`).
  - Zastąpiono skośny, dwutonowy gradient nagłówka jednolitym, głębokim kolorem o 100% kryciu.
- Podniesiono wersję pamięci podręcznej Service Workera do `v632`.

## 5.0 — 2026-11-16 (100% pełne i ostre krycie paska górnego bez rozmywania — v631)

- **Przywrócenie w 100% litego, ostrego krycia paska górnego:**
  - Całkowicie wyłączono półprzezroczystość i filtry `backdrop-filter: blur(...)` w nagłówku aplikacji we wszystkich motywach kolorystycznych (jasny, ciemny, OLED, sepia, szałwiowy).
  - Wyeliminowano efekt „zamglonego szkła / mlecznego rozmycia”, dzięki czemu karty notatek i tekst przesuwający się pod paskiem nie prześwitują ani nie powodują zamazania przycisków i wyszukiwarki.
  - Pasek górny zachowuje teraz czysty, nasycony i ostry wygląd znany ze standardowych aplikacji iOS/iPadOS.
- Podniesiono wersję pamięci podręcznej Service Workera do `v631`.

## 5.0 — 2026-11-16 (Naprawa widoku etykiet, biblii i publikacji na telefonie — v630)

- **Poprawka wyświetlania na telefonie (mobile <= 900px):**
  - Naprawiono problem pustego ekranu po kliknięciu „Etykiety”, „Biblia” lub „Publikacje” na smartfonie — kolumny wewnątrz zintegrowanego paska otrzymują teraz właściwą klasę `.mshow` i wypełniają całą dostępną przestrzeń ekranu.
  - Ukryto zdublowany pasek przełącznika segmentowego na telefonach — na smartfonach rolę przełącznika pełni wyłącznie czytelny pasek zakładek u góry.
- Podniesiono wersję pamięci podręcznej Service Workera do `v630`.

## 5.0 — 2026-11-16 (Zintegrowany pasek boczny z przełącznikiem segmentowym — Wariant 1 & rozmyty pasek Apple iOS — v629)

- **Wariant 1: Zintegrowany pasek boczny z przełącznikiem segmentowym (Styl Apple Notes / iPadOS):**
  - Trzy równolegle otwarte kolumny (Biblia, Etykiety, Publikacje), które zabierały ponad 55% szerokości ekranu iPada, zostały zastąpione jednym zwartym paskiem bocznym.
  - Na górze paska dodano natywny przełącznik segmentowy Apple: `[ 🏷 Etykiety ]` | `[ 📖 Biblia ]` | `[ 📚 Publikacje ]`.
  - Notatki zyskały aż **75% szerokości ekranu**, a karty notatek mają teraz pełną przestrzeń i czytelność.
- **Pasek górny z efektem rozmycia (Frosted Glass / Liquid Blur):**
  - Zgodnie z estetyką Apple iOS/iPadOS, pasek górny otrzymał półprzezroczysty gradient z głębokim efektem `backdrop-filter: blur(28px) saturate(190%)`.
  - Wyszukiwarka i elementy nawigacji zyskały matowe wykończenie ze szkła.
- **1 poziomy wiersz szybkich filtrów:**
  - Zlikwidowano 4 rzędy pastylek filtrujących zabierające przestrzeń pionową — zastąpiono je jednym płynnym, przewijanym dotykowo wierszem chipów.
- Podniesiono wersję pamięci podręcznej Service Workera do `v629`.

## 5.0 — 2026-11-16 (Autentyczne nagranie leśnego ambientu w planie czytania — v628)

- **Podpięcie autentycznego nagrania leśnego (`./public/audio/las-ambient.mp3`):**
  - Zastąpiono syntetyczny szum bogatym, 4-minutowym naturalnym nagraniem leśnym ze śpiewem prawdziwych ptaków i szumem drzew.
  - Plik został dodany do pamięci podręcznej Service Workera (`sw.js`), co zapewnia natychmiastowe działanie w trybie offline.
  - Zaimplementowano łagodną regulację głośności (fade-in przy uruchomieniu, fade-out przy wyłączeniu) oraz automatyczną pauzę przy zmianie karty lub wygaszeniu ekranu.
- Podniesiono wersję pamięci podręcznej Service Workera do `v628`.

## 5.0 — 2026-11-16 (Kojące dźwięki lasu i motywujące przygasanie latarni — v627)

- **Kojący leśny ambient audio (Web Audio API):**
  - Do leśnej sceny postępu czytania Biblii (*Światło na ścieżce*, Psalm 119:105) dodano syntetyczny, naturalny szum wiatru w koronach sosen oraz subtelny, kojący śpiew leśnych ptaków.
  - Moduł waży **0 KB transferu** i działa w 100% offline.
  - W prawym górnym rogu sceny umieszczono dyskretny przycisk przełączania (🌲 🔈/🔊 *Dźwięki lasu*). Dźwięk wycisza się automatycznie po wyjściu z aplikacji lub zablokowaniu ekranu i pamięta preferencje użytkownika.
- **Motywujące przygasanie latarni przy zaniedbaniu czytania (Wariant A):**
  - Gdy użytkownik opuści 2 lub więcej dni czytania, płomienie latarni na ścieżce stopniowo przygasają, tląc się jako mały, cichy knot świecy.
  - Oznaczenie dzisiejszego czytania natychmiast wyzwala rozbłysk zapłonu, przywracając pełny, ciepły blask latarni na całej ścieżce.
  - W karcie postępów wyświetla się ciepły, motywujący baner zachęcający do przeczytania dzisiejszego fragmentu.
- Podniesiono wersję pamięci podręcznej Service Workera do `v627`.

## 5.0 — 2026-11-16 (Przywrócenie klasycznego czytnika i edytora pełnoekranowego — v626)

- **Wycofanie eksperymentalnego układu arkusika (v625):**
  - Przywrócono sprawdzony, czysty, pełnoekranowy widok notatki i edytora (`#modalFs`).
  - Usunięto sztuczne marginesy arkusza papieru, pływający boczny dok narzędzi oraz dublujące się paski narzędzi.
- Podniesiono wersję pamięci podręcznej Service Workera do `v626`.

## 5.0 — 2026-11-16 (Kosz bezpośrednio w bocznym menu z dynamicznym licznikiem usuniętych notatek — v624)

- **Dedykowany element „Kosz” w głównym menu bocznym (`#modernSidebar`):**
  - Dodano stałą pozycję *„Kosz”* z ikoną kosza na śmieci tuż pod pozycją *„Kolumny”*.
  - Kliknięcie natychmiast otwiera okno kosza z możliwością przywrócenia notatek lub ich trwałego usunięcia (30 dni retencji).
  - Dodano dynamiczny wskaźnik badge z liczbą aktualnie usuniętych notatek, aktualizowany w czasie rzeczywistym przy usuwaniu, przywracaniu i czyszczeniu kosza.
- Podniesiono wersję pamięci podręcznej Service Workera do `v624`.

## 5.0 — 2026-11-16 (Automatyczna synchronizacja celów, planów czytania i nawyków w chmurze — v623)

- **Włączenie modułu Centrum Studium do automatycznej synchronizacji Google Drive:**
  - **Bezpieczne łączenie postępów:** Do pliku synchronizacji (`jw-study-uzgadnianie.json`) dodano sekcję `centrum`, zawierającą cele duchowe, ukończone dni planów czytania Biblii oraz historię nawyków.
  - **Inteligentne scalanie bez nadpisywania:** Zaliczenia dni czytania Biblii oraz odznaczenia nawyków łączą się na zasadzie sumy zbiorów (unii) — jeśli na iPadzie oznaczysz przeczytany dzień, a na komputerze zrealizujesz nawyk, po zsynchronizowaniu oba urządzenia będą miały kompletny stan obu aktywności.
- Podniesiono wersję pamięci podręcznej Service Workera do `v623`.

## 5.0 — 2026-11-15 (Tryb 12 ostatnich notatek po kliknięciu „Notatki” i szybki start — v622)

- **Szybki start: 12 ostatnich notatek po przejściu do Notatek:**
  - **Przebieg i cel:** Aplikacja domyślnie uruchamia się w Centrum Studium (pulpit powitalny). Kliknięcie opcji *„Notatki”* w nawigacji bocznej lub na dolnym pasku zakładek nie zalewa już użytkownika pełną bazą tysięcy notatek naraz, lecz natychmiast wyświetla **12 ostatnio edytowanych notatek**.
  - **Błyskawiczna wydajność:** Dzięki ograniczeniu pierwszej partii do 12 kart interfejs przełącza się w ułamku sekundy, oszczędzając pamięć i baterię (szczególnie na iPadzie i telefonach).
  - **Elegancki baner stanu z natychmiastowym przejściem do całości:** U góry listy notatek umieszczono nowoczesny, dopasowany do motywu baner informujący o 12 ostatnich notatkach wraz z przyciskiem *„Pokaż wszystkie (X)”*.
  - **Przycisk pełnej bazy na dole listy:** Na dole partii 12 notatek znajduje się wyraźny przycisk pozwalający rozwinąć całą bazę notatek ze standardowym przewijaniem.
  - **Płynna integracja z filtrami i szukaniem:** Wpisanie zapytania w wyszukiwarce lub wybór etykiety/publikacji automatycznie wyłącza tryb 12 notatek i przeszukuje pełną bazę. Przycisk *„Wszystkie notatki”* w górnym pasku pozwala w każdej chwili wrócić do kompletnego widoku.
- Podniesiono wersję pamięci podręcznej Service Workera do `v622`.

## 5.0 — 2026-11-15 (Wbudowany identyfikator Google Client ID dla wszystkich użytkowników — v621)

- **Wbudowany na stałe Google Client ID (`166477124593-...`):**
  - Wygenerowany przez twórcę identyfikator klienta Google OAuth został wpisany jako domyślny w kodzie aplikacji.
  - Żaden użytkownik nie musi już wchodzić do Google Cloud Console ani konfigurować technicznych identyfikatorów — w Ustawieniach od razu widoczny jest bezpośredni, gotowy przycisk *„Połącz z Dyskiem Google”*.
  - Każdy użytkownik loguje się na własny adres e-mail, a notatki zapisują się w jego prywatnym folderze aplikacji (`appDataFolder`) bez mieszania danych między osobami.
- Podniesiono wersję pamięci podręcznej Service Workera do `v621`.

## 5.0 — 2026-11-15 (Automatyczna synchronizacja z Dyskiem Google w tle na wszystkich urządzeniach — v620)

- **Pełna synchronizacja w chmurze (Google Drive API appDataFolder):**
  - **Diagnoza problemu:** Ograniczenia bezpieczeństwa w przeglądarce Safari na iPadOS i iOS uniemożliwiają aplikacjom webowym (PWA) stały, automatyczny dostęp do plików w pamięci urządzenia bez każdorazowego wywoływania systemowego okna dialogowego. W rezultacie automatyczna synchronizacja była dotychczas dostępna wyłącznie na komputerach w przeglądarkach Chromium.
  - **Bezpośrednia integracja z Dyskiem Google:** Zaimplementowano bezpośrednią komunikację z Google Drive REST API v3 oraz Google Identity Services (GIS). Plik uzgadniania (`jw-study-uzgadnianie.json`) zapisywany jest w chronionym, dedykowanym folderze aplikacji (`appDataFolder`). Aplikacja nie posiada dostępu do prywatnych plików, zdjęć ani poczty użytkownika.
  - **Pełna automatyzacja w tle (zero okienek, zero klikania):**
    - **Po edycji notatki:** każda zmiana treści, etykiet lub zakładek wyzwala automatyczną wysyłkę na Dysk Google z bezpiecznym opóźnieniem (3.5 sekundy po zakończeniu pisania).
    - **Po uruchomieniu lub powrocie do aplikacji:** aplikacja sprawdza w tle stan pliku na Dysku Google (`start`, `powrót`, `odpytanie` co 60 sekund) i bezszelestnie scala najnowsze zmiany z drugiego urządzenia, korzystając z dotychczasowego, zaawansowanego silnika 3-way merge.
  - **Dedykowany panel w Ustawieniach:** Dodano estetyczną kartę stanu z podglądem połączonego konta, avatara, daty ostatniej udanej synchronizacji, przyciskiem natychmiastowego uzgodnienia oraz wbudowanym instruktażem konfiguracji Client ID.
- Podniesiono wersję pamięci podręcznej Service Workera do `v620`.

## 5.0 — 2026-11-15 (Płynna obsługa okien i modali na iPadOS, eliminacja drżenia i blokady dotyku — v619)

- **Eliminacja gwałtownego drżenia interfejsu ("drżenie całego ekranu") na iPadOS:**
  - **Diagnoza problemu:** Podczas obniżania okna lub przeciągania górnej krawędzi w trybie Stage Manager / Split View na iPadzie, WebKit generował ciągłe zdarzenia `visualViewport` oraz `resize` z częstotliwością 120Hz (ProMotion). Synchroniczne wywoływanie `window.scrollTo(0, 0)` wewnątrz procedur obsługi viewportu (`syncH`, `kbOdswiez`) wchodziło w natychmiastowy konflikt z silnikiem kompozycji iPadOS, wywołując pętlę niekontrolowanego drżenia widoku.
  - **Eliminacja konfliktów przewijania i debounce bezczynności:** Zlikwidowano natychmiastowe wymuszanie pozycji scrolla podczas aktywnych zdarzeń geometrii okna. Przywracanie pozycji `(0, 0)` zostało odroczone do 250ms po ustaniu ruchu palca/okna i jest aktywowane tylko przy rzeczywistym przesunięciu i braku otwartych modali.
  - **Uziemienie nadmiernego przewijania (overscroll-behavior):** Do stylów bazowych `html, body` dodano `overscroll-behavior: none !important; -webkit-overscroll-behavior: none !important;`, co zapobiega niekontrolowanemu odbijaniu i rozchwianiu ramki okna Safari/PWA.
- **Optymalizacja gestów pull-to-dismiss oraz czyszczenie stanu po powrocie z innych aplikacji:**
  - **Koniec z przypadkowym chwytaniem nagłówków:** Usunięto generyczne znaczniki `h1, h2, h3, h4` z listy aktywatorów gestu pull-to-dismiss. Zamykanie gestem w dół jest dozwolone wyłącznie ze specjalnego uchwytu (`.modal-drag-handle`) lub dedykowanych belek nagłówkowych na ekranach dotykowych przy `scrollTop <= 0`.
  - **Zwiększenie progu aktywacji i sprzętowa akceleracja:** Podniesiono próg aktywacji gestu ciągnięcia w dół do zdecydowanego ruchu pionowego (`diffY > 12 && diffY > Math.abs(diffX) * 1.5`), a same transformacje modalne spięto z pętlą renderowania przeglądarki (`requestAnimationFrame` + `translate3d`), eliminując obciążenie procesora i layout thrashing.
  - **Automatyczne zwalnianie chwytów (`posprzatajGestyModali`):** Wdrożono globalną funkcję sprzątającą podłączoną pod `visibilitychange`, `pageshow`, `focus`, `blur` oraz `odblokujWiszaceAkcjePoPowrocie()`. Po powrocie do aplikacji (np. po przełączeniu z JW Library lub powrocie z tła) wszelkie wiszące punkty dotyku są natychmiast usuwane, gwarantując 100% responsywność interfejsu.
- Podniesiono wersję pamięci podręcznej Service Workera do `v619`.

## 5.0 — 2026-11-15 (Czysta czerń w trybie OLED i spójny kolor motywu dla przycisków czytania — v618)

- **Eliminacja białego podświetlenia karty czytania w trybie OLED:**
  - **Diagnoza problemu:** W trybie OLED (`data-theme="oled"`) zmienne modułu Centrum Studium (`--cen-zadanie-bg`, `--cen-card-bg` itp.) nie były przypisane do selektora OLED, przez co karta *„Czytanie na dziś”* (`.cenZadanieCard`) przyjmowała jasny gradient z `:root` (`linear-gradient(135deg, #f0f7ff, #e0e7ff)`), świecąc rażącym białym tłem pośród głębokiej czerni.
  - **Głęboka czerń OLED (`#000000` / `#0a0a0c`):** Zdefiniowano pełny zestaw zmiennych Centrum dla trybu OLED. Karta bieżącego zadania oraz kafelki planu posiadają teraz aksamitne, ciemne tło (`linear-gradient(135deg, #0e131b, #05080c)`), perfekcyjnie komponujące się z ekranami OLED i iPadOS.
  - **Dopasowanie kafelków latarni na ścieżce:** Nierozpalone jeszcze latarnie nie świecą już na biało w trybach Dark i OLED, lecz wtapiają się w ciemne tło (`#0a0a0c`) z zachowaniem pełnej czytelności.
- **Przyciski oznaczania czytania w kolorze aktywnego motywu:**
  - Przyciski *„Oznacz jako przeczytane na dziś”* (`.cenBtnCompleteDay` na pulpicie powitalnym), *„📖 Oznacz Dzień X jako przeczytany”* (`.cenDzienUkonczBtn` w widoku dnia) oraz *„Otwórz dzień ›”* (`.cenZadanieBtn`) przyjmują teraz dynamicznie gradient i kolor wybranego motywu kolorystycznego zamiast sztywnych zieleni/błękitów.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v618`.

## 5.0 — 2026-11-14 (14 wyrazistych motywów kolorystycznych i pełna spójność koloru przewodniego — v617)

- **14 szlachetnych, zrównoważonych kompozycji kolorystycznych (zastąpienie zlewających się pasteli):**
  - **Diagnoza problemu:** Dotychczasowa paleta 31 pastelowych kolorów była mdła, a po nałożeniu automatycznego przyciemniania odcienie zlewały się w monotonne, szaro-brunatne prostokąty, nieodróżnialne od siebie. Ponadto kolor przewodni nie przechodził na resztę widoków aplikacji (pulpit, cele, nawyki, przyciski).
  - **14 wyrazistych, unikalnych motywów:** Wyselekcjonowano i wyśrodkowano 14 aksamitnych motywów o szlachetnym kontraście i nasyceniu:
    1. *Królewski Szafir* (głęboki szafir i krystaliczny błękit)
    2. *Szmaragd Leśny* (czysta zieleń cedrów i dolin)
    3. *Głęboki Ametyst* (dojrzała purpura i aksamitny fiolet)
    4. *Ciepły Bursztyn* (miód, pergamin i skarbnica)
    5. *Aksamitna Terakota* (ciepła palona glina i koral)
    6. *Północny Granat* (spokój nocy, wysokie skupienie)
    7. *Morski Petrol* (głęboki skandynawski morski i laguna)
    8. *Rubin Burgundzki* (dostojny wytrawny szkarłat)
    9. *Tytan & Slate Pro* (minimalizm iPad Pro Space Gray)
    10. *Aksamitny Karmin* (śliwkowy róż i różane drewno)
    11. *Oliwka Galaad* (drzewo oliwne, ciepła zieleń)
    12. *Królewski Kobalt* (indygo i głęboki kobalt)
    13. *Palona Siena* (skórzane oprawy starych ksiąg)
    14. *Arktyczny Błękit* (krystaliczna świeżość i lód)
  - **Promieniowanie koloru przewodniego na cały interfejs:**
    - **Pasek górny:** elegancki, płynny gradient z aksamitnym cieniem i krystalicznie białym tekstem oraz przyciskami ze szklistym tłem.
    - **Pasek boczny:** aktywna pozycja menu oraz przycisk nowej notatki (＋) przyjmują gradient i kolor motywu.
    - **Pulpit powitalny i czytanie:** plakietki, podświetlenia fragmentów przy najechaniu oraz przycisk otwierania notatki w Skarbnicy Myśli Duchowych współgrają z kolorem motywu.
    - **Nawyki i cele:** pierścienie aktywności na dzisiaj i wykonane dni oraz paski postępu przyjmują kolor motywu.
    - **Formularze i kontrolki:** przyciski akcji (primary), przełączniki zakładek i obwiednie fokusa zachowują pełną spójność.
  - **Rzeczywisty podgląd w Ustawieniach:** Kafelki w oknie Ustawienia → Wygląd renderują prawdziwe gradienty motywów z białymi podpisami i odznaczeniem wybranej opcji.
  - **Nienaruszalność przycisków JW Library:** Wszystkie odsyłacze do JW Library bezwzględnie zachowują oryginalny fioletowy gradient (`#4c1d95` ➔ `#6d28d9`).
  - Podniesiono wersję pamięci podręcznej Service Workera do `v617`.

## 5.0 — 2026-11-14 (Płynne skalowanie pierścieni nawyków przy 3+ celach — v616)

- **Elastyczne, responsywne skalowanie tygodnia nawyków (likwidacja wychodzenia Niedzieli poza ramkę):**
  - **Przyczyna problemu:** Sztywna szerokość pierścieni (34px) oraz domyślna minimalna szerokość kolumn CSS Grid `1fr` powodowały, że przy 3 lub więcej nawykach obok siebie (węższe kolumny na iPadzie) suma szerokości 7 dni przekraczała szerokość kafelka, wypychając 7. kolumnę (*Nd – Niedziela*) poza prawy brzeg ramki.
  - **Płynne dopasowanie pierścieni (`repeat(7, minmax(0, 1fr))` + `aspect-ratio: 1/1`):** Pierścienie aktywności są teraz w pełni elastyczne (`max-width: 32px`, `width: 100%`, zachowanie idealnego koła), a kolumny mogą swobodnie zwężać się do dostępnej przestrzeni bez wypychania czegokolwiek poza ramkę.
  - **Responsywne odstępy i typografia (`clamp`):** Odstępy między dniami tygodnia, padding oraz rozmiar czcionek etykiet i numerów dni adaptują się płynnie do szerokości kafelka.
  - **Zastosowano spójnie:** Zarówno w pełnym widoku *Duchowe cele i nawyki*, jak i w kafelkach na *Pulpicie powitalnym*.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v616`.

## 5.0 — 2026-11-14 (Nowy pulpit powitalny Apple Editorial — v615)

- **Uporządkowanie i przejrzystość okien Pulpitu powitalnego (Apple Editorial):**
  - **Eliminacja „pudełek w pudełkach”:** Zlikwidowano zagnieżdżone, szare i przerywane ramki oraz krzykliwe nagłówki wielkimi literami w karcie czytania i skarbnicy myśli duchowych.
  - **Czysta karta fragmentu Słowa Bożego na dziś:**
    - Pojedynczy, harmonijny wiersz z delikatnym obwiedzeniem w stylu Apple Editorial, zawierający subtelną etykietę, duży i czytelny tytuł fragmentu (np. *Rzymian 5–7*), opis oraz charakterystyczny fioletowy przycisk *JW Library 📖*.
  - **Zintegrowany pasek motywacji w 1 dyskretnej linii:**
    - Dwa krzykliwe żółte klocki zastąpiono pojedynczą, zgrabną poziomą belką łączącą serię czytania (🔥) oraz latarnie na ścieżce (🏮), która jest klikalna i prowadzi do wizualizacji ścieżki.
  - **Elegancki stan ukończenia dnia:**
    - Zastąpiono wielki, toporny zielony przycisk subtelnym banerem sukcesu (*🎉 Zrealizowano na dziś!*) z dyskretnym odnośnikiem *Cofnij zaliczenie*.
  - **Dyskretny podgląd jutrzejszego czytania:**
    - Zastąpiono podwójną przerywaną ramkę lekkim, zintegrowanym jednowierszowym paskiem na dole karty z odnośnikiem *Czytaj z wyprzedzeniem ➔*.
  - **Nowa, harmonijna Karta Skarbnicy Myśli Duchowych:**
    - Usunięto pustą białą plamę; wysokość i proporcje karty idealnie współgrają z kartą czytania.
    - Elegancka typografia cytatu (Georgia / New York) z subtelnym znakiem cudzysłowu w tle i etykietą folderu (📁).
    - Spójny przycisk akcji *Otwórz pełną notatkę 📖* w barwie akcentu aplikacji oraz lekki przycisk *Następna myśl ↻*.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v615`.

## 5.0 — 2026-11-14 (Nowy kalendarz nawyków Apple Fitness Rings — v614)

- **Nowy, przejrzysty kalendarz nawyków w stylu Apple Fitness / Streaks (iPadOS):**
  - **Eliminacja ciasnych, przeładowanych ramek:** Zastąpiono kanciaste klocki z trzema linijkami tekstu harmonijnymi, okrągłymi pierścieniami aktywności (Apple Activity Rings).
  - **Przejrzysta hierarchia dnia:** 
    - Na górze: czytelny skrót dnia tygodnia (`Pn`, `Wt`, itd.).
    - W centrum: gładki pierścień aktywności — zaliczone dni są wypełnione soczystym kolorem motywu z białą fajeczką `✓`, a bieżący dzień (`DZIŚ`) wyróżnia się wyrazistą, pulsującą obwódką i wskaźnikiem aktywności `●`.
    - Na dole: czytelny numer dnia miesiąca.
  - **Brak mylących „pustych dni” dla nawyków tygodniowych:** Dla nawyków wykonywanych np. 2 razy w tygodniu dni wolne nie straszą pustymi kółkami sugerującymi niewykonanie, lecz mają neutralny znacznik `—`.
  - **Spójność w całej aplikacji:** Nowy design pierścieni wprowadzono zarówno w pełnym widoku *Duchowe cele i nawyki*, jak i w kafelkach rutyny na *Pulpicie powitalnym*.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v614`.

## 5.0 — 2026-11-13 (Formatowanie wklejania i normalizacja odstępów — v613)

- **Inteligentne wklejanie tekstu i eliminacja wielokrotnych pustych linii (ChatGPT / web):**
  - **Rozwiązanie problemu wielokrotnych pustych linii:** Zlikwidowano przyczynę powstawania 3–4 wierszy przerw między akapitami i punktami (np. przy wklejaniu list i myśli z ChatGPT). Oczyszczanie kodu HTML nie powiela już znaczników `<br>` przy elementach blokowych `<p>`/`<div>`, ignoruje białe znaki wcięć między blokami oraz inteligentnie uwzględnia styl `white-space: pre-wrap` edytora.
  - **Pływający pasek opcji wklejania w stylu iPadOS (`#pasteOptPill`):** Po wklejeniu tekstu w notatce pojawia się elegancki, półprzezroczysty pasek w stylu iPadOS/Notion z możliwością wyboru formatu jednym dotknięciem:
    - **„Dopasuj odstępy” (Domyślne / aktywne):** Zachowuje bogate formatowanie (pogrubienia, kursywy, kolory, odnośniki), redukując nadmiarowe puste linie do optymalnego, czytelnego 1 wiersza odstępu między akapitami.
    - **„Tylko tekst”:** Natychmiast usuwa wszelkie obce formatowanie i style źródłowe, pozostawiając czysty tekst z optymalnymi interliniami dopasowanymi do czcionki notatki.
    - **„Zachowaj oryginał”:** Pozwala przywrócić układ 1:1 ze źródła zewnętrznego, jeśli użytkownik tego wymaga.
    - Pasek automatycznie znika po 7 sekundach lub natychmiast po rozpoczęciu pisania.
  - **Udoskonalone narzędzie „Usuń nadmiar pustych wierszy” (`normalizujPusteWierszeDOM`):** Funkcja w menu `⋯ Więcej` oraz `Treść ⌄` (Styl akapitu) usuwa teraz wszystkie skumulowane puste wiersze i zbędne znaczniki `<br>` z istniejącej, otwartej notatki, informując o liczbie zlikwidowanych przerw.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v613`.

## 5.0 — 2026-11-13 (Aktualizacja funkcji — v612)

- **Automatyczna synchronizacja czytania Biblii z Duchowymi Celami i Nawykami:**
  - **Zaznaczenie fragmentu lub dnia planu natychmiast zalicza nawyk:** W momencie oznaczenia dowolnego przeczytanego fragmentu w planie czytania (w Centrum, w widoku dnia, na liście fragmentów lub po otwarciu w JW Library), aplikacja automatycznie odznacza bieżący dzień jako osiągnięty w module *Duchowe cele i nawyki* (w domyślnym nawyku *„Codzienne czytanie Biblii”* oraz w każdym innym nawyku powiązanym z czytaniem Pisma Świętego).
  - **Aktualizacja serii i kółka nawyku w czasie rzeczywistym:** Zaznaczenie fragmentu natychmiast powiększa bieżącą serię dni z rzędu (🔥) oraz oznacza dzisiejszy dzień w widoku tygodniowym i miesięcznym nawyków.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v612`.

## 5.0 — 2026-11-13 (Wersja v611)

- **Kompleksowa optymalizacja wydajności, płynności 60 FPS i zużycia baterii:**
  - **Eliminacja synchronicznego I/O z pętli animacji:** Wyciągnięto operacje `localStorage.getItem` (`lsGet`), `JSON.parse` oraz alokację obiektów `Set` poza pętlę `requestAnimationFrame`. Dane postępu czytania są odczytywane jednokrotnie przy wejściu do widoku oraz aktualizowane wyłącznie przy zdarzeniach zaznaczenia dnia, co całkowicie uwolniło główny wątek interfejsu (UI Thread) od mikrozacięć.
  - **Inteligentne usypianie pętli renderowania:** Animacja Canvas natychmiast zatrzymuje się, gdy Centrum zostaje zamknięte, element jest ukryty (`offsetParent === null`) lub gdy aplikacja przechodzi w tło (`document.hidden`). Zapobiega to drenowaniu baterii i obciążaniu procesora na telefonach i tabletach.
  - **Lekkie dekodowanie obrazów siatki (Lazy Loading):** Wprowadzono atrybuty `loading="lazy"` oraz `decoding="async"` dla miniatur kafelków 13 i 52 tygodni, eliminując jednoczesne dekodowanie wielu grafik w pamięci VRAM procesora graficznego.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v611`.

## 5.0 — 2026-11-12 (Wersja v610)

- **Czysta ilustracja 16:9, dedykowana karta motywacji i pełna eliminacja motywu drzewa:**
  - **Czysty, niczym nieprzysłonięty kadr 16:9:** Usunięto z powierzchni ilustracji leśnej wszystkie ciemne gradienty i nakładki tekstowe. Na telefonach (np. iPhone) oraz tabletach grafika ścieżki i animowane płomienie latarni są w 100% odsłonięte i w pełni widoczne.
  - **Dedykowana Karta Postępów i Motywacji pod ilustracją:** Wszystkie informacje o etapie, inspirujący werset przewodni z Księgi Przysłów 4:18 (*„Ale ścieżka prawych jest jak jasne poranne światło, które świeci coraz jaśniej, aż nastaje pełnia dnia”* z NWT z jw.org), pasek postępu z poziomem oświetlenia traktu (☀️), 7-punktowy tor zapalonych latarni oraz kafelki metryk czytania (ukończone, zaległe, pozostałe, seria) umieszczono w estetycznej, responsywnej karcie poniżej grafiki. Kliknięcie cytatu otwiera werset bezpośrednio w JW Library.
  - **Całkowite wycofanie motywu drzewa i owoców ducha:** Zgodnie z decyzją projektową usunięto przełączniki motywów, zakładki oraz ponad 1100 linii nieużywanych definicji stylów i kodu SVG drzewa, koncentrując aplikację na spójnym motywie „Światło na ścieżce”.
  - **Powiadomienia i toasty:** Dostosowano komunikaty gratulacyjne po ukończeniu dni do zapalania kolejnych latarni na ścieżce.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v610`.

## 5.0 — 2026-11-12 (Wersja v609)

- **Kinowa animacja żywego ognia i zapłonu latarni w motywie „Światło na ścieżce”:**
  - **Silnik optyczny Canvas Cinemagraph:** Dodano dynamiczną warstwę oświetlenia w trybie mieszania `mix-blend-mode: screen`, która modeluje naturalne, żywe migotanie płomieni w lampionach. Animacja łączy wieloczęstotliwościowe oscylacje płomyków, subtelny dryf i poświatę wewnątrz szklanych kloszy z ciepłym rozproszonym światłem padającym na kamienny trakt i mech.
  - **Mikrokalibracja współrzędnych i geometrii ognia:** Wszystkie 7 latarni stoi pewnie na podłożu wzdłuż leśnej ścieżki. Położenie płomienia pierwszej latarni pierwszego planu zostało precyzyjnie wyrównane z knotem świecy (`x: 359, y: 520`), a kształt rdzenia ognia zoptymalizowano do smukłej elipsy (teardrop) idealnie pokrywającej fizyczny płomień świecy.
  - **Dynamiczny zapłon kolejnej latarni po osiągnięciu celu:** W momencie ukończenia czytania kolejnych dni i przejścia do nowego etapu postępu, nowo zapalona latarnia rozbłyskuje falą ciepłego światła, wypuszczając świetliste drobinki ku górze, a aplikacji towarzyszy toast informujący o rozświetleniu drogi.
  - **Efektywność energetyczna:** Pętla animacji działa w oparciu o `requestAnimationFrame` z automatycznym wstrzymywaniem po opuszczeniu widoku lub przełączeniu na klasyczny motyw Drzewa, nie obciążając baterii ani procesora na urządzeniach mobilnych (iPad / iPhone) i komputerach Mac.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v609`.

## 5.0 — 2026-11-11 (Wersja v608)

- **Nowy motyw wizualny czytania Biblii: „Światło na ścieżce” (16:9):**
  - **Inspiracja biblijna (Psalm 119:105):** Wprowadzono nowy motyw graficzny oparty na słowach: *„Twoje słowo jest lampą dla moich stóp i światłem na mojej drodze”*. Postęp w czytaniu Biblii jest obrazowany przez fotorealistyczną ścieżkę biegnącą przez majestatyczny las, wzdłuż której zapalają się kolejne latarnie, a sceneria stopniowo rozjaśnia się od zmierzchu, przez poranek we mgle, aż po pełny słoneczny blask.
  - **52 etapy dla planu rocznego i 13 etapów dla planu 90-dniowego:** Zaimplementowano precyzyjny silnik wizualny, który na podstawie rzeczywiście ukończonych dni czytania płynnie reguluje natężenie światła i sekwencyjnie zapala 7 latarni na ścieżce (bez nakładających się artefaktów czy przeskoków kadrów).
  - **Siatka tygodni w zakładce Statystyki:** W zakładce *Statystyki i postęp* dodano nową kartę *🏮 Światło na ścieżce*, prezentującą pełną siatkę 52 tygodni (dla planu rocznego) lub 13 tygodni (dla planu 90-dniowego) z miniaturami krajobrazu, stanem oświetlenia i liczbą zapalonych lampionów.
  - **Otwarta Biblia na finiszu:** Po ukończeniu co najmniej 95% planu czytania, na pierwszym planie przy rozświetlonym lampionie pojawia się otwarta księga Pisma Świętego ze złocistą zakładką.
  - **Pełna kontrola użytkownika & nienaruszalność danych:** Użytkownik może w każdej chwili przełączać się między motywem *🏮 Światło na ścieżce* a klasycznym *🌳 Drzewo wzrostu* zarówno za pomocą przełącznika w nagłówku karty planu, jak i w Ustawieniach aplikacji. Wszystkie istniejące dane, baza `CentrumDniDone`, notatki, etykiety i serie czytania pozostały w 100% nienaruszone.
  - **Pełna praca offline:** Zasoby graficzne w formacie WebP 16:9 (`forest-night.webp`, `forest-dawn.webp`, `forest-morning.webp`) zostały włączone do magazynu pamięci podręcznej Service Workera.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v608`.

## 5.0 — 2026-11-10 (Wersja v607)

- **Zunifikowane wymiary, marginesy i układ ekranów w Centrum Studium:**
  - **Spójna szerokość wszystkich zakładek:** Usunięto rozbieżne ograniczenia szerokości (`max-width: 1440px` vs `1640px` vs `1480px`) pomiędzy Pulpitem Studium, Celami i nawykami, Projektami, Do przeczytania, Do opracowania, Statystykami, Kalendarzem oraz Bezpieczeństwem.
  - **Brak przeskoków ekranu przy przełączaniu:** Wszystkie podstrony w Centrum Studium korzystają ze zunifikowanego kontenera (`.cenCentrumShell` i `.cenCentrumMain`), co eliminuje irytujące „skakanie” marginesów i szerokości przy przechodzeniu między zakładkami w bocznym menu.
  - **Perfekcyjne dopasowanie na iPadzie i Macu:** Zoptymalizowano siatki kart i kafelków statystyk pod kątem podziału ekranu (iPad Split View) oraz szerokich ekranów Maca, zapewniając idealną symetrię i czytelność.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v607`.

## 5.0 — 2026-11-10 (Wersja v606)

- **Klarowne etykiety przycisku zatwierdzenia czytania (usunięcie mylącego napisu):**
  - **Eliminacja niejednoznaczności:** Dawny przycisk z napisem czasu przeszłego *„✓ Ukończyłem dzisiejsze czytanie”* i zielonym ptaszkiem wprowadzał w błąd, sugerując użytkownikowi, że aplikacja samoczynnie uznała dzień za przeczytany.
  - **Przejrzyste wezwanie do działania:** Przed kliknięciem przycisk wyraźnie zachęca do zatwierdzenia: *„📖 Oznacz jako przeczytane na dziś”*, a w przypadku zaległości: *„📖 Oznacz zaległy Dzień X jako przeczytany”*.
  - **Dopasowanie do zaległych fragmentów:** Gdy nadrabiany jest wcześniejszy dzień (np. Dzień 38 z niedzieli), przycisk nie nazywa go już fałszywie „dzisiejszym czytaniem”, lecz precyzyjnie wskazuje zaległy dzień.
  - **Szybki skok do dnia dzisiejszego:** Dodano klikalny przycisk *„Dziś w kalendarzu: Dzień X ➔”*, pozwalający jednym ruchem przejść bezpośrednio do dzisiejszego przydziału czytania.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v606`.

## 5.0 — 2026-11-10 (Wersja v605)

- **Nowy, szlachetny projekt Ekranu Powitalnego & fioletowy przycisk JW Library:**
  - **Fioletowy przycisk JW Library:** Zastąpiono dawny niebieski przycisk eleganckim, fioletowo-królewskim przyciskiem w barwach oficjalnej ikony aplikacji *JW Library*, z subtelnym obramowaniem i miękkim cieniem.
  - **Harmonijne, wyrównane karty:** Karta Zadania na dziś i Karta Skarbnicy duchowej mają idealnie wyrównane wysokości i kończą się w równej linii bazowej przycisków akcji.
  - **Duchowa seria regularnego czytania:** Wprowadzono wskaźnik stałości czytania Słowa Bożego (np. *🔥 14 dni z rzędu*) prezentowany obok drzewa owoców ducha.
  - **Skarbnica duchowa w stylu pergaminu:** Dodano dyskretny znak wodny cytatu `“` w tle, złocisty badge wersetu z *Biblii do studium*, szlachetną typografię szeryfową oraz przycisk *„Następna myśl ↻”*.
  - **Udoskonalona sekcja celów i nawyków:** Dodano wizualne paski postępu tygodniowego (np. *71%*) oraz wyróżniającą etykietę **DZIŚ** na bieżącym dniu tygodnia.
  - **Dynamiczny werset przewodni rozmyślania:** W dolnej belce dodano przycisk *„Inny werset zachęty ↻”*, który pozwala w locie losować kolejne pokrzepiające wersety z *Biblii do studium* (Jozuego 1:8, Psalm 1:2,3, Przysłów 3:5,6, Rzymian 12:2, Izajasza 30:21).
  - Podniesiono wersję pamięci podręcznej Service Workera do `v605`.

## 5.0 — 2026-11-10 (Wersja v604)

- **Uproszczenie Ekranu Powitalnego (usunięcie technicznych oznaczeń wersji):**
  - **Czysty, skupiony Ekran Powitalny:** Zgodnie z przeznaczeniem ekranu powitalnego jako odrębnej, spokojnej przestrzeni do codziennych duchowych rozważań, usunięto z niego etykietę wersji w prawym górnym rogu banera oraz techniczną stopkę magazynu offline z dołu strony.
  - **Dostępność wersji i narzędzi diagnostycznych w odpowiednich miejscach:** Oznaczenie wersji i kompilacji (`5.0 (v604)`), stan magazynu pamięci podręcznej Service Workera oraz okno historii zmian (Changelog) pozostają w pełni dostępne w głównym Pulpicie Studium (Centrum), w stopce pulpitu, w ustawieniach oraz na bocznym pasku nawigacji (również w trybie 58 px na iPadzie).
  - Podniesiono wersję pamięci podręcznej Service Workera do `v604`.

## 5.0 — 2026-11-09 (Wersja v603)

- **Klarowna prezentacja myśli w karcie „Z Twojej duchowej skarbnicy” (usunięcie powtórzeń):**
  - **Usunięcie sztucznego pola „Wniosek ze studium osobistego”:** Wyeliminowano algorytmiczny błąd, który powodował, że jednolite notatki użytkownika (np. komentarze z Biblii do studium) były wyświetlane dwukrotnie — najpierw jako rzekomy „cytat”, a zaraz pod nim powtarzane słowo w słowo w ramce „Wniosek”.
  - **Spójny i elegancki układ karty duchowego klejnotu:** Karta prezentuje teraz czystą, spójną myśl biblijną lub komentarz ze studium z wyraźnym odnośnikiem 📜, estetycznym złotym akcentem, etykietami oraz przyciskami *„Otwórz notatkę 📖”* i *„Następna myśl ↻”*.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v603`.

## 5.0 — 2026-11-09 (Wersja v602)

- **Powszechny system widoczności wersji aplikacji w interfejsie i weryfikacja magazynu pamięci podręcznej (Cache):**
  - **Pełne oznaczenie kompilacji `5.0 (v602)`:** Zastąpiono statyczne oznaczenie `v5.0` formatem z dokładnym numerem kompilacji i wersji Service Workera.
  - **Widoczność na Ekranie Powitalnym (Centrum Studium):**
    - W prawym górnym rogu banera powitalnego dodano klikalną pigułkę `● 5.0 v602` z pulsującą kontrolką stanu synchronizacji offline.
    - Na dole Centrum Studium dodano elegancką stopkę z oznaczeniem wersji, statusem magazynu offline oraz przyciskami *„Co nowego w v602 ↗”* i *„Sprawdź aktualizacje 🔄”*.
  - **Widoczność na pasku bocznym (w tym 58 px na iPadzie i w Split View):**
    - W trybie rozwiniętym: pod nazwą aplikacji widnieje klikalna plakietka `v5.0 v602`.
    - W trybie zwiniętym (58 px Icon Rail): tuż pod logo `JW` dodano stały mikro-badge `v602`, dzięki czemu na każdym zrzucie ekranu od razu widać aktywną kompilację.
  - **Nowe okno historii zmian (Changelog Modal):**
    - Kliknięcie w dowolną plakietkę wersji otwiera czytelne okno dialogowe z zestawieniem najważniejszych nowości z ostatnich wersji oraz przyciskiem *„Wymuś odświeżenie 🔄”*.
  - **Weryfikacja pamięci podręcznej Service Workera w czasie rzeczywistym:**
    - Aplikacja automatycznie bada zawartość `caches.keys()`, by upewnić się, czy przeglądarka załadowała najświeższy kod, czy korzysta ze starszej kopii.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v602`.

## 5.0 — 2026-11-09 (Wersja v601)

- **Optymalizacja widoku dzielonego ekranu (Split View na iPadzie i Macu) oraz naprawa błędów przycisków narożnych:**
  - **Usunięcie zagubionego krzyżyka `✕` i zielonego przycisku w prawym górnym rogu czytnika:**
    - Zastąpiono surowy, wiszący w rogu ekranu okrągły przycisk `✕` profesjonalną pigułką nawigacyjną `✕ Zamknij` w stylu iPadOS/macOS z bezpiecznym tłem, efektem frosted glass i etykietą tekstową.
    - W trybach Split View (podział ekranu na iPadzie i Macu) oraz na tabletach i telefonach ukryto przycisk `⛶` pełnego ekranu (`#fsFull`), który w widoku podzielonym nie ma zastosowania, powodował błędy WebKit i kolidował z systemowymi kontrolkami multitaskingu iPadOS (`...`).
    - Zwiększono prawy margines bezpieczeństwa nagłówka i tytułu notatki (`padding-right: clamp(96px, 15vw, 150px)`), dzięki czemu długie tytuły notatek nigdy nie kolidują z przyciskiem zamykania.
  - **Naprawa zduplikowanego krzyżyka `✕` na pasku bocznym (Icon Rail):**
    - Wyeliminowano błąd reguły CSS, która wymuszała wyświetlanie przycisku zamykania paska bocznego (`.sidebar-close-btn`) w lewym górnym rogu na zwiniętym pasku ikon (58px), przez co krzyżyk nakładał się brzydko na logo `JW`.
    - Przycisk zamykania paska bocznego jest teraz aktywny wyłącznie wtedy, gdy wysuwany drawer mobilny jest rzeczywiście otwarty.
  - **Prawidłowe warstwy `z-index` i izolacja czytnika:**
    - Wyeliminowano przenikanie paska bocznego (`#modernSidebar`) na lewą krawędź czytnika notatek w trybie Split View (`body.fs-open`). Czytnik obejmuje pełną szerokość przydzielonego okna bez zasłaniania treści.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v601`.

## 5.0 — 2026-11-09 (Wersja v600)

- **Kalendarzowe przypisanie i jednoznaczny status ukończenia czytania Biblii na Ekranie Powitalnym:**
  - **Bezpośrednie powiązanie z kalendarzem:** Do każdego dnia planu wyświetlana jest dokładna data kalendarzowa (np. *„Dzień 38 z 90 • Poniedziałek, 9 listopada”*), wyliczana ze stałej daty startu planu.
  - **Jednoznaczny stan ukończenia czytania na dany dzień:**
    - **Gdy czytanie na dziś zostało ukończone:** Wyświetla się szmaragdowy badge *„✓ Dzisiejsze czytanie ukończone”*, zielone obramowanie karty, fragmenty z ptaszkami `✓`, zielony przycisk *„✓ Ukończyłeś czytanie na dziś! (Kliknij, aby cofnąć)”* oraz elegancki kafelek z zapowiedzią jutrzejszego czytania (*„📅 Jutrzejsze czytanie: Dzień 39 • Dzieje 22-24”*) z przyciskiem *„Czytaj z wyprzedzeniem ➔”*.
    - **Gdy czytanie na dziś jeszcze oczekuje:** Wyświetla się niebieski badge *„📖 Zadanie na dziś • [data]”* oraz aktywny przycisk *„✓ Ukończyłem dzisiejsze czytanie”*.
    - **Obsługa zaległości i czytania z wyprzedzeniem:** Jeśli użytkownik nadrabia zaległości lub czyta naprzód, karta wyraźnie wskazuje status (*„⚠️ Zaległy fragment”* lub *„🚀 Czytasz z wyprzedzeniem”*) wraz z odniesieniem do bieżącego dnia w kalendarzu.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v600`.

## 5.0 — 2026-11-09 (Wersja v599)

- **Dosłowna zgodność wszystkich cytatów z zrewidowanym Pismem Świętym w Przekładzie Nowego Świata — Biblia do studium (NWT 2020/2025):**
  - **1 Tymoteusza 4:15:** Zaktualizowano cytat do dokładnego brzmienia zrewidowanego Przekładu Nowego Świata:
    > *„Zastanawiaj się nad tymi rzeczami, bądź nimi pochłonięty, żeby wszyscy wyraźnie widzieli twój postęp.”*
  - **Jozuego 1:8:** Zaktualizowano cytat w banerze powitalnym, przypomnieniach i notatkach wzorcowych do dokładnego brzmienia NWT 2020:
    > *„Niech ta księga Prawa zawsze będzie na twoich ustach i uważnie ją czytaj dniem i nocą, żeby ściśle trzymać się wszystkiego, co jest w niej napisane. Wtedy odniesiesz sukces i będziesz działać mądrze.”*
  - **Usunięcie nieautoryzowanych dopisków:** Z banera powitalnego usunięto sformułowanie *„niech Jehowa obficie błogosławi Twoje dzisiejsze rozważania”* — podtytuł skupia się teraz czysto na dosłownym wersecie biblijnym z Jozuego 1:8.
  - **Psalm 1:2, 3:** Zaktualizowano cytat w Drzewie Wzrostu Duchowego oraz zbiorze klejnotów do brzmienia NWT 2020:
    > *„ale rozkoszuje się prawem Jehowy i uważnie je czyta dniem i nocą. Będzie jak drzewo zasadzone nad strumieniami, drzewo, które w odpowiednim czasie owocuje, którego liście nie więdną. I wszystko, co robi, przyniesie pomyślność.”*
  - **Zbiór klejnotów duchowych i przypomnień:** Zaktualizowano wszystkie wersety (m.in. Filipian 4:6-7, Przysłów 3:5-6, Rzymian 12:2, Izajasza 41:10, Hebrajczyków 4:12, 1 Piotra 5:6-7, Psalm 119:105, 2 Tymoteusza 3:16) do dosłownego tekstu z serwisu jw.org i aplikacji JW Library.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v599`.

## 5.0 — 2026-11-09 (Wersja v598)

- **Rozdzielenie Ekranu Powitalnego od Pulpitu Centrum Studium (koniec z przeładowaniem informacjami):**
  - **Dedykowany Ekran Powitalny (`powitanie`):**
    - Wyodrębniono poranny ekran skupienia jako osobną, przejrzystą przestrzeń w aplikacji wyświetlaną natychmiast przy uruchomieniu.
    - Zawiera wyłącznie to, co potrzebne na początek dnia: osobiste powitanie i datę, wyznaczone fragmenty czytania Biblii na dziś z przyciskami **JW Library 📖**, wylosowany klejnot duchowy z wnioskiem do rozważenia, teokratyczne cele/nawyki oraz werset z 1 Tymoteusza 4:15.
    - Na dole ekranu powitalnego dodano wygodne przyciski szybkiego przejścia: *„Przejdź do Pulpitu Studium ➔”* oraz *„Otwórz wszystkie notatki 📖”*.
  - **Uporządkowany, czysty Pulpit Studium (`centrum`):**
    - Z głównego pulpitu Centrum Studium usunięto przeładowujące zdublowane karty zadań i notatek.
    - Pulpit powrócił do czytelnego, przejrzystego układu z banerem profilu, estetycznym odnośnikiem *„Dzisiejszy Ekran Powitalny & Zadanie na dziś ↗”* oraz 4 głównymi kafelkami (Aktywny plan czytania, Studium osobiste, Cele i nawyki, Statystyki).
  - **Nowy element nawigacji bocznej:**
    - W panelu nawigacji Centrum dodano pozycję *„☀️ Ekran powitalny”* tuż nad *„Pulpit studium”*, umożliwiając łatwe przełączanie między porannym podsumowaniem a pełnym pulpitem.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v598`.

## 5.0 — 2026-11-09 (Wersja v597)

- **Wierne stosowanie Pisma Świętego w Przekładzie Nowego Świata — wydanie do studium (`nwtsty`):**
  - **Bezpośrednie otwieranie Biblii do studium w JW Library:** W generatorze odnośników biblijnych (`finderUrl`) ustawiono stały symbol `pub=nwtsty`, gwarantując, że każdy werset, rozdział i fragment otwierany w JW Library uruchamia się w *Piśmie Świętym w Przekładzie Nowego Świata — Biblia do studium*.
  - **Weryfikacja i uaktualnienie wszystkich cytatów w aplikacji:**
    - **1 Tymoteusza 4:15:** *„Rozmyślaj o tym, bądź tym pochłonięty, aby twój postęp był widoczny dla wszystkich.”* (z podpisem: *Pismo Święte w Przekładzie Nowego Świata — Biblia do studium*).
    - **Psalm 1:2, 3:** *„Ma upodobanie w prawie Jehowy i czyta Jego prawo półgłosem dniem i nocą. Będzie jak drzewo zasadzone nad strumieniami wód, które wydaje owoc w swoim czasie i którego liście nie usychają. Wszystko, co czyni, przyniesie mu sukces.”* (w Drzewie Wzrostu Duchowego oraz zbiorze klejnotów).
    - **Jozuego 1:8:** *„Księga tego Prawa niech nie oddala się od twoich ust. Masz czytać ją półgłosem dniem i nocą, żeby starannie stosować się do wszystkiego, co w niej napisano, bo wtedy odniesiesz sukces i będziesz postępować mądrze.”* (w banerze powitalnym i przypomnieniach).
    - **Zbiór duchowych klejnotów (NWT Study Edition):** Wzbogacono pulę losowanych myśli duchowych o wersety dosłownie zaczerpnięte z *Biblii do studium* (m.in. Flp 4:6-7, Joz 1:8, Ps 1:2-3, Prz 3:5-6, Rz 12:2, Iz 41:10, Hbr 4:12, 1 Ptr 5:6-7, Gal 5:22-23).
    - **Powiadomienia i przypomnienia:** Uaktualniono cytaty z Mt 4:4, 2 Tm 3:16, Ps 119:105, Dz 17:11 do brzmienia Przekładu Nowego Świata.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v597`.

## 5.0 — 2026-11-09 (Wersja v596)

- **Poprawa wyglądu i działania kafelków nawyków w Centrum Studium (Ekran Powitalny):**
  - **Usunięcie błędu `undefined`:** Naprawiono odczyt właściwości dni tygodnia z generatora tygodnia (błędne odwołanie do `d.date` i `d.done` zastąpiono prawidłowymi `d.dateStr`, `d.dayName`, `d.dayNum` oraz `d.isDone`).
  - **Nowy, przejrzysty pasek 7 dni tygodnia:** Zastąpiono zlewające się kropki eleganckimi miniprzyciskami (Pn, Wt, Śr, Cz, Pt, So, Nd) z numerami dni miesiąca.
  - **Pełna interaktywność:** Każdy dzień w kafelku stał się klikalnym przyciskiem (`data-cel-habit-day`), dzięki czemu użytkownik może bezpośrednio z ekranu powitalnego jednym dotknięciem zaliczyć lub odznaczyć wykonanie nawyku w danym dniu.
  - **Wyróżnienie dzisiejszego dnia i ukończenia:** Dzisiejszy dzień posiada akcentową ramkę i podświetlenie, dni ukończone oznaczane są szmaragdową zielenią ze znacznikiem `✓`, a w przypadku spełnienia tygodniowego celu pojawia się odznaka *„Cel osiągnięty ✓”*.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v596`.

## 5.0 — 2026-11-09 (Wersja v595)

- **Ekran powitalny codziennego studium wyświetlany natychmiast przy otwieraniu aplikacji:**
  - **Naprawa logiki startowej:**
    - Usunięto kolizyjny warunek w `centrCosWybrane()`, który błędnie traktował domyślne sortowanie notatek jako aktywny filtr, przez co Centrum Studium (Ekran Powitalny) było ukrywane podczas uruchamiania aplikacji.
    - Ustawiono domyślny tryb startowy na `centrum` oraz dodano bezpośrednie wywołanie otwierania ekranu powitalnego w procedurze startowej `boot()` (zarówno na iPadzie, iPhone, jak i na komputerze).
  - **Wdrożenie pełnego ekranu powitalnego codziennego studium:**
    - **Spersonalizowany baner powitalny:** Ciepłe powitanie użytkownika w retoryce Świadków Jehowy (*„Dzień dobry, [Imię]! 👋 Niech Jehowa obficie błogosławi Twoje dzisiejsze rozważania”*), data teokratyczna oraz awatar ze zdjęciem lub symbolem.
    - **Zadanie na dziś (Czytanie Biblii):** Tytuł aktywnego planu czytania, numer dnia, wyznaczone rozdziały z przyciskami **JW Library 📖** (uruchamiającymi bezpośrednio aplikację JW Library), minibar Drzewa Owoców Ducha oraz przycisk zaliczenia dnia.
    - **Klejnot duchowy z Twojej skarbnicy (Losowa notatka):** Dynamiczne losowanie notatki z bazy osobistych notatek użytkownika wraz z wersetem i wnioskiem do rozważenia, z przyciskami *„Otwórz notatkę 📖”* oraz *„Następna myśl / Losuj inny 🎲”*.
    - **Teokratyczne cele i nawyki:** Przegląd aktywnych celów duchowych (codzienne czytanie Biblii z dniami tygodnia, zebranie, służba kaznodziejska).
    - **Myśl do rozmyślania na dziś:** Werset z 1 Tymoteusza 4:15.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v595`.

## 5.0 — 2026-11-09 (Wersja v594)

- **Bezpośrednie otwieranie wersetów w aplikacji JW Library na iPadzie i iPhone:**
  - Naprawiono mechanizm Universal Links (`openUrlJWL`) dla urządzeń z systemem iPadOS i iOS. Dotychczasowe wymuszanie `target="_blank"` powodowało, że Safari otwierało stronę internetową w nowej karcie zamiast przekazać odnośnik do zainstalowanej aplikacji JW Library.
  - Wprowadzono bezpośrednią nawigację systemową na urządzeniach mobilnych Apple, dzięki czemu kliknięcie wersetu natychmiast wywołuje aplikację **JW Library** z otwarciem konkretnego rozdziału Biblii do studium (*nwtsty*).
  - W prototypie i elementach interfejsu uaktualniono etykiety przycisków na **„JW Library 📖”** oraz zaktualizowano powiadomienia na *„Otwieranie [Werset] w aplikacji JW Library…”*.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v594`.

## 5.0 — 2026-11-09 (Wersja v593)

- **Własne zdjęcie lub grafika profilu użytkownika (100% lokalnie i prywatnie):**
  - **Wgrywanie zdjęć i grafik z urządzenia:**
    - W oknie Ustawień (karta „Profil”) dodano przycisk **„Wgraj zdjęcie z urządzenia”** obsługujący zdjęcia z dysku komputera, galerii lub aparatu iPada / iPhone'a.
    - Automatyczne centrowanie i inteligentna kompresja (kwadratowy center-crop do 192×192 px, ~8-12 KB), co zapewnia błyskawiczne wczytywanie i brak obciążenia pamięci.
  - **Kolekcja gotowych symboli studium i wiary:**
    - Zestaw 12 estetycznych grafik / symboli do wyboru jednym kliknięciem (np. 📖 Pismo Święte, 🕊️ Gołębica, 🏛️ Świątynia, 🏔️ Góra, 🌳 Drzewo życia, ⛵ Łódź, 🛡️ Tarcza wiary, 💎 Klejnot, 🌅 Świt, 🌿 Gałązka oliwna, 🦁 Lew Judy, 🐑 Trzoda).
    - Możliwość usunięcia grafiki przyciskiem „Usuń grafikę” i powrotu do kolorowego gradientu z inicjałami.
  - **Spójna prezentacja awatara w całej aplikacji:**
    - Zdjęcie lub grafika automatycznie pojawia się na karcie profilu w lewym pasku bocznym (`#sidebarUserAvatar`), w banerze powitalnym Centrum Studium (`.cenUserAvatar`) oraz w oknie Ustawień.
  - **Bezpieczeństwo i kopie zapasowe:**
    - Wszystkie dane graficzne są przechowywane **wyłącznie lokalnie** w pamięci urządzenia (`localStorage`), bez wysyłania do chmury.
    - Awatar jest uwzględniony w strukturze kopii zapasowej (`daneKopii().userAvatar`), dzięki czemu jest bezpiecznie zachowywany i przywracany przy imporcie danych.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v593`.

## 5.0 — 2026-11-09 (Wersja v592)

- **Personalizacja profilu użytkownika (Imię / Pseudonim) i integracja w całej aplikacji:**
  - **Możliwość ustawienia własnej nazwy użytkownika:**
    - Nowa dedykowana karta **„Profil”** w Oknie Ustawień (`#modalSettings`) jako pierwsza domyślna zakładka, z podglądem na żywo powitań, powiadomień i nagłówków.
    - Wizualna, klikalna karta użytkownika w lewym pasku bocznym (`#modernSidebar`), prezentująca awatar z dynamicznymi inicjałami, nazwę profilu oraz szybki skrót edycji.
    - Szybki baner powitalny na pulpicie głównym Centrum Studium z możliwością natychmiastowego wpisania i zapisania imienia jednym kliknięciem lub klawiszem Enter.
  - **Spójne posługiwanie się nazwą użytkownika w aplikacji:**
    - **Pulpit Centrum Studium:** Dynamiczne powitania w zależności od pory dnia („Dzień dobry, Jan!”, „Dobry wieczór, Jan!”), spersonalizowany przycisk dzisiejszego zadania studium.
    - **Plany czytania Biblii:** Spersonalizowany nagłówek aktywnego planu („Plan czytania — Jan”), baner Drzewa Owoców Ducha („Owoce ducha w planie czytania — Jan”), oraz przycisk zaliczenia dnia („Ukończyłem dzisiejsze czytanie, Jan”).
    - **Powiadomienia Toast i Celebracje:** Gratulacje po ukończeniu fragmentu, całego dnia czytania, zdobyciu nowego Owocu Ducha, ukończeniu celów duchowych, zrealizowaniu etapów lub osiągnięciu serii nawyków wzywają użytkownika po imieniu (np. „🎉 Brawo, Jan! Ukończono wszystkie fragmenty na Dzień X!”, „🔥 Wspaniała seria, Jan! Już 7 dni z rzędu!”).
    - **Kopie zapasowe i eksport:** Nazwa użytkownika jest uwzględniana w strukturze pliku JSON kopii zapasowej (`daneKopii().userName`), w nazwie pobieranego lub udostępnianego pliku (`moje-notatki-grzegorz-kopia-RRRR-MM-DD.json`) oraz automatycznie przywracana podczas wczytywania kopii.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v592`.

## 5.0 — 2026-11-09 (Wersja v591)

- **Nowoczesny falujący potencjometr audio (Waveform) dostosowany do głosu:**
  - Wprowadzono estetyczny, responsywny pasek audio stylizowany na standardy Apple Voice Memos / Telegram z organicznym falującym potencjometrem (36 słupków fali dźwiękowej o zróżnicowanej wysokości).
  - **Dynamiczna modulacja fali głosu:**
    - Podczas odtwarzania nagrań głosowych (zarówno z wbudowanego Dyktafonu, jak i dodanych plików MP3), słupek po słupku faluje dynamicznie w rytm i ton mowy ludzkiej.
    - Zintegrowano Web Audio API (`AudioContext` + `AnalyserNode`) do analizy rzeczywistych częstotliwości głosu w czasie rzeczywistym.
    - Wdrożono inteligentny algorytm modulacji głosu (kadencja sylabiczna i fale harmoniczne mowy), który płynnie ożywia potencjometr bez ryzyka wyciszenia dźwięku przez ograniczenia CORS.
  - **Progres odtwarzania i wskaźnik głowicy (Playhead):**
    - Słupki przed pozycją kursora podświetlają się żywym szmaragdowo-akcentowym gradientem z subtelną poświatą neonową (`.played`), aktywny punkt pulsuje (`.active`), a głowica z punktem magnetycznym (`.jmp-playhead-dot`) płynnie przesuwa się po osi czasu.
    - Pełna obsługa precyzyjnego przewijania dotykiem i myszką (scrubbing) bezpośrednio po falach dźwiękowych.
  - **Animowany VU-metr w ikonie audio:**
    - Miniaturowy 4-pasmowy korektor VU-metr w ikonie nagrania pulsuje w czasie odtwarzania dźwięku.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v591`.

## 5.0 — 2026-11-09 (Wersja v590)

- **Eliminacja błędnego oznaczania przyszłych miesięcy (np. grudnia) w kalendarzu czytania:**
  - Zdiagnozowano i usunięto błąd w kalendarzu miesięcznym, gdzie numer dnia miesiąca (`d = 1..31`) był bezpośrednio utożsamiany z numerem dnia planu (`planDay = d`), co powodowało, że w każdym kolejnym miesiącu (w tym w grudniu) pierwsze dni wyglądały na przeczytane, mimo że grudzień jeszcze w ogóle nie nastąpił.
  - Wdrożono rzeczywiste mapowanie dat kalendarzowych na oś czasu planu (`diffDays = (cellDate - startDate)`). Dni w przyszłości (`cellDate > dzisiaj`) są teraz jednoznacznie i logicznie traktowane jako **Zaplanowane (`dot-future`)**, a nie przeczytane.
- **Równoległe korzystanie z wielu planów czytania Biblii:**
  - Dodano pełne wsparcie i dedykowany panel **„Twoje równoległe plany czytania”** bezpośrednio na pulpicie czytania, umożliwiający jednoczesne prowadzenie kilku niezależnych planów (np. 90-dniowego planu o życiu Jezusa rano i planu rocznego wieczorem).
  - Każdy plan zachowuje w 100% niezależny zapis ukończonych dni, fragmentów, notatek i statystyk. Przełączanie między planami odbywa się jednym kliknięciem bez utraty postępu.
  - Podniesiono wersję pamięci podręcznej Service Workera do `v590`.

## 5.0 — 2026-11-09 (Wersja v589)

- **Plany czytania Biblii (np. 90 dni) i Kalendarz — wyraźna widoczność nieprzeczytanych dni i reset planu:**
  - **Siatka dni planu (1–90):** Wprowadzono nowoczesny, przejrzysty widok siatki prezentujący wszystkie dni aktywnego planu z numerem dnia, fragmentami biblijnymi, odznakami statusu (✓ Ukończono, ◉ Dzisiaj, ⚠️ Nieprzeczytane, ⏳ Zaplanowane) oraz szybkim przyciskiem bezpośredniego oznaczania (`✓` / `○`) bez konieczności wchodzenia w szczegóły każdego dnia.
  - **Widoczność dni zaległych / nieprzeczytanych:** Jeśli którykolwiek dzień przed bieżącym (`d < curDzien`) nie został przeczytany, jest natychmiast wyróżniony ciepłą koralową ramką, jaskrawą kropką ostrzegawczą (`dot-missed`) oraz plakietką `⚠️ Nieprzeczytane` (zarówno w siatce, na liście dni, jak i w kalendarzu miesięcznym).
  - **Karta zaległości na pulpicie planu:** Dodano wyraźny baner z ostrzeżeniem o zaległych dniach i jednym kliknięciem przenoszącym do listy zaległości.
  - **Przycisk resetowania planu („↺ Zacznij od nowa”):** Dodano bezpieczny przycisk z potwierdzeniem czyszczący postęp wybranego planu do Dnia 1.
  - **Automatyczne czyszczenie mocków 90 dni:** Usunięto stare dane testowe, które automatycznie oznaczały wszystkie 90 dni jako ukończone w planach Życie Jezusa i Nowy Testament.
  - **Usprawnienia wizualne i naprawa błędów interfejsu (Modern Elevation):**
    - Naprawiono zdublowany napis „Nowa notatkaNowa” na iPadzie i w oknach poniżej 1400px poprzez wyłączenie kolizyjnego pseudo-elementu `::after`.
    - Wyeliminowano zwijanie się kart notatek do cienkich linii na iPhone (usunięto `contain: layout` powodujący zapadanie się wysokości w WebKit Safari, gwarantując stałą minimalną wysokość i czytelność ~10 linii tekstu notatki).
    - Podniesiono wersję pamięci podręcznej Service Workera do `v589`.

## 5.0 — 2026-11-06 (Wersja v588)

- **Eliminacja samoczynnego przewijania okna do góry po powrocie do aplikacji:**
  - Zidentyfikowano błąd w procedurze pozycjonowania kursora (`kbPokazKursor`), która przy braku punktowego zaznaczenia w edytorze tekstu (`contenteditable`) brała prostokąt całego bloku artykułu. Ponieważ góra przewiniętego artykułu znajdowała się poza ekranem, funkcja błędnie interpretowała to jako schowanie kursora pod górną belkę i gwałtownie cofała przewinięcie do zera (`scrollTop = 0`).
  - Wprowadzono rygorystyczne sprawdzanie wysokości kursora (`height < 90px`) — przy braku precyzyjnego kursora widok nie jest ruszany i zachowuje dokładnie ustaloną pozycję.
  - Dodano czasową blokadę automatycznego przewijania (`1.2 s`) natychmiast po powrocie z innej aplikacji (`visibilitychange`, `pageshow`, `focus`), zabezpieczającą ekran przed szarpnięciami podczas animacji systemowych iPadOS.
  - Wyłączono niekontrolowane automatyczne przeładowywanie strony (`location.reload`) przy zmianie kontrolera Service Workera, gdy użytkownik aktywnie edytuje notatkę lub korzysta z czytnika.
  - Usunięto agresywne `self.skipWaiting()` z etapu instalacji Service Workera i podniesiono wersję pamięci podręcznej do `v588`.

## 5.0 — 2026-11-06 (Wersja v587)

- **Całkowita eliminacja zawieszania edytora i klawiatury na iPadzie po powrocie z innej aplikacji:**
  - Zidentyfikowano i wyeliminowano kolizję w silniku WebKit (iPadOS/iOS), w której sztuczne wywołania `.blur()` i `.focus()` rejestrowane w zdarzeniach `pointerdown` i `click` przerywały natywny gest dotknięcia ekranu (`becomeFirstResponder` w UIKit).
  - Usunięto kolizyjne listenery zdarzeń dotykowych ingerujące w naturalne zachowanie pól `contenteditable`.
  - Wdrożono czyste, bezinwazyjne odświeżanie atrybutów edytora po powrocie z tła (bez sztucznego przestawiania fokusu), dzięki czemu dotknięcie ekranu palcem lub Apple Pencilem natychmiast wysuwa klawiaturę bez konieczności klikania „Zapisz” i „Edytuj”.
  - Zabezpieczono obsługę fizycznych klawiatur (Apple Magic Keyboard / Smart Keyboard Folio) poprzez dedykowany nasłuch `keydown` aktywujący edytor przy naciśnięciu dowolnego klawisza znakowego.
  - Zabezpieczono procedurę powrotu przed wielokrotnym nakładaniem się zdarzeń (`debounce` 400 ms dla `visibilitychange`, `pageshow` i `focus`).
  - Podniesiono wersję pamięci podręcznej Service Workera do `v587`.

## 5.0 — 2026-11-05 (Wydanie 5.0)

- **Uproszczenie widoków notatek do 2 opcji (Lista notatek oraz Widok tablicy):**
  - Zredukowano przełącznik widoków do dwóch przejrzystych i jednoznacznych trybów: **Lista notatek** oraz **Widok tablicy** (wycofano zbędne tryby pośrednie).
  - W widoku listy na telefonach i mniejszych ekranach każda karta notatki ma zwięzłą, zoptymalizowaną wysokość obejmującą około 10 linii tekstu z łagodnym zanikaniem, eliminując konieczność przewijania kilometrowych artykułów w widoku ogólnym.
- **Oszczędzanie zasobów i bateria (lekkie porcje + wczytywanie z tła):**
  - Zredukowano początkową liczbę renderowanych kart do 10–12 notatek na małych ekranach, co przyspieszyło start do zaledwie paru milisekund.
  - Kolejne notatki (po 15–20) ładują się płynnie i bezszelestnie w tle, gdy użytkownik zbliża się do dołu listy.
  - Karta bez wpisanego tytułu automatycznie przyjmuje fragment pierwszego zdania lub czytelny podpis zamiast pustego nagłówka.
- **Wymuszenie natychmiastowej aktualizacji w PWA (cache `v586`):**
  - Włączono bezpośrednie `self.skipWaiting()` i `self.clients.claim()` w Service Workerze, co sprawia, że iPhone i iPad nie zostają na starym buforze, lecz natychmiast przejmują najnowszy kod.
- **Naprawa znikających kart notatek na iPhonie (zwijanie do pustych linii):**
  - Wyeliminowano usterkę silnika WebKit (iOS Safari), gdzie reguła `content-visibility: auto` błędnie uznawała karty notatek wewnątrz przewijanego kontenera za niewidoczne i pomijała ich renderowanie, zwijając je do 1-pikselowych linii obramowania.
  - Przywrócono w pełni stabilną i bezpieczną izolację układu (`contain: layout style`), gwarantującą natychmiastowe wyświetlanie tytułów, treści, etykiet i narzędzi notatek.
- **Płynne automatyczne doładowywanie notatek przy przewijaniu (infinite scroll):**
  - Podpięto `IntersectionObserver` bezpośrednio pod kontener przewijania `#noteList` z zapasem 350 px (`rootMargin`), umożliwiając wyprzedzające doładowywanie kolejnych partii notatek.
  - Dodano sprzętowo optymalizowany nasłuch zdarzenia przewijania (`scroll` + `requestAnimationFrame`), zapewniający niezawodne ładowanie kolejnych notatek na iPhone i iPadzie bez zatrzymywania gestu.
- **Uporządkowanie struktury projektu i dokumentacji:**
  - Zsynchronizowano nazwę katalogu roboczego projektu (`JW-Study-5.0`) z nazwą aplikacji i repozytorium GitHub, tworząc symlink zachowujący wsteczną zgodność ścieżek narzędziowych.
  - Zarchiwizowano dawne kopie robocze do katalogu `docs/archiwalne/` i utworzono dedykowany katalog `docs/audyty/` dla raportów z audytów bezpieczeństwa.
  - Zredagowano kompletny podręcznik użytkownika i opis architektury w `README.md` oraz przewodnik wdrażania wydań w `docs/WYDANIE.md`.
- **Kompaktowy pasek odtwarzacza audio MP3 (cache `v582`):**
  - Wprowadzono nowoczesny, wąski profil odtwarzacza o wysokości zredukowanej do ~4 linii tekstu (~74 px), oszczędzający przestrzeń roboczą na iPadzie i telefonie.
  - Zoptymalizowano pasek postępu, wskaźniki czasu, przyciski sterujące i przełącznik tempa odtwarzania.
- **Optymalizacja odtwarzacza wideo:**
  - Uporządkowano skalowanie, proporcje i tryb pełnoekranowy osadzonych filmów wideo.
- **Filtr Anty-Mojibake:**
  - Wdrożono automatyczne czyszczenie tekstu wklejanego ze schowka z uszkodzonych znaków diakrytycznych i błędnych encji UTF-8/Windows-1250 (np. przy kopiowaniu z zewnętrznych asystentów AI).
- **Naprawa zacinania klawiatury na iPadOS (cache `v583`):**
  - Wyeliminowano usterkę WebKit powodującą utratę reakcji klawiatury po przełączeniu między aplikacjami (np. z JW Library) i powrocie do edycji notatki.
  - Wprowadzono automatyczne ponowne podpięcie respondera (`re-attach responder`) i synchronizację fokusu pola edycji.
- **Dopasowanie marginesu górnego dla iPadOS (cache `v584`):**
  - Obniżono górny nagłówek i boczny pasek narzędzi o jedną linię tekstu (~22 px) z uwzględnieniem `safe-area-inset-top`, zapewniając pełną czytelność interfejsu pod wskaźnikami zegara i baterii Apple.
- **Audyt bezpieczeństwa poświadczeń:**
  - Usunięto Personal Access Token z pliku `.git/config` i wdrożono bezpieczny mechanizm zarządzania poświadczeniami Git (`credential.helper`).

## 5.0 — 2026-09-29

- Naprawiono widoczność pól „Rozdział" i „Werset" w oknie nowej notatki na urządzeniach mobilnych.
- Pola `col-ch` i `col-v` otrzymały klasy CSS i jawne `flex` z `min-width`, eliminując znikanie pól przy wąskim ekranie.
- Poprawiono reguły `#modalNew .row > div` i `#modalNew .nn-ref .row > div` w media query dla ekranów ≤768 px.

## 3.57 — 2026-09-25

- Dodano inteligentną automatyczną wielką literę po kropce, pytajniku, wykrzykniku, wielokropku i nowej linii podczas pisania.
- Dodano filtr popularnych polskich skrótów (np., tzn., itd., itp., tzw., m.in., wg, godz., w., r., art., str., rozdz., wers., ks., św., dr, prof.).
- Dodano opcję włączania/wyłączania automatycznej wielkiej litery w menu narzędzi edytora.
- Rozszerzono funkcję „Uporządkuj polski tekst” o podnoszenie wielkich liter na początku zdań i akapitów.

## 3.56 — 2026-09-23

- Enter rozpoczyna nowy wiersz zwykłym stylem zamiast przenosić pogrubienie i inne formaty.
- Istniejąca prawa część tekstu zachowuje formatowanie po podziale wiersza.
- Zachowano zwarty odstęp oraz specjalne zachowanie list, tabel i nagłówków.
- Przeprowadzono ogólny audyt zapisu, importu, offline, wyszukiwania i edytora.
- Zestaw regresji rozszerzono do 50 testów.

## 3.55 — 2026-09-22

- Status gotowości offline wymaga teraz zapisania całego rdzenia aplikacji.
- Do obowiązkowego cache dodano wyszukiwarkę, biblioteki importu JW Library, WebAssembly, stronę OneNote i komplet ikon manifestu.
- Niepełne pobranie podczas pierwszej instalacji nie daje fałszywego komunikatu sukcesu.
- Dodano test dostępu do wymaganych zasobów po odłączeniu sieci.
- Zestaw regresji rozszerzono do 49 testów.

## 3.54 — 2026-09-21

- Przesunięto tytuł pełnoekranowej notatki poniżej systemowej strefy szkła iPadOS 27.
- Dodano nieprzezroczyste tło nagłówka w motywie zwykłym, sepii i ciemnym.
- Przesunięto przycisk zamknięcia razem z tytułem.
- Dodano osobne odstępy dla orientacji pionowej i poziomej.
- Zestaw regresji rozszerzono do 48 testów.

## 3.53 — 2026-09-21

- Dodano spis nagłówków z nawigacją i tymczasowym zwijaniem sekcji.
- Dodano bibliotekę własnych fragmentów i możliwość zapisania zaznaczonego tekstu.
- Fragmenty korzystają z trwałego magazynu szablonów i kopii danych.
- Dodano estetyczny wybór rozmiaru tabeli od 1 × 1 do 5 × 6.
- Dodano kontekstowy pasek tabeli z wyrównaniem, kolorami nagłówka oraz łączeniem i rozdzielaniem komórek.
- Rozszerzono sito zapisu o bezpieczne colspan, rowspan, wyrównanie i styl nagłówka.
- Zestaw regresji rozszerzono do 47 testów.

## 3.52 — 2026-09-21

- Dodano pasek kontekstowy pojawiający się przy zaznaczonym tekście.
- Dodano podświetlanie wszystkich wyników, przechodzenie między nimi oraz zamianę pojedynczą i zbiorczą.
- Dodano opcję rozróżniania wielkich liter w notatce.
- Włączono polski słownik systemowy, korektę i wielkie litery zdań.
- Dodano polskie cudzysłowy, korektę podwójnych spacji i spacji przed interpunkcją.
- Dodano ręczne porządkowanie całej notatki i pustych wierszy.
- Zestaw regresji rozszerzono do 44 testów.

## 3.51 — 2026-09-21

- Dodano powielanie i usuwanie akapitów, punktów list oraz zwartych wierszy BR.
- Dodano zmianę adresu i tekstu istniejącego linku oraz usuwanie linku bez utraty tekstu.
- Zabezpieczono odsyłacze do notatek tworzone skrótem @ przed przypadkową zmianą typu.
- Dodano wstawianie i usuwanie wierszy oraz kolumn, a także usuwanie całej tabeli.
- Wszystkie nowe operacje współpracują z zapisem i historią.
- Zestaw regresji rozszerzono do 41 testów.

## 3.50 — 2026-09-21

- Dodano wyróżnione bloki: Ważne, Wniosek, Pytanie i Przykład.
- Dodano malarz formatów z zastępowaniem wcześniejszego podświetlenia.
- Dodano przesuwanie akapitów i zwartych wierszy wyżej lub niżej.
- Ilustracje można podpisywać i obracać; podpis przesuwa się razem z obrazem.
- Rozszerzono sito zapisu o figury, podpisy, obrót i wyróżnione bloki.
- Zestaw regresji rozszerzono do 39 testów.

## 3.49 — 2026-09-21

- Enter w zwykłej treści tworzy pojedynczy wiersz BR bez przerwy akapitowej.
- Obsłużono systemowe zdarzenie insertParagraph na iPadOS oraz zwarte wklejanie tekstu wielowierszowego.
- Dodano „Utwórz i edytuj”, które otwiera nową notatkę bezpośrednio w pełnym edytorze.
- Ilustracje zachowują miejsce kursora podczas odczytu pliku, są domyślnie wyśrodkowane i pozostawiają kursor do dalszego pisania.
- Kilka ilustracji zachowuje kolejność; przeciąganie dotykowe jest mniej podatne na przypadkowe uruchomienie.
- Dodano dwa testy regresji edytora i ilustracji.

## 3.48 — 2026-09-19

- Wyszukiwanie, księga, rozdział, etykieta i publikacja tworzą jeden ciąg zawężeń.
- Rozdzielono filtr Biblii od filtru publikacji, dzięki czemu późniejszy wybór zachowuje wcześniejsze warunki.
- Liczniki w kolumnach pokazują wartości dostępne w aktualnym przecięciu filtrów.
- Aktywny zakres nad wynikami pokazuje cały ciąg i można go usunąć jednym dotknięciem.
- Dodano test scenariusza 5 → 4 → 3 → 2 → 1 wynik.

## 3.47 — 2026-09-19

- Księgi, rozdziały, etykiety, zakładki i publikacje zawężają teraz bieżące wyniki wyszukiwania.
- Naprawiono sytuację, w której licznik przy rozdziale był poprawny, ale dotknięcie nie zmieniało listy notatek, ponieważ wyszukiwanie nadal wymuszało całą bazę.
- Nad wynikami pojawia się aktywny zakres z przyciskiem do jego usunięcia.
- Dodano test scenariuszowy globalnego wyszukiwania przechodzącego do jednej księgi i rozdziału.

## 3.46 — 2026-09-18

- Zaostrzono przypisywanie tematów automatycznych: jedno przypadkowe słowo w treści już nie wystarcza.
- Temat potwierdzają dwa różne sygnały, powtórzone pojęcie, pełny zwrot albo trafienie w tytule lub ręcznej etykiecie.
- Krótkie słowa pasują wyłącznie jako całe wyrazy, co usuwa m.in. fałszywe dopasowanie „mąż” do „mazowiecki”.
- Znormalizowane reguły są przechowywane w pamięci, więc dokładniejsze kryteria nie wydłużają zauważalnie pierwszej analizy dużej liczby notatek.

## 3.45 — 2026-09-18

- Odświeżono wygląd aplikacji: spokojniejsze tło, subtelnie uniesione panele i czytelniejsza hierarchia treści.
- Ujednolicono zaznaczenia ksiąg, etykiet, publikacji, tematów automatycznych, filtrów i przełącznika widoku.
- Karty notatek mają delikatniejszy obrys, miękki cień i wyraźniejszą typografię.
- Nagłówek iPada pozostaje nieprzezroczysty, aby systemowe szkło nie obniżało czytelności.
- Zachowano własne reguły tematów i korektę „Nie pasuje” z wersji 3.44.

## 3.44 — 2026-09-18

- Dodano własne tematy automatyczne tworzone z podanych słów i zwrotów.
- Na karcie w aktywnym temacie przycisk „Nie pasuje” wyklucza pojedynczą notatkę bez zmiany jej ręcznych etykiet.
- Okno zarządzania pozwala edytować i usuwać własne reguły oraz przywracać wykluczone dopasowania.
- Własne reguły i wykluczenia trafiają do kopii danych i są odtwarzane podczas importu.
- Uporządkowano wygląd grupy automatycznej: spójny znak ✦, subtelne kolory, wyraźniejszy stan wyboru i pasek rozpoznanego tematu.
- Menu opcji etykiety reaguje na pierwsze dotknięcie ikony, napisu i całego wiersza.
- Audyt potwierdził 34 z 34 testów, w tym zgodność osadzonych bibliotek PDF, DOCX i OCR.

## 3.41 — 2026-09-18

- Każda część wiersza „Inteligentny import” — ikona, napis, opis i tło — reaguje na pierwsze dotknięcie.
- Menu Plik rozpoznaje najbliższą pozycję akcji zamiast wymagać trafienia dokładnie w jej pusty obszar.

## 3.40 — 2026-09-18

- Na iPadzie przyciski nagłówka zaczynają się 38 px poniżej systemowego obszaru szkła, dzięki czemu system nie rozmywa tekstu i ikon.
- Pola i przyciski nagłówka mają pełne, nieprzezroczyste tło o większym kontraście.
- Pasek stanu wraca do trybu systemowego `default`; aplikacja nie rysuje treści pod paskiem iPadOS.

## 3.39 — 2026-09-18

- Pasek stanu iPadOS 27 otrzymuje jednolite tło nagłówka zamiast systemowej „mgły”.
- Aplikacja rysuje nagłówek pod bezpiecznym obszarem, bez filtrów rozmycia i zachowuje czytelny odstęp dla godziny oraz ikon systemowych.

## 3.38 — 2026-09-18

- Zmiana koloru istniejącego podkreślenia przebudowuje zaznaczony zakres bez zagnieżdżania znaczników i bez prześwitywania poprzedniego koloru.
- Usunięto podwójny odstęp pod paskiem stanu iPadOS; nagłówek korzysta z obszaru bezpiecznego zapewnianego przez system.
- Centrum studium pokazuje zakładki przypisane do sekcji, a synchronizacja zachowuje ich powiązania z etykietami.
- Przyciski A− i A+ zmieniają także wielkość czcionki w Centrum studium.
- Bloki Centrum studium układają się obok siebie w szerokim oknie i wracają do jednej kolumny na węższym ekranie.
- Zachowano obsługę zakresów i list wersetów w linkach JW Library oraz stabilną pozycję miniatur notatek po podkreśleniu.

## 3.37 — 2026-09-17

- Dodano większy pusty odstęp nad nagłówkiem w aplikacji na iPadzie, aby pasek stanu iOS nie zasłaniał treści.
- Linki do JW Library przekazują cały zakres lub listę wersetów, np. Mateusza 19:3-5 i Mateusza 18:3,4.
- Zmiana koloru podkreślenia zastępuje poprzedni kolor w zaznaczeniu zamiast nakładać kolory.
- Podkreślenie tekstu nie przebudowuje listy i nie przesuwa karty notatki.

## 3.36 — 2026-09-17

- Wbudowane biblioteki importu, polski model i workery: usunięta zależność od brakującego pdf.worker.min.js na hostingu.
- Obsługa wyboru i wklejania zrzutów ekranu.
- Poprawka inicjalizacji języka obiektowego w Tesseract.
- Aktualizacja cache; 26 testów regresji i przeglądarkowy test importu przy 404 bibliotek.

## 3.25 — 2026-09-17

Rozpoznawanie plików po zawartości, dokładny OCR PDF i ilustracji DOCX, edycja podglądu, białe tło obrazów i aktualizacja cache. Szczegóły: AKTUALIZACJA-3.25.txt.

# Dziennik zmian

## v3.24 — poprawki zapisu, offline i importu dokumentów

- zapis pojedynczych rekordów czeka na zatwierdzenie całej transakcji i obsługuje jej przerwanie;
- brak trwałej pamięci wywołuje widoczne ostrzeżenie; zapis notatki nie udaje sukcesu, a import nie dodaje danych wyłącznie do pamięci tymczasowej;
- szkice porównywane są z uwzględnieniem formatowania i ilustracji;
- Service Worker rozdziela dokumenty aplikacji i OneNote, odrzuca błędne odpowiedzi HTTP i usuwa wyłącznie stare cache tej samej instalacji;
- OCR uruchamia lokalny worker zgodny z istniejącą polityką CSP; anulowanie i limit czasu kończą oczekujące operacje;
- krótkie teksty PDF nie są zastępowane OCR, a fragmenty słów i końce wierszy są poprawnie łączone;
- dokumenty i płótna PDF są zwalniane również po błędzie; skany mogą zachować obraz strony, gdy OCR zawiedzie;
- podział DOCX nie pomija samych nagłówków ani sekcji z ilustracją i uwzględnia wszystkie poziomy nagłówków;
- podgląd pokazuje treść notatek; komunikaty wyjaśniają nieobsługiwany DOC, chroniony PDF i brak bibliotek;
- porównywanie duplikatów dokumentów uwzględnia HTML i obrazy; notatki w koszu nie blokują ponownego importu;
- błąd zapisu pozostawia wybrane elementy i zmienione tytuły w podglądzie, a udany import pokazuje etykietę z dodanymi notatkami;
- dołączono samodzielny zestaw testów regresji i instrukcję aktualizacji.


## v3.23 — inteligentny import PDF, Worda i obrazów

- jedno okno importuje wiele plików PDF, DOCX, PNG, JPG i WEBP;
- PDF-y z warstwą tekstową nie uruchamiają kosztownego OCR, a zeskanowane
  strony są rozpoznawane automatycznie po polsku;
- DOCX zachowuje nagłówki, listy, tabele, linki i osadzone ilustracje;
- użytkownik wybiera jedną notatkę z pliku albo podział według nagłówków/stron;
- przed zapisem dostępny jest podgląd, zmiana tytułów i odznaczenie części;
- obrazy są skalowane przed osadzeniem, strony PDF zwalniają pamięć po każdej
  stronie, a interfejs regularnie oddaje sterowanie urządzeniu;
- cała partia zapisuje się atomowo, duplikaty są pomijane, a biblioteki oraz
  polski model OCR są częścią paczki i działają bez wysyłania dokumentów.

## v3.22 — odblokowane potwierdzenie importu Apple

- okno postępu znika na czas pytania „Zaimportować notatki z Apple?”, dzięki
  czemu przyciski „Importuj” i „Anuluj” są zawsze widoczne oraz dotykalne,
- po zatwierdzeniu okno postępu wraca i import rozpoczyna przygotowywanie
  notatek od 18%; rezygnacja zamyka całą operację bez zmiany danych,
- przyczyną zatrzymania nie był plik ZIP: dwa pełnoekranowe okna miały ten sam
  priorytet warstwy, a późniejsze okno postępu zasłaniało oczekujące pytanie.

## v3.21 — stabilne przeciąganie ilustracji w tekście

- zdjęcie można chwycić myszą lub gładzikiem i przeciągnąć bezpośrednio do
  nowego miejsca; na ekranie dotykowym gest zaczyna się po krótkim,
  240-milisekundowym przytrzymaniu bez odrywania palca,
- podczas ruchu widoczny jest lekki podgląd zdjęcia i znacznik dokładnego
  miejsca wstawienia, a treść przewija się automatycznie przy krawędzi ekranu,
- przeniesienie zachowuje rozmiar oraz ustawienie opływania: lewo, prawo,
  środek albo w linii; tę samą zasadę zastosowano w zapasowym poleceniu
  „Przenieś”,
- gest można anulować klawiszem Escape lub przerwaniem dotyku, a wykonane
  przesunięcie trafia do historii cofania. Przyczyną wcześniejszego problemu
  była celowa blokada natywnego przeciągania Safari bez zastąpienia jej pełnym
  mechanizmem własnym.

## v3.20 — bezpośredni import z Notatek Apple

- dodano w menu Plik import archiwum ZIP z notatkami wyeksportowanymi jako
  Markdown; zachowywane są tytuły, nagłówki, listy, formatowanie, linki oraz
  ilustracje z katalogów Attachments,
- nazwy plików z iPada i Maca są normalizowane, dlatego polskie znaki działają
  również wtedy, gdy Apple zapisze je jako kilka znaków Unicode,
- identyczne notatki są pomijane, istniejące wpisy nie są nadpisywane, a cały
  import zapisuje się atomowo — błąd lub brak miejsca nie zostawia połowy danych,
- dodano limity chroniące iPhone'a i iPada przed nadmiernym zużyciem pamięci
  przez bardzo duże archiwum lub obrazy. Przyczyną wcześniejszego braku tej
  funkcji było to, że JW Study rozumiało tylko pojedynczy JSON i bazę JW Library,
  a eksport Apple jest zestawem powiązanych plików Markdown i zdjęć.

## v3.19 — zgodne położenie ilustracji podczas edycji

- przywrócono opływanie ilustracji tekstem również podczas edycji na iPadzie
  i iPhonie; widok roboczy jest teraz taki sam jak widok po zapisaniu,
- ponownie można umieścić ilustrację po lewej, na środku, po prawej lub w linii
  i od razu zobaczyć wynik bez zamykania edytora,
- ślady kursora Safari są usuwane przez oddzielną warstwę rysowania pola tekstu,
  bez zmieniania ułożenia treści,
- zachowano ochronę przed przypadkowym zaznaczaniem samego obrazu.

## v3.18 — czysty kursor przy zdjęciach na iPadzie

- usunięto niebieskie pionowe ślady pozostające obok zdjęcia podczas edycji
  notatki w Safari na iPadzie i iPhonie,
- podczas edycji pełnoekranowej zdjęcie jest tymczasowo pokazywane bez opływania
  tekstem, co omija błąd rysowania pustych wierszy przez WebKit,
- po zapisaniu wraca wybrane położenie zdjęcia; aplikacja nie zmienia klas,
  szerokości ani treści obrazu,
- obrazy w polu edycji nie wchodzą już do przypadkowego zaznaczenia tekstu.

## v3.17 — rozpoznawanie tematów całych zdań

- dodano reguły łączące kilka pojęć w jeden temat zamiast szukania wyłącznie
  kolejnych słów wpisanych przez użytkownika,
- zdanie „Diabeł rządzi światem” obejmuje również sformułowania takie jak
  „Szatan”, „władca świata”, „bóg tego systemu”, „ma władzę” i „narody”,
- dodano pierwsze reguły dla Królestwa Bożego, cierpienia, stanu umarłych,
  zmartwychwstania, neutralności oraz radzenia sobie z lękiem,
- nad wynikami aplikacja pokazuje „Rozumiem jako”, dzięki czemu użytkownik
  widzi zastosowaną interpretację i może przełączyć się na tryb dokładny,
- parser obsługuje wielowyrazowe alternatywy znaczeniowe w nawiasach.

## v3.16 — wyszukiwanie bez zmiany wpisanego tekstu

- wyłączono autokorektę, automatyczne wielkie litery i sprawdzanie pisowni
  systemu iOS w głównym polu wyszukiwania,
- tryb inteligentny zachowuje na ekranie dokładnie tekst wpisany przez
  użytkownika; uproszczone zapytanie działa wyłącznie wewnętrznie,
- pytania opisowe pomijają wyrazy techniczne, np. „jak”, „znaleźć” i „radzić
  sobie”, aby szukać właściwego tematu,
- rozszerzono lokalny słownik znaczeń m.in. o stres, lęk, cierpliwość, rodzinę,
  małżeństwo, cierpienie, decyzje, konflikty i samokontrolę.

## v3.15 — zawężanie, opisowe zapytania i zaznaczenia

- Filtry etykiety, księgi, rozdziału i publikacji z licznikami wczytanej partii.
- Lokalne reguły opisowych zapytań: rok zmiany, kolor i wybrane nazwy ksiąg.
- Sugestie literówek dla pojedynczego słowa, także na podstawie nazw etykiet.
- Przycisk szukania zaznaczenia: cytat, podobne słowa, adresy wersetów i artykuł.
- Instrukcja w panelu wyszukiwania opisuje zakres i ograniczenia reguł.

Najnowsze na górze. Każdy wpis podaje **przyczynę**, nie tylko listę poprawek —
bez niej po miesiącu nie wiadomo, dlaczego coś wygląda tak, a nie inaczej.

---

## v3.14 — pełne wyszukiwanie i trafniejsze wyniki

- worker przeszukuje cały indeks wszystkich notatek, także rekordy leżące dalej
  niż wcześniejszy próg 1200 pozycji,
- limit wyników wybiera najlepsze trafienia z całej bazy zamiast pierwszych
  znalezionych w kolejności zapisu,
- dokładny tytuł, werset, fraza i etykieta mają wyraźne pierwszeństwo przed
  luźnym trafieniem w treści; przypięcie i ulubienie rozstrzygają tylko remis,
- pierwsze 50 kart pojawia się od razu, a dalsze wyniki doładowują się podczas
  przewijania bez blokowania dotyku,
- każda karta wyniku pokazuje maksymalnie dwa najlepsze fragmenty, liczbę
  wystąpień oraz powód wysokiej pozycji,
- dodano test odnajdywania wyniku po pozycji 1200, rankingu całej bazy i wyboru
  najbardziej treściwego fragmentu.

## v3.13 — stabilny powrót z powiązanych notatek

- wybranie powiązanej notatki automatycznie zamyka panel powiązań,
- panel nie przełącza już swojej zawartości z powiązań notatki źródłowej na
  kolejne powiązania wybranej notatki,
- czytnik zachowuje źródło na stosie nawigacji, a strzałka „Wróć” prowadzi do
  pierwszej notatki i jej zapamiętanego miejsca czytania,
- dodano test całej sekwencji: źródło → panel → powiązana → powrót.

## v3.12 — stabilne podkreślanie w powiększonej karteczce

- zapis koloru nie przebudowuje już listy, gdy notatka jest powiększona na tablicy,
- kliknięcie palety kolorów jest traktowane jako działanie wewnątrz otwartej notatki,
- po podkreśleniu karta zachowuje rozmiar, miejsce i podkładkę w siatce,
- dodano testy obu dróg, które wcześniej składały kartę.

## v3.11 — nowe wagi powiązanych notatek

- „ten sam artykuł” daje 3 punkty zamiast 8,
- każde wspólne rzadkie słowo daje 8 punktów,
- dodano testy dokładnych wartości obu reguł oraz ich wpływu na kolejność.

## v3.10 — lżejsza sekcja publikacji

- sekcja „Ulubione publikacje” w Centrum nie ma już zewnętrznej ramki ani cienia,
- pozostałe karty Centrum zachowują dotychczasowe obramowanie i układ.

## v3.09 — subtelniejsze nagłówki Centrum

- nagłówki „Centrum studium” i „Twój warsztat” mają delikatne zabarwienie zamiast pełnego koloru motywu,
- wewnętrzne nagłówki Centrum nie dziedziczą już wyglądu głównej belki aplikacji,
- ramki nagłówków są zaokrąglone tak jak pozostałe okna i karty.

## v3.08 — pełne Centrum z bocznym wyborem

- wdrożono pełny układ zaakceptowanej makiety: po lewej jest stały wybór
  Centrum, projektów, kolejki, skrzynki, ostatnich materiałów i bezpieczeństwa,
- każda pozycja otwiera rzeczywisty, osobny widok; nie jest to dekoracja ani
  filtr wymagający uruchomienia wyszukiwarki,
- projekty pokazują wszystkie kolekcje projektowe, kolejki wczytują pierwszą
  bezpieczną porcję, a „Ostatnie” wykorzystuje istniejące sekcje Centrum,
- wybrany widok jest zapamiętywany na urządzeniu; przycisk „← Centrum” zawsze
  prowadzi z powrotem do pełnego pulpitu,
- na telefonie i w bardzo wąskim panelu boczna nawigacja zmienia się w zwijane
  menu, a na komputerze i szerokim iPadzie pozostaje widoczna,
- dodano 15 testów sprawdzających wszystkie wybory, liczniki, pamięć widoku oraz
  mobilne otwieranie i zamykanie menu.

## v3.07 — spokojniejszy i czytelniejszy Warsztat

- cztery jednakowe, ściśnięte kolumny zastąpiono czytelną hierarchią: projekty
  mają własny rząd, a kolejki „Do przeczytania” i „Do opracowania” są szersze,
- „Warto wrócić” jest osobnym pasem na całą szerokość, dzięki czemu nie konkuruje
  z bieżącą pracą i pozwala szybciej rozpoznać trzy proponowane notatki,
- zwiększono odstępy, powierzchnię dotyku i oddech między pozycjami, a ramki oraz
  cienie są subtelniejsze,
- na wąskim iPadzie Warsztat przechodzi w jedną kolumnę; na telefonie również
  projekty i powroty układają się pionowo bez ściskania tekstu,
- zachowano dotychczasowe projekty, kolejki, filtry, synchronizację i Centrum
  bezpieczeństwa; dodano 12 kontroli nowego układu.

## v3.06 — Centrum Studium jako osobista przestrzeń pracy

- dodano projekty łączące notatki z różnych wersetów i publikacji; projekt
  korzysta z etykiety, dlatego można przypisać go wielu notatkom i zachować
  w kopii oraz podczas uzgadniania urządzeń,
- każda notatka może trafić do kolejki „Do przeczytania” albo skrzynki
  „Do opracowania” przez jedno podmenu `Więcej → Centrum Studium`,
- na pulpicie pojawił się organizator z projektami, kolejką, skrzynką i lekkim
  przypomnieniem „Warto wrócić” dla ważnych notatek nieotwieranych od miesiąca,
- skróty i szybkie filtry prowadzą bezpośrednio do całej kolejki lub skrzynki,
  bez uruchamiania wyszukiwarki i bez blokowania dotyku,
- sześć dużych bloków Centrum można ukrywać i przestawiać; układ jest
  zapamiętywany na urządzeniu, a przywrócenie domyślnego układu nie zmienia danych,
- w Centrum widać stan ostatniej kopii i liczbę niezabezpieczonych zmian;
  kliknięcie prowadzi do pełnego Centrum bezpieczeństwa,
- dodano instrukcję w aplikacji, układ jednej kolumny na telefonie, układ dwóch
  kolumn na wąskim iPadzie oraz 15 testów nowych funkcji.

## v3.05 — wygodniejszy czytnik długich notatek

- pasek postępu pokazuje również dokładny procent, a krótką notatkę mieszczącą
  się na ekranie rozpoznaje jako przeczytaną w całości,
- miejsce czytania nadal jest zapisywane osobno dla każdej notatki, ale po
  zmianie czcionki, szerokości lub treści potrafi wrócić według procentu, jeśli
  dawny punkt w pikselach już nie istnieje,
- panel „Zakładki” pozwala zapisać wiele miejsc wewnątrz długiej notatki,
  przejść do nich i je usunąć; zakładki są częścią notatki, dlatego trafiają
  do kopii danych i synchronizacji między urządzeniami,
- ustawienie tła czytnika jest niezależne od całej aplikacji: można wybrać
  wygląd aplikacji, dzień, sepię albo noc bez przemalowywania list i Centrum,
- opcjonalny gest poziomy zmienia notatkę dopiero po wyraźnym, krótkim ruchu;
  domyślnie jest wyłączony i nie przechwytuje zaznaczania tekstu,
- w panelu Aa można wyłączyć automatyczne chowanie narzędzi oraz dobrowolnie
  włączyć niewygaszanie ekranu; blokada jest zwalniana po wyjściu z czytnika,
- Centrum Studium nadal pokazuje „Kontynuuj ostatnie studium” i otwiera tekst
  w zapamiętanym miejscu; dodano 22 testy nowego zachowania czytnika.

## v3.04 — Centrum bezpieczeństwa danych

- przycisk kopii w nagłówku otwiera teraz jedno Centrum pokazujące datę
  ostatniej kopii, liczbę zmian poza kopią oraz stan pamięci urządzenia,
- okno podaje liczbę aktywnych notatek, wpisów w koszu, etykiet i zdjęć oraz
  zajęte, wolne i przyznane aplikacji miejsce, jeśli przeglądarka je udostępnia,
- kontrola bazy odczytuje IndexedDB, porównuje liczbę rekordów z ekranem,
  sprawdza identyfikatory, powiązania etykiet i historię wersji; długa kontrola
  oddaje sterowanie między porcjami, więc nie zamraża dotyku,
- „Sprawdź kopię” analizuje wskazany JSON, limity, rekordy, etykiety, zdjęcia
  i powiązania, ale nie importuje pliku ani nie zmienia żadnej notatki,
- „Zrób kopię” używa tego samego, istniejącego mechanizmu zapisu, a po wykonaniu
  Centrum odświeża dokładną datę i stan zabezpieczenia,
- Centrum jest dostępne również z menu Plik i ma pełnoekranowy układ mobilny;
  dodano osobny zestaw 19 testów bezpieczeństwa danych.

## v3.03 — wyszukiwanie w tle i lżejsza lista ponad 11 tysięcy notatek

- skanowanie indeksu wyszukiwania działa w osobnym wątku (`search-worker.js`),
  dlatego wpisywanie, dotyk i przewijanie pozostają dostępne podczas szukania,
- indeks jest przygotowywany porcjami po starcie i aktualizowany po zmianie
  notatki; po dużym imporcie przebudowuje się bez blokowania ekranu,
- worker przekazuje do aplikacji wyłącznie małe partie identyfikatorów, a pełne
  reguły inteligentnego wyszukiwania i punktacja są sprawdzane na kandydatach,
- pierwsza lista tworzy 36 kart zamiast 60, kolejne partie po 60 dochodzą przy
  przewijaniu, a karty poza ekranem korzystają z `content-visibility`,
- starsze przeglądarki bez obsługi Worker automatycznie używają dotychczasowej
  ścieżki zgodności; plik workera jest również zapisany do pracy offline,
- dodano osobny zestaw testów wątku, indeksu, zakresu, porcjowania i fallbacku.

## v3.02 — automatyczny szkic i odzyskiwanie przerwanej edycji

- podczas edycji zmieniona treść jest zapisywana jako osobny szkic awaryjny
  po krótkiej chwili bezczynności; szkic nie zastępuje właściwej notatki i nie
  zmienia jej daty modyfikacji,
- pasek edytora rozróżnia teraz stany „Niezapisane zmiany”, „Zapisywanie…”,
  „Szkic zapisany” i „Zapisano”, dzięki czemu wiadomo, czy tekst jest już
  zabezpieczony na urządzeniu,
- po przerwaniu edycji albo zamknięciu aplikacji nowszy szkic jest wykrywany
  przy ponownym otwarciu notatki; użytkownik decyduje, czy go odzyskać,
- przed pełnym zapisem tworzona jest ostatnia kopia szkicu, a po potwierdzonym
  zapisie notatki szkic jest usuwany; błąd zapisu pozostawia go do odzyskania,
- dodano osobny zestaw testów pilnujący rozdzielenia szkicu od notatki,
  sanitacji odzyskiwanej treści, zachowania przy zamknięciu i kolejności zapisu.

## v3.01 — zapis notatki działa po jednym dotknięciu

- pasek notatki rozpoznaje teraz akcję z całego przycisku, również gdy palec
  trafi dokładnie w ikonę dyskietki, jej linię SVG albo napis „Zapisz”; wcześniej
  działał jedynie pusty fragment przycisku, dlatego na iPhonie i iPadzie zapis
  wymagał kilku prób,
- po pierwszym dotknięciu edytor od razu przechodzi do czytnika i pokazuje stan
  „Zapisywanie…”, a przycisk pozostaje zablokowany do zakończenia operacji,
- kolejne szybkie dotknięcie podczas trwającego zapisu jest ignorowane, więc nie
  może ponownie otworzyć edytora ani rozpocząć drugiej operacji,
- dodano test dotknięcia bezpośrednio w napis wewnątrz przycisku „Zapisz”.

## v3.00 — bezpieczny import JW Library i kontrola dużych kopii

- import `.jwlibrary` zapisuje notatki, etykiety, oryginalną kopię oraz
  metadane w jednej transakcji; pamięć aplikacji zmienia się dopiero po
  zakończeniu zapisu i ponownym sprawdzeniu liczby rekordów,
- rozwiązywanie konfliktów z JW Library także czeka na potwierdzony zapis —
  brak miejsca nie może już pokazać zmiany, której nie ma w bazie urządzenia,
- duży import ma czytelny postęp etapów i możliwość anulowania do chwili
  rozpoczęcia atomowego zapisu,
- iPhone i iPad używają ostrożniejszych limitów archiwum i rozpakowanej bazy;
  przed pracą aplikacja sprawdza też szacowane wolne miejsce urządzenia,
- komunikat sukcesu pojawia się dopiero po zapisie i kontroli danych, a testy
  obejmują teraz pełną ścieżkę importu, limity mobilne i stan po błędzie,
- uporządkowano nieaktualne testy interfejsu, tak aby sprawdzały obecne siedem
  filtrów, nowe menu wyglądu, układ tablicy i dolny pasek czytnika.

## v2.99 — własna paleta bez menu Apple i prawdziwa dolna krawędź

- w nieedytowanym czytniku systemowe menu iOS „Kopiuj / Sprawdź / Tłumacz”
  jest wyłączone przez styl WebKit i blokadę zdarzenia kontekstowego; podczas
  edycji nadal działa normalnie,
- paleta kolorów jest ustawiana nad zaznaczeniem, a tylko przy górnej krawędzi
  przechodzi pod tekst — nie musi już zgadywać położenia menu Apple,
- całe okno czytnika, także obszar pod dolnym paskiem na iPadzie, ma tło
  czytnika zamiast szarego tła aplikacji,
- pasek edycji, przypięcia, ulubionych, etykiety, „Więcej” i ustawień tekstu
  ma prostą linię graniczną bez cienia, dlatego wygląda jak dolny brzeg okna,
  a nie jak pływająca belka.

## v2.98 — dolna rama działań i paleta przy zaznaczeniu

- działania notatki — edycja, przypięcie, ulubione, etykieta, „Więcej” i
  ustawienia tekstu — są teraz stałą częścią dolnej ramki czytnika, dzięki
  czemu nie zasłaniają treści podczas przewijania,
- przycisk „Więcej” ma takie samo białe tło i obramowanie jak pozostałe
  przyciski paska,
- paleta zaznaczenia pokazuje od razu siedem kolorów, usuwanie koloru oraz
  pogrubienie, kursywę i podkreślenie,
- na iPhonie i iPadzie paleta przewiduje, czy menu systemowe pojawi się nad czy
  pod zaznaczeniem, i wybiera przeciwną stronę; omija też dolną ramkę działań,
- dolny pasek pozostaje dostępny w trakcie zaznaczania, a paleta znika podczas
  pisania w edytorze, żeby nie kolidowała z klawiaturą i Apple Pencil.

## v2.97 — wyszukiwanie bez blokowania przy polskich odmianach

- słowa, ich unikalna lista i polskie rdzenie są liczone tylko raz dla danej
  wersji notatki; wcześniej zapytania typu „pokora” → „pokorze” wykonywały tę
  samą kosztowną pracę wielokrotnie,
- warianty pojęć i synonimy mają wspólną pamięć podręczną zamiast powstawać od
  nowa przy sprawdzaniu każdej notatki,
- pojedyncza partia sprawdza najwyżej 1200 notatek zamiast 3000; kolejne porcje
  uruchamia przycisk „Szukaj dalej”,
- fragment wyniku normalizuje treść jeden raz niezależnie od liczby słów w
  zapytaniu,
- testy pilnują limitu skanowania oraz ponownego użycia słów i rdzeni długiej
  notatki.

## v2.96 — kolekcje i Czytelnia w Centrum studium

- Centrum studium ma nowy, spokojniejszy układ: po lewej pokazuje „Moje
  kolekcje”, a po prawej Czytelnię z notatką, do której warto wrócić,
- kolekcje są tymi samymi zakładkami ogólnymi co w kolumnie Publikacje;
  kliknięcie otwiera ich notatki, a „Nowa kolekcja” tworzy zakładkę bez
  dublowania danych,
- Czytelnia pokazuje fragment ostatnio studiowanej notatki i otwiera ją w tym
  samym miejscu; obok znajdują się powtórki „Na dziś” i stabilna „Losowa myśl”,
  zmieniana raz dziennie,
- zapisane inteligentne wyszukiwania są dostępne bezpośrednio w Centrum;
  gdy nie ma zapisanych pozycji, używane są ostatnie zapytania,
- nowy układ składa się do jednej kolumny w wąskim panelu i na telefonie,
  a kolekcje na najmniejszych ekranach przechodzą do jednego rzędu na kartę.

## v2.95 — wyszukiwanie partiami

- jedna partia wyszukiwania zatrzymuje się po 250 trafieniach albo po
  sprawdzeniu 3000 notatek, dzięki czemu bardzo popularne słowo nie próbuje
  naraz sortować tysięcy wyników,
- pasek wyników podaje liczbę sprawdzonych notatek i oznacza wynik znakiem `+`,
  gdy w bazie może znajdować się dalsza część,
- przycisk „Szukaj dalej” zwiększa limit dopiero na żądanie użytkownika;
  kolejne partie korzystają z pamięci wcześniej sprawdzonych notatek,
- początkowo nadal renderowanych jest tylko 60 kart, a następne karty są
  dokładane stopniowo.

## v2.94 — wyszukiwanie bez zawieszania podczas pisania

- jedna lub dwie zwykłe litery nie uruchamiają już przeglądania całej bazy;
  aplikacja czeka na co najmniej trzy znaki,
- filtrowanie zaczyna się dopiero po 320 ms przerwy w pisaniu, więc szybkie
  wpisanie słowa powoduje jeden przebieg zamiast osobnego przebiegu dla każdej
  litery; Enter nadal uruchamia gotowe zapytanie od razu,
- indeks publikacji i wersetów używany przez podpowiedzi jest liczony raz i
  wykorzystywany ponownie, zamiast dwukrotnie przechodzić po wszystkich
  notatkach przy każdym znaku,
- pole pokazuje jasny komunikat, dlaczego wyszukiwanie jeszcze nie ruszyło;
  komendy oraz adresy wersetów zachowują wygodną krótką składnię.

## v2.93 — inteligentne wyszukiwanie

- wyniki są domyślnie układane według trafności: tytuł, werset i etykieta mają
  większą wagę niż zwykłe wystąpienie w treści; karta pokazuje powód trafienia
  oraz pasujący fragment,
- tryb inteligentny rozpoznaje polskie odmiany, częste pojęcia bliskoznaczne,
  skróty ksiąg i drobne literówki; jednym przełącznikiem można wrócić do
  wyszukiwania ścisłego,
- dodano frazy w cudzysłowie, `AND`, `OR`, `NOT`, znak `-` do wykluczania,
  wieloznacznik `*` oraz pola `tytuł:`, `etykieta:`, `werset:` i `treść:`,
- panel wyszukiwania pozwala wybrać bieżący widok lub wszystkie notatki,
  grupę, zakres dat, kolor podkreślenia, zdjęcia, ulubione, przypięte,
  zmienione i ostatni tydzień,
- działają szybkie polecenia `@ulubione`, `@przypiete`, `@duplikaty`, `#etykieta`,
  `biblia:`, `publikacja:` i `kolor:żółty`,
- można zapisywać i przypinać inteligentne zakładki wyszukiwania; ich lista,
  tryb i filtry trafiają również do kopii zapasowej,
- brak wyników proponuje szukanie podobnych, a pasek wyników umożliwia
  grupowanie i przechodzenie do poprzedniej lub następnej karty,
- kompletna instrukcja znajduje się bezpośrednio w panelu wyszukiwania oraz
  w głównym oknie pomocy.

## v2.92 — spokojniejszy czytnik i bezpieczny zapis

- nagłówek czytnika na iPhonie respektuje bezpieczny obszar, rezerwuje miejsce
  na przyciski i ogranicza tytuł do dwóch wierszy,
- mobilny pasek edycji pokazuje tylko najczęstsze działania; czcionka,
  przekreślenie, listy, wstawianie i zdjęcia są dostępne przez „Więcej”,
- edytor pokazuje cztery rzeczywiste stany: „Niezapisane”, „Zapisywanie…”,
  „Zapisano” i „Błąd zapisu”; po błędzie nie zamyka tekstu do edycji,
- dolny dok ma stałą rezerwę pod treścią, chowa się podczas przewijania i wraca
  po pojedynczym dotknięciu, bez przechwytywania linków ani zaznaczenia,
- strzałki poprzednia/następna są wyłączone podczas edycji,
- powiązane notatki otwierają się jako przewijany panel od dołu, zamiast
  wydłużać dokument i przesuwać pasek działań,
- rozmiar tekstu notatek, list oraz skala przycisków i menu są trzema osobnymi
  ustawieniami,
- paleta podświetlania na telefonie pokazuje pięć ostatnio używanych kolorów;
  przycisk „+” rozwija wszystkie kolory.

## v2.91 — dolny dok czytnika i edycji

- dolny pasek działań jest na stałe przypisany do krawędzi czytnika oraz okna
  edycji; nie przesuwa się już w połowie tekstu po otwarciu klawiatury,
- podczas widocznej klawiatury dok i paleta kolorów chowają się całkowicie, a po
  jej zamknięciu wracają; zapis ma teraz podpisany przycisk „Zapisz”,
- na urządzeniach dotykowych paleta zaznaczenia jest dokowana na dole czytnika,
  zamiast śledzić zaznaczony tekst,
- w trybie czytania ostateczna reguła CSS blokuje systemowy callout iOS; podczas
  edycji pozostaje on dostępny, ponieważ jest częścią natywnego kursora i Scribble.

## v2.90 — belka zaznaczenia omija menu Apple

- pasek kolorowania na iPadzie i iPhonie domyślnie pojawia się pod całym
  zaznaczonym fragmentem, zamiast walczyć o miejsce z natywnym menu Apple,
- gdy iOS przenosi swoje menu pod tekst, aplikacja rezerwuje dla niego osobny
  pas i umieszcza własną paletę jeszcze niżej; przy krawędzi ekranu wybiera
  przeciwną stronę bez zasłaniania zaznaczenia.

## v2.89 — belka jak w JW Library i uniwersalne zakładki

- usunięto pośredni przycisk pędzla; po zaznaczeniu tekstu od razu pojawia się pełna, ciemna belka kolorów,
- na urządzeniu dotykowym uchwyty zaznaczenia pozostają widoczne, a systemowy callout nie nakłada drugiego menu,
- Apple Pencil zaznacza tekst od pierwszego ruchu, lecz kolor nakłada się dopiero po wybraniu go z belki,
- zakładki ogólne przyjmują pojedyncze notatki, zwykłe etykiety, kategorie, roczniki oraz całe publikacje,
- „Moje zakładki” są widoczne na każdym poziomie kolumny Publikacje, więc element można przeciągnąć bez cofania,
- zawartość dodana w całości jest pokazana pod nazwą zakładki i można ją wyjąć bez usuwania notatek.

## v2.88 — podświetlanie bez konfliktu z menu Apple

- na iPadzie i iPhonie pełna paleta kolorów nie otwiera się już automatycznie podczas zaznaczania,
- przy tekście pojawia się tylko mały przycisk pędzla, zarówno w czytniku, jak i w miniaturach,
- dotknięcie pędzla zapamiętuje zakres, zamyka systemowe menu Apple i dopiero potem rozwija narzędzia,
- wybrany kolor, formatowanie i kopiowanie działają na zapamiętanym zakresie także po zniknięciu niebieskiego zaznaczenia.

## v2.87 — belka przy zaznaczeniu i zakładki ogólne

- paleta podświetlania stoi przy zaznaczonym tekście, najpierw pod nim, aby nie nakładać się na systemowe menu iOS,
- przy braku miejsca paleta przechodzi nad tekst z dodatkowym odstępem dla menu systemowego,
- w głównym widoku kolumny Publikacje pojawiły się „Moje zakładki”,
- zakładka ogólna może zawierać dowolną notatkę: biblijną, z publikacji albo własną,
- notatkę można przeciągnąć na zakładkę ogólną albo wybrać ją przez „Więcej → Gdzie leży”.

## v2.86 — trwały import, bezpieczne aktualizacje i ponawianie

- import `.jwlibrary` znajduje JSZip i sql.js zarówno w katalogu `lib/`, jak i obok `index.html`,
- nowa wersja aplikacji czeka na zgodę; przed instalacją przypomina o kopii i może ją wykonać,
- dodano „Ponów” obok „Cofnij” oraz w menu Plik,
- pasek listy nie zasłania już grafik Centrum studium przy widocznych kolumnach,
- Mapa tematów na telefonie ma jeden przewijany układ i stabilny, trzyrzędowy nagłówek.

## v2.85 — subtelne komentarze i niższy dok czytnika

- nazwa stałej serii ma postać „Komentarze — Biblia do studium” bez roku 2020,
- podpis serii ma białe tło i delikatną, 30-procentową ramę koloru motywu,
- wskazanie karty po zamknięciu czytnika jest lżejsze i zawsze samo znika,
- pływający dok czytnika jest niemal o połowę niższy i mniej przezroczysty,
- paczka wdrożeniowa zawiera cały katalog `lib/`, w tym `lib/jszip.min.js`.

## v2.84 — lekki dok czytnika i pełne strzałki

- pasek działań czytnika jest małym, pływającym dokiem zamiast szerokiej belki,
- „Powiązane notatki” rozwijają się niezależnie bez przesuwania doku,
- ostatnia pozycja powiązań ma bezpieczny odstęp i nie chowa się pod dokiem,
- aktywne strzałki mają pełne tło, ramkę i cień; wyszarzone są tylko nieaktywne.

## v2.83 — dopracowane okna, Centrum Studium i czytnik

- spokojniejsze tło i czytelniejsza hierarchia Centrum Studium,
- lżejsze karty, większe pola dotykowe i wyraźniejsze reakcje,
- stały dok narzędzi czytnika z opisanym przyciskiem „Więcej”,
- dopracowane okna dialogowe i menu na iPadzie.

## v2.82 — bez zielonych linii na karteczkach

**Co było nie tak.** Kolor pierwszej etykiety notatki był rysowany jako pasek
przez całą lewą krawędź karty. W tablicy wiele notatek miało ten sam zielony
kolor, więc powstawał rząd pionowych linii wyglądających jak błąd renderowania.

**Co zrobiono.** Pasek jest ukryty w widoku karteczek i w pełnoekranowym
czytniku. W zwykłej liście pozostaje jako dyskretne oznaczenie kategorii.

## v2.81 — widoczne menu czytnika, pewniejsze zaznaczanie i twarde odświeżenie

**Menu ⋯ na pełnym ekranie.** Polecenie otwierało wspólne menu aplikacji, ale
menu miało warstwę 70, a pełnoekranowy czytnik 10000. Całość powstawała pod
czytnikiem i wyglądała tak, jakby dotknięcie nic nie robiło. Podczas czytania
menu trafia teraz nad pełny ekran; wróciły między innymi tło notatki, wysyłanie,
kopiowanie, zapis do pliku i pozostałe działania. Dolny pasek jest przyklejony
do krawędzi i ma większe pola dotyku.

**Zaznaczanie.** Treść jawnie zachowuje natywne zaznaczanie i pionowe
przewijanie. Pasek kolorów na telefonie stoi przy przeciwnej krawędzi ekranu,
więc nie ściga uchwytów zaznaczenia ani menu systemu. Długie zaznaczenie przez
kilka akapitów jest kolorowane fragmentami tekstu; aplikacja nie tworzy już
niepoprawnego elementu `mark` zawierającego całe bloki.

**Aktualizacja z GitHub Pages.** Awaryjne „Pobierz najnowszą wersję” po
wyczyszczeniu service workera otwiera jednorazowy adres z parametrem. Dzięki
temu przeglądarka nie może ponownie podać starego `index.html` z pamięci HTTP.

## v2.80 — dziennik odróżnia aplikację od skryptów przeglądarki

**Co było nie tak.** Przeglądarka potrafi zgłosić samo `Script error.` bez
pliku, numeru linii, kolumny i obiektu błędu. Najczęściej dotyczy to skryptu
wstrzykniętego przez rozszerzenie lub wewnętrzny komponent przeglądarki, ale
dziennik przedstawiał go jako awarię JW Study.

**Co zrobiono.** Całkowicie anonimowy komunikat jest teraz tylko śladem sesji.
Każdy błąd posiadający plik, linię albo stos nadal trafia do dziennika i pokazuje
alarm, więc diagnostyka prawdziwych usterek aplikacji pozostaje aktywna.

## v2.79 — przywrócone uruchamianie i odblokowany dotyk po starcie

**Co było nie tak.** Po wejściu na adres aplikacji GitHub Pages nie znajdował
strony startowej. Plik aplikacji miał nazwę
`index_JWStudy_v2.78_fullscreen_fix.html`, podczas gdy manifest, pamięć offline,
testy i sam GitHub oczekiwały `index.html`.

**Dlaczego.** Do repozytorium trafił plik wynikowy pod nazwą roboczą, a pliki
wydania pozostały częściowo z wersji 2.41. Powstała niespójna paczka: kod był
z wersji 2.78, ale numer wydania i nazwa pamięci nie stanowiły jednego zestawu.

**Co zrobiono.** Przywrócono wymagany `index.html`, ujednolicono wersję 2.78
w pliku `WERSJA` i pamięci service workera oraz ponownie sprawdzono publikację,
manifest, pliki offline i zestawy testów.

**Dodatkowa poprawka startu na dotyku.** Aktualizacja IndexedDB mogła pozostać
zablokowana przez inną kartę albo starszą wersję uruchomioną z ikony. Start
czekał wtedy bez końca, a pełnoekranowa warstwa ładowania przechwytywała każdy
dotyk. Otwarcie pamięci ma teraz limit czasu i obsługę zdarzenia `blocked`;
aplikacja uruchamia się awaryjnie zamiast pozostawać na martwym ekranie.

## v2.41 — koniec z dwoma dotknięciami; w edycji znów da się zaznaczyć słowo

Dwa zgłoszenia, jedna przyczyna.

**Gest dwóch dotknięć usunięty.** Otwierał notatkę na pełnym ekranie, ale gestów
na karteczce zrobiło się za dużo: dotknięcie podnosi, dotknięcie obok odkłada,
przeciągnięcie przenosi, przewinięcie czyta — a drugie dotknięcie miało znaczyć
coś jeszcze, zależnie od odstępu czasu. Za każdym razem trzeba było zgadywać,
co się właśnie stanie. Pełny ekran otwiera się przyciskiem ⛶ na pasku karteczki,
dotknięciem tytułu w widoku listy albo z menu pod przytrzymaniem palca — trzy
drogi wystarczą.

**PRZYCZYNA drugiej usterki: „przy edycji na pełnym ekranie zaznaczam słowo
i nic się nie dzieje".** To ten sam gest. NA DOTYKU DWA STUKNIĘCIA W SŁOWO
ZNACZĄ „ZAZNACZ SŁOWO" — to zachowanie systemu, nie aplikacji. Nasłuch
przechwytywał drugie stuknięcie, zatrzymywał je (`preventDefault`) i budował
notatkę od nowa. Zaznaczenie ginęło w tej samej chwili, w której powstawało.
Stąd wrażenie, że aplikacja „nie wie, co zrobić" — wiedziała aż za dobrze,
tylko robiła coś innego. Po usunięciu gestu zaznaczanie wraca do systemu,
a stan przycisków B / I / U na pasku edycji nadąża za kursorem jak dotąd.

Przy okazji tryb edycji zapisuje `contenteditable` również jako atrybut, nie
tylko jako własność. W przeglądarce jedno pociąga drugie, ale po tym atrybucie
obsługa rysika rozpoznaje, że ma NIE przechwytywać zaznaczania — a na takiej
rzeczy lepiej nie polegać milcząco. Test sprawdza to wprost: w polu edycji
`trescDoZaznaczania` musi zwrócić `null`.

Testy pilnują teraz, żeby gest nie wrócił tylnymi drzwiami: w kodzie nie może
zostać po nim ślad, dwa stuknięcia w treść czytnika nie mogą go zamknąć, nikt
nie ma prawa zatrzymać drugiego stuknięcia, a zaznaczenie w polu edycji musi
przeżyć dotknięcia.

---

## v2.40 — karteczka A-6 przestała wystawać dołem

Podniesiona karteczka sięgała samej krawędzi listy: pasek ikon lądował na
granicy albo poza nią i nie dało się go dotknąć.

**PRZYCZYNA.** Wysokość karty liczyłem od pełnej wysokości listy. Karta zaczyna
się jednak POD paskiem nad listą, więc miejsca w pionie jest tyle, ile zostaje
po odjęciu rezerwy na ten pasek — na iPadzie to blisko sto pikseli. O tyle karta
była za wysoka i o tyle wystawała poza dolną krawędź.

Wysokość uwzględnia teraz rezerwę, a do tego z góry i z dołu zostaje oddech
dwudziestu pikseli, żeby karteczka nie kleiła się do krawędzi. Pasek ikon jest
w całości widoczny.

Test sprawdza to na wymiarach iPada trzymanego poziomo: karta musi zmieścić się
między dolną krawędzią paska a dolną krawędzią listy, z zapasem po obu stronach.
Wymiary docelowe nadawane są w następnej klatce — inaczej ruch nie miałby od
czego się zacząć — więc sprawdzenie na nią czeka, zamiast pytać za wcześnie.

---

## v2.39 — podniesiona karteczka jest stabilna: przewijanie jej nie zamyka

Wycofuję rozwiązanie z v2.18. Wtedy przewinięcie listy odkładało podniesioną
karteczkę — miało znaczyć „szukam czegoś dalej" i brzmiało to rozsądnie.
W praktyce wyszło inaczej: gdy tekst w karteczce dochodził do końca albo mieścił
się w całości, palec przewijał listę pod spodem, a karteczka znikała dokładnie
w chwili, gdy chciało się tylko doczytać zdanie. Nie dało się na tym polegać,
a od narzędzia do czytania trzeba wymagać przewidywalności.

**Teraz karteczkę odkłada wyłącznie świadome działanie:**

- dotknięcie jej samej — wraca do rzędu,
- dotknięcie obok,
- klawisz Escape.

Przewijanie należy do czytania i niczego nie zamyka. Dwa szybkie dotknięcia
nadal otwierają pełny ekran — odstęp między nimi rozstrzyga, czy chodziło
o „pokaż większe", czy o „odłóż".

Paski nad listą chowają się przy przewijaniu bez zmian: one nie trzymają treści,
tylko zabierają miejsce, więc ich zniknięcie niczego nie przerywa.

---

## v2.38 — w miniaturze się nie pisze, a paski wracają spokojniej

**1. Edycja przeniesiona z karteczki na pełny ekran.** Karteczka reaguje na
dotknięcia — podnosi się, odkłada, przewija treść — więc pisanie w niej było
walką gestów: próba przesunięcia kursora zwijała kartę i tekst uciekał.

Dotknięcie ✎ na karteczce otwiera teraz notatkę na pełnym ekranie i tam włącza
edycję. Nie odbieram działania, tylko przenoszę je w miejsce, gdzie nic nie
zabiera gestów. Pasek edycji nie pokazuje się już na karteczce, a jej tekst
zostaje tylko do czytania — nawet gdyby coś próbowało włączyć tam tryb pisania.

W widoku listy, średnim i zwartym edycja w miejscu zostaje bez zmian: tam karta
nie reaguje na dotknięcia i nie ma z czym walczyć. Czytnik, podkreślanie
i kolory — nietknięte.

**2. Paski wracają dopiero po półtora rzędu notatek.** Znikanie przy przewijaniu
w dół było w porządku, ale powrót następował już po dziesięciu pikselach ruchu
w drugą stronę — a przewijanie rzadko bywa idealnie jednokierunkowe, więc paski
wyskakiwały przy najlżejszym odbiciu palca.

Próg powrotu liczy się teraz z wysokości karty: półtora jej rzędu. Rośnie więc
razem z wybraną wielkością karteczek i sam dopasowuje się do widoku, zamiast być
liczbą wpisaną na sztywno. Gdy nie ma czego zmierzyć, bierzemy rozsądny zapas.
Znikanie zostaje szybkie jak dotąd — spokojniejszy ma być tylko powrót.

---

## v2.37 — powiązane notatki zwinięte, wysuwają się na życzenie

Blok powiązań był rozwinięty pod każdą notatką i zajmował nawet jedną trzecią
strony. Powiązania są potrzebne od czasu do czasu, a nie zawsze — więc miejsca
domagały się codziennie za coś, z czego korzysta się rzadziej.

**Teraz jest zwinięty do jednego wiersza**, a w nim liczba: „Powiązane notatki
(5)". Tyle wystarczy, żeby wiedzieć, czy warto zaglądać. Dotknięcie rozwija
listę z krótkim wysunięciem, strzałka obraca się w bok.

**Wybór jest zapamiętywany** — kto z powiązań korzysta, chce je widzieć od razu
przy każdej notatce; kto nie, nie chce ich w ogóle. Zapamiętujemy jednak tylko
świadomą zmianę, a nie ustawienie początkowe przy rysowaniu.

Pod spodem jest to `<details>`, a nie własny przełącznik z klasą: przeglądarka
sama obsługuje klawiaturę i czytnik ekranu, a stan „otwarte / zamknięte" jest
w niej prawdziwy, a nie udawany. Kto ma wyłączone animacje w systemie, dostaje
rozwinięcie bez ruchu.

---

## v2.36 — dwa dotknięcia działają wszędzie, menu jest osiągalne z każdej postaci

Gest z v2.35 zrobiłem za wąsko: **działał tylko na tablicy**, bo tam powstał.
To był błąd. Gest ma znaczyć wszędzie to samo — inaczej trzeba pamiętać,
w którym widoku działa, a wtedy nie działa nigdzie. Dwa dotknięcia otwierają
teraz notatkę na pełnym ekranie w każdym z czterech widoków, a w czytniku
zamykają go tak jak dotąd.

**Menu było nieosiągalne z miniatury.** Na tablicy pasek ikon jest schowany,
dopóki karteczka jest mała — to celowe, bo inaczej ikony leżą na tekście.
Zostawało długie przytrzymanie palcem, ale ono z kolei było blokowane na treści
notatki, żeby nie przeszkadzać w zaznaczaniu. Dwie rozsądne osobno decyzje dały
razem stan, w którym z miniatury nie dało się dostać do niczego.

Na tablicy treść karteczki jest przycięta i nie służy do zaznaczania, więc
przytrzymanie palcem otwiera tam teraz menu. W karteczce podniesionej do A6
i w pozostałych widokach zostaje po staremu: tam tekst się czyta i zaznacza.

**Pasek w karteczce A6 przestał być do przeoczenia.** Na dotyku był
półprzezroczysty i wtopiony w treść. Ma teraz własne tło w kolorze karteczki,
kreskę oddzielającą od tekstu i większe przyciski pod palec — bo to z niego
prowadzi droga do pełnego ekranu, edycji i menu.

---

## v2.35 — dwa dotknięcia otwierają notatkę na pełnym ekranie

Powiększona karteczka ma pasek ikon przy dolnej krawędzi, ale na telefonie jest
mały i łatwo go przeoczyć — a to przez niego prowadziła jedyna droga do pełnego
ekranu.

**Teraz wystarczy dotknąć notatki jeszcze raz.** Pierwsze dotknięcie podnosi
karteczkę, drugie — zaraz po nim, w to samo miejsce — otwiera ją na pełnym
ekranie. Karteczka wraca przy tym równo do rzędu. W czytniku dwa dotknięcia
zamykają go i wracasz do miniatur.

Kilka rzeczy, które musiały zadziałać, żeby to nie przeszkadzało:

- **Palcowi wolno drgnąć** — drugie dotknięcie liczy się, gdy trafi w promieniu
  28 px i w niecałe pół sekundy. Mysz jest dokładniejsza, palec nie musi.
- **Dotknięcia rozdzielone w czasie nic nie otwierają** — po przerwie pierwsze
  z nich przestaje się liczyć.
- **Dwie różne karteczki to nie dwuklik** — nawet gdy dotknięcia padły szybko
  po sobie.
- **Przyciski, odnośniki i uchwyty zachowują swoje działanie**, a zaznaczanie
  tekstu nie jest przechwytywane — dwa dotknięcia to także sposób na zaznaczenie
  słowa i nie odbieramy go.

Jedna rzecz warta odnotowania z budowy: rozpoznanie drugiego dotknięcia siedzi
w TYM SAMYM nasłuchu, który podnosi karteczkę. Osobny nasłuch nigdy by go nie
zobaczył — tamten działa w fazie przechwytywania i zatrzymuje zdarzenie. Jedno
miejsce decyduje więc, co znaczy dotknięcie.

---

## v2.34 — powiększona karteczka nie chowa się pod paskiem

Powiększenie karteczki z pierwszego rzędu wsuwało jej początek pod pasek
z filtrami i pierwsze zdania znikały.

**PRZYCZYNA.** Powiększona karta jest ustawiana względem pola wypełnienia listy.
„Samą górą" jest tam miejsce POD paskiem — bo to właśnie odstęp u góry listy
trzyma dla niego rezerwę. Ograniczenie położenia liczyło jednak od zera, czyli
od miejsca schowanego za paskiem. Karta z drugiego i dalszych rzędów wychodziła
dobrze, z pierwszego — nie, i tylko tam problem było widać.

Górna granica uwzględnia teraz rezerwę: karta zaczyna się poniżej paska,
niezależnie od tego, z którego rzędu ją podnosisz.

**Przy okazji — porządek warstw sprawdzony jako całość.** Jest ich jedenaście
i każda nowa rzecz dokładała swoją liczbę „na oko". Nowy zestaw
`testy/warstwy.js` ustala jeden porządek i go pilnuje. Reguła wynika z tego, do
czego rzeczy służą: im bardziej coś wymaga uwagi TERAZ, tym wyżej. Okno
dialogowe przerywa pracę, więc jest ponad wszystkim; pasek błędu jeszcze wyżej,
żeby komunikat dotarł także przy otwartym oknie. Pasek nad listą jest nisko —
ale wciąż nad samą listą, bo karty mają pod nim przepływać przy przewijaniu,
i pod nagłówkiem, bo pod niego się wsuwa przy chowaniu.

Powiększona karteczka zeszła przy tym pod pasek w sensie warstwy: gdyby kiedyś
jednak sięgnęła jego obszaru, to pasek ma zostać dostępny, a nie zniknąć pod
kartą. O to, żeby do tego nie doszło, dba samo obliczanie położenia.

Sprawdzone też, że każde z dziesięciu okien i menu rozwijane mają ograniczoną
wysokość — żadne nie wychodzi poza ekran w żadnym z czterech widoków.

---

## v2.33 — panel publikacji przenosi się tym samym chwytem co reszta

Kolejność w kolumnie Publikacje dawała się zmieniać, ale własnym, słabszym
mechanizmem — jedynym, który został po przebudowie przenoszenia z v1.96.

**Na czym polegała jego słabość.** Nasłuchy siedziały na samym uchwycie ⠿
i polegały na przechwyceniu wskaźnika. Gdy przechwycenie przepadało — a na
tablecie zdarza się to przy każdym przerysowaniu panelu, czyli po każdej zmianie
filtra albo dojściu notatki — wiersz przestawał iść za palcem, a puszczenie nie
docierało tam, gdzie zapisywana jest nowa kolejność. Przeciągnięcie wyglądało
więc na udane i wracało po odświeżeniu.

Do tego nie było widać, co się dzieje: żadnej etykietki przy palcu, żadnej linii
pokazującej miejsce.

**Teraz publikacje, roczniki i wydania chwyta się tak samo jak etykiety,
zakładki i notatki**: pozycja przykleja się do palca, gruba linia pokazuje, gdzie
stanie, a nasłuch siedzi na dokumencie — nie ma czego zgubić. Kolejność zapisuje
się od razu, a obok tytułu kolumny pojawia się ↺ do przywrócenia domyślnej.

Stary mechanizm usunięty w całości — dwa naraz biłyby się o palec.

---

## v2.32 — sekcja przy nowej notatce i „Usuń" zawsze na widoku

**1. Nowa notatka trafiała do ogólnego zbioru, bo nie było gdzie jej przypisać.**
Pole wyboru w oknie nowej notatki pokazywało wyłącznie ZAKŁADKI. Sekcję bez
zakładek pomijało, a gdy żadna sekcja jeszcze ich nie miała — całe pole znikało.
Kto dopiero co utworzył sekcję, nie miał więc jak wrzucić do niej notatki.

Lista pokazuje teraz KAŻDĄ sekcję jako grupę, a w niej jej zakładki oraz pozycję
**„＋ nowa zakładka w tej sekcji…"**. Nazwę podajesz przy zapisie notatki, więc
nic nie powstaje po cichu — ciche utworzenie zakładki o zmyślonej nazwie byłoby
gorsze niż brak możliwości, bo znalazłbyś u siebie coś, czego nie zakładałeś.
Rezygnacja z nazwy nie tworzy ani zakładki, ani notatki.

Pole chowa się teraz dopiero wtedy, gdy nie ma ŻADNEJ sekcji — czyli gdy
naprawdę nie ma czego wybierać.

**2. „Usuń notatkę" bywało poza ekranem.** Menu ⋯ przy notatce ma siedemnaście
pozycji i na tablecie nie mieści się w całości — trzeba je przewijać. Usuwanie
jest ostatnie, a w jego okolicy leżą pozycje otwierające INNE menu („Zakładka
publikacji…"). Stąd zgłoszenie, że zamiast usunięcia pojawia się przypisanie do
publikacji: palec trafiał w sąsiada.

Pozycja usuwania trzyma się teraz dolnej krawędzi menu niezależnie od
przewinięcia — jest widoczna zawsze i nie sposób pomylić jej z sąsiadem, bo
sąsiedzi odjeżdżają, a ona zostaje. Ma nieprzezroczyste tło i kreskę oddzielającą
od reszty.

Nowy zestaw `testy/nowa-notatka.js` — 16 sprawdzeń obu spraw.

---

## v2.31 — pierwszy rząd karteczek już się nie chowa pod paskiem

Poprzednia poprawka ustaliła stałą rezerwę na pasek u góry listy. Nie
zadziałała w widoku, w którym problem był widoczny — i to jest sedno tej
wersji.

**PRZYCZYNA.** Widok tablicy ma własny odstęp wokół siatki, zapisany skrótem
`padding: 10px 14px 40px`. Skrót ustawia WSZYSTKIE cztery strony, więc kasował
odstęp górny nadany wcześniej regułą ogólną — czyli dokładnie tę rezerwę.
Reguła ogólna nadal wyglądała poprawnie, tyle że w tym widoku nie miała nic do
powiedzenia. Pierwszy rząd karteczek chował się pod paskiem zaraz po otwarciu
aplikacji, jeszcze przed jakimkolwiek przewinięciem.

Odstęp w widoku tablicy zawiera teraz rezerwę: `calc(10px + var(--wysPaska))`.
Test nie sprawdza już samej reguły ogólnej, tylko przechodzi po **wszystkich
czterech widokach** i wymaga, żeby w każdym z nich odstęp górny uwzględniał
wysokość paska. Drugie sprawdzenie pilnuje, żeby rezerwa była liczona w jeden
sposób — dwie prawdy o tej samej rzeczy to prosta droga do powtórki tej usterki.

---

## v2.30 — brak sieci przestał wyglądać jak awaria aplikacji

Z dziennika błędów: `Script https://…/sw.js load failed`, dwa razy, przy pracy
z ekranu głównego. Wyglądało groźnie, a nie było usterką aplikacji.

**Co się działo.** Obsługa pracy offline (`sw.js`) jest odświeżana przy starcie
i po każdym powrocie do aplikacji. Bez połączenia przeglądarka nie ma skąd
pobrać tego pliku i zgłasza do okna błąd „Script … load failed". Aplikacja
działała przez cały czas — notatki, zapis, wszystko — bo do tego sieć nie jest
potrzebna. Czerwony pasek straszył więc czymś, na co nikt nie ma wpływu i co
samo mija po powrocie sieci.

**Trzy poprawki.**

- **Nie próbujemy na pusto.** Przy braku połączenia rejestracja i sprawdzanie
  nowej wersji są odkładane, a nie wykonywane w nadziei. Po powrocie sieci
  aplikacja sama próbuje ponownie.
- **Awarie sieci są ciche, ale nie bez śladu.** Nie zapalają czerwonego paska,
  za to trafiają do dziennika jako „brak sieci" — przy zgłoszeniu widać, że coś
  się działo.
- **Wyciszenie nie rozlewa się na prawdziwe usterki.** Zwykły błąd aplikacji
  nadal zapala alarm, a błąd sieciowy przy DZIAŁAJĄCEJ sieci też — bo wtedy
  znaczy, że brakuje pliku albo serwer go nie oddaje, i jest o czym mówić.
  Pilnują tego osobne sprawdzenia, żeby cisza nie zamieniła się w ukrywanie.

**Dziennik pokazuje teraz ślady także wtedy, gdy nie było błędu.** Część rzeczy
nie jest usterką, a i tak warto wiedzieć, co się działo, gdy coś wygląda nie
tak. „Wyczyść" czyści przy okazji jedno i drugie — wcześniej kasował tylko
połowę.

---

## v2.29 — powiązane notatki + pierwszy rząd nie chowa się pod paskiem

**Powiązane notatki.** Przy ośmiu tysiącach notatek najtrudniej dowiedzieć się,
że coś już się kiedyś zapisało. Wyszukiwanie odpowiada na pytanie zadane wprost;
tutaj chodzi o przypomnienie, którego nikt nie szukał.

Pod otwartą notatką pojawia się lista innych, które jej dotyczą — najwyżej osiem,
od najmocniej związanych. **Powód jest zawsze wypisany**, bo lista bez
uzasadnienia to wróżenie: „ten sam werset", „ten sam artykuł", „wspólna
etykieta: Studium", „wspólne słowa: akrobacje, gimnastyka". Dotknięcie otwiera
powiązaną notatkę w tym samym czytniku.

Siła związku, od najmocniejszego: ten sam werset, ten sam artykuł, ten sam
rozdział, to samo wydanie, wspólna etykieta, ta sama publikacja. Do tego
**rzadkie wspólne słowa** — i to one wyciągają notatkę sprzed dwóch lat, która
nie ma z bieżącą ani wspólnego wersetu, ani wspólnej etykiety.

Rzadkie znaczy: wyraz z co najwyżej czterdziestu notatek. Słowo z pięciuset
niczego o żadnej z nich nie mówi, a to właśnie takie słowa kosztowałyby przy
liczeniu najwięcej.

O szybkości, bo przy tej liczbie notatek to nie drobiazg: porównywanie każdej
z każdą to sześćdziesiąt cztery miliony par. Dlatego rzadkie słowa mają swój
skorowidz — słowo wskazuje notatki, w których wystąpiło. Powstaje raz i przeżywa
aż do zmiany notatek; unieważnia go zapis notatki, w jednym miejscu, przez które
przechodzi każdy z nich. Test wymaga, żeby liczenie przy czterech tysiącach
notatek zmieściło się poniżej pół sekundy.

Wszystko dzieje się na urządzeniu — osobne sprawdzenie pilnuje, że w tym module
nie ma niczego, co wysyła dane.

**Naprawione przy okazji: pierwszy rząd notatek chował się pod paskiem.**
Odstęp u góry listy był zerowany, gdy pasek się chował. Wyglądało to na
oszczędność, a było usterką: odstęp znikał i wracał przy każdym schowaniu, więc
treść skakała o jego wysokość, a w stanie pośrednim — pasek widoczny, lista już
przewinięta — pierwszego rzędu po prostu nie dało się przeczytać. Odstęp jest
teraz stały i nic nie kosztuje: przy samej górze pasek i tak go wypełnia,
a niżej jest już przewinięty.

---

## v2.28 — szablony notatek

W notatkach z zebrań powtarza się ten sam szkielet: data, nazwisko mówcy,
„Komentarze", „Omówienie". Wpisywanie go od nowa przy każdej notatce to
kilkanaście sekund i kilka pomyłek tygodniowo — a przy notowaniu na bieżąco
liczy się każda z nich.

**Szablon powstaje z Twojej notatki, nie z gotowca.** Otwierasz notatkę
o dobrym układzie, wybierasz **⋯ → „Zapisz jako szablon…"**, nadajesz nazwę.
Nie ma tu wzorców wymyślonych przeze mnie, bo układ notatki to sprawa osobista
— a Twój jest już dopracowany.

**W oknie nowej notatki** doszedł pasek z szablonami: dotknięcie wstawia.
Przy każdym „⋯" do zmiany nazwy albo usunięcia. Gdy szablonów jeszcze nie ma,
pasek tłumaczy, skąd się biorą, zamiast świecić pustką.

**Trzy wstawki** zamieniane przy tworzeniu notatki:

- `{data}` — dzisiejsza data,
- `{godzina}` — bieżąca godzina,
- `{kursor}` — miejsce, w którym ma stanąć kursor po wstawieniu.

Zestaw jest świadomie skromny: każda kolejna wstawka to kolejna rzecz do
zapamiętania, a te trzy pokrywają wszystko, co w notatce z zebrania zmienia się
co tydzień.

**Dwie rzeczy, których szablon nie zrobi.** Nie nadpisze tytułu, który już
wpisałeś, a napisaną treść **doklei zamiast skasować** — wybór szablonu po
rozpoczęciu pisania nie może zjeść zdań, które już powstały. To strata nie do
odzyskania, więc pilnuje tego osobne sprawdzenie.

**Szablony jadą z kopią zapasową** na drugie urządzenie. Przy wczytywaniu
dokładają się po nazwie: powtórki nie mają sensu, a nadpisanie cudzą wersją
tego, co u siebie poprawiłeś, byłoby stratą. Uszkodzone wpisy są pomijane.

Nowy zestaw `testy/szablony.js` — 27 sprawdzeń.

---

## v2.27 — przegląd całości: dwie usterki znalezione i naprawione

Przegląd wszystkich funkcji na życzenie użytkownika. Dwie rzeczy nie działały
tak, jak powinny — obie takie, których nie widać z ekranu.

**1. Notatki z publikacji szły do JW Library BEZ MIEJSCA.** Eksport przypisywał
miejsce tylko notatkom biblijnym (księga i rozdział). Notatka z artykułu — czyli
większość tego, co powstaje na zebraniach — trafiała do bazy z pustym
`LocationId`. Taka notatka nie ma się gdzie pokazać: nie wisi przy żadnym
akapicie i nie widać jej w publikacji. Wychodziło to dopiero po przywróceniu
kopii na urządzeniu, gdy nic już nie dało się zrobić.

Miejsce w publikacji opisują symbol (np. „w"), numer wydania i numer dokumentu.
Eksport szuka teraz istniejącego wiersza po tej trójce, a gdy go nie ma —
dopisuje nowy, w tej samej postaci, w jakiej robi to JW Library. Notatka wisi
przy swoim akapicie.

Sprawdzenie nie polega już na czytaniu kodu: nowy zestaw `testy/jwlibrary.js`
buduje prawdziwą kopię `.jwlibrary` (te same tabele co JW Library), przepuszcza
przez nią eksport, po czym **rozpakowuje gotowy plik i odpytuje bazę SQL tak,
jak zrobi to JW Library** — 34 sprawdzenia: budowa archiwum, odcisk bazy, daty
w wymaganym formacie, treść bez znaczników HTML, brak pustych treści, powiązania
etykiet, brak osieroconych wpisów i kontrola spójności SQLite.

**2. Dwa okna nie mieściły się na ekranie.** `#askModal` i `#msgModal` nie miały
ŻADNEGO ograniczenia wysokości. Przy dłuższej treści — liście artykułów do
wyboru, raporcie błędów, opisie importu — okno rosło poza ekran, a że nie miało
własnego przewijania, dolnej części nie dało się zobaczyć ani dosięgnąć: przyciski
„OK" i „Anuluj" bywały poza zasięgiem. Teraz środek okna przewija się, a nagłówek
i przyciski zostają na widoku. Wiersz odpowiedzi też się przewija, gdy jest ich
wiele.

Reszta przeglądu bez zastrzeżeń: czytnik, edycja tekstu, wszystkie dziesięć okien,
wyszukiwanie (dziesięć postaci zapytania: słowo, fraza w cudzysłowie, gwiazdka,
alternatywa, zawężenia `tytuł:`, `etykieta:`, `werset:`, wiele słów naraz, tekst
bez ogonków i zapytanie bez wyników).

---

## v2.26 — rysik zaznacza od pierwszego ruchu

Zgłoszenie: „rysik nie od razu reaguje, gdy podczas czytania chcę coś zaznaczyć".

**To nie było opóźnienie w kodzie.** Na iPadzie rysik domyślnie PRZEWIJA tak
samo jak palec. Żeby zaznaczyć, trzeba go najpierw przytrzymać albo dwukrotnie
stuknąć w słowo — i właśnie ten obowiązkowy wstęp odbiera się jako „nie
reaguje". Aplikacja może to zmienić i uznałem, że powinna: przy czytaniu
przewijanie rysikiem jest mało przydatne, bo palec ma się zawsze pod ręką,
a zaznaczanie odwrotnie — rysik trafia dokładnie między litery.

**W treści notatki ruch rysikiem od razu zaznacza tekst**, a po puszczeniu
pojawia się pasek kolorów. Rozpoznanie idzie po rodzaju dotknięcia
(`touchType === "stylus"`, które Safari podaje wprost dla Apple Pencil), a nie
po zgadywaniu z prędkości czy nacisku.

Trzy granice, których zmiana nie przekracza:

- **Palec przewija jak dotąd.** Gdyby zaznaczanie objęło palec, przewinięcie
  długiej notatki stałoby się niemożliwe.
- **W trybie edycji rysik należy do Scribble**, czyli do pisania po tekście.
  To funkcja, której nie da się zastąpić niczym innym.
- **Przewijanie jest odbierane dopiero wtedy, gdy rysik naprawdę zaznacza** —
  po przekroczeniu pięciu pikseli. Samo stuknięcie działa jak zawsze.

Zaznaczanie nie wychodzi też poza jedną notatkę: ruch w bok nie zagarnia
sąsiednich karteczek.

---

## v2.25 — zdjęcia w miniaturach zachowują proporcje

Na tablicy zdjęcia wychodziły spłaszczone — z fotografii robił się pasek.

**PRZYCZYNA.** Zdjęcie wstawione do notatki dostaje wpisaną w atrybucie
szerokość, na przykład 45% — tak działa jego regulacja w edytorze i tak ma być.
Wpis w atrybucie bije jednak każdą regułę arkusza stylów. W miniaturze
szerokość zostawała więc duża, a przycinana była sama wysokość (do 70 px).
Obraz był ściskany w pionie, zamiast zmniejszać się proporcjonalnie.

W widokach miniaturowych wpisana szerokość ustępuje teraz na rzecz proporcji:
wysokość ogranicza rozmiar, a szerokość idzie za nią. `object-fit` pilnuje
kształtu nawet wtedy, gdyby coś jeszcze narzuciło oba wymiary. Zdjęcie nie
opływa też tekstu — w karteczce szerokiej na dwieście pikseli oblewanie robiło
z tekstu wąskie paski po bokach.

W wydobytej karteczce podgląd jest większy (150 px), bo jest na niego miejsce.

---

## v2.24 — chowanie pasków płynne i na każdym urządzeniu

Zgłoszenie: „aplikacja na telefonie skacze, zrób płynniejszy ruch; tę opcję
łagodnego chowania możesz dać na wszystkich urządzeniach".

**Skakanie miało konkretną przyczynę.** Pierwsze podejście zwijało paski
WYSOKOŚCIĄ. Każda klatka takiej animacji zmienia układ strony, więc przeglądarka
przy każdej z nich przeliczała od nowa całą listę notatek — kilkadziesiąt kart
z cieniami i przycinaniem tekstu. Na telefonie dawało to szarpany ruch, i to
akurat w chwili, gdy użytkownik przewija.

**Teraz chowanie odbywa się wyłącznie przesunięciem.** Pasek nad listą leży NAD
nią (warstwą), a nie przed nią, a miejsce pod niego jest zarezerwowane raz —
odstępem u góry listy. Podczas chowania i pokazywania nie zmienia się nic
w układzie strony: rusza się tylko obraz, czym zajmuje się karta graficzna.
Wysokość pasków jest mierzona, a nie zgadywana, i mierzona ponownie, gdy pasek
zmieni zawartość.

Pasek przełączania kolumn wsuwa się przy tym **pod zielony pasek aplikacji**,
a główna część przesuwa się razem z nim — jednym ruchem, bez animowania
wysokości.

**Działa na każdym urządzeniu**, nie tylko na małym ekranie. Tryb zwarty
z v2.22 zostaje osobnym ustawieniem i dotyczy gęstości pasków, a nie ich
chowania.

---

## v2.23 — paski ustępują, gdy zaczynasz czytać

Pasek przełączania kolumn i pasek z widokami oraz filtrami są potrzebne wtedy,
gdy się wybiera, CO oglądać. Podczas przeglądania listy tylko zabierają miejsce —
na telefonie tyle, co dwie karteczki.

**Przewijanie w dół je chowa, ruch w górę przywraca.** Bez przycisku, bez
ustawienia: przewijasz dalej, więc czytasz; cofasz, więc czegoś szukasz. Na
samej górze listy paski są widoczne zawsze, bo tam nikt niczego nie czyta.

Kilka rzeczy, które musiały zadziałać, żeby to nie irytowało:

- **Drgnięcie palca niczego nie przełącza.** Ruch jest zbierany w jedną stronę
  i dopiero po przekroczeniu progu paski ustępują (26 px w dół) albo wracają
  (10 px w górę — powrót ma być natychmiastowy).
- **Przewijanie treści wewnątrz karteczki zostawia paski w spokoju.** Zdarzenie
  przewijania nie bąbelkuje, więc patrzymy wprost na to, co się przewinęło.
- **Krótka lista nie chowa niczego** — nie ma czego czytać dalej.
- **Chowamy wysokością, a nie przesunięciem**, dzięki czemu lista rośnie w górę
  płynnie i nic nie przeskakuje. Schowany pasek nie łapie dotknięć.
- **Przerysowanie listy przywraca paski** — nowa lista zaczyna się od góry.

Działa w trybie zwartym, czyli tam, gdzie miejsca faktycznie brakuje. Na dużym
ekranie paski zostają na miejscu.

Przy okazji poprawka w samym mechanizmie: przywrócenie pasków zerowało punkt
odniesienia, przez co pierwsze kolejne zdarzenie wyglądało jak gwałtowne
przewinięcie w dół o całą bieżącą pozycję — i paski chowały się natychmiast po
tym, jak wróciły. Punkt odniesienia bierzemy teraz z listy.

---

## v2.22 — na telefonie interfejs ustępuje miejsca notatkom

Ze zrzutu z telefonu: górny pasek zawinięty na trzy rzędy, pod nim pasek
przełączania kolumn, pod nim filtry łamiące się na dwa wiersze. Zanim pokazała
się pierwsza notatka, znikała blisko połowa ekranu. Do tego ikony na
karteczkach były wydrukowane wprost na zdaniach.

Na komputerze te same elementy mieszczą się w jednym rzędzie i nikomu nie wadzą.
Nie chodziło więc o usuwanie, tylko o to, żeby zachowywały się stosownie do
miejsca, jakie mają.

**Zwarty interfejs** włącza się sam poniżej 700 px szerokości — albo gdy
wysokości jest mniej niż 560 px, czyli na telefonie położonym poziomo, gdzie
oszczędzanie liczy się jeszcze bardziej. W Ustawieniach można to wymusić
(„zawsze") albo wyłączyć („nigdy").

Co się zmienia: niższy pasek górny bez podtytułu i numeru wersji, mniejsze
przyciski, filtry w **jednym przewijanym w bok rzędzie** zamiast łamania się na
dwa, niższy pasek przełączania kolumn i pasek nad listą.

**Nic nie znika.** Wszystkie sześć filtrów, cztery widoki, szukanie, sortowanie,
„Nowa notatka", „Plik" i Ustawienia zostają na miejscu — pilnuje tego osobna
grupa sprawdzeń, bo oszczędzanie miejsca, które odbiera funkcje, to nie
oszczędzanie, tylko chowanie. Z paska ustępują tylko trzy rzeczy, które mają
swoje miejsce gdzie indziej: regulacja pisma (Ustawienia), zapis kopii (menu
Plik) i cofanie (Ctrl+Z).

**Ikony zeszły z tekstu.** Na urządzeniu dotykowym pasek ikon karteczki jest
schowany, dopóki karteczka jest mała — a wydobycie jej jest o jedno dotknięcie
stąd i tam pasek czeka gotowy. Odzyskany zapas pod tekstem poszedł na treść:
to kolejne dwie linijki na każdej karteczce.

---

## v2.21 — „Script error." na telefonie: znaleziony i zamknięty

Zgłoszenie z dziennika błędów: `v2.19 · przeglądarka · 430×721 · Script error.`
Sam komunikat nie mówi nic — przeglądarka podaje go, gdy nie chce zdradzić
szczegółów: bez pliku, bez numeru wiersza. Ale wystarczył jako trop.

**PRZYCZYNA.** Kilka nasłuchów pilnuje CAŁEJ strony (zamykanie menu po
kliknięciu obok, chowanie paska zdjęcia, odkładanie wydobytej karteczki).
Wszystkie sięgały po `e.target.closest(...)`. Celem kliknięcia bywa jednak sam
dokument, a nie element — a `document` nie ma metody `closest`. Zwykłe
dotknięcie tła wywracało wtedy nasłuch, a błąd zgłoszony z fazy przechwytywania
trafia do okna właśnie jako gołe „Script error.".

Poprawione w siedmiu miejscach: motyw, edytor, zdjęcia, zaznaczanie, plik,
pomocniki interfejsu i wydobycie karteczki. Zamiast sprawdzać zapis w kodzie,
test **wysyła na dokument** te zdarzenia, które aplikacja nasłuchuje globalnie —
kliknięcie, puszczenie myszy, wskaźnik, przeciąganie, menu podręczne,
przewijanie — i wymaga ciszy. Sprawdzanie po treści kodu myliło się na
nasłuchach podpiętych do pojedynczych elementów, gdzie cel zawsze jest elementem.

**Diagnostyka przestała być bezradna wobec takich zgłoszeń.** Dziennik zapisuje
teraz kilkanaście ostatnich kroków użytkownika — dotknięcia, zmiany widoku,
obrót ekranu, zmianę rozmiaru okna — więc nawet gdy treść błędu przepadnie,
widać, co się działo tuż przed nim. Dołączany jest też stos błędu, jeśli
przeglądarka go udostępni. W śladach nie ma treści notatek: dziennik bywa
wklejany w zgłoszeniu i nie ma prawa nieść tego, co napisałeś.

---

## v2.20 — wydobyta karteczka zawsze większa od tej w rzędzie

Przy dwóch albo trzech karteczkach w rzędzie karty są szerokie, a kartka A6 jest
wąska — po kliknięciu notatka wychodziła WĘŻSZA, niż była. Powiększenie wyglądało
jak pomyłka.

**Kolejność zasad się odwróciła.** Kształt A6 zostaje tym, do czego dążymy, ale
ważniejsze jest, żeby karteczka urosła: liczymy A6, sprawdzamy, czy wyszła większa
od tej z rzędu (o co najmniej 12%), a gdy nie — rośnie, nawet kosztem odejścia od
proporcji. Lepiej mieć nieco inny kształt niż karteczkę mniejszą po powiększeniu.

Gdy karta zajmuje prawie całą listę i nie ma już dokąd rosnąć, zostaje przynajmniej
w swoim rozmiarze — nigdy poniżej.

**Kartka dostała 30% zapasu**, bo w praniu okazała się odrobinę za mała do
wygodnego czytania.

Na wąskim telefonie proporcja ustępuje z rozmysłem: trzymanie A6 na 360 px
szerokości oznaczałoby kartkę o połowę węższą od ekranu i zmarnowane miejsce.
Karteczka bierze całą dostępną szerokość i zostaje pionowa.

---

## v2.19 — odnośnik w wydobytej karteczce przestał zagłuszać treść

Wiersz z pochodzeniem notatki — przycisk odnośnika do publikacji, plakietka
symbolu i data — jest pomyślany dla szerokiej listy. Na kartce A6 zajmował
trzecią część powierzchni: sam odnośnik łamał się na dwa wiersze i był
większy niż akapit tekstu pod nim. Zagłuszał dokładnie to, po co się karteczkę
wydobywa.

W wydobytej karteczce wszystko z tego wiersza jest teraz o połowę mniejsze,
a nazwa publikacji mieści się w jednej linii. Nic nie ginie: pełna nazwa
zostaje w podpowiedzi i po otwarciu notatki, a odnośnik działa tak samo.

---

## v2.18 — wydobyta karteczka to kartka A6, a przewinięcie listy ją odkłada

**Kształt zamiast proporcji ekranu.** „Jedna trzecia okna" brzmiała rozsądnie,
a wychodziła różnie: na szerokim ekranie przysadzisty prostokąt, na wąskim coś
zupełnie innego. Wydobyta karteczka ma teraz kształt **arkusza A6 postawionego
pionowo** — ten sam na każdym urządzeniu. Zmienia się tylko jej wielkość, i to
wyłącznie wtedy, gdy inaczej nie zmieściłaby się na ekranie; kształt zostaje.

**Przewinięcie listy odkłada karteczkę.** Gdy zaczynasz przewijać w poszukiwaniu
czegoś dalej, to znak, że ta karteczka jest już przeczytana — sama wraca na swoje
miejsce.

Przewijanie treści **w środku** karteczki to co innego: wtedy właśnie ją czytasz
i zamknięcie w połowie zdania byłoby wrogie. Rozróżnienie nie jest zgadywaniem —
zdarzenie przewijania nie bąbelkuje, więc patrzymy wprost na to, co się
przewinęło: lista czy treść karteczki.

---

## v2.17 — karteczka wydobywa się na wierzch

**Treść da się przewinąć do końca.** Pasek ikon leży NAD treścią, więc zasłaniał
ostatnie zdanie: tekst się kończył, a widać go nie było. Pod tekstem jest teraz
zapas na wysokość paska plus trzy linijki.

**Kolor karteczki sięga pod pasek ikon.** Pasek brał szarość panelu, więc pod
kolorową karteczką świeciła obca belka i całość wyglądała na obciętą. Teraz
bierze kolor notatki, gdy jest ustawiony.

**Dotknięcie karteczki wyjmuje ją na wierzch.** Powiększa się mniej więcej do
jednej trzeciej okna aplikacji; drugie dotknięcie odkłada ją równo z pozostałymi.
Odkłada też dotknięcie obok i klawisz Escape.

O ruchu, bo to on decyduje, czy wygląda dobrze: karta na czas powiększenia
przechodzi w położenie bezwzględne, ale w siatce zostaje po niej **podkładka**
o dokładnie tych samych wymiarach — bez niej pozostałe karteczki przeskakiwałyby
w górę i całość wyglądałaby na zepsutą. Animujemy krawędzie (góra, lewo,
szerokość, wysokość), a nie skalę: dzięki temu tekst nie rozmazuje się, a
w powiększeniu widać go WIĘCEJ, a nie po prostu większy. Środek powiększonej
karty zostaje tam, gdzie był środek małej, więc wzrok nie ucieka w inne miejsce.

W powiększeniu wracają szczegóły, które na małej karteczce ustąpiły miejsca:
odnośnik, publikacja i data, tytuł w trzech wierszach, pasek ikon od razu
dostępny. Kto ma wyłączone animacje w systemie, dostaje zmianę bez ruchu.

Przyciski, odnośniki i uchwyty w karteczce działają po swojemu — powiększanie ich
nie przechwytuje. Zaznaczony tekst też nie zwija karteczki w połowie zdania.
Przerysowanie listy odkłada karteczkę, zanim cokolwiek zbuduje od nowa, więc nie
zostaje po niej osierocona podkładka.

Nowy zestaw `testy/wydobycie.js` — 28 sprawdzeń.

---

## v2.16 — koniec z belką grup i pływającym tytułem

**Belka z nazwą grupy zniknęła.** Przy sortowaniu wg publikacji wstawiała się
nad listą belka z nazwą wydania. Trzy podejścia do jej ułożenia dały niewiele,
a przy okazji stało się jasne, że problem leży gdzie indziej: ta sama informacja
jest w kolumnie po lewej, gdzie widać, w której publikacji się właśnie jest.
Dwa źródła tej samej wiadomości, z których jedno zabierało miejsce i przykrywało
karteczki. Zostało jedno. Sortowanie działa bez zmian — znikł tylko podpis.

Kod i style belki usunięte w całości, razem z funkcją budującą jej napis.

**Tytuł notatki na pełnym ekranie przestał pływać.** Nagłówek był przyklejony
do góry (`position:sticky`): przy czytaniu wisiał nad tekstem i zabierał miejsce,
a przy edycji nachodził na pasek narzędzi. Tytuł to podpis notatki, a nie pasek
sterowania — należy do początku dokumentu i przewija się teraz razem z treścią.

Krzyżyk zamknięcia odjeżdżałby wtedy razem z tytułem, więc przeniósł się do rogu
okna, gdzie jest dostępny niezależnie od przewinięcia. Ten w nagłówku zniknął —
byłby drugim takim samym — a nagłówek odzyskał odstęp, który wcześniej trzymał
na niego rezerwę.

---

## v2.15 — belka z nazwą sekcji ma własne miejsce

Poprzednia poprawka zdjęła przyklejanie, ale to nie wystarczyło. Karteczki mają
`position:relative` (potrzebne, żeby pasek ikon mógł leżeć nad treścią), a belka
grupy została zwykłym elementem bez pozycjonowania. W takim układzie karta maluje
się NAD nią — więc dalej ją przykrywała.

Trzy rzeczy naraz:

- **Belka stoi nad kartami.** `position:relative` z warstwą wyżej: zostaje
  w układzie, więc niczego nie zasłania i nic nie zasłania jej, ale maluje się
  jako pierwsza.
- **Notatki zeszły niżej.** Odstęp pod belką bierze się teraz z niej samej
  (12 px), a nie tylko z odstępu siatki. Karteczki mają cień, który wcześniej
  dotykał napisu.
- **Napis przestał się rozmywać.** Belka miała rozmycie tła (`backdrop-filter`) —
  przydatne, gdy była przyklejona i przepływały pod nią karty, a szkodliwe, gdy
  karta stoi tuż przy niej: napis robił się papkowaty. Tło jest teraz
  nieprzezroczyste.

---

## v2.14 — nagłówek grupy stoi NAD karteczkami, a nie na nich

Na tablicy pasek z nazwą publikacji zwężał się do cienkiej wstęgi i wchodził na
karteczki — z długiej nazwy zostawał nieczytelny skrawek.

**PRZYCZYNA.** Nagłówek ma `position:sticky`, żeby przy przewijaniu zwykłej listy
zostawał na wierzchu. W siatce sticky przykleja się jednak do WŁASNEGO wiersza,
a ten ma wysokość samego napisu. Nagłówek zostawał więc uwięziony w pasku
wysokości jednej linijki i nachodził na wiersz karteczek pod sobą. W układzie
kafelkowym przyklejanie i tak nie ma sensu — nagłówek stoi teraz na swoim
miejscu, przez całą szerokość tablicy, z odstępem od karteczek. W zwykłej liście
przyklejanie zostaje bez zmian.

**Długa nazwa jest czytelna.** Nazwy w rodzaju „Kurs Służby Pionierskiej ·
Lekcja 2 (a) | Rób dobry użytek z Przekładu Nowego Świata (część 1)" bywają
dłuższe niż kolumna. Ucinanie wielokropkiem zostawiało sam początek, po którym
nie dało się rozpoznać, czego dotyczy grupa. Teraz nazwa zawija się do dwóch
wierszy — we wszystkich widokach.

---

## v2.13 — wielkość karteczek i okienka, które nie chowają się za klawiaturą

**Wielkość karteczek, osobno od liczby w rzędzie.** Liczba w rzędzie decydowała
o szerokości, ale nie o tym, ile treści się mieści. Obok niej jest teraz wybór
wielkości w pięciu stopniach: bardzo małe, małe, średnie, duże, bardzo duże.
Wysokość karteczki idzie za wyborem, a przy dopasowaniu automatycznym razem
z nią rośnie też jej szerokość — bardzo małe mieszczą się gęściej, bardzo duże
dostają więcej miejsca. Ustawienie jest zapamiętywane.

**Okienka przy edycji przestały znikać.** Zaznaczasz tekst, wybierasz z menu
kolor albo cytat, a okienko wyboru ląduje za klawiaturą albo za dolną krawędzią
ekranu. Na tablecie dotkliwie, bo klawiatura zabiera tam nawet połowę wysokości.

PRZYCZYNA: wszystkie okienka układały się względem `innerHeight`. Ta wartość
**nie zmienia się**, gdy wyskoczy klawiatura ekranowa — okno zostaje tej samej
wysokości, tylko dolna część jest zasłonięta. Menu „mieściło się na ekranie"
według liczb i jednocześnie nie było go widać.

Powstała jedna wspólna miara — `widocznyObszar()` — oparta na `visualViewport`,
czyli na wycinku, który użytkownik faktycznie widzi. Korzystają z niej wszystkie
okienka: menu rozwijane, pasek kolorów zaznaczenia, okienko paska edycji, pasek
zdjęcia, menu kolorów kolumn, okienko czytnika, menu spod przytrzymania palca
i wybór zapisu. Pasek kolorów dodatkowo szuka miejsca: gdy pod zaznaczeniem go
brak, idzie nad nie, a w ostateczności przypina się do dolnej krawędzi
widocznego obszaru — zamiast zniknąć.

Nowy zestaw `testy/okienka.js` — 19 sprawdzeń, w tym udawany tablet z klawiaturą
(okno 1000 px, widoczne 600 px) i wymóg, żeby menu zmieściło się w tych 600 px.
Osobne sprawdzenie pilnuje, żeby w żadnym z siedmiu miejsc nie wróciło liczenie
z samego `innerHeight`.

---

## v2.12 — treść karteczki da się przewinąć na miejscu

Karteczka pokazuje osiem–dziesięć linijek, a notatka bywa dłuższa. Żeby zerknąć
na koniec, trzeba było otwierać ją na pełnym ekranie i wracać.

**Teraz treść przewija się wewnątrz karteczki.** Palcem albo kółkiem myszy,
bez otwierania czegokolwiek. Dojechanie do końca tekstu nie pociąga już całej
tablicy — przewijanie zatrzymuje się na karteczce. To samo działa w widoku
średnim.

**Poświata mówi, gdzie jest jeszcze tekst.** Stała poświata u dołu myliła:
wyglądała identycznie przy końcu notatki i w jej środku. Teraz zapala się z tej
strony, z której coś zostało — u dołu na początku, z obu stron w środku, u góry
na końcu. Gdy notatka mieści się w całości, nie ma jej wcale, więc od razu
widać, że to już wszystko.

Jeden nasłuch obsługuje wszystkie karteczki naraz — zdarzenie przewijania nie
bąbelkuje, więc przechwytujemy je na dokumencie, zamiast podpinać się do każdej
karty z osobna.

---

## v2.11 — na karteczce widać treść, a nie nagłówek

Tablica z v2.10 pokazywała to, czego akurat nie trzeba. Pod tytułem stał wiersz
z przyciskiem „Przypisz werset", plakietkami publikacji i datą — zajmował dwie
trzecie karteczki i na treść zostawała **jedna ucięta linijka**.

**Mój błąd był dosłowny.** Regułą chowałem klasę `.nmeta`, a karty notatek
używają `.nmeta2`. Reguła nie trafiała w nic i karteczka wyglądała dokładnie
tak, jakbym jej nie napisał. Test sprawdzał obecność reguły, a nie to, czy ma
w co trafić — teraz sprawdza jedno i drugie: odczytuje klasę z kodu kart
i wymaga, żeby chowała ją właśnie ta klasa.

Na karteczce zostają więc **tytuł i treść**. Odnośnik, werset, publikacja i data
są w każdym innym widoku i po otwarciu notatki — tutaj ustępują miejsca temu,
po co się na karteczkę patrzy.

Pasek ikon też przestał zabierać miejsce: leży teraz NAD treścią, przy dolnej
krawędzi, i pokazuje się dopiero, gdy karteczka jest pod kursorem. Póki jest
niewidoczny, nie przechwytuje też dotknięć. Na urządzeniach dotykowych, gdzie
nie ma najechania, zostaje widoczny, ale półprzezroczysty.

Karteczki są przy tym nieco wyższe (200–260 px zamiast 170–230), a tytuł
zajmuje najwyżej dwie linijki. W praktyce zamiast jednej linijki treści widać
jej osiem–dziesięć.

---

## v2.10 — tablica z karteczkami i własne tło każdej notatki

Odchudzenie pasków dało więcej miejsca, ale lista i tak układa notatki jedna pod
drugą — więcej niż kilka się nie zmieści, choćby marginesy były zerowe.

**Czwarty widok: Tablica.** Notatki leżą obok siebie jak karteczki przyklejone
do tablicy korkowej. Na jednym ekranie widać kilkanaście, a przewijanie ciągnie
się dalej tak samo. Karteczka pokazuje tytuł (najwyżej dwie linijki) i początek
treści, która delikatnie zanika u dołu — widać, że jest jej więcej. Szczegóły
i pasek ikon pojawiają się dopiero pod kursorem, żeby nie zabierały miejsca.

Obok przełącznika widoku jest wybór **ile karteczek w rzędzie**: auto (dopasuje
się do szerokości ekranu) albo na sztywno 2–5. Ustawienie jest zapamiętywane.

**Własne tło każdej notatki.** Menu ⋯ → „Tło notatki…" — dziewięć gotowych barw
karteczek albo **dowolny kolor** z próbnika. Kolor napisu liczy się z jasności
tła, więc karteczka zostaje czytelna zarówno w jasnym pastelu, jak i w mocnym
odcieniu. Tło jedzie z notatką w kopii zapasowej na inne urządzenie.

Data zmiany notatki zostaje przy tym nietknięta — pomalowanie karteczki to
wygląd, nie treść; inaczej samo dobranie koloru przestawiałoby notatkę
w sortowaniu „ostatnio zmienione".

**Przy okazji — luka, którą sam bym wpuścił.** Tło trafia do atrybutu `style`,
a wartość mogła przyjść z wczytanej kopii. Zapis z cudzysłowem pozwoliłby wyjść
z atrybutu i dopisać własny. Sito na wejściu sprawdza teraz kolor tła i wysokość
karty tak samo jak pozostałe pola idące do atrybutów — i to zawsze, nie tylko
przy plikach z obcego źródła, bo kopia potrafi krążyć między urządzeniami
i wrócić do nas.

Nowy zestaw `testy/tablica.js` — 34 sprawdzenia, w tym próba wstrzyknięcia kodu
w miejsce koloru i to, że na ciemnym tle napis robi się jasny.

---

## v2.09 — więcej notatek na ekranie

Na iPadzie widać było trzy notatki. Zanim zaczynała się pierwsza, stało nad nią
PIĘĆ pasków: górny pasek aplikacji w dwóch wierszach, ukryte kolumny, „Widok",
szybkie filtry i licznik notatek. Każdy z osobna wyglądał niewinnie, razem
zjadały ponad połowę wysokości ekranu.

**Jeden pasek zamiast czterech.** Ukryte kolumny, przełącznik widoku, szybkie
filtry i licznik siedzą teraz w jednym wierszu i zawijają się dopiero wtedy, gdy
naprawdę brakuje miejsca. Nic nie zniknęło — wszystkie sześć filtrów, oba
przełączniki i licznik działają jak dotąd; pilnuje tego osobny zestaw testów,
żeby oszczędzanie miejsca nie zamieniło się w chowanie funkcji.

**Górny pasek w jednym wierszu.** „Nowa notatka" i „Plik" spadały do drugiego
wiersza, bo pole szukania i lista sortowania nie chciały ustąpić ani piksela.
Teraz oba ustępują pierwsze, a sam pasek jest niższy.

**Trzeci widok: średni.** Dwa dotychczasowe były skokiem z jednej skrajności
w drugą — albo cała treść (trzy notatki na ekranie), albo ucięcie tak mocne, że
trzeba było otwierać każdą. Średni pokazuje kilka pierwszych linijek: dość, by
rozpoznać notatkę, a mieści ich kilkanaście. Treść zanika u dołu, więc widać,
że jest jej więcej. Własna wysokość notatki (v2.08) przebija widok — jedną kartę
można mieć rozwiniętą pośród przyciętych.

**Karta bez zbędnego powietrza.** Mniejszy odstęp między kartami, niższa belka
tytułu i niższy pasek ikon. Ikony zostały na tyle duże, żeby trafiać w nie
palcem.

Razem daje to około 180 px odzyskanych na samych paskach, plus ~20 px na każdej
karcie. W widoku średnim zamiast trzech notatek widać ich kilkanaście.

---

## v2.08 — każda notatka ma własną wysokość

Widok listy pokazywał każdą kartę w całości, widok zwarty przycinał wszystkie do
trzech linijek. Jedno i drugie dotyczyło CAŁEJ listy naraz, a notatki są różne:
jedna ma dwa zdania i zajmuje pół ekranu na darmo, druga ma dwie strony i chce
się ją mieć w całości pod ręką.

**Teraz decydujesz osobno dla każdej notatki.** Dwie drogi:

- **Uchwyt na dolnej krawędzi karty** — chwytasz i przeciągasz, tak jak okno.
  Działa palcem, rysikiem i myszą. Na dotyku uchwyt jest widoczny od razu, na
  komputerze pokazuje się pod kursorem. Dwuklik w uchwyt przywraca ustawienie
  z widoku.
- **Menu ⋯ → „Wysokość notatki…"** z gotowymi rozmiarami: bardzo mała, mała,
  średnia, duża, cała notatka. Widać ✓ przy wybranym.

Treść przewija się wtedy wewnątrz karty, a nie rozpycha listy, i delikatnie
zanika u dołu — żeby było widać, że jest jej więcej. Wybór „cała notatka"
przebija także widok zwarty, więc jedną notatkę można mieć rozwiniętą pośród
przyciętych.

Wysokość zapisuje się przy notatce, przeżywa zamknięcie aplikacji i jedzie
razem z kopią zapasową na inne urządzenie. **Data zmiany notatki zostaje
nietknięta** — przesunęła się karta, a nie treść; inaczej samo zmniejszenie
przestawiałoby notatkę w sortowaniu „ostatnio zmienione".

Nowy zestaw `testy/wysokosc.js` — 24 sprawdzenia, w tym wartości skrajne
(nie da się zmniejszyć do zera ani rozdmuchać bez granic) i to, że ustawienie
jednej notatki nie rusza pozostałych.

---

## v2.07 — OneNote na telefonie, dwa wąskie gardła i szybsze odświeżanie

**Kopia z OneNote nie była rozpoznawana na telefonie — i teraz wiem dlaczego.**
Strona `onenote.html` oddawała plik jedną drogą: linkiem z atrybutem `download`.
Safari na iPhonie i iPadzie ignoruje go dla danych z pamięci — plik albo nie
powstaje wcale, albo otwiera się jako tekst w nowej karcie i po zapisaniu ląduje
jako strona HTML. Aplikacja słusznie odmawiała potem wczytania: to nie był plik
kopii, tylko strona. Sprawdzenie od końca do końca (strona → import) przechodzi
na komputerze bez zarzutu, więc usterka była niewidoczna z tej strony.

Teraz na telefonie strona nie próbuje pobierać pliku, tylko daje trzy drogi:
**📤 Udostępnij plik** (AirDrop, Pliki, Mail), **📋 Kopiuj do schowka** oraz
**👁 Pokaż treść** do ręcznego zaznaczenia. Najprostsza to schowek — a potem
w JW Study *Plik → Wczytaj kopię → 📋 Wklej treść*. Żaden plik nie jest wtedy
potrzebny, więc nie ma czego zgubić ani źle zapisać.

**Dwa wąskie gardła odświeżania.**

Liczniki zakładek: `secTabCount` przelatywał CAŁĄ listę notatek osobno dla
każdej zakładki, a przy każdej notatce jeszcze raz po jej etykietach. Przy
trzech tysiącach notatek i dwudziestu zakładkach — ponad sto tysięcy porównań
przy każdym przerysowaniu kolumny. Teraz liczymy wszystkie zakładki naraz,
jednym przebiegiem, a wynik trzymamy do końca przerysowania. Wyniki co do
jednego takie same — pilnuje tego test porównujący ze starym sposobem.

Opisy przycisków dla czytnika ekranu: przy każdym przerysowaniu sięgaliśmy po
`textContent` każdego przycisku z podpowiedzią. Przyciski z widocznym napisem
nigdy nie dostają `aria-label`, więc wracały do tej pętli w nieskończoność —
sześćset elementów, po kilkanaście razy na minutę. Element rozpatrzony dostaje
teraz znacznik i wypada z selektora na dobre. Przeglądamy też tylko te cztery
kolumny, które właśnie odrysowaliśmy, zamiast całego dokumentu.

Nowy zestaw `testy/wydajnosc.js` — 11 sprawdzeń pilnujących, że praca jest
wykonywana raz, a wyniki się nie zmieniły.

---

## v2.06 — telefon: koniec z cichymi porażkami

Audyt kodu nie wskazał niczego, co wywala aplikację na starcie, więc poszedłem
za objawem: „większość działa, nie działają niektóre rzeczy", aplikacja
uruchamiana z ikony na ekranie głównym.

**Sedno: w trybie samodzielnym iOS NIE POBIERA plików.** Kliknięcie w link
z atrybutem `download` nie robi zupełnie nic i nie zgłasza błędu — tak działa
system i nie da się tego obejść od środka. Nasz `saveFile` kończył właśnie na
tym i ZAWSZE zwracał sukces. Dotykałeś „Zapisz", nie działo się nic, a aplikacja
melduła „Zapisano". Dotyczyło to kopii zapasowej, wysyłania notatki i zakładki
oraz eksportu do Worda i PDF.

Teraz `saveFile` mówi prawdę: najpierw próbuje okna udostępniania (AirDrop,
Pliki, Mail), a gdy się nie uda i działamy z ekranu głównego — tłumaczy, co się
stało i co zrobić (otworzyć aplikację w Safari pod jej adresem). Komunikat
„Zapisano" pojawia się wyłącznie wtedy, gdy plik naprawdę wyszedł z aplikacji.

**Wczytanie kopii bez wybierania pliku.** W oknie wczytywania jest teraz
przycisk **„📋 Wklej treść"**. Wkleja się całą zawartość pliku `.json` —
to ta sama droga i te same zabezpieczenia co przy wyborze pliku, tylko inne
wejście. Rozwiązuje przenoszenie notatek z OneNote na telefonie, gdzie plik
trzeba było zapisać, odszukać i wskazać, a każdy z tych kroków mógł zawieść.
Dla `.jwlibrary` wklejanie jest wyłączone z wyjaśnieniem — to spakowane
archiwum, nie tekst.

**Błędy przestały być niewidzialne.** Na telefonie nie ma konsoli, więc każda
usterka kończyła się słowem „nie działa" i zgadywaniem po obu stronach. Aplikacja
łapie teraz błędy wykonania i odrzucone obietnice, pokazuje pasek z treścią
i pozwala skopiować szczegóły — z wersją, trybem uruchomienia i rozmiarem
ekranu. Ostatnie dwadzieścia wpisów zostaje w pamięci urządzenia i można je
obejrzeć w Ustawieniach → Dziennik błędów.

Nowy zestaw `testy/telefon.js` — 20 sprawdzeń, w tym to najważniejsze: zapis
w trybie samodzielnym bez okna udostępniania musi zgłosić porażkę, a nie sukces.

---

## v2.05 — aplikacja mogła przestać reagować na dotyk (poważna usterka)

Zgłoszenie brzmiało: „na telefonie nie działa więcej funkcji, np. wgranie
notatek z OneNote". Import nie miał z tym nic wspólnego.

**Przyczyna.** Przenoszenie elementów (v1.96) zakładało na `<body>` klasę
`wTrakcieChwytu`, a nasłuch w fazie przechwytywania POŁYKAŁ KAŻDE kliknięcie
w całej aplikacji, dopóki ta klasa tam była. Zdejmowaliśmy ją wyłącznie
w obsłudze `pointerup`. Wystarczyło więc, żeby to zdarzenie raz nie doszło —
a na telefonie zdarza się to często: przerysowanie listy zabiera element spod
palca, gest przejmuje system, przeglądarka odbiera zdarzenie karcie. Klasa
zostawała na zawsze. Aplikacja wyglądała na żywą, ale nie reagowała na nic:
ani ustawienia, ani przyciski, ani okno wyboru pliku z kopią — stąd wrażenie,
że „nie działa wgranie notatek z OneNote".

**Jak jest teraz.** Blokowane jest DOKŁADNIE JEDNO kliknięcie, i to tylko przez
400 ms po zakończonym przenoszeniu. Po przerwanym geście nie blokujemy nic.
Nawet gdyby coś poszło nie tak, po chwili wszystko działa normalnie — trwałe
zablokowanie strony przestało być możliwe.

Do tego cztery niezależne drogi sprzątania, bo telefon potrafi zgubić każdą
z osobna: utrata okna, przerwanie gestu przez system, schowanie aplikacji w tło
oraz strażnik czasowy, który po pięciu sekundach bez żadnego ruchu wskaźnika
sam odpuszcza trzymany element.

**Drugi drobiazg z v2.04.** Zabezpieczenie menu przed drgnięciem listy
porównywało tożsamość węzła. Menu bywa jednak przerysowywane między dotknięciem
a puszczeniem palca i wtedy ten sam wiersz jest już innym węzłem — dotknięcie
przepadało bez powodu. Teraz porównujemy polecenie, nie węzeł.

Nowy zestaw `testy/klikalnosc.js` — 15 sprawdzeń, w tym to najważniejsze:
po zgubionym `pointerup` zwykły przycisk w aplikacji nadal musi działać.

---

## v2.04 — na telefonie menu trafiało w inną pozycję, niż dotknięta

Zgłoszenie: „gdy próbuję wysłać notatkę, pokazuje mi przypisz do publikacji".
Tylko na telefonie. Przyczyny były dwie i obie biorą się stąd, że menu
`#dropdown` jest JEDNYM elementem na całą aplikację i bywa przewijane
(max-height 76vh).

**1. Przewinięcie zostawało po poprzednim menu.** Nigdzie nie zerowaliśmy
`scrollTop`, więc następne menu otwierało się w połowie listy i pod palcem stała
inna pozycja, niż się wydawało. Na komputerze niewidoczne, bo tam menu mieści
się na ekranie w całości. Teraz każde otwarcie zaczyna się od góry.

**2. Lista potrafiła drgnąć między dotknięciem a puszczeniem palca** — przez
odruchowe przewinięcie albo przez dosuwanie menu do krawędzi ekranu. Wtedy
`click` trafiał w wiersz, który dopiero wjechał pod palec. Teraz działa ta
pozycja, na której palec WYLĄDOWAŁ; jeśli przy puszczeniu jest pod nim inna,
nie dzieje się nic i pojawia się komunikat „Lista drgnęła — dotknij jeszcze
raz". Lepiej, żeby dotknięcie przepadło, niż żeby wykonało cudze polecenie.
Zabezpieczenie obejmuje wszystkie menu aplikacji, nie tylko notatek.

**Przy okazji: „Wyślij na inne urządzenie…" przeniosło się wyżej.** Stało
w grupie „Eksport notatki", czyli na dole długiego menu — na telefonie trzeba
było do niego przewijać. Wysyłanie to działanie główne, nie format pliku, więc
siedzi teraz zaraz po „Kopiuj odnośnik".

Nowy zestaw `testy/menu-dotyk.js` — 10 sprawdzeń, w tym to najważniejsze:
dotknięcie „Wyślij" i puszczenie nad „Miejsce w publikacji" nie może wykonać
niczego.

---

## v2.03 — miejsce w publikacji ustawiane ręcznie i chronione przed importem

Notatka przysłana z innego urządzenia albo napisana od zera nie ma numerów
z JW Library, więc w sortowaniu „Kolejność w publikacji" lądowała na końcu
swojej publikacji i nie dało się z tym nic zrobić.

**Menu ⋯ przy notatce → „Miejsce w publikacji…"** Trzy kroki: publikacja
i wydanie, potem artykuł, potem numer akapitu. Listy biorą się z notatek, które
już masz, więc wskazujesz prawdziwy artykuł, a nie zgadujesz numer dokumentu.

**Ten wybór zostaje.** Notatka dostaje znacznik „miejsce ustawione ręcznie",
a import kopii z JW Library takich notatek nie rusza. Bez tego zabezpieczenia
zmiana z v2.01 skasowałaby wybór przy najbliższym wczytaniu kopii. Ta sama
ochrona objęła ręcznie przypisany werset. Zabezpieczenie jest celowo wąskie:
notatki BEZ znacznika nadal dostają świeże numery przy każdym imporcie.

---

## v2.02 — wysłanie pojedynczej notatki na inne urządzenie

Dało się wysłać całą etykietę albo zakładkę, ale nie jedną notatkę — a to
najczęstszy przypadek. **Menu ⋯ przy notatce → „Wyślij na inne urządzenie…"**

Notatka zabiera ze sobą swoje etykiety, a przez nie sekcje i zakładki — inaczej
po drugiej stronie wylądowałaby luzem, bo przypisania do nieznanych etykiet są
odrzucane. Sąsiednie notatki zostają na miejscu.

---

## v2.01 — „Kolejność w publikacji" zgodna z JW Library

**1. O kolejności artykułów decydował ich TYTUŁ, alfabetycznie.** Porównywarka
sprawdzała: symbol publikacji → numer wydania → tytuł artykułu → numer dokumentu
→ akapit. Tytuł stał przed numerem dokumentu, więc artykuły w jednej Strażnicy
ustawiały się alfabetycznie. Tytuł to etykieta, nie pozycja — teraz decydują
cztery liczby: KeySymbol, IssueTagNumber, DocumentId, BlockIdentifier.

Notatki bez numeru dokumentu idą na koniec swojej publikacji, a nie na początek.
Zero nie znaczy „pierwszy", tylko „nie wiadomo gdzie".

**2. Import nigdy nie poprawiał położenia notatek, które kiedyś zmieniłeś.**
Notatka ze znacznikiem „zmieniona w aplikacji" była pomijana w całości — razem
z numerami publikacji, wydania, artykułu i akapitu. Położenie jest teraz
odświeżane zawsze; to nie dane użytkownika, tylko fakt z JW Library.

---

## v2.00 — lista przewija się sama, gdy niesiesz notatkę do krawędzi

Przeniesienie notatki o dwadzieścia wierszy było niewykonalne: cel leżał poza
ekranem, a lista nie jechała, bo palec trzymał element, nie listę. Teraz przy
zbliżeniu do krawędzi lista jedzie sama, tym szybciej, im bliżej brzegu.

Po każdym przesunięciu miejsce wstawienia jest przeliczane na nowo, żeby linia
szła za treścią, która wjechała na ekran.

**Przy okazji — usterka w kontroli jakości.** Zestaw `import-atomowy` co trzeci
przebieg kończył się bez podsumowania z kodem 0, czyli meldował sukces.
Podstawiona baza zawiadamiała o końcu zapisu przez `setTimeout(...,0)`, który
ścigał się z przypisaniem `tx.oncomplete`. Teraz idzie to mikrozadaniem, a
zestaw, który zamilkł w połowie, zgłasza głośny błąd.

---

## v1.99 — jeden przycisk z powrotem do wszystkich notatek

Powrót do pełnej listy wymagał czterech ruchów po całym ekranie. **W górnym
pasku jest teraz „Wszystkie notatki"** — zdejmuje naraz szukanie, etykietę,
księgę, rozdział i szybki filtr. Pokazuje się tylko wtedy, gdy jest po co.
Z klawiatury: 0.

---

## v1.98 — zwinięte kolumny znikają, zamiast zostawiać szare paski

Zwinięcie zostawiało słupek 42 px z obróconym napisem; przy trzech zwiniętych
ekran zaczynał się od trzech szarych pasków bez treści. Teraz kolumna znika
zupełnie razem z uchwytem szerokości, a powrót to jedna cienka linijka bladych
pastylek nad listą notatek.

---

## v1.97 — notatki przenosisz tak samo, a własna kolejność się trzyma

Karty notatek chwyta się tak jak etykiety. **Własna kolejność przestała się
gubić:** numery nadawało się przelatując po kartach NA EKRANIE, a lista pokazuje
tylko pierwszą porcję i tylko notatki z bieżącego filtra — te same liczby
lądowały u wielu notatek naraz. Teraz przestawienie działa na pełnej liście.

---

## v1.96 — przenoszenie „przyklejone do palca": gdziekolwiek, nie o jedno miejsce

Stary mechanizm pilnował `data-grupa`: pozycja mogła się przesuwać wyłącznie
w obrębie własnej sekcji i nie wolno jej było przeskoczyć nagłówka. Nie było
też widać nic, więc wyglądało to jak zawieszenie.

Teraz element przykleja się do palca, gruba linia pokazuje miejsce wstawienia,
a upuszczenie w innej sekcji przenosi tam etykietę albo zakładkę na stałe.

---

## v1.95 — wysłanie jednej etykiety albo zakładki na inne urządzenie

Kopia zapasowa przenosi wszystko. Czasem trzeba przenieść jedną rzecz:
etykietę „Kongres 2026" razem z jej sześćdziesięcioma notatkami, bez ruszania
reszty.

**Menu ⋯ przy etykiecie i przy zakładce → „Wyślij na inne urządzenie…"**

Przed zapisem widzisz, co dokładnie pojedzie: ile notatek, ile zdjęć, jaki
rozmiar. Na iPadzie i iPhonie zapis otwiera okno udostępniania, więc plik
wysyłasz przez **AirDrop** wprost na drugie urządzenie.

**Po drugiej stronie nie trzeba niczego nowego.** Plik ma dokładnie ten sam
kształt co pełna kopia — jest po prostu jej wycinkiem. Wczytujesz go zwykłym
**„Dołącz + układ"**, a notatki trafiają na miejsce razem z etykietą, sekcją
i zakładką. Nic tam nie zostaje skasowane.

### Co jedzie razem z notatkami
- etykieta albo zakładka, o którą chodzi
- **sekcja**, do której należy — bez niej wszystko wylądowałoby luzem
- zakładki publikacji, do których przypisano wysyłane notatki
- przy zakładce sekcji: notatki wrzucone do niej wprost **oraz** te, które
  należą do niej przez swoje etykiety — dokładnie to, co widać po jej kliknięciu

Notatki z kosza nie jadą. Wysłane dane są niezależną kopią: późniejsza zmiana
notatki nie zmienia tego, co już zapisane do pliku.

### Usterka wyłapana przy okazji
Test pokazał, że dołączanie kopii **nie dopasowywało zakładek sekcji**.
Numery zakładek na dwóch urządzeniach są niezależne, więc notatka z drugiego
urządzenia mogła trafić do przypadkowej zakładki. Teraz zakładki dopasowywane
są po parze (sekcja, nazwa), tak samo jak od dawna etykiety i zakładki
publikacji, a przypisania notatek i etykiet są przenumerowywane. Wskazanie
zakładki, której u odbiorcy nie ma, jest zdejmowane, a nie zgadywane.

Dotyczy to każdej kopii zawierającej zakładki sekcji, nie tylko tej nowej
możliwości.

`testy/udostepnianie.js` — **26 asercji**, w tym pełna droga: wysłanie,
wczytanie na czystym urządzeniu i sprawdzenie, że notatka wylądowała
we właściwej zakładce.

## v1.94 — koniec z pobieraniem kodu z obcego serwera

Do tej wersji aplikacja pobierała dwie biblioteki (JSZip i sql.js) z cdnjs —
**od pierwszej wersji, po cichu**. Były potrzebne wyłącznie do otwarcia archiwum
`.jwlibrary`. W v1.77 doszło pytanie o zgodę, ale to tylko przenosiło decyzję
na użytkownika, zamiast usuwać przyczynę.

**Teraz biblioteki są częścią aplikacji.** Leżą w katalogu `lib/` i wgrywa się je
razem z nią — raz, przez właściciela strony. Użytkownicy nie pobierają nic
i o nic nie są pytani.

### Co się zmieniło w praktyce
- **Aplikacja nie potrafi już sięgnąć na zewnątrz.** Polityka bezpieczeństwa
  treści dopuszcza wyłącznie własny adres: `script-src 'self'`, `connect-src 'self'`.
  Nie ma tam żadnego obcego adresu, także cdnjs.
- Pytanie o zgodę zniknęło razem z powodem, dla którego istniało.
- Import z JW Library działa **bez internetu** — pliki są zapisywane do pracy
  offline razem z resztą aplikacji.

### Skąd pochodzą pliki
Z oficjalnego rejestru npm, wprost od autorów: **JSZip 3.10.1** i **sql.js 1.14.1**,
obie o otwartym kodzie. `lib/README.md` podaje ich sumy kontrolne i polecenie,
którym można je sprawdzić u siebie.

Razem 784 kB, z czego 644 kB to silnik bazy danych.

### Dlaczego to warto było zrobić
Taki kod wykonuje się **z dostępem do wszystkich notatek** — musi, żeby odczytać
archiwum. Podmiana pliku na serwerze albo po drodze oznaczałaby dostęp do nich.
Prawdopodobieństwo niewielkie, ale w czerwcu 2024 zdarzyło się to naprawdę innemu
serwisowi tego typu: polyfill.io zaczął podsyłać złośliwy kod ponad 110 000 stron.

Plik u siebie nie ma tego problemu w ogóle.

`testy/import-limity.js` — asercje pilnują, że w kodzie ładującym biblioteki
**nie ma żadnego obcego adresu**, że silnik bazy też jest brany z katalogu obok,
że pliki faktycznie są w paczce i że polityka bezpieczeństwa nie zawiera
zewnętrznych adresów.

## v1.93 — przenoszenie notatek i zakładek palcem

Prosiłeś o to wcześniej i nie zrobiłem tego jak trzeba.

**Karta notatki miała uchwyt do przeciągania, ale oparty na mechanizmie
przeglądarki, który nie reaguje na dotyk.** Na iPadzie i telefonie nie dawało
się przeciągnąć niczego — zostawało menu ⋯ i przesuwanie „o jeden krok w górę".
Na Macu myszą działało, więc problem był niewidoczny z mojej strony.

### Notatki
Uchwyt ⠿ w belce notatki obsługuje teraz **wskaźnik**: palec, rysik i mysz
tak samo. Łapiesz notatkę i upuszczasz tam, gdzie ma trafić:

- **na zakładkę sekcji** → notatka wpada do tej zakładki
- **na zakładkę publikacji** → to samo po tamtej stronie
- **na etykietę** → notatka dostaje tę etykietę

Cel podświetla się pod palcem, więc widać, gdzie się upuszcza. Pozycje
„Wszystkie" i „Bez etykiety" nie są celami — to nie miejsca, tylko widoki.
Ta sama etykieta upuszczona drugi raz nie dubluje się.

### Zakładki
Kolejność wewnątrz sekcji zmieniasz przeciąganiem za uchwyt — bez ograniczenia
do jednego kroku. Doszło też **„Przenieś do innej sekcji…"** w menu ⋯:
przeciąganie między sekcjami byłoby niepewne, gdy sekcja docelowa jest zwinięta
albo poza ekranem, a menu działa zawsze. Etykiety przypisane do zakładki idą
razem z nią — inaczej zostałyby w starej sekcji, wskazując zakładkę, której
tam już nie ma.

`testy/przenoszenie.js` — **18 asercji**, w tym pierwsza pilnująca przyczyny:
obsługa ma być oparta na wskaźniku, nie na mechanizmie przeglądarki. Dzięki
temu ta usterka nie wróci niezauważona przy kolejnej zmianie.

## v1.92 — naprawa odstępów w notatkach już wczytanych

Porządkowanie z v1.89 działa tylko na treści przenoszonej **od nowa**.
Notatki, które są już w aplikacji, zostawały ze starymi odstępami — a powtarzanie
całej drogi przez Graph Explorer to żadne rozwiązanie.

**Ustawienia → Porządki w notatkach → „Uporządkuj odstępy w treści"**

Przechodzi po wszystkich notatkach i usuwa to, czego nikt nie pisał: wcięcia
i podziały wierszy pochodzące z pliku źródłowego, puste akapity, zbitki przerw
oraz przerwy stojące między akapitami (każdy akapit i tak zaczyna nowy wiersz —
przerwa obok niego daje pustą linię). Zdejmuje też sztywne szerokości tabel.

Przed wykonaniem podaje, **ilu notatek dotyczy i ile ubędzie**, i przypomina
o kopii zapasowej — zmiana dotyczy treści i nie da się jej cofnąć.

### Czego NIE rusza
- tekstu, list, tabel, wyróżnień, podświetleń i zdjęć
- **przerw wpisanych ręcznie w środku zdania** — te są Twoje i zostają
- notatek, w których nie ma czego poprawiać (zostają bajt w bajt)
- notatek w koszu

### Skąd w ogóle ten problem
Treść notatki wyświetlana jest z zachowaniem spacji, żeby Twoje własne wcięcia
wyglądały tak, jak je wpisałeś. Ma to drugą stronę: treść z innego programu
niesie wcięcia z samego pliku źródłowego i **one też są widoczne**, choć nikt
ich nie pisał. Stąd tekst rozstrzelony po całej karcie.

Ta sama poprawka trafiła do strony przenoszenia, więc przy kolejnych importach
problem nie wróci.

`testy/porzadki.js` — **20 asercji**: co znika, co zostaje (osobno sprawdzana
przerwa wpisana ręcznie), działanie na całym zbiorze z pominięciem kosza, oraz
zgodność z filtrem treści aplikacji.

## v1.91 — nowa notatka wprost do zakładki

Notatka tworzona „w sekcji" trafiała poza nią i trzeba jej było szukać wśród
wszystkich — mimo że intencja wynikała wprost z tego, gdzie użytkownik był.

Okno nowej notatki ma teraz pole **„Zakładka w sekcji"**: lista pogrupowana po
sekcjach, z pozycją „brak" dla notatek, które nigdzie nie mają trafiać.

**Najważniejsze jest to, czego nie trzeba wybierać.** Gdy masz właśnie otwartą
zakładkę — czyli lista jest do niej zawężona — jest ona podpowiadana od razu.
Wchodzisz w „Kongres 2026", tworzysz notatkę, naciskasz „Utwórz" i notatka jest
na miejscu. Potwierdzenie mówi wprost: „Notatka dodana do zakładki
„Kongres 2026"".

Gdy w aplikacji nie ma jeszcze żadnej zakładki, pole się nie pokazuje — nie ma
sensu pytać o wybór z pustej listy.

`testy/sekcje.js` — siedem nowych asercji, w tym ta najważniejsza: po utworzeniu
notatki przy otwartej zakładce widać ją od razu po wejściu w tę zakładkę.

## v1.90 — powtórny import nic nie zmieniał

Poprawka układu z v1.89 była dobra, ale nie miała jak wejść.

**Dlaczego.** Dołączanie kopii nadpisuje notatkę tylko wtedy, gdy ta z pliku ma
**nowszą** datę zmiany. Przy przenoszeniu z OneNote data pochodzi ze źródła
i przy powtórnym przenoszeniu jest identyczna — więc wszystkie notatki zostały
uznane za „takie same" i pominięte. Aplikacja zachowała się dokładnie tak, jak
zaprojektowano (nie kasować cudzej pracy nowszym-ale-takim-samym plikiem),
tyle że w tym przypadku był to skutek odwrotny do zamierzonego.

**Co doszło.** Trzecia możliwość w oknie wczytywania kopii:
**„Dołącz + nadpisz istniejące"** — notatki, które już masz, dostają treść
z pliku niezależnie od dat. Data utworzenia zostaje nietknięta, więc kolejność
i sortowanie po utworzeniu się nie psują.

Dotychczasowe zachowanie zostaje bez zmian: zwykłe „Dołącz" nadal nie rusza
tego, co masz.

**Podpowiedź w podsumowaniu.** Gdy import pominął wszystko i nic nie
zaktualizował, aplikacja mówi wprost, dlaczego i co zrobić — zamiast zostawić
z suchą liczbą „zachowanych bez zmian: 150".

`testy/import-atomowy.js` — pięć nowych asercji: bez nadpisania notatka o tej
samej dacie zostaje, z nadpisaniem treść wchodzi, data utworzenia przetrwa,
a obie rzeczy są dostępne z okna wyboru.

## v1.89 — treść z OneNote układana według stylu aplikacji

Notatki przenosiły się poprawnie, ale wyglądały na porozrzucane: przypadkowe
marginesy, puste akapity, przerwy w środku zdania.

### Skąd to się brało
Dwie przyczyny, obie po stronie tego, jak OneNote zapisuje stronę.

**Każdy blok tekstu to osobny kontener na sztywnych współrzędnych:**

```
<div data-id="…" style="position:absolute;left:48px;top:115px;width:624px">
```

Po usunięciu samych stylów zostawał po nich stos pustych zagnieżdżeń.

**Druga, mniej oczywista:** wcięcia i podziały wierszy z samego pliku OneNote
trafiały do notatki jako tekst. Treść notatki wyświetlana jest z zachowaniem
spacji, więc **każde wcięcie ze źródła widać na ekranie** jako puste miejsce.
To odpowiadało za większość bałaganu.

### Co się zmieniło
Treść nie jest już czyszczona wyrażeniami na napisie, tylko **budowana od nowa**:
strona przechodzi drzewo dokumentu i przepisuje wyłącznie to, co niesie
znaczenie — akapity, wyróżnienia, listy, tabele, obrazy. Kontenery od układu
znikają razem ze współrzędnymi. Dodatkowo:

- puste akapity usuwane
- zbitki przerw sprowadzane do jednej
- wcięcia i podziały wierszy ze źródła usuwane
- sztywne szerokości tabel zdejmowane, żeby mieściły się w kolumnie notatek

Na próbce odpowiadającej rzeczywistej stronie z OneNote: **385 znaków
rozrzuconych po pustych akapitach → 226 znaków czystej treści**, przy zachowanych
pogrubieniach, podświetleniach, liście i tabeli.

**Wybór należy do Ciebie.** Domyślnie treść jest porządkowana; pole
„zachowaj oryginalny układ z OneNote" daje wierne odwzorowanie razem z przerwami.

Przy okazji przepisanie na drzewo dokumentu zamiast wyrażeń na napisie jest
bezpieczniejsze: nie da się go oszukać nietypowym zapisem znacznika.

`testy/onenote-strona.js` — **58 asercji**; jedenaście nowych sprawdza samo
porządkowanie, w tym to, że wersja uporządkowana jest krótsza od wiernej,
a treść i wyróżnienia zostają nietknięte.

## v1.88 — większa dopuszczalna kopia danych

Limit wczytywanej kopii JSON podniesiony z **200 MB do 300 MB** — tyle samo,
ile dla archiwum `.jwlibrary`.

Powód praktyczny: kopia z osadzonymi zdjęciami rośnie szybko, a przeniesienie
notatek z OneNote potrafi dołożyć naraz sto kilkadziesiąt obrazów.

Uwaga, która nie zmienia limitu, ale warto ją znać: plik tej wielkości jest
wczytywany do pamięci w całości i tam przetwarzany. Na komputerze to bez
znaczenia, na starszym telefonie karta może się zamknąć przy pliku bliskim
górnej granicy. Przy tak dużych kopiach lepiej wczytywać je na komputerze,
a między urządzeniami przenosić już po zapisaniu.

## v1.87 — konta z dużą liczbą sekcji

Microsoft odpowiedział wprost, co jest nie tak:

> Przekroczono maksymalną liczbę sekcji dla tego żądania. Aby pobrać strony kont
> z dużą liczbą sekcji, zalecamy jednoczesne pobieranie stron dla jednej sekcji.

Zapytanie o **wszystkie strony naraz** (`~/onenote/pages`) działa tylko na kontach
z niewielką liczbą sekcji. Przy większej liczbie — a taką masz — jest odrzucane
bez względu na to, jak uprościć jego parametry. Poprzednia poprawka próbowała
coraz prostszych wariantów tego samego zapytania, więc nie mogła pomóc.

**Drogą podstawową jest teraz przejście sekcja po sekcji**, dokładnie tak, jak
zaleca Microsoft. Zalety poza samym działaniem:

- nazwy notesu i sekcji przychodzą wprost ze spisu sekcji, bez dodatkowych
  parametrów, na które ten interfejs bywa wybredny
- postęp pokazuje, przy której sekcji jesteś: „Sekcja 3 z 12: Betel"
- **awaria jednej sekcji nie przerywa całości** — reszta przenosi się normalnie

Zapytanie zbiorcze zostaje jako droga zapasowa, gdyby spis sekcji był
niedostępny.

`testy/onenote-strona.js` — **47 asercji**. Nowe odtwarzają dokładnie ten
przypadek: atrapa odrzuca zapytanie zbiorcze tym samym komunikatem co Microsoft,
udaje konto z trzema sekcjami w dwóch notesach i psuje jedną z nich. Test wymaga,
żeby pozostałe notatki przeszły, każda znała swój notes i sekcję, a struktura
odwzorowała się mimo awarii.

## v1.86 — odporność na odrzucone zapytanie (błąd 400)

Po zdobyciu uprawnienia przenoszenie kończyło się komunikatem
„Serwer Microsoftu odpowiedział błędem 400". To nie była wina konta ani
uprawnień — **Microsoft nie przyjął zapytania, które budowała moja strona**.

Interfejs OneNote jest wybredny co do połączeń parametrów zapytania i odrzuca
niektóre z nich zależnie od rodzaju konta. Prosiłem naraz o wybór pól
i o dołączenie nazw notesu oraz sekcji — działa to na części kont, na innych nie.

### Co zmienione
**Zamiast upierać się przy jednym zapisie, strona próbuje po kolei** — od
najbogatszego zapytania do zupełnie prostego, bez żadnych dodatków. Ostatni
wariant zadziała zawsze. Gdy nazwy notesów i sekcji nie przyjdą razem ze
stronami, dobierane są osobnym zapytaniem o spis sekcji, więc podział na sekcje
i zakładki zostaje zachowany.

Rozróżniamy przy tym rodzaj niepowodzenia: **odrzucone zapytanie** (400) każe
spróbować prościej, każdy inny błąd przerywa od razu — bo powtarzanie go nic
nie da, a tylko wydłuża czekanie.

**Komunikat pokazuje teraz, co Microsoft naprawdę odpowiedział.** Sam numer
błędu nie mówi nic; treść z serwera zwykle wskazuje przyczynę wprost.

`testy/onenote-strona.js` — **44 asercje**. Nowe sprawdzają nie tylko obecność
wariantów, ale i działanie: atrapa odrzuca dwa pierwsze zapytania błędem 400
i test wymaga, żeby trzecie się udało, a kolejne próby były coraz prostsze.

## v1.85 — właściwa kolejność kroków w Graph Explorer

Na liście uprawnień nie było `Notes.Read`, więc nie dało się nadać zgody.
Nie brakowało jej — szukaliśmy w złym momencie.

**Lista uprawnień w Graph Explorer dotyczy zapytania wpisanego w pasku adresu.**
Przy `/me` pokazuje wyłącznie `User.Read` i pokrewne. `Notes.Read` pojawia się
tam dopiero wtedy, gdy w pasku stoi adres do notatek. Moja instrukcja kazała
nadać zgodę **przed** wpisaniem adresu — czyli w chwili, gdy tej pozycji
fizycznie nie ma na liście.

Kolejność poprawiona: zaloguj się → wpisz adres notatek → **dopiero teraz**
Modify Permissions → Consent → Run query.

**Drugi trop z tego samego zrzutu:** napis u góry zmienił się z „Tenant: Personal"
na **„Tenant: Sample"**. To znaczy, że sesja Graph Explorera wygasła w trakcie —
łatwo przeoczyć, bo strona wygląda tak samo. Instrukcja mówi teraz, żeby ten napis
sprawdzać, i wyjaśnia, co oznacza.

Doszły też dwa wyjaśnienia w sekcji rozwiązywania problemów: „na liście nie ma
w ogóle Notes.Read" i „u góry widnieje Sample".

`testy/onenote-strona.js` — **37 asercji**; trzy nowe pilnują kolejności kroków,
bo to trzecia poprawka tej samej instrukcji.

## v1.84 — OneNote zgłasza 401 tam, gdzie reszta Graph zgłasza 403

Logowanie się udało (`/me` zwracało 200 OK z danymi konta), a mimo to zapytanie
o notesy dalej kończyło się błędem **401**. Instrukcja odsyłała wtedy do
ponownego logowania — czyli w złą stronę.

**Właściwa przyczyna:** OneNote, inaczej niż reszta Microsoft Graph, zwraca
**401** także wtedy, gdy użytkownik jest zalogowany, ale token nie zawiera
uprawnienia do odczytu notatek. Reszta Graph zwróciłaby w tej sytuacji 403,
więc komunikat prowadzi na manowce.

**Drugi szczegół, istotny przy kontach osobistych** (outlook, hotmail, icloud):
takie konta nie mogą korzystać z uprawnień z końcówką `.All`. Token zostanie
wydany, ale Graph go nie przyjmie. Potrzebne jest dokładnie `Notes.Read`.

### Co zmienione
- nadanie uprawnienia to teraz **osobny, ponumerowany krok** instrukcji, a nie
  wzmianka w rozwiązywaniu problemów: Modify Permissions → `Notes.Read` → Consent
- wyraźne ostrzeżenie, żeby nie brać wariantu `.All`, z podaniem powodu
- wskazanie, że adres wpisuje się w **wąski pasek u góry**, a nie w duże pole
  „Request Body" poniżej — łatwo je pomylić, bo drugie jest znacznie większe
- komunikat błędu w aplikacji wymienia obie przyczyny 401 zamiast zakładać,
  że ciąg wygasł
- osobny komunikat dla 404: „konto nie ma notatek OneNote"

`testy/onenote-strona.js` — **34 asercje**; nowe pilnują, żeby instrukcja
zawierała krok z uprawnieniem, ostrzegała przed `.All` i wskazywała właściwe
pole na adres.

## v1.83 — jaśniejsza instrukcja logowania do OneNote

Pierwsza próba przeniesienia skończyła się czerwonym **„Unauthorized 401"**.
Przyczyna nie leżała w kodzie, tylko w mojej instrukcji.

**Napisałem „Sign in w lewym górnym rogu" — przycisk jest po prawej.**
Poprawione.

**Graph Explorer wysyła zapytanie także wtedy, gdy nikt nie jest zalogowany**,
a napis „Tenant: Personal" u góry widnieje w obu przypadkach. Łatwo więc uznać,
że sesja jest aktywna, choć nie jest. Instrukcja mówi teraz wprost: zanim
skopiujesz ciąg, musisz zobaczyć zielone **200 OK** i listę swoich notesów.

Doszło rozwijane wyjaśnienie **„Widzę czerwone Unauthorized 401"** —
z rozróżnieniem dwóch różnych sytuacji, które łatwo pomylić:

- **401** — brak zalogowania; awatar w prawym górnym rogu, wyloguj i zaloguj ponownie
- **403** — jesteś zalogowany, ale brakuje zgody na odczyt notatek;
  zakładka Modify Permissions → `Notes.Read` → Consent

Te same dwa przypadki rozróżnia teraz komunikat w samej aplikacji: zamiast
suchego „Serwer odpowiedział błędem 401" mówi, co dokładnie zrobić.

`testy/onenote-strona.js` — **31 asercji**; sześć nowych pilnuje, żeby instrukcja
nie rozjechała się znowu z tym, co użytkownik widzi na ekranie.

## v1.82 — prywatność przeniesienia z OneNote, na piśmie i w testach

Pytanie było zasadne: strona dostaje ciąg uprawniający do odczytu **wszystkich**
notatek z OneNote. Warto wiedzieć, co się z nimi dzieje.

**Odpowiedź: nie opuszczają Twojego urządzenia.** Notatki wędrują z serwera
Microsoftu prosto do przeglądarki i lądują jako plik na dysku. Nie przechodzą
przez żaden pośredni serwer.

To nie jest obietnica w opisie, tylko reguła wpisana w nagłówek strony:
`connect-src https://graph.microsoft.com`. Przeglądarka **zablokuje** próbę
połączenia z jakimkolwiek innym adresem, nawet gdyby kod tego chciał.
W całym pliku jest dokładnie jedno miejsce, które cokolwiek pobiera.

### Co doszło
- **Wyjaśnienie na samej stronie** — rozwijana sekcja „Kto zobaczy moje notatki?",
  z podaniem reguły do sprawdzenia, a nie samym zapewnieniem
- **Pole z ciągiem czyszczone** zaraz po zakończeniu przenoszenia; ciąg nigdy nie
  trafiał do pamięci przeglądarki ani ciasteczek i wygasa sam po około godzinie
- **Uczciwe zastrzeżenia**: powstały plik leży na urządzeniu jak każdy inny,
  a strony należy używać pod adresem, który sam opublikowałeś — cudza kopia
  to cudzy kod

### Test
`testy/onenote-strona.js` — **25 asercji**, w tym siedem pilnujących samej
prywatności: że dozwolony jest **wyłącznie** adres Microsoftu, że w kodzie nie ma
żadnego obcego adresu, że pobieranie odbywa się w jednym jedynym miejscu,
że nie ma innych dróg wysyłki danych, i że ciąg nie jest nigdzie zapisywany.

Reszta sprawdza samo przenoszenie: odwzorowanie struktury, zachowane daty,
pogrubienia i podświetlenia, odrzucenie obcego kodu oraz to, że powtórzony import
nie zdubluje notatek.

## v1.81 — poprawki widoczne po imporcie z OneNote

Sprawdzenie, jak przeniesione notatki wyglądają w aplikacji naprawdę — a nie
jak sobie wyobrażałem — wyciągnęło dwie rzeczy.

**Sekcja z samymi zakładkami pokazywała „0".** Licznik przy nagłówku sekcji
liczył wyłącznie etykiety. Po przeniesieniu z OneNote sekcje składają się
z samych zakładek, więc każda wyświetlała zero, mając w środku kilkadziesiąt
notatek. Teraz podaje, ile ma zakładek i ile notatek razem: `2 zakł. · 3`.

**Przyciski na kartach przez chwilę nie miały nazwy dla czytnika ekranu.**
Nadawał je obserwator zmian w treści strony, ale dopiero po oddaniu sterowania.
Przy 150 notatkach naraz ta chwila robi się zauważalna. Nazwy nadawane są teraz
od razu po przerysowaniu listy; obserwator zostaje dla elementów dokładanych
później.

## v1.80 — przeniesienie notatek z OneNote

Nowa strona **`onenote.html`**, publikowana razem z aplikacją. Otwierasz ją
w przeglądarce obok aplikacji i przenosisz wszystkie notatki z OneNote
**naraz** — bez instalowania czegokolwiek, bez terminala, bez eksportowania
strony po stronie.

Trzy kroki: zaloguj się do OneNote w przeglądarce i skopiuj ciąg uprawniający
do odczytu → wklej go na stronie → naciśnij „Przenieś wszystko". Powstaje plik
kopii, który wczytujesz w aplikacji przez „Dołącz + układ".

**Odwzorowanie struktury** — porządek z OneNote przenosi się jeden do jednego,
zamiast wysypywać się jako sto pięćdziesiąt luźnych notatek:

| OneNote | JW Study |
|---|---|
| notes | sekcja |
| sekcja | zakładka w sekcji |
| strona | notatka w zakładce |

Przycisk **„Pokaż, co mam w OneNote"** wypisuje najpierw drzewo wszystkich
notesów z liczbą notatek — widać, co powstanie, zanim cokolwiek się pobierze.

**Co przenosi:** daty utworzenia i zmiany każdej strony, pogrubienia, kursywę,
podkreślenia, listy, tabele, obrazy (osadzone w notatce) oraz **podświetlenia** —
OneNote trzyma je jako styl fragmentu tekstu, więc są zamieniane na najbliższy
z siedmiu kolorów podświetlania JW Study.

**Czego nie przeniesie:** rysunków odręcznych, plików osadzonych w stronie,
tagów OneNote ani podstron jako podstron (trafią na ten sam poziom).

Strona ma własną politykę bezpieczeństwa treści i czyści pobrany kod, zanim
zapisze plik: skrypty, ramki, obiekty i odnośniki wykonujące kod odpadają
razem z zawartością. Aplikacja przepuszcza to potem przez swój filtr po raz
drugi. Sprawdzone: żaden ładunek nie przechodzi, formatowanie zostaje.

W repozytorium są też skrypty dla wiersza poleceń — `narzedzia/onenote/` —
w tym droga przez eksport do Worda, gdy wolisz nie logować się do niczego.

### Przy okazji: wybór pliku na Androidzie i Windowsie
Okno wyboru pliku ograniczało rozszerzenia do `.jwlibrary` i `.json`. Android
i część systemów Windows nie zna rozszerzenia `.jwlibrary` — przy takim
ograniczeniu **po prostu ukrywa plik**, a użytkownik widzi pusty wybór i nie wie
dlaczego. Ograniczenie zdjęte; zawartość i tak sprawdzamy po otwarciu (archiwum,
obecność `userData.db`, nagłówek bazy SQLite).

## v1.79 — zakładki sekcji: ikona i kolory

### Ten „niepełny kwadrat"
Ikonę zakładki rysowałem **krawędziami samego elementu**: ramka z pominiętą
dolną krawędzią miała sugerować kształt zakładki. W praktyce wyglądało to jak
niedokończony prostokąt — bo nim było.

Teraz to zwykły, zamknięty kształt zakładki narysowany w SVG, tej samej rodziny
co pozostałe ikony w aplikacji.

### Kolory zakładek
W menu ⋯ przy zakładce doszła paleta — ta sama, co przy etykietach. Kolor niesie
**ikona i lewa krawędź wiersza**, a tło zostaje jasne, żeby napis pozostał
czytelny przy każdym odcieniu. Dopiero wybrana zakładka wypełnia się kolorem
w całości.

Kolor wchodzi do kopii zapasowej i — jak wszystkie kolory w aplikacji — jest
sprawdzany wzorcem przy wczytywaniu cudzego pliku.

`testy/sekcje.js` urósł do **34 asercji**; nowe pilnują, żeby ikona nigdy nie
wróciła do rysowania krawędziami, a kolor dał się nadać, zobaczyć i zdjąć.

## v1.78 — Windows i Android

Przegląd pod kątem systemów innych niż Apple. Trzy rzeczy sprawdzone, jedna
naprawiona.

### Czcionki — naprawione
Lista 26 krojów opierała się na tym, co jest wbudowane w iOS i macOS: Iowan Old
Style, Optima, Avenir Next, Hoefler Text, American Typewriter. **Na Windowsie
i Androidzie większości z nich po prostu nie ma.** Wybór działał, ale system po
cichu podstawiał coś innego — użytkownik wybierał Optimę, dostawał Segoe UI
i nie wiedział, dlaczego notatka wygląda inaczej niż na drugim urządzeniu.

Aplikacja sprawdza teraz, czy krój faktycznie jest w systemie (porównaniem
szerokości tekstu z krojem zapasowym). Brakujące zostają na liście — wybór
zrobiony na innym urządzeniu trzeba uszanować — ale są oznaczone dopiskiem
**„(zastępcza)"**. Widać więc od razu, że tutaj zobaczysz coś innego.
Pomiar wykonuje się raz na krój i jest zapamiętywany.

### Co działa tak samo wszędzie
- **import z JW Library** — pole wyboru pliku nie ogranicza rozszerzeń, więc
  `.jwlibrary` da się wskazać także na Androidzie i Windowsie
- **praca offline, instalacja na ekranie początkowym** — na Androidzie
  (Chrome) i Windowsie (Chrome, Edge) pełne wsparcie, bez ograniczeń
  charakterystycznych dla iOS
- klawiatura ekranowa, przeciąganie palcem, kolumny, czytnik

### Co zależy od przeglądarki, nie od systemu
**Nadpisywanie jednego pliku kopii** wymaga uprawnienia do zapisu we wskazanym
pliku. Mają je Chrome, Edge, Brave i Arc **na komputerze** — czyli także na
Windowsie. Nie ma go Chrome na Androidzie ani Safari. Tam kopia pobiera się
jak dotąd, jako nowy plik. Aplikacja sama rozpoznaje, co potrafi przeglądarka,
i pokazuje przycisk tylko tam, gdzie ma to sens.

### Przy okazji
Środowisko testowe nie ma rysowania na płótnie i zgłaszało to jako błąd przy
każdym mierzonym kroju. Sprawdzenie odbywa się teraz raz, a harness pomija ten
konkretny komunikat — z podanym powodem, żeby nie zamiatać niczego innego.

## v1.77 — import z JW Library znów działa

### Co się stało
Wersja 1.71 zablokowała pobieranie bibliotek do odczytania pliku `.jwlibrary`,
dopóki nie ma ich w katalogu `lib/` albo nie wpisano sumy kontrolnej. Sum nie
mogłem policzyć — środowisko, w którym pracuję, nie ma dostępu do sieci, a
zmyślone hasze zablokowałyby import na głucho.

Skutek: na urządzeniach bez katalogu `lib/` import przestał działać w ogóle,
z komunikatem „Brak biblioteki JSZip". Zabezpieczenie zamieniło się w ścianę.

### Jak jest teraz
Zamiast blokady — **świadomy wybór, raz**:

> Plik .jwlibrary to archiwum z bazą w środku. Do jego otwarcia potrzebne są
> dwie biblioteki, których nie ma w aplikacji. Można je pobrać z cdnjs — to duży,
> powszechnie używany serwer, ale **obcy**. Pobrany kod działa z dostępem do
> Twoich notatek, dlatego pytam, zamiast robić to po cichu.

Zgoda jest zapamiętywana i można ją cofnąć w **Ustawieniach → Import z JW Library**.
Tam też widać, skąd aplikacja bierze biblioteki.

Pierwotny zamysł zostaje w mocy: obcy kod nie wykonuje się bez wiedzy
użytkownika. Zmieniło się tylko to, że pytanie zastąpiło ścianę.

**Bezpieczniejsza droga nadal jest zalecana**: trzy polecenia z `lib/README.md`
wgrywają biblioteki obok aplikacji. Wtedy import działa bez internetu i bez
zaufania komukolwiek, a pytanie w ogóle nie pada.

### Przy okazji — migotliwe testy
Trzy najstarsze zestawy czekały na wczytanie aplikacji **sztywne 2,6 sekundy**.
Plik urósł do 524 kB i ten czas przestał wystarczać: te same testy raz
przechodziły, raz nie, zależnie od obciążenia. Migotliwy test jest gorszy niż
jego brak, bo uczy ignorowania czerwonego wyniku. Wszystkie zestawy czekają
teraz na faktyczne wczytanie ostatniego modułu, nie na zegarek.

## v1.76 — sortowanie po utworzeniu i zakładki w sekcjach

### Sortowanie po dacie utworzenia — było, ale wyglądało na zepsute
Opcje „Ostatnio utworzone" i „Najdawniej utworzone" istniały w liście sortowania
od dawna i **działały poprawnie**. Problem był gdzie indziej: karta notatki
pokazywała zawsze datę ostatniej **zmiany**. Po włączeniu sortowania według
utworzenia widoczne daty wyglądały więc na przypadkowe — i słusznie, bo nie były
tymi, według których lista się układała.

Karta pokazuje teraz tę datę, według której aktualnie sortujesz, z dopiskiem
„utw.", a w podpowiedzi obie daty naraz.

### Zakładki wewnątrz sekcji
Sekcja grupowała dotąd wyłącznie etykiety. Doszedł poziom niżej: **zakładka** —
nazwane miejsce w sekcji, do którego wrzucasz notatki **albo** etykiety, jak
wolisz. Przykład: sekcja „Kongres 2026", a w niej „Wykłady",
„Punkty do przemyślenia", „Materiały".

- tworzysz przez ⋯ przy nazwie sekcji → **Nowa zakładka w tej sekcji**
- notatkę wrzucasz z jej menu → **Zakładka w sekcji…**
- etykietę przypisujesz z jej menu ⋯ albo przeciągając ją na zakładkę
- zakładka pokazuje notatki wrzucone wprost **oraz** wszystkie noszące
  którąkolwiek z jej etykiet — nie trzeba wybierać jednego sposobu na starcie
- kliknięcie zakładki filtruje listę, drugie kliknięcie zdejmuje filtr
- zmiana nazwy, kolejność (także przeciąganiem) i usunięcie przez ⋯ przy zakładce
- **usunięcie zakładki nie kasuje niczego** — notatki i etykiety wracają do sekcji

Zakładki sekcji wchodzą do kopii zapasowej, więc podział przenosi się na drugie
urządzenie. Przy dołączaniu kopii dokładane są tylko te, których jeszcze nie ma.

### Przy okazji
Trzy zestawy testów wskazywały ścieżkę **poza repozytorium** (`/tmp/t137/…`) —
pozostałość po środowisku, w którym powstawały. Po przeniesieniu do repozytorium
przestawały działać, choć wyglądały na obecne. Teraz biblioteka jsdom jest
szukana po kolei w kilku miejscach, a domyślną ścieżką pliku jest `./index.html`.
Wyszło to, bo `uruchom.sh` uruchamia komplet, a nie pojedyncze zestawy.

`testy/sekcje.js` — **27 asercji**: sortowanie po utworzeniu odróżnione od
sortowania po zmianie (daty celowo w odwrotnej kolejności, żeby błąd było widać),
data na karcie, tworzenie i kolejność zakładek, notatki i etykiety w zakładce,
filtrowanie, oraz to, że usunięcie zakładki niczego nie kasuje.

Do tego zabezpieczenie w `uruchom.sh`: gdy port jest zajęty przez inny serwer,
skrypt **staje i mówi o tym**, zamiast badać cudzy katalog. Wyszło to na jaw,
gdy zestawy nagle „przestały przechodzić" — a badały pliki z zupełnie innego
miejsca. Fałszywy alarm w narzędziu jest gorszy niż jego brak, bo każe szukać
usterki tam, gdzie jej nie ma.

Komplet: **392 asercje w czternastu zestawach**.

## v1.75 — dostępność i testy scenariuszowe

**Moduły ES — świadomie odłożone.** Aplikacja jedzie jako jeden plik, a zysk
z modułów ES jest głównie narzędziowy. Migracja 29 plików dzieliłaby dziś jedną
przestrzeń nazw na ponad 400 jawnych powiązań i unieważniła wszystkie asercje
naraz — bez przeglądarki do weryfikacji to zbyt duże ryzyko wobec zysku.
`esbuild` jest już sprawdzony i gotowy, gdyby wrócić do tematu.

**Prawdziwe E2E nie było możliwe i nie udaję, że jest.** Playwright i Puppeteer
potrzebują binariów przeglądarki, których środowisko nie wpuszcza. Zamiast
nazwać E2E czegoś, co nim nie jest, powstały **testy scenariuszowe**: całe
ścieżki użytkownika w jsdom, od kliknięcia po zapis i ponowne odczytanie.
Łapią usterki na styku modułów — tam, gdzie każdy krok osobno działa,
a razem już nie.

### Dostępność — co było nie tak
Badanie silnikiem axe-core (tym samym, którego używają narzędzia przeglądarkowe)
w sześciu stanach aplikacji pokazało:

- **45 przycisków bez nazwy dla czytnika ekranu.** Miały podpowiedź w atrybucie
  `title`, ale czytniki traktują ją niepewnie — część pomija zupełnie.
- **Wyszukiwarka i wybór sortowania** opierały się wyłącznie na `title`.
- **Dziewięć z dziesięciu okien** nie miało roli „dialog". Dla czytnika ekranu
  okno bez tej roli to zwykły kawałek strony: nie zapowiada się, nie odcina tła,
  a klawiszem Tab dawało się wyjść poza nie i klikać w niewidoczne przyciski.
- **Rozwijane menu** nie miały ról pozycji.
- **Kompozycja „Piasek"** dawała pasek górny o kontraście poniżej progu WCAG.
- **Brak reguły `prefers-reduced-motion`** — system pozwala poprosić o mniej
  animacji, bywa to ustawienie zdrowotne, nie estetyczne.

### Co zrobiono
- nazwy dla czytnika nadawane automatycznie z podpowiedzi, także przyciskom
  dokładanym później (menu, paski narzędzi, karty)
- wszystkie okna z rolą „dialog", powiązane z własnym nagłówkiem, ukrywane
  dla czytnika po zamknięciu
- **ognisko** przenoszone do okna przy otwarciu i oddawane tam, skąd okno
  otwarto; klawisz Tab nie wyprowadza poza otwarte okno
- role pozycji, podpisów i separatorów w rozwijanych menu
- kolor paska górnego przyciemniany **stopniowo, aż napis przekroczy próg
  czytelności** — zamiast jednej zgadywanej wartości
- pełne poszanowanie ustawienia „ogranicz ruch"

### Testy
- `testy/dostepnosc.js` — **33 asercje**: axe-core w sześciu stanach, nazwy dla
  czytnika, role i ognisko w oknach, obsługa z klawiatury, oraz kontrast liczony
  dla **każdego** koloru z palety aplikacji. Reguły wyłączone mają podany powód —
  wyłączanie bez powodu to oszukiwanie siebie.
- `testy/scenariusze.js` — **30 asercji** w ośmiu ścieżkach: nowa notatka od zera,
  formatowanie i zapis, etykieta i filtr, wyszukiwanie (też bez polskich znaków),
  kopia i powrót, kosz, czytnik, ustawienia. Każda ścieżka sprawdza również,
  co **naprawdę trafiło do bazy**, a nie tylko co widać na ekranie.

Komplet: **365 asercji w trzynastu zestawach**.

## v1.74 — porządek w wersjonowaniu, dokumentacji i wydawaniu

**Numer wersji miał dwa miejsca i potrafił się rozjechać.** Żył w `index.html`
(napis obok nazwy) oraz w `sw.js` (nazwa pamięci podręcznej). To drugie decyduje,
czy przeglądarka pobierze pliki od nowa — rozjazd oznaczał, że użytkownik wgrywa
nową wersję, a widzi starą. Zdarzyło się to naprawdę.

Teraz numer jest w jednym pliku `WERSJA`, a `narzedzia/wersja.js` rozprowadza go
i sprawdza zgodność. Analiza statyczna pilnuje tego przy każdym uruchomieniu.

**Narzędzia mieszkały poza repozytorium.** Skrypt budujący wersję jednoplikową
istniał tylko w katalogu tymczasowym i przepadał razem ze środowiskiem — dokładnie
jak wcześniej testy. Jest teraz w `narzedzia/buduj.js`.

**Wydanie było dziewięcioma krokami z pamięci.** `narzedzia/wydaj.sh` robi je po
kolei i zatrzymuje się przy pierwszym niepowodzeniu, więc nie powstanie paczka
z wersją, która nie przeszła testów. Wymaga też wpisu w tym dzienniku — bez opisu
zmiany wydanie się nie odbędzie.

**Dwa pliki `index.html` o tym samym numerze.** Pomyłka między wersją roboczą
(24 kB, szuka katalogów `js/` i `css/`) a wersją do publikacji (500 kB, wszystko
w środku) kosztowała pół dnia szukania. Skrypt budujący zostawia teraz plik
ostrzegawczy w katalogu roboczym i potwierdzający w katalogu do publikacji,
oba z rzeczywistymi rozmiarami.

**Dokumentacja.** Dwanaście plików `RAPORT-*`, `ZMIANY-*` i `POPRAWKA-*` leżało
w katalogu głównym. Przeniesione do `docs/archiwum/`, a bieżący opis zmian
zebrany tutaj. `docs/WYDANIE.md` opisuje proces wydawniczy.

## v1.73 — kompozycje obejmują cały interfejs
Pasek górny zostawał butelkowo-zielony niezależnie od wybranej kompozycji, bo brał
kolor ze zmiennej `--accent`, której kompozycja nie ruszała. Teraz idzie za nią —
razem z przyciskiem „Nowa notatka", podświetleniami i zakładkami na telefonie.
Kolumna Publikacje nie była kolorowana w ogóle (doszła później niż mechanizm
kompozycji). Kolory kolumn zniknęły z okna ustawień — były tam i pod ikoną palety.

## v1.72 — testy wróciły do repozytorium
Zestawy testów żyły w katalogu tymczasowym i przepadały między sesjami; README
opisywało kontrolę jakości, której w repozytorium nie było. 243 asercje
w dziewięciu zestawach plus analiza statyczna, jedno polecenie `./testy/uruchom.sh`.

## v1.71 — limity importu i koniec z niesprawdzonym kodem z sieci
Każdy wskazany plik był wczytywany w całości bez pytania o rozmiar; archiwum
mogło rozpakować się do rozmiaru tysiące razy większego. Biblioteki JSZip i sql.js
pobierały się z cdnjs bez żadnego sprawdzenia — podmieniony plik wykonałby się
z dostępem do wszystkich notatek. Teraz szukane najpierw w `lib/`, a z sieci
wyłącznie z sumą kontrolną. Dołożona polityka bezpieczeństwa treści.

## v1.70 — „Zastąp wszystko" nie może zostawić pustki
Czyszczenie bazy i zapis nowych danych były osobnymi transakcjami. Gdy drugi krok
padł, zostawała pusta baza: stare notatki skasowane, nowych nie ma. Teraz jedna
transakcja, ekran podmieniany dopiero po potwierdzonym zapisie, zapis sprawdzany
odczytem.

## v1.69 — luka przy wczytywaniu kopii
Pole `h` notatki to gotowy HTML wstawiany przez `innerHTML`, ale droga wczytywania
kopii JSON pomijała filtr treści. Podłożony plik wykonywał obcy kod. Druga dziura:
kolor etykiety trafiał wprost do atrybutu stylu.

## v1.68 — okno powitalne znikało po sekundzie
Nie znikało — przeładowywała się cała strona. Przeładowanie po podmianie wersji
padało też przy pierwszym uruchomieniu, gdy obsługa offline dopiero przejmuje
stronę i niczego nie zastępuje.

## v1.67 — tytuł nie walczy z paskiem narzędzi
W pełnym ekranie do górnej krawędzi przyklejały się dwie rzeczy naraz.
W trybie edycji przykleja się teraz wyłącznie pasek narzędzi.

## v1.66 — kopia nadpisuje jeden plik
Codzienna kopia zostawiała na dysku kolejny plik. Przeglądarka nie może nadpisać
pobranego pliku, ale może dostać wskazanie konkretnego i pisać do niego dalej.

## v1.65 — publikacja na GitHub Pages
Cztery znaki `{{` w komentarzach kodu. Jekyll traktuje je jako polecenie
i przerywał budowanie strony po piętnastu minutach.

## v1.64 — GitHub pokazywał starą wersję
Trzy niezależne przyczyny, każda wystarczyłaby sama: plik obsługi offline brany
z pamięci przeglądarki, „świeże" pobranie w tle dostające stary plik, oraz strona
brana najpierw z zapisanej kopii.

## v1.63 – v1.27
Wcześniejsze wydania opisane w `docs/archiwum/`.
## 5.0 — 2026-12-05 (Zachowanie pustych wierszy w nowych notatkach — v730)

- Naprawiono zapis nowych notatek: odstęp utworzony pustą linią nie znika po kliknięciu „Utwórz” ani po ponownym renderowaniu listy.
- Normalizacja kart zachowuje dwa puste bloki lub dwa kolejne znaczniki `<br>` (jeden czytelny odstęp), usuwając dopiero nadmiarowe powtórzenia.
- Podniesiono wersję pamięci podręcznej Service Workera do v730.
## 5.0 — 2026-12-05 (Paski narzędzi na iOS — v731)

- Odsunięto aplikacyjny pasek formatowania od systemowego menu zaznaczenia tekstu na iOS/iPadOS.
- Zachowano bezpieczny odstęp dolnego paska od obszaru Home dzięki `safe-area-inset-bottom`.
- Podniesiono wersję pamięci podręcznej Service Workera do v731.
## 5.0 — 2026-12-05 (Skróty ksiąg biblijnych — v732)

- Dodano rozpoznawanie skrótów ksiąg używanych w publikacjach JW, m.in. `Rdz`, `Wj`, `Ps`, `1Ko`, `PnP`, `Jn` i `Obj`.
- Skróty działają w parserze odsyłaczy, automatycznym linkowaniu tekstu oraz wyszukiwaniu siglów.
- Odsyłacze skrótowe prowadzą do właściwych rozdziałów i wersetów w JW Library tak samo jak pełne nazwy ksiąg.
- Podniesiono wersję pamięci podręcznej Service Workera do v732.
## 5.0 — 2026-12-05 (Skróty z kropką — v733)

- Dodano obsługę zapisu `Rodz. 43:32` oraz `Rdz. 43:32`.
- Automatyczne linkowanie istniejących notatek rozpoznaje skróty z końcową kropką i kieruje je do JW Library.
- Podniesiono wersję pamięci podręcznej Service Workera do v733.
## 5.0 — 2026-12-05 (Rozpoznawanie skrótów z wielką literą — v734)

- Naprawiono automatyczne linkowanie skrótów zapisanych wielką literą, np. `Mat.`, `Kapł.`, `Malach.` i `Rodz.`.
- Dodano wariant `Powt. Pr.` oraz obsługę kropek między członami skrótu.
- Podniesiono wersję pamięci podręcznej Service Workera do v734.
## 5.0 — 2026-12-05 (Kapł. i skróty z polskimi znakami — v735)

- Dodano bezpośrednie rozpoznawanie zapisu `Kapł. 19:33` z polskim znakiem `ł`.
- Automatyczne linkowanie skrótów pozostaje niewrażliwe na wielkość liter.
- Podniesiono wersję pamięci podręcznej Service Workera do v735.
## 5.0 — 2026-12-05 (Kilka odsyłaczy w jednym zapisie — v736)

- Naprawiono linkowanie zapisów takich jak `Rodz. 43:32; 46:34` — każdy fragment prowadzi teraz osobno do właściwego miejsca w JW Library.
- Zachowano obsługę list wersetów, np. `Kapł. 19:33, 34` oraz zakresów `Malach. 3:5-6`.
- Podniesiono wersję pamięci podręcznej Service Workera do v736.
## 5.0 — 2026-12-05 (Powrót do miejsca edycji — v737)

- Zapamiętywana jest pozycja kursora w edytowanej notatce przed przejściem aplikacji w tło.
- Po powrocie przywracany jest kursor oraz przewinięcie długiej notatki, bez skakania na początek.
- Podniesiono wersję pamięci podręcznej Service Workera do v737.
## 5.0 — 2026-12-05 (Minimalizacja bez utraty miejsca edycji — v738)

- Własna minimalizacja czytnika zachowuje także offset kursora i przywraca go po ponownym otwarciu notatki.
- Poprzednia poprawka dla powrotu aplikacji z tła pozostaje aktywna również przy zwykłym przełączeniu do innej aplikacji.
- Podniesiono wersję pamięci podręcznej Service Workera do v738.
## 5.0 — 2026-12-06 (Trwałe typy wyróżnionych bloków — v739)

- Naprawiono zapis bloków `Cel` i `Klejnot duchowy`, które po ponownym renderowaniu były błędnie zmieniane na `Ważne`.
- Sanitizacja treści zachowuje teraz wszystkie typy bloków: Cel, Klejnot duchowy, Ważne, Wniosek, Pytanie i Przykład.
- Podniesiono wersję pamięci podręcznej Service Workera do v739.
## 5.0 — 2026-12-06 (Bezpieczne okno wydruku — v740)

- Odcięto referencję `window.opener` w pomocniczym oknie wydruku.
- Zmiana nie wpływa na drukowanie ani eksport do PDF.
- Podniesiono wersję pamięci podręcznej Service Workera do v740.

## 5.0 — 2026-12-06 (Semantyka przycisków — v741)

- Dodano `type="button"` do wszystkich 196 przycisków, które nie miały jawnie określonego typu.
- Zapobiega to przypadkowemu wysłaniu formularza po przyszłej rozbudowie interfejsu.
- Podniesiono wersję pamięci podręcznej Service Workera do v741.
## 5.0 — 2026-12-06 (Diagnostyka anonimowych błędów Safari — v742)

- Anonimowe `Script error.` bez pliku, linii i stosu nie są już przypisywane do `index.html`.
- Takie zdarzenia są zapisywane jako ślad zewnętrznego skryptu, co eliminuje fałszywe błędy JavaScript w raporcie.
- Podniesiono wersję pamięci podręcznej Service Workera do v742.
## 5.0 — 2026-12-07 (Spokojniejsza synchronizacja Google Drive — v743)

- Ten sam konflikt z tą samą wersją pliku jest zapamiętywany i nie wywołuje ponownie pytania w tle.
- Status synchronizacji pokazuje teraz „Czeka decyzja o rozbieżnościach”, a przycisk prowadzi do jednorazowego rozstrzygnięcia.
- Odpytywanie w tle zostało wydłużone z 45 do 90 sekund, bez zmiany synchronizacji po zapisaniu notatki.
- Po udanym rozstrzygnięciu zapamiętany konflikt jest czyszczony.
## 5.0 — 2026-12-08 (Mobilny edytor bez nachodzenia klawiatury — v744)

- Okno nowej notatki na telefonie i tablecie korzysta z widocznego obszaru nad klawiaturą.
- Panel metadanych chowa się podczas pisania, aby treść nie była ściskana ani zasłaniana.
- Tytuł jest automatycznie przewijany do widocznego miejsca po wejściu w pole.
- Multimedia i dyktafon są dostępne pod jednym przyciskiem na wąskim ekranie.
- Boczny panel narzędzi czytnika otwiera się z jednego przycisku w górnej belce.
- Ograniczono szerokość obrazów, tabel i bloków tekstu, aby treść nie wychodziła poza ekran.
## 5.0 — 2026-12-08 (Usunięcie poziomego rozpychania na telefonie — v745)

- Wymuszono szerokość czytnika i treści równą szerokości ekranu.
- Długie słowa, linki, obrazy, tabele i bloki tekstu nie mogą już wypychać prawej krawędzi.
- Pasek edycji na telefonie jest pojedynczym, przewijanym rzędem o stałej szerokości.
- Zmiana nie zmniejsza treści notatki — usuwa tylko obcinanie po prawej stronie.
## 5.0 — 2026-12-08 (Jeden przycisk multimediów — v746)

- Usunięto zdublowany bezpośredni przycisk dyktafonu z paska edycji.
- Dyktafon, audio i wideo są teraz dostępne z jednego przycisku „Multimedia”.
## 5.0 — 2026-12-08 (Multimedia pod jednym przyciskiem — v747)

- Audio, wideo i dyktafon nie są już osobnymi przyciskami na pasku edycji.
- Jeden przycisk „Multimedia” otwiera małe menu z trzema opcjami.
- Poprawiono szerokość menu, aby nie rozciągało się na całą szerokość ekranu.

## 5.0 — 2026-12-09 (Akapit: wcięcie, margines i wyrównanie — v758)
- Przycisk „Akapit” na górnej belce otwiera jedno menu z interlinią, odstępem/marginesem akapitu, wcięciem i wyrównaniem.
- Podbito kompilację, aby PWA odświeżyła interfejs także po wcześniejszym cache.

## 5.0 — 2026-12-09 (Stały przycisk Akapit — v759)
- Przycisk nie zmienia już nazwy na „Treść”; bieżący styl jest pokazywany w podpowiedzi.
- Menu „Akapit” nadal zawiera interlinię, odstęp/margines, wcięcie i wyrównanie.

## 5.0 — 2026-12-09 (Szybkie filtry wyszukiwarki — v760)
- Dodano widoczne skróty: Wszystkie, Biblia, Własne, Ulubione, Przypięte i Załączniki.
- Skróty wykorzystują istniejące filtry i nie tworzą osobnego mechanizmu wyszukiwania.
- Naprawiono czyszczenie filtrów, aby przywracało także pole „Wszędzie”.

## 5.0 — 2026-12-10 (Multimedia bez duplikatów — v761)
- Usunięto nutkę i przycisk filmu z głównego paska edycji.
- Audio, dyktafon, film, zdjęcie i dokument są dostępne wyłącznie z przycisku „Multimedia”.
- Zachowano istniejące funkcje wyboru plików i zapisu załączników.

## 5.0 — 2026-12-10 (Powrót do miejsca edycji — v762)
- Po minimalizacji notatki przywracane jest zapisane miejsce przewijania po wszystkich przeliczeniach widoku i klawiatury iPadOS.
- Ustawianie kursora po powrocie nie przewija już całego czytnika do dołu.

## 5.0 — 2026-12-10 (Stabilne pole wyszukiwania — v763)
- Pole wyszukiwania nie uruchamia już mechanizmu przewijania kursora dla edytora notatki.
- Dodano ochronę przed przewijaniem całej strony podczas kasowania tekstu na iPadzie/iPhonie.
## 5.0 — 2026-12-10 (Ikony i responsywna belka edytora — v765)

- przyciski Multimedia, Nawigacja i Akapit mają teraz same ikony z podpowiedziami;
- belka dopasowuje się do szerokości karty notatki i może zawinąć się maksymalnie do dwóch linii;
- przycisk „Więcej funkcji” został zmniejszony do ikony.

