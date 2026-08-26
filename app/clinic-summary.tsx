import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, Share, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { palette } from "@/components/care-ui";
import { buildClinicSummary } from "@/lib/care-summary";
import { useCare } from "@/lib/care-context";
import { exportClinicSummaryPdf } from "@/lib/clinic-pdf";
import { useI18n } from "@/lib/i18n";

export default function ClinicSummaryScreen() {
  const { state } = useCare();
  const { t, language } = useI18n();
  const [exporting, setExporting] = useState(false);
  const summary = useMemo(() => buildClinicSummary(state.profile.name, state.events, 7, language), [language, state.events, state.profile.name]);
  const exportPdf = async () => {
    try { setExporting(true); const result = await exportClinicSummaryPdf(state.profile.name, state.events, language); if (result.mode === "web") Alert.alert(t("exportPdf"), t("pdfWeb")); }
    catch (error) { Alert.alert(t("exportPdf"), error instanceof Error ? error.message : t("pdfFailure")); }
    finally { setExporting(false); }
  };
  return <ScreenContainer edges={["top", "bottom", "left", "right"]} className="px-5"><ScrollView contentContainerStyle={styles.container}><View style={styles.header}><TouchableOpacity onPress={() => router.back()} accessibilityLabel={t("close")} style={styles.close}><MaterialIcons name="arrow-back" size={22} color={palette.ink} /></TouchableOpacity><Text style={styles.title}>{t("clinicSummary")}</Text><View style={styles.close} /></View><View style={styles.safety}><MaterialIcons name="info-outline" size={20} color={palette.teal} /><Text style={styles.safetyText}>{t("summarySafety")}</Text></View><View style={styles.paper}><Text style={styles.paperTitle}>{t("sevenDayRecord")}</Text><Text style={styles.paperSubtitle}>{state.profile.name}</Text><Text selectable style={styles.summary}>{summary}</Text></View><TouchableOpacity onPress={exportPdf} disabled={exporting} style={[styles.share, exporting && styles.disabled]}><MaterialIcons name="picture-as-pdf" size={20} color="#FFFFFF" /><Text style={styles.shareText}>{exporting ? t("pdfPreparing") : t("exportPdf")}</Text></TouchableOpacity><TouchableOpacity onPress={() => Share.share({ title: t("clinicSummary"), message: summary })} style={styles.outline}><MaterialIcons name="ios-share" size={20} color={palette.teal} /><Text style={styles.outlineText}>{t("shareText")}</Text></TouchableOpacity></ScrollView></ScreenContainer>;
}

const styles = StyleSheet.create({ container: { paddingTop: 8, paddingBottom: 28 }, header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }, close: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", backgroundColor: "#EEF1EE" }, title: { color: palette.ink, fontSize: 18, lineHeight: 24, fontWeight: "800" }, safety: { flexDirection: "row", gap: 9, alignItems: "flex-start", backgroundColor: palette.mint, borderRadius: 14, padding: 12, marginBottom: 16 }, safetyText: { flex: 1, color: palette.ink, fontSize: 13, lineHeight: 19 }, paper: { backgroundColor: palette.surface, borderColor: palette.border, borderWidth: 1, borderRadius: 18, padding: 18 }, paperTitle: { color: palette.ink, fontSize: 20, lineHeight: 26, fontWeight: "800" }, paperSubtitle: { color: palette.muted, fontSize: 14, lineHeight: 20, marginTop: 2, marginBottom: 16 }, summary: { color: palette.ink, fontSize: 14, lineHeight: 21 }, share: { minHeight: 52, marginTop: 18, borderRadius: 16, backgroundColor: palette.teal, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 9 }, shareText: { color: "#FFFFFF", fontWeight: "800", fontSize: 16, lineHeight: 22 }, outline: { minHeight: 52, marginTop: 10, borderRadius: 16, borderColor: palette.teal, borderWidth: 1, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 9 }, outlineText: { color: palette.teal, fontWeight: "800", fontSize: 16, lineHeight: 22 }, disabled: { opacity: 0.65 } });
