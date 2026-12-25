const key = 'bagua.archive.v1'
export const skills = [
  ['威力', '每级伤害提高 10%'],
  ['招数', '多打一发，重拳与地震增威扩围'],
  ['攻速', '每级缩短 5% 冷却'],
  ['进化', '每级进化伤害提高 10%'],
]
export class Progress {
  data: { yuan: number; mute: boolean; book: number[]; perks: Record<number, number[]> } = {
    yuan: 0,
    mute: false,
    book: [],
    perks: {},
  }
  persistent = true
  constructor() {
    try {
      const d = JSON.parse(localStorage.getItem(key) ?? 'null')
      if (!d) return
      this.data.yuan = Number.isSafeInteger(d.yuan) && d.yuan >= 0 ? d.yuan : 0
      this.data.mute = !!d.mute
      if (Array.isArray(d.book))
        this.data.book = [
          ...new Set<number>(d.book.filter((v: number) => Number.isInteger(v) && v > 0 && v <= 64)),
        ]
      for (let i = 0; i < 8; i++) {
        const row = d.perks?.[i]
        if (
          Array.isArray(row) &&
          row.length === 4 &&
          row.every((v) => Number.isInteger(v) && v >= 0 && v <= 5)
        )
          this.data.perks[i] = row
      }
    } catch {
      this.persistent = false
    }
  }
  get golden() {
    return [1, 2, 29, 30, 51, 52, 57, 58].every((n) => this.data.book.includes(n))
  }
  save() {
    try {
      localStorage.setItem(key, JSON.stringify(this.data))
      this.persistent = true
    } catch {
      this.persistent = false
    }
  }
  record(no: number) {
    if (this.data.book.includes(no)) return false
    this.data.book.push(no)
    this.save()
    return true
  }
  get(i: number) {
    return (this.data.perks[i] ??= [0, 0, 0, 0])
  }
  cost(l: number) {
    return 3 * (l + 1)
  }
  earn(n: number) {
    this.data.yuan += n
    this.save()
  }
  buy(i: number, s: number) {
    const row = this.get(i),
      price = this.cost(row[s])
    if (row[s] >= 5 || price > this.data.yuan) return false
    row[s]++
    this.earn(-price)
    return true
  }
}
