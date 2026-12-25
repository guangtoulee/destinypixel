import { cp } from 'node:fs/promises'

// Cache the published game art and OFL font before Vite refreshes the release directory.
for (const file of ['art/', 'ink.woff2', 'INK-LICENSE.txt']) {
  await cp(new URL('../../public/game2/' + file, import.meta.url), new URL('../public/' + file, import.meta.url), {
    recursive: true,
  })
}
