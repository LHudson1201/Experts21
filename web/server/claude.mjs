// Server-only logic for the /api/chat Netlify Function.
// Builds Claude API requests for one agent, a team routing step, or a team synthesis step,
// and streams the result back as newline-delimited JSON events.
//
// Nothing in this folder is shipped to the browser. The API key is read from the
// ANTHROPIC_API_KEY environment variable at request time.

import Anthropic from "@anthropic-ai/sdk";
import promptData from "./generated/prompts.json";

const PROMPTS = promptData.agents;
const ORCHESTRATOR = "orchestrator";
const EXPERT_IDS = Object.keys(PROMPTS).filter((id) => id !== ORCHESTRATOR);

// Netlify streaming functions stop after 60 seconds. End the answer cleanly before that.
const TIME_LIMIT_MS = 54_000;
const MAX_MESSAGES = 24;
const MAX_MESSAGE_CHARS = 20_000;
const MAX_EXPERTS = 6;
const MAX_CONTINUATIONS = 3; // server-tool (web search) pause_turn continuations

// Per-mode settings. Effort and max_tokens are sized to finish inside the time limit.
const MODES = {
  chat: { effort: "medium", maxTokens: 8000 },
  expert: { effort: "low", maxTokens: 4000 }, // one expert answering inside a team question
  route: { effort: "low", maxTokens: 2000 },
  synthesize: { effort: "medium", maxTokens: 6000 },
};

export class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// ---------- request validation ----------

function cleanMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) throw new RequestError(400, "messages must be a non-empty array");
  const recent = messages.slice(-MAX_MESSAGES);
  while (recent.length && recent[0].role !== "user") recent.shift(); // history must start with a user turn
  const out = recent.map((m) => {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") {
      throw new RequestError(400, "each message needs role user|assistant and string content");
    }
    const content = m.content.trim().slice(0, MAX_MESSAGE_CHARS);
    return { role: m.role, content: content || "(empty)" };
  });
  if (out.length === 0 || out.at(-1).role !== "user") throw new RequestError(400, "the last message must be from the user");
  return out;
}

/** Earlier team questions and Grace's combined answers, as alternating user/assistant turns. */
function teamHistory(history) {
  if (!Array.isArray(history)) return [];
  return history.slice(-3).flatMap((h) => {
    if (typeof h?.question !== "string" || typeof h?.answer !== "string" || !h.answer.trim()) return [];
    return [
      { role: "user", content: h.question.trim().slice(0, MAX_MESSAGE_CHARS) },
      { role: "assistant", content: h.answer.trim().slice(0, MAX_MESSAGE_CHARS) },
    ];
  });
}

function text(value, name, max = MAX_MESSAGE_CHARS) {
  if (typeof value !== "string" || !value.trim()) throw new RequestError(400, `${name} is required`);
  return value.trim().slice(0, max);
}

// ---------- prompts ----------

function rosterText() {
  // Built from the generated prompts: first line of each agent's file is "You are **Name**, the **Role** ..."
  return EXPERT_IDS.map((id) => {
    const first = PROMPTS[id].system.split("\n")[0].replace(/\*\*/g, "");
    return `- \`${id}\`: ${first.slice(0, 220)}`;
  }).join("\n");
}

const ROUTE_NOTE = `## Web app team flow: step 1 of 3 (choose the experts)
In this web app you can't call the Agent tool. The app runs your plan for you:
1. Now: choose the experts and write each one a brief.
2. The app sends each expert your brief and the consultant's question, in parallel. They don't see this conversation, so put any context they need in the brief.
3. You then get every expert's answer and write the one combined answer.

Follow "How you work" steps 1-3: the fewest experts that cover the question (usually 2-5, at most ${MAX_EXPERTS}), legal-counsel or privacy-compliance-officer when data, scraping, coupons, claims or user data are involved, financial-analyst when money is affected, engagement-lead for broad strategy.
Each brief: what to answer, the context they need, what the others are covering, and a reminder to keep their answer under about 500 words in the standard format.
Reply with JSON only, matching the schema. "restated" is your one-line restatement of the question, including any assumption you made.

Experts you can choose (agent name: first line of their instructions):
${rosterText()}`;

