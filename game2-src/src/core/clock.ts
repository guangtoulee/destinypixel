import type { Game } from './game'
import type { Point } from './model'

const rates = [1, 1.5, 2, 3] as const

/** 将一帧实际时间换算成战斗时间。选卡、暂停和首领切入均不积攒战斗时间。 */
export class BattleClock {
  private index = 0
  assisting = false
  get rate() {
    return rates[this.index]
  }
  cycle() {
    this.index = (this.index + 1) % rates.length
  }

  advance(game: Game, seconds: number, dir: Point) {
    if (game.phase !== 'fight') {
      if (game.phase === 'cutin') game.update(seconds, dir)
      return
    }
    // 倍速增加每帧模拟次数，保持高速子弹、敌人冲刺和阵眼判定的精度。
    // 预警辅助必须连带位移、攻击、投射物与冷却一同减速。
    this.assisting = game.options.assist && this.rate > 1 && game.ai.assistSeconds > 0
    const duration = seconds * (this.assisting ? 1 : this.rate)
    const steps = Math.max(1, Math.ceil(duration * 60))
    for (let i = 0; i < steps; i++) {
      game.update(duration / steps, dir)
      if (game.phase !== 'fight') break
    }
  }
}
