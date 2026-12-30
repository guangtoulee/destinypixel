import assert from "node:assert/strict";
import { test } from "node:test";
import { castBeijingTime, CastInputError, castManualLines } from "./cast";
import { buildNajia } from "./najia";

const time = "2026-12-30T11:00:00";
const yu = castManualLines([8, 8, 8, 7, 8, 6]);

test("雷地豫 → 火地晋: hidden parent, host and counterpart, one moving line, month clash with day support", () => {
  assert.deepEqual([yu.base.number, yu.changed.number, yu.movingLines], [16, 35, [6]]);
  const chart = buildNajia(yu, time);
  assert.deepEqual(chart.pillars, { year: "丙午", month: "庚子", day: "戊寅", hour: "戊午" });
  assert.equal(chart.xunkong, "申酉");
  assert.deepEqual([chart.palace, chart.palaceElement, chart.generation], ["震", "木", "一世"]);
  assert.deepEqual([chart.shi, chart.ying, chart.shiYing], [1, 4, "ying-generates"]);
  assert.deepEqual(chart.lines.map(l => [l.index, l.spirit, l.kin, l.ganzhi, l.element, l.role]), [
    [1, "勾陈", "妻财", "乙未", "土", "世"],
    [2, "螣蛇", "子孙", "乙巳", "火", null],
    [3, "白虎", "兄弟", "乙卯", "木", null],
    [4, "玄武", "子孙", "庚午", "火", "应"],
    [5, "青龙", "官鬼", "庚申", "金", null],
    [6, "朱雀", "妻财", "庚戌", "土", null],
  ]);
  assert.deepEqual(chart.lines.map(l => l.hidden?.ganzhi), ["庚子", undefined, undefined, undefined, undefined, undefined]);
  assert.equal(chart.lines[0].hidden?.kin, "父母");
  assert.equal(chart.lines[3].monthBreak, true);
  assert.equal(chart.lines[3].daySupport, true);
  assert.equal(chart.lines[4].empty, true);
  assert.equal(chart.lines[4].dayClash, true);
  assert.deepEqual(chart.lines[5].changed, {
    ganzhi: "己巳", kin: "子孙", element: "火", empty: false,
    dayClash: false, daySupport: true, monthBreak: false,
  });
});

// Independent King Wen order within each palace, from pure through returning soul.
// The last column checks each doubled trigram's six bottom-up assignments.
const palaces = [
  ["乾", [1, 44, 33, 12, 20, 23, 35, 14], "甲子甲寅甲辰壬午壬申壬戌"],
  ["坎", [29, 60, 3, 63, 49, 55, 36, 7], "戊寅戊辰戊午戊申戊戌戊子"],
  ["艮", [52, 22, 26, 41, 38, 10, 61, 53], "丙辰丙午丙申丙戌丙子丙寅"],
  ["震", [51, 16, 40, 32, 46, 48, 28, 17], "庚子庚寅庚辰庚午庚申庚戌"],
  ["巽", [57, 9, 37, 42, 25, 21, 27, 18], "辛丑辛亥辛酉辛未辛巳辛卯"],
  ["离", [30, 56, 50, 64, 4, 59, 6, 13], "己卯己丑己亥己酉己未己巳"],
  ["坤", [2, 24, 19, 11, 34, 43, 5, 8], "乙未乙巳乙卯癸丑癸亥癸酉"],
  ["兑", [58, 47, 45, 31, 39, 15, 62, 54], "丁巳丁卯丁丑丁亥丁酉丁未"],
] as const;

const staticFigures = Array.from({ length: 64 }, (_, n) =>
  castManualLines(Array.from({ length: 6 }, (_, i) => (n >> i) & 1 ? 7 : 8)),
);

