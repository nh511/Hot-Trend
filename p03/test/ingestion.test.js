'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { SOURCE_REGISTRY, validateSourceAccess, validateObservedUrl, resolveDetailTarget } = require('../source-registry');
const { digestDetail } = require('../detail-digests');
const { MIN_DELAY_MS, validatePollingPolicy, requestOptions, planSerialRequests } = require('../poll-policy');
const { extractDetailBody, extractAttachmentUrls } = require('../detail-adapter');
const { parseStaticList, mergePages, createSnapshot, evaluateFetch, versionItems, dedupeAcrossSources, semanticHash } = require('../ingestion');

const fixture = (name) => fs.readFileSync(path.join(__dirname, '..', 'fixtures', name), 'utf8');
const at = '2026-12-14T10:00:00+08:00';
const detailsFor = (pages) => new Map(pages.flatMap(({ items }) => items.map(({ id, observedUrl }) => [id, {
  url: observedUrl, finalUrl: observedUrl, status: 200, contentType: 'text/html', bodyText: 'Policy正文', attachmentListComplete: true, attachmentUrls: [], attachments: []
}])));

test('candidate sources require HTTPS and an allowlisted origin', () => {
  for (const source of Object.values(SOURCE_REGISTRY)) {
    assert.equal(validateSourceAccess(source).approved, true);
    assert.equal(validateSourceAccess(source, source.listUrl.replace('https://', 'http://')).approved, false);
    assert.equal(validateSourceAccess(source, 'https://example.invalid/list').reason, 'origin_not_allowlisted');
    assert.equal(source.enabledState, 'candidate');
    assert.equal(source.poll30to60, 'no');
    assert.equal(source.targetIntervalMinutes, null);
    assert.equal(source.accessReview.status, 'accepted_personal_learning');
    assert.equal(source.accessReview.verificationMode, 'manual_only');
    assert.equal(validatePollingPolicy(source).valid, false);
    assert.ok(validatePollingPolicy(source).errors.includes('source_not_enabled'));
    assert.throws(() => requestOptions(source), /Polling is not enabled/);
    assert.equal(validateObservedUrl(source, source.listUrl).approved, true);
    assert.equal(validateObservedUrl(source, source.listUrl.replace('https://', 'http://')).approved, false);
  }
});

test('authorized polling policy is daily, serial, delayed and explicitly identified', () => {
  for (const source of Object.values(SOURCE_REGISTRY)) {
    const policy = source.pollingPolicy;
    assert.equal(policy.maxCyclesPerDay, 1);
    assert.ok(policy.minInterRequestDelayMs >= MIN_DELAY_MS);
    assert.equal(policy.concurrency, 1);
    assert.match(policy.userAgent, /^Hot-Trend-Personal-Learning\/\d+\.\d+ \(\+local-only; no-redistribution\)$/);
    const enabled = { ...source, enabledState: 'enabled', accessReview: { ...source.accessReview, verificationMode: 'accepted' } };
    assert.equal(validatePollingPolicy(enabled).valid, true);
    assert.deepEqual(planSerialRequests(enabled, 3, 1000, [500, 1200, 0]), [1000, 4500, 8700]);
    assert.deepEqual(requestOptions(enabled), { headers: { 'user-agent': policy.userAgent }, redirect: 'manual' });
    for (const accessReview of [undefined, {}, { verificationMode: 'manual_only' }]) {
      assert.throws(() => requestOptions({ ...enabled, accessReview }), /manual_access_review_pending/);
    }
    for (const override of [{ maxCyclesPerDay: 2 }, { minInterRequestDelayMs: 2999 }, { concurrency: 2 }, { userAgent: 'Mozilla/5.0' }]) {
      assert.throws(() => requestOptions({ ...enabled, pollingPolicy: { ...policy, ...override } }), /Polling is not enabled/);
    }
  }
});

test('static pilot parses both sources and detects missing pagination coverage', () => {
  const iit1 = parseStaticList({ sourceId: 'gd.iit.funds', html: fixture('iit-page-1.html'), pageUrl: SOURCE_REGISTRY['gd.iit.funds'].listUrl, pageNumber: 1 });
  const iit2 = parseStaticList({ sourceId: 'gd.iit.funds', html: fixture('iit-page-2.html'), pageUrl: 'https://gdii.gd.gov.cn/xmzj1033/index_2.html', pageNumber: 2 });
  const drc1 = parseStaticList({ sourceId: 'gd.drc.notices', html: fixture('drc-page-1.html'), pageUrl: SOURCE_REGISTRY['gd.drc.notices'].listUrl, pageNumber: 1 });
  assert.equal(iit1.items.length, 2); assert.equal(iit1.pagination.totalPages, 3);
  assert.equal(drc1.items[0].id, 'gd.drc.notices:4992112');
  const merged = mergePages([iit1, iit2]);
  assert.equal(merged.complete, false); assert.equal(merged.items.length, 3);
  assert.equal(merged.items.find((item) => item.id.endsWith(':4962769')).sourceObservations.length, 2);
  assert.equal(drc1.items[0].publishedAt, '2026-12-10');
});

