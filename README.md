# Hearth Ledger

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/idzeko50-netizen/best-household-budget-site-20261126/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/idzeko50-netizen/best-household-budget-site-20261126/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth Ledger is one household's budget, kept in the open. The Okafor
household — a fictional family of three renting in Columbus, Ohio — tracks
its November 2026 money here: what it earned, spent and saved, its savings
goals, and how the month measures against the 50/30/20 rule and the average
American household.

## What is in it

- **Overview** — November at a glance: take-home pay, spending, savings,
  savings rate, where the money went (doughnut chart), the biggest
  transactions, budget health, and a twelve-month trend line.
- **Budget** — planned against actual for every category, with bars. Change
  a planned amount and the totals and charts move with it.
- **Transactions** — the full November ledger, receipt by receipt (35
  transactions that add up to the category actuals). Add, edit, delete,
  filter by category and search. Earlier months are shown as category
  totals from the ledger history, and you can add receipts to them too.
- **Goals** — four savings goals with progress bars. Contribute to one, or
  add a goal of your own.
- **Plan** — the 50/30/20 split computed from the household's own numbers,
  the BLS Consumer Expenditure Survey 2024 benchmarks, the Census median
  household income, and a "what to do next" list computed from the numbers.

Every figure is labelled with its source. National figures come from the
Bureau of Labor Statistics (Consumer Expenditure Survey 2024, Report 1119)
and the U.S. Census Bureau (American Community Survey 2024, table B19013);
the 50/30/20 rule is Warren & Tyagi's, from *All Your Worth* (2005). The
household itself is fictional — see RESEARCH.md for every figure and source.

## How to run it

No build step, no network at runtime. Serve `app/` with any static server:

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `app/index.html` from any static host. Your edits (plan changes,
transactions, goal contributions) are saved in the browser's localStorage
on your device only; "Reset the example data" in the footer restores the
original ledger.

## How it is built

- `app/index.html` — the shell: header, navigation, month picker, footer.
- `app/style.css` — the ledger look: pine ink, pale sage paper, hairline
  rules, tabular figures.
- `app/data.js` — the household's records: categories, plan, monthly
  actuals, the November ledger, goals, and the national benchmarks.
- `app/views.js` — the five pages, one function per route.
- `app/charts.js` — the charts, drawn with the vendored Chart.js.
- `app/main.js` — the store (month, edits, localStorage) and the hash
  router.
- `app/vendor/chart.min.js` — Chart.js 4.4.7 (MIT), loaded lazily so the
  first load stays small.
- `main.ts` — the hand-in program (Node 22, standard library only): copies
  `app/` and `screenshots/` to the output directory and writes
  `dossier.json` with `vendor/makefun-frontend.ts`.
- `serve.ts` — the local static server above.
- `shots.json` — the screenshot scenes.

## License

MIT — see LICENSE.
