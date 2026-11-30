# Zgłoszenie na mObywatel Challenge: gotowe teksty

> **Wysyłamy JEDNO zgłoszenie: A1 „Okaż, nie pokaż”.** Funkcja „Kto do mnie dzwoni?” jest w nim dodatkiem (akapit DODATEK). Sekcje A2/B2 zostają tylko jako zapas.

Stan na 30.11.2026. **Termin mija dziś, do końca dnia czasu polskiego.** Każda koncepcja to osobne zgłoszenie na https://mobywatel.ai. W tekstach `https://mobywatelkoncept.netlify.app` zastąp adresem https wdrożonej aplikacji (bez końcowego ukośnika, np. `https://nazwa.vercel.app`).

Liczby znaków (Python `len`, limit pola "Opis" to 30-4000):

| Pole | Zgłoszenie 1 | Zgłoszenie 2 |
|---|---|---|
| Opis | **3740** znaków | **3195** znaków |
| Polskie modele i technologie (limit 1000) | 706 | 623 |

Reguły, które pilnowałem: opisuję tylko to, co jest w kodzie `app/`. Nie ma żywego AI ani backendu, a Bielik, PLLuM, ElevenLabs i ELI są scenariuszem i architekturą docelową. Pole Opis jest zwykłym tekstem (bez Markdowna), więc nagłówki są wersalikami. Znaki "✓" są w tekście celowo, a jeśli formularz je psuje, usuń je.

---

## A1. Zgłoszenie 1 (główne): "Okaż, nie pokaż"

**Imię i nazwisko lub nazwa zespołu:** (uzupełnij)
**E-mail:** (uzupełnij)
**Miejscowość:** (uzupełnij)
**Zgłaszam jako:** Osoba prywatna (jeśli jesteś sam; jeśli ktoś pomagał, wybierz "Zespół" i wpisz nazwę zespołu)

**Tytuł koncepcji** (44 znaki):
```
Okaż, nie pokaż: dokument na ekranie blokady
```

