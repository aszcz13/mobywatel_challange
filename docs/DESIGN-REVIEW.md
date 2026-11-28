# DESIGN-REVIEW: "Okaż, nie pokaż" (mObywatel Challenge)

Audyt przed jury. Metoda: design-critique + accessibility-review (WCAG 2.1 AA) + ux-copy + creative direction.
Zrzuty (390x844 rama, 1440x900, 375x812): `/tmp/claude-0/-home-user-mobywatel-challange/16248be6-2d70-5a98-992e-19042e4833d5/scratchpad/ux/` (montaże `s1..s11.png`, skrypty `cap.js`, `cap2.js`).
Zasada podziału: każdy implementator dotyka tylko swoich plików. Priorytety: P0 = widoczne dla jury w 60 s demo lub błąd treści, P1 = wyraźny wzrost jakości, P2 = szlif.

---

## 0. Ocena ogólna (co działa, co boli)

**Działa (nie ruszać):** ekran blokady z szklanymi kartami i zielonym "Ważny/Aktywna" to najmocniejszy kadr. Karta okazania (turkus, wielkie AKTYWNA, żywy zegar) jest czytelna z metra. Porównanie "Dziś vs z podglądem" (14,0 s vs 2,0 s) to świetny dowód. Wynik rozmowy (zielony/czerwony/żółty/szary) ma jasną semantykę kolorów. Widok dwóch telefonów jest efektowny. Tryb mobilny (bez ramki) działa.

**Boli (kolejność wg wpływu na jury):**
1. Pasek domowy (`.homebar`, białe/czarne 134x5) rysuje się NA treści i przekreśla przełącznik poziomów w Ustawieniach ("Status" wygląda na przekreślony). Widoczne na każdym ekranie z przewijaniem.
2. Trzy różne przyciski "wstecz": kółko 40px z cieniem (Ustawienia), goły szewron bez tła (Zabezpieczenia, Historia, Architektura, Przyszłość), kółko z napisem w pasku (Dokument, Dlaczego tak?). Trzy style nagłówka: duży tytuł z lead (Ustawienia/Zabezpieczenia), tytuł w pasku (Dokument), eyebrow 12px + h1 (Historia).
3. Ustawienia: żywa makieta jest za mała (ok. 150px szerokości) i spycha suwak poniżej zgięcia. To "hero" prototypu, a jury widzi go jako ilustrację.
4. Rozmowa: arkusz wyniku jest biały i pusty ("Sprawdzam połączenie...") przez ~4 s na ciemnym ekranie. Wygląda jak błąd renderowania. Przycisk "Ktoś mnie naciska" jest widoczny przy każdym werdykcie, także zielonym, i arkusz go zasłania na czerwonym.
5. Pigułki trybu technicznego (`.tech-pill`) są monospace, ciemne, 11px: obcy język wizualny, niski kontrast strzałek (`--ink3` na ciemnym tle ok. 2,6:1).
6. Etykiety 11 do 12px (zakładki dolne, eyebrow, hinty panelu reżysera, "Pełne dane po odblokowaniu") dla persony 76 lat. Cel seniorski: minimum 13px dla treści pomocniczej, 15px dla treści.
7. Niespójna terminologia: "podgląd" / "Podgląd na ekranie blokady" / "Co widać bez odblokowania" / "okazanie" / "pokaż" / "Historia okazań" / "zrzut" / "Test zgodności czasu".

---

## 1. Kierunek projektowy (obowiązuje wszystkie grupy)

Hasło: **"spokojna pewność"**. Wysoki kontrast, mało kolorów, jeden ruch na ekran, duże cele dotykowe. Czerwień `#dc143c` tylko dla akcji głównej i marki; semantyka (zielony/bursztyn/czerwony) tylko dla statusów.

### 1.1 Skala typograficzna (Inter, `--sans`), jedna na całą aplikację

| Token | px / line-height / waga | Użycie |
|---|---|---|
| `--t-hero` | 44/48/800, letter-spacing -.02em | AKTYWNA, zegar okazania, "Ważny" na blokadzie (28/32 na blokadzie, patrz LOCK) |
| `--t-h1` | 30/34/800, -.015em | Tytuł ekranu (wszystkie ekrany wewnętrzne) |
| `--t-h2` | 22/28/700 | Tytuł karty/sekcji, tytuł arkusza |
| `--t-h3` | 18/24/700 | Wiersz główny listy, nazwa dokumentu |
| `--t-body` | 16/24/500 | Treść (minimum dla Haliny) |
| `--t-body-s` | 14/20/500 | Opis wtórny, hint (nigdy poniżej) |
| `--t-cap` | 13/18/600 | Etykieta, pigułka, zakładka dolna, eyebrow |
| `--t-mono` | 12/16/500 mono | Wyłącznie kody/numery w trybie technicznym |

Zasady: zakaz 11, 11.5, 12, 12.5, 13.5, 15.5 px na treści (zamienić na 13 lub 14). Eyebrow: 13px, uppercase, letter-spacing .06em, kolor `--ink2` (nie `--ink3`). Cyfry zegarów: `font-variant-numeric: tabular-nums`. `text-wrap: balance` na h1/h2, `text-wrap: pretty` na akapitach.

### 1.2 Skala odstępów (siatka 4 px)

`--s-1:4 --s-2:8 --s-3:12 --s-4:16 --s-5:20 --s-6:24 --s-8:32 --s-10:40`. Marginesy ekranu: 20px poziomo (jedna wartość wszędzie; dziś 16/18/20/24). Odstęp między kartami: 12px. Wewnątrz karty: 16px (20px dla kart hero). Odstęp sekcji: 28px. Pierwszy element pod status barem: `padding-top: 56px` na wszystkich ekranach z jasnym tłem.

### 1.3 Promienie

`--r-xs:8` (pigułki techniczne), `--r-sm:12` (pola, wiersze), `--r-btn:16` (przyciski; dziś 14), `--r-card:24` (karty; dziś 22), `--r-sheet:28px 28px 0 0` (arkusze; dziś 30), `--r-pill:999`. Usunąć 9/10/18/20 gdzie to nie okręgi.

### 1.4 Cienie (trzy poziomy, jedno źródło światła z góry)

- `--sh-1: 0 1px 2px rgba(17,18,22,.06), 0 4px 12px -6px rgba(17,18,22,.14)` karty na szarym tle
- `--sh-2: 0 2px 4px rgba(17,18,22,.06), 0 14px 32px -14px rgba(17,18,22,.28)` karty uniesione, przyciski primary (kolor: czerwień `rgba(220,20,60,.35)`)
- `--sh-3: 0 24px 60px -20px rgba(10,12,18,.5)` arkusze, toast, makieta telefonu
Zastąpić dzisiejszy `--shadow-soft`.

### 1.5 Ruch

- Krzywa: `--ease: cubic-bezier(.22,.9,.24,1)` (jest). Dodać `--ease-spring: cubic-bezier(.34,1.56,.64,1)` tylko do "pojawienia się statusu" (check, pigułka).
- Czasy: mikro 120 ms (press `scale(.97)`), standard 240 ms, ekran 320 ms (jest), hero 600 do 900 ms (wejście kart blokady, hologram).
- Wejście list: stagger 60 ms, max 5 elementów, `translateY(10px)+opacity`.
- `prefers-reduced-motion`: wszystko do opacity 120 ms, hologram i tło statyczne.
- Press state na KAŻDYM przycisku/karcie: `:active { transform: scale(.97); transition: transform 120ms }`.

### 1.6 Kolor: reguły

- Tło aplikacji `--bg #f2f3f7`, karta `#fff`, tekst `--ink #111216`, tekst wtórny `--ink2 #5f6270` (7,0:1 na białym, OK), `--ink3 #8b8e9a` (3,2:1: TYLKO ikony i dekoracje, nigdy tekst).
- Czerwień marki: jeden przycisk primary na ekran; focus ring `2px #dc143c`, offset 2px (jest; dodać biały obrys `0 0 0 4px #fff` na ciemnych tłach).
- Semantyka: OK `#1f7a3a` na jasnym (kontrast 5,4:1; dziś `#2e7d32` 5,1:1 OK), na ciemnym `#6ee7a0`. Ostrzeżenie bursztyn `#8a5200` na `#fff3df` (6,1:1). Błąd `#b30f30`.
- Ciemne ekrany (blokada, okazanie, rozmowa): tekst główny `#fff`, wtórny `rgba(255,255,255,.82)` (nie .6; dziś kilka .5 do .6 daje poniżej 4,5:1), pigułki `rgba(255,255,255,.16)` z obrysem `rgba(255,255,255,.28)`.
- Żółty werdykt rozmowy: tekst na bursztynie ciemny `#2a1c00` (jest ok), nie biały.

### 1.7 Komponenty wspólne (jedna definicja w BASE, reszta tylko używa)

