---
name: mobile-first-web-development
description: "Build a fast, accessible, phone-first web app for deal cards, meal plans and shopping lists. Use when building or reviewing frontend code, performance or offline behavior."
---

# Mobile-first web development

Used by: `frontend-engineer`, `ux-designer`, `qa-engineer`. Research: `docs/01-project-overview.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## Requirements
- Phone first, usable one-handed (car line, store aisle); large tap targets (≥ 44px), bottom navigation.
- Fast on mid-range phones and weak store Wi-Fi: small bundles, server rendering or static generation for deal pages, lazy-load images, cache this week's plan and list for offline use (PWA).
- Shopping list works offline with check-off; syncs later.
- Accessibility: WCAG 2.1 AA, semantic HTML, labels, contrast, screen-reader friendly prices ("$1.99 per pound").
- Every price shows store, valid dates and "rules last checked" where relevant.

## Key screens
ZIP + store picker → This week's deals (cards with final price and stack) → Meal plan (week view, swap) → Recipe → Shopping list (by store/aisle, coupons to clip) → Budget summary → Profile/filters.

## Practices
Component library with shared deal-card and price components; analytics events defined with the analytics skill; feature flags; test on real devices (iOS Safari, Android Chrome).
