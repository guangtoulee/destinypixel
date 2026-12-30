import { memberBenefitsEnabled } from "./member-benefits";
import type { JournalLocale } from "./locale-links";
import type { TrustPath } from "./trust-navigation";

export type TrustCopy = {
  title: string;
  description: string;
  sections: [string, string][];
};

type Edition = Record<TrustPath, TrustCopy>;

const en: Edition = {
  "/about": {
    title: "About DestinyPixel",
    description: "How DestinyPixel combines calendar calculations, traditional sources and original artwork in tools for exploring BaZi, tarot and Chinese fortune sticks.",
    sections: [
      ["What we make", "DestinyPixel is a collection of interactive tools for people curious about the stories attached to a birthday, a card or a temple stick. Our editorial work brings together calendar references, illustration and hands-on guides in English, Chinese and Russian."],
      ["Where the pictures come from", "The Chinese calendar pairs ten heavenly stems with twelve earthly branches in a cycle of sixty. We give each pair an illustrated animal character. The cycle belongs to a calendar tradition. The portraits and their personalities are our creative interpretation."],
      ["How we edit a reading", "We separate the calculation or draw from the meaning someone gives it. For example, two temples may use the same stick number for different poems. Check the collection and opening line first. The source note helps you distinguish traditional material from a modern adaptation or an original reading."],
      ["Where AI fits", "We use AI to help draft and adapt text. Some tools also offer a generated explanation of your result. A reading can suggest a question to discuss, but it cannot establish another person’s thoughts or predict events. If a source or translation looks wrong, send us the public page and the relevant passage."],
    ],
  },
  "/terms": {
    title: "Terms of use",
    description: "How to use DestinyPixel readings, what an optional paid report includes, and how to get help with a failed delivery, duplicate charge or refund.",
    sections: [
      ["Using the tools", "Use information you have permission to share. Ask before entering another person’s birth details. Keep passwords and private report links to yourself. Review the inputs and limits of each tool before relying on its calculations."],
      ["Interpretation and AI", "Charts, cards and fortune sticks are cultural references for reflection. AI explanations may contain errors or overlook context. No result guarantees an event, a relationship outcome or a benefit from a gemstone. For medical, financial or legal questions, consult a qualified professional."],
      ["Optional purchases", memberBenefitsEnabled ? "Your account includes one free full birth report of your choice. Reopening it is free. Additional reports are optional, individually priced and unlocked after PayPal confirms payment. A separate 10-minute introduction is free once per account. Book a longer reading separately. Check your account for confirmation. Cancel before the confirmed time to keep your free introduction. No automatic charges." : "The basic birth map is free. A complete report is a one-time purchase for that report, with no automatic renewal. When checkout is open, review the included sections and USD price before paying. Access starts after PayPal confirms payment. Pending or cancelled transactions do not unlock the report."],
      ["Delivery and refund requests", "If report generation fails, retry from the existing report and avoid paying again. For a duplicate charge, a report that cannot be delivered or another order issue, contact support for review. Have your account email and order number ready for private verification. A confirmed refund or payment reversal removes the full access granted by that order."],
    ],
  },
  "/contact": {
    title: "Contact DestinyPixel",
    description: "Get help with a tool, report a source or translation error, or ask about an order or privacy request. Enter a reply email and a short description, or reach us on Telegram.",
    sections: [
      ["A tool isn’t working", "Tell us which tool and language you used, your device and browser, what you tapped and what happened next. A short message such as “Android, Chrome, birth chart in English. The keyboard closes when I tap the city field” is enough to begin."],
      ["Editorial corrections", "Share the public article address, the sentence in question and a reference we can check. For a fortune stick, include the name of the collection and the number. Leave out your private question."],
      ["Orders and privacy", "Start with the type of request, such as a duplicate payment or account deletion. Wait for private verification instructions before providing account or order information. Keep birth details, report links, passwords, codes, identity documents and card numbers out of messages."],
    ],
  },
  "/privacy": {
    title: "Data and privacy",
    description: "What DestinyPixel stores in your browser and account, which details reach AI services, and how to manage saved readings or request deletion.",
    sections: [
      ["Birth reports", "Creating a personal birth report sends your name or nickname, profile fields, birth date, time and city to the server. The database holds these details, coordinates, time zone, calculations and the report. Private report pages are excluded from search indexing. No identity document, birth certificate or street address is needed."],
      ["Compatibility", "Ask the other person’s permission first. Both sets of details are processed on the server without creating account records or stored reports. DeepSeek receives derived BaZi and planetary data, excluding original birth dates, cities and names. A generated reading can be reused from server memory for up to 15 minutes."],
      ["Birth charts and tarot", "A calculation or draw alone creates no account entry. Choosing Save stores your chart, including calculated time and coordinates, or your tarot spread, question and any existing interpretation in your account. Reopening uses the stored result. You and authorized administrators can delete these records. Public lists do not display private questions or readings."],
      ["On a shared device", "Day Pillar portraits and Star Loom wallpapers saved to this browser can remain visible to others using the same browser profile after you sign out. Remove them in your collection or clear site data. Copies downloaded to your device must be removed separately."],
      ["Accounts and cookies", "Account records include an email, optional nickname, salted password hash and sessions. Sign-in uses an HttpOnly cookie. Guest access to a report relies on a temporary credential in the same browser for seven days. Sign in and save the report to keep access through your account."],
      ["I Ching readings", "Your question stays on the page during a local reading. Share links include the lines only. If you request a deeper reading and need to sign in, this tab can restore your cast and question for 30 minutes. Once signed in, your request sends the question and chart to DeepSeek for a new reading. We use an account-specific hash to recognize repeats and encrypt the answer in Supabase for reuse for 7 days. Avoid identifying details."],
      ["AI and service providers", "Vercel hosts the site and Supabase stores accounts and reports. DeepSeek may receive birth information and calculations for a personal report. For a separate natal chart it receives derived positions. For tarot it receives the cards, your question and any background you supply. Neither of these two tools adds your name or raw date of birth to AI prompts. Avoid identifying details in free text."],
      ["Payments and recovery", "When checkout is open, PayPal processes payments. We record the order identifier, amount, currency and status. We do not collect complete card details. Resend delivers password-reset emails when email recovery is configured."],
      ...(memberBenefitsEnabled ? [["Bookings and free access", "We link your free report to your account and store your session type, proposed times, time zone, language and booking status in Supabase. The booking team sees your account email to coordinate the meeting. Booking does not require a chat transcript or birth details. When you request a time, Resend sends the service inbox a booking reference, session type and proposed times. In the private room, only the member and the attending reader can chat. DeepSeek receives individual messages for translation when needed. Supabase temporarily holds originals and translations. The room closes at the scheduled end and an automated cleanup runs every ten minutes. No automatic extension or payment."] as [string,string]] : []),
      ["Analytics and security", "The main site uses Vercel Analytics and performance monitoring. Custom events exclude form values, report text and account emails. Analytics URLs are filtered to remove private report identifiers and birth, payment and reset parameters. Security rate limits use hashed identifiers."],
      ["Support messages", "The contact form sends your reply email and message through Resend to our Gmail inbox for support. Messages may remain in the mailbox. Supabase receives a hashed identifier derived from your IP address to limit abuse. We do not save the message to your account. If you choose Telegram, its privacy policy applies."],
      ["Access and deletion", "View reports and orders in your account, where you can also delete saved chart and tarot records. For account deletion or other historical data, contact us to begin verification through your account email. Identity and relevant orders need to be checked first. Never send a password or payment card details."],
    ],
  },
};