const SYNTH_NOTE = `## Web app team flow: step 3 of 3 (combine)
The experts you chose have answered; their answers are in the consultant's message below. There is no review round in the web app. Where experts disagree, settle it yourself with your team-synthesis rules and say how.
Write the one combined answer in your answer shape (Bottom line, Recommendations, Why, Where the experts disagreed, Risks & open questions, Experts consulted). Start with "Grace, Orchestrator". Carry the experts' confidence labels through and don't add facts that none of them gave.`;

const ROUTE_SCHEMA = {
  type: "object",
  properties: {
    restated: { type: "string" },
    experts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string", enum: EXPERT_IDS },
          brief: { type: "string" },
        },
        required: ["id", "brief"],
        additionalProperties: false,
      },
    },
  },
  required: ["restated", "experts"],
  additionalProperties: false,
};

function webSearchTool(model) {
  // The dynamic-filtering web search tool needs Opus/Sonnet; Haiku uses the basic variant.
  const type = model.startsWith("claude-haiku") ? "web_search_20250305" : "web_search_20260209";
  return { type, name: "web_search", max_uses: 3 };
}

/** Build the Messages API request for one call. */
export function buildRequest(body) {
  const mode = body?.mode;
  if (!MODES[mode]) throw new RequestError(400, `mode must be one of: ${Object.keys(MODES).join(", ")}`);

  let agentId;
  let messages;
  const extraSystem = [];
  let outputFormat = null;

  if (mode === "chat" || mode === "expert") {
    agentId = body.agent;
    if (!PROMPTS[agentId]) throw new RequestError(400, `unknown agent "${agentId}"`);
    if (mode === "chat") {
      messages = cleanMessages(body.messages);
    } else {
      const question = text(body.question, "question");
      const brief = text(body.brief, "brief", 4000);
      messages = [
        {
          role: "user",
          content:
            `Grace (the orchestrator) brought you in on a team question. Answer only your part, in your normal answer format, in under about 500 words, so she can combine it with the other experts' answers.\n\n` +
            `<consultant_question>\n${question}\n</consultant_question>\n\n<brief_from_grace>\n${brief}\n</brief_from_grace>`,
        },
      ];
    }
  } else if (mode === "route") {
    agentId = ORCHESTRATOR;
    messages = [...teamHistory(body.history), { role: "user", content: text(body.question, "question") }];
    extraSystem.push(ROUTE_NOTE);
    outputFormat = { type: "json_schema", schema: ROUTE_SCHEMA };
  } else {
    agentId = ORCHESTRATOR;
    const question = text(body.question, "question");
    if (!Array.isArray(body.answers) || body.answers.length === 0) throw new RequestError(400, "answers are required");
    const answers = body.answers.slice(0, MAX_EXPERTS).map((a) => {
      if (!PROMPTS[a?.id]) throw new RequestError(400, `unknown agent "${a?.id}" in answers`);
      return `<expert_answer agent="${a.id}">\n${String(a.answer ?? "(no answer)").slice(0, MAX_MESSAGE_CHARS)}\n</expert_answer>`;
    });
    messages = [
      ...teamHistory(body.history),
      { role: "user", content: `<consultant_question>\n${question}\n</consultant_question>\n\n${answers.join("\n\n")}` },
    ];
    extraSystem.push(SYNTH_NOTE);
  }

  const settings = MODES[mode];
  const { model, system } = PROMPTS[agentId];
  const webSearch = Boolean(body.webSearch) && mode !== "route" && mode !== "synthesize";

  const request = {
    model,
    max_tokens: settings.maxTokens,
    // The agent's full prompt is identical on every call, so it is cached; per-step notes come after it.
    system: [
      { type: "text", text: system, cache_control: { type: "ephemeral" } },
      ...extraSystem.map((t) => ({ type: "text", text: t })),
    ],
    messages,
    output_config: { effort: settings.effort, ...(outputFormat ? { format: outputFormat } : {}) },
  };
  if (webSearch) request.tools = [webSearchTool(model)];

  // Server-side refusal fallback: if a safety classifier declines, the API re-runs the
  // request on a fallback model inside the same call. Not available for Haiku.
  if (!model.startsWith("claude-haiku")) {
    request.betas = ["server-side-fallback-2026-07-01"];
    request.fallbacks = "default";
  }

  return { agentId, mode, request };
}

