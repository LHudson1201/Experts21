// Browser side of the API. Every Claude call goes through /api/chat (a Netlify Function);
// the browser never sees the API key.

export class ApiError extends Error {
  constructor(message, { status, code } = {}) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/**
 * POST to /api/chat and read the newline-delimited JSON stream.
 * Calls onEvent for every event and resolves with the final "done" event.
 */
export async function streamChat(body, { onEvent, signal, accessCode } = {}) {
  const headers = { "content-type": "application/json" };
  if (accessCode) headers["x-access-code"] = accessCode;
  const res = await fetch("/api/chat", { method: "POST", headers, body: JSON.stringify(body), signal });

  if (!res.ok) {
    let data = {};
    try {
      data = await res.json();
    } catch {
      /* not JSON */
    }
    const fallback = res.status === 404 ? "The /api/chat function isn't running. Deploy to Netlify or use `netlify dev`." : `Request failed (${res.status})`;
    throw new ApiError(data.error || fallback, { status: res.status, code: data.code });
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let done = null;
  const handle = (line) => {
    if (!line.trim()) return;
    const event = JSON.parse(line);
    if (event.type === "error") throw new ApiError(event.message);
    if (event.type === "done") done = event;
    onEvent?.(event);
  };
  for (;;) {
    const { value, done: finished } = await reader.read();
    if (finished) break;
    buffer += decoder.decode(value, { stream: true });
    let i;
    while ((i = buffer.indexOf("\n")) >= 0) {
      handle(buffer.slice(0, i));
      buffer = buffer.slice(i + 1);
    }
  }
  handle(buffer);
  if (!done) throw new ApiError("The answer stopped early. The function may have hit its time limit; try again.");
  return done;
}

export async function getStatus() {
  const res = await fetch("/api/status", { cache: "no-store" });
  if (!res.ok) throw new ApiError(`status ${res.status}`, { status: res.status });
  return res.json();
}
