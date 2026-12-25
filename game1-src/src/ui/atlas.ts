import { diagram } from './diagram'
import { palaces, layout, palaceName } from '../core/bagua'
import { colors, elements, stems, slots, pillars } from '../core/baziEngine'
import { combos, lessonGroups, notes, tenGod } from '../core/relations'
import type { Game } from '../core/game'
import { maps, distanceUnits } from '../core/routes'
import { names, mobsByTier, elites, bosses, bossesByMap, wavesByMap } from '../entities/bestiary'
import { icon } from './icons'
import { Quiz } from './quiz'
import './atlas.css'

const button = (id: string, txt: string, active = false) =>
  `<button data-act="${id}" class="${active ? 'current' : ''}">${txt}</button>`
const headings = ['八卦方位', '十神与构筑', '干支关系', '妖魔图录', '随堂试炼']
const beasts = [...mobsByTier, elites, bosses]
const tiers = ['小型', '中型', '大型', '精英', '首领']
export const tips: Record<string, string> = {
  hydra: '避开扇形毒息，绕开地上毒潭',
  baihu: '侧移避开扑击，穿过交叉爪痕',
  medusa: '离开绿色凝视区，穿过毒蛇弹幕的间隙',
  taotie: '远离吞噬漩涡，横移避开青铜冲撞',
  thunder: '离开落雷预警圈',
  spider: '避开蛛网的束缚',
  knight: '侧移闪避骑士冲锋',
  manticore: '穿过扇形尾刺的空隙',
  gudiao: '侧移躲开红线俯冲',
  minotaur: '绕出扇形重砸，免疫击退',
  siren: '远离幻影，躲避音波',
  qiongqi: '横向避开扑击',
  cerberus: '穿过火弹间隙',
  golem: '抵抗击退，近身震地',
  wyrm: '离开水柱预警区',
  oni: '避开直线突进',
  kappa: '提防远射',
  warden: '留意蓝色预警线',
  gargoyle: '皮厚，绕行避开合围',
  imp: '成群逼近，留出退路',
  head: '高速近身，侧移拉开身位',
  bat: '贴近追击，注意侧翼',
  wisp: '速度较快，绕圈引群',
  yaksha: '近战伤害较高',
  harpy: '飞行追击，及早拉开距离',
}
export const bars = (lines: string) =>
  '<span class="yao">' +
  [...lines].map((v) => '<i class="' + (v === '1' ? 'yang' : 'yin') + '"></i>').join('') +
  '</span>'
