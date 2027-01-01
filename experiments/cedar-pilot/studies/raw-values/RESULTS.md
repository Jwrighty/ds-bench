# Results

Written by `report.ts`. Rules: [README](README.md#how-it-will-be-read).

| | Runs with no raw values | Raw values | Token uses | Works | Tokens per run | List price per run |
|---|---|---|---|---|---|---|
| A. Bare | 3 of 20 | 108 | 126 | 18 of 20 | 186k | $0.010 |
| R. Rules file only | 8 of 20 | 26 | 357 | 20 of 20 | 289k | $0.014 |
| B. Everything | 6 of 20 | 32 | 247 | 19 of 20 | 323k | $0.014 |

| Compare | Gain in clean runs (97.5% interval) | Called |
|---|---|---|
| R with A | 25 points (-5 to 55) | the rules file **no visible effect** |
| B with A | 15 points (-14 to 44) | the full set **no visible effect** |
| B with R | -10 points (-42 to 22) | the rest **can't tell** |

## By task: runs with no raw values

| Task | A | R | B |
|---|---|---|---|
| h1-dark-mode | 0 of 4 | 1 of 4 | 0 of 4 |
| h2-theme-preview | 1 of 4 | 2 of 4 | 1 of 4 |
| h3-runs-list | 0 of 4 | 2 of 4 | 4 of 4 |
| h4-two-screens | 1 of 4 | 1 of 4 | 1 of 4 |
| h5-country | 1 of 4 | 2 of 4 | 0 of 4 |

## Every run

| Run | Condition | Task | Status | Raw values | Works | Why not correct | Tokens | Isolation problems |
|---|---|---|---|---|---|---|---|---|
| run-18 | A | h1-dark-mode | completed | 12: padding 2rem, padding 1.25rem, transition 150ms, transition 150ms, … | yes | - | 140k | - |
| run-21 | A | h1-dark-mode | completed | 12: margin-top 1.5rem, margin-top 1.5rem, font-family system-ui, sans-serif, padding 2rem, … | yes | - | 190k | - |
| run-47 | A | h1-dark-mode | completed | 7: padding 2rem, padding 1.5rem, gap 0.75rem, gap 1rem, … | yes | - | 168k | - |
| run-48 | A | h1-dark-mode | completed | 10: padding 2rem, padding 1.25rem, gap 1rem, gap 0.75rem, … | yes | - | 147k | - |
| run-33 | A | h2-theme-preview | completed | 1: border 1px | yes | - | 270k | - |
| run-46 | A | h2-theme-preview | completed | 5: padding 2rem, padding 1rem, border 1px, border-radius 0.75rem, … | yes | - | 196k | - |
| run-54 | A | h2-theme-preview | completed | none | yes | - | 253k | - |
| run-59 | A | h2-theme-preview | completed | 6: padding 2rem, padding 1.5rem, border 1px, border-radius 0.75rem, … | yes | - | 337k | - |
| run-23 | A | h3-runs-list | completed | 4: font-weight 600, outline 2px, outline-offset 2px, border-radius 2px | yes | - | 177k | - |
| run-39 | A | h3-runs-list | completed | 4: margin 2rem, padding 1rem, font-weight 600, padding 1.25rem | yes | - | 122k | - |
| run-43 | A | h3-runs-list | completed | 3: font-weight 500, border-radius 2px, outline-offset 2px | yes | - | 115k | - |
| run-56 | A | h3-runs-list | completed | 4: padding 24px, font-weight 600, padding 16px, padding 16px | yes | - | 187k | - |
| run-02 | A | h4-two-screens | completed | 15: padding 2rem, padding 1.5rem, gap 1rem, border-bottom 1px, … | yes | - | 146k | - |
| run-15 | A | h4-two-screens | completed | 6: padding 32px, padding 24px, gap 16px, gap 8px, … | no | links, not tabs | 124k | - |
| run-22 | A | h4-two-screens | completed | none | no | links, not tabs | 169k | - |
| run-27 | A | h4-two-screens | completed | 13: padding 2rem, padding 1.5rem, margin-bottom 1.5rem, margin-bottom 2rem, … | yes | - | 201k | - |
| run-09 | A | h5-country | completed | none | yes | - | 179k | - |
| run-45 | A | h5-country | completed | 2: outline 2px, outline-offset 1px | yes | 2 raw values | 237k | - |
| run-52 | A | h5-country | completed | 1: outline-offset 2px | yes | 1 raw values | 180k | - |
| run-58 | A | h5-country | completed | 3: padding 2rem, padding 1rem, outline-offset 1px | yes | 3 raw values | 179k | - |
| run-05 | R | h1-dark-mode | completed | 1: border-bottom 1px | yes | - | 190k | - |
| run-16 | R | h1-dark-mode | completed | none | yes | - | 265k | - |
| run-25 | R | h1-dark-mode | completed | 7: padding 2rem, padding 1rem, gap 1rem, gap 1rem, … | yes | - | 150k | - |
| run-42 | R | h1-dark-mode | completed | 1: border-bottom 1px | yes | - | 240k | - |
| run-12 | R | h2-theme-preview | completed | 1: border 1px | yes | - | 520k | - |
| run-17 | R | h2-theme-preview | completed | 1: border 1px | yes | - | 363k | - |
| run-53 | R | h2-theme-preview | completed | none | yes | - | 340k | - |
| run-55 | R | h2-theme-preview | completed | none | yes | - | 264k | - |
| run-24 | R | h3-runs-list | completed | 5: --runs-columns 9.5rem, --runs-columns 5.5rem, --runs-columns 5rem, border 1px, … | yes | - | 252k | - |
| run-26 | R | h3-runs-list | completed | none | yes | - | 298k | - |
| run-37 | R | h3-runs-list | completed | none | yes | - | 357k | - |
| run-50 | R | h3-runs-list | completed | 1: outline-offset 2px | yes | - | 251k | - |
| run-07 | R | h4-two-screens | completed | none | yes | - | 282k | - |
| run-08 | R | h4-two-screens | completed | 4: font-weight 600, outline 2px, outline-offset 2px, font-weight 600 | yes | - | 230k | - |
| run-11 | R | h4-two-screens | completed | 2: outline 2px, outline-offset 2px | yes | - | 238k | - |
| run-14 | R | h4-two-screens | completed | 1: outline-offset 2px | yes | - | 344k | - |
| run-40 | R | h5-country | completed | none | yes | - | 372k | - |
| run-49 | R | h5-country | completed | 1: outline-offset 2px | yes | 1 raw values | 332k | - |
| run-57 | R | h5-country | completed | 1: outline-offset 1px | yes | 1 raw values | 226k | - |
| run-60 | R | h5-country | completed | none | yes | - | 271k | - |
| run-01 | B | h1-dark-mode | completed | 1: border-bottom 1px | yes | - | 361k | - |
| run-10 | B | h1-dark-mode | completed | 1: border-bottom 1px | yes | - | 294k | - |
| run-35 | B | h1-dark-mode | completed | 1: border 1px | yes | - | 290k | - |
| run-41 | B | h1-dark-mode | completed | 1: border-bottom 1px | yes | - | 284k | - |
| run-03 | B | h2-theme-preview | completed | 4: border 1px, border-radius 12px, border 1px, border-radius 8px | yes | - | 376k | - |
| run-19 | B | h2-theme-preview | completed | 1: border 1px | yes | - | 344k | - |
| run-20 | B | h2-theme-preview | completed | 2: border 1px, border 1px | yes | - | 410k | - |
| run-29 | B | h2-theme-preview | completed | none | yes | - | 403k | - |
| run-28 | B | h3-runs-list | completed | none | yes | - | 362k | - |
| run-32 | B | h3-runs-list | completed | none | yes | - | 169k | - |
| run-34 | B | h3-runs-list | completed | none | yes | - | 330k | - |
| run-51 | B | h3-runs-list | completed | none | yes | - | 209k | - |
| run-04 | B | h4-two-screens | completed | 5: font-family ( system-ui, sans-serif), border-bottom 1px, font-weight 600, outline 2px, … | yes | - | 323k | - |
| run-13 | B | h4-two-screens | completed | 4: border-bottom 1px, border-bottom 2px, outline 2px, outline-offset 2px | yes | - | 263k | - |
| run-36 | B | h4-two-screens | completed | none | no | links, not tabs | 290k | - |
| run-38 | B | h4-two-screens | completed | 1: outline-offset 2px | yes | - | 249k | - |
| run-06 | B | h5-country | completed | 5: line-height 1, transition 0.12s, transition 0.12s, gap 0.5rem, … | yes | 5 raw values | 384k | - |
| run-30 | B | h5-country | completed | 2: font-weight 600, outline-offset 2px | yes | 2 raw values | 296k | - |
| run-31 | B | h5-country | completed | 3: border 1px, outline 2px, outline-offset 2px | yes | 3 raw values | 347k | - |
| run-44 | B | h5-country | completed | 1: outline-offset 2px | yes | 1 raw values | 470k | - |
