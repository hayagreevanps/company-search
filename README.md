# Company search

Find a company even when you don't type its registered name exactly.
A search page over 600 made-up companies, built as a take-home project for FileSure.

**Live page:** https://hayagreevanps.github.io/company-search/

## Features
- Search by current name, old name, or full or partial company number
- Handles small spelling mistakes, missing or extra spaces, and "Pvt Ltd" style endings
- Filters by state and status
- Tells similar companies apart: state, incorporation date, paid-up capital, status and number
- Warns when several companies share the exact same name
- Suggests what to try when nothing matches
- Copy button for company numbers, and shareable search links
- White and grey layout for laptop and phone

## How it works

```mermaid
flowchart LR
  A[companies.csv] --> B[parseCSV]
  C[Search box and filters] --> D[search]
  B --> D
  D --> E{Any match?}
  E -- Yes --> F[Ranked results]
  E -- No --> G[Help and suggestions]
```

| File | Purpose |
|---|---|
| `index.html` | Page layout, styles, filters and results |
| `search.js` | CSV reading, matching and ranking |
| `companies.csv` | The company list |
| `test.js` | Automated search checks |

## Matching rules
- Capitals, punctuation and words such as "Private", "Limited", "LLP", "and" and "the" are ignored.
- Typos allowed per word: none under 4 letters, 1 for 4–7 letters, 2 for 8 or more.
- A half-typed word matches the start of a name word.
- Old-name matches rank slightly below current-name matches.
- For equal scores, Active companies come first, then A to Z.
- Input with 4 or more digits is treated as a company number.

## Decisions
- **Runs in the browser:** 600 rows are small enough, so there is no server or build step.
- **No search library:** the matching rules stay short and can be explained and tested.
- **12 results per page:** easy to scan, with Previous and Next buttons.

At real registry size, search would move to a server with a search index.

## Run it on your computer
```
python3 -m http.server
```
Then open http://localhost:8000. Opening `index.html` directly will not load the list.

## Test it
```
node test.js
```
These checks cover search results, not what appears on screen. The page was also checked in a headless Chromium browser at 1280 px and 360 px widths.

## Speed
Median time to search and redraw, from a simulated test (page download not included):

| Search | Test computer | 6× slowed processor |
|---|---|---|
| Normal | about 10 ms | 50–75 ms |
| Very long nonsense | 23–35 ms | 170–250 ms |

## Problem found and fixed
An earlier "Show more companies" button appeared when there was only one result. A CSS `display:block` rule overrode the button's `hidden` attribute. Adding `#more[hidden]{display:none}` fixed it.

## Known limits
- Symbols, emoji or non-English text show unhelpful advice about "Private Limited".
- If one word of a search matches nothing (`chandika banana`), no suggestion is offered.
- Sound-alike spellings beyond the typo allowance are missed.
- Very long searches can lag slightly on slow phones.

## AI use
Built with Claude. The chats are in the `ai-chats` folder.

*All company data here is made up.*
