# ADR 0005 — A check that measured nothing does not pass

**Status:** accepted (2026-12-24)

## Context

The rubric was calibrated on four systems. Running the v0.3 binary on current checkouts of 13 systems showed that many numbers described the audit's reading of a repository, not the repository:

- **Passes with nothing behind them.** Unresolvable props counted as documented props (Fluent UI passed 255/255). An `AGENTS.md` that names no component, or contains no example, passed both agent-context checks, one of them critical.
- **Credit from co-occurrence.** `guidance.when-to-use` credited a component if its name and the phrase "when to use" appeared anywhere in the same file. Polaris's 113/118, which was cited when the category weight was frozen, came entirely from `CHANGELOG.md`.
- **Tags read from the wrong place.** An `@deprecated` tag on one prop could be credited to the next exported component.
- **Empty inventories.** Common export styles were not followed, so Ant Design and Radix Themes were scored on zero components.
- **Valid input rejected.** Token dimensions written the way DTCG 2025.10 requires were reported as invalid.

## Decision

1. **No measurement, no pass.** A check whose measured population is empty reports N/A with reason `uncovered`. It stays in the applicability denominator as a coverage gap. Absence of the signal itself is still a fail: a context file that names no component scores 0.
2. **Credit needs a structural link.** Guidance counts for the component whose section, metadata record, or JSDoc contains it. Deprecation counts for the declaration that carries the tag or the sentence whose subject it is. Sharing a file is not a link.
3. **Prefer a missed signal to a false one.** Wider phrase matching for usage guidance was tried and rejected: about half of the sampled extra matches were advice about props. The narrower rule and its blind spot are documented instead.
4. **No components, no verdict.** When the inventory is empty, the report says the target is not assessable.
5. **The change ships as ARS v0.4.** Check ids, severities, and category weights are unchanged, so the registry fingerprint is unchanged. v0.3 and v0.4 composites are not comparable.

## Consequences

- Scores move in both directions, and movement between v0.3 and v0.4 says nothing about the audited system. The before/after table is in the [pilot notes](../pilot/NOTES.md).
- The evidence used to freeze Usage guidance at 15 is partly void. The weight was reviewed again on the wider set and stays at 15; see below.
- More checks report `uncovered`, so applicability matters more when reading a score.
- The rubric still rests on judgment. No study found so far validates the weights, and nobody has tested whether the score predicts agent behaviour.

## Usage guidance weight, reviewed on 12 systems

**Decision: keep 15.** The systems are the 12 with a scorable inventory, audited at the repository root under v0.4.

- **The category still separates systems.** Scores run from 0 to 91.1. Its spread (standard deviation 24.5) is the second widest, after Agent metadata (27.9).
- **The exact number matters little.** Moving 5 points to or from Docs & examples shifts no composite by more than 3.5 and only reorders systems already within about 4 points of each other.
- **Removing it would hide a real gap.** Rolling the full weight into Docs & examples, the fallback in ADR 0003, raises composites by up to 10.3 points.
- **Raising it is not justified either.** The check misses guidance that is phrased differently, so a higher weight would amplify a known blind spot.

This shows the weight is stable, not that it is correct. Only a behavioural test can show that. Revisit it when one exists.
