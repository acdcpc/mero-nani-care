import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CLINIC_FEEDBACK_TAXONOMY_VERSION, clinicFeedbackCategoryLabel, clinicFeedbackTaxonomy } from "../lib/clinic-feedback-taxonomy";
import { translationExtensions } from "../lib/i18n-extension";

describe("clinician-reviewable Nepali feedback taxonomy", () => {
  it("ships a concise local-first topic set with Nepali labels and an explicit approval requirement", () => {
    expect(CLINIC_FEEDBACK_TAXONOMY_VERSION).toContain("review-needed");
    expect(clinicFeedbackTaxonomy.length).toBeGreaterThanOrEqual(6);
    expect(clinicFeedbackTaxonomy.every((item) => /[\u0900-\u097F]/.test(item.ne))).toBe(true);
    expect(clinicFeedbackCategoryLabel("vaccination_visit", "ne")).toBe("खोप सेवा अनुभव");
    expect(translationExtensions.ne.feedbackTaxonomyNotice).toContain("समीक्षा");
  });
  it("persists categories and shares their localized labels without claiming clinical approval", () => {
    const source = readFileSync("app/clinic-summary.tsx", "utf8");
    expect(source).toContain("taxonomyVersion: CLINIC_FEEDBACK_TAXONOMY_VERSION");
    expect(source).toContain("clinicFeedbackCategoryLabel");
    expect(source).toContain('t("feedbackTaxonomyNotice")');
  });
});

describe("caregiver local reminders", () => {
  it("uses date-based local notifications, permission consent, and a non-alarm Android channel", () => {
    const source = readFileSync("lib/reminders.ts", "utf8");
    expect(source).toContain("requestPermissionsAsync");
    expect(source).toContain('"care-reminders"');
    expect(source).toContain('type: "date"');
    expect(source).toContain("reminderAt.getTime() <= Date.now()");
  });
  it("schedules future vaccine or visit reminders before the recorded time and medicine reminders after entry", () => {
    const source = readFileSync("app/log-event.tsx", "utf8");
    expect(source).toContain("occurredAt.getTime() - reminderHoursValue");
    expect(source).toContain("Date.now() + reminderHoursValue");
    expect(source).toContain('t("vaccineReminderBody")');
    expect(source).toContain('t("medicineReminderBody")');
  });
});
