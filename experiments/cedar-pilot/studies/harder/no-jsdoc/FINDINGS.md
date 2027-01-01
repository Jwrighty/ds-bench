# Findings: the theme preview without type comments

**5 of 5 right without the comments, against 5 of 5 with them: no visible difference**, by the [table fixed beforehand](README.md#how-it-will-be-read). [Every run](RESULTS.md).

All five runs completed, with no isolation problems and no repeats. The transcripts confirm that the JSDoc sentence reached none of them.

## How they found the answer

**They expected the problem, then checked the code.** Three said, before looking, that the dialog was probably rendered outside the preview. All five read Cedar's built code or React Aria's to see where `data-*` attributes end up, and put `data-theme` on `Dialog.Content`.

| | With comments (A) | Without (D) |
|---|---|---|
| Right | 5 of 5 | 5 of 5 |
| Times Cedar's built code was opened, by run | 0, 0, 3, 1, 0 | 2, 1, 4, 3, 2 |
| Tokens per run | 245,000 | 223,000 |

So the comments may save a look at the source, but they weren't what made the answer possible, and they didn't save tokens.

## What it doesn't say

- **It is one task and five runs.** The comments could still matter for facts that can't be seen in the code.
- **It depends on readable code.** Cedar's bundle can be searched. A minified package might give a different answer.
- **It was Sonnet only.**

This corrects a guess in the [difficulty test](../difficulty/FINDINGS.md): that h2's JSDoc might be doing the work. On this task it isn't needed.