**Opis** (3740 znaków):
```
Halina ma 76 lat i jedzie autobusem w Siedlcach. Wchodzi kontroler. Żeby pokazać legitymację emeryta, Halina musi odblokować telefon, otworzyć aplikację, znaleźć dokument i go otworzyć. Z kontrolerem za plecami, z torbą w drugiej ręce. A kontroler i tak zobaczy cały dokument, łącznie z PESEL-em i adresem, choć potrzebuje jednej informacji: czy ulga się należy.

"Okaż, nie pokaż" działa jak podgląd salda w aplikacji bankowej. Użytkownik sam decyduje, co mObywatel pokazuje na zablokowanym ekranie. Halina widzi i okazuje "Legitymacja emeryta: aktywna ✓". PESEL, numer dokumentu, adres i zdjęcie są dostępne wyłącznie po Face ID.

CO JEST W PROTOTYPIE
- Ekran blokady z kartami dokumentów. Dotknięcie karty otwiera pełnoekranowe okazanie: duży status, ruchoma poświata i zegar z sekundami, więc zrzut ekranu od razu zdradza nieaktualny czas.
- Poziomy podglądu wybierane osobno dla każdego dokumentu: ukryty, sam status, status i imię, status i dane. Przy zmianie poziomu makieta ekranu blokady zmienia się na żywo.
- QR do weryfikacji po Face ID, bo to QR pozostaje dowodem dla kontrolera. Podgląd służy do szybkiego okazania.
- Zabezpieczenia: wyłączenie podglądu po zgubieniu telefonu, wygaśnięcie po 24 godzinach bez odblokowania, historia okazań ("kto i kiedy zobaczył Twoje dane").
- Karty "Podstawa prawna" z linkiem do aktu (m.in. w ustawieniach i na ekranie okazania). Cytaty sprawdziłem w API ELI Sejmu.

JAK PRZEKLIKAĆ W 60 SEKUND
1. Otwórz link. Zobaczysz zablokowany telefon Haliny. Dotknij karty "Legitymacja": pełny ekran z ruchomą poświatą, bez PIN-u.
2. Wróć. Obok telefonu (na komórce: trzy szybkie dotknięcia zegara w pasku statusu) jest panel reżysera. Kliknij "3 Ustawienia", zmień poziom legitymacji z "Sam status" na "Status i dane": makieta pokazuje imię, nazwisko i datę urodzenia, nigdy PESEL.
3. W panelu: "Symuluj zrzut ekranu" (zamrożony zegar ujawnia zrzut), potem "Zgubiony telefon" (podgląd znika).
4. Włącz "Pokaż, jak to działa", żeby zobaczyć etykiety technologii. W "Więcej" jest ekran "Porównanie z dzisiejszą aplikacją" i "Architektura".

CZYM JEST LEPSZY OD BENCHMARKU
- Prościej: jedno dotknięcie karty zamiast pięciu kroków (odblokowanie, aplikacja, menu, dokument, pokazanie). W prototypie ekran porównania pokazuje to jako około 2 s zamiast 14 s. To założone czasy poglądowe, nie pomiar.
- Prywatniej: kontroler widzi status i uprawnienie, nie cały dokument. To minimalizacja danych w praktyce.
- Dla seniorów: duży, czytelny status bez szukania w menu, kontrast i cele dotyku co najmniej 44 px, wyłączalne animacje (prefers-reduced-motion).
- Szerzej: ten sam mechanizm obsługuje legitymację studencką (persona Kacpra), prawo jazdy i "pełnoletność ✓" bez daty urodzenia.

PODSTAWA PRAWNA I PRYWATNOŚĆ
- RODO art. 5 ust. 1 lit. c: minimalizacja danych.
- Rozporządzenie eIDAS 2 (UE 2024/1183), art. 5a ust. 4 lit. a: selektywne ujawnianie danych w europejskim portfelu tożsamości.
- Ustawa o aplikacji mObywatel (Dz.U. 2023 poz. 1234), art. 7 ust. 4-5.
- Ustawa o uprawnieniach do ulgowych przejazdów (Dz.U. 1992 nr 54 poz. 254): ulga wynika ze statusu, nie z PESEL-u.

DODATEK W TYM SAMYM PROTOTYPIE
Kafel "Kto do mnie dzwoni?" na ekranie startowym Haliny (i sekcja "Dodatek" w panelu reżysera) pokazuje, jak mObywatel mógłby chronić seniorów przed oszustami podszywającymi się pod ZUS: sprawdza połączenie, a nie sam numer, i daje przycisk "Ktoś mnie naciska", który blokuje przelewy i powiadamia wnuka.

CO JEST A CO NIE
Klikalna koncepcja w przeglądarce, bez backendu i logowania. Dane są fikcyjne, Face ID, QR i asystent to scenariusz. To nie jest oficjalna aplikacja mObywatel.

Wykonalność: widżet systemowy (WidgetKit, Glance), klucze w Secure Enclave i podpisane atrybuty SD-JWT/EUDI.
```

**Link do klikalnego prototypu:**
```
https://mobywatelkoncept.netlify.app/
```

**Dodatkowy link:** film z sekcji B1 (np. niepubliczny link YouTube lub Vimeo, bez logowania). Jeśli nie zdążysz z filmem, zostaw puste: pole jest opcjonalne.

**Polskie modele i technologie** (706 znaków):
```
W prototypie jest to scenariusz, nie działająca integracja: nie ma backendu ani żywego modelu. Asystent Bielik, który przy pierwszym uruchomieniu proponuje poziomy podglądu ("Do autobusu wystarczy status legitymacji"), jest wcześniej napisaną rozmową. Przełącznik "Pokaż, jak to działa" oznacza kroki etykietami technologii.

Docelowo: Bielik 11B na polskiej chmurze (CloudFerro Sherlock lub Cyfronet), żeby dane seniora nie opuszczały kraju; PLLuM jako kontroler zgodności odpowiedzi z przepisem; przepisy z API ELI Sejmu lub MCP polskie-prawo; mowa na tekst i polski głos w ElevenLabs (w prototypie czytanie tekstu przez syntezę mowy przeglądarki). Podpisane atrybuty w standardzie SD-JWT zgodnym z EUDI.
```

**Strona www:** (opcjonalnie, zostaw puste)

---

## A2. Zgłoszenie 2: "Kto do mnie dzwoni?"

**Imię i nazwisko / E-mail / Miejscowość:** te same co w zgłoszeniu 1
**Zgłaszam jako:** to samo co w zgłoszeniu 1

**Tytuł koncepcji** (46 znaków):
```
Kto do mnie dzwoni? Sprawdź rozmowę, nie numer
```

