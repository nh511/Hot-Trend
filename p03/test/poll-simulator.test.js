'use strict';

const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { mkdtempSync, readFileSync, unlinkSync, rmdirSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const { createPollSimulator } = require('../poll-simulator');
const { encodeCheckpoint, restoreCheckpoint } = require('../poll-simulator-checkpoint');

const at = Date.parse('2026-12-16T09:00:00+08:00');
const midnight = Date.parse('2026-12-17T00:00:00+08:00');
const ok = (durationMs = 0) => ({ status: 200, durationMs });
const cycle = (sim, sourceId, notBeforeMs = at, responses = [ok()]) => sim.runCycle({ sourceId, notBeforeMs, responses });

test('one attempt per mock source per Shanghai calendar day', () => {
  const sim = createPollSimulator();
  assert.equal(cycle(sim, 'mock-a').outcome, 'completed');
  assert.equal(cycle(sim, 'mock-a', midnight - 4000).outcome, 'already_attempted');
  assert.equal(cycle(sim, 'mock-b', midnight - 5000).outcome, 'completed');
  const next = cycle(sim, 'mock-a', midnight);
  assert.equal(next.day, '2026-12-17');
  assert.equal(next.outcome, 'completed');
  assert.equal(cycle(sim, 'mock-a', midnight + 4000).requests.length, 0);
});

test('sources share one lane and wait three seconds after actual completion', () => {
  const sim = createPollSimulator();
  const first = cycle(sim, 'mock-a', at, [ok(12000), ok(600)]);
  const second = cycle(sim, 'mock-b', at, [ok(25)]);
  assert.deepEqual([...first.requests, ...second.requests].map(({ startedAtMs, completedAtMs }) => [startedAtMs - at, completedAtMs - at]), [
    [0, 12000], [15000, 15600], [18600, 18625]
  ]);
  assert.equal(second.report, '模拟完成，未判断更新');
});

test('a cycle cannot continue issuing requests after Shanghai midnight', () => {
  const sim = createPollSimulator();
  const first = cycle(sim, 'mock-a', midnight - 500, [ok(1000), ok()]);
  assert.equal(first.day, '2026-12-16');
  assert.equal(first.outcome, 'incomplete');
  assert.equal(first.reason, 'day_boundary');
  assert.equal(first.requests.length, 1);
  assert.equal(first.report, '更新未知');
  const next = cycle(sim, 'mock-a', midnight);
  assert.equal(next.day, '2026-12-17');
  assert.equal(next.requests[0].startedAtMs, midnight + 3500);
});

test('429 stops the current and subsequent cycles without retrying', () => {
  for (const [retryAfter, expected] of [
    ['120', at + 125000],
    [new Date(at + 180000).toUTCString(), at + 180000],
    ['not a date', null],
    [undefined, null]
  ]) {
    const sim = createPollSimulator();
    const result = cycle(sim, 'mock-a', at, [ok(1000), { status: 429, durationMs: 1000, retryAfter }, ok()]);
    assert.equal(result.outcome, 'stopped');
    assert.equal(result.reason, 'rate_limited');
    assert.equal(result.retryNotBeforeMs, expected);
    assert.equal(result.requests.length, 2);
    assert.equal(result.report, '更新未知');
    const pending = cycle(sim, 'mock-b', midnight + 5000);
    assert.equal(pending.outcome, 'paused');
    assert.equal(pending.requests.length, 0);
  }
});

test('access denial, challenge and policy blocks never proceed to the next source', () => {
  for (const [response, reason] of [
    [{ status: 401, durationMs: 1 }, 'access_denied'],
    [{ status: 403, durationMs: 1 }, 'access_denied'],
    [{ status: 412, durationMs: 1 }, 'access_denied'],
    ...['challenge', 'login_required', 'robots_denied', 'policy_denied'].map((accessBlock) => [{ ...ok(), accessBlock }, accessBlock]),
    [{ ...ok(), accessBlock: 'unknown' }, 'unverified_access']
  ]) {
    const sim = createPollSimulator();
    const result = cycle(sim, 'mock-a', at, [response, ok()]);
    assert.equal(result.outcome, 'stopped');
    assert.equal(result.reason, reason);
    assert.equal(result.report, '更新未知');
    assert.equal(result.requests.length, 1);
    assert.deepEqual(cycle(sim, 'mock-b').requests, []);
  }
});

test('an unverified response is not reported as unchanged', () => {
  const sim = createPollSimulator();
  const result = cycle(sim, 'mock-a', at, [{ status: 304, durationMs: 0 }]);
  assert.equal(result.outcome, 'stopped');
  assert.equal(result.reason, 'unverified_response');
  assert.equal(result.report, '更新未知');
});

test('simulator does not accept registry source IDs or URLs', () => {
  const sim = createPollSimulator();
  assert.throws(() => cycle(sim, 'gd.iit.funds'), /Only mock source IDs/);
  assert.throws(() => cycle(sim, 'https://mock.invalid/'), /Only mock source IDs/);
  assert.throws(() => cycle(sim, 'mock-a', at, []), /mock responses/);
});

const restore = (sim) => createPollSimulator(JSON.parse(JSON.stringify(sim.snapshot())));
const minute = 60000;
const transient = (status = 503, retryAfter) => ({ status, durationMs: 1000, retryAfter });

test('temporary failures reserve one cycle and persist a capped 15/30/60 minute retry budget', () => {
  let sim = createPollSimulator();
  let result = cycle(sim, 'mock-a', at, [transient(503), ok()]);
  assert.equal(result.requests.length, 1);
  for (const [i, delay] of [15, 30, 60].entries()) {
    assert.equal(result.outcome, 'retry_scheduled');
    assert.equal(result.retryAttempt, i + 1);
    assert.equal(result.retryNotBeforeMs, result.requests[0].completedAtMs + delay * minute);
    assert.equal(result.report, '更新未知');
    sim = restore(sim);
    assert.equal(cycle(sim, 'mock-b', result.retryNotBeforeMs).outcome, 'retry_pending');
    assert.equal(cycle(sim, 'mock-a', result.retryNotBeforeMs - 1).requests.length, 0);
    result = cycle(sim, 'mock-a', result.retryNotBeforeMs, [transient(504)]);
    assert.equal(result.requests[0].retry, i + 1);
  }
  assert.equal(result.outcome, 'stopped');
  assert.equal(result.reason, 'retry_exhausted');
  assert.equal(restore(sim).snapshot().retry, null);
  assert.equal(cycle(restore(sim), 'mock-b', midnight).outcome, 'paused');
});

test('Retry-After is a lower bound for temporary failures and never reduces the local backoff', () => {
  for (const [header, expected] of [
    ['1800', at + 30 * minute + 1000],
    [new Date(at + 35 * minute).toUTCString(), at + 35 * minute],
    ['1', at + 15 * minute + 1000],
    [new Date(at - minute).toUTCString(), at + 15 * minute + 1000],
    ['Tue, 16 Dec 2026 03:00:00 GMT', at + 15 * minute + 1000],
    ['9999999999999999999', at + 15 * minute + 1000]
  ]) {
    let sim = createPollSimulator();
    const failed = cycle(sim, 'mock-a', at, [transient(503, header)]);
    assert.equal(failed.retryNotBeforeMs, expected);
    sim = restore(sim);
    assert.equal(cycle(sim, 'mock-a', expected - 1).requests.length, 0);
    const retried = cycle(sim, 'mock-a', expected);
    assert.equal(retried.outcome, 'completed');
    assert.equal(retried.requests[0].startedAtMs, expected);
    assert.equal(cycle(sim, 'mock-a', expected + minute).outcome, 'already_attempted');
  }
});

test('only explicitly transient transport errors are retried; access blocks take priority', () => {
  for (const errorKind of ['timeout', 'dns_temporary']) {
    assert.equal(cycle(createPollSimulator(), 'mock-a', at, [{ durationMs: 0, errorKind }]).outcome, 'retry_scheduled');
  }
  for (const response of [{ durationMs: 0, errorKind: 'tls_error' }, { ...transient(), accessBlock: 'challenge' }]) {
    assert.equal(cycle(createPollSimulator(), 'mock-a', at, [response]).outcome, 'stopped');
  }
});

test('a retry does not cross Shanghai midnight or remain reserved into the following day', () => {
  const late = createPollSimulator();
  const incomplete = cycle(late, 'mock-a', midnight - 10 * minute, [transient()]);
  assert.equal(incomplete.reason, 'day_boundary');
  assert.equal(cycle(restore(late), 'mock-b', midnight).requests[0].startedAtMs, incomplete.retryNotBeforeMs);

  const missed = createPollSimulator();
  assert.equal(cycle(missed, 'mock-a', at, [transient()]).outcome, 'retry_scheduled');
  const sim = restore(missed);
  assert.equal(cycle(sim, 'mock-b', midnight).reason, 'day_boundary');
  assert.equal(cycle(sim, 'mock-b', midnight).outcome, 'completed');
});

test('JSON on disk retains pause, retry deadline, daily quota and the shared lane', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'hot-trend-p03-mock-'));
  const file = join(dir, 'state.json');
  t.after(() => { try { unlinkSync(file); } finally { rmdirSync(dir); } });
  const sim = createPollSimulator();
  const stopped = cycle(sim, 'mock-a', at, [{ status: 429, durationMs: 1000, retryAfter: '120' }]);
  writeFileSync(file, JSON.stringify(sim.snapshot()), { flag: 'wx' });
  const recovered = createPollSimulator(JSON.parse(readFileSync(file, 'utf8')));
  const until = stopped.retryNotBeforeMs;
  assert.equal(cycle(recovered, 'mock-b', until + minute).outcome, 'paused');
  assert.equal(recovered.resume({ atMs: until }).reason, 'review_required');
  assert.equal(recovered.resume({ atMs: until - 1, reviewed: true }).reason, 'resume_too_early');
  assert.equal(recovered.resume({ atMs: until, reviewed: true }).outcome, 'resumed');
  assert.equal(cycle(recovered, 'mock-a', until).outcome, 'already_attempted');
  assert.equal(cycle(recovered, 'mock-b', at).requests[0].startedAtMs, until);
  assert.equal(cycle(restore(recovered), 'mock-c', at).requests[0].startedAtMs, until + 3000);
});

