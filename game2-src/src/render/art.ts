import { spiritPainting, heroKeys } from './monsters'

type ImageSource = HTMLCanvasElement | HTMLImageElement

export class Art {
  private portraits = new Map<string, ImageSource>()
  private sprites = new Map<string, ImageSource>()

  async load() {
    const base = import.meta.env.BASE_URL + 'art/'
    const embedded = document.getElementById('embedded-art')?.textContent
    try {
      const files: Record<string, string> = embedded
        ? JSON.parse(embedded)
        : await (await fetch(base + 'manifest.json', { cache: 'no-cache' })).json()
      await Promise.allSettled(
        heroKeys.map(async (key) => {
          const file = files[key]
          if (!file) return
          const im = new Image()
          im.src = embedded ? file : base + file
          await im.decode()
          if (im.naturalWidth > 0) this.portraits.set(key, im)
        }),
      )
    } catch {
      // Missing art, invalid metadata or an offline file can all use the procedural paintings.
    }
  }
  get(key: string): ImageSource {
    key = key.replace(/_full$/, '')
    let picture = this.portraits.get(key)
    if (!picture) {
      picture = spiritPainting(key)
      this.portraits.set(key, picture)
    }
    return picture
  }
  actor(key: string): ImageSource {
    const cached = this.sprites.get(key)
    if (cached) return cached
    const full = this.get(key)
    // Retain full resolution for portraits, cache a smaller anti-aliased version in a fight.
    const height = heroKeys.includes(key) ? 224 : 384
    if (full.height <= height) {
      this.sprites.set(key, full)
      return full
    }
    const scaled = document.createElement('canvas')
    scaled.width = Math.max(1, Math.round((full.width * height) / full.height))
    scaled.height = height
    const ctx = scaled.getContext('2d')!
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(full, 0, 0, scaled.width, scaled.height)
    this.sprites.set(key, scaled)
    return scaled
  }
}
