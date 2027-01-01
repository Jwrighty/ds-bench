# The harder tasks on a smaller model

**Question:** are there tasks a bare `claude-haiku-5-5` agent fails? Bare Sonnet [failed none](../difficulty/FINDINGS.md).

Same six tasks, tickets, checks, condition (A), limits and effort as the Sonnet difficulty test. Only the model and the run order change. 30 runs.

## How it will be read

Fixed before any run:

- **The [selection rule](../README.md#choosing-tasks-by-difficulty) is unchanged.** Keep a task if at most 3 of 5 runs are right and fewer than 2 are undecided.
- **3 or 4 need tasks kept:** there is room to compare conditions on Haiku. That comparison needs its own go-ahead.
- **Fewer than 3:** stop, and say so. Tasks that did fail are described one by one.
- **Raw values** are counted per run, because [14 of 15 bare Haiku runs](../../haiku/results/FINDINGS.md#not-planned-raw-spacing-values) had some. This can show whether the habit repeats on new tasks. It can't show that the material cures it.
- **No claim about cause.** Only bare agents run here, so a failure shows room to improve, not that Cedar's material would help.

**Known fault, kept:** h6's "still opens a run" check can click the new checkbox instead of the row. It decides nothing. If it fails, the app is driven by hand.
