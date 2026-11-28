# mObywatel Challenge: plan prototypu

> Konkurs: https://mobywatel.ai · **termin zgłoszeń: 30 listopada 2026, do końca dnia (czasu polskiego)**
> Format: klikalny prototyp **bez logowania** (Figma / Framer / własna strona / aplikacja w przeglądarce). Same grafiki, opis czy film nie wystarczą.
> Konkurujemy z prototypem Cieszyńskiego. Organizatorzy szukają czegoś, co jest **prostsze, wygodniejsze, bardziej dostępne albo załatwia więcej spraw**.
> Nagroda: 10 najlepszych autorów prezentuje swoje koncepcje w Sejmie. Prawa do koncepcji zostają przy autorach. Można wysłać kilka zgłoszeń, każde osobno.
> Polskie modele (Bielik, PLLuM) są mile widziane, ale nie są obowiązkowe.

---

## 1. Najważniejsze wnioski

- **Backend nie jest potrzebny.** Wersja benchmarku w przeglądarce też nie ma asystenta AI, tylko przygotowane scenariusze rozmów. Każdy krok zapisujemy na sztywno w plikach JSON.
- **Asystent AI to benchmark, a nie nasza przewaga.** Zwykły czat „Bielik tłumaczy prawo” jest zbyt bliski temu, co już jest.
- **Benchmark nie ma seniora.** Persony to Marta 35, Jan 43, Ewa 57 (załatwia sprawy mamy) i Kacper 20. Nikt nie ma 60+, więc to największa luka.
- **Benchmark już ma** sekcję „Do załatwienia” z przypomnieniami (np. OC kończy się za 11 dni), wyjaśnianie pism z urzędu, upoważnienie do recept mamy, wejście głosowe i Face ID. Tego nie powielamy.
- **BLIK sam w sobie nie jest nowością.** mObywatel ma ePłatności z BLIK-iem (566 tys. transakcji do końca 2025). Nowość to płatność **w środku sprawy**, gdy aplikacja sama wylicza, czy i ile trzeba zapłacić.
- **MCP „polskie-prawo” nie nadaje się do publicznego demo na żywo.** Wymaga logowania, a bez konta daje 20 zapytań próbnych. W demo przepisy są zapisane w prototypie, a linki prowadzą do ELI/ISAP. MCP opisujemy jako docelową architekturę.
- **Samo sprawdzanie numeru telefonu jest pułapką.** Spoofing wyświetla prawdziwy numer instytucji. Sprawdzamy **połączenie**, a nie numer. Szczegóły w F2.

---

## 2. Dwa elementy, na których stoi całe demo

### A. Panel reżysera
- Panel z boku ekranu na desktopie, na telefonie ukryty (np. potrójne dotknięcie zegara).
- Przyciski: „Dzwoni ZUS (prawdziwy)”, „Dzwoni oszust (spoofing)”, „Dzwoni nieznany numer”, „Wnuk dostaje powiadomienie”, „Reset”.
- Każdy scenariusz to plik JSON z listą kroków (ekran, tekst, opóźnienie, audio).
- Na prezentacji wywołujemy zdarzenia na żądanie, a jury przeklikuje to samo samo.

### B. Przełącznik „Pokaż, jak to działa”
- Po włączeniu przy każdym kroku pojawia się etykieta technologii:
  `ElevenLabs Scribe → Bielik → Dziennik Ustaw (MCP/ELI) → PLLuM ✓ → BLIK → ElevenLabs głos`
- Na koniec ekran „Architektura” z jednym schematem.
- Tak pokazujemy polskie technologie bez backendu.

### Trik z prawdziwym głosem
- Wszystkie wypowiedzi asystenta generujemy **raz** w ElevenLabs (polski głos, wolniejsze tempo) i dołączamy do projektu jako mp3.
- Prawdziwy polski głos bez API w czasie demo.
- ⚠️ **Nie klonujemy głosu członka rodziny.** To dokładnie narzędzie oszustów „na wnuczka”. Zamiast tego mamy jeden stały „urzędowy” głos i komunikat *„mObywatel nigdy do Ciebie nie zadzwoni”*.

---

## 3. ⭐ GŁÓWNA FUNKCJA: podgląd dokumentu w ograniczonej formie („Okaż, nie pokaż”)

