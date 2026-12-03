---
name: final-price-math
description: "Calculate a grocery item's final price after sale, BOGO, store coupon, manufacturer coupon and cashback, then per-unit and per-serving cost. Use whenever a price, saving or meal cost is quoted."
---

# Final-price & cost-per-serving math

Used by: `couponing-strategist`, `budget-recipe-developer`, `data-scientist`, `backend-engineer`, `qa-engineer`, `financial-analyst`. Research: `docs/04-manufacturer-digital-online-coupons.md`, `docs/07-budget-benchmarks-food-prices.md`, `docs/12-deal-scoring-meal-plan-logic.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## Order of operations
```
Regular price
 − sale / BOGO (per bogo_mode and quantity)
 − store coupon (if policy allows)
 − manufacturer coupon (max 1 per item)
 = register price
 − cashback apps (Ibotta, Fetch, Checkout 51)
 − card rewards (e.g. Target Circle Card 5%)
 = final net price
unit_price  = final / size (per lb, oz, count)
per_serving = final × (amount used / package size) / servings
savings_pct = 1 − final / regular
```

## Rules
- BOGO: for a true BOGO, price per item = price/2 only if both are bought; half-price BOGO = price × 0.5 each.
- Coupons can't make a price negative unless the store allows overage (assume not).
- Percent-off coupons apply to the price at that step.
- Tax: show pre-tax; note that some states tax the pre-coupon price on manufacturer coupons.
- Cost per serving uses only the portion of a package the recipe uses; pantry staples (salt, pepper, oil, spices) are excluded and the exclusion is stated.
- Round money to cents only at the end; show the steps.

## Targets (from doc 07, proposed)
Breakfast ≤ $1.00/serving · Lunch ≤ $1.75 · Dinner ≤ $2.50 · Snacks ≤ $0.75/day · Day ≤ $6.00/person. USDA Thrifty plan family of 4 ≈ $1,018/month (~$235/week, mid-2026, secondary source).

## Output
Show the stack line by line, the final price, the unit price and the per-serving cost, and label every input as Verified / Secondary / Estimate.
