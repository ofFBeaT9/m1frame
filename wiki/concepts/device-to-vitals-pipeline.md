---
title: Device-to-Vitals Pipeline
tags:
- devices
- bluetooth
- vitals
- news2
- safety
related:
- '[[NEXUS Device Connectivity]]'
- '[[NEXUS Clinical Intelligence Platform]]'
- '[[Open Knowledge Format]]'
created: '2026-06-24'
sources:
- studies/nexus-devices
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Device-to-Vitals Pipeline

The pattern that lets a clinical app accept readings from *any* capture path without duplicating safety logic:
**funnel every reading through the existing vitals write-path.**

**One ingest, three sources.** BLE (Web Bluetooth), WiFi/network ingest, and a labelled simulate path all call ONE
`ingestReading()`, which maps normalized metrics to a `VitalsInput` and calls the unchanged `recordVitals(...,
"device")`. So a device reading *automatically* gets NEWS2/qSOFA scoring, threshold/sepsis alerts, the monitoring
board, FHIR export, and AI context — no clinical-logic rewrite (the seam already existed: `Vitals.device_source`).

**Safety rules baked in:**
- **Validate by physiologic POSSIBILITY, not normality** — wide bounds (SpO₂ 50–100, HR 20–300…) so a true critical
  (SpO₂ 70) still passes through to *alert*, while only impossible / sensor-fault values are rejected.
- **Unit awareness** — glucose mmol/L is converted to mg/dL, never silently mischarted.
- **Fail clean** — a device with no active encounter returns 409, never a dangling write.
- **Partial readings are transparent** — a device sending only SpO₂ yields a NEWS2 from the reported params only;
  that limitation is surfaced, not hidden.

Applied in [[NEXUS Device Connectivity]] on the [[NEXUS Clinical Intelligence Platform]]; device context is exported
to the AI via the [[Open Knowledge Format]].
