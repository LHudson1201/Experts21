# Research: Local Couponing & Meal Plan Website for Busy Moms

Researched December 3, 2026. This folder gives the background for the expert agent team that will build the site. Each file covers one topic. Read them in order the first time; after that, jump to the topic you need.

## What we're building (one paragraph)

A website where a busy parent enters a ZIP code and picks their stores. It shows this week's best grocery deals (sales, BOGOs, store coupons, manufacturer coupons, cashback apps), then turns those deals into a family-friendly breakfast, lunch and dinner plan with a shopping list grouped by store. Every recipe is cheap, quick and kid-friendly.

## Index

| # | File | What it covers |
|---|------|----------------|
| 01 | [Project overview](01-project-overview.md) | Target user, problems to solve, MVP features, success measures |
| 02 | [Grocery stores & weekly ads](02-grocery-stores-weekly-ads.md) | Major US chains, when each ad starts, loyalty programs, where ads are published |
| 03 | [Coupon policies & stacking](03-coupon-policies-and-stacking.md) | Store-by-store rules for combining coupons |
| 04 | [Manufacturer, digital & online coupons](04-manufacturer-digital-online-coupons.md) | Sunday inserts, printables, digital clip coupons, cashback apps |
| 05 | [BOGOs, sales cycles & stock-up calendar](05-bogos-sales-cycles-stockup.md) | How BOGOs work, price cycles, month-by-month deal calendar, "buy price" targets |
| 06 | [Data sources & APIs](06-data-sources-and-apis.md) | Where deal, product, recipe and price data can come from, and the limits on each |
| 07 | [Budget benchmarks & food prices](07-budget-benchmarks-food-prices.md) | USDA food plan costs, 2026 grocery inflation, cost-per-serving targets |
| 08 | [Family meal ideas by deal](08-family-meal-ideas.md) | Breakfast, lunch, dinner ideas tied to common sale items |
| 09 | [Budget family recipes](09-budget-family-recipes.md) | 24 cheap, quick, kid-friendly recipes with cost estimates |
| 10 | [Competitive landscape](10-competitive-landscape.md) | Coupon blogs, meal-plan apps, gaps we can fill |
| 11 | [Legal & compliance](11-legal-and-compliance.md) | Coupon fraud rules, scraping, affiliate disclosure, privacy, food safety |
| 12 | [Deal scoring & meal-plan logic](12-deal-scoring-meal-plan-logic.md) | Proposed logic for ranking deals and building a weekly plan |
| 13 | [Open questions & next steps](13-open-questions-next-steps.md) | Decisions the team still needs, including which "local" area |
| — | [Expert roster](expert-roster.md) | The 29 agents (27 experts, orchestrator, meta agent), their job descriptions, and the 39 skills they share |
| — | [Agent brains & personalities](agent-brains.md) | Each agent's model (opus/sonnet/haiku) and why, plus its first name, voice and working style |
| — | [How to talk to your experts](how-to-talk-to-your-experts.md) | How to ask one expert or the whole team, with example multi-expert prompts |
| — | [Sources](sources.md) | Every source used, grouped by topic |

## How much to trust this

- **Store policies change often.** Most policy facts here come from the stores' own pages; some come only from coupon blogs. Each file marks which is which. Agents must re-check a store's official policy page before showing a rule to users.
- **No live weekly ads are stored here.** Ads change every week and differ by store and ZIP. These docs explain *how and when* to get them, not this week's prices.
- **Recipe costs are estimates.** They use typical 2026 US sale prices, not a live price feed. Real costs vary by region.
- **"Local" is not yet defined.** No city or region was given, so this research covers the big national and regional US chains. See [13](13-open-questions-next-steps.md).
