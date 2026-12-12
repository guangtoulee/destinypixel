"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { signName, type CompatibilityCopy } from "@/lib/compatibility/copy";
import { baziCopy } from "@/lib/compatibility/bazi-copy";
import type { CompatibilityResult } from "@/lib/compatibility/model";
import { compatibilityTimeCopy } from "@/lib/compatibility/time-copy";
import type { ReportLocale } from "@/lib/report-i18n";
import { drawPair, orbitFacts, phaseInk } from "./compatibility-orbits-art";
import styles from "./compatibility-orbits.module.css";

const labels = {
  en: {
    pause: "Pause the trails",
    play: "Resume the trails",
    compare: "Select a theme to compare",
    sky: "Each centre shows a Day Stem. The lights mark the planets for this theme.",
    phases:
      "The coloured arcs show each element’s share of the known stems and branches.",
    two: "These paths illustrate your Day Stems. No planetary aspects are used.",
  },
  zh: {
    pause: "暂停光轨",
    play: "继续播放光轨",
    compare: "点选主题，对照彼此",
    sky: "盘心是两人的日干，环上亮点标出这个主题对应的星体。",
    phases: "彩色圆弧表示各五行在已知干支中的占比。",
    two: "双轨呈现两人的日干关系，日期版不使用星盘相位。",
  },
  "zh-TW": {
    pause: "暫停光軌",
    play: "繼續播放光軌",
    compare: "點選主題，對照彼此",
    sky: "盤心是兩人的日干，環上亮點標出這個主題對應的星體。",
    phases: "彩色圓弧表示各五行在已知干支中的佔比。",
    two: "雙軌呈現兩人的日干關係，日期版不使用星盤相位。",
  },
  ru: {
    pause: "Приостановить движение",
    play: "Продолжить движение",
    compare: "Выберите тему для сравнения",
    sky: "В центре каждого круга — ствол дня. Огоньки отмечают планеты выбранной темы.",
    phases:
      "Цветные дуги показывают доли пяти элементов среди известных стволов и ветвей.",
    two: "Две линии символизируют связь стволов дня. При сравнении по датам аспекты планет не учитываются.",
  },
};

export default function CompatibilityOrbits({
  result,
  copy: c,
  locale,
  children,
}: {
  result: CompatibilityResult;
  locale: ReportLocale;
  copy: CompatibilityCopy;
  children: ReactNode;
}) {
  const t = useMemo(() => compatibilityTimeCopy(locale), [locale]);
  const l = labels[locale];
  const dateOnly = result.mode === "date-only";
  const [selected, choose] = useState(0);
  const [paused, setPaused] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef({ seconds: 0 });
  const dimension = result.dimensions[selected].id;
  const distribution = dimension === "rhythm";
  const facts = useMemo(
    () => orbitFacts(result, dimension),
    [result, dimension],
  );
  const themes = dateOnly ? t.dimensions : c.dimensions;
  const relationship = useMemo(
    () => baziCopy(locale)[result.baziConnection.kind],
    [locale, result.baziConnection.kind],
  );
  useEffect(() => {
    if (canvas.current)
      return drawPair(
        canvas.current,
        facts,
        dimension,
        paused,
        elapsed.current,
      );
  }, [facts, dimension, paused]);

  return (
    <div className={styles.wrapper} data-compatibility-orbits>
      <div className={styles.panel}>
        <header className={styles.header}>
          <h2 id="connection-result">{dateOnly ? t.dateOnly : c.result}</h2>
          <button
            className={styles.toggle}
            type="button"
            aria-label={paused ? l.play : l.pause}
            title={paused ? l.play : l.pause}
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </header>
        <div className={styles.scene}>
          <canvas ref={canvas} aria-hidden="true" />
          {facts.map((f, i) => (
            <span className={styles.stem} key={i} aria-hidden="true">
              {f.pillar[0]}
            </span>
          ))}
          <div className={styles.score}>
            <strong>{result.score}</strong>
            <span>{c.score}</span>
          </div>
        </div>
        <p className={styles.prompt}>{l.compare}</p>
        <div
          role="group"
          aria-label={l.compare}
          className={styles.themes}
          data-pair={dateOnly}
        >
          {result.dimensions.map((d, i) => (
            <button
              type="button"
              key={d.id}
              aria-pressed={i === selected}
              aria-controls="connection-evidence"
              data-orbit-dimension={d.id}
              onClick={() => choose(i)}
            >
              <span>{themes[i]}</span>
              <strong>{d.score}</strong>
            </button>
          ))}
        </div>
        <div id="connection-evidence" aria-live="polite" aria-atomic="true">
          <div className={styles.evidence}>
            {facts.map((f, i) => (
              <div className={styles.person} key={i}>
                <h3>
                  <span>{c.people[i]}</span> · {f.pillar} ·{" "}
                  {c.elements[f.dayElement]}
                </h3>
                {dateOnly && !distribution && <p>{f.animal}</p>}
                {f.lights.map(({ body, placement }) => (
                  <p key={body}>
                    {c.bodies[body]} ·{" "}
                    {signName(placement.sign, placement.signCn, locale)}{" "}
                    {(placement.longitude % 30).toFixed(2)}°
                  </p>
                ))}
                {f.lights[0] && (
                  <p className={styles.trait}>
                    {c.traits[f.lights[0].placement.element][selected]}
                  </p>
                )}
                {distribution && (
                  <div className={styles.shares}>
                    {f.distribution.map(({ element, portion }) => (
                      <span key={element} style={{ color: phaseInk[element] }}>
                        {c.elements[element]} {Math.round(portion * 1000) / 10}%
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <p className={styles.note}>
            {!distribution && <strong>{relationship} · </strong>}
            {dateOnly
              ? distribution
                ? l.phases
                : l.two
              : distribution
                ? l.phases + " " + l.sky
                : l.sky}
          </p>
        </div>
      </div>
      <div className={styles.footer}>
        <p>{dateOnly ? t.note : c.scoreNote}</p>
        <div>{children}</div>
      </div>
    </div>
  );
}
