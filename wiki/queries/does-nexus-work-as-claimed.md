---
title: Does NEXUS Work As Claimed
tags:
- nexus
- verification
- query
- redteam
related:
- '[[NEXUS Clinical Intelligence Platform]]'
- '[[Age-Validated Scoring]]'
- '[[NEXUS Deep-Dive Audit]]'
created: '2026-06-25'
sources:
- studies/nexus-deepdive
page_type: query
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Does NEXUS Work As Claimed?

**Question.** After three feature cycles, does the [[NEXUS Clinical Intelligence Platform]] actually do everything its
README/docs claim — verified by a heavy red team checking every corner?

**Answer: Yes, substantially — with two real bugs the red team found and we fixed.**

- The **safety-critical core is real and test-backed**: RBAC enforced at the server (not just UI), CPOE safety stops,
  MAR two-person + scan, labs critical alerting + HL7, WORM audit chain (re-verified on load), per-user Ed25519
  e-signatures, FHIR `$everything` (all 7 resource types), notes/consent/triage/beds, devices→vitals pipeline, OKF,
  mock smartwatch sync, mobile/RTL i18n with zero clinical-term leakage and server-side portal identity.
- The deep dive caught **two REAL code bugs** (not vaporware, not doc-only): NEWS2/qSOFA were applied to children
  and a critical vital was alerted as merely "warning" — both fixed and regression-tested (see
  [[Age-Validated Scoring]] and the [[NEXUS Deep-Dive Audit]]).

**Honest caveats (documented, not hidden).** There is **no web unit-test suite** (server has 186 tests; the frontend
is proven by a committed headless-Chrome audit). Smartwatch sync uses a **mock** provider (real OAuth is the seam).
Only the UI **chrome** is translated. The 30-minute lab escalation is a **lazy sweep**, not a background timer. These
are stated plainly in the README.

**Verdict.** Trustworthy as a *demo / reference implementation* of the safety spine; the new README states exactly
what is production-grade vs scaffolded.
