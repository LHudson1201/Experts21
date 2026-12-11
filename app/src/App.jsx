import { useEffect, useMemo, useRef, useState } from "react";
import { AccessCodeError, getStatus, postStream } from "./api.js";
import { prepareAdImage } from "./images.js";
import { newId, usePersistent } from "./storage.js";
import { CATEGORY_LABELS, DEAL_LABELS, DEFAULT_STORES } from "./stores.js";

const PANTRY_BASICS = /^(salt|pepper|black pepper|salt and pepper|kosher salt|water|ice|oil|olive oil|vegetable oil|canola oil|cooking oil|cooking spray|flour|all-purpose flour|sugar|brown sugar)\b/i;
const DEFAULT_PREFS = { people: 4, minutes: 30, meal: "any", avoid: "", pantry: "", count: 3 };
const SCAN_CONCURRENCY = 3;

const normKey = (d) => `${d.store}|${d.name.toLowerCase().replace(/[^a-z0-9]+/g, "")}|${d.priceText.toLowerCase().replace(/\s+/g, "")}`;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone = () => window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone === true;

async function runLimited(tasks, limit) {
  const queue = [...tasks];
  const workers = Array.from({ length: Math.min(limit, queue.length) }, async () => {
    while (queue.length) await queue.shift()();
  });
  await Promise.all(workers);
}

