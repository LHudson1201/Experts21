---
name: security-engineering
description: "Secure user accounts, OAuth links to store loyalty accounts and sensitive data such as allergies. Use when designing auth, storing data, integrating third parties or reviewing code for security."
---

# Security engineering

Used by: `backend-engineer`, `devops-engineer`, `security-engineer`, `privacy-compliance-officer`. Research: `docs/11-legal-and-compliance.md`, `docs/06-data-sources-and-apis.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## Assets to protect
User accounts, family profiles, allergy/health-related preferences, linked store accounts (Kroger OAuth tokens), API keys, affiliate accounts.

## Controls
- Auth: passwordless or strong passwords + rate limiting; optional MFA.
- OAuth tokens encrypted at rest, least-privilege scopes, easy disconnect, refresh-token rotation.
- Encrypt data in transit (TLS) and at rest; minimize personal data (ZIP not full address).
- Secrets in a secret manager; never in repo or logs.
- OWASP Top 10 checks; dependency scanning; input validation; CSRF/XSS protection.
- Logging without personal data; audit trail for admin/curation actions.
- Incident response plan and breach notification readiness (state laws).

## Review output
Threat, likelihood, impact, fix, priority.
