# 01 — Project Overview

## Target user

A busy mom (or any busy parent) feeding a family of 3–6 on a tight budget. She:

- Shops at 1–3 stores near home, often fitting it around school pickup and work.
- Has 10–20 minutes a week to plan, not the hours that "extreme couponing" takes.
- Shops mostly on her phone: store apps, digital coupons, curbside pickup.
- Needs meals kids will actually eat, ready in about 30 minutes on weeknights.
- May use SNAP/EBT or WIC, or be just above those limits.

## Problems to solve

1. **Deals are scattered.** Weekly ads, store app coupons, manufacturer coupons, cashback apps and BOGOs all live in different places, and each store has its own rules.
2. **Deals don't turn into dinners.** Knowing chicken is $1.99/lb doesn't tell her what to cook on Tuesday.
3. **Stacking rules are confusing.** Which coupons combine is different at Target, Kroger, Publix and Walmart (see [03](03-coupon-policies-and-stacking.md)).
4. **Time.** Coupon blogs list hundreds of deals; she needs the 10 that matter to her family.
5. **Rising prices.** Grocery prices rose 0.4% in October 2026 alone, with beef leading (see [07](07-budget-benchmarks-food-prices.md)).

## Proposed MVP features

| Feature | What it does | Depends on |
|---|---|---|
| ZIP + store picker | User picks home ZIP and up to 3 stores | Store location data ([06](06-data-sources-and-apis.md)) |
| "This week's best deals" | Ranked list of the top deals at her stores, BOGOs flagged, coupon stack shown | Weekly ad data + coupon data + scoring ([12](12-deal-scoring-meal-plan-logic.md)) |
| Coupon stack helper | For each deal, shows "sale price → minus store coupon → minus manufacturer coupon → minus cashback = final price" using that store's rules | Policy rules ([03](03-coupon-policies-and-stacking.md)) |
| Weekly meal plan | 7 dinners + breakfast and lunch ideas built from this week's deals; swap button | Recipes ([09](09-budget-family-recipes.md)), meal ideas ([08](08-family-meal-ideas.md)) |
| Shopping list | Grouped by store and aisle, with coupons to clip listed beside each item | Plan + deals |
| Budget tracker | Planned cost per meal/per serving vs. USDA plan levels | Benchmarks ([07](07-budget-benchmarks-food-prices.md)) |
| Family filters | Picky eater, allergies (nut, dairy, gluten), no pork, vegetarian nights, slow cooker / sheet pan / 30-min | Recipe tags |
| Stock-up alerts | "Butter hit $2.99 — that's a stock-up price" | Buy-price targets ([05](05-bogos-sales-cycles-stockup.md)) |

**Later:** pantry tracking, leftovers planning, SNAP/EBT-eligible filter, cart push to Kroger/Walmart pickup, text/email weekly digest, community deal reports.

## Design principles

- **Mobile first, one hand.** Most use happens in the car line or the store aisle.
- **Plain language.** "Buy 2, pay for 1" alongside "BOGO".
- **Show the math.** Always show the final price after coupons and the price per serving.
- **Don't send people on wild goose chases.** Mark deal confidence and expiry dates; say when a deal is regional.
- **No coupon-clipping guilt.** Default to digital coupons and apps; paper coupons are optional.

## Success measures (proposed)

- Weekly active users who open the plan at least once a week.
- Average estimated savings per user per week (sale + coupon savings vs. regular price).
- Average cost per serving of planned dinners (target: under $2.50, see [07](07-budget-benchmarks-food-prices.md)).
- Share of planned meals marked "made it" / "kids liked it".
