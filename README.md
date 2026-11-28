# design3d.pl

Repozytorium zawiera dwie niezależne części serwowane przez jeden serwer Express:

| Część | Trasa | Kod |
|---|---|---|
| **Stair Studio** — publiczny parametryczny konfigurator 3D schodów stalowych (strona główna) | `/` → `/konfigurator/` | `configurator/` (osobna aplikacja React + Vite) |
| **Lead Discovery** — panel administracyjny do researchu firm | `/admin/` | `src/`, `public/admin/` |

```bash
npm install
```

```bash
npm run build      # buduje konfigurator (configurator/dist)
```

```bash
npm start          # http://localhost:3000/  (PORT z env)
```

## Stair Studio — konfigurator 3D schodów

- **Marka:** logo **design3d** (izometryczna kostka z drewnianym wierzchem) i linia **design3d | schody** (izometryczne schody w tym samym stylu). Pliki w `configurator/public/brand/` (serwowane pod `/konfigurator/brand/`): `design3d-logo.svg`, `design3d-schody-logo.svg`, wersje `-inverse` na ciemne tło, same znaki `design3d-mark.svg` / `schody-mark.svg`, `design3d-schody-wordmark.svg`, ikony PNG (512 px, `apple-touch-icon.png`, `favicon-32.png`) i podgląd `brand-sheet.png`. Napisy są zamienione na krzywe (font Inter, SIL OFL), więc pliki wyglądają tak samo bez instalowania fontów. Generator: `scripts/build_brand.py` (wymaga `fonttools`). Kolory: ink `#141311`, dąb `#8a5a2b`, jasny dąb `#c89f6d`, szary `#77726a`.

- **Panel konfiguratora:** najpierw „Wygląd schodów” — same kliknięcia o dużym efekcie: 1. typ schodów, 2. konstrukcja, 3. styl stopni, 4. kolor stopni, 5. balustrada (szkło → rodzaj szkła i pochwyt; pozostałe → kolor i pochwyt), 6. kolor stali i wykończeń, 7. oświetlenie. Potem „Parametry”: 8. wymiary klatki schodowej (z położeniem i otworem), 9. wymiary schodów i stopni, 10. wymiary balustrady, 11. podsumowanie. Na telefonie wybory graficzne to jeden wiersz przewijany w poziomie, a otwarta sekcja przewija się tuż pod przyklejoną scenę. Menu „Kolekcje” i „Plik” (pobieranie plików) są na razie ukryte.
- **Zmiana układu bez błędów** (`src/engine/shapeFit.ts`): po kliknięciu układu / zakrętu parametry dopasowują się od razu (liczba stopni, krok, szerokość, kierunek, balustrada po otwartej stronie). Dopóki pokój ma wymiary startowe, w razie potrzeby podmieniany jest na pokój startowy danego układu (np. kręcone 300 × 300 cm); pokój zmieniony przez użytkownika nie jest zmieniany. Proste przy kondygnacji 350 cm mają zawsze jedno ostrzeżenie (19 stopni w biegu, norma 18).
- **Układ ekranu:** analiza (status, „Dopasuj automatycznie”) jest w grupie „Parametry” — po wyborach z „Wyglądu” schody są domyślnie poprawne. Kontener komentarzy pokazuje się tylko, gdy są komentarze. Na telefonie przewinięcie w dół płynnie chowa górny pasek (scena 3D przesuwa się na górę), w prawym górnym rogu sceny wjeżdża sam symbol design3d (stuknięcie przywraca pasek), a na dole pojawia się pasek „Zapisz projekt i znajdź wykonawców” (na desktopie przyklejony u dołu panelu). Uchwyt pod sceną pozwala przeciągnięciem zmniejszyć lub powiększyć podgląd 3D (dwuklik — domyślna wysokość). Kolejność: … 5. kolor stali, 6. balustrada.
- **LED przy szkle:** przy szklanej balustradzie oprawy punktowe i profil wzdłuż biegu są dostępne tylko, gdy każdy bieg ma obok ścianę (inaczej byłyby za szkłem) — wtedy zostaje taśma pod noskami.
- **Telefon / iOS:** wszystkie pola tekstowe, listy i pola wielowierszowe mają na ekranach dotykowych czcionkę ≥ 16 px (reguła w `configurator/src/index.css` i `public/admin/styles.css`), więc Safari nie przybliża strony przy wpisywaniu. „Imię i nazwisko” to wszędzie jedno pole — serwer rozdziela je na imię i nazwisko.
- **Fokus na telefonie:** pole z fokusem przewija się w widoczny obszar po wysunięciu klawiatury (w panelu — tuż pod przyklejoną scenę, w oknach — na środek); w „Zapisz i udostępnij” kursor trafia kolejno w imię i nazwisko, kod SMS, kod pocztowy.
- **Biały beton, szkło i LED:** płyta żelbetowa ma wykończenie surowe albo białe (`structure.concreteFinish`), a dolna listwa szkła kolor stali albo biały (`railing.glassBase`). Przycisk „Gotowy styl: biały beton, szkło i LED” nad sekcjami wyglądu ustawia całość jednym kliknięciem (kolekcja `whiteConcreteGlass`), bez zmiany wymiarów. Przy taśmie pod noskami podstopnice mają ciepłą poświatę także w dzień.
- **Balustrada w mb i m²:** sekcja „Balustrada” pokazuje od razu długość i powierzchnię (długość po osi × wysokość) oraz pochwyt przyścienny; te same pozycje są w zestawieniu ilościowym (`railingTotals`).
- **Wizualizacja AI (ChatGPT):** ostatnia sekcja panelu przygotowuje 3 obrazy PNG bez wymiarów (perspektywa, poziom oczu, z boku) do pobrania lub udostępnienia oraz prompt generowany z bieżącej konfiguracji (`src/engine/aiPrompt.ts`).
- **Balustrady i odstęp od ścian:** domyślnie balustrada jest po stronie zewnętrznej i wewnętrznej. Gdy stopnie są bliżej istniejącej ściany niż 11 cm (`LIMITS.wallFlush`), balustrada od tej strony i 5 cm miejsca na nią są pomijane — „odstęp 0” dosuwa stopnie do samej ściany. Pod suwakiem odstępu panel pokazuje faktyczną odległość stopni od ścian, gdy jest większa niż ustawiona (np. schody węższe niż pomieszczenie i wyśrodkowane). Linki `#c=` mają znacznik wersji (`v: 2`), więc starsze linki zachowują brak balustrady wewnętrznej.
- **Jakość wizualizacji 3D** (`src/three/Effects.tsx`, `Lighting.tsx`, `materials.ts`, `textures.ts`):
  - postprodukcja przez `postprocessing` + `n8ao`: cieniowanie kontaktowe (ambient occlusion), neutralne mapowanie tonów (Khronos PBR Neutral — drewno zachowuje kolor) i nocą poświata LED;
  - AO wyłącza się samo, gdy render spada poniżej ~30 kl./s; w rzutach z góry i z boku jest wyłączone. Bez GPU (render programowy) albo po błędzie scena wraca do zwykłego renderu. `?fx=0` wyłącza efekty, `?fx=1` wymusza je (testy);
  - światło: mocniejszy kontrast słońce / otoczenie, kontra wydobywająca ciemną stal, mapa cieni 4096 px na komputerze; grunt poza pokojem jest „łapaczem cieni” (bez linii horyzontu);
  - materiały: nowa posadzka z desek (słoje i fugi z mapą wypukłości), czerń stali z minimalnym albedo, żeby konstrukcja miała widoczną bryłę.
