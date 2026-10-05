---
title: Text-Space Optimization
tags:
- skill-learning
- optimization
- agents
- method
related:
- '[[Microsoft SkillOpt]]'
created: '2026-08-14'
sources:
- studies/m1frame-modules-sentrux-skillopt
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Text-Space Optimization

Optimising the **prompt/skill document** instead of the weights. The document is
the parameter vector; bounded edits are the step; a held-out score is the
objective; accept-on-improvement is the update rule.

Nothing about the mechanic requires an LLM. It is hill-climbing over strings, and
it works with any scorer — which is why a dependency-free implementation is
legitimate, and why the honest description of one is *"the accept-on-improvement
loop"*, not *"SkillOpt"*. See [[Microsoft SkillOpt]] for the reference system.

## The properties worth engineering

- **Bounded edits.** `add` / `delete` / `replace` over sentence-sized units. An
  unbounded rewrite is not a step, it is a resample, and it cannot be attributed.
- **Strict improvement only.** Accept on `>`, never `>=`. Accepting ties lets the
  document drift indefinitely at equal score, which destroys reproducibility.
- **Seeded RNG, never the global one.** Other code reseeds `random`; an optimiser
  that shares it is not reproducible in situ.
- **Monotone guarantee.** Never return a document scoring below the input *under
  the same scorer*. Stated without that clause the claim is unfalsifiable, because
  a different or stochastic scorer can always contradict it.

## The failure mode that makes it a placebo

**The candidate pool must be able to satisfy the scorer.**

If edits splice in generic phrases while the objective rewards run-specific terms,
every candidate is rejected, `accepted` is always 0, and the optimiser reports
success while never changing anything. This is not hypothetical — it is what
happens when you wire a keyword scorer built from the goal to an optimiser carrying
a fixed, generic phrase list.

The fix is to draw candidates from **the run's own material** (the refined answer,
the verdict summary), so the search has something relevant to find. An optimiser is
only as good as its move set, and a move set that cannot reach the objective is a
progress bar.
