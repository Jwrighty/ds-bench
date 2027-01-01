# Next steps

Handover from the [first 36 runs](results/FINDINGS.md). Written to be picked up cold, in a new session.

**The question to answer next: are current models good enough that a design system needn't bother with agent-facing material?**

The first study can't answer it. Bare agents scored full marks, so all it shows is that the material wasn't needed for five short, well-specified tasks on one small, well-typed package. "Not needed here" and "not worth doing" are different claims. The second needs tasks a bare agent can fail.

| | Step | Where | Depends on |
|---|---|---|---|
| 1 | [Are models good enough?](#1-are-models-good-enough) | ds-bench | nothing |
| 2 | [A low-scoring design system](#2-a-low-scoring-design-system) | ds-bench | nothing. Can run beside step 3 |
| 3 | [Fix Cedar's `Table` density](#3-fix-cedars-table-density) | cedar-ui | done on a branch, not merged. Studies are pinned to the old commit, so this doesn't disturb them |

## 1. Are models good enough?

**Part 1 is done:** [findings](studies/haiku/results/FINDINGS.md). **Part 2 stopped at its difficulty test:** bare Sonnet got all six [harder tasks](studies/harder/README.md) right every time, so there was nothing to compare. [Findings](studies/harder/difficulty/FINDINGS.md). Two follow-ups changed little: [bare Haiku](studies/harder/haiku/FINDINGS.md) got the tasks that need Cedar knowledge right 18 times out of 20, and [removing the type comments](studies/harder/no-jsdoc/FINDINGS.md) didn't trip Sonnet up. What was left is Haiku's habit of typing raw values where Cedar has tokens. A [planned test](studies/raw-values/FINDINGS.md) found no visible effect of the rules file on the measure fixed beforehand. After the fact, raw *spacing* fell from 12 of 20 runs to 1 of 20, with the rules file alone as well as with the full set. Settling that needs one more study, with spacing as the measure.

**Also found, for cedar-ui:** the selected tab in `Tabs` uses `--semantic-color-action-rest` for its text. In the light theme that is about 1.6:1 on white, and 4.5:1 is the minimum. `--semantic-color-text-accent` is the token meant for text. Fixed in [step 3](#3-fix-cedars-table-density). The prompt below is what was asked for.

Start a session with both `Jwrighty/ds-bench` and `Jwrighty/cedar-ui`, and paste this:

```text
Work in Jwrighty/ds-bench, on a new branch from main. Use Jwrighty/cedar-ui as a
read-only source: work from a temporary copy and never commit to it.

Question: are current models good enough that a design system needn't bother
with agent-facing material (manifest, agent-rules files, llms.txt, MCP server)?

Read these first, in experiments/cedar-pilot: NEXT.md, results/FINDINGS.md,
SCORING.md, specs/README.md, README.md. Reuse that harness and its isolation.
Leave the first study's tickets, rules, config, schedule and results unchanged.

PART 1: same tasks, smaller model
- Repeat the same 36 runs (same tickets, conditions, rules and Cedar commit) on
  claude-haiku-5-5. Change only the model. If the effort setting or the Claude
  Code version has to change too, say so, because the two studies then differ in
  more than the model.
- Keep it in its own config, schedule and results folder.
- Rebuild the conditions, run the leak check and isolation probes, and do one
  excluded test run in each condition.

PART 2: tasks a bare agent can fail (design only, don't run it)
- Propose 4 to 6 harder tasks. Each must depend on something true about the
  system that can't be worked out from its types or built code, or that is
  costly to find there. Look at: house conventions, two components that both
  fit, behaviour that contradicts the types, multi-screen work, editing an
  existing app that already has inconsistent patterns.
- Each task needs one defensible answer, justified from Cedar's own docs or
  source, and a mechanical check. If a rule exists only in the agent-facing
  material, say so: that task measures whether agents follow the material, not
  whether they need it. Report the two kinds separately.
- Propose conditions that separate the layers of material: bare without JSDoc,
  bare as shipped, rules file only, and everything. The first study's bare
  condition still had well-written types, and its full condition used 54% more
  tokens, so "rules file only" may be the best value.
- Test difficulty on the bare condition only, before any other condition sees
  the task. Fix the selection rule first. Report every task tried, including the
  ones dropped for being too easy.

DECISION RULE (write it down before any scored run)
- Say what result would mean "don't bother", "bother with a rules file only",
  and "worth the full set", in terms of correct outcomes, screens that work, and
  token cost.
- "No difference" must not count as "don't bother" when the bare condition is at
  its ceiling, or when there are too few runs to see a difference that matters.
  Say how many runs per cell would be enough.

KEEP
- Mechanical scoring only, no AI judge. Rules fixed before scored runs. Every
  run shown. No failed run dropped or re-run silently. Null results count: don't
  tune tasks or scoring to create a difference.
- Agents can't reach either repo, the web, or other runs, and inherit no
  CLAUDE.md, skills, hooks, memory or MCP servers from the machine.

STOP when Part 1 is ready to run and Part 2 is designed. Give me the test runs,
the design, the decision rule, and an estimate of tokens, cost and time. Don't
start any scored run until I approve. Don't open a PR unless I ask.
```

### What to know before starting

- **Haiku may not hit the ceiling, or it may.** If bare Haiku also scores full marks, Part 1 is one more sign that these tasks are too easy. It isn't proof that the material is useless.
- **Each study has its own folder.** `run.ts --study studies/<name>` uses that folder's config and schedule, and writes its results there.
- **The Claude Code version is pinned to 2.1.358.** A newer one is recorded as a problem on every run.
- **The conditions aren't in git.** `node harness/prepare.ts --cedar <copy> --work <folder>` rebuilds them in about 35 seconds. The hashes should match `conditions.lock.json`.
- **Don't put the work folder in a Claude Code scratchpad.** `CLAUDE.md` is silently ignored there.
- **The `Table` bug is a useful model for harder tasks.** The types say one thing and the code does another. All three bare agents trusted the types and shipped a broken option. Nothing but the browser checks noticed.
- **What the first study cost:** 7.9M tokens, about $8 at list price, and roughly 30 minutes one run at a time.

## 2. A low-scoring design system

This is the test of whether the **audit score** predicts how agents behave. Cedar scores 96.5, so on its own it can't say.

**What changed since this step was first written:**

- **Don't wait for harder tasks.** Bare Sonnet got all six [harder tasks](studies/harder/difficulty/FINDINGS.md) right, 30 times out of 30. On Cedar it has no room to improve.
- **Haiku has room, in one place.** Its screens mostly work, but it types raw values where Cedar has tokens. Raw spacing looked like the best measure, but [that was seen after the fact](studies/raw-values/FINDINGS.md).
- **Radix Themes ships no agent-facing material.** `@radix-ui/themes` 3.3.0 on npm has no rules file, manifest, `llms.txt` or MCP server, and doc comments in only 18 of 298 type files. "Bare against full inside each system" can't work, because Radix's full is its bare.

Start the session on branch `claude/optimistic-mendel-3ufptv`, or on `main` once that is merged: the later studies and the harness changes aren't on `main` yet. Paste this:

```text
Work in Jwrighty/ds-bench. Base a new branch on claude/optimistic-mendel-3ufptv
(or on main if that has been merged). Read experiments/cedar-pilot/NEXT.md,
README.md, SCORING.md and every FINDINGS.md under it first. Use Cedar and Radix
source read-only.

Question: does a design system's audit score predict how well coding agents
build with it? Add Radix Themes (audit score 44.9) beside Cedar (96.5). Design
it, and stop before any scored run.

Already known, don't re-test:
- Bare Sonnet makes no mistakes on Cedar, on easy or harder tasks. Bare Haiku's
  screens mostly work, but it types raw values where tokens exist.
- Radix Themes ships no agent-facing material, so "bare against full inside each
  system" is not possible as it stands. Confirm this at the version you pin.

Design questions to settle, with a recommendation for each:
- What to compare. Two options to weigh: (a) each system exactly as it ships,
  on the same tasks; (b) Radix as it ships against Radix with a small rules file
  written in the style of Cedar's. Say what each can and can't show.
- Familiarity. Models have seen far more Radix code than Cedar, so a good Radix
  result may come from training. Propose a way to measure it, such as renaming
  the package and its exports, and say what renaming breaks.
- Model. Say whether Sonnet, Haiku or both have room to differ.
- Tasks. Map the existing tasks to Radix. Each needs one defensible answer from
  Radix's own docs or source. Drop a task if there isn't one, and say so.
- Measures. Fix them in advance and make them fair to both systems. Radix sets
  spacing through props such as p="4", so a raw value count alone may favour it.
  Known faults to fix for this study only: outline-offset is counted as raw
  though Cedar has no token for it, and "any raw value at all" was too strict.
  h6's "still opens a run" check can click the wrong thing.
- Claims. Two systems can't establish a correlation. Say what this could and
  couldn't show, and how many systems would be needed.

Start by confirming both audit scores with the current audit, recording the
commits or versions.

Keep:
- Mechanical scoring only, no AI judge. Rules fixed and committed before scored
  runs. Every run shown. No failed run dropped or re-run silently. Null results
  count: don't tune tasks or scoring to create a difference.
- The existing isolation: agents can't reach either repo, the web or other runs,
  and inherit no CLAUDE.md, skills, hooks, memory or MCP servers. Run the leak
  check and probes again.
- Earlier studies' tickets, rules, configs and results stay unchanged. Put this
  one in its own folder under studies/.
- Show that the chosen number of runs can detect a difference that matters, by
  simulating the whole decision rule.

Runs use my Claude subscription's allowance, not API billing. Estimate in share of
the 5-hour and weekly limits, and use harness/batch.ts, which pauses at 80%. For
scale, 30 Sonnet runs used about 15% of a 5-hour window, and Haiku runs far less.

Stop after the specs, rules, scorer tests and one excluded test run per
condition. Give me an estimate and a recommendation, including whether the study
is worth running at all. Don't start scored runs until I approve. Don't open a PR
unless I ask.
```

## 3. Fix Cedar's `Table` density

**Done on the cedar-ui branch `claude/component-fixes`, not merged.** It also covers the other faults the studies found:

| Fault | Now |
|---|---|
| `density` on `Table` didn't reach its cells | Compact rows are 38px, comfortable 46px. A cell's own `density` still wins, both ways |
| Selected tab label was 1.5:1 in the light theme and 2.1:1 in the light amber one | At least 5.2:1 in all four themes |
| A toast replaced by id kept the first one's timer | It gets its full time |
| `Popover`'s docs promised outside clicks close it, which `isNonModal` turns off | Documented. The behaviour is React Aria's, and is unchanged |

No other component has the density problem. **Still open:** the ghost `Button` label uses the same unreadable colour the tabs did.

The original problem and prompt:

`<Table density="compact">` had no effect, although its docs say it applies to the cells.

- **Cause:** in `packages/react/src/Table.tsx`, `TableCell` and `TableHeaderCell` default `density` to `"comfortable"`. Every cell therefore gets its own `.comfortable` class, which beats the table's `.compact .cell`.
- **Measured in a browser:** rows are 45.5px with either setting on `Table`, and 37.5px with `density="compact"` on the cells.
- **Effect on agents:** 4 of 9 task 4 runs shipped a compact option that does nothing.

```text
In Jwrighty/cedar-ui, on a new branch: <Table density="compact"> has no effect.
TableCell and TableHeaderCell default density to "comfortable", so each cell's
own class overrides the one inherited from Table.

- Write a failing test first. It has to check the rendered result in a real
  browser, because the class names alone look correct.
- Make cells inherit from Table unless they set density themselves. Removing the
  defaults isn't enough: in Table.module.css, ".cell.compact" and
  ".comfortable .cell" are equally specific and the second comes later, so a
  compact cell in a comfortable table would still lose. Test both directions.
- Update the JSDoc defaults and regenerate the manifest, llms.txt and
  agent-rules files with the repo's own scripts.
- The filterable table template already sets density="compact" on Table, so its
  appearance will change. Show me before and after screenshots.
- Look for the same pattern in other components where a parent sets a variant for
  its children.

Don't open a PR unless I ask.
```