- **Logowanie numerem telefonu i kodem SMS** (`POST /api/studio/login/start`, `/login/verify`, `/logout`):
  - **Wykonawca:** wchodzi do panelu przez `/konfigurator/firma` (ekran logowania przy braku sesji) albo z bramki udostępnionego linku („Masz już konto?”). Wylogowanie jest w Profilu firmy.
  - **Klient:** pozycja „Moje projekty — zaloguj się numerem” w menu „Zapisz ▾” albo link `/konfigurator/?login=1` („Moje projekty” na landingu). Po zalogowaniu projekty przypisane do numeru są dostępne na tym urządzeniu.
  - **Kody:** kod logowania nie działa w kroku „przypisz numer” i odwrotnie (`studio_otp.purpose`).
  - **Prefiks kraju:** wszystkie pola telefonu mają listę prefiksów (domyślnie +48; `PhoneField.tsx`, select na landingu). Serwer przyjmuje numery zagraniczne w formacie E.164.
- **CRM — wyceny:**
  - przełącznik Lista / Pipeline i filtry etapów są dyskretne (ikony, zakładki tekstowe), a „Projekt 3D” to wyraźny ciemny przycisk;
  - każda karta ma pasek etapów jak w umowach (Nowa → Przygotowanie → Wysłana → Wygrana);
  - do wysłania wyceny karta pokazuje licznik czasu od zgłoszenia z sekundami: zielony do 1 h, bursztynowy do 24 h, potem czerwony. Ten sam licznik stoi przed „Wyceń w 24 h” w projekcie;
  - „Nowa wycena” pojawia się dopiero po otwarciu pierwszego projektu.
