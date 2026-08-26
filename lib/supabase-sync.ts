import { CareState } from "./care-types";
import { getSupabase } from "./supabase";

export type SyncResult = { ok: boolean; message: string; syncedAt?: string };

export async function syncCareState(state: CareState): Promise<SyncResult> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, message: "Supabase is not configured yet." };
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return { ok: false, message: "Sign in by email before enabling cloud sync." };
  const childResult = await supabase.from("children").upsert({
    id: state.profile.id, owner_id: user.id, name: state.profile.name, birth_date: state.profile.birthDate || null,
    gestational_weeks: state.profile.gestationalWeeks ? Number(state.profile.gestationalWeeks) : null,
    preferred_language: state.profile.preferredLanguage, updated_at: new Date().toISOString(),
  });
  if (childResult.error) return { ok: false, message: childResult.error.message };
  if (state.events.length) {
    const events = state.events.map((event) => ({ id: event.id, child_id: state.profile.id, owner_id: user.id, event_type: event.type, occurred_at: event.occurredAt, payload: { detail: event.detail || null, value: event.value || null, note: event.note || null, reminderAt: event.reminderAt || null }, created_at: event.createdAt, updated_at: event.updatedAt }));
    const eventResult = await supabase.from("care_events").upsert(events);
    if (eventResult.error) return { ok: false, message: eventResult.error.message };
  }
  const syncedAt = new Date().toISOString();
  return { ok: true, message: "Care records synced to your private Supabase account.", syncedAt };
}
