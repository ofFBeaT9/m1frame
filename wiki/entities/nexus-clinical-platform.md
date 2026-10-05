---
title: NEXUS Clinical Intelligence Platform
tags:
- nexus
- fmed
- clinical
- react
- healthcare
related:
- '[[m1frame]]'
- '[[NEXUS Mobile Cycle]]'
- '[[Responsive Shell Pattern]]'
- '[[Safety-Critical Visibility]]'
- '[[NEXUS Production Hardening Cycle (v1.7)]]'
created: '2026-06-24'
sources:
- studies/nexus-mobile
page_type: entity
confidence: low
evidence_status: legacy provenance requires source ingest
---

# NEXUS Clinical Intelligence Platform

A full-stack, AI-native **clinical / hospital platform** (repo `github.com/ofFBeaT9/fmed`). Not to be confused with
the framework that builds it — NEXUS is a *target project* that was itself built with [[m1frame]]'s BMAD method.

**Stack.** Express 5 / TypeScript-strict API over an in-memory store that mirrors a PostgreSQL schema (so a
Supabase adapter is a drop-in), and a React 18 + Vite + Tailwind + Zustand + React Query SPA. At the time of the
mobile cycle it was **v1.4.0**: server typecheck clean, **149 vitest/supertest tests passing**, web typecheck clean.

**Safety spine.** Three-layer RBAC from one permission matrix, age-aware NEWS2/qSOFA scoring, a Code Blue override
with audited time-boxed sessions, a SHA-256 hash-chained WORM audit log, per-user Ed25519 e-signatures, 33 cited
medical calculators, FHIR R4 export, HL7 v2.5 ingest, CPOE drug-safety checks, MAR with two-person controlled-
substance rule, and a patient portal. The design thesis: **no safety layer may drift** from another.

**Mobile.** Originally desktop-only *by shell* — see [[NEXUS Mobile Cycle]], which made it responsive in one
codebase using the [[Responsive Shell Pattern]] while honoring [[Safety-Critical Visibility]].

**Hardening.** Later carried through the [[NEXUS Production Hardening Cycle (v1.7)]] (security, Postgres, OAuth,
DICOM, WebRTC, PEWS, MFA).
