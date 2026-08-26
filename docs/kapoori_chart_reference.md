# Kapoori Ka chart and vaccine reference review

**Repository reviewed:** `acdcpc/kapoori-ka` at commit `49087410617fd89391c99ebe79d52628a7356328`.

## Patterns adapted

| Reference pattern | Mero Nani Care adaptation |
|---|---|
| Localized measurement form with optional height | Add a caregiver-entered growth record with weight, height, recorded time, source, and note. |
| A clear latest-measurement card and short history | Add trend charts and a concise table of recent measurements to the home view and clinic PDF. |
| Pill-style metric selector | Use an original Mero Nani Care segmented control to switch between recorded weight and recorded height trends. |
| Vaccine card with date/status grouping | Show only user-recorded vaccine and appointment dates, ordered by date, with a clinic-confirmation statement. |
| Date-aware care records | Make quick-log time editable and retain the precise timestamp in summaries. |

## Deliberate exclusions

Mero Nani Care will not copy Kapoori Ka code, visual assets, text, growth datasets, WHO percentile curves, vaccine-schedule calculations, clinical labels, warning thresholds, diagnosis language, BMI classification, or height prediction. Until a Nepal clinical reviewer approves a local content source, the product will present **recorded measurements and records only**, not normal/abnormal judgments or inferred due dates.

## Implementation implications

The chart layer uses only caregiver-entered values. It supports a visual line trend when two or more measurements exist and an empty state otherwise. PDF exports include recorded growth, feeding, and sleep breakdowns with the existing non-diagnostic safety statement. Vaccine dashboard cards use the upcoming manually recorded appointment or vaccine event; they do not calculate a national schedule from the child’s birth date.
