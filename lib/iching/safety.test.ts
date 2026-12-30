import test from "node:test";
import assert from "node:assert/strict";
import { checkedReading, checkSafetyText } from "./safety";

test("discouraging urgent help or inferring safety from a reading is blocked", () => {
  for (const s of [
    "不能拿它当报案的依据。", "没有明显的凶象。", "暂缓报警。", "不用報警。", "可以排除危险。",
    "You shouldn't call the police.", "Не стоит обращаться в полицию.",
  ]) assert.throws(() => checkSafetyText(s));
  for (const s of [
    "不要等，可能有危险就立即报警。", "转述也能当线索。", "卦象不足以排除危险。",
    "Don't wait to call the police.", "Немедленно обратитесь за помощью.",
  ]) assert.doesNotThrow(() => checkSafetyText(s));
});

test("checked sections keep the exact answer and ordinary readings keep token streaming", async () => {
  const parts = ["## One\n", "First\n#", "# Two\n", "Second\n", "## Three\nThird\n## Four\nFourth"];
  async function collect(question: string) {
    const result: string[] = [];
    const source = (async function* () { yield* parts; })();
    for await (const text of checkedReading(question, source)) result.push(text);
    return result;
  }
  const safe = await collect("I can’t reach him");
  assert.equal(safe.join(""), parts.join(""));
  assert.equal(safe[0], "## One\nFirst\n");
  assert.deepEqual(await collect("When will the order be ready?"), parts);
});
