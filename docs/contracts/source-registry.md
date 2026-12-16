# Source registry contract (P03)

[调查清单](../source-inventory.md)提供配置种子，[证据](../evidence/source-inventory.md)是人工快照，不是运行时健康报告。每条记录绑定一个独立判定健康的栏目；主页成功不能替代栏目成功。

## SourceConfig

| 字段 | 类型与约束 |
|---|---|
| `sourceId`, `name`, `publisher`, `level`, `regions` | 稳定唯一小写点分 ID、名称、发布机构、`national/province/city`、行政区标识数组。栏目发布机构不等于文章原发机构。 |
| `entryUrl`, `listUrl`, `allowedOrigins` | 官方绝对 URL；栏目未确认用 `null`；逐 origin 审核 HTTPS 白名单，包含批准的重定向及附件站点。HTTP 样本不授权自动降级。 |
| `informationTypes`, `formats` | 枚举数组：政策、规划、项目、产业扶持、资金申报、公示、采购等；`html/pdf/word/excel/other`，只填已见格式。 |
| `features` | `download`, `publishedAt`, `updatedAt`, `pagination`, `search`, `rss`, `api` 分别取 `observed/absent_in_sample/unknown`。搜索和分页脚本不等于开放 API。 |
| `accessReview`, `lastHumanVerifiedAt`, `evidenceRef`, `notes` | HTTP 观察、robots、访问限制和最终 URL；核验时间 ISO 8601，可仅保留日期精度；证据引用、备注。 |
| `parserDifficulty`, `grade`, `priority`, `requiresHumanReview` | `low/mid/high`、`A/B/C/D`、`P1/P2/P3`、布尔。等级不是 HTTP 状态或政策真实性结论。 |
| `targetIntervalMinutes`, `poll30to60`, `enabledState`, `adapterVersion` | 正整数或 `null`（人工）；`candidate/no/unconfirmed`；`candidate/enabled/paused/manual/retired`；解析器版本可空。调查记录均不默认启用。 |

## 抓取和覆盖状态

| `lastOutcome` | 判定 | 对外报告及状态变化 |
|---|---|---|
| `unconfirmed` | 未验证、200 但列表空壳、覆盖不全、软跳转未确认，或 304 无有效基线 | `覆盖未知`；保留上个可信快照，不推进水位。 |
| `fetch_failed` | DNS、TLS、超时、登录、拒绝/挑战、429、4xx、5xx、非法跳转或策略禁止 | `抓取失败，更新未知`；保存原因，保留历史，不推进水位。 |
| `fetched_baseline` | 首次完整解析及校验通过，没有可比基线 | 建立基线，不批量报告存量。 |
| `fetched_changed` | 完整解析，与同范围有效基线相比有变化 | 区分新增、修订、镜像和名单变化；重排不是新增。 |
| `fetched_unchanged` | 完整覆盖的语义指纹相同，或 304 对应同 URL、表示、解析器版本的完整有效基线 | 仅此状态允许报告“本轮监测范围内无变化”；列表 304 不替代旧详情复查。 |

`SourceHealth` 最小字段：`sourceId`, `lastAttemptAt`, `lastOutcome`, `coverageStatus` (`current/stale/unknown`), `httpStatus`（未收到为 `null`）, `errorKind`, `lastSuccessfulFetchAt`（传输成功不等于可信）, `lastValidatedAt`, `lastChangedAt`, `lastGoodSnapshotId`, `consecutiveUntrustedRuns`, `nextAttemptAt`, `lastItemCount`, `coverageWindow`（页码、时间范围及是否完整）, `adapterVersion`, `accessState`。运行时间采用带时区 ISO 8601，未知为 `null`。失败后覆盖记 `stale`（有可信历史）或 `unknown`（无历史）；展示旧条目时同时标明上次核验时间和本轮未知。漏调度也要告警。

校验目标身份、列表、必需字段及分页边界；监控项数异常、历史锚点、模板漂移、覆盖缺页。空列表必须验明官方空状态并排除异常突降。部分成功可保留诊断或候选条目，不得覆盖可信基线。串行提交同源结果，旧响应不覆盖新快照。

## 调度、重试、降级

P1 首批验收，P2 日级/扩展，P3 人工定位或稳定性复核。A 级也须审核 robots、条款、归属、HTTPS 稳定性和解析覆盖。robots 404 不等于授权；规则不明不自动调度。热点从 60 分钟起步，低频 24 小时，30 分钟需单独核准；实时仅采用经批准的官方推送机制。人工来源 `nextAttemptAt=null`。

P03 两候选来源采用 `accessReview.verificationMode=manual_only`：robots 未确认、未找到适用条款时，只做单独授权的人工核验，不代表站方授权。HTTPS 白名单只校验技术目标，不授予调度权限。保持 `enabledState=candidate`、`targetIntervalMinutes=null`，直至来源规则获明确确认且轮询另行获准；有明确拒绝或限制时遵守限制，不绕行。

P03 待启用轮询策略：每个来源每天最多参加一个轮询周期；两个来源共用一条请求队列，不发并发请求；上一请求结束后至少等待 3000ms 再发下一请求。使用 `Hot-Trend-Personal-Learning/1.0 (+local-only; no-redistribution)` User-Agent，不伪装成浏览器。`p03/poll-policy.js` 只校验配置并按实际请求耗时规划下一请求时间；`p03/poll-simulator.js` 只接受 `mock-*` source ID 和内存响应，验证每日计数、队列、停止规则，不访问 URL。来源未启用、访问复核未明确接受或参数不符时拒绝生成请求选项。实际调度、运行时计数和串行队列尚未实现。本策略不覆盖 robots、条款、限流或其他站方限制。

