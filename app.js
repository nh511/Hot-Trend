const policies = [
  {
    id: 'gd-digital-01', title: '广东制造业数字化转型：从试点走向规模化交付', source: '广东省工业和信息化厅 · 示例政策卡', date: '2026.11.26', stage: 'implementation', stageLabel: '实施信号', fit: 'high', fitLabel: '适合切入', priority: 'urgent', sectors: ['制造业数字化', '工业软件'], region: '东莞 · 佛山',
    summary: '实施方案已经明确重点行业与改造方向，下一步值得观察本地服务商、项目申报和中小企业实际需求。',
    facts: '示例内容：政策将制造业数字化改造、工业互联网平台和中小企业上云作为重点支持方向，并鼓励形成可复制的服务方案。',
    inference: '对个人而言，直接做“工业互联网平台”门槛过高；更可行的切入点可能是数据整理、轻量工具、自动化测试或交付协作。',
    skills: ['Python / API 基础', 'SQL 与数据整理', '自动化测试', '需求访谈'], resources: ['1 位制造业从业者', '脱敏样例数据', '可展示的交付样例'], trial: { time: '7 天 · 4 小时', cash: '¥0–100', steps: ['找 2 家本地制造企业了解一个重复、低效的流程。', '用模拟数据做一页流程自动化样例。', '把样例交给从业者看，记录是否愿意试用。'], stop: '没有真实痛点或没有人愿意提供样例，就停止投入。' }, url: '#source-demo'
  },
  {
    id: 'sz-ai-02', title: '深圳人工智能应用场景开放：企业需要什么样的小工具？', source: '深圳市发展和改革委员会 · 示例政策卡', date: '2026.11.25', stage: 'demand', stageLabel: '已有需求', fit: 'high', fitLabel: '适合切入', priority: 'urgent', sectors: ['人工智能', '企业服务'], region: '深圳',
    summary: '场景开放比单纯的产业规划更接近需求，但要先确认具体单位、数据权限与交付边界。',
    facts: '示例内容：文件提出开放一批公共服务和产业应用场景，鼓励人工智能技术在实际业务中试点。',
    inference: '小团队更可能从单点流程、内部知识检索、质检辅助或数据标注工具切入，而不是从底层大模型竞争。',
    skills: ['Python / JavaScript', 'LLM API 调用', '提示词与评测', '隐私与权限意识'], resources: ['可公开使用的业务样例', '1 个垂直场景联系人', 'API 试用额度'], trial: { time: '5 天 · 3 小时', cash: '¥0–300', steps: ['选一个公开资料充分的业务场景。', '做一个能完成单一任务的可点击样例。', '邀请 2 位目标用户完成同一任务并记录结果。'], stop: '准确率没有明显提升，或用户不愿意改变现有流程，就暂缓。' }, url: '#source-demo'
  },
  {
    id: 'gz-data-03', title: '广州数据要素市场化：关注合规服务而不是追逐概念', source: '广州市政务服务和数据管理局 · 示例政策卡', date: '2026.11.24', stage: 'signal', stageLabel: '政策信号', fit: 'explore', fitLabel: '先观察', priority: 'normal', sectors: ['数据要素', '数据安全'], region: '广州',
    summary: '方向持续受到关注，但从政策目标到个人可交付服务之间仍有较长距离。', facts: '示例内容：文件提出探索数据资源开发利用、授权运营和数据安全治理机制。', inference: '个人不宜直接承接复杂的数据交易或合规项目；可以先从数据目录整理、权限流程梳理和文档自动化等外围工作学习。', skills: ['数据库基础', '数据治理概念', '信息安全基础', '文档表达'], resources: ['数据合规从业者交流', '公开数据集', '可复用文档模板'], trial: { time: '14 天 · 6 小时', cash: '¥0–200', steps: ['阅读 2 份公开数据管理制度。', '用公开数据做一份字段目录与权限说明。', '请从业者指出 3 个不合规或不实用的地方。'], stop: '无法找到真实业务场景或反馈无法转化为改进，就保持观察。' }, url: '#source-demo'
  },
  {
    id: 'zh-elder-04', title: '银发经济服务升级：数字工具只是其中一个环节', source: '广东省人民政府 · 示例政策卡', date: '2026.11.22', stage: 'implementation', stageLabel: '实施信号', fit: 'explore', fitLabel: '跨行业观察', priority: 'normal', sectors: ['银发经济', '公共服务'], region: '珠海 · 中山',
    summary: '这是一个非 IT 但可能产生长期需求的方向，进入门槛更多来自服务经验、信任和线下资源。', facts: '示例内容：政策提出完善养老服务体系，推动适老化服务和相关产业发展。', inference: '软件能力可以作为辅助，但不能替代对老人、家属和服务机构的真实理解；先从访谈与服务流程观察开始。', skills: ['用户研究', '无障碍设计', '基础产品原型', '服务流程分析'], resources: ['养老机构联系人', '真实用户访谈', '适老化测试环境'], trial: { time: '10 天 · 5 小时', cash: '¥0', steps: ['访问 1 家机构，观察一个信息登记或沟通流程。', '画出不用开发的流程改进草图。', '让工作人员评估是否能节省时间。'], stop: '不能获得真实场景或改进没有可量化价值，就停止开发。' }, url: '#source-demo'
  },
  {
    id: 'gd-lowair-05', title: '低空经济配套服务：看项目落地，不只看产业规模', source: '广东省发展和改革委员会 · 示例政策卡', date: '2026.11.20', stage: 'signal', stageLabel: '政策信号', fit: 'explore', fitLabel: '先观察', priority: 'normal', sectors: ['低空经济', '智能交通'], region: '惠州 · 珠海',
    summary: '热门方向的机会密度高，但设备、资质和线下项目经验可能构成硬门槛。', facts: '示例内容：规划将低空基础设施、应用场景和相关产业链列为重点关注方向。', inference: '个人更适合先研究调度系统、数据展示和安全测试等软件配套，不宜一开始购买设备或做重资产投入。', skills: ['Web 数据可视化', '地图 API', '基础网络安全', '项目协作'], resources: ['行业合作方', '公开飞行数据', '合规边界确认'], trial: { time: '7 天 · 3 小时', cash: '¥0–100', steps: ['查找 3 个真实落地项目和公开采购信息。', '用公开数据做一个路线/状态展示样例。', '向行业从业者确认是否有类似内部需求。'], stop: '只有宏观宣传，没有具体项目或采购线索，就不进入投入阶段。' }, url: '#source-demo'
  },
  {
    id: 'fs-energy-06', title: '佛山新能源产业链：制造机会与服务机会要分开看', source: '佛山市人民政府 · 示例政策卡', date: '2026.11.18', stage: 'demand', stageLabel: '已有需求', fit: 'high', fitLabel: '适合切入', priority: 'normal', sectors: ['新能源', '工业服务'], region: '佛山',
    summary: '产业链体量大不等于个人能直接参与，软件测试、设备数据和文档交付可能更靠近服务入口。', facts: '示例内容：示例项目清单包含新能源产业链扩产、设备升级和绿色工厂建设方向。', inference: '可先验证供应链企业是否需要简单的数据报表、设备巡检记录或交付文档自动化。', skills: ['Excel / SQL', '脚本自动化', '测试用例设计', '现场沟通'], resources: ['企业内部流程样例', '一台可用电脑', '懂业务的合作联系人'], trial: { time: '7 天 · 4 小时', cash: '¥0–200', steps: ['向 2 个产业链从业者询问交付中最常见的重复工作。', '用现成工具做一个自动化前后对比。', '记录节省时间和愿意付费的服务边界。'], stop: '无法获取真实流程数据，或节省时间不值得迁移，就不继续。' }, url: '#source-demo'
  }
];

