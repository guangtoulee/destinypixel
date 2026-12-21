"use client";

import { useEffect, useReducer, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, ChevronDown, Download, Link2, RotateCcw, SlidersHorizontal, Sparkles, Undo2 } from "lucide-react";
import { SiteHeaderV2 } from "./v2/site-chrome";
import { crystalTrio } from "@/lib/atelier-chart";
import type { CrystalChartCopy } from "@/lib/atelier-guide";
import type { AtelierPanelCopy } from "@/lib/atelier-panel-copy";
import { journalLanguageTags, sectionHref } from "@/lib/locale-links";
import { elementStyle, energyElements, gemstoneLibrary, type EnergyElement, type Gemstone } from "@/lib/energy-style";
import type { ReportLocale } from "@/lib/report-i18n";
import { beadFits, beadLayout, braceletPalette, editBracelet, startingBoard, stoneById } from "@/lib/bracelet-board";
import { exportBracelet, exportCrystalChart, paintGem } from "./atelier-drawing";
import styles from "./atelier-studio.module.css";

// Normalize geometry before rendering so server and browser math stay in sync.
const percent = (fraction: number) => `${Number((fraction * 100).toFixed(3))}%`;

function Jewel({ stone, index = 0 }: { stone: Gemstone; index?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0,0,144,144);
    paintGem(ctx,stone,72,72,72,index);
  }, [stone, index]);
  return <canvas ref={ref} className={styles.jewel} style={{ backgroundColor: stone.color }} aria-hidden width={144} height={144} />;
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  // Safari needs time to start the download before the blob URL is revoked.
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

type ChartProps = { chart: CrystalChartCopy; chartUrl: string; panel: AtelierPanelCopy };

