# SPEC: „Okaż, nie pokaż” — prototyp na mObywatel Challenge

Źródło pomysłu: `docs/plan.md` (pełny plan konkursowy). Ten plik to **kontrakt techniczny** dla agentów.
Każdy agent czyta CAŁY ten plik, a potem pracuje TYLKO w plikach przypisanych swojemu zadaniu.

## 0. Zasady nadrzędne

- **Tylko frontend, zero buildu.** Czysty HTML + CSS + JavaScript (ES2020, bez modułów ES, bez frameworków, bez npm).
  Strona ma działać po otwarciu przez dowolny statyczny serwer (`python3 -m http.server` w `app/`) i na Netlify/Vercel/GitHub Pages.
- Jedyna dozwolona zewnętrzna biblioteka: `qrcode-generator@1.4.4` z cdnjs
  (`https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js`). Font Inter z Google Fonts (jak benchmark).
- **Cały tekst interfejsu po polsku**, poprawna polszczyzna, ton spokojny, urzędowy, ale ludzki. Bez anglicyzmów w UI.
- **Wygląd = benchmark mObywatela** (Janusz Cieszyński, MIT): tokeny kolorów, Inter, ramka telefonu 390×844 z wyspą,
  grafiki kart. Robimy coś, co wygląda jak naturalne rozszerzenie oficjalnej aplikacji, tylko lepiej dopracowane.
- **Jakość „dojebana”:** płynne animacje (transform/opacity, `cubic-bezier(.22,.9,.24,1)`), przemyślane odstępy (siatka 4/8 px),
  cienie miękkie, zero „gołych” przeglądarkowych kontrolek, zero lorem ipsum, zero błędów w konsoli.
- **Dostępność:** kontrast WCAG AA, `aria-label` na ikonach, focus-visible, minimalny cel dotyku 44×44 px,
  `prefers-reduced-motion` wyłącza hologram/animacje (zostaje statyczny gradient + zegar).
- **Prywatność w podglądzie (twarda reguła):** ekran blokady, widżety, makiety i szybkie okazanie NIGDY nie pokazują
  PESEL-u, numeru dokumentu, adresu ani zdjęcia w pełnej rozdzielczości. Te pola istnieją w danych tylko w obiekcie
  `doc.full` i są renderowane wyłącznie w ekranie `doc-full` po udanym Face ID.
- **Wszystkie dane fikcyjne.** Stopka/baner: „Koncepcja konkursowa · nie jest to oficjalna aplikacja mObywatel · dane fikcyjne”.
- Działa na telefonie (375 px, pełny ekran bez ramki — jak benchmark przy `max-width:520px`) i na desktopie
  (ramka telefonu na środku + panel reżysera po prawej).

## 1. Struktura plików (`app/`)

```
app/
  index.html                 # SCAFFOLD — jedyny plik HTML aplikacji; ładuje WSZYSTKIE css/js poniżej
  assets/                    # SCAFFOLD — kopia potrzebnych grafik z benchmarku (karty, logo, zdjęcia)
  css/base.css               # SCAFFOLD — tokeny, ramka telefonu, status bar, panel reżysera, przyciski, toast, sheet, Face ID, F5
  css/lock.css               # AGENT A
  css/present.css            # AGENT B
  css/settings.css           # AGENT C
  css/security.css           # AGENT D
  css/app.css                # AGENT E
  css/call.css               # AGENT F
  js/data.js                 # SCAFFOLD — persony, dokumenty, poziomy, podstawy prawne, etykiety technologii
  js/state.js                # SCAFFOLD — stan + zdarzenia + localStorage + parametry URL
  js/ui.js                   # SCAFFOLD — helpery: el/h, ikony, toast, sheet, faceId(), legalCard(), techTag(), speak()
  js/router.js               # SCAFFOLD — rejestr ekranów, nawigacja, przejścia
  js/director.js             # SCAFFOLD — panel reżysera (API do dodawania przycisków)
  js/screens/lock.js         # AGENT A — E1 ekran blokady z widżetami + E5 kontekst
  js/screens/present.js      # AGENT B — E2 szybkie okazanie + QR + wykrycie zrzutu
  js/screens/settings.js     # AGENT C — E3 „Co widać bez odblokowania” + podgląd na żywo + onboarding Bielika
  js/screens/security.js     # AGENT D — E4 zabezpieczenia + E6 historia okazań + ekran Architektura + tryb „Pokaż, jak to działa”
  js/screens/app.js          # AGENT E — wnętrze mObywatela po odblokowaniu: start (tryb prosty Haliny), pełny dokument, porównanie z benchmarkiem
  js/screens/call.js         # AGENT F — F2 „Kto do mnie dzwoni?” + F3 „Ktoś mnie naciska” + widok dwóch telefonów
  js/main.js                 # SCAFFOLD — start aplikacji (ostatni skrypt)
netlify.toml, vercel.json    # SCAFFOLD — publikacja katalogu app/
```

