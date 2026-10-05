---
title: Age-Validated Scoring
tags:
- safety
- news2
- qsofa
- pediatric
- clinical
related:
- '[[NEXUS Deep-Dive Audit]]'
- '[[NEXUS Clinical Intelligence Platform]]'
- '[[Device-to-Vitals Pipeline]]'
created: '2026-06-25'
sources:
- studies/nexus-deepdive
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Age-Validated Scoring

A clinical-safety rule surfaced by a deep-dive red team: **an aggregate clinical score is only valid for the
population it was validated on — applying it outside that population, then *acting* on it, is a patient-safety bug.**

**The case.** NEWS2 (RCP 2017) and qSOFA (Sepsis-3) are **adult-validated** scores. NEXUS computed them for *every*
patient — including neonatal/infant/pediatric — and raised a `severity:"critical"` "Surviving Sepsis Bundle" page
off a qSOFA computed with adult thresholds for a child. The pediatric equivalent (PEWS) is a different instrument;
silently reusing the adult score and paging on it is wrong, even though each individual number "computed fine."

**The fix pattern (gate the action, keep the age-appropriate net):**
- **Gate the aggregate-score alerts** to the validated population (`adult`/`geriatric`).
- Keep the **age-adjusted single-parameter** safety net for everyone — NEXUS's per-vital critical flags use the
  patient category (`flagFor(param, value, category)`), so a child still gets a *critical* alert on an out-of-range
  vital; they just don't get the adult *aggregate* page.
- **Don't "fix" it in prose.** Correcting the README claim ("NEWS2 is age-aware") without changing the running
  system would leave children mis-scored — the doc-fix-only disposition was the trap the red team rejected.

**Corollary — severity must match the finding.** A related bug: a value flagged `"critical"` was raised as a
`"warning"` alert, silently demoting a critical vital for any consumer sorting by severity. The fix is the field, not
the message.

See the [[NEXUS Deep-Dive Audit]] on the [[NEXUS Clinical Intelligence Platform]]; the single-parameter net is part
of the [[Device-to-Vitals Pipeline]] (validate by possibility, alert by age-appropriate range).
