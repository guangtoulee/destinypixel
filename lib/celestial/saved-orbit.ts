import { Temporal } from "@js-temporal/polyfill";
import { parseNatalInput, type NatalChart } from "./astrology";
import { buildOrbitData } from "./orbit-data";

// Saved records have an instant and a birthplace but no raw form. Recover the
// civil minute in its original time zone, never the viewer's current time zone.
// buildOrbitData also checks that the reconstructed input round-trips to UTC.
export function buildSavedOrbit(chart: NatalChart) {
  const local = Temporal.Instant.from(chart.utc).toZonedDateTimeISO(
    chart.timezone,
  );
  const { input } = parseNatalInput({
    cityId: "custom",
    latitude: chart.latitude,
    longitude: chart.longitude,
    timezone: chart.timezone,
    birthDate: local.toPlainDate().toString(),
    birthTime: local.toPlainTime().toString({ smallestUnit: "minute" }),
  });
  return buildOrbitData(chart, input);
}
