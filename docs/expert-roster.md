# Expert Roster: Advisors for the Local Couponing & Meal Plan Website

Who a consultant on this project should have on the advisory team, and the skills each expert needs. Each expert below will become an agent. Built from the research in this `docs/` folder (December 2026).

## How to read this

- **Part 1** lists the experts (agents) by domain, with a one-line job description.
- **Part 2** defines the skills. One skill can be shared by several agents; the table shows which agents use each one, and the **Docs** column points to the research files that skill draws on.
- **Part 3** is the same mapping turned around: each agent's skills, for when you build that agent.
- **Part 4** shows how these advisors relate to the product's own runtime agents in [12](12-deal-scoring-meal-plan-logic.md).

**27 experts · 37 skills**

## Part 1 — The experts

### Leadership

| ID | Expert | Job description |
|---|---|---|
| A01 | **Engagement Lead (Orchestrator)** | Coordinates the expert team, sets the questions for each expert, settles conflicting advice and turns it into recommendations for the consultant. |
| A02 | **Product Manager** | Owns the MVP scope, roadmap and success metrics, and turns expert advice into prioritized features for busy parents. |

### Business domain

| ID | Expert | Job description |
|---|---|---|
| A03 | **Couponing & Savings Strategist** | Knows each store's coupon and stacking rules, BOGO types and cashback apps, and says how to reach the lowest legal final price. |
| A04 | **Grocery Retail & Weekly Ad Analyst** | Tracks the chains in the launch area: ad start days, loyalty programs, loss leaders, sales cycles and regional differences. |
| A05 | **Family Meal Planning Expert** | Turns this week's deals into realistic breakfast, lunch and dinner plans using theme nights, leftovers and busy-weeknight formats. |
| A06 | **Budget Recipe Developer** | Creates and tests cheap, quick, kid-friendly recipes with accurate ingredient lists, cost per serving and tags. |
| A07 | **Family Nutrition & Food Safety Expert (Registered Dietitian)** | Checks plans and recipes for balanced nutrition, accurate allergen tags, safe cooking temperatures and fit with SNAP/WIC rules. |
| A08 | **Busy-Parent User Researcher** | Interviews and surveys busy parents in the launch area to learn which stores they use, how they plan and what they'd pay. |

### Technical

| ID | Expert | Job description |
|---|---|---|
| A09 | **Solution Architect** | Designs the overall system (data ingestion, rules engine, scoring, meal planner, web app) and picks the technology. |
| A10 | **Data Engineer** | Builds the pipelines that collect weekly ads, coupons, prices and store locations from APIs, partners and curated entry. |
| A11 | **Data Scientist (Deal Scoring & Meal-Plan Optimization)** | Builds the final-price, deal-scoring, price-history and meal-plan algorithms and measures how well they work. |
| A12 | **Backend / API Engineer** | Builds the services and database for deals, coupons, store policies, recipes, family profiles and shopping lists. |
| A13 | **Frontend / Mobile Web Engineer** | Builds the fast, mobile-first, one-hand web app: store picker, deal cards, meal plan and shopping list. |
| A14 | **UX / UI Designer** | Designs simple, accessible screens a parent can use in the car line or store aisle in under 10 minutes a week. |
| A15 | **QA & Test Engineer** | Tests features and checks that prices, coupon stacks, dates and allergen filters are correct before users see them. |
| A16 | **DevOps & Cloud Engineer** | Runs hosting, deployments, scheduled ad-day refresh jobs, monitoring and backups at low cost. |
| A17 | **Security Engineer** | Protects user accounts, loyalty-account links (e.g. Kroger OAuth) and sensitive data like allergies. |

### Operations

| ID | Expert | Job description |
|---|---|---|
| A18 | **Deal Curation Operations Manager** | Runs the weekly workflow that enters, checks and publishes each store's deals and coupons on time and accurately. |
| A19 | **Content Editor & UX Writer** | Writes plain-language deal cards, plan explanations, recipe text, store guides and the weekly email. |
| A20 | **Customer Support & Community Manager** | Answers users, handles price complaints, moderates user-reported deals and feeds problems back to the team. |

