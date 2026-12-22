import { cp } from 'node:fs/promises'

// The website stores processed images once, alongside the playable release.
await cp(new URL('../../public/game1/art/', import.meta.url), new URL('../public/art/', import.meta.url), {
  recursive: true,
})
