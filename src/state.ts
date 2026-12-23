import { APP_NAME, CAPTURES, CARDS, INITIAL_QUEUE, NEW_ADDRESS, OLD_ADDRESS, SLOTS } from "./data";
import type { AppId, Capture, CardId, Check, Draft, Edit, Phase, Run } from "./types";

export interface Snoozed {
  card: CardId;
  condition: string;
}

export interface State {
  queue: CardId[];
  active: CardId | null;
  snoozed: Snoozed[];
  dismissed: CardId[];
  edits: Partial<Record<CardId, Edit>>;
  runs: Run[];
  apps: Record<AppId, boolean>;
  deleted: string[];
  askBeforeCalls: boolean;
  bounced: string[];
  /** Why a card came back to the queue. */
  returned: Partial<Record<CardId, string>>;
  toast: { text: string; restore?: { card: CardId; index: number } } | null;
}

export type Action =
  | { type: "select"; card: CardId }
  | { type: "execute"; card: CardId; runId: number }
  | { type: "tick"; runId: number }
  | { type: "edit"; card: CardId; edit: Edit | undefined }
  | { type: "snooze"; card: CardId; condition: string }
  | { type: "unsnooze"; card: CardId; note: string }
  | { type: "dismiss"; card: CardId }
  | { type: "undo" }
  | { type: "restoreDismissed" }
  | { type: "reopen"; runId: number }
  | { type: "toggleApp"; app: AppId }
  | { type: "deleteCapture"; id: string }
  | { type: "toggleAsk" }
  | { type: "closeToast" }
  | { type: "reset" };

export const initialState: State = {
  queue: INITIAL_QUEUE,
  active: INITIAL_QUEUE[0] ?? null,
  snoozed: [],
  dismissed: [],
  edits: {},
  runs: [],
  apps: {
    gmail: true, calendar: true, slack: true, linear: true, github: true,
    claude: true, whatsapp: true, sheets: true, calls: true,
  },
  deleted: [],
  askBeforeCalls: true,
  bounced: [],
  returned: {},
  toast: null,
};

/* ---------- Drafts and their sources ---------- */

export interface Segment {
  text: string;
  capture?: string;
  gone?: boolean;
}

const TOKEN = /\{\{([\w-]+)\|([^|]*)\|([^}]*)\}\}/g;
const GAP = /\[removed: [^\]\n]*\]/;

export function isAvailable(state: State, captureId: string): boolean {
  const c = CAPTURES.find((x) => x.id === captureId);
  return !!c && state.apps[c.app] && !state.deleted.includes(captureId);
}

/** Splits a template into plain and sourced text. Unavailable sources leave a visible gap. */
export function segments(state: State, template: string): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  for (const m of template.matchAll(TOKEN)) {
    const [whole, id = "", text = "", label = ""] = m;
    if (m.index > last) out.push({ text: template.slice(last, m.index) });
    out.push(isAvailable(state, id) ? { text, capture: id } : { text: `[removed: ${label}]`, capture: id, gone: true });
    last = m.index + whole.length;
  }
  if (last < template.length) out.push({ text: template.slice(last) });
  return out;
}

export function currentDraft(state: State, id: CardId): Draft {
  const card = CARDS[id];
  const tweak = state.edits[id]?.tweak;
  return card.tweaks.find((t) => t.id === tweak) ?? card.draft;
}

export function bodyText(state: State, id: CardId): string {
  return state.edits[id]?.body ?? segments(state, currentDraft(state, id).body).map((s) => s.text).join("");
}

export function emailFor(state: State, id: CardId): string | undefined {
  return state.edits[id]?.email ?? CARDS[id].email;
}

/** Captures that belong to a card right now, including ones hidden by a switched-off app. */
export function capturesFor(state: State, id: CardId): Capture[] {
  return CAPTURES.filter(
    (c) => c.card === id && !state.deleted.includes(c.id) && (!c.afterBounce || state.bounced.length > 0),
  );
}

export interface Hold {
  text: string;
  fix: { kind: "enable"; app: AppId; label: string } | { kind: "edit"; label: string };
}

/** The reason Tab must not go through yet, if there is one. */
export function holdFor(state: State, id: CardId): Hold | null {
  const off = CARDS[id].needs.find((a) => !state.apps[a]);
  if (off) {
    return {
      text: `${APP_NAME[off]} is off, so Opsis can't do this one.`,
      fix: { kind: "enable", app: off, label: `Turn on ${APP_NAME[off]}` },
    };
  }
  const email = emailFor(state, id);
  if (email !== undefined) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return { text: "The address isn't complete.", fix: { kind: "edit", label: "Fix address" } };
    }
    if (state.bounced.includes(email.trim().toLowerCase())) {
      return { text: "This address already bounced.", fix: { kind: "edit", label: "Change address" } };
    }
  }
  const body = bodyText(state, id);
  if (!body.trim()) return { text: "The draft is empty.", fix: { kind: "edit", label: "Write it" } };
  if (GAP.test(body)) {
    return {
      text: "A source is gone, so part of this draft is blank.",
      fix: { kind: "edit", label: "Fill it in" },
    };
  }
  return null;
}

/* ---------- Verification ---------- */