// ---------- streaming ----------

/**
 * Run the request and return a ReadableStream of NDJSON events:
 *   {type:"start", agent, model}     {type:"status", text}     {type:"text", text}
 *   {type:"done", stopReason, model, usage, truncated?, json?}  {type:"error", message}
 */
export function streamAnswer(client, { agentId, mode, request }) {
  const encoder = new TextEncoder();
  const abort = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    abort.abort();
  }, TIME_LIMIT_MS);

  return new ReadableStream({
    async start(controller) {
      const send = (event) => controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      send({ type: "start", agent: agentId, mode, model: request.model });

      const params = { ...request, messages: [...request.messages] };
      const usage = { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
      let fullText = "";
      let final = null;

      try {
        for (let turn = 0; turn <= MAX_CONTINUATIONS; turn++) {
          const stream = client.beta.messages.stream(params, { signal: abort.signal });
          for await (const event of stream) {
            if (event.type === "content_block_start") {
              const b = event.content_block;
              if (b.type === "server_tool_use" && b.name === "web_search") send({ type: "status", text: "Searching the web…" });
              if (b.type === "fallback") send({ type: "status", text: `Answer continued on ${b.to?.model ?? "a fallback model"}` });
            } else if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
              fullText += event.delta.text;
              send({ type: "text", text: event.delta.text });
            }
          }
          final = await stream.finalMessage();
          for (const k of Object.keys(usage)) usage[k] += final.usage?.[k] ?? 0;
          if (final.stop_reason !== "pause_turn") break;
          // A server tool (web search) paused the turn: send the content back unchanged to continue.
          params.messages = [...params.messages, { role: "assistant", content: final.content }];
        }

        const done = { type: "done", stopReason: final.stop_reason, model: final.model, usage };
        if (final.stop_reason === "refusal") {
          done.notice = "The model declined to answer this. Try rewording the question.";
        } else if (final.stop_reason === "max_tokens") {
          done.notice = "The answer hit its length limit and may be cut off.";
        }
        if (mode === "route") done.json = parseJson(fullText);
        send(done);
      } catch (err) {
        if (timedOut) {
          send({
            type: "done",
            stopReason: "time_limit",
            model: request.model,
            usage,
            truncated: true,
            notice: "The answer was cut off at Netlify's 60-second limit. Ask a narrower question, or ask for a shorter answer.",
            ...(mode === "route" ? { json: parseJson(fullText) } : {}),
          });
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

function parseJson(s) {
  try {
    const data = JSON.parse(s);
    const seen = new Set();
    data.experts = (data.experts ?? []).filter((e) => PROMPTS[e.id] && e.id !== ORCHESTRATOR && !seen.has(e.id) && seen.add(e.id)).slice(0, MAX_EXPERTS);
    return data;
  } catch {
    return null;
  }
}

export function describeError(err) {
  if (err instanceof Anthropic.AuthenticationError) return "The Anthropic API key was rejected. Check ANTHROPIC_API_KEY in Netlify (Site configuration → Environment variables) and redeploy.";
  if (err instanceof Anthropic.PermissionDeniedError) return "This API key doesn't have access to that model or feature.";
  if (err instanceof Anthropic.RateLimitError) return "Rate limited by the Claude API. Wait a minute and try again.";
  if (err instanceof Anthropic.BadRequestError) return `The Claude API rejected the request: ${err.message}`;
  if (err instanceof Anthropic.InternalServerError) return "The Claude API had a temporary problem (it may be overloaded). Try again shortly.";
  if (err instanceof Anthropic.APIError) return `Claude API error ${err.status ?? ""}: ${err.message}`.trim();
  if (err instanceof Anthropic.APIConnectionError) return "Couldn't reach the Claude API. Try again.";
  return `Unexpected error: ${err?.message ?? err}`;
}

export const meta = { generatedAt: promptData.generatedAt, commit: promptData.commit, agents: Object.keys(PROMPTS).length };
