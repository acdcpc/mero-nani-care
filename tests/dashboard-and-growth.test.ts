import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { careCountsByDay, growthTrend, nextRecordedCare, svgTrendPath } from "../lib/care-insights";
import type { CareEvent } from "../lib/care-types";

const now = new Date(); const today = now.toISOString(); const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
const events: CareEvent[] = [
  { id: "g1", childId: "child", type: "growth", occurredAt: "2026-08-01T09:00:00.000Z", measurements: { weightKg: 4.2, heightCm: 54, source: "clinic" }, createdAt: today, updatedAt: today },
  { id: "g2", childId: "child", type: "growth", occurredAt: "2026-08-20T09:00:00.000Z", measurements: { weightKg: 4.8, heightCm: 57, source: "caregiver" }, createdAt: today, updatedAt: today },
  { id: "f1", childId: "child", type: "feed", occurredAt: today, detail: "Bottle", createdAt: today, updatedAt: today },
  { id: "s1", childId: "child", type: "sleep", occurredAt: today, detail: "Nap", createdAt: today, updatedAt: today },
  { id: "v1", childId: "child", type: "vaccine", occurredAt: tomorrow, detail: "Clinic vaccine", createdAt: today, updatedAt: today },
];

describe("recorded growth and care dashboard calculations", () => {
  it("uses only explicitly entered growth measurements in chart data", () => {
    expect(growthTrend(events, "weight").map((point) => point.value)).toEqual([4.2, 4.8]);
    expect(growthTrend(events, "height").map((point) => point.value)).toEqual([54, 57]);
  });
  it("calculates a renderable recorded-only trend path", () => {
    const output = svgTrendPath(growthTrend(events, "weight"));
    expect(output.path).toMatch(/^M/); expect(output.dots).toHaveLength(2);
  });
  it("counts recent feed and sleep entries and surfaces only a manually recorded future care event", () => {
    expect(careCountsByDay(events, "feed", 7).reduce((sum, item) => sum + item.count, 0)).toBe(1);
    expect(careCountsByDay(events, "sleep", 7).reduce((sum, item) => sum + item.count, 0)).toBe(1);
    expect(nextRecordedCare(events)?.id).toBe("v1");
  });
});

describe("caregiver sharing and PDF export contracts", () => {
  it("keeps structured measurements in the synchronised event payload", () => {
    const source = readFileSync("lib/supabase-sync.ts", "utf8");
    expect(source).toContain("measurements: event.measurements");
    expect(source).toContain("measurements: row.payload?.measurements");
  });
  it("embeds recorded growth and recent feed/sleep sections in the PDF helper", () => {
    const source = readFileSync("lib/clinic-pdf.ts", "utf8");
    expect(source).toContain("growthTrend(events, metric)");
    expect(source).toContain("Recent feeding logs");
    expect(source).toContain("Recent sleep logs");
  });
  it("ships a standalone RLS script with structured growth and recorder-only event policies", () => {
    const sql = readFileSync("supabase/complete_caregiver_sharing_schema.sql", "utf8");
    expect(sql).toContain("'growth'");
    expect(sql).toContain("recorded_by = auth.uid()");
    expect(sql).toContain("token_hash");
    expect(sql).toContain("security definer set search_path = ''");
    expect(sql).not.toContain("service_role");
  });
});
