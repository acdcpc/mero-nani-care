import { getSupabase } from "./supabase";

export type CaregiverRole = "viewer" | "editor";
export type CaregiverMembership = { id: string; user_id: string; role: CaregiverRole; accepted_at: string; revoked_at?: string | null };
export type Invitation = { invitation_id: string; code: string; expires_at: string; role: CaregiverRole };

const clientOrThrow = () => { const client = getSupabase(); if (!client) throw new Error("Supabase is not configured."); return client; };

export async function createCaregiverInvitation(childId: string, role: CaregiverRole): Promise<Invitation> {
  const { data, error } = await clientOrThrow().rpc("create_child_caregiver_invitation", { p_child_id: childId, p_role: role });
  if (error) throw error;
  return data as Invitation;
}

export async function redeemCaregiverInvitation(code: string) {
  const { data, error } = await clientOrThrow().rpc("redeem_child_caregiver_invitation", { p_code: code });
  if (error) throw error;
  return data as { child_id: string; role: CaregiverRole };
}

export async function revokeCaregiver(childId: string, userId: string) {
  const { error } = await clientOrThrow().rpc("revoke_child_caregiver", { p_child_id: childId, p_user_id: userId });
  if (error) throw error;
}

export async function listCaregivers(childId: string) {
  const { data, error } = await clientOrThrow().from("child_caregiver_memberships").select("id,user_id,role,accepted_at,revoked_at").eq("child_id", childId).is("revoked_at", null).order("accepted_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as CaregiverMembership[];
}
