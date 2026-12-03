# 13 — Open Questions & Next Steps

## Decisions needed

1. **Which "local" area?** No city or region was given. The launch metro decides which stores to support (e.g. Publix in the Southeast, H-E-B in Texas, Kroger/Meijer in the Midwest, Safeway in the West). **Recommendation:** pick one metro and 3–5 chains for launch.
2. **Data strategy:** agent-assisted manual entry vs. paying for a data feed vs. seeking a Flipp/retailer partnership. Affects cost and legal risk ([06](06-data-sources-and-apis.md), [11](11-legal-and-compliance.md)).
3. **Free vs. paid:** ad/affiliate-supported free site, or freemium subscription ([10](10-competitive-landscape.md)).
4. **Accounts:** require sign-up, or let users try with just a ZIP?
5. **Recipe source:** our own library only, or mix in Spoonacular/Edamam?
6. **Scope of deals:** food only, or also diapers, household, personal care (big part of couponing for moms)?

## Facts to verify before launch

- [ ] Target's current official coupon and Circle stacking terms.
- [ ] Walmart's official coupon policy page and whether it has a digital coupon hub in 2026.
- [ ] Kroger "5x digital coupons" rule and Weekly Digital Deals limits (official page).
- [ ] Kroger Developer API current rate limits and promo-price fields.
- [ ] Whether Mealime shut down and whether Albertsons' "Meals Hub" is live.
- [ ] Current USDA Thrifty Plan figure (latest monthly report).
- [ ] Spoonacular / Edamam current pricing.
- [ ] Meijer mPerks, Food Lion MVP, Lidl Plus details if those stores are in the launch area.
- [ ] Coupons.com / Ibotta publisher or partner programs.

## Suggested next steps

1. Choose the launch metro and stores.
2. Build the expert agent team (roles in [12](12-deal-scoring-meal-plan-logic.md)).
3. Turn [03](03-coupon-policies-and-stacking.md) into policy data files for the chosen stores, each with source URL and date checked.
4. Turn [09](09-budget-family-recipes.md) into structured recipe data (ingredients, tags, cost).
5. Run a 2-week manual pilot: collect real weekly ads for the chosen stores, build plans by hand with the logic in [12](12-deal-scoring-meal-plan-logic.md), and check real costs at the register.
6. Interview 5–10 busy moms in the launch area: which stores, how they plan now, what they'd pay.
