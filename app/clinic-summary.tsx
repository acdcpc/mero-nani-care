import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useMemo } from "react";
import { Share, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { palette } from "@/components/care-ui";
import { buildClinicSummary } from "@/lib/care-summary";
import { useCare } from "@/lib/care-context";

export default function ClinicSummaryScreen() {
  const { state } = useCare();
  const summary = useMemo(() => buildClinicSummary(state.profile.name, state.events), [state.events, state.profile.name]);
  return <ScreenContainer edges={["top", "bottom", "left", "right"]} className="px-5"><ScrollView contentContainerStyle={styles.container}><View style={styles.header}><TouchableOpacity onPress={() => router.back()} style={styles.close}><MaterialIcons name="arrow-back" size={22} color={palette.ink} /></TouchableOpacity><Text style={styles.title}>Clinic summary</Text><View style={styles.close} /></View><View style={styles.safety}><MaterialIcons name="info-outline" size={20} color={palette.teal} /><Text style={styles.safetyText}>This record summarizes information entered by caregivers. It does not diagnose illness or replace a health worker.</Text></View><View style={styles.paper}><Text style={styles.paperTitle}>7-day care record</Text><Text style={styles.paperSubtitle}>{state.profile.name}</Text><Text selectable style={styles.summary}>{summary}</Text></View><TouchableOpacity onPress={() => Share.share({ title: "Mero Nani Care summary", message: summary })} style={styles.share}><MaterialIcons name="ios-share" size={20} color="#FFFFFF" /><Text style={styles.shareText}>Share summary</Text></TouchableOpacity></ScrollView></ScreenContainer>;
}

const styles = StyleSheet.create({ container: { paddingTop: 8, paddingBottom: 28 }, header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }, close: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", backgroundColor: "#EEF1EE" }, title: { color: palette.ink, fontSize: 18, lineHeight: 24, fontWeight: "800" }, safety: { flexDirection: "row", gap: 9, alignItems: "flex-start", backgroundColor: palette.mint, borderRadius: 14, padding: 12, marginBottom: 16 }, safetyText: { flex: 1, color: palette.ink, fontSize: 13, lineHeight: 19 }, paper: { backgroundColor: palette.surface, borderColor: palette.border, borderWidth: 1, borderRadius: 18, padding: 18 }, paperTitle: { color: palette.ink, fontSize: 20, lineHeight: 26, fontWeight: "800" }, paperSubtitle: { color: palette.muted, fontSize: 14, lineHeight: 20, marginTop: 2, marginBottom: 16 }, summary: { color: palette.ink, fontSize: 14, lineHeight: 21 }, share: { minHeight: 52, marginTop: 18, borderRadius: 16, backgroundColor: palette.teal, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 9 }, shareText: { color: "#FFFFFF", fontWeight: "800", fontSize: 16, lineHeight: 22 } });
