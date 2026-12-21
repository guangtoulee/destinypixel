export const compatibilityConventions = {
  en: {
    title: "How we calculate the BaZi day",
    body: "We convert Gregorian dates to stems and branches with lunar-javascript (EightChar, sect 2). With no birth time, the civil date changes at local midnight and the hour pillar stays blank. With a time, we use the historical time zone, longitude and equation of time to find true solar time. The BaZi day then begins at solar midnight, so a birth near midnight can move to another date.",
    example: "Try a late Zi hour in Shanghai",
    result: "Enter 1990-01-01 at 23:30. The Day Pillar is 丙寅 (Bing Yin), with a Fire Day Master. A calculator that starts the next day at 23:00 would show 丁卯 (Ding Mao) for the same birth.",
  },
  zh: {
    title: "合盘的八字按哪个时间换日？",
    body: "本站用 lunar-javascript（EightChar，流派 2）将公历日期转成干支。时辰未知时，按出生地的民用日期计算，午夜零点换日，时柱留空。知道时分时，结合当地历史时区、经度与均时差换算真太阳时，按真太阳时零点换日。临近午夜出生的人，校正后可能跨日。",
    example: "用上海的晚子时试一下",
    result: "出生地选上海，填 1990-01-01 23:30，日柱为丙寅（Bing Yin），日主丙火。若其他排盘采用 23:00 子初换日，同一时刻会排成次日的丁卯（Ding Mao）。",
  },
  "zh-TW": {
    title: "合盤的八字按哪個時間換日？",
    body: "本站用 lunar-javascript（EightChar，流派 2）將公曆日期轉成干支。時辰未知時，按出生地的民用日期計算，午夜零點換日，時柱留空。知道時分時，結合當地歷史時區、經度與均時差換算真太陽時，按真太陽時零點換日。接近午夜出生的人，校正後可能跨日。",
    example: "用上海的晚子時試一下",
    result: "出生地選上海，填入 1990-01-01 23:30，日柱為丙寅（Bing Yin），日主丙火。若其他排盤採用 23:00 子初換日，同一時刻會排成隔天的丁卯（Ding Mao）。",
  },
  ru: {
    title: "Когда в Ба-цзы меняется день?",
    body: "Библиотека lunar-javascript (EightChar, вариант 2) переводит григорианскую дату в небесные стволы и земные ветви. Если время рождения неизвестно, день начинается в полночь по местному гражданскому времени, а столп часа остаётся пустым. Если время известно, мы учитываем часовой пояс на дату рождения, долготу и уравнение времени. Граница дня по истинному солнечному времени может сдвинуть дату рождения около полуночи.",
    example: "Пример для позднего часа Цзы в Шанхае",
    result: "Выберите Шанхай и введите 1990-01-01, 23:30. Столп дня — 丙寅 (Бин Инь), стихия господина дня — Огонь. Если другой калькулятор отсчитывает новый день с 23:00, для того же момента он покажет 丁卯 (Дин Мао).",
  },
} as const;
