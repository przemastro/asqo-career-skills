---
name: cv-job-match
version: 0.1.0
description: Compare skills against local CV keywords and list uncertain requirements.
---
# cv-job-match

Compare skills against local CV keywords and list uncertain requirements. The host provides authorized inputs. The isolated skill has no access to the network, devices or storage. It returns text for local review. Never supply credentials or include identifiers in examples.

## Input and limitations

Supply only anonymous skill labels in `known`, never a full CV. Compare skill names after normalizing case and whitespace. The report ranks up to 20 jobs by the fraction of stated requirements covered. Verify unmatched terms manually.

## Synthetic example

```json
{
  "jobs": [
    {
      "id": "A",
      "title": "Senior QA",
      "company": "Company A",
      "url": "https://example.org/jobs/a",
      "skills": [
        "SQL",
        "Playwright"
      ],
      "min": 15000,
      "max": 19000,
      "currency": "PLN",
      "period": "month",
      "contract": "employment"
    },
    {
      "id": "B",
      "title": "QA Automation",
      "company": "Company B",
      "url": "https://example.org/jobs/b",
      "skills": [
        "Playwright",
        "Java"
      ]
    },
    {
      "id": "D",
      "title": "Tester"
    }
  ],
  "known": [
    "SQL",
    "playwright"
  ]
}
```

Run `node --test skill.test.mjs` from this directory.
