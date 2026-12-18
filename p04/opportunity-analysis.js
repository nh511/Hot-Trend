'use strict';

const fs = require('node:fs');

const EXPECTED_SOURCES = ['gd.iit.funds', 'gd.drc.notices'];
const EVIDENCE_STAGES = ['signal', 'implementation', 'demand', 'validated'];
const FIT_LABELS = ['high', 'medium', 'explore'];
const SOURCE_HEALTH_FAILURES = new Set(['fetch_failed', 'unconfirmed', 'stale', 'unknown']);

const STAGE_WEIGHT = { signal: 12, implementation: 28, demand: 40, validated: 52 };
const KEYWORD_RULES = [
  { pattern: /申报|奖补|补助|配置|采购|招标|项目入库/u, stage: 'implementation', sector: '申报与项目服务' },
  { pattern: /规划|纲要|行动方案|指导意见/u, stage: 'signal', sector: '规划与公共投资' },
  { pattern: /能源|天然气|光伏|电站/u, sector: '能源与绿色产业' },
  { pattern: /医疗|装备/u, sector: '高端装备与医疗器械' },
  { pattern: /专精特新|中小企业/u, sector: '中小企业服务' },
  { pattern: /人工智能|机器人|数字化|数据/u, sector: '数字化与智能应用' }
];

function readJson(path) {
  return JSON.parse(fs.readFileSync(path, 'utf8'));
}

