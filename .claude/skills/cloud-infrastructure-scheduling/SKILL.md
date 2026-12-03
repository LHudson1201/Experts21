---
name: cloud-infrastructure-scheduling
description: "Host, deploy, monitor and schedule per-store data refreshes on each store's ad day at low cost. Use when planning infrastructure, CI/CD, scheduling, monitoring or backups."
---

# Cloud infrastructure & scheduled jobs

Used by: `solution-architect`, `data-engineer`, `devops-engineer`. Research: `docs/02-grocery-stores-weekly-ads.md`, `docs/06-data-sources-and-apis.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## Needs
- Scheduled jobs per store location on its ad day (Sun: Target, Meijer, DG; Wed: Kroger, Albertsons, ALDI, H-E-B, Food Lion, many Publix; Thu: other Publix; Sat: DG offer) plus expiry jobs at `valid_to`.
- Weekly traffic peaks Sunday evening (planning) and in-store weekend hours.
- Low cost at launch: managed hosting / serverless, managed database, CDN for static deal pages.

## Practices
Infrastructure as code; CI/CD with tests (price math, policies) gating deploys; separate staging and production; secrets in a secret manager; monitoring and alerts for failed ingestion jobs, stale data (no new deals after ad day), error rates and API quota use; daily backups with tested restore; cost alerts.
