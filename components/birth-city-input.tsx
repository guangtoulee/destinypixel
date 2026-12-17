"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cities, cityDisplayName, resolveCity, suggestCities } from "@/lib/geo/cities";
import type { ReportLocale } from "@/lib/report-i18n";
import styles from "./birth-city-input.module.css";

const copy = {
  zh: {
    placeholder: "输入城市名、拼音或点选",
    missing: "未找到该城市，请检查拼写或从支持的城市中选择。",
    manual: "未找到该城市，可以手动输入坐标和时区。",
    zones: "可继续输入完整的 IANA 时区。",
  },
  "zh-TW": {
    placeholder: "輸入城市名、拼音或點選",
    missing: "找不到此城市，請檢查拼字或從支援的城市中選擇。",
    manual: "找不到此城市，可以手動輸入座標和時區。",
    zones: "可繼續輸入完整的 IANA 時區。",
  },
  en: {
    placeholder: "Type or choose a city",
    missing: "City not found. Check the spelling or choose a supported city.",
    manual: "City not found. You can enter coordinates and a time zone.",
    zones: "You can still enter the full IANA time zone.",
  },
  ru: {
    placeholder: "Введите или выберите город",
    missing: "Город не найден. Проверьте написание или выберите город из списка.",
    manual: "Город не найден. Можно указать координаты и часовой пояс.",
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

type Suggestion = { label: string; detail?: string; manual?: boolean };

type EditableProps = InputProps & {
  choices: (filter: string) => Suggestion[];
  exact: boolean;
  empty: string;
  validationMessage?: string;
};

// Keep the same editable input mounted while Android resizes the visual viewport.
// Only the suggestion panel moves; focus never follows a highlighted option.
function EditableLocation({
  label, name, value, onChange, onBlur, disabled, placeholder, describedBy, invalid,
  choices, exact, empty, validationMessage,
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
    onChange(option.label);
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
      onCompositionStart={() => { composing.current = true; }}
      onCompositionEnd={() => { composing.current = false; }}
      onFocus={show}
      onClick={() => { if (!expanded) show(); }}
      onBlur={() => {
        composing.current = false;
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
        {!hasMatches && <div className={styles.message} role="status">{empty}</div>}
        <div id={id} role="listbox" aria-label={label}>
          {options.map((option, index) => (
            <div
              id={`${id}-${index}`}
              key={option.label}
              role="option"
              className={styles.option}
              aria-selected={index === active}
              data-manual={option.manual || undefined}
              onClick={() => choose(option)}
            >
              <span>{option.label}</span>
              {option.detail && <small>{option.detail}</small>}
            </div>
          ))}
        </div>
      </div>,
      document.body,
    )}
  </>;
}

export function BirthCityInput(props: InputProps & { customLabel?: string }) {
  const { value, customLabel, locale } = props;
  const t = copy[locale];
  const message = customLabel ? t.manual : t.missing;
  return <EditableLocation
    {...props}
    placeholder={props.placeholder ?? t.placeholder}
    exact={Boolean(resolveCity(value)) || value === customLabel}
    validationMessage={message}
    empty={message}
    choices={filter => {
      const matches: Suggestion[] = suggestCities(filter).map(city => ({
        label: cityDisplayName(city, locale),
        detail: locale === "en" ? undefined : city.label.split(",")[0],
      }));
      if (customLabel) matches.push({ label: customLabel, manual: true });
      return matches;
    }}
  />;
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