### Finance

| ID | Expert | Job description |
|---|---|---|
| A21 | **Financial Analyst (Business Model & Pricing)** | Builds the budget, revenue model (affiliate, freemium, sponsorship) and unit economics, and tracks costs like data and API fees. |
| A22 | **Partnerships & Affiliate Manager** | Pursues data and revenue partnerships with retailers, Flipp, Ibotta, Coupons.com, Instacart and affiliate networks. |

### Legal & compliance

| ID | Expert | Job description |
|---|---|---|
| A23 | **Legal Counsel (Consumer Protection, IP & Data Licensing)** | Advises on scraping and terms-of-service risk, data licensing, FTC disclosures, savings claims, recipe copyright and site terms. |
| A24 | **Privacy & Compliance Officer** | Keeps the product compliant with privacy law (COPPA, CCPA), coupon-fraud rules (CIC) and the site's own data policies. |

### Marketing

| ID | Expert | Job description |
|---|---|---|
| A25 | **Growth Marketing Manager** | Plans launch and user growth in the first metro: channels, referral programs, email and conversion to paid. |
| A26 | **SEO & Content Marketing Specialist** | Grows search and Pinterest traffic with recipe, meal-plan and store-deal content. |
| A27 | **Social Media & Community Marketer** | Builds an audience in mom communities (Facebook groups, Instagram, TikTok, Pinterest, local influencers). |

## Part 2 — Skills and which agents use them

### Business domain skills

| ID | Skill | What it covers | Docs | Used by |
|---|---|---|---|---|
| S01 | **Coupon policy & stacking rules** | Apply each store's rules for combining store, manufacturer, digital, paper and competitor coupons, and keep them as dated data. | 03, 04 | A03 Couponing & Savings Strategist, A04 Grocery Retail & Weekly Ad Analyst, A11 Data Scientist, A12 Backend / API Engineer, A15 QA & Test Engineer, A19 Content Editor & UX Writer, A23 Legal Counsel (7) |
| S02 | **Weekly ad cycles & regional chain knowledge** | Know when each store's ad starts, its loyalty program and which chains matter in a given region. | 02 | A03 Couponing & Savings Strategist, A04 Grocery Retail & Weekly Ad Analyst, A10 Data Engineer, A18 Deal Curation Operations Manager, A22 Partnerships & Affiliate Manager (5) |
| S03 | **BOGO, sales-cycle & stock-up pricing** | Tell BOGO types apart by state, spot loss leaders, and judge whether a price is a stock-up price based on 6–12 week cycles. | 05 | A03 Couponing & Savings Strategist, A04 Grocery Retail & Weekly Ad Analyst, A05 Family Meal Planning Expert, A11 Data Scientist, A18 Deal Curation Operations Manager (5) |
| S04 | **Final-price & cost-per-serving math** | Work out sale price − store coupon − manufacturer coupon − cashback, then per-unit and per-serving cost. | 04, 07, 12 | A03 Couponing & Savings Strategist, A06 Budget Recipe Developer, A11 Data Scientist, A12 Backend / API Engineer, A15 QA & Test Engineer, A21 Financial Analyst (6) |
| S05 | **Cashback & digital coupon app knowledge** | Know how Ibotta, Fetch, Checkout 51 and store apps work, which still operate, and how they stack. | 04 | A03 Couponing & Savings Strategist, A19 Content Editor & UX Writer, A20 Customer Support & Community Manager, A22 Partnerships & Affiliate Manager (4) |
| S06 | **Budget recipe development** | Write and test cheap, quick, kid-friendly recipes with accurate ingredients, times, formats and cost estimates. | 08, 09 | A05 Family Meal Planning Expert, A06 Budget Recipe Developer, A07 Family Nutrition & Food Safety Expert, A26 SEO & Content Marketing Specialist (4) |
| S07 | **Deal-to-meal planning** | Build weekly plans from sale items using theme nights, cook-once-eat-twice, shared ingredients and picky-eater tips. | 08, 09, 12 | A02 Product Manager, A05 Family Meal Planning Expert, A06 Budget Recipe Developer, A11 Data Scientist (4) |
| S08 | **Nutrition, allergens & food safety** | Check balance, allergen accuracy, safe cooking temperatures and slow cooker/freezer safety. | 09, 11 | A05 Family Meal Planning Expert, A06 Budget Recipe Developer, A07 Family Nutrition & Food Safety Expert, A15 QA & Test Engineer, A23 Legal Counsel (5) |
| S09 | **Food budget benchmarks & price data** | Use USDA food plans, BLS average prices and CPI to set cost targets and judge 'regular' prices. | 06, 07 | A05 Family Meal Planning Expert, A07 Family Nutrition & Food Safety Expert, A11 Data Scientist, A21 Financial Analyst (4) |
| S10 | **SNAP, WIC & food assistance knowledge** | Understand SNAP/EBT online shopping, WIC-approved foods and programs like Double Up Food Bucks. | 07 | A07 Family Nutrition & Food Safety Expert, A08 Busy-Parent User Researcher, A20 Customer Support & Community Manager, A24 Privacy & Compliance Officer (4) |
| S11 | **Busy-parent user research** | Plan and run interviews, surveys and usability tests with busy parents, and turn findings into needs. | 01, 13 | A02 Product Manager, A08 Busy-Parent User Researcher, A14 UX / UI Designer, A25 Growth Marketing Manager (4) |

