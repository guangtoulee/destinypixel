// Build only from the prepared public data. No download or large import at app build time.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { idBlocks, placeKey, presetIds, shardCount, shardFor, type PlaceRow } from "../lib/geo/place-key";
import { resolveCity, cityDisplayName } from "../lib/geo/cities";

const source = readFileSync(process.argv[2], "utf8");
const root = process.argv[3] || ".";
const lines = source.trimEnd().split("\n");
const hashes = JSON.parse(lines.shift()!);
const rows: PlaceRow[] = lines.map(line => JSON.parse(line));
const blocks: (string | number)[][][] = Array.from({ length: idBlocks }, () => []);
const zones = new Set<string>();
const countries = new Set<string>();
const ids = new Set<number>();
const known = new Set<number>();
const regions = new Intl.DisplayNames(["en"], { type: "region" });
const countriesZh = { zh: new Intl.DisplayNames(["zh"], { type: "region" }), tw: new Intl.DisplayNames(["zh-TW"], { type: "region" }) };
const keys = new Map<string, number>();
const split = new Set<string>();
const limit = 680;

function prepare(row: PlaceRow) {
  const [id, name, zh, tw, , area, areaZh, , country, lat, lon, tz, , areaTw, aliases] = row;
  if (!Number.isSafeInteger(id) || ids.has(id) || !name || !/^[A-Z]{2}$/.test(country) ||
      !Number.isFinite(lat) || Math.abs(lat) > 89.9 || !Number.isFinite(lon) || Math.abs(lon) > 180 ||
      !tz || !tz.includes("/")) throw new Error("Invalid record " + id);
  ids.add(id);
  if (!zones.has(tz)) new Intl.DateTimeFormat("en", { timeZone: tz }).format(0);
  zones.add(tz);
  countries.add(country);
  const preset = presetIds[id] && resolveCity(presetIds[id]);
  if (preset) {
    if (Math.abs(preset.latitude - lat) > 0.25 || Math.abs(preset.longitude - lon) > 0.25 ||
        preset.timezone !== tz) throw new Error("Check retained coordinates " + id);
    known.add(id);
    aliases.push(...preset.aliases, preset.label, cityDisplayName(preset, "ru"), cityDisplayName(preset, "zh-TW"));
  } else {
    const label = [...new Set([name, area, regions.of(country)].filter(Boolean))].join(", ");
    blocks[id % idBlocks].push([id, label, country, lat, lon, tz]);
  }
  if (["CN", "TW", "HK", "MO"].includes(country) && zh) {
    // Index both long and short Chinese forms with the same parent regions.
    // Use a snapshot so we never append to the collection we're iterating.
    const chinese = [...new Set(aliases.filter(v => /^[一-鿿]{2,}$/u.test(v)))];
    const parents = [areaZh, areaTw].filter(Boolean);
    if (country === "TW") {
      for (const name of ["台湾", "台灣", "臺灣"]) {
        parents.push(name);
        for (const region of [areaZh, areaTw]) if (region) parents.push(region + " · " + name);
      }
    }
    if (country === "HK") parents.push("香港");
    if (country === "MO") parents.push("澳门", "澳門");
    for (const region of new Set(parents)) {
      const parts = region.split(" · ").map(v => v.replace(/[省市]$/, "")).filter(Boolean);
      for (const spelling of chinese) {
        for (const part of parts) if (spelling !== part) aliases.push(part + spelling);
        if (parts.length > 1) aliases.push([...parts].reverse().join("") + spelling);
      }
    }
  } else if (zh) {
    // Common country-first searches in Chinese, e.g. 加拿大伦敦.
    aliases.push(countriesZh.zh.of(country)! + zh, countriesZh.tw.of(country)! + (tw || zh));
  }
  const normalized = new Set(aliases.map(placeKey).filter(a => a && a.length <= 100));
  if (!normalized.size) throw new Error("No search key " + id);
  row[14] = Array.from(normalized);
  for (const alias of normalized) {
    let prefix = "";
    for (const letter of alias) {
      prefix += letter;
      const count = (keys.get(prefix) ?? 0) + 1;
      keys.set(prefix, count);
      if (count > limit) split.add(prefix);
      if (prefix.length >= 6) break;
    }
  }
}
for (const row of rows) prepare(row);
if (known.size !== Object.keys(presetIds).length) throw new Error("Missing preset");
keys.clear();

const buckets: PlaceRow[][] = Array.from({ length: shardCount }, () => []);
const previewCounts = new Map<string, number>();
rows.sort((a, b) => b[12] - a[12] || a[0] - b[0]);
for (const row of rows) {
  const grouped = new Map<number, Set<string>>();
  function add(key: string, lookup: string) {
    const index = shardFor(lookup, split);
    if (!grouped.has(index)) grouped.set(index, new Set());
    grouped.get(index)!.add(key);
  }
  const previews = new Set<string>();
  for (const alias of row[14]) {
    add(alias, alias);
    // A common short prefix gets its most prominent completions plus every
    // exact match. Longer input moves to a narrower shard.
    let prefix = "";
    for (const letter of alias) {
      prefix += letter;
      if (prefix === alias || !split.has(prefix)) break;
      if (!previews.has(prefix) && (previewCounts.get(prefix) ?? 0) < 20) {
        add(alias, prefix);
        previews.add(prefix);
        previewCounts.set(prefix, (previewCounts.get(prefix) ?? 0) + 1);
      }
    }
  }
  for (const [index, aliases] of grouped) {
    const entry = row.slice() as PlaceRow;
    entry[14] = [...aliases];
    buckets[index].push(entry);
  }
}

const parts = blocks.map(list => gzipSync(JSON.stringify(list), { level: 9 }));
const header = Buffer.alloc((idBlocks + 2) * 4);
header.write("DPG1");
let offset = header.length;
for (const [i, part] of parts.entries()) {
  header.writeUInt32LE(offset, 4 * (i + 1));
  offset += part.length;
}
header.writeUInt32LE(offset, 4 * (idBlocks + 1));
const pack = Buffer.concat([header, ...parts]);
const digest = createHash("sha256").update(pack);
const shards = buckets.map(list => {
  const data = JSON.stringify(list);
  digest.update(data);
  return data;
});
const version = digest.digest("hex").slice(0, 12);
const stats = { version, places: rows.length, countries: countries.size, zones: zones.size };
const dir = join(root, "public/places", version);
for (const part of [dir, "data", "lib/geo"]) mkdirSync(part === dir ? part : join(root, part), { recursive: true });
shards.forEach((data, index) => writeFileSync(join(dir, index + ".json"), data));
writeFileSync(join(root, "data/places.bin"), pack);
writeFileSync(join(root, "data/places-sources.json"), JSON.stringify({ ...stats, hashes }, null, 2) + "\n");
writeFileSync(join(root, "lib/geo/places-manifest.json"), JSON.stringify({ version, split: [...split].sort() }) + "\n");
const sizes = shards.map(a => Buffer.byteLength(a));
console.log({ ...stats, split: split.size, maxShard: Math.max(...sizes), total: sizes.reduce((a, b) => a + b), pack: pack.length });