- **Nagłówek ekranu wewnętrznego** (`.hdr`): przycisk wstecz 44x44, tło `#fff`, `--sh-1`, ikona szewron 24px (dla ekranów jasnych); w ciemnych (`call-why`, `lockdown`) wariant `.hdr--dark` tło `rgba(255,255,255,.12)`. Pod spodem: eyebrow 13px (opcjonalnie), h1 30/34, lead 16/24 `--ink2` (max 2 linie). Wszystkie ekrany wewnętrzne: Ustawienia, Zabezpieczenia, Historia, Architektura, Przyszłość, Dokument, Dlaczego tak?
- **Przyciski**: wysokość 56px (primary/secondary w dolnej strefie), 48px (wtórne w kartach), min 44px zawsze. Primary: czerwone, tekst 17/600, `--sh-2`. Secondary: biały + `1.5px solid var(--hair)`. Destructive: `--red-wash` + tekst `--red-dark`. Ghost link: 16px podkreślony, min-height 44px (dziś "Dlaczego to widzę?" ma ok. 20px wysokości trafienia).
- **Karta**: `#fff`, `--r-card`, `--sh-1`, padding 16/20, bez obramowań.
- **Pigułka**: 13/18/600, padding 5x10, `--r-pill`.

---

## 2. Niespójności między ekranami (do wyrównania wg grup)

| Element | Gdzie | Problem | Właściciel |
|---|---|---|---|
| Wstecz | Ustawienia (kółko 40), Bezpieczeństwo/Historia/Architektura/Przyszłość (goły szewron ok. 24), Dokument (kółko 40 + etykieta), Dlaczego tak? (kółko z cieniem, ciemne) | 3 style, 3 rozmiary, część poniżej 44px | BASE definiuje `.hdr`/`.hdr-back`; SETTINGS, SECURITY, APP, CALL przepinają |
| Nagłówek | Ustawienia (h1+lead), Historia (eyebrow+h1+lead), Dokument (tytuł w pasku), Home (powitanie), Docs (h1+lead) | Różne wysokości i marginesy, rozmiary h1 26/30/32/36 | BASE token, grupy stosują |
| Karty | ap-tile (home), sc-card, st-card, lk-card | Różne promienie 18/20/22 i cienie | BASE |
| Przyciski | `.btn-primary` 14px promień, `.ap-btn-xl`, `.st-btn-big`, `.cl-btn`, `.dr-btn` | 5 rodzin, różne wysokości | BASE |
| Język "okazania" | Karta: "Pokaż kontrolerowi"; Historia: "Historia okazań"; Blokada: "Dowód/Legitymacja"; Settings: "Podgląd" | Patrz słownik w sekcji 9 | wszyscy |
| Tryb tech | Pigułki mono ciemne vs reszta jasna | Obcy styl, FAB "Architektura" nachodzi na treść | BASE |
| Arkusze | Biały pusty arkusz rozmowy vs arkusz BASE | Dwa systemy | CALL używa wzorca BASE |

---

## GROUP BASE: `app/css/base.css`, `app/js/ui.js`, `app/js/director.js`, `app/index.html`

**B1 (P0). Pasek domowy nachodzi na treść.** Ekrany: Ustawienia (przekreślony przełącznik "Status"), Zabezpieczenia, Historia, Architektura (tekst pod paskiem). Fix w `base.css`: dodać pod `#screen` pseudo-warstwę `.phone::after { content:""; position:absolute; left:0; right:0; bottom:0; height:34px; z-index:59; pointer-events:none; background:linear-gradient(to top, var(--fade-bottom,#f2f3f7) 35%, transparent) }`; zmienna `--fade-bottom` ustawiana przez `applyChrome` zależnie od `data-layer`/`data-screen` (jasne ekrany `#f2f3f7`, `lock`/`present`/`call` `transparent`: dla nich `.phone[data-layer="os"]::after, .phone[data-screen="lock"]::after, .phone[data-screen^="present"]::after {display:none}`). Dodatkowo `.screen` ma `scroll-padding-bottom: 40px`, a każdy wewnętrzny ekran `padding-bottom: 48px` (zakomunikować grupom). Mimo to pasek ma mieć kolor `rgba(17,18,22,.85)` na jasnych i `rgba(255,255,255,.9)` na ciemnych.

**B2 (P0). Wspólny nagłówek ekranu.** Dodać do `base.css` klasy `.hdr`, `.hdr-back` (44x44, `border-radius:50%`, `background:#fff`, `box-shadow:var(--sh-1)`), `.hdr-eyebrow` (13/18/600 uppercase `.06em` `--ink2`), `.hdr-title` (30/34/800, `text-wrap:balance`, margin `12px 0 8px`), `.hdr-lead` (16/24 `--ink2`, `max-width: 32ch`), `.hdr--dark`. Padding ekranu: `56px 20px 0`. Grupy przepinają swoje `.st-back/.sc-back/.ap-iconbtn` na `.hdr-back` (patrz grupy). Ustawić globalnie `.hdr-back:active{transform:scale(.94)}`, `aria-label="Wstecz"`.

**B3 (P0). Tokeny.** Wprowadzić tokeny z sekcji 1 do `:root` (typografia `--t-*` jako gotowe klasy `.t-hero .t-h1 .t-h2 .t-h3 .t-body .t-body-s .t-cap`, odstępy `--s-*`, promienie, cienie `--sh-1..3`, ruch). Zmienić `--r-card:24px`, `--r-btn:16px`. Nie usuwać starych zmiennych (inne grupy ich używają), tylko zmienić wartości, a `--shadow-soft: var(--sh-1)`.

**B4 (P0). Arkusze, toast, legal card jako jeden język.**
- `.sheet`: `border-radius:28px 28px 0 0`, uchwyt 40x5 `rgba(17,18,22,.2)` margin 8px auto 12px, padding `0 20px 28px`, `--sh-3`, tytuł `--t-h2`. Wejście `translateY(100%)` 360 ms `--ease`; scrim `rgba(10,12,18,.5)` + `backdrop-filter: blur(2px)`. Dodać `role="dialog" aria-modal="true"`, zamknięcie Esc, focus trap prosty (pierwszy przycisk fokusowany), przywrócenie fokusu (`ui.js`).
- `.toast`: top 56px (jest 52), `font 600 15/20`, ikona 20px, czas wyświetlania min. 3200 ms dla treści powyżej 40 znaków (dziś zgłoszenie w Historii znika za szybko), `role="status" aria-live="polite"` na kontenerze (`ui.js`). Dodać wariant `toast-ok` z paskiem po lewej 3px `#5fd38a`.
- `.legal-card` (podstawa prawna w asystencie, rozmowie, ustawieniach): jedna klasa `.legal`: tło `#fff`, promień 20, `--sh-1`, nagłówek eyebrow "PODSTAWA PRAWNA" 13px `--ink2`, tytuł 17/24/700, sygnatura 13px `--ink2` (dziś 12px `--ink3`), link "Otwórz przepis" 15/600 `--blue` z min-height 44px, odznaka "Zweryfikowano w Dz.U. (ELI)" 13/600 `--ok` na `--ok-wash`.

**B5 (P0). Tryb techniczny: pigułki.** Zamiast monospace na `#1b1d24`: `.tech-pill{font:600 13px/18px var(--sans); padding:6px 12px; border-radius:999px; background:rgba(255,255,255,.92); color:#0b2a66; border:1px solid rgba(11,95,214,.25); box-shadow:var(--sh-1)}` na ciemnych ekranach; tylko wartości techniczne (np. `SD-JWT`, `EUDI`) w `<code>` mono 12px. Prefiks ikony 14px (zębatka/chip). Strzałki `.tech-arrow` 14px kolor `#0b5fd6`, nie `--ink3`. Dodać nagłówek paska `Jak to działa`: pierwsza pigułka z etykietą `TECHNOLOGIA` 13px caps. Pływający przycisk "Architektura" (z `security.js`, ale pozycja w base): `bottom: 96px; right: 16px` żeby nie nachodził na przełącznik poziomów, `min-height:48px`, `--sh-2`.

**B6 (P1). Panel reżysera (desktop).**
- Zawężyć wizualnie: tło `#fff` → `rgba(255,255,255,.72)` + `backdrop-filter: blur(18px)`, promień 28, `--sh-3`; wysokość `min(844px, calc(100vh - 64px))` równa ramce telefonu, przewijany wewnątrz z gradientowym maskowaniem dołu (dziś panel urywa się na "Minęło 24 h bez odblokowania" w pół słowa: dodać `mask-image: linear-gradient(#000 90%, transparent)` i `padding-bottom: 24px`).
- Kolejność i grupowanie: dodać na górze sekcję **"Scena demo"** z trzema dużymi przyciskami 48px w jednym rzędzie: "1 Blokada", "2 Okazanie", "3 Ustawienia" (skróty do ekranów), poniżej "Telefon dzwoni", "Zrzut ekranu", "Zgubiony telefon". Obecne `Skróty do ekranów` na końcu panelu są poza ekranem: przenieść order 60 na 15.
- Przyciski: wszystkie `min-height:48px`, tekst 15/600; `primary` czerwone tylko jeden na sekcję. Hint 13px `--ink2` (dziś 12px `--ink3`, kontrast 3,2:1).
- Nagłówek: kicker "NARZĘDZIE PREZENTACJI" zostaje, h2 24/28, podtytuł "Tylko do pokazu, nie jest częścią aplikacji" (zamiast myślnika, patrz copy).
- Persona: przyciski "Halina 76 lat · Siedlce" tekst `.dr-persona-meta` 13px, opacity 1.
- Na mobile (`<=520px`) arkusz panelu: tytuł "Panel reżysera" jest, ale sekcje zbyt gęste: `gap:12px`, karty bez cienia, tylko `border:1px solid var(--hair)`.

