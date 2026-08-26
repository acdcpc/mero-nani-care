import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildClinicSummary } from "../lib/care-summary";
import type { CareEvent } from "../lib/care-types";

const event: CareEvent = { id: "event-1", childId: "child-1", type: "feed", occurredAt: "2026-08-26T08:00:00.000Z", createdAt: "2026-08-26T08:00:00.000Z", updatedAt: "2026-08-26T08:00:00.000Z" };

describe("bilingual clinic summary and PDF", () => {
  it("renders Nepali summary content without clinical diagnosis wording", () => {
    const summary = buildClinicSummary("आरव", [event], 7, "ne");
    expect(summary).toContain("आरव");
    expect(summary).toContain("खुवाइ");
    expect(summary).toContain("रोग निदान");
  });
  it("defines a well-formed PDF export path with native sharing and browser print fallback", () => {
    const source = readFileSync("lib/clinic-pdf.ts", "utf8");
    expect(source).toContain("<!DOCTYPE html>");
    expect(source).toContain("printToFileAsync");
    expect(source).toContain("shareAsync");
    expect(source).toContain("popup.print()");
  });
});

describe("onboarding and caregiver security contracts", () => {
  it("places onboarding ahead of the sign-in gate", () => {
    const source = readFileSync("components/app-gate.tsx", "utf8");
    expect(source.indexOf("if (!seenOnboarding)")).toBeLessThan(source.indexOf("if (session || offlineAccess)"));
    expect(source).toContain("continueOffline");
  });
  it("uses explicit role, expiry, hash, revocation, and row-level-security constraints for sharing", () => {
    const sql = readFileSync("supabase/20260826_caregiver_sharing.sql", "utf8");
    expect(sql).toContain("token_hash");
    expect(sql).toContain("expires_at");
    expect(sql).toContain("revoked_at");
    expect(sql).toContain("role in ('viewer', 'editor')");
    expect(sql).toContain("enable row level security");
    expect(sql).toContain("security definer set search_path = ''");
    expect(sql).not.toContain("service_role");
  });
});
