# Prototype Verification Evidence

## Static checks

- Date: 2026-11-26
- `node --check app.js` — exit code 0.
- Content check — 6 demo policy records, mobile media query present, and HTML/CSS/JS files served from the same origin.

## Browser check

- `python -m http.server 4173` — server started on `http://127.0.0.1:4173/`.
- `Invoke-WebRequest http://127.0.0.1:4173/` — HTTP 200, HTML response 5424 bytes.
- Microsoft Edge headless screenshot at 390×844 — completed and produced `edge-check/mobile.png` during the run.
- Visual observation: nonblank mobile layout; header, hero, signal strip, filter controls, policy cards, and the start of the method section render without visible horizontal overflow or overlapping text.

## Limitations

- `git diff --check` was not applicable before the first commit because the repository had no tracked baseline.
- Screenshot verification confirms rendering, not full automated interaction coverage.
- Records are intentionally labeled demo data; real source crawling, deduplication, opportunity scoring, and phone delivery remain P02–P05 tasks.
