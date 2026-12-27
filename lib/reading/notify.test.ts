import assert from "node:assert/strict";
import test from "node:test";
import { bookingNote, notifyDesk } from "./notify";
import { cleanText, isLanguage, clockText } from "./contracts";
import { translate } from "./translation";

test("booking alert contains Beijing times, no account or profile, idempotent retry", async () => {
  const item = {
    id: "11111111-1111-4111-8111-111111111111",
    kind: "intro" as const,
    slots: ["2026-12-31T17:00:00Z"],
    contact: "secret@example.test",
  };
  const note = bookingNote(item);
  assert.ok(note.text.includes("01:00") && note.text.includes("/admin?locale=zh"));
  assert.ok(!note.text.includes(item.contact) && !note.text.includes(item.id));
  const env = process.env;
  try {
    process.env = { ...env, RESEND_API_KEY: "local", DESTINY_AUTH_EMAIL_FROM: "noreply@example.test" };
    const keys: string[] = [];
    const original = global.fetch;
    try {
      global.fetch = async (_, init) => {
        keys.push(new Headers(init?.headers).get("idempotency-key")!);
        return keys.length === 1 ? new Response(null, { status: 503 }) : Response.json({ id: "local" });
      };
      assert.equal(await notifyDesk(item), true);
      assert.deepEqual(keys, ["booking-" + item.id, "booking-" + item.id]);
    } finally {
      global.fetch = original;
    }
  } finally {
    process.env = env;
  }
});
test("translation is limited to the current text and never falls back to untranslated messages", async () => {
  const env = process.env,
    original = global.fetch;
  try {
    process.env = { ...env, DEEPSEEK_API_KEY: "local" };
    global.fetch = async (_, opts) => {
      const m = JSON.parse(String(opts?.body)).messages;
      assert.equal(m.length, 2);
      assert.deepEqual(JSON.parse(m[1].content), { text: "Hi" });
      return Response.json({ choices: [{ message: { content: '{"translation":"你好"}' } }] });
    };
    assert.equal(await translate("Hi", "en", "zh"), "你好");
    global.fetch = async () => new Response(null, { status: 502 });
    await assert.rejects(translate("Hi", "en", "zh"));
    assert.equal(await translate("你好", "zh", "zh"), "你好");
    assert.ok(isLanguage("es") && !isLanguage("constructor"));
    assert.equal(cleanText("x".repeat(601)), "");
    assert.equal(clockText(599980), "09:59");
  } finally {
    global.fetch = original;
    process.env = env;
  }
});
