import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Markdown from "react-markdown";
import { castManualLines } from "@/lib/iching/cast";
import { yuToJinLines } from "@/lib/journal-yu-to-jin";
import { tarotLearningHref } from "@/lib/tarot-learning/paths";
import styles from "./journal-yu-to-jin.module.css";

function Emperor() {
  return (
    <figure className={styles.emperor}>
      <a href={tarotLearningHref("emperor", "zh")}>
        <Image src="/tarot/rws/emperor.webp" width={560} height={962} sizes="150px"
          alt="皇帝逆位，身披红袍的皇帝连同石座一起倒转" />
      </a>
      <figcaption>IV　皇帝 · 逆位</figcaption>
    </figure>
  );
}

function CastDiagram() {
  const { base, changed, movingLines } = castManualLines(yuToJinLines);
  return (
    <figure className={styles.diagram} aria-label="雷地豫上六动，变火地晋">
      <div className={styles.pair}>
        {[base, changed].map((figure, i) => (
          <div key={figure.number}>
            <span>{i ? "变卦 · 第三十五卦" : "本卦 · 第十六卦"}</span>
            <h3>{i ? "火地晋" : "雷地豫"}</h3>
            <b>{i ? "上九" : "上六"}</b>
            <div className={styles.lines} aria-hidden>
              {[...figure.bitsBottomUp].reverse().map((bit, index) =>
                <i key={index} data-moving={movingLines.includes(6 - index)} data-yin={!bit} />)}
            </div>
          </div>
        ))}
        <ArrowRight size={22} strokeWidth={1.3} aria-hidden />
      </div>
      <figcaption>从下往上数，第六爻由阴变阳，其余五爻不动。</figcaption>
    </figure>
  );
}

function Timeline() {
  return (
    <figure className={styles.timeline}>
      <figcaption>事后核对的时间</figcaption>
      <ol>
        <li><time>11:48</time>他给朋友回电</li>
        <li><time>11:49</time>我截下卦图</li>
        <li><time>11:50</time>我收到私信</li>
      </ol>
    </figure>
  );
}

export default function YuToJinSection({ id, markdown }: { id: string; markdown: string }) {
  return (
    <div className={styles.prose}>
      {id === "emperor" && <Emperor />}
      <Markdown skipHtml components={id === "reply" ? { hr: CastDiagram } : undefined}>{markdown}</Markdown>
      {id === "reply" && <Timeline />}
    </div>
  );
}