test('DRC titles may contain inline HTML while preserving the list record', () => {
  const html = fixture('drc-page-1.html').replace('title="广东省发展改革委 广东省能源局关于印发', 'title="广东省发展改革委 <br/>广东省能源局关于印发');
  const page = parseStaticList({ sourceId: 'gd.drc.notices', html, pageUrl: SOURCE_REGISTRY['gd.drc.notices'].listUrl, pageNumber: 1 });
  assert.equal(page.errorKind, null); assert.equal(page.items[0].title, '广东省发展改革委 广东省能源局关于印发《广东省能源发展“十五五”规划》的通知');
  const attributeBreak = fixture('drc-page-1.html').replace('<a href=', '<a title="机构 <br/> 标题" href=');
  const withAttributeBreak = parseStaticList({ sourceId: 'gd.drc.notices', html: attributeBreak, pageUrl: SOURCE_REGISTRY['gd.drc.notices'].listUrl, pageNumber: 1 });
  assert.equal(withAttributeBreak.items[0].title, page.items[0].title);
});

test('last-page link defines the pagination boundary even when only pages 1-5 are shown', () => {
  const html = fixture('iit-page-1.html').replace('index_3.html">最后一页', 'index_20.html">最后一页');
  const page = parseStaticList({ sourceId: 'gd.iit.funds', html, pageUrl: SOURCE_REGISTRY['gd.iit.funds'].listUrl, pageNumber: 1 });
  assert.equal(page.pagination.totalPages, 20);
});

test('complete pages deduplicate repeated entries while retaining observations', () => {
  const p1 = parseStaticList({ sourceId: 'gd.drc.notices', html: fixture('drc-page-1.html'), pageUrl: SOURCE_REGISTRY['gd.drc.notices'].listUrl, pageNumber: 1 });
  const p2 = parseStaticList({ sourceId: 'gd.drc.notices', html: fixture('drc-page-2.html'), pageUrl: 'https://drc.gd.gov.cn/ywtz/index_2.html', pageNumber: 2 });
  const p3 = parseStaticList({ sourceId: 'gd.drc.notices', html: fixture('drc-page-2.html'), pageUrl: 'https://drc.gd.gov.cn/ywtz/index_3.html', pageNumber: 3 });
  const merged = mergePages([p1, p2, p3]);
  assert.equal(merged.complete, true); assert.equal(merged.items.length, 3);
  assert.equal(merged.items.find((item) => item.id.endsWith(':4989915')).sourceObservations.length, 3);
});