**Idea:** tak jak podgląd salda w aplikacji bankowej przed odblokowaniem. Najważniejsze informacje z dokumentu są widoczne bez odblokowania telefonu, ale tylko w zakresie, który wybierze użytkownik. **PESEL, numer dokumentu i adres nigdy się tam nie pojawiają.**

### Jakie problemy rozwiązuje (do opisu zgłoszenia)
- Kontrola biletów, zniżka emeryta, wejście na zajęcia: dziś trzeba odblokować telefon, otworzyć aplikację, zalogować się i znaleźć dokument. Z podglądem wystarczy jeden rzut oka.
- Senior z legitymacją emeryta w autobusie: bez PIN-u i bez szukania w menu.
- Prywatność: pokazujemy tylko tyle, ile trzeba. Kontroler widzi „aktywna ✓”, a nie cały dokument.
- Pasuje do kategorii konkursu „Prywatność i kontrola danych” oraz do kierunku EUDI (pokazywanie tylko wybranych atrybutów).

### Poziomy podglądu (użytkownik wybiera osobno dla każdego dokumentu)

| Poziom | Co widać | Przykład |
|---|---|---|
| **0. Ukryty** | Nic | Domyślnie dla nowych dokumentów |
| **1. Tylko status** | Ważność i uprawnienia | „Legitymacja emeryta: **aktywna ✓**”, „Prawo jazdy: ważne ✓, kat. B”, „Pełnoletnia ✓” |
| **2. Status + imię** | + imię i inicjał | „Halina N. · Legitymacja aktywna ✓” |
| **3. Podstawowe dane** | + nazwisko i data urodzenia | „Halina Nowak · ur. 14.03.1950 · Dowód ważny do 2031 ✓” |
| 🚫 **Nigdy** | PESEL, numer dokumentu, adres, zdjęcie w pełnej rozdzielczości | Tylko po Face ID / PIN |

### Ekrany do zbudowania

**E1. Ekran blokady z widżetami** *(rdzeń demo)*
- Udawany ekran blokady (duży zegar, data, tapeta) i pod spodem karty dokumentów jak w Apple Wallet.
- Karty: dowód, legitymacja (emeryta albo studencka zależnie od persony), prawo jazdy. Każda zgodnie z wybranym poziomem.
- Mała kłódka 🔒 z dopiskiem „Pełne dane po odblokowaniu”.

**E2. Szybkie okazanie** *(dotknięcie karty)*
- Karta na cały ekran: duży napis „**AKTYWNA ✓**”, nazwa dokumentu, data ważności.
- **Element dynamiczny przeciw zrzutom ekranu:** przesuwająca się poświata (hologram) reagująca na przechylenie telefonu (`DeviceOrientationEvent` działa w przeglądarce, na desktopie wystarczy animacja CSS) oraz zegar z sekundami. Zrzut ekranu od razu widać, bo czas stoi w miejscu.
- Przycisk „Pokaż kod QR do weryfikacji”, a po nim symulacja Face ID. **Dowodem dla kontrolera jest dalej QR**, a podgląd służy do szybkiego okazania.

**E3. Ustawienia: „Co widać bez odblokowania”**
- Lista dokumentów, przy każdym suwak lub segmenty z poziomami 0–3.
- **Podgląd na żywo:** zmiana poziomu od razu zmienia małą makietę ekranu blokady obok. To najważniejszy moment klikania dla jury.
- Stała szara linijka: „PESEL, numer dokumentu i adres nigdy nie są widoczne bez odblokowania.”

**E4. Zabezpieczenia** *(jeden ekran, uspokaja jury)*
- Podgląd znika sam po 24 godzinach bez odblokowania telefonu.
- „Zgubiłem telefon” z poziomu mObywatela na innym urządzeniu (albo z gov.pl) wyłącza podgląd zdalnie.
- Opcjonalnie: podgląd działa tylko, gdy telefon jest „przy Tobie” (zegarek, znana sieć). Na ekranie „W przyszłości”.

**E5. Podgląd kontekstowy** *(opcjonalny dodatek)*
- W autobusie i pociągu na wierzchu jest legitymacja, w aptece e-recepta, w urzędzie lista spraw.
- W prototypie: przełącznik „Jesteś w: autobusie / aptece / urzędzie” w panelu reżysera.

**E6. Historia okazań** *(opcjonalny dodatek, łączy z F7)*
- „Twój QR zeskanowano: 26.11, 08:14, kontrola biletów ZTM.”

