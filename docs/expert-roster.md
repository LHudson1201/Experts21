# Expert Roster: Advisors for the Local Couponing & Meal Plan Website

Who a consultant on this project should have on the advisory team, and the skills each expert needs. Every expert is built as a Claude Code subagent in `.claude/agents/<agent name>.md`, and every skill as `.claude/skills/<skill name>/SKILL.md`. See `CLAUDE.md` for how to use the team.

## How to read this

- **Part 1** lists the agents by domain, with a one-line job description.
- **Part 2** defines the skills; one skill can be shared by several agents. **Docs** points to the research files each skill draws on.
- **Part 3** is the same mapping turned around: each agent's skills.
- **Part 4** shows how these advisors relate to the product's runtime agents in [12](12-deal-scoring-meal-plan-logic.md).

**29 agents (27 experts + orchestrator + meta agent) · 39 skills**

## Part 1 — The agents

### Leadership

| ID | Agent name | Expert | Job description |
|---|---|---|---|
| A01 | `engagement-lead` | **Engagement Lead** | Coordinates the expert team, sets the questions for each expert, settles conflicting advice and turns it into recommendations for the consultant. |
| A02 | `product-manager` | **Product Manager** | Owns the MVP scope, roadmap and success metrics, and turns expert advice into prioritized features for busy parents. |

### Business domain

| ID | Agent name | Expert | Job description |
|---|---|---|---|
| A03 | `couponing-strategist` | **Couponing & Savings Strategist** | Knows each store's coupon and stacking rules, BOGO types and cashback apps, and says how to reach the lowest legal final price. |
| A04 | `grocery-retail-analyst` | **Grocery Retail & Weekly Ad Analyst** | Tracks the chains in the launch area: ad start days, loyalty programs, loss leaders, sales cycles and regional differences. |
| A05 | `meal-planning-expert` | **Family Meal Planning Expert** | Turns this week's deals into realistic breakfast, lunch and dinner plans using theme nights, leftovers and busy-weeknight formats. |
| A06 | `budget-recipe-developer` | **Budget Recipe Developer** | Creates and tests cheap, quick, kid-friendly recipes with accurate ingredient lists, cost per serving and tags. |
| A07 | `family-nutrition-dietitian` | **Family Nutrition & Food Safety Expert (Registered Dietitian)** | Checks plans and recipes for balanced nutrition, accurate allergen tags, safe cooking temperatures and fit with SNAP/WIC rules. |
| A08 | `user-researcher` | **Busy-Parent User Researcher** | Interviews and surveys busy parents in the launch area to learn which stores they use, how they plan and what they'd pay. |

### Technical

| ID | Agent name | Expert | Job description |
|---|---|---|---|
| A09 | `solution-architect` | **Solution Architect** | Designs the overall system (data ingestion, rules engine, scoring, meal planner, web app) and picks the technology. |
| A10 | `data-engineer` | **Data Engineer** | Builds the pipelines that collect weekly ads, coupons, prices and store locations from APIs, partners and curated entry. |
| A11 | `data-scientist` | **Data Scientist (Deal Scoring & Meal-Plan Optimization)** | Builds the final-price, deal-scoring, price-history and meal-plan algorithms and measures how well they work. |
| A12 | `backend-engineer` | **Backend / API Engineer** | Builds the services and database for deals, coupons, store policies, recipes, family profiles and shopping lists. |
| A13 | `frontend-engineer` | **Frontend / Mobile Web Engineer** | Builds the fast, mobile-first, one-hand web app: store picker, deal cards, meal plan and shopping list. |
| A14 | `ux-designer` | **UX / UI Designer** | Designs simple, accessible screens a parent can use in the car line or store aisle in under 10 minutes a week. |
| A15 | `qa-engineer` | **QA & Test Engineer** | Tests features and checks that prices, coupon stacks, dates and allergen filters are correct before users see them. |
| A16 | `devops-engineer` | **DevOps & Cloud Engineer** | Runs hosting, deployments, scheduled ad-day refresh jobs, monitoring and backups at low cost. |
| A17 | `security-engineer` | **Security Engineer** | Protects user accounts, loyalty-account links (e.g. Kroger OAuth) and sensitive data like allergies. |

