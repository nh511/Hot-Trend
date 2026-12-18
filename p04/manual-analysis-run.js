'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { buildP04Analysis } = require('./opportunity-analysis');

const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'docs/evidence/p03-bounded-digests.json'), 'utf8'));
const input = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/analysis-input.json'), 'utf8'));
const result = buildP04Analysis({
  manifest,
  input,
  profile: {
    id: 'p04-bounded-default',
    skills: ['数据整理', 'Excel', '文档表达', '需求访谈'],
    resources: ['电脑', '公开资料', '低成本样例']
  },
  generatedAt: '2026-12-18T00:00:00+08:00'
});
const outputPath = path.join(root, 'docs/evidence/p04-analysis.json');
fs.writeFileSync(outputPath, `${JSON.stringify(result, null, 2)}\n`);
console.log(`Wrote ${path.relative(root, outputPath)} (${result.records.length} records)`);
