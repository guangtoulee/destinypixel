// 独立保存显示和教学偏好，旧版存档无须迁移。
const key = 'bagua.preferences.v1'
export interface Options {
  fx: 'full' | 'clear' | 'minimal'
  numbers: 'all' | 'key' | 'off'
  shake: boolean
  flash: boolean
  reduced: boolean
  recall: boolean
  assist: boolean
}
const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
export const options: Options = {
  fx: 'clear',
  numbers: 'key',
  shake: !reduced,
  flash: !reduced,
  reduced,
  recall: true,
  assist: false,
}
function parse(p: Partial<Options>) {
  if (!p || typeof p !== 'object') return
  if (p.fx === 'full' || p.fx === 'clear' || p.fx === 'minimal') options.fx = p.fx
  if (p.numbers === 'all' || p.numbers === 'key' || p.numbers === 'off') options.numbers = p.numbers
  for (const k of ['shake', 'flash', 'reduced', 'recall', 'assist'] as const) {
    if (typeof p[k] === 'boolean') options[k] = p[k]
  }
}
try {
  if (typeof window !== 'undefined') parse(JSON.parse(window.localStorage.getItem(key) || '{}'))
} catch {
  /* 隐私窗口仍可使用本次偏好。 */
}
export function updateOptions(patch: Partial<Options>) {
  parse(patch)
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(key, JSON.stringify(options))
  } catch {
    /* 仅本次 */
  }
}

// 只用于美术、音效或回忆题的独立随机源。改变粒子数、静音或跳过题目不会改变战斗。
export function decorativeRandom(seed: number) {
  let n = seed >>> 0
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
}
