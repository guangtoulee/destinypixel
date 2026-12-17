"""Offline only. See docs/global-birthplaces.md for inputs, attribution and build steps."""
import hashlib
import json
import math
import re
import sys
import unicodedata
import zipfile
from collections import defaultdict
from functools import lru_cache
from pathlib import Path

from opencc import OpenCC
from pypinyin import lazy_pinyin

SOURCE = Path(sys.argv[1])
OUT = Path(sys.argv[2])
SOURCES = ["cities500.zip", "CN.zip", "TW.zip", "HK.zip", "MO.zip", "alternateNamesV2.zip",
           "admin1CodesASCII.txt", "admin2Codes.txt", "countryInfo.txt"]
HANS, HANT = OpenCC("t2s"), OpenCC("s2t")
HAN = re.compile(r"^[\u3400-\u9fff·]+$")
JAPANESE = re.compile(r"[\u3040-\u30ff\u3400-\u9fff々]+")
SUFFIX = re.compile(r"(?:自治县|自治旗|自治州|地区|街道|新区|市|县|区|镇|乡|旗)$")


# Official district spellings checked against the sources in docs/global-birthplaces.md.
# Some GeoNames entries have no Chinese name, an older name or a homophone.
ZH_LABELS = {
    "6569431": "闵行区", "1816835": "渝中区", "1787849": "徐水区",
    "1818224": "元朗区", "1818458": "荃湾区", "1818672": "大埔区", "1819049": "西贡区",
    "1819708": "离岛区", "7533598": "中西区", "7533607": "湾仔区", "7533608": "东区",
    "7533609": "南区", "7533610": "油尖旺区", "7533611": "深水埗区", "7533612": "九龙城区",
    "7533613": "黄大仙区", "7533614": "观塘区", "7533615": "葵青区", "7533616": "屯门区",
    "7533617": "北区", "7533618": "沙田区",
    "11875154": "花地玛堂区", "11875155": "圣安多尼堂区", "11875156": "望德堂区",
    "11875157": "大堂区", "11875158": "风顺堂区", "11875159": "嘉模堂区",
    "11875160": "路氹填海区", "11875161": "圣方济各堂区",
}


def records(archive):
    with zipfile.ZipFile(SOURCE / (archive + ".zip")) as z, z.open(archive + ".txt") as src:
        for line in src:
            yield line.decode("utf-8").rstrip("\r\n").split("\t")


def codes(name):
    with (SOURCE / name).open(encoding="utf-8") as f:
        for line in f:
            if line.strip() and not line.startswith("#"):
                yield line.rstrip("\r\n").split("\t")


