import { dreamLocales, dreamSlugs, type DreamLocale, type DreamSlug, type DreamTool } from "./types";

export const dreamEmotions = ["anxious", "calm", "scared", "sad", "curious", "relieved"] as const;
export const dreamPeople = ["self", "family", "partner", "ex-partner", "stranger", "friend"] as const;
export const dreamColors = ["black", "white", "red", "gold", "blue", "green", "unclear"] as const;
export const dreamTools: readonly DreamTool[] = ["/tarot", "/sticks", "/atelier"];

export type DreamRequest = {
  requestId: string;
  locale: DreamLocale;
  dreamText: string;
  question?: string;
  topic?: DreamSlug;
  emotions?: string[];
  people?: string[];
  colors?: string[];
  isRecurring?: boolean;
};
export type DreamReading = {
  symbols: string[];
  traditional: string;
  reflection: string;
  prompts: string[];
  related: DreamSlug[];
  tools: DreamTool[];
};
export type DreamQuota = { member: boolean; limit: number; remaining: number };
export type DreamResult = DreamQuota & { reading: DreamReading };

export class DreamError extends Error {
  constructor(public code: "EXHAUSTED" | "BUSY" | "DUPLICATE" | "SAFETY" | "INVALID_INPUT" | "UNAVAILABLE") {
    super(code);
  }
}

function text(value: unknown, max: number) {
  if (
    typeof value !== "string" ||
    value.length > max ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(value)
  ) {
    throw new DreamError("INVALID_INPUT");
  }
  return value.trim();
}

function tags(value: unknown, allowed: readonly string[]) {
  if (value === undefined) return;
  if (
    !Array.isArray(value) ||
    value.length > allowed.length ||
    value.some((v) => !allowed.includes(v)) ||
    new Set(value).size !== value.length
  )
    throw new DreamError("INVALID_INPUT");
  return value as string[];
}

export function parseDreamRequest(data: Record<string, unknown>): DreamRequest {
  const { locale, requestId, topic, isRecurring } = data;
  const dreamText = text(data.dreamText, 1500);
  const question = data.question === undefined ? undefined : text(data.question, 300) || undefined;
  if (
    !dreamText ||
    !dreamLocales.includes(locale as DreamLocale) ||
    typeof requestId !== "string" ||
    !/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(requestId) ||
    (topic !== undefined && !dreamSlugs.includes(topic as DreamSlug)) ||
    (isRecurring !== undefined && typeof isRecurring !== "boolean")
  )
    throw new DreamError("INVALID_INPUT");

  return {
    requestId: requestId.toLowerCase(),
    locale: locale as DreamLocale,
    dreamText,
    question,
    topic: topic as DreamSlug | undefined,
    isRecurring,
    emotions: tags(data.emotions, dreamEmotions),
    people: tags(data.people, dreamPeople),
    colors: tags(data.colors, dreamColors),
  };
}
