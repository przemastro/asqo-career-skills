# ASQO · Career

These pilots run locally on authorized input. The Hub verifies the exact revision and sample output before approval. A repository update alone grants no permission. Never commit personal reports or credentials.

## Skills

- [cv-job-match](skills/cv-job-match/SKILL.md) · 0.1.0
- [qa-job-fetcher](skills/qa-job-fetcher/SKILL.md) · 0.1.0
- [qa-job-monitor](skills/qa-job-monitor/SKILL.md) · 0.1.0
- [qa-market-trends](skills/qa-market-trends/SKILL.md) · 0.1.0
- [skill-gap-review](skills/skill-gap-review/SKILL.md) · 0.1.0

Run `node --test` for the synthetic test suite. For JSON pilots use `node pilot.mjs <skill-id>` to run a sample. The networking and input adapters live outside the isolated skill runtime.

## Career Assistant · QA and IT

- [qa-it-report](skills/qa-it-report/SKILL.md) · 0.3.0

Run locally with Node 22+ from the repository root. Keep private data outside the checkout.

    node career.mjs "Misiek, wywołaj Career Assistanta" skills/qa-it-report/example.json /tmp/demo.html

To collect Just Join IT public IT and Testing counters on demand, install Playwright and its Chromium in the host environment. Start a private JSON file with {"samples":[]} or use an existing history. For example:

    node career.mjs "Wywołaj Career Assistanta" ~/history.json ~/report.html --collect

Only use collection where permitted. One complete pair per Warsaw day. A failed parse keeps the last report with a warning. A repeated date reuses its saved counters. Verify counters when page structure changes. The adapter sends no history to Just Join IT. Without --collect it reads saved data offline. The command accepts a transcript argument. Voice capture, Hub approval and scheduling live outside this pilot.


### One command

With Playwright and its Chromium installed, put your private career-history.json in ~/.asqo/career/ and run:

    node career.mjs "Odpal mi AI Career Asystenta"

The default run refreshes missing daily counters and writes ~/.asqo/career/Career-QA-IT.html. Without history it starts with the first complete pair. Explicit input/output paths remain offline unless --collect is supplied. Archive week slots never become invented calendar dates. 7/28/30/90/91/364/365-day changes use exact dates. Repeated snapshots measure active listings, not new jobs. Do not compare distinct postings without verified IDs.
