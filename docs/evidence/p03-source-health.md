# P03 source health and trusted snapshot evidence

- Verification dates (UTC+08:00): 2026-12-14 live transport probes; 2026-12-15 offline access-policy and digest-version review.
- Scope: source health, trusted snapshot state transitions, and manual evidence for two sources. No scheduler, model, phone notification, or P01 UI work.
- Code: `p03/source-registry.js`, `p03/ingestion.js`, `p03/detail-digests.js`; fixtures and tests under `p03/`.

## Contract behavior

- A source remains `enabledState: candidate`, `poll30to60: no`, and has no automatic `nextAttemptAt`.
- HTTPS and origin allowlisting are checked separately. HTTP downgrade and non-allowlisted redirects are rejected.
- A complete, validated list and current-round body and attachment digest evidence are required for a content baseline or comparison.
- 4xx/5xx, transport errors, challenge shells, invalid rows, and incomplete pagination preserve the last trusted snapshot and report `抓取失败，更新未知` or `覆盖未知`; none reports no update.
- List `304` can reuse only a matching single-page baseline; it cannot establish unchanged content without current-round detail and attachment evidence.
- Semantic hashes ignore list ordering. Same-URL title/body/attachment changes advance `policyVersion`; observations from duplicate pages and sources are retained.
- Historical IIT HTTP observations remain unapproved as fetch targets. A separately verified exact HTTPS counterpart may be recorded as `canonicalCandidate` for manual evidence only. No fallback to HTTP, promotion to `canonicalUrl`, or scheduling permission is implied.
- Polling authorization parameters are recorded but not activated: one cycle per day, serial requests, at least 3000ms between adjacent requests, and `Hot-Trend-Personal-Learning/1.0 (+local-only; no-redistribution)`. The policy gate rejects the current `candidate`/`manual_only` sources, so this change performed no scheduled network access.
- The local simulator is not a scheduler: it accepts only `mock-*` IDs and in-memory response objects, has no URL or fetch input, and produced no real network request.

## Automated verification

Command: `node --test p03/test/ingestion.test.js`

Local-only simulator acceptance is complete: `node --test p03/test/*.test.js` passed 31 tests, 0 failed. Coverage includes Shanghai-day limits, shared serial spacing, retry and `Retry-After`, pause and reviewed recovery, retained retry history, and an authenticated temporary checkpoint round trip that rejects edited state and wrong keys. No official source was contacted and no schedule was installed or enabled.

Covered cases: HTTPS/origin policy, both static list templates, missing pages, last-page boundary, repeated entries and observations, baseline/unchanged/failed fetches, 304 with and without a matching baseline, date reorder, same-URL revision, body digest revision, cross-source duplicate observations, and challenge shell handling.

Additional checks: `node --check app.js`, `node --check p03/ingestion.js`, and `git diff --check` passed.

## Full static review (2026-12-14)

The following requests used `Hot-Trend-P03-Review/1.0`, serially per source with a short delay. Results are qualification evidence, not an enabled runtime baseline.

| source | list pages | advertised last page | parsed items | review result |
|---|---|---|---:|---|
| `gd.iit.funds` | 20/20 HTTPS 200 HTML | `index_20.html` | 393 unique; page counts 18-20 | complete page/list scope; item-origin review remains required |
| `gd.drc.notices` | 20/20 HTTPS 200 HTML | `index_20.html` | 399 unique; page counts 19-20 | complete page/list scope; item-origin review passed |

IIT had seven out-of-scope rows across the 20 pages (consultation links and one PDF attachment); DRC had one external CAAC row. They were excluded from policy items and retained as diagnostics. No page-boundary duplicate was observed. DRC page 3 includes `<br/>` inside an anchor title attribute; the parser handles this real template variant and the regression suite covers it.

Date ranges were `2019-12-20..2026-10-29` for IIT and `2019-01-17..2026-12-10` for DRC. These are observed list dates, not a claim that either source has complete historical publication coverage before the first page.

## Details and attachments

