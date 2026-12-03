---
name: scoring-optimization-algorithms
description: "Build deal scores, price-history percentiles and the weekly meal-plan selection logic. Use when designing, tuning or reviewing how deals are ranked and plans are chosen."
---

# Scoring & optimization algorithms

Used by: `meal-planning-expert`, `data-scientist`, `backend-engineer`. Research: `docs/12-deal-scoring-meal-plan-logic.md`, `docs/05-bogos-sales-cycles-stockup.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## Deal score (proposed, doc 12)
```
deal_score = 0.35*savings_pct + 0.25*price_vs_history + 0.20*family_relevance
           + 0.10*meal_coverage + 0.10*confidence
```
- price_vs_history = 1.0 at/below stock-up price (≈20th percentile of last 6 months at that store); scale down toward median.
- family_relevance: staple? used by liked recipes? 0 if allergen/disliked (then filter out).
- confidence: official = 1.0, user report = 0.5.
Filter: invalid dates, allergens, non-food (unless opted in). Show top 10–15 deals.

## Meal-plan selection
Treat as constrained selection: maximize Σ(deal savings used + kid score + variety) subject to budget, nights, prep-time limits, allergen exclusions, protein repeat ≤ 2–3/week, and ingredient reuse bonus. Greedy with swaps is fine for MVP; integer programming later if needed.

## Store split
Add a second store only if it saves more than a threshold (e.g. $5).

## Evaluation
Backtest on past weeks: savings vs regular price, plan cost per serving, variety, user "made it"/"liked it". Watch for bias toward sponsored items — sponsorship must never affect score.
Explainability: every pick needs a one-line reason.
