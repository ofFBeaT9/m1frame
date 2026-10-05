---
title: NEXUS Device Connectivity
tags:
- nexus
- devices
- bluetooth
- okf
- m1frame
- council
related:
- '[[m1frame]]'
- '[[NEXUS Clinical Intelligence Platform]]'
- '[[Open Knowledge Format]]'
- '[[Device-to-Vitals Pipeline]]'
- '[[How Should NEXUS Connect to Medical Devices]]'
created: '2026-06-24'
sources:
- studies/nexus-devices
page_type: synthesis
confidence: low
evidence_status: legacy provenance requires source ingest
---

# NEXUS Device Connectivity

A full [[m1frame]] 7-pillar cycle (2026-06-24) adding medical-device connectivity to the
[[NEXUS Clinical Intelligence Platform]], plus a real integration of Google's [[Open Knowledge Format]].

**What shipped.** A dedicated **Devices** tab and a server device layer implementing the
[[Device-to-Vitals Pipeline]]: register/assign devices; capture via **Web Bluetooth** (standard SIG GATT health
services; Heart Rate parsed live), a **WiFi/network ingest** endpoint, and a labelled **simulate** path; every
reading flows through `recordVitals(..., "device")` so NEWS2/qSOFA/alerts/board/FHIR/AI all light up. The AI reads
device data as a portable **OKF v0.1** bundle (markdown+YAML), served at `/okf` and fed to the model as grounding
context (live with an API key; degrades offline).

**Verdict.** One pipeline, honest scope. Coverage is **standard Bluetooth SIG GATT profiles + a generic network
ingest** — a broad class of real sensors, *not* literally "every device" (proprietary BLE, smartwatch cloud APIs,
and waveforms are out of scope, documented).

**What the council changed.** Two specialists (device-integration, clinical-safety) + an inline red-team (the
red-team sub-agent hit a usage limit) found and folded REAL issues, not caveats: (1) a **glucose mmol/L→mg/dL**
unit hazard (a CGM value silently mischarted as severe hypo) → unit-aware ingest; (2) WiFi ingest-by-MRN
**first-matching** with multiple devices → 409 "specify device_id"; (3) the BLE button **overstating** coverage →
honest "HR live; others via simulate/network" labelling; (4) **prompt-injection** via operator-set device names into
the AI context → OKF free-text sanitization.

**Proof.** server `tsc` clean; **174 tests** (149 prior unchanged + 25 device); web `tsc` + build clean; headless
Chrome 10/10, 0 console errors. **No clinical-logic (NEWS2/qSOFA/CPOE) changed.**

**Deferred (documented).** Alert dedup/rate-limiting for streams; full BLE SFLOAT parsers; smartwatch cloud
connectors; device-credentialed provenance. See [[How Should NEXUS Connect to Medical Devices]].
