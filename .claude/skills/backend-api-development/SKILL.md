---
name: backend-api-development
description: "Build the backend services, database and integrations for deals, coupons, policies, recipes, family profiles and shopping lists, including shopper-authorized cart push. Use when designing or reviewing server-side code and APIs."
---

# Backend & API development

Used by: `solution-architect`, `data-engineer`, `backend-engineer`, `devops-engineer`. Research: `docs/06-data-sources-and-apis.md`, `docs/12-deal-scoring-meal-plan-logic.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## Services (suggested)
- **Catalog/Deals API:** stores, deals, coupons, rebates by store and date.
- **Policy engine:** applies store stacking rules from versioned policy data to compute final prices.
- **Scoring service:** deal scores per family.
- **Planner service:** weekly plan + shopping list.
- **Recipes API:** library with tags and costs.
- **Profiles/Auth:** family profile, preferences, allergies (sensitive), linked store accounts.
- **Integrations:** Kroger API (client credentials for products/locations; OAuth for cart), BLS, recipe APIs.

## Practices
REST/JSON with versioned endpoints; input validation; idempotent writes; pagination; caching per store per ad week; rate-limit and back off on third-party APIs; store all secrets in a secret manager (never in code); audit fields (created/updated, source); tests for price math and policy rules; structured logs without personal data.

## Correctness-critical code
Final-price math and policy application need unit tests with worked examples per store (Publix true vs half BOGO, Kroger 5x events, Albertsons no doubling of digital).
