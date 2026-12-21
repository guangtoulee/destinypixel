import { ArrowUpRight } from "lucide-react";
import type { JournalLocale } from "@/lib/journal";
import { isSafeBirthdaySource, type DayPillarPerson } from "@/lib/day-pillar-people";
import { toTraditional } from "@/lib/journal-locales";
import styles from "./day-pillar-people.module.css";

const fieldsRu: Record<string, string> = {
  Literature: "Литература", "Mathematics and spaceflight": "Математика и космонавтика", "Spaceflight and physics": "Космонавтика и физика",
  "Public service": "Общественная деятельность", "Physics and chemistry": "Физика и химия", "Sport · tennis": "Теннис", "Art · painting": "Живопись",
  Physics: "Физика", "Art · film": "Кинематограф", "Aerospace and engineering": "Аэрокосмическая техника", "Art · music": "Музыка",
  "Science writing and environmental protection": "Популяризация науки и защита природы", "Invention and engineering": "Изобретательство и инженерия",
  Spaceflight: "Космонавтика", "Art · photography": "Фотография", "Pharmaceutical science": "Фармацевтика", Genetics: "Генетика",
  "Law and human rights": "Право и защита прав человека", "Music and literature": "Музыка и литература", "Psychology and economics": "Психология и экономика",
  Biochemistry: "Биохимия", "Climate science": "Климатология", "Artificial intelligence and computational biology": "Искусственный интеллект и вычислительная биология",
  "Mathematics and economics": "Математика и экономика", Economics: "Экономика", Chemistry: "Химия", "Literature and philosophy": "Литература и философия",
  "Chemistry and chemical engineering": "Химия и химическая технология", "Astronomy and physics": "Астрономия и физика", "Physics · lasers": "Лазерная физика",
  "Literature · poetry": "Поэзия", Neurobiology: "Нейробиология",
};
const notesRu: Record<string, string> = {
  "marie-curie": "Указана опубликованная григорианская дата. Тогда Варшава входила в Российскую империю. Сейчас это Польша.",
  "frida-kahlo": "По данным музея, Кало родилась 6 июля 1907 года. Другая известная дата связана с Мексиканской революцией 1910 года.",
  "charlie-chaplin": "Официальная биография приводит дату из автобиографии Чаплина. Мы не утверждаем, что она подтверждена свидетельством о рождении.",
  "qian-xuesen": "Мы используем дату из биографии без попытки восстановить лунный день рождения.",
  "ella-fitzgerald": "Музей и запись коллекции Библиотеки Конгресса указывают на 1917 год. В одном из указателей библиотеки стоит 1918 год.",
  "tu-youyou": "Источник — перепечатка материала Healthy China в новостях Пекинского университета.",
  "daniel-kahneman": "Источник называет Тель-Авив в подмандатной Палестине, ныне Израиль. Мы берём опубликованную григорианскую дату.",
  "max-planck": "Источник указывает Киль в Шлезвиге, ныне Германия. Мы берём опубликованную григорианскую дату.",
  "ada-yonath": "В источнике указан Иерусалим в подмандатной Палестине. Мы берём опубликованную григорианскую дату.",
  "albert-camus": "В источнике указан Мондови во Французском Алжире. Мы берём опубликованную григорианскую дату.",
  "maria-goeppert-mayer": "В источнике указан Каттовиц в Германии, ныне Катовице в Польше. Мы берём опубликованную григорианскую дату.",
};

