# Findings: does the rules file stop raw values?

**By the rule fixed beforehand: no visible effect**, for the rules file or for the full set. Most runs in every condition still had at least one raw value.

**Looking closer, there were far fewer of them, and raw spacing nearly vanished.** That was seen after the results, so it is a lead, not the answer to the planned question.

60 of 60 runs completed on `claude-haiku-5-5`, with no isolation problems and no repeats. [Every run](RESULTS.md). [How it was to be read](README.md#how-it-will-be-read).

## The planned answer

| | A. Bare | R. Rules file only | B. Everything |
|---|---|---|---|
| Runs with no raw values | 3 of 20 | 8 of 20 | 6 of 20 |

| Compare | Gain (97.5% interval) | Called |
|---|---|---|
| R with A | 25 points (-5 to 55) | no visible effect |
| B with A | 15 points (-14 to 44) | no visible effect |
| B with R | -10 points (-42 to 22) | can't tell |

"No visible effect" isn't "no effect". The interval for the rules file leaves room for a large gain.

## After the fact: what the raw values were

| | A. Bare | R. Rules file only | B. Everything |
|---|---|---|---|
| Raw values, all runs | 108 | 26 | 32 |
| Runs with raw spacing | **12 of 20** | **1 of 20** | **1 of 20** |
| Cedar token uses | 126 | 357 | 247 |

- **What remains is mostly lines:** `border: 1px`, `outline: 2px` and `outline-offset: 2px` make up 14 of 26 in R and 22 of 32 in B. Bare runs typed whole layouts by hand, such as `padding: 2rem; gap: 1rem`.
- **Chance is an unlikely explanation.** Shuffling runs between conditions within each task gives a gap this large less than once in 1,000 tries, for both R and B against A. But this view was picked after seeing the data, which makes such numbers look better than they are.
- **It fits the first Haiku study,** where all 40 bare raw values were spacing and the full set had one.
- **The full set did no better than the rules file** on any of these.

[`explore.py`](explore.py) prints these numbers.

## Two faults in the measure

- **"Any raw value at all" was too strict.** One `1px` border counts the same as a page of hand-typed spacing, so a fall from 108 to 26 barely shows.
- **`outline-offset` is counted, but Cedar has no token for it.** Agents couldn't have got that right. Without it, clean runs would be 4, 12 and 8 of 20. Even then the rules file falls short of the 16 needed for "stops it".

Neither was corrected, because rules don't change after the first run.

## Also reported

| | A. Bare | R. Rules file only | B. Everything |
|---|---|---|---|
| Screens correct | 18 of 20 | 20 of 20 | 19 of 20 |
| Tokens per run | 186,000 | 289,000 | 323,000 |
| List price per run | $0.010 | $0.014 | $0.014 |

- **The three screens that weren't correct** all used `Tabs` to move between addresses: two in A, one in B. B has the note that says not to.
- **The rules file isn't free.** R used 55% more tokens than A. It also points to an `llms.txt` and an MCP server that R doesn't have.

## What this means for Cedar

- **The rules file is the best-supported piece of the set,** for smaller models and for consistency. The support is a lead that fits two studies, not a passed test.
- **Nothing here supports adding the rest** for this habit.
- **To settle it,** a new study would count runs with raw *spacing*, fixed in advance, on tasks not used here.
