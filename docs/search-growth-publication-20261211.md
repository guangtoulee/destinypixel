# 未知时辰合盘指南：生日带入与 PNG 留存 · 2026-12-11

周五只实质修订一篇现有指南：`/journal/compatibility-without-birth-time`。保留 URL、标题/H1、原始发布日期 `2026-09-20` 和原虚构案例，英、简、繁、俄四版修订日同步为 `2026-12-11`。

## 选题依据

本轮未取得新的 GSC 或 Vercel Analytics 后台流量数据。最新可找到的本地复盘仍是 11/16，其中财运签与牌阵选择机会已覆盖；12/8 又已扩充星盘宫位指南。本次采用执行计划中的未知时辰合盘问题，并针对 12/9 已上线的生日快捷入口和 PNG 图鉴卡补齐实际操作说明，不声称出现新的搜索趋势。

旧指南仅说明没有账户保存、可以自行截图，没有解释新增 PNG 按钮；快捷入口的一个未知时辰选项会同时设置两人，读者还需在工具内分别确认。因此更新旧页比新增同义文章更有帮助。

## 实质修改与事实依据

- 补充从本文快捷入口进入工具的步骤：入口不直接计算；一方时间已知时，在合盘页取消该人的未知标记、填入真实当地时间，另一人仍保持未知；两人的城市也需分别填写。
- 说明同标签页临时带入的有效期、读取后移除及存储不可用时直接填写的替代方式，不将生日拼到 URL。
- 改写保存章节：结果生成后预览、下载 PNG；AI 不可用时可使用内置话题；图片与账户记录、完整 AI 解读、网址收藏的区别。
- 准确列出图片内容：原创动物、日柱、五行、总分、维度与聊天话题；已知时间者可含太阳星座，未知时间者不在图片上被指定确定太阳星座。没有原始生日/城市，也不等于完全没有个人对比信息。
- 更新四语 description，沿用原目录锚点与原例子。繁体采用原转换链路并补充本页措辞调整，核验实际输出；增加对应语言的当前合盘工具来源链接。
- Article 修订日、sitemap lastmod、工具关联文章摘要通过现有数据链路同步。不改变工具输入、计算、AI、账户或下载实现。

核对代码：`components/compatibility-quick-bridge.tsx`、`lib/compatibility/handoff.ts`、`components/compatibility-experience.tsx`、`components/compatibility-keepsake.tsx`、`lib/compatibility/ai.ts`。传统/原创/AI 的既有边界保留。阅读 [IANA 时区说明](https://www.iana.org/time-zones)、当前线上指南和 [产品事实页](https://www.destinypixel.com/product-facts)；本次新增操作事实以代码和本地生产构建界面交叉核对，不给传统解释添加科学有效性结论。

## Git 与验证

从 fresh `origin/main` `a1927f7b9bd787200b7cedc343042148680765b5` 建立独立分支 `codex/search-growth-20261211`。原主目录的 backup 分支、未提交目录、其他工作树及 12/9 的其他任务工作保持原样。没有改 Prompt Radar、日柱、支付/账户/计费、独立应用或自动化。

- 生产构建通过编译、TypeScript 与 428 页预渲染。使用相同锁文件安装隔离依赖；没有改包版本或锁文件。
- 目标 ESLint（显式使用现有 `eslint.english.config.mjs`）和 diff 检查通过；默认 ESLint 命令缺少根配置，不能把首次命令记为通过。
- 相关测试共 42 项，39 通过。三项历史快照在修改前即失败：旧 sitemap URL 数 981/982、生日 sitemap 日期摘要、75 篇原始 journal 日期摘要。修改后实际值与基线一致。仅为本文加入 11/3→12/11 日期投影，保留旧验收常量，不掩盖既有失败。
- 私有内容核对确认原标题、发布日期、原例子和其他章节未被覆盖；四语新增输入与保存段落齐全。
- 本地四语 HTTP 200、全文、canonical、互惠 hreflang、Article 日期、sitemap 和工具返回文章链接通过。
- 浏览器 320px 四语言、390px 简体、1280px 英文布局可读，无整页横向溢出；实际点击语言和目录链接。以上为模拟视口，不是真机测试。
- 本地使用文章已有的虚构日期，核验生日带入、单方未知、计算结果和 AI 不可用情况下的 PNG 预览。无真实出生资料、无生产计算 POST、无供应商密钥或实际付费 AI 调用。
- 最初使用 127.0.0.1 时受到本地请求来源校验拦截；改用同一服务的 localhost 后通过。日期控件需实际按键触发后正常带入，没有据此修改产品代码。
- 下载事件等待超时；直接下载 data URL 被浏览器工具协议策略拒绝，没有绕过限制。因此确认的是预览生成与下载链接，不声称文件成功落盘；未执行系统分享或对第三方发送。

## 发布

内容提交 `99c292371148e4fc1903a1d6d2a9b08731cc850d` 已普通推送 main。发布前重新 fetch 确认远端与基线一致，没有强推或覆盖其他提交。

Vercel 部署 `dpl_86xnRpffKFJCHXQ8aRakm6CqwGgp` 对应上述内容提交，环境为 Production，状态 `READY`，包含 `www.destinypixel.com`，`aliasError=null`；Next.js 构建约 63 秒。

发布后对正式域名四语言执行 HTTP 核对，均通过：全文含新增输入与保存段落；页面 200；canonical、互惠 hreflang、Article `datePublished=2026-09-20` / `dateModified=2026-12-11`、sitemap lastmod 及合盘工具返回本文的链接一致。

访问版本：[英文](https://www.destinypixel.com/journal/compatibility-without-birth-time)、[简体](https://www.destinypixel.com/journal/compatibility-without-birth-time?locale=zh)、[繁体](https://www.destinypixel.com/journal/compatibility-without-birth-time?locale=zh-TW)、[俄文](https://www.destinypixel.com/journal/compatibility-without-birth-time?locale=ru)。

本轮没有取得新的收录、自然搜索或 AI 引用证据，可抓取和发布成功不等于增长效果。
