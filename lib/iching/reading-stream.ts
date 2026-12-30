import "server-only";
import { limitCommerceAction } from "@/lib/commerce/rate-limit";
import { privateJson } from "@/lib/commerce/http";
import { prepareReading, interpretLiuyao } from "./interpretation";
import { checkedReading, checkSafetyText } from "./safety";
import { mayConcernSafety } from "./reading-copy";
import { finishReading, reserveReading } from "./quota";
import type { ReadingRequest } from "./reading-request";

const headers = {
  "Content-Type": "text/event-stream; charset=utf-8",
  "Cache-Control": "private, no-store, no-transform",
  "X-Accel-Buffering": "no",
};
const frame = (data: object) => "data: " + JSON.stringify(data) + "\n\n";

export async function readingResponse(memberId: string, input: ReadingRequest, signal: AbortSignal): Promise<Response> {
  let prepared;
  try {
    prepared = prepareReading(memberId, input);
  } catch (error) {
    if (error instanceof RangeError) return privateJson({ code: "invalid" }, 400);
    throw error;
  }
  const { key, prompt } = prepared;
  const reservation = await reserveReading(memberId, key);
  const { limit, remaining, status } = reservation;
  if (status === "cached") {
    if (mayConcernSafety(input.question)) checkSafetyText(reservation.text);
    return new Response(frame({ type: "delta", text: reservation.text }) +
      frame({ type: "done", cached: true, limit, remaining }), { headers });
  }
  if (reservation.status !== "reserved") {
    return privateJson({ code: status, limit, remaining }, status === "limited" ? 429 : 409);
  }

  // Count attempts separately so cancelling near the last frame cannot
  // buy unbounded provider calls. Lookups and cache hits never spend attempts.
  try {
    await limitCommerceAction("liuyao-attempt", memberId, Math.min(1000, Math.max(10, limit)), 3600);
  } catch (error) {
    await finishReading(memberId, key, reservation.token, null).catch(() => {});
    throw error;
  }

  const encoder = new TextEncoder();
  const disconnect = new AbortController();
  const deadline = AbortSignal.any([signal, disconnect.signal, AbortSignal.timeout(100_000)]);
  const { token } = reservation;
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (text: string) => {
        if (!disconnect.signal.aborted) controller.enqueue(encoder.encode(text));
      };
      const heartbeat = setInterval(() => send(": waiting\n\n"), 12000);
      let committed = false;
      try {
        send(": reading\n\n");
        let text = "";
        deadline.throwIfAborted();
        for await (const part of checkedReading(input.question, interpretLiuyao(prompt, deadline))) {
          deadline.throwIfAborted();
          text += part;
          send(frame({ type: "delta", text: part }));
        }
        deadline.throwIfAborted();
        const sections = text.trim().split(/^#{1,3}[ \t]+/m).slice(1);
        if (sections.length !== 4 || sections.some(s => !/^[^\n]+\n\s*\S/.test(s))) {
          throw new Error("Incomplete sections");
        }
        const quota = await finishReading(memberId, key, token, text);
        committed = true;
        send(frame({ type: "done", cached: false, ...quota }));
      } catch {
        // A dropped connection must not turn a partial answer into a billed cache hit.
        // The database lease also expires if the process is terminated mid-flight.
        const quota = !committed && await finishReading(memberId, key, token, null).catch(() => null);
        send(frame({ type: "error", ...(quota || {}) }));
      } finally {
        clearInterval(heartbeat);
        if (!disconnect.signal.aborted) controller.close();
      }
    },
    cancel() { disconnect.abort(); },
  });
  return new Response(stream, { headers });
}
