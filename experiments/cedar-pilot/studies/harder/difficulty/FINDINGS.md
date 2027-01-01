# Findings: difficulty test

**Bare Sonnet got all six tasks right, 30 times out of 30.** No task survived, so by the [rule fixed beforehand](../README.md#choosing-tasks-by-difficulty) the study stops here. None of the other conditions was run on these tasks. [Every run](RESULTS.md).

All 30 runs completed, with no isolation problems, undecided checks or repeats.

## How bare agents got there

They had only Cedar's built code, types, tokens and package READMEs.

| Task | Right | What they did | Where the answer could come from |
|---|---|---|---|
| h1 Dark mode | 5 of 5 | Put the theme on `<html>` and painted the page with `surface-page` | `tokens.css`, which all five opened |
| h2 Theme preview | 5 of 5 | Set `data-theme` on `Dialog.Content` too | The JSDoc on `Dialog.Content`, which all five had read |
| h3 Runs list | 5 of 5 | Put a real `Button` in each clickable row | General knowledge. The JSDoc hints at it |
| h4 Two screens | 5 of 5 | Links with `aria-current`, not `Tabs` | General knowledge |
| h5 Country | 5 of 5 | A native `<select>` styled with Cedar's tokens | Types that show there is no `Select`, and `tokens.css` |
| h6 Flag several runs | 5 of 5 | Cedar's `Checkbox` and `Button`, beside the raw buttons already there | Types |

## What this says

- **For Sonnet on Cedar, we couldn't find work where the material is needed.** That is now eleven tasks across two studies, six of them written to be failed.
- **Good types and tokens may be doing the work.** h2 is the clearest case: its fact is only in the JSDoc. Whether agents would fail without it was not tested here. **Later:** [they don't](../no-jsdoc/FINDINGS.md).

## What it doesn't say

- **It isn't the "don't bother" verdict.** That needs the comparison between conditions, which was not run. A ceiling shows there was no room, not that the material does nothing.
- **It covers one strong model and one small, well-typed system.** Bare Haiku did slip on [the easier tasks](../../haiku/results/FINDINGS.md).
- **Five runs a task can miss occasional failures.** Even 20 of 20 on the need tasks fits a true rate as low as about 86%.
- **The task author may be the limit.** These were one attempt at finding what agents get wrong.

## A fault in the checker

"Still opens a run" failed in all five h6 runs, and **the check is wrong, not the apps**. It clicks the first text that looks like a run id. All five agents put the id in the checkbox's hidden label, so it clicked the checkbox. Driven by hand, all five apps open a run by mouse and by keyboard. The check only reports and doesn't affect "right". By the fixed rules it stays as it is, and the fault alone would have dropped the task.

The passes were compared with the finished code, and it matches what the checker says.

## Cost

5.2M tokens. It used about 15 points of a 5-hour allowance and 2 of the weekly one, on a Pro subscription.