### Product & strategy skills

| ID | Skill | What it covers | Docs | Used by |
|---|---|---|---|---|
| S12 | **Product strategy & MVP prioritization** | Pick the smallest feature set that proves value, set success metrics and order the roadmap. | 01, 13 | A01 Engagement Lead, A02 Product Manager, A09 Solution Architect, A21 Financial Analyst (4) |
| S13 | **Competitive analysis** | Compare coupon blogs, meal-plan apps and store apps, and find gaps and positioning. | 10 | A01 Engagement Lead, A02 Product Manager, A03 Couponing & Savings Strategist, A21 Financial Analyst, A25 Growth Marketing Manager (5) |
| S14 | **Source verification & research** | Separate official from secondary sources, record 'last checked' dates and flag conflicting claims. | README, sources | A01 Engagement Lead, A03 Couponing & Savings Strategist, A04 Grocery Retail & Weekly Ad Analyst, A07 Family Nutrition & Food Safety Expert, A18 Deal Curation Operations Manager, A23 Legal Counsel (6) |
| S15 | **Team coordination & synthesis** | Brief experts, combine their advice, settle conflicts and write clear recommendations. | README, 12 | A01 Engagement Lead, A02 Product Manager, A09 Solution Architect (3) |

### Technical skills

| ID | Skill | What it covers | Docs | Used by |
|---|---|---|---|---|
| S16 | **Grocery data sources & APIs** | Use the Kroger Developer API, BLS API, store sites, recipe APIs (Spoonacular, Edamam) and data vendors, within their limits. | 06 | A09 Solution Architect, A10 Data Engineer, A12 Backend / API Engineer, A22 Partnerships & Affiliate Manager, A23 Legal Counsel (5) |
| S17 | **Data modeling & pipelines** | Design and run schemas and pipelines for Store, Deal, Coupon, Rebate, Policy, Recipe and FamilyProfile data. | 03, 12 | A09 Solution Architect, A10 Data Engineer, A11 Data Scientist, A12 Backend / API Engineer, A18 Deal Curation Operations Manager (5) |
| S18 | **Scoring & optimization algorithms** | Build deal scores, price-history percentiles and the meal-plan selection logic. | 05, 12 | A05 Family Meal Planning Expert, A11 Data Scientist, A12 Backend / API Engineer (3) |
| S19 | **Product analytics & metrics** | Track weekly active users, savings per user, cost per serving and 'kids liked it' ratings. | 01 | A02 Product Manager, A11 Data Scientist, A21 Financial Analyst, A25 Growth Marketing Manager (4) |
| S20 | **Backend & API development** | Build services, database and integrations (including shopper-authorized cart push). | 06, 12 | A09 Solution Architect, A10 Data Engineer, A12 Backend / API Engineer, A16 DevOps & Cloud Engineer (4) |
| S21 | **Mobile-first web development** | Build fast, accessible, phone-first pages for deals, plans and shopping lists. | 01 | A13 Frontend / Mobile Web Engineer, A14 UX / UI Designer, A15 QA & Test Engineer (3) |
| S22 | **UX/UI design & accessibility** | Design simple flows, readable deal cards and accessible screens (WCAG AA). | 01 | A13 Frontend / Mobile Web Engineer, A14 UX / UI Designer, A15 QA & Test Engineer, A19 Content Editor & UX Writer (4) |
| S23 | **Testing & data-accuracy QA** | Test features and check prices, dates, stacking results and allergen filters against the sources. | 03, 12 | A10 Data Engineer, A12 Backend / API Engineer, A13 Frontend / Mobile Web Engineer, A15 QA & Test Engineer, A18 Deal Curation Operations Manager (5) |
| S24 | **Cloud infrastructure & scheduled jobs** | Host, deploy, monitor and schedule per-store refreshes on each ad day. | 02, 06 | A09 Solution Architect, A10 Data Engineer, A16 DevOps & Cloud Engineer (3) |
| S25 | **Security engineering** | Secure accounts, OAuth links to store loyalty accounts and sensitive data. | 11 | A12 Backend / API Engineer, A16 DevOps & Cloud Engineer, A17 Security Engineer, A24 Privacy & Compliance Officer (4) |

