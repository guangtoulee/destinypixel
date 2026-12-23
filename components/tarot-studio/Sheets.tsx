/* eslint-disable @next/next/no-img-element -- Display the same local WebP as the installed deck. */
import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  Download,
  Heart,
  BriefcaseBusiness,
  NotebookPen,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { sectionHref, languageNames } from "@/lib/locale-links";
import type { StudioCard } from "@/lib/tarot-studio/guide";
import type { Copy, Locale } from "@/lib/tarot-studio/copy";
import {
  entryPrefix,
  makeEntry,
  readEntries,
  sorted,
  type Board,
  type Entry,
  type Mode,
} from "@/lib/tarot-studio/table";
import { exportCard } from "@/lib/tarot-studio/export-card";

export type Panel =
  | null
  | { kind: "language" | "history" | "write" | "question" | "cut" | "album" }
  | { kind: "reset"; mode: Mode }
  | { kind: "review"; entry: Entry }
  | { kind: "guide"; id: string; reversed?: boolean };
type Props = {
  cards: StudioCard[];
  locale: Locale;
  c: Copy;
  board: Board;
  question: string;
  notes: string;
  setQuestion: (q: string) => void;
  setNotes: (n: string) => void;
  panel: NonNullable<Panel>;
  setPanel: (p: Panel) => void;
  start: (m: Mode) => void;
  onCut: (n: number) => void;
  notice: (text: string) => void;
};
export function Sheets({
  cards,
  locale,
  c,
  board,
  question,
  notes,
  setQuestion,
  setNotes,
  panel,
  setPanel,
  start,
  onCut,
  notice,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [trail, setTrail] = useState<NonNullable<Panel>[]>([]);
  const finger = useRef<number | null>(null);
  const pressedInSheet = useRef(false);
  const [zoom, setZoom] = useState(false);
  const [point, setPoint] = useState(Math.floor(board.deck.length / 2));
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<Entry[]>([]);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const { kind } = panel;
  const time = (entry: Entry) =>
    new Date(entry.at).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });
  const title = {
    language: c.lang,
    history: c.entries,
    write: c.entry,
    question: c.question,
    cut: c.split,
    album: c.album,
    guide: c.guide,
    review: c.entry,
    reset: panel.kind === "reset" && panel.mode !== board.mode ? c.change : c.fresh,
  }[kind];
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    dialog.current?.querySelector(".ts-content")?.scrollTo(0, 0);
    if (kind !== "history") return;
    const refresh = () => {
      try {
        setRows(readEntries(localStorage));
      } catch {
        setError(c.error);
      }
    };
    const frame = requestAnimationFrame(refresh);
    window.addEventListener("storage", refresh);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("storage", refresh);
    };
  }, [kind, c.error]);
  function go(to: NonNullable<Panel>) {
    setTrail([...trail, panel]);
    setPanel(to);
    setZoom(false);
    setError("");
    setDeleting(false);
  }
  function back() {
    if (zoom) {
      setZoom(false);
      return;
    }
    setPanel(trail.at(-1) ?? null);
    setTrail(trail.slice(0, -1));
    setError("");
    setDeleting(false);
  }
  function save() {
    if (!board.placed.length) {
      setError(c.notYet);
      return;
    }
    const row = makeEntry(board, question, notes);
    try {
      localStorage.setItem(entryPrefix + row.id, JSON.stringify(row));
      setPanel(null);
      notice(c.saved);
    } catch {
      setError(c.error);
    }
  }
  function remove(entry: Entry) {
    if (!deleting) {
      setDeleting(true);
      return;
    }
    try {
      localStorage.removeItem(entryPrefix + entry.id);
      setRows(rows.filter((r) => r.id !== entry.id));
      back();
    } catch {
      setError(c.error);
    }
  }
  async function download(entry: Entry) {
    setError("");
    setExporting(true);
    try {
      await exportCard(entry, cards, c, locale);
    } catch {
      setError(c.unavailable);
    } finally {
      setExporting(false);
    }
  }
  const field = (
    <label>
      {c.intention}
      <input
        maxLength={240}
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder={c.optional}
        autoComplete="off"
      />
    </label>
  );
  function summary(entry: Pick<Entry, "mode" | "placed">, interactive = true) {
    return (
      <div className="ts-minis">
        {sorted(entry).map((p) => {
          const card = cards.find((card) => card.id === p.id)!;
          const slot =
            entry.mode === "three"
              ? [c.past, c.now, c.future][p.slot]
              : entry.mode === "today"
                ? c.day
                : p.slot + 1;
          const body = (
            <>
              <img
                src={p.up ? card.image : "/tarot-studio/back.svg"}
                data-reversed={p.up && p.reversed}
                alt=""
              />
              {interactive && (
                <>
                  <b>
                    {slot} · {p.up ? card.name : c.unrevealed}
                  </b>
                  {p.up && <span>{p.reversed ? c.reversed : c.upright}</span>}
                </>
              )}
            </>
          );
          return interactive ? (
            <button
              key={p.id}
              disabled={!p.up}
              onClick={() => go({ kind: "guide", id: p.id, reversed: p.reversed })}
            >
              {body}
            </button>
          ) : (
            <span key={p.id}>{body}</span>
          );
        })}
      </div>
    );
  }
  const card = panel.kind === "guide" ? cards.find((item) => item.id === panel.id) : undefined;
  const results =
    kind === "album"
      ? cards.filter((item) =>
          [item.name, item.number, ...item.symbols]
            .join(" ")
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
        )
      : [];
  return (
    <dialog
      ref={dialog}
      className="ts-sheet"
      aria-labelledby="ts-title"
      onPointerDownCapture={() => {
        pressedInSheet.current = true;
      }}
      onClickCapture={(e) => {
        // A card opens this dialog on pointerup. Mobile browsers can retarget
        // the following click to the artwork. Keep keyboard activations (detail 0).
        if (e.detail > 0 && !pressedInSheet.current) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      onCancel={(e) => {
        e.preventDefault();
        back();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) setPanel(null);
      }}
    >
      <section>
        <div
          className="ts-sheethead"
          onPointerDown={(e) => {
            if (e.target instanceof Element && !e.target.closest("button")) {
              e.currentTarget.setPointerCapture(e.pointerId);
              finger.current = e.clientY;
            }
          }}
          onPointerCancel={() => {
            finger.current = null;
          }}
          onPointerUp={(e) => {
            if (finger.current !== null && e.clientY - finger.current > 55) back();
            finger.current = null;
          }}
        >
          <div>
            {(trail.length > 0 || zoom) && (
              <button aria-label={c.back} onClick={back}>
                <ChevronLeft />
              </button>
            )}
          </div>
          <h2 id="ts-title">{title}</h2>
          <button aria-label={c.close} onClick={() => setPanel(null)}>
            <X />
          </button>
        </div>
        <div className="ts-content">
          {kind === "language" &&
            (["zh", "zh-TW", "en"] as const).map((l) => (
              <a className="ts-row" key={l} href={sectionHref("/tarot-studio", l)} hrefLang={l}>
                {languageNames[l]}
                {l === locale && <Check />}
              </a>
            ))}
          {panel.kind === "reset" && (
            <>
              <p>{c.lose}</p>
              <div className="ts-pair">
                <button onClick={back}>{c.cancel}</button>
                <button className="ts-primary" onClick={() => start(panel.mode)}>
                  {c.start}
                </button>
              </div>
            </>
          )}
          {kind === "cut" && (
            <>
              <div className="ts-split">
                {[point, board.deck.length - point].map((n, i) => (
                  <div key={i}>
                    <i style={{ boxShadow: `0 ${n * 0.18}px #a3865e,0 ${n * 0.18 + 3}px 12px #060f15` }} />
                    {n}
                  </div>
                ))}
              </div>
              <input
                aria-label={c.split}
                type="range"
                min={1}
                max={board.deck.length - 1}
                value={point}
                onChange={(e) => setPoint(+e.target.value)}
              />
              <p>{c.cutHelp}</p>
              <button className="ts-primary" onClick={() => onCut(point)}>
                {c.cut}
              </button>
            </>
          )}
          {kind === "question" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                back();
              }}
            >
              {field}
              <button className="ts-primary">{c.done}</button>
            </form>
          )}
          {kind === "write" && (
            <>
              {board.placed.length ? summary(board) : <p>{c.notYet}</p>}
              {field}
              <label>
                {c.notes}
                <textarea
                  maxLength={12000}
                  placeholder={c.noteHint}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </label>
              <p>{c.local}</p>
              <button className="ts-primary" disabled={!board.placed.length} onClick={save}>
                <NotebookPen />
                {c.store}
              </button>
            </>
          )}
          {kind === "history" && (
            <>
              {!rows.length && !error && <p>{c.noEntries}</p>}
              {rows.map((entry) => (
                <button
                  className="ts-row ts-record"
                  key={entry.id}
                  onClick={() => go({ kind: "review", entry })}
                >
                  <div>
                    <small>
                      {time(entry)} · {c[entry.mode]}
                    </small>
                    <b>{entry.question || c.untitled}</b>
                  </div>
                  {summary({ ...entry, placed: entry.placed.slice(0, 3) }, false)}
                </button>
              ))}
              <p>{c.local}</p>
            </>
          )}
          {panel.kind === "review" && (
            <>
              <small>
                {time(panel.entry)} · {c[panel.entry.mode]}
              </small>
              <h3>{panel.entry.question || c.untitled}</h3>
              {panel.entry.mode === "free" && (
                <div className="ts-replay" aria-hidden="true">
                  {panel.entry.placed.map((piece) => (
                    <img
                      key={piece.id}
                      alt=""
                      data-reversed={piece.up && piece.reversed}
                      src={
                        piece.up
                          ? cards.find((card) => card.id === piece.id)!.image
                          : "/tarot-studio/back.svg"
                      }
                      style={{
                        left: piece.x * 100 + "%",
                        top: piece.y * 100 + "%",
                        translate: -piece.x * 100 + "% " + -piece.y * 100 + "%",
                      }}
                    />
                  ))}
                </div>
              )}
              {summary(panel.entry)}
              <p className="ts-notes">{panel.entry.notes}</p>
              <button className="ts-primary" disabled={exporting} onClick={() => download(panel.entry)}>
                <Download />
                {c.image}
              </button>
              {deleting && <p>{c.confirm}</p>}
              <div className="ts-pair">
                {deleting && <button onClick={() => setDeleting(false)}>{c.cancel}</button>}
                <button className="ts-danger" onClick={() => remove(panel.entry)}>
                  <Trash2 />
                  {deleting ? c.ok : c.remove}
                </button>
              </div>
            </>
          )}
          {kind === "album" && (
            <>
              <label className="ts-search">
                <Search />
                <input
                  type="search"
                  placeholder={c.filter}
                  aria-label={c.filter}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
              {!results.length && <p>{c.none}</p>}
              <div className="ts-grid">
                {results.map((item) => (
                  <button key={item.id} onClick={() => go({ kind: "guide", id: item.id })}>
                    <img loading="lazy" src={item.image} alt="" />
                    {item.name}
                  </button>
                ))}
              </div>
            </>
          )}
          {panel.kind === "guide" && card && (
            <>
              <div className="ts-detail" data-zoom={zoom}>
                <button
                  className="ts-art"
                  aria-label={zoom ? c.shrink : c.enlarge}
                  onClick={() => setZoom(!zoom)}
                >
                  <img alt={card.name} src={card.image} data-reversed={panel.reversed} />
                </button>
                <div>
                  <small>
                    {card.number}
                    {panel.reversed !== undefined && " · " + (panel.reversed ? c.reversed : c.upright)}
                  </small>
                  <h3>{card.name}</h3>
                  <b>{card.symbols.join(" · ")}</b>
                  <p>{card.imageNote}</p>
                </div>
              </div>
              <Reading card={card} c={c} reversed={!!panel.reversed} />
              <details key={card.id} className="ts-compare">
                <summary>{panel.reversed ? c.compareUpright : c.compareReversed}</summary>
                <Reading card={card} c={c} reversed={!panel.reversed} comparison />
              </details>
              <small>{c.source}</small>
            </>
          )}
          {error && <p role="alert">{error}</p>}
        </div>
      </section>
    </dialog>
  );
}

// Keep the drawn card (including its artwork) fixed when comparing meanings.
function Reading({
  card,
  c,
  reversed,
  comparison = false,
}: {
  card: StudioCard;
  c: Copy;
  reversed: boolean;
  comparison?: boolean;
}) {
  return (
    <>
      <div className="ts-meaning" data-active={!comparison}>
        <strong>{reversed ? c.reversed : c.upright}</strong>
        <p>{reversed ? card.reversed : card.upright}</p>
      </div>
      {(
        [
          ["love", "loveRev", Heart],
          ["work", "workRev", BriefcaseBusiness],
          ["reflection", "reflectionRev", Sparkles],
        ] as const
      ).map(([key, reverseKey, Icon]) => (
        <div className="ts-prompt" key={key}>
          <strong>
            <Icon />
            {c[key]}
          </strong>
          <p>{card[reversed ? reverseKey : key]}</p>
        </div>
      ))}
    </>
  );
}