function CrystalChart({ panel, chart, chartUrl, choose }: ChartProps & { choose: (element: EnergyElement) => void }) {
  const [exporting, setExporting] = useState<"idle" | "busy" | "error">("idle");
  const [copy, setCopy] = useState<"idle" | "done" | "manual">("idle");

  async function saveChart() {
    setExporting("busy");
    try {
      downloadBlob(await exportCrystalChart(panel, chart, chartUrl), "destinypixel-five-elements.png");
      setExporting("idle");
    } catch {
      setExporting("error");
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(chartUrl);
      setCopy("done");
    } catch {
      setCopy("manual");
    }
  }

  return (
    <section id="crystal-guide" aria-labelledby="chart-title" className={styles.chart}>
      <h2 id="chart-title">{chart.title}</h2>
      <p>{chart.intro}</p>
      <table aria-labelledby="chart-title">
        <thead>
          <tr><th scope="col">{chart.element}</th><th scope="col">{chart.stones}</th></tr>
        </thead>
        <tbody>
          {crystalTrio.map(({ element, ids }) => (
            <tr key={element}>
              <th scope="row">
                <button type="button" aria-controls="choose-stones" onClick={() => choose(element)}>
                  {panel.elements[element]}<ArrowUpRight aria-hidden size={15} />
                </button>
                <small>{chart.colors[element]}</small>
              </th>
              <td>
                <div className={styles.pairing}>
                  <ul>{ids.map(id => (
                    <li key={id}><Jewel stone={stoneById.get(id)!} />{panel.stones[id].name}</li>
                  ))}</ul>
                  <p>{chart.pairing[element]}</p>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={styles.chartActions}>
        <button type="button" onClick={saveChart} disabled={exporting === "busy"}>
          <Download size={16} aria-hidden />{exporting === "busy" ? panel.copy.downloading : chart.download}
        </button>
        <button type="button" aria-live="polite" onClick={copyLink}>
          <Link2 size={16} aria-hidden />{copy === "done" ? chart.copied : chart.link}
        </button>
        {copy === "manual" && <input readOnly aria-label={chart.link} value={chartUrl} onFocus={e => e.target.select()} />}
        {exporting === "error" && <p role="alert">{panel.copy.failed}</p>}
      </div>
    </section>
  );
}

export default function AtelierExperience({
  panel, chart, chartUrl, initialLocale: locale, initialFocus = "All", children,
}: ChartProps & {
  initialLocale: ReportLocale;
  initialFocus?: EnergyElement | "All";
  children?: ReactNode;
}) {
  const router = useRouter();
  const c = panel.copy;
  const name = (stone: Gemstone) => panel.stones[stone.id].name;
  const elementName = (key: EnergyElement) => panel.elements[key];
  const [focus, setFocus] = useState(initialFocus);
  const [{ board, previous }, edit] = useReducer(editBracelet, startingBoard);
  const [download, setDownload] = useState<"idle" | "busy" | "error">("idle");
  const { style, size, count, ids } = board;
  const palette = gemstoneLibrary.filter(stone => focus === "All" || stone.element === focus);
  const breakdown = braceletPalette(ids);
  const full = ids.length >= count;
  const empty = !ids.length;
  const fit = `${c[style]} · ${size} mm · ${count}`;
  const filterSuffix = focus === "All" ? "" : `element=${focus}`;

  useEffect(() => {
    document.documentElement.lang = journalLanguageTags[locale];
    try { window.localStorage.setItem("destinypixel-locale", locale); } catch { /* The URL still selects the language. */ }
  }, [locale]);

  function languageLink(target: ReportLocale) {
    const path = sectionHref("/atelier",target);
    return filterSuffix ? `${path}${target === "en" ? "?" : "&"}${filterSuffix}` : path;
  }

  function chooseElement(element: EnergyElement) {
    setFocus(element);
    const tray = document.getElementById("choose-stones");
    tray?.focus({ preventScroll: true });
    tray?.scrollIntoView({ block: "start" });
  }

  async function downloadImage() {
    if (download === "busy" || empty) return;
    setDownload("busy");
    try {
      const png = await exportBracelet(board,name,c[style]);
      downloadBlob(png,`destinypixel-${size}mm-${count}.png`);
      setDownload("idle");
    } catch {
      setDownload("error");
    }
  }

  return (
    <main className={`atelier-site ${styles.page}`} lang={journalLanguageTags[locale]} data-server-localized>
      <SiteHeaderV2
        locale={locale} current="atelier" basePath="/atelier"
        localePath={languageLink}
        onLocaleChange={target => router.push(languageLink(target) + window.location.hash, { scroll: false })}
      />
      <section id="design-bracelet" className={styles.studio}>
        <div className={styles.intro}>
          <span><Sparkles size={15} aria-hidden />{c.eyebrow}</span>
          <h1>{c.title}</h1>
          <p>{c.lead} <a href="#crystal-guide">{chart.title}</a></p>
        </div>
        <div className={styles.workspace}>
          <aside className={styles.preview} aria-label={c.creation}>
            <div className={styles.board} data-atelier-export>
              {beadLayout(count).map(({x,y,diameter}, index) => {
                const stone = stoneById.get(ids[index]);
                const position = { left: percent(x), top: percent(y), width: percent(diameter) };
                if (!stone) return <i key={index} style={position} className={styles.slot} data-next={index === ids.length} />;
                const label = `${c.remove} · ${index + 1} · ${name(stone)}`;
                return (
                  <button key={index} type="button" className={styles.bead} style={position} title={label} aria-label={label}
                    onClick={() => edit({type: "remove", index})}>
                    <Jewel stone={stone} index={index} />
                  </button>
                );
              })}
              <div className={styles.centre}>
                <span aria-live="polite" aria-atomic="true">{ids.length} / {count}</span>
                {empty ? (
                  <button type="button" onClick={() => edit({ type: "sample" })}>
                    <span aria-hidden>{["lapis","clear-quartz","tiger-eye"].map(id => <Jewel key={id} stone={stoneById.get(id)!} />)}</span>
                    {c.sample}
                  </button>
                ) : (
                  <small>{full ? c.full : `${size} mm · ${name(stoneById.get(ids.at(-1)!)!)}`}</small>
                )}
              </div>
            </div>
            <div className={styles.actions}>
              <button type="button" onClick={() => edit({ type: "undo" })} disabled={!previous.length} title={c.undo} aria-label={c.undo}>
                <Undo2 size={17} aria-hidden /><span>{c.undo}</span>
              </button>
              <button type="button" onClick={() => edit({ type: "clear" })} disabled={empty} title={c.reset} aria-label={c.reset}>
                <RotateCcw size={16} aria-hidden /><span>{c.reset}</span>
              </button>
              <button type="button" onClick={downloadImage} disabled={download === "busy" || empty} aria-label={c.download}>
                <Download size={17} aria-hidden /><span>{download === "busy" ? c.downloading : c.download}</span>
              </button>
            </div>
            {download === "error" && <p role="alert">{c.failed}</p>}
          </aside>
          <div className={styles.tray}>
            <details className={styles.fit}>
              <summary>
                <SlidersHorizontal size={17} aria-hidden /><span>{c.fit}</span>
                <small>{fit}</small><ChevronDown size={15} aria-hidden />
              </summary>
              <div className={styles.settings}>
                <fieldset>
                  <legend>{c.gender}</legend>
                  {(["female", "male"] as const).map(value =>
                    <button type="button" key={value} aria-pressed={style===value}
                      onClick={() => edit({type: "fit", style: value})}>{c[value]}</button>)}
                </fieldset>
                <fieldset>
                  <legend>{c.beadSize}</legend>
                  {[8,10,12,14].map(value =>
                    <button type="button" key={value} aria-pressed={size===value}
                      onClick={() => edit({type: "fit", size: value})}>{value} mm</button>)}
                </fieldset>
                <fieldset>
                  <legend>{c.beadCount}</legend>
                  {beadFits[style][size].map(value =>
                    <button type="button" key={value} aria-pressed={count===value}
                      onClick={() => edit({type: "fit", count: value})}>{value}</button>)}
                </fieldset>
                <p>{c.hint}</p>
              </div>
            </details>
            <details className={styles.reading}>
              <summary>
                {c.analysis}
                <span aria-hidden className={styles.strip}>
                  {breakdown.filter(part => part.value).map(({element,value}) =>
                    <i key={element} style={{ flex: value, background: elementStyle[element].accent }} />)}
                </span>
                <ChevronDown size={16} aria-hidden />
              </summary>
              {empty ? <p>{c.start}</p> : <>
                <h3>{c.balance}</h3>
                <ul>
                  {breakdown.map(({element,percent}) => (
                    <li key={element}>
                      <span>{elementName(element)}</span>
                      <i><b style={{ width: `${percent}%`, background: elementStyle[element].accent }} /></i>
                      <span>{percent}%</span>
                    </li>
                  ))}
                </ul>
                <p>{c.note}</p>
                <h3>{c.selected}</h3>
                <ol>
                  {ids.map((id, index) => {
                    const stone = stoneById.get(id)!;
                    return <li key={index}>
                      <button type="button" onClick={() => edit({type:"remove", index})}>
                        <Jewel stone={stone} /><span>{index+1} · {name(stone)}<em>{elementName(stone.element)} · {panel.stones[stone.id].aura}</em></span><small>{c.remove}</small>
                      </button>
                    </li>;
                  })}
                </ol>
              </>}
            </details>
            <section id="choose-stones" tabIndex={-1} className={styles.pick}>
              <h2>{c.archive}</h2>
              <div className={styles.filters} role="group" aria-label={c.filter}>
                {(["All", ...energyElements] as const).map(item =>
                  <button type="button" key={item} aria-pressed={focus===item} onClick={() => setFocus(item)}>
                    {item === "All" ? c.all : elementName(item)}
                  </button>)}
              </div>
              <div className={styles.stones}>
                {palette.map(stone => {
                  const qty = ids.filter(id => id === stone.id).length;
                  const label = `${c.add} · ${name(stone)} · ${elementName(stone.element)}`;
                  return (
                    <button key={stone.id} type="button" data-picked={!!qty} aria-disabled={full}
                      onClick={() => edit({ type: "add", id: stone.id })} aria-label={label} title={label}>
                      <Jewel stone={stone} />
                      <strong>{name(stone)}</strong>
                      <small>{elementName(stone.element)}</small>
                      {qty>0 && <b>×{qty}</b>}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </section>
      <CrystalChart panel={panel} chart={chart} chartUrl={chartUrl} choose={chooseElement} />
      {children}
    </main>
  );
}
