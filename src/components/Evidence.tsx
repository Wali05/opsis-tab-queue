import { CAP_TABLE, SLOTS } from "../data";
import { currentDraft, isAvailable, type State } from "../state";
import type { CardId } from "../types";

const Gone = () => <span className="gone">Source removed</span>;

/** The facts behind a draft, laid out so they can be checked at a glance. */
export function Evidence({ state, id }: { state: State; id: CardId }) {
  const has = (capture: string) => isAvailable(state, capture);

  if (id === "investor") {
    return (
      <dl className="facts three">
        <div>
          <dt>Activation</dt>
          <dd>{has("p-act") ? <><b>61.7%</b><small>57.2% in November</small></> : <Gone />}</dd>
        </div>
        <div>
          <dt>Net burn</dt>
          <dd>{has("p-burn") ? <><b>$142,400</b><small>$214,300 out, $71,900 in</small></> : <Gone />}</dd>
        </div>
        <div>
          <dt>Runway</dt>
          <dd>{has("p-burn") ? <><b>13 months</b><small>$1,851,200 in cash</small></> : <Gone />}</dd>
        </div>
      </dl>
    );
  }

  if (id === "audit") {
    if (!has("a-cal")) return <div className="facts"><div><dt>Availability</dt><dd><Gone /></dd></div></div>;
    const slot = SLOTS[currentDraft(state, id).slot ?? "tue45"];
    const pct = (h: number) => `${((h - 9) / 4) * 100}%`;
    return (
      <figure className="avail" aria-label={`${slot.day}, ${slot.label}. Free for you, Kiran and Hanne.`}>
        <figcaption><b>{slot.day}, {slot.label}</b><span>Shaded time is busy</span></figcaption>
        <div className="avail-grid" aria-hidden="true">
          <div className="avail-slot-layer">
            <span className="avail-slot" style={{ left: pct(slot.from), width: `${((slot.to - slot.from) / 4) * 100}%` }} />
          </div>
          {Object.entries(slot.busy).map(([who, blocks]) => (
            <div className="avail-row" key={who}>
              <span>{who}</span>
              <div>
                {blocks.map(([a, b]) => (
                  <i key={a} style={{ left: pct(a), width: `${((b - a) / 4) * 100}%` }} />
                ))}
              </div>
            </div>
          ))}
          <div className="avail-row hours">
            <span />
            <div>{[9, 10, 11, 12].map((h) => <em key={h} style={{ left: pct(h) }}>{h} {h < 12 ? "AM" : "PM"}</em>)}</div>
          </div>
        </div>
      </figure>
    );
  }

  if (id === "bug") {
    return (
      <dl className="facts rows">
        <div><dt>Repo</dt><dd>{has("b-repo") ? <><code>~/code/billing-service</code><small>not billing-web, which has no print code</small></> : <Gone />}</dd></div>
        <div><dt>Branch</dt><dd><code>fix/double-print</code><small>new</small></dd></div>
        <div><dt>Failing test</dt><dd>{has("b-ticket") ? <code>tests/print-queue.test.ts</code> : <Gone />}</dd></div>
      </dl>
    );
  }

  if (id === "captable") {
    if (!has("t-cap")) return <div className="facts"><div><dt>Cap table</dt><dd><Gone /></dd></div></div>;
    return (
      <table className="cap">
        <thead><tr><th>Fully diluted</th><th>Today</th><th>After $3M at $15M post</th></tr></thead>
        <tbody>
          {CAP_TABLE.map((r) => (
            <tr key={r.name} className={r.name === "Teo" ? "is-key" : undefined}>
              <th scope="row">{r.name}</th>
              <td>{r.before ? `${r.before.toFixed(2)}%` : "None"}</td>
              <td>{r.after.toFixed(2)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return null;
}
