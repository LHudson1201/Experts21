# Deal to Dinner

A simple phone app for busy parents:

1. Take screenshots of your stores' weekly ads (Publix, ALDI and Winn-Dixie are set up already).
2. The app reads the sale items from the pictures.
3. Search the deals and pick what you'd like to cook with.
4. Get kid-friendly recipe ideas built around those sale items.
5. Add the ingredients to a shopping list grouped by store.

It works on **Android and iPhone** as an installable web app (a "PWA"). You open the link once and add it to your home screen. From then on it opens full screen with its own icon, like any other app. One Netlify site serves both phone types, and there are no app stores to go through.

## How it gets the deals (and why this way)

Publix, ALDI and Winn-Dixie don't offer a public API for their weekly ads. Copying ("scraping") their websites can break their terms of use (see `docs/06` and `docs/11`). So the app never fetches store websites. Instead, it works like this:

- **Open ad ↗** opens the store's own official weekly ad page, where you choose your store location.
- You take screenshots, or photos of the paper ad, and tap **Add pictures**. Long scrolling screenshots are fine: the phone cuts them into overlapping strips so small print stays readable.
- Each picture is sent to Claude through a Netlify Function. Claude lists only the deals printed on it and never guesses a price.
- You can also **paste ad text** (for example from the store's email) or **type a deal** yourself.

The ad links live in `src/stores.js` and were checked on 2026-12-11. In the app you can add or remove stores under ⚙︎ Settings.

> Reading your own ad screenshots for your own family's shopping is personal use. If this becomes a public product that shows store deals to other people, check that with the legal expert first (`@agent-legal-counsel`, `data-licensing-tos-ip` skill).

## Deploy on Netlify (about 10 minutes)

This repo already has one Netlify site, the experts web app in `web/`, which uses the root `netlify.toml`. Deal to Dinner is a **second site** from the same repo.

1. Get a Claude API key at <https://console.anthropic.com> → API keys. Add a few dollars of credit and a monthly spend limit under Billing.
2. In Netlify, go to **Add new project → Import an existing project → GitHub**, then pick this repository.
3. On the build settings screen, set **Base directory** to `app`. Leave everything else as it is. Netlify then reads `app/netlify.toml`, which sets the build command `npm run build`, the publish folder `dist` and the functions folder `netlify/functions`.
4. Under **Environment variables** (or later in **Site configuration → Environment variables**), add:

   | Name | Value | Required |
   |---|---|---|
   | `ANTHROPIC_API_KEY` | your key | Yes |
   | `APP_ACCESS_CODE` | any code you choose, e.g. a short passphrase | Recommended. Anyone with the link could otherwise use your API credit. The app asks for the code once per phone. |
   | `CLAUDE_MODEL` | e.g. `claude-sonnet-5-5` | No. Default is `claude-opus-5-5`; a faster, cheaper model is fine for reading ads. |

   Mark the key as a secret. It is only read inside the Netlify Functions and is never sent to the phone.
5. Click **Deploy**. When it finishes, open the site link. If the key is missing, a yellow banner says so.
6. Optional: under **Domain management**, rename the site, e.g. `our-deal-to-dinner.netlify.app`.

Every push to `main` redeploys both sites. To rebuild only when `app/` changes, add an [ignore command](https://docs.netlify.com/build/configure-builds/ignore-builds/) later.

## Put it on your phone

**iPhone or iPad (Safari):** open the site link → tap **Share** (the square with the arrow) → **Add to Home Screen** → **Add**. The app also shows this tip until you tap "Got it".

**Android (Chrome):** open the site link → tap **Install app** at the top of the app, or Chrome's menu ⋮ → **Install app** / **Add to Home screen**.

Your deals, recipes and list are stored on that phone only. They aren't synced between phones, so to send the list to someone, use **Share list**.

## Using it each week

1. Tap **Start a new week**, at the bottom of Deals or in ⚙︎ Settings. This clears last week's deals and ideas but keeps your list and saved recipes.
2. For each store: **Open ad ↗**, take screenshots, return to the app, then **Add pictures**.
3. Tap the items you want, then tap **Get recipes with N items →**. Set the number of people, the time, the meal and anything to avoid (allergies). Tap **More ideas** for extra recipes, and ♡ to save a favourite.
4. On a recipe, tap **Add ingredients to my list**. Sale items go under their store with the ad price.

## What it costs to run

You pay Anthropic per use. Netlify's free plan is usually enough for one family's use; check Netlify's current plan limits.

- Each ad picture (or strip of a long screenshot) is one Claude call.
- Each "Get recipe ideas" is one call.

A typical week is roughly 10–20 calls. Exact cost depends on the model and the image sizes, so check usage in the Anthropic Console after your first week. Setting `CLAUDE_MODEL=claude-sonnet-5-5` lowers the cost.

## Limits

- **The AI can misread an ad**, so check prices at the store. The app shows prices exactly as printed and never calculates savings or final prices.
- BOGO rules differ by store and state: at some stores you must buy two, at others one item rings up at half price. Ask Rosa (`@agent-couponing-strategist`) when it matters.
- Recipe ideas are AI-written. Check allergen labels, and cook meat and eggs to the safe temperature shown.
- Each call must finish within Netlify's 60-second limit. If a huge picture times out, the deals already found are kept and the app says so; crop the picture and try again.
- Push notifications, accounts and sync between phones aren't built yet.
- Real App Store / Google Play apps would need a wrapper such as Capacitor plus developer accounts. That's a later option; the PWA needs neither.

## How it's built

```
app/
├── netlify.toml               # build + headers for this site (base directory: app)
├── index.html                 # PWA tags (manifest, iPhone home-screen icon)
├── public/
│   ├── manifest.webmanifest   # app name, icons, colours
│   ├── sw.js                  # service worker: opens offline; never caches /api
│   └── icons/                 # drawn by scripts/make-icons.py
├── scripts/build-prompts.mjs  # copies 4 team skills from ../.claude/skills into the server prompt
├── server/
│   ├── claude.mjs             # prompts, input checks, JSON Lines streaming (server only)
│   └── http.mjs               # access code + API key checks
├── netlify/functions/
│   ├── scan.mjs               # POST /api/scan     – one ad picture or pasted text → deals
│   ├── recipes.mjs            # POST /api/recipes  – picked sale items → recipes
│   └── status.mjs             # GET  /api/status   – is the key set? (never returns secrets)
└── src/                       # React app: Deals, Recipes, List tabs
```

- The recipe prompt includes the team's `budget-recipe-development`, `deal-to-meal-planning`, `nutrition-allergens-food-safety` and `plain-language-writing` skills. Improving those skills improves the app on the next deploy.
- Claude answers in JSON Lines: one deal or recipe per line. The server checks each line and streams it to the phone as soon as it's ready, so results appear one at a time.
- Calls use prompt caching on the system prompt and the API's server-side fallback (`fallbacks: "default"`) on Opus and Sonnet models.

## Run it on your computer

```bash
cd app
npm install
```

```bash
npm install -g netlify-cli
```

```bash
ANTHROPIC_API_KEY=your-key netlify dev
```

`netlify dev` runs the page and the functions together. `npm run dev` alone shows the page but can't read ads, because the functions don't run.