const zh: Edition = {
  "/about": {
    title: "关于 DestinyPixel",
    description: "了解 DestinyPixel 如何把历法计算、传统材料与原创图像放在一起，以及八字、塔罗和灵签解读中的 AI 如何参与。",
    sections: [
      ["我们在做什么", "一个生日、一张牌、一支签，都可以成为重新看待一件事的起点。DestinyPixel 的编辑工作包括核对历法资料、编写工具指南和整理图像故事。我们提供英语、简体中文、繁体中文和俄语版本。"],
      ["六十种动物形象从哪里来", "传统历法中，十天干和十二地支依次相配，六十组为一轮。我们把每一组画成一位动物角色。干支次序有历法依据，角色的造型和性格故事则是本站原创。"],
      ["从材料到解读", "我们把计算或抽取的结果和后续解释分开。比如在两座庙里抽到同一签号，拿到的诗可能不同。先认签系，再对第一句。查看来源说明，可以分清传统材料、现代改写与本站原创签意。"],
      ["AI 参与了哪些工作", "编辑过程中会用 AI 辅助起草和改写，部分工具也提供 AI 解读。你可以从一段文字里挑出值得和对方聊的问题。它无法证实别人的心思，也不能保证将来发生什么。发现出处或译文有误，欢迎把公开页面和对应段落发给我们。"],
    ],
  },
  "/terms": {
    title: "服务条款",
    description: "了解 DestinyPixel 的使用范围、AI 解读边界、个人报告购买方式，以及生成失败、重复付款和退款申请的处理方法。",
    sections: [
      ["使用工具", "只填写你有权提供的信息。提交他人的出生资料前，请先征得对方同意。妥善保管密码和私人报告链接。使用计算结果前，先核实输入资料和工具采用的计算约定。"],
      ["解读与 AI", "星盘、塔罗与灵签用于文化体验和自我反思。AI 解读可能出错或遗漏背景。解读无法保证事情的发展、关系的结果或佩戴水晶的效果。医疗、财务和法律问题请咨询相应的专业人士。"],
      ["可选的完整报告", memberBenefitsEnabled ? "每个会员账号可免费解锁一份个人全案，重读不收费。之后按份选购，价格在付款前显示，PayPal 确认收款后解锁。另可免费预约一次 10 分钟初聊，详谈需单独预约。请到账号页查看确认结果。开始前取消可以保留免费初聊名额。不会自动扣费。" : "基础出生图谱免费。完整报告按份一次购买，不自动续订。开放购买时请先查看报告所含章节和美元价格，PayPal 确认收款后才会解锁。取消或待确认的交易不会解锁报告。"],
      ["交付与退款申请", "生成失败时请在原报告中重试，无需再次付款。遇到重复扣款、无法交付或其他订单问题，可联系支持人员核查。请准备好账号邮箱和订单号，等收到私下核验说明后再提供。退款或支付撤销一经确认，相应订单授予的完整报告访问权限会随之撤销。"],
    ],
  },
  "/contact": {
    title: "联系 DestinyPixel",
    description: "遇到操作问题、发现出处或翻译错误、需要查询订单或申请删除资料，可以在这里联系我们。请填写回复邮箱并简述问题，也可以用 Telegram 联系。",
    sections: [
      ["工具用不了", "请告诉我们工具名、页面语言、设备、浏览器，以及你点了哪里、接着发生了什么。比如“安卓手机用 Chrome 打开中文版星盘，点出生地，键盘刚弹出就收回了”。这样就够我们开始排查。"],
      ["文章或翻译纠错", "请附上公开文章链接、需要核对的句子，以及可以查阅的资料。涉及灵签时，请写明签系和签号，无需透露自己问了什么。"],
      ["订单和隐私请求", "先说明属于哪类问题，例如重复付款或申请删除账号。等收到私下核验说明后再提供必要的账号或订单信息。请勿发送出生资料、报告链接、密码、验证码、身份证件和银行卡号。"],
    ],
  },
  "/privacy": {
    title: "数据与隐私说明",
    description: "了解 DestinyPixel 在浏览器和账号中保存哪些内容、哪些资料会用于 AI 解读，以及如何查看、管理记录或申请删除。",
    sections: [
      ["个人出生报告", "创建个人报告时，姓名或昵称、个人资料字段、出生日期、时间与城市会提交到服务器。数据库保存这些内容以及坐标、时区、计算结果和报告。私人报告页不供搜索引擎索引。无需提交身份证、出生证明或街道地址。"],
      ["双人合盘", "请先征得另一方同意。双方资料提交给服务器计算，不写入账号或报告数据库。DeepSeek 接收推算出的八字与星体数据，不接收原始生日、城市或姓名。为减少重复请求，生成的解读可在服务器内存中复用，最长 15 分钟。"],
      ["星盘与塔罗记录", "单纯排盘或抽牌不会建立账号记录。主动保存后，账号里会保留星盘（含计算时刻与坐标）或塔罗牌阵、问题及已有的解读。重新打开可直接读取原结果。你和获授权的管理员都能删除记录。公开列表不会展示私人问题或解读。"],
      ["共用设备上的收藏", "日柱意象和星命仪壁纸可以直接收藏在本机浏览器。退出账号后，使用同一浏览器配置的人仍可能看到。可以在收藏中移除，也可清除站点数据。已下载到设备的图片需另行删除。"],
      ["账号与 Cookie", "账号保存邮箱、可选昵称、加盐密码哈希与会话记录。登录使用 HttpOnly Cookie。访客报告依靠当前浏览器中的临时凭据访问，有效期七天。需要保留访问入口，请登录并将报告保存到自己的账号。"],
      ["六爻解卦", "本地解读时，问题只留在页面里，分享链接只带六爻。主动点选深度解卦后，如需登录，本标签页可在 30 分钟内恢复问题和卦盘。登录后生成新解读时，问题和卦盘会发给 DeepSeek。我们按账号用摘要识别重复请求，解读在 Supabase 加密缓存 7 天。请勿填写真实姓名、电话等身份信息。"],
      ["AI 与服务提供方", "网站由 Vercel 托管，账号与报告存储使用 Supabase。生成个人报告时，DeepSeek 可能接收出生资料与计算结果。单独使用星盘 AI 解读时会提交计算后的星体位置，塔罗解读会提交牌面、你的问题和补充背景。这两项工具不会自动把姓名、出生日期原值加入 AI 提示。请避免在自由输入框填写身份资料。"],
      ["支付和账号恢复", "开放购买时由 PayPal 处理付款。本站记录订单标识、金额、币种和状态，不收集完整银行卡信息。配置邮件恢复服务后，由 Resend 发送密码重置邮件。"],
      ...(memberBenefitsEnabled ? [["预约和赠送记录", "我们在 Supabase 中将免费报告与账号关联，并记录预约类型、候选时间、时区、语言和预约状态。接待人员可查看账号邮箱以协调预约。预约时无需提交对话内容或出生资料。 提交预约后，Resend 将预约编号、类型及候选时间发到客服邮箱。只有预约人和接待的解读师能进入聊天。跨语言时，待译的单条消息交由 DeepSeek 翻译。原文与译文暂存于 Supabase。预约时段结束后关闭房间，每十分钟清理一次到期会话，不自动续时或收费。"] as [string,string]] : []),
      ["使用统计与安全", "主站使用 Vercel 使用统计和性能监测。自定义事件不包含表单值、报告正文或账号邮箱。上报前会过滤网址中的私人报告标识、出生资料、付款参数和重置凭据。安全限流使用经过哈希处理的识别键。"],
      ["联系表单", "回复邮箱和留言会通过 Resend 发送到客服使用的 Gmail 邮箱，用于处理请求，邮件可能保留在收件箱中。为限制滥用，系统将根据 IP 地址生成的哈希标识传给 Supabase。留言不会写入你的账号。选择 Telegram 时，适用该平台的隐私政策。"],
      ["查看与删除请求", "在账号中心可查看报告和订单，也能自行删除星盘和塔罗记录。申请删除账号或其他历史资料，请联系我们并通过账号邮箱配合核验身份和相关订单。请勿发送密码或银行卡信息。"],
    ],
  },
};

