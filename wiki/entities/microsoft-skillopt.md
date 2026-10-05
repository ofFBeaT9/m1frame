---
title: Microsoft SkillOpt
tags:
- skill-learning
- optimization
- agents
- llm
- reference
related:
- '[[Text-Space Optimization]]'
- '[[m1frame]]'
- '[[Two-Tier Optional Dependency]]'
created: '2026-08-14'
sources:
- studies/m1frame-modules-sentrux-skillopt
page_type: entity
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Microsoft SkillOpt

*"Agentic Skill Optimization via Reflective Training Loops"* — MIT, Python ≥3.10,
PyPI `skillopt` 0.2.0, confirmed to be `github.com/microsoft/SkillOpt` (its
`pyproject.toml` names the repository directly).

## The idea

Treat a **natural-language skill document as trainable state**. Weights stay
frozen; what gets optimised is the markdown. Bounded edits are proposed, scored on
held-out rollouts, and kept only when validation improves. The deployed artefact is
a compact `best_skill.md` (300–2000 tokens). Reported gains: +19–25 points.

This is [[Text-Space Optimization]] — see that page for why the mechanic
generalises beyond LLM agents.

## The real API (probed against an install, not the docs)

The README documents the CLI (`skillopt`, `skillopt-sleep`), the WebUI, and the
extension points — but **no stable public Python API**. Probing the installed
package found the load-bearing primitive:

```
skillopt.optimizer.apply_edit(skill: str, edit: Edit | dict) -> str
skillopt.optimizer.apply_patch(skill: str, patch: Patch | dict) -> str
skillopt.types.EditOp = Literal['append', 'insert_after', 'replace', 'delete']
```

Also present: `rank_and_select`, `slow_update`, `engine.ReflACTTrainer`,
`GateResult`, `RolloutResult`, `BatchSpec`.

That split is what makes integration clean: **SkillOpt owns how an edit is
applied**; the host owns which edits to try and whether to keep them. [[m1frame]]'s
`optimizers/` module binds exactly there.

## Cost of adoption

Seven transitive dependencies — `openai`, `numpy`, `azure-identity`, `azure-core`,
`openpyxl`, `httpx`, `pyyaml`. For a project that sells dependency-independence
that is a real price, which is why it is an optional tier: see
[[Two-Tier Optional Dependency]].
