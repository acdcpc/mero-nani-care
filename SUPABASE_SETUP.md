# Supabase setup — free development path

Mero Nani Care works fully offline before Supabase is configured. Cloud synchronization is opt-in and needs a free Supabase project only when you are ready to test across devices.

## Create the free project

Create a project at [Supabase](https://supabase.com/). In **Authentication**, enable email magic-link sign-in. Do not enable anonymous, public, or service-role access in the mobile app. Open the Supabase SQL Editor and run the SQL files in this exact order: [`supabase/schema.sql`](./supabase/schema.sql) and then [`supabase/20260826_caregiver_sharing.sql`](./supabase/20260826_caregiver_sharing.sql). Together they create the `children`, `care_events`, caregiver membership, and caregiver invitation tables, activate Row Level Security, and establish owner-controlled sharing functions.

For a **new Supabase project**, you can instead run the single standalone script [`supabase/complete_caregiver_sharing_schema.sql`](./supabase/complete_caregiver_sharing_schema.sql). It includes the base child and care-event tables, structured growth-event support, all caregiver-sharing tables, secure RPCs, and the final RLS policy set. Do not run the standalone script after the two-file route unless you first review the SQL in a disposable staging project.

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

## Free-tier guardrails

The starter does not upload photos, audio, or medical documents. Avoid broad public Storage buckets, ad trackers, background polling, and large media. Review Supabase’s current free-tier limits before enrolling real pilot users.
