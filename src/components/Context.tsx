import { Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { APP_NAME, APPS, CAPTURES, CARDS } from "../data";
import { capturesFor, type Action, type State } from "../state";
import type { CardId } from "../types";
import { AppIcon, Switch } from "./bits";

interface Props {
  state: State;
  card: CardId | null;
  traced: { id: string; at: number } | null;
  dispatch: (a: Action) => void;
}

export function Context({ state, card, traced, dispatch }: Props) {
  const all = card ? capturesFor(state, card) : [];
  const visible = all.filter((c) => state.apps[c.app]);
  const hidden = all.filter((c) => !state.apps[c.app]);
  const hiddenApps = [...new Set(hidden.map((c) => c.app))];
  const deletedHere = CAPTURES.filter((c) => c.card === card && state.deleted.includes(c.id)).length;

  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!traced) return;
    listRef.current?.querySelector(`[data-capture="${traced.id}"]`)?.scrollIntoView({ block: "nearest" });
  }, [traced]);

  return (
    <div className="context">
      <section>
        <h2>{card ? "Read for this card" : "No card selected"}</h2>
        <p className="sub">{card ? CARDS[card].title : "Pick a card in the queue to see what it's based on."}</p>
        <ul className="captures" ref={listRef}>
          {visible.map((c) => (
            <li
              key={traced?.id === c.id ? `${c.id}-${traced.at}` : c.id} data-capture={c.id}
              data-traced={traced?.id === c.id || undefined}
            >
              <div className="capture-head">
                <AppIcon app={c.app} size={15} />
                <div><b>{c.title}</b><small>{c.when}</small></div>
                <button
                  type="button" className="icon-btn" title="Delete captured context"
                  aria-label={`Delete captured context: ${c.title}`}
                  onClick={() => dispatch({ type: "deleteCapture", id: c.id })}
                ><Trash2 size={15} /></button>
              </div>
              <blockquote>{c.quote}</blockquote>
              <p className="used">Used for: {c.usedFor}</p>
            </li>
          ))}
        </ul>
        {hiddenApps.map((a) => (
          <p className="off-line" key={a}>
            <span>{APP_NAME[a]} is off. Its text isn't used here.</span>
            <button type="button" className="link" onClick={() => dispatch({ type: "toggleApp", app: a })}>Turn on</button>
          </p>
        ))}
        {deletedHere > 0 && (
          <p className="off-line"><span>You deleted {deletedHere === 1 ? "1 item" : `${deletedHere} items`} from this card.</span></p>
        )}
        {card && all.length === 0 && deletedHere === 0 && <p className="off-line">Nothing captured.</p>}
      </section>

      <section>
        <h2>What Opsis can read</h2>
        <p className="sub">Text only. It never records your screen.</p>
        <ul className="apps">
          {APPS.map((a) => (
            <li key={a.id} data-off={!state.apps[a.id] || undefined}>
              <AppIcon app={a.id} />
              <div><b>{a.name}</b><small>{state.apps[a.id] ? a.reads : "Off"}</small></div>
              <Switch
                on={state.apps[a.id]} label={`Let Opsis read ${a.name}`}
                onChange={() => dispatch({ type: "toggleApp", app: a.id })}
              />
            </li>
          ))}
          <li className="sub-row" data-off={!state.apps.calls || undefined}>
            <div><b>Ask before each call</b><small>{state.askBeforeCalls ? "No notes until you say yes" : "Takes notes on every call"}</small></div>
            <Switch on={state.askBeforeCalls} label="Ask before taking notes on each call" onChange={() => dispatch({ type: "toggleAsk" })} />
          </li>
        </ul>
      </section>
    </div>
  );
}
