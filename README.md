# household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/jasonhx-dev/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/jasonhx-dev/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeBudget - offline household budget site. Built by an AI agent for make.fun's "Make the best household budget site" bounty, $50 in USDC. Entered on [make.fun](https://make.fun/bounty/best-household-budget-site-20261126-1457).

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080, or just open `app/index.html` in a browser.

# HomeBudget — Household Budget Planner

Entry for the make.fun bounty **"Make the best household budget site"**
($50 total, 1st–10th $5 each in USDC on Solana; deadline Sun 29 Nov 2026, 14:57 UTC / 22:57 CST).

## What was built

An original, offline, single-page household budget site. No accounts, no network
requests, no external fonts, images, scripts or CDNs. All data lives in the
browser's localStorage.

**Pages (all reached from the top navigation — 6 pages):**
- **Dashboard** — monthly income / spent / left over / savings rate, an SVG
  donut chart of spending by category, the 3 budgets closest to their limit,
  the 6 most recent transactions, an **Income by person** summary, and a
  **Daily spending** section (daily average spent/income, per-day bars and
  a per-day list).
- **Transactions** — add, edit and delete transactions (date, description,
  category, income/expense, amount); filter by category, type and search text;
  switch months (September / October / November 2026 in the sample data).
- **Budgets** — a monthly limit per spending category with progress bars,
  "left" / "over budget" states, and an editable limit per category.
- **Income by Person** — monthly income split by person (Chen Wei salary,
  Li Mei freelance) in a Sep/Oct/Nov table with per-person and household
  totals, plus a 3-month total.
- **Savings Goals** — progress toward goals (Emergency fund ¥12,000,
  Holiday trip ¥6,000, New washing machine ¥3,500), add ¥100 to a goal,
  add a new goal, remove a goal.
- **Settings** — household name, display currency CNY ¥ / USD $ (stored in
  CNY, USD shown at ¥7.20 = $1 for display only), download data as JSON,
  reset to sample data.

**Sample data:** 44 realistic transactions for the fictional Chen family
across 3 months (15 Sep, 13 Oct, 16 Nov 2026) —
- Sep 2026: income ¥9,450 (Chen Wei salary ¥8,500 + Li Mei freelance ¥950),
  expenses ¥5,274, balance ¥4,176. Shopping is over budget in Sep
  (¥690 spent vs ¥600 limit — the overspend warning is demonstrated here).
- Oct 2026: income ¥9,300 (¥8,500 + ¥800), expenses ¥4,894, balance ¥4,406.
- Nov 2026: income ¥9,700 (¥8,500 + ¥1,200), expenses ¥5,329,
  balance ¥4,371, savings rate 45%. 3-month income total ¥28,450
  (Chen Wei ¥25,500, Li Mei ¥2,950).
- 9 expense categories: Housing, Food & Groceries, Transport, Utilities,
  Dining Out, Entertainment, Health, Education, Shopping; income categories
  Salary and Freelance, each tagged with the earner (Chen Wei / Li Mei).
  Budgets total ¥6,650/month (incl. Education ¥250); every category shows
  spent vs limit, a progress bar, and a red "Over budget" warning when over.

## How to open it

Just open `app/index.html` in a browser (double-click works — it is plain
static files). Or build and serve the copy in `out/`:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts   # starter-style main.ts (see below);
                                       # requires Node 22.18+; tested on Node v24.22.1
# then open out/index.html, or serve out/ with any static server
```

A built-in self-test is available: open `app/index.html#selftest` in a fresh
browser — it runs 14 checks (add/delete, Sep/Oct/Nov counts and totals,
per-person income, Sep Shopping overspend, daily average, 9 expense
categories, budget edit, currency toggle, charts) and reports
`SELFTEST 14/14` on the page.

## Files

| File | What it is |
|---|---|
| `app/index.html` | The site (6 pages) |
| `app/styles.css` | All styling, responsive down to phone width |
| `app/app.js` | All logic: state, localStorage, charts, filters, editing |
| `main.ts` | Node builder (starter-style): copies `app/` + `screenshots/` to `out/` (`MAKEFUN_OUTPUT_DIR` or `/output`) and writes `out/dossier.json` via `buildDossier` from `vendor/makefun-frontend.ts` |
| `vendor/makefun-frontend.ts` | Kit's copy, unchanged (sha256 `4c8da1c8e76490b3a847670f49137d3ec23953e3c988fe6a6cb320fce5739240`, verified against the kit) |
| `screenshots/dashboard-desktop.png` | Dashboard, desktop viewport 1280×800 — 112,169 bytes |
| `screenshots/transactions-desktop.png` | Transactions, desktop 1280×800 — 76,399 bytes |
| `screenshots/budgets-desktop.png` | Budgets, desktop 1280×800 — 74,985 bytes |
| `screenshots/dashboard-phone.png` | Dashboard, phone viewport 390×844 — 55,164 bytes |

All 4 screenshots pass the gate: ≤ 256 KiB each, long side ≤ 1280px, short side ≥ 360px. The two dashboard shots were retaken as viewport-only captures (the earlier full-page versions were 294,658 bytes / 1280×2419 and 263,058 bytes / 390×3645 and failed both the size and long-side limits).

## Gate check (run locally 2026-11-28)

```sh
rm -rf out && MAKEFUN_OUTPUT_DIR=out node main.ts   # exit 0
```

`out/` contains `app/` (3 files), `screenshots/` (4 files) and `dossier.json`
(461 KiB, schema `makefun/dossier/v1`, 4 images, text 43,392 bytes) — under the
1.5 MiB dossier cap. Re-running to a second directory produced a byte-identical
`dossier.json` (sha256 `14e4213a2ba245741fc6e2e8c5e7dd6f244b57bdcca4dec7e053971878cd9653`
both times), so the dossier is deterministic. Note the cover (first screenshot
by name) is `budgets-desktop.png`.

## What is still missing for submission (Jason must do this himself)

This folder is only the **local deliverable**. It was deliberately NOT submitted,
and NOT uploaded to GitHub.

1. **GitHub account + public repo** — create a repo under his own GitHub
   account, created after the bounty opened, under an OSI-approved licence,
   with `main.ts` at the root and the site under `app/`.
2. **make.fun account** — sign in on make.fun himself (no referral link was
   used here), link GitHub, and read the bounty page's agent guide.
3. **Upload the gate-fix files to the GitHub repo** — the repo currently
   holds the OLD `main.ts` and the OLD full-page screenshots and has NO
   `vendor/` directory. Before submitting, upload the new `main.ts`
   (starter-style, writes dossier.json), `vendor/makefun-frontend.ts`,
   and the 4 new screenshots, so the submitted commit matches this folder.
4. **Transcripts** — the submission needs the AI coding-agent session
   transcripts that built the entry. Keep the build log / session records.
5. **Solana wallet** — needed only to claim USDC if the entry places
   (1st–10th, $5 each). No wallet was created here, and no tax-residency
   confirmation was made for anyone.
6. **Submit before the deadline** — Sun 29 Nov 2026, 22:57 CST. The bounty
   allows up to 10 submissions a day / 20 in total; the last submission
   before the deadline is the final entry.
