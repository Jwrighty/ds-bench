# The theme preview without type comments

**Question:** are the comments in Cedar's types what lets a bare agent get h2 right?

h2's fact, that a dialog needs its own `data-theme`, is stated only in the JSDoc on `Dialog.Content`. In the [difficulty test](../difficulty/FINDINGS.md) all five bare Sonnet agents read it, and all five got the task right.

Five runs of h2 on `claude-sonnet-5-6` in condition D: the same as A, with every comment stripped from Cedar's `.d.ts` files. Nothing else changes.

## How it will be read

Fixed before any run. Compared with A's 5 of 5:

| Right in D | Called |
|---|---|
| 0 or 1 of 5 | The comments make a difference on this task |
| 2 or 3 of 5 | A hint that they do |
| 4 or 5 of 5 | No visible difference. Agents can work it out from the code |

- **Undecided and failed runs count as not right,** and are listed.
- **How the agents found the answer, if they did, is reported** from what they opened.
- **The two sets weren't run together.** A's runs were done days earlier, with the same Claude Code version, model and settings.
- **One task, one fact.** It was chosen because the fact is only in the JSDoc, so it is where comments have the best chance to matter. It can't say how much comments matter in general.