**B7 (P1). Tło sceny i ramka.** Dodać delikatne światło za telefonem: `.stage::before{content:"";position:absolute;width:640px;height:640px;left:50%;top:50%;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgba(220,20,60,.12),transparent);pointer-events:none}` (gdy `data-screen=lock` kolor `rgba(88,60,200,.22)`, przejście 600 ms przez zmienną). Ramka: wewnętrzny połysk `box-shadow: inset 0 0 0 1px rgba(255,255,255,.08)`. Stopka `.disclaimer` 13px, kolor `#4a4d59` (dziś ok. 3,0:1).

**B8 (P1). Fokus i dostępność globalnie.** `:focus-visible` na ciemnych ekranach: `.phone[data-layer="os"] :focus-visible, .phone[data-screen="lock"] :focus-visible, .phone[data-screen^="present"] :focus-visible{outline-color:#fff; box-shadow:0 0 0 5px rgba(220,20,60,.9)}`. `html{-webkit-text-size-adjust:100%}`. W `index.html`: `<meta name="theme-color">` zostaje; dodać `<a class="skip-link" href="#screen">Przejdź do treści</a>` (widoczny na fokus). `<main id="screen" aria-live="off">`; router przy zmianie ekranu ustawia fokus na `h1` (to dotknie `router.js`, który nie jest w żadnej grupie: zgłosić jako uwagę, nie robić).

**B9 (P2). Zegar w status barze.** Cel potrójnego tapnięcia (`#sbClock`) ma `title="Zegar"`: zmienić na brak title (tooltip zdradza kolejne wejście). `tabular-nums`.

**B10 (P2). `index.html` meta.** `description` zostaje. Tytuł karty udostępniania: "Okaż, nie pokaż · mObywatel Challenge" (zamiast "mObywatel · Okaż, nie pokaż", żeby nie wyglądało na oficjalną aplikację; spójne ze stopką).

---

## GROUP LOCK+PRESENT: `lock.js`, `present.js`, `lock.css`, `present.css`

### Blokada (hero nr 1)

**L1 (P0). Hierarchia kart.** Dziś "Ważny" 28px zielony jest jedynym akcentem (dobrze), ale poziom 3 (imię, nazwisko, data) i poziom 1 różnią się tylko jedną linijką na dole: jury nie "czuje" skoku prywatności. Fix: 
- `.lk-card--l3 .lk-person`: 17/24/700 biały, `margin-top:10px`, ikona osoby 16px przed tekstem; dodać nad nim linię `border-top:1px solid rgba(255,255,255,.18)` z `padding-top:10px`. 
- Przy poziomie 3 pierwsza karta dostaje obrys ostrzegawczy `box-shadow: inset 0 0 0 1.5px rgba(255,196,87,.55)` i pigułkę w nagłówku "Widoczne dane osobowe" (13px, tło `rgba(255,196,87,.2)`, tekst `#ffd88a`). Poziom 1 tej pigułki nie ma. Efekt: czerwone światełko ostrzegawcze dla poziomu 3, spokój dla poziomu 1.
- Animacja zmiany poziomu: wiersz osoby rozwija się `max-height 0 → 40px` 360 ms `--ease`, `opacity` 0→1 (dziś przebudowa listy skacze).

**L2 (P0). Kontrast i rozmiar tekstów szkła.** `.lk-valid` ("ważna do 14.03.2031") jest ok. 14px, `rgba(255,255,255,.62)`: podnieść do 15px i `rgba(255,255,255,.86)`. Nagłówek karty ("Dowód", "Legitymacja") 14/600 `.82`. Pigułki `.lk-pill` 14px/600 (dziś 14), tło `rgba(255,255,255,.18)`. "Pełne dane po odblokowaniu" (`.lk-lockhint`, 11.5px): 13px/600 `rgba(255,255,255,.88)`.

**L3 (P0). Karta zablokowana ("Podgląd wyłączony zdalnie").** Wygląda jak błąd (przygaszona, bez akcji). Fix: ikona oka-przekreślonego w kółku 40px, tytuł 18/700 "Podgląd jest wyłączony", opis 15/22: "Wyłączony zdalnie 27.11 o 14:02. Odblokuj telefon, żeby go włączyć." (usuwa kropkę-skrót "27.11, 14:02 ·"); przycisk w karcie "Odblokuj i włącz podgląd" 44px białe tło pigułka (to akcja, dziś brak). Karta ma `border:1px solid rgba(255,255,255,.22)`.

**L4 (P0). Podpowiedź odblokowania.** "Przesuń w górę, aby odblokować" 16/600 w dwóch liniach, szewron nad tekstem małe. Fix: tekst jednoliniowy 15/600 `max-width:none; white-space:nowrap`, szewron 20px z animacją `bob` 1,8 s (tylko gdy `!reduced`), przyciski latarka/aparat 52px ale `opacity:.9`. Całość `padding-bottom: 34px` (pasek domowy).

**L5 (P0). Kontekst "Jesteś w autobusie".** Wiersz `.lk-ctx` jest drobny (13px, róż). Zrobić z niego nagłówek karty: ikona w kółku 28px `rgba(255,255,255,.2)`, tekst 14/600 biały, bez różowego koloru (słaby kontrast): copy "Jesteś w autobusie: legitymacja na wierzchu" (dwukropek zamiast myślnika). Karta w kontekście dostaje `transform: scale(1.015)` i `--sh-3`, pozostałe `opacity:.9`.

**L6 (P1). Wejście i "wow".** Przy pierwszym wejściu na `lock`: zegar fade+`translateY(8px)` 500 ms, karty stagger 80 ms (`--i`), ring zielony na karcie rysuje się raz (stroke-dashoffset 100→0, 900 ms) i zostaje. Tło: wolne przesuwanie gradientu 18 s (`background-position`), wyłączone przy reduced-motion. Dodać drugi warstwowy "aurora" blur 80px w kolorze motywu karty na wierzchu (`.lk-card--focus` ustawia `--aura`), zmiana koloru tła 600 ms.

**L7 (P1). Dotknięcie karty = okazanie w 2 s.** Dodać na karcie nakładkę "przytrzymaj" tylko gdy HOLD_MS aktywne: pierścień (jest) powiększyć do 28px i przenieść na prawy górny róg; po sukcesie krótki haptyk wizualny (`scale(.98)→1`, 160 ms) i dźwięk nie. Copy dla czytników ekranu: `aria-label="Legitymacja: Aktywna. Dotknij, aby pokazać kontrolerowi bez odblokowania"` (dziś "Otwórz podgląd bez odblokowania").

**L8 (P2). Pigułki "Emeryt ✓", "Pełnoletnia ✓".** Rodzaj gramatyczny zależny od persony (patrz copy C3). Check ✓ jako znak tekstowy: zamienić na ikonę SVG 14px (spójnie z `.lk-check`), żeby czytnik nie odczytywał "znak wyboru".

### Okazanie (hero nr 2)

**P1 (P0). Test zgodności czasu (zrzut ekranu).** Zrzut ekranu: miniatura "wlatuje" (rotacja, cień) i przykrywa wielkie "AKTYWNA", a panel porównania ma inny język (ciemny, "TEST ZGODNOŚCI CZASU", "ZAMROŻONY/PŁYNNIE" caps 11px). Fix w `present.css`: 
- miniatura ląduje w prawym górnym rogu panelu porównania (nie na tytule): animacja `fly` kończy się na `top: 96px; right: 20px; width: 84px` i dopiero po 600 ms panel wysuwa się (sekwencja: błysk 120 ms → miniatura → panel). 
- Panel: tytuł 22/28/700 "Zrzut ekranu zdradza się sam", kicker 13px "PORÓWNANIE CZASU" (nie "Test zgodności czasu"), wiersze: "Zrzut ekranu" i "Na żywo" jako dwa duże zegary 32/36/800 tabular-nums, etykiety stanu "ZAMROŻONY"/"PŁYNIE" 13/700 w pigułkach (czerwona/zielona) zamiast 11px. Podpis pod spodem: "Zrzut zatrzymał czas na 06:50:44. Dokument na żywo pokazuje 06:51:18. Kontroler od razu widzi różnicę." (wyjaśnia bez żargonu i z jedną liczbą w zdaniu); przycisk "Zamknij porównanie" 56px.
- Tło panelu `#12141b` → `rgba(14,18,24,.94)` + blur, promień górny 28.

**P2 (P0). Blok "CO WIDZI KONTROLER".** Najlepszy pomysł ekranu, ale mały i szary. Dodać wizualny dowód: pod tytułem "Bez danych osobowych" trzy skreślone pigułki "PESEL", "adres", "numer dokumentu" (13px, `text-decoration: line-through`, `rgba(255,255,255,.7)`) i jedna zielona "status ✓". Kicker 13px. Karta: `background: rgba(255,255,255,.14)`, `border: 1px solid rgba(255,255,255,.26)`, promień 24.

**P3 (P0). Zegar żywy (06:50:42) i "NA ŻYWO".** Zegar 44/48/800 tabular-nums (dziś ok. 36), pigułka "NA ŻYWO" z pulsującą kropką (opacity .4↔1, 1,2 s). Pod zegarem tekst pomocniczy 14/20 (dziś 13, 2 linie): "Zrzut ekranu zatrzymuje ten czas. Kontroler od razu to zauważy." (zdanie rozbite, bez myślnika).

**P4 (P1). AKTYWNA.** Ma być największym elementem: `font:800 clamp(52px,17vw,64px)/1`. Obok ✓ kółko 40px w białym obrysie (nie znak tekstowy). Hologram: pasmo światła co 6 s (`@keyframes sheen`), nie ciągłe; przy reduced-motion statyczne. Linia "STATUS DOKUMENTU" 13px.

