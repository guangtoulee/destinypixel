# 三张塔罗指南：选牌阵与当前抽牌操作 · 2026-12-04

周五单项实质修订，保留 `/journal/how-to-read-three-card-tarot` 既有 URL、标题、2026-10-02 原始发布日期与读牌案例；新增英、简、繁、俄四语的选牌阵章节，修订四语描述及操作段。使用现有逐语言修订登记，实际修改日期 2026-12-04；没有新建同义文章。

## 依据与范围

最新可找到的本地后台复盘是 2026-11-16，记录 GSC 11/7–13 的 `tarot card spread online` 3 次曝光（上期 1），复数变体 2 次（上期 0），均 0 点击。这是历史小样本线索，不能说成 12 月新趋势。本轮没有取得更新的 GSC 或 Vercel 报告；也没有补报此前定时任务的完成情况。

该复盘的财运签主题已于 11/17 发布，选牌阵主题尚未覆盖完整情境。本次围绕同一个虚构约会问题，比较单张、三张与十张凯尔特十字各自的用途、牌位作用和信息边界，说明何时少抽更清楚、何时应选另外已有的五张二选一。沿用本文三张牌核心意图，不与现有凯尔特十字长文竞争。

## 来源与产品核对

核对 `lib/celestial/tarot.ts` 的 1/3/5/5/10 牌数、`lib/celestial/copy.ts` 四语牌位、`components/celestial/tarot-experience.tsx` 和 `bottom-deck.tsx`，以及生产公开页面实际显示的五个牌阵标签。当前 UI 为响应式弧形牌扇，点一次或拖动可放牌，未手动洗牌时首次抽牌会先洗牌；旧文章的手机两排、两次点击说明已不符合现状。本次改为当前操作，并提示切换牌阵会清空已有桌面、保留前先保存。

重新读取 A. E. Waite《The Pictorial Key to the Tarot》第三部分第七节：https://sacred-texts.com/tarot/pkt/pkt0307.htm 。只引用方法区别：原法先选指示牌再发十张，本站预设十个牌位不另加指示牌。没有复刻种族/外貌指示牌分配、保证预测、编造真实用户抽牌或让 AI 代选牌；案例和决策表明确是本站编辑练习。

新增两条正文内链：对应语言的 `/tarot` 和既有凯尔特十字指南。后者只有英/简两版；繁体明确标注“简体中文版”、俄文明确标注英文，不制造不存在的语言版本。其他章节与历史来源材料保持原文。

## Git 与历史保护

从 fresh origin/main `54c02f9a` 建隔离分支 `codex/tarot-spread-choice-20261204`，原主目录仍在 backup 分支，保留五项未跟踪工作资料及其他工作树。main 从 11/17 上次内容发布到本次基线仅有 Prompt Radar 数据刷新，本次不编辑该数据。

新四语内容用局部修订模块应用于现有文章，原始资料文件不变。历史内容测试先严格移除这次已登记的章节、描述和操作修改，再检查旧版，不修改旧哈希。HTTP 检查脚本改用现有逐语言修改日期函数，避免将这类文章的原共享日期错当最新修订日期。

日柱升级继续暂停；没有碰日柱、索引开关、计算算法、账户、支付、独立应用或外部机器人任务。

## 验证与发布

- `next build --webpack` 成功完成编译、TypeScript 与预渲染；ESLint 与 `git diff --check` 通过。
- 使用相同锁文件在临时目录安装依赖，绕过共享目录文件读取停顿；没有修改依赖版本或锁文件。
- 独立内容/SEO/塔罗历史保护测试 39/39 通过；逐语言修订测试另有 4 项通过。合计初轮 43/46 通过，3 项已确认是基线失败，详见下段。
- 本地生产服务：4 语言 HTTP 200，canonical、互惠 hreflang、Article 原发布日期与修订日、sitemap lastmod、正文及新增内链全部检查通过。严格核对其余章节未改变。
- 浏览器：320px 四语言整页无横向溢出，新增表格宽 260px；1280px 简体桌面版正常。语言切换与正文链接跳到实际目标。
- 390px 浏览器实测：首次单次点选会自动洗牌、抽满三张、一键翻开，再点已翻开牌显示牌名、正逆位与简义弹窗。未调用 AI，未保存账号记录；这是浏览器窄屏模拟，不是真机触摸验收。
- 内容提交 `175d8d9b4c4a09c50dfed7cbd18c42ded8131d92` 已按原 main 流程普通推送。Vercel `dpl_EX1vPDwDtpXFHvgQjUuVzkeGfJvj` 对应同一 SHA，Production `READY`，正式域名已挂载且 aliasError 为 null。

测试初轮 46 项：43 项通过、3 项历史日期快照失败。在未改动的 11/17 工作树独立重跑对应文件，且确认该文件/日期/文章/sitemap 源码与本次 fresh main 一致，得到相同三个失败和完全相同的实际哈希。这些旧测试不能报为通过；本次不改写旧验收哈希以掩盖失败。

## 线上复核

发布后对正式站重新运行两组检查：英、简、繁、俄四页均 HTTP 200，新章节、三行比较表、四项操作步骤与本次本地定稿一致；工具内链与说明过目标语言的凯尔特指南均 200。canonical、互惠 hreflang、Article `datePublished=2026-10-02` / `dateModified=2026-12-04`、sitemap 对应四项 `lastmod` 通过。

- [英文](https://www.destinypixel.com/journal/how-to-read-three-card-tarot)
- [简体](https://www.destinypixel.com/journal/how-to-read-three-card-tarot?locale=zh)
- [繁体](https://www.destinypixel.com/journal/how-to-read-three-card-tarot?locale=zh-TW)
- [俄文](https://www.destinypixel.com/journal/how-to-read-three-card-tarot?locale=ru)

本次没有申请索引、没有检查到新增收录，也没有新的流量或 AI 引用证据。发布与可抓取不等于已收录或增长。下一次周一按已授权后台口径复核即可，不因这次更新额外创建自动化。
