import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Linking from "expo-linking";
import { PropsWithChildren, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CareEvent, CareState, ChildProfile, createEmptyState, createId } from "./care-types";
import { deleteCloudCareEvent, loadCloudCareState, syncCareState } from "./supabase-sync";
import { hydrateSupabaseSessionFromUrl } from "./supabase";

const STORAGE_KEY = "mero-nani-care.state.v1";
type CareContextValue = { state: CareState; ready: boolean; addEvent: (input: Omit<CareEvent, "id" | "childId" | "createdAt" | "updatedAt">) => Promise<void>; updateProfile: (input: Partial<ChildProfile>) => Promise<void>; deleteEvent: (id: string) => Promise<void>; syncToCloud: () => Promise<{ ok: boolean; message: string }>; loadFromCloud: (childId: string) => Promise<void> };
const CareContext = createContext<CareContextValue | undefined>(undefined);

export function CareProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<CareState>(createEmptyState()); const [ready, setReady] = useState(false);
  const persist = useCallback(async (next: CareState) => { setState(next); await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)); }, []);
  useEffect(() => { AsyncStorage.getItem(STORAGE_KEY).then((raw) => { if (raw) setState(JSON.parse(raw) as CareState); }).finally(() => setReady(true)); }, []);
  useEffect(() => { hydrateSupabaseSessionFromUrl().catch(() => undefined); const subscription = Linking.addEventListener("url", ({ url }) => { hydrateSupabaseSessionFromUrl(url).catch(() => undefined); }); return () => subscription.remove(); }, []);
  const addEvent = useCallback(async (input: Omit<CareEvent, "id" | "childId" | "createdAt" | "updatedAt">) => { const now = new Date().toISOString(); const event: CareEvent = { ...input, id: createId(), childId: state.profile.id, createdAt: now, updatedAt: now }; const next = { ...state, events: [event, ...state.events] }; await persist(next); if (state.cloudRole === "owner" || state.cloudRole === "editor") syncCareState(next).catch(() => undefined); }, [persist, state]);
  const updateProfile = useCallback(async (input: Partial<ChildProfile>) => { await persist({ ...state, profile: { ...state.profile, ...input, updatedAt: new Date().toISOString() } }); }, [persist, state]);
  const deleteEvent = useCallback(async (id: string) => { await persist({ ...state, events: state.events.filter((event) => event.id !== id) }); if (state.cloudRole === "owner" || state.cloudRole === "editor") deleteCloudCareEvent(id).catch(() => undefined); }, [persist, state]);
  const syncToCloud = useCallback(async () => { const result = await syncCareState(state); if (result.ok && result.syncedAt) { try { await persist(await loadCloudCareState(state.profile.id)); } catch { await persist({ ...state, lastSyncedAt: result.syncedAt, cloudRole: state.cloudRole ?? "owner" }); } } return result; }, [persist, state]);
  const loadFromCloud = useCallback(async (childId: string) => { await persist(await loadCloudCareState(childId)); }, [persist]);
  const value = useMemo(() => ({ state, ready, addEvent, updateProfile, deleteEvent, syncToCloud, loadFromCloud }), [addEvent, deleteEvent, loadFromCloud, ready, state, syncToCloud, updateProfile]);
  return <CareContext.Provider value={value}>{children}</CareContext.Provider>;
}
export function useCare() { const context = useContext(CareContext); if (!context) throw new Error("useCare must be used within CareProvider"); return context; }
