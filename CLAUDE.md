<!-- changed: 2026-12-13 (Claude): created -->
# TheyChat

City-community website front end: three languages (EN / RU / KZ), roles guest / user / moderator, responsive. See README.md for the demo scenario and accounts.

Run: open `index.html`, or `python3 -m http.server 8000`.

## Structure
- `*.html` (13 pages): identical shells; only `<body data-page="…">` differs (`index.html` is `welcome`).
- `css/style.css`: `:root` tokens, components, responsive rules.
- `js/icons.js`, `js/data.js`, `js/i18n.js`, `js/app.js`: loaded in this order by every page. Plain scripts sharing globals.
- `js/app.js`: all rendering and logic. Each page is an entry in `PAGES` with `view()` and `bind()`; `render()` redraws `#app`. State is in `localStorage` with the `tc_` prefix.

A new page needs a shell HTML file, a `PAGES` entry and, if it is in the navigation, an item in `menu()`.

## Rules
1. **Plain HTML, CSS and JavaScript.** No frameworks, libraries, build step or package manager.
2. **Colours and spacing come from CSS variables in `:root`** (`css/style.css`). This includes inline styles and colours used in JavaScript. If no token fits, add one to `:root` first; do not write a literal value.
3. **EN / RU / KZ strings live only in `js/i18n.js`** as `'key': [EN, RU, KZ]`, read with `t('key')`. Fill in all three. This includes `aria-label`, `title` and `placeholder` text. Mark new Kazakh text as needing native-speaker review.
4. **No third-party logos or assets.** Icons are drawn in `js/icons.js`. All sample people and content are fictional.
5. **Mark every file you change.** Add or update one comment at the top of the file, then list the changed files in your reply.
   - HTML (after `<!doctype html>`) and Markdown: `<!-- changed: YYYY-MM-DD (who): what -->`
   - CSS and JS (in `app.js`, after `'use strict';`): `/* changed: YYYY-MM-DD (who): what */`

## Known gaps (existing code, as of 2026-12-13)
Do not copy these patterns. Fix them only when asked.
- Literal colours remain outside `:root` in `css/style.css`, `js/app.js` and `js/data.js` (group colours).
- Many `padding` / `margin` / `gap` values are literal pixels in `css/style.css` and inline styles in `js/app.js`. The Google Fonts link in each HTML page is the only external resource.
- Some `aria-label` values in `js/app.js` are hardcoded English; language names are repeated there.
- `js/data.js` holds trilingual sample content (group descriptions, holiday and event names).

## Checks
There are no automated tests. After a change, open the affected pages in all three languages at desktop, tablet (700–1099 px) and mobile (<700 px) widths, and check the console for errors.