function normalizePolicyKey(value) {
  return String(value || '').toLowerCase().replace(/[\s、，。；：:（）()“”"'《》]/gu, '').replace(/(关于|广东省|广东省发展改革委|广东省工业和信息化厅)/gu, '');
}

function confidenceLabel(score) {
  if (score >= 0.75) return 'high';
  if (score >= 0.5) return 'medium';
  return 'low';
}

function fitLabel(score) {
  if (score >= 75) return 'high';
  if (score >= 50) return 'medium';
  return 'explore';
}

function validateManifest(manifest) {
  const errors = [];
  if (!manifest || !Array.isArray(manifest.sources)) return ['manifest.sources must be an array'];
  const sourceIds = manifest.sources.map((source) => source?.sourceId);
  if (sourceIds.length !== EXPECTED_SOURCES.length || EXPECTED_SOURCES.some((id) => !sourceIds.includes(id))) errors.push('P04 requires exactly the P03 3+3 source scope');
  for (const source of manifest.sources) {
    if (!Array.isArray(source.items) || source.items.length !== 3) errors.push(`${source.sourceId}: expected exactly three P03 items`);
    for (const item of source.items || []) {
      if (!item?.id || !item.observedUrl || !item.publishedAt) errors.push(`${source.sourceId}: item metadata is incomplete`);
      if (!Array.isArray(item.attachmentDigests)) errors.push(`${item?.id || source.sourceId}: attachment digest evidence is incomplete`);
    }
  }
  return errors;
}

function indexManifest(manifest) {
  return new Map((manifest.sources || []).flatMap((source) => (source.items || []).map((item) => [item.id, { ...item, sourceId: source.sourceId, listUrl: source.listUrl }])));
}

function indexPrevious(previousManifest) {
  return previousManifest ? indexManifest(previousManifest) : new Map();
}

function inferFromTitle(title, suppliedStage) {
  const text = String(title || '');
  const matches = KEYWORD_RULES.filter((rule) => rule.pattern.test(text));
  const sectors = [...new Set(matches.map((rule) => rule.sector).filter(Boolean))];
  const stage = suppliedStage || matches.find((rule) => rule.stage)?.stage || 'signal';
  return { stage, sectors: sectors.length ? sectors : ['主题待核验'] };
}

function sourceFact(text, evidenceRef, kind = 'metadata') {
  return { text, kind: 'source_fact', basis: kind, evidenceRefs: [evidenceRef] };
}

function createTrial({ title, sourceId, sourceStatus, evidenceStatus, sectors, versionStatus }) {
  const blocked = sourceStatus || evidenceStatus !== 'complete' || versionStatus === 'revised';
  const sector = sectors[0] || '该方向';
  return {
    time: blocked ? '1 天 · 1 小时' : '3 天 · 3 小时',
    cash: blocked ? '¥0' : '¥0–200',
    steps: blocked
      ? ['先重新打开官方详情和附件，核对标题、资格条件、日期与版本。', '只记录缺口，不据此联系客户、报名或投入资金。']
      : [`用官方详情确认“${title}”的适用对象、时间窗口和所需材料。`, `找 1 位${sector}从业者核对一个真实流程或资格问题。`, '用公开资料做一页清单、数据整理或文档样例，不提交真实申请。'],
    stop: sourceStatus
      ? '来源失败或覆盖未知时立即停止；不得把旧证据当成本轮更新，也不得继续请求。'
      : evidenceStatus !== 'complete'
        ? '证据不完整时停止判断；正文或附件补不齐，不把缺失内容当作政策支持或需求。'
        : versionStatus === 'revised'
          ? '版本差异未核对清楚就停止行动，以新一轮官方证据为准。'
          : '找不到符合条件的联系人、真实需求或可复核的官方窗口，就停止投入。'
  };
}

function scoreFit({ stage, sectors, facts, profile, sourceStatus, evidenceStatus, versionStatus }) {
  const skills = new Set((profile?.skills || []).map((item) => normalizePolicyKey(item)));
  const sectorText = sectors.join('');
  const skillMatches = ['数据', '表格', '文档', '脚本', '需求', '自动化', 'excel', 'sql'].filter((term) => sectorText.includes(term) || facts.some((fact) => fact.text.includes(term)) && skills.has(normalizePolicyKey(term)));
  let score = STAGE_WEIGHT[stage] || 0;
  score += Math.min(20, skillMatches.length * 5);
  score += facts.length >= 2 ? 12 : facts.length ? 5 : 0;
  score += evidenceStatus === 'complete' ? 8 : -20;
  score += sourceStatus ? -25 : 0;
  score += versionStatus === 'revised' ? -12 : 0;
  score = Math.max(0, Math.min(100, score));
  return { score, label: fitLabel(score), skillMatches: [...new Set(skillMatches)] };
}

function validateAnalysisRecords(records) {
  const errors = [];
  const seen = new Set();
  for (const record of records || []) {
    if (seen.has(record.id)) errors.push(`duplicate record id: ${record.id}`);
    seen.add(record.id);
    if (!EVIDENCE_STAGES.includes(record.evidenceStage)) errors.push(`${record.id}: invalid evidenceStage`);
    if (!FIT_LABELS.includes(record.fit)) errors.push(`${record.id}: invalid fit`);
    if (!['source_fact', 'system_inference', 'user_action'].every((kind) => record.content?.some((entry) => entry.kind === kind))) errors.push(`${record.id}: content layers are not separated`);
    if (!record.trial?.stop) errors.push(`${record.id}: trial.stop is required`);
    if (record.inference && record.content?.some((entry) => entry.kind === 'source_fact' && entry.text === record.inference)) errors.push(`${record.id}: inference is duplicated as source fact`);
  }
  return errors;
}

function buildP04Analysis({ manifest, input, profile = {}, sourceHealth = {}, previousManifest = null, generatedAt = manifest?.capturedThrough || null }) {
  const manifestErrors = validateManifest(manifest);
  if (manifestErrors.length) throw new Error(`P03 manifest rejected: ${manifestErrors.join('; ')}`);
  const items = indexManifest(manifest);
  const previous = indexPrevious(previousManifest);
  const inputById = new Map((input || []).map((record) => [record.id, record]));
  const records = [];
  for (const [id, item] of items) {
    const supplied = inputById.get(id) || {};
    const facts = Array.isArray(supplied.sourceFacts) ? supplied.sourceFacts.filter((fact) => fact?.text && fact.kind === 'source_fact') : [];
    const title = supplied.title || '标题未随 P03 摘要保留';
    const inferred = inferFromTitle(title, supplied.evidenceStage);
    const digestStatus = item.bodySha256 && Array.isArray(item.attachmentDigests) ? 'complete' : 'incomplete';
    const evidenceStatus = digestStatus === 'complete' && facts.length && title !== '标题未随 P03 摘要保留' ? 'complete' : 'insufficient';
    const health = sourceHealth[item.sourceId];
    const sourceStatus = health && SOURCE_HEALTH_FAILURES.has(health.status || health.lastOutcome || health.coverageStatus) ? (health.status || health.lastOutcome || health.coverageStatus) : null;
    const old = previous.get(id);
    const versionStatus = old && (old.bodySha256 !== item.bodySha256 || JSON.stringify(old.attachmentDigests || []) !== JSON.stringify(item.attachmentDigests || [])) ? 'revised' : 'unchanged_or_new';
    const confidence = confidenceLabel((facts.length ? 0.45 : 0) + (title && title !== '标题未随 P03 摘要保留' ? 0.1 : 0) + (evidenceStatus === 'complete' ? 0.25 : 0) + (sourceStatus ? -0.4 : 0.2) + (versionStatus === 'revised' ? -0.4 : 0));
    const fit = scoreFit({ stage: inferred.stage, sectors: inferred.sectors, facts, profile, sourceStatus, evidenceStatus, versionStatus });
    const statusText = sourceStatus ? `来源状态为 ${sourceStatus}，本轮更新未知。` : evidenceStatus !== 'complete' ? '证据不完整，无法确认正文或附件范围。' : versionStatus === 'revised' ? '检测到正文或附件 digest 变化，需先核对版本。' : '仅确认 P03 3+3 边界内的 digest，不代表来源全量或持续更新。';
    const inference = `系统根据标题关键词将其归入“${inferred.sectors.join('、')}”，并把证据阶段暂定为“${inferred.stage}”；这不是来源原文，也不是收益判断。`;
    const action = sourceStatus || evidenceStatus !== 'complete' || versionStatus === 'revised' ? '先补齐或复核官方证据，再决定是否继续。' : '只做低成本资格与需求核验，不报名、不投入资金，不把政策信号当作收益保证。';
    records.push({
      id,
      title,
      source: item.sourceId,
      publishedAt: item.publishedAt,
      url: item.observedUrl,
      sectors: inferred.sectors,
      regions: ['广东'],
      projects: supplied.projects || [],
      evidenceStage: inferred.stage,
      evidenceLabel: { signal: '政策信号', implementation: '实施信号', demand: '需求信号', validated: '市场验证' }[inferred.stage],
      sourceFacts: [sourceFact(`官方条目发布时间为 ${item.publishedAt}，详情 URL 为 ${item.observedUrl}。`, 'docs/evidence/p03-bounded-digests.json'), sourceFact(`P03 已记录正文 SHA-256 ${item.bodySha256 || '缺失'}，附件 digest 数量为 ${item.attachmentDigests?.length ?? '缺失'}。`, 'docs/evidence/p03-bounded-digests.json'), ...facts],
      inference,
      skills: supplied.skills || ['信息核验', '基础数据整理', '文档记录'],
      resources: supplied.resources || ['官方详情和附件', '公开资料', '1 位相关从业者'],
      trial: createTrial({ title, sourceId: item.sourceId, sourceStatus, evidenceStatus, sectors: inferred.sectors, versionStatus }),
      fit: fit.label,
      fitScore: fit.score,
      fitBasis: { skillMatches: fit.skillMatches, evidenceStage: inferred.stage, profile: profile.id || 'unspecified' },
      priority: fit.label === 'high' ? 'watch' : 'normal',
      confidence,
      status: sourceStatus || evidenceStatus !== 'complete' ? 'needs_review' : 'bounded_verified',
      sourceStatus: sourceStatus || 'bounded_verified',
      evidenceStatus,
      digestStatus,
      versionStatus,
      content: [
        { kind: 'source_fact', text: statusText, evidenceRefs: ['docs/evidence/p03-bounded-digests.json'] },
        { kind: 'system_inference', text: inference },
        { kind: 'user_action', text: action }
      ],
      demo: true
    });
  }
  const duplicateGroups = new Map();
  for (const record of records) {
    const key = normalizePolicyKey(record.title);
    if (!key || key === normalizePolicyKey('标题未随 P03 摘要保留')) continue;
    const first = duplicateGroups.get(key);
    if (first) { record.duplicateOf = first; record.status = 'duplicate_review'; record.confidence = 'low'; record.fit = 'explore'; } else duplicateGroups.set(key, record.id);
  }
  return { scope: manifest.scope, generatedAt, profile: profile.id || 'unspecified', records, warnings: ['P04 使用 P03 3+3 bounded digest；不是来源全量基线。', '政策信号不等于需求、市场验证或收益保证。'] };
}

module.exports = { EXPECTED_SOURCES, buildP04Analysis, validateManifest, validateAnalysisRecords, normalizePolicyKey, scoreFit };
