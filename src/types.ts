export type AppId =
  | "gmail" | "calendar" | "slack" | "linear" | "github"
  | "claude" | "whatsapp" | "sheets" | "calls";

export type CardId = "investor" | "audit" | "bug" | "captable" | "onboarding";
export type View = "queue" | "snoozed" | "done";
export type PanelTab = "checks" | "context";

/** One piece of text Opsis captured from an allowed app. */
export interface Capture {
  id: string;
  card: CardId;
  app: AppId;
  title: string;
  when: string;
  quote: string;
  usedFor: string;
  /** Only looked up once the first send has bounced. */
  afterBounce?: boolean;
}

export type Slot = "tue45" | "tue30" | "thu45";

/**
 * A prepared draft. `{{captureId|text|label}}` marks text that came from a
 * capture, so it can be traced, and withdrawn if that capture goes away.
 */
export interface Draft {
  body: string;
  slot?: Slot;
}

export interface Tweak extends Draft {
  id: string;
  label: string;
}

export interface WorkCard {
  id: CardId;
  kind: string;
  app: AppId;
  /** Apps that must be on for the action itself to run. */
  needs: AppId[];
  title: string;
  why: string;
  destination: string;
  /** Present when the destination is a single editable email address. */
  email?: string;
  subject?: string;
  attachment?: string;
  doIt: string;
  draftLabel: string;
  draft: Draft;
  tweaks: Tweak[];
  running: string;
}

export interface Check {
  text: string;
  ok: boolean;
}

export interface Edit {
  tweak?: string;
  body?: string;
  email?: string;
}

export interface Run {
  id: number;
  card: CardId;
  /** 0 = executing, then one step per revealed check. */
  step: number;
  checks: Check[];
  destination: string;
  body: string;
  reopened: boolean;
}

export type Phase = "executing" | "checking" | "verified" | "attention";