test("all 64 figures agree with the eight-palace chart, hidden signs only supply missing relatives", () => {
  const relations = new Set();
  for (const cast of staticFigures) {
    const chart = buildNajia(cast, time);
    const [name, numbers, pure] = palaces.find(([, ns]) => ns.some(n => n === cast.base.number))!;
    const slot = numbers.findIndex(n => n === cast.base.number);
    assert.equal(chart.palace, name);
    assert.equal(chart.generation, ["本宫", "一世", "二世", "三世", "四世", "五世", "游魂", "归魂"][slot]);
    assert.equal(chart.shi, [6, 1, 2, 3, 4, 5, 4, 3][slot]);
    assert.equal(Math.abs(chart.ying - chart.shi), 3);
    assert.equal(chart.lines[chart.shi - 1].role, "世");
    assert.equal(chart.lines[chart.ying - 1].role, "应");
    relations.add(chart.shiYing);
    if (slot === 0) assert.equal(chart.lines.map(l => l.ganzhi).join(""), pure);
    const relatives = new Set(chart.lines.map(l => l.kin));
    for (const [i, { hidden }] of chart.lines.entries()) {
      if (!hidden) continue;
      assert.equal(hidden.ganzhi, pure.slice(2 * i, 2 * i + 2));
      assert.ok(!relatives.has(hidden.kin));
      relatives.add(hidden.kin);
    }
    assert.equal(relatives.size, 5);
  }
  assert.equal(relations.size, 5);
});

test("all 4096 casts transform only moving lines and preserve original palace kin", () => {
  const figures = new Map(staticFigures.map(c => [c.base.number, buildNajia(c, time)]));
  for (let n = 0; n < 4096; n++) {
    const cast = castManualLines(Array.from({ length: 6 }, (_, i) => 6 + ((n >> (2 * i)) & 3)));
    const chart = buildNajia(cast, time);
    const base = figures.get(cast.base.number)!;
    const changed = figures.get(cast.changed.number)!;
    const pure = figures.get(palaces.find(([key]) => key === base.palace)![1][0])!;
    for (const [i, line] of chart.lines.entries()) {
      assert.equal(line.ganzhi, base.lines[i].ganzhi);
      if (line.value === 7 || line.value === 8) {
        assert.equal(line.changed, null);
        continue;
      }
      assert.equal(line.changed?.ganzhi, changed.lines[i].ganzhi);
      assert.equal(line.changed?.kin, pure.lines.find(l => l.element === changed.lines[i].element)!.kin);
    }
  }
});

test("day voids and six spirits cycle over all sixty stem-branch pairs", () => {
  const first = ["青龙", "青龙", "朱雀", "朱雀", "勾陈", "螣蛇", "白虎", "白虎", "玄武", "玄武"];
  // 2000-01-07 is a 甲子 day.
  for (let i = 0; i < 60; i++) {
    const clock = new Date(Date.UTC(2000, 0, 7 + i, 12)).toISOString().slice(0, 19);
    const chart = buildNajia(yu, clock);
    assert.equal(chart.xunkong, ["戌亥", "申酉", "午未", "辰巳", "寅卯", "子丑"][Math.floor(i / 10)]);
    assert.equal(chart.lines[0].spirit, first[i % 10]);
    assert.equal(new Set(chart.lines.map(l => l.spirit)).size, 6);
  }
});

test("fixed Beijing solar-term boundaries are independent from lunar-year casting arithmetic", () => {
  const before = "2024-02-04T16:27:06";
  const after = "2024-02-04T16:27:07";
  assert.equal(castBeijingTime(before).calendar.yearBranchName, "卯");
  assert.equal(castBeijingTime(after).calendar.yearBranchName, "卯");
  assert.deepEqual(buildNajia(yu, before).pillars, { year: "癸卯", month: "乙丑", day: "戊戌", hour: "庚申" });
  assert.deepEqual(buildNajia(yu, after).pillars, { year: "甲辰", month: "丙寅", day: "戊戌", hour: "庚申" });
});

test("late Zi keeps the civil day until midnight, including voids and spirits", () => {
  const late = buildNajia(yu, "2000-01-16T23:59:59");
  const early = buildNajia(yu, "2000-01-17T00:00:00");
  assert.deepEqual([late.pillars.day, late.pillars.hour, late.xunkong, late.lines[0].spirit],
    ["癸酉", "甲子", "戌亥", "玄武"]);
  assert.deepEqual([early.pillars.day, early.pillars.hour, early.xunkong, early.lines[0].spirit],
    ["甲戌", "甲子", "申酉", "青龙"]);
});

test("reject impossible wall clocks, offsets and out-of-range dates instead of normalizing", () => {
  for (const invalid of ["2026-02-29T00:00:00", "2026-12-30T24:00:00", "2026-12-30T13:00:00Z",
    "1899-12-31T23:59:59", "2101-01-01T00:00:00"]) {
    assert.throws(() => buildNajia(yu, invalid), CastInputError);
  }
});
