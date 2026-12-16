'use strict';

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { SOURCE_REGISTRY, resolveDetailTarget, validateObservedUrl } = require('./source-registry');
const { digestDetail } = require('./detail-digests');
const { extractDetailBody, extractAttachmentUrls } = require('./detail-adapter');

const UA = 'Hot-Trend-Personal-Learning/1.0 (+local-only; no-redistribution)';
const GAP_MS = 3000;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const statePath = path.join(os.tmpdir(), 'hot-trend-p03-digest-run.json');

function loadInput(sourceId) {
  const name = `${sourceId.replace(/\./g, '-')}-p03-full.json`;
  return JSON.parse(fs.readFileSync(path.join(os.tmpdir(), name), 'utf8'));
}

function loadProbe(sourceId) {
  const name = `${sourceId.replace(/\./g, '-')}-p03-https-equivalent.json`;
  const file = path.join(os.tmpdir(), name);
  return fs.existsSync(file) ? new Map(JSON.parse(fs.readFileSync(file, 'utf8')).results.map((probe) => [probe.id, probe])) : new Map();
}

function loadState(sourceIds) {
  if (!fs.existsSync(statePath)) return { version: 1, sourceIds, nextIndex: 0, lastFinishedAt: null, records: [], stopped: null };
  const value = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  if (value.version !== 1 || JSON.stringify(value.sourceIds) !== JSON.stringify(sourceIds) || !Array.isArray(value.records)) throw new Error('Invalid digest-run checkpoint');
  return value;
}

function saveState(state) { fs.writeFileSync(statePath, JSON.stringify(state, null, 2), { encoding: 'utf8' }); }

async function fetchWithGap(url, state) {
  const gap = state.lastFinishedAt == null ? 0 : Math.max(0, GAP_MS - (Date.now() - state.lastFinishedAt));
  if (gap) await wait(gap);
  const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(30000), headers: { 'user-agent': UA } });
  const bytes = new Uint8Array(await response.arrayBuffer());
  state.lastFinishedAt = Date.now();
  saveState(state);
  return { response, bytes };
}

async function run(sourceIds = Object.keys(SOURCE_REGISTRY)) {
  // Project-use acceptance does not clear the bulk access gate.
  for (const sourceId of sourceIds) {
    if (SOURCE_REGISTRY[sourceId]?.accessReview?.verificationMode !== 'accepted') throw new Error(`${sourceId}: bulk access is not accepted`);
  }
  const state = loadState(sourceIds);
  for (; state.nextIndex < sourceIds.length; state.nextIndex += 1) {
    const sourceId = sourceIds[state.nextIndex];
    const source = SOURCE_REGISTRY[sourceId];
    const input = loadInput(sourceId);
    const probes = loadProbe(sourceId);
    for (let index = state.records.filter((record) => record.sourceId === sourceId).length; index < input.items.length; index += 1) {
      const item = input.items[index];
      const target = resolveDetailTarget(source, item, probes.get(item.id));
      if (!target) throw new Error(`${sourceId} ${item.id}: no approved detail target`);
      const detailResponse = await fetchWithGap(target.url, state);
      const contentType = detailResponse.response.headers.get('content-type');
      if (detailResponse.response.status !== 200 || detailResponse.response.url !== target.url || !/^text\/html(?:\s*;|$)/i.test(contentType ?? '')) throw new Error(`${sourceId} ${item.id}: detail ${detailResponse.response.status} or redirect/type mismatch`);
      const html = new TextDecoder().decode(detailResponse.bytes);
      if (/<title>[^<]*(?:captcha|access denied|verify you are human|安全验证)/i.test(html)) throw new Error(`${sourceId} ${item.id}: challenge shell`);
      const attachmentUrls = extractAttachmentUrls(html, target.url);
      if (attachmentUrls.some((url) => !validateObservedUrl(source, url).approved)) throw new Error(`${sourceId} ${item.id}: attachment outside HTTPS allowlist`);
      const attachments = [];
      for (const url of attachmentUrls) {
        const result = await fetchWithGap(url, state);
        const type = result.response.headers.get('content-type');
        if (result.response.status !== 200 || result.response.url !== url || !type || /html/i.test(type) || !result.bytes.byteLength) throw new Error(`${sourceId} ${item.id}: attachment ${url} failed`);
        attachments.push({ url, finalUrl: result.response.url, method: 'GET', status: result.response.status, contentType: type, bytes: result.bytes });
      }
      const detail = { url: target.url, finalUrl: detailResponse.response.url, status: detailResponse.response.status, contentType, bodyText: extractDetailBody(sourceId, html), attachmentListComplete: true, attachmentUrls, attachments };
      const digests = digestDetail(source, target.url, detail);
      if (digests.errorKind) throw new Error(`${sourceId} ${item.id}: ${digests.errorKind}`);
      state.records.push({ sourceId, id: item.id, observedUrl: item.observedUrl, canonicalCandidate: target.canonicalCandidate, bodyDigest: digests.bodyDigest, attachmentDigests: digests.attachmentDigests, attachmentCount: attachmentUrls.length });
      saveState(state);
      console.log(JSON.stringify({ sourceId, index: index + 1, total: input.items.length, id: item.id, attachments: attachmentUrls.length }));
    }
  }
  state.complete = true; state.stopped = null; saveState(state);
  console.log(JSON.stringify({ complete: true, records: state.records.length, statePath }));
}

if (require.main === module) run(process.argv.slice(2).length ? process.argv.slice(2) : undefined).catch((error) => { console.error(JSON.stringify({ stopped: true, error: error.message, statePath })); process.exitCode = 1; });

module.exports = { run, statePath };