- **design3d ogrodzenia (wkrótce)** — `/ogrodzenia` (`configurator/ogrodzenia.html`, `src/landing/fences.ts`). To osobna strona zapowiedzi z minibrandem: znak ze sztachetami, akcent szałwiowy `#4f7a5a`, logo `design3d | ogrodzenia` generowane w `scripts/build_brand.py`. Zawiera działający planer: rodzaj (panelowe, sztachetowe, deska pozioma, gabionowe, siatka), wymiary działki, boki do ogrodzenia, wysokość, brama, furtki i podmurówka. Planer daje zestawienie (długość, przęsła lub rolki siatki, słupki, słupki bramowe, podmurówka) i rzut działki; logika jest w `src/landing/fencePlan.ts` (testy vitest). CTA analogiczne do schodów: „Zapisz plan i dostań wyceny na starcie” (lista oczekujących z planem) oraz „Dołącz do listy wykonawców”. API: `POST /api/studio/waitlist`, tabela `studio_waitlist`; liczniki w panelu admina. Strona główna zostaje przy schodach — przejście do ogrodzeń jest dyskretne: mały link przy logo (desktop) i w stopce.
- **Logo na scenie (telefon):** po schowaniu górnego paska stuknięcie symbolu design3d otwiera okno z logo i krótkim opisem, jak działa design3d (3 kroki).
- **Wykonawca w projekcie z panelu:** wyraźny przycisk „← Panel” na lewo od logo i czerwony pasek „Wyceń i wyślij” (zawsze widoczny u dołu) z podpowiedzią: kontakt w ciągu godziny daje ponad 60× większą szansę na rozmowę z klientem niż po 24 h (J. Oldroyd, K. McElheran, D. Elkington, „The Short Life of Online Sales Leads”, Harvard Business Review, 2011). Wysłanie zapisuje kwotę i status „Wysłana” w CRM oraz wiadomość z wyceną w projekcie (widoczna dla inwestora).
- **Panel wykonawcy (CRM)** — `/konfigurator/firma` oraz widok po wejściu firmy z linku: zakładki Wyceny (projekty do wyceny z pulsującym tagiem „Nowe”, nazwa „Schody U — 31-500”, imię i nazwisko inwestora, kontakt, status, kwota, notatka, „Otwórz projekt 3D i wymiary”, „Utwórz nową wycenę”), Kontakty (inwestorzy z wycen), Umowy (wygrane wyceny do przygotowania umowy; wzory — opcja Pro), Kalendarz (wkrótce, Pro), E-mail (zaślepka: połączenie skrzynki — wkrótce), Profil firmy (nazwa, telefon, zasięg, zgoda na zapytania; logo firmy — opcja Pro). Na telefonie zakładki są w dolnym menu jak w aplikacji mobilnej. Wyceny są domyślnie zwinięte, a na każdej karcie jest przycisk „Projekt 3D”. Od razu widać filtr etapów z licznikami i przełącznik Lista / Pipeline (kolumny etapów z sumą kwot; kartę można przeciągnąć albo wybrać etap z listy). Wybór widoku jest zapamiętywany. Kontakt pokazuje przypisane szanse sprzedaży i historię: otrzymanie projektu, otwarcie, etap, kwotę, wiadomości i otwarcie projektu przez inwestora. Zakładka Aktywność (czerwona plakietka z liczbą nieprzeczytanych) zbiera powiadomienia: nowy projekt, wiadomość od inwestora, „Inwestor otworzył projekt”. „Zaakceptował umowę” i „wpłacił zaliczkę” pojawią się wraz z umowami i płatnościami online. W widoku projektu firma nie ma „Zapisz kopię”. W zakładkach Umowy, Kalendarz, E-mail i Aktywność jest link „Zobacz demo (dane przykładowe)”. Włącza tryb demo (tylko front, zapamiętywany w przeglądarce): umowy z etapami wysłana → zaakceptowana → zaliczka → montaż, terminy pomiarów, montaży i dostaw, skrzynkę e-mail z wątkami przypiętymi do projektów oraz powiadomienia „zaakceptował umowę” i „wpłacił zaliczkę”. Wykonawcy wybrani przez inwestora w „Znajdź wykonawców” od razu widzą projekt w wycenach. API: `/api/studio/contractor/*`.
- **„Zapisz i udostępnij”** (jeden przycisk; „Zapisz zmiany” i wersje w menu ▾): okno z trzema widocznymi krokami — 1) imię i nazwisko (jedno pole), numer telefonu + zgoda (pojawia się po wpisaniu numeru), kod SMS (6 cyfr, 10 min, 5 prób, limity wysyłek), 2) link do projektu (kopiuj / e-mail / SMS), 3) kod pocztowy miejsca montażu → tabela wykonawców w okolicy. Potwierdzony numer jest zapamiętywany w przeglądarce, a na innym urządzeniu ten sam numer daje dostęp do projektów. **Bramka SMS:** ustaw `SMSAPI_TOKEN` (SMSAPI.pl; opcjonalnie `SMSAPI_FROM` — nazwa nadawcy). Bez tokenu działa tryb testowy: SMS nie jest wysyłany, a kod pokazuje się na ekranie (oznaczony jako tryb testowy).
- **Strona główna `/` (landing):** statyczna strona z buildu Vite (`configurator/landing.html` → `dist/landing.html`, ~15 kB gzip, bez Reacta). H1 „Skonfiguruj bezpłatnie swoje schody w 3D i znajdź lokalnie najlepszego wykonawcę:”, wybór układu (proste, L, U, zabiegowe, kręcone → `/konfigurator/?shape=…&from=landing`), dwa kroki (projekt → wykonawca po kodzie pocztowym), możliwości, formularz dla wykonawców (`POST /api/studio/contractors`), FAQ. Zdjęcie hero `configurator/public/landing-hero.jpg` to zrzut z konfiguratora. Bez zbudowanego landingu `/` przekierowuje do konfiguratora.
- **Krok 2 „Znajdź wykonawców”** w konfiguratorze: inwestor wpisuje kod pocztowy i dostaje tabelę firm w promieniu 50 km (do wyboru 25/50/100), najbliższe na górze — nazwa firmy, miejscowość, odległość, zasięg działania („dojeżdża do Ciebie”). Zaznacza wybranych i zostawia kontakt → `POST /api/studio/projects/:id/quote-request` z `contractorIds` (projekt jest zapisywany i udostępniany). Publiczne `GET /api/studio/contractors/nearby?postal=&radius=` nie zwraca danych kontaktowych; w tabeli są tylko firmy ze zgodą na pokazywanie w wyszukiwarce (`listed`). Przekazanie zapytania wykonawcom odbywa się z panelu admina (wybrani + pozostali w promieniu, z kontaktem).
- **Kody pocztowe → współrzędne:** `src/studio/geo/pl-postal.tsv.gz` (~20 tys. kodów) zbudowany skryptem `scripts/build_pl_postal.py` z eksportu GeoNames (repozytorium zauberware/postal-codes-json-xml-csv, plik `data/PL.zip`); odstające błędne wpisy źródła są pomijane. Kod spoza danych → najbliższy kod z tej samej grupy XX-X, potem środek obszaru XX. Dane: © GeoNames, licencja CC BY 4.0 (atrybucja w oknie wyszukiwania).
- **Analityka (`/admin/studio.html`, API `/api/admin/studio/stats`, za tym samym logowaniem co panel):** utworzone projekty, dołączeni wykonawcy, wejścia na landing i do konfiguratora, otwarcia linków, lejek link → rejestracja, źródła projektów i wykonawców (landing / link udostępnienia: skopiowany, e-mail, SMS / wyszukiwarka / utm), wybory na landingu, układy i konstrukcje, zgłoszenia „Znajdź wykonawcę” ze statusem, ostatni wykonawcy i projekty. Zdarzenia anonimowe (`studio_events`: bez IP i ciasteczek śledzących), źródło = pierwsze wejście przeglądarki (localStorage). Linki z e-maila/SMS-a mają `?via=email|sms`.

