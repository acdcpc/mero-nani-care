# Mero Nani Care — Mobile Interface Design Plan

## Product intent

Mero Nani Care is an Android-first, offline-friendly newborn and caregiver log for Nepal. It helps a caregiver record feeds, sleep, diapers, temperature, medicines, vaccinations, and appointments, then show a concise summary during a clinic visit. The application supports web and installable PWA use from the same Expo codebase.

The visual direction is calm, warm, and practical rather than clinical or overly childish. The design follows mainstream iOS Human Interface Guidelines while being optimized for Android-first, one-handed, 9:16 portrait use. High-frequency actions are within comfortable thumb reach and use large, clearly labelled targets.

## Screen list

| Screen | Primary content and functionality |
|---|---|
| Welcome and setup | Explains the app’s non-diagnostic role, selects language, creates a child profile, and offers offline-only use or optional secure cloud sync. |
| Today | Shows the child’s name, a concise care snapshot, the next important reminder, and large quick-log actions for feeding, sleep, diapers, temperature, medicine, and more. |
| Log event sheet | Lets a caregiver record an event with time, relevant details, and a note. It can be opened from the Today screen with one hand. |
| Timeline | Displays the day’s care events chronologically and supports correcting or deleting an event. |
| Vaccines and visits | Shows vaccination and appointment records, a simple due-soon indicator, and a reminder setup flow. It does not make clinical claims or include an unverified schedule. |
| Clinic summary | Shows a shareable seven-day care summary designed for a caregiver to show at a clinic. |
| Care team | Manages caregiver sharing permissions and a concise handover summary. This remains local until a Supabase account is configured. |
| Learn and safety | Contains a clear app-safety statement and a short list of clinician-reviewed content placeholders that cannot be mistaken for diagnosis. |
| Settings | Manages language, child profile, notifications, cloud-sync status, data export/deletion, and privacy information. |
| First-run onboarding | Presents three warm, icon-led introduction screens before sign-in, with a progress indicator, a skip control, and language switching. |
| Optional sign-in | Appears only after onboarding and uses a secure email link for cloud sync and caregiver sharing, while keeping a clear offline continuation path. |
| Care dashboard | Highlights the next manually recorded vaccine or clinic visit, quick logs, recent care activity, seven-day feed/sleep counts, and recorded growth trend cards. |
| Structured quick log | Provides event presets plus custom text, editable date/time, temperature selection, reminder controls, and a growth-measurement entry form. |

## Key user flows

### Fast care logging

The caregiver opens Today, taps **Feed**, chooses breast/bottle/expressed milk, confirms the time, and returns to Today with a confirmation state. The same flow works for sleep, diaper, temperature, and medicine logs. The app saves first to the device and syncs later only if cloud sync is configured.

For a structured record, the caregiver can choose a common preset or write a custom description, select a date and time, choose a common temperature value where applicable, and add a source-labelled weight, height, or head-circumference measurement. Measurement cards are clearly described as recorded trends rather than clinical interpretations.

### Clinic visit preparation

The caregiver opens Clinic Summary, selects the last seven days, and shows or shares the generated summary. The summary reports entered events and does not provide a diagnosis or treatment suggestion.

The caregiver can select **Export PDF**. Android generates a local PDF and opens the device share sheet; the web version opens a print window, from which the caregiver can choose **Save as PDF**. Exported content remains a caregiver record, not an official clinical record.

### Vaccine and appointment reminder

The caregiver records a vaccine or appointment date. The app places a local reminder. Once the Supabase configuration and approved schedule are available, records can synchronize across the caregiver’s devices.

The Today dashboard only highlights the next **manually recorded** future vaccine or appointment. It does not calculate a vaccine schedule from a date of birth or characterize a record as due, overdue, or missed.

### Caregiver handover

The caregiver opens Care Team and views a text-first handover of the most recent feed, sleep, diaper, temperature, and medicine events. Future cloud sharing will be consent-based and revocable.

With Supabase configured and a user signed in, the child owner creates a time-limited, single-use viewer or editor code. The invited caregiver signs in, redeems the code, and accesses only the shared child’s records. The owner can revoke the membership at any time.

### First-run to optional sign-in

The user first sees a three-step introduction covering private care logging, clinic readiness, and caregiver-controlled sharing. On completion or skip, the app shows the optional email-link sign-in screen. The user can select **Continue without sign-in** and use the full offline log. Sign-in is required only for cloud synchronization and care-team sharing.

## Layout and interaction rules

The primary tab bar holds **Today**, **Timeline**, **Care**, and **Settings**. The Today screen has a large primary action cluster near the lower-middle portion of the screen, avoiding a floating element that could conflict with navigation. Content cards use strong spacing, 44px-plus tap targets, simple iconography, and text labels rather than icons alone.

Modal entry screens use sheets where appropriate. Screens with long content use a safe-area-aware scroll container. Buttons show a modest opacity or scale response, with haptic feedback on native platforms only. The design avoids dense charts and relies on readable timeline cards and summaries.

The updated onboarding and login experience takes high-level inspiration from the reference product’s warm localized progression, but uses Mero Nani Care’s own teal-and-mint identity, original icon, original English and Nepali copy, and no copied source code, image, or clinical text. The interface language is selected centrally; every primary label, action, safety statement, and clinic summary adapts to Nepali or English.

## Color choices

| Token | Color | Purpose |
|---|---|---|
| Primary | `#176B5C` deep teal | Primary buttons, active tabs, and navigation accents; calm and trustworthy. |
| Primary soft | `#DFF3EC` mint wash | Success states, quick-log backgrounds, and supportive panels. |
| Background | `#FAF8F4` warm ivory | Main screen background; reduces the cold appearance of a medical tool. |
| Surface | `#FFFFFF` white | Cards and modal sheets. |
| Ink | `#1F2A28` charcoal green | Primary text. |
| Muted | `#68746F` soft slate | Secondary text and supporting labels. |
| Safety | `#B9503C` brick | Urgent / attention states only; never used as a default accent. |
| Reminder | `#B77B18` warm amber | Upcoming reminder and warning context. |

## Accessibility and safety

The app uses explicit text labels, concise Nepali/English copy, large controls, and strong contrast. It must work without an account, network connection, or private device. The UI clearly states that logs and summaries do not replace a qualified health worker. Future health education and reminder schedules must be clinically reviewed and versioned before being presented as local guidance.
