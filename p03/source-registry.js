'use strict';

const SOURCE_REGISTRY = Object.freeze({
  'gd.iit.funds': {
    sourceId: 'gd.iit.funds', name: '广东省工业和信息化厅项目资金', publisher: '广东省工业和信息化厅', level: 'province', regions: ['广东'],
    entryUrl: 'https://gdii.gd.gov.cn/zwgk1880/', listUrl: 'https://gdii.gd.gov.cn/xmzj1033/index.html', allowedOrigins: ['https://gdii.gd.gov.cn'],
    informationTypes: ['产业扶持', '资金申报', '公示'], formats: ['html', 'excel'],
    features: { download: 'observed', publishedAt: 'observed', updatedAt: 'unknown', pagination: 'observed', search: 'absent_in_sample', rss: 'absent_in_sample', api: 'absent_in_sample' },
    accessReview: { status: 'accepted_personal_learning', verificationMode: 'manual_only', httpsOnly: true, robots: '404_unconfirmed', terms: 'automation_not_confirmed', redirects: 'same_origin_only', detailProtocol: 'mixed_observed_http_https', legacyDetailCandidate: 'verified_exact_https_counterpart', httpsEquivalentProbe: '350_of_350_200_same_origin_identity_match' },
    lastHumanVerifiedAt: '2026-12-14', evidenceRef: 'docs/evidence/p03-source-health.md', notes: '20/20 静态页和 393 条详情可读；350 条原始详情链接为 HTTP 直达 200，HTTPS 等价地址探测为 350/350 200，但未改写原始证据；798 个附件 HEAD 200。robots 404，条款未定位，未启用轮询。',
    parserDifficulty: 'low', grade: 'A', priority: 'P1', requiresHumanReview: true, targetIntervalMinutes: null, poll30to60: 'no', enabledState: 'candidate', adapterVersion: 'p03-static-list-v1',
    pollingPolicy: { mode: 'authorized_pending_enablement', maxCyclesPerDay: 1, minInterRequestDelayMs: 3000, concurrency: 1, userAgent: 'Hot-Trend-Personal-Learning/1.0 (+local-only; no-redistribution)' }
  },
  'gd.drc.notices': {
    sourceId: 'gd.drc.notices', name: '广东省发展和改革委员会业务通知', publisher: '广东省发展和改革委员会', level: 'province', regions: ['广东'],
    entryUrl: 'https://drc.gd.gov.cn/', listUrl: 'https://drc.gd.gov.cn/ywtz/index.html', allowedOrigins: ['https://drc.gd.gov.cn'],
    informationTypes: ['政策', '规划', '通知公告', '项目'], formats: ['html', 'pdf'],
    features: { download: 'observed', publishedAt: 'observed', updatedAt: 'unknown', pagination: 'observed', search: 'absent_in_sample', rss: 'absent_in_sample', api: 'absent_in_sample' },
    accessReview: { status: 'accepted_personal_learning', verificationMode: 'manual_only', httpsOnly: true, robots: '404_unconfirmed', terms: 'automation_not_confirmed', redirects: 'same_origin_only', detailProtocol: 'https_same_origin_observed', httpsEquivalentProbe: 'not_needed' },
    lastHumanVerifiedAt: '2026-12-14', evidenceRef: 'docs/evidence/p03-source-health.md', notes: '20/20 静态页和 399 条详情可读且 HTTPS 同源；358 个附件 HEAD 200 且同源。robots 404，条款未定位，未启用轮询。',
    parserDifficulty: 'low', grade: 'A', priority: 'P1', requiresHumanReview: true, targetIntervalMinutes: null, poll30to60: 'no', enabledState: 'candidate', adapterVersion: 'p03-static-list-v1',
    pollingPolicy: { mode: 'authorized_pending_enablement', maxCyclesPerDay: 1, minInterRequestDelayMs: 3000, concurrency: 1, userAgent: 'Hot-Trend-Personal-Learning/1.0 (+local-only; no-redistribution)' }
  }
});

function getSource(sourceId) {
  const source = SOURCE_REGISTRY[sourceId];
  if (!source) throw new Error(`Unknown source: ${sourceId}`);
  return source;
}

function validateSourceAccess(source, finalUrl = source.listUrl) {
  let target;
  try { target = new URL(finalUrl); } catch { return { allowed: false, httpsOnly: false, approved: false, reason: 'invalid_url' }; }
  if (target.username || target.password) return { allowed: false, httpsOnly: false, approved: false, reason: 'url_credentials' };
  const allowed = source.allowedOrigins.includes(target.origin);
  const httpsOnly = target.protocol === 'https:' && source.accessReview.httpsOnly;
  return { allowed, httpsOnly, approved: allowed && httpsOnly, reason: !httpsOnly ? 'https_required' : (!allowed ? 'origin_not_allowlisted' : null) };
}

function validateObservedUrl(source, observedUrl) {
  if (typeof observedUrl !== 'string' || !observedUrl) return { allowed: false, httpsOnly: false, approved: false, reason: 'invalid_url' };
  return validateSourceAccess(source, observedUrl);
}

// A target for manual evidence only; this does not grant access or set canonicalUrl.
function resolveDetailTarget(source, item, probe) {
  if (item.sourceId !== source.sourceId) return null;
  if (validateObservedUrl(source, item.observedUrl).approved) return { url: item.observedUrl, canonicalCandidate: null };
  if (source.sourceId !== 'gd.iit.funds' || source.accessReview.legacyDetailCandidate !== 'verified_exact_https_counterpart') return null;
  const legacy = /^http:\/\/gdii\.gd\.gov\.cn\/xmzj1033\/content\/post_(\d+)\.html$/.exec(item.observedUrl);
  if (!legacy || item.id !== `${source.sourceId}:${legacy[1]}`) return null;
  const url = `https:${item.observedUrl.slice(5)}`;
  if (!validateObservedUrl(source, url).approved || probe?.id !== item.id || probe.url !== url || probe.finalUrl !== url || probe.status !== 200 || probe.identity !== true || !/^text\/html(?:\s*;|$)/i.test(probe.contentType ?? '')) return null;
  return { url, canonicalCandidate: url };
}

module.exports = { SOURCE_REGISTRY, getSource, validateSourceAccess, validateObservedUrl, resolveDetailTarget };
