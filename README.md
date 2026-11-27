# household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/homsinsahaja/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/homsinsahaja/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**NestEgg** — a working household budget site for the Wijaya family. Track income and spending month by month, keep every budget category inside its limit, and watch savings goals grow. Everything runs from static files in your browser; nothing is sent anywhere.

## What it does

- **Dashboard** — the month at a glance: income, spending, money left, savings rate, a spending-by-category chart, budget progress and the latest transactions.
- **Transactions** — add income or expenses, search, filter by category or type, and delete entries. Saved in your browser (localStorage).
- **Budgets** — a monthly limit for each category with a live progress bar and remaining amount; limits are editable.
- **Goals** — savings goals with progress bars; add funds or create a new goal.
- **Month navigation** — step back and forth through months; seeded data covers September–November 2026.

## Run it

Serve `app/` with any static server and open `index.html`, for example:

```sh
npx serve app
```

or with Node only:

```sh
node --run serve 2>/dev/null || python3 -m http.server --directory app 8000
```

Then open http://localhost:8000. No build step, no network requests, no accounts.

## How it is built

- `main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's vendored `vendor/makefun-frontend.ts`.
- `app/index.html` — page structure and navigation.
- `app/style.css` — the whole design, responsive down to phone size.
- `app/data.js` — seeded household figures and localStorage persistence.
- `app/chart.js` — the spending chart, drawn as inline SVG.
- `app/app.js` — routing, rendering and every control on the page.

---

<sub>Entered on [make.fun](https://make.fun/?ref=homsinsahaja&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
