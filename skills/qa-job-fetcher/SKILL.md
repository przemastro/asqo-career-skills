---
name: qa-job-fetcher
version: 0.1.0
description: Filter and deduplicate QA listings from an approved feed.
---
# qa-job-fetcher

Filter and deduplicate QA listings from an approved feed. The host provides authorized inputs. The isolated skill has no access to the network, devices or storage. It returns text for local review. Never supply credentials or include identifiers in examples.

## Input and limitations

Process a normalized jobs response supplied by the Hub. This skill cannot access job boards directly. It counts IT listings and selects QA roles by title. The first occurrence of an ID or public URL wins. Prefix IDs with the provider name when combining sources. The report shows up to 20 listings.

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
      "id": "C",
      "title": "Senior QA",
      "company": "Company A",
      "url": "https://example.org/jobs/a?utm_source=feed",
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
      "id": "D",
      "title": "Developer"
    }
  ]
}
```

Run `node --test skill.test.mjs` from this directory.
