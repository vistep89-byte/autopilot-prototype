# 05 · Definition of done

> The bar for handing this in: a reviewer at the broker should be able to say *"we could build this as it is"*. This page is how we check that, honestly, before sending.
>
> ✅ done and verified · 🟡 partly done, the gap is named · ⬜ not started · ➖ consciously dropped, with the reason
>
> Last checked: 15 Dec 2026, late evening, before sending. Sections 0 and 8–15 were added on 14 Dec, from the goal: be the obvious hire.

## Next, in order of impact

Ranked by how much each moves a reviewer from "good" to "obvious hire", with the deadline (17 Dec) in mind.

1. ~~**Close the brief's gaps** (section 1): override, revoke, control center, permission model.~~ Done.
2. ~~**Business and regulation** (sections 8, 9).~~ Done: [07](07-business-and-risk.md).
3. ~~**Notifications** (section 11).~~ Done: `/notifications`.
4. **Live demo, walk-through mode, one entry link** (section 15): so they experience it, not just read it.
5. ~~**Storybook and checks on every push** (section 5).~~ Done.
6. **Case study and talk track** (section 15), then a quick test with 3 people (section 13) if there's time.

## 0 · What they will score

The brief says what it evaluates. Every section below serves one of these, and the goal is to be the obvious hire, not just a pass.

| The brief says it evaluates | What would make it a "yes" without debate |
|---|---|
| *Out-of-the-box product thinking* | Ideas they haven't seen in trading apps: practice before real money, a 24-hour wait on riskier changes, "what would prove me wrong" instead of a confidence %, its own account as the hard limit, an Autopilot that steps in before the broker's margin call |
| *UX expertise* | Every moment from the brief, designed to the level of microcopy, states and edge cases; patterns grounded in research, not taste |
| *Ability to balance user needs with business objectives* | A clear answer to "how does the broker make money from this, and why won't it push clients to overtrade?" (section 9) |
| *Ground your decisions in how traders actually behave and what could realistically go wrong* | Behavioural reasons for each decision, real the broker terms, failures a trader recognises (sections 2, 10) |
| *Design it as a real the broker product* (optional) | It looks and behaves like the broker's app, and an engineer could start building tomorrow (sections 3, 5) |

## 1 · The brief, line by line

Every requirement in the design brief, word for word, and where it is answered.

### The brief

| | The brief asks | Where it's answered |
|---|---|---|
| ✅ | Setup: *goals, risk tolerance and hard limits before handing over any control* | Setup B1–B8: practice or real money first, then goal, markets, loss per trade, stop level, freedom, and a check screen with what happens next. Nothing is handed over until the money rules are set |
| ✅ | Reasoning **before** acting: *"I'm planning to…"* | Request card T1–T2 with a 60-second expiry, "Why this trade?" |
| ✅ | Reasoning **after** acting: *"I bought X because…"* | Why card T4 (what, why, at risk, exit plan, what would prove it wrong, receipt); activity feed |
| ✅ | Control: *pausing* | Pause / Resume on the Autopilot page |
| ✅ | Control: *overriding* | Close one open trade from its Why card; marked *Closed by you*; the Autopilot replies it won't reopen it |
| ✅ | Control: *revoking permissions* | Lower its freedom at once (rules sheet); stop for good; pause all in the control center |
| ✅ | Control: *adjusting limits at any time* | Change rules: loss per trade, stop level, freedom, markets, money. Less risk at once, more after 24 h, one riskier change at a time; money out keeps open trades above 250% margin level |
| ✅ | Trust over time | Practice run D1–D4, per-market results, freedom earned after 30 days |
| ✅ | Trust *after a losing trade* | T7 after a loss: within plan or not, what happened, what changes. I1 paused itself |
| ✅ | Failure: *can't act within stated limits* | F1 |
| ✅ | Failure: *a trade fails* | F2, order rejected |
| ✅ | Failure: *a loss triggers a margin call* | F3, gap loss → margin level 130% → acts at 150% |

### Deliverables

| | The brief asks | Where it's answered |
|---|---|---|
| ✅ | Pain points in today's manual trading | [01-research.md](01-research.md#pain-points-in-todays-manual-trading) |
| ✅ | Key moment: goal / limit setup | B1–B8 |
| ✅ | Key moment: a trade recommendation or execution moment | T2 request, T3 approved, F2 sending → rejected |
| ✅ | Key moment: an explanation / reasoning view | T4 Why card |
| ✅ | Key moment: permissions **"control center"** | `/autopilot/control`: pause all, freedom level, can / needs you / never, only you can |
| ✅ | Key moment: an error or loss-handling state | T7, I1, F1–F3 |
| ✅ | Approach to trust and control | [06-trust-and-control.md](06-trust-and-control.md), one page |

