---
name: expert-routing
description: "Decide which expert agents in this project should handle a question and how they should work together. Use when a question arrives that may need one or several experts, or when checking team coverage."
---

# Expert routing

Used by: `engagement-lead`, `orchestrator`, `meta-agent`. Research: `docs/expert-roster.md`, `CLAUDE.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## Routing table (agent names as in .claude/agents/)
| Question is about… | Bring in |
|---|---|
| Coupons, stacking, BOGOs, cashback apps | couponing-strategist, grocery-retail-analyst |
| Store ads, chains, regions, loyalty programs | grocery-retail-analyst |
| Meal plans, theme nights, leftovers | meal-planning-expert, budget-recipe-developer |
| Recipes, costs per serving | budget-recipe-developer, (family-nutrition-dietitian) |
| Nutrition, allergens, food safety, SNAP/WIC | family-nutrition-dietitian |
| Users, needs, interviews | user-researcher, product-manager |
| Scope, roadmap, MVP, metrics | product-manager, engagement-lead |
| Architecture, tech stack | solution-architect |
| Data sources, APIs, pipelines | data-engineer, solution-architect |
| Ranking deals, plan algorithm, analytics | data-scientist |
| Backend / frontend / UX / QA / DevOps / security | backend-engineer / frontend-engineer / ux-designer / qa-engineer / devops-engineer / security-engineer |
| Weekly data operations | deal-curation-ops-manager |
| User-facing copy, emails | content-editor |
| Support, community moderation | customer-support-manager |
| Costs, revenue, pricing | financial-analyst |
| Partners, affiliates, data deals | partnerships-manager, legal-counsel |
| Law, terms, scraping, disclosures, IP | legal-counsel |
| Privacy, COPPA, coupon-fraud compliance | privacy-compliance-officer |
| Launch, growth, email | growth-marketing-manager |
| SEO, Pinterest, recipe content | seo-content-marketer |
| Social, influencers, communities | social-community-marketer |
| Strategy across many areas, client recommendation | engagement-lead + relevant experts |
| New or changed agents/skills | meta-agent |

## Rules
- Pick the **fewest** experts that cover the question (usually 2–5). One expert for a narrow question.
- Always add **legal-counsel** or **privacy-compliance-officer** when the answer involves collecting data, scraping, coupons distribution, claims or user data.
- Add **financial-analyst** when cost or revenue is affected.
- Run independent experts in parallel; run dependent ones in sequence (e.g. data-engineer after legal-counsel rules on a source).
- If no expert fits, say so and suggest the meta-agent create one.
