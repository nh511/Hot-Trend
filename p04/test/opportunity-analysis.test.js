'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { buildP04Analysis, validateAnalysisRecords, validateManifest } = require('../opportunity-analysis');

const root = path.join(__dirname, '..', '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'docs/evidence/p03-bounded-digests.json'), 'utf8'));
const input = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'fixtures/analysis-input.json'), 'utf8'));
const profile = { id: 'bounded-default', skills: ['数据整理', 'Excel', '文档表达', '需求访谈'], resources: ['电脑', '公开资料', '低成本样例'] };

test('P03 manifest is restricted to exactly the verified 3+3 scope', () => {
  assert.deepEqual(validateManifest(manifest), []);
  const expanded = structuredClone(manifest);
  expanded.sources[0].items.push({ ...expanded.sources[0].items[0], id: 'gd.iit.funds:extra' });
  assert.throws(() => buildP04Analysis({ manifest: expanded, input, profile }), /P03 manifest rejected/);
});

test('builds separated facts, inference, score and bounded trial for all six items', () => {
  const result = buildP04Analysis({ manifest, input, profile });
  assert.equal(result.records.length, 6);
  assert.equal(result.records.find((record) => record.id.endsWith(':4972741')).evidenceStage, 'implementation');
  assert.equal(result.records.find((record) => record.id.endsWith(':4992112')).evidenceStage, 'signal');
  for (const record of result.records) {
    assert.ok(record.sourceFacts.length >= 2);
    assert.ok(record.inference.includes('不是来源原文'));
    assert.match(record.trial.stop, /停止/);
    assert.equal(record.demo, true);
    assert.ok(record.fitScore >= 0 && record.fitScore <= 100);
    assert.equal(record.content.filter((entry) => entry.kind === 'source_fact').length > 0, true);
    assert.equal(validateAnalysisRecords([record]).length, 0);
  }
  assert.equal(result.records.find((record) => record.id.endsWith(':4994825')).confidence, 'low');
  assert.equal(result.records.find((record) => record.id.endsWith(':4994825')).fit, 'explore');
});

test('source failure preserves the item, lowers confidence and stops action', () => {
  const result = buildP04Analysis({ manifest, input, profile, sourceHealth: { 'gd.iit.funds': { status: 'fetch_failed' } } });
  const failed = result.records.find((record) => record.source === 'gd.iit.funds');
  assert.equal(failed.status, 'needs_review');
  assert.equal(failed.sourceStatus, 'fetch_failed');
  assert.equal(failed.confidence, 'low');
  assert.match(failed.trial.stop, /来源失败/);
  assert.match(failed.content.find((entry) => entry.kind === 'source_fact').text, /更新未知/);
});

test('insufficient evidence is not scored as a policy opportunity', () => {
  const incomplete = structuredClone(manifest);
  delete incomplete.sources[0].items[0].bodySha256;
  const result = buildP04Analysis({ manifest: incomplete, input, profile });
  const record = result.records.find((item) => item.id.endsWith(':4994825'));
  assert.equal(record.evidenceStatus, 'insufficient');
  assert.equal(record.fit, 'explore');
  assert.match(record.trial.stop, /证据不完整/);
});

test('digest changes are marked as revisions and require re-verification', () => {
  const previous = structuredClone(manifest);
  previous.sources[0].items[1].bodySha256 = 'old-body-digest';
  const result = buildP04Analysis({ manifest, input, profile, previousManifest: previous });
  const record = result.records.find((item) => item.id.endsWith(':4972741'));
  assert.equal(record.versionStatus, 'revised');
  assert.match(record.trial.stop, /版本差异/);
  assert.ok(['low', 'medium'].includes(record.confidence));
});

test('duplicate policies are marked for review rather than counted twice', () => {
  const duplicateInput = input.map((item) => item.id.endsWith(':4989045') ? { ...item, title: input.find((candidate) => candidate.id.endsWith(':4989915')).title } : item);
  const result = buildP04Analysis({ manifest, input: duplicateInput, profile });
  const duplicate = result.records.find((item) => item.id.endsWith(':4989045'));
  assert.equal(duplicate.status, 'duplicate_review');
  assert.equal(duplicate.fit, 'explore');
  assert.equal(duplicate.confidence, 'low');
});

test('invalid output cannot hide a missing stop condition or collapsed content layer', () => {
  const result = buildP04Analysis({ manifest, input, profile });
  const invalid = { ...result.records[0], trial: { ...result.records[0].trial, stop: '' }, content: [{ kind: 'source_fact', text: 'x' }] };
  assert.ok(validateAnalysisRecords([invalid]).length >= 2);
});
