#!/usr/bin/env python3
"""Validate the expert team in .claude/agents and .claude/skills.

Run from anywhere:  python3 .claude/skills/agent-skill-authoring/scripts/validate_team.py
Exits 1 if there are errors. Uses only the standard library.
"""
import os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
AGENTS = os.path.join(ROOT, ".claude", "agents")
SKILLS = os.path.join(ROOT, ".claude", "skills")
COLORS = {"red", "blue", "green", "yellow", "purple", "orange", "pink", "cyan"}
errors, warnings = [], []

def frontmatter(path):
    text = open(path, encoding="utf-8").read()
    if not text.startswith("---\n"):
        errors.append(f"{path}: frontmatter must start on line 1 with ---"); return {}, text
    end = text.find("\n---\n", 4)
    if end < 0:
        errors.append(f"{path}: frontmatter not closed"); return {}, text
    fm, key = {}, None
    for line in text[4:end].splitlines():
        if re.match(r"^\s+-\s+", line) and key:
            fm.setdefault(key, []).append(line.split("-", 1)[1].strip())
        elif re.match(r"^[A-Za-z_-]+:", line):
            key, val = line.split(":", 1)
            val = val.strip()
            if val.startswith('"') and val.endswith('"'):
                val = val[1:-1].replace('\\"', '"').replace("\\\\", "\\")
            fm[key] = val if val else []
    return fm, text[end + 5:]

# skills
skill_names = set()
for d in sorted(os.listdir(SKILLS)):
    p = os.path.join(SKILLS, d, "SKILL.md")
    if not os.path.isfile(p):
        errors.append(f"skills/{d}: missing SKILL.md"); continue
    fm, body = frontmatter(p)
    name = fm.get("name", d)
    if name != d: errors.append(f"skills/{d}: name '{name}' must equal folder name")
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", d): errors.append(f"skills/{d}: use kebab-case")
    desc = fm.get("description", "")
    if not desc: errors.append(f"skills/{d}: missing description")
    elif len(desc) + len(fm.get("when_to_use", "") or "") > 1536: errors.append(f"skills/{d}: description over 1,536 chars")
    elif "use when" not in desc.lower(): warnings.append(f"skills/{d}: description should say 'Use when …'")
    if str(fm.get("disable-model-invocation", "")).lower() in ("true", "yes", "on", "1"):
        errors.append(f"skills/{d}: disable-model-invocation blocks preloading into agents")
    n = len(open(p, encoding="utf-8").read().splitlines())
    if n > 500: errors.append(f"skills/{d}: {n} lines (keep under 500)")
    skill_names.add(d)

# agents
agent_names, used_skills, orch_list = {}, set(), None
for f in sorted(os.listdir(AGENTS)):
    if not f.endswith(".md"): continue
    p = os.path.join(AGENTS, f)
    fm, body = frontmatter(p)
    name = fm.get("name")
    if not name: errors.append(f"agents/{f}: missing name"); continue
    if ":" in name or name.startswith("-") or len(name) > 256: errors.append(f"agents/{f}: invalid name '{name}'")
    if name + ".md" != f: warnings.append(f"agents/{f}: file name differs from name '{name}'")
    if name in agent_names: errors.append(f"agents/{f}: duplicate name '{name}' (also {agent_names[name]})")
    agent_names[name] = f
    if not fm.get("description"): errors.append(f"agents/{f}: missing description")
    if fm.get("color") and fm["color"] not in COLORS: errors.append(f"agents/{f}: bad color '{fm['color']}'")
    sk = fm.get("skills", [])
    if isinstance(sk, str): sk = [s.strip() for s in sk.split(",") if s.strip()]
    if len(sk) > 32: errors.append(f"agents/{f}: more than 32 preloaded skills")
    for s in sk:
        if s not in skill_names: errors.append(f"agents/{f}: skill '{s}' does not exist")
        used_skills.add(s)
    if not body.strip(): errors.append(f"agents/{f}: empty system prompt")
    if name == "orchestrator":
        m = re.search(r"Agent\(([^)]*)\)", fm.get("tools", ""))
        orch_list = {x.strip() for x in m.group(1).split(",")} if m else set()

for s in sorted(skill_names - used_skills):
    warnings.append(f"skill '{s}' is not preloaded by any agent")

experts = set(agent_names) - {"orchestrator"}
if orch_list is None:
    errors.append("orchestrator agent missing")
else:
    for a in sorted(experts - orch_list): errors.append(f"orchestrator tools Agent(...) is missing '{a}'")
    for a in sorted(orch_list - set(agent_names)): errors.append(f"orchestrator tools Agent(...) lists unknown agent '{a}'")

routing = os.path.join(SKILLS, "expert-routing", "SKILL.md")
if os.path.isfile(routing):
    rt = open(routing, encoding="utf-8").read()
    for a in sorted(experts - {"meta-agent"}):
        if not re.search(rf"(?<![a-z-]){re.escape(a)}(?![a-z-])", rt):
            errors.append(f"expert-routing table does not mention '{a}'")

roster = os.path.join(ROOT, "docs", "expert-roster.md")
if os.path.isfile(roster):
    rs = open(roster, encoding="utf-8").read()
    for a in sorted(agent_names):
        if f"`{a}`" not in rs: warnings.append(f"docs/expert-roster.md does not list '{a}'")
    for s in sorted(skill_names):
        if f"`{s}`" not in rs: warnings.append(f"docs/expert-roster.md does not list skill '{s}'")

total = len(agent_names)
if not 10 <= total <= 50: errors.append(f"{total} agents; keep between 10 and 50")

print(f"Agents: {total}  Skills: {len(skill_names)}")
for w in warnings: print("WARNING:", w)
for e in errors: print("ERROR:", e)
print("OK" if not errors else f"{len(errors)} error(s)")
sys.exit(1 if errors else 0)
