import { Platform } from "react-native";

export type ReminderResult = { scheduled: boolean; message: string };

export async function scheduleCareReminder(title: string, body: string, reminderAt: Date): Promise<ReminderResult> {
  if (Platform.OS === "web") return { scheduled: false, message: "Browser reminders remain visible in the app. Enable native reminders in Android for device notifications." };
  try {
    const Notifications = await import("expo-notifications");
    if (Platform.OS === "android") await Notifications.setNotificationChannelAsync("care-reminders", { name: "Care reminders", importance: Notifications.AndroidImportance.DEFAULT });
    const existing = await Notifications.getPermissionsAsync();
    const permission = existing.status === "granted" ? existing : await Notifications.requestPermissionsAsync();
    if (permission.status !== "granted") return { scheduled: false, message: "Notification permission was not granted." };
    await Notifications.scheduleNotificationAsync({ content: { title, body, sound: false }, trigger: { type: "date", date: reminderAt, channelId: "care-reminders" } as never });
    return { scheduled: true, message: "A local device reminder has been scheduled." };
  } catch {
    return { scheduled: false, message: "This device cannot schedule a reminder right now." };
  }
}