Parametryczny konfigurator schodów stalowych na wymiar z drewnianymi stopnicami i balustradami stalowymi lub szklanymi. Odpowiada na dwa pytania: jak schody wyglądają we wnętrzu i czy konkretne schody zmieszczą się w przestrzeni. Wszystkie teksty po polsku, jednostki w UI: cm, wewnętrznie: metry. **Narzędzie koncepcyjne** — nie zatwierdza konstrukcji statycznie ani zgodności z przepisami.

**Integracja.** Istniejący projekt to Node 22 + Express bez Reacta/Vite, więc konfigurator jest osobną aplikacją Vite (`base: '/konfigurator/'`) w `configurator/` z własnym `package.json` (React 19, three.js + React Three Fiber + Drei, Zustand, Tailwind 4, Motion, lucide-react, Vitest). Express serwuje `configurator/dist` pod `/konfigurator/`, a `/` przekierowuje na konfigurator. Zależności serwera i panelu Lead Discovery nie zostały zmienione.

```
configurator/src/
  engine/      czysta logika (bez React/three, testowana w Node): typy, katalog, obliczenia, układ I/L/U,
               otwór i prześwit, ścieżki balustrad, walidacja, auto-dopasowanie, wymiary, zestawienie, memo
  three/       renderowanie: geometria proceduralna scalana per materiał (geom/), materiały i tekstury
               generowane na <canvas>, pokój, kamery, wymiary, konflikty, etykiety DOM
  store/       Zustand + hooki pochodne (layout liczony tylko przy zmianie pokoju/schodów)
  ui/          panel z analizą i 8 sekcjami, paski, miniatury SVG, eksport
```

