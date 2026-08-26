# Supabase setup — free development path

Mero Nani Care works fully offline before Supabase is configured. Cloud synchronization is opt-in and needs a free Supabase project only when you are ready to test across devices.

## Create the free project

Create a project at [Supabase](https://supabase.com/). In **Authentication**, enable email magic-link sign-in. Do not enable anonymous, public, or service-role access in the mobile app. Open the Supabase SQL Editor and run [`supabase/schema.sql`](./supabase/schema.sql). It creates the `children` and `care_events` tables, activates Row Level Security, and restricts records to the signed-in user.

## Add public client configuration

The app needs only the project URL and publishable/anon key. The anon key can be used in a mobile app only because the included schema applies Row Level Security. Never put a service-role key in this project or its public GitHub repository.

| Variable | Supabase location |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Project settings → API → Project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Project settings → API → Publishable / anon key |

## Verify safely

Run the application, open **Settings**, request an email sign-in link, then select **Sync private care records**. In the Supabase Table Editor, verify that each signed-in user sees only their own child and care-event records.

## Free-tier guardrails

The starter does not upload photos, audio, or medical documents. Avoid broad public Storage buckets, ad trackers, background polling, and large media. Review Supabase’s current free-tier limits before enrolling real pilot users.
