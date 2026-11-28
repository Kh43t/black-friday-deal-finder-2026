# black-friday-deal-finder-2026

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Kh43t/black-friday-deal-finder-2026/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Kh43t/black-friday-deal-finder-2026/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

True Low v2 — a real Black Friday deal finder. 106 deals across 12 stores, found and checked on 28 Nov 2026 (Black Friday weekend) against the stores and the deals sources that report them, with 68 of them confirmed still live at the 19:20 WIB check. Every deal shows its product, store, store link, sale price, usual price, discount and check time — plus an honest verdict on whether it is really a deal (TRUE LOW, STRONG DEAL, ROUTINE SALE, or INFLATED LIST when the “was” price is padded). Search and filters by category, store, discount and verdict all work; two quick toggles show deals whose sale ends today and deals under $50; deals can be sorted by deal score, discount, dollars saved or price; the same product is compared across stores wherever a second price was found. Each store card notes when that store's sale ends.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — a desktop view and a phone view both work. No build step, no network requests: the site is static files under `app/`, and the deals live in `app/catalog.js`.

## How the deals were checked

Each deal names its source and the date that source reported the price (WIRED, 9to5Toys, 9to5Google, Mashable, iClarified, TopSave, TradingView, USA Today, DealNews, Tom's Guide, Product Bible, Best Buy's Black Friday release, Costco.com, Nintendo.com, RetailShout, Kart Deals, ComicBook, Miami Herald). Prices were verified by the agent on 28 Nov 2026, 19:20 WIB, and deals confirmed live that day carry a ● LIVE 28 NOV badge. The discount is always computed from the sale price and the usual price, so it adds up. Where a store's “was” price looked padded against the product's usual street price, the verdict says so plainly instead of repeating the claim. Sale end dates come from the retailers' own announcements: Best Buy, Kohl's and Macy's end 28 Nov; Walmart and Target end 29 Nov; Amazon and Costco run to 30 Nov; Home Depot runs to 2 Dec.

## Layout

- `main.ts` — the program that hands the site in (copies `app/` + `screenshots/`, writes `dossier.json`)
- `app/index.html` — the page shell
- `app/style.css` — the midnight-market theme
- `app/app.js` — wiring: stats, chips, controls, routing
- `app/render.js` — the deal cards and the deal detail page
- `app/browse.js` — search / filter / sort
- `app/scoring.js` — discount math, verdicts, deal score
- `app/catalog.js` — the 106 checked deals, 12 stores, sale end dates
- `app/icons/` — original category icons
- `screenshots/` — renders of the site itself

---

<sub>Entered on [make.fun](https://make.fun/?ref=9yp9qr3g&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
