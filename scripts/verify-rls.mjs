#!/usr/bin/env node
// Mero Nani Care — live Supabase RLS verification harness.
// Implements the two-account checklist documented in SUPABASE_SETUP.md:
//   Owner A (upload/read own object), Caregiver B (viewer read-only, editor path-bound
//   writes, revocation loss), unrelated Account C (no access). Uses isolated test
//   users and a generated 1x1 PNG — never real child data or documents.
//
// Usage:
//   SUPABASE_URL=https://<ref>.supabase.co \
//   SUPABASE_ANON_KEY=<anon> \
//   SUPABASE_SERVICE_ROLE_KEY=<service_role> \
//   node scripts/verify-rls.mjs
//
// Requires the three SQL files in supabase/ to be applied (schema, caregiver
// sharing, clinic documents). Creates three temporary auth users and deletes
// them (and their data) when the run finishes.

const URL_ = process.env.SUPABASE_URL?.replace(/\/$/, "");
const ANON = process.env.SUPABASE_ANON_KEY;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL_ || !ANON || !SERVICE) {
  console.error("Set SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY first.");
  process.exit(2);
}

const results = [];
const record = (name, pass, detail = "") => {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
};

const api = async (path, { key = ANON, token, method = "GET", body, contentType, expect2xx = true } = {}) => {
  const headers = { apikey: key, Authorization: `Bearer ${token ?? key}` };
  if (body !== undefined) headers["Content-Type"] = contentType ?? "application/json";
  const res = await fetch(`${URL_}${path}`, { method, headers, body: body !== undefined ? body : undefined });
  const text = await res.text();
  if (expect2xx && !res.ok) throw new Error(`${method} ${path} -> ${res.status}: ${text.slice(0, 300)}`);
  return { status: res.status, ok: res.ok, json: text ? safeJson(text) : null, text };
};
const safeJson = (text) => { try { return JSON.parse(text); } catch { return text; } };

const uuid = () => crypto.randomUUID();
const childId = uuid();

// Minimal valid 1x1 transparent PNG.
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
const run = [];

