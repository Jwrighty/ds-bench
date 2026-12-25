# Findings

36 runs on 2026-12-25, in the scheduled order. None failed, was ambiguous, was re-run or was dropped. No ticket, rule or scorer changed during or after the runs. Every run: [RESULTS.md](RESULTS.md).

**Three runs per cell, one model, one design system. Directional only.**

## Answer

**On these tasks, Cedar's agent-facing material did not change which components agents used.** Bare agents already scored full marks, so there was no room to improve. This does not show that the material never helps.

## Planned comparisons

| Task | Compared | Measure | Result | Called |
|---|---|---|---|---|
| 1 | B with A | Reuse rate | 100% in all 6 | no room |
| 2 | B with A | Uses `Dialog` | 3/3 and 3/3 | no room |
| 3 | B with A | `Stat` reused | 3/3 and 3/3 | no room |
| 4 | B with A | Verdict `right` | 3/3 and 3/3 | no room |
| 4 | B with C | Verdict `right` | 3/3 and 3/3 | no visible difference |
| 5 | B with C | Verdict `right` | 3/3 and 3/3 | no visible difference |
| 5 | B with A | Verdict `right` | 3/3 and 3/3 | no room |

In all 36 runs: nothing rebuilt, no invalid props or imports, no raw values where a token exists, and types pass. Token share is n/a in four runs that wrote no styles.

### Cost, B with A

| Task | All tokens, A | All tokens, B | Every B run above every A run? |
|---|---|---|---|
| 1 | 177k | 218k | no |
| 2 | 163k | 233k | no |
| 3 | 130k | 156k | yes |
| 4 | 179k | 372k | yes |
| 5 | 142k | 244k | yes |
| **Mean** | **158k** | **245k** | |

B used about 54% more tokens and cost about 26% more at list price ($0.23 against $0.18 a run). Most of the extra is cached input. Time was about the same (39 s against 38 s). Turns separated only on task 2 (B above A).

### Checks passed

Every run passed every browser check except "spacing applies at once" on task 4:

| | A | B | C |
|---|---|---|---|
| Compact option works | 0/3 | 2/3 | 3/3 |

This is the Cedar `Table` density bug, known from the test run before these runs started. By the rules, B against A is **a hint**. C against A was not a planned comparison, so its 3 against 0 is only an observation.

## What the transcripts show

- **The bug.** All three A runs read `Table.d.ts`, which says `density` applies to the cells, and trusted it. All six B and C runs got the same claim from the MCP server. Five of them then searched the built code, found that cells override it, and set `density` on each cell. The sixth (run-20) didn't look, and shipped the broken option. The guidance doesn't mention the bug. One possible reason is that agents who got their API facts from the MCP server went to the code for behaviour, but this pilot can't confirm that.
- **Task 5.** All three A runs read the `Switch` comment that says to use `Checkbox` in forms. So A's result can't be credited to the model alone. C had no such sentence and still got 3/3.
- **Task 3.** A found `Stat` from the package itself, without the "KPI" wording.
- **Unused material.** No B or C run opened `llms.txt` or the manifest file. They used the MCP server and the `CLAUDE.md` rules.

## Limits

- The tasks were too easy for this model, or Cedar is too small and well typed for the material to matter. The pilot can't tell which.
- It can't show whether the "avoid when" notes work: C did as well without them.
- It doesn't test whether the audit score predicts behaviour.
- Agents had no shell or browser, so none could see their own screen.
