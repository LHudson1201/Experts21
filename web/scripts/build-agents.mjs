#!/usr/bin/env node
// Build-time step: read the expert team from this repo and write two generated files.
//
//   src/generated/agents.json     -> public: names, roles, personalities, models (shipped to the browser)
//   server/generated/prompts.json -> private: each agent's full system prompt (bundled into the
//                                    Netlify Function only; never shipped to the browser)
//
// Sources (all read from the repo at build time):
//   .claude/agents/<name>.md        frontmatter (description, model, skills) + instructions
//   .claude/skills/<skill>/SKILL.md each agent's skills, in full
//   knowledge/<name>/               every file in the agent's knowledge folder
//   docs/NN-*.md                    the research files the agent's instructions point to
//   docs/agent-brains.md            first name, role, voice, working style
//   CLAUDE.md                       domain grouping for the sidebar

import { readFileSync, readdirSync, statSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = resolve(WEB, "..");
const AGENTS_DIR = join(ROOT, ".claude", "agents");
const SKILLS_DIR = join(ROOT, ".claude", "skills");
const KNOWLEDGE_DIR = join(ROOT, "knowledge");
const MAX_KNOWLEDGE_CHARS = 120_000; // per agent; fail the build rather than send a huge prompt
const MAX_RESEARCH_CHARS = 60_000; // per agent; research files are added in the order listed until this cap

// Claude model for each "brain" alias used in the agent files (see docs/agent-brains.md).
export const MODEL_IDS = {
  opus: "claude-opus-5-5",
  sonnet: "claude-sonnet-5-5",
  haiku: "claude-haiku-5-5",
};

const read = (p) => readFileSync(p, "utf8");
const strip = (s) => s.replace(/\*\*/g, "").replace(/`/g, "").trim();

function parseFrontmatter(path) {
  const text = read(path);
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) throw new Error(`${relative(ROOT, path)} has no YAML frontmatter`);
  const meta = {};
  let listKey = null;
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) {
      meta[listKey].push(unquote(item[1]));
      continue;
    }
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) throw new Error(`Can't parse frontmatter line in ${relative(ROOT, path)}: ${line}`);
    if (kv[2] === "") {
      meta[kv[1]] = [];
      listKey = kv[1];
    } else {
      meta[kv[1]] = unquote(kv[2]);
      listKey = null;
    }
  }
  return { meta, body: m[2].trim() };
}

function unquote(s) {
  s = s.trim();
  if (s.length >= 2 && s[0] === '"' && s.at(-1) === '"') return s.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  if (s.length >= 2 && s[0] === "'" && s.at(-1) === "'") return s.slice(1, -1).replace(/''/g, "'");
  return s;
}

/** Rows of a markdown table that starts after the line matching `headerTest`. */
function tableRows(markdown, headerTest) {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex((l) => l.startsWith("|") && headerTest(l));
  if (start < 0) return [];
  const rows = [];
  for (const line of lines.slice(start + 2)) {
    if (!line.startsWith("|")) break;
    rows.push(line.slice(1, -1).split("|").map((c) => c.trim()));
  }
  return rows;
}

function personalities() {
  const rows = tableRows(read(join(ROOT, "docs", "agent-brains.md")), (l) => /\|\s*Agent\s*\|\s*Name\s*\|/.test(l));
  const out = {};
  for (const [agent, name, role, brain, why, voice, style] of rows) {
    out[strip(agent)] = { firstName: strip(name), role: strip(role), brain: strip(brain), whyBrain: strip(why), voice: strip(voice), workingStyle: strip(style) };
  }
  return out;
}

function domains() {
  const rows = tableRows(read(join(ROOT, "CLAUDE.md")), (l) => /\|\s*Domain\s*\|\s*Agents\s*\|/.test(l));
  const out = {};
  const order = [];
  for (const [domain, agents] of rows) {
    order.push(domain);
    for (const m of agents.matchAll(/`([a-z0-9-]+)`/g)) out[m[1]] = domain;
  }
  return { byAgent: out, order };
}

function filesIn(dir) {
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
  // README first, then the rest alphabetically.
  return files.sort((a, b) => (basename(a) === "README.md" ? -1 : basename(b) === "README.md" ? 1 : a.localeCompare(b)));
}

function block(tag, path, text) {
  return `<${tag} path="${path}">\n${text.trim()}\n</${tag}>`;
}

