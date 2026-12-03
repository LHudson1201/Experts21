---
name: source-verification
description: "Separate official from secondary sources, record last-checked dates and flag conflicting claims. Use whenever stating a fact about store policies, prices, laws, apps, APIs or competitors."
---

# Source verification & research

Used by: `engagement-lead`, `couponing-strategist`, `grocery-retail-analyst`, `family-nutrition-dietitian`, `deal-curation-ops-manager`, `legal-counsel`, `orchestrator`, `meta-agent`. Research: `docs/README.md`, `docs/sources.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## Confidence labels (use on every fact)
- **Verified** — from the official source (store policy page, agency site, API docs) checked recently.
- **Secondary** — blogs, news, directories; plausible but unconfirmed.
- **Estimate** — our own calculation or assumption; say what it's based on.
- **Unknown** — say so; don't guess.

## Rules
1. Prefer the store's or agency's own page. Coupon blogs are leads, not proof.
2. Record source URL and "last checked" date (YYYY-MM-DD).
3. When sources conflict, show both, pick the official one, and flag it.
4. Store policies, app status, API limits and prices change often — re-check anything older than ~90 days before showing users.
5. Weekly ads expire; never present a past week's price as current.
6. Don't invent URLs, prices, quotes or statistics.
7. When you can't reach a source, say what you couldn't check.

## Where things live
Research: `docs/01`–`13`; all sources by topic: `docs/sources.md`; open verification checklist: `docs/13-open-questions-next-steps.md`.

## Web research
Use WebSearch/WebFetch for current facts; cite the URLs used. Never send the user's personal details to outside services.
