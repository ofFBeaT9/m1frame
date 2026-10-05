---
title: Rank On The Measured Mode
tags:
- ranking
- methodology
- statistics
- feature-design
- competition
related:
- '[[Node Budget Estimation]]'
created: '2026-08-17'
sources:
- gen4-project-handoff
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Rank On The Measured Mode

A ranking term that is **monotone** in a quantity whose true distribution has an
**interior mode** systematically selects the wrong candidates. It does not merely
rank imperfectly: it ranks confidently in the wrong direction at one end, and the
threshold on top of it inherits the error.

If you have measured the distribution, put the mode in the score.

## The instance

Cell-division candidates were ranked by

```python
rank_key = asym + 0.02 * sep_um + (1.0 if dead_end else 0.0)
```

where `sep_um` is the separation between the two proposed daughters. The term is
monotone decreasing in separation — **closer always wins**.

The measured ground truth, over all 199 videos: daughter separation at the division
frame has **min 2.87 µm, median 10.6 µm**. Real divisions are not tight; they sit at
an interior mode.

The consequence at an accept threshold of `rank_key <= 0.25`:

| separation | budget spent on the `sep` term | asymmetry it can still afford |
|---|---|---|
| 6.0 µm | 0.120 | `asym < 0.13` |
| 10.6 µm (the median) | 0.212 | `asym < 0.038` |

A genuine pair at the median has to be **three times more symmetric** than a 6 µm
pair to survive. Measured on real graphs, the gate selected forks at a median
separation of **6.1–7.6 µm** — systematically tighter than real divisions, and
squarely in the regime where two detections 6 µm apart are more likely one cell
found twice, or a neighbour, than a division.

## The fix, and what it was worth

Replace the monotone term with distance from the measured mode. Same three
quantities, same weights, one constant:

```python
rank_key = asym + 0.02 * abs(sep_um - 10.6) + (1.0 if dead_end else 0.0)
```

Measured through the organisers' own evaluator on twelve division-rich videos:

| ranking | best score delta | forks | division TP | division FP |
|---|---|---|---|---|
| monotone (`sep_um`) | **+0.00574** | 3847 | 15 | 101 |
| centred (`abs(sep_um - 10.6)`) | **+0.01314** | 1918 | 13 | 46 |

**+0.0074 from one constant** — half the entire top-11 leaderboard spread — with
*half* the forks and *less than half* the false positives. Fewer, better-chosen
candidates beat more candidates chosen by the wrong criterion.

## Two things the same table shows

**Changing a ranking changes what a threshold means.** The two modes are not
comparable at the same `max_rank` and each needs its own sweep. Keep the old
ranking available and reported alongside, or every previously measured number
silently changes meaning.

**Optimising a component of a composite metric is not optimising the metric.**
Pushing the threshold further kept raising division true positives — 13, 15, 17,
20, **22** — while the score collapsed from 0.9033 to 0.8736. The component
improved monotonically as the thing being scored got worse.

## The general form

Before writing a monotone preference into a cost, ask: *is this quantity actually
monotone in quality, or does it have a mode I have already measured?* Distance,
separation, duration, size, count — all commonly have interior modes, and all get
written as `+k * x` because that is what a distance term looks like.

The diagnostic is cheap: report the **distribution of the quantity among accepted
candidates** next to its distribution in ground truth. If the accepted median sits
well off the ground-truth median, the ranking is pulling, not the data.

Related: [[Node Budget Estimation]] makes the same move for detection count, where
the break-even is a measured set-point rather than "more is better".
