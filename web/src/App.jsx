import { useEffect, useMemo, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import team from "./generated/agents.json";
import { ApiError, getStatus, streamChat } from "./api.js";

const AGENTS = team.agents;
const BY_ID = Object.fromEntries(AGENTS.map((a) => [a.id, a]));
const TEAM = "team";
const STORE_KEY = "experts21.conversations.v1";
const SETTINGS_KEY = "experts21.settings.v1";

const DOMAIN_COLORS = {
  "Team management": "#5b4b8a",
  Leadership: "#8a4b6b",
  "Business domain": "#2f6f4e",
  Technical: "#2c5d8a",
  Operations: "#8a6a2c",
  Finance: "#3e7a7a",
  "Legal & compliance": "#7a3e3e",
  Marketing: "#a0522d",
};
const colorFor = (agent) => DOMAIN_COLORS[agent?.domain] ?? "#555";
const newId = () => Math.random().toString(36).slice(2, 10);

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

// ---------- small components ----------

function Avatar({ agent, size = 36 }) {
  return (
    <span className="avatar" style={{ background: colorFor(agent), width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">
      {agent ? agent.firstName[0] : "★"}
    </span>
  );
}

function ModelBadge({ model }) {
  return <span className={`badge badge-${model}`}>{model}</span>;
}

function Md({ children }) {
  return (
    <div className="md">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{ a: ({ node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" /> }}
      >
        {children}
      </Markdown>
    </div>
  );
}

function Notice({ msg }) {
  return (
    <>
      {msg.status && msg.pending && <div className="status">{msg.status}</div>}
      {msg.notice && <div className="notice">{msg.notice}</div>}
      {msg.error && <div className="error">⚠ {msg.error}</div>}
    </>
  );
}

// ---------- sidebar ----------

function Sidebar({ selected, onSelect, open, onClose }) {
  const [filter, setFilter] = useState("");
  const q = filter.trim().toLowerCase();
  const visible = AGENTS.filter(
    (a) => a.id !== "orchestrator" && (!q || `${a.firstName} ${a.role} ${a.id} ${a.voice} ${a.domain}`.toLowerCase().includes(q)),
  );
  const grace = BY_ID.orchestrator;

  return (
    <aside className={`sidebar ${open ? "open" : ""}`} aria-label="Experts">
      <div className="sidebar-head">
        <div className="brand">Experts21</div>
        <button className="icon-btn only-mobile" onClick={onClose} aria-label="Close list">✕</button>
      </div>

      <button className={`agent-item team-item ${selected === TEAM ? "active" : ""}`} onClick={() => onSelect(TEAM)}>
        <Avatar agent={grace} />
        <span className="agent-text">
          <span className="agent-name">Ask the whole team</span>
          <span className="agent-role">
            {grace.firstName}, {grace.role} · <ModelBadge model={grace.model} />
          </span>
          <span className="agent-voice">Picks the experts, runs them together, and returns one combined answer.</span>
        </span>
      </button>

      <input className="search" type="search" placeholder="Search experts…" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Search experts" />

      <nav className="agent-list">
        {team.domains.map((domain) => {
          const list = visible.filter((a) => a.domain === domain);
          if (!list.length) return null;
          return (
            <section key={domain}>
              <h3 className="domain">{domain}</h3>
              {list.map((a) => (
                <button key={a.id} className={`agent-item ${selected === a.id ? "active" : ""}`} onClick={() => onSelect(a.id)} title={a.description}>
                  <Avatar agent={a} />
                  <span className="agent-text">
                    <span className="agent-name">
                      {a.firstName} <ModelBadge model={a.model} />
                    </span>
                    <span className="agent-role">{a.role}</span>
                    <span className="agent-voice">{a.voice}</span>
                  </span>
                </button>
              ))}
            </section>
          );
        })}
        {visible.length === 0 && <p className="muted pad">No expert matches “{filter}”.</p>}
      </nav>
      <p className="sidebar-foot muted">
        {AGENTS.length} agents read from the repo at build time
        {team.commit ? ` (commit ${team.commit})` : ""}.
      </p>
    </aside>
  );
}

// ---------- chat header ----------

function Header({ selected, onMenu, onClear, settings, setSettings, hasMessages }) {
  const agent = selected === TEAM ? BY_ID.orchestrator : BY_ID[selected];
  const [showInfo, setShowInfo] = useState(false);
  useEffect(() => {
    setShowInfo(false);
  }, [selected]);

  return (
    <header className="chat-head">
      <button className="icon-btn only-mobile" onClick={onMenu} aria-label="Show experts">☰</button>
      <Avatar agent={agent} size={42} />
      <div className="head-text">
        <div className="head-title">
          {selected === TEAM ? "Ask the whole team" : `${agent.firstName} · ${agent.role}`} <ModelBadge model={agent.model} />
        </div>
        <div className="head-sub">
          {selected === TEAM ? `Routed through ${agent.firstName}, the orchestrator` : agent.voice}
        </div>
      </div>
      <div className="head-actions">
        <label className="toggle" title="Let experts use Claude's web search tool to re-check facts that change often (adds cost and time).">
          <input type="checkbox" checked={settings.webSearch} onChange={(e) => setSettings({ ...settings, webSearch: e.target.checked })} />
          Web search
        </label>
        <button className="btn-light" onClick={() => setShowInfo((v) => !v)} aria-expanded={showInfo}>
          About
        </button>
        <button className="btn-light" onClick={onClear} disabled={!hasMessages}>
          New chat
        </button>
      </div>
      {showInfo && (
        <div className="info-panel">
          {selected === TEAM ? (
            <>
              <p>
                <strong>How it works:</strong> {agent.firstName} reads your question and picks the fewest experts that cover it. Each
                expert answers in parallel from their own instructions, skills, knowledge folder and research. Then {agent.firstName} combines
                their answers into one, settles disagreements, and lists who was consulted.
              </p>
              <p className="muted">Each team question makes several Claude calls (one to route, one per expert, one to combine), so it costs more than asking one expert.</p>
            </>
          ) : (
            <>
              <p><strong>Working style:</strong> {agent.workingStyle}</p>
              <p><strong>Why {agent.model}:</strong> {agent.whyModel}</p>
              <p><strong>Use for:</strong> {agent.description}</p>
              <p className="muted">
                Knows {agent.skills.length} skills ({agent.skills.join(", ")}), {agent.knowledgeFiles.length} knowledge file(s)
                {agent.researchFiles.length ? ` and ${agent.researchFiles.length} research file(s)` : ""}. Agent name: <code>{agent.id}</code>.
              </p>
            </>
          )}
        </div>
      )}
    </header>
  );
}

// ---------- messages ----------

function TeamTurn({ msg }) {
  const stages = { routing: "Grace is choosing experts…", experts: "The experts are answering…", combining: "Grace is combining the answers…" };
  return (
    <div className="msg assistant team-turn">
      <Avatar agent={BY_ID.orchestrator} />
      <div className="bubble">
        {msg.restated && <p className="restated">{msg.restated}</p>}
        {msg.experts?.length > 0 && (
          <div className="expert-cards">
            {msg.experts.map((e) => {
              const a = BY_ID[e.id];
              return (
                <details key={e.id} className="expert-card" open={msg.stage === "experts"}>
                  <summary>
                    <Avatar agent={a} size={26} />
                    <span>
                      <strong>{a.firstName}</strong> · {a.role} <ModelBadge model={a.model} />
                    </span>
                    <span className="card-state">{e.error ? "failed" : e.pending ? "answering…" : "done"}</span>
                  </summary>
                  <div className="brief"><strong>Brief from Grace:</strong> {e.brief}</div>
                  {e.answer ? <Md>{e.answer}</Md> : e.pending && <div className="status">{e.status || "Thinking…"}</div>}
                  <Notice msg={e} />
                </details>
              );
            })}
          </div>
        )}
        {msg.final && (
          <div className="final">
            <Md>{msg.final}</Md>
          </div>
        )}
        {msg.pending && <div className="status">{msg.status || stages[msg.stage] || "Working…"}</div>}
        {!msg.pending && msg.notice && <div className="notice">{msg.notice}</div>}
        {msg.error && <div className="error">⚠ {msg.error}</div>}
      </div>
    </div>
  );
}

function Message({ msg, agent }) {
  if (msg.role === "team") return <TeamTurn msg={msg} />;
  if (msg.role === "user") {
    return (
      <div className="msg user">
        <div className="bubble">{msg.content}</div>
      </div>
    );
  }
  return (
    <div className="msg assistant">
      <Avatar agent={agent} />
      <div className="bubble">
        {msg.content ? <Md>{msg.content}</Md> : msg.pending && <div className="status">{msg.status || `${agent.firstName} is thinking…`}</div>}
        <Notice msg={msg} />
      </div>
    </div>
  );
}

function Empty({ selected, onPick }) {
  const agent = selected === TEAM ? BY_ID.orchestrator : BY_ID[selected];
  const examples =
    selected === TEAM
      ? [
          "Should we launch in a Publix-heavy Southeast city or a Kroger-heavy Midwest city? Give one recommendation and what we must verify first.",
          "For launch, should we scrape weekly ads, partner with Flipp, use the Kroger API, or enter top deals by hand? Include legal risks and monthly cost.",
          "Should we be free with affiliate links, freemium at $3-5/month, or both? Give the 3 biggest risks.",
        ]
      : [`What should I ask you first, ${agent.firstName}?`, `What are the biggest open questions in your area for our launch?`];
  return (
    <div className="empty">
      <Avatar agent={agent} size={64} />
      <h2>{selected === TEAM ? "Ask the whole team" : `Ask ${agent.firstName}`}</h2>
      <p className="muted">{selected === TEAM ? "Grace routes your question to the right experts and returns one combined answer." : agent.description}</p>
      <div className="examples">
        {examples.map((x) => (
          <button key={x} className="example" onClick={() => onPick(x)}>
            {x}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- app ----------

export default function App() {
  const [selected, setSelected] = useState(() => (location.hash.slice(1) && (BY_ID[location.hash.slice(1)] || location.hash.slice(1) === TEAM) ? location.hash.slice(1) : TEAM));
  const [convos, setConvos] = useState(() => load(STORE_KEY, {}));
  const [settings, setSettings] = useState(() => ({ webSearch: false, accessCode: "", ...load(SETTINGS_KEY, {}) }));
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [status, setStatus] = useState(null);
  const [needCode, setNeedCode] = useState(false);
  const abortRef = useRef(null);
  const endRef = useRef(null);

  const messages = convos[selected] ?? [];

  useEffect(() => {
    getStatus()
      .then((s) => {
        setStatus(s);
        if (s.accessCodeRequired && !settings.accessCode) setNeedCode(true);
      })
      .catch(() => setStatus({ unreachable: true }));
  }, []);

  useEffect(() => {
    // Save finished messages only.
    const clean = Object.fromEntries(Object.entries(convos).map(([k, list]) => [k, list.filter((m) => !m.pending)]));
    localStorage.setItem(STORE_KEY, JSON.stringify(clean));
  }, [convos]);
  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);
  useEffect(() => {
    history.replaceState(null, "", `#${selected}`);
  }, [selected]);
  useEffect(() => {
    // Block body on purpose: scrollIntoView can return a Promise, and an effect must not return one.
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const updateMsg = (key, id, fn) =>
    setConvos((c) => ({ ...c, [key]: (c[key] ?? []).map((m) => (m.id === id ? { ...m, ...fn(m) } : m)) }));
  const append = (key, ...msgs) => setConvos((c) => ({ ...c, [key]: [...(c[key] ?? []), ...msgs] }));

  const handleError = (err) => {
    if (err?.name === "AbortError") return "Stopped.";
    if (err instanceof ApiError && err.code === "access_code") {
      setNeedCode(true);
      return "This site needs an access code. Enter it above and send again.";
    }
    return err?.message || String(err);
  };

  async function askAgent(key, question) {
    const prior = (convos[key] ?? []).filter((m) => (m.role === "user" || m.role === "assistant") && m.content && !m.error);
    const userMsg = { id: newId(), role: "user", content: question };
    const reply = { id: newId(), role: "assistant", content: "", pending: true };
    append(key, userMsg, reply);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const done = await streamChat(
        { mode: "chat", agent: key, webSearch: settings.webSearch, messages: [...prior, userMsg].map(({ role, content }) => ({ role, content })) },
        {
          signal: controller.signal,
          accessCode: settings.accessCode,
          onEvent: (ev) => {
            if (ev.type === "text") updateMsg(key, reply.id, (m) => ({ content: m.content + ev.text, status: null }));
            if (ev.type === "status") updateMsg(key, reply.id, () => ({ status: ev.text }));
          },
        },
      );
      updateMsg(key, reply.id, () => ({ pending: false, notice: done.notice, model: done.model }));
    } catch (err) {
      updateMsg(key, reply.id, () => ({ pending: false, error: handleError(err) }));
    }
  }

  async function askTeam(question) {
    const history = (convos[TEAM] ?? [])
      .filter((m) => m.role === "team" && m.final && !m.error)
      .map((m) => ({ question: m.question, answer: m.final }));
    const turn = { id: newId(), role: "team", question, stage: "routing", pending: true, experts: [], final: "" };
    append(TEAM, { id: newId(), role: "user", content: question }, turn);
    const set = (fn) => updateMsg(TEAM, turn.id, fn);
    const setExpert = (id, fn) => set((m) => ({ experts: m.experts.map((e) => (e.id === id ? { ...e, ...fn(e) } : e)) }));

    const controller = new AbortController();
    abortRef.current = controller;
    const opts = { signal: controller.signal, accessCode: settings.accessCode };

    try {
      // 1. Grace chooses the experts and writes their briefs.
      const route = await streamChat({ mode: "route", question, history }, { ...opts });
      const plan = route.json;
      if (!plan?.experts?.length) throw new Error("Grace couldn't choose experts for this question. Try rephrasing it.");
      set(() => ({ restated: plan.restated, stage: "experts", experts: plan.experts.map((e) => ({ ...e, answer: "", pending: true })) }));

      // 2. The experts answer in parallel. Keep a local copy of each answer for step 3.
      const collected = Object.fromEntries(plan.experts.map((e) => [e.id, { text: "", notice: null, error: null }]));
      const results = await Promise.all(
        plan.experts.map(async (e) => {
          try {
            const done = await streamChat(
              { mode: "expert", agent: e.id, question, brief: e.brief, webSearch: settings.webSearch },
              {
                ...opts,
                onEvent: (ev) => {
                  if (ev.type === "text") {
                    collected[e.id].text += ev.text;
                    setExpert(e.id, (x) => ({ answer: x.answer + ev.text, status: null }));
                  }
                  if (ev.type === "status") setExpert(e.id, () => ({ status: ev.text }));
                },
              },
            );
            collected[e.id].notice = done.notice;
            setExpert(e.id, () => ({ pending: false, notice: done.notice }));
            return { id: e.id, ok: true };
          } catch (err) {
            if (err?.name === "AbortError") throw err;
            collected[e.id].error = handleError(err);
            setExpert(e.id, () => ({ pending: false, error: collected[e.id].error }));
            return { id: e.id, ok: false };
          }
        }),
      );

      const answers = plan.experts.map(({ id }) => {
        const c = collected[id];
        return { id, answer: c.error ? `(This expert's answer failed: ${c.error})` : c.text + (c.notice ? `\n\n(Note: ${c.notice})` : "") };
      });
      if (!results.some((r) => r.ok)) throw new Error("None of the experts could answer. See the errors above.");

      // 3. Grace combines the answers.
      set(() => ({ stage: "combining", status: null }));
      const done = await streamChat(
        { mode: "synthesize", question, history, answers },
        { ...opts, onEvent: (ev) => ev.type === "text" && set((m) => ({ final: m.final + ev.text })) },
      );
      set(() => ({ pending: false, stage: "done", notice: done.notice }));
    } catch (err) {
      set((m) => ({
        pending: false,
        stage: "done",
        error: handleError(err),
        experts: m.experts.map((e) => (e.pending ? { ...e, pending: false, error: "Stopped." } : e)),
      }));
    }
  }

  async function send(text) {
    const question = (text ?? draft).trim();
    if (!question || busy) return;
    setDraft("");
    setBusy(true);
    try {
      if (selected === TEAM) await askTeam(question);
      else await askAgent(selected, question);
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  const select = (id) => {
    if (busy) abortRef.current?.abort();
    setSelected(id);
    setMenuOpen(false);
  };

  const banner = useMemo(() => {
    if (!status) return null;
    if (status.unreachable) return "The API functions aren't reachable. On Netlify they run automatically; locally, start the app with `netlify dev` (see web/README.md).";
    if (!status.apiKeyConfigured) return "Not set up yet: add ANTHROPIC_API_KEY in Netlify (Site configuration → Environment variables), then redeploy.";
    return null;
  }, [status]);

  return (
    <div className="app">
      <Sidebar selected={selected} onSelect={select} open={menuOpen} onClose={() => setMenuOpen(false)} />
      {menuOpen && <div className="scrim only-mobile" onClick={() => setMenuOpen(false)} />}
      <main className="chat">
        <Header
          selected={selected}
          onMenu={() => setMenuOpen(true)}
          onClear={() => setConvos((c) => ({ ...c, [selected]: [] }))}
          settings={settings}
          setSettings={setSettings}
          hasMessages={messages.length > 0 && !busy}
        />
        {banner && <div className="banner">{banner}</div>}
        {needCode && (
          <form
            className="banner code-form"
            onSubmit={(e) => {
              e.preventDefault();
              setNeedCode(false);
            }}
          >
            <label>
              Access code:{" "}
              <input type="password" value={settings.accessCode} onChange={(e) => setSettings({ ...settings, accessCode: e.target.value })} autoComplete="current-password" />
            </label>
            <button type="submit">Save</button>
          </form>
        )}
        <div className="messages" aria-live="polite">
          {messages.length === 0 ? (
            <Empty selected={selected} onPick={(x) => send(x)} />
          ) : (
            messages.map((m) => <Message key={m.id} msg={m} agent={BY_ID[selected] ?? BY_ID.orchestrator} />)
          )}
          <div ref={endRef} />
        </div>
        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder={selected === TEAM ? "Ask the whole team…" : `Ask ${BY_ID[selected].firstName}…`}
            rows={2}
            aria-label="Your question"
          />
          {busy ? (
            <button type="button" className="btn-stop" onClick={() => abortRef.current?.abort()}>
              Stop
            </button>
          ) : (
            <button type="submit" className="btn-send" disabled={!draft.trim()}>
              Send
            </button>
          )}
        </form>
        <p className="foot muted">
          Answers come from AI experts and can be wrong. Check prices, store policies and legal points against official sources.
        </p>
      </main>
    </div>
  );
}
