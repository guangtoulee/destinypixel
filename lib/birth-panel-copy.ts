import type { ReportLocale } from "./report-i18n";
import { homeOfferCopy } from "./home-offer";
import { birthFormFeedback } from "./birth-form-feedback";
import { dayPillarCycle, pillarName } from "./day-pillar-library";
import { cities, cityDisplayName } from "./geo/cities";
import { toTraditional } from "./journal-locales";

const copy = {
  "en": {
    "hero": {
      "name": "Name",
      "date": "Date of birth",
      "time": "Birth time",
      "gender": "Gender",
      "female": "Female",
      "male": "Male",
      "city": "Birth city",
      "cityPlaceholder": "Search your birth city",
      "submit": "Create my birth map",
      "pending": "Preparing your birth map…",
      "privacy": "Your report is private. See how we use your birth details."
    },
    "sample": "Your personal birth map",
    "method": {
      "eyebrow": "GO A LITTLE DEEPER",
      "title": "Your story has more than one layer.",
      "description": "Add your birth time and place to explore your personality, relationships and life direction in a personal reading.",
      "items": [
        {
          "title": "Your character",
          "body": "Meet the strengths, habits and possibilities behind your birth portrait."
        },
        {
          "title": "Your relationships",
          "body": "Explore what draws you close, what creates friction and what helps you feel understood."
        },
        {
          "title": "Your direction",
          "body": "Connect the wider birth chart with questions about work, growth and the year ahead."
        }
      ]
    }
  },
  "zh": {
    "hero": {
      "name": "姓名",
      "date": "出生日期",
      "time": "出生时间",
      "gender": "性别",
      "female": "女性",
      "male": "男性",
      "city": "出生城市",
      "cityPlaceholder": "搜索城市，例如：石家庄",
      "submit": "生成我的出生图谱",
      "pending": "正在准备你的出生图谱…",
      "privacy": "你的报告保持私密，出生资料的使用方式见隐私说明。"
    },
    "sample": "你的个人出生图谱",
    "method": {
      "eyebrow": "再认识自己多一点",
      "title": "一张卡之后，还有更完整的你。",
      "description": "补充出生时间和城市，结合完整出生图谱，探索性格、亲密关系与人生方向。",
      "items": [
        {
          "title": "性格与天赋",
          "body": "读懂自己的长处、惯性和内在需求，找到更适合发挥的方式。"
        },
        {
          "title": "感情与相处",
          "body": "看见心动的原因、关系里的摩擦，以及让彼此更靠近的可能。"
        },
        {
          "title": "事业与成长",
          "body": "结合完整图谱，整理工作、成长与未来一年的关注方向。"
        }
      ]
    }
  },
  "ru": {
    "hero": {
      "name": "Имя",
      "date": "Дата рождения",
      "time": "Время рождения",
      "gender": "Пол",
      "female": "Женский",
      "male": "Мужской",
      "city": "Город рождения",
      "cityPlaceholder": "Найдите город рождения",
      "submit": "Создать мою карту рождения",
      "pending": "Готовим вашу карту рождения…",
      "privacy": "Ваш отчёт личный. Подробнее об использовании данных — в политике конфиденциальности."
    },
    "sample": "Ваша личная карта рождения",
    "method": {
      "eyebrow": "УЗНАЙТЕ СЕБЯ ГЛУБЖЕ",
      "title": "В вашей истории больше одного слоя.",
      "description": "Добавьте время и место рождения, чтобы изучить характер, отношения и жизненное направление в личном разборе.",
      "items": [
        {
          "title": "Ваш характер",
          "body": "Познакомьтесь со своими сильными сторонами, привычками и возможностями."
        },
        {
          "title": "Ваши отношения",
          "body": "Исследуйте притяжение, трудности в общении и то, что помогает чувствовать близость."
        },
        {
          "title": "Ваш путь",
          "body": "Свяжите карту рождения с вопросами работы, роста и предстоящего года."
        }
      ]
    }
  }
};

const summary = {
  en: "Enter birth details",
  zh: "填写出生资料",
  "zh-TW": "填寫出生資料",
  ru: "Ввести данные рождения",
};

// The home page resolves one set of labels on the server. Keep calendars,
// time-zone arithmetic and text conversion out of the initial browser bundle.
export function birthPanelCopy(locale: ReportLocale) {
  const language = locale === "zh-TW" ? "zh" : locale;
  const local = (text: string) => locale === "zh-TW" ? toTraditional(text) : text;
  const labels: typeof copy.en = locale === "zh-TW" ? JSON.parse(local(JSON.stringify(copy.zh))) : copy[language];
  const locations = cities.map(city => {
    const name = cityDisplayName(city, locale);
    return {
      id: city.id, label: city.label, name,
      description: locale === "en" ? city.aliases.filter(a => /^[a-z]/i.test(a)).join(" / ") : name,
    };
  });

  return {
    ...labels, locations, summary: summary[locale], offer: homeOfferCopy(locale),
    names: Object.fromEntries(dayPillarCycle.map(key => [key, pillarName(key, locale)])),
    errors: Object.fromEntries(
      ["missing-birth-name", "missing-birth-date", "missing-birth-time", "unsupported-birth-city"]
        .map(code => [code, birthFormFeedback(code, locale)]),
    ),
    totemLink: local("也可以探索你的本命灵构"), placeholder: local("你的名字"),
    inputHint: local("填写出生日期、时间与城市"), dataUse: local("数据说明"), guide: local("报告说明"),
    explore: local("生成可交互本命图腾"), birthday: local("只记得生日？先免费测日柱卡"),
  };
}
