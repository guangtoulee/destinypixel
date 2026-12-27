import { planetaryPositionsAt } from "@/lib/engines/astrology";
import type { HeavenlyStem } from "@/lib/core/mappings";
import {
  annualBirth,
  annualCalendar,
  year2027TenGod,
  year2027Snapshot,
  type Year2027Input,
} from "@/lib/year2027/model";
import { band, type Marks } from "./signals";

// Editorial reading guide, never a financial estimate or a probability.
// Each column is a metaphor: breathing room, momentum, ease of contact.
const themes: Record<string, Marks> = {
  正财: [2, 1, 0],
  偏财: [1, 1, 1],
  食神: [1, 1, 2],
  伤官: [0, 1, -1],
  正官: [0, 2, 0],
  七杀: [-1, -1, -1],
  比肩: [0, 1, 1],
  劫财: [-2, 0, -1],
  正印: [0, 0, 1],
  偏印: [-1, 0, 0],
};
const branches = "子丑寅卯辰巳午未申酉戌亥";
function branchPair(a?: string, b?: string) {
  if (!a || !b) return 0;
  const x = branches.indexOf(a),
    y = branches.indexOf(b);
  if (x < 0 || y < 0) return 0;
  return (x + y) % 12 === 1 ? 1 : Math.abs(x - y) === 6 ? -1 : 0;
}
const limit = (n: number) => Math.max(-3, Math.min(3, Math.round(n * 10) / 10));
export function replay2026(input: Year2027Input) {
  if (!/^(19[0-9]{2}|20[01][0-9]|202[0-5])-\d\d-\d\d$/.test(input.birthDate)) throw new Error("date");
  const birth = annualBirth(input);
  const master = birth.dayMaster;
  const { pillars } = birth;
  // Use only stable date-only positions. Never fill in a missing hour or calculate a
  // precise natal aspect from a guessed time.
  const natal = birth.utc ? planetaryPositionsAt(new Date(birth.utc), ["Sun", "Venus", "Mars"]) : [];
  const months = annualCalendar(2026).map((month) => {
    const score: Marks = [0, 0, 0];
    const segments = month.baziSegments.map((seg) => {
      const duration =
        (Date.parse(seg.endUtc) - Date.parse(seg.startUtc)) / (Date.parse(month.endUtc) - Date.parse(month.startUtc));
      const god = master ? year2027TenGod(master, seg.monthPillar[0] as HeavenlyStem) : undefined;
      const annual = master ? year2027TenGod(master, seg.yearPillar[0] as HeavenlyStem) : undefined;
      const pair = branchPair(pillars.day?.[1] ?? pillars.year?.[1], seg.monthPillar[1]);
      const work = branchPair(pillars.month?.[1], seg.monthPillar[1]);
      const modifier = [pair * 0.6 + work * 0.4, work, pair];
      for (let i = 0; i < 3; i++)
        score[i] +=
          duration * ((god ? themes[god.name][i] : 0) + (annual ? themes[annual.name][i] * 0.25 : 0) + modifier[i]);
      return {
        from: seg.startUtc,
        term: seg.jie,
        termEn: seg.jieEn,
        month: seg.monthPillar,
        year: seg.yearPillar,
        god: god?.name,
        godEn: god?.nameEn,
        pair,
        work,
      };
    });
    const aspects: string[] = [];
    for (const p of natal) {
      const sun = {
        sign: p.sign,
        signCn: p.signCn,
        longitude: p.longitude,
        longitudeRange: [p.longitude, p.longitude] as [number, number],
      };
      for (const transit of year2027Snapshot(month.snapshotUtc, sun)) {
        const accent =
          transit.aspect === "trine" || transit.aspect === "sextile"
            ? 1
            : transit.aspect === "conjunction" && transit.body === "Jupiter"
              ? 1
              : -1;
        const influence = p.body === "Venus" ? [0.6, 0, 1] : p.body === "Mars" ? [0, 0.8, 0.3] : [0.4, 0.8, 0];
        for (let i = 0; i < 3; i++) score[i] += accent * influence[i];
        aspects.push(transit.body + " " + transit.angle + "° " + p.body);
      }
    }
    const signs = planetaryPositionsAt(new Date(month.snapshotUtc), ["Jupiter", "Saturn"]);
    // For an unknown time, use sign relationships only. A sign boundary is omitted.
    if (input.unknownTime && birth.sun) {
      const natalSign = Math.floor(birth.sun.longitudeRange[0] / 30);
      for (const p of signs) {
        const gap = Math.abs(Math.floor(p.longitude / 30) - natalSign);
        const delta = [2, 4, 8, 10].includes(gap) ? 0.5 : [3, 6, 9].includes(gap) ? -0.5 : 0;
        score[0] += delta;
        score[p.body === "Saturn" ? 1 : 2] += delta;
      }
    }
    return { month: month.month, values: score.map(limit) as Marks, segments, aspects, signs };
  });
  return { months, birth, unknown: !!input.unknownTime };
}
export type Replay = ReturnType<typeof replay2026>;
export function focusMonths(months: Replay["months"], track: number) {
  const values = months.map((m) => m.values[track]);
  const high = Math.max(...values),
    low = Math.min(...values);
  const directions = values.map((x, i) => (i ? x - values[i - 1] : 0));
  const swing = Math.max(...directions.map(Math.abs));
  const pivot = directions.findIndex((n) => Math.abs(n) === swing);
  return {
    easier: values.indexOf(high),
    tighter: values.indexOf(low),
    pivot,
    flat: high - low < 0.8 || band(high) === band(low),
    turn: swing >= 1.3 ? Math.sign(directions[pivot]) : 0,
  };
}
