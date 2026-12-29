---
name: skill-gap-review
version: 0.1.0
description: Identify up to three requirements to confirm
---

# Identify up to three requirements to confirm

Supply skill names and lists of job requirements. The pilot counts each skill once per offer and compares names without regard to case. A missing name is a prompt for verification, not a conclusion about ability. Each of the top three items includes an exercise.

## Local pilot

Pass an anonymized JSON object and review the returned text. This pilot has no network, storage or device access. Use ISO dates in YYYY-MM-DD format.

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

From the repository root, run `node pilot.mjs skill-gap-review` with the example or append the path to a sanitized JSON file. Run `node --test skill.test.mjs` from the skill directory.
