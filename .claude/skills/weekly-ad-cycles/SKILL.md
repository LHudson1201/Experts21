---
name: weekly-ad-cycles
description: "Know when each grocery chain's weekly ad starts, its loyalty program and which chains matter in a region. Use when planning data refresh timing, picking launch-area stores, or answering when deals change."
---

# Weekly ad cycles & regional chain knowledge

Used by: `couponing-strategist`, `grocery-retail-analyst`, `data-engineer`, `deal-curation-ops-manager`, `partnerships-manager`. Research: `docs/02-grocery-stores-weekly-ads.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## Ad start days (typical; store per location)
| Day | Chains |
|---|---|
| Sunday | Target, Meijer, Dollar General |
| Wednesday | Kroger family, Albertsons/Safeway, ALDI (most areas), Lidl, H-E-B, Food Lion, many Publix |
| Thursday | Remaining Publix stores |
| Saturday | Dollar General $5 off $25 |
| None | Walmart (Rollbacks change continuously) |

- Publix posts ads ~midnight ET on the start day; the app previews BOGOs ~1 day early.
- Blogs often post ad previews 2–5 days early.

## Loyalty programs
Kroger Plus/digital coupons (all banners: Ralphs, Fred Meyer, King Soopers, Fry's, Smith's, QFC, Harris Teeter, Food 4 Less, Dillons, etc.); Albertsons "for U" (Safeway, Vons, Jewel-Osco, Acme, Shaw's, Tom Thumb…); Club Publix; Target Circle; Walmart+/Walmart Cash; H-E-B digital coupons & Points Club; Meijer mPerks; Food Lion MVP; Dollar General app; Lidl Plus; ALDI none.

## Regional fit
Southeast: Publix, Food Lion, Winn-Dixie, Ingles. Texas: H-E-B. Midwest: Kroger, Meijer, Hy-Vee. West: Safeway/Albertsons, Ralphs, Fred Meyer, WinCo. National everywhere: Walmart, Target, ALDI, Dollar General, Costco/Sam's.

## How to apply
- Always key ad timing by store location; never assume one chain = one day.
- The meal plan should be ready by Sunday evening; offer "plan from Wednesday" too.
- Schedule data refresh per store on its ad day.
- Chains marked low confidence in doc 02 (Meijer, Food Lion, Lidl, Costco) must be verified before use.
