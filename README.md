# Autopilot — design prototype

[![CI](https://github.com/vistep89-byte/autopilot-prototype/actions/workflows/ci.yml/badge.svg)](https://github.com/vistep89-byte/autopilot-prototype/actions/workflows/ci.yml)

A product design case. It proposes an AI trading assistant that lives inside a regulated EU CFD broker's mobile app, as a new **Autopilot** tab.

> **Simulated.** No real prices, accounts or orders. The screens look like the real app on purpose, so they can be tested with clients.

**The idea in one line:** an AI that trades for you on a ring-fenced account, inside a mandate you sign, and earns more autonomy only by showing its work.

## Try it

| | |
|---|---|
| On a phone | Open the link → Share → **Add to Home Screen**. It runs full screen, like an app. |
| On a laptop | Open the link. The app renders inside an iPhone frame at real size. |
| Demo controller | **Long-press the client name** on the Trading tab (double-click on desktop) to jump between scenarios. |

## Read in this order

**Five minutes?** Read [docs/13-brief-check.md](docs/13-brief-check.md): the brief point by point, who it's for, and why this is an AI rather than a script.

1. [docs/01-research.md](docs/01-research.md) — pain points in manual trading, and what the broker's app already offers
   · [docs/11-journey-map.md](docs/11-journey-map.md) — the journey map: 7 things people want, 19 doubts in the way, 59 answers in the product (13 the brief asks for, 46 added), each tied to its screen
2. [docs/01a-references.md](docs/01a-references.md) — patterns taken from 69 trading-app screens, and the anti-patterns avoided on purpose; [01b](docs/01b-agent-references.md) — how bots and AI agents are set up and controlled on iOS
3. [docs/02-concept.md](docs/02-concept.md), then [docs/03-screen-map.md](docs/03-screen-map.md) — the concept: 7 principles, the failure states, the key decisions (D-1…D-6)
4. [docs/04-sources.md](docs/04-sources.md) — where every number comes from: the brief, the EU broker's own terms, or a labelled design decision
5. [docs/06-trust-and-control.md](docs/06-trust-and-control.md) — the approach to trust and control on one page: hard limits, who may do what, how power changes
6. [docs/07-business-and-risk.md](docs/07-business-and-risk.md) — what the broker gets, the conflict of interest, MiFID II and the AI Act, v1 and rollout, metrics, the usability test
7. [brand/README.md](brand/README.md) — The broker's app design tokens, reverse-engineered from the live app
8. [docs/14-talk-track.md](docs/14-talk-track.md) — the 5-minute story, the 10 hardest questions, alternatives rejected, the next week
9. [docs/15-reviewer-guide.md](docs/15-reviewer-guide.md) — what to open first: a path for the lead and one for the senior designers, with a link to each moment of the brief

## How it's built

| Folder | What lives there |
|---|---|
| `src/domain/` | Pure rules: mandate validation, money formatting, profile pre-fill. Unit-tested. |
| `src/sim/` | The simulated world: app state, scenario presets, persistence, and the trade model (size from the loss limit, stop, target, costs, swap, what closed it). Unit-tested. |
| `src/content/copy.ts` | **Every word in the UI**, in one file: one place to review tone with Compliance and localisation. |
| `src/ui/` | The design system in four levels (atoms, molecules, organisms, templates): The broker app's own parts, rebuilt, plus the new ones (hold to start, the request card, the price ladder, avatars). |
| `src/features/` | Screens, grouped by journey: setup, autopilot, home, demo. |
| `docs/superpowers/plans/` | The implementation plans each milestone was built from. |
| `.claude/` | The AI skills used to build this, pinned to exact commits ([skills-lock.json](.claude/skills-lock.json)). |

**Stack:** Next.js 16, React 19, Tailwind 4, TypeScript, Vitest and Storybook 11. It installs as a PWA and has no backend.

```bash
npm install
npm run dev        # the prototype, http://localhost:3000
npm run storybook  # the design system, http://localhost:6006
npm test           # domain and state rules
npm run check      # types, lint, tests, build: what CI runs on every push
```

## Status

The full bar, line by line against the brief, with what's left: [docs/05-definition-of-done.md](docs/05-definition-of-done.md).


- [x] M1 — The broker's app shell, the new tab, and the setup with hold-to-engage
- [x] M2 — "Make it yours" (avatar, name, voice, notifications), the list empty / one / several, the trading page: "I'm planning to…" requests with expiry, net-result chart with the stop level, honest stats, Why cards with receipts, the post-mortem after a loss
- [x] Review round 1 — SF Pro only (no marketing serif), plain-English copy, full CFD range in Markets, avatars without a tile, three-state step bar, the Autopilot page rebuilt (results, how it trades, per-market results, what protects you), change rules with a 24-hour wait, stop for good, a 7-day practice run before real money
- [x] Failure states — can't act within limits, order rejected, margin call; product grounded in the EU broker's real range, tickers, Raw/Classic accounts on MT5, 100%/50% margin rules
- [x] Control — control center with the permission model, override one trade, revoke freedom, pause all
- [x] Notifications — every notification word for word, on a lock screen (`/notifications`)
- [x] Edge cases — market closed, part filled, can't reach the market
- [x] Storybook — a page for every one of the 66 parts (atoms, molecules, organisms, templates) with variants, states and do / don't; each page shows what the part is built from, what is built from it and the screens it appears on, read from the code by `scripts/ds-usage.mjs`. Screens › How each screen is built maps it the other way. CI runs types, lint, tests and both builds on every push
- [x] Design system — Atomic Design in `src/ui/{atoms,molecules,organisms,templates}`: `Text` sets every type style and `Money` formats every result, on 9 type and 3 radius tokens; screens only put parts together. `scripts/check-ds.mjs` fails the build if a screen, molecule or organism sets its own type, box, button or colour
- [ ] M4 — deploy, the Notion page with the walk-through, the instruction PDF

The broker logos and app screenshots belong to the broker. They are used here only to fit the prototype to the existing app.
