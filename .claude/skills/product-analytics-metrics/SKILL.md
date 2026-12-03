---
name: product-analytics-metrics
description: "Define, track and interpret product metrics such as weekly active users, savings per user, cost per serving and 'kids liked it' ratings. Use when setting up analytics, reading results or judging whether a feature works."
---

# Product analytics & metrics

Used by: `product-manager`, `data-scientist`, `financial-analyst`, `growth-marketing-manager`. Research: `docs/01-project-overview.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## North-star and supporting metrics
- **North star:** weekly active families who open their plan.
- Estimated savings per user per week (sale + coupon savings vs regular price — show method).
- Average planned dinner cost per serving (target ≤ $2.50).
- Plan completion: share of planned meals marked "made it"; share marked "kids liked it".
- Funnel: visit → ZIP/stores set → first plan → shopping list used → returns next week.
- Retention: week-1, week-4 retention; email open/click for the weekly digest.
- Data quality: % deals with official source, deal error reports per 100 deals, time from ad drop to publish.
- Revenue (later): affiliate clicks/conversions, free→paid conversion.

## Rules
Define each metric precisely (numerator, denominator, window). Privacy-first analytics: minimal data, no selling data, respect consent. Compare against a baseline; avoid vanity metrics. Report uncertainty with small samples.
