// Shared helpers for the Netlify Functions.
import Anthropic from "@anthropic-ai/sdk";
import { timingSafeEqual } from "node:crypto";
import { RequestError, streamLines } from "./claude.mjs";

export const json = (status, data) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

/** Optional APP_ACCESS_CODE: when set, every Claude call needs the same code in the x-access-code header. */
export function accessAllowed(req) {
  const code = process.env.APP_ACCESS_CODE;
  if (!code) return true;
  const given = Buffer.from(req.headers.get("x-access-code") ?? "");
  const expected = Buffer.from(code);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Common wrapper: method, access code, API key and JSON body checks, then stream the answer. */
export async function handleClaude(req, build) {
  if (req.method !== "POST") return json(405, { error: "Use POST." });
  if (!accessAllowed(req)) return json(401, { error: "Access code required.", code: "access_code" });
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return json(500, { error: "ANTHROPIC_API_KEY isn't set. Add it in Netlify (Site configuration → Environment variables), then redeploy.", code: "no_api_key" });
  }
  let body;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "Request body must be JSON." });
  }
  let plan;
  try {
    plan = build(body);
  } catch (err) {
    if (err instanceof RequestError) return json(err.status, { error: err.message });
    throw err;
  }
  const client = new Anthropic({ apiKey, maxRetries: 1 });
  return new Response(streamLines(client, plan.request, plan.normalize), {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" },
  });
}
