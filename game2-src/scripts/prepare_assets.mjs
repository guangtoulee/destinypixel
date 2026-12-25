import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
const manifest = {}
await mkdir('public/art', { recursive: true })
for (const [file, keys] of [
  ['sky', ['qian', 'dui', 'li', 'zhen']],
  ['earth', ['xun', 'kan', 'gen', 'kun']],
]) {
  const buffer = await readFile('sheets/' + file + '.png')
  const { width, height } = await sharp(buffer).metadata()
  const w = width / 2,
    cut = Math.round(height * 0.496)
  for (const [i, key] of keys.entries()) {
    const left = (i % 2) * w,
      top = i < 2 ? 0 : cut
    const data = await sharp(buffer)
      .extract({ left, top, width: w, height: i < 2 ? cut : height - cut })
      .webp({ quality: 95, alphaQuality: 96 })
      .toBuffer()
    manifest[key] = key + '.webp?v=' + createHash('sha256').update(data).digest('hex').slice(0, 12)
    await writeFile('public/art/' + key + '.webp', data)
  }
}
await writeFile('public/art/manifest.json', JSON.stringify(manifest, null, 2))
