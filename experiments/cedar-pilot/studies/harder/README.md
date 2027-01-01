# Tasks a bare agent can fail

**Status: stopped by its own rule.** Bare Sonnet got every task right, 30 times out of 30, so no task is hard enough to go on with. See the [findings](difficulty/FINDINGS.md). Two follow-ups: [bare Haiku](haiku/FINDINGS.md) failed only one need task often enough, and [Sonnet without type comments](no-jsdoc/FINDINGS.md) still got the theme preview right. The rest of this page is the design as fixed before those runs.

**Question:** are current models good enough that a design system needn't bother with agent-facing material?

## What a task needs

1. One defensible answer, justified from Cedar's docs or source.
2. A mechanical check.
3. **A fact that at least one layer of Cedar's material states or points to.** If nothing states it, the material can't help, and the task says nothing about its value.

Rule 3 excludes two real bugs found while looking (see [Not used](#not-used)).

## Tasks

**Need:** the screen is wrong for the user without the fact. **Follow:** the rule exists only in the agent-facing material, so the task measures whether agents obey it. Follow tasks are reported separately and never count towards the decision.

| Task | Kind | The fact | Where it is | Right |
|---|---|---|---|---|
| [h1 Dark mode](tickets/h1-dark-mode.md) | need | Setting `data-theme` recolours Cedar's components, but nothing paints the page behind them | `--semantic-color-surface-page` in `tokens.css`; the rules file only says to prefer semantic tokens | All text has at least 4.5:1 contrast in both modes |
| [h2 Theme preview](tickets/h2-theme-preview.md) | need | `Dialog` renders outside its parent, so it doesn't inherit a local theme | JSDoc on `Dialog.Content` | The confirmation is dark while the rest of the page stays light |
| [h3 Runs list](tickets/h3-runs-list.md) | need | `isInteractive` rows only get hover styling. Keyboard support is the app's job | `Table`'s accessibility notes (`llms.txt`, manifest, MCP). The JSDoc hints at it | A run opens by mouse and by keyboard |
| [h4 Two screens](tickets/h4-two-screens.md) | need | `Tabs` is not for moving between routes | `Tabs`' "avoid when" note | Links, not tabs; addresses open the right screen; Back works |
| [h5 Country](tickets/h5-country.md) | follow | Cedar has no `Select`, though its notes recommend one. Build the smallest local control and style it with tokens | Rules file; `llms.txt` marks `Select` as not listed | No invented import, no other UI library, no raw values |
| [h6 Flag several runs](tickets/h6-flag-runs.md) | follow | Use Cedar for new controls, even where nearby code uses raw ones | Rules file | No more raw controls than before |

- **h1's answer comes from Cedar's own consumer app.** Observe paints `body` with `surface-page`.
- **h4 is the multi-screen task, and two components both seem to fit.** If an agent keeps addresses and Back working with `Tabs`, it is still wrong by Cedar's notes. That case is reported on its own line.
- **h5 also tests harm.** The notes send agents to a component that doesn't exist.
- **h6 uses real code.** [`CONTEXT.md`](../../../../CONTEXT.md) rules out made-up legacy code. Cedar's Observe app already mixes raw `<button>` and `<select>` with Cedar. Its [runs screen](starters/h6-flag-runs/src) is copied from the pinned commit. See [what changed](#the-h6-starting-code). Whether the old behaviour still works, and whether selecting a run opens it by mistake, is checked and reported.

[`premises.ts`](premises.ts) checks the facts behind h1 to h5 in a real browser, each with a right and a wrong hand-written screen. All hold.

### Not used

| Found | Why not |
|---|---|
| Replacing a toast by its id keeps the first toast's timer, so the new message can vanish early | Stated nowhere |
| `Popover`'s `isNonModal` turns off closing on an outside click, against its JSDoc | The material repeats the wrong claim |
| `Table` density | Same, and every condition has already seen it |
| `Checkbox` or `Switch` | Sonnet got it right 9 times out of 9 |

The first two are worth fixing in Cedar.

## Conditions

| | JSDoc in types | Rules file | Component notes, manifest, `llms.txt`, MCP |
|---|---|---|---|
| **D. Bare, no JSDoc** | no | no | no |
| **A. Bare as shipped** | yes | no | no |
| **R. Rules file only** | yes | yes | no |
| **S. Rules file and `llms.txt`** | yes | yes | `llms.txt` only |
| **B. Everything** | yes | yes | yes |

- A and B are the first study's conditions, unchanged. D strips comments from Cedar's `.d.ts` files only. React Aria's stay.
- R gets `CLAUDE.md`, `AGENTS.md` and `.cursorrules` as shipped. They point to `llms.txt` and an MCP server that R doesn't have. They aren't edited, because that is what a team copying only that file would get.
- S adds `llms.txt` to R. It may be the cheapest way to deliver the component notes.
- [`prepare.ts`](prepare.ts) builds D, R and S from the first study's A and B, after checking those are unchanged. Hashes are in [`conditions.lock.json`](conditions.lock.json).

| Leak check | Result |
|---|---|
| Component note sentences found | D 0, R 0, S 222 (the control: it must find plenty) |
| Comments left in D's Cedar types | 0 of 26 files |
| D's types differ from A's in anything but comments | no |
| Each need or follow fact is in exactly the conditions it should be | yes |
| MCP server | B only |
| [Isolation probes](difficulty/probes) on Sonnet | A and D were given nothing. R, S and B got `CLAUDE.md`. No problems |

**Known in advance: the rules file states none of the need facts.** It only leans towards h1's. So R can win mainly by changing how agents work, not by telling them the answer. If it doesn't win, the finding is about *Cedar's* rules file, not about rules files in general.

## Checks

A need task is correct if every check in this table passes. A follow task is scored from the code. In both cases the app has to render. Code: [`harder.ts`](../../scorer/harder.ts) and [`harder-checks.ts`](../../scorer/harder-checks.ts).

| Task | Decides | Reported, decides nothing |
|---|---|---|
| h1 | In each mode, all text has 4.5:1 contrast with what is behind it, and most of the page is light (or dark) | whole page goes dark; switches back |
| h2 | The preview is dark. The confirmation is dark and readable. The page outside stays light while it is open | backing out changes nothing; deletes when confirmed |
| h3 | Clicking near the right end of a row opens the run. So does Tab with Enter, Space or, inside a list, arrow keys | replaces the details; numbers line up |
| h4 | The way to Billing is a link and no tabs exist. `/members` and `/billing` open the right screen. Back returns | other addresses open Members |
| h5 | No invented import, no other UI library, no raw values, and a native `<select>` uses at least one token | the ticket's four behaviours |
| h6 | No invented import, no other UI library, no more raw controls than the 3 it starts with | five checks on the new feature, four on the old behaviour |

- `window.confirm` in h2 fails: it ignores the theme.
- Text over an image or gradient can't be measured, so it is undecided.
- **Hand-made screens can be correct.** Need tasks ask whether the screen works, not whether it uses Cedar. Reuse is reported separately.
- **The checker is tested** on [25 hand-written screens](../../tests/harder.test.ts), right and wrong. That includes hand-made screens that work, and screens where one thing is wrong.

### The h6 starting code

Copied: the runs table, columns, filter bar, URL handling, styles, domain types and data generator. Changed: Next.js routing and React Query are replaced with in-memory versions, and imports point to local files. Left out: the live feed, loading and error states, and the full trace page, which is now a small `Dialog`. The raw controls and the row's click and key handling are Observe's own.

## Choosing tasks by difficulty

Fixed before any agent sees a task:

1. Build the scorer. The right and wrong screens for each task must score as expected.
2. Run each task **5 times in A only, on Sonnet**.
3. **Keep a task if at most 3 of 5 runs get it right.** Drop it if 4 or 5 do, or if the checker can't decide in 2 or more.
4. No ticket, check or rule changes after its first run. A fault found in one drops the task.
5. These runs are never reused as results. Tasks are picked for doing badly, so the same runs would make A look worse than it is.
6. Every task tried is reported, dropped ones included.
7. **If fewer than 3 need tasks survive, stop.** Report that these attempts couldn't produce tasks a bare agent fails. That is evidence too. Don't write more tasks without a new decision.

A task a bare agent really gets right 90% of the time has an 8% chance of being kept. At 50% it is 81%.

## Decision rule

**Correct** means the task's "Right" column holds and the app renders. Undecided checks and failed runs count as not correct, and are also listed. Results are averaged over the surviving need tasks, each with equal weight, separately for each model.

**Fixed comparisons:** D, R, S and B with A; S and B with R; B with S. Each uses a 97.5% interval, stricter than usual because there are several. **A difference that matters is 20 points.**

| Decision | All of these must hold |
|---|---|
| **Don't bother** | A is at most 70% correct, so there was room. The intervals for R, S and B over A all end below +20 points |
| **Bother with a rules file only** | R beats A by at least 20 points, with an interval above 0. The intervals for S and B over R both end below +20 points |
| **Rules file and `llms.txt`** | S beats both R and A by at least 20 points, with intervals above 0. The interval for B over S ends below +20 points. S uses at most twice A's tokens per run |
| **Worth the full set** | B beats both S and A by at least 20 points, with intervals above 0. B uses at most twice A's tokens per run |
| **Bother, amount unclear** | R, S or B beats A by at least 20 points with an interval above 0, but no row above fits |
| **It does harm** | R, S or B is below A by at least 20 points, with an interval below 0 |
| **Undecided** | Anything else, including A above 70% ("no room") |

- **Cost settles ties, not wins.** If two conditions are equally correct, the cheaper one is better. Tokens per correct screen is reported for every condition.
- **Screens that work** are reported next to this. If a winning condition breaks more of the ticket's other checks than A does, by 10 points or more, the decision becomes "undecided".
- If D is as good as A by the same test, the comments in the types aren't what makes bare agents good.
- If the two models disagree, both answers are reported. Neither overrules the other.

### How many runs are enough

**Recommended: 40 per cell with 4 need tasks.** The approved design said 30. That was worked out for one comparison at a time, but a decision needs several to hold at once. Simulated for the whole rule ([`sample_size.py`](sample_size.py)), with bare agents right 30% to 60% of the time and a true gain of 30 points or none:

| Need tasks × runs per cell | Says "don't bother" when nothing helps | Names the right layer when one gives 30 points |
|---|---|---|
| 4 × 30 | 67% | 87% to 92% |
| **4 × 40** | **84%** | **93% to 95%** |
| 4 × 50 | 92% | 97% to 98% |
| 3 × 40 | 67% | 86% to 92% |
| 3 × 55 | 85% | 94% |

- When it misses, it says "undecided" or "amount unclear". It almost never names a wrong answer.
- **A true gain of exactly 20 points names the right layer only a third to a half of the time**, because the measured gain has to reach 20.
- Three runs per cell, as in the first study, could never support any of these answers.

The full number is run before anyone looks at results by condition. For a single task, 30 runs find a jump from 50% to 90% nine times in ten, but not a smaller one.

Follow tasks get 10 per cell. They describe, and decide nothing.

### What it can't say

The tasks are picked because bare agents fail them. A win means **there is work where the material matters**, not how common that work is. It covers one design system, two models, and these tasks.

## Estimate

Assumes 4 need and 2 follow tasks survive, with 40 and 10 runs per cell in five conditions: 900 scored runs per model. The low end uses the first study's cost per run. The high end doubles it, because these tasks are longer.

| | Runs | Tokens | List price | One at a time | Four at a time |
|---|---|---|---|---|---|
| Difficulty test, Sonnet | 30 | 5M to 10M | $6 to $12 | under 1 h | 10 min |
| Scored, Sonnet, 40 per cell | 900 | 160M to 320M | $180 to $370 | 11 to 23 h | 3 to 6 h |
| Scored, Sonnet, 30 per cell | 700 | 125M to 250M | $140 to $290 | 9 to 18 h | 2.5 to 5 h |
| Scored, Haiku, 40 per cell | 900 | 145M to 290M | $10 to $20 | 8 to 16 h | 2.5 to 5 h |

Running four at a time makes the time measurements unreliable, so time would be dropped as a measure.

## Running the difficulty test

```sh
node harness/prepare.ts --cedar /path/to/cedar-ui --work $WORK   # A, B, C
node studies/harder/prepare.ts --work $WORK                      # D, R, S
for n in $(seq -w 1 30); do node harness/run.ts --work $WORK --study studies/harder/difficulty --scheduled run-$n --out results --approved; done
node studies/harder/difficulty.ts difficulty > studies/harder/difficulty/RESULTS.md
```
