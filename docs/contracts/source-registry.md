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

同 origin 并发 1，合并相同请求，加抖动；验证可用后用 `ETag`/`Last-Modified` 条件请求，不能把响应头当政策日期。超时、暂态 DNS、408、429、5xx 按 15/30/60 分钟加抖动重试，不早于 `Retry-After`，三次仍失败降为日级并人工复核。拒绝、登录、挑战、证书或 robots 限制则暂停，不能绕行；404/410 和模板异常按迁移或适配器待修处理。恢复先验完整覆盖，再更新基线，保留故障历史。

## 快照、版本、去重

`FetchSnapshot` 记录 `snapshotId`, `sourceId`, `requestedUrl`, `finalUrl`, `redirectChain`, `fetchedAt`, `httpStatus`, `contentType`, `etag`, `lastModifiedHeader`, `bodySha256`, `normalizedHash`, `adapterVersion`, `coverageWindow`, `parentSnapshotId`（如 304）及受策略约束的 `artifactRef`。每个条目保留 `observedUrl` 和已验证 `canonicalUrl`。只移除无语义跟踪参数，保留搜索、页码和视图参数；`#` 可作视图线索，不进入 HTTP 请求。仅归档必要的公开正文、附件或摘要，不保存认证头、Cookie、会话 URL 或个人信息。

保留 `publishedAt`, `updatedAt`, `firstSeenAt`, `lastSeenAt` 与日期原文、精度、时区和出处。无明确更新时间则 `null`，不能用行顺序、采集时间或页面生成时间替代。首页加回看（初始两页）比对 ID/链接集合，丢失历史锚点要扩大覆盖并标未知；定期回查旧详情，发现同 URL 修订。

去重顺序：同站正文 ID/已验证 canonical → 发布机关+规范文号（必要时加年度及类型）→ 标题、发布机关、日期、正文/附件摘要共同给出候选；低置信度人工复核。保留各栏目出现位置 `sourceObservations`，优先展示原发。附件字节 SHA-256 仅用于共享存储，相同通用表格不证明是同一政策。正文或附件发生实质变更则生成 `policyVersion` 并保留旧版。草案、正式稿、申报、下达、采购更正和结果是相关但不同的事件。

衔接 [policy-schema.md](policy-schema.md)：稳定实体 `id`，`source` 和 `url` 保留原发证据，`publishedAt` 保真，`scope` 按地区，来源事实与推断分开。P03 验收前保留 P01 demo 标识。测试至少覆盖日期重排/置顶、分页、缺附件、超时/403/412、空壳 200、304 有/无基线、跨栏目重复和同 URL 修订。
