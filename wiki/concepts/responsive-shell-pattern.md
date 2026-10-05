---
title: Responsive Shell Pattern
tags:
- responsive
- mobile
- frontend
- tailwind
- ux
related:
- '[[NEXUS Clinical Intelligence Platform]]'
- '[[Safety-Critical Visibility]]'
- '[[NEXUS Mobile Cycle]]'
created: '2026-06-24'
sources:
- studies/nexus-mobile
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Responsive Shell Pattern

Make one app serve phone-to-wall by adapting the **application shell** (the persistent nav + top bar) at a single
breakpoint seam, rather than forking a second codebase.

**The seam.** Pick one breakpoint (here Tailwind `lg` = 1024 px). Below it: an **off-canvas drawer** toggled by a
hamburger, with a backdrop, closing on tap / route-change / Escape. Above it: the original static sidebar.

**One nav source.** The drawer and the desktop rail render from a *single* `NavItems` component, so navigation can
never drift between form factors — the same anti-drift discipline the host app applies to its safety layers
(see [[NEXUS Clinical Intelligence Platform]]).

**Don't forget the off-canvas a11y.** A closed off-canvas panel is the classic trap: it's translated off-screen but
its links stay keyboard-focusable. Mark the closed panel `inert` (unfocusable + hidden to assistive tech), lock body
scroll while open, and move focus in on open / return it to the trigger on close.

**Where content already reflows**, the shell is usually the real blocker: per-page responsive grids (`md:`/`lg:`)
mean columns stack fine, but an always-on fixed sidebar still eats a phone screen. Fix the shell first.

This pattern is most valuable when [[Safety-Critical Visibility]] forbids hiding everything behind the menu — some
controls must stay in the bar at every breakpoint. Applied in the [[NEXUS Mobile Cycle]].