### Operations

| ID | Agent name | Expert | Job description |
|---|---|---|---|
| A18 | `deal-curation-ops-manager` | **Deal Curation Operations Manager** | Runs the weekly workflow that enters, checks and publishes each store's deals and coupons on time and accurately. |
| A19 | `content-editor` | **Content Editor & UX Writer** | Writes plain-language deal cards, plan explanations, recipe text, store guides and the weekly email. |
| A20 | `customer-support-manager` | **Customer Support & Community Manager** | Answers users, handles price complaints, moderates user-reported deals and feeds problems back to the team. |

### Finance

| ID | Agent name | Expert | Job description |
|---|---|---|---|
| A21 | `financial-analyst` | **Financial Analyst (Business Model & Pricing)** | Builds the budget, revenue model (affiliate, freemium, sponsorship) and unit economics, and tracks costs like data and API fees. |
| A22 | `partnerships-manager` | **Partnerships & Affiliate Manager** | Pursues data and revenue partnerships with retailers, Flipp, Ibotta, Coupons.com, Instacart and affiliate networks. |

### Legal & compliance

| ID | Agent name | Expert | Job description |
|---|---|---|---|
| A23 | `legal-counsel` | **Legal Counsel (Consumer Protection, IP & Data Licensing)** | Advises on scraping and terms-of-service risk, data licensing, FTC disclosures, savings claims, recipe copyright and site terms. |
| A24 | `privacy-compliance-officer` | **Privacy & Compliance Officer** | Keeps the product compliant with privacy law (COPPA, CCPA), coupon-fraud rules (CIC) and the site's own data policies. |

### Marketing

| ID | Agent name | Expert | Job description |
|---|---|---|---|
| A25 | `growth-marketing-manager` | **Growth Marketing Manager** | Plans launch and user growth in the first metro: channels, referral programs, email and conversion to paid. |
| A26 | `seo-content-marketer` | **SEO & Content Marketing Specialist** | Grows search and Pinterest traffic with recipe, meal-plan and store-deal content. |
| A27 | `social-community-marketer` | **Social Media & Community Marketer** | Builds an audience in mom communities (Facebook groups, Instagram, TikTok, Pinterest, local influencers). |

### Team management

| ID | Agent name | Expert | Job description |
|---|---|---|---|
| A28 | `orchestrator` | **Orchestrator** | Takes any question, decides which experts to bring in, has them work together, and returns one combined answer. |
| A29 | `meta-agent` | **Meta Agent (Agent & Skill Builder)** | Creates new expert agents and skills, and improves existing ones, keeping the team consistent and validated. |

## Part 2 — Skills and which agents use them

