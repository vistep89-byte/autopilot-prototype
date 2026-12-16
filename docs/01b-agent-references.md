# Bots and AI agents on iOS: how others set them up and keep them in check

> Round 2 of references (14 Dec 2026). Round 1 ([01a](01a-references.md)) looked at trading screens.
> This round asks one question: **how do iOS apps let people create an agent, decide what it may do, and take control back?**
> Sources: Mobbin (iOS flows and screens) plus public coverage of agentic trading launches. Links at the end.

## What we looked at

| App | What it is | Why it matters to us |
|---|---|---|
| **Binance** — Trading Bots | Rule bots: Grid, DCA, Rebalancing. Create from a marketplace or by hand. | The most common bot setup in trading apps today |
| **OKX** — Trading Bots | The same idea, plus "Lead bots" to copy, and Demo trading next to them | Shows how a bot list sells itself, for better or worse |
| **Robinhood** — Agentic Trading (beta, May 2026) | AI agents trade stocks for the client | The closest real product to our brief |
| **Bybit** — AI Subaccounts, AI Strategy bots | An AI agent trades inside a capped subaccount | A broker's answer to "how much can it lose?" |
| **Muse** — personal AI agent | An agent with a name and avatar that acts in your apps and asks before it spends | The best control model we found, and not from trading |
| **WhatsApp** — Create an AI | 5-step wizard to make a character | Pure identity: personality, look, name |
| **Notion AI** — Customize | Avatar accessories plus instruction templates | Light customization that doesn't get in the way |
| **GitHub** — agent sessions | A coding agent writes a plan, you approve it | "Plan, then act" in a single tap |
| **Me+** — AI routines | The AI proposes a plan card: add, edit or discard | Three-way answer to a proposal |

## Findings

### 1. Setup: rule bots ask for parameters, agents ask for intent