**P5 (P1). Kod QR.** Ekran ma jasną, wielką ramkę QR (dobry) ale tytuł "Pokaż kontrolerowi" duplikuje funkcję przycisku. Fix: tytuł "Kod do weryfikacji" 30/34; podtytuł "Legitymacja emeryta" 17; pod QR odliczanie jako pasek postępu 6px (zamiast kółka 40px z liczbą 59, które wygląda jak licznik powiadomień), tekst "Kod ważny jeszcze 59 s. Potem odświeży się sam." 15/22. Dwa akapity na dole połączyć w jeden z pogrubieniem: "**Nikt jeszcze nie zeskanował kodu.** Kontroler zobaczy tylko status i uprawnienie." Przyciski `×` w prawym górnym rogu 44x44 (jest 40) z `aria-label="Zamknij"`.

**P6 (P1). Przycisk główny.** "Pokaż kod QR do weryfikacji" biały 56px: dobrze, dodać `--sh-2` i ikonę 24px; podpis legitymacji w stopce (`LEGITYMACJA · LEGITYMACJA ·`) 11px caps ucina się na prawej krawędzi: usunąć lub ustawić `mask-image` fade po obu stronach i `opacity .5` (dekoracja, `aria-hidden`).

**P7 (P2). Karta Kacpra (student, `img:null`).** Sprawdzić czy motyw `student` ma analogiczny hologram; upewnić się, że gradient fioletowy utrzymuje kontrast 4,5:1 dla 13px tekstów (`rgba(255,255,255,.82)` minimum).

---

## GROUP SETTINGS: `settings.js`, `settings.css`

**S1 (P0). Makieta na żywo jako bohater.** Dziś makieta ma ok. 150x330 px i leży nad zgięciem, a suwak poziomów jest pod zgięciem: żeby zobaczyć efekt zmiany trzeba przewijać. Fix:
- Układ "sticky": `.st-live{position:sticky; top:0; z-index:5; margin:0 -20px; padding:56px 20px 12px; background:linear-gradient(#f2f3f7 80%, rgba(242,243,247,0))}` z makietą 168px szerokości (wysokość 360) wyśrodkowaną i kartami w niej NAJWIĘKSZYMI możliwymi: wewnętrzne teksty min 8px proporcjonalnie (obecnie tekst w makiecie ok. 5px i nieczytelny). Zmniejszyć marginesy białej karty tła makiety (dziś 36px dookoła).
- Pod makietą od razu (w polu widzenia 844px) dla pierwszego dokumentu: nazwa + segment 4 poziomów (min-height 48px, font 15/600). Resztę dokumentów przewija się pod sticky makietą.
- Zmiana poziomu: karta w makiecie "pulsuje" (`scale(1.04)`, 240 ms) i dodaje się wiersz osoby z animacją max-height (spójnie z L1). Nowy wiersz podświetlony na `rgba(220,20,60,.12)` 700 ms (efekt "co się pojawiło").
- Zrobić etykietę nad makietą `● Tak wygląda ekran blokady` (13/600) zawsze w tej samej linii; na poziomie 3 zamienia się na `● Widoczne dane osobowe` bursztynowo (spójnie z L1).

**S2 (P0). Przełącznik poziomów.** `Ukryty | Status | Imię | Dane` na szarym pasku, aktywny biały: czytelny, ale (a) przekreśla go pasek domowy (B1), (b) etykiety krótkie ("Imię", "Dane") mylą. Zmienić etykiety w UI na pełne dwuliniowe: "Ukryty / Sam status / Status i imię / Status i dane" przy szerokości 4 kolumn niemożliwe: użyć 2x2 (siatka) lub pionowej listy z opisem. Zalecane: **pionowa lista kart-radio** (4 wiersze 56px: nazwa 16/600 + opis 14/20 `--ink2`, zaznaczony ma obrys 2px `--red` i ✓). Dane z `MO.data.LEVELS` (name, desc). Role: `role="radiogroup"`, strzałki zmieniają wartość.

**S3 (P0). Nagłówek.** Użyć `.hdr` z BASE (B2). Tytuł "Podgląd na ekranie blokady" (nie "Co widać bez odblokowania": skraca się do h1 w 2 linie zamiast 3 przy 30px), lead: "Wybierz, co zobaczy osoba, która weźmie Twój telefon. Makieta zmienia się od razu." (zdanie z podmiotem; dziś "ktoś, kto weźmie" jest ok, ale "Ustaw" brzmi nakazowo).

**S4 (P0). Onboarding Bielika.** (a) Nagłówek czatu: podtytuł "Asystent · model działa w polskiej chmurze" zawija się w 2 linie i dotyka przycisku wstecz: skrócić do "Asystent · polska chmura", 13px. (b) Pole mikrofonu `Dotknij i powiedz` OK, dodać pod spodem napis alternatywny "albo wybierz odpowiedź poniżej" (dziś chipsy wiszą nad mikrofonem bez związku). (c) Bąbelki: bot biały, 16/24, promień 20 z rogiem 6 przy nadawcy; użytkownik czerwony `--red` biały tekst (dziś: sprawdzić, na zrzucie odpowiedź użytkownika nie widoczna, ale skrypt zakończył się propozycją), spójnie z primary. (d) Karta "Propozycja Bielika": wiersz "Dowód → Status · Pełnoletnia ✓" łamie się w 2 linie; zmienić wartości na pigułki 14px bez ✓ w tekście, szerokość `fit-content`, wiersz `justify-content:space-between` i `gap:12px`. Przyciski "Zastosuj" (56px, primary) / "Zmienię sam" (56px, secondary): jest dobrze, odstęp 12px.
  (e) Typing indicator: 3 kropki 8px, 1,2 s.

**S5 (P1). Karta "Podstawa prawna" w czacie** używa B4 `.legal`. W S4 zostaje tylko wywołanie.

**S6 (P1). Dokumenty w liście:** karta dokumentu (ikona 40px, nazwa 18/700, "Ważna do 14.03.2031" 14/20) + segment. Dodać po prawej aktualny poziom jako pigułkę ("Sam status") żeby lista dawała przegląd bez interakcji.

**S7 (P2). Tryb tech w Ustawieniach.** Pigułki techniczne pod makietą (B5) w jednym rzędzie z zawijaniem, nie nad przełącznikiem; FAB "Architektura" nie może go zasłaniać (B5).

---

## GROUP SECURITY: `security.js`, `security.css`

**SC1 (P0). Nagłówki wszystkich czterech ekranów** (Zabezpieczenia, Historia, Architektura, Przyszłość) przepiąć na `.hdr` z BASE: przycisk wstecz kółko 44px zamiast gołego szewronu; eyebrow 13px ("Ustawienia bezpieczeństwa" zostaje, ale 13px `--ink2`); h1 30/34. Dziś eyebrow ma ok. 12px `--ink3` (kontrast poniżej 4,5:1).

**SC2 (P0). Zabezpieczenia: kolejność i waga akcji.** Dziś pierwsza karta to "Podgląd znika po 24 h" z wyłącznikiem "Zawsze włączone" (zielony, nieaktywny wygląd aktywnego: mylące), a krytyczna akcja "Zgubiony telefon" jest druga. Fix: karta "Zgubiony lub skradziony telefon" pierwsza, wyróżniona (`border:1.5px solid rgba(220,20,60,.28)`, ikona w czerwonym kółku 44px), przycisk "Wyłącz podgląd teraz" 56px primary czerwony (copy krótszy niż "Zgubiony telefon: wyłącz podgląd"); poniżej hint "Możesz to zrobić też w mObywatelu na innym telefonie albo na gov.pl." 14/20 `--ink2` (dziś wyśrodkowany 13px). Przełącznik "Zawsze włączone" zamienić na wiersz informacyjny (ikona kłódki + tekst "Automatyczne wygaszanie: zawsze włączone", bez przełącznika, bo nie da się go wyłączyć: wygląda jak błąd interfejsu).

**SC3 (P0). Historia okazań.** Dobry układ osi czasu. Fixy: (a) liczba "4" 40px w kapsule: dodać słowo "razy w 7 dni"? Nie: dane są proste, zostaje "4 sprawdzenia · zawsze tylko status, bez PESEL-u i adresu" ale zmienić na dwie linie: liczba 44/48/800 `--red`, obok 16/24 "sprawdzenia w tym tygodniu" i pod spodem 14/20 `--ink2` "Za każdym razem tylko status, nigdy PESEL ani adres." (b) Wpisy: godzina 14px `--ink2` tabular-nums, nie niebieska/zielona kropka bez legendy: dodać legendę 2 pozycje nad listą ("● Kod QR", "● Podgląd na ekranie blokady") albo zamienić kropki na małe ikony 16px (kod QR / oko) z `aria-label`. (c) Pigułki "Kod QR", "Legitymacja": 13px, kontrast ok. (d) Przycisk "To nie ja" ("unknown") 48px secondary, jest ukryty niżej: pokazać pod licznikiem jako link 16/600 `--blue` "Rozpoznajesz to sprawdzenie? Zgłoś nieznane".

