# 四维干支幸存者

[在线游戏](https://www.destinypixel.com/game1) 由独立的 Vite 与 Canvas 项目构建。网站根目录的 Next.js 配置将 `/game1` 映射至 `public/game1/index.html`，游戏有独立资源路径，不加载主站导航。

在 `game1-src` 中执行

```sh
npm ci
npm run dev
npm test
npm run build:site
```

开发和构建会先从仓库的 `public/game1/art` 复制已处理的游戏图片。网站构建仅重新生成 `public/game1`，提交时同时包含源码和更新后的静态文件。另可运行 `npm run build` 生成离线单文件。原始图片、玩家生日与存档不在仓库内。替换美术时，可将原图放入本项目的 raw_assets，执行 `npm run assets` 并检查 public/art，再将完整处理结果更新至网站的 public/game1/art。

战斗中按 T 或点击计时器旁的快进按钮，在 1×、1.5×、2×、3× 间循环切换。WASD 或方向键移动，空格或右键爆发，M 打开八卦图鉴，Esc 暂停。
