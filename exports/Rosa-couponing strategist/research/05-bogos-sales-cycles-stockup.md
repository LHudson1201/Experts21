# 05 — BOGOs, Sales Cycles & Stock-Up Calendar

## How BOGOs work

| Type | How it rings up | Do you have to buy 2? |
|---|---|---|
| **True BOGO** (e.g. Publix in Florida) | First item full price, second item $0.00 | **Yes** — buying one gets no discount |
| **Half-price BOGO** (Publix in most other states, many other chains) | Each item rings up at 50% off | No — buy one at half price |
| **"Buy 2 get 1"/"Buy 2, Save $X"/Mix & Match** (Kroger, Albertsons) | Discount applies when the required count is in the cart | Yes, must meet count |
| **"10 for $10"** | Usually each item is $1 with no minimum (store-specific) | Usually no — check the ad |

- Publix runs at least 30 BOGO deals every week, on Wednesday or Thursday cycles depending on the store. The app shows upcoming BOGOs about a day early.
- **Coupons on BOGOs:** At most stores you can use one manufacturer coupon on *each* item in a BOGO, including the free one, if the store allows it (Publix does). This is where the biggest savings come from — but check each store's policy and the coupon wording.

**Agent rule:** Each BOGO record needs `bogo_mode` (true / half-price / must-buy-N) based on the store location's state, and the deal card must say plainly "Buy 2 to save" or "Buy 1 at half price".

## Sales cycles

- Most items go on their lowest sale price every **6–12 weeks** (sources vary: "every 6–8 weeks", "every 6 weeks or 3 months", "every 12–15 weeks"). Big chains like Kroger cycle more often.
- Best practice: when an item hits its lowest price, buy enough to last until the next cycle — if there's storage space and it won't expire.
- The site should track each item's price history per store so it can say "lowest price in 12 weeks".

## Month-by-month stock-up calendar (US, typical)

Blog sources disagree in places; use this as a starting point and let the price history replace it over time.

| Month | Typical deals | Why |
|---|---|---|
| **January** | Oatmeal, cereal, diet/health foods, soup | National Oatmeal Month, New Year resolutions, Super Bowl snacks late month |
| **February** | Canned goods, chips/dips/snacks, chocolate | National Canned Food Month, Super Bowl, Valentine's |
| **March** | Frozen foods, corned beef, cabbage | National Frozen Food Month, St. Patrick's Day |
| **April** | Ham, eggs, baking items | Easter |
| **May** | Grilling: burgers, hot dogs, condiments, chips, soda, charcoal | Memorial Day |
| **June** | Dairy: cheese, milk, butter, yogurt, ice cream | National Dairy Month, Father's Day grilling |
| **July** | Hot dogs, buns, condiments, ice cream, berries, corn | July 4th, summer produce |
| **August** | Lunchbox items, school snacks, bread, peanut butter, juice boxes | Back to school |
| **September** | Breakfast foods, apples, tailgate snacks | Back to school, football |
| **October** | Baking supplies start, candy, canned pumpkin, pet food | Halloween, early holiday baking |
| **November** | Turkey (often loss-leader/free with purchase), stuffing, canned vegetables, baking supplies, broth, butter | Thanksgiving |
| **December** | Baking supplies (flour, sugar, chocolate chips, butter), ham, beef roasts, cream cheese, party snacks | Christmas/holiday |

**Right now (December 2026):** expect butter, flour, sugar, chocolate chips, cream cheese, ham and roasts on sale. Good time to stock the freezer with butter and to plan ham leftovers into meals (see [09](09-budget-family-recipes.md)).

## "Buy price" targets (stock-up thresholds) — draft

These are **draft estimates** for a typical 2026 US market, made for this research, not taken from a source. Replace them with real price-history percentiles once data is collected (e.g. stock-up price = 20th percentile of the last 6 months at that store).

| Item | Good price | Stock-up price |
|---|---|---|
| Boneless skinless chicken breast | ≤ $2.99/lb | ≤ $1.99/lb |
| Chicken thighs/drumsticks | ≤ $1.79/lb | ≤ $0.99/lb |
| Ground beef (80/20) | ≤ $4.99/lb | ≤ $3.99/lb |
| Pork loin / pork chops | ≤ $2.49/lb | ≤ $1.79/lb |
| Eggs (dozen, large) | ≤ $2.99 | ≤ $1.99 |
| Butter (1 lb) | ≤ $3.99 | ≤ $2.99 |
| Shredded cheese (8 oz) | ≤ $2.50 | ≤ $1.99 |
| Pasta (1 lb) | ≤ $1.00 | ≤ $0.79 |
| Cereal (box) | ≤ $2.50 | ≤ $1.75 after coupons |
| Bananas | ≤ $0.59/lb | — |
| Potatoes (5 lb) | ≤ $3.49 | ≤ $2.49 |
| Rice (2 lb) | ≤ $2.49 | ≤ $1.99 |

## Loss leaders

Stores often sell a few front-page items below cost to bring people in (e.g. turkey in November, eggs, chicken, strawberries). These are the best anchors for a weekly meal plan — the plan logic in [12](12-deal-scoring-meal-plan-logic.md) starts from them.