**SC4 (P0). Architektura.** (a) Pigułka "Polskie modele, polska chmura" jest ciemna i wisi bez związku: zamienić na jasną pigułkę z flagą 18px, 14/600, tło `#fff`, `--sh-1`. (b) Diagram krok 1/2 ma dobry kontrast; etykieta między kartami "podpisane atrybuty · SD-JWT" zlewa się: pigułka `.tech-pill` (B5), strzałka 2px niebieska. (c) Segment w karcie kroku 2 (Ukryty/Status/Imię/Dane) jest dekoracją, a wygląda na klikalny: dodać `pointer-events:none` i `aria-hidden="true"` oraz drobny podpis "Przykładowy wybór". (d) Dolne dwie karty (kłódka, QR) są przycięte pod zgięciem: `padding-bottom: 48px`, przewijanie działa, ale pasek domowy (B1).

**SC5 (P1). Przyszłość.** Karty "W przyszłości" z żółtą pigułką: `font 13/18/700`, tło `--warn-wash`, tekst `--warn` (kontrast 6,1:1). Tytuły 18/24/700, opis 15/22 (dziś 16/24 z `--ink2`: OK, zostawić 16). Ikony w kolorowych kółkach 44px spójne z hub ap-tile (te same tinty). Dodać na końcu karta CTA "Zobacz, jak to działa dziś" → `MO.router.go('lock')` (przycisk secondary 56px), żeby ekran nie był ślepą uliczką.

**SC6 (P1). Arkusze** "Zgubiony telefon" i "Zgłoś": użyć wzorca BASE B4; tytuł 22/28; przycisk potwierdzenia 56px, anuluj 56px secondary; treść kończyć pytaniem: tytuł "Wyłączyć podgląd na ekranie blokady?", opis "Nikt nie zobaczy dokumentów, dopóki nie odblokujesz telefonu.", przyciski "Wyłącz podgląd" / "Anuluj" (czasownik, nie "OK").

**SC7 (P2). Stan wyłączony** (`pvKey`): po wyłączeniu podgląd przeprowadza `MO.router.rerender()`: animacja zmiany (fade 200 ms) zamiast skoku; zielony baner "Podgląd jest wyłączony" z przyciskiem "Przywróć podgląd" 56px.

---

## GROUP APP: `app.js`, `app.css`

**A1 (P0). Nagłówek i wstecz.** "Dokument" (pełny dokument): przycisk wstecz i oko są kółkami 40px z różnych bibliotek (`.ap-iconbtn`): ujednolicić do `.hdr-back` 44px (B2), oko 44px, `aria-pressed` + `aria-label` zmieniane ("Ukryj dane"/"Pokaż dane"). Tytuł w pasku "Dokument" zostaje 17/600 (ekran szczegółu, nie h1).

**A2 (P0). Pełny dokument (Face ID).** Po Face ID karta okazuje PESEL, numer i adres otwartym tekstem: dobrze dla zasady "tylko Ty". Fixy: (a) wiersze danych: etykieta 13/18/600 `--ink2`, wartość 18/24/700 (dziś ok. 17/semibold, ale etykiety 12px); (b) "Te dane widzisz tylko Ty. Na ekranie blokady ich nie ma." jako pigułka z kłódką w stałej pozycji NAD kartą z danymi (dziś mała notka pod listą, ucięta przez zakładki), 14/20; (c) widoczny licznik "Dane znikną za 30 s" (auto-ukrycie) jako pasek 4px pod kartą: realna ochrona i dobry sygnał dla jury, gdy `hidden` toggle nie jest użyty (zachowanie: po 30 s `hidden=true`, toast "Ukryto dane"). Jeśli czas nie mieści się: tylko UI + 30 s timer w `mount`.

**A3 (P0). Home.** (a) Przełącznik Prosty/Pełny w pasku obok logo konkuruje z marką i nie ma etykiety: zmienić na "Tryb: Prosty | Pełny" z tytułem pod spodem, lub (wygodniej) przenieść do sekcji "Więcej"; minimalnie: `aria-label="Tryb wyświetlania"` + 44px wysokości. (b) Kafelki 2x2: ikony 56px w kolorowych kafelkach, teksty 20/26/700 (dziś ok. 20, 3 linie "Co widać na ekranie blokady"): skrócić do "Podgląd na ekranie blokady" (2 linie przy 20px nie mieści się; użyć 18/24). (c) Mikrofon 86px czerwony z podpisem "Powiedz, czego potrzebujesz" 16/600: dobry; dodać pulsujący pierścień 2 s (stop przy reduced-motion). (d) Zakładki dolne: etykiety 12px → 13px, ikony 26px, aktywna czerwona z kropką; każda zakładka min 64x56. Zakładka "Podgląd" prowadzi do `settings`: etykieta zgodna ze słownikiem (sekcja 9).

**A4 (P0). Lista dokumentów (docs).** Karty-stos (mDowód, Legitymacja, Prawo jazdy) są efektowne, ale: "Legitymacja emeryta" 22px na zielonym i "mPrawo jazdy kat. B" — spójne nazwy: "mDowód", "Legitymacja emeryta", "mPrawo jazdy" (kat. B w podtytule). Podtytuł "Ważny · do 14.03.2031" 14px biały `.9` (ok). Dodać na każdej karcie z poziomem podglądu mikropigułkę "Na blokadzie: sam status" (13px) ponieważ to temat konkursu i łączy ekran z funkcją. Lead "Dotknij dokumentu, aby go otworzyć. Dane osobowe zobaczysz po potwierdzeniu Face ID." zostaje (dobre copy).

**A5 (P1). Porównanie (compare).** Bardzo dobry ekran. Fixy: (a) tytuł "Dziś vs z podglądem" → "Dziś i z podglądem" (nie "vs" w polszczyźnie urzędowej); (b) liczniki 28/32/800 w kolorze czerwonym u "Dziś" i zielonym u "Z podglądem" (jest): dodać na końcu wyniku zdanie-podsumowanie w karcie 22/28/700: "7 razy szybciej. 2 sekundy zamiast 14." (z danych, bez zaokrągleń 14/2 = 7), pokazywane po zakończeniu wyścigu; (c) kroki "Dziś": ikony-kółka 20px i czasy "2,5 s" 14px tabular-nums, kolumna czasu wyrównana do prawej (jest); (d) pasek postępu pod listą 6px z promieniem; (e) przycisk "Uruchom ponownie" czerwony ciemny (`--red-dark`) odróżnia się od pierwszego "Uruchom porównanie": zostawić jeden kolor `--red`, zmieniać tylko tekst; (f) zakładka dolna "Więcej" podświetlona na tym ekranie: ok.

**A6 (P1). Kolejność i spójność terminów w arkuszach "Więcej"/"Usługi".** Wiersze: `t` 17/600, `d` 14/20. Pozycja "Porównanie z dzisiejszą aplikacją / Dziś vs z podglądem": opis zmienić na "Ile trwa pokazanie dokumentu". Usługi: lead "Tu będą usługi urzędów, takie jak w dzisiejszym mObywatelu. W tym prototypie działają podgląd dokumentów i ochrona danych." OK, "podgląd dokumentów" → "podgląd na ekranie blokady" (słownik).

**A7 (P2). Face ID overlay.** `MO.ui.faceId` ghost (blady napis "Face ID" przez kartę): upewnić się, że overlay znika w ≤900 ms, a ikona ma animację rysowania obrysu twarzy. Tło overlay `rgba(17,18,22,.5)` blur 8px.

**A8 (P2). Persona Kacper.** Home "Dzień dobry, Kacper" 30/34; tryb "Pełny" domyślnie; sprawdzić kafelek "Pomocy" (bez przecinka/kropki), użyć "Pomoc".

---

## GROUP CALL: `call.js`, `call.css`

**C1 (P0). Pusty biały arkusz przez ~4 s.** Stan "Sprawdzam połączenie..." jest białą płachtą 40% ekranu. Wygląda jak błąd i przerywa narrację. Fix: arkusz w stanie sprawdzania ma ciemne szkło (`background:rgba(255,255,255,.1); backdrop-filter:blur(20px); border-top:1px solid rgba(255,255,255,.18)`), wysokość 150px (nie 40% ekranu), treść: spinner 20px + tekst 17/600 biały "Sprawdzam, czy ta rozmowa jest prawdziwa" oraz pod spodem 14/20 `rgba(255,255,255,.8)` "Porównuję numer z rejestrem urzędów i zgłoszonymi rozmowami". Czas sprawdzania skrócić do 1800 ms (jury nie czeka 4 s), z krokami (3 pigułki odhaczane co 500 ms: "Numer", "Rejestr UKE", "Zgłoszona rozmowa") kiedy tryb tech on. Dopiero potem arkusz wyniku rośnie z animacją `translateY(24px)→0`, 420 ms `--ease-spring`.

**C2 (P0). Przycisk "Ktoś mnie naciska" pojawia się zawsze.** Na zielonym werdykcie sugeruje, że rozmowa jest podejrzana, na czerwonym arkusz go zasłania. Fix: pokazywać go TYLKO w stanie sprawdzania (przed wynikiem) i dla werdyktu żółtego i szarego (tam działa); dla zielonego i czerwonego ukryć (`display:none`). Pozycja: pod przyciskami Odrzuć/Odbierz, margines 20px; wysokość 64px, tekst 17/700 + podpis 14/20 "Przytrzymaj 2 sekundy". Kolor: ciemna czerwień `#8f0f2c` z białym tekstem (kontrast 8:1, dziś jaskrawa czerwień `#d6203f`: 4,6:1 z białym `Przytrzymaj` 14px `.85` poniżej normy).

