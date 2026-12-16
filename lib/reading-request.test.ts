import assert from "node:assert/strict";
import test from "node:test";
import { readTextResponse, readingDeadline } from "./reading-request";

test("timeouts do not cancel the parent or prevent a new attempt", async () => {
  const parent = new AbortController();
  const deadline = readingDeadline(parent.signal, 2);
  await new Promise<void>(resolve => deadline.signal.addEventListener("abort", () => resolve()));
  assert.equal(parent.signal.aborted, false);
  deadline.dispose();
  const next = readingDeadline(parent.signal, 10_000);
  assert.equal(next.signal.aborted, false);
  parent.abort();
  assert.ok(next.signal.aborted);
  next.dispose();
  const previous = readingDeadline(parent.signal, 1_000);
  assert.ok(previous.signal.aborted);
  previous.dispose();
});

test("a completed request can detach from the cancel button", () => {
  const parent = new AbortController();
  const reading = readingDeadline(parent.signal, 1_000);
  reading.dispose();
  parent.abort();
  assert.equal(reading.signal.aborted, false);
});

test("stream keeps full UTF-8 characters split between chunks and rejects an empty result", async () => {
  const signal = new AbortController().signal;
  const bytes = new TextEncoder().encode("星盤 ✨ Таро");
  const stream = new ReadableStream({
    start(c) {
      for (const b of bytes) c.enqueue(Uint8Array.of(b));
      c.close();
    },
  });
  const updates: string[] = [];
  await readTextResponse(new Response(stream), signal, text => updates.push(text));
  assert.equal(updates.at(-1), "星盤 ✨ Таро");
  assert.ok(updates.every(text => !text.includes("�")));
  await assert.rejects(readTextResponse(new Response("   "), signal, () => {}), /Empty/);
  await assert.rejects(readTextResponse(new Response("bad", { status: 503 }), signal, () => {}), /unavailable/);
});

test("an abandoned screen cannot receive late chunks", async () => {
  const parent = new AbortController();
  parent.abort();
  await assert.rejects(readTextResponse(new Response("example"), parent.signal, () => assert.fail()), /interrupted/);
});
