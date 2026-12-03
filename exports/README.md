# Exports

Standalone packages of team members for use outside this project.

## Rosa-couponing strategist (claude.ai skill)

`Rosa-couponing strategist.zip` packages Rosa, the couponing & savings strategist (`.claude/agents/couponing-strategist.md`), as a skill you can upload to your Claude account under **Customize > Skills**. It contains:

- `SKILL.md`: Rosa's personality, instructions, rules and answer format, plus an index of everything else in the folder
- `skills/`: her 9 skills (coupon stacking rules, weekly ad cycles, BOGO and stock-up pricing, final-price math, cashback apps, competitive analysis, source verification, plain-language writing, coupon fraud prevention)
- `knowledge/`: her knowledge folder (currently the Publix weekly ad link)
- `research/`: the 10 research files she relies on, from `docs/`

The unzipped folder is kept next to the zip so you can read it on GitHub.

**Upload:** in Claude, go to Customize > Skills, upload the zip, and turn the skill on. Skills need code execution turned on in your settings.

**Rebuild** after changing Rosa's agent file, skills or knowledge folder:

```bash
python3 exports/build_rosa_skill.py
```

This is a snapshot. Changes in this project don't reach the uploaded skill until you rebuild and upload it again.
