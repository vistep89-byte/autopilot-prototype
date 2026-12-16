# Retail CFD trading practice (EU/UK, ESMA/FCA): what real traders do and what they would automate

Research date: 2026-12-15. Older data is flagged with its year. Quality of evidence varies a lot. Regulator documents (ESMA, FCA, AMF, CBI) and peer-reviewed papers are the strongest. Broker or vendor research (FXCM/DailyFX, Capital.com, Pepperstone, iSAM) is single-firm data and the firm has a commercial interest. Blogs and polls are weak and are flagged as such.

## 1. Strategy archetypes: what retail CFD traders use, how common each is, time frames

### Takeaway
No regulator or academic source measures how common each strategy archetype is among EU retail CFD traders. Only weak polls and vendor blogs exist. Broker education converges on a standard set: trend/momentum, range, breakout, reversal/mean reversion, gap, news, pairs. Each is tied to a holding style: scalping, day, swing, position. Measured behaviour (holding times, instrument mix, crowd positioning) suggests three things. Activity is short-horizon and concentrated in gold, indices and a few FX pairs. Retail flow tends to be contrarian ("buy the dip / sell the rally") more than trend-following.

### Cited Findings
- IG's strategy guide lists trend trading (medium-term, "as long as the trend continues"; tools: moving averages, RSI, ADX; suits position/swing traders), range trading (very short-term, popular in forex and with scalpers; stochastic/RSI; Bollinger Bands for range breaks), breakout trading (short to medium-term; volume-based tools such as MFI, OBV, VWAP; day and swing traders), reversal trading (Fibonacci retracement), gap trading (day traders; long if the opening range is above the previous close), pairs trading, arbitrage and momentum trading. It gives no numeric parameters or holding periods — [IG, complete guide to trading strategies and styles](https://www.ig.com/en/trading-strategies/the-complete-guide-to-trading-strategies-and-styles-190709)
- CMC Markets describes trend following as identifying trend direction and entering on a small pullback, with a trend-line break as a warning. Breakouts are framed around price exceeding key support/resistance. RSI above 70 is read as overbought, and some traders sell overbought / buy oversold — [CMC Markets, building blocks of a trading strategy](https://www.cmcmarkets.com/en-au/cfd/learn/trading-strategies/building-a-trading-strategy); [CMC forex strategies](https://www.cmcmarkets.com/en-au/cfd/learn/trading-strategies/forex-trading-strategies); [CMC momentum trading](https://www.cmcmarkets.com/en-gb/trading-guides/momentum-trading)
- Holding times (Capital.com platform data, 2022). Crypto CFD positions averaged ~85 h in Q1, ~170 h in Q2, 110 h in Q3 and ~250 h in Q4 2022. Crypto shorts ran ~4 h rising to ~22 h. Equity CFDs peaked at ~210 h (Q3) and fell to ~150 h (Q4). FX, index and commodity durations "stayed low" (no figure given). Short positions rose from 26% (2021) to 37% (2022) of trades. The most-traded were US100, oil, natural gas and gold — [Capital.com Pulse Q4 2022](https://capital.com/en-int/data-and-insights/pulse-q4-2022)
- Instrument concentration (iSAM Securities "Radar" broker analytics, 12 months to mid-Aug 2026, vendor data). XAUUSD (gold) was 79.3% of broker volume and 62% of broker P&L. EURUSD was 3.3% of volume, GBPUSD 2.1%, BTCUSD 1.3% — [Finance Magnates, Sept 2026](https://www.financemagnates.com/forex/the-winning-few-top-1-of-retail-traders-cause-two-thirds-of-broker-losses/)
- Capital.com reported that gold dominated retail trading in Q2 (headline: volumes reached $1.13 trillion) — [FinanceFeeds](https://financefeeds.com/gold-dominated-retail-trading-in-q2-as-capital-com-volumes-reached-1-13-trillion/)
- Retail crowd positioning is widely treated as a contrarian signal. IG publishes "client sentiment" (the % of its retail clients long vs short) and says retail traders tend to be "more systematically wrong" in forex than in equities. Readings of about 2:1 (about two-thirds on one side) or 60% are cited as meaningful bias — [IG, how to trade using IG client sentiment](https://www.ig.com/uk/learn/trading/_how-to-trade-using-ig-client-sentiment-240912); [DailyFX, trading signals from IG client sentiment](https://dailyfx.com/education/market-sentiment/trading-signals-from-ig-client-sentiment.html)
- FXCM data (12 million trades): retail clients were right on 59% of EUR/USD trades, but losses on losing trades were nearly twice the size of gains. This pattern is consistent with taking quick profits against moves and letting losers run — [summarised in search results; DailyFX/FXCM via FXStreet](https://www.fxstreet.com/analysis/fundamental-forex-commentary/2015/07/06/03) (2015 data)
- Style-preference polls (WEAK, methodology undisclosed). One poll: swing trading preferred by 43.3%, day trading 28.3%. A "survey of successful forex traders": swing 31%, position 28%, day 27%, scalping 14%. A blog claim: 22% of new traders start scalping and 46% intraday, and after a year only 12% still scalp while 48% are swing/medium-term — [QuantifiedStrategies trading statistics](https://www.quantifiedstrategies.com/trading-statistics/); [MQL5 blog, Dec 2025](https://www.mql5.com/en/blogs/post/765860); [HOC Trade](https://hoc-trade.com/blogs/case-studies/what-percentage-of-day-traders-are-profitable). Treat as indicative only.
- WEAK: a vendor blog reports a "500,000-account analysis" with swing traders 27.5% net profitable, scalpers 19.3% and day traders 17.3%. The primary data was not identified — [HOC Trade](https://hoc-trade.com/blogs/case-studies/what-percentage-of-day-traders-are-profitable)
- About 1% of traders in the iSAM dataset were flagged for high-frequency, arbitrage or martingale-style trading, and 3.4% of accounts belong to clusters running HFT or hedged strategies across several brokers — [Finance Magnates / iSAM, Sept 2026](https://www.financemagnates.com/forex/the-winning-few-top-1-of-retail-traders-cause-two-thirds-of-broker-losses/)

### Inferences
- Carry trading is mostly irrelevant for EU retail CFDs. Overnight financing on CFDs is charged on the full notional, and the FCA notes that it pushes break-even further from zero ([FCA CP16/40 §3.17](https://www.fca.org.uk/publication/consultation/cp16-40.pdf)). No source showed carry as a common retail CFD style.
- The designer's example ("when BTC drops X% and volatility is Y, buy €Z…, sell when it recovers W%") is a mean-reversion / buy-the-dip rule. That matches the contrarian bias seen in retail crowd data. It is also the archetype most exposed to "holding losers" (see section 6) if there is no hard stop.
- Gold is the single most important CFD for retail volume in 2025–26 (iSAM, Capital.com). An Autopilot template set should probably treat XAUUSD as a first-class market alongside US100/GER40 and EURUSD.
- A practical taxonomy for product design is: (a) trend/momentum continuation, (b) breakout of a range or level, (c) mean reversion / dip-buying, (d) range trading, (e) news/event, and (f) scheduled DCA-like accumulation. Each sits on a horizon: scalp (minutes), intraday (hours, flat by close), swing (days, typically 1–10), position (weeks+).

### Gaps
- No reliable measurement of strategy-archetype prevalence among EU retail CFD traders. No ESMA, FCA or academic study classifies strategies. Broker polls are self-selected.
- No public data on typical chart time frames (M5/H1/H4/D1) used by retail traders.
- Reddit, ForexFactory and BabyPips threads could not be retrieved directly in this pass. Community sentiment is therefore not quantified.

## 2. Entry and exit rules per archetype: the terms traders use

### Takeaway
Traders express entries in a small vocabulary: price levels (support/resistance, round numbers, prior high/low), % or pip moves, indicator thresholds (RSI 30/70, moving-average crosses), volatility (ATR, Bollinger Bands) and time (session open, news release). Exits are expressed as stop-loss and take-profit in pips, price or ATR multiples, trailing stops (often ATR-based, e.g. 3×ATR chandelier), time exits and opposite signals. In practice most retail trades carry no pre-set stop or take-profit at all.

### Cited Findings
- RSI convention: above 70 = overbought, below 30 = oversold, used to fade extremes (range/mean reversion) — [CMC Markets forex strategies](https://www.cmcmarkets.com/en-au/cfd/learn/trading-strategies/forex-trading-strategies)
- Trend entries are commonly "enter on a pullback in the direction of the trend". The exit is a trend-line break or a complete reversal — [CMC building a strategy](https://www.cmcmarkets.com/en-au/cfd/learn/trading-strategies/building-a-trading-strategy); [IG strategies guide](https://www.ig.com/en/trading-strategies/the-complete-guide-to-trading-strategies-and-styles-190709)
- Range trading: go long near support / short near resistance while price is not breaking either. Close when a breakout looks likely — [IG strategies guide](https://www.ig.com/en/trading-strategies/the-complete-guide-to-trading-strategies-and-styles-190709)
- Breakout: enter as price leaves its range, often with pending (stop/limit) orders placed near support or resistance, confirmed by rising volume — [IG strategies guide](https://www.ig.com/en/trading-strategies/the-complete-guide-to-trading-strategies-and-styles-190709)
- ATR-based trailing exits: the Chandelier Exit (Le Beau/Elder) puts a long stop at the 22-day high minus 3×ATR(22). StockCharts' ATR trailing stop defaults to ATR(21)×3. The multiplier choice (2×, 3×, more) depends on volatility and aggressiveness — [StockCharts, Chandelier Exit](https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-overlays/chandelier-exit); [StockCharts, ATR trailing stops](https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-overlays/atr-trailing-stops.md)
- Round numbers: in Taiwan futures/options data, investors who cluster limit orders at round-number prices (multiples of 100, then 50, then 10) have greater losses on those orders. Experience mitigates this. Not FX-specific — [Kuo, Lin & Zhao, Review of Financial Studies 2015](https://ideas.repec.org/a/oup/rfinst/v28y2015i3p838-875..html); [working paper](https://hub.hku.hk/bitstream/10722/199292/1/content.pdf)
- Actual use of pre-set exits is low. On Capital.com, stop-losses were attached to 9.9% of transactions in Q1 2022 and 12.9% in Q4 2022 (about 9% for 2021 and 13% for 2022). Take-profits were attached to just over 12% of trades in 2021 and 8% in 2022 — [Capital.com Pulse Q4 2022](https://capital.com/en-int/data-and-insights/pulse-q4-2022). A later Capital.com report (year not confirmed in the snippet) cited 26.6% of positions with a stop-loss, up from 22.4% — [Capital.com Pulse Q3 2022 / search snippet](https://capital.com/pulse-q3-2022) (verify before quoting)
- WEAK: a vendor blog claims that in a 500,000+ account sample about 28% of accounts never set a stop-loss, and fewer than 1 in 7 use one on more than 80% of trades — [HOC Trade](https://hoc-trade.com/blogs/behavioral-risks/trading-without-stop-loss) (methodology not documented)
- Gap/opening-range rule: long if the opening range is above the previous close, short if below — [IG strategies guide](https://www.ig.com/en/trading-strategies/the-complete-guide-to-trading-strategies-and-styles-190709)

### Inferences
- A rule builder can cover most retail strategies with these primitives:
  - Trigger: price crosses a level; % or pip change over N bars or hours; indicator threshold (RSI, MA cross, Bollinger touch); volatility filter (ATR above or below X, or ATR percentile); time window or session open; scheduled news event.
  - Exit: SL (price, %, pips, ATR×k), TP (price, %, R-multiple), trailing (ATR×k or %), time stop (close after N hours / at session end / before weekend), opposite signal.
- The designer's "sell when it recovers W%" is a TP expressed as a % move. Real traders would also expect a paired stop expressed the same way (% or ATR), which the example lacks.
- Most retail positions have no stop. A product that requires an exit rule on every automated setup would change behaviour a lot compared with today's baseline.

### Gaps
- No source quantified how often each indicator (RSI, MA cross, MACD, Bollinger) appears in retail rule sets.
- No EU broker publishes trailing-stop usage rates. Capital.com 2022 data does not mention trailing stops.

## 3. Position sizing and leverage vs risk: should a setup ask for "leverage" at all?

### Takeaway
Retail education teaches sizing from risk: amount at risk (usually 0.5–2% of equity) divided by stop distance gives position size. Under ESMA, leverage is a capped margin parameter: FX majors 30:1, gold/indices 20:1, stocks 5:1, crypto 2:1. Real risk is size × stop distance. Measured outcomes still deteriorate sharply with higher effective leverage (notional ÷ equity), so effective leverage matters as an output and guardrail, not as an input knob.

### Cited Findings
- BabyPips formula: position size (units) = amount at risk ÷ (stop-loss in pips × pip value per unit). Example: $10,000 account, 1% risk, 50-pip stop on EUR/USD gives 20,000 units (0.2 standard lots) — [BabyPips position size calculator](https://www.babypips.com/tools/forex-position-size-calculator)
- Many practitioners risk 0.5–2% per trade — [FXNX position size calculator](https://fxnx.com/en/tools/forex-position-size-calculator-risk-percent) (practitioner source)
- The formula assumes the stop fills at the set level. Slippage can make the actual loss larger — [TIOmarkets](https://tiomarkets.com/article/how-to-calculate-position-size-using-risk-percentage)
- ESMA leverage limits (in force since 1 Aug 2018, made permanent nationally): 30:1 major FX; 20:1 non-major FX, gold and major indices; 10:1 other commodities and non-major indices; 5:1 individual equities and other; 2:1 crypto. Also: 50% margin close-out per account, negative balance protection, a ban on trading incentives, and a standardised risk warning — [ESMA press release, March 2018](https://www.esma.europa.eu/node/84933); [ESMA final measures](https://www.esma.europa.eu/press-news/esma-news/esma-adopts-final-product-intervention-measures-cfds-and-binary-options)
- The EU broker (CySEC) retail leverage: forex up to 1:30, commodities up to 1:20, stock indices up to 1:20, crypto 1:2, stocks and ETFs 1:5. Professional clients up to 1:500. 60+ FX pairs, 20+ indices, 500+ stocks/ETFs. MT4/MT5/WebTrader/the broker mobile app — The broker's site (/eu), fetched 2026-12-15
- Effective leverage and outcomes (FXCM/DailyFX, 12 months, c. 2015). 40% of traders with average effective leverage of 5:1 or less were profitable, against 17% above 25:1. Trades below 5:1 won 61% of the time, against 48% above 25:1. DailyFX recommends under 10:1 and notes that "if a trade is left un-managed, 5:1 can create a margin call just like 50:1" — [DailyFX via Nasdaq, "Trading leverage – a real look"](https://www.nasdaq.com/articles/trading-leverage-real-look-how-traders-may-use-it-effectively-2016-12-06); [FXStreet republication](https://www.fxstreet.com/education/trading-leverage-a-real-look-at-how-traders-may-use-it-effectively-201606210841)
- The FCA's modelling (2016) shows why high leverage combined with automatic margin close-out turns ordinary volatility into realised losses. At 500:1 with a 50% close-out, a 0.1% move triggers close-out. Over two-hour windows on GBP-USD, clients would be closed out on the losing side 81% of the time and lose all or more than their initial margin 44% of the time. In the FCA's simulation of 1,000 investors (£100 margin every 2 h), expected margin lost to auto-close-out on GBP/USD over a year was £49.5m at 500:1, £4.2m at 100:1, £0.79m at 50:1, £0.28m at 25:1 and £0.09m at 10:1 — [FCA CP16/40 §3.15–3.16 and Annex Table 4](https://www.fca.org.uk/publication/consultation/cp16-40.pdf)
- Leverage also magnifies costs, because spreads and overnight financing are charged on notional, not on deposited margin — [FCA CP16/40 §3.17](https://www.fca.org.uk/publication/consultation/cp16-40.pdf)
- US evidence (CFTC 2010 cap of 50:1 majors / 20:1 others). Before the cap, the average high-leverage US retail FX trader lost about 44% per month. The cap cut those traders' losses by about 40% and monthly volume by 23% — [Heimer & Simsek, "Should retail investors' leverage be limited?" (SSRN)](https://papers.ssrn.com/abstract=3095136); [Harvard Law corporate governance summary](https://corpgov.law.harvard.edu/2019/06/13/should-retail-investors-leverage-be-limited)

### Inferences
- In an ESMA retail account, the leverage a user can "choose" is bounded above by the regulatory cap. On crypto it is 1:1 or 1:2 only, so a "leverage L" field adds little. What actually sets euro risk is: (1) € or % risked per trade, (2) stop distance, and (3) derived position size. Effective leverage (notional ÷ equity) falls out of these and is the number that correlates with outcomes in the FXCM data.
- Recommended framing for the setup: ask for "max loss per trade (€ or % of budget)" plus a stop rule, compute size, and display resulting exposure and effective leverage as read-only. Optionally offer a "max effective leverage / max exposure" guard (e.g. warn above about 10:1, per the DailyFX evidence).
- "Buy €Z" (notional) is how a non-trader thinks. "Risk €Z if wrong" is how a trained trader thinks. Supporting both, with clear conversion between them, would serve both segments.

### Gaps
- No EU regulator data on the distribution of effective leverage actually used by retail CFD clients after 2018.
- No measured data on what share of retail traders use %-risk sizing vs fixed lots.

## 4. Filters and guards real traders use

### Takeaway
Serious retail and prop-style traders run a standard guard set: a daily loss limit (often 3–5% of equity, counting floating P&L), an overall drawdown floor (about 10%), session/time windows, news blackouts around NFP/CPI/FOMC (spreads spike and stops slip), weekend/gap handling, and max open positions or exposure. The broker's 50% margin close-out is a last-resort guard, not a risk plan.

### Cited Findings
- FTMO (the most widely copied prop-firm rule set), 2-Step evaluation: maximum daily loss 5% of initial capital, recalculated at 00:00 CE(S)T, floating losses included. Maximum overall loss 10% (static). Profit target 10% then 5%. Minimum 4 trading days. A 1-Step variant uses a 3% daily loss limit — [FTMO trading objectives](https://ftmo.com/en/trading-objectives); [FTMO "watch out for open losses"](https://ftmo.com/en/watch-out-for-open-losses/); [Traders' Second Brain prop rules cheatsheet](https://traderssecondbrain.com/guides/prop-firm-rules-cheatsheet)
- News events: wider spreads can trigger a stop before price actually trends — [FXStreet, spread widening](https://www.fxstreet.com/education/heres-how-spread-widening-affects-your-trades-201910031242). Spreads are typically widest in the first seconds to a minute after NFP/CPI/FOMC. Brokers advise against market orders right then and suggest smaller size — [EBC (Thai)](https://www.ebc.com/th/forex/spread-slippage-widening-cpi-nfp-fomc-news). In 2018–19 NFP studies some brokers briefly quoted 10+ pip spreads on majors — [FXStreet NFP shock resilience, 2019](https://www.fxstreet.com/analysis/february-nfp-shock-resilience-201902011539). Stops can fill away from the set level — [Exness, news trading](https://www.exness.com/blog/product/news-trading-spreads-execution/)
- Pausing EAs around major events (NFP, FOMC) is common practice, and EAs are weak at reading news context unless paused — [FXNX, EA vs manual](https://fxnx.com/en/blog/forex-ea-vs-manual-trading-which-approach-suits-you); [Optimus Futures, parts of a method to automate](https://optimusfutures.com/blog/parts-method-consider-automating/)
- Regulatory guard: providers must close one or more positions when account equity falls to 50% of required initial margin. Negative balance protection applies per account — [ESMA final measures](https://www.esma.europa.eu/press-news/esma-news/esma-adopts-final-product-intervention-measures-cfds-and-binary-options); [FCA PS19/18](https://www.fca.org.uk/publication/policy/ps19-18.pdf). The FCA notes the close-out "does not impose a guaranteed stop-loss": in fast markets clients can lose more than expected — [FCA CP16/40](https://www.fca.org.uk/publication/consultation/cp16-40.pdf)
- Some firms close out above the 50% minimum (e.g. at 70% of initial margin). One firm notifies clients 2–3 days before closing positions when it raises margin for volatility — [FCA PS19/18 §2.35 and close-out section](https://www.fca.org.uk/publication/policy/ps19-18.pdf)

### Inferences
- Guards a real trader will expect in Autopilot, beyond "max-loss floor": daily loss limit (%/€, floating included, with a reset time), max concurrent positions, max exposure per market and in total, a correlation/same-direction cap (e.g. EURUSD+GBPUSD long counts as one USD-short bet), session windows (e.g. London 08:00–17:00 CET, NY overlap), a news blackout (±N minutes around high-impact events), a max spread filter, weekend handling (close Friday / no new entries before close; crypto CFDs trade weekends on many brokers), and a cooldown after N consecutive losses.
- The "max-loss floor" in the current design corresponds to the prop-firm "max overall loss". The daily limit is the missing sibling that real traders use most.

### Gaps
- No data source on the share of retail traders who apply session or news filters.
- No direct sourcing on correlation rules or weekend-gap statistics for EU CFDs in this pass. Recommendations above are practitioner convention (inference).
- The broker-specific spread behaviour around news and weekend crypto CFD hours were not checked.

## 5. What traders want to automate vs keep manual

### Takeaway
Automation is already mainstream on MT-based brokers: about 39% of all Pepperstone client trades were EA/automated in July 2021, up from 30% a year earlier. The common hybrid pattern is to keep the "trigger" or idea under human judgment and automate trade management: stops, trailing, exits, sizing. Context and news judgment stays manual. Direct survey evidence from forums was not retrievable.

### Cited Findings
- Pepperstone: 39.07% of all client trades (all products) in July 2021 were placed by an automated system or EA, against 30.3% in July 2020 — [Pepperstone, why automated trading will play an increasing role](https://pepperstone.com/en/market-analysis/why-automated-trading-will-play-increasing-role-retail-trading) (via search snippet; page returned 403)
- MT5 overtook MT4 in combined MetaTrader trading volume (54.2% vs 45.8%) — [Finance Magnates, MT5 overtakes MT4](https://www.financemagnates.com/forex/products/exclusive-after-15-years-mt5-overtakes-mt4-in-trading-volume-marking-end-of-an-era)
- Hybrid practice: the trader places entries and the EA handles stops, trailing and exits. The benefit cited is removing "the hardest part: exiting without emotion". Some EAs only alert, so the trader chooses which signals to take. Manual traders keep the ability to skip setups that "don't look right". Common advice is to start with more control and automate more as trust grows — [Optimus Futures](https://optimusfutures.com/blog/parts-method-consider-automating/); [FXNX EA vs manual](https://fxnx.com/en/blog/forex-ea-vs-manual-trading-which-approach-suits-you); [MQL5 blog: five automation methods](https://www.mql5.com/en/blogs/post/779984)
- Automation does not fix an untested strategy. Backtesting a manual approach is harder than backtesting an EA — [FXNX](https://fxnx.com/en/blog/forex-ea-vs-manual-trading-which-approach-suits-you)
- WEAK: an unfamiliar site claims "nearly half" of surveyed retail traders run at least one EA, up from under a fifth in 2018 — [gixodia "state of algo forex 2026"](https://gixodia.pages.dev/en/tools/state-of-algo-forex-2026) (unverified; do not rely on it)

### Inferences
- Tiers that match observed practice and could map to the 3 autonomy levels:
  - (1) Guardian: auto-attach SL/TP/trailing and enforce daily limits on the trader's own manual trades.
  - (2) Co-pilot: the system detects the user's rule and proposes the trade, the user confirms, and the system manages the exit.
  - (3) Autopilot: full rule execution within guards.
  The evidence most supports automating exits and risk first. That is also where retail behaviour is weakest (see section 6).

### Gaps
- No ESMA/FCA or academic survey on what retail traders want automated.
- Reddit (r/Forex, r/Daytrading), ForexFactory and BabyPips threads were not retrieved in this pass. Sentiment there is unquantified.
- No EU-specific figure for the share of retail CFD volume from EAs (Pepperstone's figure is global and from 2021).

## 6. Why 70–80% of retail CFD accounts lose, and which behaviours automation fixes or worsens

### Takeaway
Loss rates are persistently 70–80%+ across regulators, years and brokers: AMF 89% (2009–12), FCA about 82% (2015 sample), ESMA 74–89% (2018), the EU broker 74% (2026), industry vendor data 79.5% (2025–26). Measured drivers are:
- asymmetric exits: small winners, large losers (the disposition effect);
- high effective leverage combined with margin close-outs;
- costs charged on notional;
- overtrading: experienced, high-frequency clients lose more in absolute terms;
- no learning with experience;
- social and peer effects.

Leverage caps reduced total losses (about £77m in 3 months in the UK) but did not reduce the share of losing accounts. Profits are extremely concentrated: the top 1% of winners take two-thirds of all client profits.

### Cited Findings
- ESMA (2018): national regulators' analyses show 74–89% of retail CFD accounts lose money, with average losses per client of €1,600 to €29,000 — [ESMA press release](https://www.esma.europa.eu/node/84933)
- AMF France (2009–2012, 14,799 active clients): 89% lost money, average loss €10,887, median €1,843 — [FCA CP16/40 footnote 5 citing AMF](https://www.fca.org.uk/publication/consultation/cp16-40.pdf); [Finance Magnates](https://www.financemagnates.com/forex/analysis/amf-publishes-four-year-fx-study-89-of-investors-experiencing-losses/). Secondary reporting says the AMF attributed only 14.2% of losses to commissions, spreads and other transaction costs, and found loss rates similar for experienced and novice traders — [LeapRate](https://leaprate.com/news/french-fx-and-cfd-traders-lost-more-than-eur-161m-during-2009-2013) (verify in the [AMF primary document](https://www.amf-france.org/sites/institutionnel/files/contenu_simple/lettre_ou_cahier/lettre_observatoire/La%20lettre%20de%20l%27Observatoire%20de%20l%27epargne%20de%20l%27AMF%20-%20ndeg%2010%20-%20Octobre%202014.pdf))
- Central Bank of Ireland (2015): 75% lost money, average loss €6,900 — [FCA CP16/40 fn 5](https://www.fca.org.uk/publication/consultation/cp16-40.pdf)
- FCA (sample of 8 firms, 2015): over 80% (about 82%) of clients lost money over a year, with an average result of –£2,200. Clients with fewer than 100 trades lost £400 on average; clients with 100+ trades lost £3,500. The FCA also notes a "behavioural tendency for clients to run losses … while taking smaller profits" — [FCA CP16/40 §1.5, §2.16, fn 31, Annex ¶41](https://www.fca.org.uk/publication/consultation/cp16-40.pdf)
- Post-ESMA effect (UK). Firms reported that leverage limits did not reduce the percentage of loss-making accounts, though one firm acknowledged aggregate losses were lower. The FCA found ESMA's measures cut client losses by £77m between Aug and Oct 2018, a projected £309m per year. Its own estimate is savings of £259m–£443m per year. Its analysis "did not suggest that retail clients with more experience … would benefit from higher leverage". Active client numbers fell, with some migration to offshore providers — [FCA PS19/18 §2.31–2.32 and response](https://www.fca.org.uk/publication/policy/ps19-18.pdf)
- Current broker disclosures: the EU broker shows 74% of retail investor accounts losing money — The broker's site (/eu.) Third-party reviews give 74% (data May–Aug 2026) — BrokerChooser; 73% (Jan 2026) — AskTraders; 75% — ForexBrokers.com. Capital.com showed 80.96% in its 2022 report — [Capital.com Pulse Q4 2022](https://capital.com/en-int/data-and-insights/pulse-q4-2022)
- Industry 2025–26 (iSAM Radar, vendor): 20.5% of retail clients profitable and 79.5% in loss. The top 1% of winning accounts took 66.5% of all client winnings and the top 5% took 85.5%. 94.6% of volume was B-booked — [Finance Magnates, Sept 2026](https://www.financemagnates.com/forex/the-winning-few-top-1-of-retail-traders-cause-two-thirds-of-broker-losses/)
- Exit asymmetry. FXCM/DailyFX (43 million trades, Q2 2014–Q1 2015, 15 pairs): average winner about 43 pips, average loser about 83 pips. Traders won more often than they lost but still lost money. DailyFX's conclusion is to use a risk:reward of at least 1:1 (they promote 1:2) — [FXStreet/DailyFX](https://www.fxstreet.com/analysis/fundamental-forex-commentary/2015/06/26); [Nasdaq/DailyFX "number 1 mistake"](https://www.nasdaq.com/articles/why-do-many-forex-traders-lose-money-here-number-1-mistake-2016-12-07)
- Leverage and losses: see section 3 (DailyFX effective-leverage data; FCA close-out modelling; Heimer & Simsek: about 44%/month losses for high-leverage US traders before the cap, about 40% lower after) — [Heimer & Simsek](https://papers.ssrn.com/abstract=3095136)
- Leverage enables holding losers: Heimer & Imas argue that leverage lets traders avoid realising losses (they need not sell losers to fund new trades). The US leverage constraint improved performance by 1.9 bp per trade, with the biggest response among the most loss-averse traders — [summarised via CEPR VoxEU column](https://cepr.org/voxeu/columns/retail-investor-leverage-and-speculation) (page returned 403; figures from search snippet, verify)
- No learning: about 95,000 retail FX traders over 30 months showed no improvement in performance with experience. After losses they tended to stop, trade less or trade smaller. Novices reacted more strongly to performance signals — [Hayley & Marsh, "What do retail FX traders learn?", JIMF 2016](https://ideas.repec.org/a/eee/jimfin/v64y2016icp16-38.html); [preprint](https://openaccess.city.ac.uk/id/eprint/15691/1/Learning.pdf)
- Social effects: joining a forex social trading network (myForexBook, 2m+ trades) "nearly doubles" a trader's disposition effect, linked to self-image management — [Heimer, "Peer pressure", RFS 2016 / Cleveland Fed WP 16-18](https://ideas.repec.org/p/fip/fedcwp/1618.html)
- Low use of protective orders: about 9–13% of Capital.com trades had a stop-loss in 2021–22 — [Capital.com Pulse Q4 2022](https://capital.com/en-int/data-and-insights/pulse-q4-2022)
- The FCA cites gambling-style promotions, bonuses and smaller minimum account sizes combined with high leverage as conduct drivers before 2018 — [FCA CP16/40 §1.6](https://www.fca.org.uk/publication/consultation/cp16-40.pdf)

### Inferences
Automation can likely fix:
- Missing or moved stops: enforce an SL on every trade and forbid widening it.
- Asymmetric exits (cutting winners and letting losers run): pre-committed SL/TP/trailing removes in-trade discretion.
- Over-sizing: risk-based sizing caps loss per trade.
- Revenge trading and tilt: daily loss limit, cooldown after N losses, max trades per day.

Automation can likely make things worse:
- Overtrading. Automated rules can fire far more often. The FCA data shows clients with 100+ trades had about 9× larger average losses, and costs accrue on notional per trade.
- Dip-buying or averaging down without a stop. This matches the designer's BTC example and is the automated form of "holding losers". Grid and martingale EAs are the extreme case (iSAM flags about 1% of traders).
- Gold concentration amplifying single-market risk.
- Overfitting and false confidence from backtests.
- Exits that ignore spread spikes and gaps around news and weekends.

Leverage caps did not change the % of losers. So Autopilot's honest promise is "smaller and controlled losses, rule discipline", not "turning a loser into a winner". The 74% disclosure will remain the baseline frame.

### Gaps
- No EU study isolating the effect of stop-loss use on retail CFD outcomes.
- No public post-2019 ESMA aggregate statistics on retail CFD loss rates. ESMA's renewals and national measures rely on firm-specific disclosures.
- No measured data on revenge trading frequency in CFD accounts. It is widely asserted but not quantified in the sources found.
- No outcome data for retail users of automated or EA strategies vs manual traders.

## 7. Concrete numbers summary (for quick reference)

### Takeaway
Key numbers for the designer, all sourced above. Loss rates are 74–89%. Typical retail risk per trade taught is 0.5–2%. ESMA leverage caps are 30/20/10/5/2:1. Stop-losses sit on roughly 10–25% of trades. The average loser is about 2× the average winner. Traders with effective leverage of 5:1 or less are profitable about 2.4× as often as those above 25:1. Prop-firm guard conventions are 5% daily / 10% total. About 39% of trades are automated at one MT-heavy broker (2021).

### Cited Findings
- 74% of the EU broker retail accounts lose money (2026) — The broker's site (/eu)
- 74–89% lose across EU; average loss €1,600–€29,000 (2018) — [ESMA](https://www.esma.europa.eu/node/84933)
- Average win 43 pips vs average loss 83 pips (2014–15) — [FXStreet/DailyFX](https://www.fxstreet.com/analysis/fundamental-forex-commentary/2015/06/26)
- 40% profitable at ≤5:1 effective leverage vs 17% at >25:1 (c. 2015) — [Nasdaq/DailyFX](https://www.nasdaq.com/articles/trading-leverage-real-look-how-traders-may-use-it-effectively-2016-12-06)
- Stop-loss attached to 9.9% → 12.9% of trades (2022); TP on 8% (2022) — [Capital.com](https://capital.com/en-int/data-and-insights/pulse-q4-2022)
- Daily loss 5%, overall 10% (prop-firm convention) — [FTMO](https://ftmo.com/en/trading-objectives)
- 39.07% of trades automated (Pepperstone, July 2021) — [Pepperstone](https://pepperstone.com/en/market-analysis/why-automated-trading-will-play-increasing-role-retail-trading)
- Top 1% of winners take 66.5% of client profits; gold is 79.3% of broker volume (2025–26) — [Finance Magnates/iSAM](https://www.financemagnates.com/forex/the-winning-few-top-1-of-retail-traders-cause-two-thirds-of-broker-losses/)
- 1% risk, 50-pip stop, $10k account gives 0.2 lots (worked sizing example) — [BabyPips](https://www.babypips.com/tools/forex-position-size-calculator)

### Inferences
Parameters a real trader thinks in, as a candidate Autopilot setup schema:
- market(s);
- direction bias (long only / short only / both);
- trigger (level / % move over window / indicator threshold / volatility condition / time or session / event);
- entry order type (market vs limit at level);
- risk per trade (€ or % of budget), with size derived;
- stop rule (price / % / ATR×k);
- target rule (price / % / R-multiple) and/or trailing (ATR×k / %);
- time exit;
- max concurrent positions and max exposure;
- daily loss limit and overall floor;
- session window, news blackout, spread cap and weekend rule;
- re-entry/cooldown rules.

"Leverage" should be shown as a derived, capped output, not a primary input.

### Gaps
- Several "commonly cited" statistics (88% of day traders use stops; 65% of retail use trend indicators; the 500k-account studies) could not be traced to primary sources and should not be used in product copy.