Kolejność `<script>` w `index.html`: qrcode (CDN) → data → state → ui → router → director → screens/*.js (alfabetycznie) → main.
Każdy plik ekranu tylko **rejestruje** ekrany i przyciski reżysera; nic nie renderuje przy ładowaniu. Start robi `main.js`.

## 2. Kontrakty globalne (implementuje SCAFFOLD, używają wszyscy)

Wszystko w globalnej przestrzeni `window.MO` (jeden obiekt), żeby nie zaśmiecać `window`.

### 2.1 `MO.data` (js/data.js)

```js
MO.data.LEVELS = [
  {id:0, name:'Ukryty',          short:'Nic',            desc:'Dokument nie pojawia się na ekranie blokady.'},
  {id:1, name:'Tylko status',    short:'Status',         desc:'Ważność i uprawnienie, bez danych osobowych.'},
  {id:2, name:'Status + imię',   short:'Imię',           desc:'Dodatkowo imię i inicjał nazwiska.'},
  {id:3, name:'Podstawowe dane', short:'Dane',           desc:'Imię, nazwisko i data urodzenia.'},
];
MO.data.NEVER = ['PESEL','numer dokumentu','adres','zdjęcie w pełnej rozdzielczości'];

MO.data.PERSONAS = {
  halina: { id:'halina', imie:'Halina', nazwisko:'Nowak', wiek:76, miasto:'Siedlce',
            opis:'Siedlce, 76 lat, emerytka. Wnuk Kuba jest osobą zaufaną.',
            photo:'assets/foto-halina.svg', simpleMode:true, trusted:{imie:'Kuba', rel:'wnuk'},
            docs:[ /* dowod, emeryt, pj */ ] },
  kacper: { id:'kacper', imie:'Kacper', nazwisko:'Zieliński', wiek:20, miasto:'Gdańsk',
            opis:'Gdańsk, 20 lat, student.', photo:'assets/foto-kacper.jpg', simpleMode:false,
            docs:[ /* dowod, student, pj */ ] },
};
```

Każdy dokument (`doc`):
```js
{
  id:'emeryt',                       // unikalne w obrębie persony: 'dowod' | 'emeryt' | 'student' | 'pj'
  name:'Legitymacja emeryta',        // pełna nazwa
  short:'Legitymacja',               // krótka nazwa do widżetu
  issuer:'ZUS Oddział w Siedlcach',
  theme:'emeryt',                    // klucz koloru karty: 'dowod'(niebieski) 'emeryt'(zielono-morski) 'student'(fiolet) 'pj'(bordo/róż)
  img:'assets/card-legitymacja-bez.png', // tło karty z benchmarku, jeśli pasuje (może być null → gradient z theme)
  status:'Aktywna',                  // poziom 1: słowo statusu
  statusOk:true,
  claim:'Uprawnia do ulg w komunikacji', // poziom 1: uprawnienie jednym zdaniem
  attrs:['Emeryt ✓'],                // poziom 1: atrybuty bez danych osobowych (np. 'Pełnoletnia ✓', 'Kat. B')
  validTo:'bezterminowo' | '14.03.2031',
  l2:{ name:'Halina N.' },           // poziom 2
  l3:{ name:'Halina Nowak', born:'14.03.1950' }, // poziom 3
  full:{ rows:[['PESEL','50031412345'],['Numer','ZUS/EM/2024/558 210'],['Adres','ul. Pułaskiego 14/3, 08-110 Siedlce'], ...] }, // TYLKO doc-full
  defaultLevel:1,
  contexts:['bus','train'],          // gdzie ten dokument wypływa na wierzch (E5): 'bus'|'train'|'pharmacy'|'office'|'shop'
  legal:'mobywatel'                  // klucz do MO.data.LEGAL
}
```
Halina: `dowod` (mDowód, ważny do 14.03.2031, attrs ['Pełnoletnia ✓'], defaultLevel 1),
`emeryt` (Legitymacja emeryta ZUS, aktywna, defaultLevel 1, contexts bus/train),
`pj` (mPrawo jazdy kat. B, ważne do 2028, defaultLevel 0).
Kacper: `dowod`, `student` (mLegitymacja studencka, Politechnika Gdańska, ważna do 31.03.2027, attrs ['Student ✓','Ulga 51%']), `pj` (kat. B, od 01.2026).
Fikcyjne PESEL-e muszą mieć poprawny format, ale nie mogą być prawdziwe w sensie użycia — wystarczy jak w benchmarku.

```js
MO.data.LEGAL = {
  mobywatel: { title:'Ustawa o aplikacji mObywatel', cite:'Dz.U. 2023 poz. 1234', art:'art. 4–7',
               why:'Dokumenty w aplikacji mają moc dokumentów tożsamości; ustawa określa, kiedy wolno ich żądać.',
               url:'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20230001234', verified:true },
  rodo:      { title:'RODO — minimalizacja danych', cite:'Rozporządzenie (UE) 2016/679', art:'art. 5 ust. 1 lit. c',
               why:'Pokazujesz tylko te dane, które są potrzebne do celu — nic więcej.',
               url:'https://eur-lex.europa.eu/eli/reg/2016/679/oj', verified:true },
  eudi:      { title:'Europejski portfel tożsamości (eIDAS 2)', cite:'Rozporządzenie (UE) 2024/1183', art:'art. 5a',
               why:'Portfel musi umożliwiać selektywne ujawnianie atrybutów, np. „pełnoletni” bez daty urodzenia.',
               url:'https://eur-lex.europa.eu/eli/reg/2024/1183/oj', verified:true },
  naduzycia: { title:'Ustawa o zwalczaniu nadużyć w komunikacji elektronicznej', cite:'Dz.U. 2023 poz. 1703', art:'art. 20–21',
               why:'Operatorzy muszą blokować podszywanie się pod numery (CLI spoofing).',
               url:'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20230001703', verified:false },
  ulgi:      { title:'Ulgi ustawowe w komunikacji', cite:'Ustawa z 20.06.1992 o uprawnieniach do ulgowych przejazdów', art:'art. 3',
               why:'Uprawnienie do ulgi wynika ze statusu — kontroler nie potrzebuje Twojego PESEL-u.',
               url:'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU19920540254', verified:false },
};
```
(`verified:false` → znaczek „⚠ Upewnij się w urzędzie”; `true` → „✓ Sprawdzone przez PLLuM”.)

```js
MO.data.TECH = { // etykiety trybu „Pokaż, jak to działa”
  enclave:'Klucz w Secure Enclave / StrongBox', sdjwt:'Podpisane atrybuty (SD-JWT, EUDI)', widget:'Widżet systemowy (WidgetKit / Glance)',
  iso:'Weryfikacja offline ISO/IEC 18013-5', bielik:'Bielik 11B (CloudFerro)', pllum:'PLLuM — kontrola zgodności z przepisem',
  eli:'API ELI Sejmu / MCP polskie-prawo', eleven:'ElevenLabs — polski głos', stt:'ElevenLabs Scribe — mowa na tekst',
  dno:'Baza DNO w UKE', register:'Rejestr połączeń urzędów', blik:'BLIK / ePłatności'
};
MO.data.CONTEXTS = { none:'Brak', bus:'Autobus', train:'Pociąg', pharmacy:'Apteka', office:'Urząd', shop:'Sklep (alkohol 18+)' };
```

### 2.2 `MO.state` (js/state.js)

```js
MO.state.get()               // → obiekt stanu (kopia NIE jest wymagana; nie mutuj bezpośrednio)
MO.state.set(patch)          // płytki merge, zapis do localStorage 'mo-okaz-v1', emituje 'change' z (state, patch)
MO.state.on(evt, fn)         // subskrypcja; zwraca funkcję odpinającą
MO.state.emit(evt, payload)  // własne zdarzenia (np. 'director:incoming-call')
MO.state.reset()             // stan domyślny dla bieżącej persony, emituje 'change' i 'reset'
MO.state.persona()           // → aktualny obiekt persony z MO.data.PERSONAS
MO.state.doc(id)             // → dokument bieżącej persony
MO.state.level(docId)        // → 0..3 (z levels albo defaultLevel)
```
Kształt stanu:
```js
{
  persona:'halina',
  levels:{ emeryt:1, dowod:1, pj:0 },  // poziom podglądu per dokument
  previewEnabled:true,                // false po „Zgubiłem telefon”
  previewExpired:false,               // true po „+24 h bez odblokowania”
  context:'none',                     // E5
  tech:false,                         // tryb „Pokaż, jak to działa”
  simpleMode:true,                    // tryb prosty (z persony)
  unlocked:false,                     // czy telefon „odblokowany” (Face ID udane w tej sesji)
  onboarded:false,                    // czy przeszedł onboarding Bielika
  history:[ {ts:'2026-11-26T08:14:00', who:'Kontrola biletów ZTM Siedlce', doc:'emeryt', what:'status', how:'qr'} ],
  lockdown:null                       // F3: ISO timestamp do kiedy blokada, albo null
}
```
URL: `?osoba=halina|kacper`, `?tech=1`, `?demo=dual` (widok dwóch telefonów, F2), `?ekran=<nazwa>` (start od ekranu),
`?reset=1` (czyści localStorage). Parametry URL wygrywają z localStorage.

### 2.3 `MO.ui` (js/ui.js)

```js
MO.ui.h(strings, ...vals)        // tagged template: escapuje wartości (oprócz MO.ui.raw(x)) → string HTML
MO.ui.raw(html)
MO.ui.icon(name, size=24)        // SVG inline; nazwy: lock, unlock, check, shield, eye, eyeOff, qr, face, phone, phoneOff, bus, train,
                                 // pharmacy, office, shop, clock, history, settings, back, close, chev, info, alert, speaker, mic,
                                 // sparkle, link, wifi, watch, trash, user, users, bell, home, doc, card, hand, euro
