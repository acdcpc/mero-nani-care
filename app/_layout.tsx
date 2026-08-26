import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { CareProvider } from "@/lib/care-context";
import { AppGate } from "@/components/app-gate";
import { I18nProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme-provider";

export default function RootLayout() {
  return <ThemeProvider><CareProvider><I18nProvider><AppGate><Stack screenOptions={{ headerShown: false }}><Stack.Screen name="(tabs)" /><Stack.Screen name="log-event" options={{ presentation: "modal" }} /><Stack.Screen name="clinic-summary" options={{ presentation: "card" }} /><Stack.Screen name="auth/callback" /></Stack></AppGate><StatusBar style="dark" /></I18nProvider></CareProvider></ThemeProvider>;
}
