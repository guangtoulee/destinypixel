# Global birthplace search

The 2026-12-17 snapshot contains 240,331 locations in 246 countries and territories, with 394 distinct IANA zone IDs. [GeoNames](https://www.geonames.org/) provides the place data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the [dump documentation](https://download.geonames.org/export/dump/readme.txt), `public/places/NOTICE.txt` and `/product-facts#birthplaces`. Keep the attribution when redistributing adapted data.

## Coverage and behavior

- The report, astrology (including the orbit view), both compatibility fields, totem, 2027 and Ultra use `BirthCityInput`. A single exact match resolves automatically. Name collisions need a region choice. For Chinese locations in `Asia/Urumqi`, select the clock used in the birth record. The underlying chart calculations apply the selected time zone to the date, including applicable historical clock changes.
- The base is `cities500` plus `ADM3` records from `CN` and `TW` and `ADM1` records from `HK` and `MO`, merged with corresponding seats where possible. Normalized names, pinyin, alternate spellings and regional qualifiers assist lookup. Place coordinates are approximate reference points. Small settlements and historical names may be missing. Astrology and 2027 also allow manual coordinates and time zone.
- The browser fetches a versioned, same-origin bucket under `/places/`. Each bucket mixes unrelated prefixes. The request path contains a bucket number, with no literal query, birthday or report data. Browser matching is local. The path can still reveal a set of possible prefixes. The browser keeps up to eight files in memory. No third-party geocoder or API key is involved.
- Server calculations resolve a selected `gn-<GeoNames ID>` in `data/places.bin` using `lib/geo/server-city.ts`. The two clock choices end in `-bj` or `-xj`. Existing preset IDs and their original reference coordinates remain valid. Client coordinates are accepted only through the explicit custom mode where available. Keep the server pack in the function traces in `next.config.ts`.

### Regional spelling checks

The packer supplements missing or outdated Chinese names. References include the official listings for [Shanghai](https://www.shanghai.gov.cn/minhang/index.html), [Chongqing](https://mzj.cq.gov.cn/zwgk_218/zfxxgkml/tzgg/202601/t20260119_15332641.html), [Xushui](https://www.xushui.gov.cn/zjxs/), [Qingdao](https://www.qingdao.gov.cn/yfqd/qdgk/xzqh/202009/t20200903_68.shtml), [Hong Kong](https://www.landsd.gov.hk/tc/resources/mapping-information/hk-geographic-data.html) and [Macao](https://mirror1.dsedj.gov.mo/tplan/2020/plan/G063.pdf). The aliases help distinguish city and district names. For example, 市 in 市南区 is part of the name, while the first 市 in 青岛市市南区 separates the city and district.

## Refreshing the snapshot

Run from the repository root after installing app dependencies. Use Node 22 with full ICU and a separate Python environment. Keep downloads, temporary data and credentials outside the repository. Both public and server outputs are built together, so normal Next.js builds do not need GeoNames access.

```sh
WORK=$(mktemp -d)
mkdir -p "$WORK/sources" "$WORK/pack"
for name in cities500.zip CN.zip TW.zip HK.zip MO.zip alternateNamesV2.zip admin1CodesASCII.txt admin2Codes.txt countryInfo.txt
do
  curl -fSL --retry 3 "https://download.geonames.org/export/dump/$name" -o "$WORK/sources/$name" || exit 1
done
python3 -m venv "$WORK/venv"
"$WORK/venv/bin/python" -m pip install opencc-python-reimplemented==0.1.7 pypinyin==0.55.0
"$WORK/venv/bin/python" scripts/prepare-geonames.py "$WORK/sources" "$WORK/places.ndjson"
node --max-old-space-size=5000 --import tsx scripts/build-geonames.ts "$WORK/places.ndjson" "$WORK/pack"
cat "$WORK/pack/data/places-sources.json"
```

Upstream snapshots change. `data/places-sources.json` records SHA-256 digests of the nine inputs. Review coverage, ID changes and the generated version before installing the pack. Changes to normalization or sharding in `lib/geo/place-key.ts` require rebuilding the data.

```sh
cp "$WORK/pack/data/places.bin" "$WORK/pack/data/places-sources.json" data/
cp "$WORK/pack/lib/geo/places-manifest.json" lib/geo/
cp -R "$WORK/pack/public/places/." public/places/
node --import tsx scripts/check-geonames.ts
node --conditions=react-server --import tsx --test lib/geo/*.test.ts
npm run build
```

Publish the new shards, manifest and server pack atomically. The versioned URLs are cached as immutable. Keep older versions for clients using prior builds until those builds retire. Check the release with `scripts/check-birth-city-input.mjs` in Chromium and WebKit. It blocks form writes. Test actual calculations on a local server with synthetic inputs only. Include duplicate names, pinyin, IME composition, viewport resize, time-zone transitions, manual entry and a failed lookup followed by retry.
