import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const out = join(root, 'public', 'art')
const names = [
  'char_dingyou',
  'char_jiazi',
  'char_guimao',
  'char_gengshen',
  'char_yiwei',
  'char_bingwu',
  'char_wuchen',
  'char_renxu',
  'items_2x2',
  'boss_medusa',
  'boss_taotie',
]
const items = ['headphones', 'sunglasses', 'compass_phone', 'spirit_chest']
const manifest = {}
const id = (bytes) => createHash('sha256').update(bytes).digest('hex').slice(0, 16)
await mkdir(out, { recursive: true })

// First match wins. Accept e.g. "char_jiazi .jpeg", mixed case, and the supplied asset directory.
const sources = {}
for (const dir of ['raw_assets', '.', '未命名文件夹']) {
  const entries = await readdir(join(root, dir), { withFileTypes: true }).catch(() => [])
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isFile()) continue
    const key = entry.name
      .trim()
      .toLowerCase()
      .match(/^(.+?)\s*\.(jpe?g|png|webp)$/)?.[1]
    if (names.includes(key)) sources[key] ??= join(root, dir, entry.name)
  }
}

async function save(key, bytes, ext = '.webp') {
  const file = key + ext
  await writeFile(join(out, file), bytes)
  manifest[key] = file + '?v=' + id(bytes)
}

// 4-connected white components. Preserve small, enclosed highlights, such as eyes and buttons.
// Keep a fringe of estimated fractional coverage and remove the original white matte from RGB.
function cutout(data, w, h, source) {
  const suppliedHero = ['d71d63a18ff8aab8', '277da74f96c87813'].includes(source)
  const glow = (i) =>
    source === 'af3992dd37b3d6d5' ||
    (source === 'd71d63a18ff8aab8' && ((i % w) / w < 0.28 || (i % w) / w > 0.63))
  const count = w * h
  const visit = new Uint8Array(count)
  const queue = new Uint32Array(count)
  const fringe = new Uint8Array(count)
  const limit = Math.max(20, Math.round(count * 0.00014))
  for (let i = 0; i < count; i++) {
    const r = data[i * 4],
      g = data[i * 4 + 1],
      b = data[i * 4 + 2]
    const low = Math.min(r, g, b),
      high = Math.max(r, g, b)
    if (data[i * 4 + 3] === 0 || low > 240) visit[i] = 1
    // Remove the neutral ground shadow baked into the original white-background portraits.
    if (suppliedHero && i > count * 0.866 && low > 120 && high - low < 42) visit[i] = 1
  }
  let end = 0
  function test(i) {
    if (visit[i] === 1) {
      visit[i] = 2
      queue[end++] = i
    }
  }
  for (let i = 0; i < count; i++) {
    if (visit[i] !== 1) continue
    end = 0
    test(i)
    let outside = false,
      white = 0
    for (let p = 0; p < end; p++) {
      const j = queue[p],
        x = j % w
      if (j < w || j >= count - w || !x || x === w - 1) outside = true
      if (data[4 * j] > 251 && data[4 * j + 1] > 251 && data[4 * j + 2] > 251) white++
      if (x) test(j - 1)
      if (x !== w - 1) test(j + 1)
      test(j - w)
      test(j + w)
    }
    if (outside || white >= limit) {
      for (let p = 0; p < end; p++) {
        const j = queue[p]
        fringe[j] = 1
        data[j * 4 + 3] = 0
      }
    }
  }
  // Distance to background up to 4 px by breadth-first expansion.
  end = 0
  for (let i = 0; i < count; i++) {
    if (
      !fringe[i] &&
      (fringe[i - 1] === 1 || fringe[i + 1] === 1 || fringe[i - w] === 1 || fringe[i + w] === 1)
    ) {
      fringe[i] = 2
      queue[end++] = i
    }
  }
  for (let p = 0; p < end; p++) {
    const i = queue[p],
      dist = fringe[i] - 1
    if (dist < 4) {
      for (const j of [i - 1, i + 1, i - w, i + w]) {
        if (j >= 0 && j < count && !fringe[j]) {
          fringe[j] = dist + 2
          queue[end++] = j
        }
      }
    }
    const offset = i * 4
    const low = Math.min(data[offset], data[offset + 1], data[offset + 2])
    const alpha = 1 - (glow(i) ? 1 : (5 - dist) / 4) * Math.pow(low / 255, 1.65)
    data[offset + 3] = Math.round(data[offset + 3] * alpha)
    for (let k = 0; k < 3; k++) {
      data[offset + k] = Math.max(0, Math.round(255 - (255 - data[offset + k]) / Math.max(0.01, alpha)))
    }
  }
  // Recover the native glow instead of leaving an opaque pastel rim around the VFX.
  if (source === 'af3992dd37b3d6d5' || source === 'd71d63a18ff8aab8') {
    for (let i = 0; i < count; i++) {
      if (fringe[i] || !glow(i)) continue
      const k = i * 4,
        low = Math.min(data[k], data[k + 1], data[k + 2])
      if (low < 114) continue
      const alpha = 1 - 0.84 * Math.pow((low - 114) / 141, 1.15)
      for (let c = 0; c < 3; c++) data[k + c] = Math.max(0, Math.round(255 - (255 - data[k + c]) / alpha))
      data[k + 3] = Math.round(data[k + 3] * alpha)
    }
  }
}

