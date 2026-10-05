---
title: Safety-Critical Visibility
tags:
- safety
- clinical
- ux
- mobile
- accessibility
related:
- '[[NEXUS Mobile Cycle]]'
- '[[Responsive Shell Pattern]]'
- '[[NEXUS Clinical Intelligence Platform]]'
created: '2026-06-24'
sources:
- studies/nexus-mobile
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Safety-Critical Visibility

When you compress a UI for small screens, the cheapest move is to sweep everything into a menu. For safety-critical
software, some elements must **never** go behind a tap.

**Rule.** Controls and context whose absence could cause harm stay visible at *every* breakpoint:
- **Emergency actions** (e.g. NEXUS's Code Blue) — reachable in one tap, always.
- **Status that changes decisions** (AI-online vs degraded, alert counts, NEWS2 band, allergy banners).
- **"Who am I"** — the acting clinician's identity. Hiding it behind a hamburger lets a high-stakes action (a
  medication administration) happen with no visible confirmation of the logged-in user. In the [[NEXUS Mobile Cycle]]
  the council and red-team converged on this: the fix was a persistent identity chip in the mobile header.

**What may move into the menu.** Navigation, settings, demo/role tooling, logout — anything whose delay-by-one-tap
carries no clinical risk.

**Honest scope.** Visibility ≠ integrity. Showing *who* you are does not by itself bind an action's attribution to
the session (free-text witness/administering fields remain a separate, deeper fix). Don't oversell the chip.

A companion to the [[Responsive Shell Pattern]]: the pattern says *how* to collapse the shell; this concept says
*what you are not allowed to collapse*. Both grounded in [[NEXUS Clinical Intelligence Platform]].
