# 五张塔罗牌阵怎么选 · 2026-12-18

本轮只新增一篇指南 [Which Five-Card Tarot Spread Fits Your Question?](https://www.destinypixel.com/journal/five-card-tarot-spreads)，含[简体](https://www.destinypixel.com/journal/five-card-tarot-spreads?locale=zh)、[繁体](https://www.destinypixel.com/journal/five-card-tarot-spreads?locale=zh-TW)和[俄文](https://www.destinypixel.com/journal/five-card-tarot-spreads?locale=ru)。沿用 Journal 的首发和修订日期、Article、语言互链及 sitemap 逻辑。

## 选题与事实

12 月 14 日复盘记录了英文工具页的查询 “tarot card spread online”。这是宽泛查询，无法据此得知搜索者偏好的牌数。这次采用复盘中的第二个问题，示范如何区分准备对话和比较两套安排。保留三张牌入门、单牌图鉴与凯尔特十字的原文。工具页四个指南入口中，用本文替换求签提问指南的推荐位，原有求签文章与签堂入口保留。

- 两张表采用同一副有意选定、顺序固定的五张正位牌。异地故事为编辑演示，关系牌阵第二位的假设可以被当事人纠正。二选一第一个牌位是比较标准，第五位只代表 B 的挑战。
- 图像逐一对照 Pamela Colman Smith 的原图和 `public/tarot/attribution.json`。四种语言的来源链接列在文末。两套牌位名取自本站，例子不冒充历史牌阵、随机实抽或 AI 结果。
- 牌阵与操作依据为 `lib/celestial/{copy,tarot}.ts` 和 `components/celestial/{tarot-experience,bottom-deck}.tsx`。文章链接定位到选择栏，读者自行选阵，不带入私人问题。AI 解读可选，须填满并翻开五张，输入问题，详情可留空。
- 复用文章里的牌图组件。窄屏展示上三下二，点图进入相应语言的单牌页。未改变洗牌、计算、保存或解读流程。

## 发布前核对

- 构建与 TypeScript、定向 ESLint 和全部 431 项测试通过。新增测试逐个核对十个牌位、图名、来源、正文及工具链接，保留历史检查。
- 本地生产构建四语均 200，正文、表格、标题与描述、单一 H1、自指 canonical、互惠语言链接、Article 和 sitemap 日期一致。对比基线只增加 4 条文章 URL，4 个文章目录日期自动更新。逐语言验证目录、工具和文章双向入口、五张单牌与三张牌指南链接。
- 320px 四语正文和表格无横向溢出。412px 简中 Chromium、390px 繁中 WebKit 及 1320px 英文桌面浏览器均实际选阵、放牌、翻牌并打开简短牌义。手机为浏览器模拟，未调用线上 AI。
- 发布后可用 `node --import tsx scripts/check-journal-search.ts https://www.destinypixel.com five-card-tarot-spreads` 复核公开页面。索引和点击另待 Search Console 数据。
