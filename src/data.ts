import type { AppId, Capture, CardId, Slot, WorkCard } from "./types";

// Everything in this file is fictional sample data, frozen at 23 Dec 2026.

export const TODAY = "Wed 23 Dec 2026";

export const APPS: { id: AppId; name: string; reads: string }[] = [
  { id: "gmail", name: "Gmail", reads: "Threads you open or receive" },
  { id: "calendar", name: "Google Calendar", reads: "Events and free time" },
  { id: "slack", name: "Slack", reads: "Channels and DMs you're in" },
  { id: "linear", name: "Linear", reads: "Tickets assigned to your team" },
  { id: "github", name: "GitHub", reads: "Issues and pull requests" },
  { id: "claude", name: "Claude Code", reads: "Sessions and repo names" },
  { id: "whatsapp", name: "WhatsApp", reads: "Chats you open" },
  { id: "sheets", name: "Google Sheets", reads: "Sheets you open" },
  { id: "calls", name: "Call notes", reads: "Transcripts of calls you agree to" },
];

export const APP_NAME = Object.fromEntries(APPS.map((a) => [a.id, a.name])) as Record<AppId, string>;

export const OLD_ADDRESS = "odette@fennimoor.example";
export const NEW_ADDRESS = "odette.vance@fennimoor.example";

export const CAPTURES: Capture[] = [
  {
    id: "p-mail", card: "investor", app: "gmail", title: "Priya Raman, “December numbers”", when: "Tue 22 Dec, 4:12 PM",
    quote: "Could you send December activation and burn before our partner meeting on Monday?",
    usedFor: "What Priya asked for, and by when",
  },
  {
    id: "p-act", card: "investor", app: "sheets", title: "Metrics 2026, tab “Activation”", when: "Updated Tue 22 Dec",
    quote: "Dec 1 to 22: 668 signups, 412 finished setup (61.7%). Nov: 666 signups, 381 finished setup (57.2%).",
    usedFor: "Activation figure",
  },
  {
    id: "p-burn", card: "investor", app: "sheets", title: "Metrics 2026, tab “Cash”", when: "Updated Wed 23 Dec",
    quote: "Dec forecast: costs $214,300, collected $71,900, net burn $142,400. Cash $1,851,200.",
    usedFor: "Burn and runway",
  },
  {
    id: "p-call", card: "investor", app: "calls", title: "Call with Kiran", when: "Today, 10:30 AM",
    quote: "Kiran: “Use 142.4 for December. That has the 18K hosting prepayment in it, so tell Priya it's a one-off.”",
    usedFor: "The one-off hosting payment",
  },
  {
    id: "a-mail", card: "audit", app: "gmail", title: "Hanne Osei, “Audit kickoff”", when: "Mon 21 Dec, 9:05 AM",
    quote: "I need 45 minutes with you and Kiran. The mornings of Tuesday 5 or Thursday 7 January work for me.",
    usedFor: "Who should join, how long, and Hanne's free mornings",
  },
  {
    id: "a-cal", card: "audit", app: "calendar", title: "Your calendar and Kiran's", when: "Checked today, 11:15 AM",
    quote: "Tue 5 Jan: both free 10:00 to 11:00. Thu 7 Jan: both free 9:30 to 10:30.",
    usedFor: "The proposed time",
  },
  {
    id: "a-call", card: "audit", app: "calls", title: "Call with Kiran", when: "Today, 10:30 AM",
    quote: "Kiran: “I'll have the trial balance ready for Hanne before we talk.”",
    usedFor: "The trial balance line",
  },
  {
    id: "b-mail", card: "bug", app: "gmail", title: "Ferrow Print Co., “Printing twice”", when: "Tue 22 Dec, 8:40 AM",
    quote: "Every invoice over two pages came out twice on Monday. We binned about 40 sheets.",
    usedFor: "Customer report",
  },
  {
    id: "b-issue", card: "bug", app: "github", title: "billing-service, issue #482", when: "Tue 22 Dec, 11:26 AM",
    quote: "When a print job times out, the retry creates a second job instead of reusing the first job's ID.",
    usedFor: "Likely cause",
  },
  {
    id: "b-ticket", card: "bug", app: "linear", title: "BIL-214, Invoices print twice", when: "Tue 22 Dec, 2:03 PM",
    quote: "Failing test added: tests/print-queue.test.ts, “prints once when a job is retried”.",
    usedFor: "The test to start from",
  },
  {
    id: "b-repo", card: "bug", app: "claude", title: "Claude Code session", when: "Mon 21 Dec, 5:48 PM",
    quote: "~/code/billing-service: opened src/print-queue.ts. No print code in ~/code/billing-web.",
    usedFor: "Choosing the right repo",
  },
  {
    id: "t-ask", card: "captable", app: "slack", title: "Teo, direct message", when: "Today, 9:52 AM",
    quote: "If we raised $3M at $15M post and topped the pool up to 10%, what would my 1.2% turn into?",
    usedFor: "The scenario",
  },
  {
    id: "t-cap", card: "captable", app: "sheets", title: "Cap table, tab “Fully diluted”", when: "Updated Mon 14 Dec",
    quote: "10,000,000 shares: founders 7,480,000, angels 1,500,000, Teo 120,000, option pool 900,000.",
    usedFor: "Share counts",
  },
  {
    id: "t-call", card: "captable", app: "calls", title: "Call with Kiran", when: "Today, 10:30 AM",
    quote: "Kiran: “Fine to share the math with Teo. Just say nothing is agreed with anyone yet.”",
    usedFor: "The note that this is a what-if",
  },
  {
    id: "o-mail", card: "onboarding", app: "gmail", title: "Odette Vance, “Getting started”", when: "Mon 21 Dec, 3:20 PM",
    quote: "Could you send the onboarding guide? Mostly I need to know how to import our customer list.",
    usedFor: "What Odette asked for",
  },
  {
    id: "o-cal", card: "onboarding", app: "calendar", title: "Fennimoor kickoff", when: "Mon 21 Dec, 2:00 PM",
    quote: "Attended: Maya, Odette Vance. Go-live target: week of 4 January.",
    usedFor: "Kickoff day and go-live week",
  },
  {
    id: "o-wa", card: "onboarding", app: "whatsapp", title: "Odette Vance, chat", when: "Tue 22 Dec, 6:31 PM",
    quote: `New work email: ${NEW_ADDRESS}. The old one is being switched off.`,
    usedFor: "A working address, looked up after the bounce", afterBounce: true,
  },
];

