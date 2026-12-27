import type { Replay, focusMonths } from "./model";
import { band } from "./signals";

type Translate = (zh: string, en: string) => string;

// Prose is localised on the server. Selecting a passage and inserting months
// happens only in the browser, after calculating the chart.
export function readingCopy(t: Translate) {
  return {
    overview: [
      [
        t(
          "这一年，手头最需要精打细算的是{low}。{high}相对宽裕些，付完日常开销，手里还容易有点余钱。差别可能就在一笔钱来得早还是晚。",
          "Money looked tightest in {low}. By {high} there was more room in the budget. The difference may have been as simple as getting paid on time.",
        ),
        t(
          "{high}手头相对宽松，{low}却得把几笔开销放在一起算。收入即便没变，钱花在什么时候，也会让这两个月过得很不一样。",
          "Money looked easiest in {high}. By {low} a few bills falling due together could have made the same income feel quite different.",
        ),
        t(
          "财运这一项，十二个月之间没有特别大的落差。日常开支占了多少，可能比某一笔进账更能说明这一年的宽紧。",
          "There was little change in the money reading across the year. Regular expenses may tell you more about it than any single payment.",
        ),
      ],
      [
        t(
          "工作在{low}容易费周折，到了{high}，先前要反复催的事更容易有下文。",
          "Work looked slowest in {low}. By {high}, decisions that had taken several conversations may have come more readily.",
        ),
        t(
          "做事最顺手的时段落在{high}。{low}的难处在于，自己这边忙完，还得等别人把事情定下来。",
          "Work looked smoothest in {high}. In {low}, finishing your part may still have left you waiting for someone else to decide.",
        ),
        t(
          "工作大致沿着原来的步子走，忙闲有别，盘上却看不出哪一段格外难走。",
          "Work kept a fairly even pace, with no single month standing out as unusually difficult.",
        ),
      ],
      [
        t(
          "感情上，{low}有些话容易搁在心里。到{high}，两个人坐下来慢慢说的机会更多。",
          "In {low} it may have been hard to say what you meant. By {high} a quiet conversation looked easier to come by.",
        ),
        t(
          "感情里比较亲近的时段在{high}。到了{low}，即使常见面，也容易各自惦记着自己的事。",
          "Closeness came more naturally in {high}. By {low}, two people could spend plenty of time together and still be preoccupied with separate worries.",
        ),
        t(
          "感情这条线比较平。平日里能不能抽出时间见面，比哪一个月更值得留意。",
          "There was little seasonal change in relationships. How often you had time for each other may matter more than a particular month.",
        ),
      ],
    ],
    turns: [
      t("从{from}到{to}，财运回落得最明显。", "The sharpest dip came between {from} and {to}."),
      t("{from}到{to}这段，财运回升得最快。", "The clearest improvement came between {from} and {to}."),
    ],
    // The same stem can return towards the end of the calendar year.
    gods: {
      正财: [
        t(
          "正财看的是有数可算的钱。约好的报酬能按时到手，家里几笔固定开支也就好安排。",
          "Direct Wealth concerns predictable income. When a payment arrived on the promised date, it was easier to plan the bills around it.",
        ),
        t(
          "正财再来，重点落在结算。辛苦了多久，和最后有多少能实实在在留下来，是两笔账。",
          "Direct Wealth returns with a question of settlement. The hours you put in and what you had left after expenses can tell different stories.",
        ),
      ],
      偏财: [
        t(
          "偏财常落在平日收入以外。临时接的一份活，或熟人牵线的一桩合作，往往要等事情做完，才知道值不值得。",
          "Indirect Wealth points to money outside the usual routine. Only when a side job was finished might it have become clear whether it paid for the time involved.",
        ),
        t(
          "又逢偏财。要是临时跟人合伙做事，出了多少力、最后分到多少，会比以往更叫人在意。",
          "With Indirect Wealth back, the interesting part of an extra job was how the work and the proceeds were divided.",
        ),
      ],
      比肩: [
        t(
          "比肩讲的是跟你平起平坐的人。遇到一件难办的事，能找个做过同样事情的人商量，往往少绕不少弯。",
          "Companions highlights your peers. Someone who had wrestled with the very same problem could save you a good deal of trial and error.",
        ),
        t(
          "比肩再现，熟人之间一起做事，彼此都拿得定主意，分工比客气管用。",
          "Companions brings peers back into focus. Between two capable people, a clear division of work helped more than politeness.",
        ),
      ],
      劫财: [
        t(
          "劫财在这里讲分摊。几个人一起办事，谁先垫钱、谁来收尾，常比一开始谈好的数目更叫人在意。",
          "Rob Wealth draws attention to shared costs. Who paid first and who took care of the loose ends could matter more than the original figure.",
        ),
        t(
          "再看劫财，人情往来里那些顺手替人付的小钱，合到一处才容易看清分量。",
          "With Rob Wealth returning, small expenses covered for other people could add up to more than they seemed at the time.",
        ),
      ],
      正官: [
        t(
          "正官落在职责上。轮到你拿主意的事多了，别人也会等你给个准话，时间便不全由自己安排。",
          "Direct Officer concerns responsibility. When others needed an answer from you, less of your day was yours to plan.",
        ),
        t(
          "正官再来，先前口头说妥的事，到这时更看重一个明确的交代。",
          "Direct Officer returns to earlier commitments. An informal understanding may have needed a firm answer by now.",
        ),
      ],
      七杀: [
        t(
          "七杀主急。难处常在几件事一齐来，每件都有人等，连原本留给自己的时间也容易被占去。",
          "Seven Killings describes pressure on your time. When several people needed you at once, the first thing to go was often time set aside for yourself.",
        ),
        t(
          "又碰到七杀，最耗神的往往是临时改动。手头那件事还没收尾，就要先腾手去管另一件。",
          "Seven Killings returns with the strain of short notice. A change of plan could mean leaving one task half done to pick up another.",
        ),
      ],
      正印: [
        t(
          "正印看照应和传授。有些事自己琢磨了很久，旁边有人把来由讲一遍，后面就知道该从哪儿下手了。",
          "Direct Resource is about help and instruction. A little background from someone with experience could show you where to begin.",
        ),
        t(
          "正印再来，以前受过的指点，这时容易在一件相似的事上派上用场。",
          "With Direct Resource back, a familiar problem could finally give you a use for something you were taught earlier.",
        ),
      ],
      偏印: [
        t(
          "偏印重在独自琢磨。照着旧办法走不通的地方，留半天自己试一试，反倒容易看出症结。",
          "Indirect Resource favours working things out in private. A few hours to experiment could reveal why the familiar method no longer worked.",
        ),
        t(
          "再逢偏印，别人觉得顺手的做法，轮到自己，免不了要改上几处才合用。",
          "Indirect Resource returns to the work of adapting someone else’s solution to your own circumstances.",
        ),
      ],
      食神: [
        t(
          "食神看手艺，也看日子的过法。做熟了的活儿省下一点工夫，能跟喜欢的人好好吃顿饭，才觉出这份从容。",
          "Eating God relates to skill and everyday pleasures. Finishing familiar work in time for an unhurried meal together is a good example.",
        ),
        t(
          "又见食神，做惯了的事渐渐有了自己的章法，教别人做一遍也更容易了。",
          "Eating God returns to a well-practised skill. You may have known it well enough by now to show someone else the ropes.",
        ),
      ],
      伤官: [
        t(
          "伤官讲的是敢把不同意见说出来。做事的人看得出哪里费工，可话说得直了，听的人未必马上愿意改。",
          "Hurting Officer concerns speaking plainly. The person doing the work can see the wasted effort, even when the person listening is slow to agree.",
        ),
        t(
          "伤官再现，先前说过的想法，拿一件做好的东西给人看，比再解释一遍来得明白。",
          "Hurting Officer returns to an idea already discussed. A working example may have made your point better than one more explanation.",
        ),
      ],
    } as Record<string, string[]>,
    // A clock time can be missing or straddle a Day Master change. In that
    // case, describe the actual solar month without assuming a natal stem.
    calendar: [
      t(
        "小寒交丑月，八字的年还没换。按这个历法，年初手里的事，仍要接着上一年看。",
        "Minor Cold opens the Ox month. In the solar calendar the old year still has a few weeks to run, so January carries unfinished business forward.",
      ),
      t(
        "立春才交丙午年。年和月在这里一起换，年前商量的安排，到这时才看得出有几件能动起来。",
        "The Fire Horse year begins at the Start of Spring. With both pillars changing, the question of which plans could get under way comes into view.",
      ),
      t(
        "惊蛰以后是卯月。春木当令，起初只试着做做的事，到了该分出主次的时候。",
        "Awakening of Insects marks the Rabbit month. In the imagery of spring growth, the first experiments now compete for time.",
      ),
      t(
        "清明交辰月，春天到了最后一段。放在做事上，开了头的事情能否在入夏前有个交代，是这个月的看点。",
        "Clear Brightness begins the final month of spring in this calendar. The emphasis shifts to seeing an early start through to a first result.",
      ),
      t(
        "立夏进入巳月。巳火取象于向外显露，平日自己埋头做的事，开始要拿出来跟人商量。",
        "The Snake month begins with the Start of Summer. Its Fire symbolism draws attention to bringing private work into discussion with others.",
      ),
      t(
        "芒种交午月，碰上丙午年，年支和月支都是午。放在年中看，几件要紧事容易赶在同一个时候。",
        "At Grain in Ear the Horse month meets the Horse year. The repeated sign puts particular emphasis on demands that compete for attention at midyear.",
      ),
      t(
        "小暑以后是未月，夏天渐近尾声。前半年的忙碌留下了什么，这时从手里的活儿和账上最容易看清。",
        "Minor Heat opens the Goat month, the last of summer. Work still in hand and payments outstanding say a good deal about the first half of the year.",
      ),
      t(
        "立秋入申月，秋金有收的意思。放在生活里，便是把先前铺开的事拢一拢，看哪些还值得费心。",
        "The Monkey month begins at the Start of Autumn. The traditional image of gathering in the harvest translates into choosing what still deserves attention.",
      ),
      t(
        "白露以后是酉月。酉金讲究分寸，谈到报酬和分工时，先前含糊带过的细节，到了这时尤其要紧。",
        "White Dew opens the Rooster month. The symbolism of precision brings the finer points of pay and responsibilities into focus.",
      ),
      t(
        "寒露交戌月，秋天到了收尾的时候。有些事已经做完，余下的工夫却还得花在交接和结算上。",
        "Cold Dew marks the last month of autumn. A job can be finished while the handover and settlement still take time.",
      ),
      t(
        "立冬入亥月，冬水重在收藏。说到日常，便是年底还要用的时间和钱，得先留出一份。",
        "The Pig month starts with the beginning of winter. The old image of storing things away calls attention to time and money needed before year-end.",
      ),
      t(
        "大雪交子月，子与丙午年的午相冲。这里的冲可以从时间安排上理解，年末要赶完的事和来年的打算，往往争的是同几天。",
        "Major Snow brings the Rat month opposite the Horse year. One way to read this clash is the tug between finishing this year’s work and making a start on the next.",
      ),
    ],
    sky: {
      planet: [t("木星", "Jupiter"), t("土星", "Saturn")],
      natal: [t("太阳", "Sun"), t("金星", "Venus"), t("火星", "Mars")],
      lead: t(
        "月中，{planet}与本命{natal}约成{angle}°。",
        "At midmonth, {planet} was within 3° of a {angle}° aspect to your natal {natal}. ",
      ),
      readings: [
        [
          t(
            "付出的功夫，容易在旁人给你的回应里看见分量。",
            "The response to your work may have made the effort feel worthwhile.",
          ),
          t(
            "自己想做的事和别人盼着你做的，容易有些出入。",
            "What you wanted to do and what others expected may have pulled in different directions.",
          ),
        ],
        [
          t(
            "碰到钱和感情搅在一起的事，两个人比较能说到一处。",
            "It may have been easier to find common ground where money and affection overlapped.",
          ),
          t(
            "亲近的人之间，谁愿意花时间、谁替谁分担，容易牵动心情。",
            "Questions of who made time and who carried the load may have felt personal.",
          ),
        ],
        [
          t(
            "有了明确的分工，手里积下的几件事就容易一件件办完。",
            "With responsibilities clear, it may have been easier to work through a backlog.",
          ),
          t(
            "自己急着往下做，偏又有些环节赶不快，难免心烦。",
            "Having to wait when you were ready to act could be especially frustrating.",
          ),
        ],
      ],
    },
    money: [
      t(
        "手头容易发紧。要是有一笔钱晚到几天，原来排好的开销就得挪一挪。",
        "Cash may have felt tight. Even a short delay getting paid could have meant rearranging bills.",
      ),
      t(
        "日常花销大致照旧，遇到大件才要多盘算几天。",
        "Routine costs looked manageable. A larger purchase may have taken a little more thought.",
      ),
      t(
        "付过该付的几笔钱，手里还容易有点余地，搁了许久的添置也就有了着落。",
        "There may have been enough left after bills for something you had put off buying.",
      ),
    ],
    work: [
      t(
        "做事费工夫的地方，多半在反复确认和返工。",
        "Checking and redoing the details may have taken the most out of you.",
      ),
      t("工作照原定的安排往下走，熟悉的事占了大半。", "Familiar duties took up much of the working day."),
      t(
        "工作上的进展比较看得见，手里的事容易从商量走到定下来。",
        "Plans at work looked more likely to move from discussion to a decision.",
      ),
    ],
    love: [
      t(
        "感情上容易有点隔膜，心里装着事，见了面也未必说得出口。",
        "Even in good company it may have been difficult to put a worry into words.",
      ),
      t("两个人的相处，多半还是平时习惯的样子。", "Relationships tended to follow their familiar routines."),
      t(
        "相处起来更自在些。有人肯花时间听你把一件小事说完，也是一种亲近。",
        "Closeness may have come easily, in the simple pleasure of having someone hear you out.",
      ),
    ],
    mixed: [
      t(
        "事情做得顺，钱却未必来得一样快。要是报酬按进度结算，这阵子容易忙得很，手头却不宽裕。",
        "Work could move faster than payment. On a job paid by milestones, a full schedule might still leave little cash to spare.",
      ),
      t(
        "手头稍有余地，工作却更费心。以前做完的事有了回报，新接的事还要磨一阵，这是这组起落的一种读法。",
        "Finances looked easier than work. An earlier effort could be paying off while something new still needed a lot of attention.",
      ),
      t(
        "工作费心，感情上倒有些安慰。忙完回家，有个人愿意分担一点琐事，日子就好过不少。",
        "Work looked demanding, but there was warmth in close relationships. A little help with everyday tasks could make a long day easier.",
      ),
      t(
        "工作顺手，感情上却容易顾此失彼。白天把时间排得太满，晚上再想好好说几句话，人已经累了。",
        "Work looked promising, but closeness took effort. After a packed day there might have been little appetite for a long conversation.",
      ),
      t(
        "钱要省着花，感情上却容易走近些。两个人愿意坐下来商量日子怎么过，这份体谅尤其可贵。",
        "Money looked tight, yet relationships had warmth. Being able to talk over everyday costs together may have meant a great deal.",
      ),
    ],
    shifts: [
      t(
        "比起上个月，钱得算着花了。原先能随手定下来的开销，这时更容易往后放。",
        "Compared with the previous month, spending called for more thought. An easy purchase might now have had to wait.",
      ),
      t(
        "和上个月相比，要应付同样几笔开销，手头的余地多了些。",
        "Cash flow looked easier than a month earlier. There may have been less need to juggle several bills at once.",
      ),
    ],
  };
}

