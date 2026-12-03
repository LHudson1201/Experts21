---
name: privacy-law-data-protection
description: "Apply COPPA, CCPA/state privacy laws and data-minimization rules, especially for allergy and family data and linked store accounts. Use when designing data collection, accounts, analytics or partner data sharing."
---

# Privacy law & data protection

Used by: `product-manager`, `security-engineer`, `legal-counsel`, `privacy-compliance-officer`. Research: `docs/11-legal-and-compliance.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## Rules (not legal advice)
- **Minimize:** ZIP code, store choices, family size, food preferences. Avoid full addresses, children's names or birthdays.
- **Sensitive:** allergy and diet info — store carefully, never share or sell, allow deletion.
- **COPPA:** the site is for parents; don't knowingly collect data from children under 13; no child accounts.
- **State laws (CCPA/CPRA and others):** privacy notice, right to know/delete/correct, opt-out of sale/sharing (including ad tracking), honor Global Privacy Control where required.
- **Linked loyalty accounts (Kroger OAuth):** follow API terms, least-privilege scopes, clear consent, easy disconnect.
- **Analytics/ads:** consent where required; no selling personal data.
- **Retention:** delete inactive data on a schedule; data processing agreements with vendors.
- **Email:** consent and unsubscribe.

## Output
Data inventory (what, why, where, how long), gaps, fixes, and notice/consent wording.
