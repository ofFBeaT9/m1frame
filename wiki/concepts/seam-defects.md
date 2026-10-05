---
title: Seam Defects
tags:
- engineering
- testing
- failure-mode
- verification
- experiment-design
related:
- '[[Tuned On A Stand-In]]'
created: '2026-08-15'
sources:
- gen4-project-handoff
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Seam Defects

A **seam defect** is a bug in the handoff between two components, where each
component is individually correct and individually tested. Unit tests cannot see
them, because a unit test instantiates the unit and feeds it the right inputs —
which is precisely the step that is broken.

The concept earned its own page after a pre-run audit of a 31-module pipeline
turned up six of them in one pass. Every module had a passing self-test. Every
docstring described the intended behaviour accurately. The system still did not
do what the documentation said, in six separate places.

## The four shapes they take

**A parameter dropped between layers.** A config carried `subvoxel="parabolic"`;
the adapter that called the detector forwarded only a different, older field, so
the detector received `centre`. Both values were valid, so nothing raised.

This is the most dangerous shape, because *the experiment still runs and returns
a plausible number*. The two configurations would have produced identical scores,
and an identical score reads as **"the new method does nothing"** rather than
**"the new method never ran"**. A planned three-way comparison would have
measured one arm twice and reported a null result on the system's largest lever.

**A field overwritten on the way out.** A results-logging context manager
assigned an empty dict to a key that happened to be a declared field of the
record it was building — so instead of clearing leftovers, it deleted everything
the layer below had already routed there. Confirmed by reading the log back: **0
of ~60 rows carried any swept parameter.** The scores were correct; the record of
what produced them was gone. Sweeps stayed reproducible only through free-text
run names.

**A parameter that belongs to a different process.** A label-masking threshold
was precomputed into an on-disk index by a preparation step and could not be
changed at training time. Implementing it as a training flag would have produced
a full training run whose saved arguments claimed a threshold it never used — a
number that *looks like evidence about that threshold* and is not. The fix is not
to implement the flag but to make it **verify**: read the index, refuse to start
on a mismatch, and print the exact command that rebuilds it.

**A diagnostic computed and never fed.** The aggregation function computed the
one number that would settle whether a learned component was earning its place;
the caller never passed the argument it needed, so the field was `NaN` in every
epoch of every run. Nothing failed. The question simply stayed open across three
training runs.

## Why the usual defences miss

A unit test constructs the unit and supplies its inputs directly, so it exercises
the contract *as the test author understands it* — never as the caller
implements it. An integration test that only asserts on the final metric will not
catch a dropped parameter either, because the pipeline still produces a number;
it produces the wrong experiment's number.

What catches them is asserting on the **seam itself**: that the value present on
one side is present on the other. Concretely, and cheaply:

- assert the logged record contains the parameter that was swept, not merely that
  the run completed;
- assert two configurations that should differ *do* differ in the log;
- assert a value crosses each adapter, by whatever means the environment allows —
  including reading source text when the real path needs hardware the checking
  machine does not have.

## The generated-command case

A special and common seam is a program that **writes a command for another
program**. A specification module generated a training command containing four
flags the training script had never accepted. It was caught by a human reading
an argparse block, one cycle late.

The structural fix is to parse the receiving script's argument declarations from
its **source text** and check every generated flag against them. Source text
rather than importing the module, because the receiving script usually imports
the heavy dependency — and the whole point is to run the check on the machine
where the command is *written*, not only on the machine where it is finally
executed. That asymmetry is what allows the defect to exist at all.

The same check extends to hand-written run sheets, which are the artefact a human
copy-pastes onto a different machine at an inconvenient hour, and which no test
normally covers at all.

## The economics

Seam defects are cheap to prevent and expensive to discover, and the expense is
paid in the worst currency: a *result*. A null result from an experiment that
never ran, a threshold selected against a mask that was never applied, a sweep
that cannot be reproduced. Each of those is worse than a crash, because a crash
is free and a wrong number gets believed and built upon.

