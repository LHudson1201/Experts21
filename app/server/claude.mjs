// Server-only Claude API logic for Deal to Dinner. Runs inside Netlify Functions, never in the browser.
//
// Two jobs:
//   scan    - read one weekly-ad screenshot/photo (or pasted ad text) and list the deals printed on it
//   recipes - turn the sale items the user picked into family recipe ideas
//
// Both ask Claude for JSON Lines (one JSON object per line) and stream each finished line to the
// phone as it arrives, so results show up one by one and anything already found survives if the
// call hits Netlify's 60-second limit.

import Anthropic from "@anthropic-ai/sdk";
import promptData from "./generated/prompts.json";

export const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";
const TIME_LIMIT_MS = 52_000; // streaming functions stop at 60 s; finish cleanly before that
const MAX_IMAGE_B64 = 5_500_000; // ~4 MB image; the phone resizes to well under this
const MAX_AD_TEXT = 30_000;
const MAX_ITEMS = 40;

export const DEAL_TYPES = ["sale", "bogo", "multi_buy", "percent_off", "coupon", "other"];
export const CATEGORIES = ["produce", "meat_seafood", "dairy_eggs", "bakery", "pantry", "frozen", "snacks_drinks", "deli", "household", "other"];
const MEALS = ["any", "breakfast", "lunch", "dinner"];
const ALLERGENS = ["milk", "egg", "peanut", "tree nut", "soy", "wheat", "fish", "shellfish", "sesame"];

export class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const str = (v, max) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const num = (v, min, max, dflt) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : dflt;
};

function baseRequest(system, content, maxTokens, effort) {
  const request = {
    model: MODEL,
    max_tokens: maxTokens,
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content }],
  };
  if (!MODEL.startsWith("claude-haiku")) {
    request.output_config = { effort };
    // If a safety classifier declines, the API retries on a fallback model inside the same call.
    request.betas = ["server-side-fallback-2026-07-01"];
    request.fallbacks = "default";
  }
  return request;
}

// ---------------------------------------------------------------- scan

const SCAN_SYSTEM = `You read photos, screenshots and copied text of grocery store weekly ads and list the deals exactly as printed, for a busy parent's personal shopping app.

Output JSON Lines: one JSON object per line, nothing else (no prose, no code fences).

If the ad's valid dates are printed, the first line is {"adDates": "<dates as printed>"}.
Then one line per deal:
{"name": "<product as printed, short; include brand if shown>", "size": "<size/weight/count as printed, or \\"\\">", "priceText": "<the deal exactly as printed, e.g. \\"$2.99 lb\\", \\"Buy 1 Get 1 Free\\", \\"2/$5\\", \\"Save $1.00\\">", "price": <number: the price of ONE item or ONE unit only when printed unambiguously, else null>, "unit": "<lb|oz|each|pkg|... or \\"\\">", "dealType": "<${DEAL_TYPES.join("|")}>", "regularPriceText": "<regular price if printed, else \\"\\">", "category": "<${CATEGORIES.join("|")}>", "notes": "<printed conditions: limit, with card, digital coupon, must buy 2, select varieties, or \\"\\">"}

Rules:
- Only list what is visibly printed. Never guess, estimate or fill in a price. If a product's price or name can't be read clearly, skip that product.
- For BOGO, keep priceText as printed and set price to null unless a per-item price is printed.
- One line per product offer. Group lines like "select varieties" stay one line.
- Skip things that are not product offers: banners, recipes, store hours, app promotions.
- Include non-food items (category "household") only if they are printed as deals.
- If the image is not a grocery ad or has no readable deals, output exactly one line: {"none": "<short reason>"}.`;

export function buildScan(body) {
  const store = str(body?.store, 60) || "the store";
  const content = [];
  if (typeof body?.image === "string" && body.image) {
    const mediaType = ["image/jpeg", "image/png", "image/webp"].includes(body.mediaType) ? body.mediaType : null;
    if (!mediaType) throw new RequestError(400, "mediaType must be image/jpeg, image/png or image/webp");
    if (body.image.length > MAX_IMAGE_B64) throw new RequestError(413, "That image is too large. Try a smaller screenshot.");
    if (!/^[A-Za-z0-9+/=]+$/.test(body.image.slice(0, 200))) throw new RequestError(400, "image must be base64 data");
    content.push({ type: "image", source: { type: "base64", media_type: mediaType, data: body.image } });
  } else if (typeof body?.text === "string" && body.text.trim()) {
    content.push({ type: "text", text: `<ad_text>\n${body.text.trim().slice(0, MAX_AD_TEXT)}\n</ad_text>` });
  } else {
    throw new RequestError(400, "Send an image or text.");
  }
  const part =
    body.part && body.parts > 1
      ? ` This image is part ${num(body.part, 1, 20, 1)} of ${num(body.parts, 1, 20, 1)} of one long page, cut into strips. Skip any product whose name or price is cut off at the top or bottom edge; the neighbouring strip overlaps and will include it.`
      : "";
  content.push({ type: "text", text: `This is from the ${store} weekly ad.${part} List every deal you can read.` });
  return baseRequest(SCAN_SYSTEM, content, 8000, "low");
}

