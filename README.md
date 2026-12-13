# TheyChat — coded implementation (Stage 7)

Working front-end of the TheyChat city-community website: retro early-2010s social-network style, three languages (EN / RU / KZ), responsive (desktop / tablet / mobile). Plain HTML, CSS and JavaScript — no build step, no dependencies. Code was generated with AI assistance (Claude) and reviewed by the team.

## Run
Open `index.html` in a browser, or serve the folder: `python3 -m http.server 8000` → http://localhost:8000
Internet is only needed for the Inter / Noto Sans web fonts (the site falls back to system fonts without it).

## Demo scenario (same as the Figma prototype)
1. `index.html` Welcome → pick language (EN/RU/KZ) → **Continue as guest**
2. Guest feed → tap **Like** → modal "Log in or register" → **Log in**
3. Wrong password → error message; then `marat@example.com` / `Test1234` → feed
4. Publish a post (empty text shows an error), like, comment, save, report
5. **Groups** → filter by category / district → open *Almaty Photographers* → **Join** (members 1 248 → 1 249) → open **Chat** and write a message
6. Switch the language in the header (globe) or in **Settings**
7. **Weather** (3 cities, 7-day forecast) and **Calendar** (December 2026, public holidays and events)
8. Moderator: log out, log in as `elena@example.com` / `Mod12345` → **Reports** → select a report → action → confirm (the first confirmation shows an error state with **Retry**, the second succeeds) → entry in the action log

Other flows: Register (validation), Password recovery (`marat@example.com` = link sent, any other = "e-mail not found"), private group (*Our Yard — Sunkar*) → "Request sent", `weather.html?error=1` shows the error state.

## Structure
```
index.html login.html register.html recover.html      auth / guest
feed.html groups.html group.html                      main pages
weather.html calendar.html messages.html              utilities
profile.html settings.html reports.html               account / moderator
css/style.css   design tokens (:root variables = Figma Variables) + components + responsive rules
js/icons.js     line icon set (inline SVG)
js/data.js      fictional sample data (users, groups, posts, weather, holidays, events)
js/i18n.js      EN / RU / KZ dictionary (Kazakh to be reviewed by a native speaker)
js/app.js       layout, auth, pages, modals, toasts, state (localStorage)
```

## Design → code mapping (for the defense)
| Figma | Code |
|---|---|
| Variables (colors, spacing, radius) | CSS custom properties in `:root` (`--primary-500`, `--s4`, `--r-s`) |
| Text styles | `h1`, `h2`, `h3`, `body`, `.caption` |
| Components + Variants (Button, Input, Card, Menu item…) | CSS classes with modifiers (`.btn-primary`, `.btn-positive`, `.mitem.active`) and states (`:hover`, `:active`, `:disabled`, `:focus-visible`) |
| Auto Layout | `display:flex` / `grid` + `gap` |
| Grid 180 / 520 / 308 | `.container{grid-template-columns:180px 520px 308px}` |
| Breakpoints 1440 / 768 / 360 | `@media (max-width:1099px)` icon rail, `(max-width:699px)` bottom bar |
| Variable `lang` (Strings) | `lang` + `STR` dictionary + `t()` |
| Variables `isLoggedIn`, `group1Joined`, `group1Members`, `modalOpen` | `getUser()`, `store 'mem'`, `members()`, `openModal()` |

## Notes
- "Today" is fixed to 13 Dec 2026 (`TODAY` in `data.js`) so the demo looks the same on any date. All data is fictional.
- State is kept in `localStorage` (prefix `tc_`); clear it to reset the demo.
- Icons are drawn in the same line style as the team's Figma icon set; replace the paths in `js/icons.js` with the exported SVGs if exact shapes are needed.
- No third-party logos or assets are used.

## Deploy
GitHub Pages: push the folder to a repository → Settings → Pages → Deploy from branch `main` / root. Or drag the folder onto https://app.netlify.com/drop.
