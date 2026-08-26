import { ClinicAttachment } from "./care-types";
import { getSupabase } from "./supabase";

const bucket = "clinic-documents";
const safeName = (value: string) => value.replace(/[^a-zA-Z0-9._-]/g, "_");

export async function syncClinicAttachment(attachment: ClinicAttachment) {
  if (!attachment.localUri) return null;
  const supabase = getSupabase(); if (!supabase) return null;
  const { data: userData } = await supabase.auth.getUser(); const user = userData.user; if (!user) return null;
  const response = await fetch(attachment.localUri); const blob = await response.blob(); if (blob.size > 5 * 1024 * 1024) throw new Error("attachment-too-large");
  const path = `${attachment.childId}/${user.id}/${attachment.id}-${safeName(attachment.fileName)}`;
  const upload = await supabase.storage.from(bucket).upload(path, blob, { contentType: attachment.mimeType, upsert: false }); if (upload.error) throw upload.error;
  const record = await supabase.from("clinic_attachments").upsert({ id: attachment.id, child_id: attachment.childId, recorded_by: user.id, kind: attachment.kind, storage_path: path, file_name: attachment.fileName, mime_type: attachment.mimeType, created_at: attachment.createdAt }); if (record.error) throw record.error;
  return path;
}

export async function removeSyncedClinicAttachment(attachment: ClinicAttachment) {
  if (!attachment.storagePath) return;
  const supabase = getSupabase(); if (!supabase) return;
  await supabase.from("clinic_attachments").delete().eq("id", attachment.id);
  await supabase.storage.from(bucket).remove([attachment.storagePath]);
}

export async function loadClinicAttachments(childId: string): Promise<ClinicAttachment[]> {
  const supabase = getSupabase(); if (!supabase) return [];
  const { data: rows, error } = await supabase.from("clinic_attachments").select("id,child_id,recorded_by,kind,storage_path,file_name,mime_type,created_at").eq("child_id", childId).order("created_at", { ascending: false }); if (error) throw error;
  return Promise.all((rows ?? []).map(async (row) => { const signed = await supabase.storage.from(bucket).createSignedUrl(row.storage_path, 3600); return { id: row.id, childId: row.child_id, kind: row.kind as ClinicAttachment["kind"], fileName: row.file_name, mimeType: row.mime_type, storagePath: row.storage_path, remoteUri: signed.data?.signedUrl, createdAt: row.created_at, recordedBy: row.recorded_by }; }));
}
