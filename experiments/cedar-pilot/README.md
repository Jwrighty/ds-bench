# Cedar behavioural pilot

Does Cedar UI's agent-facing material change what coding agents build?

**Status:** all 36 runs are done. See the [findings](results/FINDINGS.md) and [every run](results/RESULTS.md). What to do next, with prompts to start from: [NEXT.md](NEXT.md). Two [test runs](dry-run/README.md) have been done, and they don't count as results.

| | |
|---|---|
| Tasks | [Five tickets](tickets) and the [reasoning behind them](specs/README.md) |
| Scoring | [Mechanical rules](SCORING.md), fixed before any run |
| Runs | [36 in a fixed random order](schedule.json): tasks 1–5 in A and B, tasks 4–5 in C, three each |
| Model and limits | [`config.json`](config.json) |
| Cedar | commit `7f4a896`, packages 0.4.1 |

## Conditions

| | A. Bare | B. Full | C. Full without selection notes |
|---|---|---|---|
| Built code, types, package READMEs | yes | yes | yes |
| `cedar.manifest.json` and schema | removed | yes | regenerated |
| `CLAUDE.md`, `AGENTS.md`, `.cursorrules`, `llms.txt` | no | yes | regenerated |
| Cedar MCP server | no | yes | rebuilt |
| `avoidWhen`, `useInstead`, `relatedComponents` | removed | yes | removed |

The apps are otherwise the same files with the same dependency versions. The MCP server runs from outside the app, so `node_modules` doesn't give the condition away.

### Guidance outside the manifest

Removing the obvious files was not enough. These were found by searching the built packages:

- **The bundle contains the guidance too.** `dist/index.js` exports every component's metadata object and the composition templates. A has those exports removed as well.
- **The types contain one selection note.** The JSDoc on `Switch` says when to use `Checkbox` instead. A keeps it, because types are part of A. C removes it.
- **C needed five more edits:** that JSDoc, three accessibility notes that send the reader to another component (`Text`, `Toast`, `Tooltip`), and an MCP tool description that advertised alternatives.

[`conditions.lock.json`](conditions.lock.json) holds the proof: 0 hits in A, 0 in C, and 596 for the same search in B. The C search covers every Cedar file in the app and every answer the MCP server can give. It lists each sentence that was read and kept, with the reason.

**C still says when to use each component.** `useWhen` stays, as designed, and it carries much of the same information. `Switch` still says "takes effect immediately when changed", and the settings template still separates "immediate settings such as switches from form settings that require an explicit save action". So B against C measures the "use something else" notes only, and a small difference is expected.

## Isolation

Each run gets a new copy of the app, a new empty Claude Code config folder, and a path that doesn't name the condition.

| Risk | What stops it |
|---|---|
| Reading either repo or other runs | `--restricted` confines the file tools to the app. Tested with direct paths, search, writes and a symlink: all refused |
| The web, or any command | No shell, fetch or search tools |
| This machine's settings, skills, hooks, memory, MCP servers | `--restricted`, `--setting-sources project`, `--strict-mcp-config`, `--disable-slash-commands`, and session variables removed |
| Instruction files in parent folders | The harness refuses to start if there are any |

The harness checks each run's own report of its tools, skills, servers and model, and records any mismatch in `run.json`. [Probes](probes) confirmed that `CLAUDE.md` reaches B and C, and that nothing reaches A.

With no shell, agents get a `typecheck` tool instead. It is the same in every condition.

**Don't put the work folder in a Claude Code scratchpad.** Claude Code silently ignores `CLAUDE.md` there, which would turn B into something close to A.

## Limits

- **Three runs per cell** can only show large effects. Results are directional.
- **One model, one small system, one short task at a time.** Nothing here covers long sessions or existing code.
- **The prompt names Cedar's packages,** so this doesn't test whether an agent would discover the system by itself.
- **The tasks left no room to improve.** Bare agents made the right choice in every run. The pilot shows that a small, well-typed package doesn't need the extra material for tasks like these. It won't show that the material never helps.
- **No shell** makes these agents more constrained than usual.
- **Some vendor context remains.** Claude Code's own system prompt, including notes about running in the cloud, is the same in every condition.
- **It can't say whether the audit score predicts behaviour.** Cedar scores 96.5, and that question needs a low-scoring system too.

### A low-scoring system to add

**Radix Themes** is the best candidate. It scores 44.9 (only Chakra UI is lower, at 43.9), is published on npm, and has 63 components rather than Chakra's 896. It has a counterpart for the controls in tasks 1, 2, 4 and 5; task 3 would need its own name mismatch.

The main problem is familiarity. Models have seen a lot of Radix code and very little Cedar, so a good result on Radix could come from training rather than from its material. Comparing bare with full inside each system, rather than Radix with Cedar, reduces that problem.

## Running it

```sh
WORK=/path/outside/both/repos
node harness/prepare.ts --cedar /path/to/cedar-ui --work $WORK   # build conditions, prove no leaks
PILOT_WORK=$WORK npm run test:cedar-pilot                        # scorer tests (from the repo root; needs Playwright)
node harness/run.ts --work $WORK --scheduled run-01 --out results --approved
```

Later studies live in [`studies`](studies). Add `--study studies/<name>` to use that study's config, schedule and results folder.

Each run saves its transcript, final code, prompt, score, browser checks, a screenshot, and the exact command and config. `node scorer/report.ts results` prints every run and the comparisons fixed in the rules. Transcripts have thinking signatures and account identifiers removed.
