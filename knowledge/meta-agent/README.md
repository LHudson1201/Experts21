# Knowledge: Theo, Meta Agent (`meta-agent`)

Theo reads this folder before answering every question. Put documents here that Theo should know about and that aren't already in the shared research (`docs/`).

## What belongs here
- Requests for new experts or skills, and the reasons
- Team review notes and known gaps or overlaps
- Changelog of agent and skill changes
- Claude Code docs excerpts on subagents and skills

## What doesn't belong here
- Secrets: passwords, API keys, tokens
- Personal details about real people (customers, families, children). Anonymize first.
- Coupon images, barcodes or copied coupons
- Copyrighted material you don't have the right to store (save a link and a short summary instead)
- Research every expert needs: put that in `docs/` instead

## How to add a document
- Markdown or plain text works best; PDFs are fine for official documents.
- Name files `YYYY-MM-DD-short-topic.md`.
- At the top, note the source (URL or who provided it), the date, and whether it's official, secondary or an estimate.
- When something goes out of date, delete it or add "SUPERSEDED by <file>" at the top.
