import { calculateBaziEngine } from "@/lib/engines/bazi";
import type { BirthInput } from "@/lib/engines/time";
import { calculateNatalChart, parseNatalInput, type NatalChart } from "./astrology";

/** For the visual layer only. Derived chart positions are still personal data. */
export type OrbitData = {
  pillars: string[]; // Year, month, day, hour
  balance: number[]; // Wood, fire, earth, metal, water. Eight visible stems and branches.
  planets: { body: string; longitude: number; house: number }[];
  ascendant: number;
};

export function buildOrbitData(chart: NatalChart, input: BirthInput): OrbitData {
  const { pillars, elementBalance, trueSolarTime } = calculateBaziEngine(input);
  // Reject a stale chart if the form was edited while a calculation was pending.
  if (
    Date.parse(chart.utc) !== Date.parse(trueSolarTime.utcIso ?? "") ||
    chart.latitude !== input.city.latitude ||
    chart.longitude !== input.city.longitude
  ) {
    throw new Error("ORBIT_CHART_MISMATCH");
  }

  const { Wood, Fire, Earth, Metal, Water } = elementBalance;
  return {
    pillars: [pillars.year, pillars.month, pillars.day, pillars.hour],
    balance: [Wood, Fire, Earth, Metal, Water],
    planets: chart.placements.map(({ body, longitude, house }) => ({
      body,
      longitude,
      house,
    })),
    ascendant: chart.ascendant,
  };
}

export function demoOrbitData(): OrbitData {
  // Match the initial chart shown in app/astrology/page.tsx.
  const { input } = parseNatalInput({
    birthDate: "1990-05-15",
    birthTime: "12:00",
    cityId: "london-uk",
  });
  return buildOrbitData(calculateNatalChart(input), input);
}
