---
title: NEXUS Production Hardening Cycle (v1.7)
tags:
- nexus
- fmed
- production-hardening
- security
- postgres
- oauth
- dicom
- webrtc
- pews
- mfa
related:
- '[[Age-Validated Scoring]]'
created: '2026-06-26'
sources:
- nexus-prodhardening
page_type: synthesis
confidence: low
evidence_status: legacy provenance requires source ingest
---

# NEXUS Production Hardening Cycle (v1.7)

The user asked to resolve **every** item on NEXUS's v1.6 "honest scope — what is NOT
production-grade" list, and chose **"go all-in"** on the four infra/credential-bound items
(Postgres, third-party OAuth, DICOM, WebRTC). All 12 were addressed with real, tested code.

## What shipped
- **Postgres** transactional backing store behind `DATABASE_URL` (`pg`, pg-mem-tested),
  persist-on-mutation, first-class relational `audit_entries` table.
- **bcrypt** password hashing (always on) + **TOTP 2FA** (RFC 6238: enrol/verify/enforce).
- **Off-host audit anchor** — HMAC-signed high-water mark closes the tail-truncation gap the
  WORM chain alone can't (a prefix still verifies). Strict mode refuses boot on tamper.
- **Background scheduler** turns the lazy lab/handover/cosign sweeps into a timer SLA.
- **Real wearable OAuth2** (authorization-code + PKCE, token exchange/refresh, Fitbit fetch);
  labelled mock fallback when no client creds.
- **BLE SpO₂/BP/glucose** via IEEE-11073 SFLOAT parsers (adds to Heart Rate).
- **Paediatric PEWS** (Brighton) — see [[Age-Validated Scoring]]: gate the aggregate to the
  population it's validated for. NEWS2/qSOFA are adult-only; PEWS is the paediatric counterpart.
- **Persisted AI advisory history**; **real in-browser DICOM viewer** (window/level); **real
  WebRTC** peer media + signaling relay; **print-view i18n/RTL**; **Vitest + Testing Library**
  web runner + **GitHub Actions CI**.

## Verification
Server: 212 tests (was 186), typecheck + build clean. Web: 17 tests (new runner), typecheck +
build clean. Live headless smoke: login, Persian RTL, AI history, ICE config, OAuth authorize.

## Reusable lessons
1. **Schema migrations need a snapshot-version bump.** Changing `User.password` → `password_hash`
   would have let a stale snapshot restore login-incompatible users; bumping `SNAPSHOT_VERSION`
   forces a clean reseed. Any persisted-shape change must invalidate older snapshots.
2. **"Resolved" must be honest about external dependencies.** Real OAuth/DB/TURN code can be
   written and unit-tested (mocked token endpoint, pg-mem) but only goes fully live with the
   user's credentials/infrastructure — say so rather than claiming end-to-end.
3. **Config-gate the heavy switches** (`ENFORCE_MFA`, `DATABASE_URL`) so the one-click demo and
   existing test suite stay green while the capability is genuinely present and tested.
4. A new aggregate score (PEWS) **will** trip older "no alert for X" tests — that's the test
   being outdated, not a regression; tighten it to assert the *source*, not the shared type.
