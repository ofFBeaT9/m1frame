# OpenPlanter task: TRITONE landscape and evidence chains (seeded 29 Oct 2026)

Objective: keep TRITONE's competitive and scientific evidence current. TRITONE is a proposed benchtop
living-cell pharmacology instrument (epithelial barrier transport → intestinal CYP3A → gut–liver first pass)
whose models seal predictions before each tissue experiment, with a long-range multiscale twin goal.

Start from the seed files in data/ (landscape.md, discoveries.md, hardware.md, policy.md). They were produced
on 29 Oct 2026 by four parallel sub-investigations and list every unverified claim at the end.

Subtasks (recursive mode; each with acceptance criterion "every claim has a fetched primary URL"):
1. Resolve each item in the "unverified" lists of data/*.md; mark it verified, corrected or dropped.
2. Entity resolution: build one entity per company/institute/programme in landscape.md; link shared
   investors, partners, consortia (ARPA-H CATALYST, C-Path NAMs-DC, FDA ISTAND, liver MPS ring trial).
3. Funding chains: query NIH RePORTER and USAspending for awards to organ-on-chip / MPS / NAM developers
   (2024–2026); add amounts and dates to the entity pages.
4. Watch list: Emulate Liver-Chip ISTAND decision; FDA "Nonclinical Testing Terminology" rule (comments
   due 7 Dec 2026); EU pharma package (Parliament vote); FDA Modernization Act 3.0 (Senate);
   Arc Virtual Cell Challenge 2026 results (Nov 2026).
5. Output: wiki pages under .openplanter/wiki/ plus a dated summary findings/YYYY-MM-DD.md that states
   what changed since the previous run.
