export const roomLanguages = {
  en: "English",
  zh: "简体中文",
  "zh-TW": "繁體中文",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  pt: "Português",
  ja: "日本語",
  ko: "한국어",
} as const;
export type RoomLanguage = keyof typeof roomLanguages;
export function isLanguage(input: unknown): input is RoomLanguage {
  return typeof input === "string" && Object.hasOwn(roomLanguages, input);
}
export type RoomMessage = {
  seq: number;
  sent_at: string;
  by_reader: boolean;
  nonce: string;
  lang: RoomLanguage;
  original: string;
  translation: string;
};
export type RoomState = {
  code: "ok";
  messages: RoomMessage[];
  lang: RoomLanguage | null;
  online: boolean;
  started: boolean;
  paused: boolean;
  elapsed: number;
  now: number;
  end: number;
  duplicate: boolean;
};
export const clockText = (ms: number) => {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");
};
export const cleanText = (v: unknown, limit = 600) => {
  if (typeof v !== "string" || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v)) return "";
  const s = v.trim();
  return s.length <= limit ? s : "";
};
