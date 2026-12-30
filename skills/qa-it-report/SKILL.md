---
name: qa-it-report
version: 0.3.0
description: Compare Just Join IT Testing and IT counters and trends
---

# Just Join IT report

Use dated samples in increasing YYYY-MM-DD order. Each jj object holds positive it and nonnegative qa counters for all locations and Testing. Optional ids or a verified unique count measure distinct listings. QA share uses the raw counts. The first positive QA sample anchors indices.

Optional archive contains week (YYYY-MM-1 through YYYY-MM-5) and qa. Omit missing weeks. An archive alone works with an empty samples array. Optional uniqueRatio estimates distinct listings. Optional forecast contains dated future qa and unique scenarios, excluded from historical comparisons. Compare only exact dates. One year does not establish seasonality.

The isolated worker has no capabilities. See README for the offline runner and optional host collector.

## Synthetic example

```json
{
  "samples": [
    {
      "date": "2026-01-01",
      "jj": {
        "it": 2000,
        "qa": 100
      }
    },
    {
      "date": "2026-01-08",
      "jj": {
        "it": 2100,
        "qa": 90
      }
    }
  ]
}
```
