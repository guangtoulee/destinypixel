import { gua, hex, layout } from '../core/gua'
import type { Game } from '../core/game'
import type { Progress } from '../core/save'
import { supports, supportLimit, valueOfSupport } from '../core/support'
import { describe, specialty } from '../weapons/arsenal'
import { blessings, distanceUnits, maps } from '../core/routes'
export const bars = (lines: string) =>
  '<i class="bars" aria-hidden="true">' +
  [...lines].map((v) => '<i class="' + (v === '0' ? 'yin' : 'yang') + '"></i>').join('') +
  '</i>'
export class Atlas {
  tab = 0
  upper = 5
  lower = 2
  location = 2
  constructor(private save: Progress) {}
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
              return `<button type="button" aria-label="${v.name}" title="${v.name} · ${specialty(v.upper, v.lower)}" data-act="pair${u.index}${l.index}" class="${learned.includes(v.no) ? 'learned ' : ''}${equipped?.lower === l.index ? 'equipped ' : ''}${v.no === h.no ? 'active' : ''}">${v.title}</button>`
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
        <b>第 ${h.no} 卦　${learned.includes(h.no) ? '已点亮' : '尚未合成'}</b>
        <p>${h.meaning}</p><hr>
        <p>上卦　${a.name} · ${a.weapon}　 下卦　${b.name} · ${b.nature}</p>
        <h3>${specialty(a.index, b.index)}</h3><strong>${describe(a.index, b.index)}</strong>
        <small>${held?.ult ? '本局已合成' + hex(held.index, held.lower).name + '，无法改卦。' : a.weapon + '升到 3 级合成，可强化至 5 级。'}</small>
        <button class="thin" data-act="swap">互换上下卦</button>
        ${held?.ult ? '' : `<button data-act="plan" class="red">${g ? (held ? '优先升级' : '优先获取') + a.weapon : '选' + a.weapon} · 合${h.name}</button>`}
      </section>
    </div><p class="fine">左列选上卦，顶行选下卦。红线表示已点亮。${this.save.golden ? '金色足迹已解锁。' : '集齐八纯卦解锁金色足迹（' + count + ' / 8）。'}</p>`
  }
  private compass(g: Game | null) {
    const b = gua[this.location],
      s = g?.journey.points[b.index]
    return `<div class="pages"><div class="grid9">${layout
      .map((i) => {
        if (i < 0)
          return (
            '<div class="middle">' +
            (g ? g.journey.regionName + '<br>' + g.journey.seals.size + ' / 8' : '上北<br>下南') +
            '</div>'
          )
        const v = gua[i]
        return `<button data-act="loc${i}" class="${this.location === i ? 'active' : ''}">${bars(v.lines)}<strong>${v.name} · ${v.nature}</strong><small>${v.dir}${g?.journey.seals.has(i) ? ' ✓' : ''}</small></button>`
      })
      .join('')}</div><section class="descpage">
      <div class="pairname">${bars(b.lines)}<h2>${b.name}为${b.nature}</h2></div><b>${b.pin}　${b.verse}　${b.dir}</b>
      <hr><h3>入阵祝福</h3><strong>${blessings[b.index]}</strong>
      <p>每境点亮 2、6 处阵眼时可选辅助，4、8 处各得一只灵匣。</p>
      <small>${g && s ? (g.arena ? '首领结界中暂时无法追踪阵眼。' : maps[g.mapId].flavor + (g.journey.direction(s) === '阵内' ? ' 已在阵内' : '　往' + g.journey.direction(s) + ' · ' + distanceUnits(g.p, s) + ' 米')) : '向远处走就能进入下一境，每境各有八处阵眼。'}</small>
      ${g?.arena ? '' : '<button data-act="track" class="red">追踪' + b.dir + ' · ' + b.name + '阵</button>'}
    </section></div><p class="fine">方位以本境中心为准，罗盘箭头指向你选中的阵眼。</p>`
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
      ['八方地图', '武器 ' + this.save.data.book.length + ' / 64', '天干辅助']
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
