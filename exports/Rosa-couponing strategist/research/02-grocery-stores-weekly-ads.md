# 02 — Grocery Stores & Weekly Ads

"Local" has not been set to a city yet, so this covers the major US chains. When the launch area is chosen, add its regional chains (for example Winn-Dixie, Hy-Vee, Wegmans, Giant, Stop & Shop, WinCo, Ingles) using the same table.

## Ad start days and loyalty programs

| Chain (and sister banners) | Weekly ad starts | Loyalty / digital coupon program | Notes | Confidence |
|---|---|---|---|---|
| **Kroger** (Ralphs, Fred Meyer, King Soopers, Fry's, Smith's, QFC, Harris Teeter, Food 4 Less, Dillons, Baker's, City Market, Pick 'n Save, Mariano's) | Usually Wednesday | Kroger Plus card / digital coupons in app; fuel points | Runs "Mega Sale" style events and "Weekly Digital Deals"; special events allow some digital coupons up to 5 uses per transaction (see [03](03-coupon-policies-and-stacking.md)). Each banner posts its own coupon policy page. | Ad day: common knowledge, verify per banner |
| **Publix** | Wednesday *or* Thursday, depending on the store | Club Publix; digital coupons in app | Ads post around midnight ET on the start day. App shows upcoming BOGOs about a day early. At least 30 BOGO deals every week. | Official Publix FAQ |
| **Albertsons** (Safeway, Vons, Jewel-Osco, Acme, Shaw's, Tom Thumb, Randalls, Pavilions, Star Market) | Usually Wednesday | "for U" app: digital coupons, personalized deals, points | Digital coupons load to the account and come off automatically when the phone number is entered. for U terms last updated June 12, 2026. | Official Safeway pages |
| **Walmart** | No traditional weekly circular; "Rollbacks" and app deals change constantly | Walmart+ (paid) and Walmart Cash offers in app | Takes paper manufacturer coupons; one manufacturer coupon per item; no competitor coupons; secondary sources say no price matching. | Secondary sources only |
| **Target** | Sunday | Target Circle (free), Circle Card (5% off), Circle 360 (paid) | Circle offers stack with one manufacturer coupon per item. Since Jan 15, 2026, automatic Circle deals can be combined with a price match. | Mostly secondary sources |
| **ALDI** | Wednesday in most areas (Sunday in some) | No loyalty card or coupons | Low everyday prices; "ALDI Finds" special buys change weekly. Good baseline for "is this sale really a deal?" | Fan site + common knowledge |
| **Lidl** (East Coast) | Wednesday | Lidl Plus app digital coupons | Not researched in depth. | Low |
| **H-E-B** (Texas) | Wednesday | Digital coupons on heb.com/app; Points Club Rewards | Offers like "$5 off $25 select items" are category-specific. | Official H-E-B pages |
| **Meijer** (Midwest) | Sunday | mPerks digital coupons and rewards | Not confirmed in this research. | Low |
| **Food Lion** (Southeast) | Wednesday | MVP card, "Shop & Earn" | Not confirmed in this research. | Low |
| **Dollar General** | Sunday | DG digital coupons in app | **$5 off a $25+ pre-tax purchase every Saturday** (digital, must clip). Store coupons can stack with manufacturer coupons. Useful for pantry staples and diapers in rural areas. | Coupon sites |
| **Costco / Sam's Club** | Monthly member savings booklet (Costco), app "Instant Savings" | Membership | Bulk staples; best for big families with freezer space. Not researched in depth. | Low |

> **Rule for agents:** Always store the ad start day per *store location*, not per chain. Publix alone has two different cycles.

## Where weekly ads are published

1. **Store website and app** (official, best source) — usually `store.com/weekly-ad`, ZIP or store ID required.
2. **Flipp** — consumer app that aggregates weekly circulars for most US/Canadian chains by ZIP. No official public developer API was found (see [06](06-data-sources-and-apis.md)).
3. **Coupon blogs** — Krazy Coupon Lady, Hip2Save, Southern Savers and many store-specific blogs post ad previews and "match-ups" (sale + coupon pairings), often a few days early.
4. **Ad previews / leaks** — Publix's app shows next week's BOGOs ~1 day early; blogs often post previews 2–5 days early.

## Weekly timing calendar (typical)

| Day | What happens |
|---|---|
| Sunday | Target, Meijer, Dollar General ads start; Sunday paper insert (if any) |
| Monday–Tuesday | Blog previews for Wednesday ads; plan the week |
| Wednesday | Kroger, Albertsons/Safeway, ALDI, H-E-B, Food Lion, many Publix stores start new ads |
| Thursday | Remaining Publix stores start |
| Saturday | Dollar General $5 off $25 |

**Product implication:** The site's "new deals" refresh should run per store as each ad drops, and the meal plan should be ready by Sunday evening (most families plan Sunday) using Wednesday ads that run through the next Tuesday — or offer a "plan from Wednesday" option.