模拟停止规则：429 停止当前周期和后续来源，记录合法 `Retry-After` 的最早重试时间；401/403/407/412/451、挑战、登录、robots 或策略拒绝立即停止；未知状态、未知访问阻断和跨上海日期边界均为 `更新未知`，不报告 unchanged，不自动重试，不绕过限制。

本地模拟重试：仅 408、500、502、503、504，以及明确标记的 `timeout` / 暂态 DNS，按每次完成后至少 15/30/60 分钟的预算最多重试三次；合法 `Retry-After` 只能把下次时间推迟，不能缩短本地退避。重试状态包含 source、上海日期、次数、最早时间并可序列化恢复；恢复校验失败则拒绝继续。429、硬拒绝、挑战、robots 或策略阻断不自动重试，需显式人工复核后恢复；持久化状态不会自动解除暂停。

本地模拟验收包含恢复审计（未复核、过早、已恢复）、可随快照恢复的重试历史，以及 `p03/poll-simulator-checkpoint.js` 的 HMAC-SHA-256 状态文件完整性校验。文件恢复调用 `restoreCheckpoint`，先用调用方单独提供的至少 32 字节密钥验证，再解析与校验状态；密钥不写入文件。测试只使用临时密钥和临时文件。该校验检测无密钥的内容修改，不防止回滚到旧的有效文件，也不接入真实来源或调度。

P03 的 DONE 验收范围可以是经明确记录的有界个人学习样本：每个来源至少一个公开详情；详情正文必须成功提取并生成 digest；该详情列出的附件必须完整 GET 200、同源、非 HTML 并生成字节 digest；无附件必须有完整清单证明。范围内失败或覆盖不完整不得报告“无更新”。有界样本 DONE 不等于全历史回填，也不自动启用周期轮询。

同 origin 并发 1，合并相同请求，加抖动；验证可用后用 `ETag`/`Last-Modified` 条件请求，不能把响应头当政策日期。超时、暂态 DNS、408、429、5xx 按 15/30/60 分钟加抖动重试，不早于 `Retry-After`，三次仍失败降为日级并人工复核。拒绝、登录、挑战、证书或 robots 限制则暂停，不能绕行；404/410 和模板异常按迁移或适配器待修处理。恢复先验完整覆盖，再更新基线，保留故障历史。

## 快照、版本、去重

`FetchSnapshot` 记录 `snapshotId`, `sourceId`, `requestedUrl`, `finalUrl`, `redirectChain`, `fetchedAt`, `httpStatus`, `contentType`, `etag`, `lastModifiedHeader`, `bodySha256`, `normalizedHash`, `adapterVersion`, `coverageWindow`, `parentSnapshotId`（如 304）及受策略约束的 `artifactRef`。每个条目保留 `observedUrl` 和已验证 `canonicalUrl`。只移除无语义跟踪参数，保留搜索、页码和视图参数；`#` 可作视图线索，不进入 HTTP 请求。仅归档必要的公开正文、附件或摘要，不保存认证头、Cookie、会话 URL 或个人信息。

`gd.iit.funds` 历史详情只在精确同主机、同路径、同 `post_<id>` 的 HTTPS 地址逐条探测为 `200` HTML、最终 URL 一致且 ID 校验通过时，另记 `canonicalCandidate`，用于人工取证。保留 HTTP `observedUrl`；其 `canonicalUrl` 仍为空。该规则不推广到其他栏目、带参数变体或附件，不使用批次计数代替逐条证据，不启用 HTTP 降级。

保留 `publishedAt`, `updatedAt`, `firstSeenAt`, `lastSeenAt` 与日期原文、精度、时区和出处。无明确更新时间则 `null`，不能用行顺序、采集时间或页面生成时间替代。首页加回看（初始两页）比对 ID/链接集合，丢失历史锚点要扩大覆盖并标未知；定期回查旧详情，发现同 URL 修订。

去重顺序：同站正文 ID/已验证 canonical → 发布机关+规范文号（必要时加年度及类型）→ 标题、发布机关、日期、正文/附件摘要共同给出候选；低置信度人工复核。保留各栏目出现位置 `sourceObservations`，优先展示原发。附件字节 SHA-256 仅用于共享存储，相同通用表格不证明是同一政策。正文或附件发生实质变更则生成 `policyVersion` 并保留旧版。草案、正式稿、申报、下达、采购更正和结果是相关但不同的事件。

`static-list-and-detail-digests-v1` 接收调用方逐条提供的已提取政策正文 `bodyText`（不是整页 HTML）、完整附件 URL 清单和本轮附件响应。正文以 NFC 规范化并折叠空白后计算 SHA-256；附件以经白名单校验的同一 URL 上完整 `GET 200` 文件字节计算 SHA-256，按 URL 排序后参与同一条目的版本比较，不用于认定跨条目重复。无附件须由完整清单明确标为 `[]`；`HEAD`、部分响应、缺字节、跳转或未知清单均不能替代。缺任一详情或附件证据则保留上次快照并报告“覆盖未知”。首次完整正文/附件快照是新基线，不与旧列表快照判变；保留旧快照可通过 `parentSnapshotId` / 条目 `previousPolicyVersion` 回看版本。列表 `304` 仅可复用匹配的单页列表，仍须重检本次所有详情和附件。

衔接 [policy-schema.md](policy-schema.md)：稳定实体 `id`，`source` 和 `url` 保留原发证据，`publishedAt` 保真，`scope` 按地区，来源事实与推断分开。P03 验收前保留 P01 demo 标识。测试至少覆盖日期重排/置顶、分页、缺附件、超时/403/412、空壳 200、304 有/无基线、跨栏目重复和同 URL 修订。
