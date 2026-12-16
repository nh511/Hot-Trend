'use strict';

const MIN_DELAY_MS = 3000;

function validatePollingPolicy(source) {
  const policy = source?.pollingPolicy;
  const errors = [];
  if (!policy || policy.maxCyclesPerDay !== 1) errors.push('max_one_cycle_per_day_required');
  if (!policy || !Number.isInteger(policy.minInterRequestDelayMs) || policy.minInterRequestDelayMs < MIN_DELAY_MS) errors.push('minimum_three_second_spacing_required');
  if (!policy || policy.concurrency !== 1) errors.push('serial_requests_required');
  if (!policy || typeof policy.userAgent !== 'string' || !/^Hot-Trend-Personal-Learning\/\d+\.\d+ \(\+local-only; no-redistribution\)$/.test(policy.userAgent) || /[\r\n]/.test(policy.userAgent)) errors.push('explicit_personal_learning_user_agent_required');
  if (source?.enabledState !== 'enabled') errors.push('source_not_enabled');
  if (source?.accessReview?.verificationMode !== 'accepted') errors.push('manual_access_review_pending');
  return { valid: errors.length === 0, errors };
}

function requestOptions(source) {
  const result = validatePollingPolicy(source);
  if (!result.valid) throw new Error(`Polling is not enabled: ${result.errors.join(',')}`);
  return { headers: { 'user-agent': source.pollingPolicy.userAgent }, redirect: 'manual' };
}

function planSerialRequests(source, requestCount, firstAt = Date.now(), requestDurationsMs = []) {
  const result = validatePollingPolicy(source);
  if (!result.valid) throw new Error(`Polling is not enabled: ${result.errors.join(',')}`);
  if (!Number.isInteger(requestCount) || requestCount < 1) throw new TypeError('requestCount must be a positive integer');
  if (!Array.isArray(requestDurationsMs) || requestDurationsMs.length > requestCount || requestDurationsMs.some((duration) => !Number.isFinite(duration) || duration < 0)) throw new TypeError('requestDurationsMs must contain non-negative durations');
  const starts = [];
  let nextStart = firstAt;
  for (let index = 0; index < requestCount; index += 1) {
    starts.push(nextStart);
    nextStart += (requestDurationsMs[index] || 0) + source.pollingPolicy.minInterRequestDelayMs;
  }
  return starts;
}

module.exports = { MIN_DELAY_MS, validatePollingPolicy, requestOptions, planSerialRequests };