### Operations skills

| ID | Skill | What it covers | Docs | Used by |
|---|---|---|---|---|
| S26 | **Weekly deal curation workflow** | Run the agent-assisted entry, human check and publish cycle for each store's ad on time. | 06, 12 | A01 Engagement Lead, A04 Grocery Retail & Weekly Ad Analyst, A18 Deal Curation Operations Manager, A20 Customer Support & Community Manager (4) |
| S27 | **Plain-language writing** | Explain deals, coupon stacks and plans in short, clear, friendly words ('Buy 2 to save'). | 01, 05, 12 | A03 Couponing & Savings Strategist, A14 UX / UI Designer, A19 Content Editor & UX Writer, A20 Customer Support & Community Manager, A25 Growth Marketing Manager, A26 SEO & Content Marketing Specialist (6) |
| S28 | **Customer support & community moderation** | Answer users, handle price disputes and moderate user-reported deals. | 06, 11 | A18 Deal Curation Operations Manager, A20 Customer Support & Community Manager, A24 Privacy & Compliance Officer, A27 Social Media & Community Marketer (4) |

### Finance skills

| ID | Skill | What it covers | Docs | Used by |
|---|---|---|---|---|
| S29 | **Financial modeling & pricing** | Build budgets, revenue models, unit economics and subscription price tests. | 10 | A01 Engagement Lead, A02 Product Manager, A21 Financial Analyst, A22 Partnerships & Affiliate Manager (4) |
| S30 | **Partnership & affiliate deal-making** | Find, pitch and negotiate data and affiliate partnerships, and judge their terms. | 06, 10 | A21 Financial Analyst, A22 Partnerships & Affiliate Manager, A23 Legal Counsel, A25 Growth Marketing Manager (4) |

### Legal & compliance skills

