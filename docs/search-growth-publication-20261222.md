# 三张塔罗牌怎么只换第二张 · 2026 年 12 月 22 日

本次只修订[三张牌指南的选牌与换牌段落](https://www.destinypixel.com/journal/how-to-read-three-card-tarot?locale=zh#try-it)，同步[英文](https://www.destinypixel.com/journal/how-to-read-three-card-tarot#try-it)、[繁体](https://www.destinypixel.com/journal/how-to-read-three-card-tarot?locale=zh-TW#try-it)和[俄文](https://www.destinypixel.com/journal/how-to-read-three-card-tarot?locale=ru#try-it)。沿用原题、H1 和 2026-10-02 的首发日期。四版描述和正文已更新，在选阵段增加直达操作示例的链接。文章继续讲如何解读三张牌，在线抽牌和五张牌比较仍由各自页面承接。

## 选题与核对

12 月 21 日复盘中，Google 网页搜索 12 月 12–18 日的 “choose tarot card online” 有 27 次曝光，“tarot spread online” 有 67 次曝光，两项均为 0 点击，落地页均为英文 /tarot。它们只用于确定选题方向。换第二张是针对牌扇交互设计的练习，不能断言搜索者遇到了误触，也不能将工具页数据算到指南上。

- 12 月 4 日已提及弧形牌扇和首抽自动洗牌。本次用四语牌桌截图说明如何认出第二个牌位及其标签。截图来自本地浏览器模拟手机宽度，未输入问题或使用账号。
- 根据本站代码 `components/celestial/bottom-deck.tsx`、`components/celestial/tarot-experience.tsx`、`lib/celestial/copy.ts` 和 `lib/celestial/tarot.ts` 逐项核对。选 II 标签后再点牌扇，左右牌不动，旧牌排至堆底，余牌维持 75 张。若先放回再补牌，计数为 75 → 76 → 75。点牌本身会翻开，再点显示简义。
- 牌位名称、交互和约会练习属于本站。保留原文对[韦特所述方法](https://sacred-texts.com/tarot/pkt/pkt0307.htm)的区别说明。AI 不参与抽牌，三牌阵需全部翻开、填写问题并主动请求才会生成解读。没有修改工具逻辑。

## 发布前验证

- 从 origin/main 的 b688face 建隔离工作树。生产构建含 TypeScript 通过，定向 ESLint 覆盖 8 个文件，422 项测试通过。保留历史修订文件和原校验值。
- 四版初始 HTML 的标题、正文、canonical、语言互链、Article 和 sitemap 已通过检查。原 1,051 条网址不变，仅四个对应的 lastmod 从 12 月 4 日变为 12 月 22 日。
- 320px 四语 Chromium、390px 繁中 WebKit、1320px 英文桌面 Chromium 验证了文内跳转、本语言示意图、牌桌链接和回链。另在本地模拟点选、单独替换、放回再补牌、逐张翻牌、简义弹窗与全部翻开。未调用 AI。
- 线上复核命令为 `node --import tsx scripts/check-journal-search.ts https://www.destinypixel.com how-to-read-three-card-tarot`。后续观察原查询和指南各自的曝光与点击，发布当天不据此判断收录或增长。
