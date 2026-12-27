export type Marks = [number, number, number];
export type Band = "tight" | "even" | "open";
export function band(value: number): Band {
  return value <= -0.6 ? "tight" : value >= 0.6 ? "open" : "even";
}
export function monthlySignals(list: Marks[]) {
  return list.map((row, index) => [
    ...row.map(band),
    !index ? "level" : row[0] - list[index - 1][0] >= 1 ? "up" : row[0] - list[index - 1][0] <= -1 ? "down" : "level",
  ]);
}
export function validatedSignals(input: unknown): string[][] | null {
  if (!Array.isArray(input) || input.length !== 12) return null;
  if (
    !input.every(
      (r) =>
        Array.isArray(r) &&
        r.length === 4 &&
        r.every(
          (x, i) =>
            typeof x === "string" && (i === 3 ? ["up", "level", "down"] : ["open", "even", "tight"]).includes(x),
        ),
    )
  )
    return null;
  return input;
}

// Exhaust each tone's lines before drawing from a shared pool. A run of 12
// identical bands still gets 12 different memories, without inventing a trend.
export function memoryPrompts(values: number[], prompts: string[][], further: string[]) {
  const counts = { tight: 0, even: 0, open: 0 };
  let next = 0;
  return values.map((value) => {
    const tone = band(value);
    const slot = counts[tone]++;
    return prompts[slot]?.[{ tight: 0, even: 1, open: 2 }[tone]] ?? further[next++];
  });
}
