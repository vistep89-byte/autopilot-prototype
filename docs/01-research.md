# 01 · Research: what we're actually designing into

Sources: The broker's app sign-up flow (20 screens), App Store listing v1.31.0, the broker's site, the design brief.
Facts are marked **[observed]**. Inferences are marked **[inference]** and need validating with the team.

---

## Finding 1 — The broker's app doesn't trade today

> "Trading functionality is not available directly within this app. This mobile app is designed for account management, deposits, withdrawals, and client support." — App Store description **[observed]**

Clients manage money in the broker's app, then switch to MT4/MT5 or WebTrader to trade. The "Trade" button on the account screen hands off to the platform **[observed: button present; inference: hand-off]**.

**So what:** the assistant isn't "a feature in a trading app". It is the **first time the broker's app can act on the market**. That raises the stakes for trust, and it also gives us a clean role:

> **The broker's app becomes the control tower, not the cockpit.** The client doesn't execute — they *supervise*.

## Finding 2 — The money model already supports ring-fencing

The broker's app already splits **Wallets** (cash) from **Trading Accounts** (MT5, with platform, type, leverage), with **Transfer** between them **[observed]**.

**So what [inference]:** the assistant should trade on its **own dedicated trading account**, funded by a transfer from the wallet.

- The **budget limit becomes structural, not a setting**. The bot can't spend money it can't reach.
- The client's other accounts are invisible to it.
- Under ESMA **negative balance protection**, the worst case is bounded by what's in that account.
- It reuses a mental model clients already have ("move money into an account"), so there's nothing new to learn.

This is the single most important design decision: *hard limits enforced by architecture beat hard limits enforced by an AI promising to behave.*

## Finding 3 — The broker already knows the client's goals and risk appetite

The mandatory **Appropriateness Test** asks **[observed]**:
- *"What are you hoping to achieve through trading?"* → Hedging an existing exposure / Speculative returns / Preserving the value of my capital
- Experience with leveraged derivative products
- CFD trading frequency over the last 12 months

Plus an **Economic Profile** covering the client's financial situation **[observed]**.

**So what [inference]:**
- Assistant setup **pre-fills from the regulatory profile** instead of asking again.
- The profile **caps** what the assistant can be configured to do. A client with no leveraged-product experience can't unlock aggressive autonomy on day one.
- **Mismatches get flagged honestly.** If a client said "preserve my capital" in onboarding, the assistant should say that leveraged CFD trading is a poor fit for that goal before it takes any control.

## Finding 4 — The regulatory frame defines the failure states

Polish sign-up routes to **The EU broker Ltd, regulated by CySEC** **[observed]**, so ESMA retail CFD rules apply **[inference from regulator]**:

| Rule | Consequence for the design |
|---|---|
| Leverage caps (30:1 major FX, down to 2:1 crypto) | Risk controls are framed in money and %, not leverage. The cap is enforced anyway. |
| **50% margin close-out** | A "margin call" isn't abstract. The broker force-closes at 50% margin level, so the assistant must de-risk **before** that and explain why. |
| Negative balance protection | The worst case is "lose the bot account", never "owe money". Say that plainly during setup. |
| Mandatory risk warning ("74.0% of retail investor accounts lose money") | Must appear in the assistant's setup, not just the app welcome. |

**Autonomy is also a regulatory question [inference — validate with Compliance]:**

| Autonomy level | Roughly maps to | Implication |
|---|---|---|
| Suggests trades, client executes | Signals / research | Lowest bar |
| Acts after the client approves each trade | Client-directed execution | Appropriateness applies |
| Acts on its own within a mandate | Closer to discretionary management | Likely needs a suitability assessment and extra permissions |

The design uses **graduated autonomy** for product reasons (trust has to be earned). It happens to line up with the regulatory gradient, which makes it the right call twice over.

## Finding 5 — Existing patterns to reuse, not reinvent

**[observed]** Step-based "PART 1/3" intro screens, segmented progress bar, ⚠ risk icon in the nav bar, support chat icon, iOS bottom sheets, round action buttons, Live/Demo switch.

**So what:** the assistant setup should look like the onboarding clients already finished. Same rhythm, same components. The new thing is what the feature does, so the UI around it should feel familiar.

---

## Pain points in today's manual trading

*Grounded in common retail trader behaviour; to be validated with the broker's analytics and support data.*

| # | Pain | Behaviour behind it | Can the assistant realistically help? |
|---|---|---|---|
| 1 | **Markets don't sleep, people do** | FX trades 24/5. Moves happen overnight, at work, or on the move. | ✅ Core value: watching and acting within rules while the client is away |
| 2 | **Discipline breaks under emotion** | Revenge trading after a loss, moving stops, closing winners early (disposition effect) | ✅ Rules execute the same way every time. ⚠️ The client can override, and that override is itself the emotional moment, so design for it |
| 3 | **Position sizing and leverage errors** | Oversized trades are a leading cause of retail losses | ✅ Sizing is computed from limits, never improvised |
| 4 | **Margin calls feel like ambushes** | Margin level is buried in MT5. The client finds out after close-out. | ✅ Proactive de-risking plus plain-language warnings before 50% |
| 5 | **Fragmented tools** | Money in the broker's app, trading in MT5, analysis in TradingView, news elsewhere | ✅ One supervision surface in the broker's app |
| 6 | **No learning loop** | Clients rarely journal or review why a trade failed | ✅ Every action carries its reasoning, building a journal automatically |
| 7 | **Information overload** | Too many signals, analysis paralysis | ⚠️ Partly. The assistant filters, but it can create a new overload of notifications if done badly |
| — | **"Make me profitable"** | The real wish | ❌ Not realistically. The design must never imply it, even with 74% of accounts losing money. |