**Opis** (3195 znaków):
```
Halina ma 76 lat. Dzwoni telefon, a na ekranie "ZUS Siedlce". Głos mówi, że na jej koncie wykryto nieprawidłowości i trzeba podać kod BLIK albo zainstalować aplikację. Numer jest prawdziwy, bo oszust go podszył (CLI spoofing). Sprawdzanie samego numeru telefonu nic tu nie daje. Podobnie działają oszustwa "na wnuczka".

"Kto do mnie dzwoni?" sprawdza połączenie, a nie numer. Zielono jest tylko wtedy, gdy urzędnik przed telefonem zarejestrował tę konkretną rozmowę.

CO JEST W PROTOTYPIE
- Ekran połączenia przychodzącego z jednym werdyktem, czytelnym z metra, bo to słowo i ikona, nie sam kolor:
  zielony "Bezpiecznie": dzwoni Anna Kowalska z ZUS, podaj kod rozmowy 4821; kto nie zna kodu, rozłącz się;
  żółty "Uwaga": numer prawdziwy, rozmowa niezgłoszona, rozłącz się i zadzwoń sam na infolinię;
  czerwony "Oszustwo": numer z bazy DNO (tylko do połączeń przychodzących) podaje się za urząd, z przyciskiem zgłoszenia do CERT Polska;
  szary "Nieznany": numeru nie ma w rejestrach, a ZUS nigdy nie prosi o kod BLIK ani instalację aplikacji.
- Ekran "Dlaczego to widzę?": jedno zdanie o spoofingu, baza DNO w UKE, link do ustawy.
- Przycisk "Ktoś mnie naciska" w stanach niepewnych, potwierdzany przytrzymaniem 2 sekundy. Włącza blokadę awaryjną na 24 godziny, a wnuk Kuba dostaje powiadomienie: "Włączono blokadę: Halina. Zadzwoń do niej."

JAK PRZEKLIKAĆ W 60 SEKUND
1. Otwórz link z końcówką ?demo=dual: dwa telefony obok siebie, ten sam numer ZUS. Lewy jest zielony, prawy żółty.
2. Na prawym przytrzymaj "Ktoś mnie naciska" przez 2 sekundy: pojawia się blokada, a na telefonie Kuby powiadomienie.
3. Dotknij "Dlaczego to widzę?".
4. Pojedyncze werdykty (w tym czerwony i szary) są w panelu reżysera, w sekcji "Zgłoszenie 2: Kto do mnie dzwoni?". Bezpośredni link do żółtego: ?ekran=call&verdict=yellow.

CZYM JEST LEPSZY OD BENCHMARKU
- Rozwiązuje problem, którego nie ma w benchmarku: oszustwa telefoniczne wobec seniorów, a nie tylko załatwianie spraw.
- Prościej: jeden duży werdykt zamiast kodu do przepisania. Jedyne polecenie to "rozłącz się" albo "podaj kod 4821".
- Bezpieczniej niż sprawdzanie numeru: żółty werdykt uczy, że prawdziwy numer to za mało, i daje bezpieczne wyjście (oddzwoń sam).
- Rodzina w pętli: zaufana osoba wie od razu, że ktoś naciska.

PODSTAWA PRAWNA
- Ustawa o zwalczaniu nadużyć w komunikacji elektronicznej (Dz.U. 2023 poz. 1703), art. 3 ust. 1 pkt 3 i art. 16: podszywanie się pod numer jest zakazane, a operator musi takie połączenie zablokować lub ukryć numer.
- Baza numerów tylko przychodzących (DNO) prowadzona przez UKE.
- RODO art. 5 ust. 1 lit. c: projekt zakłada minimum danych. Nie potrzebuje treści rozmowy ani listy kontaktów, tylko wyniku sprawdzenia połączenia.

CO JEST A CO NIE
Klikalna koncepcja w przeglądarce, bez backendu i bez logowania. Rejestr połączeń urzędów, baza DNO i zgłoszenie do CERT są scenariuszem, a dane fikcyjne. To nie jest oficjalna aplikacja mObywatel.

Wykonalność: wymaga rejestru połączeń po stronie urzędów (urzędnik rejestruje rozmowę przed telefonem), integracji z bazą DNO i zgody systemu operacyjnego na nakładkę przy połączeniu. Najłatwiej zacząć od werdyktu czerwonego, który opiera się na bazie DNO.
```

**Link do klikalnego prototypu** (widok dwóch telefonów, ten sam kod co zgłoszenie 1):
```
https://mobywatelkoncept.netlify.app/?demo=dual
```
Alternatywa, jeśli chcesz od razu żółty werdykt na jednym telefonie: `https://mobywatelkoncept.netlify.app/?ekran=call&verdict=yellow`.

