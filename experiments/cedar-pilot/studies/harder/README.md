# Tasks a bare agent can fail

**Status: design, for approval.** No agent has seen these tasks. The conditions, scorer and Observe app copy described here are not built yet.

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
- **h6 uses real code.** [`CONTEXT.md`](../../../../CONTEXT.md) rules out made-up legacy code. Cedar's Observe app already mixes raw `<button>` and `<select>` with Cedar. Its runs screen would be copied from the pinned commit, with Next.js routing and data fetching swapped for in-memory versions. Whether the old behaviour still works, and whether selecting a run opens it by mistake, is checked and reported.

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
| **B. Everything** | yes | yes | yes |

- A and B are the first study's conditions, unchanged. D strips comments from Cedar's `.d.ts` files only. React Aria's stay.
- R gets `CLAUDE.md`, `AGENTS.md` and `.cursorrules` as shipped. They point to `llms.txt` and an MCP server that R doesn't have. They aren't edited, because that is what a team copying only that file would get.
- The leak check has to pass for D and R as well: no JSDoc in D, no component notes in R.

**Known in advance: the rules file states none of the need facts.** It only leans towards h1's. So R can win mainly by changing how agents work, not by telling them the answer. If it doesn't win, the finding is about *Cedar's* rules file, not about rules files in general.

**Optional fifth condition, S: rules file plus `llms.txt`.** It holds the component notes without the MCP server, which may be the cheapest way to deliver them. It would add about a quarter to the cost.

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

**Fixed comparisons:** A with D, R with A, B with A, B with R. Each uses a 97.5% interval, stricter than usual because there are several. **A difference that matters is 20 points.**

| Decision | All of these must hold |
|---|---|
| **Don't bother** | A is at most 70% correct, so there was room. The intervals for R over A and B over A both end below +20 points |
| **Bother with a rules file only** | R beats A by at least 20 points, with an interval above 0. The interval for B over R ends below +20 points |
| **Worth the full set** | B beats R by at least 20 points, with an interval above 0. B also beats A. B uses at most twice A's tokens per run |
| **Bother, amount unclear** | B or R beats A by at least 20 points with an interval above 0, but neither row above fits |
| **It does harm** | R or B is below A by at least 20 points, with an interval below 0 |
| **Undecided** | Anything else, including A above 70% ("no room") |

- **Cost settles ties, not wins.** If two conditions are equally correct, the cheaper one is better. Tokens per correct screen is reported for every condition.
- **Screens that work** are reported next to this. If a winning condition breaks more of the ticket's other checks than A does, by 10 points or more, the decision becomes "undecided".
- If D is as good as A by the same test, the comments in the types aren't what makes bare agents good.
- If the two models disagree, both answers are reported. Neither overrules the other.

### How many runs are enough

**30 per cell with 4 need tasks, or 40 with 3.** Simulated for four tasks, with bare agents right 30% to 60% of the time:

| Runs per cell | Finds a true 20-point gain | Can rule out a 20-point gain when there is none |
|---|---|---|
| 3 | 12% | 15% |
| 10 | 36% | 37% |
| 20 | 67% | 65% |
| **30** | **85%** | **85%** |

Three runs per cell, as in the first study, could never support either answer. The full number is run before anyone looks at results by condition. For a single task, 30 runs find a jump from 50% to 90% nine times in ten, but not a smaller one.

Follow tasks get 10 per cell. They describe, and decide nothing.

### What it can't say

The tasks are picked because bare agents fail them. A win means **there is work where the material matters**, not how common that work is. It covers one design system, two models, and these tasks.

## Estimate

Assumes 4 need and 2 follow tasks survive, giving 560 scored runs per model. The low end uses the first study's cost per run. The high end doubles it, because these tasks are longer.

| | Runs | Tokens | List price | One at a time | Four at a time |
|---|---|---|---|---|---|
| Difficulty test, Sonnet | 30 | 5M to 10M | $6 to $12 | under 1 h | 10 min |
| Scored, Sonnet | 560 | 100M to 200M | $110 to $230 | 7 to 14 h | 2 to 4 h |
| Scored, Haiku | 560 | 90M to 180M | $6 to $12 | 5 to 10 h | 1.5 to 3 h |

Running four at a time makes the time measurements unreliable, so time would be dropped as a measure.
