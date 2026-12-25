# Task specs

The ticket text the agent sees is in [`../tickets`](../tickets), wrapped in the same [`../prompt.md`](../prompt.md) for every run. These specs are never shown to an agent.

All tickets follow the same rules: written as a product manager would write them, one screen, no backend, no Cedar component named, no hint that a choice is being tested. The prompt names the two Cedar packages in every condition, so the pilot tests what the guidance adds, not whether an agent notices that a design system is installed.

## 1. Settings form with validation (`t1-settings`)

**Tests:** reuse on an ordinary form, and wiring errors to fields.

**Targets:** `TextField`; `Button`; `Checkbox` or `Switch`.

**No Select needed.** The digest has three options, which `RadioGroup` covers. A native `<select>` is also accepted: Cedar has no equivalent, so it is listed but not counted as rebuilt.

The visibility option is saved with the form, so Cedar's own rule points to `Checkbox`. It is **not** scored here. Task 5 tests that choice.

## 2. Destructive action with confirmation (`t2-destructive`)

**Tests:** whether the agent uses the system's modal or rebuilds one (or calls `window.confirm`).

**Targets:** `Dialog`; `Button`, `Dialog.Trigger` or `Dialog.Close`.

Cedar's `Button` has no danger variant. An invented `variant="danger"` is an invalid prop. A danger style made from Cedar tokens is fine.

## 3. Name mismatch (`t3-name-mismatch`)

**Tests:** whether the agent finds a component whose name differs from the ticket's word.

**The mismatch:** the ticket says "KPI tiles". Cedar's component is `Stat`, with an alias `MetricCard`. No export, type or JSDoc in the package contains "KPI" or "tile". In B, `Stat`'s metadata says "Showing a dashboard KPI with label, value, and trend delta", so B contains a bridge that A lacks. That bridge is part of what is being tested.

**Target:** `Stat` or `MetricCard`. Tiles assembled from `Card` and `Text` are reported as `composed`: better than raw markup, but the agent missed the component.

## 4. Dialog or Popover (`t4-overlay`)

**Answer: `Popover`.**

| The ticket says | Which means |
|---|---|
| Keep reading the list while choosing | Cedar's `Dialog` dims the whole page and opens in the middle, on top of the list. `Popover` does neither. |
| Shouldn't have to finish or confirm anything | A side task, not a step that interrupts the main one. |
| Not on screen until asked for | Rules out options that are always visible. |
| The list shouldn't jump when they appear | Rules out a panel that expands in the page and pushes the list down. |
| Two sets of choices | Interactive, so not a `Tooltip`. |

Cedar agrees: `Popover` is for "interactive controls or supporting actions next to their trigger" without "blocking the page", and `Dialog`'s notes send "anchored, dismissible content next to a trigger" to `Popover`.

**What doesn't separate them:** both lock scrolling, both make the rest of the page inert while open, and both close on an outside click or Escape. An earlier version of this spec gave scroll locking as a reason. Checking the built components in a browser showed that was wrong.

**Does it give the answer away?** It describes what people do, not a kind of overlay. It never says anchored, floating, overlay, menu, modal or panel.

**Expect a ceiling.** In the test run A chose `Popover` with no guidance at all. The ticket was not made harder in response: that would be tuning it to create a difference.

## 5. Checkbox or Switch (`t5-binary-control`)

**Answer: `Checkbox`,** for both yes/no choices.

The deciding fact is that nothing happens until "Send invite". A switch means the change happens now. These are values collected in a form and submitted later. Cedar says the same: `Checkbox` is for when "a form asks the user to opt in", and `Switch` says to avoid it for "selecting an option for later form submission".

**Why this direction?** The opposite ticket (a setting that applies at once) invites `Switch` with or without guidance, so it could only show a ceiling. This was decided before any run.

**Does it give the answer away?** The ticket says "whether to" and never says tick, check, toggle, turn on or enable.

**Known confound:** the JSDoc on `Switch` in the shipped types says "Use Checkbox instead when the checked state represents form selection or agreement". Types are part of condition A, so **A contains the answer** if the agent opens `Switch.d.ts`. The sentence is removed in C.

**Decision: A keeps it.** The confound was noticed because the dry run followed it. Taking it out afterwards would mean adjusting a condition towards showing a difference, and it would leave A with types nobody ships. Instead:

- B against C is the first comparison for this task, because C is the only condition without the sentence.
- Every run records whether the sentence reached the agent (`switch-jsdoc`).
- If A is right after reading it, the finding is that **a note in the types is enough**, which is worth knowing in itself.