**Dodatkowy link:** film z sekcji B2.

**Polskie modele i technologie** (623 znaków):
```
W prototypie jest to scenariusz, nie działająca integracja: nie ma backendu ani żywego modelu, a rejestr połączeń i baza DNO są zapisane na sztywno. Przełącznik "Pokaż, jak to działa" oznacza kroki etykietami (baza DNO w UKE, rejestr połączeń urzędów).

Docelowo: werdykt na podstawie rejestru połączeń urzędów i bazy DNO w UKE; Bielik na polskiej chmurze (CloudFerro, Cyfronet) jako asystent głosowy, który prowadzi seniora przez rozmowę; PLLuM sprawdzający, czy odpowiedź wynika z przepisu; przepisy z API ELI Sejmu; mowa na tekst i polski głos w ElevenLabs (w prototypie czytanie tekstu przez syntezę mowy przeglądarki).
```

**Uwaga o ryzyku:** oba zgłoszenia mają ten sam kod i te same grafiki. Jury zobaczy to samo wdrożenie z dwoma wejściami, więc w zgłoszeniu 2 nie obiecuj niczego, czego nie pokazuje widok `?demo=dual`.

---

## B. Skrypt filmu demo (opcjonalny "Dodatkowy link")

Format: nagranie ekranu telefonu (pionowo 9:16) lub okna przeglądarki z panelem reżysera. Lektor spokojnym głosem po polsku albo same napisy. Bez muzyki z prawami autorskimi. Napis na początku i na końcu: "Koncepcja konkursowa. Nie jest to oficjalna aplikacja mObywatel. Dane fikcyjne."

### B1. "Okaż, nie pokaż" (około 55 s)

| Czas | Obraz | Lektor lub napis |
|---|---|---|
| 0-6 s | Zablokowany telefon Haliny, na ekranie karty. Najazd na "Legitymacja: Aktywna ✓" | "Halina, 76 lat, jedzie autobusem w Siedlcach. Wchodzi kontroler." |
| 6-14 s | Dotknięcie karty. Pełny ekran okazania, ruchoma poświata, zegar z sekundami | "Jedno dotknięcie. Bez PIN-u, bez szukania w menu. Kontroler widzi status, nie cały dokument." |
| 14-22 s | Panel reżysera: "3 Ustawienia". Przesunięcie legitymacji z "Sam status" na "Status i dane", makieta pokazuje imię, nazwisko, datę urodzenia. Potem z powrotem | "Halina sama wybiera, co widać na zablokowanym ekranie. Osobno dla każdego dokumentu." |
| 22-27 s | Zbliżenie na szarą linijkę o danych, które nigdy nie są widoczne | "PESEL, numer dokumentu i adres nigdy nie pokazują się bez odblokowania." |
| 27-33 s | Panel: "Symuluj zrzut ekranu". Zrzut z zamrożonym zegarem obok żywego widoku | "Zrzut ekranu zdradza się sam: zegar na nim stoi." |
| 33-39 s | Panel: "Zgubiony telefon". Podgląd znika z ekranu blokady | "Telefon zgubiony? Podgląd wyłączasz jednym ruchem. Sam wygasa też po 24 godzinach." |
| 39-48 s | Więcej, "Porównanie z dzisiejszą aplikacją", "Uruchom porównanie". Dwa tory, wynik około 2 s i 14 s | "Dziś pięć kroków. Tu jedno. Czasy w prototypie są założone, nie zmierzone." |
| 48-55 s | Włączony "Pokaż, jak to działa", etykiety technologii. Napis końcowy z linkiem | "To klikalna koncepcja. Przejrzyj ją sam: https://mobywatelkoncept.netlify.app" |

Przed nagraniem zrób "Zresetuj demo" w panelu.

### B2. "Kto do mnie dzwoni?" (około 45 s)

