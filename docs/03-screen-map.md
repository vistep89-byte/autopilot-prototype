# 03 · Screen map

> Every board on the review canvas, in the order of the story, with the note it carries there: what the screen shows and why it exists.
> Generated from the same list the canvas is built from, so the two can't drift apart. Brief: the design brief. Concept: [02-concept.md](02-concept.md).

Every screen is shown full length on the canvas, with real text and vector icons, exported from the running prototype.

## Start here: what is on this canvas, and how to try it on your phone

The first board: what each row holds, the prototype link with a QR code, how to add it to the home screen on iPhone and Android, and how to jump to any moment from the demo controller.

## Research: what people want, what worries them, and what it is all built on

The journey map ([11-journey-map.md](11-journey-map.md)), what the product does beyond the brief, and what it is built on: The broker's app today, the EU rules, how retail traders lose and what they automate, how other apps run bots and agents ([01-research.md](01-research.md), [01a](01a-references.md), [01b](01b-agent-references.md), [04-sources.md](04-sources.md)).

## Design system: every screen is built from these parts. Change one here and every screen follows.

| Screen | What it shows and why |
|---|---|
| **DS1 · Foundations: colour, type, radius, icons** | Colours, type sizes and corner radii. Colours come from the live app, with the greys darkened a bit so text passes contrast checks. Eight text sizes, one icon set. |
| **DS2 · Buttons and their sizes** | Every button in the app is one of these. Three sizes: 56 for the main action on a screen, 48 inside a card or sheet, 40 for a choice inside a card. |
| **DS3 · Panels, notices, tiles, tags, timeline** | Everything that groups content: panels, notices, tiles and tags, plus the timeline and the price ladder a trade is told with. Each panel colour has one job, so a warning always looks like a warning and an info box always looks like info. |
| **DS4 · Lists and inputs** | The iOS grouped list (rows that open something, switch something, or just show a value), headings, and inputs like chips and the step bar. Section labels and help text line up with the list's left edge. |

## 1 · Finding Autopilot

| Screen | What it shows and why |
|---|---|
| **A1 · Trading home: the new tab** | The Trading home as it is today, plus the new Autopilot tab. A small tip points it out once: tap it to open, ✕ to dismiss. Nothing else on this screen changes. |
| **A2 · First visit** | What people see the first time they open the tab: one message, three short lines, two buttons. How it works isn't wired in this prototype on purpose: fewer screens, each one finished. Fits on one screen. |
| **A3 · One Autopilot** | The list with one Autopilot on a quiet day: your result after fees, then its card. Nothing else on purpose. |
| **A4 · Several Autopilots** | Several Autopilots. Real money and practice are never added up: the top number is real money only, and Nova shows its practice result on its own card. Rex paused itself, and its card says so. |

## 2 · Setting one up. B11–B14 are an optional sheet over the check page.