MO.ui.toast(text, {kind:'ok'|'warn'|'info', ms:2600})
MO.ui.sheet(html, {title}) → Promise<void>   // dolny arkusz w telefonie, zamyka się przy scrim/close; zwraca element w .then? NIE — zwraca {el, close()}
MO.ui.faceId({label:'Face ID'}) → Promise<true>  // animacja jak w benchmarku (.auth), ~1.1 s skan → ✓ → resolve; ustawia state.unlocked=true
MO.ui.legalCard(key)             // → HTML karty F5: tytuł, cytat, art., „dlaczego”, link ↗ (target=_blank rel=noopener), znaczek PLLuM/⚠
MO.ui.techTag(keys[])            // → HTML łańcucha etykiet TECH ("A → B → C"); widoczny tylko gdy <html> ma klasę .tech-on
MO.ui.speak(text)                // Web Speech API pl-PL, rate .9; jeśli brak — toast z tekstem. Zawsze po geście użytkownika.
MO.ui.fmtTime(date, withSeconds) // 'HH:MM' / 'HH:MM:SS' pl-PL
MO.ui.fmtDate(date)              // 'czwartek, 27 listopada'
```
Klasa `.tech-on` na `<html>` gdy `state.tech===true` (ustawia scaffold). Elementy `.tech` są wtedy widoczne
(styl: mała pigułka, monospace 11 px, ciemne tło, fade-in). Ekrany wstawiają `MO.ui.techTag([...])` w sensownych miejscach.

### 2.4 `MO.router` (js/router.js)

```js
MO.router.register(name, {
  layer:'os' | 'app' | 'overlay',     // 'os' = ekran systemu (blokada, połączenie) — ciemny status bar; 'app' = wnętrze mObywatela
  render(params) → string HTML,       // czysty HTML
  mount(rootEl, params) → cleanupFn?, // podpięcie zdarzeń, timery; zwrócona funkcja wywoływana przy opuszczeniu
  statusBar:'light'|'dark'            // kolor ikon status baru
});
MO.router.go(name, params={}, {transition:'push'|'pop'|'fade'|'up'|'none'})
MO.router.back()                      // stos historii
MO.router.current() → {name, params}
MO.router.rerender()                  // ponowny render bieżącego ekranu (np. po zmianie stanu)
```
Ekran renderuje się do `#screen` wewnątrz `.phone`. Przejścia: push (wjazd z prawej), pop, fade, up (wjazd z dołu, jak arkusz).
Router czyści timery przez cleanup. Na `state:'reset'` router robi `go('lock')`.

