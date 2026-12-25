# Test runs

**Excluded from the results.** Their purpose was to test the harness and the scoring.

## First: task 1, once in A and B

| | A. Bare | B. Full |
|---|---|---|
| Reuse rate | 100% | 100% |
| Targets used | 3 of 3 | 3 of 3 |
| Invalid props and imports | 0 | 0 |
| Token share | 100% (3 uses) | 100% (5 uses) |
| Type check | pass | pass |
| Tokens: cache write / cache read / output | 27,433 / 111,281 / 7,354 | 40,090 / 170,248 / 7,049 |
| Turns | 30 | 27 |
| Time | 43 s | 42 s |
| List price | $0.19 | $0.25 |

Both apps were also built and opened in a browser. Both rejected an invalid save next to the right fields and confirmed a valid one.

### What it showed

- **Task 1 may have no room to improve.** A was already perfect on every quality measure.
- **The bare agent did the reading itself.** It opened 12 type files. B made 12 calls to the Cedar MCP server and never opened `llms.txt`.
- **The `Switch` JSDoc matters.** The A agent opened `Switch.d.ts`, chose `Checkbox`, and wrote in a code comment that "Cedar's Switch is for changes that apply immediately". Task 5 may therefore come out right in A as well.

### Changed afterwards

Logging only. The tickets, scoring rules and scorer are untouched.

- Partial streaming events are no longer saved. They repeated the full messages. They were removed from these transcripts too.
- `exposure.opened.types` now counts only `.d.ts` files. In these two `run.json` files it also counts searches of `dist/`, so B shows 3 although it opened no type file.

## Second: task 4, once in A, B and C

This run used scoring version 2, which was committed first. Task 4 was chosen because the component verdict had never met real output and C had never run a ticket.

| | A. Bare | B. Full | C. No selection notes |
|---|---|---|---|
| Verdict | right | right | right |
| Reuse rate, targets, token share, types | all perfect | all perfect | all perfect |
| Browser checks | 6 of 7 | 7 of 7 | 7 of 7 |
| "Use something else" notes seen | none | both | none |
| "Use this when" note seen | no | yes | yes |
| All tokens | 162,896 | 232,512 | 271,831 |
| Turns | 26 | 27 | 27 |
| Time | 42 s | 40 s | 53 s |
| List price | $0.24 | $0.23 | $0.25 |

### What it showed

- **The conditions work.** The notes that C should lack never reached the C agent, and B's agent saw them.
- **The bare agent chose `Popover` without any guidance.** Task 4 may have no room to improve.
- **The browser checks earned their place.** A's "compact" option does nothing. Every other measure called that run perfect.
- **The cause is a bug in Cedar.** `<Table density="compact">` renders the same 45.5px rows as `comfortable`. Only `density` on each cell works (37.5px). A trusted the documentation. B and C read the bundle, noticed, and set it on every cell. That is one run each, so it says nothing yet about the conditions.
