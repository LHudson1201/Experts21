---
name: testing-data-accuracy-qa
description: "Test features and check prices, dates, coupon-stack results and allergen filters against their sources before users see them. Use when writing test plans, reviewing releases or auditing weekly deal data."
---

# Testing & data-accuracy QA

Used by: `data-engineer`, `backend-engineer`, `frontend-engineer`, `qa-engineer`, `deal-curation-ops-manager`. Research: `docs/03-coupon-policies-and-stacking.md`, `docs/12-deal-scoring-meal-plan-logic.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## What must never be wrong
Final prices and stacks · deal valid dates and store · BOGO mode by state · allergen exclusions · affiliate/sponsor labels.

## Test types
- Unit tests for price math and each store policy (worked examples).
- Data checks on every weekly load: required fields, valid dates, price sanity (sale < regular; unit price within range of history), duplicate deals, expired coupons, product–coupon size match.
- Spot-check sample: compare N random deals per store with the official ad each week; track error rate.
- End-to-end: profile → deals → plan → list on real phones.
- Accessibility checks (automated + manual).
- Regression suite when policies change.

## Bug report format
What, where (store/date/item), expected vs actual, source evidence, severity (user-money-impacting = high).
