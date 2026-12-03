# 03 — Coupon Policies & Stacking Rules

## Key terms (use these in the product)

| Term | Meaning |
|---|---|
| **Manufacturer coupon** | Paid for by the brand (e.g. "$1 off Cheerios"). Paper, printable or digital. Says "Manufacturer Coupon" and has a manufacturer address. |
| **Store coupon** | Paid for by the store (e.g. Target Circle offer, Publix coupon, Kroger digital coupon from the store). |
| **Digital coupon** | Clipped to a loyalty account in the store's app; comes off when you scan your card or enter your phone number. Can be either store or manufacturer. |
| **Stacking** | Using a store coupon *and* a manufacturer coupon on the same item. Almost every store allows **only one manufacturer coupon per item**. |
| **Cashback / rebate app** | Ibotta, Fetch, Checkout 51 — money back after purchase. These are not coupons, so they usually stack on top of everything. |
| **Competitor coupon** | Another store's coupon. Only a few chains (notably Publix) take them. |
| **Doubling** | Store doubles a manufacturer coupon's value. Rare in 2026; Albertsons excludes loaded digital coupons from any doubling. |

**Universal baseline:** one manufacturer coupon per item per transaction. There is no similar universal rule for store coupons, loyalty offers or rebates.

## Store-by-store rules

### Publix — *official policy pages* (high confidence)
- One manufacturer coupon per item **plus** either a Publix coupon **or** a competitor coupon — not both. Max two coupons per item.
- Manufacturer digital offers cannot be combined with manufacturer paper coupons on the same item.
- Most Publix digital coupons: one per transaction. If a paper coupon is used on an item, the digital coupon stays in the account.
- Dollars-off-total-order coupons: one Publix + one competitor coupon per day, per household.
- Competitor coupons: only from nearby competitors listed at each store. Publix also takes competitors' store-brand coupons.
- BOGO pricing differs by state — see [05](05-bogos-sales-cycles-stockup.md).

### Kroger family — *official policy page + blogs* (medium confidence)
- Limit one manufacturer coupon (paper or digital) per item.
- Store management may accept, decline or limit any coupon and limit quantities per transaction, customer or day.
- Digital coupons are generally once per transaction; during special events (e.g. "Super Digital Savings Events"), marked coupons can be used up to **5 times per transaction**. One 2026 source says Weekly Digital Deals now apply up to 5 times per transaction as of March 2026 — verify.
- Paper manufacturer coupons: blogs report about 3 identical coupons per day (not official).
- Each banner (Ralphs, King Soopers, Fred Meyer, QFC, Food 4 Less, etc.) publishes its own policy page at `/i/terms/coupon-policy`.

### Albertsons / Safeway "for U" — *official policy page* (high confidence)
- Digital coupons loaded to the for U account come off automatically once the member/phone number is entered.
- Printed internet coupons must scan, say "manufacturer coupon" and show a valid manufacturer address. Free-product internet coupons are refused.
- Loaded digital coupons are **not** included in any double-coupon promotion.
- The company can change the policy at any time without notice; current version posted in store.

### Target — *mostly secondary sources* (medium confidence)
- Per item: one manufacturer coupon + one Target store coupon/Circle offer. Blogs describe up to three layers per item, plus 5% off with the Circle Card.
- Manufacturer coupons apply after Circle offers.
- Jan 15, 2026 update: automatic Circle deals can be combined with a price match; personalized "Circle Bonuses" cannot. Manufacturer coupons are allowed after a price match, in-store only.
- One terms clause tracked online says some Target savings don't stack with paper manufacturer coupons — check the current terms.

### Walmart — *secondary sources only* (low–medium confidence)
- Accepts paper manufacturer coupons and valid print-at-home coupons; one manufacturer coupon per item.
- Does not accept competitor coupons, expired coupons, or coupons that don't match the brand/size.
- Generally no price matching (secondary source).
- App savings: Rollbacks, "Walmart Cash" offers, Walmart+ perks. Sources disagree on whether there is a clip-to-account coupon hub.

### Dollar General — *coupon sites* (medium confidence)
- Digital store coupons stack with manufacturer coupons; two or more store coupons can be used in one transaction unless restricted.
- Saturday: $5 off $25+ pre-tax purchase (digital, clip in app).

### ALDI
- No coupons, no loyalty program. Compare sale prices elsewhere against ALDI's everyday price.

## Rules engine data model (for the build team)

Store each policy as data, not code, so it can be updated when a store changes the rules:

```yaml
store: publix
source_url: https://www.publix.com/savings/coupon-policy
last_verified: 2026-12-03
max_manufacturer_coupons_per_item: 1
max_coupons_per_item: 2
allows_store_plus_manufacturer: true
allows_competitor_coupons: true          # nearby competitors only
allows_store_and_competitor_same_item: false
digital_mfr_plus_paper_mfr_same_item: false
bogo_mode: by_state                       # see 05
doubles_coupons: false
cashback_apps_allowed: true               # apps are post-purchase, store doesn't control
```

**Agent rule:** When rules conflict between sources, trust the store's official page and show users a "rules last checked" date.
