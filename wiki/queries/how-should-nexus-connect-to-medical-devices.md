---
title: How Should NEXUS Connect to Medical Devices
tags:
- nexus
- devices
- bluetooth
- query
- decision
related:
- '[[Device-to-Vitals Pipeline]]'
- '[[Open Knowledge Format]]'
- '[[NEXUS Device Connectivity]]'
created: '2026-06-24'
sources:
- studies/nexus-devices
page_type: query
confidence: low
evidence_status: legacy provenance requires source ingest
---

# How Should NEXUS Connect to Medical Devices?

**Question.** The ask was maximal: connect to *all* medical devices — smartwatches, glucose sensors, pulse
oximeters, respirometers — over Bluetooth and WiFi, expose them in the UI, and let the AI use the data.

**Answer.** Use **one capture pipeline, three transports, honest scope:**
1. **Bluetooth** via the browser-native **Web Bluetooth** API against standard Bluetooth SIG **GATT health
   profiles** (Heart Rate, Pulse Oximeter, Blood Pressure, Thermometer, Glucose, CGM). Chromium-only, HTTPS +
   user-gesture.
2. **WiFi / networked devices** via a server **ingest endpoint** (by device id or MRN) — mirrors the HL7 lab path.
3. A labelled **simulate** path so the feature is demoable and CI-verifiable without hardware.

All three funnel through the [[Device-to-Vitals Pipeline]] so readings score NEWS2/raise alerts like manual vitals.
The AI accesses device data via an [[Open Knowledge Format]] bundle. Delivered in [[NEXUS Device Connectivity]].

**What this does NOT cover (be honest).** **Smartwatches** (Apple Watch/Fitbit/Garmin) do **not** expose raw BLE to
the web — they need **cloud-API connectors** (HealthKit/Fitbit/Garmin), a separate per-vendor effort. Proprietary
BLE protocols and high-rate **waveform** streaming are also out of scope. "Anything and everything" realistically
means *the broad class of devices that follow the SIG standards, plus any device that can POST to the gateway* —
with a pluggable profile registry to extend per-vendor over time.
