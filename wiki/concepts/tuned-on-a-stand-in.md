---
title: Tuned On A Stand-In
tags:
- methodology
- evaluation
- calibration
- experiment-design
- cell-tracking
related:
- '[[Calibrated Detector Stand-In]]'
- '[[Measure The Mediator]]'
- '[[Seam Defects]]'
- '[[The Guard That Cannot Fail]]'
created: '2026-08-16'
sources:
- gen4-project-handoff
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Tuned On A Stand-In

A parameter chosen against a substitute for the real system is a measurement of
the substitute. This is obvious stated plainly and invisible in practice,
because the substitute exists precisely so that work can proceed before the real
system is available — and nothing about a registered result says which one
produced it.

## The instance

The Gen-4 pipeline kept an append-only experiment ledger with a hard rule: a
number without an id did not happen. Thirty-three rows, every field logged,
`judge` refusing to compare across splits. It worked exactly as designed and
still concealed this:

| rows | detector | what they decided |
|---|---|---|
| `G4-000` | det01 checkpoint | one baseline |
| `G4-001` … `G4-031` | **synthetic stand-in over GT geometry** | link gate, kNN, bridge radius, division rank — i.e. the entire selected config |
| `G4-032` | det03 checkpoint | the first real measurement in 31 experiments |

The [[Calibrated Detector Stand-In]] was honest about being a stand-in — it was
calibrated to det03's measured recall and localisation error, its rows were
tagged `model="synthetic-*"`, and the harness refused to judge across splits. It
was still a detector with **perfect recall and zero localisation error** on
every cell it did emit, and the parameters fitted to it were carried forward
into `configs/selected.json` as though they were properties of the pipeline.

## Why the guardrails did not catch it

Each individual guardrail was working:

- the rows were tagged, so nobody *lied* about the provenance;
- the split identity differed, so the judge never cross-ruled;
- the run sheet even warned that the real optimum would differ.

What was missing is that **the provenance was recorded where results are
written, not where they are consumed**. A per-epoch training curve reads a
config file. A config file has no split identity and no `model="synthetic-*"`
tag. By the time the parameter reaches the place it changes a decision, every
marker that it was provisional has been stripped.

## The fix that generalises

Not "be careful" and not "add a comment". Make the *consumer* report the
provenance at the moment of use:

```python
def selected_config() -> tuple[Path, str]:
    """-> (path, provenance)."""
    if real.exists():
        return real, "tuned on REAL detections"
    if sel.exists():
        return sel, "tuned on the SYNTHETIC stand-in — run prerun_sweep --real"
    return sel, "missing; using defaults"
```

and print it into the training log, unconditionally, every run. The next person
to read a score curve is told what produced it without having to go looking.

## The corollary about cost

The reason a stand-in gets used for 31 experiments is that the real thing is
expensive. So the durable fix is usually to make the real thing cheap enough
that the stand-in stops being tempting. Here that was a detection cache: the
detector accounted for 316 s of a 381 s run and **no linking parameter can move
a peak**, so caching detections keyed on exactly the detection fields turned a
sweep from one detector pass per point into one per distinct
`(checkpoint, threshold, NMS, sub-voxel)`.

That cache is itself a hazard worth naming: a cache keyed on too little is not
slow, it is *wrong* — it serves the previous point's detections and the sweep
registers "this axis does nothing". The key contract has to be tested against
every field of the config, not against a list somebody maintained by hand:

```
ok    no LINKING field touches the key (23 checked)
ok    detection key moves with theta / nms_um / max_peaks / use_offset / subvoxel / model / ckpt
ok    positions round-trip BIT-EXACT
```

## The follow-up: what the real sweep actually said

The sweep this page argued for was run. Seventy-three points on real det03
detections, two rounds, against the stand-in's predictions:

| axis | stand-in said | real detections said | error |
|---|---|---|---|
| `bridge_um` | 14, worth **+0.1033** | 8, worth **+0.0090** | **11× too optimistic** |
| `gate_um` | 12 | 6 — and 12 scores 0.5679 | wrong side of a cliff |
| `bridge_span` | 3 | 2; span 3 costs −0.018 | wrong |
| `subvoxel` | parabolic (0.499 µm vs 1.68) | **offset**; the trained head wins | wrong |
| `divide` | marginal | rejected twice (+0.0010, −0.0002) | correct |
| `knn` | 0 | 0 | correct |

Total real gain **+0.0251** against a predicted +0.11 — inside the +0.02…+0.06
budget that a *robustness* correction had already produced by adding clustered
misses and distractor churn to the stand-in. So the stand-in was not useless: a
stand-in interrogated about its own failure realism gave the right answer, and
the same stand-in read literally was out by 4×.

Two refinements this adds to the page's thesis.

**A stand-in's ordering is not safe either.** The usual defence is "read it as
an ordering, not as scores" — and the ordering was wrong on three of six axes,
including a sign-level error on `subvoxel`. The parameter-free parabolic fit
beats a learned offset head *on clean synthetic blobs*, because there is
curvature to fit; a confident trained detector saturates and there is not. The
stand-in could not represent that because it had no logit field at all.

**The failure has a direction.** Every gap-repair and gate optimum moved
*inward* on real data — smaller gate, shorter span, tighter bridge. A stand-in
with isotropic error understates how often a permissive setting attaches
something wrong, so it will systematically recommend settings that are too
generous. Where a stand-in must be trusted, trust it in the conservative
direction.

## See also

- [[Calibrated Detector Stand-In]] — how to build one honestly
- [[Measure The Mediator]] — the same disease at one remove: reading a quantity
  through a proxy instead of measuring it
- [[Seam Defects]] — defects at handoffs; this is a handoff across *time*
- [[The Guard That Cannot Fail]] — the divisions guard that made the two
  rejections above meaningful