Nazwy ekranów (rezerwacja — każdy agent rejestruje tylko swoje):
- A: `lock`
- B: `present` (params `{doc}`), `present-qr` (params `{doc}`)
- C: `settings`, `onboarding`
- D: `security`, `history`, `architecture`, `future`
- E: `home`, `doc-full` (params `{doc}`), `compare`, `docs` (lista dokumentów w trybie pełnym)
- F: `call` (params `{verdict:'green'|'red'|'yellow'|'unknown'}`), `call-why`, `lockdown`, `kuba` (ekran telefonu wnuka)

### 2.5 `MO.director` (js/director.js)

Panel reżysera: na desktopie stała kolumna po prawej od telefonu (szer. ~320 px, jasna, karty sekcji, czytelny opis
„Panel reżysera — tylko do pokazu, nie jest częścią aplikacji”). Na telefonie ukryty; otwiera go **potrójne dotknięcie zegara**
w status barze/ekranie blokady albo pływający mały przycisk w rogu przy `?rezyser=1`. Wtedy wysuwa się jako arkusz.

```js
MO.director.section(id, title, order)                       // tworzy sekcję (idempotentnie)
MO.director.button(sectionId, label, fn, {kind:'primary'|'danger'|'ghost', hint})
MO.director.toggle(sectionId, label, getFn, setFn)          // przełącznik
MO.director.select(sectionId, label, options[{value,label}], getFn, setFn)
```
Sekcje tworzone przez scaffold: `persona` (Halina/Kacper + Reset), `show` („Pokaż, jak to działa”), `nav` (skróty do ekranów:
Ekran blokady, Ustawienia podglądu, Zabezpieczenia, Architektura). Agenci dodają: A → `context` (select kontekstu E5),
B → `present` („Symuluj zrzut ekranu”), D → `security` („Zgubiłem telefon”, „Minęło 24 h bez odblokowania”, „Przywróć podgląd”),
F → `calls` („Dzwoni ZUS (prawdziwy)”, „Dzwoni oszust (spoofing)”, „Dzwoni prawdziwy numer, rozmowa niezgłoszona”,
„Dzwoni nieznany numer”, „Widok dwóch telefonów”).
Pod panelem: link „Scenariusz demo (60 s)” rozwijający numerowaną listę kroków z `docs/plan.md` §3.

