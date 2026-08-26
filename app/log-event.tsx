import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { palette } from "@/components/care-ui";
import { CareEventType, eventMeta } from "@/lib/care-types";
import { useCare } from "@/lib/care-context";
import { scheduleCareReminder } from "@/lib/reminders";

const eventOptions: CareEventType[] = ["feed", "sleep", "diaper", "temperature", "medicine", "vaccine", "appointment", "note"];
const feedDetails = ["Breastfeed", "Bottle", "Expressed milk"];
const diaperDetails = ["Wet", "Stool", "Mixed"];

export default function LogEventScreen() {
  const { type: requestedType } = useLocalSearchParams<{ type?: string }>();
  const initialType = eventOptions.includes(requestedType as CareEventType) ? (requestedType as CareEventType) : "note";
  const [type, setType] = useState<CareEventType>(initialType);
  const [detail, setDetail] = useState("");
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");
  const [reminderHours, setReminderHours] = useState("0");
  const { addEvent, state } = useCare();
  const meta = eventMeta[type];
  const isReminderRelevant = type === "medicine" || type === "appointment" || type === "vaccine";
  const suggestions = useMemo(() => type === "feed" ? feedDetails : type === "diaper" ? diaperDetails : [], [type]);
  const valueLabel = type === "temperature" ? "Temperature (for example 37.5 °C)" : type === "feed" ? "Amount, if known (optional)" : type === "medicine" ? "Dose exactly as prescribed (optional)" : "Optional detail";
  const save = async () => {
    await addEvent({ type, occurredAt: new Date().toISOString(), detail: detail || undefined, value: value || undefined, note: note || undefined });
    const hours = Number(reminderHours);
    if (isReminderRelevant && Number.isFinite(hours) && hours > 0) {
      const result = await scheduleCareReminder(`${state.profile.name}: ${meta.label}`, "Open Mero Nani Care to review this reminder.", new Date(Date.now() + hours * 60 * 60 * 1000));
      Alert.alert("Saved", result.message);
    }
    router.back();
  };
  return <ScreenContainer edges={["top", "bottom", "left", "right"]} className="px-5"><ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled"><View style={styles.header}><TouchableOpacity onPress={() => router.back()} accessibilityLabel="Close" style={styles.close}><MaterialIcons name="close" size={23} color={palette.ink} /></TouchableOpacity><Text style={styles.headerTitle}>Add care record</Text><View style={styles.close} /></View><Text style={styles.helper}>Records stay on this device first. They do not diagnose illness or replace a health worker.</Text><Text style={styles.label}>What are you recording?</Text><View style={styles.typeGrid}>{eventOptions.map((option) => <TouchableOpacity key={option} style={[styles.typeChip, type === option && { backgroundColor: palette.teal, borderColor: palette.teal }]} onPress={() => { setType(option); setDetail(""); }}><MaterialIcons name={eventMeta[option].icon as never} size={18} color={type === option ? "#FFFFFF" : eventMeta[option].color} /><Text style={[styles.typeText, type === option && styles.typeTextActive]}>{eventMeta[option].label}</Text></TouchableOpacity>)}</View>{suggestions.length ? <><Text style={styles.label}>Type</Text><View style={styles.suggestions}>{suggestions.map((option) => <TouchableOpacity key={option} onPress={() => setDetail(option)} style={[styles.suggestion, detail === option && styles.suggestionActive]}><Text style={[styles.suggestionText, detail === option && styles.suggestionTextActive]}>{option}</Text></TouchableOpacity>)}</View></> : null}<Text style={styles.label}>Details</Text><TextInput value={detail} onChangeText={setDetail} placeholder={type === "sleep" ? "For example: nap started" : type === "medicine" ? "Medicine name" : "Optional description"} placeholderTextColor="#91A09A" style={styles.input} returnKeyType="next" /><TextInput value={value} onChangeText={setValue} placeholder={valueLabel} placeholderTextColor="#91A09A" style={styles.input} keyboardType={type === "temperature" ? "decimal-pad" : "default"} returnKeyType="next" /><TextInput value={note} onChangeText={setNote} placeholder="Notes for your caregiver or health worker (optional)" placeholderTextColor="#91A09A" multiline style={[styles.input, styles.noteInput]} />{isReminderRelevant ? <><Text style={styles.label}>Local reminder</Text><TextInput value={reminderHours} onChangeText={setReminderHours} placeholder="Hours from now; use 0 for no reminder" placeholderTextColor="#91A09A" style={styles.input} keyboardType="numeric" /><Text style={styles.subtle}>{Platform.OS === "web" ? "Web shows recorded reminders in-app. Android can schedule a device notification." : "You can allow device notifications when you save this reminder."}</Text></> : null}<TouchableOpacity onPress={save} activeOpacity={0.8} style={styles.saveButton}><Text style={styles.saveText}>Save {meta.label.toLowerCase()} record</Text></TouchableOpacity></ScrollView></ScreenContainer>;
}

const styles = StyleSheet.create({ container: { paddingTop: 8, paddingBottom: 28 }, header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }, close: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", backgroundColor: "#EEF1EE" }, headerTitle: { color: palette.ink, fontSize: 18, lineHeight: 24, fontWeight: "800" }, helper: { color: palette.muted, fontSize: 13, lineHeight: 19, backgroundColor: palette.mint, borderRadius: 14, padding: 12, marginBottom: 22 }, label: { color: palette.ink, fontSize: 14, lineHeight: 20, fontWeight: "800", marginBottom: 8, marginTop: 14 }, typeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, typeChip: { flexDirection: "row", alignItems: "center", gap: 7, borderColor: palette.border, borderWidth: 1, backgroundColor: palette.surface, borderRadius: 14, paddingHorizontal: 11, paddingVertical: 10 }, typeText: { color: palette.ink, fontSize: 13, fontWeight: "700" }, typeTextActive: { color: "#FFFFFF" }, suggestions: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, suggestion: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 999, borderColor: palette.border, borderWidth: 1, backgroundColor: palette.surface }, suggestionActive: { backgroundColor: palette.mint, borderColor: palette.teal }, suggestionText: { color: palette.ink, fontSize: 13, fontWeight: "700" }, suggestionTextActive: { color: palette.teal }, input: { borderColor: palette.border, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13, color: palette.ink, backgroundColor: palette.surface, fontSize: 15, lineHeight: 20, marginBottom: 10 }, noteInput: { minHeight: 92, textAlignVertical: "top" }, subtle: { color: palette.muted, fontSize: 12, lineHeight: 18, marginTop: -3 }, saveButton: { minHeight: 52, backgroundColor: palette.teal, borderRadius: 16, justifyContent: "center", alignItems: "center", marginTop: 26 }, saveText: { color: "#FFFFFF", fontSize: 16, lineHeight: 22, fontWeight: "800" } });
