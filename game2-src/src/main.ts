import './ui/style.css'
import { Progress } from './core/save'
import { Sfx } from './audio/sfx'
import { Art } from './render/art'
import { Stage } from './render/stage'
import { Interface } from './ui/interface'

async function boot() {
  const art = new Art()
  await art.load()
  const renderer = new Stage(art),
    audio = new Sfx(),
    ui = new Interface(renderer, new Progress(), audio)
  const keys = new Set<string>()
  let prev = performance.now(),
    pointer: number | null = null,
    ox = 0,
    oy = 0
  const drag = { x: 0, y: 0 }
  function release() {
    keys.clear()
    pointer = null
    drag.x = drag.y = 0
    const stick = document.getElementById('stick')
    if (stick) stick.style.display = 'none'
  }
  window.addEventListener('resize', () => renderer.resize())
  window.addEventListener('blur', () => {
    release()
    if (ui.game?.phase === 'fight') ui.game.setPhase('pause')
  })
  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement && e.code !== 'Escape') return
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'ArrowLeft'].includes(e.code)) e.preventDefault()
    if (!e.repeat) {
      audio.unlock()
      keys.add(e.code)
      if (e.target instanceof HTMLButtonElement && e.code === 'Enter') return
      ui.key(e.code)
    }
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  window.addEventListener('contextmenu', (e) => {
    if (ui.game) e.preventDefault()
  })
  window.addEventListener('pointerdown', (e) => {
    audio.unlock()
    if (ui.game?.phase !== 'fight') return
    if (e.button === 2) {
      ui.game.burst()
      return
    }
    if ((e.target as Element).closest('button,#debug') || pointer !== null) return
    pointer = e.pointerId
    ox = e.clientX
    oy = e.clientY
    const stick = document.getElementById('stick')!
    stick.style.cssText =
      'display:block;left:' + (ox / renderer.scale - 55) + 'px;top:' + (oy / renderer.scale - 55) + 'px'
  })
  window.addEventListener('pointermove', (e) => {
    if (pointer !== e.pointerId) return
    const x = (e.clientX - ox) / renderer.scale,
      y = (e.clientY - oy) / renderer.scale
    const r = Math.hypot(x, y)
    drag.x = r > 7 ? x / r : 0
    drag.y = r > 7 ? y / r : 0
    const thumb = document.querySelector<HTMLElement>('#stick i')
    if (thumb) thumb.style.transform = 'translate(' + drag.x * 35 + 'px,' + drag.y * 35 + 'px)'
  })
  const up = (e: PointerEvent) => {
    if (pointer === e.pointerId) release()
  }
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', up)
  const held = (a: string, b: string) => Number(keys.has(a) || keys.has(b))
  function tick(now: number) {
    const dt = Math.min((now - prev) * 0.001, 0.06)
    prev = now
    const g = ui.game
    if (g) {
      g.w = renderer.w
      g.h = renderer.h
      const dir = {
        x: held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + drag.x,
        y: held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp') + drag.y,
      }
      g.clock.advance(g, dt, dir)
      ui.update()
    }
    renderer.draw(now / 1000, g)
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
void boot()