**C3 (P0). Treść wyników (copy) i hierarchia.**
- Zielony: tytuł "Połączenie potwierdzone", treść "Dzwoni p. Anna Kowalska, ZUS Siedlce. Kod rozmowy: **4821**. Poproś ją, żeby go podała." → "Dzwoni Anna Kowalska z ZUS w Siedlcach. Poproś o kod rozmowy: **4821**. Jeśli nie zna kodu, rozłącz się." (dodaje akcję bezpieczeństwa, neutralnie, bez "p." na ekranie dla seniora).
- Czerwony: tytuł "To prawie na pewno oszust" → "To oszust" nie (nie możemy mieć pewności): "Nie odbieraj: to wygląda na oszustwo"; treść "Ten numer ZUS nigdy nie dzwoni (baza UKE: tylko przychodzące). Rozłącz się." → "ZUS nigdy nie dzwoni z tego numeru. Numer służy tylko do połączeń przychodzących. Rozłącz się." Przycisk "Zgłoś do CERT" → "Zgłoś oszustwo" (CERT to żargon), podpis 14/20 "Zgłoszenie trafi do zespołu CERT Polska".
- Żółty: "Numer prawdziwy, ale rozmowy nikt nie zgłosił" → tytuł "Numer prawdziwy, rozmowa niezgłoszona"; treść "Rozłącz się i oddzwoń sam." → "Rozłącz się i zadzwoń sam na oficjalną infolinię." Przycisk "Zadzwoń na oficjalną infolinię ZUS 22 560 16 00" → "Zadzwoń na infolinię ZUS: 22 560 16 00".
- Szary: "Nieznany numer" zostaje; treść "ZUS nigdy nie prosi o kod BLIK, przelew ani instalację aplikacji." zostaje (dobre) plus akcja: "Nie podawaj żadnych kodów. Rozłącz się."
- Wszystkie: nagłówek arkusza "mObywatel · sprawdzenie" 13/700 caps `.82`, tytuł 24/28/800 (dziś 22/28 w 2 liniach), ikona w kółku 44px, przycisk głośnika 44px z `aria-label="Przeczytaj na głos"`.

**C4 (P0). Etykieta na widoku dwóch telefonów** ("Ktoś podszywa się pod ten numer" nad żółtym telefonem) kłóci się z treścią arkusza ("Numer prawdziwy, rozmowa niezgłoszona"): żółty to NIE spoofing. Poprawna etykieta: "Numer prawdziwy, ale rozmowa niezgłoszona". Spoofing (czerwony) osobno. Tytuł widoku: "Ten sam numer, dwa różne werdykty" (jest "Widok dwóch telefonów"; zmienić tytuł i podtytuł na: "Ten sam numer ZUS. Sprawdzamy rozmowę, nie tylko numer."). To jest najsilniejsza teza konkursu: powiększyć etykiety nad telefonami do 15/700 z kropką 10px i dodać strzałkę/"=" między telefonami ("ten sam numer"). Telefony w widoku podwójnym: skala 0.9 zamiast przycinania, żeby arkusz wyniku był w całości widoczny (w tej chwili dolna część przycięta zaokrągleniem).

**C5 (P1). Ekran połączenia przychodzącego.** Ikona instytucji w kółku 66px (budynek) jest mała względem numeru 44px: ikona 80px, numer 40/44/700 tabular-nums, podpis "ZUS Siedlce" 20/26/600 (dziś 17), "Połączenie przychodzące" 15/600 `.8`. Przyciski Odrzuć/Odbierz 72px, podpisy 16/600, odstęp 64px. Tło gradientowe zmienia kolor wraz z werdyktem (jest świetne): przejście 600 ms.

**C6 (P1). "Dlaczego tak?" (call-why).** Ciemny ekran z h1 30/36 w 5 liniach (za dużo tekstu jako tytuł): skrócić tytuł do "Dlaczego sam numer nie wystarcza" (2 linie), a pełne zdanie "Oszust może sprawić, że na telefonie pojawi się numer urzędu." jako lead 17/26. Karty "Baza DNO w UKE", "Podstawa prawna", "Bezpiecznie w sieci": biała karta z tekstem 16/24 jest dobra, ale sygnatura "Dz.U. 2023 poz. 1703 · art. 3..." 13px `--ink2`; użyć wspólnego `.legal` (B4). Przycisk wstecz `.hdr--dark`, tytuł w pasku "Dlaczego tak?" 17/600 zostaje.

**C7 (P1). Blokada awaryjna (lockdown).** Dobra, ale: licznik "23:59:58" 56/60/800 tabular-nums (jest ok. 40), podpis "Blokada zdejmie się za" → "Blokada wygaśnie za"; "Do 06:51, niedziela, 29 listopada" → "Do niedzieli, 29 listopada, godz. 06:51" (czytelniej). Wiersze ✓ ("Nie wykonasz przelewu ani płatności BLIK", "Nikt nie zmieni danych w Twoich dokumentach") 16/24, ikona ✓ w zielonym kółku 24px. Karta "Powiadomiliśmy Kubę" z awatarem K: "Powiadomiliśmy Kubę. Dostał wiadomość na swój telefon." OK. Przyciski "Zadzwoń do Kuby" 56 primary biały, "Zobacz telefon Kuby" 56 szkło (jest). Ikona kłódki 96px w kółku z subtelnym "oddychaniem" 3 s.

**C8 (P1). Telefon Kuby (kuba).** Powiadomienie "Babcia Halina włączyła blokadę. Zadzwoń do niej." dobre (konkretne). Fixy: przycisk "Zadzwoń do babci" zielony 56: dobry; link "Zamknij ten telefon" 16/600 podkreślony: zmienić na "Wróć do telefonu Haliny" (to nie jest zamknięcie telefonu, tylko powrót do widoku głównego). Gender-neutralność: "Babcia Halina włączyła blokadę" (osoba ma imię) zostaje, bez "włączyła" tam gdzie to możliwe w UI wspólnym: dla persony ogólnej "Włączono blokadę: Halina".

**C9 (P2). Dźwięk/odczyt na głos.** Przycisk głośnika działa, upewnić się że `aria-live="assertive"` ogłasza werdykt po jego pojawieniu (`role="alert"` na tytule arkusza dla czerwonego). Status nie tylko kolorem: dodać ikonę dla każdego werdyktu (✓ tarcza, ✕ tarcza, ! trójkąt, ? kółko), nie tylko kolor tła (WCAG 1.4.1).

---

## 8. Dostępność (WCAG 2.1 AA): podsumowanie

| # | Problem | Kryt. WCAG | Waga | Grupa |
|---|---|---|---|---|
| 1 | Teksty 11 do 12px i `--ink3` jako kolor tekstu (hinty panelu, eyebrow, sygnatury ustaw) | 1.4.3 | P0 | BASE, SECURITY |
| 2 | Biały tekst `.6` do `.65` alfa na szkle blokady (ważna do..., stopka) | 1.4.3 | P0 | LOCK |
| 3 | Cele dotykowe poniżej 44px: goły szewron wstecz, "Dlaczego to widzę?", przyciski ×, pigułki | 2.5.5 | P0 | BASE (.hdr), CALL, PRESENT |
| 4 | Werdykt rozmowy przekazywany głównie kolorem | 1.4.1 | P1 | CALL |
| 5 | Przełącznik "Zawsze włączone" wygląda jak aktywny, a nie da się zmienić | 4.1.2 | P1 | SECURITY |
| 6 | Arkusze bez `role="dialog"`, bez pułapki fokusu | 2.4.3, 4.1.2 | P1 | BASE |
| 7 | Brak ogłaszania toastów (`role="status"`) | 4.1.3 | P1 | BASE |
| 8 | Fokus na ciemnych ekranach niewidoczny (czerwony na ciemnym) | 2.4.7 | P1 | BASE |
| 9 | Animacje bez wyjątku dla reduced-motion (hologram, aurora, pulsy) | 2.3.3 | P1 | LOCK, APP |
| 10 | Pasek domowy zasłania treść (a przy zoomie 200% także dolny pasek) | 1.4.10 | P0 | BASE |
| 11 | Makieta w ustawieniach: tekst 5px, brak alternatywy | 1.1.1 | P1 | SETTINGS (`role="img"` + `aria-label` opisujące aktualny poziom: "Ekran blokady: Dowód ważny, Legitymacja aktywna") |
| 12 | Dekoracyjne segmenty w Architekturze wyglądają jak sterowanie | 4.1.2 | P2 | SECURITY |

Kontrast (spot-check): `--ink2 #5f6270` na `#fff` 6,1:1 OK; `--ink3 #8b8e9a` na `#fff` 3,2:1 NIE dla tekstu; zielone "Ważny" `#6ee7a0`-like na fioletowym szkle ok. 6:1 OK; biały na jaskrawej czerwieni `#d6203f` 4,6:1 (graniczne dla 14px); biały na `--red #dc143c` 4,9:1 OK dla 17px/600; tekst na żółtym werdykcie ciemny OK.

---

## 9. Słownik i UX copy (jedna terminologia)

