# Research refresh — December 2026

What changed between July and December 2026 in the market, the standards, and the evidence about agents, and what it means for the rubric.

**Date:** 2026-12-24. **How each source was read:**

- **[P]** primary: the repository, package, or raw data was read.
- **[K]** read through [Kaelig Deloumeau-Prigent's survey](https://github.com/kaelig/state-of-ai-in-design-systems), not the original.
- **[S]** search summary only. Vendor blogs and arXiv were not reachable from the research environment. **Verify before citing publicly.**

## Summary

1. **The niche is no longer empty.** No tool found covers deprecation, usage guidance, and API fidelity together, statically, on the library side. That narrower claim still holds.
2. **The main agent failure has shifted.** With access to the repository or package, invented props and imports are fading. Rebuilding components that already exist, raw colours, and picking the wrong component persist.
3. **Evidence for individual checks is thin.** One check has direct design-system evidence (`agent.context-file-quality`). Most rest on indirect evidence. Nothing found validates the category weights.

## Market

| Tool | What it does | Read |
| --- | --- | --- |
| [DSAudit](https://github.com/southleft/ds-audit) | Added an experimental "AI Readiness" module. Agent guidance is a presence check, and the module has zero weight in the overall score. | P |
| roast-my-design-system (npm) | Deterministic, offline, 0–100 score. Measures colour, spacing, and duplication, mostly in product repositories. | P |
| DS ARC (Luke Murphy, zeroheight) | Runs an agent on eight jobs against documentation sites, about 1,000 runs. Missing content, especially props, was the main failure. Two systems rated 56% and 44% machine-readable both passed all eight jobs. | K, S |
| Designesy (npm) | Scores URLs with 45 checks. | P |
| [ds-contracts](https://github.com/southleft/ds-contracts-poc) | Public beta, now positioned as React and Figma sync. | P |

Kaelig's survey of 21 systems (July data) counts official skills in 19, MCP servers in 18, `llms.txt` in 15, `AGENTS.md` in 14, and Code Connect in 5 [P].

## Standards and carriers

- **DTCG 2025.10** is still the only stable version. Dimensions must be `{value, unit}` objects. DS Bench v0.3 rejected them; v0.4 accepts them. [P]
- **Storybook 11** generates component manifests by default, but only in a built Storybook, so a source checkout cannot show them. It now recommends skills over MCP. [P]
- **Documentation ships inside npm packages** at Primer, MUI, and HeroUI. Primer's skill tells agents to prefer the bundled docs over its own MCP server, because they match the installed version. [P]
- **Google's DESIGN.md format** is still marked alpha. [P]
- **Polaris React** is archived. It remains useful for calibration only as a historical snapshot. [P]

## Evidence about agents

| Source | Sample | Result | Read |
| --- | --- | --- | --- |
| [drift-bench](https://github.com/danbirman/drift-bench) | 1 app, 20 and 15 tasks, 1 run per cell | A DESIGN.md with tokens and a component index cut off-system decisions from 134 to 33 (Claude) and 422 to 30 (Codex; 129 to 30 when each hue is counted once) | P |
| [Figma SDS benchmark](https://github.com/almira-halkina/figma-mcp-design-system-benchmark) | 6 pages, 1 run each | Adding AGENTS.md: component reuse 32% to 99%, token fidelity 19% to 83% | P |
| [demo-blueprint](https://github.com/jablonowski/demo-blueprint) | 35 runs, 1 app | No invented API references. A prose style guide alone did not help | P |
| [RepoReuse](https://github.com/OpenDCAI/RepoReuse) | 218 task chains | Duplicated code rose from 6.4% to 50% by the fifth turn | P |
| [Function map](https://github.com/RahulR30/reporeuse-map-intervention) | 66 chains, small model | An index of existing functions raised reuse by 10.6 points | P |
| [Coinbase cds-code](https://github.com/coinbase/cds/tree/master/skills/cds-code) | 8 tasks, vendor | Avoiding a deprecated component: 17% without the skill, 100% with it | P |
| [21st.dev](https://21st.dev/benchmarks/design-system) | 280 runs, 6 products | Agents picked a different system component than the human 15% of the time, and hand-built 7% | S |
| [Stale instructions](https://arxiv.org/abs/2610.30571) | 40 projects, 320 runs | 90.1% of choices followed a stale instruction over the code | S |
| [ETH Zurich](https://arxiv.org/abs/2602.11988) | 138 issues plus SWE-bench Lite | Context files gave no general success gain and cost over 20% more | S |
| [Atlassian CLI vs MCP](https://www.atlassian.com/blog/ai-at-work/giving-ai-agents-design-system-context-from-the-terminal-what-we-learned-building-a-cli) | Vendor, sample not seen | The CLI was 8% faster and used 8% fewer tokens | S, K |
| [Ahrefs llms.txt study](https://ahrefs.com/blog/llmstxt-study/) | 137,210 domains | 97% of `llms.txt` files received no requests in a month | S |

The design-system studies are small, and several authors sell related tools. The two sources that disagree about context files measured different things: reuse of a known component set, and general bug fixing.

## Support for each check today

| Support | Checks |
| --- | --- |
| Direct design-system evidence | `agent.context-file-quality` |
| Indirect evidence | `docs.usage-examples`, `agent.manifest-coverage`, `agent.instruction-manual`, `deprecation.marked`, `deprecation.migration-notes`, `guidance.when-to-use`, `guidance.confusable-pairs`, `tokens.hardcoded-values`, `tokens.machine-readable`, `api.name-coherence`, `api.types-resolve`, `docs.undocumented-exports`, `docs.example-imports-real` |
| Contested | `docs.prop-descriptions`, `api.prop-type-soundness` |
| No study found | `api.barrel-completeness`, `guidance.alternatives-resolve`, `tokens.naming-consistency`, `deprecation.manifest-exclusion` |
| Evidence points the other way | `agent.llms-txt` (rarely read), `agent.mcp-present` (skills and CLIs do as well) |

"No study found" does not mean a check is wrong. Several are ordinary good practice.

## Suggested next steps

None of these are implemented. They change what the rubric scores, so each needs a decision.

1. **Run a small behavioural pilot on Cedar UI.** Test whether the score predicts anything, starting with two questions no published study answers: does `@deprecated` alone steer an agent, and do confusable-pair notes change which component it picks?
2. **Let the audit read built packages.** `api.types-resolve` is critical, and it was N/A for 11 of 12 supported systems. Accepting an npm tarball would let it run, and would show which docs actually reach consumers.
3. **Measure context-file coverage, not just accuracy.** Today one correct component name is enough for full marks. The files that worked in the studies were indexes.
4. **Check commands and paths in agent files**, not only component names.
5. **Replace `agent.mcp-present`** with any queryable surface (skill, CLI, MCP, or bundled docs), and stop scoring `agent.llms-txt`.
6. **Then revisit the 10% weight on agent metadata.** The largest measured effects are here, but so is the easiest score to game (ADR 0003). Decide after 1 and 3.
7. **Support copy-in registries** such as shadcn/ui, which currently cannot be scored.