### Scenariusz demo (60 sekund)
1. Telefon zablokowany, a na ekranie „Legitymacja emeryta: aktywna ✓”. Halina wsiada do autobusu.
2. Kontroler: dotknięcie karty, pełny ekran „AKTYWNA ✓” z ruchomym hologramem. Gotowe w 2 sekundy, bez PIN-u.
3. Cięcie na ustawienia: suwak przesunięty z poziomu 1 na 3, makieta obok od razu pokazuje imię, nazwisko i datę urodzenia. Potem z powrotem na 1.
4. Próba zrzutu ekranu: pokazujemy, że zamrożony zegar zdradza zrzut.
5. „Zgubiłem telefon”: podgląd znika.
6. Porównanie z benchmarkiem: tam do każdego dokumentu trzeba przejść przez Face ID i menu, tutaj wystarczy jeden rzut oka.

### Jak pokazać polskie technologie w tej funkcji
- **Bielik:** przy pierwszym uruchomieniu jedno pytanie głosem lub tekstem: „Co chcesz widzieć bez odblokowania?”. Bielik proponuje poziomy („Do autobusu wystarczy status legitymacji”), a użytkownik zatwierdza. Wszystko na sztywno w scenariuszu.
- **Element „Podstawa prawna ✓” (F5):** w ustawieniach przy poziomie 3 krótkie wyjaśnienie, które dane są chronione i dlaczego (RODO, ustawa o aplikacji mObywatel), z linkiem do ELI.
- **ElevenLabs:** odczytanie statusu na głos po przytrzymaniu karty, dla osób słabowidzących.

---

## 3b. Pozostałe funkcje (w kolejności)

### F1. Persona „Halina, 76, Siedlce” + tryb prosty (~2 dni, przy 3 dniach skrócić do pół dnia)
- Piąta persona w selektorze benchmarku: emerytura z ZUS, nowa legitymacja emeryta, wnuk Kuba jako osoba zaufana.
- Ekran główny w trybie prostym: 3 duże kafle („Moja emerytura”, „Kto do mnie dzwoni?”, „Pomocy”) i mikrofon na dole.
- Przełącznik „Tryb prosty / pełny” w ustawieniach.
- To fundament, a nie wyróżnik. Prostszy interfejs dla seniorów jest w planach mObywatela na 2026, więc nie poświęcamy temu dużo czasu.

### F2. „Kto do mnie dzwoni?” (druga funkcja albo drugie zgłoszenie; wersja minimalna ~1 dzień)
- Ekran przychodzącego połączenia na cały ekran (jak systemowy) z paskiem mObywatela na dole.
- **Cztery werdykty** (wywoływane z panelu reżysera):

| Werdykt | Kiedy | Co widzi senior |
|---|---|---|
| 🟢 Połączenie potwierdzone | Urzędnik przed telefonem zarejestrował rozmowę. Tylko wtedy jest zielono. | „Dzwoni p. Anna Kowalska, ZUS Siedlce. Kod rozmowy: **4821**. Poproś ją, żeby go podała.” |
| 🔴 To prawie na pewno oszust | Numer jest w bazie UKE jako „tylko przychodzący” (DNO) | „Ten numer ZUS nigdy nie dzwoni. Rozłącz się.” + [Zgłoś do CERT] |
| 🟡 Numer prawdziwy, rozmowa niepotwierdzona | Numer należy do instytucji, ale nikt nie zgłosił rozmowy | „Rozłącz się i oddzwoń sam.” + [Zadzwoń na oficjalną infolinię] |
| ⚪ Nieznany numer, „jestem z ZUS” | Numeru nie ma w żadnym rejestrze | „ZUS nigdy nie prosi o kod BLIK, przelew ani instalację aplikacji.” |

- Najważniejszy jest **żółty** werdykt: prawdziwy numer to za mało, a przycisk „oddzwoń” daje bezpieczne wyjście.
- **Widok dwóch telefonów** (`?demo=dual`): dwie ramki obok siebie, ten sam numer ZUS, dwa różne werdykty (🟢 vs 🟡). To pierwszy slajd w Sejmie.
- Ekran „Dlaczego?” po dotknięciu werdyktu: jedno zdanie o spoofingu i link do ustawy o zwalczaniu nadużyć w komunikacji elektronicznej (Dz.U. 2023 poz. 1703).
- Odwołania do tego, co już istnieje: baza DNO w UKE, obowiązek blokowania CLI spoofingu przez operatorów, zgłaszanie przez usługę „Bezpiecznie w sieci” w mObywatelu.
- Opcjonalny ekran „W przyszłości”: urząd nie dzwoni wcale. Wysyła prośbę w aplikacji, a senior dotyka „Zadzwoń teraz”. Albo połączenie VoIP w samym mObywatelu.

