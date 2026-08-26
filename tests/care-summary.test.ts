import { describe, expect, it } from "vitest";
import { buildClinicSummary, countEventsInRange, sortCareEvents } from "../lib/care-summary";
import type { CareEvent } from "../lib/care-types";

const event = (id: string, type: CareEvent["type"], occurredAt: string): CareEvent => ({ id, type, childId: "child-1", occurredAt, createdAt: occurredAt, updatedAt: occurredAt });

describe("care summary", () => {
  it("sorts newest caregiver record first", () => {
    const events = [event("older", "feed", "2026-08-20T08:00:00.000Z"), event("newer", "sleep", "2026-08-21T08:00:00.000Z")];
    expect(sortCareEvents(events)[0].id).toBe("newer");
  });
  it("creates a non-diagnostic summary with entered event counts", () => {
    const now = new Date().toISOString();
    const summary = buildClinicSummary("Aarav", [event("feed-1", "feed", now), event("diaper-1", "diaper", now)]);
    expect(summary).toContain("Child: Aarav");
    expect(summary).toContain("Feed: 1");
    expect(summary).toContain("caregiver record, not a diagnosis");
  });
  it("counts records in the requested period", () => {
    expect(countEventsInRange([event("medicine-1", "medicine", new Date().toISOString())], "medicine", 7)).toBe(1);
  });
});