// Hand-traced contours in a 1200 x 675 coordinate system for the supplied splash paintings.
// A replacement painting gets a centered, softly feathered portal instead of the wrong outline.
const portraits = {
  ba72701fda08ebe3: `M601 139 Q563 125 577 104 Q568 94 559 103 L555 112 L549 114 L550 104 L539 101 Q547 86 579 94 Q594 99 583 119 L593 125 Q579 106 597 82 Q592 70 582 85 L578 76 L573 78 Q580 58 603 72 L608 83 Q607 92 601 96 Q613 81 626 81 Q642 80 636 64 L625 76 L621 67 L616 65 Q627 46 642 58 Q655 68 643 86 Q658 82 662 89 Q646 48 683 57 L694 69 L678 65 L687 77 L675 76 Q662 55 673 94 Q678 106 688 112 Q669 78 709 84 L719 95 L701 93 L710 103 L701 103 Q686 94 698 115 Q699 133 679 130 Q681 142 701 126 Q725 111 740 134 L724 130 L733 145 L722 142 Q715 124 705 144 Q694 154 675 146 Q681 168 695 155 Q711 141 721 159 Q704 151 690 174 Q709 153 728 183 L711 175 L724 192 Q710 191 704 179 L681 182 Q709 176 720 207 L698 206 L688 188 L666 181 L647 159 L646 185 Q683 177 692 211 L720 258 L720 305 Q735 332 719 348 L716 334 L707 349 L706 319 L693 336 Q693 315 708 304 L695 256 L672 223 L652 272 Q669 283 670 316 L699 314 L704 328 L726 308 C876 288 901 475 757 431 C661 397 711 528 551 496 L537 505 Q536 477 610 488 Q639 482 648 466 Q573 478 549 425 Q421 446 446 359 Q467 320 566 327 L602 270 L599 242 L548 283 L536 307 L534 293 L527 311 L519 296 L506 307 Q499 289 538 266 L573 237 L597 197 L611 182 L600 159 L561 190 L558 179 L539 180 Q545 160 579 170 L598 145 L591 142 Q568 165 555 141 L544 141 L534 155 L533 142 L525 140 Q545 117 567 143 L585 136 Z
  M495 377 Q503 354 550 361 L544 369 Z M723 389 L711 366 Q784 332 802 382 Q798 402 748 391 Z M628 399 L650 401 L659 395 Q648 382 628 390 Z`,
  '2f091ddd52dd9a8a': `M385 311 L400 280 L384 277 L406 234 L397 229 L426 171 L429 146 L439 163 L462 147 L430 135 L449 126 L438 125 Q423 101 436 60 Q437 105 465 107 L486 105 L468 102 L495 86 L484 68 L515 73 L509 51 L531 64 Q554 46 533 26 Q555 28 561 68 L559 56 L583 65 L568 45 L601 61 L596 48 L623 71 L616 56 L636 71 L634 41 L662 81 L661 73 L674 104 L672 89 L683 105 L691 89 L696 111 Q725 95 699 64 Q686 44 718 25 Q694 59 729 72 Q765 109 716 142 L728 141 L724 163 L739 174 L751 142 L754 185 L765 202 L761 215 L780 236 L773 265 L784 271 L783 250 L798 290 L805 280 L802 307 L817 357 L837 373 Q860 377 862 406 L840 396 L846 418 L816 404 L818 424 L778 388 L763 401 L744 410 L760 364 L711 302 L692 370 L675 384 L675 403 L659 394 L633 425 L608 397 L582 416 L578 386 L561 390 L558 376 L529 358 L540 347 L507 325 L527 311 L525 289 L475 333 L462 337 L492 427 Q535 438 530 461 L510 455 L516 489 L492 469 L482 496 L452 469 L439 498 L421 431 L386 391 L404 396 L365 350 L380 353 L363 321 L350 384 L334 378 L327 393 L313 378 L301 392 L296 349 L310 282 L325 303 L333 238 Q261 248 277 173 L284 178 L277 146 L293 150 L277 132 L292 132 L253 126 L292 108 L320 119 L326 151 L295 184 Q283 215 324 210 L366 175 L414 157 L420 173 L397 211 Z M381 312 L397 286 L396 306 Z`,
}

