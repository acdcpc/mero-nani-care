# Kapoori Ka reference review

**Repository reviewed:** `acdcpc/kapoori-ka` at commit `49087410617fd89391c99ebe79d52628a7356328` on 26 August 2026.

The design inspiration to adapt is limited to high-level product patterns rather than copying source code, images, wording, or clinical content. The relevant patterns are a warm localized first-run experience, short visual onboarding steps with a clear progress indicator and skip control, language-aware labels, and a care-team workflow that keeps child access under explicit owner control.

## Reusable patterns

| Reference pattern | Mero Nani Care adaptation |
|---|---|
| Persisted first-run onboarding | A dedicated full-screen introduction appears before login and stores its completion locally. |
| Warm, accessible family-care visual language | Retain Mero Nani Care’s teal, mint, and ivory brand while using clear feature illustrations, large controls, and direct primary actions. |
| Bilingual copy selection | A single Nepali/English dictionary, with Nepali as the default and all caregiver-facing text selected through a language provider. |
| Owner-controlled caregiver sharing | Add a hashed, time-limited invitation code; redemption grants a child membership. The owner can revoke access. |
| Viewer/editor roles | Viewers can read selected care records and clinic summaries; editors can add records. Records remain attributable to the person who created them. |
| Non-diagnostic vaccine guidance | Present only locally reviewed schedule content and a clinic-referral message; do not generate catch-up schedules or treatment recommendations. |
| Export audit principle | Record an owner/caregiver export audit only after cloud sync is authenticated; local PDF export remains available without forcing account creation. |

## Security boundaries

The sharing implementation must use Supabase Row Level Security and trusted SQL functions. The client must never write memberships directly, store an invitation token in plaintext on the server, or use a service-role key. Child access should derive from ownership or an active accepted membership. Invitation creation, redemption, and revocation should be role-checked in security-definer functions with a blank `search_path`, schema-qualified relations, revoked/expired checks, and narrow execute grants.

## Reference sources

- `src/components/Onboarding.tsx` — persisted language-aware progression pattern.
- `CAREGIVER_FEATURES_REVIEW_BRANCH_IMPLEMENTATION.md` — feature safety and release boundaries.
- `supabase/migrations/20260823000000_caregiver_health_foundations.sql` — invitation, membership, RLS, and protected function patterns.