### 2.6 `index.html` — szkielet DOM

```html
<body>
 <div class="stage">                       <!-- flex: telefon + panel reżysera -->
  <div class="phone" id="phone">            <!-- 390×844, jak benchmark; na mobile 100vw×100dvh bez ramki -->
    <div class="island"></div>
    <div class="status" id="status">…zegar #sbClock, ikony…</div>
    <main id="screen" class="screen"></main> <!-- router renderuje tu -->
    <div id="overlay"></div>                  <!-- toast, sheet, faceid -->
    <div class="homebar"></div>
  </div>
  <aside id="director" class="director">…</aside>
 </div>
 <div class="disclaimer">Koncepcja konkursowa mObywatel Challenge · nie jest to oficjalna aplikacja · dane fikcyjne</div>
 <div id="dual"></div>                       <!-- F używa przy ?demo=dual -->
</body>
```
Status bar: na ekranach `os` biały tekst na ciemnej tapecie, na `app` ciemny. Zegar w status barze tyka co sekundę.

## 3. Ekrany — wymagania szczegółowe

### A. `lock` — E1 ekran blokady + E5 kontekst (AGENT A, `js/screens/lock.js`, `css/lock.css`)
- Tapeta: elegancki, ciemny gradient (granat → fiolet → delikatna czerwień akcentu), subtelny szum/blur, ładnie na 390×844.
- Duża data („czwartek, 27 listopada”) i ogromny zegar HH:MM (font-weight 600–700, ~84 px, tabular-nums), na żywo.
- Pod zegarem: „stos” widżetów mObywatela jak w Apple Wallet / widżety iOS — szkło (backdrop-filter blur, rgba białe .14),
  nagłówek z małym orłem/logo „mObywatel” i 🔒 „Pełne dane po odblokowaniu”.
- Karta na dokument z `level>0`, zawartość zależna od poziomu (`MO.state.level`):
  - 1: nazwa krótka + duży status („Aktywna ✓” na zielono) + atrybuty (pigułki) + „ważna do …”.
  - 2: + „Halina N.” ; 3: + „Halina Nowak · ur. 14.03.1950”.
  - NIGDY pola z `full`.
- Kontekst (E5): gdy `state.context!=='none'`, dokument pasujący do kontekstu idzie na górę, jest powiększony
  i ma etykietę „Jesteś w autobusie — legitymacja na wierzchu” z ikoną. Animacja przetasowania (FLIP).
- Stany specjalne: `previewEnabled===false` → zamiast kart szara karta „Podgląd wyłączony zdalnie · 27.11, 14:02 · Odblokuj telefon,
  aby go włączyć ponownie”; `previewExpired` → „Podgląd wygasł po 24 h bez odblokowania”. Brak dokumentów z level>0 →
  delikatna karta „Nic nie jest widoczne bez odblokowania · Ustaw podgląd”.
- Dotknięcie karty → `MO.router.go('present',{doc},{transition:'up'})` (BEZ Face ID — to sedno).
- Przytrzymanie karty 600 ms → `MO.ui.speak('Legitymacja emeryta: aktywna. Ważna bezterminowo.')` + wibracja `navigator.vibrate?.(20)` +
  wizualny pierścień postępu przytrzymania. Etykieta tech: `['eleven']`.
- Dół: po lewej ikona latarki, po prawej aparatu (dekoracja jak iOS), na środku „Przesuń w górę, aby odblokować”
  — przesunięcie w górę / kliknięcie → `MO.ui.faceId()` → `MO.router.go(state.simpleMode?'home':'docs',{},{transition:'fade'})`.
- Potrójne dotknięcie zegara → otwiera panel reżysera (na mobile).
- Tech tag pod stosem: `['enclave','sdjwt','widget']`.
- Director: sekcja `context` z selectem kontekstów (`MO.data.CONTEXTS`).

### B. `present` / `present-qr` — E2 szybkie okazanie (AGENT B)
- Pełny ekran karty dokumentu (kolor `theme`, ewentualnie tło `img`), wjazd od dołu.
- Na środku OGROMNY napis statusu „AKTYWNA ✓” (lub „WAŻNE ✓”), nazwa dokumentu, „ważna do …”, atrybuty. Dane osobowe tylko wg poziomu (jak w A).
- **Hologram:** warstwa z gradientem tęczowo-perłowym (conic/linear, `mix-blend-mode: overlay/color-dodge`) + guilloche (SVG pattern)
  + orzeł; przesuwa się wg `DeviceOrientationEvent` (beta/gamma → translate/rotate tła). Na iOS wymagane
  `DeviceOrientationEvent.requestPermission()` — wywołaj przy pierwszym dotknięciu ekranu; jeśli brak/odmowa → animacja CSS (pętla 6 s).
  Na desktopie ruch myszy nad kartą też porusza hologram (bonus).
