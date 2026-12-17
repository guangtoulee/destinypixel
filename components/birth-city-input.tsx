"use client";

import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cities, cityDisplayName, suggestCities } from "@/lib/geo/cities";
import { findPlaces, type PlaceChoice, type PlaceValue, type PlaceResults } from "@/lib/geo/place-search";
import type { ReportLocale } from "@/lib/report-i18n";
import styles from "./birth-city-input.module.css";

const copy = {
  zh: {
    placeholder: "输入城市、区县名或拼音",
    prompt: "搜索全球城市和区县 · 常用地点",
    loading: "正在匹配地点…",
    choose: "请选择对应的地区或当地用时",
    refine: "有更多结果，可加上省份或国家",
    missing: "未找到地点，请试试所属区县、附近城镇或其他拼写。",
    manual: "未找到地点，可尝试区县名、其他拼写或手动定位。",
    retry: "地点库暂时无法加载，请点此重试",
    zones: "可继续输入完整的 IANA 时区。",
  },
  "zh-TW": {
    placeholder: "輸入城市、區縣名或拼音",
    prompt: "搜尋全球城市和區縣 · 常用地點",
    loading: "正在比對地點…",
    choose: "請選擇對應的地區或當地用時",
    refine: "還有更多結果，可加上縣市或國家",
    missing: "找不到地點，請試試所屬區縣、附近城鎮或其他拼法。",
    manual: "找不到地點，可嘗試區縣名、其他拼法或手動定位。",
    retry: "地點資料暫時無法載入，請點此重試",
    zones: "可繼續輸入完整的 IANA 時區。",
  },
  en: {
    placeholder: "Type a city, town or district",
    prompt: "Search worldwide · Popular places",
    loading: "Looking up places…",
    choose: "Choose the right region or local clock",
    refine: "More matches available. Add a state or country.",
    missing: "Try a district, nearby town or another spelling.",
    manual: "Try another spelling or enter coordinates manually.",
    retry: "Place data unavailable. Tap to retry.",
    zones: "You can still enter the full IANA time zone.",
  },
  ru: {
    placeholder: "Введите город, посёлок или район",
    prompt: "Поиск по всему миру · Популярные места",
    loading: "Ищем место…",
    choose: "Уточните регион или местное время",
    refine: "Есть ещё варианты. Добавьте регион или страну.",
    missing: "Попробуйте указать район, ближайший город или другой вариант названия.",
    manual: "Попробуйте другое написание или введите координаты вручную.",
    retry: "Данные недоступны. Нажмите, чтобы повторить.",
    zones: "Можно ввести полное название часового пояса IANA.",
  },
};

type InputProps = {
  locale: ReportLocale;
  label: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  describedBy?: string;
  invalid?: boolean;
  placeholder?: string;
};

type Suggestion = { label: string; detail?: string; manual?: boolean; place?: PlaceChoice };

type EditableProps = InputProps & {
  choices: (filter: string) => Suggestion[];
  exact: boolean;
  empty: string;
  validationMessage?: string;
  notice?: string;
  retry?: () => void;
  onChoose?: (option: Suggestion) => void;
  onComposing?: (active: boolean) => void;
  credit?: boolean;
};

