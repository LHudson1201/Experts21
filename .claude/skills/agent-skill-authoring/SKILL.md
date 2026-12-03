---
name: agent-skill-authoring
description: "Create new expert agents and skills in this project, and improve existing ones, following Claude Code subagent and skill conventions and this team's standards. Use when adding, editing, reviewing or validating files in .claude/agents/ or .claude/skills/."
---

# Agent & skill authoring

Used by: `meta-agent`. Research: `CLAUDE.md`, `docs/expert-roster.md`. Facts are as of December 2026; re-check anything that changes often (store policies, apps, prices, API terms) and label it Verified, Secondary or Estimate.

## Subagent files: `.claude/agents/<name>.md`
```markdown
---
name: kebab-case-name          # required, unique, no ":" , not starting with "-"
description: What it does and when to use it. (required; Claude delegates on this)
tools: Read, Glob, Grep, Skill, WebSearch, WebFetch   # allowlist; omit to inherit all
skills:                          # preloaded in full when run as a subagent (max 32); keep Skill in tools so it can load them when run with --agent
  - skill-name
color: blue                      # red, blue, green, yellow, purple, orange, pink, cyan
---
System prompt in Markdown (the body).
```
Other optional fields: `model` (sonnet, opus, haiku, fable, full ID, inherit), `disallowedTools`, `permissionMode`, `maxTurns`, `memory` (user/project/local), `effort`, `isolation: worktree`, `background`, `hooks`, `mcpServers`. Listing `Agent` in `tools` lets a subagent spawn subagents (nesting depth is limited); `Agent(a, b)` restricts types only when the agent runs as the main session (`claude --agent name`).

## Skill files: `.claude/skills/<name>/SKILL.md`
```markdown
---
name: kebab-case-name            # defaults to folder name; keep equal to folder
description: What it covers + "Use when …" (≤ 1,536 chars with when_to_use; key use first)
---
Concise instructions; keep under 500 lines; move long reference into sibling files and link them.
```
Skills with `disable-model-invocation: true` can't be preloaded into agents — don't set it on team skills.

## Team standards
- Agent body sections: Role · Focus · Key docs · How you work · Answer format · Stay in your lane. Use the shared answer format in CLAUDE.md.
- Skill body: key facts first, then how to apply, then rules; cite `docs/` files; label Verified/Secondary/Estimate.
- One skill can serve many agents; prefer extending a shared skill over duplicating content.
- Every agent has the Skill tool. Advisors get Read, Glob, Grep, Skill, WebSearch, WebFetch; builders also get Write, Edit, Bash.

## Checklist for any change
1. Create/edit the file(s).
2. Wire skills into each agent's `skills:` list; every listed skill must exist.
3. Update the routing table in `.claude/skills/expert-routing/SKILL.md` and the orchestrator's `tools: Agent(...)` list for new/renamed agents.
4. Update `docs/expert-roster.md` (roster, skills table, skills by agent) and the counts in `CLAUDE.md`.
5. Run `python3 .claude/skills/agent-skill-authoring/scripts/validate_team.py` and fix every error.
6. Keep total agents between 10 and 50.
