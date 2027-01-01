# Does the rules file stop raw values?

**Status:** all 60 runs are done. See the [findings](FINDINGS.md) and [every run](RESULTS.md). The rest of this page is the plan as fixed before them.

**Question:** bare `claude-haiku-5-5` agents type values like `padding: 2rem` where Cedar has a token. Is Cedar's rules file enough to stop that, or does it take the full set?

The habit showed up in [14 of 15](../haiku/results/FINDINGS.md#not-planned-raw-spacing-values) and then [21 of 25](../harder/haiku/FINDINGS.md#raw-values-again) bare Haiku runs. With the full set it was 1 of 15, but that was noticed afterwards. This is the planned test.

## Design

| | What the agent gets |
|---|---|
| **A. Bare** | Code, types, tokens, package READMEs |
| **R. Rules file only** | A, plus `CLAUDE.md`, `AGENTS.md` and `.cursorrules` |
| **B. Everything** | R, plus manifest, `llms.txt`, agent exports and the MCP server |

- **60 new runs:** tasks h1 to h5 from the [harder study](../harder/README.md), four times in each condition, in a fixed random order. Earlier runs aren't reused.
- **h6 is left out** because the code it starts from already contains raw values.
- **The route is direct.** The rules file says "Use Cedar tokens instead of magic values for color, spacing, radius, typography, motion, and component-level styling". Nothing in A says so.
- **Conditions, limits, effort and Claude Code version** are those of the harder study. Raw values are counted by the first study's [rules](../../SCORING.md), unchanged.

## How it will be read

Fixed before any run. The measure is **clean runs**: runs with no raw values. A run that fails or writes nothing isn't clean. Intervals are 97.5%.

| Compare | Called | When |
|---|---|---|
| R with A, B with A | **stops it** | The interval is above 0, and at least 16 of 20 runs are clean |
| | **reduces it** | The interval is above 0, but fewer than 16 are clean |
| | **no visible effect** | Anything else |
| B with R | **adds to it** | The interval is above 0 |
| | **adds nothing that matters** | The interval ends below +20 points |
| | **can't tell** | Anything else |

**What that means for Cedar:**

- R stops it, and the rest doesn't add to it: the rules file is enough for this habit.
- B does better than R: the rest of the set earns its place here.
- Neither works: the earlier result was chance or belonged to those tasks.

Also reported, deciding nothing: whether the screens work, tokens and price per run, and each task on its own.

**What 20 runs can show.** Simulated with A clean 15% of the time, by `report.ts --simulate`:

| If the truth is | Called |
|---|---|
| R clean 95% of the time | "stops it" in nearly every study |
| R clean 50% | "reduces it" 61%, "no visible effect" 38% |
| R does nothing | "no visible effect" 99% |
| R and B both 95% | "adds nothing that matters" 61%, "can't tell" 39% |

So it answers whether the rules file works. It is weaker on small differences between R and B.

## What it can't say

- It covers one habit, one model and one design system.
- It can't separate which sentence in the rules file did it.
- Raw values affect consistency. A screen with them can work perfectly well.
