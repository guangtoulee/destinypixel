// Shared by the offline packer and the browser. A shard is a group of many
// unrelated prefixes. Its URL contains no raw place, time or birth details.
export type PlaceRow = [
  id: number, name: string, zh: string, tw: string, ru: string,
  area: string, areaZh: string, areaRu: string, country: string,
  latitude: number, longitude: number, timezone: string, rank: number,
  areaTw: string, keys: string[],
];

export const presetIds: Record<number, string> = {
  1795270: "shijiazhuang-cn", 1816670: "beijing-cn", 1796236: "shanghai-cn",
  1809858: "guangzhou-cn", 1815286: "chengdu-cn", 1819729: "hong-kong",
  1668341: "taipei-tw", 5128581: "new-york-us", 5368361: "los-angeles-us",
  2643743: "london-uk", 2988507: "paris-fr", 1880252: "singapore-sg",
};

export function placeKey(value: string) {
  return value.trim().toLowerCase().normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\p{M}]/gu, "")
    .replace(/[ł]/g, "l").replace(/[ø]/g, "o").replace(/ß/g, "ss")
    .replace(/^(新疆|廣西|广西|寧夏|宁夏|內蒙古|内蒙古|西藏)(?:維吾爾|维吾尔|壯族|壮族|回族)?自治[區区](?=[一-鿿])/u, "$1")
    // Only strip administrative separators, never the 市 in 市南区 / 市北區.
    .replace(/([一-鿿]{2,}?)(?:省|市(?![南北中东西東郊][区區]$))(?=[一-鿿]{2})/gu, "$1");
}

export const shardCount = 512;
export const idBlocks = 256;
export function shardFor(key: string, splits: Set<string>) {
  let prefix = "";
  let hash = 5381;
  for (const letter of key) {
    prefix += letter;
    hash = (Math.imul(33, hash) ^ letter.codePointAt(0)!) >>> 0;
    if (!splits.has(prefix)) break;
  }
  return hash % shardCount;
}
