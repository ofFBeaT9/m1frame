---
title: A Default Is A Silent Parameter
tags:
- methodology
- reproducibility
- deployment
- configuration
- failure-mode
- cell-tracking
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Record The Denominator]]'
- '[[Score The Set That Is Scored]]'
- '[[Pre-Register The Operating Point]]'
- '[[Stale Artifact Stale Number]]'
created: '2026-08-31'
sources:
- biohub-gap-cycle-2026-08
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# A Default Is A Silent Parameter

Every parameter a deployment **inherits** rather than **states** is a parameter that can
change without anyone deciding to change it. The measured configuration and the shipped
configuration then drift apart with nothing in either one to say so, and the failure is
silent in both directions: a measured optimum becomes unreachable, or an unmeasured value
becomes what ships.

The rule is one line. **A deployment must pin every parameter its artifacts were measured
under.** Not default to it — pin it, print it, and record it in whatever identifies the run.

## Three instances, one file, one week

In the [[Biohub Cell Tracking Competition]] the submission notebook is the only artifact
that has ever produced a leaderboard score. It accumulated the same defect three times.

| parameter | what happened | direction |
|---|---|---|
| `--disappearance-weight` | hardcoded at the reference's 1.5; the measured optimum could not be reached from a submission at all | **optimum unreachable** |
| `--det-threshold` | preset-only, no environment path; the measured 0.9975 could not be reached either. Fixed six days after the identical bug was found and *documented in the same file* | **optimum unreachable** |
| the classifier's temporal window | never pinned, so it inherited a module default that moved from 3 channels to 7 | **unmeasured value shipped** |

The third is the instructive one, because it is not a missing feature — it is two correct
files disagreeing at runtime.

## The mechanism: a coupling nothing declares

A mitosis classifier's input window lived as a default in one module:

```python
def _t_offsets():
    return (-6, -4, -2, -1, 0, 2, 4)          # was (-1, 0, 1) until a window experiment
```

The deployed checkpoint was trained under the *old* value and is a three-channel model. The
submission notebook named neither. Nothing imports one from the other; nothing in either
file mentions the other. Read them separately and both are right. Run them together and:

```
size mismatch for stem.0.weight: copying a param with shape [16, 3, 3, 3, 3]
from checkpoint, the shape in current model is [16, 7, 3, 3, 3]
```

**It fails after the GPU pass** — the expensive part, where the session budget goes.

There *was* a guard, and a well-written one: the scorer compares the checkpoint's recorded
window against the active one and prints the exact variable to set. It could not fire. It
keys on a `t_offsets` entry in the checkpoint, and the deployed checkpoint was saved in an
older, bare format that has no such key. Newer checkpoints from the same trainer *do* carry
it. **The guard was added, the training path adopted it, and the one file the deployment
actually loads was left behind in the format that defeats it.** A guard that a legacy
artifact can silently opt out of is not yet a guard.

## Why static reading cannot find this

Both defaults are individually defensible. The drift is only visible in the *cross product*
of two files that no import connects, and only at runtime. Reading the notebook shows no
window parameter, because there isn't one — that is precisely the defect. Reading the
module shows a considered default with a paragraph justifying it. Reading the checkpoint
shows tensors.

That is what makes this a **dry-run** finding rather than a review finding. The competition
notebook had run successfully on the platform twice and had never once been executed
anywhere else; the drift entered afterwards, in modules the notebook calls but does not
contain.

## And the inherited value was already measured negative

The default that broke the run came from a window experiment. That experiment's own result,
against a reproducibility floor established by running one arm twice: widening the window
scored **−0.0057 against a floor of 0.0041** — outside the floor, in the wrong direction.
The default adopted was wider still and was never scored end to end.

So the inherited value was not merely unmeasured. It was **downstream of a negative result**,
promoted to a default because a default is where an experiment's configuration naturally
lands when the experiment ends. Nothing rolled it back, because nothing was tracking that a
deployment depended on it.

## The rule, in full

1. **Pin every parameter the deployed artifact was measured under.** Explicitly, at the
   deployment boundary, even where the default is currently correct. The cost is one line;
   the alternative is a dependency on a value someone else owns.
2. **Print the pinned values and put them in the run identifier.** A result whose
   configuration cannot be recovered from its own log is not a result you can compare
   against.
3. **Make artifacts carry the configuration they were trained under**, and make the loader
   refuse an artifact that does not declare it. A version check that legacy files skip
   protects exactly the files that do not need protecting.
4. **Execute the deployment path end to end before spending the expensive resource on it.**
   Here the whole pipeline ran locally in eleven minutes on a consumer GPU, and found a
   defect that would have cost a submission slot and most of a session.

The neighbour concepts are about trusting a number too much: [[Record The Denominator]] is
a number over the wrong population, [[Score The Set That Is Scored]] a number over the
wrong *target*, [[Pre-Register The Operating Point]] a number at the wrong threshold. This
one is different in kind — the number was right. **It described a configuration that was
not the one about to run.**

Distinguish it also from [[Stale Artifact Stale Number]], which claimed a version-skew
mechanism and was retracted the same day because nothing had actually drifted. That page is
the cautionary twin: the story is attractive because it makes the error structural and
nobody's fault. Here the drift is real and demonstrated by a stack trace — which is the
standard the retracted page failed to meet, and the reason this one is worth keeping.
