// POST /api/chat: the only place the Claude API is called. Runs on Netlify, never in the browser.
// Reads ANTHROPIC_API_KEY (required) and EXPERTS_ACCESS_CODE (optional) from Netlify's environment.

import Anthropic from "@anthropic-ai/sdk";
import { timingSafeEqual } from "node:crypto";
import { buildRequest, streamAnswer, RequestError } from "../../server/claude.mjs";

const json = (status, data) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

export function accessAllowed(req) {
  const code = process.env.EXPERTS_ACCESS_CODE;
  if (!code) return true;
  const given = Buffer.from(req.headers.get("x-access-code") ?? "");
  const expected = Buffer.from(code);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export default async (req) => {
  if (req.method !== "POST") return json(405, { error: "Use POST." });
  if (!accessAllowed(req)) return json(401, { error: "Access code required.", code: "access_code" });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return json(500, {
      error: "ANTHROPIC_API_KEY isn't set. Add it in Netlify under Site configuration → Environment variables, then redeploy.",
      code: "no_api_key",
    });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "Request body must be JSON." });
  }

  let plan;
  try {
    plan = buildRequest(body);
  } catch (err) {
    if (err instanceof RequestError) return json(err.status, { error: err.message });
    throw err;
  }

  const client = new Anthropic({ apiKey, maxRetries: 1 });
  return new Response(streamAnswer(client, plan), {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
};

export const config = { path: "/api/chat", method: ["POST"] };