const zhTW: Edition = {
  "/about": {
    title: "關於 DestinyPixel",
    description: "認識 DestinyPixel 如何結合曆法推算、傳統文獻與原創插畫，以及 AI 在八字、塔羅與靈籤解讀中扮演的角色。",
    sections: [
      ["我們在做什麼", "一個生日、一張牌、一支籤，都能讓人換個角度想一件事。DestinyPixel 的編輯工作包含核對曆法資料、撰寫工具指南及整理插畫故事。本站提供英文、簡體中文、繁體中文與俄文版本。"],
      ["六十種動物形象從哪裡來", "傳統曆法把十天干與十二地支依序配對，六十組為一輪。我們把每一組畫成一位動物角色。干支順序有曆法依據，角色的造型與性格故事則由本站創作。"],
      ["從出處讀到自己的問題", "我們把計算或抽取的結果與後續解釋分開。例如兩座廟裡相同的籤號，可能配上不同的籤詩。先確認籤系，再核對第一句。從來源說明可以分辨傳統文獻、現代改寫及本站原創籤意。"],
      ["AI 參與了哪些工作", "編輯時會使用 AI 協助起草和改寫，部分工具也提供 AI 解讀。你可以從文字裡挑出值得和對方談的問題。解讀無法證實別人的心意，也不能保證未來會發生什麼。若發現出處或譯文有誤，歡迎提供公開網頁和相關段落。"],
    ],
  },
  "/terms": {
    title: "服務條款",
    description: "了解 DestinyPixel 的使用範圍、AI 解讀限制與個人報告購買方式，以及報告產生失敗、重複扣款及退款申請的處理方式。",
    sections: [
      ["使用工具", "僅填寫你有權提供的資訊。輸入他人的出生資料前，請先徵得對方同意。妥善保管密碼和私人報告連結。使用結果前，請先核對輸入資料與工具採用的計算方式。"],
      ["解讀與 AI", "星盤、塔羅與靈籤供文化體驗和自我反思。AI 解讀可能出錯或忽略情境。解讀無法保證事情的發展、感情的結果或佩戴水晶的效果。醫療、財務及法律問題請洽相關專業人士。"],
      ["選購完整報告", memberBenefitsEnabled ? "每個會員帳號可免費解鎖一份個人全案，重讀不收費。之後按份選購，價格在付款前顯示，PayPal 確認收款後解鎖。另可免費預約一次 10 分鐘初聊，詳談需單獨預約。請到帳號頁查看確認結果。開始前取消可以保留免費初聊名額。不會自動扣款。" : "基礎出生圖譜免費。完整報告按份單次購買，不會自動續訂。開放購買時，請先確認報告所含章節與美元價格，PayPal 確認收款後才會解鎖。已取消及待確認的交易均不會解鎖報告。"],
      ["交付與退款申請", "若產生報告失敗，請直接在原報告重試，不必再次付款。遇到重複扣款、無法交付或其他訂單問題，可聯絡客服查核。請備妥帳號信箱和訂單編號，收到私下驗證指示後再提供。退款或付款撤銷經確認後，該訂單的完整報告存取權也會取消。"],
    ],
  },
  "/contact": {
    title: "聯絡 DestinyPixel",
    description: "回報工具問題、指出來源或翻譯錯誤、查詢訂單或申請刪除資料。請填寫回覆信箱並簡述問題，也可以透過 Telegram 聯絡。",
    sections: [
      ["工具無法操作", "請提供工具名稱、頁面語言、裝置與瀏覽器，以及操作後發生的情況。例如「用安卓手機的 Chrome 開啟繁體中文版星盤，點選出生地，鍵盤彈出後立刻收起來」。這樣就足夠我們開始查詢。"],
      ["文章或翻譯勘誤", "請提供公開文章連結、要核對的句子，以及可供查閱的資料。若與靈籤有關，請寫明籤系和籤號，無須透露求籤時問了什麼。"],
      ["訂單與隱私權申請", "請先說明問題類別，例如重複付款或申請刪除帳號。收到私下驗證說明後再提供必要的帳號或訂單資訊。請勿傳送出生資料、報告連結、密碼、驗證碼、身分證件和信用卡號。"],
    ],
  },
  "/privacy": {
    title: "資料與隱私權說明",
    description: "了解 DestinyPixel 在瀏覽器及帳號中儲存哪些內容、哪些資料會用於 AI 解讀，以及如何查看、管理紀錄或申請刪除。",
    sections: [
      ["個人出生報告", "建立報告時，姓名或暱稱、個人資料欄位、出生日期、時間及城市會送到伺服器。資料庫儲存這些資訊以及座標、時區、計算結果與報告。私人報告頁不供搜尋引擎建立索引。無須提供身分證、出生證明或街道地址。"],
      ["雙人合盤", "請先取得對方同意。雙方資料送到伺服器計算，不寫入帳號或報告資料庫。DeepSeek 接收推算出的八字與星體資料，不接收原始生日、城市或姓名。為減少重複請求，產生的解讀可在伺服器記憶體中重複使用，最長 15 分鐘。"],
      ["星盤與塔羅紀錄", "只排盤或抽牌不會建立帳號紀錄。主動儲存後，帳號裡會保留星盤（含計算時刻與座標）或塔羅牌陣、問題及已有解讀。再次開啟時會讀取原結果。你與獲授權的管理員都能刪除紀錄。公開清單不顯示私人問題或解讀。"],
      ["共用裝置的收藏", "日柱意象和星命儀桌布可直接收藏在本機瀏覽器中。登出後，使用同一瀏覽器設定檔的人仍可能看到。可在收藏中移除，也可清除網站資料。已下載至裝置的圖片須另外刪除。"],
      ["帳號與 Cookie", "帳號儲存電子郵件信箱、選填暱稱、加鹽密碼雜湊值與工作階段紀錄。登入使用 HttpOnly Cookie。訪客瀏覽報告需靠目前瀏覽器持有的臨時憑證，有效期七天。若要保留存取權，請登入並將報告儲存至自己的帳號。"],
      ["六爻解卦", "本機解讀時，問題只留在頁面中，分享連結只帶六爻。主動選擇深度解卦後，如需登入，目前的分頁可在 30 分鐘內還原問題與卦盤。登入後產生新解讀時，問題與卦盤會送交 DeepSeek。我們依帳號以摘要辨識重複請求，解讀在 Supabase 加密快取 7 天。請勿填寫本名、電話等身分資料。"],
      ["AI 與服務供應商", "網站由 Vercel 代管，帳號與報告儲存在 Supabase。產生個人報告時，DeepSeek 可能收到出生資料與計算結果。單獨使用星盤 AI 解讀會提供算出的星體位置，塔羅解讀會提供牌面、你的問題及補充背景。這兩項工具不會自動把姓名、出生日期原值加入 AI 提示。請避免在文字欄位填寫身分資料。"],
      ["付款與帳號復原", "開放購買時由 PayPal 處理付款。本站記錄訂單編號、金額、幣別及狀態，不收集完整信用卡資訊。設定郵件復原服務後，由 Resend 寄送密碼重設信。"],
      ...(memberBenefitsEnabled ? [["預約和贈送紀錄", "我們在 Supabase 中將免費報告與帳號關聯，並記錄預約類型、候選時間、時區、語言和預約狀態。接待人員可查看帳號信箱以協調預約。預約時無須提交對話內容或出生資料。 提交預約後，Resend 將預約編號、類型和候選時間寄到客服信箱。只有預約人和接待的解讀師能進入聊天室。跨語言時，待譯的單則訊息交由 DeepSeek 翻譯。原文與譯文暫存於 Supabase。預約時段結束後關閉房間，每十分鐘清理一次到期對話，不自動延時或扣款。"] as [string,string]] : []),
      ["使用統計與安全", "主站使用 Vercel 使用統計和效能監測。自訂事件不含表單值、報告內文或帳號信箱。傳送前會過濾網址中的私人報告識別碼、出生資料、付款參數和重設憑證。安全流量限制採用雜湊處理的識別值。"],
      ["聯絡表單", "回覆信箱與留言會經由 Resend 寄到客服使用的 Gmail 信箱，以便處理請求，郵件可能留存在信箱內。為防止濫用，系統將根據 IP 位址產生的雜湊識別值傳給 Supabase。留言不會存入你的帳號。若使用 Telegram，適用該平台的隱私權政策。"],
      ["查閱與刪除申請", "在帳號中心可查閱報告和訂單，也能自行刪除星盤及塔羅紀錄。若需刪除帳號或其他歷史資料，請聯絡我們，並透過帳號信箱確認身分及相關訂單。請勿傳送密碼或信用卡資訊。"],
    ],
  },
};

