# 10 · Setup v2: limits first, the AI's logic, your own rules if you want them

> Status: **proposal for review** · 2026-12-15
> Built from [reports/Як налаштовувати Autopilot.md](../reports/Як%20налаштовувати%20Autopilot.md). On the canvas, row 2b is today's setup and row 2c is this one, step under step.
> In the prototype: `/setup`. This flow replaced the old one; the canvas keeps the old six steps as "Setup today" for comparison.

## The problem

Today's setup covers the brief (budget, instruments, risk tolerance, maximum loss), but a client who really trades can't find the rules they think in:
- how much at once;
- how much in a day;
- when it trades;
- how it gets out.

The research says retail CFD clients lose on **exits, frequency and size**, not on picking the direction:
- In 43 million FXCM trades, the average loser was 83 pips and the average winner 43.
- Only about 10–13% of trades carry a stop.
- Clients with 100+ trades a year lose about 9× more than those who trade less.

So the depth worth adding is **limits**, not a strategy builder.

## The rule for depth

One flow, three layers. A beginner sees no new questions. A trader finds every rule they look for, one tap away.

| Layer | Who sees it | What's in it |
|---|---|---|
| **The six steps** | Everyone | The same questions as today. Risk per trade is now a share of the money (0.5 / 1 / 2%, shown in euros first). Two new limits appear as facts, already set. |
| **Your own rules** | Whoever taps the row on the check screen | One iOS-style list: when it trades, how it exits, how much at once, direction. Plus a field to describe it in your own words. |
| **The AI's judgement** | Explained after every trade | Entry, exact stop and target, size, effective leverage. Each Why card names the rule that applied. |

## What changed, step by step

| Step | Change | Why |
|---|---|---|
| 1 · How to start | None | Already right. |
| 2 · Goal | Each goal says how it trades: holding time and how often | Traders think in style and holding time. This makes the goal concrete without a new question. |
| 3 · Markets | A market whose smallest trade risks more than the per-trade limit says so when picked | Markets and risk depend on each other. Today gold silently can't trade at €10 a trade. |
| 4 · Money | Risk per trade as a share of the money. "Set for you": up to 3× that in a day, then a pause; up to 3 trades at once | Fixed €5/10/20 doesn't scale from €500 to €5,000. Without the daily and at-once limits, the per-trade limit limits nothing. |
| 5 · Who presses the button | One line: "No answer, no trade" | Under ESMA's copy-trading briefing, an unanswered plan that executes anyway counts as portfolio management. Ours is cancelled, and now says so. |
| 6 · Check and start | "Rules it always follows", which were hidden until now. A row to "Your own rules". | Trust: these are the rules a trader looks for first, and they already exist. |
| 7–10 · Your own rules (new, one sheet) | Opened from one row on step 6 as an iOS page sheet over the flow: a title and Done, none of the flow's back, ✕ or step bar, so it never reads as step 7. A card at the top changes in place: *Describe how you trade* → type or say it → *What I understood* → the rules from your words. Below it, one list: hours, weekends, holding time, minimum target, break-even, trailing stop, trades a day, at once, daily loss, leverage ceiling, one trade per currency, direction. A bottom button appears only while the card needs one: Turn into rules, then Use these rules. | One optional sheet, one title, no third level: nobody has to find their way back. Text is a draft; the read-back is what's stored and run. A rule without a stop is a question, never a default. Every rule can only make it stricter. |

## Hard lines

- Leverage is never asked for. Risk is position size × stop distance; leverage is a result, shown in the Why card. A ceiling below the ESMA cap is an optional rule.
- Rules from your words can only narrow the mandate. Adding a market is the one widening allowed, and it asks first.
- No stop, martingale and unlimited averaging down are refused, with the reason.
- Nothing an LLM writes runs directly: the confirmed rules do, the same way every time.

## Open for the broker

- Whether "Trades on its own" needs a portfolio-management licence (report, open question 1).
- The defaults (3× a day, 3 at once, weekends off) are design judgement, to test with clients.

## Why the goal has no number

The brief asks for goals. Setup asks for one in words (grow steadily, catch short-term moves, protect positions, keep what I have), never as a return target such as "+5% a month". This is deliberate:

- **A target changes behaviour.** An Autopilot that is behind its number has a reason to trade more and bigger, the same pattern that makes manual traders chase losses. A loss limit has no such pull.
- **A target reads as a forecast.** Under MiFID II, anything that looks like a statement about future returns has to be fair, balanced and carry warnings. A number the client typed in, shown with a progress bar, looks like one, and Compliance would have to sign it off.
- **The two halves stay apart.** The goal says *how* it trades (how long it holds, how often). Step 4 says *how much it may lose*: risk tolerance in money (Careful €5 · Balanced €10 · Bolder €20 a trade) and the floor.

Results are still shown honestly afterwards, net of fees and since start, so the client can judge whether the goal is being met without the Autopilot steering towards a figure.
