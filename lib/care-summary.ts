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

export function buildClinicSummary(childName: string, events: CareEvent[], days = 7) {
  const start = new Date();
  start.setDate(start.getDate() - (days - 1));
  start.setHours(0, 0, 0, 0);
  const rangeEvents = sortCareEvents(events.filter((event) => new Date(event.occurredAt) >= start));
  const groups = (["feed", "sleep", "diaper", "temperature", "medicine", "vaccine", "appointment"] as CareEventType[])
    .map((type) => ({ type, count: rangeEvents.filter((event) => event.type === type).length }))
    .filter((group) => group.count > 0);
  return [
    `Mero Nani Care — ${days}-day caregiver summary`, `Child: ${childName}`, `Generated: ${new Date().toLocaleString()}`, "", "Recorded events:",
    ...(groups.length ? groups.map((group) => `• ${eventMeta[group.type].label}: ${group.count}`) : ["• No care events recorded in this period."]), "", "Recent details:",
    ...(rangeEvents.slice(0, 12).map((event) => { const details = [event.detail, event.value, event.note].filter(Boolean).join(" · "); return `• ${new Date(event.occurredAt).toLocaleString()} — ${eventMeta[event.type].label}${details ? `: ${details}` : ""}`; }) || ["• No details available."]), "", "This is a caregiver record, not a diagnosis or treatment recommendation.",
  ].join("\n");
}
