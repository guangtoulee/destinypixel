import assert from "node:assert/strict";
import test from "node:test";
import { dayPillarCycle } from "@/lib/day-pillar-library";
import { prepareArt } from "./device-art";

test("portrait bookmarks persist only the public pillar and collection metadata", async () => {
  for (const pair of dayPillarCycle) {
    const art = await prepareArt(pair);
    assert.deepEqual(art, {
      id: pair,
      pillar: pair,
      savedAt: art.savedAt,
      kind: "portrait",
    });
  }
  for (const invalid of [
    "",
    "甲丑",
    "1990-01-01",
    "甲子·上海",
    "data:text/html",
  ])
    await assert.rejects(prepareArt(invalid));
});
test("artwork is keyed by content with no original filename or birth input", async () => {
  const bytes = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const file = new File([bytes], "synthetic-name.png", { type: "image/png" });
  const art = await prepareArt(file);
  assert.equal(art.kind, "wallpaper");
  assert.equal(art.png instanceof File, false);
  assert.equal(art.id, (await prepareArt(file)).id);
  assert.equal(JSON.stringify(art).includes(file.name), false);
  await assert.rejects(
    prepareArt(new Blob([bytes], { type: "image/svg+xml" })),
  );
  await assert.rejects(prepareArt(new Blob([], { type: "image/png" })));
});
