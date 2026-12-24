import {
  chineseReading,
  chineseText,
  folkReading,
  type ChineseLocale,
} from "@/lib/hexagram-learning/annotations";
import type { HexagramArticle } from "@/lib/hexagram-learning/content";
import { hexagramDiagramLabel } from "./hexagram-diagram";
import { trigramHref } from "@/lib/trigram-learning/paths";
import { isTrigramId } from "@/lib/trigram-learning/identity";
import { trigramCopy } from "@/lib/trigram-learning/copy";
import s from "@/app/journal/hexagram-reader.module.css";

type Props = { article: HexagramArticle; locale: ChineseLocale };
type Notes = ReturnType<typeof chineseReading>;

export function Figure({ article: a, locale }: Props) {
  const t = (text: string) => chineseText(locale, text);
  return (
    <figure id="figure" className={s.figure}>
      <nav aria-label={hexagramDiagramLabel(a.linesBottomUp, locale)} data-hexagram-diagram>
        {[...a.lineNotes].reverse().map(({ label, position }) => {
          const yang = a.linesBottomUp[position - 1] === 1;
          return (
            <a
              href={`#line-${position}`}
              key={position}
              data-position={position}
              data-yang={yang}
              aria-label={label + " · " + t(yang ? "阳爻" : "阴爻") + " · " + t("读爻辞")}
            >
              <span aria-hidden="true">
                <i />
                <i />
              </span>
              {label}
            </a>
          );
        })}
      </nav>
      <figcaption>{t("从下往上数，点一爻读解说")}</figcaption>
    </figure>
  );
}

export function FolkSection({
  article: a,
  locale,
}: {
  article: HexagramArticle;
  locale: ChineseLocale | "en";
}) {
  const f = folkReading(a.id, locale);
  const t = (cn: string, en: string) => (locale === "en" ? en : chineseText(locale, cn));
  const page = a.kingWenNumber * 2;
  return (
    <section className={s.folk} id="jin-qian-ke" data-folk-reading>
      <p className={s.label}>
        {t("民间解读", "Folk tradition")}　·　{t("《金钱课》", "Jin Qian Ke")}
      </p>
      <h2>{f.image}</h2>
      <p>{f.scene}</p>
      <div className={s.verse} lang="zh-Hans" aria-label={t("课辞原文", "Original Chinese verse")}>
        {f.verse.map((line, i) => (
          <span key={i}>{line}</span>
        ))}
      </div>
      <h3>{t("卦意", "What the story means")}</h3>
      <p>{f.meaning}</p>
      <small>
        {t(
          `课辞照录《金钱课》第${page}页。故事和卦意据扶虚子译文整理。课辞中的吉凶是旧时说法。`,
          `Chinese verse from Jin Qian Ke, p. ${page}. The story and its meaning are adapted from Fuxuzi’s text. The verse records traditional beliefs.`,
        )}
      </small>
    </section>
  );
}

export function readingSections(locale: ChineseLocale) {
  return [
    ["zhouyi", "卦辞与卦象"],
    ["jin-qian-ke", "《金钱课》"],
    ["lines", "六爻详解"],
    ["story", "生活里的例子"],
    ["sources", "原文出处"],
  ].map(([id, title]) => ({ id, title: chineseText(locale, title) }));
}

export function ChineseNotes({ article: a, locale, notes: n }: Props & { notes: Notes }) {
  const t = (text: string) => chineseText(locale, text);
  const trigrams = trigramCopy(locale);
  const pair = [a.upperTrigram, a.lowerTrigram].filter((item, i, both) => !i || item.id !== both[0].id);
  return (
    <div className={s.reading} data-chinese-reading>
      <section id="zhouyi">
        <h2>{t("《周易》卦辞")}</h2>
        <blockquote>{a.guaci.classical}</blockquote>
        <p>{n.judgment}</p>
        <h2>{t("卦象")}</h2>
        <blockquote>
          {n.image}
          <cite>{t("《象传》")}</cite>
        </blockquote>
        <p>{n.plainImage}</p>
        <aside className={s.benyi}>
          <h3>
            <a href={n.benyiUrl} target="_blank" rel="noreferrer">
              {t("朱熹《周易本义》")}
            </a>{" "}
            · {t("白话转述")}
          </h3>
          <p>{n.commentary}</p>
        </aside>
      </section>
      <FolkSection article={a} locale={locale} />
      <section id="lines">
        <h2>{t("六爻详解")}</h2>
        <p className={s.hint}>{t("从最下面的初爻读起。整条是阳爻，叫九。中间断开的是阴爻，叫六。")}</p>
        {n.lines.map((line) => (
          <section
            id={`line-${line.position}`}
            className={s.line}
            key={line.position}
            data-line={line.position}
          >
            <h3>
              <a href="#figure" aria-label={t("返回卦图")}>
                {line.label}
              </a>
              {line.classical}
            </h3>
            <p>{line.plain}</p>
            <small>
              {t("《小象》")}
              {line.xiang}
            </small>
          </section>
        ))}
        {n.special && (
          <section className={s.line}>
            <h3>
              <span>{n.special.label}</span>
              {n.special.classical}
            </h3>
            <p>{n.special.plain}</p>
            <small>
              {t("《小象》")}
              {n.special.xiang}
            </small>
          </section>
        )}
      </section>
      <section id="story">
        <p className={s.label}>{t("生活里的例子")}</p>
        <h2>{a.modernExample.title}</h2>
        {a.modernExample.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p className={s.closing}>{a.closing}</p>
      </section>
      <section id="sources" className={s.sources}>
        <h2>{t("原文出处")}</h2>
        <a href={n.classicUrl} target="_blank" rel="noreferrer">
          《周易》{a.name}
          {t("卦 · 卦辞、爻辞和《象传》")} ↗
        </a>
        <a href={n.benyiUrl} target="_blank" rel="noreferrer">
          {t("朱熹《周易本义》 · 四库全书本")} ↗
        </a>
        <p>{t(`《金钱课》扶虚子译文，第${2 * a.kingWenNumber - 1}、${2 * a.kingWenNumber}页。`)}</p>
        <small>{t("经文和《象传》保留古字。白话解说与生活故事由本站整理撰写。")}</small>
        <nav aria-label={t("相关八卦")}>
          {pair.map((x) =>
            isTrigramId(x.id) ? (
              <a key={x.id} href={trigramHref(x.id, locale)}>
                {x.symbol} {trigrams.names[x.id]} →
              </a>
            ) : null,
          )}
        </nav>
      </section>
    </div>
  );
}
