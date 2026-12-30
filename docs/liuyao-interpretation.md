# 六爻解读

## 运行顺序

1. 复用现有会员、同源请求校验、Supabase 访问和限流。先在目标库执行 `lib/supabase/liuyao.sql`。脚本依赖现有 `public.destiny_members`，可重复执行。表不向浏览器开放，只有服务端可调用配额函数。
2. 在服务端设置 `DEEPSEEK_API_KEY`，确认 `DEEPSEEK_BASE_URL` 为可信 API 根地址，默认 `https://api.deepseek.com`。默认模型 `deepseek-flash`，可用 `DEEPSEEK_MODEL` 指定。旧的 chat 和 reasoner 别名会改用默认值。`DEEPSEEK_THINKING_MODE` 默认 enabled，可以改成 disabled。只把最终答复流给浏览器。
3. `LIUYAO_DAILY_FREE_LIMIT` 默认 3。设为 0 可暂停新解读，已有缓存仍能读取。建议用稳定、独立的随机密钥配置 `LIUYAO_CACHE_SECRET`，未设置时从服务端 Supabase service role 密钥派生。七天内换密钥会让未过期的旧缓存无法读取。不要将密钥写进客户端变量或提交仓库。
4. 构建并验证四种起卦方式。匿名用户打开本地结果不请求解读接口。登录后用合成问题验证四节流式正文、余量和缓存。未配置服务时，初读仍可用。回滚应用时可保留新增表及函数，不影响其他模块。

## 盘面和隐私

- 铜钱在生成第六爻时记时。手录和旧分享链接使用录入或打开时刻，可校时。年月日时按所选时间，报数用当日与所选时辰。按北京时间、节气换月、午夜换日。传统变爻选读和纳甲细盘分别计算。
- 共享 URL 只新增六爻值。请求登录时才把草稿写入当前标签页的 sessionStorage。取消、重置或恢复后清除。超过 30 分钟的草稿不再恢复。站内弹窗登录成功后自动继续。整页重载只恢复现场，不会自动重发。
- GET /api/liuyao/interpret 只查登录和余量。POST 仅接受六爻、方法、北京时间、问题和语言。服务端复算盘面，问题与盘面交由 DeepSeek 解读。不要记录请求体、问题、提示词或响应正文。答案可能包含问题中的个人信息。
- 按会员、语言、六爻、四柱、公历日期和规范化问题生成缓存键。每位会员按北京时间零点刷新。预占最多 5 分钟，失败释放，成功才保留配额记录。每小时另限生成尝试次数，至少 10 次。缓存优先于配额检查。
- 回答使用 AES-GCM 加密，成功后 168 小时过期。过期内容不可读取。新请求分批清理过期记录，闲时如需定期物理删除，可启用 SQL 文件末尾的清理任务。缓存表不保存原始问题。

## 本地复核

```sh
node --conditions=react-server --import tsx --test lib/iching/*.test.ts
```

测试使用本地临时数据库与模拟模型响应。经文、译文或白话解释调整后，运行 `node --conditions=react-server --import tsx scripts/iching-focus.ts` 并核对生成文件。用 `/iching?locale=zh&cast=8,8,8,7,8,6` 检查雷地豫上六、火地晋、世初应四，以及手动校时。