| Czas | Obraz | Lektor lub napis |
|---|---|---|
| 0-8 s | Link z `?demo=dual`: dwa telefony, ten sam numer "ZUS Siedlce" | "Ten sam numer ZUS na dwóch telefonach. Oszust może podszyć każdy numer." |
| 8-18 s | Lewy: zielony "Bezpiecznie", kod rozmowy 4821. Prawy: żółty "Uwaga" | "Po lewej urzędnik zarejestrował rozmowę, więc jest kod. Po prawej nikt jej nie zgłosił." |
| 18-30 s | Na prawym przytrzymanie "Ktoś mnie naciska" przez 2 s, pasek się wypełnia. Blokada awaryjna, potem telefon Kuby z powiadomieniem | "Halina przytrzymuje przycisk. Blokada na 24 godziny, a wnuk dostaje powiadomienie." |
| 30-38 s | "Dlaczego to widzę?": baza DNO, karta podstawy prawnej | "Sprawdzamy rozmowę, nie numer. Podstawa: ustawa o zwalczaniu nadużyć, Dz.U. 2023 poz. 1703." |
| 38-45 s | Napis końcowy z linkiem | "Rejestr połączeń i baza DNO to w prototypie scenariusz. Klikalne demo: https://mobywatelkoncept.netlify.app/?demo=dual" |

---

## C. Sprawdzenie wymogów

Legenda: ✅ spełnione i sprawdzone w repo, ⚠️ wymaga Twojej akcji lub niesie ryzyko.

| Wymóg | Status | Dowód | Co musisz zrobić |
|---|---|---|---|
| Działający, klikalny prototyp (nie same grafiki) | ✅ | `app/index.html`, ekrany w `app/js/screens/*.js`: blokada, okazanie, ustawienia, zabezpieczenia, historia, porównanie, architektura, połączenie | Nic |
| Bez logowania | ✅ | Brak backendu, brak ekranu logowania. Face ID i QR są symulacją | Sprawdź w oknie incognito (pkt D) |
| Link https | ⚠️ | `vercel.json` i `netlify.toml` publikują katalog `app/`. https daje hosting | Wdróż i skopiuj adres https. Link `http://` lub `localhost` jest nieprawidłowy |
| Działa na Androidzie, iOS i desktopie | ⚠️ | CSS: pełny ekran bez ramki przy szerokości do 520 px, ramka telefonu z panelem na desktopie (`app/css/base.css`, `app/js/main.js`). Nie testowałem na urządzeniach | Otwórz link na własnym telefonie (Android lub iOS) i na laptopie. Poświata reagująca na przechylenie ma animację zastępczą, ale sprawdź też iOS |
| Link bezpośredni do zgłoszenia 1 | ✅ | `https://mobywatelkoncept.netlify.app/` otwiera ekran blokady (`app/js/main.js`) | Wklej w formularzu |
| Link bezpośredni do zgłoszenia 2 | ✅ | `https://mobywatelkoncept.netlify.app/?demo=dual` oraz `https://mobywatelkoncept.netlify.app/?ekran=call&verdict=yellow` (`app/js/screens/call.js`, `initFromUrl`) | Wklej w drugim formularzu. Sprawdź oba w incognito |
| Panel reżysera dostępny dla jury na telefonie | ⚠️ | Trzy dotknięcia zegara w pasku statusu lub `?rezyser=1` (`app/js/director.js`) | W opisie podałem tę wskazówkę. Sprawdź na telefonie, że działa |
| Dane fikcyjne | ✅ | `app/js/data.js`: fikcyjne nazwiska, PESEL-e, adresy. Komentarz w pliku | Nie wstawiaj do filmu własnych danych |
| Informacja "nie oficjalna aplikacja" | ✅ | `app/index.html` (`.disclaimer`): "Koncepcja konkursowa mObywatel Challenge · nie jest to oficjalna aplikacja mObywatel · dane fikcyjne". Powtórzone w opisie | Nic |
| Opis 30-4000 znaków | ✅ | Zgłoszenie 1: 3629, zgłoszenie 2: 3195 | Po wklejeniu sprawdź licznik w formularzu (formularz może liczyć znaki nowej linii inaczej) |
| Pola obowiązkowe (imię/zespół, e-mail, tytuł, opis, link) | ⚠️ | Teksty w sekcji A | Uzupełnij imię, e-mail, miejscowość |
| Zgody w formularzu | ⚠️ | Tego nie mogę zrobić za Ciebie | Przeczytaj i zaznacz wymagane zgody |
| Uczciwość co do AI | ✅ | Opisy i pole "Polskie modele" mówią wprost: scenariusz w prototypie, architektura docelowa. W kodzie: ekran "Architektura", przełącznik "Pokaż, jak to działa" | Nie dopisuj do formularza, że Bielik czy PLLuM "działają" |
| Cytaty prawne | ✅ | `app/js/data.js` (`MO.data.LEGAL`), `verified: true`, sprawdzone w API ELI Sejmu (api.sejm.gov.pl/eli) i w Urzędzie Publikacji UE | Jeśli zmieniasz cytat, sprawdź go ponownie |
| Głos po polsku | ✅ / ⚠️ | W prototypie to synteza mowy przeglądarki (`speechSynthesis`, `app/js/ui.js`), nie ElevenLabs. W opisie tak jest napisane | Jakość głosu zależy od telefonu jurora. Nie obiecuj głosu ElevenLabs |
| Prawa do materiałów: kod benchmarku (MIT) | ✅ | `app/LICENSE-benchmark.txt` (MIT, Janusz Cieszyński) + przypis w stopce aplikacji (desktop) i w panelu reżysera (telefon). Zdjęcie osoby z benchmarku zastąpione grafiką `foto-kacper.svg` | Nic |
| Prawa do materiałów: godło i znaki mObywatela | ⚠️ ryzyko resztkowe | Grafiki kart i logo w `app/assets/` pochodzą z benchmarku organizatora, użyte poglądowo, tak jak w jego prototypie. Aplikacja ma wyraźne oznaczenie koncepcji | Zaakceptuj ryzyko albo podmień logo na neutralne. Nie używaj znaków poza prototypem (np. w filmie jako własnej marce) |
| Prawa do materiałów: zdjęcia | ✅ | `app/assets/foto-halina.svg` to ilustracja. `foto-kacper.jpg` jest kopią z paczki benchmarku (`vendor/benchmark/mockup/assets/foto-kacper.jpg`, MIT) | Nic |
| Test w oknie prywatnym | ⚠️ | Aplikacja używa `localStorage` z obsługą braku dostępu (stan), ale tego nie przeklikałem | Zrób test z pkt D |
| Termin 30.11.2026, koniec dnia czasu polskiego | ⚠️ | Dziś jest ostatni dzień | Wyślij oba zgłoszenia z zapasem, nie o 23:59 |
| Każda koncepcja osobno | ✅ | Dwa zestawy pól w sekcji A | Wyślij dwa osobne formularze |
| Kierunki konkursu | ✅ | Zgł. 1: "Prywatność i kontrola danych" oraz "Dla seniorów i dostępność". Zgł. 2: "Dla seniorów i dostępność". Wspólnie: "Polskie modele" (jako scenariusz) | Jeśli formularz pyta o kierunek, wybierz jak wyżej |

