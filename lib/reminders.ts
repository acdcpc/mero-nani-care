import { Platform } from "react-native";

export type ReminderResult = { scheduled: boolean; message: string };

export async function scheduleCareReminder(title: string, body: string, reminderAt: Date, language: "ne" | "en" = "en"): Promise<ReminderResult> {
  const copy = language === "ne" ? { web: "ब्राउजर सम्झना एपभित्र देखिन्छ। उपकरण सूचनाका लागि एन्ड्रोइड एप प्रयोग गर्नुहोस्।", denied: "सूचना अनुमति दिइएन।", saved: "स्थानीय उपकरण सम्झना सेट गरियो।", unavailable: "यस उपकरणमा अहिले सम्झना सेट गर्न सकिएन।" } : { web: "Browser reminders remain visible in the app. Enable native reminders in Android for device notifications.", denied: "Notification permission was not granted.", saved: "A local device reminder has been scheduled.", unavailable: "This device cannot schedule a reminder right now." };
  if (Platform.OS === "web") return { scheduled: false, message: copy.web };
  try {
    const Notifications = await import("expo-notifications");
    if (Platform.OS === "android") await Notifications.setNotificationChannelAsync("care-reminders", { name: "Care reminders", importance: Notifications.AndroidImportance.DEFAULT });
    const existing = await Notifications.getPermissionsAsync();
    const permission = existing.status === "granted" ? existing : await Notifications.requestPermissionsAsync();
    if (permission.status !== "granted") return { scheduled: false, message: copy.denied };
    await Notifications.scheduleNotificationAsync({ content: { title, body, sound: false }, trigger: { type: "date", date: reminderAt, channelId: "care-reminders" } as never });
    return { scheduled: true, message: copy.saved };
  } catch {
    return { scheduled: false, message: copy.unavailable };
  }
}
