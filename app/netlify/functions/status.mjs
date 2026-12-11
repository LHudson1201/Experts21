// GET /api/status: tells the app whether it's set up. Never returns secret values.
import { json } from "../../server/http.mjs";
import { MODEL } from "../../server/claude.mjs";

export default async () =>
  json(200, { ai: Boolean(process.env.ANTHROPIC_API_KEY), accessCode: Boolean(process.env.APP_ACCESS_CODE), model: MODEL });

export const config = { path: "/api/status", method: ["GET"] };