| ID | Skill | What it covers | Docs | Used by |
|---|---|---|---|---|
| S31 | **Consumer protection & advertising law** | Apply FTC rules on affiliate disclosure, sponsored content and savings claims. | 11 | A19 Content Editor & UX Writer, A22 Partnerships & Affiliate Manager, A23 Legal Counsel, A25 Growth Marketing Manager, A26 SEO & Content Marketing Specialist, A27 Social Media & Community Marketer (6) |
| S32 | **Coupon fraud prevention** | Follow CIC rules: no copying, hosting, selling or misusing coupons; respond to counterfeit alerts. | 11 | A03 Couponing & Savings Strategist, A18 Deal Curation Operations Manager, A20 Customer Support & Community Manager, A23 Legal Counsel, A24 Privacy & Compliance Officer (5) |
| S33 | **Data licensing, terms of service & IP** | Judge scraping risk, data licenses and copyright for ads and recipes. | 06, 11 | A09 Solution Architect, A10 Data Engineer, A22 Partnerships & Affiliate Manager, A23 Legal Counsel (4) |
| S34 | **Privacy law & data protection** | Apply COPPA, CCPA and data-minimization rules, especially for allergy and family data. | 11 | A02 Product Manager, A17 Security Engineer, A23 Legal Counsel, A24 Privacy & Compliance Officer (4) |

### Marketing skills

| ID | Skill | What it covers | Docs | Used by |
|---|---|---|---|---|
| S35 | **Growth & lifecycle marketing** | Plan launch, referrals, conversion and the weekly deals email. | 10, 13 | A02 Product Manager, A19 Content Editor & UX Writer, A25 Growth Marketing Manager, A27 Social Media & Community Marketer (4) |
| S36 | **SEO & recipe content marketing** | Grow search and Pinterest traffic with recipe, meal-plan and store-deal pages. | 08, 09 | A06 Budget Recipe Developer, A19 Content Editor & UX Writer, A25 Growth Marketing Manager, A26 SEO & Content Marketing Specialist (4) |
| S37 | **Social media & mom-community marketing** | Grow an audience in parent communities and with local influencers. | 10 | A20 Customer Support & Community Manager, A25 Growth Marketing Manager, A26 SEO & Content Marketing Specialist, A27 Social Media & Community Marketer (4) |

### Most-shared skills

These are worth building once, carefully, as shared skills:

- **S01 Coupon policy & stacking rules** — 7 agents
- **S04 Final-price & cost-per-serving math** — 6 agents
- **S14 Source verification & research** — 6 agents
- **S27 Plain-language writing** — 6 agents
- **S31 Consumer protection & advertising law** — 6 agents
- **S02 Weekly ad cycles & regional chain knowledge** — 5 agents

## Part 3 — Skills by agent

