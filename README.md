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

- [qa-it-report](skills/qa-it-report/SKILL.md) · 0.1.0

Run locally with Node 22+ from the repository root. Keep private data outside the checkout.

    node career.mjs "Misiek, wywołaj Career Assistanta" skills/qa-it-report/example.json /tmp/demo.html

To collect both public counters on demand, install Playwright and its Chromium in the host environment. Start a private JSON file with {"samples":[]} or use an existing history. For example:

    node career.mjs "Wywołaj Career Assistanta" ~/history.json ~/report.html --collect

Only use collection where permitted. One complete pair per Warsaw day. A failed parse or duplicate date aborts the update. Verify counters when page structure changes. The adapter sends no history to the portals. Without --collect it reads saved data offline. The command accepts a transcript argument. Voice capture, Hub approval and scheduling live outside this pilot.
