---
name: qa-it-report
version: 0.2.0
description: Compare QA and IT job counters across two portals on shared dates
---

# QA and IT market report

Run `node pilot.mjs qa-it-report` for the synthetic example. Output is JSON text. The local host renders four SVG charts and a short Polish comparison. The isolated skill has no external capabilities.

- samples in increasing YYYY-MM-DD order. Each date has jj (Just Join IT all locations, Testing), pracuj (IT Pracuj.pl, QA/Testing) or both. Supply positive it and nonnegative qa counters together. Omit a missing board. Keep the scope fixed across runs.
- Optional ids is one opaque listing ID per QA position. Repeated IDs count once within the portal. Alternatively pass a verified unique count. The public counter adapter supplies neither. No cross-board totals.
- The first shared date with positive counts sets all four indices to 100. Notes compare the two latest common dates, independent of spacing. Shares use raw QA / IT.
- Optional archive holds Just Join IT weekly readings {week:"YYYY-MM-1",qa:100} (week slots 1–5). Gaps are skipped. Optional uniqueRatio in (0,1] estimates distinct listings for the archive only.
- Optional forecast holds explicit future Just Join scenarios {date,qa,unique} in chronological order. These projections never enter comparisons. The host drops expired scenarios on refresh. Keep a separate copy for backtesting.

See the root README for offline rendering and the optional host collector.

Compare exact paired dates at 7, 28, 30, 90, 91, 364 and 365 days. Missing dates stay missing. Do not infer seasonal effects from one year. Archive averages weight only available readings.

## Synthetic example

```json
{
  "samples": [
    {
      "date": "2026-01-01",
      "jj": {
        "it": 2000,
        "qa": 100
      },
      "pracuj": {
        "it": 500,
        "qa": 25
      }
    },
    {
      "date": "2026-01-08",
      "jj": {
        "it": 2100,
        "qa": 90
      },
      "pracuj": {
        "it": 510,
        "qa": 24
      }
    }
  ]
}
```
