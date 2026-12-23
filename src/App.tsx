import { CircleAlert, RotateCcw, X } from "lucide-react";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { AppIcon, Key } from "./components/bits";
import { Card } from "./components/Card";
import { Context } from "./components/Context";
import { RailEmpty, RunItem } from "./components/RunItem";
import { CARDS, TODAY } from "./data";
import { holdFor, initialState, phaseOf, reducer, suggestedAddress, ticksFor } from "./state";
import type { CardId, Edit, PanelTab, View } from "./types";

const EXECUTE_MS = 900;
const CHECK_MS = 650;
/** Ignores a second Tab that lands before the next card has been seen. */
const TAB_GUARD_MS = 350;

export function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [view, setView] = useState<View>("queue");
  const [panel, setPanel] = useState<PanelTab>("checks");
  const [editing, setEditing] = useState<{ card: CardId; before: Edit | undefined } | null>(null);
  const [laterOpen, setLaterOpen] = useState(false);
  const [nudge, setNudge] = useState(0);
  const [traced, setTraced] = useState<{ id: string; at: number } | null>(null);

  const cardRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const runId = useRef(0);
  const lastTab = useRef(0);

  const active = state.active;
  const isEditing = !!active && editing?.card === active;
  const troubled = state.runs.find((r) => phaseOf(r) === "attention" && !r.reopened);
  const working = state.runs.filter((r) => ["executing", "checking"].includes(phaseOf(r))).length;

  const focusCard = useCallback(() => {
    requestAnimationFrame(() => cardRef.current?.focus({ preventScroll: true }));
  }, []);

  // A new card always starts from a clean slate.
  useEffect(() => {
    setLaterOpen(false);
    setNudge(0);
    setTraced(null);
  }, [active]);

  const doIt = () => {
    if (!active) return;
    if (holdFor(state, active)) {
      setNudge((n) => n + 1);
      return;
    }
    const now = performance.now();
    if (now - lastTab.current < TAB_GUARD_MS) return;
    lastTab.current = now;
    const id = ++runId.current;
    dispatch({ type: "execute", card: active, runId: id });
    for (let i = 0; i < ticksFor(active); i++) {
      window.setTimeout(() => dispatch({ type: "tick", runId: id }), EXECUTE_MS + i * CHECK_MS);
    }
    setEditing(null);
    setPanel("checks");
    focusCard();
  };

  const startEdit = () => {
    if (!active) return;
    setLaterOpen(false);
    setEditing({ card: active, before: state.edits[active] });
  };
  const saveEdit = () => {
    setEditing(null);
    focusCard();
  };
  const cancelEdit = () => {
    if (editing) dispatch({ type: "edit", card: editing.card, edit: editing.before });
    setEditing(null);
    focusCard();
  };
  const closeLater = useCallback(() => setLaterOpen(false), []);
  const snooze = (condition: string) => {
    if (active) dispatch({ type: "snooze", card: active, condition });
    focusCard();
  };
  const dismiss = () => {
    if (active) dispatch({ type: "dismiss", card: active });
    focusCard();
  };
  const select = (card: CardId) => {
    if (isEditing) setEditing(null);
    dispatch({ type: "select", card });
    focusCard();
  };
  const showQueue = () => {
    setView("queue");
    focusCard();
  };
  const reopen = (id: number) => {
    setEditing(null);
    dispatch({ type: "reopen", runId: id });
    showQueue();
  };
  const unsnooze = (card: CardId, note: string) => {
    dispatch({ type: "unsnooze", card, note });
    showQueue();
  };
  const undo = () => {
    dispatch({ type: "undo" });
    showQueue();
  };
  const reset = () => {
    setEditing(null);
    setLaterOpen(false);
    setPanel("checks");
    setTraced(null);
    dispatch({ type: "reset" });
    showQueue();
  };
  const openPanel = (tab: PanelTab) => {
    setPanel(tab);
    requestAnimationFrame(() => {
      const el = panelRef.current;
      el?.focus({ preventScroll: true });
      if (window.matchMedia("(max-width: 979px)").matches) el?.scrollIntoView({ block: "start" });
    });
  };
  const trace = (capture: string | null) => {
    setPanel("context");
    setTraced(capture ? { id: capture, at: Date.now() } : null);
    if (window.matchMedia("(max-width: 979px)").matches) {
      requestAnimationFrame(() => panelRef.current?.scrollIntoView({ block: "start" }));
    }
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.isComposing) return;
    const t = e.target instanceof Element ? e.target : document.body;
    const typing = !!t.closest("input, textarea, select");
    const mod = e.metaKey || e.ctrlKey;
    const key = e.key.toLowerCase();
    const take = (fn: () => void) => {
      e.preventDefault();
      if (!e.repeat) fn();
    };

    if (view === "queue" && isEditing && !t.closest("[data-panel], [data-topbar], [data-toast]")) {
      if (key === "escape") take(cancelEdit);
      else if (key === "enter" && mod) take(saveEdit);
      return;
    }
    if (laterOpen) {
      if (key === "escape") take(() => { closeLater(); focusCard(); });
      return;
    }
    if (typing || e.altKey) return;
    if (mod && key === "z" && state.toast?.restore) return take(undo);
    if (!mod && key === "c") return take(() => openPanel("context"));
    if (!mod && key === "v") return take(() => openPanel("checks"));

    // Outside the deck, Tab, Space and Esc keep their normal meaning.
    if (t.closest("[data-panel]")) {
      if (key === "escape") take(focusCard);
      return;
    }
    if (t.closest("[data-topbar], [data-toast]") || view !== "queue" || !active || isEditing) return;

    if (key === "tab" && !e.shiftKey && !mod) return take(doIt);
    if (key === " " && !t.closest("button, a")) return take(startEdit);
    if (key === "l" && !e.shiftKey) return take(() => setLaterOpen(true));
    if (key === "escape") return take(dismiss);
    if (!mod && (key === "j" || key === "k")) {
      const i = state.queue.indexOf(active) + (key === "j" ? 1 : -1);
      const next = state.queue[(i + state.queue.length) % state.queue.length];
      if (next) take(() => select(next));
    }
  };
  const onKeyRef = useRef(onKey);
  useEffect(() => { onKeyRef.current = onKey; });
  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKeyRef.current(e);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  const views: { id: View; label: string; count: number }[] = [
    { id: "queue", label: "Queue", count: state.queue.length },
    { id: "snoozed", label: "Snoozed", count: state.snoozed.length },
    { id: "done", label: "Done", count: state.runs.length },
  ];
  const latest = state.runs[0];
  const upNext = state.queue.filter((c) => c !== active);

  return (
    <div
      className="app"
      // After a mouse click, hand the keyboard back to the deck instead of leaving focus on the button.
      onClickCapture={(e) => {
        if (e.detail > 0) (e.target as Element).closest<HTMLElement>("button")?.blur();
      }}
    >
      <header className="topbar" data-topbar>
        <div className="brand">
          <img src="./icon.svg" alt="" width="24" height="24" />
          <span>Opsis</span>
        </div>
        <nav className="views" aria-label="Views">
          {views.map((v) => (
            <button
              key={v.id} type="button" aria-current={view === v.id ? "page" : undefined}
              onClick={() => (v.id === "queue" ? showQueue() : setView(v.id))}
            >{v.label}{v.id === "done" && working > 0 ? <span className="spinner" aria-label="Checking" /> : <span>{v.count}</span>}</button>
          ))}
        </nav>
        <div className="topbar-end">
          <span className="sample">Sample data, {TODAY}</span>
          <button type="button" className="btn quiet" onClick={reset}><RotateCcw size={14} aria-hidden="true" />Reset demo</button>
        </div>
      </header>

      <div className="workspace">
        <main data-deck>
          {troubled && view === "queue" && (
            <div className="alert" role="alert">
              <CircleAlert size={18} aria-hidden="true" />
              <p><b>Your email to Odette bounced.</b> {suggestedAddress(state) ? "Opsis found a newer address." : "The mailbox doesn't exist."}</p>
              <button type="button" className="btn" onClick={() => reopen(troubled.id)}>Reopen card</button>
            </div>
          )}

          {view === "queue" && active && (
            <>
              <Card
                key={active} ref={cardRef} state={state} id={active}
                editing={isEditing} laterOpen={laterOpen} nudge={nudge} dispatch={dispatch}
                onDo={doIt} onEdit={startEdit} onSave={saveEdit} onCancel={cancelEdit}
                onLater={() => setLaterOpen((o) => !o)} onCloseLater={closeLater}
                onSnooze={snooze} onDismiss={dismiss} onTrace={trace}
              />
              {upNext.length > 0 && (
                <section className="next">
                  <h2>Also ready<span><Key>J</Key><Key>K</Key> to switch</span></h2>
                  <ul>
                    {upNext.map((c) => (
                      <li key={c}>
                        <button type="button" onClick={() => select(c)}>
                          <AppIcon app={CARDS[c].app} /><span>{CARDS[c].title}</span><small>{CARDS[c].kind}</small>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}

          {view === "queue" && !active && (
            <div className="empty">
              <h1>{working ? "Checking the last of it" : troubled ? "One thing needs you" : "That's everything for now"}</h1>
              <p>
                {troubled ? "Everything else in the queue is handled."
                  : state.snoozed.length ? `${state.snoozed.length === 1 ? "1 card is" : `${state.snoozed.length} cards are`} snoozed and will come back on its condition.`
                  : "New cards appear here when Opsis finds work it can prepare."}
              </p>
              <div className="empty-actions">
                {state.dismissed.length > 0 && (
                  <button type="button" className="btn" onClick={() => { dispatch({ type: "restoreDismissed" }); focusCard(); }}>
                    Restore dismissed ({state.dismissed.length})
                  </button>
                )}
                <button type="button" className="btn" onClick={reset}>Reset demo</button>
              </div>
            </div>
          )}

          {view === "snoozed" && (
            <section className="listing">
              <h1>Snoozed</h1>
              {state.snoozed.length === 0 ? <p className="sub">Nothing snoozed. Press <Key>L</Key> on a card to set when it comes back.</p> : (
                <ul className="snoozed">
                  {state.snoozed.map((s) => (
                    <li key={s.card}>
                      <AppIcon app={CARDS[s.card].app} />
                      <div><b>{CARDS[s.card].title}</b><small>{s.condition}</small></div>
                      <button type="button" className="btn" onClick={() => unsnooze(s.card, `Back because your condition was met: ${s.condition}.`)}>Simulate condition</button>
                      <button type="button" className="btn" onClick={() => unsnooze(s.card, "You brought this back early.")}>Bring back now</button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {view === "done" && (
            <section className="listing">
              <h1>Done</h1>
              {state.runs.length === 0 ? <p className="sub">Nothing done yet. Cards you press <Key>Tab</Key> on land here with a copy of what went out.</p> : (
                <ul className="runs">
                  {state.runs.map((r) => <RunItem key={r.id} state={state} run={r} showContent onReopen={reopen} />)}
                </ul>
              )}
            </section>
          )}
        </main>

        <aside className="panel" data-panel ref={panelRef} tabIndex={-1} aria-label={panel === "checks" ? "Verification" : "Context and privacy"}>
          <div className="panel-tabs">
            <button type="button" aria-pressed={panel === "checks"} onClick={() => setPanel("checks")}>
              Verification{working > 0 ? <span className="spinner" aria-hidden="true" /> : <Key>V</Key>}
            </button>
            <button type="button" aria-pressed={panel === "context"} onClick={() => setPanel("context")}>Context and privacy<Key>C</Key></button>
          </div>
          <div className="panel-body">
            {panel === "context" ? (
              <Context state={state} card={view === "queue" ? active : null} traced={traced} dispatch={dispatch} />
            ) : state.runs.length === 0 ? <RailEmpty /> : (
              <ul className="runs">
                {state.runs.map((r) => <RunItem key={r.id} state={state} run={r} onReopen={reopen} />)}
              </ul>
            )}
          </div>
        </aside>
      </div>

      {state.toast && (
        <div className="toast" data-toast role="status">
          <span>{state.toast.text}</span>
          {state.toast.restore && <button type="button" onClick={undo}>Undo<Key>⌘ Z</Key></button>}
          <button type="button" aria-label="Close" onClick={() => dispatch({ type: "closeToast" })}><X size={15} /></button>
        </div>
      )}
      <p className="sr" aria-live="polite">
        {latest && phaseOf(latest) === "verified" ? `Verified: ${CARDS[latest.card].title}` : ""}
      </p>
    </div>
  );
}
