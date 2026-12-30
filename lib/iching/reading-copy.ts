const zh = {
  overview: "初步解卦", question: "你问的事", input: "想问什么？成卦后也能补上或修改。",
  primary: "先看", secondary: "参看", outlook: "从盘面看", check: "请先写下你想问的事。",
  clock: "起卦时间 · 北京时间", edit: "校正时间", apply: "确定", cancel: "取消",
  shared: "链接只带六爻，暂按打开时间排盘。知道原时间的话，请先校正。",
  timeHint: "手录按成卦时刻排盘，可改为实际起卦时间。", counts: "报数按今天和所选时辰排盘。", badTime: "请填写 1900 至 2100 年的有效日期和时间。",
  action: "结合问题 · AI 深度解卦", login: "登录后每天免费 {n} 次", balance: "今日剩余 {x}/{n} 次", refresh: "北京时间零点更新",
  explain: "结合起卦时间和六爻，解读你问的事、转折和眼下能做什么。",
  privacy: "登录后点选深度解卦，问题和卦盘将交给 DeepSeek。结果加密缓存 7 天，同一问题同一盘面重看不扣次数。",
  sign: "登录后继续解卦", signNote: "这次的卦和问题已留在当前标签页。登录或注册成功后会自动发送给 DeepSeek 解读，无需重摇。",
  thinking: "正在对照你的问题和卦盘…", writing: "正在写解读…", read: "你的深度解读", again: "重试", hit: "读到上次的解读，未扣次数。",
  limited: "今天的次数用完了。已解读过的同一卦和问题仍可重看。", busy: "这卦正在解读，稍后可再查看。", failed: "这次解读没能完成，卦还在，请稍后重试。",
  caution: "卦象无法确认一个人是否平安。先联系能到场核实的人，可能遇险时请及时求助，不要等解卦结果。",
};
type Copy = typeof zh;
const tw: Copy = {
  overview: "初步解卦", question: "你問的事", input: "想問什麼？成卦後也能補上或修改。",
  primary: "先看", secondary: "參看", outlook: "從盤面看", check: "請先寫下你想問的事。",
  clock: "起卦時間 · 北京時間", edit: "校正時間", apply: "確定", cancel: "取消",
  shared: "連結只保留六爻，暫以開啟時間排盤。若知道起卦時間，請先校正。",
  timeHint: "手動輸入預設以完成時間排盤，可改為實際起卦時間。", counts: "報數以今天和所選時辰排盤。", badTime: "請填入 1900 至 2100 年的有效日期和時間。",
  action: "結合問題 · AI 深度解卦", login: "登入後每天免費 {n} 次", balance: "今日剩餘 {x}/{n} 次", refresh: "北京時間午夜更新",
  explain: "結合起卦時間與六爻，解讀你關心的事、轉折和眼下能做什麼。",
  privacy: "點選後，問題和卦盤會交給 DeepSeek。結果加密快取 7 天，同一問題同一盤面再看不扣次數。",
  sign: "登入後繼續解卦", signNote: "這次的卦和問題會留在目前的分頁。登入或註冊成功後會自動傳給 DeepSeek 解讀，不必重搖。",
  thinking: "正在對照你的問題和卦盤…", writing: "正在寫解讀…", read: "你的深度解讀", again: "重試", hit: "已讀取上次的解讀，未扣次數。",
  limited: "今天的次數用完了。已解讀過的同一卦和問題仍可重看。", busy: "這卦正在解讀，稍後可再查看。", failed: "這次解讀沒能完成，卦還在，請稍後重試。",
  caution: "卦象無法確認一個人是否平安。先聯絡能到場確認的人，可能有危險時請及時求助，不要等解卦結果。",
};
const en: Copy = {
  overview: "Your reading", question: "Your question", input: "Add or edit your question here.",
  primary: "Start here", secondary: "Read alongside", outlook: "What to consider", check: "Add your question first.",
  clock: "Cast time · Beijing", edit: "Adjust time", apply: "Apply", cancel: "Cancel",
  shared: "Shared links carry only the six lines. The chart uses the time you opened this link. Set the original cast time if you know it.",
  timeHint: "Manual entries use the time of entry. You can set the original cast time.", counts: "This uses today’s date and your chosen double hour.", badTime: "Enter a valid date and time between 1900 and 2100.",
  action: "Explore my question with AI", login: "Sign in for {n} free readings a day", balance: "{x} of {n} left today", refresh: "Resets at midnight in Beijing",
  explain: "Read the lines in light of your question, with possible turning points and practical steps.",
  privacy: "Requesting a reading sends your question and chart to DeepSeek. Results are encrypted and cached for 7 days. Reopening the same reading costs no credits.",
  sign: "Sign in to continue", signNote: "Your cast and question stay in this tab. Signing in or registering will send them to DeepSeek for your reading.",
  thinking: "Reading the lines in context…", writing: "Writing your reading…", read: "Your in-depth reading", again: "Retry", hit: "Reopened your previous reading. No credit used.",
  limited: "You’ve used today’s readings. You can still reopen the same question and chart.", busy: "This reading is already in progress. Check again shortly.", failed: "Couldn’t finish the reading. Your cast is still here. Try again later.",
  caution: "A reading cannot confirm anyone’s safety. Ask someone nearby to check. If there may be danger, seek urgent help now.",
};
const ru: Copy = {
  overview: "Краткий разбор", question: "Ваш вопрос", input: "Здесь можно добавить или уточнить вопрос.",
  primary: "Сначала", secondary: "Для сравнения", outlook: "На что обратить внимание", check: "Сначала напишите вопрос.",
  clock: "Время по Пекину", edit: "Уточнить", apply: "Готово", cancel: "Отмена",
  shared: "В ссылке только шесть линий. Вместо времени открытия можно указать время гадания.",
  timeHint: "По умолчанию указано время ввода. Его можно изменить.", counts: "Взяты сегодняшняя дата и выбранный двухчасовой период.", badTime: "Укажите дату и время в пределах 1900–2100 годов.",
  action: "Разобрать вопрос с ИИ", login: "После входа бесплатно до {n} раз в день", balance: "Осталось сегодня {x} из {n}", refresh: "Обновление в полночь по Пекину",
  explain: "Как связаны линии и ваш вопрос, каких перемен можно ожидать и что можно сделать сейчас.",
  privacy: "По запросу мы передадим вопрос и схему в DeepSeek. Ответ хранится в зашифрованном виде 7 дней. Повторный просмотр не тратит лимит.",
  sign: "Войдите для разбора", signNote: "Вопрос и гексаграмма остаются в этой вкладке. После входа или регистрации они будут переданы в DeepSeek для разбора.",
  thinking: "Сопоставляем линии с вопросом…", writing: "Готовим ответ…", read: "Подробный разбор", again: "Повторить", hit: "Это сохранённый ответ. Лимит не изменился.",
  limited: "Лимит на сегодня исчерпан. Можно повторно открыть тот же разбор.", busy: "Ответ уже готовится. Загляните чуть позже.", failed: "Не удалось завершить разбор. Гексаграмма сохранилась. Попробуйте позже.",
  caution: "Гексаграмма не может подтвердить безопасность человека. Попросите кого-то рядом проверить, а в случае опасности срочно обратитесь за помощью.",
};

export const readingCopy = { zh, "zh-TW": tw, en, ru };

export function mayConcernSafety(question: string) {
  return /失[联聯踪蹤]|[联聯][系繫絡]不上|找不到人|失去[联聯][系繫絡]|[联聯][络絡]不上|音[讯訊信]全[无無]|找人[，,。]|出[了啥什麼么]*事|有危险|有危險|安危|遇[险險]|人不[见見]|\bmissing person|can['’]t reach|cannot reach|unable to reach|lost contact|not answering|in danger|gone missing|не выходит на связь|пропал[аи]?(?![а-яё])|в опасности/iu.test(question);
}
