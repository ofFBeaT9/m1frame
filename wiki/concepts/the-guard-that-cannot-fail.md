---
title: The Guard That Cannot Fail
tags:
- testing
- methodology
- experiment-design
- statistics
- code-review
related:
- '[[Tuned On A Stand-In]]'
- '[[Seam Defects]]'
created: '2026-08-16'
sources:
- gen4-project-handoff
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# The Guard That Cannot Fail

A conditional that admits a change is only doing work if some plausible input
makes it reject. A guard whose reference drifts upward with the thing it is
guarding is decoration: it will be quoted in a report as evidence the change was
tested, and it never tested anything.

## The instance

A coordinate-descent sweep decided eight parameters in sequence. Seven were
kept unconditionally; the eighth — divisions — was the one allowed to be
rejected, because its measured precision was **0.1034** (3 true positives
against 26 false) and its contribution flipped sign between samples
(**+0.0046** on one 40-video split, **−0.0013** on another). Exactly the change
that needs a gate.

The gate:

```python
keep = top.score > p0.score if label == "division" else True
```

`p0` is the baseline measured *before the sweep started*. By the time the
division stage runs, six earlier stages have moved the config ~0.10 ahead. So
`top.score > p0.score` is satisfied by the gains from bridging and gating, and
divisions are kept on the strength of evidence for other parameters entirely.

The guard was in the source, in a code review, and in a docstring. It could not
fail.

## The two failure shapes

**Stale reference.** The comparison point was correct once and then the world
moved. Any guard holding a value captured earlier in a mutating process has this
shape. Detect it by asking: *what is the reference at the moment of comparison,
not at the moment it was assigned?*

**Reference contaminated by the treatment.** The naive repair — compare against
"the current score" — is wrong in the opposite direction on a second pass: by
round two the current config already *has* divisions on, so the current score
already contains the gain, and the change is asked to pay for itself twice. A
genuinely profitable change gets switched off.

Both are fixed the same way: **measure the counterfactual, do not infer it.**

```python
off = evaluate(cur.replace(divide=False))   # one extra point, cheap with a cache
gain = top.score - off.score
if gain <= margin: ...
```

## Sizing the margin from the data

`> 0` is not a margin, it is a coin toss on a noisy estimate. The margin here is
**0.005**, chosen as the measured magnitude of the cross-split sign flip
(+0.0046 / −0.0013). A threshold derived from the observed instability of the
quantity is defensible; a round number is a guess wearing a number's clothes.

## Testing a guard

The test is not "does the guard exist" but **"can it reject, and can it accept"**
— both, on the same harness, with the payoff as the only variable:

```
ok    a +0.001 division gain is REJECTED against the tuned config
ok    ...but a lower margin accepts the same gain
ok    a division gain that clears the margin survives round 2
```

The third case is the one that catches the contaminated-reference bug, and it
only exists because the first two forced the question "what happens next time
round?"

## Relatives

The same cycle produced two more assertions that could not fail:

- `np.allclose(a, b)` in a check whose message claimed **1e-9**, while the
  default `rtol=1e-5` silently absorbed a real float32/float64 divergence of
  5.18e-07. *An assertion whose message is stricter than its arithmetic is worse
  than no assertion*, because it will be believed.
- A "does this stage change anything" convergence test comparing whole config
  objects, where the sweep renames every candidate after its axis — so the
  comparison never matched, and the loop could never converge.

## See also

- [[Tuned On A Stand-In]] — the sibling failure: a measurement that was never
  of the thing it is quoted about
- [[Seam Defects]] — defects that live between components rather than inside one
