/**
 * Combine the user's cancellation with a deadline on browsers that only
 * support AbortController. Keep the deadline until the body finishes, including
 * streaming readings. A timeout must not mark the original request cancelled
 * or suppress the retry message. Never replay a reading automatically.
 */
export function readingDeadline(parent: AbortSignal, timeoutMs: number) {
  const child = new AbortController();
  const abort = () => child.abort();
  const timer = setTimeout(abort, timeoutMs);
  if (parent.aborted) abort();
  else parent.addEventListener("abort", abort, { once: true });

  return {
    signal: child.signal,
    dispose() {
      clearTimeout(timer);
      parent.removeEventListener("abort", abort);
    },
  };
}

export async function readTextResponse(
  response: Response,
  signal: AbortSignal,
  onText: (text: string) => void,
) {
  if (!response.ok || !response.body) throw new Error("Reading unavailable");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (signal.aborted) throw new Error("Reading interrupted");
      const part = decoder.decode(value, { stream: !done });
      if (part) {
        text += part;
        onText(text);
      }
      if (done) break;
    }
    if (!text.trim()) throw new Error("Empty reading");
  } finally {
    reader.releaseLock();
  }
}
