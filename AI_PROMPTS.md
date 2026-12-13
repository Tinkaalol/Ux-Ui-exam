# TheyChat — AI prompt log (Stage 7: design → code)

**Tool:** Claude (Anthropic), chat interface. **Team:** Prudnikova Elizaveta, Abdulin Daniyar.
**Note:** the prompts below are condensed and translated into English from the real working session (the original conversation was in Russian). Each step lists the input given to the AI, the prompt, and what was done with the result.

## Step 1. Context and input material
**Input:** project brief/TS (PDF), JTBD, user flows (FigJam), screenshot of our UI kit (24 icons, 3 button colors × 3 states, search bar), Figma handoff pack (tokens, grid, components, screens, strings).
**Prompt:** "We are building TheyChat, a city-community website in the style of an early-2010s social network. Here are our brief, user flows and UI kit. Remember the stage requirements and the constraints: no third-party logos or assets, three languages (EN/RU/KZ), roles guest / user / moderator."
**Result:** shared context for all following steps.

## Step 2. Design tokens
**Prompt:** "From our UI kit and palette create a list of design tokens: colors, spacing (4–48), radius, text styles (Inter), shadows. Check text/background contrast against WCAG AA and fix colors that fail."
**Result:** `:root` CSS variables in `css/style.css` mirroring Figma Variables; green button color darkened (white label contrast 3.4:1 → 5.2:1).

## Step 3. Layout and grid
**Prompt:** "Desktop 1440: header 48 px, container 1040 px = left menu 180 + content 520 + right column 308, gaps 16. Tablet: menu collapses to a 56 px icon rail. Mobile: bottom navigation bar. Implement with CSS grid/flex, no framework."
**Result:** `.container` grid and responsive media queries (≥1100 / 700–1099 / <700).

## Step 4. Components
**Prompt:** "Implement our components as reusable CSS classes with all states: Button (primary blue, positive green, secondary white, danger; default/hover/pressed/disabled), Input with error state, Search Bar, Card, Menu item (active), Tabs, Chips, Avatar, Post, Comment, Group card, Chat bubble, Modal, Toast, Weather card, Calendar grid. Retro look: subtle gradients, 1 px borders, small radius."
**Result:** component classes in `css/style.css`.

## Step 5. Icons
**Prompt:** "Draw inline SVG icons in the same line style as our icon set: news, groups, messages, weather, calendar, profile, search, bell, globe, like, comment, save, report, pin, lock, plus weather icons. Provide an `icon(name,size)` helper."
**Result:** `js/icons.js` (to be replaced by the team's exported SVG if needed).

## Step 6. Multilingual interface
**Prompt:** "Create an i18n dictionary with keys for every UI string in EN, RU and KZ (52+ keys from the handoff pack), a `t(key)` helper, language switch in header and settings that applies immediately and is saved. Dates must be localized; write Kazakh month/day names manually in case the browser has no kk locale."
**Result:** `js/i18n.js`, `fmtKZ()` in `js/app.js`.

## Step 7. Screens and logic from user flows
**Prompt:** "Implement the user flows as a multi-page static site: welcome → guest feed → locked actions open a 'Log in or register' modal → login with validation and wrong-password error → feed with post composer (empty/too long errors), like, comment, save, report → groups with search/category/district filters → group page (posts, chat, about) with Join and member counter → weather (3 cities, 7-day forecast, loading and error states) → calendar with public holidays and local events → messages → profile → settings. Use fictional Almaty data. Keep state in localStorage."
**Result:** 13 HTML pages, `js/app.js`, `js/data.js`.

## Step 8. Moderator flow
**Prompt:** "Add a moderator-only reports page: New/Resolved tabs, report details, actions Dismiss / Delete content / Block user / Delete + block, a confirmation modal, an action log. Show an error state with Retry on the first confirmation to demonstrate error handling. Regular users see a 'no access' state."
**Result:** `reports.html` logic.

## Step 9. Testing and fixes
**Prompt:** "Run an end-to-end browser test of the whole scenario, check for console errors, missing translation keys and horizontal overflow on mobile and tablet. Review screenshots and fix visual bugs."
**Result:** all 17 test steps passed; fixed: comments visible by default (`[hidden]` CSS bug), Kazakh dates partly in English, untranslated error-modal title, missing favicon.

## Step 10. Documentation
**Prompt:** "Write a README: how to run, demo accounts, scenario, file structure, a table mapping Figma concepts (Variables, Auto Layout, Variants, prototype variables) to code, deployment instructions."
**Result:** `README.md`.

## Human review (done by the team)
- Compared the result with the final Figma frames at 1440 px and adjusted spacing, colors and texts.
- Kazakh strings checked by a native speaker.
- All AI-generated code was read, run and tested by the team before submission.
