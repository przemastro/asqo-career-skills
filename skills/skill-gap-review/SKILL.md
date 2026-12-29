---
name: skill-gap-review
version: 0.1.0
description: Do trzech najczęstszych braków w wymaganiach ofert
---
# skill-gap-review

## Wejście

Lista kompetencji i wymagania ofert.

## Zadanie

Porównaj wymagania z potwierdzonymi umiejętnościami.

## Wynik

Trzy priorytety rozwoju i propozycje ćwiczeń.

## Ograniczenia

Tylko przekazane dane. Bez działań zewnętrznych. Oznacz braki i nie uzupełniaj ich domysłami.

## Pilot lokalny 0.1.0

Do trzech najczęstszych braków w wymaganiach ofert. Wejściem jest obiekt JSON według przykładu. Wynikiem jest tekst do przeglądu. Brak połączeń z siecią, zapisu i dostępu do urządzeń. Podawaj wyłącznie zanonimizowane dane. Daty w formacie RRRR-MM-DD.

```json
{
  "known": [
    "Playwright"
  ],
  "offers": [
    [
      "Playwright",
      "Appium"
    ],
    [
      "Appium",
      "CI"
    ]
  ]
}
```

Test z katalogu skilla — `node --test skill.test.mjs`.

Z katalogu repozytorium uruchom przykład poleceniem `node pilot.mjs skill-gap-review`. Własne dane przekaż jako ostatni argument, np. `node pilot.mjs skill-gap-review dane.json`. Uruchamiaj wyłącznie sprawdzony kod z tej gałęzi.
