'use strict';

const { createHash } = require('node:crypto');
const { validateObservedUrl } = require('./source-registry');

const sha256 = (value) => createHash('sha256').update(value).digest('hex');

// The caller supplies the selected policy body, not page chrome, and a complete link inventory.
// No I/O or storage of raw bodies/attachments happens here.
function digestDetail(source, expectedUrl, detail) {
  const incomplete = (errorKind) => ({ errorKind });
  if (!validateObservedUrl(source, expectedUrl).approved || detail?.status !== 200 || detail.url !== expectedUrl || detail.finalUrl !== expectedUrl || !/^text\/html(?:\s*;|$)/i.test(detail.contentType ?? '')) {
    return incomplete('detail_response_unverified');
  }
  const bodyText = typeof detail.bodyText === 'string' ? detail.bodyText.normalize('NFC').replace(/\s+/gu, ' ').trim() : '';
  if (!bodyText) return incomplete('detail_body_missing');
  if (detail.attachmentListComplete !== true || !Array.isArray(detail.attachmentUrls) || !Array.isArray(detail.attachments)) {
    return incomplete('attachment_inventory_unverified');
  }

  const expected = new Set(detail.attachmentUrls);
  const responses = new Map(detail.attachments.map((attachment) => [attachment?.url, attachment]));
  if (responses.size !== detail.attachments.length || responses.size !== expected.size) return incomplete('attachment_coverage_incomplete');

  const attachmentDigests = [];
  for (const url of [...expected].sort()) {
    if (!validateObservedUrl(source, url).approved) return incomplete('attachment_url_unapproved');
    const attachment = responses.get(url);
    if (attachment?.method !== 'GET' || attachment.status !== 200 || attachment.finalUrl !== url || !attachment.contentType || /html/i.test(attachment.contentType) || !(attachment.bytes instanceof Uint8Array) || !attachment.bytes.byteLength) {
      return incomplete('attachment_bytes_unverified');
    }
    attachmentDigests.push({ url, sha256: sha256(attachment.bytes) });
  }
  return { bodyDigest: sha256(bodyText), attachmentDigests };
}

module.exports = { digestDetail };
