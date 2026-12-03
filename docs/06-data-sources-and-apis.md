# 06 — Data Sources & APIs

What the build team can actually use to get deals, coupons, products, prices and recipes. **Bottom line:** there is no single official, public API for weekly ads or coupons across stores. Plan for a mix of official APIs, partnerships, manual/assisted curation, and user reports.

## Weekly ads / sale prices

| Source | What it gives | Access | Notes / risks |
|---|---|---|---|
| **Store websites & apps** | Official weekly ad per store | Public web pages | Scraping may break the store's terms of service; pages change often. Needs legal review ([11](11-legal-and-compliance.md)). |
| **Flipp** | Circulars for most US/Canada chains by ZIP | Consumer app; business platform for retailers/brands | No documented public developer API found. Third-party scrapers on Apify use Flipp's internal search endpoint — **likely violates terms; don't build on it without a deal**. A partnership with Flipp is worth exploring. |
| **Commercial data vendors** (e.g. Actowiz and similar) | Weekly circular / price data for top US chains | Paid | Quality unverified; check licensing terms. |
| **Retailer partnerships / affiliate programs** | Product feeds, sometimes promo data | Apply per retailer | Walmart, Target and Instacart run affiliate programs (commission + product data). |
| **Manual curation** | Top 20–40 deals per store per week | Staff or agent-assisted | Practical MVP path for one launch area: an agent reads the official ad and enters structured deals, a human checks. |
| **User reports** | "Saw this price" with photo | In-app | Good for regional stores; needs moderation. |

## Kroger Developer API (official) — best official option found

- Portal: developer.kroger.com. Requires a developer account and app registration.
- **Public (client credentials):** Products API (search catalog, includes price and promo price at a chosen store location), Locations API (stores, chains, departments).
- **Shopper-authorized (OAuth):** Cart API (add items to a shopper's Kroger cart), Identity.
- **Coupons:** No public coupon endpoint was confirmed.
- **Rate limits:** sources disagree (10,000/day for Products vs. 1,600/day per endpoint for Locations) — check the portal.
- Covers all Kroger banners. Lets the site show live sale prices at Kroger-family stores and push a shopping list to the user's Kroger cart.
- (Separately, Kroger's "Item API (KIA)" is a *vendor-side* product data program replacing VIP in 2026 — not useful for us.)

## Coupons

| Source | Notes |
|---|---|
| Store digital coupon galleries | Viewable on store sites/apps; most need login. No public APIs found. |
| Coupons.com / brand sites | Printable and digital manufacturer coupons; publisher/affiliate programs may exist — investigate. |
| Ibotta | Has a performance-marketing network ("Ibotta Performance Network") that powers offers inside retailer sites; possible partnership. |
| Insert schedules | Krazy Coupon Lady publishes the 2026 Save insert schedule. |

## Recipes & nutrition

| API | Price (unverified, check official page) | Useful features |
|---|---|---|
| **Spoonacular** | Free ~50 points/day (one source says 150); paid tiers ~$29 / $79 / $149 per month (1,500 / 4,500 / 10,000 points/day) | Recipe search by ingredients, meal planner, shopping lists, nutrition, **price per serving** estimates, diet/allergy filters |
| **Edamam** | Paid tiers, free developer tier (check) | Strong nutrition and diet/allergy labels |
| **TheMealDB** | Free; premium key via Patreon | Small, simple recipe database; fine for prototyping, not budget-focused |
| **Own recipe library** | Free | Recommended for core content: we control cost estimates, kid-friendly tags and timing. Start from [09](09-budget-family-recipes.md). |

## Prices & budget benchmarks (free, official)

- **USDA Food Plans (Cost of Food reports)** — monthly; Thrifty, Low-Cost, Moderate-Cost, Liberal plans. fns.usda.gov.
- **BLS Average Price Data (APU series)** — national/regional average prices for eggs, milk, ground beef, chicken, bread, etc. Free API at api.bls.gov. Good for "regular price" baselines.
- **BLS CPI food indexes** — month-to-month food inflation.
- **USDA ERS Food Price Outlook** — forecasts.

## Store locations

- Kroger Locations API (Kroger banners).
- OpenStreetMap / Overpass (`shop=supermarket`), Google Places (paid) for other chains.

## Recommended MVP data plan

1. Pick one launch area (one metro, 3–5 chains).
2. Kroger API for Kroger-banner prices if a Kroger banner is in the area.
3. Agent-assisted manual entry of each other store's weekly ad (top deals only), with a human check, until a data partnership is in place.
4. Coupon layer: curated list of current digital coupons that match the top deals.
5. Own recipe library, tagged by main ingredients so it can be matched to deals.
6. BLS + USDA for baseline prices and budget comparisons.
