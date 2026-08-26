import type { AppLanguage } from "./i18n";

export const CLINIC_FEEDBACK_TAXONOMY_VERSION = "ne-clinic-feedback-v1-review-needed" as const;

export const clinicFeedbackTaxonomy = [
  { id: "information_clarity", ne: "जानकारीको स्पष्टता", en: "Clarity of information" },
  { id: "staff_respect", ne: "कर्मचारीको सम्मानजनक व्यवहार", en: "Respectful staff behaviour" },
  { id: "waiting_time", ne: "पर्खाइको समय", en: "Waiting time" },
  { id: "cleanliness", ne: "सफाइ र सुविधा", en: "Cleanliness and facilities" },
  { id: "vaccination_visit", ne: "खोप सेवा अनुभव", en: "Vaccination service experience" },
  { id: "medicine_guidance", ne: "औषधि प्रयोगबारे जानकारी", en: "Medicine-use information" },
  { id: "cost_access", ne: "खर्च वा पहुँच", en: "Cost or access" },
  { id: "other", ne: "अन्य अनुभव", en: "Other experience" },
] as const;

export type ClinicFeedbackCategoryId = (typeof clinicFeedbackTaxonomy)[number]["id"];

export function clinicFeedbackCategoryLabel(id: ClinicFeedbackCategoryId, language: AppLanguage) {
  const item = clinicFeedbackTaxonomy.find((category) => category.id === id);
  return item ? item[language] : id;
}
