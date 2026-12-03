---
name: grocery-data-sources-apis
description: "Use the Kroger Developer API, BLS API, store sites, recipe APIs (Spoonacular, Edamam, TheMealDB) and data vendors within their limits. Use when choosing or integrating data sources for deals, coupons, prices, stores or recipes."
---

# Grocery data sources & APIs

Used by: `solution-architect`, `data-engineer`, `backend-engineer`, `partnerships-manager`, `legal-counsel`. Research: `docs/06-data-sources-and-apis.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## Bottom line
No single official public API exists for weekly ads or coupons across stores. Plan a mix: official APIs, partnerships, agent-assisted curation with a human check, and user reports.

## Sources
| Need | Source | Notes |
|---|---|---|
| Kroger-banner prices & promos | Kroger Developer API (developer.kroger.com) | Client-credentials: Products (price & promo at a location), Locations. OAuth: Cart, Identity. No public coupon endpoint confirmed. Rate limits disputed (10,000/day Products vs 1,600/day Locations) — check portal. |
| Other weekly ads | Store sites/apps (official) | Scraping may violate ToS — legal review first |
| Aggregated circulars | Flipp | No public dev API; third-party scrapers likely break ToS; explore partnership |
| Paid circular data | Vendors (e.g. Actowiz) | Quality and licensing unverified |
| Product feeds | Walmart/Target/Instacart affiliate programs | Commission + product data |
| Coupons | Store galleries (login), Coupons.com/brand sites, Ibotta Performance Network | No public coupon APIs found |
| Recipes | Spoonacular (free ~50 pts/day; ~$29/$79/$149/mo tiers; price-per-serving), Edamam (nutrition/diet labels), TheMealDB (free, small) | Prices unverified; own library recommended |
| Price baselines | BLS APU series (api.bls.gov), USDA Cost of Food | Free, official |
| Store locations | Kroger Locations API, OpenStreetMap/Overpass, Google Places (paid) | |

## MVP data plan
One metro, 3–5 chains → Kroger API if a Kroger banner is local → agent-assisted entry of other ads' top deals + human check → curated digital coupons matched to deals → own recipe library → BLS/USDA baselines.

## Rules
Respect rate limits and terms; store source and timestamp on every record; never copy ad images.
