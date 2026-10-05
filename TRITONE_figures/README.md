# TRITONE guide figures, in-silico studies and verification

Source for the seven interactive figures in `TRITONE_revised_scientific_guide_2026-10-13.html`
(14 October 2026 update). Geometry uses the Anatomy kit (MIT): https://github.com/wheresryan22/anatomy

- `anat3/` — current figures (29 Oct 2026): the seven 3D machines with numbered callouts, tap-to-read info panel, zoom/pinch and auto-framing, plus `fig2d.mjs` for Figs 8–15 (landscape, full stack, milestone ladder, W5, power, identifiability, value of information, FPGA fit). Build: `node assemble.mjs ../work/guide_29.html out/guide.html instrument modalities boundary transport range clocks twin` after `python3 ../verify/text_edits_29.py <14-Oct guide> guide_29.html`.
- `insilico/` — W5 solver study, FGMRES add-on, power / identifiability / value-of-information studies, FPGA results; JSON outputs feed the figures and section 13B.
- `hardware/` — the v2.2-GW array rewrite that fits the Tang Nano 9K in the open toolchain, with logs.
- `anat2/` — 14 Oct figures. Each `fig_*.mjs` draws its machine for **any** viewpoint; the page
  rebuilds it while you drag. Painter's order is measured in Node for 48 viewpoints
  (azimuth 0–330° step 30°, elevation 15/30/45/60°) and stored in `anat2/orders/`.
- `anat/` — superseded 13 October fixed-view figures (kept for history).
- `verify/` — `verify_numbers.py` recomputes every worked number in the guide and figures
  (33/33 match on 14 Oct); `text_edits.py` applies the 14 Oct text pass (aims, verification, section 17).

## Rebuild
```
git clone https://github.com/wheresryan22/anatomy TRITONE_figures/ext/anatomy
cd TRITONE_figures/anat2
node orders.mjs <name>            # only after changing a figure's geometry (~45 s each)
python3 ../verify/verify_numbers.py
python3 ../verify/text_edits.py <guide-without-figures.html> guide_edited.html
node assemble.mjs guide_edited.html out/guide.html instrument modalities boundary transport range clocks twin
```
`page.mjs` bundles the geometry with esbuild (path set in `ESBUILD`).
Tested in Chromium at 1200 and 390 px: no console errors, no sideways scroll, drag/rotate buttons,
hover labels, sliders and live charts working in all seven.

## Colour key (same in every figure)
blue = drug/exposure · green = living culture · yellow = measurement · pink = model/prediction ·
red = boundary, limit or ended (status) · green status = within range.

| Fig | Machine | Live chart | Numbers from |
|---|---|---|---|
| 1 | Syringe pump, cartridge, objective, fraction collector, sealed prediction card | Sealed prediction curve; when test data exist | Guide's synthetic 2-compartment example, R(60) = 2.566 nmol |
| 2 | Carousel of 8 sister wells, live / sampling / endpoint stations | Well × index event grid | Illustrative schedule |
| 3 | Tray as system boundary, bulkhead totalizers, loop pump | Introduced vs loop-passed vs removed | 1 mL @ 10 µM; 2 µL/min feed; 50 µL/min loop |
| 4 | Diffusion cell with dials and timer | Donor/receiver vs sink approximation | Exact model, k = 2×10⁻⁴ s⁻¹ |
| 5 | Crank driving 12- and 13-bit counters | Stored value vs lanes | 16 × (−128 × −1) = +2048 |
| 6 | Time-lock results cabinet and clock | Gantt: observed → available | 10-min samples, 25-min assay delay |
| 7 | Six scale stations, five metered handoffs | Per-handoff and output 90% factor | Toy model: independent log-normal, σ 0.2 measured / 0.7 assumed |