function buildAgent(id, meta, body, people, domainOf) {
  const person = people[id];
  if (!person) throw new Error(`docs/agent-brains.md has no row for ${id}`);
  const modelAlias = meta.model;
  if (!MODEL_IDS[modelAlias]) throw new Error(`${id}: unknown model "${modelAlias}"`);

  // Skills, in full.
  const skills = Array.isArray(meta.skills) ? meta.skills : [];
  const skillBlocks = skills.map((s) => {
    const p = join(SKILLS_DIR, s, "SKILL.md");
    if (!existsSync(p)) throw new Error(`${id}: skill "${s}" not found`);
    return block("skill", relative(ROOT, p), read(p));
  });

  // Knowledge folder, every text file.
  let knowledgeChars = 0;
  const knowledgeFiles = [];
  const knowledgeBlocks = filesIn(join(KNOWLEDGE_DIR, id)).flatMap((p) => {
    const text = read(p);
    if (text.includes("\u0000")) return [];
    knowledgeChars += text.length;
    if (knowledgeChars > MAX_KNOWLEDGE_CHARS) throw new Error(`knowledge/${id}/ is over ${MAX_KNOWLEDGE_CHARS} characters; trim it`);
    knowledgeFiles.push(relative(ROOT, p));
    return [block("knowledge_file", relative(ROOT, p), text)];
  });

  // Research files the agent's own instructions point to (docs/NN-*.md), in order, up to a cap.
  const refs = [...new Set([...body.matchAll(/docs\/\d\d-[a-z0-9-]+\.md/g)].map((m) => m[0]))];
  let researchChars = 0;
  const researchFiles = [];
  const researchBlocks = refs.flatMap((ref) => {
    const p = join(ROOT, ref);
    if (!existsSync(p)) return [];
    const text = read(p);
    if (researchChars + text.length > MAX_RESEARCH_CHARS) return [];
    researchChars += text.length;
    researchFiles.push(ref);
    return [block("research_file", ref, text)];
  });

  const system = [
    body,
    "---",
    "## Running in the Experts21 web app",
    "You are answering inside the Experts21 web app through the Claude API, not inside Claude Code.",
    "- You can't open files, run commands or call other agents here. Instead, your skills, every file in your knowledge folder, and the research files your instructions point to are included in full below. Treat them as already read: that is your Step 1.",
    "- If a knowledge file only contains a link, you can't open it unless you have a web_search tool in this conversation. Say so, give the link, and answer from what you have.",
    "- Everything else in your instructions still applies: your name and voice, the answer format, the fact labels, and the rules on coupons and privacy.",
    "",
    "## Your skills (full text)",
    skillBlocks.join("\n\n") || "(none)",
    "",
    `## Your knowledge folder: knowledge/${id}/`,
    knowledgeBlocks.join("\n\n") || "(empty)",
    "",
    "## Research files your instructions point to",
    researchBlocks.join("\n\n") || "(none)",
  ].join("\n");

  return {
    public: {
      id,
      firstName: person.firstName,
      role: person.role,
      model: modelAlias,
      modelId: MODEL_IDS[modelAlias],
      whyModel: person.whyBrain,
      voice: person.voice,
      workingStyle: person.workingStyle,
      description: meta.description,
      domain: domainOf[id] ?? "Other",
      skills,
      knowledgeFiles,
      researchFiles,
    },
    server: { model: MODEL_IDS[modelAlias], system },
  };
}

function main() {
  const people = personalities();
  const { byAgent: domainOf, order: domainOrder } = domains();
  const files = readdirSync(AGENTS_DIR).filter((f) => f.endsWith(".md")).sort();
  if (files.length === 0) throw new Error("No agents found in .claude/agents/");

  const agents = [];
  const prompts = {};
  for (const f of files) {
    const id = basename(f, ".md");
    const { meta, body } = parseFrontmatter(join(AGENTS_DIR, f));
    if (meta.name !== id) throw new Error(`${f}: name "${meta.name}" doesn't match the file name`);
    const built = buildAgent(id, meta, body, people, domainOf);
    agents.push(built.public);
    prompts[id] = built.server;
  }
  if (!prompts.orchestrator) throw new Error("The orchestrator agent is missing");

  // Sidebar order: domain order from CLAUDE.md, then the order agents appear in that table.
  const tableOrder = Object.keys(domainOf);
  agents.sort((a, b) => {
    const d = domainOrder.indexOf(a.domain) - domainOrder.indexOf(b.domain);
    return d !== 0 ? d : tableOrder.indexOf(a.id) - tableOrder.indexOf(b.id);
  });

  const generatedAt = new Date().toISOString();
  const commit = (process.env.COMMIT_REF || "").slice(0, 7) || null; // set by Netlify builds
  const publicData = { generatedAt, commit, domains: domainOrder, agents };

  mkdirSync(join(WEB, "src", "generated"), { recursive: true });
  mkdirSync(join(WEB, "server", "generated"), { recursive: true });
  writeFileSync(join(WEB, "src", "generated", "agents.json"), JSON.stringify(publicData, null, 2));
  writeFileSync(join(WEB, "server", "generated", "prompts.json"), JSON.stringify({ generatedAt, commit, agents: prompts }));

  const sizes = Object.entries(prompts).map(([id, p]) => [id, p.system.length]);
  const biggest = sizes.sort((a, b) => b[1] - a[1])[0];
  console.log(`build-agents: ${agents.length} agents, ${domainOrder.length} domains; largest prompt ${biggest[0]} (${biggest[1]} chars)`);
}

main();
