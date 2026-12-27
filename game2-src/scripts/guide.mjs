import { createServer } from 'vite'
import { writeFile } from 'node:fs/promises'
const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  logLevel: 'error',
})
const [{ gua, hex }, { specialty, describe }, { supports, valueOfSupport }] = await Promise.all(
  ['core/gua', 'weapons/arsenal', 'core/support'].map((k) => server.ssrLoadModule('/src/' + k + '.ts')),
).finally(() => server.close())
const lines = [
  '# 八卦幸存者 · 六十四卦武器谱',
  '',
  '每局有八个武器位，八类基础武器各占一格。上卦决定武器种类，下卦决定合成后的招式。不同武器可以选同一个下卦。天干辅助独立生效。',
  '',
  '开局可点角色旁的合成目标。局内点「卦谱」可指定下一次优先出现的武器，选卡时还可以点「改选下卦」。武器达到 3 级即合成并锁定，之后能强化到 5 级。灵匣一次最多升两级。',
  '',
  '## 三条起手路线',
  '',
  '- **守住脚下**　☷ 坤为地配 ☰ 乾为天，得到地天泰。牵引怪群后用火羽处理聚在一起的敌人。辅助优先丙扩域、戊铁衣。',
  '- **贴身破盾**　☶ 艮为山配 ☵ 坎为水，得到山水蒙。靠冰泉控制前排，配合手动爆发破盾。辅助优先丁速攻、己健体。',
  '- **追击强敌**　☰ 乾为天配 ☵ 坎为水，得到天水讼。沿怪群外侧绕行，让双剑在强敌身上交锋。辅助优先甲强攻、乙疾行。',
  '',
  '## 八种上卦与八种下卦',
  '',
  '| 上卦 ＼ 下卦 | ' + gua.map((g) => g.glyph + ' ' + g.name + '为' + g.nature).join(' | ') + ' |',
  '|---|' + gua.map(() => '---|').join(''),
  ...gua.map(
    (u) =>
      '| ' +
      u.glyph + ' ' + u.name + '为' + u.nature +
      ' | ' +
      gua.map((l) => hex(u.index, l.index).title).join(' | ') +
      ' |',
  ),
]
for (const u of gua) {
  lines.push(
    '',
    '## ' + u.glyph + ' ' + u.name + '为' + u.nature,
    '',
    u.dir + '，' + u.verse + '。' + u.desc + '。',
    '',
    '| 下卦 | 序号 | 合成武器 | 专属招式 | 实战效果 |',
    '|---|---:|---|---|---|',
  )
  for (const l of gua) {
    const h = hex(u.index, l.index)
    lines.push(
      '| ' +
        [
          l.glyph + ' ' + l.name + '为' + l.nature,
          h.no,
          String.fromCodePoint(0x4dc0 + h.no - 1) + ' ' + h.name,
          specialty(u.index, l.index),
          describe(u.index, l.index),
        ].join(' | ') +
        ' |',
    )
  }
}
lines.push(
  '',
  '## 天干辅助',
  '',
  '每局最多选六种，重复获取可提升到 3 级。全局生效，不绑定武器。',
  '',
  '| 天干 | 名称 | 作用 | 1 级 | 2 级 | 3 级 |',
  '|---|---|---|---:|---:|---:|',
  ...supports.map(
    (a, i) =>
      '| ' + [a.sign, a.name, a.desc, ...[1, 2, 3].map((r) => valueOfSupport(i, r))].join(' | ') + ' |',
  ),
  '',
  '每境点亮第 2、6 处阵眼可选辅助，第 4、8 处会掉灵匣。多把武器的回血和补盾分别共享恢复额度及冷却。阵眼、升级及补给单独结算。',
  '',
)
await writeFile('六十四卦武器谱.md', lines.join('\n'))
