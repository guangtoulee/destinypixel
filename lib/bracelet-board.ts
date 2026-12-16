import { energyElements, gemstoneLibrary, type EnergyElement } from "./energy-style";

export const beadFits: Record<"female" | "male", Record<number, number[]>> = {
  female: { 8: [20, 21, 22, 23], 10: [17, 18, 19], 12: [15, 16], 14: [13, 14] },
  male: { 8: [22, 23, 24], 10: [18, 19, 20], 12: [16, 17], 14: [14, 15] },
};

export type Bracelet = { style: keyof typeof beadFits; size: number; count: number; ids: string[] };
type Editor = { board: Bracelet; previous: Bracelet[] };
type Edit =
  | { type: "add"; id: string }
  | { type: "remove"; index: number }
  | { type: "fit"; style?: Bracelet["style"]; size?: number; count?: number }
  | { type: "sample" | "clear" | "undo" };

export const startingBoard: Editor = {
  board: { style: "female", size: 10, count: 18, ids: [] }, previous: [],
};

// The nine-bead unit from the public Five Element bracelet guide.
const example = ["lapis", "lapis", "lapis", "clear-quartz", "lapis", "lapis", "lapis", "clear-quartz", "tiger-eye"];
export const stoneById = new Map(gemstoneLibrary.map(stone => [stone.id, stone]));

export function editBracelet(state: Editor, action: Edit): Editor {
  const { board, previous } = state;
  let next: Bracelet;
  switch (action.type) {
    case "undo": {
      const prior = previous.at(-1);
      return prior ? { board: prior, previous: previous.slice(0, -1) } : state;
    }
    case "add":
      if (!stoneById.has(action.id) || board.ids.length >= board.count) return state;
      next = { ...board, ids: [...board.ids, action.id] };
      break;
    case "remove":
      if (!board.ids[action.index]) return state;
      next = { ...board, ids: board.ids.filter((_, index) => index !== action.index) };
      break;
    case "clear":
      if (!board.ids.length) return state;
      next = { ...board, ids: [] };
      break;
    case "sample":
      if (board.ids.length) return state;
      next = { ...board, ids: [...example] };
      break;
    case "fit": {
      const style = action.style ?? board.style;
      const size = action.size ?? board.size;
      const options = beadFits[style][size];
      if (!options) return state;
      const requested = action.count ?? board.count;
      const count = options.includes(requested) ? requested : options[Math.floor(options.length / 2)];
      if (size === board.size && style === board.style && count === board.count) return state;
      next = { style, size, count, ids: board.ids.slice(0, count) };
      break;
    }
  }
  // One undo restores the entire prior layout, even after a resize or clear.
  return { board: next, previous: [...previous.slice(-59), board] };
}

export function countElements(ids: string[]) {
  const totals = Object.fromEntries(energyElements.map(element => [element, 0])) as Record<EnergyElement, number>;
  for (const id of ids) {
    const stone = stoneById.get(id);
    if (stone) totals[stone.element]++;
  }
  return totals;
}

// Position the centres on a circle. Diameter follows the chord between adjacent
// slots so the same number of stones fits both the phone preview and the PNG.
export function beadLayout(count: number) {
  const step = 2 * Math.PI / count;
  const radius = 0.448 / (1 + Math.sin(step / 2));
  const diameter = 2 * radius * Math.sin(step / 2) * .987;
  return Array.from({ length: count }, (_, index) => ({
    x: .5 + radius * Math.sin(index * step),
    y: .5 - radius * Math.cos(index * step),
    diameter,
  }));
}

// Assign the leftover percentage points to the largest fractional remainders
// in a stable order, even for an uneven mix such as 1 + 1 + 1.
export function braceletPalette(ids: string[]) {
  const counts = countElements(ids);
  const total = energyElements.reduce((sum, element) => sum + counts[element], 0);
  const parts = energyElements.map(element => ({
    element,
    value: counts[element],
    percent: total ? Math.floor(100 * counts[element] / total) : 0,
  }));
  if (total) {
    const left = 100 - parts.reduce((sum, p) => sum + p.percent, 0);
    const order = parts.slice().sort((a,b) => (b.value * 100) % total - (a.value * 100) % total);
    for (let i = 0; i < left; i++) order[i].percent++;
  }
  return parts;
}
