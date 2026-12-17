import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { cities, type City } from "./cities";
import { idBlocks } from "./place-key";

type Entry = [id: number, label: string, country: string, latitude: number, longitude: number, timezone: string];
let pack: Buffer | undefined;
const recent = new Map<number, Entry[]>();

// Only the canonical ID comes from a form. Read the corresponding compressed
// block from the deployment, never coordinates, names or zones supplied by a client.
function blockFor(number: number) {
  const index = number % idBlocks;
  const cached = recent.get(index);
  if (cached) return cached;
  pack ??= readFileSync(join(process.cwd(), "data/places.bin"));
  if (pack.toString("ascii", 0, 4) !== "DPG1") throw new Error("Invalid place index");
  const start = pack.readUInt32LE((index + 1) * 4);
  const end = pack.readUInt32LE((index + 2) * 4);
  const rows = JSON.parse(gunzipSync(pack.subarray(start, end)).toString()) as Entry[];
  if (recent.size >= 8) recent.delete(recent.keys().next().value!);
  recent.set(index, rows);
  return rows;
}

export function serverCityById(id: unknown): City | undefined {
  if (typeof id !== "string") return;
  const preset = cities.find(city => city.id === id);
  if (preset) return preset;
  const match = /^gn-([1-9]\d{0,8})(-bj|-xj)?$/.exec(id);
  if (!match) return;
  const number = Number(match[1]);
  const row = blockFor(number).find(r => r[0] === number);
  if (!row) return;
  const [, label, country, latitude, longitude, zone] = row;
  const twoClocks = country === "CN" && zone === "Asia/Urumqi";
  if (twoClocks !== Boolean(match[2])) return;
  const timezone = match[2] === "-bj" ? "Asia/Shanghai" : zone;
  return { id, label, country, latitude, longitude, timezone, aliases: [] };
}