- **Projekty na serwerze i współpraca** (`src/studio/`, API `/api/studio`): „Zapisz” nadpisuje bieżącą wersję, „▾ → Zapisz jako nową wersję” tworzy kolejną (lista wersji, przełączanie). „Udostępnij ten projekt” — link `/konfigurator/p/<token>`, także e-mailem i SMS-em (mailto:/sms: z gotowym linkiem). Komentarze 3D przypinane kliknięciem w model (unosząca się kropka z numerem i nitką do punktu) oraz ogólne; właściciel oznacza je jako rozwiązane.
- **Podgląd projektu w bramce:** przy każdym zapisie wysyłany jest zrzut bieżącego widoku (JPEG ≤ 960 px, tabela `studio_thumbnails`, `PUT /projects/:id/thumbnail` tylko dla właściciela, odczyt `GET /shares/:token/thumbnail`). Na ekranie wyboru duży, przy formularzu firmy mały.
- **Zapytania z okolicy:** przy rejestracji firmy osobny, dobrowolny checkbox „Chcę bezpłatnie otrzymywać zapytania o wyceny schodów z mojej okolicy”; po zaznaczeniu wymagany kod pocztowy (00-000) i promień 5–300 km. Zapis z treścią zgody i datą (`leads_opt_in`, `postal_code`, `radius_km`, `leads_consent_*` — kolumny dodawane migracją przy starcie); odznaczenie przy ponownej rejestracji wycofuje zgodę.
- **Udostępniony link:** w tle rozmyty, delikatnie obracający się projekt i wybór „Jestem właścicielem projektu” / „Firma wykonawcza schodów”. Firma przechodzi błyskawiczną rejestrację (imię, nazwisko, e-mail, telefon, zgoda — zapisywana z treścią i datą) i klika „Zobacz i wyceń projekt schodów”; potem może komentować i zapisać własną kopię. Aktywna sesja (ciasteczko HttpOnly, 90 dni) pomija bramkę. Właściciel widzi w oknie udostępniania, które firmy otworzyły projekt (z kontaktem). Tożsamość właściciela bez kont: ciasteczko przeglądarki, a na inne urządzenie „Link właściciela” (ważny 7 dni).
- **Dla firm i klientów:** link z całą konfiguracją (przycisk „Udostępnij”, `#c=…` w adresie), własne kolekcje stylu i zapisane projekty (localStorage), karta projektu do druku/PDF ze zrzutem i zestawieniem.
- Kształty: proste (I), łamane 90° (L) i 180° (U) — ze spocznikiem **albo stopniami zabiegowymi** (L: 2–4, U: 4–7, wielokątne stopnice zbiegające się w narożu) — oraz **schody kręcone** (średnica 120–260 cm, kolumna centralna, stopnie klinowe na tulejach, obrót zaokrąglony do 90° z górnym podestem w ćwiartce otworu, kontrola prześwitu nad samą sobą i pod podestem).
- **Styl stopni** (sekcja „Stopnice drewniane”): ażurowe; zabudowane od frontu (podstopnice — przy każdej konstrukcji); zabudowane z podbitką (podstopnice + okładzina boków i spodu biegu, konstrukcja ukryta); pełna zabudowa do posadzki (bryła — miejsce na schowek); klockowe (masywne stopnie o wysokości stopnia). Wykończenie zabudowy: drewno / biała / kolor stali; zestawienie liczy podstopnice i m² okładziny. Starsze konfiguracje z „podstopnicami” otwierają się jako „zabudowane od frontu”.
- **Telefon:** scena 3D przyklejona u góry (sticky), opcje przewijają się pod nią; parametry (kondygnacja, stopnie, wysokość stopnia, nachylenie) jako mały tekst bez tła z kropką statusu; z dolnego paska widoczne tylko „⋯” (rozwija widoki, ściany, wymiary itd.), dzień/noc i LED (gdy włączony); w nagłówku same ikony.
- Szkło: mocowanie punktowe / listwa dolna (profil U) / zaciski między słupkami; szkło bezbarwne, extra clear, satynowe, grafitowe, brązowe; górna krawędź: drewniany pochwyt na szkle (z drewna stopnic), nakładka stalowa lub bez pochwytu (z ostrzeżeniem). Podstopnice: drewno / biała / kolor stali.
- Kształty I, L (90°), U (180°) budowane od zera w układzie lokalnym (u = prawa ręka, v = kierunek wejścia), potem rotacja wg kierunku wejścia i wyrównanie w pokoju. Ciągłość: góra biegu 1 = spocznik = dół biegu 2, ostatni stopień na poziomie stropu.
- Silnik: liczba stopni (h w 15–20 cm), podział, Blondel, kąt, otwór automatyczny (prześwit < 205 cm + ostatni bieg; krawędź wyjścia na linii ostatniego stopnia), prześwit, walidacja z przyczyną i sugestią (sugestie klikalne), status, „Dopasuj automatycznie” (szybki filtr analityczny + pełna walidacja najlepszych; brak rozwiązania → komunikat i kształty, które się zmieszczą).
- 7 konstrukcji: 5 stalowych o różnej geometrii (belka centralna, dwa policzki, zygzak, gięta blacha, rama spawana ze słupami pośrednimi), **policzki drewniane** (klejone 6×30 cm z drewna stopnic, stopnice na ukrytych listwach; rama i słupy spocznika drewniane) oraz **płyta żelbetowa** (monolityczna płyta 15 cm z betonowymi stopniami pod okładziną, spocznik jako płyta 18 cm, słupy żelbetowe, stopnie zabiegowe wylewane razem z płytą; zestawienie w m³ betonu, kg zbrojenia i m² deskowania). Spocznik: samonośny (belki biegów ciągłe pod spocznikiem), 4 słupy, rama + 2 słupy, do ściany.
- Odstęp od ścian: jeden wspólny albo (opcjonalnie) osobny od lewej i prawej ściany; przy położeniu „Środek” schody są wyśrodkowane między odstępami, a wspólny odstęp działa wtedy dla ściany tylnej/przedniej.
- 7 gatunków drewna i 7 typów balustrad, pochwyt przyścienny, balustrada spocznika i otworu; kolory RAL/własny, 4 wykończenia (metal odbija ciepłe otoczenie zamiast czerni); dzień/noc.
- **Oświetlenie LED** 2700/4000 K w trzech wariantach: taśma pod noskami, oprawy punktowe co drugi stopień (w ścianie obok biegu albo w czołach stopnic, gdy ściany brak) albo ciągły profil wzdłuż biegu (w ścianie ok. 25 cm nad noskami albo na boku konstrukcji); nocą kilka źródeł światła rozłożonych wzdłuż każdego biegu. Zestawienie: mb taśmy/profilu albo liczba opraw + zasilacz.
- Zabudowa z podbitką przylega do spodu wybranej konstrukcji (bez stałego naddatku); przy policzkach drewnianych policzek jest bokiem zabudowy. Miniatury stylu stopni pokazują konstrukcję w jej materiale (stal / drewno / beton).
- Komentarze w panelu są domyślnie zwinięte (rozwijają się po kliknięciu kropki 3D); na telefonie scena rzuca cień na przewijane opcje.
- 5 trybów kamery (perspektywa, z góry — kamera ortogonalna z wymiarami rzutu, z boku — ortogonalna elewacja z wymiarami pionowymi, przekrój, poziom oczu), widoczność ścian (auto per klatka, wszystkie, półprzezroczyste, wybrane, przekrój 105 cm), czerwone bryły kolizji i brakującego prześwitu.
- Zapis w localStorage, import/eksport JSON (konfiguracja + wyniki + zestawienie ilościowe bez cen), zrzut PNG.

