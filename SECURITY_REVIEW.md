# Shared-care security review

The care-team extension was adapted from the **high-level access-control pattern** reviewed in `acdcpc/kapoori-ka` at commit `49087410617fd89391c99ebe79d52628a7356328`. No source code, branded visual assets, or clinical text was copied. The Mero Nani Care migration uses explicit child memberships, hashed one-time codes, expiry and revocation timestamps, and database-enforced reader/editor roles.

| Boundary | Implementation status | Evidence / owner action |
|---|---|---|
| Child ownership | Implemented | `children.owner_id` remains the source of authority. |
| Viewer/editor membership | Implemented | `child_caregiver_memberships` requires an accepted, unrevoked membership. |
| Invitation confidentiality | Implemented | Only a SHA-256 code hash is stored in `child_caregiver_invitations`; the raw code is returned once to the owner. |
| Expiry and single use | Implemented | Redemption requires a non-expired, unrevoked, non-redeemed invitation and locks the row. |
| Client privilege boundaries | Implemented | The mobile app calls narrowly granted RPCs; it never writes memberships directly and never holds a service-role key. |
| Record write attribution | Implemented | Shared care events are attributed to `recorded_by`; RLS permits editor inserts and recorder-only updates/deletes. |
| Effective RLS verification | Verified live 2026-08-27 | `scripts/verify-rls.mjs` ran the documented Owner A / Caregiver B / Account C matrix with isolated test users and a generated 1×1 PNG on project `btjzgxpfwzhwkesphdfo`: 20/20 checks passed, including viewer read-only boundaries, editor path-bound uploads, cross-path spoof rejection, unrelated-account denial, and post-revocation loss of both database and storage access. |
| Clinic content governance | Partial | The app remains non-diagnostic. A Nepal-based clinical reviewer must approve vaccine schedules, wording, and escalation content before real-family release. |

> **Important:** A successful build or unit test does not prove that a deployed Supabase project has the expected Row Level Security state. Apply the SQL in the documented order and complete the two-account access/revocation checks before sharing real child records.