### F3. „Ktoś mnie naciska” (~1 dzień)
- Czerwony przycisk widoczny w trakcie połączenia w stanie 🟡 i ⚪ oraz na ekranie głównym trybu prostego.
- Potwierdzenie **przytrzymaniem przez 2 s**, żeby nikt nie wcisnął przypadkiem.
- Ekran: „Zablokowano przelewy i zmiany danych na 24 h”.
- W widoku dwóch telefonów drugi telefon należy do Kuby i dostaje powiadomienie: „Babcia Halina włączyła blokadę. Zadzwoń do niej.”

### F4. Pełnomocnictwo dla wnuka: głos → prawo → 0 zł albo BLIK → QR (~3 dni)
1. Mikrofon: animacja fali dźwiękowej, potem napisy wpisują się litera po literze („Chcę, żeby wnuczek odebrał mój list z ZUS”).
2. Karta „Sprawdzam przepisy…” ze spinnerem, potem wynik z elementem F5.
3. Rozgałęzienie „Dla kogo?”:
   - **Wnuk:** 0 zł (zwolnienie dla wstępnego, zstępnego, małżonka i rodzeństwa), od razu QR.
   - **Sąsiadka:** 17 zł, ekran BLIK (6 pól, akceptuje dowolny kod, „Potwierdź w aplikacji banku”, animacja ✓).
4. QR z odliczaniem „ważne jeszcze 47:59:12” i przyciskiem „Wyślij Kubie”.
5. Odpowiedzi głosem z gotowych mp3.
- ⚠️ **Przed nagraniem demo sprawdzić** w ustawie o opłacie skarbowej (załącznik, cz. IV) kwotę 17 zł i brzmienie zwolnienia.
- Drugi wariant („A dla sąsiadki?”) jest kluczowy. Pokazuje, że asystent czyta prawo, a BLIK pojawia się tylko wtedy, gdy jest potrzebny.

### F5. Element „Podstawa prawna ✓” (~0,5 dnia, używany wszędzie)
- Mała karta pod każdą odpowiedzią asystenta: „Art. …, Dz.U. … [otwórz ↗]” z **prawdziwym** linkiem do ELI/ISAP.
- Znaczek: „✓ Sprawdzone przez PLLuM” albo „⚠ Upewnij się w urzędzie”.
- Odpowiada na zarzut „AI coś zmyśli”. Wykorzystywany w F2, F4 i F7.

### F6. „Okaż, nie pokaż”: pełna specyfikacja w sekcji 3 (wersja skrócona poniżej)
- Udawany ekran blokady (zegar, tapeta) z widżetem mObywatela:
  - „Legitymacja emeryta: **aktywna ✓**”
  - „Pełnoletnia ✓”
  - Bez imienia, nazwiska i PESEL-u.
- Ochrona przed zrzutem ekranu w formie wizualnej: przesuwająca się poświata i sekundnik. Na zrzucie widać nieaktualny czas.
- Dotknięcie wywołuje symulację Face ID, dopiero potem widać pełny dokument.
- Ustawienia: „Co pokazywać bez odblokowania” z przełącznikami dla każdego dokumentu.
- Kierunek zgodny z europejskim portfelem tożsamości (EUDI): pokazujemy tylko wybrane atrybuty.
- Opcjonalnie ekran zależny od miejsca: w autobusie legitymacja, w aptece e-recepta.

### F7. „Kto zajrzał do moich danych” (~1,5 dnia, do zgłoszenia nr 2)
- Oś czasu: „12.11, Policja, sprawdzenie pojazdu”, „03.11, ZUS, waloryzacja”.
- Każdy wpis ma element F5 z podstawą prawną i jednym zdaniem „dlaczego mogli”.
- Przycisk „Nie rozpoznaję tego” prowadzi do zgłoszenia przez „Bezpiecznie w sieci”.

---

## 4. Macierz ocen

Wynik = Oryginalność×0.3 + Potencjał×0.3 + Wykonalność×0.2 + Koszt×0.2 (koszt: 10 = szybko zbudować)

