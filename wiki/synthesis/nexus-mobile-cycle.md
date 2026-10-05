---
title: NEXUS Mobile Cycle
tags:
- nexus
- mobile
- m1frame
- bmad
- synthesis
- council
related:
- '[[m1frame]]'
- '[[NEXUS Clinical Intelligence Platform]]'
- '[[Should NEXUS Have a Separate Mobile App]]'
- '[[Responsive Shell Pattern]]'
- '[[Safety-Critical Visibility]]'
created: '2026-06-24'
sources:
- studies/nexus-mobile
page_type: synthesis
confidence: low
evidence_status: legacy provenance requires source ingest
---

# NEXUS Mobile Cycle

A full [[m1frame]] 7-pillar cycle (2026-06-24) that added a mobile experience to the
[[NEXUS Clinical Intelligence Platform]] alongside its desktop version, plus a gap-fill pass.

**Verdict.** Ship **one responsive codebase**, not a second app (see [[Should NEXUS Have a Separate Mobile App]]).
The clinician shell was the blocker — pages already used responsive grids, but an always-on fixed sidebar and an
overflowing top bar broke phones. Applied the [[Responsive Shell Pattern]] (off-canvas drawer below `lg`, static
sidebar above, one shared nav source) under the constraint of [[Safety-Critical Visibility]] (Code Blue + AI status +
clinician identity stay in the header at all widths). Plus: horizontal-scroll wrappers on dense tables, a fitting
login card, wrapping context bars, and an installable **PWA** manifest.

**What the council changed.** Three specialist agents + one red-team attacked the build. Convergent finding: hiding
the clinician's identity behind the hamburger was both the top UX and top *safety* issue → folded a persistent
**identity chip**. The red-team's three REAL blockers were all fixed, not caveated: (1) MAR Administer/Hold buttons
bumped to ≥44 px tap targets; (2) the "149 tests" claim re-scoped honestly as *server-only* (frontend has no test
runner yet); (3) the a11y fix nailed down — closed drawer made `inert`, body-scroll-lock keyed to state, focus moved
on open / returned on close.

**Proof.** `web` typecheck + `vite build` clean; **149/149 server tests** still pass (server untouched); a committed
headless-Chrome script asserts **20/20** behaviors with **0 console errors** across 390 px and 1440 px.

**Deferred (honest gap list).** A `web` test runner + CI; full MAR/Orders/Triage mobile redesign; session-bound MAR
attribution; service-worker offline + PNG icons; full focus-trap. Lesson reinforced: *one independent red-team beats
ten agreeable agents; fix, don't caveat.*
