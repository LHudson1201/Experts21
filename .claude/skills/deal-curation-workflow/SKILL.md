---
name: deal-curation-workflow
description: "Run the agent-assisted entry, human check and publish cycle for each store's weekly ad and matching coupons on time. Use when designing or running weekly data operations, SLAs or curation checklists."
---

# Weekly deal curation workflow

Used by: `engagement-lead`, `grocery-retail-analyst`, `deal-curation-ops-manager`, `customer-support-manager`. Research: `docs/06-data-sources-and-apis.md`, `docs/02-grocery-stores-weekly-ads.md`, `docs/12-deal-scoring-meal-plan-logic.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## Weekly cycle (per store location)
1. **Ad day:** pull the official ad (store site/app) or API data as it drops.
2. **Enter facts only:** item, brand, size, price, deal type, BOGO mode, limits, valid dates, source URL. No ad images.
3. **Match coupons:** current store digital coupons, manufacturer coupons, cashback offers for the top deals; record conditions.
4. **Human check:** second person/agent verifies against the source; fix and log errors.
5. **Publish** top 20–40 deals per store; mark confidence.
6. **Monitor:** user error reports; correct within hours; expire at `valid_to`.

## SLA targets (proposed)
Deals live within 6 hours of an ad going live; ≥ 98% accuracy on spot checks; corrections within 4 hours.

## Calendar
Sun: Target, Meijer, DG · Mon–Tue: previews, plan prep · Wed: Kroger, Albertsons, ALDI, H-E-B, Food Lion, Publix (Wed stores) · Thu: other Publix · Sat: DG $5/$25.

## Rules
Never invent prices; flag regional or "select stores" deals; follow coupon-fraud rules.
