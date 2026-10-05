---
title: The Verdict That Was Two Knobs
tags:
- synthesis
- provenance
- evaluation
- experiment-design
- cell-tracking
- failure-mode
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Compare Only Artifacts Made The Same Way]]'
- '[[MDE Does Not Bound A Biased Pool]]'
created: '2026-09-03'
sources:
- biohub-finalrun-cycle
page_type: synthesis
confidence: low
evidence_status: legacy provenance requires source ingest
---

# The Verdict That Was Two Knobs

A pre-flight audit before the last seven GPU hours of
[[Biohub Cell Tracking Competition]]. The run was believed ready. It was not, and the reason
was not in the model, the data, or the training code — it was in **how two directories on
disk had been made.**

## What the audit found

Five fine-tune runs had produced no checkpoint beating the shipped weights. The most recent
one, `ep7`, had been condemned on a single number: **−0.0018 `edge_J`** against the baseline
on a 199-video pool. That number had already been used to revert five training knobs and to
design the next run around a return to defaults.

The number was not a checkpoint comparison. The baseline directory was solved by one script
at `--disappearance-weight 3.0`; the checkpoint by another at `4.0` — and, found only on a
second pass, the baseline's candidates were dumped at det-threshold **0.9975 with test-time
augmentation** against the checkpoint's **0.99 without**. Three axes differed, not one.

Matched on all three and confirmed on the full 199-video pool, the verdict is a **null**:
`edge_J` **−0.0021** against an MDE of ~0.0048, with a small **real** `adj` loss of −0.0071
surviving as a node-budget cost. See [[Compare Only Artifacts Made The Same Way]].

The checkpoint neither helped nor hurt tracking. What the audit changed was not the decision —
the run chains from the shipped base either way — but whether the decision rested on a
measurement or on an artefact.

Three further findings came out of the same audit, each independent of that one:

* **A screening pool had overstated a null by 28×.** The same checkpoint read **+0.0225** on
  22 videos — clearing that pool's MDE by 2.9× — and **+0.0008** on the larger, gradient-free,
  solver-matched pool. [[MDE Does Not Bound A Biased Pool]].
* **The accept gate contained the training set.** Under the stratified split, *every* one of
  the 199 pool videos had been touched by training or model selection. The fix was not a new
  measurement but a new *definition*: leave-one-batch-out training makes 71 videos
  gradient-free by construction, and those become the gate.
* **The run's two research variables were never printed.** The launcher echoed nine knobs
  "that change behaviour" and neither of the two the experiment existed to test. The run card
  told the operator to look for a line that had never been emitted.

## The pattern underneath all four

Each is the same shape: **a quantity that determined a conclusion was not carried alongside
the thing it determined.**

| the quantity | where it lived | where it was needed |
|---|---|---|
| the solver's disappearance weight | in a shell script, invoked weeks earlier | in the comparison |
| the pool's selection rule | in whoever chose 22 videos | next to the delta |
| which videos got gradient | in a split function on a remote machine | in the pool definition |
| which knobs were active | in a notebook cell | in the run's own header |

None of these is a modelling error, and none would be caught by a unit test of the thing
being measured. They are all failures of **provenance travelling with the artifact**, and
they are invisible precisely because each artifact is internally consistent. The delta is
arithmetically correct. The pool's bootstrap is correct. The training run does what its code
says. Only the *join* between them is wrong.

## Why warnings did not prevent it

The project had already written down the disappearance hazard, in a script header, months
before:

> *"every earlier arm compared a freshly-solved candidate against a baseline directory whose
> solve weights I could not trace from any script."*

Correct, prominent, and useless — because it was in a different file from both artifacts and
from the tool that compared them. A warning asks the next reader to have read the right file.
An **error** does not ask.

The remedies that landed are all of that second kind:

1. the solver writes a manifest into its own output directory, before it starts work;
2. the comparison tool reads those manifests and **refuses** to print a delta across a
   mismatch;
3. the launcher prints every knob it consumes, plus the quantity they imply — the optimizer
   step count — so an arithmetic surprise surfaces at ten seconds rather than at seven hours;
4. the evaluation pool is defined by a property (*received no gradient*) rather than by
   convenience (*the ones we had solved*).

## The transferable claim

**In a pipeline whose stages communicate through files, correctness of each stage is not
correctness of the pipeline.** The dangerous defects live in the joins, they survive every
test that targets a single stage, and they are found by asking one unglamorous question of
every number that drives a decision:

> *What made each side of this comparison, and can I prove it was the same thing?*

If the answer requires reading a script that is not in front of you, the number is not yet
evidence.
