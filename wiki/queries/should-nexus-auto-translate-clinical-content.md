---
title: Should NEXUS Auto-Translate Clinical Content
tags:
- i18n
- safety
- translation
- query
- decision
related:
- '[[Clinical i18n and RTL]]'
- '[[NEXUS i18n and Smartwatch Cycle]]'
created: '2026-06-24'
sources:
- studies/nexus-i18n
page_type: query
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Should NEXUS Auto-Translate Clinical Content?

**Question.** When adding a Persian UI, should the app machine-translate *everything* — including drug names, doses,
NEWS2/qSOFA wording, calculator names, protocols, allergies?

**Answer: No. Translate the UI chrome; never machine-translate clinical content.**

**Why.** Clinical text is safety-critical. A mistranslated dose, route, contraindication, or score label can directly
harm a patient, and machine translation of medical terminology is error-prone and unreviewed. The cost of a wrong
clinical translation vastly outweighs the convenience.

**What to do instead.**
- Translate **chrome**: navigation, headers, buttons, status words, login, the Devices surface.
- Keep **clinical content in its authored language**, and show a visible note that professional clinical translation
  is required before clinical strings are localized.
- For RTL, wrap numeric clinical values (`120/80`, `SpO₂ 94`) in `dir="ltr"` and pin date locales so they can't
  bidi-mirror or flip calendars — see [[Clinical i18n and RTL]].

**When would full clinical translation be OK?** Only with a **professionally reviewed, clinically validated** medical
translation (ideally with terminology governance), not an LLM/dictionary pass. Until then, chrome-only is the safe
default. Delivered this way in the [[NEXUS i18n and Smartwatch Cycle]].
