import { useEffect } from "react";
import { router } from "expo-router";
import { ActivityIndicator, Text, View } from "react-native";
import { hydrateSupabaseSessionFromUrl } from "@/lib/supabase";
import { palette } from "@/components/care-ui";
import { useI18n } from "@/lib/i18n";

export default function AuthCallbackScreen() {
  const { t } = useI18n();
  useEffect(() => { hydrateSupabaseSessionFromUrl().finally(() => router.replace("/")); }, []);
  return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#FAF8F4", gap: 12 }}><ActivityIndicator color={palette.teal} /><Text style={{ color: palette.ink, fontWeight: "700" }}>{t("syncing")}</Text></View>;
}
