// POST /api/recipes: turn the sale items the user picked into recipe ideas, streamed one recipe at a time.
import { handleClaude } from "../../server/http.mjs";
import { buildRecipes, normalizeRecipeLine } from "../../server/claude.mjs";

export default async (req) =>
  handleClaude(req, (body) => {
    const { request, saleIds } = buildRecipes(body);
    return { request, normalize: (o) => normalizeRecipeLine(o, saleIds) };
  });

export const config = { path: "/api/recipes", method: ["POST"] };