- **Żywy zegar z sekundami** (HH:MM:SS, duży, tabular-nums) + pulsująca kropka „NA ŻYWO” + data. Podpis: „Zrzut ekranu ma zatrzymany czas — kontroler od razu to widzi.”
- Przycisk „Pokaż kod QR do weryfikacji” → `MO.ui.faceId()` → `go('present-qr')`: biały kafel z prawdziwym QR (qrcode-generator, treść:
  `https://mobywatel.ai/weryfikuj#demo-<doc>-<losowy>`), odliczanie ważności kodu 60 s z pierścieniem, po 0 nowy kod (animacja).
  Opis: „Kontroler skanuje kod swoją aplikacją mObywatel. Zobaczy tylko: status i uprawnienie.” + tech tag `['iso','sdjwt']`.
  Po 4 s od pokazania QR symulacja skanu: toast „Zeskanowano: Kontrola biletów ZTM Siedlce” + dopisanie wpisu do `state.history`.
- Przycisk zamknięcia (X) i gest w dół → `back()`.
- Director `present` → „Symuluj zrzut ekranu”: robi „zrzut” — biały błysk, klon karty zamrożony (animacje stop, czas zatrzymany)
  zmniejsza się do miniatury w rogu i przechyla jak zdjęcie; po 2 s pojawia się porównanie: „Zrzut: 08:14:07 · Na żywo: 08:14:39 —
  czas się nie zgadza, to nie jest żywy dokument” (czerwony akcent na zrzucie, zielony na żywym). Działa też gdy ekran `present` nie jest otwarty
  (wtedy najpierw otwiera `present` dla dokumentu z najwyższym priorytetem).

### C. `settings` + `onboarding` — E3 (AGENT C)
- Nagłówek „Co widać bez odblokowania” + krótki lead.
- Układ: u góry **makieta ekranu blokady na żywo** (mini-telefon ok. 150×300, skala, renderuje te same karty co `lock` w miniaturze —
  zaimplementuj własny mini-renderer w tym pliku, wspólna logika: poziom → pola), pod nią lista dokumentów.
- Dla każdego dokumentu: ikona/kolor, nazwa, **kontrolka segmentowa 0–3** (Ukryty · Status · Imię · Dane) z przesuwającym się podświetleniem
  (animowany „thumb”), pod nią podgląd tekstu „Na ekranie blokady: Legitymacja · Aktywna ✓ · Halina N.”.
  Zmiana → `MO.state.set({levels:{...}})` → makieta reaguje natychmiast z animacją (crossfade/height).
- Przy poziomie 3: żółtawa notka „Każdy, kto weźmie Twój telefon, zobaczy imię, nazwisko i datę urodzenia.” + `MO.ui.legalCard('rodo')`.
- Stała szara linijka z kłódką: „PESEL, numer dokumentu i adres nigdy nie są widoczne bez odblokowania.”
- Link „Zabezpieczenia podglądu →” (`go('security')`).
- Przycisk „Zapytaj asystenta, co ustawić” → `onboarding`.
- `onboarding`: czat-scenariusz Bielika (bez backendu): pytanie „Co chcesz widzieć bez odblokowania?”, przycisk mikrofonu → animowana
  fala dźwiękowa 1,5 s → napis użytkownika wpisuje się litera po literze („Żeby w autobusie szybko pokazać legitymację”) →
  „Bielik myśli…” (3 kropki) → odpowiedź z propozycją: „Do autobusu wystarczy status legitymacji. Imienia i nazwiska kontroler nie potrzebuje.”
  + karta propozycji (Legitymacja: Status, Dowód: Status „Pełnoletnia ✓”, Prawo jazdy: Ukryty) + przyciski „Zastosuj” / „Zmienię sam”.
  Pod odpowiedzią `MO.ui.legalCard('ulgi')` i tech tag `['stt','bielik','eli','pllum']`. „Zastosuj” ustawia levels, `onboarded:true`, toast, `go('settings')`.
  Jest też szybkie wejście tekstem (chipy z gotowymi odpowiedziami) zamiast mikrofonu.

### D. `security`, `history`, `architecture`, `future` (AGENT D)
- `security` (E4): lista kart z ikonami i przełącznikami (wizualnie działającymi, zapis w stanie gdzie ma sens):
  1. „Podgląd znika po 24 h bez odblokowania” (zawsze włączone, kłódka); 2. „Zgubiłem telefon” — czerwony przycisk → arkusz potwierdzenia
  → `previewEnabled:false`, toast, animacja; tekst: „Możesz to zrobić też z mObywatela na innym telefonie albo na gov.pl.”;
  3. „Tylko gdy telefon jest przy Tobie” (zegarek/znana sieć) — oznaczone „W przyszłości”; 4. „Historia okazań →”.
  + `MO.ui.legalCard('mobywatel')`, tech tag `['enclave','sdjwt']`.
