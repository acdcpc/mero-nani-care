# Mero Nani Care

Mero Nani Care is an Android-first Expo application with a responsive web version and installable PWA shell. It is an offline-first newborn and caregiver log for Nepal. Caregivers can record feeds, sleep, diapers, temperature, prescribed medicines, visits, vaccines, and notes, then prepare a concise clinic summary.

> **Safety notice:** This app is a caregiver record and reminder tool. It is not a diagnostic, prescribing, or emergency-care service. Health content, local schedules, and escalation wording must be reviewed by qualified clinicians before use with real families.

## Included in this starter

| Capability | Status |
|---|---|
| Local child profile and care records | Implemented with AsyncStorage and usable without an account or connection. |
| One-tap event logging | Implemented for feeds, sleep, diapers, temperature, medicine, vaccine, visit, and note records. |
| Timeline and clinic summary | Implemented. The seven-day summary can be shared as plain text. |
| Native local reminders | Implemented for Android/iOS where notification permission is granted. Web keeps reminders as recorded events. |
| Optional Supabase sync | Implemented as an opt-in client path after free Supabase configuration and RLS setup. |
| Responsive web and PWA shell | Includes a web manifest and basic service worker. |

## Run locally

```bash
pnpm install
pnpm dev
```

Use `pnpm android` for Android development. Use the web preview from `pnpm dev` to test the responsive web version. For Android binaries, use Expo’s managed build path after configuring your Expo account and Android signing choices.

## Free development stack

Expo, React Native, React Native Web, AsyncStorage, and the Supabase free tier can support initial development without paid infrastructure. The project avoids paid AI features, SMS delivery, paid analytics, and hosted background workers. SMS, automated push delivery, custom domains, high-volume storage, and app-store publishing can introduce provider costs later.

## Cloud sync

Read [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) before enabling sync. The mobile client uses only `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. The service-role key must never be added to the application or public repository.

The interface plan is in [design.md](./design.md), the project worklist is in [todo.md](./todo.md), and the Supabase RLS schema is in [supabase/schema.sql](./supabase/schema.sql).
