---
name: qa-market-trends
version: 0.1.0
description: Compare like-for-like job samples, salary ranges and requirements.
---
# qa-market-trends

Compare like-for-like job samples, salary ranges and requirements. The host provides authorized inputs. The isolated skill has no access to the network, devices or storage. It returns text for local review. Never supply credentials or include identifiers in examples.

## Input and limitations

Supply two IT samples from the same providers and filter. Use a consistent salary basis in both samples. QA roles are identified by title. Full coverage requires all listed skills in `known`. Salary comparisons use complete ranges grouped by title, currency, period and contract. Requirement shares include only roles with explicit requirements and job titles seen in both samples. Changes in sample mix may affect the result.

## Synthetic example

```json
{
  "from": "2026-02-01",
  "to": "2026-02-08",
  "filter": "IT PL",
  "known": [
    "SQL",
    "Playwright"
  ],
  "before": [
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
      "title": "Developer"
    }
  ],
  "after": [
    {
      "id": "A",
      "title": "Senior QA",
      "company": "Company A",
      "url": "https://example.org/jobs/a",
      "skills": [
        "SQL",
        "Playwright",
        "Python"
      ],
      "min": 16000,
      "max": 21000,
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
    }
  ]
}
```

Run `node --test skill.test.mjs` from this directory.
