# 五行相剋，如何从日干看方向 · 2026-12-15

周二仅修订[五行与关系指南](https://www.destinypixel.com/journal/five-elements-relationship-compatibility?locale=zh-TW)。英、简、繁、俄沿用原 URL 和既有目录锚点。保留首发日 2026-09-23，四版修订日改为 2026-12-15，沿用 Journal 的 Article 和 sitemap 日期逻辑。

## 选题与改动

12 月 14 日复盘中，Google 网页查询「五行相剋」连续两周有曝光、无点击，落到这篇繁中指南。对照期为 11 月 28 日至 12 月 4 日和 12 月 5 日至 11 日。该信号用于选题，无法说明未点击的原因。后续对照同一页面和查询的完整周期。

- 标题、描述和开头直接回答「谁克谁」。在相生相克表中加上十天干，说明何时换行反查及同元素的等号。
- 新增可复算的虚构例子。两张图中火都占 50%，日干分别为壬和丙。调换两人的全部资料，箭头从 A → B 变为 B → A，仍是水克火。用一段转发工作邀请前先询问的对话，说明双方都可以提出边界。
- 分清传统五行关系、本站分布计数与评分、可选 AI 说明。例中的中午是明确给定的时刻。真实资料缺时辰时应分别选择未知。未改工具或日柱页。

## 核对依据

[香港天文台的干支表](https://www.hko.gov.hk/tc/gts/time/stemsandbranches.htm)、[客家委员会研究报告的干支五行对应](https://cloud.hakka.gov.tw/site/hakka/public/Attachment/322010382571.pdf#page=35)和[哲学百科的五行循环说明](https://iep.utm.edu/wuxing/)用于核对传统术语和对应关系。示例分数仅来自本站算法。

核对 `lib/core/mappings.ts`、`lib/compatibility/{elements,model,bazi-copy}.ts` 及 `components/compatibility-{experience,bazi}.tsx`。四语逐行比对十干归属与生克方向。两种录入顺序均得到火 4/8、两人合盘 89 分，另验双方时辰未知分支。没有提交用户资料或调用 AI。

## 发布前验收

- Journal、SEO、编辑日期与合盘测试 60/60，定向 ESLint 及生产构建通过。只调整本篇日期断言，保留历史基准。
- 本地生产服务四语 200，核对正文、canonical、语言互链、Article、sitemap 及合盘工具内链。
- 浏览器 320 像素宽四语无整页横向溢出，英俄较宽的表格在容器内滚动。390 像素繁中目录可直达示例，例后链接能打开繁中合盘页，两人的时辰选项均可见。另核对 1280 像素桌面版表格。
