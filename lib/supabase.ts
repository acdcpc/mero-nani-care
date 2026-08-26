import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import * as Linking from "expo-linking";
import { Platform } from "react-native";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let client: SupabaseClient | null = null;

export function getSupabase() {
  if (!isSupabaseConfigured) return null;
  if (Platform.OS === "web" && typeof window === "undefined") return null;
  if (!client) {
    client = createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: { storage: AsyncStorage as never, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
    });
  }
  return client;
}

export async function requestSupabaseMagicLink(email: string) {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Supabase is not configured yet.");
  const redirectTo = Platform.OS === "web" && typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : Linking.createURL("auth/callback");
  return supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } });
}

export async function hydrateSupabaseWebSession() {
  if (Platform.OS !== "web" || typeof window === "undefined") return;
  const supabase = getSupabase();
  if (!supabase) return;
  const code = new URL(window.location.href).searchParams.get("code");
  if (code) await supabase.auth.exchangeCodeForSession(code);
}

export async function hydrateSupabaseSessionFromUrl(url?: string | null) {
  if (Platform.OS === "web") return hydrateSupabaseWebSession();
  const supabase = getSupabase();
  const target = url ?? await Linking.getInitialURL();
  if (!supabase || !target) return;
  const code = Linking.parse(target).queryParams?.code;
  if (typeof code === "string") await supabase.auth.exchangeCodeForSession(code);
}
