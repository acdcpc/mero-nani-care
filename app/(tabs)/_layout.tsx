import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Tabs } from "expo-router";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HapticTab } from "@/components/haptic-tab";
import { palette } from "@/components/care-ui";
import { useI18n } from "@/lib/i18n";

export default function TabLayout() {
  const insets = useSafeAreaInsets(); const { t } = useI18n(); const bottomPadding = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 8);
  return <Tabs screenOptions={{ tabBarActiveTintColor: palette.teal, tabBarInactiveTintColor: palette.muted, headerShown: false, tabBarButton: HapticTab, tabBarStyle: { paddingTop: 8, paddingBottom: bottomPadding, height: 56 + bottomPadding, backgroundColor: palette.surface, borderTopColor: palette.border, borderTopWidth: 0.5 } }}><Tabs.Screen name="index" options={{ title: t("today"), tabBarIcon: ({ color }) => <MaterialIcons size={25} name="home-filled" color={color} /> }} /><Tabs.Screen name="timeline" options={{ title: t("timeline"), tabBarIcon: ({ color }) => <MaterialIcons size={24} name="history" color={color} /> }} /><Tabs.Screen name="care" options={{ title: t("care"), tabBarIcon: ({ color }) => <MaterialIcons size={24} name="health-and-safety" color={color} /> }} /><Tabs.Screen name="settings" options={{ title: t("settings"), tabBarIcon: ({ color }) => <MaterialIcons size={24} name="tune" color={color} /> }} /></Tabs>;
}
