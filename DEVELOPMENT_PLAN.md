# Development Plan

## Phase 1: Evidence-first mobile prototype

### P01 Policy radar prototype (DONE)
- Goal: give the user a usable mobile dashboard and opportunity detail flow.
- Non-goal: live crawling, AI extraction, or actual push delivery.
- Inputs: confirmed Guangdong scope, IT-first but cross-industry opportunity policy.
- Deliverables: mobile UI, demo policy cards, schema, filters, detail drawer, preference controls.
- Acceptance: dashboard loads offline; cards expose source facts/inference/next action; filters update results; detail view opens and closes; mobile layout remains usable.
- Verification: `node --check app.js`, `git diff --check`, browser/manual mobile check.

## Phase 2: Official source inventory and ingestion investigation

### P02 Source inventory (DONE)
- Deliverables: [inventory](docs/source-inventory.md), [source registry](docs/contracts/source-registry.md), and [HTTP/content evidence](docs/evidence/source-inventory.md).
- Acceptance: official national and provincial sources, portals and agency entries for all 21 Guangdong cities, accessible content samples across all three levels, and explicit unresolved access/monitoring status. No crawler, model, phone push, or UI change.
- Release gate: documentation/JS checks and independent P02 commit on `main`; verify the live ref with `git ls-remote --heads origin main` after a non-force push.

### P03 Normalized ingestion (TODO)
- Inputs: [source registry](docs/contracts/source-registry.md) and [P02 checkpoint](docs/sessions/2026-11-26-policy-source-inventory.md).
- Implement source health and trusted baselines before testing the Guangdong DRC notices and industry funds adapters. Add the other static P1 candidates, then national and daily regional sources; leave unconfirmed sources disabled.
- Gate: verify access policy, parser coverage and independent failure reporting, including challenge/empty HTML, missing pages, duplicates, in-place revisions, and 304 with/without trusted baseline.

## Phase 3: Ranking and delivery

### P04 Opportunity analysis rules (TODO)
- Implement evidence-stage scoring, sector potential, personal fit, and cost-bounded trial plans.

### P05 Mobile notification delivery (TODO)
- Choose and implement a user-controlled notification channel after prototype content is accepted.

## Phase 4: acceptance and optional app shell

### P06 PWA/app packaging investigation (TODO)
- Reassess PWA versus APK only after the backend and notification contract are stable.