export function normalizeScanLine(o) {
  if (!o || typeof o !== "object") return null;
  if (typeof o.adDates === "string") return { kind: "meta", adDates: str(o.adDates, 80) };
  if (typeof o.none === "string") return { kind: "meta", none: str(o.none, 200) };
  const name = str(o.name, 120);
  const priceText = str(o.priceText, 60);
  if (!name || !priceText) return null;
  const price = typeof o.price === "number" && Number.isFinite(o.price) && o.price >= 0 && o.price < 1000 ? Math.round(o.price * 100) / 100 : null;
  return {
    kind: "item",
    item: {
      name,
      size: str(o.size, 60),
      priceText,
      price,
      unit: str(o.unit, 20),
      dealType: DEAL_TYPES.includes(o.dealType) ? o.dealType : "other",
      regularPriceText: str(o.regularPriceText, 40),
      category: CATEGORIES.includes(o.category) ? o.category : "other",
      notes: str(o.notes, 160),
    },
  };
}

// ---------------------------------------------------------------- recipes

const SK = promptData.skills;
const RECIPE_SYSTEM = `You are the recipe helper inside "Deal to Dinner", a phone app for busy parents. The parent picked items that are on sale this week at their grocery stores. You suggest cheap, quick, kid-friendly recipes built around those sale items.

Follow the team's guidance below.

<skill name="budget-recipe-development">
${SK["budget-recipe-development"]}
</skill>

<skill name="deal-to-meal-planning">
${SK["deal-to-meal-planning"]}
</skill>

<skill name="nutrition-allergens-food-safety">
${SK["nutrition-allergens-food-safety"]}
</skill>

<skill name="plain-language-writing">
${SK["plain-language-writing"]}
</skill>

## Output for the app
Output JSON Lines: one recipe per line as a single JSON object, nothing else (no prose, no code fences, no numbering).
Each line:
{"title": "<short, appealing>", "meal": "<breakfast|lunch|dinner|snack>", "minutes": <total minutes, number>, "servings": <number>, "why": "<one sentence, under 20 words: which sale items it uses and why it works for a busy family>", "ingredients": [{"item": "<ingredient>", "amount": "<amount for these servings>", "saleId": "<id from the sale list if this ingredient is that sale item, else \\"\\">"}], "steps": ["<short step>", ...], "kidTip": "<one tip for picky eaters or getting kids to help>", "safety": "<safe internal temperature or handling note for meat, poultry, seafood or eggs, else \\"\\">", "allergens": [<any of: ${ALLERGENS.map((a) => `"${a}"`).join(", ")}>], "leftovers": "<how to use or store leftovers, or \\"\\">"}

Rules:
- Build each recipe around 1-3 of the sale items. Across the recipes, reuse sale items where it makes sense so less goes to waste, and use as many different sale items as fit.
- Never include anything the parent says to avoid, including hidden sources (for example whey or butter for milk, many breads for egg or milk). List every major allergen the recipe contains.
- Assume a basic pantry: salt, pepper, cooking oil, flour, sugar, common dried spices, plus anything the parent lists. Other ingredients must be cheap and easy to find.
- Do not state prices, costs or savings. The app shows the ad prices next to sale ingredients, and you don't know other prices.
- Stay within the time limit. At most 8 short steps. Plain words a tired parent can follow.`;

export function buildRecipes(body) {
  if (!Array.isArray(body?.items) || body.items.length === 0) throw new RequestError(400, "Pick at least one sale item.");
  const items = body.items.slice(0, MAX_ITEMS).map((it, i) => ({
    id: str(it?.id, 20) || `s${i}`,
    name: str(it?.name, 120),
    size: str(it?.size, 60),
    deal: str(it?.priceText, 60),
    store: str(it?.store, 40),
  })).filter((it) => it.name);
  if (items.length === 0) throw new RequestError(400, "Pick at least one sale item.");
  const p = body.prefs ?? {};
  const people = num(p.people, 1, 12, 4);
  const minutes = num(p.minutes, 10, 120, 30);
  const meal = MEALS.includes(p.meal) ? p.meal : "any";
  const count = num(p.count, 1, 5, 3);
  const avoid = str(p.avoid, 300);
  const pantry = str(p.pantry, 300);
  const exclude = Array.isArray(body.exclude) ? body.exclude.map((t) => str(t, 80)).filter(Boolean).slice(0, 15) : [];

  const saleList = items.map((it) => `- id ${it.id}: ${it.name}${it.size ? ` (${it.size})` : ""} - ${it.deal}${it.store ? ` at ${it.store}` : ""}`).join("\n");
  const text =
    `<sale_items>\n${saleList}\n</sale_items>\n\n` +
    `Family: ${people} people. Time: ${minutes} minutes or less. Meal: ${meal === "any" ? "any meal (mix breakfast, lunch and dinner ideas)" : meal}.\n` +
    `Avoid: ${avoid || "nothing listed"}.\nPantry also has: ${pantry || "only the basics"}.\n` +
    (exclude.length ? `Don't repeat these recipes already shown: ${exclude.join("; ")}.\n` : "") +
    `\nSuggest ${count} recipe${count > 1 ? "s" : ""}, ${people} servings each.`;
  return { request: baseRequest(RECIPE_SYSTEM, [{ type: "text", text }], 10000, "medium"), saleIds: new Set(items.map((i) => i.id)) };
}

