# Date Calculator

Days between two dates (every day or weekdays only), a date plus or minus some days, weeks or months, and a countdown.

Live at **[raiwet.ca/date-calculator](https://raiwet.ca/date-calculator/)**, served by GitHub Pages from `docs/`.

## Before relying on it

- **Statutory holidays count as weekdays.** It doesn't know any holidays.
- **The first day isn't counted** unless "Count the first day too" is ticked. For a deadline, check how the rule in question counts.
- **A month later is the same day of the next month,** or its last day if it's too short, so adding a month and then taking it off doesn't always get you back.
- **The countdown is kept only in this browser.**

## Files

| File | What it is |
| --- | --- |
| `docs/index.html` | The page |
| `docs/assets/css/style.css` | This tool's own styles |
| `docs/assets/js/days.js` | The counting |
| `docs/assets/js/app.js` | The page itself |
| `docs/assets/svg/icon.svg`, `docs/assets/png/icon.png` | Its icon (the PNG is for home screens) |

## Tests

The tests check that it opens without errors, can be installed, works offline, opens its Guide, and does its job. They run on GitHub after every push.

To run them on your own computer (needs Node):

```
cd tests
git clone https://github.com/raiwet/raiwet.github.io .site
npm ci
npx playwright install chromium
npx playwright test
```

## Shared files

It also loads files shared by all the tools from the main site (raiwet.github.io), by
dated release. This one uses **2026-12-23**:

- `/projects/assets/css/2026-12-23/`: `tool.css` (the base look), `popup.css` (the Guide pop-up) and `scroll.css` (scroll bars)
- `/projects/assets/js/2026-12-23/`: `dates.js` (dates as yyyy-mm-dd), `look.js`, `remember.js`, `guide.js`, `popup.js`, `install.js` and `store.js`

To move it to a newer release, change `2026-12-23` in `docs/index.html` and `docs/sw.js`, and check
the tool still looks and works right. Details are in the main site's `docs/projects/assets/README.md`.

The countdown is saved in the browser on raiwet.ca, so it isn't affected by which repo
serves the page.