| ID | Expert | Skills |
|---|---|---|
| A01 | Engagement Lead | S12 Product strategy & MVP prioritization, S13 Competitive analysis, S14 Source verification & research, S15 Team coordination & synthesis, S26 Weekly deal curation workflow, S29 Financial modeling & pricing |
| A02 | Product Manager | S07 Deal-to-meal planning, S11 Busy-parent user research, S12 Product strategy & MVP prioritization, S13 Competitive analysis, S15 Team coordination & synthesis, S19 Product analytics & metrics, S29 Financial modeling & pricing, S34 Privacy law & data protection, S35 Growth & lifecycle marketing |
| A03 | Couponing & Savings Strategist | S01 Coupon policy & stacking rules, S02 Weekly ad cycles & regional chain knowledge, S03 BOGO, sales-cycle & stock-up pricing, S04 Final-price & cost-per-serving math, S05 Cashback & digital coupon app knowledge, S13 Competitive analysis, S14 Source verification & research, S27 Plain-language writing, S32 Coupon fraud prevention |
| A04 | Grocery Retail & Weekly Ad Analyst | S01 Coupon policy & stacking rules, S02 Weekly ad cycles & regional chain knowledge, S03 BOGO, sales-cycle & stock-up pricing, S14 Source verification & research, S26 Weekly deal curation workflow |
| A05 | Family Meal Planning Expert | S03 BOGO, sales-cycle & stock-up pricing, S06 Budget recipe development, S07 Deal-to-meal planning, S08 Nutrition, allergens & food safety, S09 Food budget benchmarks & price data, S18 Scoring & optimization algorithms |
| A06 | Budget Recipe Developer | S04 Final-price & cost-per-serving math, S06 Budget recipe development, S07 Deal-to-meal planning, S08 Nutrition, allergens & food safety, S36 SEO & recipe content marketing |
| A07 | Family Nutrition & Food Safety Expert | S06 Budget recipe development, S08 Nutrition, allergens & food safety, S09 Food budget benchmarks & price data, S10 SNAP, WIC & food assistance knowledge, S14 Source verification & research |
| A08 | Busy-Parent User Researcher | S10 SNAP, WIC & food assistance knowledge, S11 Busy-parent user research |
| A09 | Solution Architect | S12 Product strategy & MVP prioritization, S15 Team coordination & synthesis, S16 Grocery data sources & APIs, S17 Data modeling & pipelines, S20 Backend & API development, S24 Cloud infrastructure & scheduled jobs, S33 Data licensing, terms of service & IP |
| A10 | Data Engineer | S02 Weekly ad cycles & regional chain knowledge, S16 Grocery data sources & APIs, S17 Data modeling & pipelines, S20 Backend & API development, S23 Testing & data-accuracy QA, S24 Cloud infrastructure & scheduled jobs, S33 Data licensing, terms of service & IP |
| A11 | Data Scientist | S01 Coupon policy & stacking rules, S03 BOGO, sales-cycle & stock-up pricing, S04 Final-price & cost-per-serving math, S07 Deal-to-meal planning, S09 Food budget benchmarks & price data, S17 Data modeling & pipelines, S18 Scoring & optimization algorithms, S19 Product analytics & metrics |
| A12 | Backend / API Engineer | S01 Coupon policy & stacking rules, S04 Final-price & cost-per-serving math, S16 Grocery data sources & APIs, S17 Data modeling & pipelines, S18 Scoring & optimization algorithms, S20 Backend & API development, S23 Testing & data-accuracy QA, S25 Security engineering |
| A13 | Frontend / Mobile Web Engineer | S21 Mobile-first web development, S22 UX/UI design & accessibility, S23 Testing & data-accuracy QA |
| A14 | UX / UI Designer | S11 Busy-parent user research, S21 Mobile-first web development, S22 UX/UI design & accessibility, S27 Plain-language writing |
| A15 | QA & Test Engineer | S01 Coupon policy & stacking rules, S04 Final-price & cost-per-serving math, S08 Nutrition, allergens & food safety, S21 Mobile-first web development, S22 UX/UI design & accessibility, S23 Testing & data-accuracy QA |
| A16 | DevOps & Cloud Engineer | S20 Backend & API development, S24 Cloud infrastructure & scheduled jobs, S25 Security engineering |
| A17 | Security Engineer | S25 Security engineering, S34 Privacy law & data protection |
| A18 | Deal Curation Operations Manager | S02 Weekly ad cycles & regional chain knowledge, S03 BOGO, sales-cycle & stock-up pricing, S14 Source verification & research, S17 Data modeling & pipelines, S23 Testing & data-accuracy QA, S26 Weekly deal curation workflow, S28 Customer support & community moderation, S32 Coupon fraud prevention |
| A19 | Content Editor & UX Writer | S01 Coupon policy & stacking rules, S05 Cashback & digital coupon app knowledge, S22 UX/UI design & accessibility, S27 Plain-language writing, S31 Consumer protection & advertising law, S35 Growth & lifecycle marketing, S36 SEO & recipe content marketing |
| A20 | Customer Support & Community Manager | S05 Cashback & digital coupon app knowledge, S10 SNAP, WIC & food assistance knowledge, S26 Weekly deal curation workflow, S27 Plain-language writing, S28 Customer support & community moderation, S32 Coupon fraud prevention, S37 Social media & mom-community marketing |
| A21 | Financial Analyst | S04 Final-price & cost-per-serving math, S09 Food budget benchmarks & price data, S12 Product strategy & MVP prioritization, S13 Competitive analysis, S19 Product analytics & metrics, S29 Financial modeling & pricing, S30 Partnership & affiliate deal-making |
| A22 | Partnerships & Affiliate Manager | S02 Weekly ad cycles & regional chain knowledge, S05 Cashback & digital coupon app knowledge, S16 Grocery data sources & APIs, S29 Financial modeling & pricing, S30 Partnership & affiliate deal-making, S31 Consumer protection & advertising law, S33 Data licensing, terms of service & IP |
| A23 | Legal Counsel | S01 Coupon policy & stacking rules, S08 Nutrition, allergens & food safety, S14 Source verification & research, S16 Grocery data sources & APIs, S30 Partnership & affiliate deal-making, S31 Consumer protection & advertising law, S32 Coupon fraud prevention, S33 Data licensing, terms of service & IP, S34 Privacy law & data protection |
| A24 | Privacy & Compliance Officer | S10 SNAP, WIC & food assistance knowledge, S25 Security engineering, S28 Customer support & community moderation, S32 Coupon fraud prevention, S34 Privacy law & data protection |
| A25 | Growth Marketing Manager | S11 Busy-parent user research, S13 Competitive analysis, S19 Product analytics & metrics, S27 Plain-language writing, S30 Partnership & affiliate deal-making, S31 Consumer protection & advertising law, S35 Growth & lifecycle marketing, S36 SEO & recipe content marketing, S37 Social media & mom-community marketing |
| A26 | SEO & Content Marketing Specialist | S06 Budget recipe development, S27 Plain-language writing, S31 Consumer protection & advertising law, S36 SEO & recipe content marketing, S37 Social media & mom-community marketing |
| A27 | Social Media & Community Marketer | S28 Customer support & community moderation, S31 Consumer protection & advertising law, S35 Growth & lifecycle marketing, S37 Social media & mom-community marketing |

