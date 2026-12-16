# 01a — Design references (Mobbin "Trading" collection)

69 iOS screens: Binance, Coinbase, TradingView, Stake, Base, Phantom.
Reviewed 2026-12-14. Each pattern below says what we take, what we change, and where it lands in Autopilot.

## Patterns we take

| Pattern (source) | What it does well | Where it lands in Autopilot |
|---|---|---|
| Order preview with fee rows + ⓘ, total, a warning card, and "can't be reversed" footnote (Coinbase Pay / Base) | Puts cost and irreversibility on screen *before* the button | **Why card → "At risk"** block and the Ask-first approval sheet: money at risk in €, fees, exit plan, then the footnote "Once filled, this can only be closed, not undone." |
| Button turns into "Confirming…" (Base Send) | One visible in-flight state, so the user doesn't tap twice | **"Sending to market…"** state on approve / close-all. The button stays locked until the broker confirms → no double orders |
| Transaction receipt: status ✓, key/value rows, hash (Base) | Plain receipt, nothing to interpret | **Trade receipt**: status, *signal price → fill price → slippage*, order ID, mandate version |
| Coach-mark tooltip on a tab ("Introducing our new fund", Stake; Coinbase) | Announces something new without a modal | **"New" spotlight on the 3rd tab** on first open — exactly the brief's "highlight that a new item was added" |
| "Fund your account 2/4" progress card on home (Coinbase) | Unfinished setup stays visible, not nagging | **"Finish setting up your Autopilot — 3/5"** card if setup was abandoned |
| Bottom sheet with Buy / Sell / Convert rows + subtitles (Coinbase) | Verbs with consequences under each one | **Control sheet**: Pause · Adjust limits · Close all positions · Revoke — each with a one-line consequence |
| Swap screen with amber "21.30% price impact" inline (Phantom) | Warns at the point of decision, in context, not in a modal | **Inline slippage / spread warning** on the Why card when market conditions are bad |
| "Up or Down" chart with a dashed target line and label (Phantom Predict) | One horizontal line makes the stake obvious | **Dashed max-loss floor** on the bot's equity chart: "Floor €800 — Autopilot stops here" |
| Same asset: 1D +15.58% vs All −95.60% (Base) | Shows how a timeframe can flatter | Default P&L period = **since start**, never "today". Net after fees |
| PnL calendar with green/red days (Binance, page 1) | Honest texture of wins *and* losses | **Performance calendar** in bot detail — losing days are visible, not averaged away |
| Derivatives suitability gate (Coinbase, page 1) | Gates a risky product behind a knowledge check | **Gate for "Within mandate"** (Level 3), reusing the existing Appropriateness Test answers |
| Equity / Day / Total + Buying power + Active orders (Stake) | Dense, scannable account header | **Bot detail header**: equity, net P&L since start, cash available to the bot, open positions |
| Extended-hours sub-line with sun/moon icon (TradingView, Stake) | Market session status without a banner | **"Market closed — Autopilot is waiting"** state, scoped per instrument |
| Cash history rows: icon, label, subtitle, signed amount (Phantom) | Mixed events in one readable list | **Activity feed**: trades, skips, top-ups and sweeps in one list, with top-ups marked *not* as profit |
| Perps list with leverage badges "40x" (Phantom) | Leverage is visible at list level | **Instrument chips show the ESMA leverage cap** (e.g. EURUSD 1:30) in setup |

## Anti-patterns we avoid on purpose

| Seen in | Why not for Autopilot |
|---|---|
| "Order submitted" → "You might also like ADA, SOL, XRP" (Coinbase) | Upsell right after a trade. After an AI trade we show *what happens next* (exit plan), never more things to buy |
| "Analyst ratings: 71% buy" bars (Stake) | A single % reads as a probability of profit. We don't show an AI "confidence %" (see concept, decision D-3) |
| Trending / Top movers / social feed of others' buys (Base, Coinbase) | Encourages FOMO trading — the pain point we're designing against |
| Promo banners above the balance (Coinbase, TradingView) | The broker app's control surface stays free of promotions |
| Dark "crypto casino" styling (Phantom, Binance) | Autopilot lives inside the broker app's light UI. Calm is the brand |

## Not taken (yet)

- Numeric keypad amount entry (Base / Phantom) — could suit "fund the Autopilot account", but the broker app's Transfer flow already exists; we reuse it.
- Candlestick + order book (Coinbase Advanced) — out of scope. The broker's app is a control tower, not a cockpit.
