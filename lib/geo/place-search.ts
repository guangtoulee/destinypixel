import type { ReportLocale } from "../report-i18n";
import { cities, cityDisplayName, type City } from "./cities";
import { placeKey, presetIds, shardFor, type PlaceRow } from "./place-key";
import manifest from "./places-manifest.json";

export type PlaceValue = { text: string; city?: City; area?: string; manual?: boolean };
export type PlaceChoice = PlaceValue & { city: City; area: string };
export type PlaceResults = { items: PlaceChoice[]; unique?: PlaceChoice; ambiguous: boolean; more: boolean };
const splits = new Set(manifest.split);
const names = new Map<string, Intl.DisplayNames>();
const clocks = {
  zh: ["北京时间", "新疆时间"], "zh-TW": ["北京時間", "新疆時間"],
  en: ["Beijing time", "Xinjiang time"], ru: ["Пекинское время", "Синьцзянское время"],
};

function country(code: string, locale: ReportLocale) {
  if (typeof Intl.DisplayNames !== "function") return code;
  let table = names.get(locale);
  if (!table) {
    table = new Intl.DisplayNames([locale], { type: "region" });
    names.set(locale, table);
  }
  return table.of(code) || code;
}

export function placePath(text: string) {
  const key = placeKey(text);
  return key ? `/places/${manifest.version}/${shardFor(key, splits)}.json` : "";
}

function distinct(...values: string[]) {
  return [...new Set(values.filter(Boolean))];
}

function choices(row: PlaceRow, locale: ReportLocale): PlaceChoice[] {
  const [id, name, zh, tw, ru, area, areaZh, areaRu, cc, latitude, longitude, timezone, , areaTw] = row;
  const preset = cities.find(c => c.id === presetIds[id]);
  const local = locale === "ru" ? ru : locale === "zh" ? zh : locale === "zh-TW" ? tw || zh : "";
  const region = locale === "ru" ? areaRu : locale === "zh" ? areaZh : locale === "zh-TW" ? areaTw || areaZh : "";
  const text = preset ? cityDisplayName(preset, locale) : local || name;
  const parent = region || area;
  const detail = distinct(parent, country(cc, locale)).filter(v => v !== text).join(" · ");
  const city = preset ?? {
    id: `gn-${id}`, label: distinct(name, area, country(cc, "en")).join(", "),
    country: cc, latitude, longitude, timezone, aliases: [],
  };
  if (cc === "CN" && timezone === "Asia/Urumqi") {
    return clocks[locale].map((clock, i) => ({
      text, area: distinct(clock, parent).join(" · "),
      city: { ...city, id: city.id + (i === 0 ? "-bj" : "-xj"), timezone: i === 0 ? "Asia/Shanghai" : timezone },
    }));
  }
  return [{ text, area: detail || name, city }];
}

// An explicit state/country can disambiguate "Portland, Oregon" or "London, Canada".
// Never treat a partial qualifier as an exact match.
function qualifier(row: PlaceRow, key: string, locale: ReportLocale) {
  for (const alias of row[14]) {
    if (alias.length < 2 || !key.startsWith(alias) || key.length <= alias.length) continue;
    const tail = key.slice(alias.length);
    const regions = [row[8], ...row[5].split(", "), row[6], row[7], row[13], country(row[8], "en"), country(row[8], locale)];
    if (row[8] === "GB") regions.push("UK");
    if (row[8] === "US") regions.push("USA");
    const parts = regions.filter(Boolean).map(placeKey);
    if (parts.includes(tail)) return 0;
    if (parts.some(part => part.startsWith(tail))) return 2;
  }
  return 3;
}

export function matchPlaces(rows: PlaceRow[], text: string, locale: ReportLocale): PlaceResults {
  const key = placeKey(text);
  const matches: { row: PlaceRow; order: number }[] = [];
  if (key) for (const row of rows) {
    const aliases = row[14];
    const order = aliases.includes(key) ? 0 : aliases.some(a => a.startsWith(key)) ? 1 : qualifier(row, key, locale);
    if (order < 3) matches.push({ row, order });
  }
  matches.sort((a, b) => a.order - b.order || b.row[12] - a.row[12] || a.row[0] - b.row[0]);
  const items: PlaceChoice[] = [];
  let exact = 0;
  for (const { row, order } of matches) {
    const values = choices(row, locale);
    if (order === 0) exact += values.length;
    items.push(...values);
    if (items.length >= 16) break;
  }
  // A state can itself contain several places with the same name. Include
  // the county (if available) and a map reference when the labels would tie.
  const descriptions = items.map(item => item.text + "\n" + item.area);
  for (const [i, key] of descriptions.entries()) {
    if (descriptions.indexOf(key) === descriptions.lastIndexOf(key)) continue;
    const item = items[i];
    const { latitude, longitude, label } = item.city;
    const county = label.split(", ").slice(1, -2).join(", ");
    item.area = distinct(county, item.area, `${latitude.toFixed(3)}°, ${longitude.toFixed(3)}°`).join(" · ");
  }
  return {
    items,
    unique: exact === 1 ? items[0] : undefined,
    ambiguous: exact > 1,
    more: matches.length > 16,
  };
}

// Bounded, in-memory cache of public data only. No geocoding service receives
// keystrokes. The server re-resolves IDs independently before calculations.
async function loadShard(path: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch(path, { credentials: "omit", referrerPolicy: "no-referrer", signal: controller.signal });
    if (!response.ok) throw new Error("Unavailable place data");
    const rows: PlaceRow[] = await response.json();
    if (!Array.isArray(rows)) throw new Error("Invalid place data");
    return rows;
  } finally {
    clearTimeout(timeout);
  }
}
const files = new Map<string, Promise<PlaceRow[]>>();
export async function findPlaces(text: string, locale: ReportLocale) {
  const path = placePath(text);
  if (!path) return matchPlaces([], text, locale);
  let file = files.get(path);
  if (!file) {
    if (files.size >= 8) files.delete(files.keys().next().value!);
    file = loadShard(path);
    files.set(path, file);
  }
  try {
    return matchPlaces(await file, text, locale);
  } catch (error) {
    if (files.get(path) === file) files.delete(path);
    throw error;
  }
}
