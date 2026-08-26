import { CareEvent, CareEventType, eventMeta } from "./care-types";

const dateKey = (value: string) => new Date(value).toISOString().slice(0, 10);

export function sortCareEvents(events: CareEvent[]) {
  return [...events].sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());
}

export function eventsForDate(events: CareEvent[], date = new Date()) {
  const key = date.toISOString().slice(0, 10);
  return sortCareEvents(events.filter((event) => dateKey(event.occurredAt) === key));
}

export function lastEventOfType(events: CareEvent[], type: CareEventType) {
  return sortCareEvents(events.filter((event) => event.type === type))[0];
}

export function countEventsInRange(events: CareEvent[], type: CareEventType, days = 7) {
  const start = new Date();
  start.setDate(start.getDate() - (days - 1));
  start.setHours(0, 0, 0, 0);
  return events.filter((event) => event.type === type && new Date(event.occurredAt) >= start).length;
}

export function buildClinicSummary(childName: string, events: CareEvent[], days = 7, language: "ne" | "en" = "en") {
  const start = new Date();
  start.setDate(start.getDate() - (days - 1));
  start.setHours(0, 0, 0, 0);
  const rangeEvents = sortCareEvents(events.filter((event) => new Date(event.occurredAt) >= start));
  const groups = (["feed", "sleep", "diaper", "temperature", "medicine", "vaccine", "appointment", "growth"] as CareEventType[])
    .map((type) => ({ type, count: rangeEvents.filter((event) => event.type === type).length }))
    .filter((group) => group.count > 0);
  const nepali = language === "ne";
  const labels = nepali ? { title: "मेरो नानी केयर — हेरचाहकर्ता सारांश", child: "बालबालिका", generated: "तयार गरिएको", events: "रेकर्ड भएका घटना", recent: "हालका विवरण", none: "यस अवधिमा कुनै हेरचाह घटना रेकर्ड छैन।", noDetails: "विवरण उपलब्ध छैन।", safety: "यो हेरचाहकर्ता रेकर्ड हो, रोग निदान वा उपचार सिफारिस होइन।" } : { title: "Mero Nani Care — caregiver summary", child: "Child", generated: "Generated", events: "Recorded events", recent: "Recent details", none: "No care events recorded in this period.", noDetails: "No details available.", safety: "This is a caregiver record, not a diagnosis or treatment recommendation." };
  return [
    `${labels.title} — ${days} ${nepali ? "दिन" : "days"}`, `${labels.child}: ${childName}`, `${labels.generated}: ${new Date().toLocaleString(nepali ? "ne-NP" : "en-US")}`, "", `${labels.events}:`,
    ...(groups.length ? groups.map((group) => `• ${nepali ? eventMeta[group.type].nepali : eventMeta[group.type].label}: ${group.count}`) : [`• ${labels.none}`]), "", `${labels.recent}:`,
    ...(rangeEvents.slice(0, 12).map((event) => { const measurements = event.measurements ? [event.measurements.weightKg ? `${event.measurements.weightKg} kg` : "", event.measurements.heightCm ? `${event.measurements.heightCm} cm` : ""].filter(Boolean).join(" · ") : ""; const details = [event.detail, event.value, measurements, event.note].filter(Boolean).join(" · "); return `• ${new Date(event.occurredAt).toLocaleString(nepali ? "ne-NP" : "en-US")} — ${nepali ? eventMeta[event.type].nepali : eventMeta[event.type].label}${details ? `: ${details}` : ""}`; }) || [`• ${labels.noDetails}`]), "", labels.safety,
  ].join("\n");
}