Testy i sprawdzenie w przeglądarce:

```bash
npm run test:configurator
```

```bash
node configurator/scripts/browser-check.mjs http://localhost:3000/konfigurator/ ./browser-check
```

```bash
node configurator/scripts/collab-check.mjs http://localhost:3000 ./collab-check
```

Testy Vitest (89) obejmują kryteria A–H ze specyfikacji, ciągłość L/U, prześwit przy ręcznym otworze, auto-dopasowanie (rozwiązanie / brak / inny kształt), konfigurację domyślną (20 × 17,5 cm, 10 + 10, spocznik 175 cm, Blondel 63, „Mieści się”) oraz test regresyjny (raycast), że stal nigdzie nie przebija stopnic, API współpracy testuje `test/studio.test.ts` (wersje, udostępnianie, bramka, rejestracja, komentarze, link właściciela), a `collab-check.mjs` przechodzi cały scenariusz właściciel ↔ firma w dwóch przeglądarkach. Dalej: schody kręcone (ciągłość, styczność wejścia, podest, prześwit nad spiralą, auto-dopasowanie), stopnie zabiegowe L/U (ciągłość wysokości, wielokąty wypełniające zakręt), warianty szkła i link udostępniania.

**Railway.** `railway.json` ustawia `buildCommand: npm run build` (instaluje i buduje `configurator/`) i `startCommand: npm start`; healthcheck `/healthz`. Serwer nasłuchuje na `process.env.PORT`. Skrypt startowy ma flagi `--experimental-strip-types --experimental-sqlite`, więc działa na każdym Node ≥ 22.12 (`.node-version`: 22). Baza SQLite panelu Lead Discovery domyślnie leży w `./data` — na Railway warto podpiąć wolumen i ustawić `DATABASE_PATH` oraz `ADMIN_PASSWORD`.

---

# Lead Discovery — panel administracyjny

Moduł do wyszukiwania, skanowania i kwalifikowania polskich firm z wybranej branży (pierwsza branża: **producenci schodów**).
Najważniejsza funkcja: znajdowanie **prawdziwych adresów e-mail opublikowanych na oficjalnych stronach firm** razem z dokładnym URL podstrony, na której je znaleziono.

> Moduł służy do researchu i budowy bazy kontaktów. **Nie wysyła żadnych wiadomości**, nie generuje ani nie zgaduje adresów, nie kupuje baz, nie omija zabezpieczeń stron.

## Szybki start

```bash
npm install
```

```bash
cp .env.example .env   # ustaw co najmniej ADMIN_PASSWORD
```

```bash
npm start              # panel: http://localhost:3000/admin/
```

Wymagania: Node.js ≥ 22.18 (natywne uruchamianie TypeScript i wbudowany SQLite — bez kroku budowania i bez natywnych modułów).
Opcjonalnie Playwright (renderowanie stron JS): `npm install playwright && npx playwright install chromium`. Bez niego crawler działa w trybie samego HTML.

Scenariusz w panelu: **+ Nowy projekt wyszukiwania** → szablon „Producenci schodów — Polska” → docelowa liczba firm (np. 3000) → **Utwórz i rozpocznij** → obserwacja postępu → **Firmy** (sortowanie po Lead Score) → klik w firmę → **Otwórz źródło e-maila** → eksport **CSV/XLSX**.

Bez płatnych usług: wybierz źródło „Tylko import CSV” i wklej listę stron (kolumny `nazwa`, `strona`, `miasto`, `nip` — nagłówki PL/EN, separator `;` lub `,`).

Szybki test z linii poleceń (wyniki trafiają do tej samej bazy co panel):

```bash
npm run scan -- lista.csv --pages 8 --out wynik.csv
```

## Plan techniczny (architektura)

Repozytorium było puste, więc stack dobrano pod wymagania: jeden proces Node.js, zero zewnętrznej infrastruktury do podstawowego działania.