test('baseline, unchanged and failed fetches have distinct outcomes', () => {
  const page = parseStaticList({ sourceId: 'gd.iit.funds', html: fixture('iit-page-1.html'), pageUrl: SOURCE_REGISTRY['gd.iit.funds'].listUrl, pageNumber: 1 });
  const partial = evaluateFetch({ sourceId: 'gd.iit.funds', requestedUrl: SOURCE_REGISTRY['gd.iit.funds'].listUrl, fetchedAt: at, status: 200, body: fixture('iit-page-1.html'), pageResults: [page], adapterVersion: 'p03-static-list-v1' });
  assert.equal(partial.health.lastOutcome, 'unconfirmed'); assert.equal(partial.snapshot, null);
  const completePages = [page, parseStaticList({ sourceId: 'gd.iit.funds', html: fixture('iit-page-2.html'), pageUrl: 'https://gdii.gd.gov.cn/xmzj1033/index_2.html', pageNumber: 2 }), parseStaticList({ sourceId: 'gd.iit.funds', html: fixture('iit-page-2.html'), pageUrl: 'https://gdii.gd.gov.cn/xmzj1033/index_3.html', pageNumber: 3 })];
  const detailResults = detailsFor(completePages);
  const trusted = evaluateFetch({ sourceId: 'gd.iit.funds', requestedUrl: SOURCE_REGISTRY['gd.iit.funds'].listUrl, fetchedAt: at, status: 200, body: fixture('iit-page-1.html'), pageResults: completePages, detailResults, adapterVersion: 'p03-static-list-v1', etag: '"multi-page"' });
  assert.equal(trusted.health.lastOutcome, 'fetched_baseline');
  const unchanged = evaluateFetch({ sourceId: 'gd.iit.funds', requestedUrl: SOURCE_REGISTRY['gd.iit.funds'].listUrl, fetchedAt: at, status: 200, body: fixture('iit-page-1.html'), pageResults: completePages, detailResults, previousSnapshot: trusted.snapshot, adapterVersion: 'p03-static-list-v1' });
  assert.equal(unchanged.health.lastOutcome, 'fetched_unchanged');
  assert.equal(evaluateFetch({ sourceId: 'gd.iit.funds', requestedUrl: SOURCE_REGISTRY['gd.iit.funds'].listUrl, fetchedAt: at, status: 304, detailResults, previousSnapshot: trusted.snapshot, adapterVersion: 'p03-static-list-v1', conditionalEtag: '"multi-page"' }).health.lastOutcome, 'unconfirmed');
  const failed = evaluateFetch({ sourceId: 'gd.iit.funds', requestedUrl: SOURCE_REGISTRY['gd.iit.funds'].listUrl, fetchedAt: at, status: 403, errorKind: 'access_denied', previousSnapshot: trusted.snapshot, adapterVersion: 'p03-static-list-v1' });
  assert.equal(failed.health.lastOutcome, 'fetch_failed'); assert.equal(failed.health.coverageStatus, 'stale'); assert.equal(failed.snapshot.snapshotId, trusted.snapshot.snapshotId);
  const failedAgain = evaluateFetch({ sourceId: 'gd.iit.funds', requestedUrl: SOURCE_REGISTRY['gd.iit.funds'].listUrl, fetchedAt: '2026-12-14T10:01:00+08:00', status: 504, errorKind: 'timeout', previousSnapshot: trusted.snapshot, previousHealth: failed.health, adapterVersion: 'p03-static-list-v1' });
  assert.equal(failedAgain.health.consecutiveUntrustedRuns, 2);
});

test('list 304 must match a single-page baseline and still recheck detail digests', () => {
  const run = drcOnePage();
  const conditional = { status: 304, conditionalEtag: '"drc-v1"' };
  assert.equal(run(conditional).health.errorKind, 'not_modified_without_matching_trusted_baseline');
  const trusted = run().snapshot;
  assert.equal(run({ ...conditional, previousSnapshot: trusted, adapterVersion: 'other-adapter' }).health.lastOutcome, 'unconfirmed');
  const unchecked = run({ ...conditional, previousSnapshot: trusted, detailResults: new Map() });
  assert.equal(unchecked.report, '覆盖未知');
  assert.equal(unchecked.snapshot, trusted);
  const unchanged = run({ ...conditional, previousSnapshot: trusted });
  assert.equal(unchanged.health.lastOutcome, 'fetched_unchanged');
  assert.equal(unchanged.snapshot.parentSnapshotId, trusted.snapshotId);
});

test('date reorder is unchanged, same URL revision creates a version, cross-source duplicate retains observations', () => {
  const page = parseStaticList({ sourceId: 'gd.drc.notices', html: fixture('drc-page-1.html'), pageUrl: SOURCE_REGISTRY['gd.drc.notices'].listUrl, pageNumber: 1 });
  assert.equal(semanticHash(page.items), semanticHash([...page.items].reverse()));
  const changed = versionItems(page.items, [{ ...page.items[0], title: `${page.items[0].title}（修订）` }, page.items[1]]);
  assert.equal(changed[0].policyVersion, 2); assert.equal(changed[0].previousItemId, page.items[0].id);
  const bodyChanged = versionItems([{ ...page.items[0], bodyDigest: 'old', policyVersion: 1 }], [{ ...page.items[0], bodyDigest: 'new' }]);
  assert.equal(bodyChanged[0].policyVersion, 2);
  const duplicate = dedupeAcrossSources([page.items[0], { ...page.items[0], sourceId: 'gd.portal', sourceObservations: [{ sourceId: 'gd.portal', pageNumber: 1, position: 2 }] }]);
  assert.equal(duplicate.length, 1); assert.equal(duplicate[0].sourceObservations.length, 2);
});

test('challenge shell never becomes trusted or reports no update', () => {
  const shell = parseStaticList({ sourceId: 'gd.iit.funds', html: '<html><body>verify you are human</body></html>', pageUrl: SOURCE_REGISTRY['gd.iit.funds'].listUrl });
  const result = evaluateFetch({ sourceId: 'gd.iit.funds', requestedUrl: SOURCE_REGISTRY['gd.iit.funds'].listUrl, fetchedAt: at, status: 200, pageResults: [shell], adapterVersion: 'p03-static-list-v1' });
  assert.equal(result.health.lastOutcome, 'unconfirmed'); assert.equal(result.health.coverageStatus, 'unknown');
});

