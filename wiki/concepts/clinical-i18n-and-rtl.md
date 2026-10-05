---
title: Clinical i18n and RTL
tags:
- i18n
- rtl
- persian
- localization
- safety
related:
- '[[NEXUS i18n and Smartwatch Cycle]]'
- '[[NEXUS Clinical Intelligence Platform]]'
- '[[Safety-Critical Visibility]]'
created: '2026-06-24'
sources:
- studies/nexus-i18n
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Clinical i18n and RTL

Localizing a *clinical* app is not just string-swapping — two rules dominate, both safety-driven.

**Rule 1 — translate the chrome, not the medicine.** Auto-translating drug names, doses/routes, NEWS2/qSOFA wording,
calculator names, or protocol text is a patient-safety hazard (a mistranslated dose can harm). So only **UI chrome**
(navigation, headers, buttons, status words, the Devices surface, login) enters the translation dictionary; clinical
content stays in its authored language, with a banner saying professional clinical translation is required. The
boundary is a *policy* (today a code comment + review) — a CI lint guard is the next-cycle hardening.

**Rule 2 — RTL must not mirror numbers.** Setting `dir="rtl"` (for Persian/فارسی) lets the browser handle text flow
and reading order, and a flex shell reverses for free. But mixed LTR clinical data — `120/80`, `SpO₂ 94`, dates —
will **bidi-mirror** inside an RTL context. Wrap tabular/numeric clinical values in `dir="ltr"` and **pin date
locales** (e.g. `toLocaleString("en-US")`) so an `fa-IR` browser can't silently render a Jalali calendar on a
clinical timestamp. Western numerals for vitals are a deliberate safety choice.

**Mechanics (dep-free).** A flat `{en, fa}` dictionary + a `useT()` hook (fallback `fa → en → key`, so a missing
Persian string never blanks the UI) + a persisted language store that sets `<html lang/dir>`. See the
[[NEXUS i18n and Smartwatch Cycle]] on the [[NEXUS Clinical Intelligence Platform]]; this is the UI sibling of
[[Safety-Critical Visibility]] — what you may translate vs what you must not.
