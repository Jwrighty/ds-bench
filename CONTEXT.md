# CONTEXT.md — Ubiquitous language

Glossary for the design-system agent-readiness benchmark project. Terms only — no implementation details. See `docs/adr/` for decisions.

## Runs & modes

- **Sandbox run** — executing the task battery in a fresh, harness-scaffolded workspace with only the target design system installed. No legacy code present. Identical conditions for every system; the mode the public field survey uses. Low-friction for adopters (no access to their codebase required).
- **In-situ run** — executing the battery inside a real, existing product codebase that consumes the design system, legacy patterns included. Higher setup and trust bar (runs in the user's repo with their keys; only scores leave). Phase 1+ expansion, not in rubric v0.
- **Sandbox/in-situ delta** — the difference in scores between the two modes for the same system. Measures how much the *consuming codebase* (rather than the design system's agent surface) drags agent output off-course. Prices the codebase-side remediation work.

## Brownfield (two distinct axes — do not conflate)

- **Brownfield system (Axis 1)** — the design system itself carries history: deprecated-but-still-exported components, renamed tokens that still resolve, patterns with training-data gravity that current docs disavow.
- **Brownfield workspace (Axis 2)** — the codebase the agent works in contains existing legacy code that exerts imitation gravity on agent output. Tested by in-situ runs, not by fabricated seed repos.

## Battery & tasks

- **Task library** — the full set of specced tasks the harness knows about, each declaring the capabilities it requires.
- **Capability tags** — the machine-readable list of component/feature capabilities a task needs from a target system (e.g. `needs: [dialog, toast]`). Resolved against the target's inventory (manifest or export scan) to decide which tasks can run.
- **Matched subset** — the intersection of tasks runnable against every system in a comparison; published comparisons only score the matched subset. Tasks outside it are reported as *skipped*, and a skip caused by a missing component category is itself a readiness finding.
- **Task battery** — the tasks selected from the library for a given run (~10 in v0), executed against each target system under each condition.
- **Deprecation trap** — a task whose most training-data-natural solution uses a deprecated-but-still-exported API of the target system (Axis 1). Scores whether the agent surface successfully steers away from it. Must use *real* deprecated surface, never fabricated.
- **Condition** — a defined configuration of the agent's context for a run (e.g. no agent surface vs. full agent surface). "With docs" is not one condition; the delivery mechanism is part of the condition definition.
- **Agent surface** — the sum of machine-readable artifacts a design system ships for agents: AGENTS.md/CLAUDE.md, llms.txt, manifest/schema, DESIGN.md, MCP server, Storybook composition templates, etc.

## Tiers

- **Audit (static tier)** — `ds-bench audit`: deterministic static analysis of a design system's repo/package — token hygiene, docs/manifest coverage, deprecation signalling, agent-metadata quality. Seconds to run, no auth, no AI. The MVP.
- **Audit profile** — the recorded target revision, audit root, dependency state, and build state under which an audit report was produced. Direct before/after score comparisons require the same audit profile as well as the same rubric and registry fingerprint.
- **Setup variant** — a deliberately different audit profile for the same target revision, used to diagnose setup-sensitive results such as missing build output or documentation outside a package directory. Its score is reported separately from the canonical fresh-checkout baseline.
- **Benchmark run (behavioral tier)** — `ds-bench run`: the agent task battery (see Battery & tasks) executed under conditions C0/C1. The v2 fast-follow and validation instrument for the static tier.
- **Presence check vs quality check** — a presence check asserts an artifact exists (fakeable); a quality check measures its coverage, consistency, or staleness (not fakeable). Static-tier checks must be quality checks wherever mechanically possible.
- **Field priors** — empirical patterns observed by auditing many public systems (e.g. "manifests are usually incomplete"), used to select and weight behavioral tasks.

## Scoring

- **Composite score** — the single 0–100 roll-up per system (per condition, in behavioral runs), computed from category scores via the weights in effect. The headline and re-run delta unit. Always displayed with its applicability count (`applicable checks: X/Y`, with any N/A count broken out); the JSON `confidence` label is derived from that corrected ratio but is not printed in the terminal report.
- **Category scores** — the per-dimension scores always shown alongside the composite.
- **Default weights** — the published, versioned weighting used for all public comparisons and the field survey. Users may override weights for their own runs; published numbers never use overrides.
- **Field survey** — the published scan of many public design systems: an industry snapshot of agent-readiness patterns ("what everyone gets wrong"), presented as shared findings, not a winners-and-losers ranking. The term replaces "leaderboard" in all public framing.
- **Intrinsic understandability** — how comprehensible the system is to an agent from its substance alone: API clarity, docs/examples coverage, usage guidance, token discipline, deprecation signalling. Dominates the score.
- **Delivery layer** — the agent-facing packaging of that substance (AGENTS.md/CLAUDE.md, llms.txt, manifest, MCP). Cheap to add, easy to fake; weighted lightest.
- **Signal vs carrier** — a *signal* is the information agents need (component metadata, usage examples, deprecation marks); a *carrier* is any concrete mechanism conveying it (Storybook manifest, `.meta.ts`, JSDoc, docs site). Checks target signals and enumerate known carriers; no carrier is required as ideology.
- **Declared vs inferred meaning** — *declared*: meaning stated in directly parseable form (description fields, metadata, `@deprecated` text); *inferred*: meaning an agent must reconstruct from visual artifacts, layout, or convention. "Inferred meaning is where agents get expensive and unreliable" (Pitre). Checks weight declared carriers above inference-requiring ones.
- **Missing vs N/A** — *missing* (a fail): the signal is absent, or an adopted carrier lacks it (Storybook present, no manifest). *N/A*: the check genuinely cannot apply. Every N/A carries a reason (`naReason`): *clean* — the risk surface is structurally absent (no deprecated exports, CSS scan on a zero-CSS system); a health signal, so it is **excluded from the applicability denominator** and doesn't lower the headline. *uncovered* — the signal could not be measured (no token source, unbuilt checkout); a real coverage gap, so it **stays in the denominator**. "We don't use Storybook" is fine; "we expose no usable metadata anywhere" is a fail. (See ADR 0003, refined by issue 28.)
- **Vacuous pass** — a check that passes because it found nothing to measure. Not allowed since ARS v0.4: an empty measured population is N/A with reason *uncovered*.
- **Usage guidance** — when-to-use / when-not / alternatives / decision rules per component. The choose-the-right-component signal. Most important and most provisional category: v0 proxies are resolvable cross-references and confusable-pair guidance; the pilot decides whether the signal holds or its weight rolls back into docs coverage.
- **Documentation evidence** — a directly detectable carrier that documents or demonstrates a public export: meaningful source documentation, a structured record with an explicit descriptive field, an example that imports and references it, an exact dedicated Markdown heading, or a documentation-oriented API-table entry. A bare occurrence of the export's name is an *incidental mention*, not documentation evidence.
- **Documentation false pass** — a documentation check passes on an incidental mention even though directly detectable documentation evidence is absent. DS Bench prefers an inspectable false warning over awarding unsupported coverage, while leaving deeper semantic judgment to the human or AI reviewing the report.

## Tool loop

- **Diagnose → Recommend → Remediate → Re-measure** — the tool's core loop: benchmark a system, classify findings, suggest concrete agent-surface improvements, apply them, re-run, report the delta.
- **Advisor** — the tool step that maps findings to ranked, concrete remediation recommendations (add manifest/llms.txt, adjust AGENTS.md/CLAUDE.md, add MCP). Distinct from the scorers: scorers measure, the advisor prescribes.
- **Remediation arc** — a published before/after case: bare benchmark → advisor recommendations applied → re-measured delta. The canonical evidence unit for the tool.
- **Validation experiment** — a structured investigation on a third-party design system that tests whether DS Bench's checks and recommendations are accurate, useful, and robust to real-world setups. Score movement is evidence within the experiment, not its objective; confirmed findings, audit defects, and missing checks are all valid outcomes.
- **Validation lab** — the separate workspace that holds validation playbooks, full experiment records, local target checkouts, and provisional cross-system analysis. The DS Bench repository receives only promoted tool changes, fixtures, methodology decisions, and compact canonical examples.
- **Baseline assessment** — the pre-change review of an audit report against the target system's code, documentation, and intended architecture. It establishes which findings and recommendations are credible, ambiguous, or defective and identifies relevant gaps that the audit did not report.
- **Check assessment** — the baseline judgment of one audit check, based on representative evidence from both its reported result and the target system. It records the audit result as *confirmed*, *partially confirmed*, *contradicted*, or *indeterminate*; judges the recommendation separately; and notes missed issues, unsupported setups, or possible new checks.
- **Intervention gate** — explicit human approval of a proposed finding cluster and its intended change after the baseline assessment. Passing the gate authorizes an intervention cycle; a predicted score increase alone is not sufficient.
- **Intervention cycle** — one bounded change to a coherent finding cluster, followed by re-measurement and review of whether the target system genuinely improved. Validation experiments use separate intervention cycles so a score delta can be attributed to a specific kind of remediation.
