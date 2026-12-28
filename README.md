# Company search

Find a company even when you don't type its registered name exactly. A take-home project for FileSure, using a list of 600 made-up companies.

**Live page:** https://hayagreevanps.github.io/company-search/

## Features
- Search by current name, old name, or full or partial company number
- Allows small spelling mistakes and missing or extra spaces
- Ignores words such as “Private Limited”, “Pvt Ltd” and “LLP”
- Filters by state and status
- Tells similar companies apart: number, state, incorporation date, paid-up capital, status and old name
- Warns when several companies have the same name
- Suggests what to try when nothing matches
- Keeps the search and filters in the link, so it can be shared
- White and grey layout for laptop and phone

## Run it on your computer
You need Python 3 for the local server and Node.js for the tests.

```bash
git clone https://github.com/hayagreevanps/company-search.git
cd company-search
python3 -m http.server      # open http://localhost:8000
node test.js                # run the search checks
```

Opening `index.html` directly does not work, because the browser blocks loading the CSV file.

## How it works

```mermaid
flowchart LR
  A[companies.csv] --> B[Parse in the browser]
  C[Search text and filters] --> D[Clean and compare]
  B --> D
  D --> E[Score and rank]
  E --> F[Results or help message]
```

| File | Purpose |
|---|---|
| `index.html` | Page, styles and screen behaviour |
| `search.js` | CSV reading, spelling tolerance and ranking |
| `companies.csv` | Company list |
| `test.js` | Search checks |

## Search rules
1. Text with 4 or more digits is treated as a company number. An exact number ranks first, then partial matches.
2. Otherwise, each word typed must match a word in the current or old name, unless the joined text matches (for example “blue peak” and “Bluepeak”).
3. Typos allowed: none for words under 4 letters, 1 for 4–7 letters, 2 for longer words.
4. Old-name matches are weighted slightly below current-name matches.
5. When scores are equal, Active companies come first, then A to Z.

## Decisions
- **No server or framework:** 600 records can be searched in the browser, and free static hosting is enough.
- **Search logic kept separate:** `search.js` can be tested without opening the page.
- **25 results at a time:** keeps the page quick to draw.

At the scale of a real registry, search should move to a server with a search index.

## Testing
`node test.js` checks misspellings, old names, company numbers and no-match cases. Browser checks were also run at 1280 px and 360 px widths, with no script errors.

| Search speed (median) | Test computer | 6× slowed processor |
|---|---|---|
| Normal searches | about 10 ms | 50–75 ms |
| Very long nonsense | 23–35 ms | 170–250 ms |

These are simulations and exclude page download time.

## Known limits
- Symbols, emoji or non-English text show unhelpful advice about “Private Limited”.
- A partly wrong search such as “chandika banana” does not suggest “Chandika”.
- Spellings further off than the typo allowance are not found.

## Use of AI
The page was built with Claude. One bug in its first version, a “Show more companies” button that stayed visible with a single result, was found on the live page and fixed. The colours were then changed to white and grey. Chats are to be saved in the `ai-chats` folder.
