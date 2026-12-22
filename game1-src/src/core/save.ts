const key = 'ganzhi.archive.v1'
type Archive = { yuan: number; perks: Record<number, number[]>; mute: boolean }
export const skills = [
  ['基础威力', '每级增加 10% 伤害'],
  ['弹道数量', '每级增加 1 道攻击'],
  ['冷却缩减', '每级减少 5% 冷却时间'],
  ['五行共鸣', '每级提升 25% 相生与三合增幅'],
]
export class Progress {
  data: Archive = { yuan: 0, perks: {}, mute: false }
  persistent = true
  constructor() {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
      if (
        saved &&
        Number.isInteger(saved.yuan) &&
        saved.yuan >= 0 &&
        saved.perks &&
        typeof saved.perks === 'object'
      ) {
        this.data.yuan = saved.yuan
        this.data.mute = !!saved.mute
        for (let i = 0; i < 60; i++)
          if (
            Array.isArray(saved.perks[i]) &&
            saved.perks[i].length === 4 &&
            saved.perks[i].every((x: number) => Number.isInteger(x) && x >= 0 && x <= 5)
          )
            this.data.perks[i] = saved.perks[i]
      }
    } catch {
      this.persistent = false
    }
  }
  save() {
    try {
      localStorage.setItem(key, JSON.stringify(this.data))
      this.persistent = true
    } catch {
      this.persistent = false
    }
  }
  get(i: number) {
    return (this.data.perks[i] ??= [0, 0, 0, 0])
  }
  cost(l: number) {
    return (l + 1) * 3
  }
  buy(i: number, s: number) {
    const row = this.get(i),
      price = this.cost(row[s])
    if (row[s] >= 5 || this.data.yuan < price) return false
    row[s]++
    this.earn(-price)
    return true
  }
  earn(n: number) {
    this.data.yuan += n
    this.save()
  }
}