function checksFor(state: State, id: CardId): Check[] {
  const ok = (text: string): Check => ({ text, ok: true });
  switch (id) {
    case "investor":
      return [
        ok("Gmail message ID 19b4c07e is in Sent"),
        ok("Your reply is the latest message in the thread"),
        ok("No bounce notice in the inbox"),
      ];
    case "audit": {
      const slot = SLOTS[currentDraft(state, id).slot ?? "tue45"];
      return [
        ok(`Calendar server accepted the invite for ${slot.day}, ${slot.label}`),
        ok("Hanne, Kiran and you are on the event"),
        ok("Reply is in the “Audit kickoff” thread"),
      ];
    }
    case "bug":
      return [
        ok("Claude Code session is running in ~/code/billing-service"),
        ok("Session is on branch fix/double-print"),
        ok("Target test was found, and fails as expected"),
      ];
    case "captable":
      return [ok("Slack returned a message ID for the DM with Teo"), ok("Posted text matches the draft")];
    case "onboarding": {
      const bad = emailFor(state, id)?.trim().toLowerCase() === OLD_ADDRESS;
      return [
        ok("Gmail message is in Sent"),
        ok("Onboarding guide is attached (PDF, 2.4 MB)"),
        bad
          ? { text: "Bounce notice arrived: 550 5.1.1, mailbox doesn't exist", ok: false }
          : ok("No bounce notice in the inbox"),
      ];
    }
  }
}

export function phaseOf(run: Run): Phase {
  if (run.step === 0) return "executing";
  if (run.step <= run.checks.length) return "checking";
  return run.checks.every((c) => c.ok) ? "verified" : "attention";
}

export const ticksFor = (id: CardId): number => (id === "captable" ? 2 : 3) + 1;

/** An address Opsis can suggest after the bounce, if it may still read the chat it came from. */
export function suggestedAddress(state: State): string | null {
  return isAvailable(state, "o-wa") ? NEW_ADDRESS : null;
}

/* ---------- Reducer ---------- */

function leaveQueue(state: State, card: CardId): Pick<State, "queue" | "active"> & { index: number } {
  const index = state.queue.indexOf(card);
  const queue = state.queue.filter((c) => c !== card);
  const active = state.active === card ? (queue[index] ?? queue[0] ?? null) : state.active;
  return { queue, active, index };
}

function enterQueue(state: State, card: CardId, index = 0): Pick<State, "queue" | "active"> {
  const queue = state.queue.filter((c) => c !== card);
  queue.splice(index, 0, card);
  return { queue, active: card };
}

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "select":
      return { ...state, active: action.card };

    case "execute": {
      const { card, runId } = action;
      if (!state.queue.includes(card) || holdFor(state, card)) return state;
      const { queue, active } = leaveQueue(state, card);
      const run: Run = {
        id: runId, card, step: 0, reopened: false,
        checks: checksFor(state, card),
        destination: emailFor(state, card) ?? CARDS[card].destination,
        body: bodyText(state, card),
      };
      return { ...state, queue, active, runs: [run, ...state.runs], toast: null };
    }

    case "tick": {
      const run = state.runs.find((r) => r.id === action.runId);
      if (!run) return state;
      const next = { ...run, step: run.step + 1 };
      return {
        ...state,
        runs: state.runs.map((r) => (r === run ? next : r)),
        bounced: phaseOf(next) === "attention" ? [...state.bounced, next.destination.trim().toLowerCase()] : state.bounced,
      };
    }

    case "edit":
      return { ...state, edits: { ...state.edits, [action.card]: action.edit } };

    case "snooze": {
      const { queue, active, index } = leaveQueue(state, action.card);
      return {
        ...state, queue, active,
        snoozed: [{ card: action.card, condition: action.condition }, ...state.snoozed],
        toast: { text: `Snoozed: ${action.condition}`, restore: { card: action.card, index } },
      };
    }

    case "unsnooze":
      return {
        ...state,
        ...enterQueue(state, action.card),
        snoozed: state.snoozed.filter((s) => s.card !== action.card),
        returned: { ...state.returned, [action.card]: action.note },
        toast: null,
      };

    case "dismiss": {
      const { queue, active, index } = leaveQueue(state, action.card);
      return {
        ...state, queue, active,
        dismissed: [...state.dismissed, action.card],
        toast: { text: `Dismissed: ${CARDS[action.card].title}`, restore: { card: action.card, index } },
      };
    }

    case "undo": {
      const r = state.toast?.restore;
      if (!r) return state;
      return {
        ...state,
        ...enterQueue(state, r.card, r.index),
        snoozed: state.snoozed.filter((s) => s.card !== r.card),
        dismissed: state.dismissed.filter((c) => c !== r.card),
        toast: null,
      };
    }

    case "restoreDismissed":
      return {
        ...state,
        queue: [...state.queue, ...state.dismissed],
        active: state.active ?? state.dismissed[0] ?? null,
        dismissed: [],
        toast: null,
      };

    case "reopen": {
      const run = state.runs.find((r) => r.id === action.runId);
      if (!run || run.reopened) return state;
      const address = suggestedAddress(state);
      return {
        ...state,
        ...enterQueue(state, run.card),
        runs: state.runs.map((r) => (r === run ? { ...r, reopened: true } : r)),
        edits: address ? { ...state.edits, [run.card]: { ...state.edits[run.card], email: address } } : state.edits,
        returned: {
          ...state.returned,
          [run.card]: address
            ? `${run.destination} bounced. Opsis swapped in the address Odette sent on WhatsApp.`
            : `${run.destination} bounced. No other address in the apps Opsis can read.`,
        },
        toast: null,
      };
    }

    case "toggleApp":
      return { ...state, apps: { ...state.apps, [action.app]: !state.apps[action.app] } };

    case "deleteCapture":
      return { ...state, deleted: [...state.deleted, action.id] };

    case "toggleAsk":
      return { ...state, askBeforeCalls: !state.askBeforeCalls };

    case "closeToast":
      return { ...state, toast: null };

    case "reset":
      return initialState;
  }
}
