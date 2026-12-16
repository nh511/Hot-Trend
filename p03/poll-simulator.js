'use strict';

const { MIN_DELAY_MS } = require('./poll-policy');

const shanghaiDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' });
const accessBlocks = new Set(['challenge', 'login_required', 'robots_denied', 'policy_denied']);
const httpDate = /^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/;
const retryDelays = [15, 30, 60].map((minutes) => minutes * 60000);
const mockId = /^mock-[a-z0-9-]+$/;
const isMockId = (value) => typeof value === 'string' && mockId.test(value);
const validTime = (value) => Number.isSafeInteger(value) && Number.isFinite(new Date(value).getTime());
const pauseReasons = new Set([...accessBlocks, 'unverified_access', 'access_denied', 'rate_limited', 'unverified_response', 'retry_exhausted']);
const resumeOutcomes = new Set(['review_required', 'resume_too_early', 'resumed']);
const retryOutcomes = new Set(['scheduled', 'succeeded', 'stopped', 'exhausted', 'expired']);

function copyHistory(initial, invalid) {
  // Older in-memory fixtures did not capture history; do not invent entries for them.
  if (!Object.hasOwn(initial, 'history')) return [];
  const { history } = initial;
  if (!Array.isArray(history)) invalid();
  return Array.from(history, (event) => {
    if (!validTime(event?.atMs)) invalid();
    const { type, outcome, atMs, reason, retryNotBeforeMs } = event;
    if (retryNotBeforeMs !== null && !validTime(retryNotBeforeMs)) invalid();
    if (type === 'resume') {
      if (!resumeOutcomes.has(outcome) || !pauseReasons.has(reason) || typeof event.reviewed !== 'boolean') invalid();
      return { type, outcome, atMs, reason, retryNotBeforeMs, reviewed: event.reviewed };
    }
    if (type !== 'retry' || !retryOutcomes.has(outcome) || !isMockId(event.sourceId) || !Number.isInteger(event.attempt) || event.attempt < 1 || event.attempt > retryDelays.length || (reason !== null && reason !== 'day_boundary' && !pauseReasons.has(reason))) invalid();
    return { type, outcome, atMs, reason, retryNotBeforeMs, sourceId: event.sourceId, attempt: event.attempt };
  });
}

function retryNotBefore(value, nowMs) {
  if (typeof value !== 'string') return null;
  const header = value.trim();
  if (/^\d+$/.test(header)) {
    const seconds = Number(header);
    const time = nowMs + seconds * 1000;
    return validTime(time) ? time : null;
  }
  if (!httpDate.test(header)) return null;
  const parsed = Date.parse(header);
  return validTime(parsed) && new Date(parsed).toUTCString() === header ? Math.max(nowMs, parsed) : null;
}

function stopReason({ status, accessBlock }) {
  if (accessBlock != null) return accessBlocks.has(accessBlock) ? accessBlock : 'unverified_access';
  if (status === 429) return 'rate_limited';
  if ([401, 403, 407, 412, 451].includes(status)) return 'access_denied';
  if (status !== 200) return 'unverified_response';
  return null;
}

function isTransient({ status, accessBlock, errorKind }) {
  return accessBlock == null && ([408, 500, 502, 503, 504].includes(status) || (status == null && ['timeout', 'dns_temporary'].includes(errorKind)));
}