type Copy = ReturnType<typeof readingCopy>;
type Months = Replay["months"];
type Focus = ReturnType<typeof focusMonths>;

export function annualReading(text: Copy, names: string[], focus: Focus[], months: Months) {
  return focus.map(({ easier, tighter, pivot, flat, turn }, axis) => {
    // Do not imply the first month of a tied run was singularly difficult.
    function period(start: number) {
      let end = start;
      while (end + 1 < months.length && months[end + 1].values[axis] === months[start].values[axis]) end++;
      return start === end ? names[start] : names[start] + (/[a-z]/i.test(names[start]) ? "–" : "至") + names[end];
    }
    const base = text.overview[axis][flat ? 2 : tighter < easier ? 0 : 1]
      .replace("{low}", period(tighter))
      .replace("{high}", period(easier));
    if (axis || flat || !turn || ([tighter, easier].includes(pivot) && [tighter, easier].includes(pivot - 1)))
      return base;
    return (
      base +
      (/[a-z]/i.test(base) ? " " : "") +
      text.turns[turn > 0 ? 1 : 0].replace("{from}", names[pivot - 1]).replace("{to}", names[pivot])
    );
  });
}

const level = (n: number) => ({ tight: 0, even: 1, open: 2 })[band(n)];
export function localReadings(text: Copy, months: Months) {
  const seen = new Set<string>();
  const stems = new Set<string>();
  return months.map(({ segments, values }, i) => {
    const god = segments.at(-1)?.god;
    const context = (god && text.gods[god]?.[stems.has(god) ? 1 : 0]) || text.calendar[i];
    if (god) stems.add(god);
    const [m, w, l] = values.map(level);
    const change = i ? values[0] - months[i - 1].values[0] : 0;
    const contrasts = [
      m === 0 && w === 2,
      m === 2 && w === 0,
      w === 0 && l === 2,
      w === 2 && l === 0,
      m === 0 && l === 2,
    ];
    // Only use an aspect the calculation actually found. Like the chart,
    // major soft aspects and a Jupiter conjunction count as supportive.
    const sky = months[i].aspects
      .map((aspect) => {
        const [planet, angle, natal] = aspect.split(" ");
        const target = ["Sun", "Venus", "Mars"].indexOf(natal);
        const degrees = Number(angle.slice(0, -1));
        const hard = degrees === 90 || degrees === 180 || (degrees === 0 && planet === "Saturn");
        const line = text.sky.readings[target]?.[Number(hard)];
        if (!line || seen.has(line)) return;
        return {
          line,
          passage:
            text.sky.lead
              .replace("{planet}", text.sky.planet[Number(planet === "Saturn")])
              .replace("{natal}", text.sky.natal[target])
              .replace("{angle}", String(degrees)) + line,
        };
      })
      .find(Boolean);
    const candidates = [
      ...text.mixed.filter((_, j) => contrasts[j]),
      ...(Math.abs(change) >= 1.3 ? [text.shifts[change > 0 ? 1 : 0]] : []),
      ...[text.money[m], text.work[w], text.love[l]]
        .map((line, k) => ({ line, weight: Math.abs(values[k]) }))
        .sort((a, b) => b.weight - a.weight)
        .map(({ line }) => line),
    ];
    const sentence = candidates.find((s) => !seen.has(s));
    const useSky = sky && (!sentence || !text.mixed.includes(sentence));
    if (useSky) seen.add(sky.line);
    else if (sentence) seen.add(sentence);
    return [context, useSky ? sky.passage : sentence].filter(Boolean).join(/[a-z]/i.test(context) ? " " : "");
  });
}
