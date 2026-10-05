---
title: Open Knowledge Format
tags:
- okf
- ai
- knowledge
- google
- interop
related:
- '[[m1frame]]'
- '[[NEXUS Device Connectivity]]'
- '[[Device-to-Vitals Pipeline]]'
created: '2026-06-24'
sources:
- studies/nexus-devices
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Open Knowledge Format

**OKF** is Google Cloud's open specification (v0.1, 2026-06-12) that "formalizes the **LLM-wiki pattern** into a
portable, interoperable format." Knowledge is represented as a **directory of markdown files with YAML frontmatter**
— exactly the pattern this project's own `wiki/` (and [[m1frame]]) already use.

**The spec (v0.1), as implemented:**
- One concept = one markdown file; the file path is the concept's identity.
- YAML frontmatter: **`type` is the only required field**; reserved fields are `title`, `description`, `resource`,
  `tags`, `timestamp` (ISO 8601). Producers may add custom fields.
- Concepts cross-link with standard markdown links `[label](/path.md)`.
- Optional `index.md` for hierarchy, optional `log.md` for history. **No manifest.** "Just markdown, just files,
  just YAML."

**Why it's useful here.** OKF cleanly separates who *writes* knowledge from who *consumes* it, with no vendor lock-in.
In NEXUS it serializes a patient's connected devices + latest readings + NEWS2 snapshot into a portable bundle the
clinical AI consumes as grounded context — see [[NEXUS Device Connectivity]] and the [[Device-to-Vitals Pipeline]].

**Honest caveat.** OKF is a serialization/interop contract, not magic: feeding a bundle to an LLM is only as safe as
the free-text in it (operator-supplied device names are sanitized before they enter the prompt context), and whether
OKF grounds an LLM *better* than raw JSON is unproven — its value is portability and human/agent readability.