async function prepareBoss(key, bytes, extension) {
  await save(key + '_full', bytes, extension)
  const { data, info } = await sharp(bytes)
    .rotate()
    .toColourspace('srgb')
    .resize({ width: 1440, height: 1440, fit: 'inside', withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  const contour = portraits[id(bytes)]
  const width = Math.min(w, Math.round(h * 1.07))
  const shape = contour
    ? `<path d="${contour}" fill-rule="evenodd" fill="white"/>`
    : `<ellipse cx="600" cy="337" rx="${(590 * width) / w}" ry="326" fill="white"/>`
  const svg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="${w}" height="${h}" preserveAspectRatio="none">${shape}</svg>`,
  )
  const mask = await sharp(svg)
    .blur(contour ? 1 : Math.max(0.5, width * 0.045))
    .extractChannel('alpha')
    .raw()
    .toBuffer()
  for (let i = 0; i < w * h; i++) data[i * 4 + 3] = Math.round((data[i * 4 + 3] * mask[i]) / 255)
  await trimAndPack(key, data, w, h, 780)
}

async function trimAndPack(key, data, w, h, max) {
  let l = w,
    t = h,
    r = -1,
    b = -1
  for (let i = 0; i < w * h; i++) {
    if (data[i * 4 + 3] < 45) continue
    const x = i % w,
      y = Math.floor(i / w)
    if (x < l) l = x
    if (x > r) r = x
    if (y < t) t = y
    if (y > b) b = y
  }
  if (r < l) return
  const left = Math.max(0, l - 3),
    top = Math.max(0, t - 3)
  const image = sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left, top, width: Math.min(w, r + 4) - left, height: Math.min(h, b + 4) - top })
    .resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true })
  await save(key, await image.webp({ quality: 94, alphaQuality: 100 }).toBuffer())
}

for (const name of names) {
  const path = sources[name]
  if (!path) continue
  try {
    const bytes = await readFile(path)
    if (name.startsWith('boss_')) {
      await prepareBoss(name.slice(5), bytes, extname(path).trim().toLowerCase())
      continue
    }
    const grid = name === 'items_2x2'
    const oriented = await sharp(bytes)
      .rotate()
      .toColourspace('srgb')
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    const raw = oriented.info
    const w = Math.floor(raw.width / (grid ? 2 : 1)),
      h = Math.floor(raw.height / (grid ? 2 : 1))
    for (const [i, key] of (grid ? items : [name.slice(5)]).entries()) {
      const pixels = await sharp(oriented.data, { raw })
        .extract({ left: (i % 2) * w, top: Math.floor(i / 2) * h, width: w, height: h })
        .raw()
        .toBuffer()
      if (grid || pixels[3] > 240) cutout(pixels, w, h, id(bytes))
      await trimAndPack(key, pixels, w, h, grid ? 280 : 990)
    }
  } catch (error) {
    console.warn(`[素材] ${name} 处理失败，将使用像素替身`, error.message)
  }
}
await writeFile(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2))
console.log('[素材] 已生成', Object.keys(manifest).length, '张图片，其余精灵由 Canvas 绘制')
