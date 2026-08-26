import { Platform } from "react-native";
import { AppLanguage } from "./i18n";
import { buildClinicSummary } from "./care-summary";
import { CareEvent } from "./care-types";

const escapeHtml = (text: string) => text.replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#039;", '"': "&quot;" }[character] ?? character));

export function createClinicSummaryHtml(childName: string, events: CareEvent[], language: AppLanguage) {
  const summary = escapeHtml(buildClinicSummary(childName, events, 7, language)).replace(/\n/g, "<br />");
  const title = language === "ne" ? "मेरो नानी केयर — क्लिनिक सारांश" : "Mero Nani Care — Clinic Summary";
  return `<!DOCTYPE html><html lang="${language}"><head><meta charset="utf-8" /><style>@page { margin: 28px; } body { font-family: 'Noto Sans Devanagari', 'Noto Sans', Arial, sans-serif; color: #1F2A28; font-size: 12px; line-height: 1.55; } h1 { font-size: 22px; color: #176B5C; margin: 0 0 6px; } .rule { border-top: 2px solid #176B5C; margin: 12px 0 18px; } .notice { background: #DFF3EC; padding: 10px 12px; border-radius: 8px; margin-top: 18px; color: #245347; }</style></head><body><h1>${title}</h1><div class="rule"></div><main>${summary}</main><p class="notice">${language === "ne" ? "यो अभिलेख हेरचाहकर्ताले प्रविष्ट गरेको जानकारीमा आधारित छ।" : "This document is based on information entered by caregivers."}</p></body></html>`;
}

export async function exportClinicSummaryPdf(childName: string, events: CareEvent[], language: AppLanguage) {
  const html = createClinicSummaryHtml(childName, events, language);
  if (Platform.OS === "web") {
    if (typeof window === "undefined") throw new Error("PDF export is available after the page loads.");
    const popup = window.open("", "_blank", "noopener,noreferrer");
    if (!popup) throw new Error("Allow pop-ups to export this PDF.");
    popup.document.write(html);
    popup.document.close();
    popup.focus();
    popup.print();
    return { mode: "web" as const };
  }
  const Print = await import("expo-print");
  const Sharing = await import("expo-sharing");
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: "application/pdf", dialogTitle: "Share clinic summary" });
  return { mode: "native" as const, uri };
}
