# 星盘入门指南：十二宫、空宫与角点 · 2026-12-08

周二单项实质修订，沿用 `/journal/sun-moon-rising-signs-explained`，保留标题、H1、原始发布日期 `2026-10-16` 和既有案例；英、简、繁、俄四版实际修订日为 `2026-12-08`。只扩充这篇文章，没有另建同义页。

## 选题依据

本轮没有取得新的 GSC 或 Vercel 后台数据，也没有找到 12/7 的复盘记录。最新可找到的本地后台复盘仍为 11/16；其财运签与牌阵选择机会已分别在 11/17、12/4 覆盖。本次采用此前执行计划和 9/29 星盘关键词规划中的宫位问题，并回应用户早先提出的“第几宫代表什么”。这是未充分展开的读者问题，不是声称发现了新的搜索趋势。

## 实质修改

- 在原有宫位章节补充：本站显示十颗星体，分布于十二宫，因此至少两宫没有这些星体；上升点和天顶是角点，不能当成额外行星来填空。空七宫或空十宫都不能直接给出婚姻、事业结果。
- 延续原虚构案例，解释上升狮子 8° 与整宫制第一宫起点狮子 0° 的区别，以及 MC 标记与第十宫应分别读取。
- 新增十二行对照表：宫位名称与实际工具一致，每行配一个本站原创的具体观察问题。解释“星体—星座—宫位”的读取顺序，避免把第七宫自动当成天秤座。
- 补上无需生成 AI 就能查看空宫的操作说明和对应语言的工具链接；修订四语描述。原来七节的标题、原段落和其他内容保持不变，新增章节接在宫位说明之后。
- 繁体沿用既有转换及措辞规则，核验实际输出。Article 修订日和 sitemap lastmod 通过现有 journal 数据链路更新。

## 来源与实际功能

核对 `lib/celestial/astrology.ts` 的整宫计算：上升所在星座的 0° 为第一宫起点，此后每 30° 一宫；十颗星体按该起点分宫，上升及天顶单独计算。核对 `lib/celestial/copy.ts` 四语宫位名称、`lib/celestial/natal-reading.ts` 空宫说明，以及浏览器中的真实宫位面板。

阅读 Linda Reid 的原作者入门课 [Lesson 5: The Houses](https://www.skyscript.co.uk/begin5.html)，核对星座与宫位的区别及其普拉西德示例。文章明确区分该示例与本站整宫制，不复制其盘面分区。表内问题是本站编辑练习，不是假托传统原文或预测证据。

Astrodienst [宫制总览](https://www.astro.com/faq/fq_fh_owhouse_e.htm) 的官方索引摘录可读，包含整宫制定义；直接正文遇到浏览器验证，本轮未绕过验证，不能记作完整正文已读。计算细节以实际代码交叉核对。旧来源链接保留，不将它们写成本轮均已完整重读。

## Git 与范围保护

从 fresh `origin/main` `76789553e93a525e716a924d791f176c4544fe0b` 创建隔离分支 `codex/astrology-houses-guide-20261208`。原主目录仍在 backup 分支，未提交工作和其他工作树保留。上次内容发布以来的 Prompt Radar 刷新没有修改。

只修改文章数据及本发布记录；不改计算、UI、支付、账户、索引开关、日柱或独立应用。日柱升级继续暂停，没有分配外部机器人任务或增加自动化。

## 本地验证

- `next build --webpack` 成功完成编译、TypeScript 与预渲染；目标文件 ESLint、`git diff --check` 通过。沿用相同锁文件的临时依赖目录，没有修改依赖或锁文件。
- 内容/主题/SEO/语言相关测试 31/31 通过。编辑日期测试 4/7 通过，另外三项历史日期快照在修改前的基线和修改后均失败，实际哈希一致；未改测试或验收哈希，不将其报告为通过。两组总计 35/38。
- 本地生产服务四语言 HTTP 200；canonical、互惠 hreflang、Article 原发布日期和新修订日、sitemap lastmod 通过。
- 私有补充检查逐行对照工具的十二宫名称，核验新增正文及表格完整、旧章节未被覆盖、四语星盘链接及工具返回文章的链接可用。
- 浏览器 320px 四语言均无整页横向溢出，表宽 278px；390px 简体和 1280px 桌面版可读。语言切换、目录锚点和工具链接实际点击通过。
- 390px 演示星盘点击“宫位”及空的第七宫，正常显示水瓶座、0°、整宫制说明及无星体标记。没有提交出生资料、调用 AI 或保存账号记录。以上为浏览器窄屏模拟，不是真机触摸测试。

## 发布与线上复核

内容提交 `b9ff47d5630bc07bed92c9abcec314c249a2ba63` 已按既有 main 流程普通推送。发布前重取远端时一次连接失败，重试后成功，确认 origin/main 与基线一致；没有强推或覆盖其他任务。

Vercel 部署 `dpl_GmW42okLtuWqAhk45LUcbaep21QE` 对应上述提交，Production 状态 `READY`，包含正式域名 `www.destinypixel.com`，`aliasError=null`。

发布后对正式域名运行两组独立 HTTP 检查，四语均通过：

- 页面 HTTP 200；新增正文及十二行表格与本地定稿相同，旧章节和原始案例保留。
- canonical、互惠 hreflang、Article `datePublished=2026-10-16` / `dateModified=2026-12-08`、四语 sitemap lastmod 正确。
- 对应语言的 `/astrology` 目标及工具返回本文的链接均可用。

访问版本：[英文](https://www.destinypixel.com/journal/sun-moon-rising-signs-explained)、[简体](https://www.destinypixel.com/journal/sun-moon-rising-signs-explained?locale=zh)、[繁体](https://www.destinypixel.com/journal/sun-moon-rising-signs-explained?locale=zh-TW)、[俄文](https://www.destinypixel.com/journal/sun-moon-rising-signs-explained?locale=ru)。

没有提交索引申请，没有新的收录、搜索流量或 AI 引用证据。本次确认的是发布与可抓取，不是增长效果。下一次周一按原有授权和口径复核，不额外创建任务。
