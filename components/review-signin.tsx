"use client";

import { createPortal } from "react-dom";
import { RecordAuthDialog } from "./celestial/record-auth-dialog";

const intro = {
  zh: {
    title: "2026 年运详批",
    note: "登录或注册后，DeepSeek 会根据眼前这张曲线，免费为你逐月解读。结果不会自动保存到账号。",
  },
  "zh-TW": {
    title: "2026 年運詳批",
    note: "登入或註冊後，DeepSeek 會根據這張曲線圖，免費為你逐月解讀。結果不會自動儲存到帳號。",
  },
  en: {
    title: "Your 2026 reading",
    note: "Log in or create an account for a free DeepSeek reading based on your chart. Your reading won’t be saved to your account automatically.",
  },
};

export function ReviewSignin({
  locale,
  onClose,
  onAuthenticated,
}: {
  locale: keyof typeof intro;
  onClose: () => void;
  onAuthenticated: () => void;
}) {
  if (typeof document === "undefined") return null;
  return createPortal(
    <RecordAuthDialog
      open
      locale={locale}
      intro={intro[locale]}
      onClose={onClose}
      onAuthenticated={onAuthenticated}
    />,
    document.body,
  );
}
