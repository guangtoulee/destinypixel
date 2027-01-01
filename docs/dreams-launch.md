# 解梦首批发布记录

2027-01-01 · 英文、繁体中文、简体中文

## 公开资料调研

用同一个梦境比较公开页面的查找方式、解释依据和后续提问入口。未向第三方提交个人梦境，以下比较不涉及各站的流量或转化率。

| 观察对象 | 公开页面呈现 | DP 取舍 |
| --- | --- | --- |
| [科技紫微网](https://m.click108.com.tw/dream/result.php?code=B02004&type=B02) | 以简短条目逐一解释吉凶 | 保留可以快速扫读的场景，不替读者预言结果 |
| [The Dreaming Cafe 的蛇梦指南](https://thedreamingcafe.com/dream-meaning/snake/) | 以行为、地点和感受区分同一意象，支持分类检索 | 每篇先回答最常见的问题，再展开不同处境和感受 |
| [观易堂](https://guanyitang.com/en/jiemeng)及[蛇梦页](https://guanyitang.com/en/jiemeng/snake) | 系统词典与个人解读并存 | 用词条承接搜索访问，在同一页面允许继续提问 |
| [UnderSelf](https://underself.io/) | 免费阅读与访客首次体验并存 | 读者可先查词，只有主动提交才调用 DeepSeek |

已有站点能系统组织意象。仍值得解决的具体问题是，同一意象出现在不同情境时，读者能否找到差异、核对出处，再针对自己的经历发问。例如梦见蛇时，先辨别被追、被咬或看见它入水，再分别阅读古籍依据与编者理解。现代反思、五行联想和 AI 输出均不当作古籍原文。

## 发布范围

- 12 个词条和 1 个目录，3 种语言共 39 个可收录网址。简体版由繁体版转换，单独校对地区用词，古籍链接保持原样。三种语言沿用本站的 locale 查询参数。
- 搜索、分类与阅读免费。未覆盖的物品财富与民俗主题只提供可修改的示例，不生成空索引页。站内链接只用公开主题预填，个人输入不放入网址。
- 词条保留独立文化出处、当代反思、情境差异和问答。新增记录需在 lib/dreams/entries 编写并更新类型、目录、图标、摘要和测试。
- 对照 GSC 的三种语言分组观察 2–4 周，检查重复网页、规范网址、抓取与实际查询。词条收录率至少 80% 并开始获得有效展示后，再评估分两批各 8 个主题扩展。此次未提前生成后续页面。

## 调用与额度

- 访客成功一次后，同浏览器或同公网 IP 任一命中就不能再使用访客额度。共享网络会共用一次机会。浏览器凭证为一年有效的 HttpOnly Cookie。清除凭证并换网可能重新获得机会。
- 登录后按账户累计另有三次免费解读，三种语言共用。账户页在新标签打开，原标签恢复焦点时刷新额度。未接入付费或每日重置。
- 使用已有服务端模型调用和数据库权限。额度表沿用 destiny_auth_rate_limits，独立命名空间保存匿名化的键、次数和时间。使用额度时原子预占，失败释放，未完成租约三分钟后过期。成功记录需保留，清表或轮换所用密钥会影响额度。另有每 IP 每小时 12 次尝试、全站每日 300 次尝试的成本保护。
- 查询词在当前页处理。提交时将梦境、问题、选项与公开主题发给 DeepSeek。账号、IP、浏览器凭证不进入模型提示，本站不在数据库或分析事件中写入梦境及结果。用户应删去个人身份信息。
- 复核时先检查 GET /api/dreams 的余额与私有缓存头。POST 成功会占用一个真实名额。自动化测试使用模拟服务，不需要生产密钥。

## 回归检查

```sh
NODE_OPTIONS=--conditions=react-server node --import tsx --test lib/dreams/*.test.ts lib/seo.test.ts lib/analytics.test.ts lib/document-locale.test.ts lib/directory-search.test.ts lib/tool-directory.test.ts
node_modules/.bin/tsc --noEmit
node_modules/.bin/eslint --config eslint.english.config.mjs app/dreams app/api/dreams lib/dreams app/sitemap.ts app/tools/page.tsx components/home-gateway.tsx lib/analytics.ts lib/directory-index.ts lib/document-locale.ts lib/seo.test.ts lib/tool-directory.ts
npm run build
```
