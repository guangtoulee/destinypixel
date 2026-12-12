"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Bookmark, Download, Trash2, X } from "lucide-react";
import { getPillarImagePath, getPillarSlug } from "@/lib/archetype-assets";
import type { ReportLocale } from "@/lib/report-i18n";
import { listArt, removeArt } from "./device-art";
import styles from "./device-gallery.module.css";

type Piece = { id: string; title: string; src: string; href?: string };
type Labels = Record<
  | "portrait"
  | "wallpaper"
  | "empty"
  | "guide"
  | "loading"
  | "remove"
  | "confirm"
  | "error"
  | "removeError"
  | "view"
  | "preview"
  | "save"
  | "close",
  string
>;
export function DeviceGallery({
  locale,
  names,
  copy: c,
}: {
  locale: ReportLocale;
  names: Record<string, string>;
  copy: Labels;
}) {
  const [pieces, setPieces] = useState<Piece[] | null>(null);
  const [error, setError] = useState<"error" | "removeError" | null>(null);
  const [removing, setRemoving] = useState(false);
  const [current, setCurrent] = useState<Piece | null>(null);
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const urls: string[] = [];
    let version = 0;
    async function load() {
      const rev = ++version;
      try {
        const stored = await listArt();
        if (rev !== version) return;
        const entries: Piece[] = [];
        for (const art of stored) {
          if (art.kind === "portrait" && Object.hasOwn(names, art.pillar)) {
            const href = `/discover?locale=${locale}&pillar=${getPillarSlug(art.pillar)}`;
            entries.push({
              id: art.id,
              title: `${art.pillar} · ${names[art.pillar]}`,
              src: getPillarImagePath(art.pillar),
              href,
            });
          } else if (
            art.kind === "wallpaper" &&
            art.png instanceof Blob &&
            art.png.type === "image/png"
          ) {
            const src = URL.createObjectURL(art.png);
            urls.push(src);
            entries.push({
              id: art.id,
              title: `${c.wallpaper} · ${new Date(art.savedAt).toLocaleDateString(locale)}`,
              src,
            });
          }
        }
        setPieces(entries);
        setError(null);
      } catch {
        if (rev === version) setError("error");
      }
    }
    void load();
    return () => {
      version++;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [locale, names, c.wallpaper]);
  async function remove(item: Piece) {
    if (removing || !window.confirm(c.confirm)) return;
    setRemoving(true);
    setError(null);
    try {
      await removeArt(item.id);
      setPieces((all) => all?.filter((p) => p.id !== item.id) ?? null);
      if (!item.href) URL.revokeObjectURL(item.src);
    } catch {
      setError("removeError");
    } finally {
      setRemoving(false);
    }
  }
  function preview(item: Piece) {
    setCurrent(item);
    modal.current?.showModal();
  }
  return (
    <>
      {error && (
        <p role="alert" className={styles.issue}>
          {c[error]}
        </p>
      )}
      {!pieces && !error && <p role="status">{c.loading}</p>}
      {pieces?.length === 0 && (
        <section className={styles.empty}>
          <Bookmark size={24} strokeWidth={1.3} aria-hidden />
          <h2>{c.empty}</h2>
          <p>{c.guide}</p>
        </section>
      )}
      <div className={styles.gallery}>
        {pieces?.map((p) => (
          <article key={p.id}>
            <button
              type="button"
              className={styles.art}
              onClick={() => preview(p)}
              aria-label={`${c.preview} · ${p.title}`}
            >
              <Image
                unoptimized
                width={360}
                height={480}
                loading="lazy"
                src={p.src}
                alt={p.title}
              />
            </button>
            <h2>{p.title}</h2>
            <div className={styles.actions}>
              {p.href ? (
                <a href={p.href}>
                  {c.view}
                  <ArrowUpRight size={15} aria-hidden />
                </a>
              ) : (
                <a href={p.src} download="DestinyPixel.png">
                  <Download size={15} aria-hidden />
                  {c.save}
                </a>
              )}
              <button
                type="button"
                disabled={removing}
                onClick={() => void remove(p)}
                aria-label={`${c.remove} · ${p.title}`}
              >
                <Trash2 size={16} aria-hidden />
                {c.remove}
              </button>
            </div>
          </article>
        ))}
      </div>
      <dialog
        ref={modal}
        className={styles.lightbox}
        aria-label={current?.title}
        onClose={() => setCurrent(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close();
        }}
      >
        <button
          type="button"
          onClick={() => modal.current?.close()}
          aria-label={c.close}
        >
          <X size={18} aria-hidden />
        </button>
        {current && (
          <Image
            unoptimized
            width={1200}
            height={1600}
            src={current.src}
            alt={current.title}
          />
        )}
      </dialog>
    </>
  );
}