export const CARDS: Record<CardId, WorkCard> = {
  investor: {
    id: "investor", kind: "Gmail reply", app: "gmail", needs: ["gmail"],
    title: "Send Priya the December numbers",
    why: "{{p-mail|Priya needs them before Monday's partner meeting.|request}} {{p-call|Kiran confirmed the burn figure on your 10:30 call.|call note}}",
    destination: "priya@kestrelrow.example", email: "priya@kestrelrow.example", subject: "Re: December numbers",
    doIt: "Send reply", draftLabel: "Reply", running: "Sending through Gmail",
    draft: {
      body: `Hi Priya,

{{p-mail|Here are the December numbers you asked for ahead of Monday.|what Priya asked for}}

Activation: {{p-act|61.7% so far (412 of 668 signups finished setup), up from 57.2% in November|December activation}}.
Net burn: {{p-burn|$142,400 forecast for the full month, which leaves 13 months of runway|December burn}}.

{{p-call|Burn includes a one-off $18,000 hosting prepayment. Without it, December would be $124,400.|hosting payment note}}

Happy to walk through any of it.

Maya`,
    },
    tweaks: [
      {
        id: "short", label: "Make it shorter",
        body: `Hi Priya,

{{p-mail|December numbers for Monday:|what Priya asked for}} activation is {{p-act|61.7%, up from 57.2%|December activation}}, and net burn is {{p-burn|$142,400 with 13 months of runway|December burn}}. {{p-call|Burn includes a one-off $18,000 hosting prepayment.|hosting payment note}}

Maya`,
      },
      {
        id: "norunway", label: "Leave out runway",
        body: `Hi Priya,

{{p-mail|Here are the December numbers you asked for ahead of Monday.|what Priya asked for}}

Activation: {{p-act|61.7% so far (412 of 668 signups finished setup), up from 57.2% in November|December activation}}.
Net burn: {{p-burn|$142,400 forecast for the full month|December burn}}.

{{p-call|Burn includes a one-off $18,000 hosting prepayment. Without it, December would be $124,400.|hosting payment note}}

Happy to walk through any of it.

Maya`,
      },
    ],
  },
  audit: {
    id: "audit", kind: "Calendar invite and Gmail reply", app: "calendar", needs: ["calendar", "gmail"],
    title: "Book the audit kickoff with Hanne",
    why: "{{a-mail|Hanne asked for 45 minutes with you and Kiran.|request}} {{a-cal|All three of you are free at this time.|calendar}}",
    destination: "Hanne Osei, Kiran, you", subject: "Re: Audit kickoff",
    doIt: "Book and reply", draftLabel: "Reply with the invite", running: "Creating the event and replying",
    draft: {
      slot: "tue45",
      body: `Hi Hanne,

{{a-cal|Tuesday 5 January, 10:00 to 10:45|proposed time}} works for Kiran and me. {{a-mail|You mentioned mornings suit you, so I've sent an invite for then.|Hanne's availability}}

{{a-call|Kiran will have the trial balance ready before we talk.|trial balance note}}

Maya`,
    },
    tweaks: [
      {
        id: "thu", label: "Push to Thursday", slot: "thu45",
        body: `Hi Hanne,

{{a-cal|Thursday 7 January, 9:30 to 10:15|proposed time}} works for Kiran and me. {{a-mail|You mentioned mornings suit you, so I've sent an invite for then.|Hanne's availability}}

{{a-call|Kiran will have the trial balance ready before we talk.|trial balance note}}

Maya`,
      },
      {
        id: "half", label: "Cut to 30 minutes", slot: "tue30",
        body: `Hi Hanne,

Could we try to do this in 30 minutes? {{a-cal|Tuesday 5 January, 10:00 to 10:30|proposed time}} works for Kiran and me. {{a-mail|You mentioned mornings suit you, so I've sent an invite for then.|Hanne's availability}}

{{a-call|Kiran will have the trial balance ready before we talk.|trial balance note}}

Maya`,
      },
    ],
  },
  bug: {
    id: "bug", kind: "Claude Code task", app: "claude", needs: ["claude"],
    title: "Fix invoices printing twice",
    why: "{{b-mail|Ferrow Print Co. reported it yesterday.|customer email}} {{b-ticket|There is already a failing test to work from.|ticket}}",
    destination: "Claude Code",
    doIt: "Start Claude Code", draftLabel: "Brief for Claude Code", running: "Starting Claude Code",
    draft: {
      body: `Fix invoices printing twice in {{b-repo|~/code/billing-service|repo}}.

Cause: {{b-issue|when a print job times out, the retry creates a second job instead of reusing the first job's ID (issue #482).|cause from the issue}}

Customer report: {{b-mail|“Every invoice over two pages came out twice on Monday. We binned about 40 sheets.”|customer report}}

Start from {{b-ticket|tests/print-queue.test.ts, “prints once when a job is retried”|failing test}}. Make it pass on a new branch, fix/double-print, and run the full suite. Then stop so I can review. Do not push.`,
    },
    tweaks: [
      {
        id: "plan", label: "Plan first, no edits",
        body: `Investigate invoices printing twice in {{b-repo|~/code/billing-service|repo}}. Work on a new branch, fix/double-print, but do not edit any files yet.

Suspected cause: {{b-issue|when a print job times out, the retry creates a second job instead of reusing the first job's ID (issue #482).|cause from the issue}}

Customer report: {{b-mail|“Every invoice over two pages came out twice on Monday. We binned about 40 sheets.”|customer report}}

Run {{b-ticket|tests/print-queue.test.ts, “prints once when a job is retried”|failing test}}, confirm the cause, and write me a short plan.`,
      },
      {
        id: "pr", label: "Open a draft PR",
        body: `Fix invoices printing twice in {{b-repo|~/code/billing-service|repo}}.

Cause: {{b-issue|when a print job times out, the retry creates a second job instead of reusing the first job's ID (issue #482).|cause from the issue}}

Customer report: {{b-mail|“Every invoice over two pages came out twice on Monday. We binned about 40 sheets.”|customer report}}

Start from {{b-ticket|tests/print-queue.test.ts, “prints once when a job is retried”|failing test}}. Make it pass on a new branch, fix/double-print, and run the full suite. If everything passes, push the branch and open a draft PR.`,
      },
    ],
  },
  captable: {
    id: "captable", kind: "Slack message", app: "slack", needs: ["slack"],
    title: "Answer Teo's cap table question",
    why: "{{t-ask|Teo asked what a $3M raise would do to a 1.2% stake.|question}} {{t-cap|The math is done, from your current cap table.|cap table}}",
    destination: "Teo, direct message",
    doIt: "Send to Teo", draftLabel: "Message", running: "Posting to Slack",
    draft: {
      body: `Hey Teo, {{t-ask|ran it for $3M at $15M post, with the pool topped up to 10%.|the scenario Teo asked about}}

{{t-cap|You'd go from 1.20% to 0.92%, still 120,000 shares. Most of that is the new investors' 20%. The bigger pool is only about 0.04 points of it.|cap table result}}

{{t-call|This is a what-if. Nothing is agreed with anyone yet.|round status}}`,
    },
    tweaks: [
      {
        id: "short", label: "Make it shorter",
        body: `Hey Teo, {{t-ask|at $3M on $15M post with a 10% pool,|the scenario Teo asked about}} {{t-cap|your 1.20% becomes 0.92%.|cap table result}} {{t-call|Just a what-if, nothing is agreed yet.|round status}}`,
      },
      {
        id: "working", label: "Show the working",
        body: `Hey Teo, {{t-ask|ran it for $3M at $15M post, with the pool topped up to 10%.|the scenario Teo asked about}}

{{t-cap|New investors get 20% and the pool gets 10%, so everyone else shares 70%. That's 9,100,000 shares today, which makes 13,000,000 after the round. Your 120,000 is 0.92% of that, down from 1.20%.|cap table result}}

{{t-call|This is a what-if. Nothing is agreed with anyone yet.|round status}}`,
      },
    ],
  },
  onboarding: {
    id: "onboarding", kind: "Gmail reply", app: "gmail", needs: ["gmail"],
    title: "Send Odette the onboarding guide",
    why: "{{o-cal|You met on Monday to plan their go-live.|kickoff}} {{o-mail|Odette asked for the guide that afternoon.|request}}",
    destination: OLD_ADDRESS, email: OLD_ADDRESS, subject: "Re: Getting started",
    attachment: "Larkbill onboarding guide.pdf",
    doIt: "Send reply", draftLabel: "Reply", running: "Sending through Gmail",
    draft: {
      body: `Hi Odette,

{{o-mail|Here's the onboarding guide. Pages 3 and 4 cover importing your customer list.|what Odette asked for}}

{{o-cal|To go live the week of 4 January, as we planned on Monday, I'd need the list by the end of next week.|go-live week}}

Maya`,
    },
    tweaks: [
      {
        id: "short", label: "Make it shorter",
        body: `Hi Odette,

{{o-mail|Onboarding guide attached. Importing your list is on pages 3 and 4.|what Odette asked for}} {{o-cal|Send the list by the end of next week and we're on track for 4 January.|go-live week}}

Maya`,
      },
      {
        id: "offer", label: "Offer to do the import",
        body: `Hi Odette,

{{o-mail|Here's the onboarding guide. Pages 3 and 4 cover importing your customer list, or send me the file and we'll import it for you.|what Odette asked for}}

{{o-cal|To go live the week of 4 January, as we planned on Monday, I'd need the list by the end of next week.|go-live week}}

Maya`,
      },
    ],
  },
};

