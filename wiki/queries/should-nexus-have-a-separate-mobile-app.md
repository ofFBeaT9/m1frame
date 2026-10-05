---
title: Should NEXUS Have a Separate Mobile App
tags:
- nexus
- mobile
- architecture
- query
- decision
related:
- '[[NEXUS Clinical Intelligence Platform]]'
- '[[Responsive Shell Pattern]]'
- '[[Safety-Critical Visibility]]'
- '[[NEXUS Mobile Cycle]]'
created: '2026-06-24'
sources:
- studies/nexus-mobile
page_type: query
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Should NEXUS Have a Separate Mobile App?

**Question.** To get NEXUS onto phones, do we build a separate native / React-Native app, or make the existing web
app responsive?

**Answer: one responsive web codebase. Do NOT fork a second app.**

**Why.** The platform's safety logic (RBAC, NEWS2, CPOE, audit) lives in the server and a shared React data layer,
and the [[NEXUS Clinical Intelligence Platform]]'s entire thesis is that *no safety layer may drift*. A separate
mobile app would duplicate — and inevitably drift — exactly those surfaces. Responsive adaptation keeps one source
of truth, ships immediately, and is installable as a PWA for an app-like home-screen launch.

**How.** The [[Responsive Shell Pattern]] (drawer below `lg`, static sidebar above, single nav source), constrained
by [[Safety-Critical Visibility]]. Delivered and proven in the [[NEXUS Mobile Cycle]].

**When would a native app win?** Only if NEXUS needed device capabilities the web can't reach well — barcode/NFC
medication scanning hardware, deep background notifications, or offline-first bedside use beyond a service worker.
None are in current scope; revisit if barcode-at-bedside becomes a hard requirement.