// A discrete-event model with no transport, timers, or production configuration.
function createPollSimulator(initial = { version: 1, lastAttemptDays: [], lastCompletedAtMs: null, laneAvailableAtMs: null, retry: null, pause: null }) {
  const invalid = () => { throw new TypeError('Invalid simulator state'); };
  if (initial?.version !== 1 || !Array.isArray(initial.lastAttemptDays)) invalid();
  if ((initial.lastCompletedAtMs !== null && !validTime(initial.lastCompletedAtMs)) || (initial.laneAvailableAtMs !== null && !validTime(initial.laneAvailableAtMs))) invalid();
  const lastCompletion = initial.lastCompletedAtMs;
  if (lastCompletion === null ? initial.laneAvailableAtMs !== null || initial.lastAttemptDays.length !== 0 : initial.laneAvailableAtMs === null || initial.laneAvailableAtMs < lastCompletion + MIN_DELAY_MS || initial.lastAttemptDays.length === 0) invalid();
  const lastAttemptDay = new Map();
  for (const entry of initial.lastAttemptDays) {
    if (!Array.isArray(entry) || entry.length !== 2 || !isMockId(entry[0]) || typeof entry[1] !== 'string' || lastAttemptDay.has(entry[0])) invalid();
    const dayStart = Date.parse(`${entry[1]}T00:00:00+08:00`);
    if (!validTime(dayStart) || shanghaiDate.format(dayStart) !== entry[1] || dayStart > lastCompletion) invalid();
    lastAttemptDay.set(entry[0], entry[1]);
  }
  if (initial.retry !== null) {
    const retry = initial.retry;
    if (!isMockId(retry?.sourceId) || !validTime(retry.notBeforeMs) || !Number.isInteger(retry.attempt) || retry.attempt < 1 || retry.attempt > retryDelays.length || lastAttemptDay.get(retry.sourceId) !== retry.day || shanghaiDate.format(retry.notBeforeMs) !== retry.day || retry.notBeforeMs < Math.max(initial.laneAvailableAtMs, lastCompletion + retryDelays[retry.attempt - 1]) || initial.pause !== null) invalid();
  }
  if (initial.pause !== null && (lastCompletion === null || !pauseReasons.has(initial.pause?.reason) || (initial.pause.retryNotBeforeMs !== null && (!validTime(initial.pause.retryNotBeforeMs) || initial.pause.retryNotBeforeMs < lastCompletion)))) invalid();

  let lastCompletedAtMs = initial.lastCompletedAtMs;
  let laneAvailableAtMs = initial.laneAvailableAtMs;
  let retry = initial.retry && { ...initial.retry };
  let pause = initial.pause && { ...initial.pause };
  const history = copyHistory(initial, invalid);

  function recordRetry(outcome, sourceId, attempt, atMs, reason = null, retryNotBeforeMs = null) {
    history.push({ type: 'retry', outcome, atMs, reason, retryNotBeforeMs, sourceId, attempt });
  }

  function snapshot() {
    return { version: 1, lastAttemptDays: [...lastAttemptDay], lastCompletedAtMs, laneAvailableAtMs, retry: retry && { ...retry }, pause: pause && { ...pause }, history: history.map((event) => ({ ...event })) };
  }

  function resume({ atMs, reviewed = false }) {
    if (!validTime(atMs)) throw new TypeError('A valid simulated resume time is required');
    if (!pause) return { outcome: 'not_paused' };
    const fallback = pause.reason === 'rate_limited' ? lastCompletedAtMs + retryDelays[0] : -Infinity;
    const resumeNotBeforeMs = Math.max(lastCompletedAtMs, pause.retryNotBeforeMs ?? fallback);
    const outcome = reviewed !== true ? 'review_required' : atMs < resumeNotBeforeMs ? 'resume_too_early' : 'resumed';
    history.push({ type: 'resume', outcome, atMs, reason: pause.reason, retryNotBeforeMs: resumeNotBeforeMs, reviewed: reviewed === true });
    if (outcome === 'review_required') return { outcome: 'paused', reason: outcome };
    if (outcome === 'resume_too_early') return { outcome: 'paused', reason: outcome, resumeNotBeforeMs };
    laneAvailableAtMs = Math.max(laneAvailableAtMs, atMs);
    pause = null;
    return { outcome: 'resumed' };
  }

  function runCycle({ sourceId, notBeforeMs, responses }) {
    if (!isMockId(sourceId)) throw new TypeError('Only mock source IDs are accepted');
    if (!validTime(notBeforeMs)) throw new TypeError('A valid simulated start time is required');
    if (!Array.isArray(responses) || responses.length === 0 || Array.from(responses).some((response) => !Number.isSafeInteger(response?.durationMs) || response.durationMs < 0)) throw new TypeError('Provide a non-empty list of mock responses with non-negative durations');
    const result = { sourceId, requests: [], report: '更新未知' };
    if (pause) return { ...result, outcome: 'paused', ...pause };
    const base = Math.max(notBeforeMs, laneAvailableAtMs ?? -Infinity);
    if (retry && shanghaiDate.format(base) !== retry.day) {
      const { day, sourceId: expiredSourceId } = retry;
      recordRetry('expired', expiredSourceId, retry.attempt, base, 'day_boundary', retry.notBeforeMs);
      retry = null;
      return { ...result, outcome: 'incomplete', reason: 'day_boundary', day, expiredSourceId };
    }
    if (retry && (retry.sourceId !== sourceId || base < retry.notBeforeMs)) return { ...result, outcome: 'retry_pending', retrySourceId: retry.sourceId, retryNotBeforeMs: retry.notBeforeMs };
    const day = retry?.day ?? shanghaiDate.format(base);
    if (!retry && lastAttemptDay.get(sourceId) === day) return { ...result, outcome: 'already_attempted', day };
    let attempt = retry?.attempt ?? 0;

    for (const response of responses) {
      const startedAtMs = Math.max(base, laneAvailableAtMs ?? -Infinity);
      if (shanghaiDate.format(startedAtMs) !== day) return { ...result, outcome: 'incomplete', reason: 'day_boundary', day };
      const completedAtMs = startedAtMs + response.durationMs;
      if (!validTime(completedAtMs) || !validTime(completedAtMs + retryDelays.at(-1))) throw new TypeError('Simulated completion time is out of range');
      const pendingRetry = retry;
      retry = null;
      lastAttemptDay.set(sourceId, day);
      lastCompletedAtMs = completedAtMs;
      laneAvailableAtMs = completedAtMs + MIN_DELAY_MS;
      result.requests.push({ startedAtMs, completedAtMs, status: response.status ?? null, retry: attempt });

      if (isTransient(response)) {
        const serverRetry = retryNotBefore(response.retryAfter, completedAtMs);
        if (attempt >= retryDelays.length) {
          pause = { reason: 'retry_exhausted', retryNotBeforeMs: serverRetry };
          recordRetry('exhausted', sourceId, attempt, completedAtMs, pause.reason, serverRetry);
          return { ...result, outcome: 'stopped', day, ...pause };
        }
        attempt += 1;
        const notBefore = Math.max(completedAtMs + retryDelays[attempt - 1], serverRetry ?? -Infinity, laneAvailableAtMs);
        if (shanghaiDate.format(notBefore) !== day) {
          laneAvailableAtMs = notBefore;
          recordRetry('expired', sourceId, attempt, completedAtMs, 'day_boundary', notBefore);
          return { ...result, outcome: 'incomplete', reason: 'day_boundary', day, retryNotBeforeMs: notBefore };
        }
        retry = { sourceId, day, attempt, notBeforeMs: notBefore };
        recordRetry('scheduled', sourceId, attempt, completedAtMs, null, notBefore);
        return { ...result, outcome: 'retry_scheduled', day, retryAttempt: attempt, retryNotBeforeMs: notBefore };
      }

      const reason = stopReason(response);
      if (reason) {
        pause = { reason, retryNotBeforeMs: reason === 'rate_limited' ? retryNotBefore(response.retryAfter, completedAtMs) : null };
        if (pendingRetry) recordRetry('stopped', sourceId, attempt, completedAtMs, reason, pause.retryNotBeforeMs);
        return { ...result, outcome: 'stopped', day, ...pause };
      }
      if (pendingRetry) recordRetry('succeeded', sourceId, attempt, completedAtMs, null, pendingRetry.notBeforeMs);
      attempt = 0;
    }
    return { ...result, outcome: 'completed', day, report: '模拟完成，未判断更新' };
  }

  return { runCycle, snapshot, resume };
}

module.exports = { createPollSimulator };