| Screen | What it shows and why |
|---|---|
| **B1 · How to start: real money waits for the checks** | First question: practice or real money. Someone new to the broker can start practice right away. Real money waits until their ID and the CFD questions are done. Nothing is picked for you. |
| **B2 · Checks done: real money opens** | Same screen once the checks are done (in the prototype, Finish the checks does it at once). Real money opens, with one line saying why. People who already did the checks start here. |
| **B3 · Goal** | Four goals, each saying how long it holds trades and how often it trades. The one that fits your test answers comes first. No goal is a number like '+5% a month', because that pushes it to trade harder when it's behind. |
| **B4 · Markets: nothing picked yet** | Markets, before you pick anything. The broker's real CFD list, with its own tickers and plain names. Things like trading hours only show up once you pick from a group, so the list stays calm. |
| **B5 · Markets: gold picked** | Gold picked. It warns you right there: gold's smallest trade risks about €17, more than your €10 a trade. Better to hear it now than to wonder later why it never trades gold. |
| **B6 · Money and how much it can lose** | How much it can lose, in euros, not percent: €5, €10 or €20 a trade. It also pauses after a bad day and keeps at most 3 trades open, because a per-trade limit alone doesn't stop ten losses in a row. |
| **B7 · Who presses the button** | Who presses the button. Ask before each trade is the safe start. Trades on its own unlocks after 30 days within limits. If you don't answer a request, nothing happens. |
| **B8 · Check and start** | One page to check before it starts: name and look, what it will do in one sentence, the rules it always follows, then money, costs and your own rules as one list. Each row opens where you change it. |
| **B9 · Make it yours (sheet)** | Name and look only: one of 6 shapes grown from the broker's hexagon, one of 8 colours, and a name. Every Autopilot has the same face in the same place, so any mix still reads as one family. Nothing here changes how it trades, and the sheet says so. |
| **B10 · Leaving halfway** | Leaving halfway. ✕ is on every step. If you've answered anything, it asks once: save and leave, keep going, or throw it away. |
| **B11 · Your own rules (optional sheet)** | Optional, over the check page. Type how you trade, or tap the mic and say it. Below are plain settings you can switch on. Every rule here can only make it stricter, never riskier. |
| **B12 · Your own rules: in your words** | Same sheet, with your words in it (in the prototype the mic fills in an example). One button appears: Turn into rules. |
| **B13 · Your own rules: what it understood** | It reads your words back as numbered rules, each next to the words it came from. If something is unclear it asks instead of guessing. Nothing applies until you tap Use these rules. This step is what makes free text safe. |
| **B14 · Your own rules: added** | Your rules are in. Edit reopens them. Back on the check page, the row says how many were added. |

## 3 · Practice first, then real money

| Screen | What it shows and why |
|---|---|
| **D1 · Practice: day 3 of 7** | Practice, day 3 of 7: what it has done so far, on virtual money with real prices. Nothing moves to real money unless you say so. |
| **D2 · Practice done** | Practice is over. It shows what happened, and you decide: real money, more practice, or stop. This week is how people get over 'can I trust it with my money?'. |
| **D3 · Before real money: the checks** | Before real money: the same checks the broker's app already uses (ID, the EU test, the W-8BEN for US stocks). Practice keeps going while you do them. |
| **D4 · Move to real money** | Moving to real money. It suggests starting smaller than you practised, keeps the same rules, and you hold to confirm. Practice results stay separate. |

## 4 · The Autopilot page

| Screen | What it shows and why |
|---|---|
| **C1 · The Autopilot page** | The page of one Autopilot. Result and return at the top, the chart from zero (drag to read any day), then four tabs. Pause and Change rules always sit at the bottom. |
| **C2 · Trades tab** | Trades tab: what's open, with the stop and target waiting on the broker's server; how each market did; every closed trade with what closed it (hit target, hit stop, closed early). Sizes come from the limit: €10 on EURUSD with a 34-pip stop is 0.03 lot. |
| **C3 · Rules tab** | Rules tab: your setup answers, in the same words and order as setup. The limits that stop it live under Safety. Change rules opens one sheet for everything. |
| **C4 · Safety tab** | Safety tab: room left before it stops, the limits you set, and what protects your money. Change limits at the bottom opens the same sheet, at the money part. Stop is here too. |
| **C5 · Change rules: riskier waits 24 h** | Change rules uses the same fields as setup. Under each change it says when it starts: less risk right away, more risk after 24 hours, so a bad day can't turn into a rushed, riskier setup. |
| **C6 · A riskier change, waiting** | A riskier change waiting out its 24 hours, with Cancel. Nothing changes until then. |
| **C7 · Stop for good** | Stop for good. Before you confirm, it says exactly what happens to open trades and to the money. |

## 5 · One trade, start to finish: the request, the answer, why it traded, and what you tell it

