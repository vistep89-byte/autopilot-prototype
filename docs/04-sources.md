# 04 · Where every number comes from

> Nothing in the prototype should be made up. Each parameter Autopilot works with comes from one of three places, and this page says which.
>
> - **Brief:** the design brief.
> - **The broker:** The EU broker Ltd's public site, read on 14 Dec 2026. The EU broker is the CySEC-regulated entity for EU clients like the Warsaw persona. The site doesn't list every term, so where it disagrees with the ESMA rules, the stricter rule wins.
> - **Design:** decisions of this concept. They are proposals for the broker to validate, and are labelled as such.

## What the brief fixes

The brief names the limits a client sets, and nothing more specific: *budget, instruments, risk tolerance, maximum loss*. It names the app (the broker's app) and the failures to handle: *can't act within stated limits, a trade fails, a loss triggers a margin call*. It doesn't list which instruments Autopilot may trade, so those come from the broker's own range below.

| In the prototype | Source |
|---|---|
| Setup asks for budget, markets, loss per trade, loss limit | Brief: "budget, instruments, risk tolerance, maximum loss" |
| "I'm planning to…" request, "Why this trade" after | Brief: reasoning before and after acting |
| Pause, stop, change rules, freedom levels | Brief: pausing, overriding, revoking, adjusting limits |
| Failure row F: can't act, order rejected, margin call | Brief: the three failures, word for word |

## What the broker offers (EU retail)

| Parameter | Value in the prototype | Source |
|---|---|---|
| Product type | Everything is a **CFD** | The broker EU · Instruments |
| Asset classes | Forex · Stock indices · Commodities · Stocks & ETFs · Crypto | The broker EU instrument pages: forex, indices, commodities, stocks, crypto. Bonds aren't listed for the EU, so they were removed |
| Tickers | EURUSD, GBPUSD, USDJPY, EURGBP, AUDUSD · US500, USTEC, DE40, UK100 · XAUUSD, XAGUSD, BRENT, XTIUSD · AAPL, NVDA, SPY · BTCUSD, ETHUSD, SOLUSD | Same pages. The broker writes `DE40` (not GER40), `US500`, `USTEC`, `XTIUSD` for WTI oil, `BRENT` |
| Range shown | A short pick per class, with "60+ pairs" noted for forex | Forex page: "more than 60 FX pairs" |
| Trading hours | Forex and commodities 24h Mon–Fri; US stocks 14:35–20:55 CET; crypto every day, thin at weekends | Instrument pages (stocks: 13:35–19:55 GMT) |
| Stocks need a W-8BEN form | Noted on the Stocks group | Stocks page |
| Crypto overnight cost | "About 10% a year" on buys | Crypto page: 10% yearly swap on long positions |
| Leverage cap per class | Forex majors 1:30 · minors, gold, major indices 1:20 · other commodities 1:10 · stocks 1:5 · crypto 1:2 | ESMA retail product intervention, which the EU broker applies (the broker leverage and margin: "up to 1:30", lower for more volatile instruments). The stocks page says "up to 1:20"; the ESMA cap for single stocks is 1:5, so the prototype uses 1:5 |
| Account types | **Raw** (spread from 0.0 pips + $3 per lot per side) and **Classic** (spread from 1.6 pips, no commission) | Accounts overview |
| Cost example on a 0.03-lot EURUSD trade (the size a €10 limit usually gives) | Raw ≈ €0.18 · Classic ≈ €0.41 | Arithmetic from the line above: Raw $0.09 × 2 sides + ~0.1 pip spread ($0.03) = $0.21; Classic 1.6 pips × $0.30 per pip = $0.48; at EURUSD 1.166. The Raw figure is the "Commission and spread" line on every trade receipt |
| Platform | MetaTrader 5, live or demo | Accounts overview: Classic and Raw run on MT4 and MT5. MT5 because it also carries stocks and ETFs |
| Account currency | EUR | Accounts overview: USD, EUR, GBP, PLN, CHF |
| Contract sizes | Forex 100,000 of the first currency per lot (EURUSD: $10 a pip per lot) · gold 100 oz per lot | Standard MT5 contracts; gold: "0.01 lot is 1 ounce" (checks below). Prices quoted to 5 digits (EURUSD 1.16620), 3 for yen pairs, 2 for gold, as MT5 shows them |
| Smallest trade | 0.01 lot | Trading conditions FAQ |
| Margin call / stop out | **100% / 50%** for retail; positions closed from the biggest loss | Trading conditions FAQ |
| Negative balance protection | "Your account can't go below zero" | Trading conditions FAQ |
| What the broker's app does today | Accounts, deposits, withdrawals, transfers between accounts, verification, support | The broker mobile app. Autopilot adds a new account here, the way a client already opens one |
| Risk warning | "74% of retail investor accounts lose money…" | The EU broker site footer (one FAQ page still shows 73%) |

## What this concept decides (to validate with the broker)

| Parameter | Value | Why |
|---|---|---|
| Autopilot gets its **own** MT5 account | Budget moves from the wallet into it | The budget becomes a hard, visible limit: the most it can ever lose |
| Raw as the recommended account | Raw | An assistant that trades often pays less in commission than in Classic spreads |
| Practice first | 7 days on a demo account | Lowers the fear of starting; demo accounts already exist at the broker |
| Loss per trade options | €5, €10 or €20 on a €1,000 budget (0.5–2%) | The common 1–2% risk-per-trade convention |
| Request expires | 60 seconds | Prices move; an old approval shouldn't fill at a new price |
| Riskier rule changes wait | 24 hours | Stops changes made in the heat of a loss |
| Autopilot's own margin line | Acts at **150%**, before the broker's 100% margin call | The client should never get a broker margin call because of Autopilot |
| Stop level options | Stop at 10%, 20% or 30% below the budget | Maximum loss, in the client's own euros |
| Max slippage | 2 pips | Above it the order is cancelled, not filled at a worse price |
| Spread filter, news blackout | Skips trades when the spread is wide or 30 minutes around major data | Common risk practice; keeps cost and gap risk inside the plan |
| How big each trade is | The largest size, in steps of 0.01 lot, whose loss at the stop plus costs fits the limit. So €10 on EURUSD with a 34-pip stop is 0.03 lot and risks €8.93, not €10 | How traders size with a fixed risk; `src/domain/pricing.ts` |
| Every trade's result | Price move − commission and spread + overnight swap, shown line by line on the trade | MT5's own breakdown. Tests check each demo trade adds up to the cent (`src/sim/tradeMath.test.ts`) |
| Why a trade closed | Target · stop · stop at entry (break-even rule) · trailing stop · time limit · closed early because the idea stopped holding · closed by you · freed margin · you stopped it | Each is a rule in the exit plan, or the client's own act. Stop and target go in with the order, so they work with the phone off |
| US500 contract | $1 a point per lot | **Assumption.** The broker calls index contract sizes "variable" and lists them only in MT5's symbol properties; $1 is the common MT5 size |
| Costs on gold and US500 | Gold ≈ €14 a lot (commission + spread); US500 ≈ €0.40 a lot (spread from 0.39 points, no commission) | Approximate, from the account and stock-indices pages |
| Overnight swap | EURUSD buy ≈ −€6 a lot a night, sell ≈ +€2.40; USDJPY buy ≈ +€9, sell ≈ −€16; gold buy ≈ −€45 | **Approximate.** The broker publishes live swaps on its spreads-and-swaps page; they change daily. Buying the higher-rate currency earns, selling it pays |
| Prices in the scenarios | EURUSD ~1.17, GBPUSD ~1.33, USDJPY ~155, gold ~$4,200, US500 ~6,800 | Illustrative, close to late-2026 levels. The demo doesn't connect to live prices |

## Checks a broker trader would make

- **"Why not trade a smaller size?"** A limit is only out of reach when even the smallest trade (0.01 lot) risks more than it. On gold, 0.01 lot is 1 ounce: with a stop $25 away it risks about €21, so a €10 limit rules gold out. That is the "can't act within limits" screen.
- **"Can a €10-per-trade limit lead to a margin call?"** Only through a gap past the stop, or when margin requirements go up. The margin screen shows both: an 80-pip GBPUSD gap after a UK vote (−€34 on 0.05 lot instead of −€10) while margin on pound pairs went to 1:10. The margin level is worked out from the account: equity ÷ margin in use.
- **"Does a rejected order cost anything?"** No: nothing was opened, so there is no spread or commission.
