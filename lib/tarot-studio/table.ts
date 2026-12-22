import { initialTable, randomInt, shuffleDeck, type DeckCard } from "@/lib/celestial/tarot";

export type Mode = "today" | "three" | "free";
export type Piece = DeckCard & { slot: number; up: boolean; x: number; y: number };
export type Board = { mode: Mode; deck: DeckCard[]; placed: Piece[] };
export type Entry = { id: string; at: number; mode: Mode; placed: Piece[]; question: string; notes: string };
export type Point = { x: number; y: number };
export const limits = { today: 1, three: 3, free: 78 };
const original = initialTable().deck;
const ids = new Set(original.map((c) => c.id));
export const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(n, hi));
export const wrap = (i: number, count: number) => (count ? ((i % count) + count) % count : 0);
export function begin(mode: Mode): Board {
  return { mode, deck: shuffleDeck(original, true), placed: [] };
}
export function mix(board: Board) {
  return { ...board, deck: shuffleDeck(board.deck, true) };
}
export function cut(board: Board, at: number) {
  if (!Number.isInteger(at) || at <= 0 || at >= board.deck.length) return board;
  return { ...board, deck: board.deck.slice(at).concat(board.deck.slice(0, at)) };
}
export function firstEmpty(board: Board) {
  for (let i = 0; i < limits[board.mode]; i++) {
    if (!board.placed.some((p) => p.slot === i)) return i;
  }
  return -1;
}
// x and y are fractions of the travel available to a card, not viewport pixels.
export function position(i: number): Point {
  return { x: [0.08, 0.5, 0.92][i % 3], y: [0.18, 0.74, 0.46][Math.floor(i / 3) % 3] };
}
export function deal(board: Board, index: number, slot: number, point?: Point): Board {
  const card = board.deck[index];
  if (!card || !Number.isInteger(slot) || slot < 0 || slot >= limits[board.mode]) return board;
  const existing = board.placed.find((c) => c.slot === slot);
  const deck = board.deck.filter((c) => c !== card);
  if (existing) deck.push({ id: existing.id, reversed: existing.reversed });
  const { x, y } = point ?? position(slot);
  const piece = { ...card, slot, up: false, x: clamp(x), y: clamp(y) };
  return { ...board, deck, placed: [...board.placed.filter((c) => c.slot !== slot), piece] };
}
export function move(board: Board, id: string, slot: number, point?: Point): Board {
  const from = board.placed.find((c) => c.id === id);
  if (!from || slot < 0 || !Number.isInteger(slot) || slot >= limits[board.mode]) return board;
  if (board.mode === "free" && point)
    return {
      ...board,
      placed: [...board.placed.filter((c) => c.id !== id), { ...from, x: clamp(point.x), y: clamp(point.y) }],
    };
  if (slot === from.slot || board.mode === "free") return board;
  return {
    ...board,
    placed: board.placed.map((c) =>
      c === from ? { ...c, slot } : c.slot === slot ? { ...c, slot: from.slot } : c,
    ),
  };
}
export function lift(board: Board, id: string): Board {
  const card = board.placed.find((p) => p.id === id);
  if (!card) return board;
  return {
    ...board,
    deck: [...board.deck, { id, reversed: card.reversed }],
    placed: board.placed.filter((p) => p.id !== id),
  };
}
export function reveal(board: Board, id?: string): Board {
  return { ...board, placed: board.placed.map((c) => (!id || c.id === id ? { ...c, up: true } : c)) };
}
export function sorted(board: Pick<Board, "placed" | "mode">) {
  return board.mode === "free" ? board.placed : [...board.placed].sort((a, b) => a.slot - b.slot);
}
export function makeEntry(board: Board, question: string, notes: string): Entry {
  const at = Date.now();
  return {
    mode: board.mode,
    placed: sorted(board),
    at,
    id: at + "-" + randomInt(1_000_000_000),
    question: question.trim(),
    notes: notes.trim(),
  };
}

export const entryPrefix = "dp:studio:journal:1:";
export const draftKey = "dp:studio:session:1";
export const muteKey = "dp:studio:muted";
function isCard(c: DeckCard) {
  return c && ids.has(c.id) && typeof c.reversed === "boolean";
}
function validSet(mode: Mode, placed: Piece[]) {
  return (
    typeof mode === "string" &&
    Object.hasOwn(limits, mode) &&
    Array.isArray(placed) &&
    placed.length <= limits[mode] &&
    placed.every(
      (c) =>
        isCard(c) &&
        typeof c.up === "boolean" &&
        Number.isInteger(c.slot) &&
        c.slot >= 0 &&
        c.slot < limits[mode] &&
        [c.x, c.y].every((v) => Number.isFinite(v) && v >= 0 && v <= 1),
    ) &&
    new Set(placed.map((c) => c.slot)).size === placed.length &&
    new Set(placed.map((c) => c.id)).size === placed.length
  );
}
export function readEntries(storage: Storage): Entry[] {
  const rows: Entry[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(entryPrefix)) continue;
    const raw = storage.getItem(key);
    try {
      const r = JSON.parse(raw || "null") as Entry;
      if (
        r &&
        typeof r.id === "string" &&
        key === entryPrefix + r.id &&
        Number.isFinite(new Date(r.at).valueOf()) &&
        typeof r.at === "number" &&
        typeof r.notes === "string" &&
        typeof r.question === "string" &&
        validSet(r.mode, r.placed) &&
        r.placed.length
      )
        rows.push(r);
    } catch {
      /* Skip an unreadable record without deleting the rest of the journal. */
    }
  }
  return rows.sort((a, b) => b.at - a.at);
}
export function restore(raw: string | null): { board: Board; question: string; notes: string } | null {
  if (!raw) return null;
  try {
    const draft = JSON.parse(raw);
    const b: Board = draft.board;
    if (
      b &&
      typeof draft.question === "string" &&
      typeof draft.notes === "string" &&
      validSet(b.mode, b.placed) &&
      Array.isArray(b.deck) &&
      b.deck.every(isCard) &&
      b.placed.length + b.deck.length === ids.size &&
      new Set([...b.placed, ...b.deck].map((c) => c.id)).size === ids.size
    )
      return draft;
  } catch {
    /* Missing or older draft. */
  }
  return null;
}
