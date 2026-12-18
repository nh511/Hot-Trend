# P04 opportunity analysis evidence

- Verification date: 2026-12-18 (Asia/Shanghai).
- Scope: the six exact records in `docs/evidence/p03-bounded-digests.json`, three from `gd.iit.funds` and three from `gd.drc.notices`. This is a bounded analysis sample, not a source-wide baseline.
- Implementation: `p04/opportunity-analysis.js`; deterministic offline runner `p04/manual-analysis-run.js`; test fixture `p04/fixtures/analysis-input.json`.
- Output: [six analysis records](p04-analysis.json).

## Contract behavior

- The manifest gate rejects any scope other than exactly two P03 sources with exactly three items each.
- Each output record carries `sourceFacts`, `inference`, `content` layers, sector/theme, evidence stage, fit score/label, confidence, resources, skills, and a time/cash-bounded trial with a mandatory stop condition.
- Metadata and digest facts are cited to the P03 manifest. Titles and policy excerpts are accepted only through the local fixture as explicit source facts; no missing title or body text is reconstructed from a hash.
- Title keyword classification is a system inference. It is not presented as a source statement, demand proof, market validation, or income guarantee.
- The output remains `demo: true`. The P04 module performs no network I/O and does not enable any source or scheduler.

## Bounded result

| result | count | meaning |
|---|---:|---|
| `bounded_verified` | 4 | P03 digest evidence plus an explicit local source-fact/title excerpt; still bounded to the six-item sample |
| `needs_review` | 2 | P03 digest exists, but the retained input has no title/fact excerpt; no policy theme or action should be trusted until rechecked |
| `fit=explore` | 6 | No item is scored as a high-fit or guaranteed opportunity; the minimum action is evidence and demand validation |

The four bounded records are classified as three `implementation` signals (the three project/申报 titles) and one `signal` record (the planning notice). The two records with no retained title remain `signal`/`needs_review` by conservative default and have low confidence. Overall, the six records contain three `implementation` and three `signal` stages.

## Failure and stop coverage

- Missing body digest or missing attachment digest coverage produces `evidenceStatus=insufficient` and a stop condition.
- `fetch_failed`, `unconfirmed`, `stale`, or `unknown` source health lowers confidence, preserves the record for review, and says `本轮更新未知`; it does not report no update.
- A changed body or attachment digest compared with a previous manifest produces `versionStatus=revised` and a re-verification stop condition.
- Repeated normalized titles are marked `duplicate_review`, forced to `fit=explore`, and lowered to low confidence rather than counted twice.
- Every trial stops on missing official evidence, unresolved version differences, absent real demand/contact, or another explicit boundary. No trial submits an application or spends capital.

## Verification commands

```text
node --test p04/test/*.test.js       # 7 passed
node --test p03/test/*.test.js       # 32 passed
node --check p04/opportunity-analysis.js
node --check p04/manual-analysis-run.js
node --check app.js
node --check p03/ingestion.js
git diff --check
```
