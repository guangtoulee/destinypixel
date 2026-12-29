import { celestialCopy } from "@/lib/celestial/copy";
import type { JournalLocale } from "@/lib/journal";

const practice = {
  en: {
    heading: "Three cards on the table, no AI reading. What now?",
    keep: "If your spread is still open, leave it in place. Tap each card name below the table to read its meaning. Note the position and whether the card is upright or reversed. You can finish with the cards you drew.",
    example: "For a fresh exercise, take the same three cards from the portfolio example. This time, choose the table’s positions before turning the cards over. Here’s how the designer might read them.",
    lines: [
      "Eight of Pentacles. I’ve redone the cover six times.",
      "Four of Cups. Someone suggested a brighter colour. I nearly crossed that one off without reading the rest.",
      "Three of Pentacles. I’ll sit down with another designer and ask, “Where can you first tell which part of the project was mine?”",
    ],
    join: "What changed between the second and third cards? “I’m tired of hearing about the cover, but I do want to know if my part in the work comes through.” On your own spread, try filling the gap between the last two cards in one sentence.",
  },
  zh: {
    heading: "三张牌翻完了，AI 解读没出来，怎么接着读？",
    keep: "牌桌还开着的话，先别刷新，也不用重抽。点牌桌下方的牌名就能看牌义。按顺序记下每张牌落在哪个位置，是正位还是逆位。",
    example: "另做一遍练习。还是上文那三张牌，这次在翻牌前就用牌桌上的三个位置。换成那位设计师自己说，可能是这样。",
    lines: [
      "星币八。光是作品集的封面，我就改了六版。",
      "圣杯四。又有人说颜色可以再亮点。我一听就想把这条意见划掉。",
      "星币三。我想请同行帮个忙。“你翻到哪一页，才看出我在这个项目里做了什么？”",
    ],
    join: "刚说不想听意见，怎么又去问人了？她想了想，说：“封面的颜色，我听够了。可我自己的贡献写清楚了没有，还真得找人看看。”轮到你了，试着用一句话把后两张牌接起来。",
  },
  "zh-TW": {
    heading: "三張牌都翻開了，AI 解讀沒出來，怎麼接著讀？",
    keep: "如果牌桌還開著，先別重新整理，也不用重抽。點選牌桌下方的牌名就能看牌義。依序記下每張牌的牌位和正逆位。",
    example: "再練一次。沿用上文的三張牌，這回在翻牌前就選好牌桌上的三個牌位。那位設計師也許會這樣說。",
    lines: [
      "星幣八。光是作品集的封面，我就改了六版。",
      "聖杯四。又有人建議把顏色調亮一點。我一聽就想把這條建議劃掉。",
      "星幣三。我想請同行幫個忙。「你翻到哪一頁，才看出我在這個專案裡做了什麼？」",
    ],
    join: "剛說不想聽意見，怎麼又想找人問？她想了想，說：「封面該用哪個顏色，我聽夠了。可是我負責的部分有沒有寫清楚，還真得請人看看。」換你試試，用一句話把後兩張牌串起來。",
  },
};

export default function ThreeCardPractice({ locale, href }: { locale: Exclude<JournalLocale, "ru">; href: string }) {
  const copy = practice[locale];
  const table = celestialCopy(locale);
  return <div id="three-card-practice">
    <h3>{copy.heading}</h3>
    <p>{copy.keep}</p>
    <p>{locale === "en"
      ? <>Starting from scratch? <a href={href}>Open the tarot table</a> and choose “3 Cards” ({table.spreads.three}).</>
      : locale === "zh"
        ? <>还没抽牌的话，可以<a href={href}>打开塔罗牌桌</a>，选“三牌阵”（{table.spreads.three}）。</>
        : <>還沒抽牌的話，可以<a href={href}>打開塔羅牌桌</a>，選「三牌陣」（{table.spreads.three}）。</>}</p>
    <p>{copy.example}</p>
    <ol>{copy.lines.map((line, index) =>
      <li key={index}><strong>{table.positions.three[index]}</strong> · {line}</li>
    )}</ol>
    <p>{copy.join}</p>
  </div>;
}
