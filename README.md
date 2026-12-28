# Company search

Search 600 made-up companies by name, old name or company number.

## Run
    python3 -m http.server      # then open http://localhost:8000
    node test.js                # search checks

## How it works
`companies.csv` → `search.js` (parse, normalise, score, rank) → `index.html` (filters, results, empty states).
No build step and no server: 600 rows are searched in the browser. At real registry scale this would move to a server with a search index.

- Suffixes such as “Private Limited” are ignored.
- Typos: none allowed for words under 4 letters, 1 for 4–7, 2 for longer.
- Old-name matches rank slightly below current-name matches; ties put Active first.

## Known limits
Sound-alike spellings beyond the typo allowance are missed. Very short mistyped words will not match.
