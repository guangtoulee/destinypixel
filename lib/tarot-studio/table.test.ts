import assert from "node:assert/strict";
import test from "node:test";
import { initialTable } from "@/lib/celestial/tarot";
import {
  begin,
  cut,
  deal,
  draftKey,
  entryPrefix,
  firstEmpty,
  lift,
  makeEntry,
  mix,
  move,
  readEntries,
  restore,
  reveal,
  sorted,
  wrap,
  type Board,
} from "./table";

const ids = initialTable()
  .deck.map((card) => card.id)
  .sort();

function checkDeck(board: Board) {
  assert.equal(ids.length, 78);
  assert.deepEqual([...board.deck, ...board.placed].map((card) => card.id).sort(), ids);
  assert.equal(new Set(board.placed.map((card) => card.slot)).size, board.placed.length);
}

function memoryStorage(): Storage {
  const rows = new Map<string, string>();
  return {
    get length() {
      return rows.size;
    },
    key: (i: number) => [...rows.keys()][i] ?? null,
    getItem: (key: string) => rows.get(key) ?? null,
    setItem: (key: string, value: string) => {
      rows.set(key, value);
    },
    removeItem: (key: string) => {
      rows.delete(key);
    },
    clear: () => rows.clear(),
  };
}

test("a shuffle rerolls orientations only in the remaining deck, and a cut rotates it intact", (t) => {
  // Drive both sides of the orientation draw without flaky probability thresholds.
  let bit = 0;
  t.mock.method(globalThis.crypto, "getRandomValues", (bytes: Uint32Array) => bytes.fill(bit));
  const board = reveal(deal(begin("three"), 12, 1));
  const prior = structuredClone(board);
  assert.ok(board.deck.every((card) => !card.reversed));
  bit = 1;
  const shuffled = mix(board);
  assert.notDeepEqual(
    shuffled.deck.map((c) => c.id),
    prior.deck.map((c) => c.id),
  );
  assert.ok(shuffled.deck.every((card) => card.reversed));
  assert.deepEqual(shuffled.placed, prior.placed);
  assert.deepEqual(board, prior);
  const rotated = cut(shuffled, 28);
  assert.deepEqual(rotated.deck, [...shuffled.deck.slice(28), ...shuffled.deck.slice(0, 28)]);
  assert.deepEqual(rotated.placed, prior.placed);
  checkDeck(rotated);
  for (const n of [-1, 0, 1.25, 77, 78]) assert.deepEqual(cut(shuffled, n), shuffled);
});

test("a daily draw occupies one slot, a replacement returns the old card, and lifting frees it", () => {
  const fresh = begin("today");
  const card = fresh.deck[66];
  const board = deal(fresh, 66, 0);
  assert.equal(board.placed[0].id, card.id);
  assert.equal(firstEmpty(board), -1);
  assert.deepEqual(deal(board, 0, 1), board);
  assert.deepEqual(deal(board, 77, 0), board);
  const next = deal(reveal(board), 31, 0);
  assert.equal(next.placed[0].id, board.deck[31].id);
  assert.equal(next.placed[0].up, false);
  assert.deepEqual(next.deck.at(-1), card);
  checkDeck(next);
  const empty = lift(next, next.placed[0].id);
  assert.equal(firstEmpty(empty), 0);
  assert.deepEqual(empty.placed, []);
  checkDeck(empty);
});

test("guided slots move and swap by card ID without changing orientation or turning a card back over", () => {
  const board = deal(deal(begin("three"), 4, 2), 10, 0);
  const [a, b] = board.placed;
  assert.equal(firstEmpty(board), 1);
  const oneUp = reveal(board, a.id);
  assert.deepEqual(
    oneUp.placed.map((c) => c.up),
    [true, false],
  );
  assert.deepEqual(reveal(oneUp, a.id), oneUp);
  const moved = move(oneUp, b.id, 1);
  assert.equal(firstEmpty(moved), 0);
  const swapped = move(moved, a.id, 1);
  assert.deepEqual(sorted(swapped), [
    { ...a, slot: 1, up: true },
    { ...b, slot: 2 },
  ]);
  assert.deepEqual(swapped.deck, board.deck);
  assert.deepEqual(move(swapped, "absent", 0), swapped);
  assert.deepEqual(move(swapped, a.id, 3), swapped);
  const full = reveal(deal(swapped, 0, firstEmpty(swapped)));
  assert.deepEqual(
    sorted(full).map((c) => c.slot),
    [0, 1, 2],
  );
  assert.ok(full.placed.every((c) => c.up));
  assert.ok(board.placed.every((c) => !c.up));
  checkDeck(full);
});