const feedList = document.querySelector('#feedList');
const drawer = document.querySelector('#detailDrawer');
const settingsDrawer = document.querySelector('#settingsDrawer');
const backdrop = document.querySelector('#modalBackdrop');

function cardTemplate(policy) {
  return `<article class="feed-card" data-stage="${policy.stage}" data-fit="${policy.fit}">
    <div class="card-top"><span class="stage-pill ${policy.stage}">${policy.stageLabel}</span><span class="card-date">${policy.date}</span></div>
    <h3>${policy.title}</h3><p class="card-summary">${policy.summary}</p>
    <div class="card-footer"><div class="tag-list">${policy.sectors.map((tag) => `<span class="tag">${tag}</span>`).join('')}<span class="tag">${policy.region}</span></div><button class="open-card" data-id="${policy.id}" type="button">查看详情 →</button></div>
  </article>`;
}

function renderFeed(filter = 'all') {
  const visible = policies.filter((item) => filter === 'all' || (filter === 'high-fit' ? item.fit === 'high' : item.stage === filter));
  feedList.innerHTML = visible.map(cardTemplate).join('');
  document.querySelectorAll('.open-card').forEach((button) => button.addEventListener('click', () => openDetails(button.dataset.id)));
}

function openDetails(id) {
  const p = policies.find((item) => item.id === id); if (!p) return;
  document.querySelector('#drawerContent').innerHTML = `<span class="stage-pill ${p.stage}">${p.stageLabel}</span><h2 class="drawer-title" id="drawerTitle">${p.title}</h2><div class="drawer-meta"><span>${p.source}</span><span>·</span><span>${p.date}</span></div>
    <section class="detail-block"><h4>01 / 原文事实</h4><div class="fact-box"><p>${p.facts}</p></div></section>
    <section class="detail-block"><h4>02 / 当前判断</h4><div class="inference-box"><p>${p.inference}</p></div></section>
    <section class="detail-block"><h4>03 / 需要补齐</h4><ul>${p.skills.map((item) => `<li>${item}</li>`).join('')}</ul><p style="margin-top:8px"><strong>资源：</strong>${p.resources.join('、')}</p></section>
    <section class="detail-block trial-box"><h4>04 / 最小成本试错</h4><div class="trial-data"><div><small>时间</small><strong>${p.trial.time}</strong></div><div><small>现金</small><strong>${p.trial.cash}</strong></div></div><ul>${p.trial.steps.map((item) => `<li>${item}</li>`).join('')}</ul><p style="margin-top:12px"><strong>停止条件：</strong>${p.trial.stop}</p></section>
    <section class="detail-block"><h4>来源与边界</h4><p>当前为演示数据，尚未接入官方实时源。接入后将展示原文段落、发布时间、文件版本与抓取状态。</p><a class="source-link" href="${p.url}">打开官方来源 →</a></section>`;
  drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); backdrop.hidden = false;
}

function closePanels() { drawer.classList.remove('open'); settingsDrawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); settingsDrawer.setAttribute('aria-hidden', 'true'); backdrop.hidden = true; }

document.querySelectorAll('.filter-button').forEach((button) => button.addEventListener('click', () => { document.querySelectorAll('.filter-button').forEach((item) => item.classList.remove('active')); button.classList.add('active'); renderFeed(button.dataset.filter); }));
document.querySelector('#closeDrawer').addEventListener('click', closePanels); document.querySelector('#closeSettings').addEventListener('click', closePanels); backdrop.addEventListener('click', closePanels);
document.querySelector('#settingsButton').addEventListener('click', () => { settingsDrawer.classList.add('open'); settingsDrawer.setAttribute('aria-hidden', 'false'); backdrop.hidden = false; });
document.querySelector('#refreshButton').addEventListener('click', (event) => { event.currentTarget.classList.add('is-refreshing'); window.setTimeout(() => event.currentTarget.classList.remove('is-refreshing'), 500); });
document.querySelector('#loadMoreButton').addEventListener('click', (event) => { event.currentTarget.textContent = '更多来源将在实时接入后出现'; });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closePanels(); });
renderFeed();
