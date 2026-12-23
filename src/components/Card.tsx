import { CircleAlert, Paperclip, Undo2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type Ref } from "react";
import { CARDS } from "../data";
import {
  bodyText, capturesFor, currentDraft, emailFor, holdFor, segments, type Action, type State,
} from "../state";
import type { CardId, Edit } from "../types";
import { AppIcon, Key } from "./bits";
import { Evidence } from "./Evidence";

interface Props {
  state: State;
  id: CardId;
  editing: boolean;
  laterOpen: boolean;
  nudge: number;
  ref: Ref<HTMLElement>;
  dispatch: (a: Action) => void;
  onDo: () => void;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  onLater: () => void;
  onCloseLater: () => void;
  onSnooze: (condition: string) => void;
  onDismiss: () => void;
  onTrace: (capture: string | null) => void;
}

export function Card(p: Props) {
  const { state, id, editing } = p;
  const card = CARDS[id];
  const edit = state.edits[id];
  const email = emailFor(state, id);
  const hold = holdFor(state, id);
  const sources = capturesFor(state, id).filter((c) => state.apps[c.app]).length;
  const template = currentDraft(state, id).body;
  const lostSource = edit?.body !== undefined && segments(state, template).some((s) => s.gone);
  const note = state.returned[id];
  const setEdit = (patch: Edit) => p.dispatch({ type: "edit", card: id, edit: { ...edit, ...patch } });

  const textRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (!editing) return;
    const el = textRef.current;
    el?.focus({ preventScroll: true });
    el?.setSelectionRange(el.value.length, el.value.length);
  }, [editing]);

  return (
    <article className="card" ref={p.ref} tabIndex={0} aria-label={`${card.title}. ${card.kind}.`}>
      <header className="card-head">
        <span className="card-kind"><AppIcon app={card.app} />{card.kind}</span>
        <button type="button" className="link" onClick={() => p.onTrace(null)}>
          {sources === 1 ? "1 source" : `${sources} sources`}
        </button>
      </header>

      <div className="card-main">
        <h1>{card.title}</h1>
        <p className="why">
          {segments(state, card.why).map((s, i) =>
            s.gone ? <span key={i} className="gone">{s.text.slice(1, -1)}</span> : <span key={i}>{s.text}</span>,
          )}
        </p>
        {note && <p className="note"><Undo2 size={15} aria-hidden="true" />{note}</p>}

        <Evidence state={state} id={id} />

        <section className={editing ? "draft is-editing" : "draft"} aria-label={card.draftLabel}>
          <div className="draft-head">
            {email === undefined ? (
              <span className="draft-to"><i>{id === "bug" ? "For" : "To"}</i>{card.destination}</span>
            ) : editing ? (
              <label className="draft-to">
                <i>To</i>
                <input
                  type="email" value={email} spellCheck={false} autoComplete="off"
                  onChange={(e) => setEdit({ email: e.target.value })}
                />
              </label>
            ) : (
              <span className="draft-to"><i>To</i>{email}</span>
            )}
            {!editing && edit?.body !== undefined && <span className="edited">Edited by you</span>}
            {!editing && edit?.body === undefined && edit?.tweak && (
              <span className="edited">{card.tweaks.find((t) => t.id === edit.tweak)?.label}</span>
            )}
          </div>

          {editing ? (
            <textarea
              ref={textRef} aria-label={card.draftLabel} value={bodyText(state, id)}
              onChange={(e) => setEdit({ body: e.target.value })}
            />
          ) : (
            <div className="draft-body" key={edit?.tweak ?? "original"}>
              {edit?.body ?? segments(state, template).map((s, i) =>
                s.capture ? (
                  <span
                    key={i} className={s.gone ? "gone" : "sourced"}
                    title={s.gone ? undefined : "Show source"}
                    onClick={s.gone ? undefined : () => p.onTrace(s.capture ?? null)}
                  >{s.text}</span>
                ) : <span key={i}>{s.text}</span>,
              )}
            </div>
          )}

          {card.attachment && (
            <span className="attachment"><Paperclip size={14} aria-hidden="true" />{card.attachment}<small>2.4 MB</small></span>
          )}
        </section>

        {lostSource && (
          <p className="hint">You edited this draft, so your wording stayed. It may still use a source you've since removed.</p>
        )}
      </div>

      {editing ? (
        <div className="bar edit-bar">
          <div className="tweaks" role="group" aria-label="Quick changes">
            {[{ id: undefined, label: "Original" }, ...card.tweaks].map((t) => (
              <button
                key={t.label} type="button" className="chip"
                aria-pressed={edit?.body === undefined && edit?.tweak === t.id}
                onClick={() => setEdit({ tweak: t.id, body: undefined })}
              >{t.label}</button>
            ))}
          </div>
          <div className="edit-actions">
            <button type="button" className="btn" onClick={p.onCancel}><Key>Esc</Key>Cancel</button>
            <button type="button" className="btn primary" onClick={p.onSave}><Key>⌘ ↵</Key>Keep changes</button>
          </div>
        </div>
      ) : (
        <div className="bar">
          {hold && (
            <div className="hold" key={p.nudge} data-nudge={p.nudge > 0 || undefined} role="status">
              <CircleAlert size={16} aria-hidden="true" />
              <span>{hold.text}</span>
              <button
                type="button" className="link"
                onClick={() => hold.fix.kind === "enable" ? p.dispatch({ type: "toggleApp", app: hold.fix.app }) : p.onEdit()}
              >{hold.fix.label}</button>
            </div>
          )}
          <div className="actions">
            <button type="button" className="btn primary" aria-disabled={!!hold} onClick={p.onDo}><Key>Tab</Key>{card.doIt}</button>
            <button type="button" className="btn" onClick={p.onEdit}><Key>Space</Key>Change it</button>
            <div className="later-anchor">
              <button type="button" className="btn" aria-expanded={p.laterOpen} aria-haspopup="dialog" data-later-toggle onClick={p.onLater}><Key>L</Key>Later</button>
              {p.laterOpen && <LaterPicker onClose={p.onCloseLater} onPick={p.onSnooze} />}
            </div>
            <button type="button" className="btn" onClick={p.onDismiss}><Key>Esc</Key>Not this</button>
          </div>
        </div>
      )}
    </article>
  );
}

function LaterPicker({ onPick, onClose }: { onPick: (c: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [custom, setCustom] = useState("");

  useEffect(() => {
    ref.current?.querySelector("button")?.focus({ preventScroll: true });
    const outside = (e: PointerEvent) => {
      const t = e.target as Element;
      if (!ref.current?.contains(t) && !t.closest("[data-later-toggle]")) onClose();
    };
    window.addEventListener("pointerdown", outside);
    return () => window.removeEventListener("pointerdown", outside);
  }, [onClose]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (custom.trim()) onPick(custom.trim());
  };

  return (
    <div className="later" role="dialog" aria-label="Bring this back" ref={ref}>
      <p>Bring this back</p>
      <button type="button" onClick={() => onPick("After Kiran replies")}>After Kiran replies</button>
      <button type="button" onClick={() => onPick("Tomorrow 9:00 AM")}>Tomorrow 9:00 AM<small>Thu 24 Dec</small></button>
      <form onSubmit={submit}>
        <input
          value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={60}
          placeholder="When the tests pass" aria-label="Your own condition"
        />
        <button type="submit" className="btn" disabled={!custom.trim()}>Set</button>
      </form>
    </div>
  );
}
