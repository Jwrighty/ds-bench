# Same tasks, smaller model

The first study's 36 runs, repeated on `claude-haiku-5-5`. **Status:** all 36 runs are done. See the [findings](results/FINDINGS.md) and [every run](results/RESULTS.md).

**Only the model changes.** Same tickets, prompt, conditions, Cedar commit, scoring rules, run order, limits, effort setting (`medium`) and Claude Code version (2.1.358). `medium` is the same setting, but it needn't mean the same amount of thinking on a different model.

## Checks before the batch

| Check | Result |
|---|---|
| Conditions rebuilt | `conditions.lock.json` is byte for byte the same |
| Leak check | A 0, B 596 (the control), C 0 |
| [Probes](probes) | `CLAUDE.md` reaches B and C, nothing reaches A |
| Isolation problems reported by any run | none |
| Scorer tests | 36 of 36 pass |

## Test runs (excluded from the results)

Task 4, once in each condition, because it is the only task with a component verdict that runs in all three. These ran side by side, so their times are only rough.

| | A. Bare | B. Full | C. No selection notes |
|---|---|---|---|
| Verdict | right | right | right |
| Reuse rate, targets, invalid props, types | all perfect | all perfect | all perfect |
| Token share | 0% (4 raw values) | n/a | 100% |
| Browser checks | 6 of 7 | 6 of 7 | 5 of 7 |
| Failed | click elsewhere | row spacing | both |
| All tokens | 116,330 | 221,380 | 216,330 |
| Time | 23 s | 27 s | 36 s |
| List price | $0.007 | $0.011 | $0.012 |

- **Haiku has room to improve.** No Sonnet run left the options open after a click elsewhere, or used raw values where a token exists.
- **The new failure is real.** A and C set `isNonModal` on `Popover`. That turns off closing on an outside click, although Cedar's JSDoc promises it. [Confirmed separately](../harder/premises.ts). The check was fixed before the first study and stays as it is.

## How this will be read

By the first study's [planned comparisons and wording](../../SCORING.md#reading-the-results), unchanged. On top of that, fixed before any scored run:

- **This study can't answer "don't bother".** Three runs a cell can't show that a difference is absent. If bare Haiku is perfect too, the tasks are too easy, and that is all it shows.
- **Haiku and Sonnet are compared by eye only.** No claim is made about the size of the gap between models.
- Task 4's checks are reported with and without the known `Table` density bug, as before.

## Estimate

About 6M tokens, under $1 at list price, and 20 to 30 minutes one run at a time.

## Running it

```sh
for n in $(seq -w 1 36); do node harness/run.ts --work $WORK --study studies/haiku --scheduled run-$n --out results --approved; done
node scorer/report.ts studies/haiku/results > studies/haiku/results/RESULTS.md
```