export const INITIAL_QUEUE: CardId[] = ["investor", "audit", "bug", "captable", "onboarding"];

export const SLOTS: Record<Slot, { day: string; label: string; from: number; to: number; busy: Record<string, [number, number][]> }> = (() => {
  const tue: Record<string, [number, number][]> = {
    You: [[9, 10], [11.5, 12.5]],
    Kiran: [[9, 9.5], [11, 12]],
    Hanne: [[12, 13]],
  };
  const thu: Record<string, [number, number][]> = {
    You: [[10.5, 11.5]],
    Kiran: [[9, 9.5], [12, 13]],
    Hanne: [[12, 13]],
  };
  return {
    tue45: { day: "Tue 5 Jan", label: "10:00 to 10:45 AM", from: 10, to: 10.75, busy: tue },
    tue30: { day: "Tue 5 Jan", label: "10:00 to 10:30 AM", from: 10, to: 10.5, busy: tue },
    thu45: { day: "Thu 7 Jan", label: "9:30 to 10:15 AM", from: 9.5, to: 10.25, busy: thu },
  };
})();

export const CAP_TABLE = (() => {
  const before = { Founders: 7_480_000, Angels: 1_500_000, Teo: 120_000, "Option pool": 900_000, "New investors": 0 };
  const beforeTotal = Object.values(before).reduce((a, b) => a + b, 0);
  const investors = 3 / 15;
  const pool = 0.1;
  const afterTotal = (beforeTotal - before["Option pool"]) / (1 - investors - pool);
  const after = { ...before, "Option pool": afterTotal * pool, "New investors": afterTotal * investors };
  return (Object.keys(before) as (keyof typeof before)[]).map((name) => ({
    name,
    before: (before[name] / beforeTotal) * 100,
    after: (after[name] / afterTotal) * 100,
  }));
})();
