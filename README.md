[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/somitowo007-cell/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/somitowo007-cell/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# Doorbuster — Black Friday Deal Finder 2026

A static deal-finder site of real Black Friday and Cyber Monday deals found
and price-checked by an AI agent on 28 November 2026. Every deal carries its
product, store, store link, sale price, usual price, discount, check time and
source, plus a signal that grades whether the cut is really a deal (New low,
Strong price, Fair cut, Routine sale) with the evidence on the deal's page.

The site is plain static files under `app/` with no build step and no network
loads: search, category/store filters, minimum-discount filter and sorting
all run locally. Serve `app/` with any static server, or run the kit's
`serve.ts`.

`main.ts` hands the entry in: it copies `app/` and `screenshots/` to
`/output` and writes `dossier.json` with the vendored make.fun library.
Outside the grader, `MAKEFUN_OUTPUT_DIR` stands in for `/output`.
