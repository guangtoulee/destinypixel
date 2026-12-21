import { energyElements, type EnergyElement } from "./energy-style";
import { sectionHref } from "./locale-links";
import type { ReportLocale } from "./report-i18n";

export function atelierFocus(element?: string, legacyFocus?: string): EnergyElement | "All" {
  for (const candidate of [element, legacyFocus]) {
    if (typeof candidate !== "string") continue;
    const match = energyElements.find(name => name.toLowerCase() === candidate.trim().toLowerCase());
    if (match) return match;
  }
  return "All";
}

export function crystalChartPath(locale: ReportLocale) {
  return sectionHref("/atelier", locale) + "#crystal-guide";
}

// IDs point at the same bead catalogue as the live filter and the board.
export const crystalTrio = [
  { element: "Metal", ids: ["clear-quartz", "hematite", "pyrite"] },
  { element: "Wood", ids: ["jade", "prehnite", "malachite"] },
  { element: "Water", ids: ["lapis", "aquamarine", "amethyst"] },
  { element: "Fire", ids: ["garnet", "carnelian", "red-agate"] },
  { element: "Earth", ids: ["tiger-eye", "smoky-quartz", "yellow-jasper"] },
] as const satisfies ReadonlyArray<{ element: EnergyElement; ids: readonly [string, string, string] }>;
