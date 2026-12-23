import { Check, CircleAlert, CircleCheck, X } from "lucide-react";
import { CARDS } from "../data";
import { phaseOf, suggestedAddress, type State } from "../state";
import type { Phase, Run } from "../types";
import { Key } from "./bits";

const PHASE_LABEL: Record<Phase, string> = {
  executing: "Executing", checking: "Checking delivery", verified: "Verified", attention: "Needs attention",
};

interface Props {
  state: State;
  run: Run;
  showContent?: boolean;
  onReopen: (runId: number) => void;
}

export function RunItem({ state, run, showContent, onReopen }: Props) {
  const card = CARDS[run.card];
  const phase = phaseOf(run);
  const working = phase === "executing" || phase === "checking";
  const label = phase === "checking" && run.card === "bug" ? "Checking the session"
    : phase === "verified" && run.card === "bug" ? "Verified: started" : PHASE_LABEL[phase];
  const shown = run.checks.slice(0, Math.max(0, run.step - 1));
  const address = suggestedAddress(state);
  const resent = state.runs.some((r) => r.card === run.card && r.id > run.id && phaseOf(r) === "verified");

  return (
    <li className="run" data-phase={phase}>
      <div className="run-head">
        <span className="run-mark" aria-hidden="true">
          {working ? <span className="spinner" /> : phase === "verified" ? <CircleCheck size={18} /> : <CircleAlert size={18} />}
        </span>
        <div>
          <h3>{card.title}</h3>
          <p className="run-phase">{phase === "executing" ? card.running : label}</p>
        </div>
      </div>
      <span className="run-progress" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <i key={i} data-on={i === 0 || (i === 1 && run.step > 0) || (i === 2 && !working) || undefined} />
        ))}
      </span>
      {shown.length > 0 && (
        <ul className="checks">
          {shown.map((c) => (
            <li key={c.text} data-ok={c.ok}>
              {c.ok ? <Check size={14} aria-label="Passed" /> : <X size={14} aria-label="Failed" />}
              <span>{c.text}</span>
            </li>
          ))}
        </ul>
      )}
      {phase === "attention" && (
        <div className="recovery">
          {run.reopened ? <p>{resent ? "Sent again and verified." : "You reopened this card."}</p> : (
            <>
              <p>
                Odette never got this. {address
                  ? <>On WhatsApp yesterday they gave a new address: <b>{address}</b></>
                  : "Opsis found no other address in the apps it can read."}
              </p>
              <button type="button" className="btn primary" onClick={() => onReopen(run.id)}>
                {address ? "Reopen with new address" : "Reopen card"}
              </button>
            </>
          )}
        </div>
      )}
      {showContent && !working && (
        <details className="sent">
          <summary>{phase === "verified" ? "What went out" : "What Opsis tried to send"}</summary>
          <p><i>To</i> {run.destination}</p>
          <div>{run.body}</div>
        </details>
      )}
    </li>
  );
}

export function RailEmpty() {
  return (
    <div className="rail-empty">
      <p><b>Nothing sent yet</b></p>
      <p>Press <Key>Tab</Key> on a card. Opsis does it, then checks here that it went through.</p>
    </div>
  );
}
