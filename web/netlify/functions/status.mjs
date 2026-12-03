// GET /api/status: tells the page whether the site is set up (without revealing any secret).

import { meta } from "../../server/claude.mjs";

export default async () =>
  new Response(
    JSON.stringify({
      apiKeyConfigured: Boolean(process.env.ANTHROPIC_API_KEY),
      accessCodeRequired: Boolean(process.env.EXPERTS_ACCESS_CODE),
      promptsBuiltAt: meta.generatedAt,
      commit: meta.commit,
      agents: meta.agents,
    }),
    { headers: { "content-type": "application/json", "cache-control": "no-store" } },
  );

export const config = { path: "/api/status", method: ["GET"] };
