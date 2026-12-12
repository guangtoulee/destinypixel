import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { archetypeMotion, archetypePosterPath, archetypeVideoPath } from "@/lib/archetype-motion";
import { journalLocales } from "@/lib/journal-locales";
import { dayPillarCycle } from "@/lib/day-pillar-library";
import { catalog } from "./catalog";

for (const locale of journalLocales) {
  test(`motion catalog uses published videos only and keeps all 60 portraits in ${locale}`, () => {
    const entries = catalog(locale);
    assert.deepEqual(
      entries.map((card) => card.pillar),
      dayPillarCycle,
    );
    assert.equal(new Set(entries.map((card) => card.slug)).size, 60);
    assert.equal(
      entries.filter((card) => card.motion).length,
      archetypeMotion.length,
    );
    for (const card of entries) {
      const clip = archetypeMotion.find(
        (edition) => edition.pillar === card.pillar,
      );
      assert.ok(card.name && card.headline && card.master);
      assert.ok(existsSync("public" + card.image.split("?")[0]), card.image);
      assert.equal(card.motion?.landscape, clip?.landscape);
      if (clip) {
        assert.equal(card.motion?.video, archetypeVideoPath(clip.slug));
        assert.ok(existsSync("public" + card.motion?.video), card.slug);
        assert.ok(existsSync("public" + archetypePosterPath(clip.slug)), card.slug);
      } else assert.equal(card.motion, null);
    }
    for (let i = 0; i < 5; i++)
      assert.equal(entries.filter((card) => card.stemElement === i).length, 12);
  });
}