- `history` (E6): oś czasu z `state.history` (najnowsze u góry), wpis: godzina, kto, co zobaczył (tylko „status”), metoda (QR/podgląd).
  Przycisk „Nie rozpoznaję tego” → arkusz „Zgłoś przez »Bezpiecznie w sieci«” (symulacja, toast).
  Kilka wpisów startowych w danych (np. 26.11 08:14 Kontrola biletów ZTM Siedlce; 21.11 Apteka „Pod Lipami” — e-recepta).
- `architecture`: jeden czytelny, piękny schemat (SVG/HTML) przepływu: Wydawca (ZUS/MSWiA) → podpisane atrybuty (SD-JWT) → telefon
  (Secure Enclave, poziomy podglądu użytkownika) → widżet blokady (tylko status) / QR (ISO 18013-5) → kontroler (widzi tylko status).
  Druga ścieżka: Bielik (onboarding) + PLLuM (kontrola) + ELI (podstawa prawna) + ElevenLabs (głos). Etykieta „Polskie modele, polska chmura”.
  Zrozumiałe dla laika: każdy blok ma jedno zdanie po polsku.
- `future`: statyczne karty „W przyszłości”: podgląd tylko przy zegarku; urząd nie dzwoni, tylko prosi w aplikacji; mObywatel przez zwykły telefon (asystent głosowy dla seniorów bez smartfona).
- Tryb „Pokaż, jak to działa”: scaffold przełącza klasę; agent D dodaje do `css/security.css` dopracowany styl pigułek `.tech` (animowane wejście, strzałki),
  oraz pływający przycisk-pigułkę w aplikacji „Architektura” widoczny tylko w trybie tech.
- Director `security`: „Zgubiłem telefon”, „Minęło 24 h bez odblokowania”, „Przywróć podgląd”.

### E. `home`, `docs`, `doc-full`, `compare` (AGENT E)
- `home` (tryb prosty — Halina): nagłówek jak benchmark (logo mObywatel + „Dzień dobry, Halino”), 3–4 DUŻE kafle (min. 120 px wysokości, ikona 40 px, tekst 20 px):
  „Moje dokumenty”, „Co widać na ekranie blokady” (→ settings), „Kto do mnie dzwoni?” (→ `call` z werdyktem 'yellow'... albo ekran wyjaśnienia F; użyj `go('call',{verdict:'green'})` tylko przez reżysera — z kafla otwórz arkusz z opisem funkcji i przyciskiem „Pokaż przykład”), „Pomocy” (zadzwoń do Kuby).
  Na dole duży przycisk mikrofonu (dekoracyjny, otwiera onboarding). Przełącznik „Tryb prosty / pełny” w rogu.
- `docs` (tryb pełny — jak benchmark): stos kart dokumentów (grafiki z `assets/card-*.png`), dotknięcie → `doc-full`.
- `doc-full`: po Face ID (jeśli `!state.unlocked` → najpierw `MO.ui.faceId()`): pełna karta z danymi `full.rows`, zdjęcie, przycisk „Pokaż QR”.
  Ikona oka „Ukryj dane”. Tu wolno pokazać PESEL itd.
- `compare`: ekran porównania „Dziś vs z podglądem”: dwie kolumny/timeline z krokami i czasem:
  Dziś: odblokuj telefon (Face ID) → otwórz aplikację → zaloguj → znajdź dokument → pokaż = ~14 s, 5 kroków;
  Z podglądem: spójrz na ekran blokady → dotknij karty = ~2 s, 1 krok. Animowany licznik sekund wyścigu po kliknięciu „Uruchom porównanie”.
  Dodatkowo „Co widzi kontroler”: dziś cały dowód z PESEL-em vs. „Aktywna ✓”.
- Wszystkie ekrany `app` mają dolną nawigację (Dokumenty · Usługi · Podgląd · Więcej) w stylu benchmarku; „Podgląd” → settings, „Więcej” → arkusz z linkami: Zabezpieczenia, Historia okazań, Architektura, W przyszłości, Porównanie, Zablokuj telefon (→ lock, `unlocked:false`).

### F. `call`, `call-why`, `lockdown`, `kuba`, widok dual (AGENT F) — zgłoszenie nr 2
- `call`: pełny ekran przychodzącego połączenia jak systemowy (rozmyta ciemna tapeta, numer „+48 22 560 16 00”, „Siedlce” / etykieta,
  przyciski Odrzuć/Odbierz, przesuwanie) + **pasek mObywatela na dole** z werdyktem (animowane wejście po 0,8 s „Sprawdzam połączenie…”):
  - green: „Połączenie potwierdzone · Dzwoni p. Anna Kowalska, ZUS Siedlce · Kod rozmowy: 4821 — poproś ją, żeby go podała.”
  - red: „To prawie na pewno oszust · Ten numer ZUS nigdy nie dzwoni (baza UKE: tylko przychodzące). Rozłącz się.” + [Zgłoś do CERT]
  - yellow: „Numer prawdziwy, ale rozmowy nikt nie zgłosił · Rozłącz się i oddzwoń sam.” + [Zadzwoń na oficjalną infolinię ZUS 22 560 16 00]
  - unknown: „Nieznany numer · ZUS nigdy nie prosi o kod BLIK, przelew ani instalację aplikacji.”
  Kolory: zielony/czerwony/bursztyn/szary, duże litery (dla seniora), ikona tarczy. Dotknięcie werdyktu → `call-why`.
  W stanie yellow i unknown widoczny czerwony przycisk „Ktoś mnie naciska” — wymaga **przytrzymania 2 s** (pierścień postępu) → `lockdown`.
  Werdykt odczytywany głosem (`MO.ui.speak`) po dotknięciu ikony głośnika. Tech tagi: `['register','dno','bielik','eleven']`.
