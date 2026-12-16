# 06 · Trust and control, on one page

> The brief: *"your approach to trust and control, given the assistant has real transactional power"*. This is that approach, in the order a reviewer would ask about it.

## The idea in one line

**Trust is earned in small, visible steps, and every step can be taken back at once.** The Autopilot never gets more power than it has shown it can handle, and the client can always take power away faster than it was given.

## 1 · Limits that hold even if the AI is wrong

The money rules are not instructions to the AI. They are enforced around it, so a bad model decision still can't break them.

| Limit | How it's enforced |
|---|---|
| Most it can ever lose | The budget sits in its **own trading account**. Money in the wallet can't be reached |
| Most it can lose on one trade | Every order carries its stop when it's sent. No stop, no order |
| Stop level | When the account reaches it, everything closes and the Autopilot stops |
| Markets | Orders outside the chosen tickers are refused |
| Never below zero | The broker's negative balance protection |
| Margin | It acts at 150% margin level, before the broker's 100% margin call |

## 2 · Who may do what

The same model is on screen in the **control center** (`/autopilot/control`), read from each Autopilot's own rules.

| Action | Autopilot | Needs the client | Never |
|---|---|---|---|
| Open a trade | "Trades on its own" only | "Asks before each trade": OK within 60 s, or it expires · "Only suggests": the client places it | |
| Close its own trades at stop or target, or to protect margin | ✓ | | |
| Send 50% of each new high to the wallet | ✓ (if on) | | |
| Move a stop further away | | | ✓ |
| Add to a losing trade | | | ✓ |
| Take money from the wallet | | | ✓ |
| Ask the client to add money to save a trade | | | ✓ |
| Change its own rules | | | ✓ |
| Close any trade by hand (override) | | ✓ at any time | |
| Pause one, or all at once | | ✓ at any time | |
| Stop for good and return the money | | ✓ at any time | |

## 3 · Changing power: fast to take away, slow to give

| Change | When it applies | Why |
|---|---|---|
| Less risk per trade, a higher stop level, less freedom | **At once** | Taking power away should never wait |
| More risk, a lower stop level, more freedom | **After 24 hours**, cancellable until then | Stops changes made in the heat of a loss (revenge trading) |
| "Trades on its own" | Only after **30 days on real money** without breaking a limit | Freedom is earned, not chosen in the first minute |
| After it loses 10% of its budget | It **steps back** to "Only suggests" by itself | It hands control back before the client has to take it |

## 4 · Trust before real money

New Autopilots start in **practice**: 7 days on a demo account, with the same rules and real prices. The client sees it keep its limits and explain itself before any real money is at stake. Moving to real money suggests a smaller amount, and practice results are kept apart, never added to real ones.

## 5 · Explaining, before and after

| Moment | What the client sees |
|---|---|
| Before | *"I'm planning to buy USDJPY."* Size, money at risk, within limits: yes, and **what would prove me wrong** |
| After | The Why card: what, why, at risk, exit plan, a receipt (signal price, fill, slippage, order id) |
| Not acting | Every skipped setup, with the reason, in the activity feed |
| After a loss | Was it within plan, what happened, what changes |

Explanations are **built from the trade's own data** (the level, the stop, the target, the price that triggered it), not written freely by a language model. So an explanation can't invent a reason the trade didn't have, and every number in it can be checked against the receipt.

There is **no confidence %**: a number like "82%" reads as the chance of profit, which no model can promise. "What would prove me wrong" can be checked.

## 6 · Trust that matches reality

The aim is accurate trust, not maximum trust. A client who trusts it blindly is as exposed as one who doesn't trust it at all.

| Trader behaviour | What the design does | Where |
|---|---|---|
| Revenge trading after a loss | Riskier changes wait 24 hours | Rules sheet, C5–C6 |
| Moving the stop to "give it room" | The Autopilot can't, and the client can't widen it either | Control center, Why card |
| Overconfidence after a winning streak | Worst fall shown next to win rate; results after fees | Autopilot page, C1 |
| Survivorship bias | Paused and stopped Autopilots stay in the totals | List, A4 |
| Fear of starting | Practice first, then a smaller real amount | D1–D4 |
| Blind approval | Each request shows what would prove it wrong; it expires instead of waiting | T2 |
| Chasing a missed trade | A rejected order is never retried at a worse price | F2 |
| Throwing money at a losing position | It never asks for more money to save a trade | F3, control center |

## 7 · When something goes wrong

Every failure is pinned to the top of the page until the client has read it, says what was and wasn't affected, and offers the next step. See F1–F3 in [03-screen-map.md](03-screen-map.md).

## 8 · The emergency path

- **Pause all**: one tap in the control center. Open trades keep their stops; nothing new opens.
- **Stop for good**: closes every trade, returns the money to the wallet, keeps the history.
- **The broker's own switch**: in extreme markets, the broker can pause every Autopilot at once. The client sees why in the control center and gets a notification.

## 9 · Telling it what you think

Every trade's Why card ends with **Tell Atlas**: a quick reaction (Good call · Closed too early · Too big · Shouldn't have traded) or a note, typed or spoken. This is how a client calibrates it without learning its settings.

- **A note never changes trading by itself.** Atlas says what it understood and, when the note points at something it can act on, drafts a rule. The client taps *Add rule* or keeps it as *Just a note*.
- **Drafted rules are stricter only**: a pause after UK data, half the risk on one market, no new trades late on Fridays, a higher profit target. A note can't make it take more risk.
- **One exit marked "too early" is not a pattern.** It says so and waits. Three in a week, and the weekly summary suggests a rule, which the client can add or ignore.
- **No silent retraining.** What changes is a rule the client can see in *Your own rules* and on the Rules tab, with the trade it came from, and can remove like any other.

Screens: T4–T6 and H2 on the canvas. Code: `src/domain/feedback.ts` (tested), `src/features/autopilot/TradeNotes.tsx`.