export function normalizeRecipeLine(o, saleIds) {
  if (!o || typeof o !== "object") return null;
  const title = str(o.title, 100);
  if (!title || !Array.isArray(o.ingredients) || !Array.isArray(o.steps)) return null;
  return {
    kind: "item",
    item: {
      title,
      meal: ["breakfast", "lunch", "dinner", "snack"].includes(o.meal) ? o.meal : "dinner",
      minutes: num(o.minutes, 1, 600, null),
      servings: num(o.servings, 1, 24, null),
      why: str(o.why, 240),
      ingredients: o.ingredients.slice(0, 25).map((g) => ({
        item: str(g?.item, 100),
        amount: str(g?.amount, 60),
        saleId: saleIds.has(g?.saleId) ? g.saleId : "",
      })).filter((g) => g.item),
      steps: o.steps.slice(0, 12).map((s) => str(s, 400)).filter(Boolean),
      kidTip: str(o.kidTip, 240),
      safety: str(o.safety, 240),
      allergens: Array.isArray(o.allergens) ? o.allergens.filter((a) => ALLERGENS.includes(a)) : [],
      leftovers: str(o.leftovers, 240),
    },
  };
}

// ---------------------------------------------------------------- streaming

/**
 * Run a request and stream NDJSON events to the phone:
 *   {type:"item", item}  {type:"meta", adDates?|none?}  {type:"done", stopReason, notice?}  {type:"error", message}
 */
export function streamLines(client, request, normalize) {
  const encoder = new TextEncoder();
  const abort = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    abort.abort();
  }, TIME_LIMIT_MS);

  return new ReadableStream({
    async start(controller) {
      const send = (e) => controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
      let buffer = "";
      let items = 0;
      const handleLine = (line) => {
        const t = line.trim();
        if (!t.startsWith("{")) return; // skips code fences or stray prose
        let parsed;
        try {
          parsed = JSON.parse(t);
        } catch {
          return;
        }
        const out = normalize(parsed);
        if (!out) return;
        if (out.kind === "item") {
          items++;
          send({ type: "item", item: out.item });
        } else {
          const { kind, ...meta } = out;
          send({ type: "meta", ...meta });
        }
      };

      send({ type: "start", model: request.model });
      try {
        const stream = client.beta.messages.stream(request, { signal: abort.signal });
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            buffer += event.delta.text;
            let nl;
            while ((nl = buffer.indexOf("\n")) >= 0) {
              handleLine(buffer.slice(0, nl));
              buffer = buffer.slice(nl + 1);
            }
          }
        }
        handleLine(buffer);
        const final = await stream.finalMessage();
        const done = { type: "done", stopReason: final.stop_reason, count: items };
        if (final.stop_reason === "refusal") done.notice = "Claude declined this one. Try a different image or wording.";
        if (final.stop_reason === "max_tokens") done.notice = "This hit its length limit, so some results may be missing.";
        send(done);
      } catch (err) {
        if (timedOut) {
          handleLine(buffer);
          send({ type: "done", stopReason: "time_limit", count: items, notice: "This took too long, so it stopped early. What was found is kept; try a smaller screenshot or fewer items." });
        } else {
          send({ type: "error", message: describeError(err) });
        }
      } finally {
        clearTimeout(timer);
        controller.close();
      }
    },
    cancel() {
      clearTimeout(timer);
      abort.abort();
    },
  });
}

export function describeError(err) {
  if (err instanceof Anthropic.AuthenticationError) return "The Anthropic API key was rejected. Check ANTHROPIC_API_KEY in Netlify and redeploy.";
  if (err instanceof Anthropic.PermissionDeniedError) return "This API key doesn't have access to that model.";
  if (err instanceof Anthropic.RateLimitError) return "Too many requests right now. Wait a minute and try again.";
  if (err instanceof Anthropic.BadRequestError) return `The Claude API rejected the request: ${err.message}`;
  if (err instanceof Anthropic.InternalServerError) return "The Claude API had a temporary problem. Try again shortly.";
  if (err instanceof Anthropic.APIError) return `Claude API error ${err.status ?? ""}: ${err.message}`.trim();
  if (err instanceof Anthropic.APIConnectionError) return "Couldn't reach the Claude API. Check your connection and try again.";
  return `Unexpected error: ${err?.message ?? err}`;
}
