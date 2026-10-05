---
title: Deferred Import Hides A Cycle
tags:
- engineering
- architecture
- static-analysis
- python
- failure-mode
related:
- '[[Sentrux]]'
- '[[Seam Defects]]'
created: '2026-08-16'
sources:
- gen4-project-handoff
- studies/m1frame-modules-sentrux-skillopt
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Deferred Import Hides A Cycle

Moving an `import` inside a function makes a circular dependency **run**. It does
not make it **go away**. The dependency graph still has the cycle; the only thing
that changed is that nothing raises, which removes the one signal a developer was
relying on.

## The shape

The canonical instance is a plugin family whose base class also does the
assembly:

```python
# base.py
class Loop: ...

def all_loops(cfg):
    from .detector_agent import DetectorAgent   # deferred, so no ImportError
    from .tracking_agent import TrackingAgent
    ...

# detector_agent.py
from .base import Loop                          # top-level, unavoidable
```

Every agent imports `base`, and `base` imports every agent. Six agents, six
cycles. Python is satisfied because the inner imports resolve at call time, by
which point both modules are fully initialised.

## Why it survives review

Three properties make it near-invisible:

1. **It never fails.** There is no traceback, no warning, no test failure. The
   usual feedback loop for import problems is `ImportError` at startup, and this
   suppresses exactly that.
2. **The deferral looks like a considered choice.** A function-local import is
   also the standard way to avoid a slow or optional dependency, so a reviewer
   reading it has a benign explanation available.
3. **Unit tests cannot see it.** Each module imports fine, each behaves
   correctly. The cycle is a property of the graph, not of any node.

What does see it is a tool that builds the dependency graph directly. On a real
codebase, [[Sentrux]] scored the affected package **acyclicity 0.000** against a
sibling package's 1.000 — a 5894 versus 8888 overall structural score — and named
all six edges. Three cycles of human review had not.

## Why it is worth fixing rather than tolerating

The cycle is not merely aesthetic:

- **Import order becomes load-bearing.** A future top-level import anywhere in
  the loop turns a working system into a startup crash, and the traceback points
  at the new line rather than the pre-existing cycle.
- **Partial initialisation is reachable.** Any module-level state in the base
  that an agent touches during its own import can be observed half-built.
- **It blocks extraction.** Neither half can be moved, tested, or reused without
  the other, which is precisely the property a base class exists to provide.
- **It hides the actual design question**, which is: who is allowed to know the
  set of plugins?

## The fix is a three-layer split, not a smarter import

    base      the primitives, a LEAF — imports nothing from its own package
    plugins   one per concern       — import base
    roster    assembly and rendering — imports base and every plugin

Arrows point one way; the graph is a DAG. Nothing about behaviour changes.

Two details matter in practice. **The public name should live in the package
`__init__`**, so callers never learn which of the two internal modules owns
what — otherwise the next person imports the assembler from the leaf and rebuilds
the cycle. And **shared test helpers belong in the leaf**: the first attempt at
this fix moved assembly out of `base` and then had every plugin's self-test
import the assembler, which put the cycle straight back with `roster` at its
centre.

## The generalisable rule

A deferred import is a *workaround*, and a workaround marks a design decision
that was avoided rather than made. Treat one as a comment reading "there is a
cycle here" — then either justify it in writing or remove it. And measure the
graph with something that reads the graph, because the interpreter's silence is
not evidence. See [[Seam Defects]] for the wider pattern: the defects that
survive review are the ones that live between components rather than inside one.