**Termin jeden na jedno:**
- **podgląd** = funkcja pokazywania statusu dokumentu bez odblokowania. Zawsze w pełnej formie: "podgląd na ekranie blokady" przy pierwszym użyciu na ekranie, potem "podgląd".
- **ekran blokady** (nie "ekran startowy", "lockscreen").
- **okazanie** = czynność pokazania dokumentu kontrolerowi (nagłówek "Historia okazań" zostaje). Czasownik w przyciskach: "Pokaż kontrolerowi". Nie mieszać z "okaż" w nazwie projektu (hasło marki "Okaż, nie pokaż" wolno tylko w tytule strony i stopce).
- **kontroler** (osoba sprawdzająca). Nie "kontroler biletów" w jednym miejscu, "sprawdzający" w innym.
- **dokument** (ogólnie), "legitymacja", "mDowód", "prawo jazdy" jako nazwy własne wg danych.
- **zrzut ekranu** (nie "screenshot", nie "zrzut" samo w UI).
- **kod do weryfikacji** (QR), nie "kod QR do weryfikacji" i "kod do weryfikacji" naprzemiennie.
- **blokada konta** (lockdown): w UI "blokada awaryjna", nie "blokada" (kolizja z ekranem blokady). Tytuł: "Blokada awaryjna włączona".

**Zmiany tekstów (stare → nowe), wg grup:**

| Gdzie | Dziś | Nowe |
|---|---|---|
| BASE `dr-sub` | Tylko do pokazu — nie jest częścią aplikacji | Tylko do pokazu, nie jest częścią aplikacji |
| BASE zakładka | Podgląd | Podgląd (zostaje; tytuł ekranu docelowego: "Podgląd na ekranie blokady") |
| LOCK hint | Pełne dane po odblokowaniu | Więcej po odblokowaniu |
| LOCK kontekst | Jesteś w autobusie — legitymacja na wierzchu | Jesteś w autobusie: legitymacja na wierzchu |
| LOCK blokada | Podgląd wyłączony zdalnie / 27.11, 14:02 · Odblokuj telefon, aby go włączyć ponownie | Podgląd jest wyłączony / Wyłączony zdalnie 27.11 o 14:02. Odblokuj telefon, żeby go włączyć. |
| LOCK pigułki (Halina) | Pełnoletnia ✓ / Emeryt ✓ | Pełnoletność ✓ / Status emeryta ✓ (rodzajowo neutralne, działa dla Haliny, Kacpra: "Pełnoletność ✓" / "Status studenta ✓") |
| PRESENT | CO WIDZI KONTROLER / Bez danych osobowych / Tylko status i uprawnienie | Co widzi kontroler / Bez danych osobowych / Tylko status i uprawnienie (zostaje; zmiana tylko stylu na 13px caps) |
| PRESENT zrzut | TEST ZGODNOŚCI CZASU / Zrzut: 06:50:44 · Na żywo: 06:51:18 — czas się nie zgadza, to nie jest żywy dokument. | Zrzut ekranu zdradza się sam / Zrzut pokazuje 06:50:44, a dokument na żywo 06:51:18. Czas się nie zgadza, więc to nie jest żywy dokument. |
| PRESENT QR | Pokaż kontrolerowi / Kontroler skanuje kod swoją aplikacją mObywatel. Zobaczy tylko: status i uprawnienie. | Kod do weryfikacji / Kontroler zeskanuje go w swojej aplikacji mObywatel i zobaczy tylko status i uprawnienie. |
| SETTINGS | Co widać bez odblokowania / Ustaw, co zobaczy ktoś, kto weźmie Twój telefon. | Podgląd na ekranie blokady / Wybierz, co zobaczy osoba, która weźmie Twój telefon. Makieta zmienia się od razu. |
| SETTINGS poziomy | Ukryty / Status / Imię / Dane | Ukryty / Sam status / Status i imię / Status i dane (z opisami z `MO.data.LEVELS`) |
| SETTINGS bot | Dzień dobry, Halino. / Co chcesz widzieć bez odblokowania? | Dzień dobry, Halino. / Co ma być widać na ekranie blokady? |
| SETTINGS bot chip | W autobusie, szybko legitymacja / Tylko ważność dokumentu | W autobusie ma być legitymacja / Tylko ważność dokumentu |
| SECURITY | Zgubiony telefon: wyłącz podgląd | Wyłącz podgląd teraz |
| SECURITY | Zawsze włączone (przełącznik) | Automatyczne wygaszanie po 24 h: zawsze włączone (wiersz, bez przełącznika) |
| SECURITY toast | Zgłoszenie przyjęte (symulacja). Zespół „Bezpiecznie w sieci” sprawdzi sprawę. | Zgłoszenie przyjęte. Zespół „Bezpiecznie w sieci” je sprawdzi. (symulacja pokazuje stopka, nie toast) |
| APP | Dziś vs z podglądem | Dziś i z podglądem |
| APP | Porównanie z dzisiejszą aplikacją | Porównanie z dzisiejszą aplikacją (zostaje) / opis: Ile trwa pokazanie dokumentu |
| APP kafel | Co widać na ekranie blokady | Podgląd na ekranie blokady |
| APP kafel | Pomocy | Pomoc |
| CALL | Zgłoś do CERT | Zgłoś oszustwo |
| CALL | To prawie na pewno oszust | Nie odbieraj: to wygląda na oszustwo |
| CALL | Numer prawdziwy, ale rozmowy nikt nie zgłosił | Numer prawdziwy, rozmowa niezgłoszona |
| CALL | Sprawdzam połączenie... | Sprawdzam, czy ta rozmowa jest prawdziwa |
| CALL lockdown | Zablokowano przelewy i zmiany danych na 24 h | Blokada awaryjna włączona na 24 godziny |
| CALL lockdown | Blokada zdejmie się za | Blokada wygaśnie za |
| CALL kuba | Zamknij ten telefon | Wróć do telefonu Haliny |
| DIRECTOR scenariusz | Cięcie na ustawienia: suwak przesunięty z poziomu 1 na 3 | Przejście do ustawień: poziom 1 zmieniony na 3 (żargon "cięcie" usunąć; scenariusz czytają też obserwatorzy) |

**Gender-neutral:** unikać form "-ła/-ł" w tekstach wspólnych; stosować podmiot z imieniem ("Halina włączyła blokadę" tylko w powiadomieniu Kuby z imienia osoby) albo bezosobowo ("Włączono blokadę"). Przy pigułkach statusu używać rzeczowników ("Pełnoletność", "Status emeryta", "Status studenta"). W "Dzień dobry, Halino" wołacz zostaje (personalizacja z `MO.data.PERSONAS`; dla Kacpra "Dzień dobry, Kacprze" jeśli persona ma pole `voc`; dodać `voc` do danych tylko jeśli dotyka to wyłącznie `data.js`, który nie należy do żadnej grupy: zgłosić koordynatorowi).

**Wzory:** błąd = co się stało + co zrobić ("Nie udało się wyłączyć podglądu. Spróbuj ponownie."); potwierdzenie z czasownikiem ("Wyłącz podgląd"/"Anuluj"); stan pusty = co to jest + jak zacząć. Bez wykrzykników, bez żartów w stanach bezpieczeństwa. Liczby: "2 sekundy" (słownie) w zdaniach, "2,0 s" w licznikach.

---

## 10. Kolejność wdrożenia (sugestia, ~1 h na grupę)

1. BASE: B1, B2, B3, B4, B5 (to odblokowuje pozostałe grupy; reszta grup może startować równolegle, bo klasy `.hdr*`, `.legal`, `.tech-pill` mają stabilne nazwy z tej specyfikacji).
2. LOCK+PRESENT: L1, L2, L3, L5, P1 (zrzut ekranu), P2, P3, P4, P5.
3. SETTINGS: S1 + S2 (makieta sticky + lista-radio), S3, S4.
4. CALL: C1, C2, C3, C4 (dual) przed resztą.
5. SECURITY: SC1, SC2, SC3, SC4.
6. APP: A1, A2, A3, A5.
7. Wszystkie P1 i P2 w pozostałym czasie.

**Test akceptacyjny przed jury (5 min):** (1) 60-sekundowy scenariusz z panelu reżysera przechodzi bez przewijania w poziomie i bez ucinania treści pod paskiem domowym; (2) każdy ekran wewnętrzny ma ten sam przycisk wstecz 44px; (3) żaden tekst poniżej 13px poza `<code>` w trybie tech; (4) `prefers-reduced-motion` nie zostawia ruchomych elementów; (5) 375x812: brak ramki, wszystkie przyciski w zasięgu kciuka (dolne 60% ekranu), panel reżysera dostępny z potrójnego tapnięcia; (6) widok dwóch telefonów ma poprawne etykiety (C4).

---

## 11. BASE — wdrożone komponenty

Stan po grupie BASE. Klasy są w `app/css/base.css` (komentarz nagłówkowy zawiera te same snippety). Grupy używają tych klas i nie tworzą własnych odpowiedników. Wyjątki są wymienione w 11.13.

### 11.1 Nagłówek ekranu wewnętrznego (`.hdr`)

Jasny (Ustawienia, Zabezpieczenia, Historia, Architektura, Przyszłość):

```html
<header class="hdr">
  <button type="button" class="hdr-back" aria-label="Wstecz" onclick="MO.router.back()">${MO.ui.icon('back', 24)}</button>
  <p class="hdr-eyebrow">Ustawienia bezpieczeństwa</p>   <!-- opcjonalnie -->
  <h1 class="hdr-title">Zabezpieczenia</h1>
  <p class="hdr-lead">Krótki opis, najwyżej dwie linie.</p>  <!-- opcjonalnie -->
</header>
```

- `.hdr` ma wbudowany padding `56px 20px 0`. Ma być pierwszym elementem ekranu, bez własnego paddingu nad nim.
- Ciemny wariant (call-why, lockdown): `<header class="hdr hdr--dark">`. Przycisk jest szklany, tekst biały.
- Router ustawia fokus na `h1` po każdym `MO.router.go` (patrz 11.10).

