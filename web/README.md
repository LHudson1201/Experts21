# Experts21 web app

A small React web app for talking to the Experts21 advisory team:

- **Sidebar:** every agent in `.claude/agents/`, grouped by domain, with first name, role, voice (personality) and model (opus, sonnet or haiku). There's a search box, and **About** shows each agent's working style, why it has that model, and its skills.
- **Chat window:** chat with one expert. Answers stream in as they're written, formatted as markdown, and the conversation is kept in your browser.
- **Ask the whole team:** sends your question through **Grace, the orchestrator**:
  1. Grace picks the experts and writes each one a brief.
  2. The experts answer in parallel. Each answer appears in its own card.
  3. Grace combines the answers into one, settles any disagreements, and lists who was consulted.

The Claude API is called only from a **Netlify Function** (`netlify/functions/chat.mjs`). Your API key stays in Netlify's environment variables and never reaches the browser.

## How the experts get their knowledge

At build time, `scripts/build-agents.mjs` reads this repo:

| From | Used for |
|---|---|
| `.claude/agents/*.md` | each agent's instructions, description, model and skill list |
| `.claude/skills/<skill>/SKILL.md` | the full text of each agent's skills |
| `knowledge/<agent>/` | every file in the agent's knowledge folder |
| `docs/NN-*.md` | the research files each agent's instructions point to |
| `docs/agent-brains.md` | first name, role, voice and working style |
| `CLAUDE.md` | which domain each agent belongs to |

It writes two files, which aren't committed:

- `src/generated/agents.json`: public details only (names, roles, personalities, models). This goes to the browser.
- `server/generated/prompts.json`: each agent's full system prompt. This is bundled into the function only.

**To update an expert**, edit their agent file, add a document to their knowledge folder, or change a skill. Then push to `main`. Netlify rebuilds and the app uses the new content. Nothing in `web/` needs to change.

Models: `opus` uses `claude-opus-5-5`, `sonnet` uses `claude-sonnet-5-5`, and `haiku` uses `claude-haiku-5-5`. The mapping is `MODEL_IDS` in `scripts/build-agents.mjs`.

---

## Deploy to Netlify (step by step)

You need:
- A Netlify account (the free plan works).
- An Anthropic API key from the [Claude Console](https://platform.claude.com/settings/keys).
- The GitHub repo `lhudson1201/experts21`.

### 1. Create the site from GitHub

1. Sign in at [app.netlify.com](https://app.netlify.com).
2. Click **Add new site** (in some accounts it's **Add new project**), then **Import an existing project**.
3. Choose **GitHub**. Allow Netlify to access your account if it asks, then pick the **experts21** repository.
4. Set **Branch to deploy** to `main`.
5. Leave the build settings alone. Netlify reads `netlify.toml` at the root of the repo, which already sets:
   - Base directory: `web`
   - Build command: `npm run build`
   - Publish directory: `web/dist` (Netlify may show it as `dist` relative to the base)
   - Functions directory: `web/netlify/functions`
   - Node version: 22

### 2. Add your API key (before the first deploy, if you can)

6. On the same page, click **Add environment variables**. If you don't see that, finish creating the site, then go to **Site configuration → Environment variables → Add a variable**.
7. Fill in:
   - **Key:** `ANTHROPIC_API_KEY`
   - **Value:** your key (starts with `sk-ant-`)
   - **Scopes:** All scopes, or at least **Functions**
   - Tick **Contains secret values** if the option is shown.
8. **Recommended:** add a second variable so strangers can't use your key:
   - **Key:** `EXPERTS_ACCESS_CODE`
   - **Value:** any passphrase you choose
   The app asks for this code once per browser and sends it with each question. Without it, anyone who finds your site's URL can spend your API credit.

### 3. Deploy

9. Click **Deploy** (or **Deploy experts21**). The build takes about a minute. In the deploy log you should see:
   - `build-agents: 29 agents, 8 domains`
   - `Packaging Functions ... chat.mjs, status.mjs`
10. Open the site URL (something like `https://<name>.netlify.app`). Pick an expert or **Ask the whole team**, and ask a question.

### 4. If you added or changed a variable after deploying

Environment variable changes apply on the next deploy. Go to **Deploys → Trigger deploy → Deploy site**.

### Check that it works

- The page shows a yellow banner if `ANTHROPIC_API_KEY` is missing.
- `https://<your-site>/api/status` returns JSON such as `{"apiKeyConfigured":true,"accessCodeRequired":true,...}`. It never shows the key.
- If a question fails, the error appears in the chat. The function's own logs are in Netlify under **Logs → Functions → chat**.

### Keep costs in check

- In the Claude Console, set a monthly **spend limit** on the key or workspace.
- Use `EXPERTS_ACCESS_CODE` (step 8).
- **Rough costs per question (estimates):**
  - One expert: about 1–5 cents.
  - **Ask the whole team:** about 20–60 cents. It makes several calls: one to route, one per expert (2–6), and one to combine. Several of them are opus.
  - Turning on **Web search** adds search fees and time.
- Each agent's long system prompt is sent with prompt caching, so follow-up questions to the same expert within a few minutes cost less.

---

## Run it on your computer (optional)

Requires Node 20 or newer and the [Netlify CLI](https://docs.netlify.com/cli/get-started/).

```bash
npm install -g netlify-cli
```

```bash
cd web
```

```bash
npm install
```

```bash
cd ..
```

```bash
export ANTHROPIC_API_KEY="sk-ant-your-key-here"
```

```bash
netlify dev
```

`netlify dev` runs from the repo root so it can read `netlify.toml`. It builds the agent data and serves the app and the functions together, usually at http://localhost:8888. Running `npm run dev` on its own starts only the front end, and the page will say the API isn't reachable.

To check the production build without starting anything:

```bash
cd web && npm run build
```

## Files

```
netlify.toml                     (repo root) build settings Netlify reads automatically
web/
  index.html, vite.config.js     Vite + React front end
  src/App.jsx                    sidebar, chat window, team flow
  src/api.js                     calls /api/chat and reads the streamed answer
  src/styles.css
  scripts/build-agents.mjs       reads the team from the repo at build time
  server/claude.mjs              builds Claude API requests, streams answers (server only)
  netlify/functions/chat.mjs     POST /api/chat (the only place the API key is used)
  netlify/functions/status.mjs   GET /api/status (is the site set up?)
```

## Good to know

- **Time limit:** Netlify ends a streaming function after 60 seconds, so each call is kept short. Experts answer at lower effort inside team questions, and are asked for about 500 words. If an answer hits the limit, it stops with a note saying it was cut off.
- **Differences from Claude Code:**
  - In the web app, experts can't open files or run tools. Their knowledge folder, skills and research are included in their prompt instead.
  - The team flow has no review round between experts. Grace settles disagreements when she combines the answers.
  - The meta agent can advise, but can't edit files from here.
- **Web search** (the toggle in the header) gives experts Claude's web search tool, so they can re-check prices and store policies. It's off by default.
- **Fallbacks:** opus and sonnet requests turn on Claude's server-side refusal fallback. If a safety check declines a request, the API retries it on a fallback model, and the chat shows a note when that happens.
- **Privacy:**
  - Conversations are stored only in your browser (localStorage). **New chat** clears the current one.
  - Questions are sent to the Claude API through your function. Don't type personal details you wouldn't want sent.
  - The site is marked `noindex` so search engines skip it.
