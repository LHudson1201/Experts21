#!/usr/bin/env node
// Ask Rosa, the couponing strategist, a question with the Claude Agent SDK.
//
//   node ask-rosa.mjs "Can I stack a Publix coupon with a manufacturer coupon?"
//   node ask-rosa.mjs --check      # load Rosa and start an SDK session, without calling the API
//   node ask-rosa.mjs --check --offline   # only parse the files; don't start the SDK
//
// What it does:
//   1. Reads Rosa's agent file (.claude/agents/couponing-strategist.md): frontmatter + instructions.
//   2. Reads every file in her knowledge folder (knowledge/couponing-strategist/).
//   3. Builds an AgentDefinition (description, prompt, tools, model, skills) with the
//      knowledge files appended to her instructions.
//   4. Runs query() with `agent` set to Rosa, so she answers as the main thread,
//      and prints her final answer.

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const AGENT_NAME = "couponing-strategist";
const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(HERE, "..");
const AGENT_FILE = join(REPO_ROOT, ".claude", "agents", `${AGENT_NAME}.md`);
const KNOWLEDGE_DIR = join(REPO_ROOT, "knowledge", AGENT_NAME);
const SKILLS_DIR = join(REPO_ROOT, ".claude", "skills");
const MAX_KNOWLEDGE_CHARS = 200_000; // guard against a huge file being dropped in the folder

// ---------- loading ----------

/** Parse the simple YAML frontmatter used by this project's agent files. */
function parseAgentFile(path) {
  const text = readFileSync(path, "utf8");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error(`${path} has no YAML frontmatter`);
  const [, yaml, body] = match;

  const meta = {};
  let listKey = null;
  for (const line of yaml.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) {
      meta[listKey].push(unquote(item[1]));
      continue;
    }
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) throw new Error(`Can't parse frontmatter line in ${path}: ${line}`);
    const [, key, value] = kv;
    if (value === "") {
      meta[key] = [];
      listKey = key;
    } else {
      meta[key] = unquote(value);
      listKey = null;
    }
  }
  return { meta, body: body.trim() };
}

function unquote(s) {
  s = s.trim();
  if (s.length >= 2 && s[0] === '"' && s.at(-1) === '"') {
    return s.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  }
  if (s.length >= 2 && s[0] === "'" && s.at(-1) === "'") return s.slice(1, -1).replace(/''/g, "'");
  return s;
}

/** Read every text file in the knowledge folder (recursively), README first. */
function loadKnowledge(dir) {
  if (!existsSync(dir)) return [];
  const files = [];
  const walk = (d) => {
    for (const name of readdirSync(d).sort()) {
      if (name.startsWith(".")) continue;
      const full = join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else files.push(full);
    }
  };
  walk(dir);
  files.sort((a, b) => (a.endsWith("README.md") ? -1 : b.endsWith("README.md") ? 1 : a.localeCompare(b)));

  let total = 0;
  return files.flatMap((full) => {
    const text = readFileSync(full, "utf8");
    if (text.includes("\u0000")) return []; // skip binary files
    total += text.length;
    if (total > MAX_KNOWLEDGE_CHARS) {
      throw new Error(`Knowledge folder is over ${MAX_KNOWLEDGE_CHARS} characters; trim it before running.`);
    }
    return [{ path: relative(REPO_ROOT, full), text: text.trim() }];
  });
}

/** Turn Rosa's file + knowledge folder into an Agent SDK AgentDefinition. */
export function loadRosa() {
  const { meta, body } = parseAgentFile(AGENT_FILE);
  if (meta.name !== AGENT_NAME) throw new Error(`Expected name "${AGENT_NAME}", found "${meta.name}"`);
  for (const key of ["description", "model", "tools"]) {
    if (!meta[key]) throw new Error(`${AGENT_FILE} is missing "${key}"`);
  }

  const tools = String(meta.tools).split(",").map((t) => t.trim()).filter(Boolean);
  const skills = Array.isArray(meta.skills) ? meta.skills : [];
  const missingSkills = skills.filter((s) => !existsSync(join(SKILLS_DIR, s, "SKILL.md")));
  if (missingSkills.length) throw new Error(`Skills not found in .claude/skills/: ${missingSkills.join(", ")}`);

  const knowledge = loadKnowledge(KNOWLEDGE_DIR);
  const knowledgeBlock = knowledge.length
    ? knowledge.map((k) => `<knowledge_file path="${k.path}">\n${k.text}\n</knowledge_file>`).join("\n\n")
    : "(The knowledge folder is empty.)";

  const prompt = `${body}

---

## Your knowledge folder (already loaded for you)

These are the current contents of \`knowledge/${AGENT_NAME}/\`, read when this question was asked.
They count as "Step 1: read your knowledge folder". You may still open them with Read.
If a file holds only a link, fetch that link with WebFetch when the question needs it.

${knowledgeBlock}`;

  return {
    name: AGENT_NAME,
    knowledgeFiles: knowledge.map((k) => k.path),
    definition: {
      description: meta.description,
      prompt,
      tools,
      model: meta.model,
      skills,
    },
  };
}