def write_json(f, value):
    f.write(json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n")


def load_input():
    countries = {r[0]: set(re.split(r"[-,]", r[15])) for r in codes("countryInfo.txt")}
    areas = {r[0]: (r[3], r[1]) for file in ("admin1CodesASCII.txt", "admin2Codes.txt") for r in codes(file)}
    rows = {r[0]: r for r in records("cities500")}
    for r in records("CN"):
        if r[7] == "ADM3":
            if not r[17]:
                r[17] = "Asia/Urumqi" if r[10] == "13" else "Asia/Shanghai"
            rows[r[0]] = r
    for cc, level in (("TW", "ADM3"), ("HK", "ADM1"), ("MO", "ADM1")):
        for r in records(cc):
            if r[7] == level and r[17]:
                rows[r[0]] = r
    # Filter 780+ MB of alternates before decoding. The main export also includes
    # old names and link identifiers which shouldn't trigger a birthplace match.
    wanted = {k.encode() for k in rows} | {v[0].encode() for v in areas.values()}
    names = defaultdict(list)
    with zipfile.ZipFile(SOURCE / "alternateNamesV2.zip") as z, z.open("alternateNamesV2.txt") as f:
        for raw in f:
            fields = raw.split(b"\t")
            if fields[1] not in wanted or fields[7] or fields[6]:
                continue
            lang = fields[2].decode().split("-")[0]
            key, alias = fields[1].decode(), fields[3].decode().strip()
            if not alias or len(alias) > 100 or alias.startswith("http"):
                continue
            if lang in ("en", "ru", "zh") or (not lang and HAN.fullmatch(alias)):
                names[key].append((lang or "zh", alias, bool(fields[4])))
            elif lang == "ja" or (key in rows and lang and lang in countries.get(rows[key][8], ())):
                names[key].append(("local:" + lang, alias, bool(fields[4])))
    return rows, areas, names


@lru_cache(maxsize=None)
def hans(s):
    return HANS.convert(s)


@lru_cache(maxsize=None)
def pinyin(s):
    return "".join(lazy_pinyin(s)).lower()


def latin(s):
    return re.sub("[^a-z]", "", unicodedata.normalize("NFD", s.lower()))


def read_names(key):
    items = names.get(key, [])
    localized = defaultdict(list)
    for lang, title, pref in sorted(items, key=lambda n: not n[2]):
        if lang == "zh":
            title = hans(title)
        if title not in localized[lang]:
            localized[lang].append(title)
    return localized


def chinese_name(r, names_by_language):
    if r[0] in ZH_LABELS:
        return ZH_LABELS[r[0]]
    zh = [a for a in names_by_language["zh"] if HAN.fullmatch(a)]
    if r[8] == "TW" and r[7] == "ADM3":
        zh.extend(hans(a) for a in r[3].split(",") if HAN.fullmatch(a))
        unit = next((s for s in zh if s.endswith(("市", "区", "镇", "乡"))), "")
        if unit:
            return unit
    if r[8] != "CN":
        return zh[0] if zh else ""
    if not zh:
        zh = [hans(a) for a in r[3].split(",") if HAN.fullmatch(a)]
    if not zh:
        return ""
    if r[7] == "PPLA3":
        county = next((s for s in zh if s.endswith(("县", "区", "市", "旗")) and s[:-1] in zh and pinyin(s[:-1]) == latin(r[2])), "")
        if county:
            return county
    # Prefer the administrative unit's full Chinese name for a district/county.
    # For a city seat, keep the ordinary short name if both are present.
    target = re.sub(r"(shi|xian|qu|zhen|xiang)$", "", latin(r[2])) if r[7] == "ADM3" else latin(r[2])
    def score(s):
        short = SUFFIX.sub("", s)
        return (pinyin(s) == target or pinyin(short) == target,
                bool(SUFFIX.search(s)) == (r[7] in ("ADM3", "PPLA4")),
                len(s) > 1, -zh.index(s))
    return max(zh, key=score)


@lru_cache(maxsize=None)
def region(code):
    key, label = areas.get(code, ("", ""))
    localized = read_names(key)
    zh = ZH_LABELS.get(key) or next((a for a in localized["zh"] if HAN.fullmatch(a)), "")
    ru = next(iter(localized["ru"]), "")
    return label, zh, ru


def distance_km(a, b):
    dy = float(a[4]) - float(b[4])
    dx = (float(a[5]) - float(b[5])) * math.cos(math.radians(float(b[4])))
    return math.hypot(dy, dx) * 111


def merge_counties(rows):
    # Prefer a named seat over a county centroid, never replace an unrelated
    # county with a nearby large city. Preserve the seat's identifier and zone.
    seats = defaultdict(list)
    # Some urban seats (e.g. Pudong) are coded as townships. They must have
    # the same full administrative name and lie within the same prefecture.
    local_seats = defaultdict(list)
    by_unit = defaultdict(list)
    macau = {}
    for key, r in rows.items():
        if r[17] == "Asia/Macau" and r[7].startswith("PPL"):
            macau[chinese_name(r, read_names(key))] = r
        if r[8] in ("CN", "TW") and r[12] and r[7].startswith("PPL"):
            by_unit[(r[8], r[10], r[11], r[12])].append(r)
        if r[8] == "CN" and r[7] == "PPLA3":
            zh = chinese_name(r, read_names(key))
            if zh:
                seats[(r[10], r[11], SUFFIX.sub("", zh))].append(r)
        elif r[8] == "CN" and r[7] in ("PPLA4", "PPL", "PPLA2"):
            zh = chinese_name(r, read_names(key))
            if zh and zh.endswith(("区", "县", "市", "旗")):
                local_seats[(r[10], r[11], zh)].append(r)
    merged = {}
    for key, r in list(rows.items()):
        if r[8] == "MO" and r[7] == "ADM1":
            label = ZH_LABELS.get(key)
            seat = macau.get(label)
            if seat and distance_km(r, seat) < 5:
                names[seat[0]].extend(names.get(key, []))
                del rows[key]
            continue
        if r[7] != "ADM3":
            continue
        zh = chinese_name(r, read_names(key))
        matches = []
        if r[12] and zh:
            # District codes are scoped to their parent. An identical name and
            # code distinguish a seat from unrelated places within the unit.
            same_unit = by_unit[(r[8], r[10], r[11], r[12])]
            matches = [a for a in same_unit
                       if SUFFIX.sub("", chinese_name(a, read_names(a[0]))) == SUFFIX.sub("", zh)]
        if r[8] == "CN" and not matches and zh:
            matches = seats.get((r[10], r[11], SUFFIX.sub("", zh)), [])
            if not matches:
                matches = local_seats.get((r[10], r[11], zh), [])
        target = matches[0] if len(matches) == 1 and distance_km(r, matches[0]) <= 45 else None
        # Retain one representative point when duplicate district entries
        # clearly identify the same nearby unit in the same parent jurisdiction.
        # A municipality can be coded with or without a prefecture.
        parent = "" if r[8] == "CN" and r[10] in ("22", "23", "28", "33") else r[11]
        group = (r[8], r[10], parent, zh)
        other = merged.get(group)
        if zh and other and distance_km(other, r) < 30 and not target:
            target = other
        if target:
            seat = target[0]
            if r[8] == "TW" and target[7] in ("PPLA", "PPLA2") and zh.endswith("区"):
                # Keep a municipal seat's original display name when an
                # eponymous district is folded into its aliases.
                old = chinese_name(target, read_names(seat))
                if old and old != zh:
                    ZH_LABELS[seat] = old
            names[seat].extend(names.get(key, []))
            if zh:
                names[seat].append(("zh", zh, False))
            del rows[key]
        merged[group] = target or r


def prepare(key, r):
    cc = r[8]
    # Cross-border points in this export. Preserve the named parish, not the
    # adjacent prefecture. China clock choices are expanded in the shared reader.
    if cc == "CN" and r[17] == "Asia/Macau":
        cc = "MO"
    if cc == "CN" and r[10] == "13":
        r[17] = "Asia/Urumqi"
    elif cc == "CN":
        r[17] = "Asia/Shanghai"
    local = read_names(key)
    name = next(iter(local["en"]), r[1])
    zh = chinese_name(r, local)
    tw = HANT.convert(zh) if zh else ""
    ru = next(iter(local["ru"]), "")
    admin = cc + "." + r[10]
    region_en, region_zh, region_ru = region(admin)
    prefecture = region(admin + "." + r[11])
    if cc == "TW" and prefecture[0]:
        # The old top-level units can be misleading (New Taipei vs Taipei).
        region_en, region_zh, region_ru = prefecture
    areas_en = [region_en]
    areas_zh = [region_zh or region_en]
    aliases = [r[1], r[2], name, zh, tw, ru]
    for lang in ("en", "ru", "zh"):
        aliases.extend(local[lang][:6])
    # One slice across all languages would drop e.g. Marathi and Hindi names
    # from multilingual countries in favor of alphabetically earlier languages.
    for lang, values in local.items():
        if lang.startswith("local:"):
            aliases.extend(values[:3])
    if cc == "JP":
        # Japanese official names can mix kanji and kana (さいたま市).
        spellings = [a for a in local["local:ja"] + [zh] if JAPANESE.fullmatch(a)]
        if r[7] in ("PPLA", "PPLA2"):
            for a in spellings.copy():
                if a.endswith("市"):
                    spellings.append(a[:-1])
                elif not a.endswith(("区", "町", "村", "都", "し")):
                    spellings.append(a + "市")
        aliases.extend(spellings)
        prefecture_id = areas.get(admin, ("", ""))[0]
        prefixes = [region_zh, region_zh.replace("县", "県")]
        prefixes.extend(read_names(prefecture_id)["local:ja"])
        for prefix in dict.fromkeys(prefixes):
            if prefix and prefix.endswith(("都", "道", "府", "県", "县")):
                aliases.extend(prefix + a for a in spellings if a != prefix)
    if cc in ("HK", "MO") and r[7] == "ADM1":
        areas_en = []
        areas_zh = []
        region_zh = region_ru = ""
        if zh:
            aliases.extend([pinyin(zh), pinyin(zh[:-1])])
    if cc == "TW" and zh:
        short = SUFFIX.sub("", zh)
        if len(short) >= 2:
            aliases.extend([short, HANT.convert(short), pinyin(short)])
        if r[7] in ("PPLA", "PPLA2") and region_zh and short == SUFFIX.sub("", region_zh):
            aliases.extend([region_zh, HANT.convert(region_zh)])
    if cc == "CN" and zh:
        short = SUFFIX.sub("", zh) if len(zh) >= 3 else zh
        if len(short) < 2:
            short = zh
        aliases.extend([short, HANT.convert(short), pinyin(zh), pinyin(short)])
        if r[7] == "PPLX" and not zh.endswith("区"):
            # A neighbourhood can inherit the alias of its containing district.
            aliases = [a for a in aliases if hans(a) != zh + "区"]
        if r[7] in ("PPLA3", "PPLA4", "ADM3"):
            aliases = [a for a in aliases if not HAN.fullmatch(a) or a.startswith(short) or hans(a).startswith(short)]
        if r[7] in ("PPLC", "PPLA", "PPLA2") and not zh.endswith("市"):
            aliases.append(zh + "市")
        if r[7] not in ("PPLC", "PPLA", "PPLA2") and prefecture[0]:
            areas_en.insert(0, prefecture[0])
            areas_zh.insert(0, prefecture[1] or prefecture[0])
    elif cc == "US" and prefecture[0]:
        areas_en.insert(0, prefecture[0])
    elif cc in ("CA", "GB", "IN", "AU", "BR", "MX") and prefecture[0] and int(r[14]) < 100000:
        areas_en.insert(0, prefecture[0])
    if cc in ("CN", "TW", "MO", "HK") and zh:
        aliases.extend(HANT.convert(a) for a in list(aliases) if HAN.fullmatch(a))
    if cc == "US" and r[10]:
        aliases.append(name + " " + r[10])
    if cc == "TW" and zh and zh == region_zh:
        region_zh = ""
        areas_en = []
    if cc == "CN":
        area_zh = " · ".join(dict.fromkeys(a for a in areas_zh if a and a != zh and a != zh + "市"))
    else:
        area_zh = region_zh
    area_en = ", ".join(dict.fromkeys(a for a in areas_en if a and a != name))
    if name == region_en:
        region_ru = ""
    pop = max(int(r[14]), 0)
    importance = {"PPLC": 900000, "PPLA": 100000, "PPLA2": 30000, "PPLA3": 10000, "ADM3": 9900}.get(r[7], 0)
    area_tw = HANT.convert(area_zh)
    # Ranking affects ordering only; it never resolves a homonym.
    return [int(key), name, zh, tw if tw != zh else "", ru, area_en, area_zh, region_ru,
            cc, float(r[4]), float(r[5]), r[17], pop + importance, area_tw if area_tw != area_zh else "", list(dict.fromkeys(a for a in aliases if a))]


if __name__ == "__main__":
    checksums = {}
    for filename in SOURCES:
        digest = hashlib.sha256()
        with (SOURCE / filename).open("rb") as src:
            for chunk in iter(lambda: src.read(1024 * 1024), b""):
                digest.update(chunk)
        checksums[filename] = digest.hexdigest()
    rows, areas, names = load_input()
    print("Loaded", len(rows), "records with", len(names), "name groups", flush=True)
    merge_counties(rows)
    with OUT.open("w", encoding="utf-8") as out:
        write_json(out, checksums)
        for key in sorted(rows, key=int):
            write_json(out, prepare(key, rows[key]))
    print("Prepared", len(rows), "locations", flush=True)
