---
title: Biohub Leaderboard Shock
tags:
- cell-tracking
- evaluation
- postmortem
- kaggle
- methodology
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Minimum Detectable Effect Gate]]'
- '[[The Sample Is The Objective]]'
- '[[Tuned On A Stand-In]]'
- '[[Seam Defects]]'
- '[[The Weight That Forbids The Answer]]'
- '[[Sparse-GT Metric Masking]]'
- '[[Node Budget Estimation]]'
created: '2026-08-18'
sources:
- gen4-project-handoff
page_type: synthesis
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Biohub Leaderboard Shock

The first submission to [[Biohub Cell Tracking Competition]] scored **0.898** (rank
1124 / 2485) against a local measurement of **0.9351**. This page records what the
0.037 gap actually was, including two claims made during the postmortem that had to be
retracted within the same day.

## What was shipped, and what it was worth

Scored with the organisers' evaluator on the visible test videos, whose ground truth we
hold because `test/*.zarr` are md5-identical to four `train/*.zarr`:

| configuration | on 159 videos | on the 3 test videos |
|---|---|---|
| reference, untouched | 0.9137 | **0.8993** |
| + edge threshold 0.40 | 0.9200 (+0.0063) | 0.8952 (**−0.0040**) |
| + division bridge (shipped) | 0.9351 (+0.0214) | 0.8946 (**−0.0047**) |

We shipped something worse than doing nothing, and the leaderboard's 0.898 sits exactly
between the two local figures. The sign of both changes flipped between the two samples.

## The real finding is not the sign flip

Both terms of `score = adj_edge_jaccard + 0.1·division_jaccard` aggregate in closed form,
so per-video statistics let any subset's score be reconstructed exactly and bootstrapped
for free. Doing that gives the paired standard deviation at each sample size, and hence
the [[Minimum Detectable Effect Gate]]:

| videos | delta | sd(delta) | MDE |
|---|---|---|---|
| 4 | +0.0225 | 0.0210 | **0.042** |
| 20 | +0.0217 | 0.0078 | 0.016 |
| 159 | +0.0215 | 0.0000 | 0.000 |

Kish's effective-sample-size formula on the visible test's per-video weights
(50, 49, 859, 1262) independently gives `n_eff = 2.11` and MDE ≈ 0.040. **At leaderboard
scale the noise floor is ~0.042, and every effect in a 27-row ablation ladder was below
it.** The project had been generating candidate improvements an order of magnitude
smaller than its own measurement resolution, and ranking them anyway. See
[[The Sample Is The Objective]] for why more sampling on the wrong pool does not fix
this.

A second reading of the same table: the bridge genuinely does beat the reference on
*our* 159 videos, with P(win) = 1.00, and would win a random four-video draw 93 % of the
time. It lost the real one. The likeliest explanation is not bad luck but that the 159
are not drawn from the leaderboard's population — the reference weights were trained on
all 199 local videos, so the fork ranker runs on `edge_prob` inflated by memorisation.
That is [[Tuned On A Stand-In]] one level up: not a stand-in detector, a stand-in
*population*.

## Two retractions, same failure mode

**"A third hidden cap destroys division edges."** `max_parents_per_node = 1` and
`max_children_per_node = 2` were quoted verbatim with line numbers, along with the
emission-loop checks that read them. The guard three lines above — `if not self.use_ilp:`
— was not read. Every run passes `--use-ilp`, so both stay `None` and neither check ever
fires; the candidate dump behind the entire claim has max out-degree 11. Recorded as
[[Seam Defects]] #12.

**"The division bridge has a 0.0 % recall ceiling, so it is structurally broken."** The
0.0 % is real and it is n = 3. The full-pool ceiling is 69.9 %. At the measured recovery
rate, zero successes in three trials is the single most likely outcome. Three trials
cannot certify a ceiling — which is the same statistical error as the one being
diagnosed, committed inside the diagnosis.

Both retractions share a shape already named on this project after defect #11: a claim of
the form *"the system forbids X"* shipped without the positive control in which the
system does X.

## What is left standing

* The division term is real, uncontested, and small. Ceiling `86/123` reachable, we
  convert 36; a prior perfect-detector sweep saturated `division_jaccard` at 0.547. Worth
  **+0.02 to +0.05**, not the +0.10 first claimed. It remains uncontested because of
  [[The Weight That Forbids The Answer]] — the vendored ILP's `division_weight = 1.0`
  makes every fork cost more than the best edge saves, and the public 0.915 notebook runs
  that default.
* Divisions are lost to the **detector** (25 of 123 lose a daughter), the **edge model**
  (12 more have no candidate edge), and **selection** (we convert 42 % of what is
  reachable). None of these is plumbing.
* Sparse-GT false-positive masking is real but sample-dependent: 2,000 forks bought 10
  counted FPs on the sparse visible test and 46–840 on division-rich videos. See
  [[Sparse-GT Metric Masking]].
* Under-predicting nodes never repays a lost detection. The break-even needs
  `TP > 20·M·T` while the domain's out-degree ≤ 2 caps `TP ≲ 2T`. See
  [[Node Budget Estimation]].

## The strategic conclusion

Reaching 0.96 requires **+0.062**: 1.5× the noise floor and 3× the largest effect this
project has ever produced. That arithmetic, not any single defect, is the finding.
Post-processing knobs generate 0.005–0.02 and cannot be measured at leaderboard scale;
the remaining distance belongs to the edge model and the detector, and to a retrain on a
genuinely disjoint subset so that a local number means something for the first time.

The permanent fix is procedural and already built: a blocking pre-submission gate that
scores candidate and baseline on identical videos and refuses to pass a candidate that
does not win. It rejects the configuration that was shipped.