export default function App() {
  const [tab, setTab] = usePersistent("tab", "deals");
  const [stores, setStores] = usePersistent("stores", DEFAULT_STORES);
  const [deals, setDeals] = usePersistent("deals", []);
  const [adDates, setAdDates] = usePersistent("adDates", {});
  const [selected, setSelected] = usePersistent("selected", []);
  const [prefs, setPrefs] = usePersistent("prefs", DEFAULT_PREFS);
  const [recipes, setRecipes] = usePersistent("recipes", []);
  const [saved, setSaved] = usePersistent("saved", []);
  const [list, setList] = usePersistent("list", []);
  const [accessCode, setAccessCode] = usePersistent("accessCode", "");
  const [iosTipHidden, setIosTipHidden] = usePersistent("iosTipHidden", false);

  const [status, setStatus] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [recipeRun, setRecipeRun] = useState(null); // {busy, error, notice}
  const [sheet, setSheet] = useState(null); // {kind: "settings"|"paste"|"manual"|"code", store?}
  const [toast, setToast] = useState("");
  const [installEvent, setInstallEvent] = useState(null);
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    getStatus().then(setStatus, (e) => setStatus({ error: e.message }));
  }, []);
  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setInstallEvent(e);
    };
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // Drop picks whose deal was deleted.
  const dealById = useMemo(() => new Map(deals.map((d) => [d.id, d])), [deals]);
  const picked = selected.filter((id) => dealById.has(id));

  // ------------------------------------------------------------ scanning ads

  const updateJob = (id, patch) => setJobs((js) => js.map((j) => (j.id === id ? { ...j, ...(typeof patch === "function" ? patch(j) : patch) } : j)));

  function addDeals(store, items, source) {
    setDeals((prev) => {
      const keys = new Set(prev.map(normKey));
      const next = [...prev];
      for (const item of items) {
        const d = { ...item, store, source, id: newId("d"), addedAt: Date.now() };
        const k = normKey(d);
        if (keys.has(k)) continue;
        keys.add(k);
        next.push(d);
      }
      return next;
    });
  }

  async function scanPayload(job, payload) {
    updateJob(job.id, { state: "reading" });
    try {
      await postStream("/api/scan", { store: job.store, ...payload }, {
        accessCode,
        onEvent: (e) => {
          if (e.type === "item") {
            addDeals(job.store, [e.item], payload.text ? "text" : "scan");
            updateJob(job.id, (j) => ({ found: j.found + 1 }));
          } else if (e.type === "meta" && e.adDates) {
            setAdDates((a) => ({ ...a, [job.store]: e.adDates }));
          } else if (e.type === "meta" && e.none) {
            updateJob(job.id, { message: e.none });
          } else if (e.type === "done") {
            updateJob(job.id, (j) => ({ state: "done", message: e.notice || j.message }));
          } else if (e.type === "error") {
            updateJob(job.id, { state: "error", message: e.message });
          }
        },
      });
    } catch (err) {
      if (err instanceof AccessCodeError) setSheet({ kind: "code" });
      updateJob(job.id, { state: "error", message: err.message });
    }
  }

  async function scanFiles(store, fileList) {
    const files = [...fileList].slice(0, 12);
    const tasks = [];
    for (const [fi, file] of files.entries()) {
      let parts;
      try {
        parts = await prepareAdImage(file);
      } catch (err) {
        setJobs((js) => [...js, { id: newId("j"), store, label: `Picture ${fi + 1}`, state: "error", found: 0, message: err.message }]);
        continue;
      }
      parts.forEach((p, i) => {
        const job = {
          id: newId("j"),
          store,
          label: `Picture ${fi + 1}${parts.length > 1 ? `, part ${i + 1} of ${parts.length}` : ""}`,
          state: "waiting",
          found: 0,
          message: "",
        };
        setJobs((js) => [...js, job]);
        tasks.push(() => scanPayload(job, { image: p.data, mediaType: p.mediaType, part: i + 1, parts: parts.length }));
      });
    }
    await runLimited(tasks, SCAN_CONCURRENCY);
  }

  function scanText(store, text) {
    const job = { id: newId("j"), store, label: "Pasted text", state: "waiting", found: 0, message: "" };
    setJobs((js) => [...js, job]);
    scanPayload(job, { text });
  }

  function newWeek() {
    setDeals([]);
    setAdDates({});
    setSelected([]);
    setRecipes([]);
    setJobs([]);
    setToast("Ready for a new week. Your list and saved recipes are kept.");
  }

  // ------------------------------------------------------------ recipes

  async function getRecipes(more = false) {
    const items = picked.map((id) => dealById.get(id));
    if (!items.length) return;
    setTab("recipes");
    const snapshot = Object.fromEntries(items.map((d) => [d.id, { name: d.name, priceText: d.priceText, store: d.store, size: d.size }]));
    if (!more) setRecipes([]);
    setRecipeRun({ busy: true });
    try {
      await postStream(
        "/api/recipes",
        {
          items: items.map((d) => ({ id: d.id, name: d.name, size: d.size, priceText: d.priceText, store: d.store })),
          prefs,
          exclude: more ? recipes.map((r) => r.title) : [],
        },
        {
          accessCode,
          onEvent: (e) => {
            if (e.type === "item") setRecipes((rs) => [...rs, { ...e.item, id: newId("r"), sale: snapshot }]);
            else if (e.type === "done") setRecipeRun({ busy: false, notice: e.notice, empty: e.count === 0 });
            else if (e.type === "error") setRecipeRun({ busy: false, error: e.message });
          },
        },
      );
    } catch (err) {
      if (err instanceof AccessCodeError) setSheet({ kind: "code" });
      setRecipeRun({ busy: false, error: err.message });
    }
  }

  function suggestPicks() {
    const order = ["meat_seafood", "produce", "dairy_eggs", "pantry", "bakery", "frozen", "deli"];
    const byCat = order.map((c) => deals.filter((d) => d.category === c));
    const picks = [];
    for (let round = 0; picks.length < 6 && round < 3; round++) {
      for (const group of byCat) if (group[round] && picks.length < 6) picks.push(group[round].id);
    }
    setSelected(picks);
    setToast(picks.length ? `Picked ${picks.length} sale items. Change them on the Deals tab.` : "Add some deals first.");
  }

  function addRecipeToList(r) {
    const add = [];
    for (const g of r.ingredients) {
      const sale = g.saleId ? r.sale?.[g.saleId] : null;
      if (!sale && PANTRY_BASICS.test(g.item)) continue;
      add.push({ text: g.item, amount: g.amount, store: sale?.store ?? "", note: sale ? sale.priceText : "", recipe: r.title });
    }
    const keys = new Set(list.map((i) => `${i.store}|${i.text.toLowerCase()}`));
    const fresh = [];
    for (const a of add) {
      const k = `${a.store}|${a.text.toLowerCase()}`;
      if (keys.has(k)) continue;
      keys.add(k);
      fresh.push({ ...a, id: newId("l"), done: false });
    }
    if (fresh.length) setList((prev) => [...prev, ...fresh]);
    setToast(fresh.length ? `Added ${fresh.length} item${fresh.length === 1 ? "" : "s"} to your list` : "Those items are already on your list");
  }

  function toggleSave(r) {
    setSaved((s) => (s.some((x) => x.id === r.id) ? s.filter((x) => x.id !== r.id) : [{ ...r, savedAt: Date.now() }, ...s]));
  }

  // ------------------------------------------------------------ render

  const listOpen = list.filter((i) => !i.done).length;
  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <img src="/icons/icon-192.png" alt="" width="32" height="32" />
          <span>Deal to Dinner</span>
        </div>
        <div className="top-actions">
          {installEvent && (
            <button
              className="btn small"
              onClick={async () => {
                installEvent.prompt();
                await installEvent.userChoice.catch(() => {});
                setInstallEvent(null);
              }}
            >
              Install app
            </button>
          )}
          <button className="icon-btn" aria-label="Settings" onClick={() => setSheet({ kind: "settings" })}>
            ⚙︎
          </button>
        </div>
      </header>

      {!online && <div className="banner warn">You're offline. Your deals and list still work; reading ads and recipe ideas need internet.</div>}
      {status?.error && online && <div className="banner warn">Can't reach the app's server functions. If you're testing locally, use <code>netlify dev</code> (see README).</div>}
      {status && status.ai === false && (
        <div className="banner warn">Setup needed: add <code>ANTHROPIC_API_KEY</code> in Netlify (Site configuration → Environment variables), then redeploy.</div>
      )}

      <main className="content">
        {tab === "deals" && (
          <DealsTab
            {...{ stores, deals, setDeals, adDates, jobs, setJobs, picked, setSelected, scanFiles, newWeek }}
            showIosTip={isIOS() && !isStandalone() && !iosTipHidden}
            hideIosTip={() => setIosTipHidden(true)}
            openSheet={setSheet}
            getRecipes={() => getRecipes(false)}
          />
        )}
        {tab === "recipes" && (
          <RecipesTab
            {...{ prefs, setPrefs, recipes, saved, recipeRun, picked, dealById, setSelected, suggestPicks, addRecipeToList, toggleSave }}
            hasDeals={deals.length > 0}
            getRecipes={getRecipes}
            goDeals={() => setTab("deals")}
          />
        )}
        {tab === "list" && <ListTab {...{ list, setList, stores }} setToast={setToast} />}
      </main>

      {tab === "deals" && picked.length > 0 && (
        <div className="action-bar">
          <button className="link" onClick={() => setSelected([])}>
            Clear ({picked.length})
          </button>
          <button className="btn primary" onClick={() => getRecipes(false)}>
            Get recipes with {picked.length} item{picked.length === 1 ? "" : "s"} →
          </button>
        </div>
      )}

      <nav className="tabbar" aria-label="Sections">
        <TabButton id="deals" tab={tab} setTab={setTab} icon="🏷️" label="Deals" badge={deals.length || null} />
        <TabButton id="recipes" tab={tab} setTab={setTab} icon="🍳" label="Recipes" badge={recipes.length || null} />
        <TabButton id="list" tab={tab} setTab={setTab} icon="📝" label="List" badge={listOpen || null} />
      </nav>

      {sheet?.kind === "paste" && (
        <PasteSheet
          store={sheet.store}
          onClose={() => setSheet(null)}
          onSubmit={(text) => {
            scanText(sheet.store, text);
            setSheet(null);
          }}
        />
      )}
      {sheet?.kind === "manual" && (
        <ManualSheet
          stores={stores}
          onClose={() => setSheet(null)}
          onSubmit={(store, item) => {
            addDeals(store, [item], "manual");
            setSheet(null);
            setToast("Deal added");
          }}
        />
      )}
      {sheet?.kind === "code" && (
        <CodeSheet
          value={accessCode}
          onClose={() => setSheet(null)}
          onSubmit={(code) => {
            setAccessCode(code);
            setSheet(null);
            setToast("Access code saved. Try again.");
          }}
        />
      )}
      {sheet?.kind === "settings" && (
        <SettingsSheet
          {...{ stores, setStores, accessCode, setAccessCode, status }}
          onClose={() => setSheet(null)}
          newWeek={() => {
            newWeek();
            setSheet(null);
          }}
          eraseAll={() => {
            Object.keys(localStorage).filter((k) => k.startsWith("d2d:")).forEach((k) => localStorage.removeItem(k));
            location.reload();
          }}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}

function TabButton({ id, tab, setTab, icon, label, badge }) {
  return (
    <button className={`tab ${tab === id ? "active" : ""}`} aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)}>
      <span className="tab-icon" aria-hidden="true">
        {icon}
      </span>
      <span>{label}</span>
      {badge ? <span className="badge">{badge}</span> : null}
    </button>
  );
}

// ================================================================== Deals

function DealsTab({ stores, deals, setDeals, adDates, jobs, setJobs, picked, setSelected, scanFiles, newWeek, showIosTip, hideIosTip, openSheet }) {
  const [query, setQuery] = useState("");
  const [storeFilter, setStoreFilter] = useState("all");
  const [catFilter, setCatFilter] = useState("all");
  const [pickedOnly, setPickedOnly] = useState(false);
  const pickedSet = new Set(picked);

  const storeNames = [...new Set([...stores.map((s) => s.name), ...deals.map((d) => d.store)])];
  const categories = Object.keys(CATEGORY_LABELS).filter((c) => deals.some((d) => d.category === c));
  const q = query.trim().toLowerCase();
  const shown = deals
    .filter((d) => storeFilter === "all" || d.store === storeFilter)
    .filter((d) => catFilter === "all" || d.category === catFilter)
    .filter((d) => !pickedOnly || pickedSet.has(d.id))
    .filter((d) => !q || `${d.name} ${d.size} ${d.notes} ${d.store}`.toLowerCase().includes(q))
    .sort((a, b) => Object.keys(CATEGORY_LABELS).indexOf(a.category) - Object.keys(CATEGORY_LABELS).indexOf(b.category) || a.name.localeCompare(b.name));

  const busy = jobs.some((j) => j.state === "waiting" || j.state === "reading");
  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  let lastCat = null;
  return (
    <section>
      {showIosTip && (
        <div className="card tip">
          <strong>Put this app on your iPhone:</strong> tap the Share button <span aria-hidden="true">(⬆︎)</span> in Safari, then <em>Add to Home Screen</em>.
          <button className="link" onClick={hideIosTip}>
            Got it
          </button>
        </div>
      )}

      {deals.length === 0 && jobs.length === 0 && (
        <div className="card howto">
          <h2>This week's sales → dinner ideas</h2>
          <ol>
            <li>
              Tap <strong>Open ad</strong> for your store and pick your store location there.
            </li>
            <li>Take screenshots of the ad pages (or photos of the paper ad).</li>
            <li>
              Tap <strong>Add pictures</strong> and choose them. The app reads the deals for you.
            </li>
            <li>Pick the sale items you like, then get recipe ideas.</li>
          </ol>
        </div>
      )}

      <div className="stores">
        {stores.map((s) => {
          const n = deals.filter((d) => d.store === s.name).length;
          return (
            <div className="card store" key={s.name}>
              <div className="store-head">
                <h3>{s.name}</h3>
                <span className="muted">{n ? `${n} deal${n === 1 ? "" : "s"}` : "No deals yet"}</span>
              </div>
              {adDates[s.name] && <div className="muted small">Ad dates: {adDates[s.name]}</div>}
              <div className="store-actions">
                {s.adUrl && (
                  <a className="btn" href={s.adUrl} target="_blank" rel="noopener noreferrer">
                    Open ad ↗
                  </a>
                )}
                <label className="btn primary">
                  Add pictures
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={(e) => {
                      const files = e.target.files;
                      if (files?.length) scanFiles(s.name, files);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              <button className="link small" onClick={() => openSheet({ kind: "paste", store: s.name })}>
                or paste ad text
              </button>
            </div>
          );
        })}
      </div>

      {jobs.length > 0 && (
        <div className="card jobs" aria-live="polite">
          <div className="row between">
            <strong>{busy ? "Reading your ad pictures…" : "Done reading"}</strong>
            {!busy && (
              <button className="link" onClick={() => setJobs([])}>
                Hide
              </button>
            )}
          </div>
          <ul>
            {jobs.map((j) => (
              <li key={j.id} className={`job ${j.state}`}>
                <span className="job-dot" aria-hidden="true" />
                <span>
                  {j.store} · {j.label}: {j.state === "waiting" ? "waiting" : j.state === "reading" ? `reading… ${j.found ? `${j.found} found` : ""}` : j.state === "error" ? "problem" : `${j.found} deal${j.found === 1 ? "" : "s"} found`}
                  {j.message && <span className="muted small"> · {j.message}</span>}
                </span>
              </li>
            ))}
          </ul>
          <p className="muted small">Ads can be misread. Check prices in the ad or at the store.</p>
        </div>
      )}

      {deals.length > 0 && (
        <>
          <div className="filters">
            <input type="search" placeholder="Search deals (chicken, cheese…)" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search deals" />
            <div className="chips" role="group" aria-label="Store">
              <Chip on={storeFilter === "all"} onClick={() => setStoreFilter("all")}>
                All stores
              </Chip>
              {storeNames
                .filter((n) => deals.some((d) => d.store === n))
                .map((n) => (
                  <Chip key={n} on={storeFilter === n} onClick={() => setStoreFilter(n)}>
                    {n}
                  </Chip>
                ))}
            </div>
            <div className="chips" role="group" aria-label="Category">
              <Chip on={catFilter === "all"} onClick={() => setCatFilter("all")}>
                Everything
              </Chip>
              {categories.map((c) => (
                <Chip key={c} on={catFilter === c} onClick={() => setCatFilter(c)}>
                  {CATEGORY_LABELS[c]}
                </Chip>
              ))}
              <Chip on={pickedOnly} onClick={() => setPickedOnly((v) => !v)}>
                ✓ Picked ({picked.length})
              </Chip>
            </div>
          </div>

          <p className="muted small hint">Tap the items you'd like to cook with.</p>
          <ul className="deals">
            {shown.map((d) => {
              const header = d.category !== lastCat ? CATEGORY_LABELS[d.category] : null;
              lastCat = d.category;
              const on = pickedSet.has(d.id);
              return (
                <li key={d.id}>
                  {header && <h4 className="cat-head">{header}</h4>}
                  <div className={`deal ${on ? "on" : ""}`}>
                    <button className="deal-main" aria-pressed={on} onClick={() => toggle(d.id)}>
                      <span className="check" aria-hidden="true">
                        {on ? "✓" : ""}
                      </span>
                      <span className="deal-text">
                        <span className="deal-name">
                          {d.name}
                          {d.size && <span className="muted"> · {d.size}</span>}
                        </span>
                        <span className="deal-sub">
                          <span className="store-tag">{d.store}</span>
                          {d.dealType !== "sale" && <span className="type-tag">{DEAL_LABELS[d.dealType]}</span>}
                          {d.notes && <span className="muted small">{d.notes}</span>}
                        </span>
                      </span>
                      <span className="price">
                        {d.priceText}
                        {d.regularPriceText && <span className="reg">reg {d.regularPriceText}</span>}
                      </span>
                    </button>
                    <button
                      className="icon-btn remove"
                      aria-label={`Remove ${d.name}`}
                      onClick={() => {
                        setDeals((ds) => ds.filter((x) => x.id !== d.id));
                        setSelected((s) => s.filter((x) => x !== d.id));
                      }}
                    >
                      ×
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          {shown.length === 0 && <p className="muted center">No deals match. Try another search.</p>}
        </>
      )}

      <div className="row gap wrap footer-actions">
        <button className="btn" onClick={() => openSheet({ kind: "manual" })}>
          + Type a deal
        </button>
        {deals.length > 0 && (
          <button
            className="btn"
            onClick={() => {
              if (confirm("Start a new week? This clears this week's deals and recipe ideas. Your shopping list and saved recipes stay.")) newWeek();
            }}
          >
            Start a new week
          </button>
        )}
      </div>
    </section>
  );
}

function Chip({ on, onClick, children }) {
  return (
    <button className={`chip ${on ? "on" : ""}`} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

// ================================================================== Recipes

function RecipesTab({ prefs, setPrefs, recipes, saved, recipeRun, picked, dealById, setSelected, suggestPicks, addRecipeToList, toggleSave, hasDeals, getRecipes, goDeals }) {
  const set = (k, v) => setPrefs((p) => ({ ...DEFAULT_PREFS, ...p, [k]: v }));
  const p = { ...DEFAULT_PREFS, ...prefs };
  const busy = recipeRun?.busy;
  const savedIds = new Set(saved.map((r) => r.id));
  const [showSaved, setShowSaved] = useState(false);

  return (
    <section>
      <div className="card">
        <h2>Cook with these sale items</h2>
        {picked.length === 0 ? (
          <div>
            <p className="muted">No sale items picked yet.</p>
            <div className="row gap wrap">
              <button className="btn" onClick={goDeals}>
                Pick on the Deals tab
              </button>
              {hasDeals && (
                <button className="btn" onClick={suggestPicks}>
                  Pick for me
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="chips">
            {picked.map((id) => {
              const d = dealById.get(id);
              return (
                <button key={id} className="chip on" onClick={() => setSelected((s) => s.filter((x) => x !== id))} aria-label={`Remove ${d.name}`}>
                  {d.name} <span className="chip-store">· {d.store}</span> <span aria-hidden="true">×</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="prefs">
          <div className="pref">
            <span className="label">People</span>
            <div className="stepper">
              <button className="icon-btn" aria-label="Fewer people" onClick={() => set("people", Math.max(1, p.people - 1))}>
                −
              </button>
              <span aria-live="polite">{p.people}</span>
              <button className="icon-btn" aria-label="More people" onClick={() => set("people", Math.min(12, p.people + 1))}>
                +
              </button>
            </div>
          </div>
          <div className="pref">
            <span className="label">Time</span>
            <div className="chips">
              {[20, 30, 45, 60].map((m) => (
                <Chip key={m} on={p.minutes === m} onClick={() => set("minutes", m)}>
                  {m} min
                </Chip>
              ))}
            </div>
          </div>
          <div className="pref">
            <span className="label">Meal</span>
            <div className="chips">
              {["any", "breakfast", "lunch", "dinner"].map((m) => (
                <Chip key={m} on={p.meal === m} onClick={() => set("meal", m)}>
                  {m === "any" ? "Any" : m[0].toUpperCase() + m.slice(1)}
                </Chip>
              ))}
            </div>
          </div>
          <label className="pref col">
            <span className="label">Allergies or foods to skip</span>
            <input value={p.avoid} onChange={(e) => set("avoid", e.target.value)} placeholder="e.g. peanuts, mushrooms" maxLength={300} />
          </label>
          <details>
            <summary>Already in your pantry?</summary>
            <input value={p.pantry} onChange={(e) => set("pantry", e.target.value)} placeholder="e.g. rice, pasta, eggs, cheese" maxLength={300} aria-label="Pantry items" />
          </details>
        </div>

        <button className="btn primary wide" disabled={!picked.length || busy} onClick={() => getRecipes(false)}>
          {busy ? "Cooking up ideas…" : recipes.length ? "Get new ideas" : "Get recipe ideas"}
        </button>
      </div>

      {recipeRun?.error && <div className="banner error">{recipeRun.error}</div>}
      {recipeRun?.notice && <div className="banner warn">{recipeRun.notice}</div>}
      {recipeRun && !recipeRun.busy && recipeRun.empty && !recipeRun.error && <div className="banner warn">No recipes came back. Try again or pick different items.</div>}

      <div aria-live="polite">
        {recipes.map((r) => (
          <RecipeCard key={r.id} r={r} saved={savedIds.has(r.id)} onSave={() => toggleSave(r)} onList={() => addRecipeToList(r)} />
        ))}
        {busy && <div className="card loading">Writing {recipes.length ? "another" : "your"} recipe…</div>}
      </div>

      {recipes.length > 0 && !busy && (
        <button className="btn wide" onClick={() => getRecipes(true)} disabled={!picked.length}>
          More ideas
        </button>
      )}
      {recipes.length > 0 && <p className="muted small center">Recipe ideas are written by AI. Check allergens on labels and cook meat to safe temperatures.</p>}

      {saved.length > 0 && (
        <div className="saved">
          <button className="btn wide" onClick={() => setShowSaved((v) => !v)} aria-expanded={showSaved}>
            {showSaved ? "Hide" : "Show"} saved recipes ({saved.length})
          </button>
          {showSaved && saved.map((r) => <RecipeCard key={`s-${r.id}`} r={r} saved onSave={() => toggleSave(r)} onList={() => addRecipeToList(r)} />)}
        </div>
      )}
    </section>
  );
}

function RecipeCard({ r, saved, onSave, onList }) {
  return (
    <article className="card recipe">
      <div className="row between top">
        <h3>{r.title}</h3>
        <button className={`icon-btn heart ${saved ? "on" : ""}`} aria-pressed={saved} aria-label={saved ? "Unsave recipe" : "Save recipe"} onClick={onSave}>
          {saved ? "♥" : "♡"}
        </button>
      </div>
      <div className="meta">
        <span>{r.meal[0].toUpperCase() + r.meal.slice(1)}</span>
        {r.minutes && <span>{r.minutes} min</span>}
        {r.servings && <span>Serves {r.servings}</span>}
      </div>
      {r.why && <p className="why">{r.why}</p>}
      <h4>Ingredients</h4>
      <ul className="ingredients">
        {r.ingredients.map((g, i) => {
          const sale = g.saleId ? r.sale?.[g.saleId] : null;
          return (
            <li key={i} className={sale ? "on-sale" : ""}>
              <span>
                {g.amount && <strong>{g.amount} </strong>}
                {g.item}
              </span>
              {sale && (
                <span className="sale-note">
                  On sale at {sale.store}: {sale.priceText}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <details>
        <summary>Steps ({r.steps.length})</summary>
        <ol className="steps">
          {r.steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      </details>
      {r.kidTip && (
        <p className="note">
          <strong>Kids:</strong> {r.kidTip}
        </p>
      )}
      {r.safety && (
        <p className="note">
          <strong>Safety:</strong> {r.safety}
        </p>
      )}
      {r.leftovers && (
        <p className="note">
          <strong>Leftovers:</strong> {r.leftovers}
        </p>
      )}
      {r.allergens?.length > 0 && <p className="allergens">Contains: {r.allergens.join(", ")}</p>}
      <button className="btn wide" onClick={onList}>
        Add ingredients to my list
      </button>
    </article>
  );
}

// ================================================================== List

function ListTab({ list, setList, stores, setToast }) {
  const [text, setText] = useState("");
  const [store, setStore] = useState("");
  const groups = [...new Set(list.map((i) => i.store))].sort((a, b) => (a === "" ? 1 : b === "" ? -1 : a.localeCompare(b)));
  const doneCount = list.filter((i) => i.done).length;

  function add(e) {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setList((l) => [...l, { id: newId("l"), text: t, amount: "", store, note: "", done: false }]);
    setText("");
  }

  async function share() {
    const lines = groups.flatMap((g) => [
      `${g || "Any store"}:`,
      ...list.filter((i) => i.store === g && !i.done).map((i) => `- ${i.amount ? `${i.amount} ` : ""}${i.text}${i.note ? ` (${i.note})` : ""}`),
    ]);
    const body = `Shopping list\n${lines.join("\n")}`;
    try {
      if (navigator.share) await navigator.share({ title: "Shopping list", text: body });
      else {
        await navigator.clipboard.writeText(body);
        setToast("List copied");
      }
    } catch {
      // Share sheet closed.
    }
  }

  return (
    <section>
      <form className="card add-row" onSubmit={add}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add an item" aria-label="Add an item" />
        <select value={store} onChange={(e) => setStore(e.target.value)} aria-label="Store">
          <option value="">Any store</option>
          {stores.map((s) => (
            <option key={s.name}>{s.name}</option>
          ))}
        </select>
        <button className="btn primary" type="submit">
          Add
        </button>
      </form>

      {list.length === 0 ? (
        <p className="muted center">Your list is empty. Add items here, or tap “Add ingredients to my list” on a recipe.</p>
      ) : (
        <>
          {groups.map((g) => (
            <div className="card" key={g || "any"}>
              <h3>{g || "Any store"}</h3>
              <ul className="checklist">
                {list
                  .filter((i) => i.store === g)
                  .map((i) => (
                    <li key={i.id} className={i.done ? "done" : ""}>
                      <label>
                        <input type="checkbox" checked={i.done} onChange={() => setList((l) => l.map((x) => (x.id === i.id ? { ...x, done: !x.done } : x)))} />
                        <span>
                          {i.amount && <strong>{i.amount} </strong>}
                          {i.text}
                          {i.note && <span className="sale-note"> · sale: {i.note}</span>}
                        </span>
                      </label>
                      <button className="icon-btn remove" aria-label={`Remove ${i.text}`} onClick={() => setList((l) => l.filter((x) => x.id !== i.id))}>
                        ×
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
          <div className="row gap wrap footer-actions">
            <button className="btn" onClick={share}>
              Share list
            </button>
            {doneCount > 0 && (
              <button className="btn" onClick={() => setList((l) => l.filter((i) => !i.done))}>
                Remove checked ({doneCount})
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

// ================================================================== Sheets

function Sheet({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.querySelector("input, textarea, select, button")?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} ref={ref} onClick={(e) => e.stopPropagation()}>
        <div className="row between">
          <h2>{title}</h2>
          <button className="icon-btn" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function PasteSheet({ store, onClose, onSubmit }) {
  const [text, setText] = useState("");
  return (
    <Sheet title={`Paste ${store} ad text`} onClose={onClose}>
      <p className="muted small">Copy the deals from the store's ad page or email and paste them here.</p>
      <textarea rows={9} value={text} onChange={(e) => setText(e.target.value)} placeholder="Chicken breasts $1.99 lb&#10;Buy 1 Get 1 Free cereal…" />
      <button className="btn primary wide" disabled={!text.trim()} onClick={() => onSubmit(text)}>
        Read these deals
      </button>
    </Sheet>
  );
}

function ManualSheet({ stores, onClose, onSubmit }) {
  const [store, setStore] = useState(stores[0]?.name ?? "");
  const [name, setName] = useState("");
  const [priceText, setPriceText] = useState("");
  const [category, setCategory] = useState("other");
  return (
    <Sheet title="Type a deal" onClose={onClose}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim() || !priceText.trim()) return;
          onSubmit(store, { name: name.trim(), priceText: priceText.trim(), size: "", price: null, unit: "", dealType: /bogo|buy 1 get 1|buy one get one/i.test(priceText) ? "bogo" : "sale", regularPriceText: "", category, notes: "" });
        }}
      >
        <label>
          Item
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ground beef" required />
        </label>
        <label>
          Deal
          <input value={priceText} onChange={(e) => setPriceText(e.target.value)} placeholder="$3.99 lb, BOGO, 2 for $5" required />
        </label>
        <label>
          Store
          <select value={store} onChange={(e) => setStore(e.target.value)}>
            {stores.map((s) => (
              <option key={s.name}>{s.name}</option>
            ))}
          </select>
        </label>
        <label>
          Type
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <button className="btn primary wide" type="submit">
          Add deal
        </button>
      </form>
    </Sheet>
  );
}

function CodeSheet({ value, onClose, onSubmit }) {
  const [code, setCode] = useState(value);
  return (
    <Sheet title="Access code" onClose={onClose}>
      <p className="muted small">This app is private. Enter the access code you were given.</p>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(code.trim());
        }}
      >
        <input type="password" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="current-password" aria-label="Access code" />
        <button className="btn primary wide" type="submit">
          Save
        </button>
      </form>
    </Sheet>
  );
}

function SettingsSheet({ stores, setStores, accessCode, setAccessCode, status, onClose, newWeek, eraseAll }) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  return (
    <Sheet title="Settings" onClose={onClose}>
      <h3>My stores</h3>
      <ul className="store-list">
        {stores.map((s) => (
          <li key={s.name} className="row between">
            <span>{s.name}</span>
            <button className="link" onClick={() => setStores((ss) => ss.filter((x) => x.name !== s.name))}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          const n = name.trim();
          if (!n || stores.some((s) => s.name.toLowerCase() === n.toLowerCase())) return;
          const link = /^https:\/\//i.test(url.trim()) ? url.trim() : "";
          setStores((ss) => [...ss, { name: n, adUrl: link }]);
          setName("");
          setUrl("");
        }}
      >
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Store name" aria-label="Store name" maxLength={40} />
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Weekly ad link (https://…), optional" aria-label="Weekly ad link" />
        <div className="row gap wrap">
          <button className="btn" type="submit">
            Add store
          </button>
          <button className="link" type="button" onClick={() => setStores(DEFAULT_STORES)}>
            Reset to Publix, ALDI, Winn-Dixie
          </button>
        </div>
      </form>

      {(status?.accessCode || accessCode) && (
        <>
          <h3>Access code</h3>
          <input type="password" value={accessCode} onChange={(e) => setAccessCode(e.target.value)} aria-label="Access code" autoComplete="current-password" />
        </>
      )}

      <h3>This week</h3>
      <div className="row gap wrap">
        <button className="btn" onClick={newWeek}>
          Start a new week
        </button>
        <button
          className="btn danger"
          onClick={() => {
            if (confirm("Erase all deals, recipes, saved recipes and your list from this phone?")) eraseAll();
          }}
        >
          Erase everything
        </button>
      </div>

      <h3>About</h3>
      <p className="muted small">
        Your deals, recipes and list are saved only on this phone. Ad pictures and the items you pick are sent to the Claude API (Anthropic) to read the deals and write
        recipes; the app doesn't keep them on a server. Deals are read from your own ad pictures, so check prices at the store. This app never copies or sells coupons.
      </p>
      {status?.model && <p className="muted small">AI model: {status.model}</p>}
    </Sheet>
  );
}
