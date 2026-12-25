import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const vite = await createServer({
  root: fileURLToPath(new URL('../', import.meta.url)),
  server: { middlewareMode: true, watch: null, hmr: false },
  appType: 'custom',
  logLevel: 'error',
})
// Encounters 加载时会缓存 Math.random，必须在加载前就固定其随机数来源。
const random = Math.random
let seed = 817
const seeded = () => (seed = (seed * 16807) % 2147483647) / 2147483647
Math.random = seeded
const [{ Game }, { gua, hex }, { maps }, { Progress }, { difficulty }] = await Promise.all(
  ['core/game', 'core/gua', 'core/routes', 'core/save', 'entities/encounters'].map((name) =>
    vite.ssrLoadModule('/src/' + name + '.ts'),
  ),
).finally(() => {
  Math.random = random
  return vite.close()
})

const silent = { play() {} }
const tick = (g) => g.update(1 / 60, { x: 0, y: 0 })
const numbers = Array.from({ length: 64 }, (_, i) => i + 1)
function fixture(hero, map = 0) {
  const g = new Game(hero, new Progress(), silent, map)
  // 固定靶场只关掉刷怪、移动和反击，保留真实战斗、掉落、计时与选卡。
  g.ai.update = () => {}
  return g
}

function checkBook() {
  assert.equal(gua.map((a) => a.name).join(''), '乾兑离震巽坎艮坤')
  assert.deepEqual(
    gua.map((a) => hex(a.index, a.index).no),
    [1, 58, 30, 51, 57, 29, 52, 2],
  )
  for (const [u, l, no, name] of [
    [7, 0, 11, '地天泰'],
    [0, 7, 12, '天地否'],
    [3, 4, 32, '雷风恒'],
    [4, 3, 42, '风雷益'],
    [1, 2, 49, '泽火革'],
    [5, 2, 63, '水火既济'],
    [2, 5, 64, '火水未济'],
  ]) {
    const pair = hex(u, l)
    assert.equal(pair.no, no, name)
    assert.equal(pair.name, name)
  }
  const pairs = gua.flatMap((a) => gua.map((b) => hex(a.index, b.index)))
  assert.deepEqual(
    pairs.map((h) => h.no).sort((a, b) => a - b),
    numbers,
  )
  assert.equal(new Set(pairs.map((h) => h.name)).size, 64)
  assert.equal(new Set(pairs.map((h) => h.lines)).size, 64)
  for (const h of pairs) {
    assert.match(h.lines, /^[01]{6}$/)
    assert.equal(h.lines, gua[h.upper].lines + gua[h.lower].lines)
    assert(h.meaning, h.name)
  }
  return pairs
}

function evolve(h) {
  const g = fixture(h.upper)
  g.offerTool(h.lower)
  assert.equal(g.phase, 'altar', h.name)
  assert.equal(g.choices[0].title, gua[h.lower].tool)
  const preview = g.choices[0].note
  g.choose(0)
  assert.equal(g.main.lower, h.lower)
  for (let lv = 2; lv <= 5; lv++) {
    assert.equal(g.ready.length, 0, h.name)
    g.drop('xp', g.p, g.need)
    tick(g)
    assert.equal(g.phase, 'level', h.name)
    g.choose(g.choices.findIndex((c) => c.title === gua[h.upper].weapon))
    assert.equal(g.main.lv, lv, h.name)
  }
  assert.equal(g.ready.length, 1, h.name)
  g.drop('spirit_chest', g.p)
  tick(g)
  assert.equal(g.phase, 'chest', h.name)
  assert.equal(g.choices[0].title, h.name)
  assert.equal(g.choices[0].desc, preview)
  g.choose(0)
  assert.equal(g.phase, 'evolve', h.name)
  assert.deepEqual(g.evolved, h)
  assert(g.main.ult && g.found && !g.ready.length, h.name)
  g.choose(0)
  assert.equal(g.phase, 'fight', h.name)
  return g
}

function checkAttack(g, h) {
  g.p.hp = 100
  for (let i = 0; i < 56; i++) {
    const d = 53 + 35 * (i % 7),
      a = i * 1.31
    const e = g.ai.spawn(i === 0 ? 'gudiao' : 'imp', g.p.x + d * Math.cos(a), g.p.y + d * Math.sin(a))
    e.hp = e.maxHp = 50000
  }
  const stamps = new Set()
  for (let frame = 0; frame < 150; frame++) {
    tick(g)
    for (const f of g.effects) if (f.sig !== undefined) stamps.add(f.sig)
  }
  const damage = g.enemies.reduce((total, e) => total + e.maxHp - e.hp, 0)
  assert(Number.isFinite(damage) && damage > 0, h.name + ' 伤害异常 ' + damage)
  assert.deepEqual([...stamps], [h.no], h.name + ' 卦印不符')
  if (h.lower === 6 || h.no === 11) assert(g.guard, h.name + ' 未获得护盾')
  if (h.lower === 1 || h.no === 63) assert(g.p.hp > 100, h.name + ' 未恢复生命')
  if (h.lower === 2)
    assert(
      g.enemies.some((e) => e.burn > 0),
      h.name + ' 未引燃',
    )
  if (h.lower === 5)
    assert(
      g.enemies.some((e) => e.slow > 0),
      h.name + ' 未减速',
    )
}