### "Your solution may include"

| | Item | Status |
|---|---|---|
| ✅ | Conceptual flow or journey map | Canvas, Research row: R1 maps 7 wants → 19 doubts → 59 answers, each tied to its screen and marked brief or added; R2 lists what the product does beyond the brief. Same content in [11-journey-map.md](11-journey-map.md) |
| ✅ | Wireframes or mock-ups | Coded screens, the review canvas (39 editable artboards) |
| 🟡 | Microcopy: *the exact wording the assistant uses* | All of it is in [copy.ts](../src/content/copy.ts). Missing: a readable page of the key lines with the reason behind each |
| ✅ | A permission / control model | Table in [06](06-trust-and-control.md#2--who-may-do-what), live on screen in the control center |
| ✅ | Error and edge-case handling | F1–F3, T7, I1, expired request, wallet too small, name and goal conflicts in setup |
| ✅ | Optional: the broker branding (*logo, colours, typography*) | See section 3 |
| ✅ | *Ground your decisions in how traders actually behave and what could realistically go wrong* | Research findings, [04-sources.md](04-sources.md), the checks a broker trader would make |

## 2 · True to the broker's product

| | Criterion | Evidence |
|---|---|---|
| ✅ | Instruments, tickers and groups are the EU broker's own | [04-sources.md](04-sources.md) |
| ✅ | Leverage, margin call and stop out are the real retail rules | Same page: ESMA caps; 100% / 50% |
| ✅ | Account types and costs are real | Raw / Classic on MT5, with the price-list cost of a typical trade |
| ✅ | Every number is sourced or labelled as a design decision | Same page |
| ✅ | The trading logic survives a trader's questions | Position sizing, gaps, slippage: "Checks a broker trader would make" |
| ✅ | It fits what the broker's app does today (accounts, wallet, transfers) and adds to it | [01-research.md](01-research.md) findings 1–2 |
| ➖ | Reviewed by someone who trades | Not before 17 Dec. The trade model is checked instead: every demo trade adds up to the cent, in a test |

## 3 · Brand and the broker's app patterns

| | Criterion | Evidence |
|---|---|---|
| ✅ | Colours and type are the broker app's, sampled from the live app | [brand/README.md](../brand/README.md), 22 `--ap-` tokens in [globals.css](../src/app/globals.css). SF Pro only |
| ✅ | Existing the broker's app parts reused, not redrawn | Tab bar, nav bar, pill buttons, step bar, sheets, the wallet model |
| ✅ | New patterns are marked as proposals | e.g. the three-state step bar, on the canvas |
| ✅ | The broker logo used where the app uses it | App icon and home-screen icon |
| ✅ | No internal labels on screens | "Simulated" badges removed; the README says it once |
| ✅ | Text matches the screens | Checked the docs against the prototype; the old "simulated on every screen" line is fixed |

## 4 · A prototype that really works

| | Criterion | Evidence |
|---|---|---|
| ✅ | Every flow in the screen map runs end to end with real state | Reducer and presets, 83 unit tests, including one that checks every demo trade adds up to the cent |
| ✅ | Scenarios to jump between, by gesture or URL | Long-press the client name; `?scenario=fresh, one, several, stuck, rejected, margin` |
| ✅ | Time-based behaviour is real | 60-second expiry, 24-hour pending change, 7-day practice |
| ✅ | State survives a reload; scenarios don't overwrite each other | localStorage / sessionStorage per window |
| ✅ | Installs as a PWA, full screen on a phone | [manifest.ts](../src/app/manifest.ts), icons |
| ✅ | No dead ends: every button does something | Swept with a script that finds every button and link without a handler. The broker app's own features (Deposit, Withdraw, history, support) now say they work as today; the bell opens the notifications |
| ⬜ | Tested on real phones (small iPhone, large iPhone, Android) | Only in a 390 × 844 browser so far |
| ✅ | No errors in the console on any screen | Swept 14 scenarios × 8 screens (112 loads): no console errors, no NaN, undefined or Invalid Date on screen |

## 5 · Built like a product, ready to hand to engineers

The focus was design engineering: the design lives in code, as components and tokens, so engineers start from working screens, not a picture.

| | Criterion | Evidence |
|---|---|---|
| ✅ | Public GitHub repo with a clean history | [vistep89-byte/autopilot-prototype](https://github.com/vistep89-byte/autopilot-prototype) |
| ✅ | Design tokens in one place | `--ap-*` in [globals.css](../src/app/globals.css), from the live app |
| ✅ | Components split by level: base parts → product parts → screens | `src/ui` (66 parts in four levels: atoms, molecules, organisms, templates) → `src/features` → `src/app` |
| ✅ | Business rules apart from the UI, and tested | `src/domain` (mandate, money, performance), `src/sim` (state) |
| ✅ | Every word in one file, ready for Compliance and translation | [copy.ts](../src/content/copy.ts) |
| ✅ | Decisions written down with their reasons | D-1…D-6 in [02-concept.md](02-concept.md) |
| ✅ | **Storybook**: every component and its states, browsable | `npm run storybook`: Read me (levels, coverage) → Screens (how each screen is built) → Foundations (colour with contrast, type scale, shape and space, icons) → Atoms → Molecules → Organisms (the broker app's, then the Autopilot's) → Templates. One page per part, 66 parts, 117 stories; the Autopilot ones take the prototype's own scenarios |
| ✅ | Components documented: props, states, when to use | Each page: the part's own doc comment, built from / used by / on screens (generated from imports, checked in `npm run check`), do and don't, props with controls, then every variant and state |
| ✅ | Checks run on every push: types, lint, tests, build | [.github/workflows/ci.yml](../.github/workflows/ci.yml): types, lint, tests, the prototype build and the Storybook build. `npm run check` runs the same locally |
| ➖ | Handoff notes for engineers: the data each screen needs, events, edge cases | Not as a document. Storybook, the types in `src/sim/types.ts` and the v1 plan in [14](14-talk-track.md#with-a-week-and-two-developers) carry it |
| ➖ | Figma | Deliberately not first: the source of truth is code. Offer in the presentation: *"If your team works in Figma, the components can be mirrored into a library"* |

## 6 · Quality bar

| | Criterion | Evidence |
|---|---|---|
| 🟡 | Accessibility: WCAG AA contrast, 44 pt tap targets, labels for VoiceOver, reduced motion | Contrast: muted text, link, success and warning darkened to AA (4.3 → 5.3:1 and so on), noted in [brand/README.md](../brand/README.md). Tap targets: icon buttons 44 pt, inline links get a 44-pt hit area. Still to do: a VoiceOver pass on a phone |
| ✅ | Plain language; one name for each thing | Review round 1 rewrite |
| ⬜ | Performance: Lighthouse on mobile | Not run |
| ✅ | No personal data or old project names in the repo | `brand/screenshots/` is git-ignored; checked by grep |
| ✅ | README is a good front door | Reading order, how it's built, status, link to this page |

## 7 · Presentation

| | Criterion | Evidence |
|---|---|---|
| ⬜ | A public link to the live demo | Not deployed yet |
| ➖ | A guided "walk me through" mode in the demo | Dropped: the Notion page walks through it, with a link to each moment |
| ⬜ | Case study: problem → research → principles → screens → decisions → what we'd measure | The Notion page, 16 Dec. The material is in docs 01–14 |
| ✅ | How success would be measured after launch, and how we'd test it with clients | [07 §5–7](07-business-and-risk.md#5--how-wed-know-it-works) |
| ✅ | Risks and compliance: MiFID suitability, ESMA, who is liable for the AI's trades | [07 §3](07-business-and-risk.md#3--regulation), [13 §3](13-brief-check.md#3--an-ai-not-a-script-with-an-ai-label) |
| ✅ | How AI was used to make this, honestly | [14](14-talk-track.md#the-10-hardest-questions); in the Notion page too |
| ✅ | Review canvas with every screen, editable | 39 artboards in 10 rows, with notes: setup, the page, practice, losses, the three failures, control, coming back, edge cases, notifications |

## 8 · Business: why the broker would build it

| | Criterion | Status |
|---|---|---|
| ✅ | How the broker earns from it: spread and commission on Autopilot trades, new deposits into its accounts, clients who stay longer | [07-business-and-risk.md](07-business-and-risk.md#1--what-broker-gets) |
| ✅ | The conflict of interest, named and solved: more trades = more revenue, so the Autopilot must never be rewarded for trading more. Show what the design does about it (skipping is shown as a good thing, no "trades this week" goals, costs shown on every trade) | [07-business-and-risk.md](07-business-and-risk.md#2--the-conflict-of-interest-and-how-the-design-handles-it) |
| ✅ | Who it's for first, and who it's not for (e.g. clients who passed the Appropriateness Test, not first-week clients) | [07-business-and-risk.md](07-business-and-risk.md#4--the-first-version-and-how-it-grows) |
| ✅ | What a first version would be: the smallest launch that proves the idea (e.g. "Asks before each trade" only, forex majors only, practice mandatory) | [07-business-and-risk.md](07-business-and-risk.md#4--the-first-version-and-how-it-grows) |
| ✅ | Rollout: practice-only beta → real money for a small group → wider, with what has to be true at each step | [07-business-and-risk.md](07-business-and-risk.md#4--the-first-version-and-how-it-grows), with gates per step |
| ✅ | Metrics: one north star (e.g. clients still using it after 90 days within limits), with guardrails (complaints, share of accounts stopped by the loss limit, margin calls caused by Autopilot = 0) | [07-business-and-risk.md](07-business-and-risk.md#5--how-wed-know-it-works) |

## 9 · Regulation, risk and AI safety

| | Criterion | Status |
|---|---|---|
| ✅ | Which licence each freedom level needs: "Only suggests" ≈ investment advice, "Asks before each trade" ≈ execution with consent, "Trades on its own" ≈ portfolio management (suitability under MiFID II) | [07-business-and-risk.md](07-business-and-risk.md#3--regulation). Licence scope flagged to confirm with Legal |
| ✅ | EU AI Act: the client always knows it's an AI, and can see why it acted | [07-business-and-risk.md](07-business-and-risk.md#3--regulation). Risk class flagged to confirm with Legal |
| ✅ | Risk warning shown where the decision is made, with the broker's current figure | 74%, sourced |
| ✅ | Hard limits live outside the AI: the trading platform enforces the budget, loss per trade and stop level, so a model error can't break them | [06 · section 1](06-trust-and-control.md#1--limits-that-hold-even-if-the-ai-is-wrong) |
| ✅ | Explanations come from the trade's own data, never free-form AI text, so they can't invent a reason | [06 · section 5](06-trust-and-control.md#5--explaining-before-and-after) |
| ✅ | Every decision is logged and can be shown to the client, Compliance or a regulator | [07-business-and-risk.md](07-business-and-risk.md#3--regulation) (record keeping) |
| ✅ | The broker's own kill switch: stop every Autopilot at once in a market crisis, and what the client sees then | `?scenario=halted`: one banner on the list, page and control center; reason, what still works, next check; resume blocked, stop works |
| ✅ | When the strategy itself changes (a new model version), the client is told and asked before it applies | `?scenario=update`: what changed in version 2.4, that the rules didn't, and what it means at each freedom level; its own notification |

## 10 · Trust that matches reality

Trust should be accurate, not maximal. A client who trusts it too much is as much at risk as one who doesn't trust it at all.

| | Criterion | Status |
|---|---|---|
| ✅ | Losses shown as clearly as wins: worst fall next to win rate, result after fees, paused and stopped Autopilots counted | C1, A4, D-5 |
| ✅ | No claim it can't back up: no confidence %, no "AI predicts" | D-3 |
| ✅ | Guard against over-trust: a client who approves every request in under 2 seconds gets asked to read one, at random | `?scenario=quick`: 3 approvals in a row under 3 s without opening the reasons bring a note; *Show me the reasons first* locks Approve until the Why is opened. Never offers more freedom instead |
| ✅ | Each behaviour the design fights, named with the screen that fights it | [06 · Trust that matches reality](06-trust-and-control.md#6--trust-that-matches-reality) |
| ✅ | Weekly summary: what it did, what it skipped, what it cost, in one screen or email | Weekly summary sheet: result after fees, best and worst, costs paid, what it kept to (computed), the client's part. From the page, the away card and the Sunday notification |

## 11 · Beyond the app screen

The Autopilot works while the app is closed, and a request expires in 60 seconds, so most moments happen in a notification.

| | Criterion | Status |
|---|---|---|
| ✅ | Push notifications for each event: request, trade opened and closed, skipped, paused itself, failure, margin. Exact wording, shown on a lock screen | `/notifications`: 15 notifications in 4 groups, exact wording, on a lock screen, each tagged with who gets it; linked from setup and the demo controller |
| ✅ | Approving from a notification: what's allowed there and what needs the app (e.g. approve yes, change rules no) | Approve needs Face ID, Decline doesn't; rules, money and real money need the app (rules on the same screen) |
| ✅ | Quiet hours and the client being unreachable: requests expire, nothing happens, the client sees what they missed | `?scenario=away`: *While you were away* card from the last visit, with an approval made from a notification and an expired request |

## 12 · Edge cases a real launch meets

| | Case | Status |
|---|---|---|
| ✅ | Request expires; wallet too small; name taken; goal conflicts with risk | Built |
| ✅ | Can't act; order rejected; margin; gap past the stop | F1–F3 |
| ✅ | Market closed (weekend, holiday) when it wants to act or the client wants to stop | `?scenario=closed`: the stop is queued for the open; gap risk stated |
| ✅ | Partial fill: only part of the order went through | `?scenario=partial`: keeps 0.04 of 0.06 lot, doesn't chase the rest |
| ✅ | No connection, or the trading platform is down: what the client sees, what the Autopilot does | `?scenario=offline`: nothing new opens; server-side stops still work |
| ✅ | The client isn't verified yet, or failed the Appropriateness Test: can they practise? | `?scenario=unverified`: practice for everyone; *Move to real money* lists ID, Appropriateness Test and W-8BEN, each a step in My Profile |
| ✅ | The client trades the same market by hand at the same time | Answered in [03 · Edge cases](03-screen-map.md#edge-cases): it only sees its own account |
| ✅ | Stocks chosen without a W-8BEN form | Before real money: sign the W-8BEN, or leave the stocks out with one tap |

## 13 · Evidence it works for people

| | Criterion | Status |
|---|---|---|
| ✅ | A usability test plan: 5 clients, tasks ("set it up so you can't lose more than €100", "find out why it lost yesterday", "stop it now"), what counts as success | [07-business-and-risk.md](07-business-and-risk.md#7--the-usability-test): 7 people, 6 tasks, success criteria |
| ➖ | At least a quick test with 3 real people, with what changed after it. Rare in a design case, and the strongest proof of process | Not before 17 Dec. The plan is ready ([07 §7](07-business-and-risk.md#7--the-usability-test)) and it's step 4 of the next week |
| ✅ | Hypotheses written so they can fail: "practice first will raise the share of people who move to real money, not lower it" | [07-business-and-risk.md](07-business-and-risk.md#6--hypotheses-to-test-written-so-they-can-fail) |

## 14 · Polish that gets noticed

| | Criterion | Status |
|---|---|---|
| 🟡 | Motion: sheets, cards and the hold-to-start feel native; reduced motion respected | Present; not reviewed as a whole |
| ➖ | Euro amounts in the client's format (Polish client: `1 016,30 €`), and the copy file ready for Polish | Left out. Every word is in one file, ready for translation |
| ➖ | Dark mode, if the broker's app has it | Left out: the prototype follows the broker app's light theme |
| ➖ | VoiceOver pass on the key moments: request, Why card, stop | Left out. Labels are in place; a pass on a phone is in "What I'd do next" |
| ➖ | Haptics on hold-to-start and approve (on phones that support it) | Left out: iOS Safari has no vibration API for web pages |

## 15 · Ready for the presentation

| | Criterion | Status |
|---|---|---|
| ✅ | A 5-minute story: the problem, the one idea, three moments, what it means for the broker | [14](14-talk-track.md#the-5-minute-story) |
| ✅ | The 10 hardest questions and honest answers (e.g. "who is liable when it loses?", "why would a client pay for this?", "why not just copy trading?") | [14](14-talk-track.md#the-10-hardest-questions) |
| ✅ | What I'd do differently with more time, and what I'd cut for v1 | [14](14-talk-track.md#with-a-week-and-two-developers) |
| ✅ | Alternatives considered and rejected, with why (e.g. a chat assistant, copy trading, a confidence score) | [14](14-talk-track.md#alternatives-considered-and-why-not) |
| ➖ | A 2-minute video walkthrough for reviewers who won't click through | Dropped on 15 Dec: the brief doesn't ask for one. The Notion page carries the walk-through in screenshots and links instead |
| ⬜ | One entry link that holds everything: demo, case study, canvas, repo | The Notion page, 16 Dec |
| ⬜ | A tagged release (`v1.0`) so what they review doesn't change under them | Not made |

## 16 · Before sending

- [ ] Every ⬜ above is done or consciously dropped, with the reason written here (left on 15 Dec: real phones, Lighthouse, the public link, the Notion page, the tag. All for 16 Dec)
- [x] Section 0 re-read last: each line has a clear "yes"
- [x] A fresh read as a broker reviewer: can the idea be understood in 5 minutes from the README alone? (15 Dec: the README now opens with a five-minute route, doc 13)
- [x] Every link in the README and docs opens (15 Dec: one dead broker link replaced; axios.com and coindesk.com refuse scripts but open in a browser)
- [ ] The demo link works on a phone outside the home network
- [x] Final `npm test`, `tsc`, `eslint`, `npm run build` all pass
