---
title: Module Shadowing Hazard
tags:
- python
- packaging
- naming
- bug-class
- method
related: []
created: '2026-08-14'
sources:
- studies/m1frame-modules-sentrux-skillopt
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Module Shadowing Hazard

**Naming a local package after the library it wraps makes the wrapper import
itself.**

Any project that does `sys.path.insert(0, repo_root)` — nearly every Python
application with a `scripts/` entry point — puts the repository ahead of
`site-packages`. A repo-root directory named `foo/` therefore wins `import foo`
over the installed `foo`. The adapter written to drive the library instead drives
itself: infinite recursion, or worse, silent no-op behaviour that looks like the
dependency is merely missing.

The trap is at its most inviting exactly when integrating a named tool, because
`sentrux/` and `skillopt/` are the *obvious* directory names. Both exist on PyPI.

## The fix, and why it is also better architecture

**Name modules for their role in the host system, not for the vendor.**

```
sensors/      contains sensors/sentrux.py
optimizers/   contains optimizers/skillopt.py
```

A submodule named `optimizers/skillopt.py` can still `import skillopt` and get the
library — Python 3's absolute imports resolve to the top level, not the sibling.

The naming discipline pays twice: it dodges the collision, and it produces a
pluggable seam. `sensors/` invites a second sensor; `sentrux/` at the repo root
would have hard-coded one vendor into the project's structure.

## Defences

- A regression test asserting no repo-root directory shares a name with a
  dependency.
- In the adapter, verify the imported module's `__file__` is not your own —
  comparing **resolved paths**, not substrings. A guard that matches on the
  checkout's directory name stops firing the moment someone renames the checkout.
