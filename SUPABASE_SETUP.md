# Supabase setup — free development path

Mero Nani Care works fully offline before Supabase is configured. Cloud synchronization is opt-in and needs a free Supabase project only when you are ready to test across devices.

## Create the free project

Create a project at [Supabase](https://supabase.com/). In **Authentication**, enable email magic-link sign-in. Do not enable anonymous, public, or service-role access in the mobile app. Open the Supabase SQL Editor and run the SQL files in this exact order: [`supabase/schema.sql`](./supabase/schema.sql), [`supabase/20260826_caregiver_sharing.sql`](./supabase/20260826_caregiver_sharing.sql), and [`supabase/20260826_clinic_documents.sql`](./supabase/20260826_clinic_documents.sql). Together they create the `children`, `care_events`, caregiver membership, clinic-document metadata, and caregiver invitation tables; configure a private `clinic-documents` bucket; activate Row Level Security; and establish owner-controlled sharing functions.

For a **new Supabase project**, you can instead run the single standalone script [`supabase/complete_caregiver_sharing_schema.sql`](./supabase/complete_caregiver_sharing_schema.sql). It includes the base child and care-event tables, structured growth-event support, private clinic-document storage, all caregiver-sharing tables, secure RPCs, and the final RLS policy set. Do not run the standalone script after the three-file route unless you first review the SQL in a disposable staging project.

## Add public client configuration

The app needs only the project URL and publishable/anon key. The anon key can be used in a mobile app only because the included schema applies Row Level Security. Never put a service-role key in this project or its public GitHub repository.

| Variable | Supabase location |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Project settings → API → Project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Project settings → API → Publishable / anon key |

## Verify safely

Run the application, open **Settings**, request an email sign-in link, then select **Sync private care records**. In the Supabase Table Editor, verify that each signed-in user sees only their own child and care-event records.

## Configure redirects for email sign-in

In Supabase **Authentication → URL Configuration**, add the exact deployed web callback as `https://YOUR-DOMAIN/auth/callback`. For Android development builds, add the exact Mero Nani Care custom-scheme callback shown by the app configuration, in the form `YOUR_APP_SCHEME://auth/callback`. Do not add broad wildcard redirects. Custom schemes do not work in Expo Go, so test email-link login in a development or production build.

## Verify caregiver sharing before using real family records

Create two ordinary test accounts. Account A must create a child, synchronize it, create a single-use caregiver code, and invite Account B as a viewer. Confirm that Account B can read the shared child only after redemption, cannot create care records as a viewer, and cannot see any unshared child. Repeat the test with an editor invitation, then revoke Account B and confirm that Account B can no longer read or write the child’s records. These checks are owner-console actions; the app source alone cannot prove the effective RLS policies in your Supabase project.

## Verify clinic-document storage before use

Use a non-sensitive test image. Confirm that the `clinic-documents` bucket is **not public**, that only JPEG, PNG, and WebP files up to 5 MB are accepted, and that an unrelated test account cannot list, read, upload, or delete an object even when it knows the storage path. Confirm that a viewer can read a shared child’s permitted attachment only after invitation redemption, and that a revoked caregiver loses access. Do not use real vaccine cards or prescriptions until these checks pass.

### Two-account RLS evidence checklist

First apply `20260826_clinic_documents.sql` in the project SQL Editor after the base schema and caregiver-sharing migration. With two ordinary test accounts and a non-sensitive PNG or JPEG, record each result in the pilot log. Account A, as the owner, must upload and read its own object. Account B, invited as a viewer, must read the shared object but be unable to upload or remove it. Re-invite Account B as an editor and confirm that an upload works only under the path `child-id/account-b-user-id/...`; attempts to use Account A’s user-id path must fail. Finally, revoke Account B and confirm that both object reads and metadata reads fail. Remove the test rows and images when the checks finish.

The app stores selected images locally first. A signed-in owner/editor can additionally synchronize an attachment to the private bucket after this migration is applied. Clinic feedback remains private on the user’s device and is only shared through the device share sheet when the user explicitly chooses that action.

## Reminder and feedback-content boundaries

The app schedules **local device reminders** only when a caregiver records a medicine, vaccine, or clinic visit and explicitly enters a reminder lead time. Medicine reminders do not calculate a dose or interval; they repeat the caregiver’s record and direct the family to the prescription or health worker. Vaccine and visit reminders are based only on the date/time the caregiver entered and ask the caregiver to confirm details with the clinic. Web/PWA use retains the record but cannot deliver a device-local notification.

The Nepali clinic-feedback taxonomy is versioned as `ne-clinic-feedback-v1-review-needed`. It is a suggested organizational vocabulary, not clinician-approved health advice. Obtain written review from a Nepal clinician or partner clinic before representing the taxonomy as approved or using it for service-quality reporting.

## Free-tier guardrails

The starter limits clinic-document uploads to one compressed image at a time and 5 MB per object. Avoid broad public Storage buckets, ad trackers, background polling, and unnecessary duplicate media. Review Supabase’s current free-tier limits before enrolling real pilot users.
