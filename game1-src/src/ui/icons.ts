const icons: Record<string, string> = {
  volume: '<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
  mute: '<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2.2q-2 1.3-2 3M12 17v.2"/>',
  book: '<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14M5 9h4M5 12h4M15 9h4M15 12h4"/>',
  screen: '<path d="M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5"/>',
  close: '<path d="M5 5l14 14M19 5 5 19"/>',
  gem: '<path fill="#3289aa" stroke="#82ffff" d="m12 1 8 9-8 13L4 10Z"/><path fill="#a4ffff" d="M12 1v13l-8-4Z"/><path stroke="#36ffff" fill="#135c92" d="M4 10l8 13v-9l8-4"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2"/>',
  up: '<path d="m4 12 8-8 8 8m-16 7 8-8 8 8"/>',
  check: '<path d="m5 12 5 5 10-11" stroke-width="3"/>',
  arrow: '<path d="m9 5 7 7-7 7"/>',
  gear: '<path d="m12 2 9 5v10l-9 5-9-5V7Z"/><path d="m8 12 4-5 4 5-4 5Z"/><path d="M12 2v5m0 10v5M3 7l5 5-5 5M21 7l-5 5 5 5"/>',
  pin: '<circle cx="12" cy="10" r="2.7"/><path d="M12 22C9 19 4.5 14 4.5 10a7.5 7.5 0 1 1 15 0C19.5 14 15 19 12 22Z"/>',
  fast: '<path d="M3 5l8 7-8 7zM13 5l8 7-8 7z" fill="currentColor" stroke-width="1.3"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  debug: '<path d="m3 6 6 6-6 6m8 0h10"/>',
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  blade:
    '<path d="m3 21 6-6M5 12l7 7m-5-5L17 4l4-1-1 4-10 10M3 3l4 1 3 3-3 3-3-3Zm11 14 3-3 2-2m-4 3 6 6"/>',
  flame:
    '<path d="M12 22C3 21 2 12 8 7q0 4 2 4 4-4 2-10 7 4 8 12c0 4-3 9-8 9Z"/><path d="M11 21q-4-3 1-8 5 4 2 8"/>',
  grow: '<path d="M5 20Q2 4 21 3q0 18-16 17Zm-2 2 13-13"/>',
  slash: '<path d="M2 16Q16 15 22 2 18 20 2 16ZM7 21q9-1 14-9"/>',
  rune: '<path d="m4 3 13 2-2 16-13-2Z M7 7l6 1-5 4 4 1-4 3m12-9 1 12h-3"/>',
  lightning: '<path d="M14 2 4 14h7l-1 8 10-12h-7Z"/>',
  compass: '<circle cx="12" cy="12" r="8"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M12 6l4 6-4 6-4-6Z"/>',
}
export const icon = (key: string, size = 20) =>
  '<svg width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
  icons[key] +
  '</svg>'
export const weaponIcon = (i: number, size = 26) =>
  icon(
    ['grow', 'grow', 'flame', 'blade', 'gear', 'compass', 'slash', 'blade', 'lightning', 'rune'][i % 10],
    size,
  )
