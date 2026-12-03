# How to Talk to Your Experts

This project has 29 Claude Code agents: 27 experts, an **orchestrator** that runs the team, and a **meta agent** that maintains it. This guide shows how to ask the whole team, how to ask one expert, and gives example prompts that get several experts working on one answer.

Run every command from the project folder (`Experts21`). Agent names are in `CLAUDE.md` and `docs/expert-roster.md`.

---

## 1. Ask the whole team (through the orchestrator)

The orchestrator reads your question, picks the experts it needs, briefs them, runs them at the same time where it can, has them respond to each other's points, and gives you **one combined answer**. That answer has a bottom line, recommendations, the facts behind them, where the experts disagreed, risks, and which experts were consulted.

**Option A — Start a session as the orchestrator (recommended)**

```bash
claude --agent orchestrator
```

Then type your question. Every question in this session goes to the team. As the main session, the orchestrator can call experts directly and is limited to this team.

**Option B — From a normal Claude Code session**

Mention the orchestrator at the start of your message:

```text
@agent-orchestrator Should we launch with Kroger stores or Publix stores first?
```

Or write it out in plain words:

```text
Use the orchestrator agent to answer: should we launch with Kroger stores or Publix stores first?
```

Here the orchestrator runs as a subagent and calls the experts one level below it. If it reports that it can't reach the experts (agents can only be nested a few levels deep), use Option A.

**Option C — One question, no chat (good for scripts)**

```bash
claude -p --agent orchestrator "Should we launch with Kroger stores or Publix stores first?"
```

**Keep the answer:** add *"Save the combined answer to docs."* The orchestrator writes it to `docs/answers/YYYY-MM-DD-<topic>.md` and tells you the path.

---

## 2. Ask one specific expert

Use this for narrow questions with one clear owner. It's faster and cheaper than the whole team.

**In a normal session, mention the agent:**

```text
@agent-couponing-strategist At Target, can I use a Circle offer and a manufacturer coupon on the same item?
```

**Or in plain words:**

```text
Use the legal-counsel subagent to tell me whether we can show prices from store weekly ads on our site.
```

**Or start a whole session as that expert:**

```bash
claude --agent budget-recipe-developer
```

Each expert answers in the same five parts: **Bottom line → Recommendations → Key facts** (each labelled Verified, Secondary, Estimate or Unknown) **→ Risks & open questions → Hand-offs**. Hand-offs name other experts who should weigh in. If you see one there that matters, ask that expert next, or send the question to the orchestrator.

**Handy single-expert questions**

| Ask | Example |
|---|---|
| `couponing-strategist` | "What's the best legal coupon stack for cereal at Kroger this week if there's a digital coupon and an Ibotta offer?" |
| `meal-planning-expert` | "Build a 5-dinner plan around chicken thighs at $0.99/lb and eggs at $1.99 for a family of 5 with a nut allergy." |
| `budget-recipe-developer` | "Write a 30-minute slow-cooker dinner under $8 for 4 in our recipe format, with cost per serving." |
| `financial-analyst` | "What does a $3.99/month subscription need in subscribers to break even in one metro?" |
| `privacy-compliance-officer` | "Can we store a child's food allergies in a family profile, and what notice do we need?" |
| `meta-agent` | "Add an expert on independent and regional grocers, and connect them to the right skills." |

---

## 3. Example prompts that bring several experts together

Send these to the orchestrator, using any of the options in section 1. The experts listed under each prompt are the ones the orchestrator is *likely* to choose. It decides for itself, so the exact list can differ.

### Prompt 1 — Choose the launch market

```text
@agent-orchestrator We need to pick one metro area to launch in. Compare launching in a
Publix-heavy Southeast city versus a Kroger-heavy Midwest city. Consider how we'd get deal
data, coupon stacking rules, what busy parents there need, launch marketing, and cost.
Give me one recommendation, the top 3 reasons, and what we must verify first.
Save the combined answer to docs.
```

**Likely experts:** `grocery-retail-analyst` (chains and ad days), `couponing-strategist` (Publix vs Kroger rules), `data-engineer` and `legal-counsel` (data sources and what we're allowed to use), `user-researcher` (parent needs), `growth-marketing-manager` (launch channels), `financial-analyst` (cost), with `engagement-lead` shaping the recommendation.

### Prompt 2 — Get launch data without legal risk

```text
@agent-orchestrator For launch, should we scrape store weekly ads, partner with Flipp, use the
Kroger API, or enter top deals by hand with an agent plus a human check? Give me a recommended
data plan for the first 3 months, the legal risks of each option, the weekly workload, and
the monthly cost.
```

**Likely experts:** `legal-counsel` first (it decides which sources are allowed), at the same time as `partnerships-manager` (Flipp and retailer deals), `grocery-retail-analyst` (coverage) and `financial-analyst` (cost); then `data-engineer` (pipeline) and `deal-curation-ops-manager` (weekly workload) once legal has answered.

### Prompt 3 — Design the weekly plan feature end to end

```text
@agent-orchestrator Design the "this week's meal plan" feature for a family of 4 with a $150
weekly grocery budget, one picky eater and a dairy allergy. Cover how deals are ranked, how
dinners are picked from the deals, how allergies are handled safely, what the screen looks
like on a phone, and how we test that the prices are right. Include a sample week using
typical December deals.
```

**Likely experts:** `data-scientist` (deal scoring and plan logic), `meal-planning-expert` and `budget-recipe-developer` (the plan and recipes), `family-nutrition-dietitian` (allergy safety), `ux-designer` (phone screens), `qa-engineer` (price and allergy tests), `product-manager` (scope and success measures).

### Prompt 4 — Plan the business model and first 90 days

```text
@agent-orchestrator Build a 90-day launch plan and business model. Should we be free with
affiliate links, freemium at $3-5/month, or both? How do we get our first 1,000 families?
What must we put in place for FTC disclosures and privacy before launch? Give me a
week-by-week outline, a simple budget, and the 3 biggest risks.
```

**Likely experts:** `financial-analyst` (revenue model and budget), `partnerships-manager` (affiliate programs), `growth-marketing-manager`, `seo-content-marketer` and `social-community-marketer` (getting the first 1,000 families), `legal-counsel` (FTC disclosures), `privacy-compliance-officer` (privacy), `product-manager` and `engagement-lead` (sequencing and the final recommendation).

---

## 4. Tips for better answers

- **Give context the experts can't guess:** family size, budget, region, timeline, how much you can spend. The launch area isn't chosen yet, so name one if you have it in mind.
- **Say what you want back:** "one recommendation", "a table comparing options", "a week-by-week plan", "under 300 words".
- **Name an expert if you want them included:** "…and make sure legal-counsel reviews it."
- **Push back:** "The financial analyst and growth marketer disagree on paid ads. Have them settle it and tell me the result."
- **Check facts that change often:** store policies, app features and prices change. The experts label every fact. Anything marked *Secondary* or *Estimate* is worth checking before you rely on it.
- **Teach an expert something:** drop a document into its `knowledge/<agent-name>/` folder (for example a decision like "Launch area: Tampa" in `knowledge/orchestrator/` and `knowledge/grocery-retail-analyst/`). The agent reads it before its next answer.
- **Use first names:** every expert has one (see `agent-brains.md`), and answers start with it. "Ask Eleanor and Frank" won't route by itself, though, so use agent names in prompts.
- **Grow the team:** if a question doesn't fit anyone, ask the `meta-agent` to add an expert or skill.