| Funkcja | Oryg. | Potencjał | Wykon. | Koszt | **Wynik** |
|---|---|---|---|---|---|
| F2. Kto do mnie dzwoni | 9 | 9 | 8 | 8 | **8.6** |
| F3. Ktoś mnie naciska | 8 | 8 | 9 | 9 | **8.4** |
| F5. Podstawa prawna ✓ | 7 | 7 | 10 | 10 | **8.2** |
| F6. Okaż, nie pokaż (⭐ wybór Adriana jako główna) | 7 | 8 | 9 | 8 | **7.9** |
| F4. Pełnomocnictwo + BLIK | 8 | 8 | 7 | 6 | **7.4** |
| F1. Persona Halina | 5 | 8 | 9 | 8 | **7.3** |
| F7. Kto zajrzał do danych | 7 | 7 | 8 | 7 | **7.2** |
| Zdjęcie pisma z ZUS | 4 | 7 | 8 | 7 | 6.3 |

### Skreślone
- Zdjęcie pisma: benchmark już wyjaśnia pisma.
- Kalendarz świadczeń i „lista gończa” terminów: robi to już sekcja „Do załatwienia”.
- Tryb offline: nie widać go w klikalnym demo.
- Sieć zaufanych pomocników: za dużo pracy jak na ten termin.
- Próba generalna przed urzędem: to dalej czat, za blisko benchmarku.

### Dzika karta (jeden statyczny ekran „W przyszłości”)
- mObywatel przez zwykły telefon: głosowy asystent dla seniorów bez smartfona.
- Odbiór nowego dowodu w paczkomacie InPost po potwierdzeniu mDowodem. Wymaga zmiany prawa, więc pokazujemy, który przepis trzeba by zmienić.
- Wygrywa, jeśli jury bardziej myśli o wykluczeniu cyfrowym niż o interfejsie.

---

## 5. Podział na zgłoszenia

| Zgłoszenie | Zawartość | Kategoria konkursu |
|---|---|---|
| **1. „Okaż, nie pokaż”** (GŁÓWNE) | Sekcja 3 (E1–E4, a E5/E6 jeśli starczy czasu) + F5 + persona Halina jako przykład z legitymacją emeryta | Prywatność i kontrola danych + seniorzy |
| **2. „Kto do mnie dzwoni?”** (opcjonalne) | F2 w wersji minimalnej + F3, na tym samym kodzie | Seniorzy i dostępność |

- Persona Halina zostaje, ale jako **przykład użycia** podglądu (legitymacja emeryta w autobusie), a nie osobny temat.
- Dla kontrastu w demo można pokazać też personę Kacpra (legitymacja studencka) z benchmarku.

---

## 6. Plan na ostatnie dni ⚠️

Dziś jest 27.11, a termin mija **30.11**.

| Dzień | Zakres |
|---|---|
| **Pt 27.11 (wieczór)** | Fork benchmarku, deploy na Netlify lub Vercel, dodanie persony Halina (dane + legitymacja emeryta) |
| **Sob 28.11** | **E1 ekran blokady + E2 szybkie okazanie** (karty, pełny ekran, hologram, zegar z sekundami, QR + Face ID) |
| **Nd 29.11** | **E3 ustawienia poziomów z podglądem na żywo + E4 zabezpieczenia** + F5 podstawa prawna + przełącznik „Pokaż, jak to działa” |
| **Pn 30.11** | Rano: dopracowanie, E5 lub E6, jeśli starczy czasu, ewentualnie minimalne F2 + F3 jako zgłoszenie 2. Po południu: testy na telefonie, opis zgłoszenia, **wysyłka przed północą** |

- Minimum, które musi działać: **E1 + E2 + E3**. To samo w sobie jest kompletną historią.
- Zgłoszenie 2 tylko wtedy, gdy zgłoszenie 1 będzie gotowe w niedzielę wieczorem.

---

## 7. Technika (tylko frontend)

