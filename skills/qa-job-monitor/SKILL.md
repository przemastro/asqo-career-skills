---
name: qa-job-monitor
version: 0.1.0
description: Count distinct QA listings across two samples
---

# Count distinct QA listings across two samples

Provide two dated samples with the same filter. Use opaque public job IDs. This pilot counts each ID once per sample, reports the change and rejects mismatched filters or dates in the wrong order.

## Local pilot

Pass an anonymized JSON object and review the returned text. This pilot has no network, storage or device access. Use ISO dates in YYYY-MM-DD format.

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

From the repository root, run `node pilot.mjs qa-job-monitor` with the example or append the path to a sanitized JSON file. Run `node --test skill.test.mjs` from the skill directory.
