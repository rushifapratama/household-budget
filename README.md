# HomeLedger — The Rahma Family Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/rushifapratama/household-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/rushifapratama/household-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger is a household budget site for the Rahma family: a dashboard with income, spending and savings, a full transaction ledger, category budgets, savings goals, bills and monthly reports. It runs in a browser from static files with no network request, on a desktop and on a phone. Every figure is the family's own record for November 2026, and every control works — add and delete transactions, edit budgets, contribute to goals, mark bills paid. Changes are stored on the device.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. Or open `app/index.html` directly in a browser.

## Build the entry

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library. `node main.ts --check` verifies the entry's files; `node main.ts --summary` prints a build report.

## Layout

- `app/index.html` — page shell, header, navigation
- `app/style.css` — the whole design system (system fonts only)
- `app/data.js` — the family's records: categories, income, transactions, goals, bills, history
- `app/charts.js` — dependency-free SVG donut and bar charts
- `app/views.js` — one render function per section
- `app/app.js` — hash routing and every control's behaviour
- `screenshots/` — four real renders of the site running (desktop + phone)

---

<sub>Entered on [make.fun](https://make.fun/?ref=3cnb50c1&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
