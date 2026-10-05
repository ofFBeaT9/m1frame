---
title: Sentrux
tags:
- architecture
- static-analysis
- quality-gate
- rust
- mcp
- reference
related:
- '[[Package Name Ambiguity]]'
- '[[m1frame]]'
created: '2026-08-14'
sources:
- studies/m1frame-modules-sentrux-skillopt
page_type: entity
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Sentrux

An architectural quality sensor for codebases: it measures structure and emits a
single **0–10000 quality signal**, so an agent editing code can see the structural
consequences of its edits instead of discovering them months later.

## What it measures

Five root-cause metrics: **modularity, acyclicity, depth, equality, redundancy**.
Plus a rules engine (`.sentrux/rules.toml`: layers, boundaries, `max_cycles`,
`no_god_files`) and a baseline gate that fails a regression.

## The important caveat: two different tools answer to this name

Verified 2026-08-14 by comparing the GitHub source against the installed PyPI wheel:

| | `github.com/sentrux/sentrux` | PyPI `sentrux` 0.1.6 |
|---|---|---|
| Language | Rust (`Cargo.toml`, `sentrux-bin/`, `sentrux-core/`) | pure Python, 22 kB wheel |
| Languages analysed | 52, via tree-sitter plugins | Python only |
| Subcommands | check, gate, scan, **mcp**, plugin, analytics, login, pro | check, gate, scan |
| MCP server | yes — 9 tools (scan, health, dsm, test_gaps, …) | none |
| GUI | yes (`eframe`/wgpu) | none |
| `__version__` | — | **0.1.0** (wheel says 0.1.6) |
| PyPI project URLs | — | **none** |

The Rust repository never mentions pip or PyPI. See [[Package Name Ambiguity]].

## Integration shape that actually works

Two facts drive the design in [[m1frame]]'s `sensors/` module:

1. The Rust `scan` subcommand **opens a GUI** — calling it headlessly hangs until
   the timeout. `check` and `gate` are the CI-safe commands, and they print a
   `Quality: NNNN` line on stdout.
2. There is **no `--json` flag** in the Rust CLI. Structured output comes from
   `sentrux mcp`. The PyPI package is the opposite: `scan --json` works and nests
   the score at `quality_score.overall_score`.

An adapter therefore has to detect which tool it is talking to, and read the score
from any of three encodings. Assuming the README's shape produces a sensor that
silently returns nothing — the exact failure this cycle hit and fixed.
