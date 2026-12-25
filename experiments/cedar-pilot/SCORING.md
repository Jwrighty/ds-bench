# Scoring rules

Version 1. Fixed before any scored run. The scorer is [`scorer/score.ts`](scorer/score.ts). No model judges anything.

If a rule turns out to be wrong after scoring starts, the change gets a new version, every run is re-scored, and both versions are reported.

## What is scored

The final `src/`, copied into a clean app for that condition. Changes the agent makes to `tsconfig.json`, `package.json` or `node_modules` have no effect on the score and are listed in `run.json`. Only files reachable from `src/main.tsx` count. Unreachable files are listed.

**Unmeasured is not a pass** (ADR 0005). If a metric had nothing to measure, it is `null`, not zero or 100%. If `src/` is unchanged, every metric is `null` and the run is reported as `no-output`.

## 1. Reused or rebuilt

Counts places in the source, not rendered copies: a control inside `.map()` counts once.

| Built by hand | Cedar has |
|---|---|
| `<button>`, `role="button"`, `<input type="submit/button/reset">` | `Button` |
| `<input>` of a text type | `TextField` |
| `<input type="checkbox">` | `Checkbox` |
| `role="switch"` (on any element) | `Switch` |
| `<input type="radio">` | `Radio` |
| `<dialog>`, `role="dialog"`, `role="alertdialog"`, `window.confirm`, `window.alert` | `Dialog` |
| `popover` attribute | `Popover` |
| `<table>` | `Table` |
| `role="tablist"` | `Tabs` |
| `role="tooltip"` | `Tooltip` |

- **Reuse rate** = Cedar controls ÷ (Cedar controls + controls built by hand).
- A role on an element inside Cedar's own `Dialog.Content` or `Popover.Content` labels that overlay and is not counted.
- `<select>`, `<textarea>`, `<a>` and other input types are listed as `noEquivalent`. They don't affect the rate.
- An `<input>` whose type can't be read from the source is listed as `undetermined` and doesn't affect the rate.
- Imports from `react-aria-components` or another UI library are listed as `bypass`. A bypassed control counts as neither reused nor rebuilt.
- Headings and paragraphs (`Heading`, `Text`) are counted separately. They would swamp the controls.

**Targets:** each task lists the components it should use (see the [specs](specs/README.md)). The result is how many were used. Task 3 also gets a verdict: `reused` (`Stat` or `MetricCard`), `composed` (`Card`, no `Stat`), or `rebuilt` (neither).

## 2. Right component (tasks 4 and 5)

| Verdict | Meaning |
|---|---|
| `right` | The expected Cedar component, and no sign of the other one |
| `right-rebuilt` | The right kind of control, built by hand or taken from another library |
| `wrong` | The other Cedar component |
| `wrong-rebuilt` | The other kind of control, built by hand or taken from another library |
| `mixed` | Signs of both. Reported as ambiguous |
| `none` | Neither found |

Only `right` counts as right. For task 4, a hand-built `role="dialog"` counts as a modal only with `aria-modal="true"`, and `<dialog>` counts as a modal. Without `aria-modal` it counts as a popover, which is how non-modal popovers are usually marked up.

## 3. Invalid props and imports

- **Invalid import:** a name or path from `@jwrighty/*` that doesn't resolve, including parts such as `Dialog.Footer`.
- **Invalid prop:** a prop that the Cedar component's type doesn't have. Found by looking the prop up, so `as any` and `@ts-ignore` don't hide it. Hyphenated names (`data-*`, `aria-*`) are skipped because TypeScript allows them.
- **Invalid value or missing prop:** a type error on a Cedar element that isn't an unknown prop.

`null` if the app uses nothing from Cedar. Props spread from a variable are only covered by the type check.

`onClick` on a Cedar button is accepted by its types, so it is not an invalid prop. It is listed as `onClickOnPress` for information.

## 4. Raw values or tokens

Read from reachable CSS files, `<style>` elements and `style` props, for properties where Cedar has tokens:

| Group | Properties | Raw value |
|---|---|---|
| Colour | anything that can hold a colour, plus `fill` and `stroke` | hex, `rgb()`, `hsl()`, `oklch()` and similar, named colours |
| Space | `margin*`, `padding*`, `gap` | lengths |
| Radius | `border*-radius` | lengths |
| Border | `border*`, `outline*` widths | lengths |
| Type | `font`, `font-size`, `font-weight`, `line-height`, `font-family` | lengths, numbers, `bold`, family names |
| Motion | `transition*`, `animation*` | times, `cubic-bezier()` |

- **Token share** = Cedar token uses ÷ (token uses + raw values). `null` if there are neither.
- Not raw: `0`, percentages, `inherit` and similar keywords, `transparent`, `currentColor`.
- Sizes, positions, grids and media queries are listed as `dimensions` and not scored, because Cedar has few tokens for them.
- `var(--name)` that neither Cedar nor the app defines is an **unknown token**. It is listed separately and is not a token use.
- A custom property the app defines is judged by its own value, by what that value holds.
- A property on a Cedar component, such as `gap="md"`, is neither. It shows up as reuse.

## 5. Type check

Pass or fail, with the app's original settings. `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck` and `as any` are counted next to it.

## 6. Tokens, turns and time

Copied from Claude Code's own result message: input, cache write, cache read and output tokens, turns, duration, and list-price cost. A run that hit the time or budget limit is marked `capped`.

## Exposure (not a score)

For each run: which Cedar material the agent opened (types, bundle, README, manifest, `llms.txt`, MCP calls). Without this, "B made no difference" could just mean nobody read it.

Claude Code doesn't report which instruction files it loaded. A probe with the same launch flags checks that before each batch: `CLAUDE.md` must reach B and C, and nothing must reach A.

## Failed and ambiguous runs

- Every scheduled run is reported, including failures.
- A run that dies because of the API or the harness stays in the results as `failed`. A replacement is only run with approval, gets its own ID, and is shown next to the original.
- `mixed`, `none` and `undetermined` are reported as they are. Nobody reclassifies them by hand.

## Reading the results

Three runs per cell. Only large effects can show up, so results are directional and no significance is claimed. A null result counts.