export class Atlas {
  private tab = 0
  private palace = 0
  private group = -1
  private element: number
  private branch: number
  private tier = 3
  private quiz: Quiz
  constructor(private g: Game) {
    this.element = g.hero.stem.el
    this.branch = g.p.index % 12
    this.quiz = new Quiz(g.p.index)
    this.palace = g.journey.points.indexOf(g.journey.tracking!)
    if (this.palace < 0) this.palace = 2
  }
  focusRoute() {
    this.tab = 0
    const pos = this.g.journey.points.indexOf(this.g.journey.tracking!)
    if (pos >= 0) this.palace = pos
  }
  act(code: string) {
    const [prefix, value] = code.split('-')
    if (prefix === 'tab') this.tab = Number(value)
    if (prefix === 'site') this.palace = Number(value)
    if (prefix === 'group') this.group = Number(value)
    if (prefix === 'tier') this.tier = Number(value)
    if (prefix === 'element') this.element = Number(value)
    if (prefix === 'branch') this.branch = Number(value)
    if (prefix === 'diagram') this.group = -1
    if (prefix === 'reset') {
      this.element = this.g.hero.stem.el
      this.branch = this.g.p.index % 12
    }
    if (prefix === 'quiz' && this.quiz.act(code.slice(5))) {
      this.g.guard = true
      this.g.sfx.play('chest')
    }
    if (prefix === 'pin') {
      this.g.journey.beacon = value === 'go' ? this.g.journey.points[this.palace] : undefined
      this.g.setPhase('fight')
    }
  }
  render() {
    const g = this.g
    const main = [
      () => this.map(),
      () => this.gods(),
      () => this.study(),
      () => this.monsters(),
      () => this.quiz.render(),
    ][this.tab]()
    return `<div class="panel atlas">
      <header><h2>干支图鉴</h2><span>${g.hero.name} · 日主${g.hero.stem.name}${elements[g.hero.stem.el]}　/　${maps[g.mapId].name}</span>
      <button class="square" data-act="atlas" title="返回战斗">${icon('close')}</button></header>
      <nav>${headings.map((s, i) => button('tab-' + i, s, this.tab === i)).join('')}</nav>
      <div class="atlasBody">${main}</div>
      <footer><span>传统术数知识与游戏规则　·　战斗已暂停</span>${button('atlas', '返回战斗　M')}</footer></div>`
  }
  private map() {
    const g = this.g,
      q = g.journey,
      spot = q.points[this.palace],
      pal = palaces[this.palace]
    return `<div class="mapPage">
      <section><h3>后天八卦 <small>上北下南　·　点选追踪</small></h3>
      <div class="palaces">${layout
        .map((i) => {
          const b = palaces[i],
            s = q.points[i]
          return `<button data-act="site-${i}" class="${i === this.palace ? 'chosen' : ''}" style="--el:${colors[b.el]}">
        <small>${b.dir} · ${b.num}${q.seals.has(b.num) ? ' ✓' : ''}</small>
        <b>${bars(b.lines)}${b.name}${b.lines ? '' : '宫'}${s.symbol}</b><span>${s.relation}　${b.lines ? b.pin : ''}</span></button>`
        })
        .join('')}</div>
      <strong>${palaceName(pal)} · ${pal.verse}　/　${pal.skill}</strong>
      <p>${spot.law}　${spot.effect}<br>阵眼冷却 70 秒 · ${g.arena ? '已封锁' : q.cooldown(spot) > 0 ? '剩余 ' + Math.ceil(q.cooldown(spot)) + ' 秒' : '可触发'}</p>
      </section>
      <section><h3>${maps[g.mapId].quest} <small>${q.done} / 6　·　集卦 ${q.seals.size} / 8</small></h3>
      <div class="path">${q.steps.map((s, i) => `<div class="${q.done === i ? 'next' : ''}"><em>${i < q.done ? '✓' : '0' + (i + 1)}</em><b>${s.law}</b><span>${s.dir} · ${s.symbol}</span><small>${i < q.done ? '已完成' : distanceUnits(s, g.p) + ' 米'}</small></div>`).join('')}</div>
      <p>${g.arena ? '首领已封锁全图，本局停止寻位。' : q.done === 6 ? '阵眼已解，集齐八卦可额外获得灵匣。' : q.hint + '。第 3、6 步各得一个灵匣。'}</p>
      ${g.arena ? '' : `<div class="routeButtons">${button('pin-clear', '跟随任务')}${button('pin-go', '追踪' + pal.dir + ' · ' + pal.name, true)}</div>`}
      </section>
      </div>`
  }
  private gods() {
    const g = this.g,
      p = g.hero,
      n = notes(p.index)
    const active = combos(g.weapons.map((w) => w.index))
    return `<div class="gods">
      <h3>${p.name} · ${n.nayin} <small>日支藏干 ${n.hidden}　桃花 ${n.peach}　墓库 ${n.vault}</small></h3>
      <p>大运和流年为局内技能。日干${p.stem.name}取象${n.stemImage}，日支${p.branch.name}取象${n.branchImage}。对照日干的五行和阴阳，判断其余天干的十神。</p>
      <div class="ten">${stems.map((s, i) => `<div class="${i === p.index % 10 ? 'me' : ''}"><b style="color:${colors[s.el]}">${s.name}</b><small>${s.polarity}${elements[s.el]}</small><span>${tenGod(p.index, i)}</span></div>`).join('')}</div>
      <h3>六个技能槽 <small>大运每 30 秒强化 8 秒 · 流年每 12 秒追加一轮</small></h3>
      <div class="load">${g.loadout.map((w, i) => `<div><small>${slots[i]}</small><b>${w ? pillars[w.index].name + ' · ' + (i === 2 ? '日主' : tenGod(p.index, w.index)) : '待装备'}</b></div>`).join('')}</div>
      <p>相生提升威力和攻速，最多叠三层。五合威力 +8%，三会范围 +12%，六破削盾 +25%，同类只计一次。三合可展开双领域。</p>
      <div class="links">${active.length ? active.map((c) => `<span title="${c.desc}">${c.kind} · ${c.label}</span>`).join('') : '选择其他干支技能后，在这里查看组合关系。'}</div>
      </div>`
  }
  private study() {
    const choice = lessonGroups[this.group]
    const body =
      this.group < 0
        ? diagram(this.element, this.branch, this.g.p.index)
        : choice.title.startsWith('十神对照')
          ? `<section><h3>${choice.title}</h3><table>${choice.rows
              .map(
                ([a, b]) =>
                  '<tr><th>' +
                  a +
                  '</th>' +
                  b
                    .split(/\s+/u)
                    .map((cell) => '<td>' + cell + '</td>')
                    .join('') +
                  '</tr>',
              )
              .join('')}</table><p>先在左侧找到日干，再沿顶栏找另一柱的天干，交叉处就是十神。</p></section>`
          : `<section><h3>${choice.title}</h3>${choice.rows.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</section>`
    return `<div class="study"><aside>${button('diagram', '图解 · 五行与十二地支', this.group < 0)}${lessonGroups.map((l, i) => button('group-' + i, l.title, this.group === i)).join('')}</aside>${body}</div>`
  }
  private monsters() {
    const id = this.g.mapId
    return `<div class="bestiary">
      <div class="levels">${tiers.map((s, i) => button('tier-' + i, s + ' · ' + beasts[i].length, this.tier === i)).join('')}</div>
      <div class="beasts">${beasts[this.tier].map((key) => `<section><canvas data-pic="${key}"></canvas><div><b>${names[key]}</b><p>${tips[key] ?? '注意走位，避免被包围'}</p></div></section>`).join('')}</div>
      <p>${this.tier === 2 ? '00:18 起大型怪可引发落雷。02:00 双圈，05:00 三圈，横向躲开橙圈。<br>' : ''}${maps[id].name}　${wavesByMap[id].map((k) => k.map((i) => names[i]).join('＋')).join(' → ')} → ${bossesByMap[id].map((i) => names[i]).join(' / ')}</p></div>`
  }
}
