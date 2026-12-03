---
name: data-modeling-pipelines
description: "Design and run schemas and data pipelines for Store, Deal, Coupon, Rebate, Policy, Recipe and FamilyProfile data. Use when designing the database, ingestion jobs or data contracts between components."
---

# Data modeling & pipelines

Used by: `solution-architect`, `data-engineer`, `data-scientist`, `backend-engineer`, `deal-curation-ops-manager`. Research: `docs/12-deal-scoring-meal-plan-logic.md`, `docs/03-coupon-policies-and-stacking.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## Core objects (doc 12)
```yaml
Store:  { id, chain, banner, address, zip, state, ad_start_day, policy_id }
Deal:   { id, store_id, product, brand, size, unit, sale_price, regular_price,
          deal_type: [sale|bogo|multi_buy|loss_leader|clearance],
          bogo_mode: [true|half_price|must_buy_n|null], min_qty,
          valid_from, valid_to, source, source_url, confidence, last_checked }
Coupon: { id, kind: [manufacturer|store|competitor], format: [digital|paper|printable|insert],
          product_match, value, value_type: [dollars|percent|free|bogo], min_qty,
          valid_to, store_ids, excludes_sale_items, source_url }
Rebate: { id, app, product_match, value, min_qty, valid_to }
Policy: { store, source_url, last_verified, max_manufacturer_coupons_per_item, ... }
Recipe: { id, title, meal, servings, minutes, formats, ingredients[{item, qty, unit, category, is_main}],
          allergens, diet_tags, kid_friendly_score, cost_estimate, leftover_into }
FamilyProfile: { zip, stores[], adults, kids, ages, allergies, dislikes, diet, weekly_budget,
          nights_to_plan, prep_time_max, equipment }
```
Add: PriceObservation { product_key, store_id, price, unit_price, observed_at, source } for price history.

## Pipeline stages
Collect (per store on its ad day) → normalize (product names, sizes, units) → match products to coupons/rebates and recipe ingredients → validate (dates, price sanity, required fields) → human check for curated data → publish → expire at `valid_to`.

## Rules
Every record keeps source, source_url, confidence and timestamps. Idempotent jobs. Product matching uses a canonical product key (category + item + size). Policies stay as versioned data, not code.