const ru: Edition = {
  "/about": {
    title: "О проекте DestinyPixel",
    description: "Как мы соединяем календарные расчёты, традиционные источники и рисунки в материалах о Ба-цзы, Таро и китайских гадательных палочках.",
    sections: [
      ["Что мы делаем", "День рождения, карта Таро или храмовый жребий могут помочь взглянуть на привычную ситуацию по-новому. В DestinyPixel мы сверяем календарные данные, пишем инструкции к инструментам и создаём истории для иллюстраций. Материалы выходят на английском, русском и китайском языках в упрощённой и традиционной письменности."],
      ["Откуда взялись 60 животных", "В китайском календаре десять небесных стволов последовательно сочетаются с двенадцатью земными ветвями. Через шестьдесят пар цикл повторяется. Мы нарисовали для каждой пары своё животное. Последовательность взята из календаря, а облик и характер героев придуманы для сайта."],
      ["Как мы работаем с источниками", "Мы отделяем результат расчёта или жеребьёвки от толкования. Например, в двух храмах палочки с одинаковым номером могут соответствовать разным стихам. Сначала сверьте сборник и первую строку. Пометка об источнике помогает отличить традиционный текст от современной адаптации или авторского толкования."],
      ["Роль ИИ", "ИИ помогает готовить и адаптировать тексты. Некоторые инструменты также предлагают объяснение результата с помощью ИИ. Оно может подсказать вопрос для разговора, но не раскрывает мысли другого человека и не предсказывает события. Если вы нашли неточность в переводе или ссылке, пришлите адрес открытой страницы и отрывок."],
    ],
  },
  "/terms": {
    title: "Условия использования",
    description: "Возможности и ограничения толкований DestinyPixel, оплата полного отчёта, помощь при сбоях и повторном списании, запрос возврата средств.",
    sections: [
      ["Работа с инструментами", "Указывайте только те сведения, которыми вы вправе делиться. Прежде чем вводить данные о рождении другого человека, получите его согласие. Берегите пароли и ссылки на личные отчёты. Проверяйте исходные данные и правила расчёта каждого инструмента."],
      ["Толкования и ИИ", "Карты, жребии и гороскопы служат для знакомства с культурными традициями и размышления. ИИ может ошибиться или упустить контекст. Нет гарантий будущих событий, развития отношений или эффекта от ношения камней. По медицинским, финансовым и юридическим вопросам обратитесь к профильному специалисту."],
      ["Покупка полного отчёта", memberBenefitsEnabled ? "На каждый аккаунт доступен один бесплатный полный отчёт на выбор. Его можно перечитывать бесплатно. Следующие отчёты оплачиваются отдельно по указанной цене и открываются после подтверждения PayPal. Первая беседа на 10 минут бесплатна один раз. Длительная встреча оформляется отдельно. Проверьте подтверждение в аккаунте. При отмене до начала встречи право на бесплатную беседу сохраняется. Автоматических списаний нет." : "Базовая карта рождения бесплатна. Полный отчёт оплачивается один раз, без автоматического продления. Если оплата открыта, перед покупкой проверьте список разделов и цену в долларах США. Доступ открывается после подтверждения оплаты через PayPal. Отменённые и ожидающие подтверждения платежи доступа не дают."],
      ["Получение отчёта и возврат средств", "Если отчёт не сформировался, повторите попытку в том же отчёте без новой оплаты. Если деньги списали дважды, отчёт недоступен или возникла другая проблема с заказом, обратитесь в поддержку для проверки. Подготовьте адрес почты аккаунта и номер заказа. Предоставьте их по инструкции в закрытом канале. После подтверждённого возврата или отмены платежа полный доступ по этому заказу прекращается."],
    ],
  },
  "/contact": {
    title: "Связаться с DestinyPixel",
    description: "Как сообщить о сбое или ошибке перевода, обратиться по поводу заказа или запросить удаление данных. Оставьте почту для ответа и кратко опишите вопрос или напишите в Telegram.",
    sections: [
      ["Если инструмент не работает", "Укажите инструмент, язык страницы, устройство и браузер. Напишите, что нажали и что произошло. Например, «На Android в Chrome открываю натальную карту на русском. Нажимаю на место рождения, и клавиатура сразу закрывается»."],
      ["Исправления в материалах", "Пришлите открытую ссылку на статью, конкретную фразу и источник для проверки. Для храмового жребия укажите сборник и номер палочки. Свой личный вопрос можно оставить при себе."],
      ["Заказы и личные данные", "Сначала назовите тему обращения, например повторное списание или удаление аккаунта. Дождитесь инструкции для проверки в закрытом канале, прежде чем передавать сведения об аккаунте или заказе. Не отправляйте данные о рождении, ссылки на отчёты, пароли, коды, документы и номера карт."],
    ],
  },
  "/privacy": {
    title: "Данные и конфиденциальность",
    description: "Какие сведения DestinyPixel хранит в браузере и в аккаунте, что получает ИИ, как посмотреть сохранённые результаты и запросить удаление данных.",
    sections: [
      ["Личный отчёт", "Для создания отчёта сервер получает имя или псевдоним, данные профиля, дату, время и город рождения. В базе сохраняются эти сведения, координаты, часовой пояс, расчёты и отчёт. Страницы личных отчётов закрыты от поисковой индексации. Документы, свидетельство о рождении и домашний адрес не требуются."],
      ["Совместимость", "Сначала получите согласие другого человека. Данные обоих участников обрабатываются сервером без записи в аккаунт или базу отчётов. DeepSeek получает результаты расчётов Ба-цзы и положения планет без исходных дат, городов и имён. Для сокращения повторных запросов толкование может использоваться из памяти сервера до 15 минут."],
      ["Натальные карты и Таро", "При расчёте или вытягивании карты запись в аккаунте не создаётся. По команде сохранения в аккаунт попадает натальная карта со временем расчёта и координатами либо расклад Таро, вопрос и готовое толкование. При повторном открытии загружается прежний результат. Вы и уполномоченные администраторы можете удалять записи. Открытые списки не показывают личные вопросы и толкования."],
      ["Коллекция в браузере", "Портреты Столпов дня и обои звёздной карты, сохранённые в браузере, могут быть видны другим пользователям того же профиля браузера после выхода из аккаунта. Удалите их из коллекции или очистите данные сайта. Загруженные на устройство копии удаляются отдельно."],
      ["Аккаунт и файлы cookie", "Хранятся адрес почты, необязательный псевдоним, хеш пароля с солью и данные сеансов. Для входа используется файл cookie с атрибутом HttpOnly. Временный ключ для гостевого доступа к отчёту действует семь дней в том же браузере. Войдите и сохраните отчёт, чтобы открывать его из аккаунта."],
      ["Гадание по Книге Перемен", "При местном расчёте вопрос остаётся на странице. Ссылка содержит только шесть черт. Если для подробного разбора нужно войти, в этой вкладке можно восстановить вопрос и гексаграмму в течение 30 минут. После входа для нового разбора вопрос и схема отправляются в DeepSeek. Повторы определяются по хешу, привязанному к аккаунту. Зашифрованный ответ доступен в Supabase 7 дней. Не указывайте имён и телефонов."],
      ["ИИ и поставщики услуг", "Сайт работает на Vercel. Аккаунты и отчёты хранятся в Supabase. Для личного отчёта DeepSeek может получить данные рождения и расчёты. Для отдельной натальной карты передаются вычисленные положения планет, а для Таро — карты, вопрос и добавленные вами пояснения. Эти два инструмента не включают автоматически в запрос к ИИ имя и исходную дату рождения. Не указывайте личные сведения в свободном тексте."],
      ["Платежи и восстановление доступа", "Когда оплата доступна, её обрабатывает PayPal. Мы сохраняем номер заказа, сумму, валюту и статус без полных реквизитов карты. Если восстановление по электронной почте настроено, письма для сброса пароля отправляет Resend."],
      ...(memberBenefitsEnabled ? [["Бронирование и бесплатный доступ", "В Supabase мы связываем бесплатный отчёт с аккаунтом и сохраняем тип встречи, предложенное время, часовой пояс, язык и статус заявки. Для согласования времени сотрудникам виден адрес аккаунта. Переписка и данные рождения для записи не нужны. Через Resend служба поддержки получает номер заявки, тип сеанса и предложенное время. Чат доступен только клиенту и принимающему специалисту. Для перевода отдельные сообщения передаются в DeepSeek. Оригиналы и переводы временно хранятся в Supabase. По окончании сеанса чат закрывается. Очистка завершённых чатов запускается каждые десять минут. Автоматического продления и списаний нет."] as [string,string]] : []),
      ["Аналитика и безопасность", "Основной сайт использует Vercel Analytics и мониторинг производительности. Пользовательские события не включают значения форм, текст отчётов или почту аккаунта. Перед отправкой из адресов удаляются идентификаторы личных отчётов, данные о рождении, параметры платежей и ключи сброса. Для ограничения частоты запросов используются хешированные идентификаторы."],
      ["Обращения в поддержку", "Адрес для ответа и текст обращения передаются через Resend в почтовый ящик поддержки Gmail. Письмо может остаться в ящике. Для ограничения запросов Supabase получает хеш на основе IP-адреса. В аккаунте текст не сохраняется. При обращении через Telegram действуют правила конфиденциальности этой платформы."],
      ["Доступ и удаление", "В аккаунте можно просмотреть отчёты и заказы, удалить натальные карты и записи Таро. Чтобы удалить аккаунт или другие данные, свяжитесь с нами для проверки личности и связанных заказов через почту аккаунта. Не отправляйте пароли и данные банковской карты."],
    ],
  },
};

export const trustCopy: Record<JournalLocale, Edition> = { en, zh, "zh-TW": zhTW, ru };
