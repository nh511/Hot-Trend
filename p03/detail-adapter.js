'use strict';

function decode(value) {
  return value.replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/gi, ' ').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/\s+/g, ' ').trim();
}

const withoutInertMarkup = (html) => html.replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ');

function extractDetailBody(sourceId, html) {
  const id = sourceId === 'gd.iit.funds' ? 'zoom' : sourceId === 'gd.drc.notices' ? 'content1' : null;
  if (!id) return null;
  const markup = withoutInertMarkup(html);
  let start = null, end = null, depth = 0;
  // Track the matching div rather than treating consecutive nested closing tags as the end of the article.
  for (const match of markup.matchAll(/<\/?div\b(?:"[^"]*"|'[^']*'|[^'">])*>/gi)) {
    const tag = match[0];
    if (tag.startsWith('</')) {
      if (depth && --depth === 0) end = match.index;
    } else if (tag.match(/\sid\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)?.slice(1).includes(id)) {
      if (start !== null) return null;
      start = match.index + tag.length;
      depth = 1;
    } else if (depth) {
      depth += 1;
    }
  }
  if (start === null || end === null) return null;
  return decode(markup.slice(start, end)).normalize('NFC') || null;
}

function extractAttachmentUrls(html, pageUrl) {
  const found = [];
  const pattern = /(?:href|src)\s*=\s*["']([^"']*(?:\/attachment\/|\.(?:xls[x]?|pdf|doc[x]?|zip)(?:[?#]|$))[^"']*)["']/gi;
  for (const match of withoutInertMarkup(html).matchAll(pattern)) {
    try { found.push(new URL(match[1].replace(/&amp;/gi, '&'), pageUrl).toString()); } catch { /* diagnostic is handled by the caller */ }
  }
  return [...new Set(found)];
}

module.exports = { extractDetailBody, extractAttachmentUrls };
