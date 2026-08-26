import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { CareProvider } from "@/lib/care-context";
import { ThemeProvider } from "@/lib/theme-provider";

export default function RootLayout() {
  return <ThemeProvider><CareProvider><Stack screenOptions={{ headerShown: false }}><Stack.Screen name="(tabs)" /><Stack.Screen name="log-event" options={{ presentation: "modal" }} /><Stack.Screen name="clinic-summary" options={{ presentation: "card" }} /></Stack><StatusBar style="dark" /></CareProvider></ThemeProvider>;
}
