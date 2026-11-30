# „Okaż, nie pokaż” — prototyp na mObywatel Challenge

Koncepcja konkursowa: podgląd dokumentów mObywatela bez odblokowania telefonu. Ekran blokady pokazuje
tylko tyle, ile użytkownik sam wybrał (status, imię, dane), a pełne dane — PESEL, numer dokumentu,
adres i zdjęcie — dopiero po Face ID.

Prototyp to czysty HTML, CSS i JavaScript (bez buildu, bez npm, bez frameworków). Wygląd opiera się na
benchmarku mObywatel (MIT, Janusz Cieszyński), w `vendor/benchmark/`.

**Koncepcja konkursowa · nie jest to oficjalna aplikacja mObywatel · wszystkie dane są fikcyjne.**

## Uruchomienie lokalnie

```bash
cd app
python3 -m http.server 8080
# otwórz http://localhost:8080/?reset=1
```

Potrzebne jest połączenie z internetem do Google Fonts (Inter) i cdnjs (biblioteka `qrcode-generator` 1.4.4).

## Parametry URL

| Parametr | Działanie |
|---|---|
| `?reset=1` | czyści zapisany stan (localStorage) |
| `?osoba=halina` / `?osoba=kacper` | wybór persony |
| `?tech=1` | włącza tryb „Pokaż, jak to działa” (tagi technologii) |
| `?demo=dual` | widok dwóch telefonów (rozmowa z ZUS) |
| `?ekran=<nazwa>` | start od wskazanego ekranu, np. `?ekran=settings` |
| `?rezyser=1` | pływający przycisk „Reżyser” (wygodne na telefonie) |

Parametry w adresie mają pierwszeństwo przed zapisanym stanem.

## Panel reżysera

Po prawej stronie telefonu (na desktopie) albo po potrójnym dotknięciu zegara w pasku stanu (na telefonie)
jest panel reżysera — narzędzie do pokazu, nie część aplikacji. Zawiera skróty do ekranów, przełącznik
trybu technicznego i scenariusz demo (60 s).

## Publikacja

Katalog `app/` jest gotowy do publikacji statycznej: `netlify.toml` i `vercel.json` wskazują `app` jako katalog wyjściowy.
GitHub Pages wymaga wskazania katalogu `app/` jako źródła.

## Struktura

- `app/index.html` — jedyny plik HTML, ładuje wszystkie style i skrypty
- `app/js/` — dane (`data.js`), stan (`state.js`), UI (`ui.js`), router (`router.js`), panel reżysera (`director.js`), start (`main.js`), ekrany (`screens/`)
- `app/css/` — tokeny i wspólne komponenty (`base.css`) oraz style ekranów
- `docs/SPEC.md` — kontrakt techniczny; `docs/plan.md` — plan konkursowy
