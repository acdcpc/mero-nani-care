import { Platform } from "react-native";
import { AppLanguage } from "./i18n";
import { buildClinicSummary } from "./care-summary";
import { CareEvent } from "./care-types";
import { careCountsByDay, growthTrend, recentCareDetails, svgTrendPath } from "./care-insights";

const escapeHtml = (text: string) => text.replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#039;", '"': "&quot;" }[character] ?? character));

export function createClinicSummaryHtml(childName: string, events: CareEvent[], language: AppLanguage) {
  const summary = escapeHtml(buildClinicSummary(childName, events, 7, language)).replace(/\n/g, "<br />");
  const title = language === "ne" ? "मेरो नानी केयर — क्लिनिक सारांश" : "Mero Nani Care — Clinic Summary";
  const ne = language === "ne"; const trend = (metric: "weight" | "height", label: string, color: string) => { const points = growthTrend(events, metric); if (points.length < 2) return `<section><h2>${label}</h2><p>${ne ? "ट्रेन्ड देखाउन पर्याप्त मापन छैन।" : "Not enough recorded measurements to show a trend."}</p></section>`; const chart = svgTrendPath(points); return `<section><h2>${label}</h2><svg viewBox="0 0 520 150" width="100%" height="150" role="img"><path d="M20 130 H500" stroke="#D9E2DD"/><path d="${chart.path}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>${chart.dots.map((dot) => `<circle cx="${dot.x}" cy="${dot.y}" r="4" fill="#fff" stroke="${color}" stroke-width="2"/>`).join("")}</svg><p class="caption">${ne ? "रेकर्ड गरिएको मापनको ट्रेन्ड मात्र" : "Recorded measurement trend only"}</p></section>`; };
  const logRows = (type: "feed" | "sleep", label: string) => { const daily = careCountsByDay(events, type); const details = recentCareDetails(events, type); return `<section><h2>${label}</h2><div class="bars">${daily.map((day) => `<div><span style="height:${Math.max(4, day.count * 15)}px"></span><small>${day.shortLabel}</small><b>${day.count}</b></div>`).join("")}</div>${details.length ? `<table><thead><tr><th>${ne ? "समय" : "Time"}</th><th>${ne ? "विवरण" : "Details"}</th></tr></thead><tbody>${details.map((event) => `<tr><td>${escapeHtml(new Date(event.occurredAt).toLocaleString(ne ? "ne-NP" : "en-US"))}</td><td>${escapeHtml([event.detail, event.value, event.note].filter(Boolean).join(" · ") || "—")}</td></tr>`).join("")}</tbody></table>` : `<p>${ne ? "रेकर्ड गरिएको विवरण छैन।" : "No recorded details."}</p>`}</section>`; };
  return `<!DOCTYPE html><html lang="${language}"><head><meta charset="utf-8" /><style>@page { margin: 28px; } body { font-family: 'Noto Sans Devanagari', 'Noto Sans', Arial, sans-serif; color: #1F2A28; font-size: 12px; line-height: 1.55; } h1 { font-size: 22px; color: #176B5C; margin: 0 0 6px; } h2 { font-size: 15px; color:#176B5C; margin:22px 0 8px; } .rule { border-top: 2px solid #176B5C; margin: 12px 0 18px; } .notice { background: #DFF3EC; padding: 10px 12px; border-radius: 8px; margin-top: 18px; color: #245347; } section { break-inside: avoid; } .caption { color:#68746F; font-size:10px; margin-top:0; } table { width:100%; border-collapse:collapse; margin-top:8px; } th,td { text-align:left; padding:6px; border-bottom:1px solid #E4E8E4; vertical-align:top; } th { color:#176B5C; } .bars { display:flex; align-items:flex-end; gap:12px; height:86px; border-bottom:1px solid #D9E2DD; padding:0 6px; } .bars div { width:28px; display:flex; align-items:center; flex-direction:column; justify-content:flex-end; gap:3px; } .bars span { display:block; width:18px; background:#407B9E; border-radius:5px 5px 0 0; } .bars small { color:#68746F; } .bars b { font-size:10px; }</style></head><body><h1>${title}</h1><div class="rule"></div><main>${summary}</main>${trend("weight", ne ? "रेकर्ड गरिएको तौल" : "Recorded weight", "#176B5C")}${trend("height", ne ? "रेकर्ड गरिएको उचाइ" : "Recorded height", "#407B9E")}${logRows("feed", ne ? "पछिल्ला खुवाइ रेकर्ड" : "Recent feeding logs")}${logRows("sleep", ne ? "पछिल्ला निद्रा रेकर्ड" : "Recent sleep logs")}<p class="notice">${language === "ne" ? "यो अभिलेख हेरचाहकर्ताले प्रविष्ट गरेको जानकारीमा आधारित छ। चार्टहरू रेकर्ड गरिएको ट्रेन्ड हुन्, चिकित्सकीय मूल्याङ्कन होइनन्।" : "This document is based on information entered by caregivers. Charts show recorded trends and are not a clinical assessment."}</p></body></html>`;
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