- **Binance and OKX ask for numbers.** You set price deviation, take profit, base order size and max DCA orders. Advanced options sit behind a fold: trigger price, cooldown, price range and stop loss.
  - Parameters come from three tabs: **AI**, **Popular** (copy someone's settings) and **Manual**.
  - The client sees a strategy, never a "who".
- **Binance explains the strategy first.** A 4-step explainer runs before "Create Spot Grid". Its last step, *Suitable markets*, says plainly where the bot does well (sideways), where it is fine (upward) and where it fails (downward).
  - This is the only honest "when this goes wrong" moment we found in any bot setup.
- **Binance validates in place.** "Insufficient balance for bot creation" shows inline, and Create stays disabled.
  - There is also an explicit checkbox: *End the bot once stop loss is triggered*.
- **WhatsApp asks about personality, not limits.** The wizard runs: describe it, pick a role and traits as chips, get a generated look, name it (with suggestions, 0/30), then it greets you with suggested first messages.
- **Notion keeps customization small.** You get an avatar with accessories and 3 instruction templates: *Sidekick*, *Minimalist* (brief) and *Analyst* (detailed analysis).

**For us:** Our order is right: limits first, identity last. Rule bots never get to identity at all, and chat characters never get to limits. Nobody does both. That combination is our position.

### 2. Before you hand over control: one honest screen

**Muse** shows a single screen, *A few things to know*, before the agent can act. It makes three points:
1. It can act for you, and it can make mistakes.
2. It keeps working after you close the app.
3. You decide what it can access, and which actions need your approval.

Bank assistants do the same, for example **Starling**'s *Data access* screen. It says which accounts the assistant can touch, that it can be switched off at any time, and that it can make mistakes, so check before you accept.

**For us:** our Autopilot intro should say exactly these three things, in this order. It should be in the client's words, not legal text.

### 3. Approvals: the request card is the core pattern

- **Muse puts the request in the conversation.**
  - The avatar's status line changes to **"Needs approval"**.
  - A card shows what it wants to do, where, how it will pay and the estimated total, with **Deny** and **Allow** buttons.
  - The card also sets a ceiling: *it may complete the same purchase for this amount or less*. Approval covers a price limit, not a blank cheque.
- **Muse lets you take over mid-task.** While the agent is working, two buttons are always there: **Stop task** and **Take control**.
- **GitHub uses one button.** Its agent writes a plan and asks *Approve plan and start work* (or *Exit plan mode*).
- **Me+ offers three answers:** *Add to my schedule*, *Help me edit it* and *Discard plan*.

**For us:**
- Our request card already has expiry and "won't retry at a worse price".
- From Muse, take the **price ceiling** and put it on the card: *Fills at 151.45 or better, or not at all*.
- From Me+, take the third answer, **"Change it"**: smaller size, wider stop. It sits between Approve and Decline.

### 4. Control after setup: the agent's profile

The **Muse** agent profile is the closest thing to our Control Center. Under the avatar and live status there are five tabs:
1. **Activity**: every action, including what was interrupted or not finished.
2. **Approvals**: requests that need review now, plus an *approvals history* that keeps declined requests too.
3. **Tasks** it is running.
4. **Scheduled** tasks.
5. **Identity**: name, vibe, "soul" and memory, each labelled *access with care*.

**Muse Permissions** works through defaults rather than one switch per action: **Ask for some actions** (before every write) or **Always ask** (before any action). Each connector can then override the default.

**For us:** M3 should turn the Autopilot page into this profile, with four tabs:
- **Activity**: already there.
- **Approvals**: pending requests plus history, declined and expired ones included.
- **Mandate**: the limits, autonomy level and versions.
- **Identity**: avatar, name, voice and notifications, editable later.

Muse's two permission defaults map one-to-one onto our *Ask first* and *Suggest* levels. *Within mandate* is the earned third level.

### 5. Money boundaries: every serious product ring-fences

- **Robinhood**:
  - The agent trades in a **separate agentic account** that the client funds. It can read other accounts but trades only there.
  - The in-app agent has trade approvals **on by default**.
  - The client gets a notification for **every** trade.
  - The terms make the client responsible for what the agent does.
- **Bybit AI Subaccounts**:
  - A **cap on the funds the subaccount can hold**, $5,000 by default and adjustable.
  - A plain statement that the platform doesn't monitor or guarantee the agent, and losses are the user's.
  - Its AI bots stop and close everything at the 50% margin level.

**For us:** this confirms D-1 (a ring-fenced account per Autopilot). Our budget ceiling of €5,000 matches Bybit's default cap.

Robinhood and Bybit both stop at "it's your risk". We go one step further and show the stop level, the guaranteed maximum and the post-mortem. That is the difference to point out in the presentation.

### 6. How bot lists sell themselves (anti-patterns)

- **OKX's bots landing page opens with the crowd:** *Global bot traders 433,525*, *Bot trading earnings $201M* and a live ticker of who just created a bot. That is social proof standing in for suitability.
- **Marketplaces rank by Top PnL.** OKX and Binance show **+40,499%** and **+1,184%** with a 50× badge and a big *Follow* or *Copy* button. The drawdown is there, but small and grey, and it covers only 7 days.
- **Our rule stays as it is:** no leaderboards, and no other clients' returns. Win rate always sits next to the worst fall, and the period is "since start", not the best 7 days.

**Worth keeping from them:**
- the max drawdown on every bot card
- the runtime shown next to the result
- Demo trading one tap away from bots (OKX *Quick access*)

## What we'll apply

| # | Pattern | From | Where in our prototype | Milestone |
|---|---|---|---|---|
| 1 | Three honest points before handover: it acts, it keeps going, you stay in control | Muse, Starling | Autopilot intro | M3 |
| 2 | "Where I do well / where I struggle" before engaging | Binance *Suitable markets* | Setup · Markets step | M3 |
| 3 | Price ceiling on approval: "fills at X or better, or not at all" | Muse | Request card | M3 |
| 4 | Third answer to a request: **Change it** | Me+ | Request card | M3 |
| 5 | Agent profile with tabs: Activity · Approvals · Mandate · Identity | Muse | Autopilot page = Control Center | M3 |
| 6 | Approvals history keeps declined and expired requests | Muse | Approvals tab | M3 |
| 7 | "Needs your OK" as the avatar's status line | Muse | List card and page header | M3 |
| 8 | A first message after engaging, with suggested replies | WhatsApp | Autopilot page after engage | M3 |
| 9 | Ring-fenced account and capped budget | Robinhood, Bybit | Already in (D-1) | — |

## Sources

- Mobbin, iOS:
  - Binance — [Create a Spot DCA bot](https://mobbin.com/flows/06fdd1bc-e320-4f42-bbef-0cc5b9958e00), [Create a spot grid](https://mobbin.com/flows/5bf1bb6a-d340-4fed-a4ec-5124a5cd8304)
  - OKX — [Trading bots](https://mobbin.com/flows/f2dd1e3b-db9e-440c-b54e-e32f9af120ab)
  - Muse — [AI agent](https://mobbin.com/flows/e2e83b76-ab77-401f-852d-2d4518045326), [A few things to know](https://mobbin.com/screens/6f49da05-5008-414f-9614-29f5486eb7ae), [Permissions](https://mobbin.com/screens/1cddd1ee-6677-427b-aa2b-b80b652f7f9a), [Approval card](https://mobbin.com/screens/73534772-4db4-4a93-9264-5c6b248ed0b1)
  - WhatsApp — [Creating an AI](https://mobbin.com/flows/813770df-971c-4cd3-8c0a-64724129d990)
  - Notion — [Customizing Notion AI](https://mobbin.com/flows/d61eea48-ae9c-4393-a012-d9ab90b3fdb7)
  - GitHub — [Starting an agent session](https://mobbin.com/flows/b94dd09a-25d1-486a-9611-aaa52e52db37)
  - Me+ — [Creating a new task (AI)](https://mobbin.com/flows/9dfe5bb4-1d31-44ed-bc03-e9414180b8df)
  - Starling — [Data access](https://mobbin.com/screens/45677cbe-2d00-4f8c-bc1a-e5db637797fa)
- Robinhood Agentic Trading:
  - [Axios, 27 May 2026](https://www.axios.com/2026/05/27/robinhood-ai-trading-credit-card)
  - [CoinDesk](https://www.coindesk.com/markets/2026/05/27/robinhood-is-letting-ai-trade-for-you-so-you-don-t-have-to-keep-checking-the-markets)
  - [Finder review](https://www.finder.com/stock-trading/robinhood-agentic-accounts)
- Bybit:
  - [Managing risk with AI Subaccounts](https://www.bybit.com/en/learn/ai-subaccount/managing-risk-ai-sub-accounts)
  - [TradFi Combo Bot parameters](https://www.bybit.com/en/help-center/article/TradFi-Combo-Bot-Parameters-Explained)
