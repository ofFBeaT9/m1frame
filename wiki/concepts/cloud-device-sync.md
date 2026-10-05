---
title: Cloud Device Sync
tags:
- smartwatch
- cloud
- sync
- devices
- oauth
related:
- '[[Device-to-Vitals Pipeline]]'
- '[[NEXUS i18n and Smartwatch Cycle]]'
- '[[NEXUS Clinical Intelligence Platform]]'
created: '2026-06-24'
sources:
- studies/nexus-i18n
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Cloud Device Sync

How to reach the devices that **can't** speak BLE to a browser — smartwatches (Apple Watch, Fitbit, Garmin) sync via
**vendor cloud APIs**, not raw Bluetooth. The pattern: a thin **connector** that *pulls* recent samples from a
provider and pushes each through the same [[Device-to-Vitals Pipeline]] (`ingestReading → recordVitals(..., "device")`),
so cloud-synced data scores NEWS2 and shows up exactly like every other capture.

**Provider as a seam.** A `cloud_provider` field (`apple_health | fitbit | garmin | …`) selects the connector. In the
demo this is a **mock provider** that generates plausible recent samples — honestly labelled, because the real APIs
each require per-vendor **OAuth** + app registration. The mock is where a real OAuth client drops in; the *sync path*
is real.

**Safety notes baked in:**
- **Bounded pull** (≤6 samples) so one click can't flood the chart.
- **Backdated, not "latest"** — synced samples carry historical timestamps; `latestVitals` sorts by `recorded_at`, so
  old history never masquerades as the current reading.
- **No spurious alerts** — a normal-range sync raises nothing (test-asserted); per-stream alert dedup for real
  abnormal history is a documented next step.
- **Partial-metric honesty** — a watch that reports only HR yields a NEWS2 from that subset; surfaced, not hidden.

Plus a catalogue of common **commercially-available** devices (BLE, WiFi, and cloud) for registration — a
representative, extensible registry, not literally "every device." Shipped in the
[[NEXUS i18n and Smartwatch Cycle]] on the [[NEXUS Clinical Intelligence Platform]].
