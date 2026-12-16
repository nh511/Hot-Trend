'use strict';

const crypto = require('node:crypto');
const { getSource, SOURCE_REGISTRY, validateObservedUrl, resolveDetailTarget } = require('./source-registry');
const { digestDetail } = require('./detail-digests');

const DETAIL_REPRESENTATION = 'static-list-and-detail-digests-v1';

function decodeHtml(value) {
  return value.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code))).replace(/\s+/g, ' ').trim();
}

function absoluteUrl(href, pageUrl) { return new URL(href, pageUrl).toString(); }

function canonicalizeUrl(value) {
  const url = new URL(value);
  for (const key of [...url.searchParams.keys()]) if (/^utm_(source|medium|campaign|term|content|id)$/i.test(key)) url.searchParams.delete(key);
  url.hash = '';
  return url.toString();
}

function itemId(url, sourceId) {
  const match = url.match(/post[_-](\d+)/i);
  return `${sourceId}:${match ? match[1] : crypto.createHash('sha256').update(canonicalizeUrl(url)).digest('hex').slice(0, 16)}`;
}

function parseDate(value) {
  const match = value.match(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/);
  return match ? `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}` : null;
}

function paginationFromHtml(html, pageUrl) {
  const pages = [...html.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']*?index(?:_(\d+))?\.html)["'][^>]*>/gi)].map((match) => ({ number: Number(match[2] || 1), url: absoluteUrl(match[1], pageUrl) }));
  return { totalPages: pages.length ? Math.max(...pages.map((page) => page.number)) : 1, pages };
}

function openingTagEnd(value, start) {
  let quote = null;
  for (let index = start; index < value.length; index += 1) {
    const char = value[index];
    if (quote) { if (char === quote) quote = null; continue; }
    if (char === '"' || char === "'") quote = char;
    else if (char === '>') return index;
  }
  return -1;
}