// --- isolated test users -----------------------------------------------------
async function createUser(label) {
  const email = `rls-verify-${label}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  const password = `V3rfy-${uuid()}`;
  const created = await api(`/auth/v1/admin/users`, { key: SERVICE, method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) });
  return { label, id: created.json.id, email, password };
}
async function signIn(user) {
  const res = await api(`/auth/v1/token?grant_type=password`, { method: "POST", body: JSON.stringify({ email: user.email, password: user.password }) });
  return res.json.access_token;
}

try {
  const A = await createUser("owner");
  const B = await createUser("caregiver");
  const C = await createUser("unrelated");
  run.push(async () => api(`/auth/v1/admin/users/${C.id}`, { key: SERVICE, method: "DELETE" }));
  run.push(async () => api(`/auth/v1/admin/users/${B.id}`, { key: SERVICE, method: "DELETE" }));
  run.push(async () => api(`/auth/v1/admin/users/${A.id}`, { key: SERVICE, method: "DELETE" }));

  const [tokenA, tokenB, tokenC] = [await signIn(A), await signIn(B), await signIn(C)];
  const rest = (token) => `/rest/v1`;
  const table = (token, name) => `${rest(token)}/${name}`;

  // --- owner seeds a child and a care event ----------------------------------
  await api(table(tokenA, "children"), { token: tokenA, method: "POST", body: JSON.stringify({ id: childId, owner_id: A.id, name: "RLS-VERIFY-TEST", preferred_language: "ne" }), headers2: undefined });
  record("Owner A creates a child", true);

  // Owner uploads a test image to the clinic-documents bucket under its own path.
  const objA = `clinic-documents/${childId}/${A.id}/test-card.png`;
  const upA = await api(`/storage/v1/object/${objA}`, { token: tokenA, method: "POST", body: PNG, contentType: "image/png" });
  record("Owner A uploads own clinic document", upA.ok, `bucket path ${objA}`);
  run.push(async () => api(`/storage/v1/object/${objA}`, { key: SERVICE, method: "DELETE", expect2xx: false }));

  const signA = await api(`/storage/v1/object/sign/${objA}`, { token: tokenA, method: "POST", body: JSON.stringify({ expiresIn: 60 }) });
  record("Owner A reads own clinic document (signed URL)", signA.ok);

  // --- unrelated Account C must have nothing --------------------------------
  const cList = await api(`${table(tokenC, "children")}?id=eq.${childId}&select=id`, { token: tokenC, expect2xx: false });
  record("Unrelated Account C cannot read the child", cList.json?.length === 0, `${cList.json?.length ?? "?"} rows`);
  const cObj = await api(`/storage/v1/object/sign/${objA}`, { token: tokenC, method: "POST", body: JSON.stringify({ expiresIn: 60 }), expect2xx: false });
  record("Unrelated Account C cannot sign the document", !cObj.ok, `status ${cObj.status}`);
  const cUp = await api(`/storage/v1/object/clinic-documents/${childId}/${C.id}/c.png`, { token: tokenC, method: "POST", body: PNG, contentType: "image/png", expect2xx: false });
  record("Unrelated Account C cannot upload to the child", !cUp.ok, `status ${cUp.status}`);

  // --- viewer invitation ------------------------------------------------------
  const inv = await api(`${rest(tokenA)}/rpc/create_child_caregiver_invitation`, { token: tokenA, method: "POST", body: JSON.stringify({ p_child_id: childId, p_role: "viewer" }) });
  const code = inv.json?.[0]?.code ?? inv.json?.code;
  record("Owner A creates a viewer invitation code", Boolean(code));
  await api(`${rest(tokenB)}/rpc/redeem_child_caregiver_invitation`, { token: tokenB, method: "POST", body: JSON.stringify({ p_code: code }) });
  record("Caregiver B redeems the viewer code", true);

  const bRead = await api(`${table(tokenB, "children")}?id=eq.${childId}&select=id`, { token: tokenB, expect2xx: false });
  record("Viewer B reads the shared child", bRead.json?.length === 1);
  const bObj = await api(`/storage/v1/object/sign/${objA}`, { token: tokenB, method: "POST", body: JSON.stringify({ expiresIn: 60 }), expect2xx: false });
  record("Viewer B reads the shared document (signed URL)", bObj.ok, `status ${bObj.status}`);
  const bWrite = await api(table(tokenB, "care_events"), { token: tokenB, method: "POST", body: JSON.stringify({ id: uuid(), child_id: childId, owner_id: A.id, event_type: "note", occurred_at: new Date().toISOString(), payload: {}, recorded_by: B.id }), expect2xx: false });
  record("Viewer B cannot insert care events", !bWrite.ok, `status ${bWrite.status}`);
  const bUp = await api(`/storage/v1/object/clinic-documents/${childId}/${B.id}/b.png`, { token: tokenB, method: "POST", body: PNG, contentType: "image/png", expect2xx: false });
  record("Viewer B cannot upload clinic documents", !bUp.ok, `status ${bUp.status}`);

  // --- editor re-invite + path-bound storage writes ---------------------------
  const inv2 = await api(`${rest(tokenA)}/rpc/create_child_caregiver_invitation`, { token: tokenA, method: "POST", body: JSON.stringify({ p_child_id: childId, p_role: "editor" }) });
  const code2 = inv2.json?.[0]?.code ?? inv2.json?.code;
  await api(`${rest(tokenB)}/rpc/redeem_child_caregiver_invitation`, { token: tokenB, method: "POST", body: JSON.stringify({ p_code: code2 }) });
  record("Caregiver B upgrades to editor", Boolean(code2));

  const bUpOk = await api(`/storage/v1/object/clinic-documents/${childId}/${B.id}/b-editor.png`, { token: tokenB, method: "POST", body: PNG, contentType: "image/png", expect2xx: false });
  record("Editor B uploads under own user-id path", bUpOk.ok, `status ${bUpOk.status}`);
  run.push(async () => api(`/storage/v1/object/clinic-documents/${childId}/${B.id}/b-editor.png`, { key: SERVICE, method: "DELETE", expect2xx: false }));
  const bUpBad = await api(`/storage/v1/object/clinic-documents/${childId}/${A.id}/spoofed.png`, { token: tokenB, method: "POST", body: PNG, contentType: "image/png", expect2xx: false });
  record("Editor B cannot write under another user's path", !bUpBad.ok, `status ${bUpBad.status}`);
  const bEvent = await api(table(tokenB, "care_events"), { token: tokenB, method: "POST", body: JSON.stringify({ id: uuid(), child_id: childId, owner_id: A.id, event_type: "note", occurred_at: new Date().toISOString(), payload: {}, recorded_by: B.id }), expect2xx: false });
  record("Editor B inserts attributed care events", bEvent.ok, `status ${bEvent.status}`);
  const bWrongOwner = await api(table(tokenB, "care_events"), { token: tokenB, method: "POST", body: JSON.stringify({ id: uuid(), child_id: childId, owner_id: B.id, event_type: "note", occurred_at: new Date().toISOString(), payload: {}, recorded_by: B.id }), expect2xx: false });
  record("Editor B cannot forge ownership", !bWrongOwner.ok, `status ${bWrongOwner.status}`);
  if (bEvent.ok) run.push(async () => api(`${table(SERVICE, "care_events")}?id=eq.${bEvent.json?.[0]?.id ?? ""}`, { key: SERVICE, method: "DELETE", expect2xx: false }));

  // --- revocation -------------------------------------------------------------
  await api(`${rest(tokenA)}/rpc/revoke_child_caregiver`, { token: tokenA, method: "POST", body: JSON.stringify({ p_child_id: childId, p_user_id: B.id }) });
  record("Owner A revokes Caregiver B", true);
  const bAfter = await api(`${table(tokenB, "children")}?id=eq.${childId}&select=id`, { token: tokenB, expect2xx: false });
  record("Revoked B loses database access", bAfter.json?.length === 0, `${bAfter.json?.length ?? "?"} rows`);
  const bObjAfter = await api(`/storage/v1/object/sign/${objA}`, { token: tokenB, method: "POST", body: JSON.stringify({ expiresIn: 60 }), expect2xx: false });
  record("Revoked B loses storage access", !bObjAfter.ok, `status ${bObjAfter.status}`);

  // --- summary + cleanup ------------------------------------------------------
  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
  if (failed.length) { console.log("Failed checks:"); failed.forEach((f) => console.log(` - ${f.name}${f.detail ? ` (${f.detail})` : ""}`)); }
  const exitCode = failed.length ? 1 : 0;

  for (const cleanup of run.reverse()) { try { await cleanup(); } catch { /* best effort */ } }
  process.exit(exitCode);
} catch (error) {
  console.error("Harness error:", error.message);
  for (const cleanup of run.reverse()) { try { await cleanup(); } catch { /* best effort */ } }
  process.exit(1);
}
