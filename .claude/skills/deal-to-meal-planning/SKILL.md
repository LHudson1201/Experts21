---
name: deal-to-meal-planning
description: "Build weekly family meal plans (breakfast, lunch, dinner, snacks) from this week's sale items, using theme nights, cook-once-eat-twice, shared ingredients and picky-eater tips. Use when creating or reviewing a meal plan or the planning logic."
---

# Deal-to-meal planning

Used by: `product-manager`, `meal-planning-expert`, `budget-recipe-developer`, `data-scientist`. Research: `docs/08-family-meal-ideas.md`, `docs/09-budget-family-recipes.md`, `docs/12-deal-scoring-meal-plan-logic.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## Steps
1. **Anchor proteins:** pick the 2–4 best protein deals (chicken, ground meat, pork, eggs, beans).
2. **Dinners:** for each night, pick a recipe whose main ingredient is an anchor deal. No protein more than 2–3 times; vary formats; respect the prep-time limit; prefer high kid-friendly scores.
3. **Cook once, eat twice:** pair recipes (salsa chicken → quesadillas; pulled pork → nachos; ham → soup and fried rice).
4. **Shared ingredients:** prefer recipes reusing what's already on the list.
5. **Breakfasts & lunches:** 2–3 rotating options each from egg/oat/bread/cheese/deli deals and dinner leftovers.
6. **Budget check:** compare to the family's budget and the USDA Thrifty benchmark; if over, swap the priciest dinner for a bean or egg meal.
7. **Explain why** in one short line per anchor ("Chicken thighs $0.99/lb at Kroger, lowest in 10 weeks").

## Theme-night template
Mon slow cooker · Tue tacos · Wed leftover remix · Thu pasta · Fri pizza · Sat soup/sheet pan · Sun breakfast for dinner.

## Deal → meal map (short)
Eggs → sheet-pan eggs, burritos, fried rice · Chicken → sheet-pan, tacos, salsa chicken · Ground meat → stretched tacos, cheeseburger pasta, sloppy joes, chili · Pork/ham → pulled pork, sliders, ham & potato soup · Pasta → ziti, cheeseburger pasta · Cheese → quesadillas, ziti · Beans/rice → bean soup, burritos · Rotisserie chicken → noodle soup, wraps.

## Family filters
Allergies (hard exclude), dislikes, diet (vegetarian nights, no pork), equipment (slow cooker, Instant Pot, air fryer), number of nights, max prep time.