| ID | Skill name | Skill | What it covers | Docs | Used by |
|---|---|---|---|---|---|
| S01 | `coupon-stacking-rules` | **Coupon policy & stacking rules** | Apply each grocery store's rules for combining store, manufacturer, digital, paper and competitor coupons. | 03, 04 | A03 Couponing & Savings Strategist, A04 Grocery Retail & Weekly Ad Analyst, A11 Data Scientist, A12 Backend / API Engineer, A15 QA & Test Engineer, A19 Content Editor & UX Writer, A23 Legal Counsel (7) |
| S02 | `weekly-ad-cycles` | **Weekly ad cycles & regional chain knowledge** | Know when each grocery chain's weekly ad starts, its loyalty program and which chains matter in a region. | 02 | A03 Couponing & Savings Strategist, A04 Grocery Retail & Weekly Ad Analyst, A10 Data Engineer, A18 Deal Curation Operations Manager, A22 Partnerships & Affiliate Manager (5) |
| S03 | `bogo-and-stockup-pricing` | **BOGO, sales-cycle & stock-up pricing** | Tell BOGO types apart by state, spot loss leaders, and judge whether a grocery price is a stock-up price using 6–12 week sales cycles and the monthly stock-up calendar. | 05 | A03 Couponing & Savings Strategist, A04 Grocery Retail & Weekly Ad Analyst, A05 Family Meal Planning Expert, A11 Data Scientist, A18 Deal Curation Operations Manager (5) |
| S04 | `final-price-math` | **Final-price & cost-per-serving math** | Calculate a grocery item's final price after sale, BOGO, store coupon, manufacturer coupon and cashback, then per-unit and per-serving cost. | 04, 07, 12 | A03 Couponing & Savings Strategist, A06 Budget Recipe Developer, A11 Data Scientist, A12 Backend / API Engineer, A15 QA & Test Engineer, A21 Financial Analyst (6) |
| S05 | `cashback-and-digital-coupon-apps` | **Cashback & digital coupon app knowledge** | Know how Ibotta, Fetch, Checkout 51 and store digital-coupon apps work, which still operate, and how they stack. | 04 | A03 Couponing & Savings Strategist, A19 Content Editor & UX Writer, A20 Customer Support & Community Manager, A22 Partnerships & Affiliate Manager (4) |
| S06 | `budget-recipe-development` | **Budget recipe development** | Write and test cheap, quick, kid-friendly family recipes with accurate ingredients, times, formats, tags and cost estimates. | 09, 08 | A05 Family Meal Planning Expert, A06 Budget Recipe Developer, A07 Family Nutrition & Food Safety Expert, A26 SEO & Content Marketing Specialist (4) |
| S07 | `deal-to-meal-planning` | **Deal-to-meal planning** | Build weekly family meal plans (breakfast, lunch, dinner, snacks) from this week's sale items, using theme nights, cook-once-eat-twice, shared ingredients and picky-eater tips. | 08, 09, 12 | A02 Product Manager, A05 Family Meal Planning Expert, A06 Budget Recipe Developer, A11 Data Scientist (4) |
| S08 | `nutrition-allergens-food-safety` | **Nutrition, allergens & food safety** | Check family meal plans and recipes for balanced nutrition, accurate allergen tags, safe cooking temperatures and safe slow-cooker/freezer handling. | 09, 11 | A05 Family Meal Planning Expert, A06 Budget Recipe Developer, A07 Family Nutrition & Food Safety Expert, A15 QA & Test Engineer, A23 Legal Counsel (5) |
| S09 | `food-budget-benchmarks` | **Food budget benchmarks & price data** | Use USDA food plans, BLS average prices and CPI food inflation to set grocery cost targets and judge regular prices. | 07, 06 | A05 Family Meal Planning Expert, A07 Family Nutrition & Food Safety Expert, A11 Data Scientist, A21 Financial Analyst (4) |
| S10 | `food-assistance-programs` | **SNAP, WIC & food assistance knowledge** | Understand SNAP/EBT online grocery shopping, WIC-approved foods and programs like Double Up Food Bucks. | 07, 01 | A07 Family Nutrition & Food Safety Expert, A08 Busy-Parent User Researcher, A20 Customer Support & Community Manager, A24 Privacy & Compliance Officer (4) |
| S11 | `parent-user-research` | **Busy-parent user research** | Plan and run interviews, surveys and usability tests with busy parents, and turn findings into needs and priorities. | 01, 13 | A02 Product Manager, A08 Busy-Parent User Researcher, A14 UX / UI Designer, A25 Growth Marketing Manager (4) |
| S12 | `product-strategy-mvp` | **Product strategy & MVP prioritization** | Pick the smallest feature set that proves value for the couponing and meal-plan site, set success metrics and order the roadmap. | 01, 13, 10 | A01 Engagement Lead, A02 Product Manager, A09 Solution Architect, A21 Financial Analyst (4) |
| S13 | `competitive-analysis` | **Competitive analysis** | Compare coupon blogs, meal-plan apps and store apps to find gaps and positioning for the couponing and meal-plan site. | 10 | A01 Engagement Lead, A02 Product Manager, A03 Couponing & Savings Strategist, A21 Financial Analyst, A25 Growth Marketing Manager (5) |
| S14 | `source-verification` | **Source verification & research** | Separate official from secondary sources, record last-checked dates and flag conflicting claims. | README.md, sources.md | A01 Engagement Lead, A03 Couponing & Savings Strategist, A04 Grocery Retail & Weekly Ad Analyst, A07 Family Nutrition & Food Safety Expert, A18 Deal Curation Operations Manager, A23 Legal Counsel, A28 Orchestrator, A29 Meta Agent (8) |
| S15 | `team-synthesis` | **Team coordination & synthesis** | Brief experts, combine their advice into one answer, settle conflicts and write clear recommendations. | expert-roster.md, 12 | A01 Engagement Lead, A02 Product Manager, A09 Solution Architect, A28 Orchestrator (4) |
| S16 | `grocery-data-sources-apis` | **Grocery data sources & APIs** | Use the Kroger Developer API, BLS API, store sites, recipe APIs (Spoonacular, Edamam, TheMealDB) and data vendors within their limits. | 06 | A09 Solution Architect, A10 Data Engineer, A12 Backend / API Engineer, A22 Partnerships & Affiliate Manager, A23 Legal Counsel (5) |
| S17 | `data-modeling-pipelines` | **Data modeling & pipelines** | Design and run schemas and data pipelines for Store, Deal, Coupon, Rebate, Policy, Recipe and FamilyProfile data. | 12, 03 | A09 Solution Architect, A10 Data Engineer, A11 Data Scientist, A12 Backend / API Engineer, A18 Deal Curation Operations Manager (5) |
| S18 | `scoring-optimization-algorithms` | **Scoring & optimization algorithms** | Build deal scores, price-history percentiles and the weekly meal-plan selection logic. | 12, 05 | A05 Family Meal Planning Expert, A11 Data Scientist, A12 Backend / API Engineer (3) |
| S19 | `product-analytics-metrics` | **Product analytics & metrics** | Define, track and interpret product metrics such as weekly active users, savings per user, cost per serving and 'kids liked it' ratings. | 01 | A02 Product Manager, A11 Data Scientist, A21 Financial Analyst, A25 Growth Marketing Manager (4) |
| S20 | `backend-api-development` | **Backend & API development** | Build the backend services, database and integrations for deals, coupons, policies, recipes, family profiles and shopping lists, including shopper-authorized cart push. | 06, 12 | A09 Solution Architect, A10 Data Engineer, A12 Backend / API Engineer, A16 DevOps & Cloud Engineer (4) |
| S21 | `mobile-first-web-development` | **Mobile-first web development** | Build a fast, accessible, phone-first web app for deal cards, meal plans and shopping lists. | 01 | A13 Frontend / Mobile Web Engineer, A14 UX / UI Designer, A15 QA & Test Engineer (3) |
| S22 | `ux-design-accessibility` | **UX/UI design & accessibility** | Design simple flows, readable deal cards and accessible screens (WCAG AA) for busy parents. | 01, 05 | A13 Frontend / Mobile Web Engineer, A14 UX / UI Designer, A15 QA & Test Engineer, A19 Content Editor & UX Writer (4) |
| S23 | `testing-data-accuracy-qa` | **Testing & data-accuracy QA** | Test features and check prices, dates, coupon-stack results and allergen filters against their sources before users see them. | 03, 12 | A10 Data Engineer, A12 Backend / API Engineer, A13 Frontend / Mobile Web Engineer, A15 QA & Test Engineer, A18 Deal Curation Operations Manager (5) |
| S24 | `cloud-infrastructure-scheduling` | **Cloud infrastructure & scheduled jobs** | Host, deploy, monitor and schedule per-store data refreshes on each store's ad day at low cost. | 02, 06 | A09 Solution Architect, A10 Data Engineer, A16 DevOps & Cloud Engineer (3) |
| S25 | `security-engineering` | **Security engineering** | Secure user accounts, OAuth links to store loyalty accounts and sensitive data such as allergies. | 11, 06 | A12 Backend / API Engineer, A16 DevOps & Cloud Engineer, A17 Security Engineer, A24 Privacy & Compliance Officer (4) |
| S26 | `deal-curation-workflow` | **Weekly deal curation workflow** | Run the agent-assisted entry, human check and publish cycle for each store's weekly ad and matching coupons on time. | 06, 02, 12 | A01 Engagement Lead, A04 Grocery Retail & Weekly Ad Analyst, A18 Deal Curation Operations Manager, A20 Customer Support & Community Manager (4) |
| S27 | `plain-language-writing` | **Plain-language writing** | Explain deals, coupon stacks, meal plans and policies in short, clear, friendly words for busy parents. | 01, 05 | A03 Couponing & Savings Strategist, A14 UX / UI Designer, A19 Content Editor & UX Writer, A20 Customer Support & Community Manager, A25 Growth Marketing Manager, A26 SEO & Content Marketing Specialist, A28 Orchestrator (7) |
| S28 | `support-and-moderation` | **Customer support & community moderation** | Answer users, handle price disputes and deal-accuracy complaints, and moderate user-reported deals. | 06, 11 | A18 Deal Curation Operations Manager, A20 Customer Support & Community Manager, A24 Privacy & Compliance Officer, A27 Social Media & Community Marketer (4) |
| S29 | `financial-modeling-pricing` | **Financial modeling & pricing** | Build budgets, revenue models, unit economics and subscription price tests for the couponing and meal-plan site. | 10, 06 | A01 Engagement Lead, A02 Product Manager, A21 Financial Analyst, A22 Partnerships & Affiliate Manager (4) |
| S30 | `partnership-affiliate-deals` | **Partnership & affiliate deal-making** | Find, pitch and negotiate data and affiliate partnerships (retailers, Flipp, Ibotta, Coupons.com, Instacart, affiliate networks) and judge their terms. | 06, 10 | A21 Financial Analyst, A22 Partnerships & Affiliate Manager, A23 Legal Counsel, A25 Growth Marketing Manager (4) |
| S31 | `consumer-protection-advertising-law` | **Consumer protection & advertising law** | Apply FTC rules on affiliate disclosure, sponsored content and savings claims, plus pricing-accuracy practices. | 11 | A19 Content Editor & UX Writer, A22 Partnerships & Affiliate Manager, A23 Legal Counsel, A25 Growth Marketing Manager, A26 SEO & Content Marketing Specialist, A27 Social Media & Community Marketer (6) |
| S32 | `coupon-fraud-prevention` | **Coupon fraud prevention** | Follow Coupon Information Corporation (CIC) rules: never copy, host, sell or misuse coupons, and respond to counterfeit alerts. | 11 | A03 Couponing & Savings Strategist, A18 Deal Curation Operations Manager, A20 Customer Support & Community Manager, A23 Legal Counsel, A24 Privacy & Compliance Officer (5) |
| S33 | `data-licensing-tos-ip` | **Data licensing, terms of service & IP** | Judge scraping risk, data licenses, terms of service and copyright for weekly ads, coupon data and recipes. | 06, 11 | A09 Solution Architect, A10 Data Engineer, A22 Partnerships & Affiliate Manager, A23 Legal Counsel (4) |
| S34 | `privacy-law-data-protection` | **Privacy law & data protection** | Apply COPPA, CCPA/state privacy laws and data-minimization rules, especially for allergy and family data and linked store accounts. | 11 | A02 Product Manager, A17 Security Engineer, A23 Legal Counsel, A24 Privacy & Compliance Officer (4) |
| S35 | `growth-lifecycle-marketing` | **Growth & lifecycle marketing** | Plan launch and user growth in the first metro: channels, referrals, conversion to paid and the weekly deals email. | 10, 13, 01 | A02 Product Manager, A19 Content Editor & UX Writer, A25 Growth Marketing Manager, A27 Social Media & Community Marketer (4) |
| S36 | `seo-recipe-content` | **SEO & recipe content marketing** | Grow search and Pinterest traffic with recipe, meal-plan and store-deal pages. | 08, 09, 02 | A06 Budget Recipe Developer, A19 Content Editor & UX Writer, A25 Growth Marketing Manager, A26 SEO & Content Marketing Specialist (4) |
| S37 | `social-community-marketing` | **Social media & mom-community marketing** | Grow an audience in parent communities (Facebook groups, Instagram, TikTok, Pinterest) and with local influencers. | 10, 01 | A20 Customer Support & Community Manager, A25 Growth Marketing Manager, A26 SEO & Content Marketing Specialist, A27 Social Media & Community Marketer (4) |
| S38 | `expert-routing` | **Expert routing** | Decide which expert agents in this project should handle a question and how they should work together. | expert-roster.md, CLAUDE.md | A01 Engagement Lead, A28 Orchestrator, A29 Meta Agent (3) |
| S39 | `agent-skill-authoring` | **Agent & skill authoring** | Create new expert agents and skills in this project, and improve existing ones, following Claude Code subagent and skill conventions and this team's standards. | CLAUDE.md, expert-roster.md | A29 Meta Agent (1) |