export default function DayPillarPeople({ people, locale, additional }: { people: DayPillarPerson[]; locale: JournalLocale; additional?: boolean }) {
  const label = (value: DayPillarPerson["name"]) => locale === "zh-TW" ? toTraditional(value.zh) : locale === "zh" ? value.zh : value.en;
  const copy = locale === "ru" ? {
    more: "Другие подтверждённые даты рождения", field: "Сфера деятельности", date: "Дата по григорианскому календарю", result: "Столп по дате", source: "Источник даты",
    method: "Сверяем опубликованную дату с местным календарным днём от полуночи. Время рождения не подставляем, часовой пояс и солнечную поправку не применяем. Для полной карты Ба-цзы этих данных недостаточно.",
    limit: "Один столп дня встречается у людей с разными судьбами. Их работа и отношения не доказывают толкования Ба-цзы. Исторические и спорные даты требуют отдельной проверки.",
  } : locale === "zh-TW" ? {
    more: "更多有出處的生日對照", field: "領域", date: "來源所列國曆生日", result: "依日期推算的日柱", source: "生日來源",
    method: "以下採用公開來源所列的國曆生日，以當地民用日期、午夜零點換日核對。未採集出生時刻，也未換算時區或校正真太陽時，無法據此排出完整八字。",
    limit: "同一日柱可以對應非常不同的人生。人物的工作、成就或婚戀並非命理解讀的證據。古曆記載或有爭議的生日需要另行查證，這裡不自行轉換或補齊。",
  } : locale === "zh" ? {
    more: "更多有出处的生日对照", field: "领域", date: "来源所列公历生日", result: "日期日柱", source: "生日来源",
    method: "以下采用直接来源公开的公历生日，按当地民用日期、零点日界与本站日期查询器对照。未采集出生时刻，也不做时区换算或太阳时校准，因此不代表完整八字。",
    limit: "同一个日期日柱可以对应非常不同的人生。人物的工作、成就或婚恋不是命理解读的证据。古历记载或有争议的生日需要另行核查，这里不擅自转换或补齐。",
  } : {
    more: "More sourced birthday matches", field: "Field", date: "Published Gregorian birthday", result: "Date-based Day Pillar", source: "Birthday source",
    method: "These use the public Gregorian birthday stated by each direct source, treated as a local civil date with a midnight boundary in our date finder. No birth time is supplied, and no time-zone conversion or solar-time correction is applied. This is not a complete BaZi chart.",
    limit: "People with the same date-based Day Pillar can have very different lives. Their work, achievements or relationships are not evidence for a BaZi interpretation. Historical calendar records and disputed birthdays require separate review; they are not silently converted or filled in here.",
  };
  const sourced = people.filter(person => person.sources.some(source => isSafeBirthdaySource(source.url)));
  if (!sourced.length) return null;
  return <div className={styles.panel} data-day-pillar-people>
    {additional && <h3 className={styles.more}>{copy.more}</h3>}
    <div className={styles.method}><p>{copy.method}</p><p>{copy.limit}</p></div>
    <ul className={styles.list}>
      {sourced.map(person => <li className={styles.person} key={person.id} data-person-id={person.id}>
        <h3>{label(person.name)}</h3>
        <dl>
          <div><dt>{copy.field}</dt><dd>{locale === "ru" ? fieldsRu[person.field.en] ?? person.field.en : label(person.field)}</dd></div>
          <div><dt>{copy.date}</dt><dd><time dateTime={person.birthDate}>{person.birthDate}</time></dd></div>
          <div><dt>{copy.result}</dt><dd>{person.dayPillar}</dd></div>
        </dl>
        {person.displayNote && <p className={styles.note}>{locale === "ru" ? notesRu[person.id] ?? person.displayNote.en : label(person.displayNote)}</p>}
        <div className={styles.sources}>{person.sources.filter(source => isSafeBirthdaySource(source.url)).map(source =>
          <a key={source.url} href={`${source.url}${source.pageNumber ? `#page=${source.pageNumber}` : ""}`} target="_blank" rel="noopener noreferrer" data-birthday-source>
            <span>{copy.source} · {source.publisher}{source.locator && <small>{source.locator}</small>}</span><ArrowUpRight size={15} aria-hidden="true" />
          </a>
        )}</div>
      </li>)}
    </ul>
  </div>;
}