- `gd.iit.funds`: 393/393 detail requests returned 200. The detail set exposed 798 attachment URLs; 798/798 attachment `HEAD` requests returned 200. 350 original detail URLs were HTTP and returned HTTP 200 without an HTTPS redirect. Their HTTPS equivalents were probed separately: 350/350 returned HTTPS 200 with same-origin and matching detail identity. The original HTTP observations remain unapproved until a human accepts the HTTPS normalization rule.
- `gd.drc.notices`: 399/399 detail requests returned 200, with same-origin HTTPS final URLs and matching `post_<id>` identities. The detail set exposed 358 attachment URLs; 358/358 attachment `HEAD` requests returned 200 and same-origin HTTPS.

No detail or attachment failure was observed in this run. This is transport/content-type evidence, not proof that all attachment bodies are semantically valid or that every detail's update/version field has been extracted.

## Access policy review

Both origins returned `robots.txt` status `404`; this is not authorization. IIT and DRC pages exposed Chinese footer text such as “声明/隐私/联系我们/网站标识”, but no explicit machine-readable crawl authorization or clearly located terms page was accepted. DRC `sitemap.xml` returned 200 XML; it is an inventory aid, not authorization. IIT `sitemap.xml` and common privacy paths returned 404. No redirect to an unapproved origin was observed for the HTTPS list/detail/attachment probes.

2026-12-15 decision: both sources are `candidate` and `manual_only`; unknown rules do not authorize automated access. Replaying the saved 2026-12-14 probes offline matched 350/350 exact HTTPS candidates and rejected 350/350 when the individual probe was omitted. This is a local evidence-handling decision, not site authorization. No new site requests or live digest baseline were made in this review.

Representative detail checks:

- `gd.iit.funds` detail `post_4972741.html`: HTTPS 200 HTML; two XLS links; both attachment `HEAD` responses were 200 with `application/vnd.ms-excel`.
- `gd.drc.notices` detail `post_4992112.html`: HTTPS 200 HTML; no attachment link in this sample.

These detail samples do not establish complete attachment coverage or authorize polling.

## Remaining acceptance

- Current P03 work: D006 records the user's acceptance of personal-learning use, not a statement from either site approving bulk collection. Representative live digest checks returned two detail results and two full XLS responses. The IIT inventory run was interrupted at 15/393 complete records; a source-wide digest baseline was not established. The bulk runner now rejects `manual_only` sources before I/O.

- In a separately authorized manual pass, validate source-specific body extraction, attachment inventory and full attachment GET bytes. The digest/version code consumes verified inputs; the earlier HEAD probes are not byte evidence.
- Confirm site rules and obtain separate explicit polling approval before enabling a source. Keep both `candidate`; incomplete coverage is not "no update".

## Historical one-item pilot (superseded)

The user accepted a bounded personal-learning scope: one representative public detail per source, with any listed public attachments fetched completely. This scope passed without enabling a recurring scheduler:

| source | detail | body | attachments | digest result |
|---|---|---:|---:|---|
| `gd.iit.funds` | `post_4972741.html` | 99 normalized chars, SHA-256 generated | 2 XLS, 21504 and 22016 bytes, GET 200 | body + both attachment digests passed |
| `gd.drc.notices` | `post_4992112.html` | 87 normalized chars, SHA-256 generated | none declared in the sample | body digest and complete empty attachment inventory passed |

Requests used the personal-learning User-Agent, HTTPS same-origin targets, serial execution, and at least 3000ms between completed requests. Challenge, denial, incomplete content and attachment failures would have stopped the run; none occurred in this bounded scope.

The one-item pilot was provisional and does not meet the final 3+3 acceptance. Its short body digests captured article headers and are not full-body evidence.

## Final bounded P03 acceptance

[Actual 3+3 collection manifest and SHA-256 values](p03-bounded-digests.json). Each source contributes the first three eligible unique entries from its live first page (IIT 19 parsed, DRC 20 parsed; 20 advertised pages each). Six complete detail bodies and six complete GET attachment digests were verified; one article per source had no attachment, confirmed against its HTML. The first eight live list/detail requests were captured serially with at least 3000 ms between completion and the next start. The subsequent serial detail/attachment pass supplied the attachment byte digests; the recorded URL sets matched the saved detail HTML. Nested body containers were then checked and hashed offline from those saved details. No raw documents are included in the repository.

P03 is DONE for these six entries only. No source-wide baseline or no-update claim; no historical backfill, recurring polling or P04 start.
