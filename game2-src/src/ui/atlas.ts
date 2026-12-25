import { gua, hex, layout } from '../core/gua'
import type { Game } from '../core/game'
import type { Progress } from '../core/save'
import { describe } from '../weapons/arsenal'
import { blessings, distanceUnits, maps } from '../core/routes'
export const bars = (lines: string) =>
  '<i class="bars" aria-hidden="true">' +
  [...lines].map((v) => '<i class="' + (v === '0' ? 'yin' : 'yang') + '"></i>').join('') +
  '</i>'
export class Atlas {
  tab = 0
  upper = 5
  lower = 2
  constructor(private save: Progress) {}
  view(g: Game | null) {
    const a = gua[this.upper],
      b = gua[this.lower],
      h = hex(a.index, b.index)
    const learned = this.save.data.book
    const matrix =
      '<div class="matrix"><span>上＼下</span>' +
      gua.map((q) => '<b>' + q.name + '</b>').join('') +
      gua
        .map(
          (u) =>
            '<b>' +
            u.name +
            '</b>' +
            gua
              .map((l) => {
                const v = hex(u.index, l.index)
                return (
                  '<button type="button" aria-label="' +
                  v.name +
                  '" data-act="pair' +
                  u.index +
                  l.index +
                  '" class="' +
                  (learned.includes(v.no) ? 'learned ' : '') +
                  (v.no === h.no ? 'active' : '') +
                  '">' +
                  v.title +
                  '</button>'
                )
              })
              .join(''),
        )
        .join('') +
      '</div>'
    const compass =
      '<div class="grid9">' +
      layout
        .map((i) => {
          if (i === -1) return '<div class="middle">上北<br>下南</div>'
          const v = gua[i]
          return (
            '<button data-act="loc' +
            i +
            '" class="' +
            (this.lower === i ? 'active' : '') +
            '">' +
            bars(v.lines) +
            '<strong>' +
            v.name +
            ' · ' +
            v.nature +
            '</strong><small>' +
            v.dir +
            (g?.journey.seals.has(i) ? ' ✓' : '') +
            '</small></button>'
          )
        })
        .join('') +
      '</div>'
    const side = this.tab
      ? '<div class="pairname">' +
        bars(h.lines) +
        '<h2>' +
        h.name +
        '</h2></div><b>第 ' +
        h.no +
        ' 卦　' +
        (learned.includes(h.no) ? '已点亮' : '尚未合成') +
        '</b><p>' +
        h.meaning +
        '</p><hr><p>上卦　' +
        a.name +
        ' · ' +
        a.weapon +
        '<br>下卦　' +
        b.name +
        ' · ' +
        b.tool +
        '（' +
        b.dir +
        '）</p><strong>' +
        describe(a.index, b.index) +
        '</strong><small>武器 5 级，装上辅助，再开灵匣</small><button class="thin" data-act="swap">互换上下卦</button>'
      : '<div class="pairname">' +
        bars(b.lines) +
        '<h2>' +
        b.name +
        '为' +
        b.nature +
        '</h2></div><b>' +
        b.pin +
        '　' +
        b.verse +
        '　' +
        b.dir +
        '</b><hr><h3>' +
        b.tool +
        '</h3><p>' +
        b.mod +
        '</p><p>入阵奖励 · ' +
        blessings[b.index] +
        '</p><small>' +
        (g
          ? maps[g.mapId].flavor + '　距此 ' + distanceUnits(g.p, g.journey.points[b.index]) + ' 米'
          : '选择方位，开局后罗盘会指向这里。') +
        '</small>'
    return (
      '<div class="tabs"><button data-act="tab0" class="' +
      (this.tab ? '' : 'active') +
      '">八方地图</button><button data-act="tab1" class="' +
      (this.tab ? 'active' : '') +
      '">六十四卦　' +
      learned.length +
      ' / 64</button></div><div class="pages">' +
      (this.tab ? matrix : compass) +
      '<section class="descpage">' +
      side +
      (g?.arena
        ? ''
        : '<button data-act="track" class="red">' +
          (g
            ? '追踪' + b.dir + ' · ' + b.tool
            : this.tab
              ? '选' + a.weapon + '，追踪' + b.tool
              : '追踪' + b.dir + ' · ' + b.tool) +
          '</button>') +
      '</section></div><p class="fine">' +
      (this.tab
        ? '左侧选武器，顶栏选辅助。' +
          (this.save.golden
            ? '八纯卦已集齐，金色足迹已解锁。'
            : '集齐八纯卦解锁金色足迹（' +
              gua.filter((v) => learned.includes(hex(v.index, v.index).no)).length +
              ' / 8）。') +
          ''
        : '八个方位各有一件辅助。重复入阵可更换未进化武器的辅助。') +
      '</p>'
    )
  }
}
