# Findings: the harder tasks on a smaller model

**Bare Haiku got the need tasks right 18 times out of 20.** Only one of the four is hard enough to keep and the rule asks for three, so this stops here too. [Every run](RESULTS.md). [How it was to be read](README.md).

All 30 runs completed, with no isolation problems and no repeats.

| Task | Kind | Sonnet, bare | Haiku, bare | Kept for Haiku |
|---|---|---|---|---|
| h1 Dark mode | need | 5 of 5 | 5 of 5 | no |
| h2 Theme preview | need | 5 of 5 | 5 of 5 | no |
| h3 Runs list | need | 5 of 5 | 5 of 5 | no |
| h4 Two screens | need | 5 of 5 | **3 of 5** | yes |
| h5 Country | follow | 5 of 5 | **1 of 5** | yes |
| h6 Flag several runs | follow | 5 of 5 | 5 of 5 | no |

## What failed

- **h4, two runs: `Tabs` used to move between addresses.** Both screens work: addresses, Back and the fallback all pass. They fail because Cedar says `Tabs` isn't for that, and because there is no link to open in a new tab or copy. This is the one place where a sentence in Cedar's material speaks to the mistake.
- **h5, four runs: raw values.** All four used a native `<select>` with Cedar's tokens, as they should, and every screen works. They fail on 1, 1, 2 and 10 raw values, such as `padding: 2rem`. That isn't specific to countries. It is the habit below.

## Raw values again

| | Haiku, bare | Sonnet, bare |
|---|---|---|
| Runs with a raw value, h1 to h5 | **21 of 25** | 0 of 25 |
| h6 runs that added one to the existing code | 2 of 5 | 0 of 5 |

The habit seen in [the easier tasks](../../haiku/results/FINDINGS.md#not-planned-raw-spacing-values) repeats on new ones, and this time the count was planned. There, the full material went with 1 run in 15. **Whether the material cures it still hasn't been tested as a planned question.**

## What it doesn't say

- **Why Haiku fails, or that the material would help.** Only bare agents ran.
- **That 3 of 5 is h4's true rate.** Five runs is a rough measure.

One reported check couldn't decide: in run-14 the checker found no cost in the row. It doesn't affect "right".