test("free placement clamps travel, preserves the slot and raises the moving card to the top", () => {
  const board = deal(deal(begin("free"), 1, 0, { x: 0.3, y: 0.4 }), 3, 1);
  const [a, b] = board.placed;
  assert.deepEqual([a.x, a.y], [0.3, 0.4]);
  const moved = move(board, a.id, 0, { x: 2, y: -0.1 });
  assert.deepEqual(sorted(moved), [b, { ...a, x: 1, y: 0 }]);
  assert.deepEqual(makeEntry(moved, "", "").placed, sorted(moved));
  checkDeck(moved);
});

test("an exhausted free deck and a partially revealed spread survive a session round trip", () => {
  let all = begin("free");
  for (let i = 0; i < 78; i++) all = deal(all, wrap(-1, all.deck.length), firstEmpty(all));
  assert.equal(all.deck.length, 0);
  assert.equal(firstEmpty(all), -1);
  assert.equal(wrap(5, 0), 0);
  assert.deepEqual(deal(all, 0, 0), all);
  checkDeck(all);
  const storage = memoryStorage();
  const spread = deal(reveal(deal(begin("three"), 3, 1)), 7, 2);
  for (const board of [begin("today"), all, spread]) {
    const draft = { board, question: "A question?", notes: "  想法\n第二行  " };
    storage.setItem(draftKey, JSON.stringify(draft));
    assert.deepEqual(restore(storage.getItem(draftKey)), draft);
    assert.deepEqual(readEntries(storage), []);
  }
});

test("journal keeps the question, multiline notes, ordered cards and timestamp independently of later moves", () => {
  const storage = memoryStorage();
  const board = reveal(deal(deal(deal(begin("three"), 0, 2), 2, 1), 1, 0));
  const start = Date.now();
  const saved = makeEntry(board, "  Next step? ", " 筆記\n第二行 ");
  assert.ok(saved.at >= start && saved.at <= Date.now());
  assert.equal(saved.question, "Next step?");
  assert.equal(saved.notes, "筆記\n第二行");
  const original = structuredClone(sorted(board));
  const moved = move(board, saved.placed[0].id, 2);
  assert.notDeepEqual(sorted(moved), original);
  assert.deepEqual(saved.placed, original);
  assert.equal(Object.hasOwn(saved, "deck"), false);
  const prior = { ...saved, at: saved.at - 1000, id: "prior" };
  storage.setItem(entryPrefix + prior.id, JSON.stringify(prior));
  storage.setItem(entryPrefix + saved.id, JSON.stringify(saved));
  storage.setItem("another-app", JSON.stringify(prior));
  assert.deepEqual(readEntries(storage), [saved, prior]);
  storage.removeItem(entryPrefix + saved.id);
  assert.deepEqual(readEntries(storage), [prior]);
  assert.ok(storage.getItem("another-app"));
});

test("unreadable rows are skipped independently, and malformed positions cannot resume", () => {
  const storage = memoryStorage();
  const board = deal(deal(begin("three"), 0, 0), 1, 1);
  const [a, b] = board.placed;
  const valid = makeEntry(board, "", "");
  const damaged = [
    { mode: "other" },
    { mode: ["three"] },
    { mode: "today" },
    { placed: null },
    { placed: [a, { ...b, slot: a.slot }] },
    { placed: [a, { ...b, id: a.id }] },
    ...[
      { x: -1 },
      { y: 1.1 },
      { x: null },
      { slot: 3 },
      { slot: 0.5 },
      { id: "unknown" },
      { reversed: "false" },
      { up: 1 },
    ].map((p) => ({ placed: [a, { ...b, ...p }] })),
  ];
  for (const patch of damaged) {
    assert.equal(restore(JSON.stringify({ board: { ...board, ...patch }, question: "", notes: "" })), null);
  }
  storage.setItem(entryPrefix + "bad", "{");
  storage.setItem(entryPrefix + "mismatched", JSON.stringify(valid));
  storage.setItem(entryPrefix + valid.id, JSON.stringify(valid));
  [...damaged, { at: "0" }, { at: 1e20 }, { notes: null }, { question: [] }, { placed: [] }].forEach(
    (patch, i) => {
      const id = "invalid-" + i;
      storage.setItem(entryPrefix + id, JSON.stringify({ ...valid, ...patch, id }));
    },
  );
  const count = storage.length;
  assert.deepEqual(readEntries(storage), [valid]);
  assert.equal(storage.length, count);
});

test("session restore checks the full deck against the cards on the table", () => {
  const board = deal(begin("today"), 13, 0);
  const session = { board, question: "", notes: "" };
  for (const raw of [null, "", "{", "null", "{}", JSON.stringify({ ...session, notes: [] })]) {
    assert.equal(restore(raw), null);
  }
  const tail = board.deck.slice(1);
  for (const deck of [
    null,
    tail,
    [board.placed[0], ...tail],
    [tail[0], ...tail],
    [{ id: "missing", reversed: true }, ...tail],
  ]) {
    assert.equal(restore(JSON.stringify({ ...session, board: { ...board, deck } })), null);
  }
});
