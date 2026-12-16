# P03 live acceptance checkpoint

- Status: IN_PROGRESS. User accepted both public columns for personal learning only (D005/D006). Site bulk and scheduling policy remains unconfirmed. Sources are `candidate` / `manual_only`; no scheduler.
- Scope completed: detail adapter and local regressions; one representative HTTPS detail per source, plus two complete XLS GETs from IIT (`21504` and `22016` bytes). Both details yielded body digests and IIT yielded file digests. This does not establish that all bodies and attachments were extracted completely.
- Partial run: IIT historical inventory digest pass was interrupted locally at 15/393 saved detail records; DRC has only its separate representative sample. `%TEMP%/hot-trend-p03-digest-run.json` holds partial test records, not a trusted comparison snapshot. Do not resume it directly: the runner is gated off pending bulk access and scope review.
- Known gap: item-level diagnostics and historical transport review cannot establish fresh list-to-detail coverage. Complete extraction, attachment coverage and coherent evidence for the chosen scope are still required. Never report no updates after partial or failed coverage.
- Verification: local tests, syntax and diff checks; the direct bulk entrypoint rejects both candidate sources before making a request. No commit or push.
- Next action: agree whether P03 acceptance is the full source baseline or a bounded manual ingestion proof; verify the chosen scope without changing source enablement or starting a scheduler automatically.