test('429 without a valid deadline and hard denial require explicit review', () => {
  const rate = createPollSimulator();
  cycle(rate, 'mock-a', at, [{ status: 429, durationMs: 0, retryAfter: 'invalid' }]);
  assert.equal(restore(rate).resume({ atMs: at + 15 * minute - 1, reviewed: true }).reason, 'resume_too_early');
  assert.equal(restore(rate).resume({ atMs: at + 15 * minute, reviewed: true }).outcome, 'resumed');

  const denied = createPollSimulator();
  cycle(denied, 'mock-a', at, [{ status: 403, durationMs: 0 }]);
  const sim = restore(denied);
  assert.equal(cycle(sim, 'mock-b', midnight).reason, 'access_denied');
  assert.equal(sim.resume({ atMs: at - 1, reviewed: true }).reason, 'resume_too_early');
  assert.equal(sim.resume({ atMs: at + 1, reviewed: true }).outcome, 'resumed');
  assert.equal(cycle(sim, 'mock-a').outcome, 'already_attempted');
  assert.equal(cycle(sim, 'mock-b').requests[0].startedAtMs, at + 3000);
});

test('unknown or inconsistent checkpoints fail closed', () => {
  const sim = createPollSimulator();
  cycle(sim, 'mock-a', at, [transient()]);
  const state = sim.snapshot();
  for (const bad of [null, {}, { ...state, version: 2 }, { ...state, lastAttemptDays: [] },
    { ...state, laneAvailableAtMs: at }, { ...state, retry: { ...state.retry, notBeforeMs: at } },
    { ...state, retry: { ...state.retry, sourceId: 'gd.iit.funds' } }, { ...state, pause: { reason: 'rate_limited', retryNotBeforeMs: null } }]) {
    assert.throws(() => createPollSimulator(bad), /Invalid simulator state/);
  }
});