- **Baza:** fork benchmarku (ZIP z https://mobywatel.ai/pobierz/mobywatel-ai.zip, licencja MIT). Dzięki temu zostaje jego wygląd i persony. Trzymamy się jego stacku.
- **Scenariusze:** pliki JSON (`scenarios/halina-zus-real.json`, `halina-spoof.json`, `pelnomocnictwo.json`) obsługiwane przez prostą maszynę stanów (ekran → krok → opóźnienie → audio).
- **Audio:** pliki mp3 z ElevenLabs w `/public/audio/`, odtwarzane przy krokach scenariusza.
- **Parametry w URL:** `?osoba=halina`, `?demo=dual`, `?tech=1` (przełącznik „Pokaż, jak to działa”).
- **Deploy:** Netlify albo Vercel. Link musi działać bez logowania, także na telefonie jurora.
- **Wymagania:** działa na telefonie (375 px) i na desktopie (ramka telefonu na środku + panel reżysera z boku).

### Opis architektury docelowej (na slajd lub ekran „Architektura”)
```
Mowa seniora → ElevenLabs Scribe (STT, PL)
            → Bielik 11B v3 (agent z narzędziami; CloudFerro Sherlock / Cyfronet, API zgodne z OpenAI)
                ├─ szukaj_przepisu → MCP polskie-prawo / API ELI Sejmu
                ├─ oblicz_oplate
                ├─ platnosc_blik → ePłatności mObywatel
                └─ weryfikuj_polaczenie → rejestr połączeń urzędów + baza DNO w UKE
            → PLLuM „wychowany” (kontroler: czy odpowiedź wynika z przepisu?)
            → ElevenLabs TTS (spokojny głos urzędowy)
```
- **Podział ról modeli:** Bielik przygotowuje odpowiedź, PLLuM ją sprawdza. Dwa polskie modele pilnują się nawzajem.
- **Suwerenność:** Bielik na polskiej chmurze (CloudFerro), więc dane seniora nie wyjeżdżają z kraju.

---

## 8. Do sprawdzenia przed wysyłką ✅

- [ ] Podgląd nigdzie nie pokazuje PESEL-u, numeru dokumentu ani adresu (również w makietach i na zrzutach do opisu)
- [ ] Hologram działa na telefonie (na iOS `DeviceOrientationEvent` wymaga zgody po dotknięciu) i ma animację zastępczą
- [ ] Kwota 17 zł i zwolnienie dla rodziny przy pełnomocnictwie (ustawa o opłacie skarbowej)
- [ ] Numery artykułów i linki ELI/ISAP w każdym elemencie F5
- [ ] Dane ZUS w personie: nazwa oddziału i wygląd nowej legitymacji emeryta (wydawana od 13.07.2026)
- [ ] Brak prawdziwych danych osobowych, numerów telefonów czy PESEL-i (wszystko fikcyjne, jak w benchmarku)
- [ ] Wyraźna informacja, że to koncepcja, a nie oficjalna aplikacja (jak w benchmarku)
- [ ] Prototyp otwiera się bez logowania na telefonie z Androidem i iOS
- [ ] Audio nie odtwarza się samo bez gestu (blokady przeglądarek). Pierwszy dźwięk po dotknięciu.
- [ ] Opis zgłoszenia: problem (spoofing i oszustwa na seniorach) → rozwiązanie → czym różni się od benchmarku → polskie technologie

---

## Źródła
- mObywatel Challenge: https://mobywatel.ai/ · persony: https://mobywatel.ai/prototyp
- MCP polskie-prawo: https://glama.ai/mcp/servers/umowyai/polskie-prawo
- BLIK w mObywatelu: https://bank.pl/juz-566-tysiecy-platnosci-zrealizowano-blikiem-w-mobywatelu/
- Obowiązki operatorów, CLI spoofing: https://e-prawnik.pl/artykuly/przedsiebiorcy-telekomunikacyjni-musza-aktywnie-przeciwdzialac-oszustwom-telefonicznym.html
- UKE i numery tylko przychodzące: https://spidersweb.pl/2024/02/uke-operatorzy-spoofing-rozwiazanie.html
- „Bezpiecznie w sieci” w mObywatelu: https://android.com.pl/tech/981513-5-funkcji-mobywatela-mniej-znanych/
- Bielik na CloudFerro: https://docs.cloudferro.com/en/latest/sherlock/What-is-Sherlock-on-CloudFerro-Cloud.html
- Bielik w Cyfronecie (PLGrid): https://docs.cyfronet.pl/x/VgDPDQ
- PLLuM w trzech wariantach: https://www.polskieradio.pl/395/7789/Artykul/3552474,polands-nask-launches-larger-safer-pllum-ai-model
- ElevenLabs, polski speech-to-text: https://elevenlabs.io/speech-to-text/polish
