# Findings: same tasks, smaller model

36 of 36 runs completed on `claude-haiku-5-5`, with no isolation problems. None was dropped or repeated. [Every run](RESULTS.md). Read by the [planned comparisons and wording](../../../SCORING.md#reading-the-results).

**Haiku without the material was nearly as good as with it.** It reused Cedar for every control, never invented an API, and always passed the typecheck. The one planned comparison with room to improve gave a hint, not a difference.

## The planned questions

| Task | Compare | Bare (A) | Full (B) | No selection notes (C) | Called |
|---|---|---|---|---|---|
| 1 | Reuse rate | 100% ×3 | 100% ×3 | | no room |
| 2 | Uses `Dialog` | 3 of 3 | 3 of 3 | | no room |
| 3 | `reused` | 3 of 3 | 3 of 3 | | no room |
| 4 | `right` | 3 of 3 | 3 of 3 | 3 of 3 | no room |
| 5 | `right`, B with C | | 3 of 3 | 3 of 3 | no visible difference |
| 5 | `right`, B with A | 1 of 3 | 3 of 3 | | **a hint** |

**Task 5:** two bare runs used `Switch` for options saved with a form, where Cedar says `Checkbox`. Both had read the JSDoc on `Switch` that says so. C got it right every time without the "use something else" notes, so those notes can't take the credit. Something else in the material may.

| All tasks | Bare (A) | Full (B) |
|---|---|---|
| Browser checks passed | 72 of 78 | 74 of 78 |
| Tokens per run | 138,000 | 222,000 (61% more) |
| Turns per run | 19.9 | 22.4 |
| Time per run | 27 s | 31 s |

- **Checks passed** don't separate in any task.
- **Tokens** separate in tasks 2, 4 and 5, **time** in 4 and 5, **turns** in 4. B is always the higher one.
- **Every task 4 run failed the row spacing check** because of [Cedar's `Table` bug](../../../NEXT.md#3-fix-cedars-table-density). The other failures are options that stay open after a click elsewhere: 3 of 3 in A, 1 of 3 in B, 2 of 3 in C.

## Not planned: raw spacing values

| | Runs with at least one raw value |
|---|---|
| Bare (A) | 14 of 15 |
| Full (B) | 1 of 15 |
| No selection notes (C) | 0 of 6 |

Bare Haiku typed values like `padding: 2rem` where Cedar has a spacing token, 40 times in all. With the material it did so once. The screens still work, so this affects consistency, not whether people can use them.

This is the largest gap in the study, but **it was noticed after seeing the results**, so treat it as something to test. It says nothing about which part of the material did it.

## Beside the first study

By eye only. No claim is made about the size of the gap between models.

| | Sonnet, bare | Haiku, bare |
|---|---|---|
| Right component in task 5 | 3 of 3 | 1 of 3 |
| Runs with raw values | 0 of 15 | 14 of 15 |
| Browser checks passed | 75 of 78 | 72 of 78 |

## What this can't say

- **It can't support "don't bother".** Three runs a cell can't show that a difference is absent, and four of the five tasks left no room.
- **It doesn't show the material is worth it either.** The one hint could be chance.
- **Times are rough.** The harder study's tests ran on the same machine during part of this batch.

The [harder tasks](../../harder/README.md) are built to answer the question.
