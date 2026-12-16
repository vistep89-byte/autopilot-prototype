# 12 · Handover checklist

> What is ready, what is still missing, and the plan for handing in. Deadline: 17 Dec 2026. Written 15 Dec, evening; updated late that night.
> The full bar, line by line against the brief, is in [05-definition-of-done.md](05-definition-of-done.md).

## Ready

| | What | Where |
|---|---|---|
| ✅ | Every moment the brief asks for: setup with limits, "I'm planning to…" before a trade, "Why" after it, pause, override, revoke, change limits, the control center | The prototype; the review canvas |
| ✅ | Trust over time: a 7-day practice run, freedom earned after 30 days, the review after a loss, an Autopilot that pauses itself | D1–D3, E1–E2 |
| ✅ | Failures: can't act within limits, order rejected, margin call; edge cases: market closed, partly filled, offline | F1–F4, I1–I3 |
| ✅ | Notifications, word for word, on a lock screen | `/notifications` |
| ✅ | Avatars: 6 shapes grown from the broker's hexagon × 8 colours, one face; the client picks shape, colour and name (filled in) | "Make it yours"; [concept canvas](https://claude.ai/artifact/4oFWUhwjyysbpaDqDcTqpn) |
| ✅ | Design system: Atomic Design, 66 parts, each on a Storybook page with where it is used; checks fail the build if a screen draws its own | `npm run storybook`; `scripts/check-ds.mjs` |
| ✅ | Research, concept, screen map, trust and control, business and risk, journey map, sources | `docs/01`–`11` |
| ✅ | Trades that add up: size from the loss limit, stop and target on every trade, what closed it, the money to the cent | Trades tab, the Why card; a test checks every demo trade |
| ✅ | Brief check: on the brief, beyond it, who it's for, an AI rather than a script | [13](13-brief-check.md) |
| ✅ | Talk track: the 5-minute story, the 10 hardest questions, alternatives, the next week | [14](14-talk-track.md) |
| ✅ | Review canvas: Start here (what each row holds, how to try it on a phone), research R1–R3, the design system, the story in 9 rows with the edge cases after it, drafts | [Canvas](https://claude.ai/artifact/7FNtHtR6GKMsi5RrqX4FXK) |
| ✅ | Types, lint, 83 tests, both builds pass; every link in the docs opens | `npm run check` |

## Must do before sending

| | What | Who | Notes |
|---|---|---|---|
| ⬜ | You go through the screens and the canvas once more | You | Canvas re-captured on 15 Dec, late. 6 threads have my reply and wait for yours: B6 spacing, B8 Money row, B11 Direction, B13 read-back, C4 where to change safety, C5 where to add a note |
| ✅ | *How it works* on the first screen | You | Decided 16 Dec: it stays as it is. The prototype shows the ten screens that matter, done well; not every button leads somewhere, and adding more screens would dilute them |
| ⬜ | Deploy the prototype and Storybook to public links | Claude, after your go-ahead | Vercel. Needs the Vercel CLI and your sign-in |
| ⬜ | Check it on a real iPhone: open, Add to Home Screen, the main path | You | It installs as a PWA |
| ⬜ | Push to GitHub, decide public or private, tag `v1.0` | Claude, after your go-ahead | So what they review doesn't change under them |
| ⬜ | Put the prototype link and its QR code on the Start here board | Me | Right after deploy: one rebuild of that board |
| ⬜ | Share the canvas as view-only | You | Only you can change sharing in Claude |
| ⬜ | Notion page: hello, how to open it, what to try, key decisions, what I focused on, how it was made with Claude Code, links | Claude drafts, you edit | Structure agreed on 15 Dec |
| ⬜ | The instruction PDF | Claude | Export of the Notion page |
| ⬜ | Open every link in a private window, signed out | Both | Every link must work for someone outside your accounts |

## If there is time

| | What | Why it helps |
|---|---|---|
| ⬜ | Key lines of microcopy, with the reason for each | The brief lists microcopy |
| ⬜ | A VoiceOver pass and Lighthouse on mobile | Accessibility and speed, with proof |

## Consciously left out

A video (the brief doesn't ask for one; a recording can hurt as easily as help), Figma (the source of truth is code; the parts can be mirrored into a library if the team needs it), Polish translation, dark mode, haptics, a test with real clients. Name them in the Notion page under "What I'd do next".

## Plan for 16 December

1. Morning: you review the canvas and the screens; I fix what you find.
2. Deploy, then the real-phone check.
3. Notion draft from docs 13 and 14; you edit it.
4. Push, tag, share the canvas; check every link signed out.
5. Export the PDF. Send.