- `call-why`: jedno zdanie o spoofingu, `MO.ui.legalCard('naduzycia')`, opis bazy DNO w UKE, „Bezpiecznie w sieci”.
- `lockdown`: „Zablokowano przelewy i zmiany danych na 24 h” (licznik), „Powiadomiliśmy Kubę”, `state.lockdown`, przycisk „Zadzwoń do Kuby”.
- `kuba`: ekran blokady telefonu wnuka z powiadomieniem push „Babcia Halina włączyła blokadę. Zadzwoń do niej.”
- `?demo=dual` lub przycisk reżysera: drugi telefon obok (w `#dual` lub obok `#phone` w `.stage`) — dwie ramki: ten sam numer ZUS,
  lewy werdykt green, prawy yellow, podpisy nad telefonami „Urzędnik zarejestrował rozmowę” / „Ktoś podszywa się pod ten numer”.
  Gdy w trybie dual uruchomiony lockdown → prawy telefon zmienia się w `kuba`. Na mobile dual pokazuje telefony jeden pod drugim lub zakładki.
- Director `calls`: 4 werdykty + „Widok dwóch telefonów” + „Zamknij połączenie”.

## 4. Styl — tokeny (z benchmarku, w `css/base.css`)

```
--bg:#f2f3f7 --surface:#fff --ink:#111216 --ink2:#5f6270 --ink3:#8b8e9a --hair:#e3e5eb
--red:#dc143c --red-dark:#b30f30 --red-wash:#fdecef --ok:#2e7d32 --ok-wash:#e9f5ea --warn:#9a5a00 --warn-wash:#fff3df
--blue:#0b5fd6 --ease:cubic-bezier(.22,.9,.24,1) --r-card:22px --r-btn:14px
--sans:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter",system-ui,sans-serif
theme: dowod #0a6be0→#0047b3, emeryt #0f8f7e→#0b5e66, student #6b3fd4→#3b1f8c, pj #c2185b→#7b1340
```
Każdy agent prefiksuje swoje klasy CSS (`.lk-` A, `.pr-` B, `.st-` C, `.sc-` D, `.ap-` E, `.cl-` F), żeby uniknąć kolizji.

## 5. Definicja „gotowe” dla każdego agenta
1. `cd app && python3 -m http.server 8080` i otwarcie `http://localhost:8080/?reset=1` — zero błędów w konsoli.
2. Zrzut ekranu Playwright (chromium jest zainstalowany: `require('playwright')`) każdego swojego ekranu w 390×844 i 1440×900; obejrzyj je i popraw, co brzydkie.
3. Brak PESEL/numeru/adresu w swoich ekranach podglądu (grep).
4. Nie edytujesz plików innych agentów. Jeśli kontrakt czegoś nie ma — dopisz to lokalnie w swoim pliku, a w raporcie zgłoś.
5. Raport końcowy: co zrobione, ścieżki zrzutów, znane braki.

## 6. Ustalenia po zbudowaniu szkieletu (OBOWIĄZUJĄ)
1. `params.doc` to **ID dokumentu (string)**, np. `'emeryt'`. Obiekt: `MO.state.doc(id)`. `?ekran=present&doc=emeryt` działa.
2. `MO.ui.h`, `icon`, `legalCard`, `techTag` zwracają „surowe” stringi (nie są escapowane przy zagnieżdżaniu w `h`). `MO.ui.raw(x)` robi to samo.
3. `MO.ui.sheet(html|node|null, {title, onClose})` → `{el, body, close}`.
4. Na mobile (≤520 px) zostaje 50 px status bara z zegarem `#sbClock` (bez wyspy/homebara). Ekrany rezerwują ~50 px u góry (padding-top ≥ 54 px).
5. `MO.director.section/button/toggle/select` można wołać przy ładowaniu pliku. Jest `MO.director.open()/close()/refresh()`.
6. Dodatki: `MO.state.switchPersona(id)`, `MO.state.addHistory(entry)`, `MO.state.params()`, `MO.router.has(name)`, `MO.ui.esc`, `MO.ui.EASE`.
7. `reset` → router idzie do `lock` (replace). Zmiana persony → `switchPersona` + `go('lock')`.
8. `#dual` to pusty kontener (ukryty, gdy pusty) — wypełnia go agent F.
