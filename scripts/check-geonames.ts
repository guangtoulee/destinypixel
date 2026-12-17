// Run with node --import tsx scripts/check-geonames.ts. Offline, no user queries or birth records.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import source from "../data/places-sources.json";
import { idBlocks, presetIds, shardCount, shardFor, type PlaceRow } from "../lib/geo/place-key";
import manifest from "../lib/geo/places-manifest.json";

const pack = readFileSync("data/places.bin");
const digest = createHash("sha256").update(pack);
assert.equal(pack.toString("ascii", 0, 4), "DPG1");
assert.equal(pack.readUInt32LE(4), (idBlocks + 2) * 4);
assert.equal(pack.readUInt32LE((idBlocks + 1) * 4), pack.length);
type Point = [country: string, latitude: number, longitude: number, timezone: string];
const points = new Map<number, Point>();
for (let i = 0; i < idBlocks; i++) {
  const block = pack.subarray(pack.readUInt32LE((i + 1) * 4), pack.readUInt32LE((i + 2) * 4));
  const entries: [number, string, ...Point][] = JSON.parse(gunzipSync(block).toString());
  for (const [id, name, ...point] of entries) {
    assert.ok(name && !points.has(id) && !presetIds[id]);
    assert.equal(id % idBlocks, i);
    points.set(id, point);
  }
}

const split = new Set(manifest.split);
const found = new Set<number>();
const zones = new Set<string>();
const countries = new Set<string>();
let bytes = 0, max = 0;
for (let i = 0; i < shardCount; i++) {
  const file = readFileSync(`public/places/${manifest.version}/${i}.json`);
  bytes += file.length;
  max = Math.max(max, file.length);
  digest.update(file);
  const rows: PlaceRow[] = JSON.parse(file.toString());
  const ids = new Set<number>();
  for (const row of rows) {
    const [id, , , , , , , , cc, lat, lon, tz, , , aliases] = row;
    assert.ok(!ids.has(id) && aliases.length > 0);
    ids.add(id);
    // Presets deliberately use existing chart reference points on both ends.
    if (!presetIds[id]) assert.deepEqual(points.get(id), [cc, lat, lon, tz], String(id));
    if (!zones.has(tz)) new Intl.DateTimeFormat("en", { timeZone: tz }).format(0);
    zones.add(tz);
    countries.add(cc);
    if (aliases.some(key => shardFor(key, split) === i)) found.add(id);
  }
}
for (const id of points.keys()) assert.ok(found.has(id), `Unreachable place ${id}`);
for (const id of Object.keys(presetIds)) assert.ok(found.has(Number(id)), id);
assert.equal(found.size, source.places);
assert.equal(countries.size, source.countries);
assert.equal(zones.size, source.zones);
assert.equal(source.version, manifest.version);
assert.equal(digest.digest("hex").slice(0, 12), manifest.version);
console.log({ version: manifest.version, places: found.size, countries: countries.size, zones: zones.size, shards: shardCount, bytes, max });
