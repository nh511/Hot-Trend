# P02 checkpoint: official Guangdong policy sources

- Actual session date: 2026-12-14 (UTC+08:00). Filename retained as requested for the project series.
- Goal: inventory official policy sources and give P03 a source registry and an evidence-backed onboarding order.
- Status: DONE for investigation and contract delivery. Release requires a non-force push and equality of the live `main` SHA to the P02 commit; live Git is the authority for that check.
- Branch and verified baseline: clean `main` at `64f223dfe2bdeb30539c8ea2e85dcd2b9cb9438b`; `origin` fetch/push point to `https://github.com/nh511/Hot-Trend.git`. Remote preflight confirmed the same SHA after one timeout; fetch confirmed no divergence.
- Working-tree/user changes: no pre-existing uncommitted changes. This task is documentation-only.
- Scope completed: 144 records spanning national, provincial and all 21 city governments and their development, industry, data and finance entry points; targeted list/detail and attachment probes; access risks, priorities and cadence.
- Scope intentionally not started: crawler, recurring polling, AI/model integration, actual phone push, and any P01 UI behavior change.
- Contract consumed: `docs/contracts/policy-schema.md`. Contract produced: `docs/contracts/source-registry.md`.
- Verification: fixed and department HTTP batches and eight list/detail samples summarized in `docs/evidence/source-inventory.md`. Table check verifies 144 unique IDs, matching URL evidence, all 21 cities × 5 roles, fixed column counts and required values; PowerShell snippet parser check, `node --check app.js`, `git diff --check` and `git status --short` are release checks.
- Environment: PowerShell 7.7.0, Node v24.20.0, Git 2.56.0.windows.4; no committed scripts or raw payloads.
- Failures and repairs: initial local batch parser and evidence table generation issues fixed and rerun; first GitHub preflight timed out, retry and fetch succeeded. Site failures and reproducible commands are in the evidence file. None of the unavailable pages was marked nonexistent.
- Remaining acceptance: no P02 source-side implementation required. Scheduled reliability, robots/terms, increment completeness, full per-city procurement filters, and unavailable/detail-pending endpoints are P03 qualification work, not verified facts.
- Next exact action (only after authorization): review the registry and the access policy of `gd.iit.funds` and `gd.drc.notices`; start P03 by testing valid-baseline, unsuccessful-fetch, and unchanged-result handling before enabling any schedule.
- Minimum resume files: `AGENTS.md`, `PROJECT_STATE.md`, `TASK_STATUS.md`, this checkpoint, `docs/contracts/source-registry.md`, `docs/contracts/policy-schema.md`, and the P1 rows and evidence.
