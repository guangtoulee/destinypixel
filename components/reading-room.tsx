"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Check, Clock3, Languages, LockKeyhole, Pause, Play, Send, X } from "lucide-react";
import { consultationPlans, type Consultation } from "@/lib/member-benefits";
import {
  clockText,
  roomLanguages,
  type RoomLanguage,
  type RoomMessage,
  type RoomState,
} from "@/lib/reading/contracts";
import css from "./reading-room.module.css";

type Props = { booking: Consultation; admin: boolean; locale: "zh" | "en"; serverNow: number; close: () => void };
type Snapshot = Omit<RoomState, "messages"> & { received: number };
type Preview = { original: string; translation: string; lang: RoomLanguage; back?: string };
type ResponseData = RoomState | { code: "preview"; translation: string } | { code: "review"; back: string };
const trouble: Record<string, [string, string]> = {
  denied: ["当前账号不能进入这次预约。", "Sign in with the account used to book."],
  occupied: ["已有另一位解读师接待。", "A different reader has already joined."],
  login: ["登录已过期，请重新登录。", "Your session expired. Please sign in again."],
  language: ["对方切换了语言，请重新翻译。", "The language changed. Please translate again."],
  early: ["还没到预约时间。", "Your session hasn’t started yet."],
  ended: ["本次预约已结束。", "This session has ended."],
  translation: ["翻译暂时失败，草稿还在，请重试。", "Translation failed. Your draft is here. Please try again."],
  RATE_LIMITED: ["请稍等片刻再发。", "Please wait a moment before sending."],
  waiting: ["等双方都进来就能发消息。", "Both people need to join before sending."],
  invalid: ["请检查消息内容后重试。", "Check the message and try again."],
};
export default function ReadingRoom({ booking, admin, locale, serverNow, close }: Props) {
  const zh = locale === "zh";
  const modal = useRef<HTMLDialogElement>(null),
    feed = useRef<HTMLDivElement>(null);
  const cursor = useRef(0),
    lock = useRef(false),
    token = useRef(""),
    closed = useRef(false);
  const [frame, setFrame] = useState<Snapshot | null>(null);
  const [messages, setMessages] = useState<RoomMessage[]>([]);
  const [language, choose] = useState<RoomLanguage>(locale);
  const [draft, write] = useState(""),
    [preview, review] = useState<Preview | null>(null);
  const [busy, working] = useState(false),
    [offline, disconnected] = useState(false);
  const [problem, warn] = useState(""),
    [halt, stop] = useState(false);
  const [anchor] = useState(() => ({ at: Date.now(), serverNow }));
  const [tick, tock] = useState(anchor.at);
  const start = Date.parse(booking.scheduled_at!);
  const minutes = consultationPlans[booking.kind].minutes;
  const now = frame ? frame.now + Math.max(0, tick - frame.received) : anchor.serverNow + tick - anchor.at;
  const end = frame?.end ?? start + minutes * 60000;
  const ended = halt || now >= end;
  const elapsed = frame
    ? frame.elapsed + (frame.paused || !frame.started ? 0 : Math.max(0, tick - frame.received))
    : 0;
  const inputLang = admin ? "zh" : (frame?.lang ?? language);
  const canWrite = Boolean(frame?.started && !ended);
  useEffect(() => {
    const dialog = modal.current!;
    const overflow = document.body.style.overflow;
    closed.current = false;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    const timer = setInterval(() => tock(Date.now()), 1000);
    return () => {
      closed.current = true;
      dialog.close();
      clearInterval(timer);
      document.body.style.overflow = overflow;
    };
  }, []);
  const request = useCallback(
    async (action: string, extra: Record<string, unknown> = {}) => {
      const r = await fetch("/api/consultations/room", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(32000),
        body: JSON.stringify({
          id: booking.id,
          desk: admin ? "admin" : "member",
          action,
          after: cursor.current,
          ...extra,
        }),
      });
      const v = await r.json();
      if (!r.ok) throw new Error(v.code);
      return v as ResponseData;
    },
    [admin, booking.id],
  );
  const accept = useCallback((data: RoomState) => {
    if (closed.current) return;
    const { messages: incoming, ...state } = data;
    const received = Date.now();
    setFrame((old) => (old && old.now > state.now ? old : { ...state, received }));
    const add = incoming.filter((m) => m.seq > cursor.current);
    if (add.length) {
      cursor.current = add[add.length - 1].seq;
      setMessages((old) => [...old, ...add]);
    }
    disconnected(false);
  }, []);
  const failed = useCallback(
    (err: unknown, background = false) => {
      if (closed.current) return;
      const code = err instanceof Error ? err.message : "";
      if (code === "ended" || code === "denied" || code === "login" || code === "occupied") {
        stop(true);
        setMessages([]);
        review(null);
        write("");
      } else if (background) {
        disconnected(true);
        return;
      }
      if (code === "language") review(null);
      warn(trouble[code]?.[zh ? 0 : 1] ?? (zh ? "网络连接不稳，请重试。" : "Connection interrupted. Please retry."));
    },
    [zh],
  );
  const joined = Boolean(frame);
  useEffect(() => {
    if (!joined || ended) return;
    let active = true,
      inflight = false;
    async function pull() {
      if (document.hidden || inflight || !active) return;
      inflight = true;
      try {
        const reply = await request("sync");
        if (active && reply.code === "ok") accept(reply);
      } catch (e) {
        if (active) failed(e, true);
      } finally {
        inflight = false;
      }
    }
    const id = setInterval(pull, offline ? 6000 : 2400);
    document.addEventListener("visibilitychange", pull);
    return () => {
      active = false;
      clearInterval(id);
      document.removeEventListener("visibilitychange", pull);
    };
  }, [joined, ended, offline, request, accept, failed]);
  useEffect(() => {
    if (feed.current) feed.current.scrollTop = feed.current.scrollHeight;
  }, [messages.length]);
  async function act(action: string) {
    if (lock.current || ended) return;
    lock.current = true;
    working(true);
    warn("");
    try {
      if (!token.current) token.current = crypto.randomUUID();
      const reply = await request(action, {
        lang: action === "join" ? language : (preview?.lang ?? frame?.lang),
        ...(["preview", "review", "send"].includes(action)
          ? { text: draft.trim(), nonce: token.current, translation: preview?.translation }
          : {}),
      });
      if (closed.current) return;
      if (reply.code === "preview" && frame?.lang)
        review({ original: draft, translation: reply.translation, lang: frame.lang });
      else if (reply.code === "review") review((old) => (old ? { ...old, back: reply.back } : null));
      else if (reply.code === "ok") {
        accept(reply);
        if (action === "send" || reply.duplicate) {
          write("");
          review(null);
          token.current = "";
        }
      }
    } catch (e) {
      failed(e);
    } finally {
      lock.current = false;
      working(false);
    }
  }
  const name = admin ? (zh ? "访客" : "Guest") : zh ? "解读师" : "Reader";
  const prompt = zh ? "把想说的话写在这里…" : "Write a message…";
  const needsPreview = admin && frame?.lang !== "zh" && !preview;
  return createPortal(
    <dialog
      ref={modal}
      className={css.panel}
      aria-labelledby="room-name"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className={css.page}>
        <header className={css.header}>
          <div>
            <small>
              DestinyPixel <span>✦</span> {minutes} MIN
            </small>
            <h2 id="room-name">{zh ? "一对一解读室" : "Private reading"}</h2>
          </div>
          <button type="button" onClick={close} aria-label={zh ? "离开解读室" : "Leave room"}>
            <X size={21} />
          </button>
        </header>
        <div className={css.bar}>
          <span>
            <i data-online={frame?.online && !offline && !ended} />
            {ended
              ? zh
                ? "已结束"
                : "Ended"
              : !frame
                ? zh
                  ? "预约专属"
                  : "By appointment"
                : offline
                  ? zh
                    ? "正在重连"
                    : "Reconnecting"
                  : frame.online
                    ? name + (zh ? "在线" : " online")
                    : name + (zh ? "暂未在线" : " offline")}
          </span>
          <span>
            <Clock3 size={15} />
            {frame?.paused ? (zh ? "计时暂停" : "Paused") : zh ? "已聊" : "Elapsed"} {clockText(elapsed)}
            {admin && canWrite && (
              <button
                type="button"
                disabled={busy}
                aria-label={frame?.paused ? "Resume" : "Pause"}
                onClick={() => act(frame?.paused ? "resume" : "pause")}
              >
                {frame?.paused ? <Play size={14} /> : <Pause size={14} />}
              </button>
            )}
          </span>
        </div>
        {ended ? (
          <div className={css.lobby}>
            <h3>{zh ? "本次会话已关闭" : "Session closed"}</h3>
            <p>
              {problem ||
                (zh
                  ? "谢谢你来聊聊。不会自动续费或扣款。"
                  : "Thanks for coming. You won’t be charged automatically.")}
            </p>
            <button type="button" className={css.primary} onClick={close}>
              {zh ? "回到预约" : "Back to bookings"}
            </button>
          </div>
        ) : !frame ? (
          <div className={css.lobby}>
            <LockKeyhole size={24} />
            <h3>
              {now < start
                ? zh
                  ? "还有 " + clockText(start - now) + " 开始"
                  : "Starts in " + clockText(start - now)
                : zh
                  ? "准备好了吗？"
                  : "Ready to join?"}
            </h3>
            <p>
              {zh
                ? "预约时间内可随时回来。双方到齐开始计时，预约时段结束后房间关闭，不自动扣费。"
                : "You can rejoin during your slot. Timing starts when both people join. The room closes at the scheduled end. No automatic charge."}
            </p>
            {!admin && (
              <label>
                {zh ? "我用什么语言聊天" : "My chat language"}
                <select value={language} onChange={(e) => choose(e.target.value as RoomLanguage)}>
                  {Object.entries(roomLanguages).map(([key, title]) => (
                    <option key={key} value={key}>
                      {title}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <p>
              {zh
                ? "跨语言时，当前消息会交给 DeepSeek 翻译。原文和译文暂存于 Supabase，时段结束后定时清理。请勿发送证件、密码或付款信息。"
                : "For cross-language chats, DeepSeek translates each message. Supabase temporarily stores messages and translations for cleanup after the session. Don’t share IDs, passwords or payment details."}
            </p>
            {problem && <p role="alert">{problem}</p>}
            <button type="button" className={css.primary} onClick={() => act("join")} disabled={busy || now < start}>
              {zh ? "同意并进入" : "Agree and join"}
              <ArrowRight size={17} />
            </button>
          </div>
        ) : (
          <>
            <div className={css.feed} role="log" ref={feed} aria-label={zh ? "对话" : "Messages"}>
              <div className={css.note}>
                <Languages size={15} />
                {frame.lang
                  ? roomLanguages[frame.lang] + " ↔ 简体中文"
                  : zh
                    ? "等待访客选择语言"
                    : "Waiting for language"}
              </div>
              {!canWrite && (
                <p className={css.wait}>
                  {zh ? "另一方进来后就能开始聊天。" : "Chat will open when the other person joins."}
                </p>
              )}
              {messages.map((m) => {
                const mine = m.by_reader === admin,
                  dual = m.lang !== "zh";
                return (
                  <article key={m.seq} className={css.bubble} data-mine={mine}>
                    <small>
                      {mine ? (zh ? "我" : "You") : name} ·{" "}
                      {new Date(m.sent_at).toLocaleTimeString(zh ? "zh-CN" : "en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </small>
                    <div lang={mine ? inputLang : admin ? "zh" : m.lang}>{mine ? m.original : m.translation}</div>
                    {dual && (
                      <details open={admin && !mine}>
                        <summary>{mine ? (zh ? "查看译文" : "Translation") : zh ? "查看原文" : "Original"}</summary>
                        <p>{mine ? m.translation : m.original}</p>
                      </details>
                    )}
                  </article>
                );
              })}
            </div>
            <form
              className={css.composer}
              onSubmit={(e) => {
                e.preventDefault();
                void act(needsPreview ? "preview" : "send");
              }}
            >
              <div className={css.note}>
                {zh ? "距预约结束 " : "Time left "}
                {clockText(end - now)} · {zh ? "计时仅供参考" : "No automatic charges"}
              </div>
              {problem && <p role="alert">{problem}</p>}
              {preview && (
                <div className={css.preview}>
                  <strong>
                    {zh ? "确认译文后发送" : "Review translation"} · {roomLanguages[preview.lang]}
                  </strong>
                  <p>{preview.original}</p>
                  <textarea
                    aria-label="Translation"
                    value={preview.translation}
                    maxLength={1800}
                    rows={3}
                    disabled={busy}
                    onChange={(e) => review({ ...preview, translation: e.target.value, back: undefined })}
                  />
                  {preview.back && (
                    <p>
                      {zh ? "回译" : "Back translation"} · {preview.back}
                    </p>
                  )}
                  <button type="button" disabled={busy} onClick={() => review(null)}>
                    {zh ? "改原文" : "Edit original"}
                  </button>
                  <button type="button" disabled={busy || !preview.translation.trim()} onClick={() => act("review")}>
                    {zh ? "回译核对" : "Translate back"}
                  </button>
                </div>
              )}
              <div className={css.send}>
                {!preview && (
                  <textarea
                    rows={2}
                    disabled={!canWrite || busy}
                    maxLength={600}
                    lang={inputLang}
                    placeholder={prompt}
                    aria-label={prompt}
                    value={draft}
                    onChange={(e) => {
                      write(e.target.value);
                      token.current = "";
                    }}
                  />
                )}
                <button
                  type="submit"
                  disabled={busy || !canWrite || !(preview ? preview.translation : draft).trim()}
                  className={css.primary}
                >
                  {busy ? (
                    "…"
                  ) : needsPreview ? (
                    <>
                      <Languages size={16} />
                      {zh ? "预览" : "Preview"}
                    </>
                  ) : preview ? (
                    <>
                      <Check size={16} />
                      {zh ? "确认发送" : "Send"}
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      {zh ? "发送" : "Send"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </dialog>,
    document.body,
  );
}