function checkSave() {
  const save = new Progress()
  assert(save.persistent && save.golden)
  assert.deepEqual(
    [...save.data.book].sort((a, b) => a - b),
    numbers,
  )
  assert.equal(save.record(63), false)
  assert.equal(save.buy(1, 2), false)
  save.earn(save.cost(0) + 1)
  assert(save.buy(1, 2))
  const reload = new Progress()
  assert.equal(reload.data.yuan, 1)
  assert.equal(reload.data.book.length, 64)
  assert.deepEqual(reload.get(1), [0, 0, 1, 0])
  assert.deepEqual(reload.get(0), [0, 0, 0, 0])
}

function checkRoute(map) {
  const g = fixture(0, map),
    hp = g.p.maxHp
  for (let count = 1; count <= 8; count++) {
    const s = g.journey.tracking
    assert(s && !g.journey.seals.has(s.index), maps[map].name)
    g.p.x = s.x
    g.p.y = s.y
    tick(g)
    if (map === 1) {
      for (let i = 1; i < 89; i++) tick(g)
      assert.equal(g.phase, 'fight', '未守满 1.5 秒时不应点灯')
      tick(g)
      if (g.phase === 'fight') tick(g) // 允许浮点累计误差一帧
    } else if (map === 2) {
      assert.equal(g.phase, 'fight', '丹霞古道需要手动爆发')
      for (let i = 0; g.burstCd > 0 && i < 361; i++) tick(g)
      g.burst()
    }
    assert.equal(g.phase, 'altar', s.name)
    assert.equal(g.altar, s.index)
    assert.equal(g.journey.seals.size, count)
    assert(g.journey.cooldown(s) > 0)
    g.choose(0)
    assert.equal(g.main.lower, s.index)
    tick(g)
    if (count === 4 || count === 8) {
      assert.equal(g.phase, 'chest', '收集 ' + count + ' 处阵眼应奖励灵匣')
      g.choose(0)
    }
    assert.equal(g.phase, 'fight')
  }
  assert.equal(g.journey.tracking, undefined)
  assert.equal(g.p.maxHp, hp + 20)
}

function checkWaves() {
  for (const danger of [false, true]) {
    const g = new Game(0, new Progress(), silent, 0, danger)
    // 只推进首秒遭遇，排除不同武器击杀速度对怪物数量的影响。
    for (let frame = 0; frame < 60; frame++) {
      g.time += 1 / 60
      g.ai.update(1 / 60)
      if (!frame) assert.equal(g.enemies.length, danger ? 114 : 88)
    }
    assert.equal(g.enemies.length, danger ? 130 : 100)
    for (const metric of ['rate', 'hp', 'cap']) {
      const start = difficulty(1, 0, danger)[metric]
      assert(difficulty(10, 0, danger)[metric] > start, metric)
      assert(difficulty(1, 300, danger)[metric] > start, metric)
    }
  }
}

// 即使 Node 自带 localStorage 也只使用内存存档。固定暴击与选卡随机数。
const memory = new Map([['ganzhi.archive.v1', 'preserved']])
const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
try {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v) },
  })
  seed = 817
  Math.random = seeded
  assert.equal(maps.length, 3)
  maps.forEach((_, i) => checkRoute(i))
  checkWaves()
  for (const h of checkBook()) checkAttack(evolve(h), h)
  checkSave()
  assert.equal(memory.get('ganzhi.archive.v1'), 'preserved')
  const run = fixture(0)
  assert.equal(run.need, 28)
  run.debug('fill')
  for (const slot of [2, 0, 3, 1]) {
    run.debug('chest')
    tick(run)
    assert.equal(run.phase, 'chest')
    const idx = run.choices.findIndex((c) => c.upper === run.weapons[slot].index)
    assert(idx >= 0)
    run.choose(idx)
    assert.equal(run.phase, 'evolve')
    run.choose()
  }
  assert(run.weapons.every((w) => w.ult))
  assert(!run.ready.length)
  console.log('通过 · 64 卦进化、伤害与卦印，图鉴与养成存档，三图 24 处阵眼，双难度开场怪潮')
} finally {
  Math.random = random
  if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
  else delete globalThis.localStorage
}