| Obszar | Rozwiązanie |
|---|---|
| Serwer / API | Express, `src/app.ts`, `src/api/routes.ts` (pod `/api/admin/lead-discovery`), HTTP Basic Auth |
| Baza danych | SQLite (`node:sqlite`, tryb WAL), schemat: `src/db/schema.sql` |
| Kolejki | Trwała kolejka w tabeli `jobs` (`src/queue/`): osobne kolejki `discovery`, `crawl`, `analysis`; atomowe pobieranie zadań, retry z exponential backoff, pauza/wznowienie, odzyskiwanie po restarcie |
| Crawling HTML | undici (proxy z `HTTPS_PROXY`), limit globalny + odstęp per host, `Retry-After`, robots.txt (`robots-parser`), cheerio |
| Renderowanie JS | Playwright — tylko gdy strona wygląda na zależną od JS; blokowane obrazy/fonty/media |
| Odkrywanie domen | Brave Search API, Google Programmable Search (klucze w `.env`), import CSV, ustalanie strony dla firm podanych z samej nazwy |
| Analiza | Heurystyka (zawsze, bez kosztów) + opcjonalnie Claude (structured JSON) w osobnej kolejce, w ramach budżetu |
| Panel | SPA w czystym JS (`public/admin/`), bez kroku budowania |
| Eksport | CSV (UTF-8 z BOM, `;`, ochrona przed formułami) i XLSX (exceljs) |

### Model danych

- `search_projects` — projekty wyszukiwania (frazy, miasta, limity, dostawca, **limit budżetu**, koszt).
- `companies` — firma (nazwa, NIP, strona, główny e-mail + źródło, telefon, miasto, województwo, kategoria, specjalizacja, Lead Score, konfigurator, status skanu, analiza, **zgoda marketingowa — domyślnie brak**, **sprzeciw**, `merged_into_id`).
- `domains` — wiele domen na firmę (przekierowania, status, robots).
- `company_locations` — oddziały (jedna domena może reprezentować kilka lokalizacji).
- `contacts` + `contact_sightings` — e-maile/telefony/formularze: wartość, najlepszy URL źródła, sposób znalezienia, kategoria, pewność, data weryfikacji oraz **wszystkie miejsca wystąpienia**.
- `sources` — pochodzenie danych (wynik wyszukiwania + zapytanie, import CSV, skan, scalenie).
- `pages` — cache przeskanowanych stron (wyekstrahowane dane, nie surowy HTML).
- `discovery_queries`, `jobs`, `error_log`, `api_usage` — wyszukiwanie, kolejka, monitoring błędów, koszty.
- `suppressions`, `privacy_log` — RODO: lista wykluczeń (hashe SHA-256) i rejestr czynności.

### Jak crawler szuka kontaktu (`src/crawler/scanCompany.ts`)

1. robots.txt (brak zgody → status „robots.txt zabrania”, nic więcej nie pobieramy).
2. Strona główna i stopka (mailto, tekst, JSON-LD, zamaskowane adresy, `data-cfemail`); przekierowanie na inną domenę → podpięcie/scalenie domen.
3. Linki oceniane jak przez człowieka: **Kontakt** → **O nas/O firmie** → **zamówienia/wycena/oferta** → galeria → pozostałe (tylko gdy nadal brak e-maila). Brak linku do kontaktu → próba `/kontakt`, `/contact`, `/kontakt.html`.
4. Playwright tylko gdy treść powstaje w JS (pusta strona z dużą liczbą skryptów, widget formularza bez treści).
5. Każdy adres: kategoria (oferty/zamówienia, ogólny, klienci, indywidualny, reklamacje, rekrutacja, księgowość, wsparcie, IOD, twórca strony, no-reply), pewność, kontekst, URL i data.
6. Wybór głównego adresu: oferta/zamówienia/wycena → ogólny (`biuro@`, `kontakt@`, `office@`) → inny do zapytań klientów → indywidualny tylko gdy wskazany jako kontakt biznesowy. Reklamacje/rekrutacja/księgowość/wsparcie tylko gdy nie ma lepszego; IOD, agencja i no-reply nigdy.
7. Brak e-maila, ale jest formularz → status **„Tylko formularz”** z URL formularza.

### Deduplikacja

Po domenie rejestrowalnej (`www.` i subdomeny → jedna domena), po przekierowaniu na znaną domenę, po NIP (z walidacją sumy kontrolnej), po wspólnym głównym adresie e-mail. Scalony rekord zachowuje wszystkie domeny, kontakty, źródła i oddziały; w statystykach widać „odkryte” i „unikalne”.

### Lead Score (0–100)

Liczone deterministycznie (`src/analysis/score.ts`) z wyniku analizy — najwyżej: producent schodów na wymiar z własną działającą stroną, znalezionym e-mailem, galerią i wyceną online, **bez konfiguratora**; konfigurator 3D obniża wynik o 30 pkt. Rozbicie punktacji widać w szczegółach firmy.

### Analiza AI

Gdy ustawiono `ANTHROPIC_API_KEY`, projekt ma włączoną analizę AI i **ustawiony limit budżetu**, każda zeskanowana firma trafia do osobnej kolejki `analysis`. Model zwraca JSON zgodny ze schematem (`src/analysis/types.ts`): kategoria, rodzaje schodów, realizacje na zamówienie, wizualizacje, konfigurator (brak/prosty/3D), galeria, wycena online, potencjał konfiguratora 3D, pewność, uzasadnienie i URL źródłowe (filtrowane do faktycznie przeskanowanych podstron). Domyślny model: `claude-opus-5-5` z `effort: low` (zmienne `ANTHROPIC_MODEL`, `ANTHROPIC_EFFORT`); włączony jest serwerowy fallback przy odmowie (`fallbacks: "default"`). Koszt jest szacowany przed wywołaniem i rejestrowany po nim.