test('complete pages with an HTTP detail URL remain unconfirmed', () => {
  const source = SOURCE_REGISTRY['gd.iit.funds'];
  const page = parseStaticList({ sourceId: source.sourceId, html: fixture('iit-page-1.html'), pageUrl: source.listUrl, pageNumber: 1 });
  const pages = [page, ...[2, 3].map((pageNumber) => parseStaticList({ sourceId: source.sourceId, html: fixture('iit-page-2.html'), pageUrl: source.listUrl.replace('index.html', `index_${pageNumber}.html`), pageNumber }))];
  const withHttp = pages.map((entry) => ({ ...entry, items: entry.items.map((item) => ({ ...item, observedUrl: item.observedUrl.replace('https://', 'http://'), canonicalUrl: item.canonicalUrl.replace('https://', 'http://') })) }));
  const result = evaluateFetch({ sourceId: source.sourceId, requestedUrl: source.listUrl, fetchedAt: '2026-12-14T11:00:00+08:00', status: 200, body: 'complete', contentType: 'text/html', pageResults: withHttp, adapterVersion: 'p03-static-list-v1' });
  assert.equal(result.health.lastOutcome, 'unconfirmed'); assert.equal(result.health.errorKind, 'unapproved_item_origin_or_protocol'); assert.equal(result.snapshot, null);
});

function drcOnePage() {
  const source = SOURCE_REGISTRY['gd.drc.notices'];
  const html = '<ul class="comlist1"><li><a href="content/post_4992112.html">Policy</a><span>2026-12-10</span></li></ul><a href="index.html">1</a>';
  const page = parseStaticList({ sourceId: source.sourceId, pageUrl: source.listUrl, html });
  return (overrides = {}) => evaluateFetch({ sourceId: source.sourceId, requestedUrl: source.listUrl, fetchedAt: at, adapterVersion: source.adapterVersion, status: 200, pageResults: [page], detailResults: detailsFor([page]), etag: '"drc-v1"', ...overrides });
}

test('only exact and individually verified IIT HTTPS candidates are accepted, without rewriting evidence', () => {
  const source = SOURCE_REGISTRY['gd.iit.funds'];
  const original = 'http://gdii.gd.gov.cn/xmzj1033/content/post_4972741.html';
  const url = original.replace('http:', 'https:');
  const html = `<div class="list"><ul><li><a href="${original}">Policy</a><span>2026-10-29</span></li></ul></div><a href="index.html">1</a>`;
  const page = parseStaticList({ sourceId: source.sourceId, pageUrl: source.listUrl, html });
  const item = page.items[0];
  const probe = { id: item.id, url, finalUrl: url, status: 200, identity: true, contentType: 'text/html; charset=utf-8' };
  assert.equal(resolveDetailTarget(source, item), null);
  for (const change of [{ id: 'other' }, { identity: false }, { finalUrl: `${url}?different` }, { status: 302 }, { contentType: 'text/plain' }]) {
    assert.equal(resolveDetailTarget(source, item, { ...probe, ...change }), null);
  }
  assert.equal(resolveDetailTarget(source, { ...item, observedUrl: `${original}?view=other` }, probe), null);
  const detail = { ...detailsFor([page]).get(item.id), url, finalUrl: url };
  const result = evaluateFetch({ sourceId: source.sourceId, requestedUrl: source.listUrl, fetchedAt: at, status: 200, adapterVersion: source.adapterVersion, pageResults: [page], detailResults: new Map([[item.id, detail]]), detailProbes: new Map([[item.id, probe]]) });
  assert.equal(result.health.lastOutcome, 'fetched_baseline');
  assert.equal(result.health.accessState, 'candidate');
  assert.equal(result.health.nextAttemptAt, null);
  assert.equal(result.items[0].observedUrl, original);
  assert.equal(result.items[0].canonicalUrl, null);
  assert.equal(result.items[0].canonicalCandidate, url);
});