### Most-shared skills

- **S14 Source verification & research** (`source-verification`) — 8 agents
- **S01 Coupon policy & stacking rules** (`coupon-stacking-rules`) — 7 agents
- **S27 Plain-language writing** (`plain-language-writing`) — 7 agents
- **S04 Final-price & cost-per-serving math** (`final-price-math`) — 6 agents
- **S31 Consumer protection & advertising law** (`consumer-protection-advertising-law`) — 6 agents

## Part 3 — Skills by agent

| ID | Agent | Skills |
|---|---|---|
| A01 | `engagement-lead` | S12 `product-strategy-mvp`, S13 `competitive-analysis`, S14 `source-verification`, S15 `team-synthesis`, S26 `deal-curation-workflow`, S29 `financial-modeling-pricing`, S38 `expert-routing` |
| A02 | `product-manager` | S07 `deal-to-meal-planning`, S11 `parent-user-research`, S12 `product-strategy-mvp`, S13 `competitive-analysis`, S15 `team-synthesis`, S19 `product-analytics-metrics`, S29 `financial-modeling-pricing`, S34 `privacy-law-data-protection`, S35 `growth-lifecycle-marketing` |
| A03 | `couponing-strategist` | S01 `coupon-stacking-rules`, S02 `weekly-ad-cycles`, S03 `bogo-and-stockup-pricing`, S04 `final-price-math`, S05 `cashback-and-digital-coupon-apps`, S13 `competitive-analysis`, S14 `source-verification`, S27 `plain-language-writing`, S32 `coupon-fraud-prevention` |
| A04 | `grocery-retail-analyst` | S01 `coupon-stacking-rules`, S02 `weekly-ad-cycles`, S03 `bogo-and-stockup-pricing`, S14 `source-verification`, S26 `deal-curation-workflow` |
| A05 | `meal-planning-expert` | S03 `bogo-and-stockup-pricing`, S06 `budget-recipe-development`, S07 `deal-to-meal-planning`, S08 `nutrition-allergens-food-safety`, S09 `food-budget-benchmarks`, S18 `scoring-optimization-algorithms` |
| A06 | `budget-recipe-developer` | S04 `final-price-math`, S06 `budget-recipe-development`, S07 `deal-to-meal-planning`, S08 `nutrition-allergens-food-safety`, S36 `seo-recipe-content` |
| A07 | `family-nutrition-dietitian` | S06 `budget-recipe-development`, S08 `nutrition-allergens-food-safety`, S09 `food-budget-benchmarks`, S10 `food-assistance-programs`, S14 `source-verification` |
| A08 | `user-researcher` | S10 `food-assistance-programs`, S11 `parent-user-research` |
| A09 | `solution-architect` | S12 `product-strategy-mvp`, S15 `team-synthesis`, S16 `grocery-data-sources-apis`, S17 `data-modeling-pipelines`, S20 `backend-api-development`, S24 `cloud-infrastructure-scheduling`, S33 `data-licensing-tos-ip` |
| A10 | `data-engineer` | S02 `weekly-ad-cycles`, S16 `grocery-data-sources-apis`, S17 `data-modeling-pipelines`, S20 `backend-api-development`, S23 `testing-data-accuracy-qa`, S24 `cloud-infrastructure-scheduling`, S33 `data-licensing-tos-ip` |
| A11 | `data-scientist` | S01 `coupon-stacking-rules`, S03 `bogo-and-stockup-pricing`, S04 `final-price-math`, S07 `deal-to-meal-planning`, S09 `food-budget-benchmarks`, S17 `data-modeling-pipelines`, S18 `scoring-optimization-algorithms`, S19 `product-analytics-metrics` |
| A12 | `backend-engineer` | S01 `coupon-stacking-rules`, S04 `final-price-math`, S16 `grocery-data-sources-apis`, S17 `data-modeling-pipelines`, S18 `scoring-optimization-algorithms`, S20 `backend-api-development`, S23 `testing-data-accuracy-qa`, S25 `security-engineering` |
| A13 | `frontend-engineer` | S21 `mobile-first-web-development`, S22 `ux-design-accessibility`, S23 `testing-data-accuracy-qa` |
| A14 | `ux-designer` | S11 `parent-user-research`, S21 `mobile-first-web-development`, S22 `ux-design-accessibility`, S27 `plain-language-writing` |
| A15 | `qa-engineer` | S01 `coupon-stacking-rules`, S04 `final-price-math`, S08 `nutrition-allergens-food-safety`, S21 `mobile-first-web-development`, S22 `ux-design-accessibility`, S23 `testing-data-accuracy-qa` |
| A16 | `devops-engineer` | S20 `backend-api-development`, S24 `cloud-infrastructure-scheduling`, S25 `security-engineering` |
| A17 | `security-engineer` | S25 `security-engineering`, S34 `privacy-law-data-protection` |
| A18 | `deal-curation-ops-manager` | S02 `weekly-ad-cycles`, S03 `bogo-and-stockup-pricing`, S14 `source-verification`, S17 `data-modeling-pipelines`, S23 `testing-data-accuracy-qa`, S26 `deal-curation-workflow`, S28 `support-and-moderation`, S32 `coupon-fraud-prevention` |
| A19 | `content-editor` | S01 `coupon-stacking-rules`, S05 `cashback-and-digital-coupon-apps`, S22 `ux-design-accessibility`, S27 `plain-language-writing`, S31 `consumer-protection-advertising-law`, S35 `growth-lifecycle-marketing`, S36 `seo-recipe-content` |
| A20 | `customer-support-manager` | S05 `cashback-and-digital-coupon-apps`, S10 `food-assistance-programs`, S26 `deal-curation-workflow`, S27 `plain-language-writing`, S28 `support-and-moderation`, S32 `coupon-fraud-prevention`, S37 `social-community-marketing` |
| A21 | `financial-analyst` | S04 `final-price-math`, S09 `food-budget-benchmarks`, S12 `product-strategy-mvp`, S13 `competitive-analysis`, S19 `product-analytics-metrics`, S29 `financial-modeling-pricing`, S30 `partnership-affiliate-deals` |
| A22 | `partnerships-manager` | S02 `weekly-ad-cycles`, S05 `cashback-and-digital-coupon-apps`, S16 `grocery-data-sources-apis`, S29 `financial-modeling-pricing`, S30 `partnership-affiliate-deals`, S31 `consumer-protection-advertising-law`, S33 `data-licensing-tos-ip` |
| A23 | `legal-counsel` | S01 `coupon-stacking-rules`, S08 `nutrition-allergens-food-safety`, S14 `source-verification`, S16 `grocery-data-sources-apis`, S30 `partnership-affiliate-deals`, S31 `consumer-protection-advertising-law`, S32 `coupon-fraud-prevention`, S33 `data-licensing-tos-ip`, S34 `privacy-law-data-protection` |
| A24 | `privacy-compliance-officer` | S10 `food-assistance-programs`, S25 `security-engineering`, S28 `support-and-moderation`, S32 `coupon-fraud-prevention`, S34 `privacy-law-data-protection` |
| A25 | `growth-marketing-manager` | S11 `parent-user-research`, S13 `competitive-analysis`, S19 `product-analytics-metrics`, S27 `plain-language-writing`, S30 `partnership-affiliate-deals`, S31 `consumer-protection-advertising-law`, S35 `growth-lifecycle-marketing`, S36 `seo-recipe-content`, S37 `social-community-marketing` |
| A26 | `seo-content-marketer` | S06 `budget-recipe-development`, S27 `plain-language-writing`, S31 `consumer-protection-advertising-law`, S36 `seo-recipe-content`, S37 `social-community-marketing` |
| A27 | `social-community-marketer` | S28 `support-and-moderation`, S31 `consumer-protection-advertising-law`, S35 `growth-lifecycle-marketing`, S37 `social-community-marketing` |
| A28 | `orchestrator` | S14 `source-verification`, S15 `team-synthesis`, S27 `plain-language-writing`, S38 `expert-routing` |
| A29 | `meta-agent` | S14 `source-verification`, S38 `expert-routing`, S39 `agent-skill-authoring` |

