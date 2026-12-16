import { celestialCopy } from "../celestial/copy";
import type { ReportLocale } from "../report-i18n";
import { baziCopy } from "./bazi-copy";
import { compatibilityCopy, signName } from "./copy";
import { compatibilityTimeCopy } from "./time-copy";

// Send one locale to the interactive comparison and its export canvas.
// No birth data or generated readings are part of this public object.
export function compatibilityPanelCopy(locale: ReportLocale) {
  const cn = celestialCopy("zh").signs;
  return {
    ...compatibilityCopy(locale),
    timing: compatibilityTimeCopy(locale),
    elementsCopy: baziCopy(locale),
    signLabels: Object.fromEntries(celestialCopy("en").signs.map((sign, i) => [sign, signName(sign, cn[i], locale)])),
  };
}

export type CompatibilityPanelCopy = ReturnType<typeof compatibilityPanelCopy>;