test('explicit resume attempts are audited and survive checkpoint recovery', () => {
  const sim = createPollSimulator();
  const stopped = cycle(sim, 'mock-a', at, [{ status: 429, durationMs: 1000, retryAfter: '120' }]);
  const until = stopped.retryNotBeforeMs;
  sim.resume({ atMs: until - 2 });
  sim.resume({ atMs: until - 1, reviewed: true });
  const recovered = restore(sim);
  assert.equal(recovered.resume({ atMs: until, reviewed: true }).outcome, 'resumed');
  const audit = [
    { type: 'resume', outcome: 'review_required', atMs: until - 2, reason: 'rate_limited', retryNotBeforeMs: until, reviewed: false },
    { type: 'resume', outcome: 'resume_too_early', atMs: until - 1, reason: 'rate_limited', retryNotBeforeMs: until, reviewed: true },
    { type: 'resume', outcome: 'resumed', atMs: until, reason: 'rate_limited', retryNotBeforeMs: until, reviewed: true }
  ];
  const exposed = recovered.snapshot();
  assert.deepEqual(exposed.history, audit);
  exposed.history[0].outcome = 'resumed';
  assert.deepEqual(restore(recovered).snapshot().history, audit);
  assert.throws(() => createPollSimulator({ ...recovered.snapshot(), history: [{}] }), /Invalid simulator state/);
});

