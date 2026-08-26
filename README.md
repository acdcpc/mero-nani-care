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
| First-run onboarding and optional sign-in | Onboarding always appears before email-link login; caregivers can continue offline without an account. |
| Nepali and English interface | Nepali is the default. Key interface labels, safety content, care summaries, and PDF output switch centrally. |
| Clinic-summary PDF | Android generates and shares a local PDF; web opens a print window for Save as PDF. |
| Multi-caregiver sharing | Supabase migration adds owner-controlled, single-use viewer/editor invitation codes and revocation. |
| Recorded-care dashboard | Highlights manually recorded future vaccines or visits, recent logs, seven-day feed/sleep counts, and recorded weight/height trends. |
| Structured quick logging | Offers common presets, custom details, explicit date/time selectors, temperature choices, and growth measurements with units and source. |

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

For the sharing threat model and required staging verification, read [SECURITY_REVIEW.md](./SECURITY_REVIEW.md). The app includes the migration, but you must apply it in your Supabase SQL editor and test owner, caregiver, revoked-caregiver, and unrelated-account access before enrolling real families.

Growth and vaccine panels intentionally display caregiver-entered measurements and manually recorded future dates only. They do not calculate a child’s medical growth status, height prediction, vaccine due dates, or missed-dose schedule. Obtain Nepal-specific clinical review before adding any clinical interpretation or national schedule content.

Clinic summaries can hold locally selected vaccine-card and prescription photos. They are not embedded in PDF exports, are retained on the device by default, and require the private Supabase Storage migration before optional cloud synchronization. Clinic feedback is local-first and can be shared only through an explicit device share action. Its Nepali topic list is a versioned, clinician-reviewable draft—not approved medical or service-quality guidance—until a Nepal clinical partner approves it.

Local medicine, vaccine, and clinic-visit reminders require the caregiver to choose a time and grant device permission. The app uses the entered record and selected lead time only: it does not infer a vaccine schedule, medicine dose, or treatment interval. Native Android/iOS builds can deliver a local notification; the web/PWA retains the reminder in the care record.

The interface plan is in [design.md](./design.md), the project worklist is in [todo.md](./todo.md), and the Supabase RLS schema is in [supabase/schema.sql](./supabase/schema.sql).
