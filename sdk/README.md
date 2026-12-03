# Ask Rosa from Node.js (Claude Agent SDK)

`ask-rosa.mjs` is a small Node.js script. It loads **Rosa, the couponing strategist**, from this project, asks her one question from the command line, and prints her answer.

It uses the [Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview) (`@anthropic-ai/claude-agent-sdk`), so Rosa works the same way she does in Claude Code. She has the same tools and model, and can load the same skills.

## What the script does

1. Reads Rosa's agent file, `.claude/agents/couponing-strategist.md`. It takes the name, description, tools, model and skills from the frontmatter, and her instructions from the body.
2. Reads every file in her knowledge folder, `knowledge/couponing-strategist/`, and appends them to her instructions. She sees the current knowledge files every time you ask.
3. Passes her to `query()` as a programmatic agent (an [`AgentDefinition`](https://code.claude.com/docs/en/agent-sdk/subagents#agentdefinition-configuration)), with these options:
   - `agent: "couponing-strategist"`, so Rosa answers as the main agent instead of being handed the question as a subagent.
   - `settingSources: ["project"]`, so the project's `CLAUDE.md` and `.claude/skills/` load and her Skill tool can open her 9 skills.
   - `allowedTools` set to her own read-only tools (Read, Glob, Grep, Skill, WebSearch, WebFetch), with `permissionMode: "dontAsk"`. Any other tool is refused instead of prompting.
   - A spending cap: `maxBudgetUsd`, $2 by default.
4. Prints the final answer, which follows her usual format: Bottom line, Recommendations, Key facts, Risks & open questions, Hand-offs.

## Requirements

- **Node.js 18.14 or newer.** Check with `node --version`.
- **An Anthropic API key** from the [Claude Console](https://platform.claude.com/settings/keys). Each question is billed to that key. With Rosa's model (Sonnet), most questions cost a few cents. Web lookups cost more.

## 1. Install

From the project folder (`Experts21`):

```bash
cd sdk
```

```bash
npm install
```

This installs the Agent SDK, which includes the Claude Code engine it runs on. You don't need to install Claude Code separately.

## 2. Set your API key

macOS / Linux (bash or zsh):

```bash
export ANTHROPIC_API_KEY="sk-ant-your-key-here"
```

Windows PowerShell:

```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-your-key-here"
```

Setting the key this way lasts only for the current terminal window. Never put your key in a file in this project or commit it.

## 3. Run

Ask Rosa a question (put it in quotes):

```bash
node ask-rosa.mjs "Can I stack a Publix store coupon with a manufacturer coupon on the same item?"
```

Or use the npm script (note the `--`):

```bash
npm run ask -- "What's a good stock-up price for chicken breast?"
```

Check that Rosa loads correctly without calling the API (no key needed, no cost):

```bash
node ask-rosa.mjs --check
```

`--check` parses her agent file, confirms all her skills exist, and lists the knowledge files it read. It then starts a real Agent SDK session without sending a prompt, and confirms the session lists her agent and all 9 of her skills. Add `--offline` to skip starting the session.

## Options

| Environment variable | What it does |
|---|---|
| `ROSA_VERBOSE=1` | Show each tool Rosa uses, and the cost, on stderr |
| `ROSA_MAX_BUDGET_USD=0.50` | Change the spending cap for one question (default `2`) |

Example:

```bash
ROSA_VERBOSE=1 node ask-rosa.mjs "Which cashback apps should a Kroger shopper use?"
```

## Teaching Rosa something new

Add a document to `knowledge/couponing-strategist/`, named `YYYY-MM-DD-topic.md` with the source and date at the top. The script picks it up on the next question. Run `node ask-rosa.mjs --check` to see the files it read. If a file holds only a link (like `Publix Weekly Ad`), Rosa fetches the link with WebFetch when a question needs it. Some store sites block automated fetches. If that happens she says so and answers from the team's research in `docs/`.

## Troubleshooting

- **Authentication / 401 errors:** `ANTHROPIC_API_KEY` isn't set in this terminal, or the key is wrong. Run step 2 again.
- **`Rosa stopped early (error_max_budget_usd)`:** the question used more than the cap. Raise `ROSA_MAX_BUDGET_USD`.
- **`Rosa stopped early (error_max_turns)`:** she used more than 25 steps. Ask a narrower question.
- **`Skills not found`** or **`does not list "couponing-strategist"`:** run the script from inside this project, with `.claude/` one folder up from `sdk/`. Then run the team validator:

  ```bash
  python3 ../.claude/skills/agent-skill-authoring/scripts/validate_team.py
  ```

## Using another expert

The script is built for Rosa, but every agent in `.claude/agents/` uses the same format. To ask another expert, copy the script and change `AGENT_NAME` at the top, for example to `meal-planning-expert`.
