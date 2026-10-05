---
title: Compare Only Artifacts Made The Same Way
tags:
- methodology
- provenance
- experiment-design
- failure-mode
- cell-tracking
related:
- '[[A Default Is A Silent Parameter]]'
- '[[Biohub Cell Tracking Competition]]'
- '[[The Verdict That Was Two Knobs]]'
created: '2026-09-03'
sources:
- biohub-finalrun-cycle
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Compare Only Artifacts Made The Same Way

A delta between two directories is a statement about the **whole pipeline** that made each
one, not about the one thing you believe you changed. If the two were produced by different
scripts, they differ by every default those scripts disagree on — and nothing in the delta
says so.

[[A Default Is A Silent Parameter]] covers a default that makes a measured optimum
unreachable. This is its sibling: two artifacts, each internally consistent, **compared as
though one variable moved.**

## The case

In [[Biohub Cell Tracking Competition]] — the audit is written up in
[[The Verdict That Was Two Knobs]] — the baseline every fine-tuned checkpoint is measured
against is a directory of solved lineage graphs, `run199_best`. It was produced by one
script; each candidate checkpoint was solved by another.

```
wsl/run199.sh            --min-edge-prob 0.40  --disappearance-weight 3.0
wsl/score_checkpoint.sh  --min-edge-prob 0.40  --disappearance-weight 4.0
```

So `baseline vs checkpoint` was never that. It was **`base + disap 3.0` vs
`checkpoint + disap 4.0`**, a two-knob comparison, and the second knob is not small next to
the thing being measured — an earlier sweep had put 3.0 ahead of 4.0 by **+0.0026**, while
the checkpoint verdict read off the confounded table was **−0.0018**. The confound is larger
than the conclusion.

Across the project's shell scripts the split was roughly **half at 3.0 and half at 4.0**. It
was not one slip; it was an ambient property of the toolchain.

### What the matched re-solve actually showed

Re-solving the checkpoint's own candidates at the baseline's weight, and comparing again:

| comparison | matched on | edge_J | adj |
|---|---|---|---|
| original | nothing | −0.0021 | −0.0198 |
| disappearance only | 1 of 3 | +0.0008 | −0.0188 |
| **fully matched** | **3 of 3** | **+0.0013** | **−0.0090** |

**It took two passes, and the first one was not enough.** Matching the disappearance weight
fixed one axis; an independent review then found that the baseline's candidates were also
dumped at det-threshold **0.9975 with test-time augmentation** while the checkpoint's were
dumped at **0.99 without** — a difference the project's own script had already measured at
~17% fewer nodes. A comparison can pass a provenance check on the fields you thought to record
and still be comparing two different pipelines.

Fully matched, `edge_J` is **+0.0013**: a null, an order of magnitude under the pool's MDE.
The checkpoint neither helped nor hurt tracking.

`adj` moved but did not vanish: **−0.0198 → −0.0090**. Half the penalty was the dump config;
half is a real node-budget cost, with node recall *rising* (0.9872 → 0.9927) and edge FN
*falling* (244 → 224) while the extra nodes forfeit more bonus than that buys. Matched, the
detector emits **1.176×** the candidates and the solver retains 85.5% against 81.3% — so the
detector owns ~85% of it. (An earlier pass put the solved ratio at 1.51 and retention at 66.5%;
that divided a solve from one dump by a candidate count from another.)

That is the second lesson, and it points the other way from the first: **removing a confound
partitions a finding, it does not delete it.** The original table held three effects
superimposed. Two evaporated; one survived, and it is actionable. Had the comparison never
been matched, the project would have believed a false negative about tracking quality *and*
missed a true finding about node budget — from the same table.

## Why a written warning was not enough

The project had already found this. A script header said, months earlier:

> *"every earlier arm compared a freshly-solved candidate against a baseline directory whose
> solve weights I could not trace from any script."*

The warning was correct, prominent, and did not prevent the recurrence — because it lived in
a **different file** from the artifacts, and nothing made the parameters travel with the
output. A warning is a hope that the next reader reads the right file.

## The rule

**An artifact records the parameters that made it, and a comparison refuses to run across a
mismatch.** Three parts, and the third is what makes it hold:

1. **Write a manifest into the output directory**, before the work starts — so a run that
   crashes halfway still leaves its provenance.
2. **Make the comparison tool read it**, print it above the table, and **error out** when two
   sides disagree. A refusal is the feature; a printed caveat would be read past.
3. **Backfill** the artifacts that predate the manifest from the scripts and logs that made
   them, marked as reconstructed rather than recorded.

The check is worth writing even when you are sure the parameters agree. Certainty is exactly
what was present the last two times.

## The general form

Any pipeline whose outputs are directories on disk, compared later by a different process
than the one that wrote them, has this hazard: **the comparison happens far away in time and
code from the decision that set the parameters.** Configuration that lives only in the
invocation is lost the moment the invocation scrolls away. The fix is not discipline; it is
making the artifact self-describing and the comparator refuse.