function parseStaticList({ sourceId, html, pageUrl, pageNumber = 1 }) {
  const source = SOURCE_REGISTRY[sourceId];
  if (!source || pageUrl !== (pageNumber === 1 ? source.listUrl : source.listUrl.replace(/index\.html$/, `index_${pageNumber}.html`))) return { sourceId, pageNumber, items: [], pagination: { totalPages: null, pages: [] }, coverageStatus: 'unknown', errorKind: 'wrong_page_url' };
  if (!html || /(?:verify you are human|captcha|challenge-platform|access denied)/i.test(html)) return { sourceId, pageNumber, items: [], pagination: { totalPages: null, pages: [] }, coverageStatus: 'unknown', errorKind: 'challenge_or_empty_shell' };
  const list = sourceId === 'gd.iit.funds' ? /<div class="list">\s*<ul[^>]*>([\s\S]*?)<\/ul>/i.exec(html) : /<ul class="comlist1\b[^>]*>([\s\S]*?)<\/ul>/i.exec(html);
  if (!list) return { sourceId, pageNumber, items: [], pagination: { totalPages: null, pages: [] }, coverageStatus: 'unknown', errorKind: 'empty_or_unrecognized_list' };
  const items = [];
  const excludedRows = [];
  const rows = [...list[1].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)];
  for (const [position, match] of rows.entries()) {
    const anchorStart = match[1].search(/<a\b/i);
    const anchorEnd = match[1].search(/<\/a>/i);
    const tagEnd = openingTagEnd(match[1], anchorStart);
    const anchor = anchorStart >= 0 && tagEnd >= 0 && anchorEnd > tagEnd ? match[1].slice(anchorStart, anchorEnd + 4) : null;
    const entry = anchor && /href\s*=\s*["']([^"']+)["']/i.exec(anchor);
    const titleEnd = anchor && openingTagEnd(anchor, 0);
    const title = anchor && titleEnd >= 0 ? decodeHtml(anchor.slice(titleEnd + 1, -4)) : null;
    const date = /<span\b[^>]*>([^<]*)<\/span>/i.exec(match[1])?.[1];
    if (!entry) return { sourceId, pageNumber, items: [], pagination: { totalPages: null, pages: [] }, coverageStatus: 'unknown', errorKind: 'invalid_list_row' };
    const observedUrl = absoluteUrl(entry[1].replace(/&amp;/gi, '&'), pageUrl), publishedAt = parseDate(decodeHtml(date || ''));
    if (!/\/content\/post_\d+\.html(?:[?#]|$)/i.test(new URL(observedUrl).pathname)) { excludedRows.push({ position: position + 1, observedUrl, reason: 'out_of_scope_link' }); continue; }
    if (!title || !publishedAt) return { sourceId, pageNumber, items: [], pagination: { totalPages: null, pages: [] }, coverageStatus: 'unknown', errorKind: 'invalid_list_row' };
    items.push({ id: itemId(observedUrl, sourceId), sourceId, title, publishedAt, observedUrl, canonicalUrl: validateObservedUrl(source, observedUrl).approved ? canonicalizeUrl(observedUrl) : null, dateOriginal: date, sourceObservations: [{ sourceId, pageNumber, position: position + 1, observedUrl }] });
  }
  const pagination = paginationFromHtml(html, pageUrl);
  return { sourceId, pageNumber, items, excludedRows, pagination, coverageStatus: items.length > 0 && pagination.totalPages >= pageNumber ? 'current' : 'unknown', errorKind: items.length ? null : 'empty_or_unrecognized_list' };
}

function mergePages(pages) {
  const ordered = [...pages].sort((a, b) => a.pageNumber - b.pageNumber);
  const expected = ordered.reduce((max, page) => Math.max(max, page.pagination.totalPages || page.pageNumber), 1);
  const complete = ordered.length === expected && ordered.every((page, index) => page.pageNumber === index + 1 && page.coverageStatus === 'current');
  const byUrl = new Map();
  for (const page of ordered) for (const item of page.items) {
    const key = item.canonicalUrl ?? item.observedUrl;
    const existing = byUrl.get(key);
    if (existing) existing.sourceObservations.push(...item.sourceObservations); else byUrl.set(key, { ...item, sourceObservations: [...item.sourceObservations] });
  }
  return { items: [...byUrl.values()], coverageStatus: complete ? 'current' : 'unknown', complete, totalPages: expected };
}

function semanticHash(items) {
  return crypto.createHash('sha256').update(JSON.stringify([...items].map((item) => ({ id: item.id, canonicalUrl: item.canonicalUrl, title: item.title, publishedAt: item.publishedAt, updatedAt: item.updatedAt ?? null, bodyDigest: item.bodyDigest ?? null, attachmentDigests: item.attachmentDigests ?? null })).sort((a, b) => a.id.localeCompare(b.id)))).digest('hex');
}

function createSnapshot({ sourceId, requestedUrl, finalUrl = requestedUrl, status = 200, contentType = 'text/html', representation = 'static-list-html', body = '', fetchedAt, adapterVersion, coverageWindow, parentSnapshotId = null, items = [], etag = null, lastModifiedHeader = null }) {
  return { snapshotId: `snap_${crypto.randomUUID()}`, sourceId, requestedUrl, finalUrl, redirectChain: [], fetchedAt, httpStatus: status, contentType, representation, etag, lastModifiedHeader, bodySha256: body == null ? null : crypto.createHash('sha256').update(body).digest('hex'), normalizedHash: semanticHash(items), adapterVersion, coverageWindow, parentSnapshotId, items };
}

function versionItems(previousItems = [], currentItems = [], observedAt = null) {
  const old = new Map(previousItems.map((item) => [item.id, item]));
  return currentItems.map((item) => {
    const prior = old.get(item.id);
    const changed = prior && (prior.title !== item.title || prior.publishedAt !== item.publishedAt || prior.bodyDigest !== item.bodyDigest || JSON.stringify(prior.attachmentDigests ?? null) !== JSON.stringify(item.attachmentDigests ?? null));
    const previousVersion = prior?.policyVersion ?? 1;
    return { ...item, firstSeenAt: prior?.firstSeenAt ?? observedAt, lastSeenAt: observedAt, policyVersion: prior ? previousVersion + Number(changed) : 1, previousItemId: changed ? prior.id : null, previousPolicyVersion: changed ? previousVersion : null };
  });
}

function evaluateFetch({ sourceId, requestedUrl, finalUrl = requestedUrl, fetchedAt, status, body = '', pageResults = [], detailResults = new Map(), detailProbes = new Map(), previousSnapshot = null, previousHealth = null, errorKind = null, adapterVersion, conditionalEtag = null, etag = null }) {
  const source = getSource(sourceId);
  if (previousSnapshot?.sourceId !== sourceId) previousSnapshot = null;
  if (previousHealth?.sourceId !== sourceId) previousHealth = null;
  const health = { sourceId, lastAttemptAt: fetchedAt, lastOutcome: 'unconfirmed', coverageStatus: 'unknown', httpStatus: status ?? null, errorKind, lastSuccessfulFetchAt: previousHealth?.lastSuccessfulFetchAt || null, lastValidatedAt: previousHealth?.lastValidatedAt || null, lastChangedAt: previousHealth?.lastChangedAt || null, lastGoodSnapshotId: previousSnapshot?.snapshotId || previousHealth?.lastGoodSnapshotId || null, consecutiveUntrustedRuns: (previousHealth?.consecutiveUntrustedRuns || 0) + 1, nextAttemptAt: null, lastItemCount: previousSnapshot?.items.length || previousHealth?.lastItemCount || 0, coverageWindow: null, adapterVersion, accessState: 'candidate' };
  const reject = (reason, fetchFailed = false) => {
    health.errorKind = reason;
    health.coverageStatus = previousSnapshot ? 'stale' : 'unknown';
    if (fetchFailed) health.lastOutcome = 'fetch_failed';
    return { health, snapshot: previousSnapshot, items: previousSnapshot?.items ?? [], report: fetchFailed ? '抓取失败，更新未知' : '覆盖未知' };
  };
  if (requestedUrl !== source.listUrl || finalUrl !== requestedUrl) return reject('list_target_unapproved', true);
  if (errorKind || ![200, 304].includes(status)) return reject(errorKind ?? (status == null ? 'transport_error' : `http_${status}`), true);
  health.lastSuccessfulFetchAt = fetchedAt;
  const comparable = previousSnapshot?.requestedUrl === requestedUrl && previousSnapshot.finalUrl === finalUrl && previousSnapshot.representation === DETAIL_REPRESENTATION && previousSnapshot.adapterVersion === adapterVersion && previousSnapshot.coverageWindow?.complete === true;
  let listItems;
  if (status === 304) {
    // One list response cannot revalidate other pages or any detail/attachment.
    if (!comparable || previousSnapshot.coverageWindow.totalPages !== 1 || !conditionalEtag || previousSnapshot.etag !== conditionalEtag || (etag && etag !== conditionalEtag)) return reject('not_modified_without_matching_trusted_baseline');
    health.coverageWindow = { ...previousSnapshot.coverageWindow, complete: false };
    listItems = previousSnapshot.items;
  } else {
    const merged = mergePages(pageResults);
    health.coverageWindow = { pages: pageResults.map((page) => page.pageNumber), totalPages: merged.totalPages, complete: false };
    if (!merged.complete || pageResults.some((page) => page.sourceId !== sourceId) || !merged.items.length) return reject('incomplete_pagination');
    listItems = merged.items;
  }

  const enriched = [];
  for (const item of listItems) {
    const target = resolveDetailTarget(source, item, detailProbes.get(item.id));
    if (!target) return reject('unapproved_item_origin_or_protocol');
    const result = digestDetail(source, target.url, detailResults.get(item.id));
    if (result.errorKind) return reject(result.errorKind);
    enriched.push({ ...item, canonicalCandidate: target.canonicalCandidate, ...result });
  }
  health.coverageWindow.complete = true;
  const items = versionItems(comparable ? previousSnapshot.items : [], enriched, fetchedAt);
  const snapshot = createSnapshot({ sourceId, requestedUrl, finalUrl, status, body: status === 304 ? null : body, fetchedAt, adapterVersion, representation: DETAIL_REPRESENTATION, coverageWindow: health.coverageWindow, parentSnapshotId: previousSnapshot?.snapshotId, items, etag: status === 304 ? previousSnapshot.etag : etag });
  health.lastOutcome = !comparable ? 'fetched_baseline' : previousSnapshot.normalizedHash === snapshot.normalizedHash ? 'fetched_unchanged' : 'fetched_changed';
  Object.assign(health, { coverageStatus: 'current', lastValidatedAt: fetchedAt, lastGoodSnapshotId: snapshot.snapshotId, lastItemCount: items.length, consecutiveUntrustedRuns: 0 });
  if (health.lastOutcome === 'fetched_changed') health.lastChangedAt = fetchedAt;
  return { health, snapshot, items, report: health.lastOutcome === 'fetched_unchanged' ? '本轮监测范围内无变化' : (health.lastOutcome === 'fetched_baseline' ? '已建立基线，不报告存量' : '本轮监测范围内有变化') };
}

function dedupeAcrossSources(items) {
  const groups = new Map();
  for (const item of items) {
    const key = item.canonicalUrl || item.observedUrl || `${item.publisher || ''}|${item.title}|${item.publishedAt || ''}`, current = groups.get(key);
    if (current) current.sourceObservations.push(...(item.sourceObservations || [{ sourceId: item.sourceId }])); else groups.set(key, { ...item, sourceObservations: [...(item.sourceObservations || [{ sourceId: item.sourceId }])] });
  }
  return [...groups.values()];
}

module.exports = { parseStaticList, mergePages, semanticHash, createSnapshot, evaluateFetch, versionItems, dedupeAcrossSources, canonicalizeUrl };
