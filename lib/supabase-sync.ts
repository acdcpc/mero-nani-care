import { CareEvent, CareState, ChildProfile } from "./care-types";
import { getSupabase } from "./supabase";

export type SyncResult = { ok: boolean; message: string; syncedAt?: string };

export async function syncCareState(state: CareState): Promise<SyncResult> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, message: "Supabase is not configured yet." };
  const { data: userData } = await supabase.auth.getUser(); const user = userData.user;
  if (!user) return { ok: false, message: "Sign in by email before enabling cloud sync." };
  const ownerId = state.cloudOwnerId ?? user.id;
  if (state.cloudRole !== "viewer" && (!state.cloudRole || state.cloudRole === "owner")) {
    const childResult = await supabase.from("children").upsert({ id: state.profile.id, owner_id: user.id, name: state.profile.name, birth_date: state.profile.birthDate || null, gestational_weeks: state.profile.gestationalWeeks ? Number(state.profile.gestationalWeeks) : null, preferred_language: state.profile.preferredLanguage, updated_at: new Date().toISOString() });
    if (childResult.error) return { ok: false, message: childResult.error.message };
  }
  const personalEvents = state.events.filter((event) => !event.recordedBy || event.recordedBy === user.id);
  if (state.cloudRole !== "viewer" && personalEvents.length) {
    const events = personalEvents.map((event) => ({ id: event.id, child_id: state.profile.id, owner_id: ownerId, recorded_by: event.recordedBy || user.id, event_type: event.type, occurred_at: event.occurredAt, payload: { detail: event.detail || null, value: event.value || null, note: event.note || null, reminderAt: event.reminderAt || null, measurements: event.measurements || null }, created_at: event.createdAt, updated_at: event.updatedAt }));
    const eventResult = await supabase.from("care_events").upsert(events);
    if (eventResult.error) return { ok: false, message: eventResult.error.message };
  }
  const syncedAt = new Date().toISOString();
  return { ok: true, message: "Care records synced to your private Supabase account.", syncedAt };
}

export async function loadCloudCareState(childId: string): Promise<CareState> {
  const supabase = getSupabase(); if (!supabase) throw new Error("Supabase is not configured yet.");
  const { data: userData } = await supabase.auth.getUser(); const user = userData.user; if (!user) throw new Error("Sign in before opening shared care records.");
  const { data: child, error: childError } = await supabase.from("children").select("id,owner_id,name,birth_date,gestational_weeks,preferred_language,updated_at").eq("id", childId).single();
  if (childError || !child) throw childError ?? new Error("Child record not found.");
  let role: "owner" | "viewer" | "editor" = child.owner_id === user.id ? "owner" : "viewer";
  if (role !== "owner") { const { data: membership, error: membershipError } = await supabase.from("child_caregiver_memberships").select("role").eq("child_id", childId).eq("user_id", user.id).is("revoked_at", null).single(); if (membershipError || !membership) throw membershipError ?? new Error("You no longer have access to this child."); role = membership.role as "viewer" | "editor"; }
  const { data: rows, error: eventError } = await supabase.from("care_events").select("id,child_id,event_type,occurred_at,payload,created_at,updated_at,recorded_by").eq("child_id", childId).order("occurred_at", { ascending: false });
  if (eventError) throw eventError;
  const profile: ChildProfile = { id: child.id, name: child.name, birthDate: child.birth_date || undefined, gestationalWeeks: child.gestational_weeks ? String(child.gestational_weeks) : undefined, preferredLanguage: child.preferred_language === "en" ? "en" : "ne", updatedAt: child.updated_at };
  const events: CareEvent[] = (rows ?? []).map((row) => ({ id: row.id, childId: row.child_id, type: row.event_type as CareEvent["type"], occurredAt: row.occurred_at, detail: row.payload?.detail || undefined, value: row.payload?.value || undefined, note: row.payload?.note || undefined, reminderAt: row.payload?.reminderAt || undefined, measurements: row.payload?.measurements || undefined, createdAt: row.created_at, updatedAt: row.updated_at, recordedBy: row.recorded_by || undefined }));
  return { profile, events, attachments: [], feedback: [], chartLabels: {}, cloudOwnerId: child.owner_id, cloudRole: role, lastSyncedAt: new Date().toISOString() };
}

export async function deleteCloudCareEvent(eventId: string) {
  const supabase = getSupabase(); if (!supabase) throw new Error("Supabase is not configured yet.");
  const { error } = await supabase.from("care_events").delete().eq("id", eventId);
  if (error) throw error;
}
