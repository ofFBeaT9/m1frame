---
title: Objective-Subjective Gate Fusion
tags:
- qa-gate
- measurement
- governance
- method
related: []
created: '2026-08-14'
sources:
- studies/m1frame-modules-sentrux-skillopt
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Objective-Subjective Gate Fusion

An LLM council scores a run by **argument**. A static analyser scores the artefact
by **measurement**. Both are 0-to-something scales, so they can be put side by
side — but the interesting question is not how to combine them. It is **who wins
when they disagree.**

## The three available policies

| Policy | Behaviour | Failure mode |
|---|---|---|
| **Enforce** | harsher of the two verdicts wins | installing a binary silently changes the meaning of every existing run |
| **Advisory** | measurement reported, judgement stands | a reading nobody looks at is a placebo |
| **Averaged** | blend the scores | produces a number that means nothing; hides the disagreement that was the signal |

Averaging is the trap. The whole value of two independent estimators is that their
*divergence* is information; averaging destroys exactly that.

## The rule that survived review

**Advisory must mean reported-but-not-applied, in both directions.**

The tempting halfway house — "the sensor can't worsen a verdict, but a good score
may improve one" — is worse than either pure policy. It lets a code metric overrule
deliberation upward, which is the direction nobody asked for and nobody audits. A
gate that can only be pushed one way by an unaudited input is not advisory; it is a
one-way ratchet.

So: `enforce=false` ⇒ the council's verdict is returned unchanged, with the
measurement attached. `enforce=true` ⇒ opt-in veto. The verdict object always
carries both scores and a `basis` field (`fused` / `council-only` / `sensor-only`)
so a reader can tell which inputs existed.

## The failure this design invites

Advisory-by-default is correct **and** it is how a measurement becomes theatre: if
nothing surfaces the reading and nothing consumes it, you have shipped a settings
page. The countermeasure is not to enable enforcement — it is to make the reading
appear where humans already look. Emit it as an event at the gate, in the run
record, and in the UI. A measurement's value is proportional to how hard it is to
avoid seeing.

## Corollary: an absent sensor must be inert

If the tool isn't installed, the verdict must be identical to the no-sensor case —
`basis: council-only` — even under `enforce=true`. Absence is not evidence of bad
structure, and a gate that fails closed on a missing optional dependency will be
turned off by the first person it inconveniences.
