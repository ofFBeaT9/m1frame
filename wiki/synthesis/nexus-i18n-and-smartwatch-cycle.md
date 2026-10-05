---
title: NEXUS i18n and Smartwatch Cycle
tags:
- nexus
- i18n
- persian
- smartwatch
- m1frame
- hardening
related:
- '[[m1frame]]'
- '[[NEXUS Clinical Intelligence Platform]]'
- '[[Clinical i18n and RTL]]'
- '[[Cloud Device Sync]]'
- '[[Should NEXUS Auto-Translate Clinical Content]]'
created: '2026-06-24'
sources:
- studies/nexus-i18n
page_type: synthesis
confidence: low
evidence_status: legacy provenance requires source ingest
---

# NEXUS i18n and Smartwatch Cycle

An [[m1frame]] 7-pillar cycle (2026-06-24) on the [[NEXUS Clinical Intelligence Platform]]: a Persian/فارسی UI with
RTL, smartwatch/cloud sync + a commercial device catalog, a full verification pass, and a README upgrade.

**What shipped.**
- **Bilingual UI** (English + Persian) via a dep-free i18n layer (`{en,fa}` dict, `useT` fallback, persisted lang
  store that sets `dir=rtl`), a language switcher in the clinician header, portal, and login — following
  [[Clinical i18n and RTL]]: chrome translated, **clinical content kept in source** (a safety boundary), numeric
  vitals wrapped `dir="ltr"` with pinned date locales.
- **Smartwatch sync** ([[Cloud Device Sync]]): `transport:"cloud"` + a `connectorService.syncDevice` that pulls
  bounded mock-provider samples through the device pipeline; a "☁ Sync now" button; a catalogue of common commercial
  devices (Apple Watch/Fitbit/Garmin/Dexcom/Omron/…).

**What the council changed.** Two specialists (i18n-rtl, device-sync) + a red-team (verdict CONCERNS) folded REAL
blockers: (B1) clinical values could **bidi-mirror** under RTL → `dir="ltr"` on metrics/timestamps; (B2) unpinned
`toLocaleString` could flip to a **Jalali** calendar → pinned `en-US`; (B3) "spotless" was an **overclaim** →
reported honestly (no web unit coverage; chrome-only translation); (B4) sync alerting was **untested** → added a
no-flood assertion + documented that critical alerting rides the shared ingest path.

**Verdict / honesty.** "Smartwatch sync" is real as a *path* but uses a **mock provider** (real OAuth is the seam).
Coverage is a **catalog + connectors**, not "every device." The app is **well-verified** (179 server tests + a
13-check browser run, 0 console errors) — not absolutely "spotless": there's no automated web/RTL/i18n unit suite,
and only the chrome is translated.

**Proof.** server `tsc` clean; **179 tests**; web `tsc`+build clean; headless Chrome **13/13**, 0 console errors;
Persian/RTL screenshot shows the safety boundary holding. No clinical-logic changed.

**Deferred (documented).** Partial-NEWS2 board indicator; alert dedup; real vendor OAuth; print-view RTL; full app
translation; a CI lint guard for the clinical-string boundary; a `web` test runner. See
[[Should NEXUS Auto-Translate Clinical Content]].
