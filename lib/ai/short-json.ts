import "server-only";
import { deepSeekReportModel } from "./deepseek-report-model";

// Only the calling feature's explicit payload, never the session, the report or chat history.
export async function shortJson(instruction: string, payload: unknown, maxTokens: number, ms: number) {
  const key = process.env.DEEPSEEK_API_KEY;
  if (!key) throw new Error("unavailable");
  const response = await fetch(process.env.DEEPSEEK_API_URL || "https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(ms),
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: deepSeekReportModel(),
      thinking: { type: "disabled" },
      response_format: { type: "json_object" },
      temperature: 0.2,
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: instruction },
        { role: "user", content: JSON.stringify(payload) },
      ],
    }),
  });
  if (!response.ok) throw new Error("unavailable");
  const choice = (await response.json())?.choices?.[0];
  if (!choice?.message?.content || choice.finish_reason === "length") throw new Error("incomplete");
  const json = JSON.parse(choice.message.content);
  if (!json || typeof json !== "object" || Array.isArray(json)) throw new Error("invalid");
  return json as Record<string, unknown>;
}