// Keep the same editable input mounted while Android resizes the visual viewport.
// Only the suggestion panel moves; focus never follows a highlighted option.
function EditableLocation({
  label, name, value, onChange, onBlur, disabled, placeholder, describedBy, invalid,
  choices, exact, empty, validationMessage, notice, retry, onChoose, onComposing, credit,
}: EditableProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const composing = useRef(false);
  // null is closed. An empty filter lets a tap on a recognized city show all
  // choices again. An exact typed name must leave the submit button uncovered.
  const [filter, setFilter] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const expanded = filter !== null && !disabled && (!filter || !exact);
  const options = expanded ? choices(filter) : [];
  const hasMatches = options.some(option => !option.manual);

  useLayoutEffect(() => {
    input.current?.setCustomValidity(value && !exact && validationMessage ? validationMessage : "");
  }, [value, exact, validationMessage]);

  useLayoutEffect(() => {
    if (!expanded) return;
    const field = input.current!;
    const list = panel.current!;
    const viewport = window.visualViewport;
    function position() {
      const rect = field.getBoundingClientRect();
      const top = viewport?.offsetTop ?? 0;
      const left = viewport?.offsetLeft ?? 0;
      const width = viewport?.width ?? document.documentElement.clientWidth;
      const bottom = top + (viewport?.height ?? window.innerHeight);
      const roomBelow = bottom - rect.bottom - 14;
      const roomAbove = rect.top - top - 14;
      const up = roomBelow < 190 && roomAbove > roomBelow;
      const listWidth = Math.min(Math.max(224, rect.width), width - 16);
      list.style.visibility = rect.bottom < top || rect.top > bottom ? "hidden" : "visible";
      list.style.width = `${listWidth}px`;
      list.style.left = `${Math.max(left + 8, Math.min(rect.left, left + width - listWidth - 8))}px`;
      list.style.top = `${up ? rect.top - 6 : rect.bottom + 6}px`;
      list.style.transform = up ? "translateY(-100%)" : "none";
      list.style.maxHeight = `${Math.min(290, Math.max(64, up ? roomAbove : roomBelow))}px`;
    }
    position();
    // Mobile browsers can resolve svh and reflow a scrollable form *after*
    // the keyboard resize event. Follow the actual layout until we close.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(position);
    for (let el: HTMLElement | null = field; el; el = el.parentElement) observer?.observe(el);
    const onScroll = (event: Event) => {
      if (event.target !== list) position();
    };
    const outside = (event: PointerEvent) => {
      if (event.target !== field && !list.contains(event.target as Node)) setFilter(null);
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", onScroll, true);
    viewport?.addEventListener("resize", position);
    viewport?.addEventListener("scroll", position);
    return () => {
      observer?.disconnect();
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", onScroll, true);
      viewport?.removeEventListener("resize", position);
      viewport?.removeEventListener("scroll", position);
    };
  }, [expanded]);

  useLayoutEffect(() => {
    const list = panel.current;
    if (!expanded || !list) return;
    if (active < 0) {
      list.scrollTop = 0;
      return;
    }
    const option = document.getElementById(`${id}-${active}`);
    if (option) {
      const pinned = list.querySelector<HTMLElement>("[data-manual]");
      const visibleHeight = list.clientHeight - (option === pinned ? 0 : pinned?.offsetHeight ?? 0);
      if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
      else if (option.offsetTop + option.offsetHeight > list.scrollTop + visibleHeight)
        list.scrollTop = option.offsetTop + option.offsetHeight - visibleHeight;
    }
  }, [active, expanded, filter, id]);

  function show() {
    setFilter(exact ? "" : value);
    setActive(-1);
  }

  function choose(option: Suggestion) {
    if (onChoose) onChoose(option);
    else onChange(option.label);
    setActive(-1);
    setFilter(null);
  }

  return <>
    <input
      ref={input}
      type="text"
      inputMode="text"
      className={styles.input}
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="none"
      spellCheck={false}
      role="combobox"
      required
      disabled={disabled}
      name={name}
      aria-label={label}
      aria-autocomplete="list"
      aria-controls={expanded ? id : undefined}
      aria-expanded={expanded}
      aria-activedescendant={expanded && options[active] ? `${id}-${active}` : undefined}
      aria-invalid={invalid}
      aria-describedby={describedBy}
      maxLength={80}
      placeholder={placeholder}
      value={value}
      onCompositionStart={() => { composing.current = true; onComposing?.(true); }}
      onCompositionEnd={() => { composing.current = false; onComposing?.(false); }}
      onFocus={show}
      onClick={() => { if (!expanded) show(); }}
      onBlur={() => {
        composing.current = false;
        onComposing?.(false);
        setFilter(null);
        onBlur?.();
      }}
      onChange={event => {
        const text = event.currentTarget.value;
        onChange(text);
        setFilter(text);
        setActive(-1);
      }}
      onKeyDown={event => {
        // Enter/arrow keys belong to the IME while it is picking a character.
        if (composing.current || event.nativeEvent.isComposing || event.keyCode === 229) return;
        if (retry && expanded && event.key === "Enter" && active < 0) {
          event.preventDefault();
          retry();
          return;
        }
        if (event.key === "Escape" && expanded) {
          event.preventDefault();
          event.stopPropagation();
          setFilter(null);
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          if (!expanded) { show(); return; }
          if (options.length) {
            const step = event.key === "ArrowDown" ? 1 : -1;
            setActive(active < 0 ? (step > 0 ? 0 : options.length - 1) : (active + step + options.length) % options.length);
          }
        } else if (event.key === "Enter" && expanded) {
          event.preventDefault();
          if (options[active]) choose(options[active]);
          else if (!validationMessage) setFilter(null);
        }
      }}
    />
    {expanded && createPortal(
      <div
        ref={panel}
        className={styles.panel}
        onMouseDown={event => event.preventDefault()}
      >
        {retry ? <button type="button" className={styles.retry} onClick={retry}>{empty}</button>
          : (notice || !hasMatches) && <div className={styles.message} role="status">{notice || empty}</div>}
        <div id={id} role="listbox" aria-label={label}>
          {options.map((option, index) => (
            <div
              id={`${id}-${index}`}
              key={option.place?.city.id ?? option.label}
              role="option"
              className={styles.option}
              aria-selected={index === active}
              data-manual={option.manual || undefined}
              onClick={() => choose(option)}
            >
              <span dir="auto">{option.label}</span>
              {option.detail && <small>{option.detail}</small>}
            </div>
          ))}
        </div>
        {credit && <div className={styles.credit}>GeoNames · CC BY 4.0</div>}
      </div>,
      document.body,
    )}
  </>;
}

type CityInputProps = Omit<InputProps, "value" | "onChange"> & {
  value: PlaceValue;
  onChange: (value: PlaceValue) => void;
  customLabel?: string;
};
type Lookup = { query: string; locale: ReportLocale; results?: PlaceResults };

function quickChoices(filter: string, locale: ReportLocale): Suggestion[] {
  return suggestCities(filter).map(city => {
    const label = cityDisplayName(city, locale);
    const area = city.label.split(", ").slice(1).join(", ");
    return { label, detail: locale === "en" ? city.timezone : city.label, place: { text: label, city, area } };
  });
}

export function BirthCityInput({ value, onChange, customLabel, ...props }: CityInputProps) {
  const { locale } = props;
  const { city, manual } = value;
  const t = copy[locale];
  const query = value.text.trim();
  const [snapshot, setSnapshot] = useState<Lookup>();
  const [composing, setComposing] = useState(false);
  const [retry, setRetry] = useState(0);
  const accept = useEffectEvent((place: PlaceChoice, original: string) => {
    // Never let an old response replace a newer edit, an IME candidate or a tap.
    if (composing || city || manual || query !== original) return;
    const area = place.text === value.text ? place.area : [place.text, place.area].filter(Boolean).join(" · ");
    onChange({ ...place, text: value.text, area });
  });

  useEffect(() => {
    if (city || manual || !query || composing) return;
    let stale = false;
    const timer = setTimeout(async () => {
      try {
        const results = await findPlaces(query, locale);
        if (stale) return;
        setSnapshot({ query, locale, results });
        if (results.unique) accept(results.unique, query);
      } catch {
        if (!stale) setSnapshot({ query, locale });
      }
    }, 130);
    return () => { stale = true; clearTimeout(timer); };
  }, [query, city, manual, composing, locale, retry]);

  const current = snapshot?.locale === locale && snapshot.query === query ? snapshot : undefined;
  const results = current?.results;
  const failed = Boolean(current && !results && !city && !manual);
  const exact = Boolean(city || manual);
  const missing = customLabel ? t.manual : t.missing;
  const message = failed ? t.retry : !current ? t.loading : results?.items.length ? t.choose : missing;
  const notice = !query || manual || (city && !results) ? t.prompt
    : results?.more ? t.refine : results?.ambiguous ? t.choose : undefined;
  return <>
    <EditableLocation
      {...props}
      value={manual && customLabel ? customLabel : value.text}
      placeholder={props.placeholder ?? t.placeholder}
      exact={exact}
      validationMessage={message}
      empty={message}
      notice={notice}
      credit
      retry={failed ? () => { setSnapshot(undefined); setRetry(n => n + 1); } : undefined}
      onComposing={setComposing}
      onChange={text => onChange({ text })}
      onChoose={option => {
        if (option.place) onChange(option.place);
        else if (option.manual && customLabel) onChange({ text: customLabel, manual: true });
      }}
      choices={filter => {
        const matches: Suggestion[] = results
          ? results.items.map(place => ({ label: place.text, detail: place.area, place }))
          : !filter.trim() || failed ? quickChoices(filter, locale) : [];
        if (customLabel) matches.push({ label: customLabel, manual: true });
        return matches;
      }}
    />
    {city && <small className={styles.match} role="status" data-place-match="">
      <span>✓ {value.area || city.label} · <bdi>{city.timezone}</bdi></span>
      <span>{city.latitude.toFixed(4)}°, {city.longitude.toFixed(4)}°</span>
    </small>}
  </>;
}

export function BirthTimeZoneInput(props: InputProps) {
  const [zones] = useState(() => {
    const names = new Set(["UTC", ...cities.map(city => city.timezone)]);
    try {
      Intl.supportedValuesOf?.("timeZone").forEach(zone => names.add(zone));
    } catch { /* Manual entry remains available in older WebViews. */ }
    return [...names];
  });
  return <EditableLocation
    {...props}
    exact={zones.includes(props.value)}
    empty={copy[props.locale].zones}
    choices={filter => {
      const key = filter.trim().toLowerCase().replaceAll(" ", "_");
      return zones.filter(zone => zone.toLowerCase().includes(key)).map(label => ({ label }));
    }}
  />;
}