### Wydajność i automatyzacja

- `CRAWL_CONCURRENCY` firm równolegle, globalnie max 16 żądań, `PER_HOST_DELAY_MS` per host (Crawl-delay z robots.txt ma pierwszeństwo).
- Retry: pojedyncze żądanie 3× z backoffem; zadanie do 4 prób z backoffem 30 s → 6 h; długi `Retry-After` przenosi zadanie w czasie.
- Pauza projektu lub pojedynczego zadania: zadanie kończy się na najbliższym punkcie kontrolnym (między podstronami), strony i kontakty są już zapisane; po wznowieniu cache stron (`PAGE_CACHE_HOURS`) eliminuje ponowne pobieranie.
- Restart procesu: zadania „w toku” wracają do kolejki.
- Harmonogram: ponowna weryfikacja kontaktów co `REVERIFY_DAYS` (adresy, których już nie ma, są oznaczane jako nieaktualne), retencja co 24 h, zamykanie ukończonych projektów.
- Płatne zapytania (wyszukiwarka, AI) wymagają ustawionego limitu budżetu w projekcie; limit 0 = brak płatnych wywołań.

## Prywatność i zgodność (RODO)

- Brak funkcji mailingu i automatycznej wysyłki.
- Znalezienie publicznego adresu ≠ zgoda marketingowa (domyślnie „brak potwierdzonej zgody”; zmiana wymaga notatki i trafia do rejestru).
- Zbierane są tylko dane istotne dla celu; dla każdego kontaktu zapisywane jest źródło i czas pozyskania/weryfikacji.
- **Sprzeciw**: usuwa dane kontaktowe, blokuje skanowanie, wyklucza z eksportu, a identyfikatory (domena, e-mail, NIP) trafiają na listę wykluczeń jako hash.
- **Usunięcie**: kasuje firmę ze wszystkimi powiązaniami; zostaje wyłącznie hash na liście wykluczeń, by nie zebrać danych ponownie.
- **Retencja**: `RETENTION_DAYS` od ostatniej weryfikacji.
- **Obowiązek informacyjny (art. 14)**: gotowa klauzula w zakładce *Prywatność / RODO* (do przekazania najpóźniej przy pierwszym kontakcie). Treść klauzuli to szablon — warto, by zweryfikował ją prawnik.
- Crawler identyfikuje się własnym User-Agentem, przestrzega robots.txt, limitów i odpowiedzi serwerów; CAPTCHA/challenge → status „Zablokowane”, bez prób obejścia. Dekodowanie `data-cfemail` odpowiada temu, co przeglądarka robi dla każdego odwiedzającego.
- Brak OCR adresów z obrazów.

## Testy

```bash
npm test
```

```bash
npm run typecheck
```

Testy działają wyłącznie na lokalnych fixture'ach HTML (`test/fixtures/sites/*.test`, serwowanych przez `test/helpers/fixtureServer.ts`), bez zależności od zewnętrznych stron. Mock API wyszukiwarki i Claude pozwala testować discovery i analizę bez kosztów.

Pokryte scenariusze (`test/e2e.test.ts`, `test/unit.test.ts`): rozpoznanie podstrony Kontakt, prawdziwy e-mail z dokładnym URL (zamaskowany `[at]`, mailto, stopka, JSON-LD, Cloudflare), wybór adresu ofertowego zamiast `praca@`/`reklamacje@`/IOD/agencji, firma bez e-maila (tylko formularz / brak kontaktu), strona JS (Playwright), robots.txt (`Disallow: /` i ścieżki), blokada anty-botowa, przekierowanie domeny i ten sam NIP (deduplikacja), producent vs firma budowlana vs hurtownia, konfigurator obniża score, pauza i wznowienie bez ponownego pobierania stron, limit budżetu wyszukiwarki i AI, filtrowanie katalogów/social media, ustalanie strony z samej nazwy, sprzeciw i usunięcie (lista wykluczeń), odzyskanie zadań po restarcie, API z logowaniem, eksport CSV/XLSX z prawdziwymi rekordami.

Przegląd panelu w przeglądarce na fixture'ach (zrzuty ekranu do wskazanego katalogu):

```bash
node --disable-warning=ExperimentalWarning test/ui-walkthrough.ts ./zrzuty
```

## Konfiguracja

Wszystkie klucze i ustawienia są w zmiennych środowiskowych — patrz `.env.example`. Klucze API nigdy nie trafiają do przeglądarki (panel widzi tylko, czy dany dostawca jest skonfigurowany).

## Ograniczenia MVP / dalsze kroki

- Wyszukiwarki: Brave i Google CSE. Kolejne legalne źródła (np. CEIDG/KRS po kodach PKD) można dodać jako nowego dostawcę w `src/discovery/providers.ts`.
- Kraj: Polska (normalizacja telefonów, NIP, województwa).
- SQLite wystarcza dla dziesiątek tysięcy firm w jednym procesie; przy wielu instancjach workerów warto przenieść schemat na PostgreSQL.