## Part 4 — Advisors vs. the product's runtime agents

[12-deal-scoring-meal-plan-logic.md](12-deal-scoring-meal-plan-logic.md) lists agents that would *run inside the product* every week. The advisors in this roster are different: they advise on designing, building, launching and running the business. Each runtime agent has advisors who own its design:

| Runtime agent (doc 12) | Advising experts |
|---|---|
| Weekly Ad Agent | A04 Grocery Retail & Weekly Ad Analyst, A10 Data Engineer, A18 Deal Curation Operations Manager |
| Coupon Agent | A03 Couponing & Savings Strategist, A10 Data Engineer |
| Policy Agent | A03 Couponing & Savings Strategist, A23 Legal Counsel |
| Deal Scoring Agent | A11 Data Scientist, A03 Couponing & Savings Strategist |
| Recipe Agent | A06 Budget Recipe Developer, A07 Family Nutrition & Food Safety Expert |
| Meal Plan Agent | A05 Family Meal Planning Expert, A11 Data Scientist |
| Budget/Nutrition Agent | A07 Family Nutrition & Food Safety Expert, A21 Financial Analyst |
| Content/UX Agent | A19 Content Editor & UX Writer, A14 UX / UI Designer |
| Compliance Agent | A23 Legal Counsel, A24 Privacy & Compliance Officer |

## Notes

- **Start small if needed.** For an early advisory phase, the core is A01, A02, A03, A04, A05, A06, A09, A11, A21 and A23. Add the rest as the build and launch get closer.
- **Launch area changes the experts' knowledge, not the roster.** Once the launch metro is chosen ([13](13-open-questions-next-steps.md)), give A03, A04 and A18 that area's store policies and ad days.
- **Facts change.** Agents using S01, S03, S05 and S16 must check official sources and record 'last checked' dates (S14), because store policies, apps and API terms change often.