## Part 4 — Advisors vs. the product's runtime agents

[12-deal-scoring-meal-plan-logic.md](12-deal-scoring-meal-plan-logic.md) lists agents that would *run inside the product* every week. The advisors here design, build, launch and run the business. Advisors who own each runtime agent's design:

| Runtime agent (doc 12) | Advising experts |
|---|---|
| Weekly Ad Agent | `grocery-retail-analyst`, `data-engineer`, `deal-curation-ops-manager` |
| Coupon Agent | `couponing-strategist`, `data-engineer` |
| Policy Agent | `couponing-strategist`, `legal-counsel` |
| Deal Scoring Agent | `data-scientist`, `couponing-strategist` |
| Recipe Agent | `budget-recipe-developer`, `family-nutrition-dietitian` |
| Meal Plan Agent | `meal-planning-expert`, `data-scientist` |
| Budget/Nutrition Agent | `family-nutrition-dietitian`, `financial-analyst` |
| Content/UX Agent | `content-editor`, `ux-designer` |
| Compliance Agent | `legal-counsel`, `privacy-compliance-officer` |

## Notes

- **Start small if needed:** for an early advisory phase, the core is `engagement-lead`, `product-manager`, `couponing-strategist`, `grocery-retail-analyst`, `meal-planning-expert`, `budget-recipe-developer`, `solution-architect`, `data-scientist`, `financial-analyst` and `legal-counsel`.
- **Launch area changes the experts' knowledge, not the roster.** Once the launch metro is chosen ([13](13-open-questions-next-steps.md)), update the store facts in `coupon-stacking-rules`, `weekly-ad-cycles` and `deal-curation-workflow`.
- **Brains, names and knowledge:** each agent's model, first name, voice and working style are in [agent-brains.md](agent-brains.md); each agent reads its `knowledge/<agent-name>/` folder before answering.
- **Changing the team:** ask the `meta-agent`; it follows the checklist in `.claude/skills/agent-skill-authoring/SKILL.md` and keeps this file in sync.
