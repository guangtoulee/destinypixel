// Keep a double-clickable build alongside the Vite project. All loaded art is embedded locally.
import { readFile, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'
const read = (name, type = 'utf8') => readFile(new URL('../dist/' + name, import.meta.url), type)
const manifest = JSON.parse(await read('art/manifest.json'))
const images = {}
for (const [key, versioned] of Object.entries(manifest)) {
  const file = versioned.split('?')[0],
    format = extname(file).slice(1).replace(/^jpg$/, 'jpeg')
  images[key] = 'data:image/' + format + ';base64,' + (await read('art/' + file, 'base64'))
}
let html = await read('index.html')
const script = html.match(/<script [^>]*src="(.+?\.js)"><\/script>/),
  style = html.match(/<link [^>]*href="(.+?\.css)">/)
if (!script || !style) throw Error('找不到构建后的脚本或样式')
const js = await read(script[1]),
  font = await read('ink.woff2', 'base64'),
  license = await read('INK-LICENSE.txt'),
  css = (await read(style[1])).replace(
    /url\([^)]*ink\.woff2[^)]*\)/g,
    'url(data:font/woff2;base64,' + font + ')',
  )
if (!css.includes(font)) throw Error('离线字体未能嵌入')
html = html
  .replace(
    style[0],
    () => '<script type="text/plain" id="ink-license">' + license + '</script><style>' + css + '</style>',
  )
  .replace(script[0], () =>
    [
      '<script id="embedded-art" type="application/json">' + JSON.stringify(images) + '</script>',
      '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script>',
    ].join('\n'),
  )
const file = '八卦幸存者.html'
await writeFile(new URL('../' + file, import.meta.url), html)
console.log('已生成离线单文件 ' + file)
