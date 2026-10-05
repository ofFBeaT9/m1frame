---
title: Package Name Ambiguity
tags:
- supply-chain
- security
- dependencies
- method
related:
- '[[Sentrux]]'
created: '2026-08-14'
sources:
- studies/m1frame-modules-sentrux-skillopt
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Package Name Ambiguity

**A registry name is not a project identity.** "Install project X" and
`pip install x` are different requests, and treating them as the same one is how
an unrelated package ends up inside a build.

Encountered live in this project: a request to integrate `github.com/sentrux/sentrux`
(pure Rust) was served by `pip install sentrux`, which delivered an unaffiliated
22 kB pure-Python package. Both are MIT, both are called sentrux, both expose
`check`/`gate`/`scan`. Nothing about the install looked wrong. See [[Sentrux]].

## The checks that separate them, cheapest first

1. **Project URLs.** A package claiming to be a known project with **no
   `project_urls`** in its PyPI metadata has failed the only free identity check
   there is. `skillopt`'s metadata names `github.com/microsoft/SkillOpt`; the
   `sentrux` wheel named nothing.
2. **Does the source repo mention the registry?** If the README never says
   `pip install`, the PyPI package is not the project's own distribution channel.
3. **Version agreement.** Wheel version 0.1.6 with `__version__ == "0.1.0"` inside
   is a packaging smell.
4. **Implementation language and size.** A "single Rust binary, 52 languages via
   tree-sitter, GUI" does not ship as a 22 kB `py3-none-any` wheel.
5. **Surface parity.** Missing `--mcp`, missing GUI, missing plugin commands — the
   feature set the README sells is simply absent.

## What to do about it

Not necessarily panic. A same-name package may be a benign port, an early
placeholder, or a squat; the point is that **you do not know**, and an unknown
package that your build executes deserves an explicit decision rather than a
default. Prefer the project's own documented install path
(`brew`, `install.sh`, Releases, `cargo build`) over an unverified registry name.

## Design consequence

Do not let identity ambiguity become a silent correctness bug: an adapter should
**detect which tool it is actually driving** and adapt, rather than assume the
README it was written from. Report the detected flavour in the result, so a wrong
answer is visible instead of inferred.