test('retry history survives recovery and retains the terminal result after the pending retry clears', () => {
  const sim = createPollSimulator();
  const first = cycle(sim, 'mock-a', at, [transient()]);
  const recovered = restore(sim);
  const second = cycle(recovered, 'mock-a', first.retryNotBeforeMs, [transient()]);
  assert.equal(cycle(recovered, 'mock-a', second.retryNotBeforeMs, [ok(10)]).outcome, 'completed');
  assert.equal(recovered.snapshot().retry, null);
  assert.deepEqual(restore(recovered).snapshot().history.map(({ type, outcome, sourceId, attempt, retryNotBeforeMs }) => [type, outcome, sourceId, attempt, retryNotBeforeMs]), [
    ['retry', 'scheduled', 'mock-a', 1, first.retryNotBeforeMs],
    ['retry', 'scheduled', 'mock-a', 2, second.retryNotBeforeMs],
    ['retry', 'succeeded', 'mock-a', 2, second.retryNotBeforeMs]
  ]);
});

test('authenticated checkpoint survives disk round trip and refuses edited payloads or the wrong key', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'hot-trend-p03-signed-'));
  const file = join(dir, 'state.json');
  t.after(() => { try { unlinkSync(file); } finally { rmdirSync(dir); } });
  const key = randomBytes(32);
  const sim = createPollSimulator();
  const stopped = cycle(sim, 'mock-a', at, [{ status: 429, durationMs: 1000, retryAfter: '120' }]);
  sim.resume({ atMs: stopped.retryNotBeforeMs });
  writeFileSync(file, encodeCheckpoint(sim, key), { flag: 'wx' });
  const text = readFileSync(file, 'utf8');
  const recovered = restoreCheckpoint(text, key);
  assert.deepEqual(recovered.snapshot(), sim.snapshot());
  assert.equal(cycle(recovered, 'mock-b', midnight).outcome, 'paused');

  const envelope = JSON.parse(text);
  const edited = JSON.parse(envelope.payload);
  assert.doesNotThrow(() => createPollSimulator({ ...edited, pause: null }));
  for (const state of [{ ...edited, pause: null }, { ...edited, history: [] }, { ...edited, lastAttemptDays: [['mock-b', '2026-12-16']] }]) {
    assert.throws(() => restoreCheckpoint(JSON.stringify({ ...envelope, payload: JSON.stringify(state) }), key), /integrity check failed/);
  }
  assert.throws(() => restoreCheckpoint(text, randomBytes(32)), /integrity check failed/);
  assert.throws(() => restoreCheckpoint(text, Buffer.alloc(8)), /at least 32 bytes/);
  assert.throws(() => restoreCheckpoint(text + '{', key), /Invalid simulator checkpoint/);
});
