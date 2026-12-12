import type { Portrait } from "./catalog";

function normalized(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\p{M}\s_-]/gu, "");
}

export function galleryFilter(
  cards: Portrait[],
  term: string,
  element: string,
  films: boolean,
) {
  const query = normalized(term);
  const admitted = cards.filter(
    (card) =>
      (element === "" || card.stemElement === Number(element)) &&
      (!query || normalized(card.keywords).includes(query)),
  );
  const animated = admitted.filter((card) => card.motion);
  const totalFilms = cards.filter((card) => card.motion).length;
  const complete = totalFilms === cards.length;
  return {
    complete,
    totalFilms,
    matches: films && !complete ? animated : admitted,
  };
}

export function selectionForFilter(matches: Portrait[], current: string) {
  return matches.some((card) => card.slug === current)
    ? current
    : (matches[0]?.slug ?? current);
}

/** Only advance within the user's filter. An empty or single-item queue loops in place. */
export function nextFilm(matches: Portrait[], current: string) {
  const queue = matches.filter((card) => card.motion);
  const index = queue.findIndex((card) => card.slug === current);
  if (index < 0 || queue.length < 2) return null;
  return queue[(index + 1) % queue.length].slug;
}
