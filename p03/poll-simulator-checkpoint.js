'use strict';

const { createHmac, timingSafeEqual } = require('node:crypto');
const { createPollSimulator } = require('./poll-simulator');

const format = 'hot-trend-mock-poll-v1';

function signature(payload, key) {
  if (!Buffer.isBuffer(key) || key.length < 32) throw new TypeError('A separate checkpoint key of at least 32 bytes is required');
  return createHmac('sha256', key).update(`${format}\0`).update(payload).digest();
}

function encodeCheckpoint(simulator, key) {
  const payload = JSON.stringify(simulator.snapshot());
  return JSON.stringify({ format, payload, tag: signature(payload, key).toString('hex') });
}

// Verify the exact payload before parsing it or restoring executable simulator state.
function restoreCheckpoint(text, key) {
  let envelope;
  try { envelope = JSON.parse(text); } catch { throw new TypeError('Invalid simulator checkpoint'); }
  if (envelope?.format !== format || typeof envelope.payload !== 'string' || typeof envelope.tag !== 'string' || !/^[0-9a-f]{64}$/.test(envelope.tag) || envelope.tag.length !== 64) throw new TypeError('Invalid simulator checkpoint');
  if (!timingSafeEqual(signature(envelope.payload, key), Buffer.from(envelope.tag, 'hex'))) throw new TypeError('Simulator checkpoint integrity check failed');
  return createPollSimulator(JSON.parse(envelope.payload));
}

module.exports = { encodeCheckpoint, restoreCheckpoint };
