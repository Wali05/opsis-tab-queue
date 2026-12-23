# Opsis Tab Queue

An interactive concept prototype for [Opsis](https://opsis.app): a queue of prepared work you clear one Tab at a time, with a live check that each action really went through.

This is an independent concept, not an official Opsis product. **All people, companies, messages and numbers are fictional sample data**, frozen at 23 December 2026. Nothing is sent, no app is read, and the page makes no network calls beyond loading its own files. Actions and checks are simulated. Refreshing the page or pressing "Reset demo" starts over.

## Run it

```sh
npm install
npm run dev      # local development
npm run build    # type-check, then build to dist/
npm run preview  # serve the build
```

Asset paths are relative, so `dist/` works from any subpath, including GitHub Pages. It needs a web server; opening `index.html` straight from disk won't work.

## Keys

| Key | What it does |
| --- | --- |
| `Tab` | Do it |
| `Space` | Change it. `⌘ ↵` keeps the changes, `Esc` cancels |
| `L` or `⌘ L` | Later, with a condition |
| `Esc` | Not this |
| `⌘ Z` | Undo the last Later or Not this |
| `J` / `K` | Next / previous card |
| `V` / `C` | Verification / Context and privacy (`Esc` returns to the card) |

`Ctrl` works in place of `⌘`. Some browsers keep `⌘ L` for the address bar; plain `L` always works. Tab only acts on a card while you are in the queue. In text fields, the header and the side panel it moves focus as usual, and holding it down never fires twice.

## Worth trying

1. **See a check fail.** Press Tab on "Send Odette the onboarding guide". The email bounces, Opsis finds a newer address on WhatsApp, and you can reopen the card with it. Turn WhatsApp off first and it has no address to suggest.
2. **Trace a figure.** Click any dotted underline in a draft to see the text it came from.
3. **Delete that source.** The figure leaves the draft, and Tab holds until you fill the gap.
4. **Move the audit call.** Press Space, then "Push to Thursday". The reply, the calendar and the later check all change.

## Code

- `src/data.ts`: sample cards, captured text and figures
- `src/state.ts`: the reducer, source tracking, send holds and checks
- `src/App.tsx`: layout and keyboard handling
- `src/components/`: card, evidence, verification and context views

Built with React, TypeScript (strict) and Vite.
