export type CareEventType = "feed" | "sleep" | "diaper" | "temperature" | "medicine" | "vaccine" | "appointment" | "growth" | "note";

import type { ClinicFeedbackCategoryId } from "./clinic-feedback-taxonomy";

export type CareEvent = {
  id: string;
  childId: string;
  type: CareEventType;
  occurredAt: string;
  detail?: string;
  value?: string;
  note?: string;
  measurements?: { weightKg?: number; heightCm?: number; headCircumferenceCm?: number; source?: "caregiver" | "clinic" };
  reminderAt?: string;
  recordedBy?: string;
  createdAt: string;
  updatedAt: string;
};

export type ChildProfile = {
  id: string;
  name: string;
  birthDate?: string;
  gestationalWeeks?: string;
  preferredLanguage: "ne" | "en";
  updatedAt: string;
};

export type ClinicAttachment = {
  id: string;
  childId: string;
  kind: "vaccine_card" | "prescription";
  fileName: string;
  mimeType: string;
  localUri?: string;
  storagePath?: string;
  remoteUri?: string;
  createdAt: string;
  recordedBy?: string;
};

export type ClinicFeedback = {
  id: string;
  childId: string;
  clinicName?: string;
  visitedAt: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  categories?: ClinicFeedbackCategoryId[];
  taxonomyVersion?: string;
  createdAt: string;
};

export type ChartDateLabels = { start?: string; end?: string };

export type CareState = { profile: ChildProfile; events: CareEvent[]; attachments: ClinicAttachment[]; feedback: ClinicFeedback[]; chartLabels: Partial<Record<"weight" | "height", ChartDateLabels>>; lastSyncedAt?: string; cloudOwnerId?: string; cloudRole?: "owner" | "viewer" | "editor" };

export const eventMeta: Record<CareEventType, { label: string; nepali: string; icon: string; color: string }> = {
  feed: { label: "Feed", nepali: "खुवाइ", icon: "local-drink", color: "#176B5C" },
  sleep: { label: "Sleep", nepali: "निद्रा", icon: "bedtime", color: "#4C6A99" },
  diaper: { label: "Diaper", nepali: "डायपर", icon: "baby-changing-station", color: "#A86E3B" },
  temperature: { label: "Temperature", nepali: "तापक्रम", icon: "device-thermostat", color: "#B9503C" },
  medicine: { label: "Medicine", nepali: "औषधि", icon: "medication", color: "#7F5A92" },
  vaccine: { label: "Vaccine", nepali: "खोप", icon: "vaccines", color: "#397A68" },
  appointment: { label: "Visit", nepali: "भेटघाट", icon: "event", color: "#B77B18" },
  growth: { label: "Growth", nepali: "वृद्धि", icon: "straighten", color: "#407B9E" },
  note: { label: "Note", nepali: "नोट", icon: "edit-note", color: "#52625C" },
};

export const quickEventTypes: CareEventType[] = ["feed", "sleep", "diaper", "temperature", "medicine", "note"];

export const createId = () => {
  const seed = `${Date.now()}${Math.random().toString(16).slice(2)}`.padEnd(32, "0");
  return `${seed.slice(0, 8)}-${seed.slice(8, 12)}-4${seed.slice(13, 16)}-a${seed.slice(17, 20)}-${seed.slice(20, 32)}`;
};

export const createEmptyState = (): CareState => ({
  profile: { id: createId(), name: "Your little one", preferredLanguage: "ne", updatedAt: new Date().toISOString() },
  events: [],
  attachments: [],
  feedback: [],
  chartLabels: {},
});
