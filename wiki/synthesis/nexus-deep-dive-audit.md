---
title: NEXUS Deep-Dive Audit
tags:
- nexus
- verification
- redteam
- m1frame
- safety
related:
- '[[m1frame]]'
- '[[NEXUS Clinical Intelligence Platform]]'
- '[[Age-Validated Scoring]]'
- '[[Does NEXUS Work As Claimed]]'
created: '2026-06-25'
sources:
- studies/nexus-deepdive
page_type: synthesis
confidence: low
evidence_status: legacy provenance requires source ingest
---

# NEXUS Deep-Dive Audit

An [[m1frame]] 7-pillar cycle (2026-06-25) that added **no features** — it verified the whole
[[NEXUS Clinical Intelligence Platform]] against its own claims with a **heavy multi-agent red team**, fixed what was
real, and produced a brand-new accurate README. (Context: the mobile + device PRs were already merged to `main`; the
v1.6 i18n/smartwatch work + this audit consolidate into one PR.)

**Method.** A multi-role API/RBAC + UI audit (every demo role; RBAC enforced at the *server*, not just React guards;
0 console errors) + **four specialist auditors** (safety-spine; CPOE/MAR/labs; trust/record/interop; frontend/
devices/i18n/portal), each scoring every claim Verified / Partial / Gap with file evidence, then **one red-team**
attacking the synthesis.

**Result.** The safety-critical core is **real and test-backed** — no broad vaporware. Most "Partial" findings were
doc-accuracy. The red team caught **two REAL code bugs I had under-classified as doc fixes**, and was right:
1. **NEWS2/qSOFA applied to children** — adult aggregate scores were computed + paged (critical sepsis bundle) for
   pediatric/neonatal patients. Fixed by gating the aggregate alerts to adult/geriatric while keeping the
   age-adjusted single-parameter critical net for all ages (see [[Age-Validated Scoring]]).
2. **Critical vital demoted to "warning"** — `flagFor` returned `critical` but the alert was raised `severity:
   "warning"`. Fixed to `critical`.
Both regression-tested.

**Doc-accuracy corrected in the new README (honest, not hidden):** RBAC — the permission matrix drives the Express
middleware + React guards; the data layer is the RLS choke-point via `authorizePatientAccess` (care-team / own /
Code-Blue + `ROLE_PRIVILEGE`), not the literal matrix. The "30-minute escalation" is a **deterministic lazy sweep**
(runs on lab reads / an explicit endpoint, not a background timer). Smartwatch sync uses a **mock** provider. Only UI
chrome is translated. There is **no web unit-test suite** (server has 186).

**Proof.** server `tsc` clean; **186 tests** (179 + 7 new regression incl. pediatric gating, severity, Code Blue
extend/end); web `tsc`+build clean; multi-role audit 20/20, 0 console errors. Answers [[Does NEXUS Work As Claimed]].
