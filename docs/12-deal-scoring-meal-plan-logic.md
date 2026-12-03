# 12 — Deal Scoring & Meal-Plan Logic (proposed)

A starting design for the agents that will rank deals and build meal plans. Everything here is a proposal for the team to refine.

## Core data objects

```yaml
Store:        { id, chain, banner, address, zip, state, ad_start_day, policy_id }
Deal:         { id, store_id, product, brand, size, unit, sale_price, regular_price,
                deal_type: [sale|bogo|multi_buy|loss_leader|clearance],
                bogo_mode: [true|half_price|must_buy_n|null], min_qty,
                valid_from, valid_to, source, source_url, confidence, last_checked }
Coupon:       { id, kind: [manufacturer|store|competitor], format: [digital|paper|printable|insert],
                product_match, value, value_type: [dollars|percent|free|bogo], min_qty,
                valid_to, store_ids (null = any), excludes_sale_items, source_url }
Rebate:       { id, app: [ibotta|fetch|checkout51|...], product_match, value, min_qty, valid_to }
Policy:       { see 03 data model }
Recipe:       { id, title, meal: [breakfast|lunch|dinner|snack], servings, minutes,
                formats: [sheet_pan|slow_cooker|one_pot|15_min|freezer|build_your_own],
                ingredients: [{ item, qty, unit, category, is_main }],
                allergens, diet_tags, kid_friendly_score, cost_estimate, leftover_into: [recipe_id] }
FamilyProfile:{ zip, stores[], adults, kids, ages, allergies, dislikes, diet, weekly_budget,
                nights_to_plan, prep_time_max, equipment: [slow_cooker|instant_pot|air_fryer] }
```

## Step 1 — Work out the final price of each deal

```
final_price = sale_price (BOGO adjusted per bogo_mode and qty)
            − best valid store coupon          (if policy allows)
            − best valid manufacturer coupon   (max 1 per item)
            − rebates (cashback apps)
unit_price  = final_price / size (per lb, per oz, per count)
savings_pct = 1 − final_price / regular_price
```
Check: dates valid, store matches, coupon matches product & size, min quantity, "excludes sale items", per-transaction limits.

## Step 2 — Score each deal

```
deal_score = 0.35 * savings_pct
           + 0.25 * price_vs_history     (1.0 if at/below stock-up price, see 05)
           + 0.20 * family_relevance     (staple? used by liked recipes? not disliked/allergen?)
           + 0.10 * meal_coverage        (how many recipes use it)
           + 0.10 * confidence           (official source = 1.0, user report = 0.5)
```
Remove: items with allergens for this family, items outside valid dates, non-food items (unless user wants household deals).

Show users the **top 10–15 deals** per week across their stores, with a "stock-up price" badge when applicable.

## Step 3 — Build the weekly meal plan

1. **Anchor proteins:** pick the 2–4 best-scoring protein deals (chicken, ground meat, pork, eggs, beans).
2. **Pick dinners:** for each night to plan, choose a recipe whose main ingredient is an anchor deal. Prefer:
   - variety (no protein more than 2–3 times a week; vary formats),
   - prep time under the family's limit on weeknights,
   - "cook once, eat twice" pairs (e.g. salsa chicken → quesadillas),
   - high kid-friendly score.
3. **Shared ingredients:** prefer recipes that reuse what's already on the list (one bag of tortillas across tacos, quesadillas and pinwheels) — less waste, lower cost.
4. **Breakfasts & lunches:** 2–3 rotating options each, using eggs/oats/bread/cheese/deli deals and dinner leftovers.
5. **Budget check:** total plan cost vs. family's weekly budget and USDA Thrifty benchmark ([07](07-budget-benchmarks-food-prices.md)). If over, swap the most expensive dinner for a bean/egg-based one.
6. **Pantry:** subtract items the family already has (later feature).

## Step 4 — Shopping list

- Group by store, then by aisle/category.
- Each line: item, quantity, final price, and the coupons to clip ("Clip in Kroger app: $1 off", "Ibotta: $0.50").
- Split stores only when it saves more than a set amount (e.g. $5) — busy moms don't want an extra stop for $0.40.
- Show totals: regular price, sale savings, coupon savings, cashback, **you pay**.

## Step 5 — Explain it

Every plan should say *why*: "Chicken thighs are $0.99/lb at Kroger this week (lowest in 10 weeks), so we used them in 2 dinners." Plain, short, honest.

## Agent roles this suggests (for the next phase)

| Agent | Job |
|---|---|
| Weekly Ad Agent | Collects and structures each store's weekly deals on its ad day |
| Coupon Agent | Collects current digital/manufacturer coupons and rebates; matches them to deals |
| Policy Agent | Keeps store stacking rules current ([03](03-coupon-policies-and-stacking.md)); flags changes |
| Deal Scoring Agent | Calculates final prices and scores (Steps 1–2) |
| Recipe Agent | Maintains the recipe library, tags, cost estimates, kid-friendly ratings |
| Meal Plan Agent | Builds the weekly plan and shopping list (Steps 3–4) |
| Budget/Nutrition Agent | Checks plans against budget, USDA benchmarks, allergens and balance |
| Content/UX Agent | Writes plain-language deal cards, plan explanations and weekly email |
| Compliance Agent | Checks sources, disclosures, coupon-fraud rules ([11](11-legal-and-compliance.md)) |
