# Development Plan

## Phase 1: Evidence-first mobile prototype

### P01 Policy radar prototype (IN_PROGRESS)
- Goal: give the user a usable mobile dashboard and opportunity detail flow.
- Non-goal: live crawling, AI extraction, or actual push delivery.
- Inputs: confirmed Guangdong scope, IT-first but cross-industry opportunity policy.
- Deliverables: mobile UI, demo policy cards, schema, filters, detail drawer, preference controls.
- Acceptance: dashboard loads offline; cards expose source facts/inference/next action; filters update results; detail view opens and closes; mobile layout remains usable.
- Verification: `node --check app.js`, `git diff --check`, browser/manual mobile check.

## Phase 2: Official source inventory and ingestion investigation

### P02 Source inventory (TODO)
- Identify official国务院、发改委、广东省和地市 source URLs and update patterns.
- Produce source freshness, robots/access, parsing, and failure-handling notes.

### P03 Ingestion contract (TODO)
- Implement normalized policy records, deduplication, version tracking, and source health.

## Phase 3: Ranking and delivery

### P04 Opportunity analysis rules (TODO)
- Implement evidence-stage scoring, sector potential, personal fit, and cost-bounded trial plans.

### P05 Mobile notification delivery (TODO)
- Choose and implement a user-controlled notification channel after prototype content is accepted.

## Phase 4: acceptance and optional app shell

### P06 PWA/app packaging investigation (TODO)
- Reassess PWA versus APK only after the backend and notification contract are stable.
