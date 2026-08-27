import { CareEvent } from "./care-types";

export type GrowthMetric = "weight" | "height";
export type TrendPoint = { id: string; measuredAt: string; value: number; label: string };
export type CareDayCount = { date: string; count: number; shortLabel: string };

// Local-calendar date key (YYYY-MM-DD). Nepal sits at UTC+5:45, so an event's
// UTC date often differs from the caregiver's local date; day buckets must use
// the local calendar consistently or evening/early-morning logs land on the wrong day.
export const localDateKey = (value: string | Date) => { const d = new Date(value); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const eventTime = (event: CareEvent) => new Date(event.occurredAt).getTime();

export function growthTrend(events: CareEvent[], metric: GrowthMetric): TrendPoint[] {
  return events.filter((event) => event.type === "growth" && event.measurements).map((event) => ({ id: event.id, measuredAt: event.occurredAt, value: metric === "weight" ? event.measurements?.weightKg ?? 0 : event.measurements?.heightCm ?? 0, label: metric === "weight" ? "kg" : "cm" })).filter((point) => point.value > 0).sort((a, b) => new Date(a.measuredAt).getTime() - new Date(b.measuredAt).getTime());
}

export function careCountsByDay(events: CareEvent[], type: "feed" | "sleep", days = 7): CareDayCount[] {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Array.from({ length: days }, (_, offset) => { const date = new Date(today); date.setDate(today.getDate() - (days - 1 - offset)); const key = localDateKey(date); return { date: key, count: events.filter((event) => event.type === type && localDateKey(event.occurredAt) === key).length, shortLabel: date.toLocaleDateString("en", { weekday: "narrow" }) }; });
}

export function recentCareDetails(events: CareEvent[], type: "feed" | "sleep", limit = 8) {
  return events.filter((event) => event.type === type).sort((a, b) => eventTime(b) - eventTime(a)).slice(0, limit);
}

export function nextRecordedCare(events: CareEvent[]) {
  const now = Date.now();
  return events.filter((event) => (event.type === "vaccine" || event.type === "appointment") && eventTime(event) >= now).sort((a, b) => eventTime(a) - eventTime(b))[0];
}

export function measurementText(event: CareEvent, language: "ne" | "en" = "en") {
  const parts = []; if (event.measurements?.weightKg) parts.push(`${event.measurements.weightKg} ${language === "ne" ? "केजी" : "kg"}`); if (event.measurements?.heightCm) parts.push(`${event.measurements.heightCm} ${language === "ne" ? "सेमी" : "cm"}`); if (event.measurements?.headCircumferenceCm) parts.push(`${event.measurements.headCircumferenceCm} ${language === "ne" ? "सेमी टाउको" : "cm head"}`); return parts.join(" · ");
}

export function svgTrendPath(points: { value: number }[], width = 520, height = 150, padding = 20) {
  if (points.length < 2) return { path: "", dots: [] as Array<{ x: number; y: number }>, min: 0, max: 0 };
  const values = points.map((point) => point.value); const min = Math.min(...values); const max = Math.max(...values); const spread = max - min || Math.max(max * 0.1, 1); const xRange = width - padding * 2; const yRange = height - padding * 2;
  const dots = values.map((value, index) => ({ x: padding + (index / (values.length - 1)) * xRange, y: height - padding - ((value - min) / spread) * yRange }));
  return { path: dots.map((dot, index) => `${index ? "L" : "M"}${dot.x.toFixed(1)} ${dot.y.toFixed(1)}`).join(" "), dots, min, max };
}
