import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createEmptyState } from "../lib/care-types";

describe("localized caregiver experience", () => {
  it("starts with Nepali and persists attachment, feedback, and chart-label collections", () => {
    const state = createEmptyState();
    expect(state.profile.preferredLanguage).toBe("ne");
    expect(state.attachments).toEqual([]); expect(state.feedback).toEqual([]); expect(state.chartLabels).toEqual({});
  });
  it("ships explicit Nepali strings for language, documents, chart labels, and feedback", () => {
    const source = readFileSync("lib/i18n.tsx", "utf8");
    expect(source).toContain('languagePreference: "भाषा"');
    expect(source).toContain('clinicDocuments: "क्लिनिक कागजात"');
    expect(source).toContain('chartDateLabels: "चार्ट मिति लेबल"');
    expect(source).toContain('clinicFeedback: "क्लिनिक प्रतिक्रिया"');
  });
  it("uses an explicit two-language Settings control instead of only an English switch", () => {
    const source = readFileSync("app/(tabs)/settings.tsx", "utf8");
    expect(source).toContain('setLanguage("ne")'); expect(source).toContain('setLanguage("en")');
    expect(source).toContain('t("nepaliLanguage")'); expect(source).toContain('t("englishLanguage")');
  });
});

describe("private clinic documents and feedback", () => {
  it("uses picker permissions, sandbox persistence, and local-first feedback records", () => {
    const source = readFileSync("lib/clinic-documents.ts", "utf8"); const context = readFileSync("lib/care-context.tsx", "utf8");
    expect(source).toContain("launchImageLibraryAsync"); expect(source).toContain("requestCameraPermissionsAsync"); expect(source).toContain("clinic-documents/");
    expect(context).toContain("addAttachment"); expect(context).toContain("addFeedback"); expect(context).toContain("chartLabels");
  });
  it("keeps document attachments out of automatic PDF output and provides explicit user controls", () => {
    const source = readFileSync("app/clinic-summary.tsx", "utf8");
    expect(source).toContain('t("attachmentNotIncludedPdf")'); expect(source).toContain("chooseClinicDocument"); expect(source).toContain("takeClinicDocumentPhoto"); expect(source).toContain('t("shareFeedback")');
  });
  it("creates private bucket RLS with recorder-bound upload and delete rules", () => {
    const sql = readFileSync("supabase/20260826_clinic_documents.sql", "utf8");
    expect(sql).toContain("public, file_size_limit"); expect(sql).toContain("'clinic-documents'"); expect(sql).toContain("public = false");
    expect(sql).toContain("split_part(name, '/', 2) = auth.uid()::text"); expect(sql).toContain("public.can_access_mero_nani_child");
  });
});

describe("reusable skill extension", () => {
  // The reusable skill lives outside this repository (developer environment).
  // Point CHILD_HEALTH_SKILL_PATH at it, or vendor it into docs/skills/, to run these checks.
  const skillPath = process.env.CHILD_HEALTH_SKILL_PATH ?? "docs/skills/child-health-mobile-delivery/SKILL.md";
  it.runIf(existsSync(skillPath))("guides complete localization and clinic-document privacy for future child-health apps", () => {
    const skill = readFileSync(skillPath, "utf8");
    expect(skill).toContain("Do not leave English fallback copy visible in Nepali screens");
    expect(skill).toContain("Treat vaccine cards and prescriptions as highly sensitive child-health documents.");
    expect(skill).toContain("private Supabase bucket");
  });
});
