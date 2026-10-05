# TRITONE editorial pass — 4 October 2026

The current revised guide was reread in full, including the bibliography. The original user document was not modified.

## Changes

- Removed duplicate revision summaries, repeated scope warnings and overlapping work plans.
- Replaced promotional framing and vague headings with direct descriptions of the instrument, measurements and decisions.
- Retained the 15 sections, all 89 bibliography entries, scientific equations, acceptance rules and source links.
- Added six explanatory figures: instrument/data flow, measurement streams, mass-balance boundary, analytic transport plot, accumulator range and prediction timing.
- Replaced rounded-card styling with a plain research-document layout, responsive tables, keyboard focus and print styles.
- Corrected a readability defect in the prior CSS: pale text had been left on pale formula backgrounds.

Visible non-SVG text: 14,465 → 12,476 whitespace-delimited words (13.8% shorter). Figure labels are additional text. This is an editorial count, not a tokenizer measurement.

## Final targeted search

Searches on 4 October covered recent organ-chip transport/reproducibility, batch confounding, RNA export, imaging baselines and current FDA NAM statements. Search results were used to check existing decisions; no new experimental result was invented or inferred for TRITONE. Recent review articles were located but not treated as primary validation.

- [NTVE primary study](https://www.nature.com/articles/s41467-026-72072-w): retained culture-level export and assay limitations.
- [TxPert primary study](https://www.nature.com/articles/s41587-026-03113-4): retained batch-matched controls and task-specific evaluation.
- [Cell-count benchmark primary study](https://www.nature.com/articles/s41467-026-68725-5): retained cell-count/viability comparators before attributing benefit to richer morphology.
- [FDA NAM page](https://www.fda.gov/science-research/science-and-research-special-topics/new-approach-methodologies-nams): clarified that the September terminology change does not mandate a method or change evidentiary standards.
- [FDA March guidance](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/general-considerations-use-new-approach-methodologies-drug-development): draft status retained.

The bibliography remains at 89 entries. This was a final targeted check, not an exhaustive systematic review or a full-text re-audit of all cited papers.

## Verification and limits

Structural validation checks section and reference counts, anchors, local files, HTML nesting and the original document hash. Numerical plot values were checked against the closed-compartment analytic equation. The standalone plot was visually inspected. Full HTML browser rendering was not inspected: the browser tool blocks local-file access and prohibited alternate-route workarounds.

Headroom's optional local adapter exists, but the `headroom` package is absent from the inspected scientific Python runtime and no Headroom tool is exposed. No compression or token savings are claimed. Full source rereading was not replaced with compressed summaries.

`before_editorial.html` preserves the preceding revised guide. `changes.json` records consolidated passages. `manifest.json` records current output hashes and checks. Existing hardware test results are historical executed checks from the preceding audit; no new board measurement was performed during this editorial pass.
