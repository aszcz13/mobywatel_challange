/* Dane fikcyjne — koncepcja konkursowa. Wszystkie nazwiska, numery i adresy są zmyślone. */
(function () {
  'use strict';
  window.MO = window.MO || {};

  MO.data = {};

  MO.data.LEVELS = [
    { id: 0, name: 'Ukryty',          short: 'Ukryty', desc: 'Dokument nie pojawia się na ekranie blokady.' },
    { id: 1, name: 'Sam status',       short: 'Sam status', desc: 'Ważność i uprawnienie, bez danych osobowych.' },
    { id: 2, name: 'Status i imię',    short: 'Status i imię', desc: 'Dodatkowo imię i inicjał nazwiska.' },
    { id: 3, name: 'Status i dane',    short: 'Status i dane', desc: 'Imię, nazwisko i data urodzenia.' }
  ];

  MO.data.NEVER = ['PESEL', 'numer dokumentu', 'adres', 'zdjęcie w pełnej rozdzielczości'];

  MO.data.PERSONAS = {
    halina: {
      id: 'halina', imie: 'Halina', wolacz: 'Halino', nazwisko: 'Nowak', wiek: 76, miasto: 'Siedlce',
      opis: 'Siedlce, 76 lat, emerytka. Wnuk Kuba jest osobą zaufaną.',
      photo: 'assets/foto-halina.svg', simpleMode: true,
      trusted: { imie: 'Kuba', rel: 'wnuk' },
      docs: [
        {
          id: 'dowod', name: 'mDowód', short: 'Dowód', issuer: 'Minister Spraw Wewnętrznych i Administracji',
          theme: 'dowod', img: 'assets/card-mdowod.png',
          status: 'Ważny', statusOk: true,
          claim: 'Potwierdza tożsamość i obywatelstwo',
          attrs: ['Pełnoletność ✓'], validTo: '14.03.2031',
          l2: { name: 'Halina N.' },
          l3: { name: 'Halina Nowak', born: '14.03.1950' },
          full: { rows: [
            ['PESEL', '50031412345'],
            ['Numer dokumentu', 'ABC 558210'],
            ['Adres', 'ul. Pułaskiego 14/3, 08-110 Siedlce'],
            ['Imiona rodziców', 'Stanisław, Wanda'],
            ['Wydany przez', 'Prezydenta Miasta Siedlce']
          ] },
          defaultLevel: 1,
          contexts: ['office', 'pharmacy'],
          legal: 'mobywatel'
        },
        {
          id: 'emeryt', name: 'Legitymacja emeryta', short: 'Legitymacja', issuer: 'ZUS Oddział w Siedlcach',
          theme: 'emeryt', img: 'assets/card-legitymacja-bez.png',
          status: 'Aktywna', statusOk: true,
          claim: 'Uprawnia do ulg w komunikacji',
          attrs: ['Status emeryta ✓', 'Ulga 50%'], validTo: 'bezterminowo',
          l2: { name: 'Halina N.' },
          l3: { name: 'Halina Nowak', born: '14.03.1950' },
          full: { rows: [
            ['PESEL', '50031412345'],
            ['Numer legitymacji', 'ZUS/EM/2024/558 210'],
            ['Adres', 'ul. Pułaskiego 14/3, 08-110 Siedlce'],
            ['Numer konta ZUS', '**** **** **** 1182'],
            ['Wydana', '02.09.2024']
          ] },
          defaultLevel: 1,
          contexts: ['bus', 'train'],
          legal: 'ulgi'
        },
        {
          id: 'pj', name: 'mPrawo jazdy kat. B', short: 'Prawo jazdy', issuer: 'Starostwo Powiatowe w Siedlcach',
          theme: 'pj', img: 'assets/card-prawo-jazdy.png',
          status: 'Ważne', statusOk: true,
          claim: 'Uprawnia do kierowania pojazdami kat. B',
          attrs: ['Kat. B'], validTo: '22.06.2028',
          l2: { name: 'Halina N.' },
          l3: { name: 'Halina Nowak', born: '14.03.1950' },
          full: { rows: [
            ['PESEL', '50031412345'],
            ['Numer prawa jazdy', 'SD 123456'],
            ['Adres', 'ul. Pułaskiego 14/3, 08-110 Siedlce'],
            ['Data wydania', '22.06.2008']
          ] },
          defaultLevel: 0,
          contexts: ['office'],
          legal: 'eudi'
        }
      ]
    },
    kacper: {
      id: 'kacper', imie: 'Kacper', wolacz: 'Kacprze', nazwisko: 'Zieliński', wiek: 20, miasto: 'Gdańsk',
      opis: 'Gdańsk, 20 lat, student.',
      photo: 'assets/foto-kacper.jpg', simpleMode: false,
      docs: [
        {
          id: 'dowod', name: 'mDowód', short: 'Dowód', issuer: 'Prezydent Miasta Gdańska',
          theme: 'dowod', img: 'assets/card-mdowod.png',
          status: 'Ważny', statusOk: true,
          claim: 'Potwierdza tożsamość i obywatelstwo',
          attrs: ['Pełnoletność ✓'], validTo: '08.11.2032',
          l2: { name: 'Kacper Z.' },
          l3: { name: 'Kacper Zieliński', born: '09.07.2006' },
          full: { rows: [
            ['PESEL', '06070912347'],
            ['Numer dokumentu', 'CDE 774102'],
            ['Adres', 'ul. Grunwaldzka 41/12, 80-244 Gdańsk'],
            ['Imiona rodziców', 'Marek, Joanna'],
            ['Wydany przez', 'Prezydenta Miasta Gdańska']
          ] },
          defaultLevel: 1,
          contexts: ['bus', 'train', 'shop'],
          legal: 'mobywatel'
        },
        {
          id: 'student', name: 'mLegitymacja studencka', short: 'Legitymacja', issuer: 'Politechnika Gdańska',
          theme: 'student', img: null,
          status: 'Ważna', statusOk: true,
          claim: 'Uprawnia do ulgi studenckiej 51% w komunikacji',
          attrs: ['Status studenta ✓', 'Ulga 51%'], validTo: '31.03.2027',
          l2: { name: 'Kacper Z.' },
          l3: { name: 'Kacper Zieliński', born: '09.07.2006' },
          full: { rows: [
            ['PESEL', '06070912347'],
            ['Numer albumu', '171 442'],
            ['Wydział', 'Wydział Elektroniki, Telekomunikacji i Informatyki'],
            ['Adres', 'ul. Grunwaldzka 41/12, 80-244 Gdańsk']
          ] },
          defaultLevel: 1,
          contexts: ['bus', 'train'],
          legal: 'ulgi'
        },
        {
          id: 'pj', name: 'mPrawo jazdy kat. B', short: 'Prawo jazdy', issuer: 'Starostwo Powiatowe w Gdańsku',
          theme: 'pj', img: 'assets/card-prawo-jazdy.png',
          status: 'Ważne', statusOk: true,
          claim: 'Uprawnia do kierowania pojazdami kat. B',
          attrs: ['Kat. B'], validTo: '14.01.2036',
          l2: { name: 'Kacper Z.' },
          l3: { name: 'Kacper Zieliński', born: '09.07.2006' },
          full: { rows: [
            ['PESEL', '06070912347'],
            ['Numer prawa jazdy', 'GD 884510'],
            ['Adres', 'ul. Grunwaldzka 41/12, 80-244 Gdańsk'],
            ['Data wydania', '14.01.2026']
          ] },
          defaultLevel: 0,
          contexts: [],
          legal: 'eudi'
        }
      ]
    }
  };

  // Fact-check 2026-11-28: akty polskie zweryfikowane w API ELI Sejmu (api.sejm.gov.pl/eli),
  // treść artykułów sprawdzona w tekście ujednoliconym; akty UE w Urzędzie Publikacji UE (Cellar).
  MO.data.LEGAL = {
    mobywatel: {
      title: 'Ustawa o aplikacji mObywatel', cite: 'Dz.U. 2023 poz. 1234', art: 'art. 7 ust. 4–5',
      why: 'Dokument mObywatel zastępuje dowód osobisty tam, gdzie przepis wymaga potwierdzenia tożsamości. Nie służy do przekraczania granicy.',
      url: 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20230001234', verified: true
    },
    rodo: {
      title: 'RODO — minimalizacja danych', cite: 'Rozporządzenie (UE) 2016/679', art: 'art. 5 ust. 1 lit. c',
      why: 'Pokazujesz tylko te dane, które są potrzebne do celu — nic więcej.',
      url: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj', verified: true
    },
    eudi: {
      title: 'Europejski portfel tożsamości (eIDAS 2)', cite: 'Rozporządzenie (UE) 2024/1183, zmieniające rozp. (UE) nr 910/2014', art: 'art. 5a ust. 4 lit. a',
      why: 'Portfel musi umożliwiać selektywne ujawnianie danych, np. „pełnoletni” bez daty urodzenia.',
      url: 'https://eur-lex.europa.eu/eli/reg/2024/1183/oj', verified: true
    },
    naduzycia: {
      title: 'Ustawa o zwalczaniu nadużyć w komunikacji elektronicznej', cite: 'Dz.U. 2023 poz. 1703', art: 'art. 3 ust. 1 pkt 3 i art. 16',
      why: 'Podszywanie się pod numer (CLI spoofing) jest zakazane, a operator musi takie połączenie zablokować lub ukryć numer.',
      url: 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20230001703', verified: true
    },
    ulgi: {
      title: 'Ustawa o uprawnieniach do bezpłatnych i ulgowych przejazdów', cite: 'Dz.U. 1992 nr 54 poz. 254', art: 'art. 3 i art. 4 ust. 4',
      why: 'Ulga wynika ze statusu (emeryt, student), więc kontroler nie potrzebuje Twojego PESEL-u. W komunikacji miejskiej zasady ulg ustala uchwała rady gminy.',
      url: 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU19920540254', verified: true
    }
  };

  MO.data.TECH = {
    enclave: 'Klucz w Secure Enclave / StrongBox',
    sdjwt: 'Podpisane atrybuty (SD-JWT, EUDI)',
    widget: 'Widżet systemowy (WidgetKit / Glance)',
    iso: 'Weryfikacja offline ISO/IEC 18013-5',
    bielik: 'Bielik 11B (CloudFerro)',
    pllum: 'PLLuM — kontrola zgodności z przepisem',
    eli: 'API ELI Sejmu / MCP polskie-prawo',
    eleven: 'ElevenLabs — polski głos',
    stt: 'ElevenLabs Scribe — mowa na tekst',
    dno: 'Baza DNO w UKE',
    register: 'Rejestr połączeń urzędów',
    blik: 'BLIK / ePłatności'
  };

  MO.data.CONTEXTS = {
    none: 'Brak',
    bus: 'Autobus',
    train: 'Pociąg',
    pharmacy: 'Apteka',
    office: 'Urząd',
    shop: 'Sklep (alkohol 18+)'
  };

  // Stan startowy historii okazań (per persona).
  MO.data.HISTORY_SEED = {
    halina: [
      { ts: '2026-11-26T08:14:00', who: 'Kontrola biletów ZTM Siedlce', doc: 'emeryt', what: 'status', how: 'qr' },
      { ts: '2026-11-21T10:42:00', who: 'Apteka „Pod Lipami”, Siedlce', doc: 'dowod', what: 'status', how: 'podglad' },
      { ts: '2026-11-21T10:40:00', who: 'Apteka „Pod Lipami”, Siedlce', doc: 'emeryt', what: 'status', how: 'podglad' },
      { ts: '2026-11-14T16:05:00', who: 'Urząd Miasta Siedlce — Wydział Ewidencji', doc: 'dowod', what: 'status', how: 'qr' }
    ],
    kacper: [
      { ts: '2026-11-25T07:52:00', who: 'Kontrola biletów KM Gdańsk', doc: 'student', what: 'status', how: 'qr' },
      { ts: '2026-11-18T19:30:00', who: 'Sklep „Stary Browar” (alkohol 18+)', doc: 'dowod', what: 'status', how: 'podglad' }
    ]
  };
})();
