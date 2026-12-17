import type { ReportLocale } from "./report-i18n";
const en = {
  enlarge: "View full card", close: "Close card", cardHint: "Tap the artwork to view it larger.",
  cardNote: "Original symbolic artwork. Read the interpretation below the card; the image is not a prediction.",
  continueNote: "Continue with this birthday in this tab. You can check or change it in the form.",
  carried: "Your birthday is filled in from your free card. Check it, then add your local birth time and city.",
  cityHelp: "Search worldwide by name. Choose the correct region for matching coordinates and time zone.",
  cityError: "Choose a matching location or enter a more specific name.",
  moreArt: "Explore animated artwork", morePractices: "More practices and symbolic rituals", tools: "All tools",
};
export const mobileFlowCopy: Record<ReportLocale, typeof en> = {
  en,
  zh: {
    enlarge: "放大看卡片", close: "关闭卡片", cardHint: "轻点画面，放大欣赏完整卡片。",
    cardNote: "原创象征画作。具体解读在卡片下方，画面不是对未来的预言。",
    continueNote: "在当前标签页沿用这个生日，进入表单后仍可核对或修改。",
    carried: "已带入免费意象卡使用的生日。请核对，再补充当地出生时间与城市。",
    cityHelp: "输入地名或拼音，选对地区后会自动匹配经纬度和时区。",
    cityError: "请从结果中选择出生地，或补充区县、城市名。",
    moreArt: "欣赏动态意象画作", morePractices: "更多探索与象征仪式", tools: "全部工具",
  },
  "zh-TW": {
    enlarge: "放大看卡片", close: "關閉卡片", cardHint: "輕點畫面，放大欣賞完整卡片。",
    cardNote: "原創象徵畫作。具體解讀在卡片下方，畫面不是對未來的預言。",
    continueNote: "在目前分頁沿用這個生日，進入表單後仍可核對或修改。",
    carried: "已帶入免費意象卡使用的生日。請核對，再補充當地出生時間與城市。",
    cityHelp: "輸入地名或拼音，選對地區後會自動比對經緯度和時區。",
    cityError: "請從結果中選擇出生地，或補充區縣、城市名。",
    moreArt: "欣賞動態意象畫作", morePractices: "更多探索與象徵儀式", tools: "全部工具",
  },
  ru: {
    enlarge: "Открыть карточку крупнее", close: "Закрыть карточку", cardHint: "Нажмите на изображение, чтобы рассмотреть карточку.",
    cardNote: "Авторский символический образ. Толкование находится под карточкой; изображение не предсказывает будущее.",
    continueNote: "Дата перейдёт в форму в этой вкладке. Её можно проверить или изменить.",
    carried: "Дата перенесена из бесплатной карточки. Проверьте её и добавьте местное время и город рождения.",
    cityHelp: "Начните вводить название и выберите нужный регион. Координаты и часовой пояс подставятся автоматически.",
    cityError: "Выберите место из списка или уточните название.",
    moreArt: "Посмотреть анимированные образы", morePractices: "Другие практики и символические ритуалы", tools: "Все инструменты",
  },
};