test('digest versions distinguish content changes from whitespace and attachment reordering', () => {
  const run = drcOnePage();
  const item = run().items[0];
  const { sourceId, observedUrl: url, id } = item;
  const a = 'https://drc.gd.gov.cn/attachment/a.pdf';
  const b = 'https://drc.gd.gov.cn/attachment/b.pdf';
  const file = (url, bytes) => ({ url, finalUrl: url, method: 'GET', status: 200, contentType: 'application/pdf', bytes: Buffer.from(bytes) });
  const detail = { url, finalUrl: url, status: 200, contentType: 'text/html', bodyText: '正文 原文', attachmentListComplete: true, attachmentUrls: [a, b], attachments: [file(a, 'abc'), file(b, 'def')] };
  const check = (input, prior = null) => run({ detailResults: new Map([[id, input]]), previousSnapshot: prior });
  const first = check(detail);
  assert.equal(first.items[0].attachmentDigests[0].sha256, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  const reorder = check({ ...detail, bodyText: ' 正文\n原文 ', attachmentUrls: [b, a], attachments: [...detail.attachments].reverse() }, first.snapshot);
  assert.equal(reorder.health.lastOutcome, 'fetched_unchanged');
  assert.equal(reorder.items[0].policyVersion, 1);
  const body = check({ ...detail, bodyText: '正文 修订' }, reorder.snapshot);
  assert.equal(body.health.lastOutcome, 'fetched_changed');
  assert.equal(body.items[0].policyVersion, 2);
  const revised = check({ ...detail, bodyText: '正文 修订', attachments: [file(a, 'changed'), file(b, 'def')] }, body.snapshot);
  assert.equal(revised.health.lastOutcome, 'fetched_changed');
  assert.equal(revised.items[0].policyVersion, 3);
  assert.equal(revised.items[0].previousPolicyVersion, 2);
  assert.equal(revised.snapshot.parentSnapshotId, body.snapshot.snapshotId);
  assert.notEqual(revised.items[0].attachmentDigests[0].sha256, body.items[0].attachmentDigests[0].sha256);

  for (const incomplete of [
    { ...detail, bodyText: ' ' },
    { ...detail, attachmentListComplete: false },
    { ...detail, attachments: [detail.attachments[0]] },
    { ...detail, attachments: [{ ...detail.attachments[0], method: 'HEAD' }, detail.attachments[1]] },
    { ...detail, attachments: [{ ...detail.attachments[0], status: 206 }, detail.attachments[1]] },
    { ...detail, attachments: [{ ...detail.attachments[0], finalUrl: 'https://other.invalid/file' }, detail.attachments[1]] },
  ]) {
    assert.ok(digestDetail(SOURCE_REGISTRY[sourceId], url, incomplete).errorKind);
    const rejected = check(incomplete, revised.snapshot);
    assert.equal(rejected.health.coverageStatus, 'stale');
    assert.equal(rejected.report, '覆盖未知');
    assert.equal(rejected.snapshot, revised.snapshot);
  }
  const removed = check({ ...detail, bodyText: '正文 修订', attachmentUrls: [], attachments: [] }, revised.snapshot);
  assert.equal(removed.items[0].policyVersion, 4);
  assert.deepEqual(removed.items[0].attachmentDigests, []);
});

test('old list-only snapshots are not comparable detail baselines', () => {
  const run = drcOnePage();
  const { snapshot } = run();
  const legacy = createSnapshot({ ...snapshot, representation: 'static-list-html', items: snapshot.items.map(({ bodyDigest, attachmentDigests, ...item }) => item) });
  assert.equal(run({ previousSnapshot: legacy }).health.lastOutcome, 'fetched_baseline');
});

test('detail adapter extracts bounded body text and same-page attachment links', () => {
  const html = '<div class="xl_content"><h1>标题</h1><div><div>meta</div></div><div class="text" id="zoom"><div><div>正文</div></div><p>&amp; 内容</p></div></div><a href="/attachment/1/file.pdf">附件</a>';
  assert.equal(extractDetailBody('gd.iit.funds', html), '正文 & 内容');
  assert.deepEqual(extractAttachmentUrls(html, 'https://gdii.gd.gov.cn/xmzj1033/content/post_1.html'), ['https://gdii.gd.gov.cn/attachment/1/file.pdf']);
  assert.equal(extractDetailBody('gd.drc.notices', '<div id="content-dy"><div id="content1"><p>DRC 正文</p><script>"</div>"</script><div>末尾</div></div>页面外</div>'), 'DRC 正文 末尾');
  assert.equal(extractDetailBody('gd.drc.notices', '<div id="content1"><div>候选正文</div>'), null);
  assert.equal(extractDetailBody('gd.drc.notices', '<div id="content1">a</div><div id="content1">b</div>'), null);
  assert.equal(extractDetailBody('gd.drc.notices', '<div id="content-dy">只有标题</div>'), null);
});
