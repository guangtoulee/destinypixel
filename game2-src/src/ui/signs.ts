import { baseLabel, gua, hex } from '../core/gua'
import type { Game } from '../core/game'
import { blessings, distanceUnits, type Shrine } from '../core/routes'

// 爻画不依赖字体。邻近标题已有文字，只有单独呈现的卦符才读出爻形。
export const bars = (lines: string) =>
  '<i class="bars' +
  (lines.length === 6 ? ' six' : '') +
  '" aria-hidden="true">' +
  [...lines].map((v) => '<i class="' + (v === '0' ? 'yin' : 'yang') + '"></i>').join('') +
  '</i>'

export const structure = (upper: number, lower: number) =>
  '<span class="structure">' +
  [upper, lower]
    .map((idx, j) => '<span>' + ['上', '下'][j] + '卦 ' + bars(gua[idx].lines) + baseLabel(idx) + '</span>')
    .join('') +
  '</span>'

export const typeOfHex = (upper: number, lower: number) =>
  (upper === lower ? '重卦 ' : '第 ') + hex(upper, lower).no + (upper === lower ? '' : ' 卦')

export function navigation(g: Game, s: Shrine) {
  const d = g.journey.direction(s)
  if (d === '阵内') return '已在阵内'
  return '向' + d.replace('正', '') + ' ' + distanceUnits(g.p, s) + ' 米'
}
export function condition(g: Game) {
  if (g.mapId === 1) return '停留 1.5 秒'
  if (g.mapId === 2) return g.burstCd > 0 ? '阵内爆发 · 还差 ' + Math.ceil(g.burstCd) + ' 秒' : '阵内爆发'
  return '踏入即亮'
}

// 追踪只影响走位。选卡和配方走自己的逻辑。
export function routes(g: Game) {
  if (g.arena || g.journey.hidden) return ''
  const q = g.journey
  const points = q.suggestions
  if (!points.length) return ''
  return (
    '<div class="route-choices"><span>选路 · ' +
    condition(g) +
    '</span>' +
    points
      .map((s) => {
        const active = q.tracking?.index === s.index
        return (
          '<button data-act="way' +
          s.index +
          '" aria-pressed="' +
          active +
          '">' +
          bars(s.lines) +
          '<span><b>' +
          baseLabel(s.index) +
          ' · ' +
          s.dir +
          '</b>' +
          '<small>' +
          blessings[s.index] +
          '</small></span><span class="length">' +
          (active ? '追踪中' : '改追') +
          '<br>' +
          distanceUnits(g.p, s) +
          ' 米</span></button>'
        )
      })
      .join('') +
    '</div>'
  )
}
