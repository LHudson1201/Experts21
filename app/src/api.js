// Talks to the Netlify Functions. Claude is only ever called from there, never from the phone.

export class AccessCodeError extends Error {}

export async function getStatus() {
  const res = await fetch("/api/status", { cache: "no-store" });
  if (!res.ok) throw new Error(`Status check failed (${res.status})`);
  return res.json();
}

/** POST and read the newline-delimited JSON stream, calling onEvent for each event. */
export async function postStream(path, body, { accessCode, onEvent, signal }) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json", ...(accessCode ? { "x-access-code": accessCode } : {}) },
    body: JSON.stringify(body),
    signal,
  });
  if (res.status === 401) throw new AccessCodeError("Access code needed.");
  if (!res.ok || !res.body) {
    let message = `Request failed (${res.status}).`;
    try {
      message = (await res.json()).error || message;
    } catch {}
    if (res.status === 404) message = "The app's server functions aren't running. Deploy to Netlify (see README).";
    throw new Error(message);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let sawEnd = false;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let nl;
    while ((nl = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line) continue;
      const event = JSON.parse(line);
      if (event.type === "done" || event.type === "error") sawEnd = true;
      onEvent(event);
    }
  }
  if (!sawEnd) onEvent({ type: "done", stopReason: "disconnected", notice: "The connection closed early. Anything found is kept." });
}
