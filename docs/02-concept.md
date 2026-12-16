# 02 · Concept — Autopilot

> Status: **draft v2 for review** · 2026-12-14
> Builds on [01-research.md](01-research.md) and [01a-references.md](01a-references.md). Each principle names the finding it comes from.
> v2 adds principle 7 (history you can't rewrite) and drops the "confidence" band.

## The one-liner

**An AI that trades for you on a ring-fenced account, inside a mandate you sign, and earns more autonomy only by showing its work.**

## Why "Autopilot"

The aviation metaphor already covers all five areas of the brief:

| Brief asks for… | In a cockpit |
|---|---|
| Setup — goals, risk, hard limits | The pilot sets heading, altitude and speed limits before engaging |
| Communicating reasoning | Instruments always show what the autopilot is doing and why |
| Staying in control | One button disengages it, instantly, at any moment |
| Trust over time | Pilots hand over more as the system proves itself on each route |
| When things go wrong | The autopilot **hands control back** when conditions exceed what it can handle |

The last row is the key one. A good autopilot doesn't push through conditions it can't handle: it gives control back. Ours does the same.

*Alternatives considered:*
- *"Copilot": the name belongs to Microsoft, and it suggests a chat helper rather than something that acts.*
- *"Bots": reads cheap, and suggests rigid algorithms rather than AI.*
- *"Mandate": accurate but cold.*

## Seven design principles

### 1 · Limits enforced by architecture, not by promises  ← *Finding 2*
Each Autopilot gets its **own trading account**, funded by a transfer from the client's wallet. It can't see or touch anything else.

Loss is shown in **two layers**, because a stop can't guarantee its price:
- **Guaranteed maximum = the account balance.** The money in the account is the most that can be lost. Negative balance protection means the client never owes more than that, and setup says so in plain words.
- **Max-loss floor = a target.** When equity reaches it, the Autopilot stops and closes positions. Setup warns: *"In a fast market or a weekend gap, the close can land below the floor."*

**Set aside (optional).** A share of each **new profit high** goes back to the wallet automatically, where the Autopilot can't use it. After a drawdown, it has to recover to the previous high before setting aside resumes. Profit becomes money the client keeps, not just a number on a chart.

### 2 · Setup continues the onboarding the client already finished  ← *Findings 3, 5*
Setup reuses the **"PART x/5" rhythm** from sign-up, and pre-fills from the Appropriateness Test and Economic Profile:

1. **Goal** — the option matching the appropriateness answer is listed first; the client picks. Conflicts get flagged *("You told us you want to preserve capital. Leveraged CFDs are a poor fit for that. Here's what that means…")*.
2. **Markets** — which instruments it may trade. It starts narrow, e.g. FX majors only. Each chip shows its leverage cap (EUR/USD 1:30).
3. **Risk** — max risk per trade and the max-loss floor, shown in **money first, % second**, never in pips or leverage.
4. **Autonomy** — see principle 3. It starts at the lowest level that makes sense.
5. **Rehearse & engage** — choose **Demo first** (the default for new clients, using the broker app's existing Live/Demo switch) or Live. Then fund, review the mandate in one sentence, and **hold to engage**.

### 3 · Autonomy is earned, in three levels  ← *Finding 4*

| Level | Name | Behaviour | How you get here |
|---|---|---|---|
| 1 | **Suggest** | Finds setups; you execute with one tap | Default for clients new to leveraged products |
| 2 | **Ask first** | Prepares the trade and asks *"I'm planning to…"* | Default for experienced clients |
| 3 | **Within mandate** | Acts on its own and tells you right after | **Offered, never automatic**, after a track record (*"You approved 18 of my last 20 plans"*) and the extra knowledge check |

**A plan expires.** An "Ask first" plan lasts 60 seconds, or until the price moves past its entry zone, whichever comes first. Then it disappears with *"Expired — price moved past my entry zone."* There's one attempt per setup, and it never quietly retries for a better price.

**Demotion is automatic.** Breaching the drawdown threshold drops the Autopilot a level and pauses it. The client can step down at any time with one tap.

This gradient also follows the regulatory one (signals → client-directed → discretionary). *To validate with Compliance.*

### 4 · Making it safer is instant; making it riskier takes a cooling-off period  ← *Pain point 2*
- **Tighten** a limit, pause, or step down a level → takes effect **immediately**.
- **Loosen** a limit or step up a level → takes effect **after 24 hours**, and can be cancelled.

Loosening limits right after a loss is the classic revenge-trading move. The design adds friction to exactly that action and nowhere else.

### 5 · Every action carries its reasoning  ← *Pain point 6*
The **Why card** is written before and after every action:

- **What** — "Buy EURUSD, 0.03 lot"
- **Why** — the signal in one plain sentence, plus the context
- **At risk** — "€42 if the stop is hit (0.8% of this account)". Money, not pips.
- **Exit plan** — what would make it close, in both directions
- **What would prove me wrong** — the condition that invalidates the idea (*"If EUR/USD closes below 1.0820, this setup is wrong and I'll exit."*)
- **Within mandate** — which limits this trade uses, as small meters

After the fill, the card gets a **receipt**: signal price → fill price → slippage, order ID, and which mandate version it ran under.

Over time the Why cards add up to the **trading journal** most clients never keep.

### 6 · Failure is a designed state, not an error toast  ← *Finding 4*

| Situation | What the Autopilot does | Tone |
|---|---|---|
| **Quiet market** | Logs *"No trade — nothing met the plan today"* in the feed. Doing nothing is a valid outcome, not a breakdown | Calm |
| **Can't act within limits** | Skips the trade and says why: *"Gold setup needed €180 risk; your cap is €100."* Offers **[Keep skipping]** first and *Review limits* second, with no nudge to loosen | Calm, factual |
| **Waiting for the broker** | Shows "Sending to market…" and locks the controls until the broker confirms, so no order is sent twice | Neutral |
| **Trade fails** (rejected, slippage, market closed) | Reports what happened, doesn't retry blindly, says whether exposure changed | Precise |
| **Data stale or venue down** | Stands down **for the affected Autopilot only** and says so. No global red banner | Factual |
| **Losing trade** | Post-mortem: what happened, **was it within plan**, what it will and won't change. No "bad luck", no consoling | Honest, accountable |
| **Gap through the floor** | Explains the difference: *"Floor €800, closed at €776 — the market opened below it."* | Honest |
| **Drawdown threshold hit** | Pauses itself, drops one autonomy level, hands control back | Clear, no drama |
| **Margin falling** | Warns early and de-risks per the mandate before the broker's **50% close-out**, explaining each step | Urgent but not alarming |
| **Abnormal conditions** (major news, weekend gap, spike) | Stands down and says so in advance: *"NFP at 14:30. I won't open new trades from 14:00 to 15:00."* | Proactive |

### 7 · History you can't rewrite  ← *Brief: "how trust is built (or lost) over time"*
- **Mandates are versioned.** Editing limits creates v2. The record of each version stays intact, and every trade shows which version it ran under.
- **Totals stay honest.**
  - The overview counts **every** Autopilot, including paused and stopped ones. Moving a losing bot out of view must not improve the headline number.
  - Top-ups are shown as deposits, never as returns.
  - The default period is **since start**, net of fees.
  - Win rate is never shown alone: it always sits next to net P&L and the worst drawdown.
- **Lifecycle:** Running → Paused (keeps positions, opens nothing new) → Stopped (asks first: *close positions* or *hand them to me*). A stopped Autopilot stays readable in history.
- **Stable identities.** Each Autopilot gets a shape-and-colour avatar (6 shapes grown from the broker's hexagon × 8 colours, one shared face) that never changes with performance, so three of them stay easy to tell apart.

## Key decisions

| # | Decision | Why |
|---|---|---|
| D-1 | A separate account per Autopilot | The budget becomes physical, not a promise |
| D-2 | Riskier changes take 24h; safer ones are instant | Targets revenge trading specifically |
| D-3 | **No AI "confidence %"** — show "what would prove me wrong" instead | A % reads as a probability of profit and anchors trust on a number the model can't back up. An invalidation condition can be checked |
| D-4 | The plan expires; one attempt per setup | Stops the client approving a stale price, and stops the bot chasing entries |
| D-5 | The overview counts all Autopilots, including paused and stopped | A survivorship-biased dashboard is the fastest way to lose trust once it's noticed |
| D-6 | A 7-day **practice run** on virtual money by default, then the client decides whether to move to real money | Starting is the scariest moment. Practice shows the Autopilot keeping its limits and explaining itself before any real money is at stake. Moving to real money suggests a smaller amount, and practice results are kept apart, never added to real ones |

## The assistant's voice — a visual rule

> **When the Autopilot speaks, it speaks in the brand's voice.**

- Everything stays in **SF Pro**, the only typeface the broker's app uses. Fraunces belongs to the broker's marketing site, not to the product, so it is not used here.
- The Autopilot's own words ("I'm planning to…", "I closed this because…") are set apart by **layout**: its avatar and name above the text, quotation marks around its read-back of the rules, a larger size in the activity feed.
- System facts (prices, balances, limits) are plain rows and figures.

The client can always tell an AI judgement from a hard fact at a glance. That makes it a trust feature as much as a style choice.

## What the prototype will show

A **demo controller** (long-press the client name on Trading) jumps straight to each state, so a reviewer on a phone never has to wait.

| # | Scenario | Brief area |
|---|---|---|
| 1 | First launch: a tip on the new tab → a short intro → practice or real money → goal, markets, money, freedom → a check page, with your own rules if you want them → **hold to start** | Setup |
| 2 | *"I'm planning to buy EUR/USD…"* — approve / adjust / decline, with the expiry timer and the "Sending to market…" state | Reasoning (before) |
| 3 | Three weeks in: dashboard, a feed that includes skipped days, Why cards with receipts | Reasoning (after), trust |
| 4 | A losing trade and its post-mortem, including a gap through the floor | Trust after a loss |
| 5 | Margin falling → the Autopilot de-risks and explains | Failure |
| 6 | Control Center: pause, **stop & close all** (hold to confirm), limits with cooling-off, mandate versions | Control |
| 7 | Three Autopilots at once, each on its own account, with an honest combined total | Scale |

## Out of scope, deliberately

- Real market data and real execution. The prototype is fully simulated; the README says so once, and the screens look like the real app so they can be tested with clients.
- Strategy configuration (indicators, timeframes). Clients pick a goal and limits, not an algorithm.
- Chatting with the Autopilot. The value is in what it does and explains, not in conversation. *(It's the obvious next step to discuss.)*
