---
name: qa-job-monitor
version: 0.1.0
description: Unikalne identyfikatory ofert QA w dwóch zestawieniach
---
# qa-job-monitor

## Wejście

Zestawienia ofert QA z tym samym filtrem.

## Zadanie

Usuń duplikaty i sprawdź porównywalność okresów.

## Wynik

Liczba ofert i trend z zakresem dat.

## Ograniczenia

Tylko przekazane dane. Bez działań zewnętrznych. Oznacz braki i nie uzupełniaj ich domysłami.

## Pilot lokalny 0.1.0

Unikalne identyfikatory ofert QA w dwóch zestawieniach. Wejściem jest obiekt JSON według przykładu. Wynikiem jest tekst do przeglądu. Brak połączeń z siecią, zapisu i dostępu do urządzeń. Podawaj wyłącznie zanonimizowane dane. Daty w formacie RRRR-MM-DD.

```json
{
  "before": {
    "date": "2026-01-05",
    "filter": "QA PL",
    "ids": [
      "A"
    ]
  },
  "after": {
    "date": "2026-01-12",
    "filter": "QA PL",
    "ids": [
      "A",
      "B",
      "B"
    ]
  }
}
```

Test z katalogu skilla — `node --test skill.test.mjs`.

Z katalogu repozytorium uruchom przykład poleceniem `node pilot.mjs qa-job-monitor`. Własne dane przekaż jako ostatni argument, np. `node pilot.mjs qa-job-monitor dane.json`. Uruchamiaj wyłącznie sprawdzony kod z tej gałęzi.
