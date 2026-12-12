import assert from "node:assert/strict";
import test from "node:test";
import { catalog } from "./catalog";
import { galleryFilter, nextFilm, selectionForFilter } from "./filters";

const all = catalog("zh").map((card) => ({
  ...card,
  motion: { video: `/${card.slug}.mp4`, landscape: card.slug === "xin_you" },
}));
const partial = all.map((card) => ({
  ...card,
  motion: card.number <= 5 ? card.motion : null,
}));

test("continuous play wraps within the filtered queue and skips stills", () => {
  const group = galleryFilter(all, "", "1", true).matches;
  assert.equal(nextFilm(group, group[0].slug), group[1].slug);
  assert.equal(nextFilm(group, group.at(-1)!.slug), group[0].slug);
  assert.equal(nextFilm(group, "jia_zi"), null);
  assert.equal(nextFilm(partial, "wu_chen"), "jia_zi");
  assert.equal(nextFilm(partial.slice(4), "wu_chen"), null);
  assert.equal(nextFilm([], "wu_chen"), null);
});

test("the completed collection has one list, with counts for the active filters", () => {
  const result = galleryFilter(all, "", "2", true);
  assert.equal(result.complete, true);
  assert.equal(result.totalFilms, 60);
  assert.equal(result.matches.length, 12);
  assert.deepEqual(result.matches, galleryFilter(all, "", "2", false).matches);
  assert.equal(
    galleryFilter(all, "Xīn Yǒu", "", false).matches[0]?.slug,
    "xin_you",
  );
});

test("the motion scope respects the active element and search, including zero hits", () => {
  const filtered = galleryFilter(partial, "", "2", true);
  assert.equal(filtered.complete, false);
  assert.equal(selectionForFilter(filtered.matches, "ji_mao"), "wu_chen");
  assert.equal(selectionForFilter(filtered.matches, "wu_chen"), "wu_chen");
  const empty = galleryFilter(partial, "己卯", "2", true);
  assert.equal(empty.matches.length, 0);
  assert.equal(selectionForFilter(empty.matches, "ji_mao"), "ji_mao");
  assert.equal(
    galleryFilter(partial, "己卯", "2", false).matches[0]?.slug,
    "ji_mao",
  );
});
