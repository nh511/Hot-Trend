# 广东官方政策信息源清单（P02）

调查日期：**2026-12-14，Asia/Shanghai (UTC+08:00)**。只收官方入口/官方目录指向；定点抽样不证明长期稳定性、增量完整性或允许自动访问。[核验证据](evidence/source-inventory.md)按 `sourceId` 对照，[接入契约](contracts/source-registry.md)供 P03 使用。

## 来源总表

| 层级 | 来源数 | 覆盖 |
|---|---:|---|
| [国家级](#国家级) | 8 | 中国政府网、国务院政策文件库、国家发展改革委、工信部、国家数据局 |
| [广东省级](#广东省级) | 15 | 省政府、发改委、工信厅、政数局、财政厅、采购网 |
| [地市级](#地市级) | 121 | 21 市门户、84 主管部门入口（每市发改/工信/政数/财政各 1）、16 独立补充栏目 |
| 合计 | 144 | 未定位的栏目显式保留未知 |

以下层级由节标题确定；核验日期统一为 **2026-12-14**，只核入口或失败也记该日。GET 栏按入口/栏目排列；栏目未核不等于不存在。`条目` 表示见到明确发布时间或条目日期；`日期串?` 仅发现日期字符串，语义未验；`?` 表示未知，不等于没有。下载只记实见格式。RSS/API 均未验证。所有记录首次接入都需要人工复核；未进行频率上限压测，未见显式登录或验证码不代表不存在。

A：优先静态样本；B：官方但需专门解析或复核；C：有动态/访问风险，不宜自动抓取；D：只供人工参考。P1 首批、P2 扩展、P3 人工。频率仅为 P03 审核通过后的建议；小时级从 60 分钟起，不默认启用。

## 国家级

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `cn.gov.portal` | 中国政府网政策频道／中国政府网（国务院办公厅主办） | 全国 | [官网](https://www.gov.cn/) | [栏目](https://www.gov.cn/zhengce/index.htm) | 国务院政策、上游政策信息 | 200／200 | HTML；? | 条目／? | ?／? | 频控等未知；HTTPS 200，见证据 | 中 | B／P2 | 每日／否 | 跨版块摘要，单篇可能来自其他发布机关 |
| `cn.gov.latest` | 中国政府网最新政策／中国政府网（国务院办公厅主办） | 全国 | [官网](https://www.gov.cn/) | [栏目](https://www.gov.cn/zhengce/zuixin/) | 最新政策 | 200／200 | HTML；? | ?／? | JS／入口/筛选 | 动态或索引待验；HTTPS 200，见证据 | 高 | C／P3 | 人工／否 | 原 HTML 列表容器为空，存在 JS 分页；未验证公开接口 |
| `cn.gov.library` | 国务院政策文件库／中国政府网（国务院办公厅主办） | 全国 | [官网](https://www.gov.cn/) | [栏目](https://sousuo.www.gov.cn/zcwjk/policyDocumentLibrary?q=&t=zhengcelibrary&orpro=) | 国务院政策检索 | 200／200 | HTML；? | ?／? | ?／入口/筛选 | 动态或索引待验；HTTPS 404（跳转） | 高 | D／P3 | 人工／否 | 首页官方链接，目标返回短 HTML；检索仅供人工补查 |
| `cn.ndrc.notices` | 国家发展改革委通知公告／国家发展和改革委员会 | 全国 | [官网](https://www.ndrc.gov.cn/) | [栏目](https://www.ndrc.gov.cn/xwdt/tzgg/) | 规划、产业措施、投资通知 | 200／200 | HTML、PDF；PDF（链接） | 条目／? | 标记／? | 频控等未知；HTTPS 403 | 中 | B／P2 | 每日／否 | robots 403，人工复核规则后才能排程 |
| `cn.ndrc.plan` | 国家发展改革委规划文本／国家发展和改革委员会 | 全国 | [官网](https://www.ndrc.gov.cn/) | [栏目](https://www.ndrc.gov.cn/xxgk/wjk/index.html?tab=ghwb) | 规划文本、政策查漏 | 200／200 | HTML；? | ?／? | ?／入口/筛选 | 动态或索引待验；HTTPS 403 | 中 | B／P3 | 人工／否 | 文件库 tab 待验证，robots 403 |
| `cn.miit.latest` | 工业和信息化部最新政策／工业和信息化部 | 全国 | [官网](https://www.miit.gov.cn/) | [栏目](https://www.miit.gov.cn/xwfb/zxzc/index.html) | 通信、AI、工业、数字经济 | 200／200 | HTML；? | ?／? | ?／? | 动态或索引待验；HTTPS 404 | 高 | C／P3 | 人工／否 | 短 HTML，无足够正文链接；网页脚本不等于公开 API |
| `cn.miit.files` | 工业和信息化部政策文件／工业和信息化部 | 全国 | [官网](https://www.miit.gov.cn/) | [栏目](https://www.miit.gov.cn/zwgk/zcwj/index.html) | 政策文件、部门规章 | 200／200 | HTML；? | ?／? | ?／? | 动态或索引待验；HTTPS 404 | 高 | C／P3 | 人工／否 | 短 HTML 模板，列表未确认 |
| `cn.nda.policies` | 国家数据局政策发布／国家数据局 | 全国 | [官网](https://www.nda.gov.cn/) | [栏目](https://www.nda.gov.cn/sjj/zwgk/zcfb/list/index_pc_1.html) | 数据要素、AI、数字经济政策 | 200／200 | HTML；? | 条目／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 首页 JS 引导到 PC 首页；栏目含静态链接及 JS 页码 |

## 广东省级

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.gov.files` | 省政府文件库／广东省人民政府门户网站 | 广东省 | [官网](https://www.gd.gov.cn/) | [栏目](https://www.gd.gov.cn/zwgk/wjk/index.html) | 省政府令、文件、十五五纲要 | 200／200 | HTML；? | 条目／? | ?／入口/筛选 | 频控等未知；HTTPS 404 | 中 | B／P1 | 每日／否 | 列表含发布日期，文件库筛选和完整增量待确认 |
| `gd.gov.notices` | 省政府公示公告／广东省人民政府门户网站 | 广东省 | [官网](https://www.gd.gov.cn/) | [栏目](https://www.gd.gov.cn/zwgk/gsgg/index.html) | 省级公示公告 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 门户汇总，需与部门原文对照 |
| `gd.gov.plan` | 省门户规划文件／广东省人民政府门户网站 | 广东省 | [官网](https://www.gd.gov.cn/) | [栏目](https://www.gd.gov.cn/zwgk/wngh/index.html) | 十五五、专项规划、区域政策 | 200／200 | HTML；? | ?／? | ?／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 规划索引和分类不一定是严格时间列表 |
| `gd.gov.projects` | 省门户重大建设项目信息公开／广东省人民政府门户网站 | 广东省 | [官网](https://www.gd.gov.cn/) | [栏目](https://www.gd.gov.cn/zwgk/zdlyxxgkzl/zdjsxmxxgk/index.html) | 重点工程、建设项目、落地 | 200／200 | HTML；? | ?／? | ?／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 聚合专题，分子栏验收 |
| `gd.drc.notices` | 省发展改革委业务通知／广东省发展和改革委员会 | 广东省 | [官网](https://drc.gd.gov.cn/) | [栏目](https://drc.gd.gov.cn/ywtz/index.html) | 规划、重大项目前期、资金申报 | 200／200 | HTML；? | 条目／? | 标记／? | 频控等未知；HTTPS 404 | 低 | A／P1 | 60 分钟／候选 | 能源十五五详情已核，省级发改入口目录锚点 |
| `gd.drc.plan` | 省发展改革委发展规划／广东省发展和改革委员会 | 广东省 | [官网](https://drc.gd.gov.cn/) | [栏目](https://drc.gd.gov.cn/fzgh5637/index.html) | 发展规划、专项规划 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 规划计划父页是 JS 跳转；以直接子栏目为样本 |
| `gd.drc.projects` | 省发展改革委项目公告／广东省发展和改革委员会 | 广东省 | [官网](https://drc.gd.gov.cn/) | [栏目](https://drc.gd.gov.cn/xmgg/index.html) | 项目公告、重点工程 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 公告公示父页是 JS 跳转 |
| `gd.drc.project-display` | 省发展改革委项目公示／广东省发展和改革委员会 | 广东省 | [官网](https://drc.gd.gov.cn/) | [栏目](https://drc.gd.gov.cn/xmgs/index.html) | 项目公示、审批或落地线索 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 公示与公告分开验收，不等价于落地 |
| `gd.iit.funds` | 省工信厅项目资金／广东省工业和信息化厅 | 广东省 | [官网](https://gdii.gd.gov.cn/) | [栏目](https://gdii.gd.gov.cn/xmzj1033/index.html) | 产业专项资金、AI、申报窗口 | 200／200 | HTML、Excel；Excel（HEAD 200） | 条目／? | 标记／? | 频控等未知；HTTPS 404 | 低 | A／P1 | 60 分钟／候选 | Excel 样本已核，第二页 200 但不严格按日期排序 |
| `gd.iit.notices` | 省工信厅通知公告／广东省工业和信息化厅 | 广东省 | [官网](https://gdii.gd.gov.cn/) | [栏目](https://gdii.gd.gov.cn/zwgk/tzgg1011/index.html) | 申报、产业扶持、遴选、采购结果 | 200／200 | HTML；? | 条目／? | 标记／? | 频控等未知；HTTPS 404 | 低 | A／P1 | 60 分钟／候选 | 旧年度报表在新帖之前；不按首条日期截断 |
| `gd.data.notices` | 省政数局通知公告／广东省政务服务和数据管理局 | 广东省 | [官网](https://zfsg.gd.gov.cn/) | [栏目](https://zfsg.gd.gov.cn/zwgk/gggs/index.html) | 公共数据、应用场景、试点 | 200／200 | HTML、PDF；PDF（HEAD 200） | 条目／? | 标记／? | 频控等未知；HTTPS 404 | 低 | A／P1 | 60 分钟／候选 | PDF 样本；HTML 中 RSS 字符串不是已核实订阅 |
| `gd.data.bids` | 省政数局项目招标信息／广东省政务服务和数据管理局 | 广东省 | [官网](https://zfsg.gd.gov.cn/) | [栏目](https://zfsg.gd.gov.cn/zwgk/xmzbxx/index.html) | 数字政务采购、结果 | 200／200 | HTML；? | 日期串?／? | ?／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 外链到采购公告，区分招标、更正和结果 |
| `gd.fin.notices` | 省财政厅通知公告／广东省财政厅 | 广东省 | [官网](https://czt.gd.gov.cn/) | [栏目](https://czt.gd.gov.cn/tzgg/index.html) | 专项资金下达、申报、公示 | 200／200 | HTML；? | 条目／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P1 | 每日／否 | 预算下达不是申报开放；须抽取对象和截止期 |
| `gd.fin.policy` | 省财政厅政策文件／广东省财政厅 | 广东省 | [官网](https://czt.gd.gov.cn/) | [栏目](https://czt.gd.gov.cn/czfg/index.html) | 财政、资金管理办法 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 管理办法、通知及下达事件分开 |
| `gd.procurement` | 广东省政府采购网／广东省财政厅（入口发布方）/各公告原发布单位 | 广东省及21市 | [官网](https://gdgpo.czt.gd.gov.cn/) | [栏目](https://gdgpo.czt.gd.gov.cn/) | 政府采购、意向、更正、中标 | 200／200 | HTML；? | ?／? | ?／? | 动态或索引待验；HTTPS 403 | 高 | C／P3 | 人工／否 | 200 为 JS 应用壳、robots 403；各市采购共用候选入口，地区覆盖需实查 |

## 地市级

所有城市共用 `gd.procurement` 作人工采购查漏，按采购人和项目地区校验，不代表已经分别验证 21 个采购列表。部门主题是关注范围，不表示入口有完整监测栏目。

### 广州

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.gz.portal` | 广州市人民政府门户网站 | 广州 | [官网](https://www.gz.gov.cn/) | [栏目](https://www.gz.gov.cn/xw/tzgg/index.html) | 通知公告 | 200／200 | HTML；? | 条目／? | 标记／? | 频控等未知；HTTPS 404 | 低 | A／P1 | 60 分钟／候选 | 门户汇总，不以公告标题替代原发布机关 |
| `gd.gz.data` | 广州市政务服务和数据管理部门 | 广州 | [官网](http://zsj.gz.gov.cn/) | [栏目](https://zsj.gz.gov.cn/zwgk/tzgg/index.html) | 通知公告；关注 数据要素、数字化、应用场景 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；未知 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.gz.drc` | 广州市发展和改革部门 | 广州 | [官网](http://fgw.gz.gov.cn/) | [栏目](http://fgw.gz.gov.cn/fzgg/fzgh/index.html) | 发展规划；关注 十五五、专项规划、重点工程 | 200／200 | HTML；? | 日期串?／? | ?／? | HTTP 样本，HTTPS 待核；未知 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.gz.fin` | 广州市财政局 | 广州 | [官网](https://czj.gz.gov.cn/) | [栏目](https://czj.gz.gov.cn/hjfw/tzgg/index.html) | 通知公告；关注 专项资金、拨付、采购线索 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；未知 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.gz.iit` | 广州市工业和信息化局 | 广州 | [官网](http://gxj.gz.gov.cn/) | [栏目](https://gxj.gz.gov.cn/yw/tzgg/index.html) | 通知公告；关注 产业扶持、专项资金、申报 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；未知 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.gz.files` | 广州政策文件库／广州市人民政府门户网站 | 广州 | [官网](https://www.gz.gov.cn/) | [栏目](https://www.gz.gov.cn/gzzcwjk/index.html) | 政策检索 | 200／200 | HTML；? | 日期串?／? | ?／入口/筛选 | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 检索条件可见，增量待验 |

### 深圳

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.sz.portal` | 深圳市人民政府门户网站 | 深圳 | [官网](https://www.sz.gov.cn/) | [栏目](https://www.sz.gov.cn/cn/xxgk/zfxxgj/tzgg/index.html) | 通知公告 | 200／200 | HTML、Word；Word（HEAD 200） | 条目／? | 标记／? | 频控等未知；HTTPS 404 | 低 | A／P1 | 60 分钟／候选 | 门户汇总，不以公告标题替代原发布机关 |
| `gd.sz.data` | 深圳市政务服务和数据管理部门 | 深圳 | [官网](http://www.sz.gov.cn/szzsj/gkmlpt/index#19236) | 未定位 | 关注 数据要素、数字化、应用场景 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404；HTTP 未核 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.sz.drc` | 深圳市发展和改革部门 | 深圳 | [官网](http://fgw.sz.gov.cn) | [栏目](https://fgw.sz.gov.cn/fzgggz/zdxm/index.html) | 重大项目；关注 十五五、专项规划、重点工程 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.sz.fin` | 深圳市财政局 | 深圳 | [官网](https://szfb.sz.gov.cn/) | [栏目](https://szfb.sz.gov.cn/zwgk/ghjh/) | 规划计划；关注 专项资金、拨付、采购线索 | 200／无 HTTP | HTML；? | ?／? | ?／? | 异常见证据；未知 | 高 | C／P3 | 人工／否 | 条目字段和长期可用性待验 |
| `gd.sz.iit` | 深圳市工业和信息化局 | 深圳 | [官网](https://gxj.sz.gov.cn/) | [栏目](https://gxj.sz.gov.cn/xxgk/xxgkml/ghjh) | 规划计划；关注 产业扶持、专项资金、申报 | 200／无 HTTP | HTML；? | ?／? | ?／? | 异常见证据；HTTPS TLS NotTimeValid | 高 | C／P3 | 人工／否 | 条目字段和长期可用性待验；省目录 [原链](http://gxj.sz.gov.cn/) |
| `gd.sz.funds` | 深圳工信局财政专项资金／深圳市工业和信息化局 | 深圳 | [官网](https://gxj.sz.gov.cn/) | [栏目](https://gxj.sz.gov.cn/xxgk/xxgkml/zjxx/czzxzj/index.html) | 专项资金、申报、公示 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS TLS NotTimeValid | 中 | B／P2 | 每日／否 | robots 本轮见证书错误，不得关闭 TLS 校验 |
| `gd.sz.plan` | 深圳发改委规划纲要／深圳市发展和改革委员会 | 深圳 | [官网](http://fgw.sz.gov.cn/) | [栏目](https://fgw.sz.gov.cn/zwgk/ghjh/ghgy/index.html) | 十五五与规划纲要 | 200／无 HTTP | HTML；? | ?／? | ?／? | 异常见证据；HTTPS 404 | 高 | C／P3 | 人工／否 | 核对正式与征求意见版本 |
| `gd.sz.projects` | 深圳发改委重大项目／深圳市发展和改革委员会 | 深圳 | [官网](http://fgw.sz.gov.cn/) | [栏目](https://fgw.sz.gov.cn/fzgggz/zdxm/index.html) | 重点项目、建设 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 进展报道不等于采购或落地证据 |

### 珠海

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.zh.portal` | 珠海市人民政府门户网站 | 珠海 | [官网](https://www.zhuhai.gov.cn/) | 未定位 | 门户栏目待定位 | 无 HTTP／未核 | 未知；? | ?／? | ?／? | 异常见证据；HTTPS 请求错误 | 高 | C／P3 | 人工／否 | 栏目未定位；参见部门入口/证据 |
| `gd.zh.data` | 珠海市政务服务和数据管理部门 | 珠海 | [官网](http://www.zhuhai.gov.cn/zwfwglj/gkmlpt/index) | 未定位 | 关注 数据要素、数字化、应用场景 | 无 HTTP／未核 | 未知；? | ?／? | ?／? | 异常见证据；HTTPS 请求错误；HTTP 未核 | 高 | C／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.zh.drc` | 珠海市发展和改革部门 | 珠海 | [官网](https://fgj.zhuhai.gov.cn/) | 未定位 | 关注 十五五、专项规划、重点工程 | 无 HTTP／未核 | 未知；? | ?／? | ?／? | 异常见证据；HTTPS 连接关闭 | 高 | C／P3 | 人工／否 | 仅核入口；主题列表待定位；省目录 [原链](http://fgj.zhuhai.gov.cn) |
| `gd.zh.fin` | 珠海市财政局 | 珠海 | [官网](https://caizheng.zhuhai.gov.cn/) | [栏目](https://caizheng.zhuhai.gov.cn/ljcz/tzgg/index.html) | 通知公告；关注 专项资金、拨付、采购线索 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；未知 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.zh.iit` | 珠海市工业和信息化局 | 珠海 | [官网](http://www.zhuhai.gov.cn/gxj/gkmlpt/index) | 未定位 | 关注 产业扶持、专项资金、申报 | 无 HTTP／未核 | 未知；? | ?／? | ?／? | 异常见证据；HTTPS 请求错误；HTTP 未核 | 高 | C／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.zh.plan` | 珠海发改局发展规划／珠海市发展和改革局 | 珠海 | [官网](https://fgj.zhuhai.gov.cn/) | [栏目](https://fgj.zhuhai.gov.cn/zwgk/fzgh/index.html) | 发展规划、重点产业 | 无 HTTP／无 HTTP | 未知；? | ?／? | ?／? | 异常见证据；HTTPS 连接关闭 | 高 | C／P3 | 人工／否 | 详情及稳定性待复核；robots 连接关闭 |

### 汕头

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.st.portal` | 汕头市人民政府门户网站 | 汕头 | [官网](https://www.shantou.gov.cn/) | [栏目](https://www.shantou.gov.cn/cnst/zwgk/jcxxgk/gggs/index.html) | 公告公示 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 门户汇总，不以公告标题替代原发布机关 |
| `gd.st.data` | 汕头市政务服务和数据管理部门 | 汕头 | [官网](https://www.shantou.gov.cn/zwfw/) | [栏目](https://www.shantou.gov.cn/stszwfwsjglj/tzgg/index.html) | 通知公告；关注 数据要素、数字化、应用场景 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.st.drc` | 汕头市发展和改革部门 | 汕头 | [官网](https://www.shantou.gov.cn/stdp/) | [栏目](https://www.shantou.gov.cn/stsfzhggj/zwgk/tzgg/index.html) | 通知公告；关注 十五五、专项规划、重点工程 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.st.fin` | 汕头市财政局 | 汕头 | [官网](https://www.shantou.gov.cn/czj/) | [栏目](https://www.shantou.gov.cn/czj/zwgk/tzgg/index.html) | 通知公告；关注 专项资金、拨付、采购线索 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.st.iit` | 汕头市工业和信息化局 | 汕头 | [官网](https://www.shantou.gov.cn/jxj/) | [栏目](https://www.shantou.gov.cn/jxj/zwgk/tzgg/index.html) | 通知公告；关注 产业扶持、专项资金、申报 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.st.plan` | 汕头市发展规划／汕头市人民政府门户网站 | 汕头 | [官网](https://www.shantou.gov.cn/) | [栏目](https://www.shantou.gov.cn/cnst/zwgk/jcxxgk/fzgh/index.html) | 十五五纲要、发展规划 | 200／200 | HTML、PDF；PDF（链接） | 条目／? | 标记／? | 频控等未知；HTTPS 404 | 低 | A／P1 | 每日／否 | 正式规划 PDF 链接已见 |
| `gd.st.projects` | 汕头市重大项目／汕头市人民政府门户网站 | 汕头 | [官网](https://www.shantou.gov.cn/) | [栏目](https://www.shantou.gov.cn/cnst/zwgk/jcxxgk/zdxm/index.html) | 重大项目、工程进度 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 详情多数需人工判断证据阶段 |

### 佛山

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.fs.portal` | 佛山市人民政府门户网站 | 佛山 | [官网](https://www.foshan.gov.cn/) | [栏目](https://www.foshan.gov.cn/zcwjk/index.html) | 政策文件库 | 200／200 | HTML；? | ?／? | 标记／入口/筛选 | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 门户汇总，不以公告标题替代原发布机关 |
| `gd.fs.data` | 佛山市政务服务和数据管理部门 | 佛山 | [官网](http://www.foshan.gov.cn/fszsj/gkmlpt/index#3494) | 未定位 | 关注 数据要素、数字化、应用场景 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404；HTTP 未核 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.fs.drc` | 佛山市发展和改革部门 | 佛山 | [官网](http://fsdr.foshan.gov.cn/) | [栏目](http://fsdr.foshan.gov.cn/fsfgj/fhj/zwdt/tzgg/index.html) | 通知公告；关注 十五五、专项规划、重点工程 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；未知 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.fs.fin` | 佛山市财政局 | 佛山 | [官网](https://fscz.foshan.gov.cn/) | [栏目](http://fscz.foshan.gov.cn/zxx/tzgg/index.html) | 通知公告；关注 专项资金、拨付、采购线索 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；未知 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.fs.iit` | 佛山市工业和信息化局 | 佛山 | [官网](http://fsiit.foshan.gov.cn/) | 未定位 | 关注 产业扶持、专项资金、申报 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；未知 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.fs.plan` | 佛山市规划计划／佛山市人民政府门户网站 | 佛山 | [官网](https://www.foshan.gov.cn/) | [栏目](https://www.foshan.gov.cn/zwgk/ghjh/index.html) | 发展规划 | 200／200 | HTML；? | ?／? | ?／? | 动态或索引待验；HTTPS 404 | 中 | B／P2 | 每日／否 | 栏目页短，具体子栏目待复核 |

### 韶关

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.sg.portal` | 韶关市人民政府门户网站 | 韶关 | [官网](https://www.sg.gov.cn/) | [栏目](https://www.sg.gov.cn/xw/tzgg/index.html) | 通知公告 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 门户汇总，不以公告标题替代原发布机关 |
| `gd.sg.data` | 韶关市政务服务和数据管理部门 | 韶关 | [官网](https://www.sg.gov.cn/bmpdlm/sgszwfwsjglj/) | 未定位 | 关注 数据要素、数字化、应用场景 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.sg.drc` | 韶关市发展和改革部门 | 韶关 | [官网](https://www.sg.gov.cn/bmpdlm/fgw/index.html) | 未定位 | 关注 十五五、专项规划、重点工程 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.sg.fin` | 韶关市财政局 | 韶关 | [官网](https://www.sg.gov.cn/bmpdlm/czj/jwyw/) | 未定位 | 关注 专项资金、拨付、采购线索 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.sg.iit` | 韶关市工业和信息化局 | 韶关 | [官网](https://www.sg.gov.cn/bmpdlm/gyhxxhj/) | 未定位 | 关注 产业扶持、专项资金、申报 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位；省目录 [原链](http://gxj.sg.gov.cn/) |

### 河源

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.hy.portal` | 河源市人民政府门户网站 | 河源 | [官网](https://www.heyuan.gov.cn/) | [栏目](http://www.heyuan.gov.cn/ywdt/tzgg/index.html) | 通知公告 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；HTTPS 404；HTTP 未核 | 中 | B／P2 | 每日／否 | 仅证实本记录 URL 的 HTTP 快照，HTTPS 待验 |
| `gd.hy.data` | 河源市政务服务和数据管理部门 | 河源 | [官网](http://www.heyuan.gov.cn/bmjy/hyszwfwsjglj/bmdt/) | 未定位 | 关注 数据要素、数字化、应用场景 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404；HTTP 未核 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.hy.drc` | 河源市发展和改革部门 | 河源 | [官网](http://www.heyuan.gov.cn/hysfgj/gkmlpt/index#4807) | 未定位 | 关注 十五五、专项规划、重点工程 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404；HTTP 未核 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.hy.fin` | 河源市财政局 | 河源 | [官网](http://www.heyuan.gov.cn/bmjy/hysczj/tzgg/) | 未定位 | 关注 专项资金、拨付、采购线索 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404；HTTP 未核 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.hy.iit` | 河源市工业和信息化局 | 河源 | [官网](http://www.heyuan.gov.cn/hysgxj/gkmlpt/index) | 未定位 | 关注 产业扶持、专项资金、申报 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404；HTTP 未核 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |

### 梅州

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.mz.portal` | 梅州市人民政府门户网站 | 梅州 | [官网](https://www.meizhou.gov.cn/) | [栏目](https://www.meizhou.gov.cn/zwgk/gsgg/index.html) | 通知公告 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 门户汇总，不以公告标题替代原发布机关 |
| `gd.mz.data` | 梅州市政务服务和数据管理部门 | 梅州 | [官网](https://www.meizhou.gov.cn/zwgk/zfjg/szwfwsjglj/) | [栏目](https://www.meizhou.gov.cn/zwgk/zfjg/szwfwsjglj/tzgg/index.html) | 通知公告；关注 数据要素、数字化、应用场景 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.mz.drc` | 梅州市发展和改革部门 | 梅州 | [官网](https://www.meizhou.gov.cn/zwgk/zfjg/sfzhggj/index.html) | 未定位 | 关注 十五五、专项规划、重点工程 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.mz.fin` | 梅州市财政局 | 梅州 | [官网](https://www.meizhou.gov.cn/zwgk/zfjg/sczj/) | [栏目](https://www.meizhou.gov.cn/zwgk/zfjg/sczj/tzgg/index.html) | 通知公告；关注 专项资金、拨付、采购线索 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.mz.iit` | 梅州市工业和信息化局 | 梅州 | [官网](https://www.meizhou.gov.cn/zwgk/zfjg/sgyhxxhj/) | [栏目](https://www.meizhou.gov.cn/zwgk/zfjg/sgyhxxhj/tzgg/index.html) | 通知公告；关注 产业扶持、专项资金、申报 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.mz.projects` | 梅州市重大项目／梅州市人民政府门户网站 | 梅州 | [官网](https://www.meizhou.gov.cn/) | [栏目](https://www.meizhou.gov.cn/zwgk/zdlyxxgkzl/zdjsxm/index.html) | 重大项目、工程 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 专题是否有完整项目覆盖待确认 |

### 惠州

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.hz.portal` | 惠州市人民政府门户网站 | 惠州 | [官网](https://www.huizhou.gov.cn/) | [栏目](http://www.huizhou.gov.cn/zwgk/tzgggs/index.html) | 通知公告 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；HTTPS 404；HTTP 未核 | 中 | B／P2 | 每日／否 | 仅证实本记录 URL 的 HTTP 快照，HTTPS 待验 |
| `gd.hz.data` | 惠州市政务服务和数据管理部门 | 惠州 | [官网](http://www.huizhou.gov.cn/bmpd/hzszwfwsjglj/) | 未定位 | 关注 数据要素、数字化、应用场景 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404；HTTP 未核 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.hz.drc` | 惠州市发展和改革部门 | 惠州 | [官网](http://jhj.huizhou.gov.cn/) | [栏目](http://jhj.huizhou.gov.cn/fzgg/fzgh/index.html) | 发展规划；关注 十五五、专项规划、重点工程 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；未知 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.hz.fin` | 惠州市财政局 | 惠州 | [官网](https://www.huizhou.gov.cn/bmpd/hzczj/) | 未定位 | 关注 专项资金、拨付、采购线索 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.hz.iit` | 惠州市工业和信息化局 | 惠州 | [官网](http://gxj.huizhou.gov.cn/) | 未定位 | 关注 产业扶持、专项资金、申报 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；未知 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.hz.projects` | 惠州市重大项目／惠州市人民政府门户网站 | 惠州 | [官网](https://www.huizhou.gov.cn/) | [栏目](http://www.huizhou.gov.cn/zwgk/zdxm/index.html) | 重大项目、落地 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；HTTPS 404；HTTP 未核 | 中 | B／P2 | 每日／否 | 正向核对 HTTPS 后才允许自动调度 |

### 汕尾

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.sw.portal` | 汕尾市人民政府门户网站 | 汕尾 | [官网](https://www.shanwei.gov.cn/) | [栏目](https://www.shanwei.gov.cn/shanwei/zwgk/jcxx/zfgg/index.html) | 公示公告 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 门户汇总，不以公告标题替代原发布机关 |
| `gd.sw.data` | 汕尾市政务服务和数据管理部门 | 汕尾 | [官网](https://www.shanwei.gov.cn/swzw/) | [栏目](https://www.shanwei.gov.cn/swzw/ywyw/tzgg/index.html) | 通知公告；关注 数据要素、数字化、应用场景 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.sw.drc` | 汕尾市发展和改革部门 | 汕尾 | [官网](https://www.shanwei.gov.cn/swdpb/) | [栏目](https://www.shanwei.gov.cn/swdpb/yaowen/tzgg/index.html) | 通知公告；关注 十五五、专项规划、重点工程 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.sw.fin` | 汕尾市财政局 | 汕尾 | [官网](https://www.shanwei.gov.cn/swczj/) | [栏目](http://www.shanwei.gov.cn/swczj/yaowen/tzgg/index.html) | 通知公告；关注 专项资金、拨付、采购线索 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；HTTPS 404；HTTP 未核 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.sw.iit` | 汕尾市工业和信息化局 | 汕尾 | [官网](http://www.shanwei.gov.cn/swjx/) | 未定位 | 关注 产业扶持、专项资金、申报 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404；HTTP 未核 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |

### 东莞

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.dg.portal` | 东莞市人民政府门户网站 | 东莞 | [官网](https://www.dg.gov.cn/) | [栏目](https://www.dg.gov.cn/zwgk/index.html) | 政务公开索引 | 200／200 | HTML；? | 日期串?／? | ?／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 门户汇总，不以公告标题替代原发布机关 |
| `gd.dg.data` | 东莞市政务服务和数据管理部门 | 东莞 | [官网](http://www.dg.gov.cn/dgzsj/gkmlpt/index) | 未定位 | 关注 数据要素、数字化、应用场景 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404；HTTP 未核 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.dg.drc` | 东莞市发展和改革部门 | 东莞 | [官网](http://dgdp.dg.gov.cn) | [栏目](https://dgdp.dg.gov.cn/fzgg/fzgh/jhbg/index.html) | 规划计划；关注 十五五、专项规划、重点工程 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTP 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.dg.fin` | 东莞市财政局 | 东莞 | [官网](https://czj.dg.gov.cn/) | [栏目](http://czj.dg.gov.cn/gfxwj/index.html) | 政策文件；关注 专项资金、拨付、采购线索 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；未知 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.dg.iit` | 东莞市工业和信息化局 | 东莞 | [官网](http://im.dg.gov.cn/) | [栏目](https://im.dg.gov.cn/dtxw/tzgg/index.html) | 通知公告；关注 产业扶持、专项资金、申报 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；未知 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.dg.projects` | 东莞发改局重大项目／东莞市发展和改革局 | 东莞 | [官网](http://dgdp.dg.gov.cn/) | [栏目](http://dgdp.dg.gov.cn/fzgg/zdxm/szdjz/index.html) | 重大项目、工程进展 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；HTTP 404 | 中 | B／P2 | 每日／否 | 正向核对 HTTPS 后才允许自动调度 |

### 中山

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.zs.portal` | 中山市人民政府门户网站 | 中山 | [官网](https://www.zs.gov.cn/) | [栏目](https://www.zs.gov.cn/zwgk/gzdt/tzgg/index.html) | 通知公告 | 200／200 | HTML；? | ?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 门户汇总，不以公告标题替代原发布机关 |
| `gd.zs.data` | 中山市政务服务和数据管理部门 | 中山 | [官网](http://psc.zs.gov.cn/) | [栏目](http://psc.zs.gov.cn/zwgk/gzjh/index.html) | 规划计划；关注 数据要素、数字化、应用场景 | 200／200 | HTML；? | 日期串?／? | ?／? | HTTP 样本，HTTPS 待核；未知 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.zs.drc` | 中山市发展和改革部门 | 中山 | [官网](http://www.zs.gov.cn/fgj) | 未定位 | 关注 十五五、专项规划、重点工程 | 无 HTTP／未核 | 未知；? | ?／? | ?／? | 异常见证据；HTTPS 404；HTTP 未核 | 高 | C／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.zs.fin` | 中山市财政局 | 中山 | [官网](https://czj.zs.gov.cn/) | 未定位 | 关注 专项资金、拨付、采购线索 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；未知 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.zs.iit` | 中山市工业和信息化局 | 中山 | [官网](http://www.zs.gov.cn/gxj/index.html) | [栏目](http://www.zs.gov.cn/gxj/ghjh/index.html) | 规划计划；关注 产业扶持、专项资金、申报 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；HTTPS 404；HTTP 未核 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |

### 江门

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.jm.portal` | 江门市人民政府门户网站 | 江门 | [官网](https://www.jiangmen.gov.cn/) | [栏目](http://www.jiangmen.gov.cn/home/tzgg/index.html) | 通知公告 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；HTTPS 403；HTTP 未核 | 中 | B／P2 | 每日／否 | 仅证实本记录 URL 的 HTTP 快照，HTTPS 待验 |
| `gd.jm.data` | 江门市政务服务和数据管理部门 | 江门 | [官网](https://www.jiangmen.gov.cn/bmpd/jmszwfwsjglj/) | [栏目](http://www.jiangmen.gov.cn/bmpd/jmszwfwsjglj/zwgk/tzgg/index.html) | 通知公告；关注 数据要素、数字化、应用场景 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；HTTPS 403；HTTP 未核 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.jm.drc` | 江门市发展和改革部门 | 江门 | [官网](http://www.jiangmen.gov.cn/bmpd/jmsfzhggj/) | [栏目](http://www.jiangmen.gov.cn/newzwgk/ghjh/index.html) | 规划计划；关注 十五五、专项规划、重点工程 | 200／200 | HTML；? | 日期串?／? | ?／? | HTTP 样本，HTTPS 待核；HTTPS 403；HTTP 未核 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.jm.fin` | 江门市财政局 | 江门 | [官网](https://www.jiangmen.gov.cn/bmpd/jmsczj/) | [栏目](https://www.jiangmen.gov.cn/bmpd/jmsczj/zwgk/tzgg) | 通知公告；关注 专项资金、拨付、采购线索 | 200／无 HTTP | HTML；? | ?／? | ?／? | 异常见证据；HTTPS 403 | 高 | C／P3 | 人工／否 | 条目字段和长期可用性待验 |
| `gd.jm.iit` | 江门市工业和信息化局 | 江门 | [官网](http://www.jiangmen.gov.cn/bmpd/jmsgyhxxhj/) | [栏目](http://www.jiangmen.gov.cn/bmpd/jmsgyhxxhj/gxxx/tzgg/index.html) | 通知公告；关注 产业扶持、专项资金、申报 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；HTTPS 403；HTTP 未核 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.jm.plan` | 江门市规划计划／江门市人民政府门户网站 | 江门 | [官网](https://www.jiangmen.gov.cn/) | [栏目](http://www.jiangmen.gov.cn/newzwgk/ghjh/index.html) | 规划计划、专项规划 | 200／200 | HTML；? | 日期串?／? | ?／? | HTTP 样本，HTTPS 待核；HTTPS 403；HTTP 未核 | 中 | B／P2 | 每日／否 | 聚合栏目；正向核对 HTTPS 后才允许调度 |

### 阳江

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.yj.portal` | 阳江市人民政府门户网站 | 阳江 | [官网](https://www.yangjiang.gov.cn/) | [栏目](https://www.yangjiang.gov.cn/yj/ywdt/gggs/index.html) | 公告公示 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 门户汇总，不以公告标题替代原发布机关 |
| `gd.yj.data` | 阳江市政务服务和数据管理部门 | 阳江 | [官网](http://www.yangjiang.gov.cn/yjzsj/gkmlpt/index) | 未定位 | 关注 数据要素、数字化、应用场景 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404；HTTP 未核 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.yj.drc` | 阳江市发展和改革部门 | 阳江 | [官网](http://www.yangjiang.gov.cn/yjfgw/gkmlpt/index) | 未定位 | 关注 十五五、专项规划、重点工程 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404；HTTP 未核 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.yj.fin` | 阳江市财政局 | 阳江 | [官网](http://www.yangjiang.gov.cn/yjczj/gkmlpt/mindex#597) | 未定位 | 关注 专项资金、拨付、采购线索 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404；HTTP 未核 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.yj.iit` | 阳江市工业和信息化局 | 阳江 | [官网](http://www.yangjiang.gov.cn/yjgxj/gkmlpt/index) | 未定位 | 关注 产业扶持、专项资金、申报 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404；HTTP 未核 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |

### 湛江

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.zj.portal` | 湛江市人民政府门户网站 | 湛江 | [官网](https://www.zhanjiang.gov.cn/) | [栏目](https://www.zhanjiang.gov.cn/zwgk/gsgg/index.html) | 公示公告 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 门户汇总，不以公告标题替代原发布机关 |
| `gd.zj.data` | 湛江市政务服务和数据管理部门 | 湛江 | [官网](https://www.zhanjiang.gov.cn/zsj/gkmlpt/index) | 未定位 | 关注 数据要素、数字化、应用场景 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 404 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.zj.drc` | 湛江市发展和改革部门 | 湛江 | [官网](https://www.zhanjiang.gov.cn/zjfgj/) | [栏目](https://www.zhanjiang.gov.cn/zjsfw/bmdh/fzggj/zwgk/tzgg/index.html) | 通知公告；关注 十五五、专项规划、重点工程 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.zj.fin` | 湛江市财政局 | 湛江 | [官网](http://zjsczj.zhanjiang.gov.cn/) | 未定位 | 关注 专项资金、拨付、采购线索 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；未知 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.zj.iit` | 湛江市工业和信息化局 | 湛江 | [官网](https://www.zhanjiang.gov.cn/zjgxj/) | [栏目](https://www.zhanjiang.gov.cn/zjsfw/bmdh/gyxxhj/zwgk/tzgg/index.html) | 通知公告；关注 产业扶持、专项资金、申报 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |

### 茂名

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.mm.portal` | 茂名市人民政府门户网站 | 茂名 | [官网](http://www.maoming.gov.cn/) | [栏目](http://www.maoming.gov.cn/zwgk/gsgg/index.html) | 公示公告 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；HTTP 连接关闭 | 高 | C／P3 | 人工／否 | 仅证实本记录 URL 的 HTTP 快照，HTTPS 待验 |
| `gd.mm.data` | 茂名市政务服务和数据管理部门 | 茂名 | [官网](http://www.maoming.gov.cn/xzfw/gkmlpt/index) | 未定位 | 关注 数据要素、数字化、应用场景 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTP 连接关闭 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.mm.drc` | 茂名市发展和改革部门 | 茂名 | [官网](http://www.maoming.gov.cn/fgj/gkmlpt/index#114) | 未定位 | 关注 十五五、专项规划、重点工程 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTP 连接关闭 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.mm.fin` | 茂名市财政局 | 茂名 | [官网](http://czj.maoming.gov.cn/) | [栏目](http://czj.maoming.gov.cn/zwgk/tzgg/index.html) | 通知公告；关注 专项资金、拨付、采购线索 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；未知 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.mm.iit` | 茂名市工业和信息化局 | 茂名 | [官网](http://www.maoming.gov.cn/gxj/gkmlpt/index#1124) | 未定位 | 关注 产业扶持、专项资金、申报 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTP 连接关闭 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位；省目录 [原链](http://jxj.maoming.gov.cn/) |
| `gd.mm.projects` | 茂名市重大项目／茂名市人民政府门户网站 | 茂名 | [官网](http://www.maoming.gov.cn/) | [栏目](http://www.maoming.gov.cn/zwgk/zwzl/zdlyxxgkzl/zdjsxxgk/index.html) | 重大项目、工程 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；HTTP 连接关闭 | 高 | C／P3 | 人工／否 | HTTPS 曾 TLS 失败 |

### 肇庆

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.zq.portal` | 肇庆市人民政府门户网站 | 肇庆 | [官网](https://www.zhaoqing.gov.cn/) | [栏目](https://www.zhaoqing.gov.cn/xwzx/tzgg/index.html) | 通知公告 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 200，禁 /pub/ | 中 | B／P2 | 每日／否 | 门户汇总，不以公告标题替代原发布机关 |
| `gd.zq.data` | 肇庆市政务服务和数据管理部门 | 肇庆 | [官网](http://www.zhaoqing.gov.cn/zqzsj/gkmlpt/index) | 未定位 | 关注 数据要素、数字化、应用场景 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 200，禁 /pub/；HTTP 未核 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.zq.drc` | 肇庆市发展和改革部门 | 肇庆 | [官网](http://www.zhaoqing.gov.cn/zqfzj/gkmlpt/index#4002) | 未定位 | 关注 十五五、专项规划、重点工程 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 200，禁 /pub/；HTTP 未核 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.zq.fin` | 肇庆市财政局 | 肇庆 | [官网](https://www.zhaoqing.gov.cn/zqczj/gkmlpt/index) | 未定位 | 关注 专项资金、拨付、采购线索 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 200，禁 /pub/ | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.zq.iit` | 肇庆市工业和信息化局 | 肇庆 | [官网](http://www.zhaoqing.gov.cn/zqgxj/gkmlpt/index) | 未定位 | 关注 产业扶持、专项资金、申报 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTPS 200，禁 /pub/；HTTP 未核 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.zq.plan` | 肇庆市规划计划／肇庆市人民政府门户网站 | 肇庆 | [官网](https://www.zhaoqing.gov.cn/) | [栏目](https://www.zhaoqing.gov.cn/xxgk/jhgh/index.html) | 十五五纲要、规划计划 | 200／200 | HTML；? | 条目／? | ?／? | 频控等未知；HTTPS 200，禁 /pub/ | 中 | B／P2 | 每日／否 | 导航与内容混排，非严格倒序 |
| `gd.zq.projects` | 肇庆市重大项目／肇庆市人民政府门户网站 | 肇庆 | [官网](https://www.zhaoqing.gov.cn/) | [栏目](https://www.zhaoqing.gov.cn/xxgk/zdxm/index.html) | 重大项目、工程 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 200，禁 /pub/ | 中 | B／P2 | 每日／否 | 栏目包含工作会议和进展报道 |

### 清远

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.qy.portal` | 清远市人民政府门户网站 | 清远 | [官网](https://www.gdqy.gov.cn/) | 未定位 | 门户栏目待定位 | 412／未核 | HTML；? | ?／? | ?／? | 异常见证据；HTTPS 412 | 高 | C／P3 | 人工／否 | 栏目未定位；参见部门入口/证据 |
| `gd.qy.data` | 清远市政务服务和数据管理部门 | 清远 | [官网](http://www.gdqy.gov.cn/channel/qyszwfwsjglj/) | 未定位 | 关注 数据要素、数字化、应用场景 | 412／未核 | HTML；? | ?／? | ?／? | 异常见证据；HTTPS 412；HTTP 未核 | 高 | C／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.qy.drc` | 清远市发展和改革部门 | 清远 | [官网](http://www.gdqy.gov.cn/channel/qysfzhggj/) | 未定位 | 关注 十五五、专项规划、重点工程 | 412／未核 | HTML；? | ?／? | ?／? | 异常见证据；HTTPS 412；HTTP 未核 | 高 | C／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.qy.fin` | 清远市财政局 | 清远 | [官网](https://www.gdqy.gov.cn/channel/qysczj/) | 未定位 | 关注 专项资金、拨付、采购线索 | 405／未核 | HTML；? | ?／? | ?／? | 异常见证据；HTTPS 412 | 高 | C／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.qy.iit` | 清远市工业和信息化局 | 清远 | [官网](http://www.gdqy.gov.cn/channel/qysgyhxxhj/) | 未定位 | 关注 产业扶持、专项资金、申报 | 405／未核 | HTML；? | ?／? | ?／? | 异常见证据；HTTPS 412；HTTP 未核 | 高 | C／P3 | 人工／否 | 仅核入口；主题列表待定位 |

### 潮州

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.cz.portal` | 潮州市人民政府门户网站 | 潮州 | [官网](https://www.chaozhou.gov.cn/) | [栏目](https://www.chaozhou.gov.cn/zwgk/gsgg/index.html) | 公示公告 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 超时 | 中 | B／P2 | 每日／否 | 门户汇总，不以公告标题替代原发布机关 |
| `gd.cz.data` | 潮州市政务服务和数据管理部门 | 潮州 | [官网](http://www.chaozhou.gov.cn/zwgk/szfgz/szwfwsjglj/) | [栏目](https://www.chaozhou.gov.cn/zwgk/szfgz/szwfwsjglj/tzgg/index.html) | 通知公告；关注 数据要素、数字化、应用场景 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 超时 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.cz.drc` | 潮州市发展和改革部门 | 潮州 | [官网](http://www.chaozhou.gov.cn/zwgk/szfgz/sfgj/index.html) | [栏目](https://www.chaozhou.gov.cn/zwgk/szfgz/sfgj/tzgg/index.html) | 通知公告；关注 十五五、专项规划、重点工程 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 超时 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.cz.fin` | 潮州市财政局 | 潮州 | [官网](https://www.chaozhou.gov.cn/zwgk/szfgz/sczj/) | [栏目](https://www.chaozhou.gov.cn/zwgk/szfgz/sczj/tzgg/index.html) | 通知公告；关注 专项资金、拨付、采购线索 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 超时 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.cz.iit` | 潮州市工业和信息化局 | 潮州 | [官网](http://www.chaozhou.gov.cn/zwgk/szfgz/sgyhxxhj/) | [栏目](https://www.chaozhou.gov.cn/zwgk/szfgz/sgyhxxhj/tzgg/index.html) | 通知公告；关注 产业扶持、专项资金、申报 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 超时 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |

### 揭阳

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.jy.portal` | 揭阳市人民政府门户网站 | 揭阳 | [官网](http://www.jieyang.gov.cn/) | [栏目](http://www.jieyang.gov.cn/xwdt/gsgg/index.html) | 公示公告 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；HTTP 404 | 高 | C／P3 | 人工／否 | 仅证实本记录 URL 的 HTTP 快照，HTTPS 待验 |
| `gd.jy.data` | 揭阳市政务服务和数据管理部门 | 揭阳 | [官网](http://www.jieyang.gov.cn/jyzsj/gkmlpt/index/) | 未定位 | 关注 数据要素、数字化、应用场景 | 200／未核 | HTML；? | ?／? | ?／? | 定义栏目待复核；HTTP 404 | 中 | B／P3 | 人工／否 | 仅核入口；主题列表待定位 |
| `gd.jy.drc` | 揭阳市发展和改革部门 | 揭阳 | [官网](http://www.jieyang.gov.cn/jyfg) | [栏目](http://www.jieyang.gov.cn/jyfg/fzgggz/zdxm/index.html) | 重点项目；关注 十五五、专项规划、重点工程 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；HTTP 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.jy.fin` | 揭阳市财政局 | 揭阳 | [官网](http://www.jieyang.gov.cn/jycz) | [栏目](http://www.jieyang.gov.cn/jycz/tzgg/index.html) | 通知公告；关注 专项资金、拨付、采购线索 | 200／200 | HTML；? | 日期串?／? | 标记／? | HTTP 样本，HTTPS 待核；HTTP 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.jy.iit` | 揭阳市工业和信息化局 | 揭阳 | [官网](http://www.jieyang.gov.cn/jyjxj/) | [栏目](http://www.jieyang.gov.cn/jyjxj/tzgg/index.html) | 通知公告；关注 产业扶持、专项资金、申报 | 200／200 | HTML；? | ?／? | ?／? | HTTP 样本，HTTPS 待核；HTTP 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |

### 云浮

| sourceId | 来源名称／发布机构 | 覆盖地区 | 官方入口 | 具体栏目 | 信息类型 | GET 入口／栏目 | 格式；下载 | 发布／更新 | 分页／搜索 | 访问风险；robots | 难度 | 等级／优先级 | 频率／30–60 分钟 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `gd.yf.portal` | 云浮市人民政府门户网站 | 云浮 | [官网](https://www.yunfu.gov.cn/) | [栏目](https://www.yunfu.gov.cn/zwgk/tzgg/index.html) | 通知公告 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 门户汇总，不以公告标题替代原发布机关 |
| `gd.yf.data` | 云浮市政务服务和数据管理部门 | 云浮 | [官网](https://www.yunfu.gov.cn/zsj/) | [栏目](https://www.yunfu.gov.cn/zsj/zwgk/gggs/index.html) | 公告公示；关注 数据要素、数字化、应用场景 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.yf.drc` | 云浮市发展和改革部门 | 云浮 | [官网](http://www.yunfu.gov.cn/fgj/) | [栏目](https://www.yunfu.gov.cn/fgj/ztzl/fzgh/index.html) | 发展规划；关注 十五五、专项规划、重点工程 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.yf.fin` | 云浮市财政局 | 云浮 | [官网](https://www.yunfu.gov.cn/czj/) | [栏目](https://www.yunfu.gov.cn/4765/ggl/index.html) | 公告公示；关注 专项资金、拨付、采购线索 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.yf.iit` | 云浮市工业和信息化局 | 云浮 | [官网](http://www.yunfu.gov.cn/gxj/) | [栏目](https://www.yunfu.gov.cn/gxj/zwgk/gggs/index.html) | 公告公示；关注 产业扶持、专项资金、申报 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 条目字段和长期可用性待验 |
| `gd.yf.plan` | 云浮市规划计划／云浮市人民政府门户网站 | 云浮 | [官网](https://www.yunfu.gov.cn/) | [栏目](https://www.yunfu.gov.cn/zwgk/ghjh/index.html) | 规划计划、数字云浮 | 200／200 | HTML；? | 日期串?／? | 标记／? | 频控等未知；HTTPS 404 | 中 | B／P2 | 每日／否 | 征求意见稿与正式稿必须分开 |

## 首批接入与监测建议

| 节奏 | 建议 |
|---|---|
| 实时 | 未验证可用的官方推送、RSS 或 API；本阶段不建议实时接入。小时级轮询不算实时。 |
| 小时级 | `gd.drc.notices`（专项规划、重点项目和申报）、`gd.iit.funds` / `gd.iit.notices`（AI、专精特新、产业资金）、`gd.data.notices`（公共数据试点），再加广州和深圳门户公告。通过访问策略和稳定性审核后从 60 分钟起；仅对短期高价值窗口、经审核后考虑 30 分钟。 |
| 每日级 | P1 补省政府文件库、财政厅通知、汕头发展规划；P2 分批验收国家上游、省市规划、重点工程、部门公告。低频规划仍可能提供高价值行业和区域信号。 |
| 人工级 | 国务院政策文件库/最新政策动态列表、工信部短模板、广东省政府采购网、清远挑战页、珠海不稳定入口、仅 HTTP 成功或栏目尚未定位的来源。采购优先核对采购意向、公告、更正、结果；政数局项目招标列表是日级候选补充。 |

## 访问和解析风险

- 不凭日期首行判断增量：省工信厅样本有旧条排在新条前；需要比较条目 ID、回看有效分页与详情版本。清单的时间标签不是更新频率统计；页面生成时间不是发布日期。未确认公开更新时间的列保持未知。
- 同发改文件可在省发改委门户和业务通知同时出现；保留出现位置但只算一个规范政策。正式规划、意见稿、申报、资金下达、采购公告、结果及项目开工属于不同事件，不能以关键词相同合并。
- 已见 HTML、PDF、Word、Excel，但附件不保证逐条齐备。先验文件类型、大小、来源；扫描 PDF、异常 Office 文档和申报条件转人工。预算拨付、获奖公示不能当作开放申报；项目新闻不能当作发标或已落地。
- DNS、TLS、超时、连接关闭、412 挑战、200 空壳、栏目缺失和历史锚点丢失均不得报“无更新”。同 origin 限速；不绕过挑战、TLS 校验和登录，不自动回退明文。

## P03 接入顺序

1. 先实现 source health 和覆盖门槛；审查访问规则后，用 `gd.iit.funds`、`gd.drc.notices` 验证静态增量、分页回看、正文/附件及 200 空壳、403/412、超时和 304 基线场景。
2. 接 `gd.iit.notices`、`gd.data.notices`、广州/深圳公告，验收重排、跨栏目原文/转载、同 URL 改版及附件变更。
3. 按日级补省门户、财政、国家上游、汕头规划和已找到的地市栏目；依次核验重点项目、行业扶持、专项资金及数据场景。各市采购共用人工入口，待验明按城市的公开稳定机制再启用。
4. 动态入口、访问异常、仅找到部门入口的记录保持人工，除非定位到可合规接入的稳定栏目。官方备选栏目可补充发现，不能掩盖主来源的故障。
