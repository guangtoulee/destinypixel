import {
  branches,
  elements,
  colors,
  pillars,
  branchTarget,
  branchLesson,
  type BranchRule,
} from '../core/baziEngine'

const positions = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const angle = (i * Math.PI * 2) / n
    return { x: 150 + 120 * Math.sin(angle), y: 150 - 120 * Math.cos(angle) }
  })
const elementPoints = positions(5)
const animalPoints = positions(12)
const relations: [BranchRule, string][] = [
  ['clash', '#ff886b'],
  ['harm', '#c994ff'],
  ['punish', '#ff658e'],
  ['union', '#5ef2c0'],
]
type Point = { x: number; y: number }

function line(a: Point, b: Point, col: string, bend = 0, arrow = false, weight = 2) {
  if (a === b) {
    return `<g transform="translate(${a.x} ${a.y}) rotate(${(Math.atan2(a.y - 150, a.x - 150) * 180) / Math.PI})"><path d="M-12,-9 C-72,-65 -72,65 -12,9" stroke="${col}" fill="none" stroke-width="3"/></g>`
  }
  const dx = b.x - a.x,
    dy = b.y - a.y,
    len = Math.hypot(dx, dy)
  const cx = (b.x + a.x) / 2 + (dy / len) * bend,
    cy = (b.y + a.y) / 2 - (dx / len) * bend
  const path = `<path d="M${a.x},${a.y} Q${cx},${cy} ${b.x},${b.y}" fill="none" stroke="${col}" stroke-width="${weight}"/>`
  return arrow
    ? path +
        `<path transform="translate(${(a.x + b.x + 2 * cx) / 4} ${(a.y + b.y + 2 * cy) / 4}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})" d="M8 0L-5 6V-6Z" fill="${col}"/>`
    : path
}
function disk(type: string, points: Point[], select: number, names: readonly string[], lines: string) {
  return `<div class="dial ${type}"><svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="120" fill="#19233350" stroke="#628fbc44"/>${lines}</svg>
  ${points
    .map(({ x, y }, i) => {
      const color = colors[type === 'branch' ? branches[i].el : i]
      return `<button style="left:${x / 3}%;top:${y / 3}%;--col:${color}" aria-pressed="${i === select}" data-act="${type}-${i}">${names[i]}</button>`
    })
    .join('')}</div>`
}
export function diagram(el: number, sign: number, index: number) {
  const wood = elementPoints
    .map((a, i) =>
      [1, 2]
        .map((step) => {
          const other = (i + step) % 5
          const active = i === el || other === el
          return line(
            a,
            elementPoints[other],
            (step === 1 ? '#5ef2c0' : '#ff896f') + (active ? '' : '44'),
            0,
            true,
            active ? 3 : 1.6,
          )
        })
        .join(''),
    )
    .join('')
  const pairs = relations
    .map(([rule, col]) => {
      const other = branchTarget(sign, rule)
      const multi = relations.filter(([key]) => branchTarget(sign, key) === other).length > 1
      return line(
        animalPoints[sign],
        animalPoints[other],
        col,
        multi ? (rule === 'punish' ? 30 : -30) : 0,
        rule === 'punish',
        3,
      )
    })
    .join('')
  const E = (delta: number) => elements[(el + delta) % 5]
  return `<section class="interactive">
  <h3>点选五行或地支 <small>日干起五行，日支查刑冲合害</small><button data-act="reset-dial">回到${pillars[index].name}</button></h3>
  <div class="disks">
    <section>${disk('element', elementPoints, el, elements, wood)}
      <div class="key"><span>相生　${E(4)}生${E(0)} · ${E(0)}生${E(1)}</span><span>相克　${E(3)}克${E(0)} · ${E(0)}克${E(2)}</span></div>
    </section>
    <section>${disk(
      'branch',
      animalPoints,
      sign,
      branches.map((b) => b.name),
      pairs,
    )}
      <div class="key pairs">${relations.map(([key, color]) => `<span style="color:${color}">${branchLesson(sign, key)}</span>`).join('')}</div>
    </section>
  </div>
  <p>五行图沿外圈相生，沿星线相克。地支图以子为北，顺时针排十二支。</p>
  </section>`
}