// ---------- running ----------

function sdkOptions(rosa) {
  return {
    cwd: REPO_ROOT,
    // Load the project's CLAUDE.md and .claude/skills so Rosa's Skill tool works.
    settingSources: ["project"],
    // Rosa, built in code with her knowledge folder appended. A programmatic agent
    // overrides the file agent of the same name.
    agents: { [rosa.name]: rosa.definition },
    // Run the main thread as Rosa (her prompt, tools and model).
    agent: rosa.name,
    model: rosa.definition.model,
    tools: rosa.definition.tools,
    // Auto-approve her read-only tools; deny anything else instead of prompting.
    allowedTools: rosa.definition.tools,
    permissionMode: "dontAsk",
    maxTurns: 25,
    maxBudgetUsd: Number(process.env.ROSA_MAX_BUDGET_USD || 2),
  };
}

async function ask(rosa, question) {
  const { query } = await import("@anthropic-ai/claude-agent-sdk");
  const run = query({ prompt: question, options: sdkOptions(rosa) });

  let answer = null;
  for await (const message of run) {
    if (message.type === "assistant" && process.env.ROSA_VERBOSE) {
      for (const block of message.message.content ?? []) {
        if (block.type === "tool_use") console.error(`[tool] ${block.name} ${JSON.stringify(block.input).slice(0, 120)}`);
      }
    }
    if (message.type === "result") {
      if (message.subtype === "success") answer = message.result;
      else throw new Error(`Rosa stopped early (${message.subtype}).`);
      if (process.env.ROSA_VERBOSE && message.total_cost_usd != null) {
        console.error(`[cost] about $${message.total_cost_usd.toFixed(4)}`);
      }
    }
  }
  return answer;
}

/**
 * Start a real Agent SDK session with Rosa's options but send no prompt (so no API call
 * and no API key needed), and ask the session which agents and skills it sees.
 */
async function sdkCheck(rosa) {
  const { query } = await import("@anthropic-ai/claude-agent-sdk");
  let release;
  const waitForever = new Promise((r) => (release = r));
  const noPrompt = (async function* () { await waitForever; })();
  const run = query({ prompt: noPrompt, options: sdkOptions(rosa) });
  try {
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("SDK session did not start within 60s")), 60_000);
    });
    const [agents, commands] = await Promise.race([
      Promise.all([run.supportedAgents(), run.supportedCommands()]),
      timeout,
    ]).finally(() => clearTimeout(timer));
    const me = agents.find((a) => a.name === rosa.name);
    if (!me) throw new Error(`The SDK session does not list "${rosa.name}" among its agents`);
    const names = new Set(commands.map((c) => c.name));
    const missing = rosa.definition.skills.filter((s) => !names.has(s));
    console.log("Agent SDK session started OK (no prompt sent, no API call)");
    console.log(`  agents seen: ${agents.length}; "${me.name}" is one of them${me.model ? ` (model ${me.model})` : ""}`);
    console.log(`  skills seen: ${rosa.definition.skills.length - missing.length} of Rosa's ${rosa.definition.skills.length}` + (missing.length ? `; missing: ${missing.join(", ")}` : ""));
    if (missing.length) throw new Error("Some of Rosa's skills are not visible to the SDK session");
  } finally {
    release();
    run.close();
  }
}

function check(rosa) {
  const d = rosa.definition;
  console.log("Rosa loaded OK");
  console.log(`  agent file : ${relative(REPO_ROOT, AGENT_FILE)}`);
  console.log(`  name       : ${rosa.name}`);
  console.log(`  model      : ${d.model}`);
  console.log(`  tools      : ${d.tools.join(", ")}`);
  console.log(`  skills     : ${d.skills.length} (${d.skills.join(", ")}) - all found in .claude/skills/`);
  console.log(`  knowledge  : ${rosa.knowledgeFiles.length} file(s): ${rosa.knowledgeFiles.join(", ")}`);
  console.log(`  prompt     : ${d.prompt.length} characters; starts "${d.prompt.split("\n")[0].slice(0, 70)}"`);
  console.log(`  description: ${d.description.slice(0, 90)}...`);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
    console.log('Usage: node ask-rosa.mjs "your question"\n       node ask-rosa.mjs --check');
    process.exit(args.length === 0 ? 1 : 0);
  }

  const rosa = loadRosa();
  if (args.includes("--check")) {
    check(rosa);
    if (!args.includes("--offline")) await sdkCheck(rosa);
    return;
  }

  const answer = await ask(rosa, args.join(" "));
  console.log(answer ?? "(Rosa returned no answer.)");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  });
}
