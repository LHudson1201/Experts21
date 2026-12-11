# Experts21 — Expert Advisory Team

This project holds research and a team of Claude Code agents that advise a consultant building a **local couponing and family meal-plan website for busy parents**. Each week the site would turn grocery deals, BOGOs and coupons at a family's own stores into cheap, kid-friendly breakfast, lunch and dinner plans and a shopping list.

There's no application code for the product yet. The project is:
- `docs/` — research (start at `docs/README.md`), the team roster (`docs/expert-roster.md`) and example prompts (`docs/how-to-talk-to-your-experts.md`)
- `.claude/agents/` — 29 agents: 27 experts, the orchestrator and the meta agent
- `.claude/skills/` — 39 shared skills; each agent preloads the ones it uses through `skills:` in its frontmatter
- `knowledge/<agent-name>/` — one folder per agent for role-specific documents; each agent reads its folder before answering every question
- `sdk/` — a Node.js Claude Agent SDK script that asks Rosa (couponing strategist) one question from the command line (`sdk/README.md`)
- `exports/` — Rosa packaged as a claude.ai skill zip
- `web/` — a React web app for chatting with any agent or the whole team (through the orchestrator), deployed on Netlify with the Claude API called from a Netlify Function; `netlify.toml` at the root builds it (`web/README.md`)
- `app/` — Deal to Dinner, an installable phone app (PWA for Android and iPhone) that reads screenshots of local weekly ads (Publix, ALDI, Winn-Dixie) and suggests recipes using the sale items; a second Netlify site with base directory `app` (`app/README.md`)

## How to use the team

**Ask the orchestrator (recommended for most questions).** It picks the experts, briefs them, has them review each other's points, and returns one combined answer.

```bash
claude --agent orchestrator
```

Or from a normal session: `@agent-orchestrator Should we launch with Kroger or Publix stores?` (or "Use the orchestrator agent to …").

Run it with `--agent` when you can. As the main session it spawns experts directly, and its `tools: Agent(...)` list limits it to this team. As a subagent it can still delegate, but one level of nesting is used up.

**Ask one expert directly** for narrow questions: `@agent-couponing-strategist Can I use a Publix coupon and a competitor coupon on the same item?`

**Change the team** with the meta agent: `@agent-meta-agent Add an expert on independent grocers` or `@agent-meta-agent Improve the coupon-stacking-rules skill with the official Target policy`.

## The team

| Domain | Agents |
|---|---|
| Team management | `orchestrator` (routes questions, combines answers) · `meta-agent` (creates and improves agents and skills) |
| Leadership | `engagement-lead` · `product-manager` |
| Business domain | `couponing-strategist` · `grocery-retail-analyst` · `meal-planning-expert` · `budget-recipe-developer` · `family-nutrition-dietitian` · `user-researcher` |
| Technical | `solution-architect` · `data-engineer` · `data-scientist` · `backend-engineer` · `frontend-engineer` · `ux-designer` · `qa-engineer` · `devops-engineer` · `security-engineer` |
| Operations | `deal-curation-ops-manager` · `content-editor` · `customer-support-manager` |
| Finance | `financial-analyst` · `partnerships-manager` |
| Legal & compliance | `legal-counsel` · `privacy-compliance-officer` |
| Marketing | `growth-marketing-manager` · `seo-content-marketer` · `social-community-marketer` |

Job descriptions, every skill and the full agent ↔ skill mapping: `docs/expert-roster.md`. Each agent's first name, voice, working style and model: `docs/agent-brains.md`.

## Brains, personalities and knowledge

- **Brains:** each agent's `model:` is set by the kind of thinking it does. **opus** handles deep strategy, legal and finance judgment (orchestrator, meta agent, engagement lead, product manager, solution architect, financial analyst, legal counsel, privacy officer). **haiku** handles fast lookups and checklists (grocery retail analyst, deal curation ops, customer support). **sonnet** handles everyone else. Reasons for each choice: `docs/agent-brains.md`.
- **Personalities:** every agent has its own first name, voice and working style (Grace the orchestrator, Rosa the couponing strategist, Eleanor the legal counsel, and so on), and starts its answers with its name and role. Personality changes tone only, never facts or caution.
- **Knowledge folders:** to teach an agent something, add a document to `knowledge/<agent-name>/`, for example an official store policy, a decision, or meeting notes. Name it `YYYY-MM-DD-topic.md` and note the source and date at the top. Each folder's README says what belongs there. Never add secrets, personal details or copied coupons. Shared research still goes in `docs/`. Which expert covers which topic: `.claude/skills/expert-routing/SKILL.md`.

**Tools:** Every agent has the Skill tool, so it can load its skills even when run as the main session with `--agent` (preloading through `skills:` only happens when it runs as a subagent). Advisors can read the project and search the web. Builders (recipe developer, engineers, content editor, SEO) can also write files and run commands. No agent commits or pushes unless asked.

## Team conventions

- **Answer format** (every expert): Bottom line → Recommendations → Key facts (with source and a Verified / Secondary / Estimate / Unknown label) → Risks & open questions → Hand-offs to other experts.
- **Facts:** start from `docs/`. Store policies, app status, API terms and prices change often, so re-check them against official sources before relying on them. Never invent prices, policies, laws or statistics.
- **Launch area is not chosen yet** (`docs/13-open-questions-next-steps.md`). Answers that depend on region must say how.
- **Privacy:** never send the user's or consultant's personal details to outside services. No agent or skill file may contain secrets.
- **Coupons:** never host, copy or sell coupons, or advise misusing them (`coupon-fraud-prevention` skill).
- **Saved answers:** the orchestrator saves combined answers to `docs/answers/YYYY-MM-DD-<topic>.md` when asked.

## Changing agents or skills

Use the `meta-agent`, or follow `.claude/skills/agent-skill-authoring/SKILL.md` by hand:
1. Agents: `.claude/agents/<name>.md` (kebab-case `name`, a `description` saying when to use it, `tools`, `skills`). Skills: `.claude/skills/<name>/SKILL.md` (folder name = `name`; the description says what it covers and "Use when …").
2. Wire skills into agents' `skills:` lists. Add new experts to the expert-routing table and to the orchestrator's `Agent(...)` list.
3. Give new agents a `model`, a persona and a `knowledge/<agent-name>/README.md`. Update `docs/expert-roster.md`, `docs/agent-brains.md`, `knowledge/README.md` and the counts in this file.
4. Validate:

```bash
python3 .claude/skills/agent-skill-authoring/scripts/validate_team.py
```

Keep the team between 10 and 50 agents.