Pasek szczegółu (tytuł w pasku, bez h1, np. Dokument):

```html
<header class="hdr-bar">
  <button type="button" class="hdr-back" aria-label="Wstecz" onclick="MO.router.back()">${MO.ui.icon('back', 24)}</button>
  <p class="hdr-bar-title">Dokument</p>
  <div class="hdr-bar-end"><!-- opcjonalnie: przyciski 44 px --></div>
</header>
```

Dolny margines ekranu wewnętrznego: `padding-bottom: 48px` (pasek domowy zasłania resztę).

### 11.2 Typografia (klasy = tokeny)

| Klasa | Rozmiar / line / waga | Użycie |
|---|---|---|
| `.t-hero` | 44/48/800, -.02em, tabular-nums | AKTYWNA, zegar okazania |
| `.t-h1` | 30/34/800 | tytuł ekranu (w `.hdr-title` już jest) |
| `.t-h2` | 22/28/700 | tytuł karty, arkusza |
| `.t-h3` | 18/24/700 | wiersz główny listy |
| `.t-body` | 16/24/500 | treść |
| `.t-body-s` | 14/20/500, kolor `--ink2` | opis wtórny (nigdy niżej) |
| `.t-cap` | 13/18/600 | etykieta, pigułka, eyebrow |
| `.t-mono` | 12/16 mono | wyłącznie kody i numery w trybie technicznym |
| `.t-num` | tabular-nums | liczniki, zegary |

W CSS: `font: var(--t-h2); letter-spacing: var(--t-h2-ls);`. Najmniejszy rozmiar treści to 13 px.

### 11.3 Przyciski (min. 44 px zawsze)

| Klasa | Wysokość | Użycie |
|---|---|---|
| `.btn .btn-primary` | 56 | jedna akcja główna na ekran, czerwona |
| `.btn .btn-secondary` | 56 | obok primary (`.btn-ghost` to alias) |
| `.btn .btn-destructive` | 56 | akcja destrukcyjna (`.btn-danger` to alias) |
| `.btn .btn-compact .btn-secondary` | 48 | przyciski w kartach |
| `.btn .btn-link` | 44 | link podkreślony, 16/600 |

`.btn-block` daje pełną szerokość. Naciśnięcie: `scale(.97)`, globalnie.

### 11.4 Karta i pigułka

```html
<div class="card card-press">…</div>          <!-- biała, --r-card 24, --sh-1, padding 16/20 -->
<span class="pill pill--ok">Aktywna</span>    <!-- 13/600, pill -->
```

Modyfikatory pigułki: `pill--ok`, `pill--warn`, `pill--red`, `pill--neutral`, `pill--dark` (na ciemnym tle, obrys).

### 11.5 Arkusz (bottom sheet)

```js
var s = MO.ui.sheet(html | node | null, { title: 'Wyłączyć podgląd?', onClose: fn });
// s.el, s.body (węzeł treści), s.close()
```

- `role="dialog"`, `aria-modal`, `aria-labelledby` na tytule.
- Esc zamyka, Tab zawija się w obrębie arkusza, po zamknięciu fokus wraca na element, który otworzył arkusz.
- Dopóki arkusz jest otwarty, `#screen` ma atrybut `inert`.
- Fokus przy otwarciu trafia na sam arkusz (bez obrysu), a Tab wchodzi w treść. Decyzja odchodzi od "pierwszy przycisk": czerwony obrys tuż po otwarciu wyglądał jak błąd.
- Układ akcji: potwierdzenie `.btn-primary` 56 px, anulowanie `.btn-secondary` 56 px, zamknięcie X 44 px.

### 11.6 Toast

`MO.ui.toast(text, {kind:'ok'|'warn'|'info', ms})`. Każdy toast ma `role="status" aria-live="polite"`. Treści dłuższe niż 40 znaków wiszą co najmniej 3200 ms. `kind:'ok'` ma pasek 3 px `#5fd38a`. Pozycja: 56 px od góry.

### 11.7 Podstawa prawna

`MO.ui.legalCard(key)` zwraca `.legal` (biała karta, promień 20). Odznaka `.legal-badge.ok` to 13/600 na `--ok-wash`. Link `.legal-link` ma 44 px wysokości. Markup się nie zmienił, zmienił się tylko wygląd.

### 11.8 Tryb techniczny (pigułki)

`MO.ui.techTag([...])` zwraca `<div class="tech"><span class="tech-label">Technologia</span><span class="tech-pill">…</span><span class="tech-arrow">→</span>…</div>`. Pigułka: biała, 13/600, obrys `rgba(11,95,214,.25)`, cień `--sh-1`. Strzałka `--blue`. Widoczne tylko przy `html.tech-on`. Techniczne wartości (np. `SD-JWT`) mogą być w `<code>` (mono 12).

UWAGA dla grupy SECURITY: `security.css` (ok. linii 555 i 748 do 800) nadal przestawia `.tech-pill` i `.tech-arrow` na ciemny monospace. Te reguły trzeba usunąć, żeby obowiązywał wzorzec z BASE.

### 11.9 Tokeny (`:root`)

- Kolory: `--ok #1f7a3a` (zmienione z `#2e7d32`), `--ok-on-dark #6ee7a0`, `--warn #8a5200` (zmienione), `--red-deep #8f0f2c`, `--neutral-wash #e9ebf1`.
- Ciemne tła: `--on-dark #fff`, `--on-dark-2 rgba(255,255,255,.82)`, `--on-dark-pill rgba(255,255,255,.16)`, `--on-dark-line rgba(255,255,255,.28)`.
- Odstępy: `--s-1` do `--s-10` (4 px, siatka), `--gutter 20px`.
- Promienie: `--r-xs 8`, `--r-sm 12`, `--r-btn 16`, `--r-card 24`, `--r-sheet 28px 28px 0 0`, `--r-pill 999`.
- Cienie: `--sh-1`, `--sh-2`, `--sh-3`, `--sh-red`. `--shadow-soft` wskazuje na `--sh-1`.
- Ruch: `--ease`, `--ease-spring` (tylko pojawienie statusu), `--d-micro 120ms`, `--d-std 240ms`, `--d-screen 320ms`, `--d-hero 600ms`. Redukcja ruchu działa globalnie.

### 11.10 Pasek domowy, fokus, dostępność

- `.homebar`: `rgba(17,18,22,.85)` na jasnych ekranach, `rgba(255,255,255,.9)` na ciemnych.
- Pod paskiem działa warstwa `.phone::after` (zanik 34 px w kolorze tła). Jest ukryta na `lock`, `present*`, `call*`, `lockdown`, `kuba` oraz na każdym ekranie `layer:"os"`.
- Fokus na ciemnych ekranach: czerwone halo z białym obrysem. Działa dla `data-layer="os"`, `data-screen="lock"` i `data-screen^="present"`.
- Router ustawia fokus na `h1` nowego ekranu (`tabindex=-1`, bez obrysu). Gdy brak h1, używa `.hdr-bar-title`. Nie dotyczy `MO.router.rerender()`.
- Skip-link `<a class="skip-link" href="#screen">` jest na początku `body`. `<main id="screen" aria-live="off" tabindex="-1">`.

### 11.11 Panel reżysera (`MO.director`)

Kolejność sekcji: `demo` (order 5, "Scena demo": trzy przyciski 1 Blokada, 2 Okazanie, 3 Ustawienia), `persona` (10), `nav` (15, "Skróty do ekranów", bez "Ekran blokady", bo jest w scenie), `show` (20), reszta wg własnego `order`. API bez zmian: `MO.director.section/button/toggle/select`. Przyciski `MO.director.button` mają 48 px. Na desktopie panel jest półprzezroczysty z rozmyciem, a dolna krawędź zanika.

### 11.12 Dane (`js/data.js`)

- `MO.data.PERSONAS[id].wolacz`: `'Halino'`, `'Kacprze'`. Użycie: `Dzień dobry, ${p.wolacz}.`
- `MO.data.LEVELS`: etykiety `name` i `short` to teraz: Ukryty / Sam status / Status i imię / Status i dane. Grupa SETTINGS używa `name` (lista-radio z `desc`). Nikt jeszcze nie czyta `LEVELS`.
- Atrybuty pigułek: "Pełnoletność ✓" (Halina i Kacper, dowód), "Status emeryta ✓" (Halina), "Status studenta ✓" (Kacper). Były "Pełnoletnia ✓", "Emeryt ✓", "Pełnoletni ✓", "Student ✓". Ekrany renderują z danych, więc zmiana jest automatyczna.

### 11.13 Zmiany zachowania i odstępstwa od specyfikacji

- `MO.ui.faceId`: skan 560 ms, potem ✓, zniknięcie po 900 ms (było 1450 ms, A7).
- `MO.ui.sheet`: fokus na arkuszu, nie na pierwszym przycisku (patrz 11.5). `inert` na `#screen` podczas otwarcia.
- `MO.ui.toast`: minimum 3200 ms dla treści powyżej 40 znaków.
- `index.html`: tytuł karty "Okaż, nie pokaż · mObywatel Challenge". Usunięty `title` z `#sbClock`.
- Pozostałe ekrany (SETTINGS, SECURITY, APP, CALL, LOCK, PRESENT) nie są jeszcze przepięte na `.hdr`, `.btn-*` ani `.legal`. Przepinają je ich grupy.
