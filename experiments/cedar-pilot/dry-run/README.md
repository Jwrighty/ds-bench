# Dry run

Task 1 once in A and once in B, on 2026-12-25. **Excluded from the results.** Its purpose was to test the harness.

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

## What it showed

- **Task 1 may have no room to improve.** A was already perfect on every quality measure.
- **The bare agent did the reading itself.** It opened 12 type files. B made 12 calls to the Cedar MCP server and never opened `llms.txt`.
- **The `Switch` JSDoc matters.** The A agent opened `Switch.d.ts`, chose `Checkbox`, and wrote in a code comment that "Cedar's Switch is for changes that apply immediately". Task 5 may therefore come out right in A as well.

## Changed afterwards

Logging only. The tickets, scoring rules and scorer are untouched.

- Partial streaming events are no longer saved. They repeated the full messages. They were removed from these transcripts too.
- `exposure.opened.types` now counts only `.d.ts` files. In these two `run.json` files it also counts searches of `dist/`, so B shows 3 although it opened no type file.
