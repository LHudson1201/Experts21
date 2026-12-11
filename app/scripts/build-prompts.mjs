// Build step: copies the team's recipe, nutrition and meal-planning skills from
// ../.claude/skills into server/generated/prompts.json, so the recipe function
// follows the same rules as the expert agents. Server-only; never shipped to the browser.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..");
const SKILLS = ["budget-recipe-development", "nutrition-allergens-food-safety", "deal-to-meal-planning", "plain-language-writing"];

function skillBody(name) {
  const file = join(repo, ".claude", "skills", name, "SKILL.md");
  if (!existsSync(file)) throw new Error(`Missing skill file: ${file}`);
  // Drop the YAML frontmatter; keep the instructions.
  return readFileSync(file, "utf8").replace(/^---\n[\s\S]*?\n---\n/, "").trim();
}

let commit = "";
try {
  commit = execSync("git rev-parse --short HEAD", { cwd: repo, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
} catch {}

const skills = Object.fromEntries(SKILLS.map((s) => [s, skillBody(s)]));
const out = join(here, "..", "server", "generated", "prompts.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ generatedAt: new Date().toISOString(), commit, skills }, null, 2));
console.log(`Wrote ${out} (${SKILLS.length} skills, ${Object.values(skills).join("").length} chars)`);
