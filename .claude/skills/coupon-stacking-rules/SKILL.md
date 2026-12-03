---
name: coupon-stacking-rules
description: "Apply each grocery store's rules for combining store, manufacturer, digital, paper and competitor coupons. Use when judging whether coupons can be stacked, explaining a coupon stack, or designing the coupon rules engine."
---

# Coupon policy & stacking rules

Used by: `couponing-strategist`, `grocery-retail-analyst`, `data-scientist`, `backend-engineer`, `qa-engineer`, `content-editor`, `legal-counsel`. Research: `docs/03-coupon-policies-and-stacking.md`, `docs/04-manufacturer-digital-online-coupons.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## Universal baseline
- One **manufacturer** coupon per item per transaction, at almost every store.
- Store coupons, loyalty offers and cashback apps have no universal rule; check the store.
- Cashback apps (Ibotta, Fetch, Checkout 51) are post-purchase, so they stack on top.

## Store rules (as of Dec 2026, see doc 03 for confidence)
| Store | Rule summary | Confidence |
|---|---|---|
| Publix | 1 manufacturer + either 1 Publix **or** 1 competitor coupon per item (max 2). Digital mfr + paper mfr on same item not allowed. Order-level $ off: 1 Publix + 1 competitor per day per household. Competitor coupons from nearby stores only. | Official |
| Kroger family | 1 manufacturer (paper or digital) per item. Digital usually once per transaction; marked event coupons up to 5x. Management may limit. Each banner posts its own policy. | Official + blogs |
| Albertsons/Safeway | for U digital coupons apply automatically by phone number; printables must scan and show mfr address; no free-item printables; digital excluded from doubling. | Official |
| Target | 1 mfr + 1 Target/Circle offer per item; mfr applies after Circle; Circle Card 5% on top. Since Jan 15 2026 automatic Circle deals can combine with price match. | Secondary |
| Walmart | Paper mfr + printables; 1 mfr per item; no competitor coupons; generally no price match. | Secondary |
| Dollar General | Store digital + mfr stack; Saturday $5 off $25+ (clip in app). | Secondary |
| ALDI | No coupons. | Common knowledge |

## How to apply
1. Identify the store **location** (banner and state), not just the chain.
2. Classify each coupon: manufacturer / store / competitor; digital / paper / printable.
3. Check coupon conditions: product and size match, min quantity, "excludes sale items", expiry, per-transaction limit.
4. Apply the store's combination rule; keep the best legal combination.
5. State the rule used, its source and its last-checked date. If sources conflict, use the official store page and flag the conflict.

## Rules-as-data
Policies are stored as data (see the YAML model in doc 03): `max_manufacturer_coupons_per_item`, `max_coupons_per_item`, `allows_competitor_coupons`, `digital_mfr_plus_paper_mfr_same_item`, `bogo_mode`, `doubles_coupons`, `source_url`, `last_verified`.

## Never
Advise using a coupon on a product it doesn't match, photocopying coupons, or other "glitches" (see coupon-fraud-prevention).
