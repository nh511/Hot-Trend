# P02 来源核验证据

- 时间：2026-12-14 17:18–17:38（UTC+08:00）；环境 PowerShell 7.7.0、curl 8.21.0、Node v24.20.0、Git 2.56.0.windows.4；在仓库根目录执行。定点请求，不登录、不绕过限制、不测试站点频率上限。
- 起始 `git status --short --branch` → `## main...origin/main`（干净）；`git log --oneline --decorate -5` → `64f223d (HEAD -> main, origin/main) P01: add mobile policy radar prototype`（仅 1 条）；`git remote -v` → fetch/push 均为 `https://github.com/nh511/Hot-Trend.git`。首次 `git ls-remote --heads origin main` exit 1（GitHub 443 连接超时约 21 秒）；重试 exit 0，远端 `64f223dfe2bdeb30539c8ea2e85dcd2b9cb9438b`；提交前 `git fetch origin main` 成功。
- 固定入口/栏目与部门代表栏目批次共 134 个不同 URL（126×200、1×412、7 次无 HTTP）；另一次 84 个部门入口批次（76×200、2×412、2×405、4 次无 HTTP）。批次有重叠，不得相加当作唯一 URL 数；表记录批次快照，另见反例。`—` 表示未定位独立栏目。未另标最终 URL 表示和请求相同（忽略尾部 `/` 差异）。
- 归属链：21 市发改来自[省发展改革委的地市链接](https://drc.gd.gov.cn/ywtz/index.html)，工信来自[省工信厅地市链接](https://gdii.gd.gov.cn/)，政数来自[省政数局省内数据管理机构链接](https://zfsg.gd.gov.cn/)，财政来自[省财政厅地市链接](https://czt.gd.gov.cn/)。官方目录原链接和替代入口的区别保留在清单备注；栏目未找到时不猜路径。采购网同时见于汕头、东莞、惠州、潮州官方导航，未验全部城市筛选页。

## 复验命令

用下表或异常节的 URL 替换 `$url`；初测 HEAD 超时 20 秒，GET 批次 5–8 秒，个别样本更长。PowerShell 记录响应与异常，未关闭证书校验。

```powershell
$url = 'https://gdii.gd.gov.cn/xmzj1033/index.html'
try {
  $r = Invoke-WebRequest -Uri $url -Method Get -TimeoutSec 8 -MaximumRedirection 5 -SkipHttpErrorCheck
  [pscustomobject]@{ Status=[int]$r.StatusCode; Type=$r.Headers['Content-Type']; Final=$r.BaseResponse.RequestMessage.RequestUri; Bytes=$r.RawContentLength }
  $r.Links | Where-Object href -Match 'post_|index_2\.html|\.(pdf|docx?|xlsx?)([?#]|$)' | Select-Object -ExpandProperty href
  [regex]::Matches([string]$r.Content,'(?i)<meta[^>]*(PubDate|dateModified)[^>]*>') | ForEach-Object Value
} catch { $_.Exception.Message; $_.Exception.InnerException.Message }
# 附件改用 -Method Head；robots 改为同源 /robots.txt，HTTP 与 HTTPS 分开。
```

## 入口与栏目探测

| sourceId | 请求入口与 GET 结果 | 请求栏目与 GET 结果 |
|---|---|---|
| `cn.gov.portal` | [入口](https://www.gov.cn/)：200 text/html；中国政府网_中央人民政府门户网站 | [栏目](https://www.gov.cn/zhengce/index.htm)：200 text/html；政策_中国政府网 |
| `cn.gov.latest` | [入口](https://www.gov.cn/)：200 text/html；中国政府网_中央人民政府门户网站 | [栏目](https://www.gov.cn/zhengce/zuixin/)：200 text/html；最新政策_政策_中国政府网 |
| `cn.gov.library` | [入口](https://www.gov.cn/)：200 text/html；中国政府网_中央人民政府门户网站 | [栏目](https://sousuo.www.gov.cn/zcwjk/policyDocumentLibrary?q=&t=zhengcelibrary&orpro=)：200 text/html；国务院政策文件库 |
| `cn.ndrc.notices` | [入口](https://www.ndrc.gov.cn/)：200 text/html；中华人民共和国国家发展和改革委员会 | [栏目](https://www.ndrc.gov.cn/xwdt/tzgg/)：200 text/html；通知公告-国家发展和改革委员会 |
| `cn.ndrc.plan` | [入口](https://www.ndrc.gov.cn/)：200 text/html；中华人民共和国国家发展和改革委员会 | [栏目](https://www.ndrc.gov.cn/xxgk/wjk/index.html?tab=ghwb)：200 text/html；文件库-国家发展和改革委员会 |
| `cn.miit.latest` | [入口](https://www.miit.gov.cn/)：200 text/html; charset=utf-8；中华人民共和国工业和信息化部 | [栏目](https://www.miit.gov.cn/xwfb/zxzc/index.html)：200 text/html; charset=utf-8；最新政策 |
| `cn.miit.files` | [入口](https://www.miit.gov.cn/)：200 text/html; charset=utf-8；中华人民共和国工业和信息化部 | [栏目](https://www.miit.gov.cn/zwgk/zcwj/index.html)：200 text/html; charset=utf-8；政策文件 |
| `cn.nda.policies` | [入口](https://www.nda.gov.cn/)：200 text/html; charset=utf-8；国家数据局 | [栏目](https://www.nda.gov.cn/sjj/zwgk/zcfb/list/index_pc_1.html)：200 text/html; charset=utf-8；政策发布-国家数据局 |
| `gd.gov.files` | [入口](https://www.gd.gov.cn/)：200 text/html; charset=utf-8；广东省人民政府门户网站 | [栏目](https://www.gd.gov.cn/zwgk/wjk/index.html)：200 text/html; charset=utf-8；文件库  广东省人民政府门户网站 |
| `gd.gov.notices` | [入口](https://www.gd.gov.cn/)：200 text/html; charset=utf-8；广东省人民政府门户网站 | [栏目](https://www.gd.gov.cn/zwgk/gsgg/index.html)：200 text/html; charset=utf-8；公示公告  广东省人民政府门户网站 |
| `gd.gov.plan` | [入口](https://www.gd.gov.cn/)：200 text/html; charset=utf-8；广东省人民政府门户网站 | [栏目](https://www.gd.gov.cn/zwgk/wngh/index.html)：200 text/html; charset=utf-8；规划文件  广东省人民政府门户网站 |
| `gd.gov.projects` | [入口](https://www.gd.gov.cn/)：200 text/html; charset=utf-8；广东省人民政府门户网站 | [栏目](https://www.gd.gov.cn/zwgk/zdlyxxgkzl/zdjsxmxxgk/index.html)：200 text/html; charset=utf-8；重大建设项目信息公开  广东省人民政府门户网站 |
| `gd.drc.notices` | [入口](https://drc.gd.gov.cn/)：200 text/html; charset=utf-8；广东省发展和改革委员会 | [栏目](https://drc.gd.gov.cn/ywtz/index.html)：200 text/html; charset=utf-8；广东省发展和改革委员会 - 业务通知 |
| `gd.drc.plan` | [入口](https://drc.gd.gov.cn/)：200 text/html; charset=utf-8；广东省发展和改革委员会 | [栏目](https://drc.gd.gov.cn/fzgh5637/index.html)：200 text/html; charset=utf-8；广东省发展和改革委员会 - 发展规划 |
| `gd.drc.projects` | [入口](https://drc.gd.gov.cn/)：200 text/html; charset=utf-8；广东省发展和改革委员会 | [栏目](https://drc.gd.gov.cn/xmgg/index.html)：200 text/html; charset=utf-8；广东省发展和改革委员会 - 项目公告 |
| `gd.drc.project-display` | [入口](https://drc.gd.gov.cn/)：200 text/html; charset=utf-8；广东省发展和改革委员会 | [栏目](https://drc.gd.gov.cn/xmgs/index.html)：200 text/html; charset=utf-8；广东省发展和改革委员会 - 项目公示 |
| `gd.iit.funds` | [入口](https://gdii.gd.gov.cn/)：200 text/html; charset=utf-8；广东省工业和信息化厅 | [栏目](https://gdii.gd.gov.cn/xmzj1033/index.html)：200 text/html; charset=utf-8；项目资金 ／ 广东省工业和信息化厅 |
| `gd.iit.notices` | [入口](https://gdii.gd.gov.cn/)：200 text/html; charset=utf-8；广东省工业和信息化厅 | [栏目](https://gdii.gd.gov.cn/zwgk/tzgg1011/index.html)：200 text/html; charset=utf-8；通知公告 ／ 广东省工业和信息化厅 |
| `gd.data.notices` | [入口](https://zfsg.gd.gov.cn/)：200 text/html; charset=utf-8；广东省政务服务和数据管理局 | [栏目](https://zfsg.gd.gov.cn/zwgk/gggs/index.html)：200 text/html; charset=utf-8；通知公告_广东省政务服务和数据管理局 |
| `gd.data.bids` | [入口](https://zfsg.gd.gov.cn/)：200 text/html; charset=utf-8；广东省政务服务和数据管理局 | [栏目](https://zfsg.gd.gov.cn/zwgk/xmzbxx/index.html)：200 text/html; charset=utf-8；项目招标信息_广东省政务服务和数据管理局 |
| `gd.fin.notices` | [入口](https://czt.gd.gov.cn/)：200 text/html; charset=utf-8；广东省财政厅 | [栏目](https://czt.gd.gov.cn/tzgg/index.html)：200 text/html; charset=utf-8；通知公告 - 广东省财政厅 |
| `gd.fin.policy` | [入口](https://czt.gd.gov.cn/)：200 text/html; charset=utf-8；广东省财政厅 | [栏目](https://czt.gd.gov.cn/czfg/index.html)：200 text/html; charset=utf-8；政策文件 - 广东省财政厅 |
| `gd.procurement` | [入口](https://gdgpo.czt.gd.gov.cn/)：200 text/html | [栏目](https://gdgpo.czt.gd.gov.cn/)：200 text/html |
| `gd.gz.portal` | [入口](https://www.gz.gov.cn/)：200 text/html; charset=utf-8；广州市人民政府门户网站 | [栏目](https://www.gz.gov.cn/xw/tzgg/index.html)：200 text/html; charset=utf-8；通知公告 - 广州市人民政府门户网站 |
| `gd.gz.data` | [入口](http://zsj.gz.gov.cn/)：200 text/html; charset=utf-8；广州市政务服务和数据管理局网站 | [栏目](https://zsj.gz.gov.cn/zwgk/tzgg/index.html)：200 text/html; charset=utf-8；通知公告 - 广州市政务服务和数据管理局网站 |
| `gd.gz.drc` | [入口](http://fgw.gz.gov.cn/)：200 text/html; charset=utf-8；广州市发展和改革委员会网站 | [栏目](http://fgw.gz.gov.cn/fzgg/fzgh/index.html)：200 text/html; charset=utf-8；发展规划 ／ 广州市发展和改革委员会网站 |
| `gd.gz.fin` | [入口](https://czj.gz.gov.cn/)：200 text/html; charset=utf-8；广州市财政局网站 | [栏目](https://czj.gz.gov.cn/hjfw/tzgg/index.html)：200 text/html; charset=utf-8；通知公告  广州市财政局网站 |
| `gd.gz.iit` | [入口](http://gxj.gz.gov.cn/)：200 text/html; charset=utf-8；广州市工业和信息化局；最终 [URL](https://gxj.gz.gov.cn/) | [栏目](https://gxj.gz.gov.cn/yw/tzgg/index.html)：200 text/html; charset=utf-8；通知公告-广州市工业和信息化局 |
| `gd.gz.files` | [入口](https://www.gz.gov.cn/)：200 text/html; charset=utf-8；广州市人民政府门户网站 | [栏目](https://www.gz.gov.cn/gzzcwjk/index.html)：200 text/html; charset=utf-8；广州市政策文件库 |
| `gd.sz.portal` | [入口](https://www.sz.gov.cn/)：200 text/html; charset=utf-8；深圳政府在线_深圳市人民政府门户网站 | [栏目](https://www.sz.gov.cn/cn/xxgk/zfxxgj/tzgg/index.html)：200 text/html; charset=utf-8；通知公告-深圳政府在线_深圳市人民政府门户网站 |
| `gd.sz.data` | [入口](http://www.sz.gov.cn/szzsj/gkmlpt/index#19236)：200 text/html; charset=UTF-8；深圳市政务服务和数据管理局政府信息公开平台 | — |
| `gd.sz.drc` | [入口](http://fgw.sz.gov.cn)：200 text/html; charset=utf-8；深圳市发展和改革委员会网站 | [栏目](https://fgw.sz.gov.cn/fzgggz/zdxm/index.html)：200 text/html; charset=utf-8；重大项目-深圳市发展和改革委员会网站 |
| `gd.sz.fin` | [入口](https://szfb.sz.gov.cn/)：200 text/html; charset=utf-8；深圳市财政局 | [栏目](https://szfb.sz.gov.cn/zwgk/ghjh/)：无 HTTP：The remote certificate is invalid because of errors in the certificate chain: NotTimeValid |
| `gd.sz.iit` | [入口](https://gxj.sz.gov.cn/)：200 text/html; charset=utf-8；深圳市工业和信息化局 | [栏目](https://gxj.sz.gov.cn/xxgk/xxgkml/ghjh)：无 HTTP：Operation is not valid due to the current state of the object. |
| `gd.sz.funds` | [入口](https://gxj.sz.gov.cn/)：200 text/html; charset=utf-8；深圳市工业和信息化局 | [栏目](https://gxj.sz.gov.cn/xxgk/xxgkml/zjxx/czzxzj/index.html)：200 text/html; charset=utf-8；财政专项资金--深圳市工业和信息化局 |
| `gd.sz.plan` | [入口](http://fgw.sz.gov.cn/)：200 text/html; charset=utf-8；深圳市发展和改革委员会网站 | [栏目](https://fgw.sz.gov.cn/zwgk/ghjh/ghgy/index.html)：无 HTTP：The remote certificate is invalid because of errors in the certificate chain: NotTimeValid |
| `gd.sz.projects` | [入口](http://fgw.sz.gov.cn/)：200 text/html; charset=utf-8；深圳市发展和改革委员会网站 | [栏目](https://fgw.sz.gov.cn/fzgggz/zdxm/index.html)：200 text/html; charset=utf-8；重大项目-深圳市发展和改革委员会网站 |
| `gd.zh.portal` | [入口](https://www.zhuhai.gov.cn/)：无 HTTP：Unable to read data from the transport connection: 远程主机强迫关闭了一个现有的连接。. | — |
| `gd.zh.data` | [入口](http://www.zhuhai.gov.cn/zwfwglj/gkmlpt/index)：无 HTTP：Unable to read data from the transport connection: 远程主机强迫关闭了一个现有的连接。. | — |
| `gd.zh.drc` | [入口](https://fgj.zhuhai.gov.cn/)：无 HTTP：Unable to read data from the transport connection: 远程主机强迫关闭了一个现有的连接。. | — |
| `gd.zh.fin` | [入口](https://caizheng.zhuhai.gov.cn/)：200 text/html; charset=utf-8；珠海财政局网站 | [栏目](https://caizheng.zhuhai.gov.cn/ljcz/tzgg/index.html)：200 text/html; charset=utf-8；珠海财政局网站 |
| `gd.zh.iit` | [入口](http://www.zhuhai.gov.cn/gxj/gkmlpt/index)：无 HTTP：Unable to read data from the transport connection: 远程主机强迫关闭了一个现有的连接。. | — |
| `gd.zh.plan` | [入口](https://fgj.zhuhai.gov.cn/)：无 HTTP：The response ended prematurely. (ResponseEnded) | [栏目](https://fgj.zhuhai.gov.cn/zwgk/fzgh/index.html)：无 HTTP：The response ended prematurely. (ResponseEnded) |
| `gd.st.portal` | [入口](https://www.shantou.gov.cn/)：200 text/html; charset=utf-8；汕头市人民政府门户网站 Shantou Municipal Government | [栏目](https://www.shantou.gov.cn/cnst/zwgk/jcxxgk/gggs/index.html)：200 text/html; charset=utf-8；公告公示_汕头市人民政府门户网站 |
| `gd.st.data` | [入口](https://www.shantou.gov.cn/zwfw/)：200 text/html; charset=utf-8；汕头市政务服务和数据管理局 | [栏目](https://www.shantou.gov.cn/stszwfwsjglj/tzgg/index.html)：200 text/html; charset=utf-8；通知公告_汕头市政务服务和数据管理局 |
| `gd.st.drc` | [入口](https://www.shantou.gov.cn/stdp/)：200 text/html; charset=utf-8；汕头市发展和改革局 | [栏目](https://www.shantou.gov.cn/stsfzhggj/zwgk/tzgg/index.html)：200 text/html; charset=utf-8；通知公告_ 汕头市发展和改革局 |
| `gd.st.fin` | [入口](https://www.shantou.gov.cn/czj/)：200 text/html; charset=utf-8；汕头市财政局 | [栏目](https://www.shantou.gov.cn/czj/zwgk/tzgg/index.html)：200 text/html; charset=utf-8；通知公告_汕头市财政局 |
| `gd.st.iit` | [入口](https://www.shantou.gov.cn/jxj/)：200 text/html; charset=utf-8；汕头市工业和信息化局 | [栏目](https://www.shantou.gov.cn/jxj/zwgk/tzgg/index.html)：200 text/html; charset=utf-8；通知公告_汕头市工业和信息化局 |
| `gd.st.plan` | [入口](https://www.shantou.gov.cn/)：200 text/html; charset=utf-8；汕头市人民政府门户网站 Shantou Municipal Government | [栏目](https://www.shantou.gov.cn/cnst/zwgk/jcxxgk/fzgh/index.html)：200 text/html; charset=utf-8；发展规划_汕头市人民政府门户网站 |
| `gd.st.projects` | [入口](https://www.shantou.gov.cn/)：200 text/html; charset=utf-8；汕头市人民政府门户网站 Shantou Municipal Government | [栏目](https://www.shantou.gov.cn/cnst/zwgk/jcxxgk/zdxm/index.html)：200 text/html; charset=utf-8；重大项目_汕头市人民政府门户网站 |
| `gd.fs.portal` | [入口](https://www.foshan.gov.cn/)：200 text/html; charset=utf-8；佛山市人民政府门户网站 | [栏目](https://www.foshan.gov.cn/zcwjk/index.html)：200 text/html; charset=utf-8；佛山市人民政府门户网站 |
| `gd.fs.data` | [入口](http://www.foshan.gov.cn/fszsj/gkmlpt/index#3494)：200 text/html; charset=UTF-8；佛山市政务服务和数据管理局政府信息公开平台 | — |
| `gd.fs.drc` | [入口](http://fsdr.foshan.gov.cn/)：200 text/html; charset=utf-8；佛山市发展和改革局 | [栏目](http://fsdr.foshan.gov.cn/fsfgj/fhj/zwdt/tzgg/index.html)：200 text/html; charset=utf-8；通知公告-佛山市发展和改革局 |
| `gd.fs.fin` | [入口](https://fscz.foshan.gov.cn/)：200 text/html; charset=utf-8；佛山市财政局 | [栏目](http://fscz.foshan.gov.cn/zxx/tzgg/index.html)：200 text/html; charset=utf-8；佛山市财政局 |
| `gd.fs.iit` | [入口](http://fsiit.foshan.gov.cn/)：200 text/html; charset=utf-8；佛山市工业和信息化局 | — |
| `gd.fs.plan` | [入口](https://www.foshan.gov.cn/)：200 text/html; charset=utf-8；佛山市人民政府门户网站 | [栏目](https://www.foshan.gov.cn/zwgk/ghjh/index.html)：200 text/html; charset=utf-8；佛山市人民政府门户网站 |
| `gd.sg.portal` | [入口](https://www.sg.gov.cn/)：200 text/html; charset=utf-8；韶关市人民政府门户网站 | [栏目](https://www.sg.gov.cn/xw/tzgg/index.html)：200 text/html; charset=utf-8；通知公告 - 韶关市人民政府门户网站 |
| `gd.sg.data` | [入口](https://www.sg.gov.cn/bmpdlm/sgszwfwsjglj/)：200 text/html; charset=utf-8；韶关市政务服务和数据管理局 - 韶关市人民政府门户网站 | — |
| `gd.sg.drc` | [入口](https://www.sg.gov.cn/bmpdlm/fgw/index.html)：200 text/html; charset=utf-8；韶关市发展和改革局 - 韶关市人民政府门户网站 | — |
| `gd.sg.fin` | [入口](https://www.sg.gov.cn/bmpdlm/czj/jwyw/)：200 text/html; charset=utf-8；财政动态 - 韶关市人民政府门户网站 | — |
| `gd.sg.iit` | [入口](https://www.sg.gov.cn/bmpdlm/gyhxxhj/)：200 text/html; charset=utf-8；韶关市工业和信息化局 - 韶关市人民政府门户网站 | — |
| `gd.hy.portal` | [入口](https://www.heyuan.gov.cn/)：200 text/html; charset=utf-8；河源市人民政府门户网站 | [栏目](http://www.heyuan.gov.cn/ywdt/tzgg/index.html)：200 text/html; charset=utf-8；通知公告 -河源市人民政府门户网站 |
| `gd.hy.data` | [入口](http://www.heyuan.gov.cn/bmjy/hyszwfwsjglj/bmdt/)：200 text/html; charset=utf-8；部门动态 -河源市人民政府门户网站 | — |
| `gd.hy.drc` | [入口](http://www.heyuan.gov.cn/hysfgj/gkmlpt/index#4807)：200 text/html; charset=UTF-8；河源市发展和改革局政府信息公开平台 | — |
| `gd.hy.fin` | [入口](http://www.heyuan.gov.cn/bmjy/hysczj/tzgg/)：200 text/html; charset=utf-8；通知公告 -河源市人民政府门户网站 | — |
| `gd.hy.iit` | [入口](http://www.heyuan.gov.cn/hysgxj/gkmlpt/index)：200 text/html; charset=UTF-8；河源市工业和信息化局政府信息公开平台 | — |
| `gd.mz.portal` | [入口](https://www.meizhou.gov.cn/)：200 text/html; charset=utf-8；梅州市人民政府门户网站   | [栏目](https://www.meizhou.gov.cn/zwgk/gsgg/index.html)：200 text/html; charset=utf-8；梅州市人民政府门户网站 通知公告  |
| `gd.mz.data` | [入口](https://www.meizhou.gov.cn/zwgk/zfjg/szwfwsjglj/)：200 text/html; charset=utf-8；梅州市人民政府门户网站 市政务服务和数据管理局  | [栏目](https://www.meizhou.gov.cn/zwgk/zfjg/szwfwsjglj/tzgg/index.html)：200 text/html; charset=utf-8；梅州市人民政府门户网站 通知公告  |
| `gd.mz.drc` | [入口](https://www.meizhou.gov.cn/zwgk/zfjg/sfzhggj/index.html)：200 text/html; charset=utf-8；梅州市人民政府门户网站 市发展改革局  | — |
| `gd.mz.fin` | [入口](https://www.meizhou.gov.cn/zwgk/zfjg/sczj/)：200 text/html; charset=utf-8；梅州市人民政府门户网站 市财政局  | [栏目](https://www.meizhou.gov.cn/zwgk/zfjg/sczj/tzgg/index.html)：200 text/html; charset=utf-8；梅州市人民政府门户网站 通知公告  |
| `gd.mz.iit` | [入口](https://www.meizhou.gov.cn/zwgk/zfjg/sgyhxxhj/)：200 text/html; charset=utf-8；梅州市人民政府门户网站 市工业和信息化局  | [栏目](https://www.meizhou.gov.cn/zwgk/zfjg/sgyhxxhj/tzgg/index.html)：200 text/html; charset=utf-8；梅州市人民政府门户网站 通知公告  |
| `gd.mz.projects` | [入口](https://www.meizhou.gov.cn/)：200 text/html; charset=utf-8；梅州市人民政府门户网站   | [栏目](https://www.meizhou.gov.cn/zwgk/zdlyxxgkzl/zdjsxm/index.html)：200 text/html; charset=utf-8；梅州市人民政府门户网站 重大建设项目  |
| `gd.hz.portal` | [入口](https://www.huizhou.gov.cn/)：200 text/html; charset=utf-8；惠州市人民政府门户网站 | [栏目](http://www.huizhou.gov.cn/zwgk/tzgggs/index.html)：200 text/html; charset=utf-8；通知公告 |
| `gd.hz.data` | [入口](http://www.huizhou.gov.cn/bmpd/hzszwfwsjglj/)：200 text/html; charset=utf-8；惠州市政务服务和数据管理局 | — |
| `gd.hz.drc` | [入口](http://jhj.huizhou.gov.cn/)：200 text/html; charset=utf-8；惠州市发展和改革局网站 | [栏目](http://jhj.huizhou.gov.cn/fzgg/fzgh/index.html)：200 text/html; charset=utf-8；惠州市发展和改革局网站 |
| `gd.hz.fin` | [入口](https://www.huizhou.gov.cn/bmpd/hzczj/)：200 text/html; charset=utf-8；惠州市财政局 | — |
| `gd.hz.iit` | [入口](http://gxj.huizhou.gov.cn/)：200 text/html; charset=utf-8；惠州市工业和信息化局网站 | — |
| `gd.hz.projects` | [入口](https://www.huizhou.gov.cn/)：200 text/html; charset=utf-8；惠州市人民政府门户网站 | [栏目](http://www.huizhou.gov.cn/zwgk/zdxm/index.html)：200 text/html; charset=utf-8；重大项目 |
| `gd.sw.portal` | [入口](https://www.shanwei.gov.cn/)：200 text/html; charset=utf-8；汕尾市人民政府门户网站 | [栏目](https://www.shanwei.gov.cn/shanwei/zwgk/jcxx/zfgg/index.html)：200 text/html; charset=utf-8；公示公告_汕尾市人民政府门户网站 |
| `gd.sw.data` | [入口](https://www.shanwei.gov.cn/swzw/)：200 text/html; charset=utf-8；汕尾市政务服务和数据管理局 | [栏目](https://www.shanwei.gov.cn/swzw/ywyw/tzgg/index.html)：200 text/html; charset=utf-8；通知公告_汕尾市政务服务和数据管理局 |
| `gd.sw.drc` | [入口](https://www.shanwei.gov.cn/swdpb/)：200 text/html; charset=utf-8；汕尾市发展和改革局 | [栏目](https://www.shanwei.gov.cn/swdpb/yaowen/tzgg/index.html)：200 text/html; charset=utf-8；通知公告_汕尾市发展和改革局 |
| `gd.sw.fin` | [入口](https://www.shanwei.gov.cn/swczj/)：200 text/html; charset=utf-8；汕尾市财政局 | [栏目](http://www.shanwei.gov.cn/swczj/yaowen/tzgg/index.html)：200 text/html; charset=utf-8；通知公告_汕尾市财政局；最终 [URL](https://www.shanwei.gov.cn/swczj/yaowen/tzgg/index.html) |
| `gd.sw.iit` | [入口](http://www.shanwei.gov.cn/swjx/)：200 text/html; charset=utf-8；汕尾市工业和信息化局；最终 [URL](https://www.shanwei.gov.cn/swjx/) | — |
| `gd.dg.portal` | [入口](https://www.dg.gov.cn/)：200 text/html; charset=utf-8；中国东莞 ／ 东莞市人民政府门户网站 | [栏目](https://www.dg.gov.cn/zwgk/index.html)：200 text/html; charset=utf-8；政务公开_东莞市人民政府门户网站 |
| `gd.dg.data` | [入口](http://www.dg.gov.cn/dgzsj/gkmlpt/index)：200 text/html; charset=UTF-8；东莞市政务服务和数据管理局政府信息公开平台；最终 [URL](https://www.dg.gov.cn/dgzsj/gkmlpt/index) | — |
| `gd.dg.drc` | [入口](http://dgdp.dg.gov.cn)：200 text/html; charset=utf-8；东莞市发展和改革局 | [栏目](https://dgdp.dg.gov.cn/fzgg/fzgh/jhbg/index.html)：200 text/html; charset=utf-8；规划计划_东莞市发展和改革局 |
| `gd.dg.fin` | [入口](https://czj.dg.gov.cn/)：200 text/html; charset=utf-8；东莞市财政局 | [栏目](http://czj.dg.gov.cn/gfxwj/index.html)：200 text/html; charset=utf-8；东莞市财政局 |
| `gd.dg.iit` | [入口](http://im.dg.gov.cn/)：200 text/html; charset=utf-8；东莞市工业和信息化局_东莞市工业和信息化局；最终 [URL](https://im.dg.gov.cn/) | [栏目](https://im.dg.gov.cn/dtxw/tzgg/index.html)：200 text/html; charset=utf-8；通知公告_东莞市工业和信息化局 |
| `gd.dg.projects` | [入口](http://dgdp.dg.gov.cn/)：200 text/html; charset=utf-8；东莞市发展和改革局 | [栏目](http://dgdp.dg.gov.cn/fzgg/zdxm/szdjz/index.html)：200 text/html; charset=utf-8；投资和重大项目管理_东莞市发展和改革局 |
| `gd.zs.portal` | [入口](https://www.zs.gov.cn/)：200 text/html; charset=utf-8；中山市人民政府门户网站（中山市人民政府办公室） | [栏目](https://www.zs.gov.cn/zwgk/gzdt/tzgg/index.html)：200 text/html; charset=utf-8；通知公告 - 中山市人民政府门户网站（中山市人民政府办公室） |
| `gd.zs.data` | [入口](http://psc.zs.gov.cn/)：200 text/html; charset=utf-8；中山市政务服务和数据管理局政务网 - 中山市政务服务和数据管理局政务网 | [栏目](http://psc.zs.gov.cn/zwgk/gzjh/index.html)：200 text/html; charset=utf-8；规划计划 - 中山市政务服务和数据管理局政务网 |
| `gd.zs.drc` | [入口](http://www.zs.gov.cn/fgj)：无 HTTP：The operation was canceled. | — |
| `gd.zs.fin` | [入口](https://czj.zs.gov.cn/)：200 text/html; charset=utf-8；中山市财政局政务网站 - 中山市财政局政务网站 | — |
| `gd.zs.iit` | [入口](http://www.zs.gov.cn/gxj/index.html)：200 text/html; charset=utf-8；中山市工业和信息化局 | [栏目](http://www.zs.gov.cn/gxj/ghjh/index.html)：200 text/html; charset=utf-8；中山市工业和信息化局 |
| `gd.jm.portal` | [入口](https://www.jiangmen.gov.cn/)：200 text/html; charset=utf-8；江门市人民政府门户网站 | [栏目](http://www.jiangmen.gov.cn/home/tzgg/index.html)：200 text/html; charset=utf-8；通知公告_江门市人民政府门户网站 |
| `gd.jm.data` | [入口](https://www.jiangmen.gov.cn/bmpd/jmszwfwsjglj/)：200 text/html; charset=utf-8；江门市政务服务和数据管理局_江门市人民政府门户网站 | [栏目](http://www.jiangmen.gov.cn/bmpd/jmszwfwsjglj/zwgk/tzgg/index.html)：200 text/html; charset=utf-8；通知公告_江门市政务服务和数据管理局 |
| `gd.jm.drc` | [入口](http://www.jiangmen.gov.cn/bmpd/jmsfzhggj/)：200 text/html; charset=utf-8；江门市发展和改革局_江门市人民政府门户网站 | [栏目](http://www.jiangmen.gov.cn/newzwgk/ghjh/index.html)：200 text/html; charset=utf-8；规划计划_江门市人民政府门户网站 |
| `gd.jm.fin` | [入口](https://www.jiangmen.gov.cn/bmpd/jmsczj/)：200 text/html; charset=utf-8；江门市财政局_江门市人民政府门户网站 | [栏目](https://www.jiangmen.gov.cn/bmpd/jmsczj/zwgk/tzgg)：无 HTTP：Operation is not valid due to the current state of the object. |
| `gd.jm.iit` | [入口](http://www.jiangmen.gov.cn/bmpd/jmsgyhxxhj/)：200 text/html; charset=utf-8；江门市工业和信息化局_江门市人民政府门户网站 | [栏目](http://www.jiangmen.gov.cn/bmpd/jmsgyhxxhj/gxxx/tzgg/index.html)：200 text/html; charset=utf-8；通知公告_江门市工业和信息化局 |
| `gd.jm.plan` | [入口](https://www.jiangmen.gov.cn/)：200 text/html; charset=utf-8；江门市人民政府门户网站 | [栏目](http://www.jiangmen.gov.cn/newzwgk/ghjh/index.html)：200 text/html; charset=utf-8；规划计划_江门市人民政府门户网站 |
| `gd.yj.portal` | [入口](https://www.yangjiang.gov.cn/)：200 text/html; charset=utf-8；阳江市人民政府门户网站 | [栏目](https://www.yangjiang.gov.cn/yj/ywdt/gggs/index.html)：200 text/html; charset=utf-8；公告公示_阳江市人民政府门户网站 |
| `gd.yj.data` | [入口](http://www.yangjiang.gov.cn/yjzsj/gkmlpt/index)：200 text/html; charset=UTF-8；阳江市政务服务和数据管理局政府信息公开平台；最终 [URL](https://www.yangjiang.gov.cn/yjzsj/gkmlpt/index) | — |
| `gd.yj.drc` | [入口](http://www.yangjiang.gov.cn/yjfgw/gkmlpt/index)：200 text/html; charset=UTF-8；阳江市发展和改革局政府信息公开平台；最终 [URL](https://www.yangjiang.gov.cn/yjfgw/gkmlpt/index) | — |
| `gd.yj.fin` | [入口](http://www.yangjiang.gov.cn/yjczj/gkmlpt/mindex#597)：200 text/html; charset=UTF-8；阳江市财政局政府信息公开平台；最终 [URL](https://www.yangjiang.gov.cn/yjczj/gkmlpt/mindex#597) | — |
| `gd.yj.iit` | [入口](http://www.yangjiang.gov.cn/yjgxj/gkmlpt/index)：200 text/html; charset=UTF-8；阳江市工业和信息化局政府信息公开平台；最终 [URL](https://www.yangjiang.gov.cn/yjgxj/gkmlpt/index) | — |
| `gd.zj.portal` | [入口](https://www.zhanjiang.gov.cn/)：200 text/html; charset=utf-8；湛江市人民政府门户网站 | [栏目](https://www.zhanjiang.gov.cn/zwgk/gsgg/index.html)：200 text/html; charset=utf-8；公示公告_湛江市人民政府门户网站 |
| `gd.zj.data` | [入口](https://www.zhanjiang.gov.cn/zsj/gkmlpt/index)：200 text/html; charset=UTF-8；湛江市政务服务和数据管理局政府信息公开平台 | — |
| `gd.zj.drc` | [入口](https://www.zhanjiang.gov.cn/zjfgj/)：200 text/html; charset=utf-8；湛江市发展和改革局_湛江市人民政府门户网站 | [栏目](https://www.zhanjiang.gov.cn/zjsfw/bmdh/fzggj/zwgk/tzgg/index.html)：200 text/html; charset=utf-8；通知公告_湛江市人民政府门户网站 |
| `gd.zj.fin` | [入口](http://zjsczj.zhanjiang.gov.cn/)：200 text/html; charset=utf-8；湛江市财政局网站 | — |
| `gd.zj.iit` | [入口](https://www.zhanjiang.gov.cn/zjgxj/)：200 text/html; charset=utf-8；湛江市工业和信息化局_湛江市人民政府门户网站 | [栏目](https://www.zhanjiang.gov.cn/zjsfw/bmdh/gyxxhj/zwgk/tzgg/index.html)：200 text/html; charset=utf-8；通知公告_湛江市人民政府门户网站 |
| `gd.mm.portal` | [入口](http://www.maoming.gov.cn/)：200 text/html; charset=utf-8；茂名市人民政府门户网站 | [栏目](http://www.maoming.gov.cn/zwgk/gsgg/index.html)：200 text/html; charset=utf-8；公示公告 茂名市人民政府门户网站 |
| `gd.mm.data` | [入口](http://www.maoming.gov.cn/xzfw/gkmlpt/index)：200 text/html; charset=UTF-8；茂名市政务服务和数据管理局政府信息公开平台 | — |
| `gd.mm.drc` | [入口](http://www.maoming.gov.cn/fgj/gkmlpt/index#114)：200 text/html; charset=UTF-8；茂名市发展和改革局政府信息公开平台 | — |
| `gd.mm.fin` | [入口](http://czj.maoming.gov.cn/)：200 text/html; charset=utf-8；茂名市财政局网站 | [栏目](http://czj.maoming.gov.cn/zwgk/tzgg/index.html)：200 text/html; charset=utf-8；通知公告-茂名市财政局网站 |
| `gd.mm.iit` | [入口](http://www.maoming.gov.cn/gxj/gkmlpt/index#1124)：200 text/html; charset=UTF-8；茂名市工业和信息化局政府信息公开平台 | — |
| `gd.mm.projects` | [入口](http://www.maoming.gov.cn/)：200 text/html; charset=utf-8；茂名市人民政府门户网站 | [栏目](http://www.maoming.gov.cn/zwgk/zwzl/zdlyxxgkzl/zdjsxxgk/index.html)：200 text/html; charset=utf-8；重大建设项目信息公开 茂名市人民政府门户网站 |
| `gd.zq.portal` | [入口](https://www.zhaoqing.gov.cn/)：200 text/html; charset=utf-8；肇庆市人民政府门户网站 | [栏目](https://www.zhaoqing.gov.cn/xwzx/tzgg/index.html)：200 text/html; charset=utf-8；肇庆市人民政府门户网站-通知公告 |
| `gd.zq.data` | [入口](http://www.zhaoqing.gov.cn/zqzsj/gkmlpt/index)：200 text/html; charset=UTF-8；肇庆市政务服务和数据管理局政府信息公开平台；最终 [URL](https://www.zhaoqing.gov.cn/zqzsj/gkmlpt/index) | — |
| `gd.zq.drc` | [入口](http://www.zhaoqing.gov.cn/zqfzj/gkmlpt/index#4002)：200 text/html; charset=UTF-8；肇庆市发展和改革局政府信息公开平台；最终 [URL](https://www.zhaoqing.gov.cn/zqfzj/gkmlpt/index#4002) | — |
| `gd.zq.fin` | [入口](https://www.zhaoqing.gov.cn/zqczj/gkmlpt/index)：200 text/html; charset=UTF-8；肇庆市财政局政府信息公开平台 | — |
| `gd.zq.iit` | [入口](http://www.zhaoqing.gov.cn/zqgxj/gkmlpt/index)：200 text/html; charset=UTF-8；肇庆市工业和信息化局政府信息公开平台；最终 [URL](https://www.zhaoqing.gov.cn/zqgxj/gkmlpt/index) | — |
| `gd.zq.plan` | [入口](https://www.zhaoqing.gov.cn/)：200 text/html; charset=utf-8；肇庆市人民政府门户网站 | [栏目](https://www.zhaoqing.gov.cn/xxgk/jhgh/index.html)：200 text/html; charset=utf-8；肇庆市人民政府门户网站-规划计划 |
| `gd.zq.projects` | [入口](https://www.zhaoqing.gov.cn/)：200 text/html; charset=utf-8；肇庆市人民政府门户网站 | [栏目](https://www.zhaoqing.gov.cn/xxgk/zdxm/index.html)：200 text/html; charset=utf-8；肇庆市人民政府-重大项目 |
| `gd.qy.portal` | [入口](https://www.gdqy.gov.cn/)：412 text/html；请稍候… | — |
| `gd.qy.data` | [入口](http://www.gdqy.gov.cn/channel/qyszwfwsjglj/)：412 text/html；请稍候… | — |
| `gd.qy.drc` | [入口](http://www.gdqy.gov.cn/channel/qysfzhggj/)：412 text/html；请稍候… | — |
| `gd.qy.fin` | [入口](https://www.gdqy.gov.cn/channel/qysczj/)：405 text/html；请稍候… | — |
| `gd.qy.iit` | [入口](http://www.gdqy.gov.cn/channel/qysgyhxxhj/)：405 text/html；请稍候… | — |
| `gd.cz.portal` | [入口](https://www.chaozhou.gov.cn/)：200 text/html; charset=utf-8；潮州市人民政府门户网站 | [栏目](https://www.chaozhou.gov.cn/zwgk/gsgg/index.html)：200 text/html; charset=utf-8；公示公告 - 潮州市人民政府门户网站 |
| `gd.cz.data` | [入口](http://www.chaozhou.gov.cn/zwgk/szfgz/szwfwsjglj/)：200 text/html; charset=utf-8；市政务服务和数据管理局；最终 [URL](https://www.chaozhou.gov.cn/zwgk/szfgz/szwfwsjglj/) | [栏目](https://www.chaozhou.gov.cn/zwgk/szfgz/szwfwsjglj/tzgg/index.html)：200 text/html; charset=utf-8；通知公告 - 潮州市人民政府门户网站 |
| `gd.cz.drc` | [入口](http://www.chaozhou.gov.cn/zwgk/szfgz/sfgj/index.html)：200 text/html; charset=utf-8；市发展和改革局；最终 [URL](https://www.chaozhou.gov.cn/zwgk/szfgz/sfgj/index.html) | [栏目](https://www.chaozhou.gov.cn/zwgk/szfgz/sfgj/tzgg/index.html)：200 text/html; charset=utf-8；通知公告 - 潮州市人民政府门户网站 |
| `gd.cz.fin` | [入口](https://www.chaozhou.gov.cn/zwgk/szfgz/sczj/)：200 text/html; charset=utf-8；市财政局 | [栏目](https://www.chaozhou.gov.cn/zwgk/szfgz/sczj/tzgg/index.html)：200 text/html; charset=utf-8；通知公告 - 潮州市人民政府门户网站 |
| `gd.cz.iit` | [入口](http://www.chaozhou.gov.cn/zwgk/szfgz/sgyhxxhj/)：200 text/html; charset=utf-8；市工业和信息化局；最终 [URL](https://www.chaozhou.gov.cn/zwgk/szfgz/sgyhxxhj/) | [栏目](https://www.chaozhou.gov.cn/zwgk/szfgz/sgyhxxhj/tzgg/index.html)：200 text/html; charset=utf-8；通知公告 - 潮州市人民政府门户网站 |
| `gd.jy.portal` | [入口](http://www.jieyang.gov.cn/)：200 text/html; charset=utf-8；揭阳市人民政府门户网站 | [栏目](http://www.jieyang.gov.cn/xwdt/gsgg/index.html)：200 text/html; charset=utf-8；揭阳市人民政府门户网站 |
| `gd.jy.data` | [入口](http://www.jieyang.gov.cn/jyzsj/gkmlpt/index/)：200 text/html; charset=UTF-8；揭阳市政务服务和数据管理局政府信息公开平台 | — |
| `gd.jy.drc` | [入口](http://www.jieyang.gov.cn/jyfg)：200 text/html; charset=utf-8；市发展和改革局 | [栏目](http://www.jieyang.gov.cn/jyfg/fzgggz/zdxm/index.html)：200 text/html; charset=utf-8；重点项目 |
| `gd.jy.fin` | [入口](http://www.jieyang.gov.cn/jycz)：200 text/html; charset=utf-8；市财政局 | [栏目](http://www.jieyang.gov.cn/jycz/tzgg/index.html)：200 text/html; charset=utf-8；通知公告 |
| `gd.jy.iit` | [入口](http://www.jieyang.gov.cn/jyjxj/)：200 text/html; charset=utf-8；市工业和信息化局 | [栏目](http://www.jieyang.gov.cn/jyjxj/tzgg/index.html)：200 text/html; charset=utf-8 |
| `gd.yf.portal` | [入口](https://www.yunfu.gov.cn/)：200 text/html; charset=utf-8；云浮市人民政府门户网站 | [栏目](https://www.yunfu.gov.cn/zwgk/tzgg/index.html)：200 text/html; charset=utf-8；通知公告 云浮市人民政府门户网站 |
| `gd.yf.data` | [入口](https://www.yunfu.gov.cn/zsj/)：200 text/html; charset=utf-8；云浮市人民政府门户网站 | [栏目](https://www.yunfu.gov.cn/zsj/zwgk/gggs/index.html)：200 text/html; charset=utf-8；云浮市人民政府门户网站 |
| `gd.yf.drc` | [入口](http://www.yunfu.gov.cn/fgj/)：200 text/html; charset=utf-8；云浮市发展和改革局；最终 [URL](https://www.yunfu.gov.cn/fgj/) | [栏目](https://www.yunfu.gov.cn/fgj/ztzl/fzgh/index.html)：200 text/html; charset=utf-8；云浮市发展和改革局 |
| `gd.yf.fin` | [入口](https://www.yunfu.gov.cn/czj/)：200 text/html; charset=utf-8；云浮市财政局 | [栏目](https://www.yunfu.gov.cn/4765/ggl/index.html)：200 text/html; charset=utf-8；云浮市人民政府门户网站 |
| `gd.yf.iit` | [入口](http://www.yunfu.gov.cn/gxj/)：200 text/html; charset=utf-8；云浮市工业和信息化局；最终 [URL](https://www.yunfu.gov.cn/gxj/) | [栏目](https://www.yunfu.gov.cn/gxj/zwgk/gggs/index.html)：200 text/html; charset=utf-8；公告公示 |
| `gd.yf.plan` | [入口](https://www.yunfu.gov.cn/)：200 text/html; charset=utf-8；云浮市人民政府门户网站 | [栏目](https://www.yunfu.gov.cn/zwgk/ghjh/index.html)：200 text/html; charset=utf-8；规划计划 云浮市人民政府门户网站 |

## 栏目及详情内容抽样

详情请求均为 GET；下表详情均返回 `200 text/html`（部分含 `charset=utf-8`）。附件结果只说明所测方法和响应类型，未执行或解析文件。

| 层级 / sourceId | 详情及时间证据 | 文件与解析证据 |
|---|---|---|
| 国家 `cn.ndrc.notices` | [虚拟电厂电力市场指引](https://www.ndrc.gov.cn/xwdt/tzgg/202612/t20261201_1409186.html)，`PubDate=2026-12-01 15:24:47`；列表有正文链接和相邻日期 | [PDF 原文链接](https://www.ndrc.gov.cn/xwdt/tzgg/202612/P020261201567486773944.pdf)，HEAD 405，实际下载未确认；列表见 `createPage`，未确认该站分页接口 |
| 省 `gd.gov.files` | [省政府令](https://www.gd.gov.cn/zwgk/wjk/qbwj/yfl/content/post_4991514.html)，`PubDate=2026-12-09 09:52`，详情显式发布日期 | 文件库另见[广东十五五纲要发文链接](https://www.gd.gov.cn/zwgk/wjk/qbwj/yf/content/post_4890249.html)，只核实栏目所列链接 |
| 省 `gd.drc.notices` | [广东能源十五五规划发文](https://drc.gd.gov.cn/ywtz/content/post_4992112.html)，`PubDate=2026-12-10 11:36:00` | 同一 URL 同时见于省发改委首页和业务通知；列表另有重大项目前期经费与省级基建补助申报标题 |
| 省 `gd.iit.funds` | [专精特新奖补资金申报](https://gdii.gd.gov.cn/xmzj1033/content/post_4972741.html)，`PubDate=2026-10-29` | [申报表 XLS](https://gdii.gd.gov.cn/attachment/0/628/628641/4972741.xls) HEAD 200 `application/vnd.ms-excel`；[第 2 页](https://gdii.gd.gov.cn/xmzj1033/index_2.html) GET 200，前两日期 2026-01-15、2026-01-21，非严格倒序 |
| 省 `gd.data.notices` | [公共数据示范场景](https://zfsg.gd.gov.cn/zwgk/gggs/content/post_4993341.html)，`PubDate=2026-12-14 14:25` | [场景清单 PDF](https://zfsg.gd.gov.cn/attachment/0/632/632555/4993341.pdf) HEAD 200 `application/pdf`；RSS 字符串不等于订阅可用 |
| 省 `gd.fin.notices` | [提前下达补助资金通知](https://czt.gd.gov.cn/tzgg/content/post_4993362.html) | 是资金下达信号，不是开放申报；列表日期与详情使用的时间字段需分别验证 |
| 市 `gd.sz.portal` | [技能培训载体奖补名单](https://www.sz.gov.cn/cn/xxgk/zfxxgj/tzgg/content/post_13111063.html)，`PubDate=2026-12-14 15:59:58`，原发布方为人社局 | [名单 DOC](https://www.sz.gov.cn/attachment/1/1779/1779144/13111063.doc) HEAD 200 `application/msword`；列表有序号、发布日期和页码 |
| 市 `gd.st.plan` | [汕头十五五纲要](https://www.shantou.gov.cn/cnst/zwgk/jcxxgk/fzgh/content/post_2543073.html)，`PubDate=2026-06-05 10:46` | [规划 PDF 链接](https://www.shantou.gov.cn/attachment/0/155/155548/2543073.pdf)，未另查附件状态；列表见 `index_2.html` |

省工信厅通知列表前三项日期为 `2026-01-20`、`2026-12-06`、`2026-12-09`。中国政府网政策频道 `content_7087930.htm` 重复出现在页面不同位置；这类共享链接不应重复计数。静态快照不能证明稳定发现新增、全栏目覆盖或更新时间可用；没有对采样正文做周期性版本比较。

## 访问异常、跳转和 robots

| 原 URL / 结果 | 观察或处理 |
|---|---|
| `https://www.gov.cn/zhengce/zhengceku/index.htm` HEAD 404 | 这是未采纳的猜测路径；真实库从政策频道锚点发现，GET 200 但仅 975 B HTML，人工使用。最新政策 GET 200，`ul#list-1-ajax-id` 为空，仅有 JS 页码；不当作零结果。 |
| `https://www.ndrc.gov.cn/zwgk/zcfb/` GET 404 | 不采纳，改用官网直接链接 `/xwdt/tzgg/` 和 `/xxgk/wjk/`。 |
| `https://drc.gd.gov.cn/gggs5623/index.html` 和 `/ghjh5636/index.html` GET 200 | 分别为 JS 跳转壳，明确指向 `/ywgg/index.html`、`/fzgh5637/index.html` 等子栏；子栏目是独立健康单元。`/spjg/index.html` 为商品价格，未作为重点项目源。 |
| `https://www.miit.gov.cn/zwgk/zcwj/index.html`、`https://gdgpo.czt.gd.gov.cn/` GET 200 | 前者短模板，后者为 `div#app` 脚本壳，原 HTML 中未验可用政策或采购列表，不调私有接口。 |
| `https://www.shaoguan.gov.cn/` HEAD DNS 失败 | 不采纳该主机；官网 `http://www.sg.gov.cn/` 观测跳转 HTTPS，GET 200。省工信目录旧 `gxj.sg.gov.cn` DNS 异常；采用韶关门户部门栏目。茂名省工信目录旧 `jxj.maoming.gov.cn` DNS 异常；采用茂名市目录下的 `/gxj/gkmlpt/index#1124`。 |
| `https://www.dongguan.gov.cn/`、`https://www.maoming.gov.cn/`、`https://www.jieyang.gov.cn/` HEAD TLS 失败 | 东莞用官方 `www.dg.gov.cn` HTTPS；茂名与揭阳官方明文入口 GET 200，HTTPS 稳定访问未证实，不调度明文回退。 |
| `https://www.gdqy.gov.cn/` GET 412；HTTP 入口也见 405 | HTML 含 `challenge-stage` 与“请稍候…”特征；区分待人工确认和真实内容，不推断一定是验证码，也不绕过。地市四部门入口见 412/405。 |
| `https://www.zhuhai.gov.cn/` GET `ResponseEnded`/连接被关闭 | 初次 HEAD 和一次 GET 曾 200，但不可视为稳定；发改规划列表初次 200，批次连接提前结束；财政子站 200。 |
| `https://www.heyuan.gov.cn/` GET 偶见 404 | HEAD 与另一轮 GET 200，并见正式栏目链接。中山公告初次超时后经 HTTPS 成功；潮州裸路径请求异常后显式 `index.html` 成功。深圳工信与财政部分 HTTPS 路径曾出现 `NotTimeValid`，不关闭校验。 |
| robots | 中国政府网 200：`User-agent: *`，`Allow: /1` 及 `/2016zhengce/` 等明确排除，样本 `/zhengce/` 不命中所见排除项；肇庆 200 禁 `/pub/`。国家发展改革委、广东省采购网 HTTPS 和江门 HTTPS 返回 403；清远 412。其他结果随清单标注。各 origin/协议项需在 P03 重查；404、不明或暂无法访问均不是授权。 |

首轮 2 个 PowerShell 批量检查使用 `foreach{…} | ...` 导致 `An empty pipe element is not allowed`，另一次同类错误；改为分段收集或直接输出后运行成功。首次预生成文档缺失栏目值导致空键索引，改为显式回到入口后排除。未纳入任何失败命令的虚构网络结果；原始完整网页、Cookie、附件和临时探测文件均未进仓库。

## 本地交付验证

- PowerShell 表格检查首次发现证据行重复，修复后退出 0：144 个唯一 ID、144 条对应证据、入口/栏目 URL 逐项匹配、官方域名格式、21 市 × 5 类必需入口及表格列宽/非空字段均通过。
- PowerShell 复验片段的语法解析退出 0；`node --check app.js` 退出 0；`git diff --check` 退出 0（仅工作区换行提示）。本次没有新增可运行脚本，没有改动 UI。
- `git status --short` 用于核对提交范围：三个 harness 状态文件和四个 P02 文档。发布以实际 `git ls-remote --heads origin main` 核对为准，不从本文推断当前远端状态。
