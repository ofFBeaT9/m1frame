---
title: MDE Does Not Bound A Biased Pool
tags:
- methodology
- evaluation
- statistics
- sampling
- failure-mode
- cell-tracking
related:
- '[[Minimum Detectable Effect Gate]]'
- '[[Biohub Cell Tracking Competition]]'
- '[[The Verdict That Was Two Knobs]]'
- '[[Compare Only Artifacts Made The Same Way]]'
- '[[Contamination Confounded With Batch]]'
created: '2026-09-03'
sources:
- biohub-finalrun-cycle
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# MDE Does Not Bound A Biased Pool

A minimum detectable effect says how much of the measured difference could be **sampling
noise**. It says nothing at all about whether the sample is the right one. Clearing the MDE
by a factor of three therefore licenses "this is not noise" — and licenses nothing else.

This is the qualification [[Minimum Detectable Effect Gate]] needs. The gate is still right:
an effect below the MDE is not a result. But an effect *above* the MDE is only a result about
**the pool you measured**, and a small pool is usually small because someone chose it.

## The case

In [[Biohub Cell Tracking Competition]] a fine-tuned checkpoint was screened on a 22-video
pool, then confirmed on the full 199 (the same audit as
[[The Verdict That Was Two Knobs]], which found a second, independent defect in the
confirmation itself):

| pool | videos | edge_J delta |
|---|---|---|
| `v22` | 22 | **+0.0225** |
| the 20 videos that received no gradient, **solver-matched** | 20 | **+0.0008** |

`v22`'s own MDE is 0.0077, so +0.0225 cleared it by **2.9×** and was recorded as resolved. On
the larger, gradient-free pool the same checkpoint is a **null**: +0.0008, an eighth of the
effect and nowhere near any pool's MDE.

*(The larger pool first read −0.0018 and −0.0021, which is what this page quoted in its first
draft. Those figures were themselves confounded — the two sides had been solved with different
ILP weights, see [[Compare Only Artifacts Made The Same Way]] — and quoting them here would
have been this page committing the failure its sibling page describes. The matched numbers are
used instead. The conclusion is unchanged and slightly weaker: `v22` overstated a null by
**28×**, rather than inverting a sign.)*

The project had written its screening protocol on exactly this reasoning: *"that was a small
effect fighting v22's MDE; this one is 3× that MDE, so v22 can resolve checkpoint-sized
effects."* The premise is sound, the conclusion does not follow, and the sentence was
retracted the day the confirmation landed.

### A third instance, with every confound removed

The same study later re-solved **both** sides from scratch at a matched detection threshold,
matched augmentation and matched solver weights, and compared a 20-video pool against the full
199:

| pool | videos | edge_J |
|---|---|---|
| val20 | 20 | **+0.0013** |
| full199 | 199 | **−0.0021** |

Neither clears its own MDE, so both are nulls and there is no contradiction in the statistics.
But the small pool pointed the **opposite way** for the third time in one study, and this time
nothing else differed — no solver mismatch, no dump mismatch. The disagreement is the pools.

That is the cleanest form of the point: **a small pool's error bar describes its own spread,
not its distance from the population.** When the two pools are nested and the small one is a
deterministic stride of the large one, the sign of a sub-MDE effect on the small one carries
no information at all.

## Why it happens

Sampling noise and sample bias are different quantities and only one of them is estimated.

* **Noise** shrinks as `1/√n` and the MDE measures it. Resampling *within* the pool can only
  ever tell you about the pool's own spread.
* **Bias** is the gap between the pool and the population, and it does **not shrink with more
  resamples of the same pool.** No bootstrap over 22 videos can detect that those 22 are
  unrepresentative, because the bootstrap's universe *is* those 22.

A 22-video pool is not a random draw; it exists because someone picked 22 videos that were
cheap, available, or interesting. Whatever made them convenient is a selection rule, and a
selection rule is a bias with no entry in the error bar. In this case the pool was also
scored at a much lower absolute level (0.8255 vs 0.9244), which is itself a signal that it is
not a miniature of the population — it is a harder, different one. Compare
[[Contamination Confounded With Batch]], where the "clean" subset turned out to be one
acquisition batch.

## The rule

1. **Quote the MDE, and separately justify the pool.** Two claims, two arguments. "It cleared
   the MDE" is half an answer.
2. **A screening pool may rank, never conclude** — and once it has overstated a null by an
   order of magnitude, it may not even rank. Retire it rather than adding a caveat.
3. **Prefer a pool defined by a property, not by convenience.** "The 71 videos that received
   no gradient" is a definition that survives scrutiny; "the 22 we had solved" is not.
4. **The cheapest bias check is a partition.** Split the full pool by every grouping variable
   you have — batch, session, specimen, annotator, date, train/held-out — and see whether the
   effect holds in each. That costs no new compute when the full pool is already scored.

## The trap this sets

Small pools are used *because* they are fast, and the speed is real: the 22-video screen cost
45 minutes against several hours. The temptation is to treat the fast pool as the full pool
with wider error bars. It is not. It is a **different measurement** whose error bars happen to
be wider, and the difference between those two descriptions is a checkpoint promoted in the
wrong direction.
