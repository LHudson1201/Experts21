---
name: food-budget-benchmarks
description: "Use USDA food plans, BLS average prices and CPI food inflation to set grocery cost targets and judge regular prices. Use when setting budgets, comparing plan costs, or checking whether a price is normal."
---

# Food budget benchmarks & price data

Used by: `meal-planning-expert`, `family-nutrition-dietitian`, `data-scientist`, `financial-analyst`. Research: `docs/07-budget-benchmarks-food-prices.md`, `docs/06-data-sources-and-apis.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## USDA Food Plans
Thrifty, Low-Cost, Moderate-Cost, Liberal — monthly Cost of Food reports (fns.usda.gov). Thrifty sets max SNAP (June figure). Reference family of 4: man and woman 20–50, children 6–8 and 9–11.
- Thrifty family of 4: ~$1,000/month (Jan 2026) → ~$1,018/month, ~$235/week (mid-2026). Both secondary; pull the latest report before quoting.
- ≈ $2.80 per person per meal including snacks.

## Our proposed targets
Breakfast ≤ $1.00 · Lunch ≤ $1.75 · Dinner ≤ $2.50 per serving · Snacks ≤ $0.75/day · ≈ $730/month for 4 (~25–30% under Thrifty using deals). Proposal, not a USDA figure.

## 2026 price trends
- Oct 2026: groceries +0.4% m/m; beef +0.9%; ground beef ~+1%; meats/poultry/fish/eggs +0.5%; dairy +0.6%.
- Year to Sep 2026: eggs down >20%; milk, cheese, ice cream each down >2%.
- No Oct y/y comparisons published (Oct 2025 data not collected during the shutdown).
Implication: lean on eggs; stretch beef; favor chicken thighs, pork, turkey, beans.

## Data sources
BLS Average Price Data (APU series, free API api.bls.gov) for regular-price baselines; BLS CPI food indexes; USDA ERS Food Price Outlook.

## Rules
Quote the month and source of every benchmark; regional prices differ; label estimates.