---

## D. Przed wysłaniem: 10 minut

1. **Licencja benchmarku**: już zrobione (`app/LICENSE-benchmark.txt` + przypis w stopce). Nic nie rób.
2. **Wdróż** (2 min): Vercel (`vercel --prod`, katalog wyjściowy `app` jest w `vercel.json`) albo Netlify (`netlify.toml`, publikacja `app`). Zapisz adres https jako `https://mobywatelkoncept.netlify.app`.
3. **Okno incognito na laptopie** (1 min): otwórz `https://mobywatelkoncept.netlify.app/`, `https://mobywatelkoncept.netlify.app/?demo=dual`, `https://mobywatelkoncept.netlify.app/?ekran=call&verdict=yellow`. Żadnego logowania, żadnych błędów w konsoli, ekran blokady widać od razu.
4. **Telefon, tryb prywatny** (2 min): otwórz `https://mobywatelkoncept.netlify.app/` na własnym telefonie (najlepiej Android i iOS, jeśli masz oba). Dotknij karty legitymacji, kliknij trzy razy zegar w pasku statusu i sprawdź, że otwiera się panel reżysera.
5. **Przeklikaj 60 sekund z opisu** (1 min): okazanie, ustawienia, zgubiony telefon, porównanie. Sprawdź, że kroki w opisie zgadzają się z tym, co widzisz.
6. **Zamień `https://mobywatelkoncept.netlify.app`** (30 s): w obu opisach i na filmie. W pliku tej instrukcji `https://mobywatelkoncept.netlify.app` występuje w sekcjach A i B.
7. **Wklej i sprawdź licznik** (1 min): opis 1 ma 3629 znaków, opis 2 ma 3195. Formularz zaakceptuje do 4000.
8. **Uzupełnij dane i zgody**, wyślij zgłoszenie 1, potem 2. Zrób zrzut potwierdzenia lub zachowaj e-mail z potwierdzeniem.
9. **Film (opcjonalnie)**: jeśli go nagrasz, ustaw niepubliczny link bez logowania i dodaj do obu zgłoszeń (każde ma własny skrypt w sekcji B).
10. **Po wysłaniu** nie wdrażaj zmian bez testu: jury otworzy ten sam adres.