| Screen | What it shows and why |
|---|---|
| **T1 · A request waiting, in the list** | The list when it needs you: the request sits above the card, with what it wants to do and what's at risk. Tap to answer. |
| **T2 · The request on the page** | The request on the page. It only shows up when Atlas wants to trade, and it goes away once you answer. Approve three in a row in under 3 seconds each, and it asks if you're actually reading. |
| **T3 · Approved** | Right after you approve: the trade is open, with the price you got and how far it was from the plan. |
| **T4 · Why it traded: a win** | Why it traded, after a win: the reason, what was at risk and the exit plan; then how it ended, from target to stop, with what each price makes or loses; what happened (bought, stop moved to the entry once it was up by its risk, hit the target); and the result line by line: price move, commission and spread, overnight. At the bottom, Tell Atlas. |
| **T5 · A note on a trade** | A note in your own words. Atlas says what it understood and suggests a stricter rule. Add it, or keep it as just a note. A note alone never changes how it trades. |
| **T6 · The rule from a note** | The rule you added, in the Rules tab, with the trade it came from. You can remove it like any other rule. Nothing gets retrained behind your back: the change is a rule you can see. |
| **T7 · After a loss** | After a loss: was it within plan, what happened, and what changes next time. Losses get the same honest card as wins. |

## 6 · Staying in control

| Screen | What it shows and why |
|---|---|
| **G1 · Control center** | Control center: what each Autopilot may do, in one place: Can, Needs you, or Never. Pause all sits at the top. Taking freedom away works at once. |
| **G2 · Close a trade yourself** | Close any trade yourself, any time. It shows the price you'd get after costs, and Atlas won't reopen it. |
| **G3 · Markets and money: one riskier change at a time** | Changing markets and money. Removing a market or taking money out works now; adding waits 24 hours. Only one riskier change at a time, so two can't stack up. |
| **G4 · A new version of the AI** | A new version of the AI never changes your rules. It says what changed in plain words, and asks before each trade until it has a record on the new version. |

## 7 · Coming back

| Screen | What it shows and why |
|---|---|
| **H1 · While you were away** | Back after a few days: one card sums up what happened while you were away, including the idea that expired. Then the usual page. |
| **H2 · Weekly summary** | Sunday summary: the week after costs, best and worst trade, and what it stuck to. Below, what your notes add up to: three exits marked too early, so it suggests a rule. One note alone never does. |
| **H3 · Every notification** | Every notification, word for word. It trades while the app is closed, so a lot happens here. Approving from the lock screen needs Face ID, declining doesn't. Requests and losses ignore quiet hours. |

## 8 · When something goes wrong: the three failures the brief asks for

| Screen | What it shows and why |
|---|---|
| **F1 · Can't trade within your limits** | Five days, four setups, none fit your limits. It says so instead of going quiet, and offers two ways on: keep waiting, or look at the rules. |
| **F2 · Order rejected** | You approve, the price moves more than allowed before the order fills, so the market cancels it. Nothing opened, nothing lost, and it doesn't chase a worse price. |
| **F3 · Margin call** | A price gap plus higher margin on pound pairs pushes margin down. Autopilot acts first, well before the broker's margin call, closes one trade, and never asks for more money. |
| **F4 · Failures in the list** | How those failures look in the list: one line on the card says what happened, so a problem never hides behind a green number. |

## 9 · Other things that can go wrong

| Screen | What it shows and why |
|---|---|
| **I1 · Paused itself after losses** | It lost more than you allow, so it paused itself and now only suggests trades until you say otherwise. |
| **I2 · the broker paused every Autopilot** | In extreme markets the broker can pause every Autopilot at once. Open trades keep their stops, nothing new opens, and you can still close or stop. |
| **I3 · Market closed** | The market's closed, so a close you asked for waits for the open. The card says when, and what a weekend gap can do to the price. |
| **I4 · Only part filled** | Only part of the order filled. It keeps what it got, with the same stop and target, and doesn't chase the rest at a worse price. |
| **I5 · Can't reach the market** | It can't reach the market. Nothing new opens, open trades keep their stops on the broker's server, and it retries every 30 seconds. |

## Drafts: set aside, not in the flow

| Screen | What it shows and why |
|---|---|
| **Draft · A walk-through in four scenes** | Set aside: one trade as a walk-through in four scenes. One possible answer to what How it works could open, once it gets a screen of its own. |

## Demo controller

Long-press the client name on Trading to jump to a scenario. Each also opens by URL, `?scenario=<name>`:
`fresh` (first launch) · `one` (three weeks in, a request waiting) · `calm` (the same, nothing waiting) · `several` · `stuck` · `rejected` · `margin` · `unverified` · `quick` · `halted` · `update` · `away` · `closed` · `partial` · `offline`.