Two consecutive quality gates on the same project found their most expensive
defects in seams. That is a strong enough prior to make seam assertions a routine
part of a build rather than something an audit discovers.

## A ninth, and the sharpest yet: two backends checked on the numbers only

The scoring path has two interchangeable implementations — the organisers'
`evaluate.py` run verbatim (`upstream`) and a torch-free re-plumbing of their
file handling (`replumbed`). They were cross-checked hard: **agreement to
0.0e+00** on real videos, an assertion that failing it stops the run, and a
finding logged as closed on the strength of it.

The check compared `score`. Nothing compared the *columns*.

Upstream's `evaluate_pairs` returns `METRIC_COLUMNS` and nothing else.
`_evaluate_pairs` additionally stamps `row["dataset"] = name`, because per-video
attribution is what error analysis, fold aggregation and hard-video mining all
need. So every run scored by the real backend wrote a `--rows-out` file in which
no row knew which video it was.

It surfaced as this, and only this:

```
0 of 40 videos boosted 3.0x (from G4-032) -> artifacts/hard_videos.json
```

Exit code 0. A line that reads like a result. The miner had ranked the videos
correctly, fallen back to positional labels `#19, #23, #26, #27` because the
names were absent, then intersected that set with forty empty strings.

Three properties make this the cleanest example on the page.

**The seam was between two things believed identical.** "Interchangeable
backend" is a stronger claim than "module A calls module B", and it was verified
— on one column out of eleven. A substitutability claim has to be checked on the
whole interface, not on the value you happen to care about.

**Only the unreachable path had the defect.** Windows cannot import the
organisers' package, so the self-test asserting `...each naming its dataset`
passed for its whole life against the backend that was never in production. See
[[Tuned On A Stand-In]]: the same shape, one layer down.

**The consequence was silence, not an error.** An empty boost list is a valid
boost list. Had it not printed a count, a twelve-epoch training run would have
been launched with a hard-negative mix that did not exist, and the post-hoc
explanation — "hard-negative mining did not help" — would have been perfectly
plausible.

Fixed three ways, because any one alone would have left it recurrable: upstream
rows are labelled positionally against the same sorted intersection both
backends iterate (refusing to guess if the counts disagree, since a *wrong* name
over-samples the wrong videos for a whole run); the backend cross-check now
asserts both produce the same labels and the same schema; and the miner raises
instead of writing an empty file.

### And immediately a tenth, at the seam between two *splits*

The fix above worked — `4 of 40 videos boosted 3.0x`, named. The four were
held-out videos.

`train.py --hard-list` boosts videos in the **training** sampler. The scoring
harness defaults to `split="val"`, because that is the correct default for
measuring. So the documented workflow scored the validation split, mined its
worst videos, and handed the training sampler a list of names it could not
reach. `hard_weights` would have refused at epoch zero — the guard was there —
but the refusal would have arrived after the mining step had printed a
confident, correct-looking result.

Same family as the ninth: a value that is right in the frame where it was
produced and wrong in the frame where it is consumed. Not a type error, not a
missing field — a **provenance** error, which is the shape
[[Tuned On A Stand-In]] describes and which nothing in a signature can catch. `4 of 40
videos boosted` is true. It is just true about the wrong forty.

Fixed by adding a `train` split to the scoring harness — the same
`split_videos(names, val_frac, seed)` call `train.py` makes, so the two halves
are provably the same two halves — and by making the miner refuse rows whose
recorded split identity begins with `val`, naming the exact command that
produces the right ones.

The general rule these two share: **when a value crosses from one frame to
another, the receiving side has to state which frame it requires, and the
value has to carry which frame it came from.** The rows already recorded their
split; nothing read it.

## An eleventh: a name that returns the right type and the wrong thing

Reading a solved tracking graph's fork count needed the edge endpoints. The call
looked obvious:

```python
e = np.asarray(graph.edge_ids()).reshape(-1, 2)      # WRONG
out_degree = np.unique(e[:, 0], return_counts=True)[1]
```

`edge_ids()` returns **edge** identifiers — a 1-D array, one per edge. Reshaping
it to `(-1, 2)` succeeds silently whenever the count is even, and yields half as
many rows, each made of two unrelated edge ids. Every degree computed from it is
fiction. Endpoints live in `edge_attrs()`, as `source_id` / `target_id` columns.

Why the usual defences missed it, again:

* **it never raises.** `reshape(-1, 2)` on an even-length array is legal, and the
  result has exactly the dtype and rank the consumer expects.
* **the numbers were plausible.** `forks 0` was reported — and 0 happened to be
  the *correct* answer for the case under test, so the check passed. The defect
  only surfaced on the case where the answer should have changed and didn't.
* **the wrong answer was the expected answer.** The whole point of the test was to
  show a solver refusing to fork. A broken reader that always reports 0 forks
  agrees with the hypothesis. It took the *positive* control — the same solver at
  a weight where it must fork — to expose it.

The shape: **an API where two different quantities have plausible names for the
same role** (`edge_ids` vs edge endpoints; `node_ids` vs node positions), and the
wrong one is dimensionally compatible with the right one after a reshape. A
reshape is an assertion about layout, and it is the one assertion numpy will not
check for you.

The rule: **never reshape an array whose layout you have not printed.** One
`print(np.asarray(x))` before the reshape would have shown `[0 1 2 3]` instead of
pairs. And pair every "the system refuses X" test with a "the system does X" test
at the setting where it must — a reader that always returns nothing passes the
first and fails the second.

---

## 12. A guard clause three lines above the code you quoted

Not an API seam this time — a **reading** seam, and the more expensive kind, because
it produced a confident root-cause claim rather than a crash.

The reference predictor caps the candidate graph's degree in its emission loop:

```python
if cfg.max_children_per_node is not None and n_ch >= cfg.max_children_per_node:
    continue
if cfg.max_parents_per_node is not None and n_pa >= cfg.max_parents_per_node:
    continue
```

and `__post_init__` sets those caps to 1 and 2. Both were quoted, with line numbers,
as the mechanism destroying every true division edge before the solver ran. The
retraction is one line further up than the lines that were read:

```python
if not self.use_ilp:                    # <- this
    if self.max_parents_per_node is None:
        self.max_parents_per_node = 1
```

Every run the project makes passes `--use-ilp`. Both caps stay `None`; both checks are
written `is not None and ...`; neither ever fires. Confirmed against the artifact rather
than the source: the candidate dump behind the whole claim has **max out-degree 11, max
in-degree 8**, and 13,644 nodes already above out-degree 2.

Why the usual defences missed it:

* **the quoted code was real, and correctly quoted.** Line numbers, verbatim text, the
  right file. Everything checkable was true.
* **it explained too much.** The hypothesis tidily accounted for three separately
  recorded observations at once — contested daughters being unwinnable, edges never
  proposed, and a suspicious `min(edge_prob)`. Explanatory reach felt like
  corroboration; it was the same guess reaching three times.
* **no control was run.** The claim was "the system forbids X" — the exact shape defect
  #11 already taught us to pair with a "the system does X" control. A one-line
  `print(cfg.max_parents_per_node)` would have printed `None`.

The shape: **a conditional whose body looks like an unconditional default.** Dataclass
`__post_init__` blocks, config loaders and `setUp` methods are dense with this — the
indentation carries the meaning and the interesting line is the one *before* the lines
that matched your search.

The rule: **grep gives you a body, not a guard.** After locating code by search, read
outward to the enclosing block before quoting it as behaviour — and where the claim is
about a runtime value, print the value instead of deriving it. Deriving a config value by
reading is a hypothesis; printing it is a measurement.
