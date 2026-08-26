import { Platform } from "react-native";

export type ReminderResult = { scheduled: boolean; message: string; notificationId?: string };

const copyFor = (language: "ne" | "en") => language === "ne"
  ? { web: "ब्राउजरमा उपकरण सूचना उपलब्ध हुँदैन। सम्झना हेरचाह अभिलेखमा देखिन्छ।", denied: "उपकरण सूचना अनुमति दिइएन।", saved: "यस उपकरणमा स्थानीय सम्झना सेट भयो।", unavailable: "यस उपकरणमा अहिले सम्झना सेट गर्न सकिएन।", channel: "हेरचाह सम्झना" }
  : { web: "Browser device notifications are unavailable. The reminder remains in the care record.", denied: "Device notification permission was not granted.", saved: "A local reminder was scheduled on this device.", unavailable: "This device cannot schedule a reminder right now.", channel: "Care reminders" };

export async function scheduleCareReminder(title: string, body: string, reminderAt: Date, language: "ne" | "en" = "en"): Promise<ReminderResult> {
  const copy = copyFor(language);
  if (Platform.OS === "web") return { scheduled: false, message: copy.web };
  if (reminderAt.getTime() <= Date.now()) return { scheduled: false, message: copy.unavailable };
  try {
    const Notifications = await import("expo-notifications");
    Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });
    if (Platform.OS === "android") await Notifications.setNotificationChannelAsync("care-reminders", { name: copy.channel, importance: Notifications.AndroidImportance.DEFAULT, vibrationPattern: [0, 180], lightColor: "#176B5C" });
    const existing = await Notifications.getPermissionsAsync();
    const permission = existing.status === "granted" ? existing : await Notifications.requestPermissionsAsync();
    if (permission.status !== "granted") return { scheduled: false, message: copy.denied };
    const notificationId = await Notifications.scheduleNotificationAsync({ content: { title, body, sound: false, data: { route: "/timeline" } }, trigger: { type: "date", date: reminderAt, channelId: "care-reminders" } as never });
    return { scheduled: true, message: copy.saved, notificationId };
  } catch {
    return { scheduled: false, message: copy.unavailable };
  }
}
