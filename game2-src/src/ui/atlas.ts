import { baseLabel, gua, hex, layout } from '../core/gua'
import type { Game } from '../core/game'
import type { Progress } from '../core/save'
import { supports, supportLimit, valueOfSupport } from '../core/support'
import { describe } from '../weapons/arsenal'
import { blessings, maps } from '../core/routes'
import { bars, condition, navigation, routes, structure, typeOfHex } from './signs'
import { Journal } from './journal'

export class Atlas {
  tab = 0
  upper = 5
  lower = 2
  location = 2
  swapped = false
  constructor(
    private save: Progress,
    private journal: Journal,
  ) {}
  private book(g: Game | null) {
    const a = gua[this.upper],
      b = gua[this.lower],
      h = hex(this.upper, this.lower)
    const learned = this.save.data.book,
      held = g?.weapons.find((w) => w.index === this.upper)
    const matrix = gua
      .map((u) => {
        const equipped = g?.weapons.find((w) => w.index === u.index)
        return (
          '<b>' +
          u.name +
          '</b>' +
          gua
            .map((l) => {
              const v = hex(u.index, l.index)
              return `<button type="button" aria-label="${v.name}，上${u.name}下${l.name}" title="${v.name} · ${describe(v.upper, v.lower)}" data-act="pair${u.index}${l.index}" class="${learned.includes(v.no) ? 'learned ' : ''}${equipped?.lower === l.index ? 'equipped ' : ''}${v.no === h.no ? 'active' : ''}">${v.title}</button>`
            })
            .join('')
        )
      })
      .join('')
    const count = gua.filter((v) => learned.includes(hex(v.index, v.index).no)).length
    return `<div class="pages">
      <div class="matrix"><span>上＼下</span>${gua.map((q) => '<b>' + q.name + '</b>').join('')}${matrix}</div>
      <section class="descpage">
        <div class="pairname">${bars(h.lines)}<h2>${h.name}</h2></div>
        <b>${typeOfHex(a.index, b.index)}　${learned.includes(h.no) ? '已点亮' : '尚未合成'}</b>
        <p>${h.meaning}</p>${structure(a.index, b.index)}
        <strong>${describe(a.index, b.index)}</strong>
        <small>${this.swapped ? '换上卦后的另一把武器，预览不改装备。' : held?.ult ? '本局已合成' + hex(held.index, held.lower).name + '，下卦锁定。' : '武器 3 级合成。到阵拿祝福，合卦不要求点阵。'}</small>
        ${a.index === b.index ? '' : '<button class="thin" data-act="swap">' + (this.swapped ? '还原顺序' : '交换预览') + '</button>'}
        ${
          held?.ult
            ? ''
            : `<button data-act="plan" class="red">${g ? '设为合成目标' : '选' + baseLabel(a.index)} · ${h.name}</button>
          ${g?.arena ? '' : `<button data-act="planTrack" class="linked">设为目标并追踪下卦 · ${b.name}阵</button>`}`
        }
      </section>
    </div><p class="fine">左列选上卦，顶行选下卦。红线表示已点亮。${this.save.golden ? '金色足迹已解锁。' : '集齐八纯卦解锁金色足迹（' + count + ' / 8）。'}</p>`
  }
  // 每个地块代表一个方位。青点依玩家位置移动，走出九宫格仍标在对应边缘。
  private marker(g: Game) {
    const q = g.journey,
      map = maps[g.mapId],
      center = q.center
    const coord = (d: number) => Math.min(98, Math.max(2, 50 + (d * 100) / 3))
    return `<i aria-hidden="true" class="my-location" style="left:${coord((g.p.x - center.x) / map.width)}%;top:${coord((g.p.y - center.y) / map.height)}%"></i>`
  }
  private compass(g: Game | null) {
    const b = gua[this.location],
      s = g?.journey.points[b.index],
      active = !!g && !g.arena,
      hidden = active && g.journey.hidden,
      wait = active && s ? Math.ceil(g.journey.cooldown(s)) : 0
    return `<div class="pages compass-page"><div>
    <div class="north"><b>↑ 北　${active ? g.journey.regionName + ' · ' + g.journey.seals.size + '/8' : '上北下南'}</b>${active ? '<span>● 当前位置　' + g.journey.position + '</span>' : ''}</div>
    <div class="grid9">${layout
      .map((i) => {
        if (i < 0)
          return '<div class="middle">' + (active ? '<i class="origin"></i>' : '本境<br>中心') + '</div>'
        const v = gua[i]
        const chosen = active && !hidden && g.journey.tracking?.index === i
        return `<button data-act="loc${i}" class="${this.location === i ? 'active' : ''} ${chosen ? 'following' : ''}">${bars(v.lines)}<strong>${baseLabel(i)}</strong><small>${v.dir}${g?.journey.seals.has(i) ? ' ✓' : ''}</small></button>`
      })
      .join('')}${active ? this.marker(g) : ''}</div></div><section class="descpage">
      <div class="pairname">${bars(b.lines)}<h2>${baseLabel(b.index)}</h2></div>
      <b>${b.pin}　${b.verse}　·　本境${b.dir}</b>
      <hr><strong>${blessings[b.index]}${wait ? ' · ' + wait + ' 秒后恢复' : ''}</strong>
      ${
        g && s
          ? g.arena
            ? '<p>首领结界中暂时无法追踪阵眼。</p>'
            : `<p>${condition(g)}</p>
        <p class="from-here">${hidden ? '自己找路 · 指引已隐藏' : '从这里　' + navigation(g, s)}</p>
        <button data-act="hideRoute" class="thin">${hidden ? '显示路线' : '自己找路'}</button>`
          : '<p>每境点亮 2、6 阵可选天干辅助，4、8 阵各得一只灵匣。走远可进入下一境。</p>'
      }
      ${g?.arena ? '' : '<button data-act="track" class="red">追踪' + b.name + '阵' + (hidden ? '并显示路线' : '') + '</button>'}
    </section></div>${active ? routes(g) + this.journal.slot(g) : ''}<p class="fine">方位以本境中心为准。${active && !hidden ? '金边为追踪目标，箭头随你的位置改变。' : '选阵只影响路线，合卦另选下卦。'}</p>`
  }
  private buffs(g: Game | null) {
    return `<p>任选 ${supportLimit} 种，每种至多 3 级。辅助对全局生效，合卦无需辅助。</p><div class="buffbook">${supports
      .map((a, i) => {
        const lv = g?.supports.find((v) => v.index === i)?.lv
        return `<section><b class="stamp" style="--tone:${a.color}">${a.sign}</b><div><strong>${a.name}${lv ? ' · 已有 ' + lv + ' 级' : ''}</strong>　${a.stat}<small>${[1, 2, 3].map((n) => valueOfSupport(i, n)).join('　/　')}</small></div></section>`
      })
      .join('')}</div><p class="fine">升级、开灵匣或点亮阵眼时获得，本局结束后重置。</p>`
  }
  view(g: Game | null) {
    return (
      '<div class="tabs">' +
      ['八方地图', '合卦 ' + this.save.data.book.length + ' / 64', '天干辅助']
        .map(
          (t, i) =>
            '<button data-act="tab' +
            i +
            '" class="' +
            (i === this.tab ? 'active' : '') +
            '">' +
            t +
            '</button>',
        )
        .join('') +
      '</div>' +
      (this.tab === 0 ? this.compass(g) : this.tab === 1 ? this.book(g) : this.buffs(g))
    )
  }
}
