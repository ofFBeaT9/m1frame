---
title: The Blend That Never Arrived
tags:
- defects
- code-reading
- seam-defects
- ranking
- competition
related:
- '[[Rank On The Measured Mode]]'
- '[[Biohub Cell Tracking Competition]]'
- '[[Seam Defects]]'
created: '2026-08-22'
sources:
- biohub-lobo-transfer
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# The Blend That Never Arrived

A parameter can be fully wired — declared in the config, exposed on the command line,
documented, applied to the right variable at the right moment — and still be **dead**,
because a later stage in the same function *recomputes* the variable it wrote to.

The knob exists. The help text is accurate. The value is applied. And then it is
overwritten, and no test notices, because every test asserts on the *output* of the
pipeline and the output is simply the un-blended one.

## The shape

```python
    # stage 1: blend a learned score into the ranking
    if cfg.prob_weight:
        s["rank_key"] -= cfg.prob_weight * prob

    # stage 2: re-rank on a different shape of the same geometry
    if centred:
        got = _recentre(got, cfg.top_k)      # <- s["rank_key"] = asym + 0.02*|sep - m|
```

`_recentre` **assigns** `rank_key` rather than adjusting it. Everything stage 1
subtracted is gone one line later.

## Why it survives review

Three properties, all of which read as good practice:

1. **The stages are individually correct.** Blending into a rank is right. Re-ranking on
   the measured mode is right (see [[Rank On The Measured Mode]]). Neither is wrong; the
   *order* is.
2. **The failure is silent and directionally invisible.** A dead blend produces the
   geometric result, which is a plausible number, not a crash or an outlier.
3. **The neighbouring knob works.** In the instance, the hard gates `min_fork_prob` and
   `min_mitosis_prob` were unaffected — they `continue` out of the candidate list rather
   than adjusting a number the next stage clobbers. So "the probability machinery works"
   was true, tested, and misleading.

## The instance

[[Biohub Cell Tracking Competition]], `gen4/lineage/geff_divide.py:443`. Under
`rank_mode="centred"` — the mode used by **every registered run in the project** —
`prob_weight` and the newly-added `mitosis_weight` were both dead. A whole planned
sweep of the blend axis would have measured nothing and reported a clean null.

Nothing already measured turned out to be wrong, and only because of property 3: every
swept configuration happened to use the gates rather than the blends. That is luck, not
design.

Found by an agent **reading the file**, not by any test.

## The repair, and the guard

Accumulate the adjustment into its own key and re-apply it after the recomputation, so a
blend means the same thing in both modes:

```python
    s["rank_bonus"] = s.get("rank_bonus", 0.0) + b
    s["rank_key"]  -= b
    ...
    s["rank_key"] = geometry(s) - s.get("rank_bonus", 0.0)
```

Then assert the property that failed, in **both** modes: a non-zero weight must move
`rank_key` by exactly `weight * score` on a scored item and by exactly zero on an
unscored one. A test that only checks "the flag is accepted" would have passed
throughout.

## The general rule

**A value written before a recomputation is not written.** When one function both
adjusts and reassigns the same field, the last assignment is the whole function. Grep
for every write to a field before trusting any of them — the same lesson as
[[Seam Defects]] #12, *grep gives you a body, not a guard*, applied to data flow rather
than control flow.
