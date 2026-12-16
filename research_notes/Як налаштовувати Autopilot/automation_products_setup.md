# How existing trading-automation products let users define what the automation does (setup flows, rule builders, parameter sets)

Research date: 15 Dec 2026. Most sources are official help centres where I could reach them (Pionex, cTrader, eToro, Capitalise.ai support/blog). Several are third-party reviews, marked as such. A fetch of Capitalise.ai's support glossary failed (TLS error), so the Capitalise.ai syntax comes from its other help/blog pages and from search snippets.

## Q1. Per product: what the user sets up, in what UI form, defaults, basic vs advanced

### Takeaway
Real products use one of five setup models: (1) plain-English sentence with autocomplete (Capitalise.ai), (2) AI prompt that drafts a visual logic tree the user can edit (Composer), (3) a fixed-template form with a short list of numeric fields, plus an "AI/recommended parameters" button and a collapsed "Advanced" section (Pionex, 3Commas, Binance-style grid and DCA bots), (4) code with an exposed "Inputs" panel (MT4/MT5 EAs, cTrader cBots, TradingView Pine), and (5) "pick a person or portfolio, then set amount and a stop loss" (eToro, cTrader Copy, the broker's social-trading app). In late 2026 a sixth model appeared: in-app AI agents with a dedicated ring-fenced account, a spending cap and an optional per-trade confirmation (Robinhood Agents, Public).

### Cited Findings

**Capitalise.ai (plain-English automation). STATUS CHANGED 2025-26: check before using as a reference.**
- Strategies are written as plain-English commands. A "Strategy Wizard" suggests terms while the user types so the syntax stays valid, which makes it closer to an autocomplete-driven controlled language than free text. — [Capitalise.ai support glossary (search snippet; page fetch failed)](https://support.capitalise.ai/en/articles/12320317-the-ultimate-glossary-for-code-free-trading-with-capitalise-ai)
- Example rules cited by third parties: "Buy 1 share of AAPL if RSI crosses above 70 and close is above the 20-day SMA". "Buy 10K EURUSD" closing at 7% profit or 3% loss. — [VibeTrader comparison](https://vibetrader.com/vs/capitalise-ai); [nvestiq](https://www.nvestiq.com/blog/natural-language-backtesting-platforms) (third-party)
- Exit syntax from official pages. Trailing stop is written "at trailing stop" plus an amount or %, and it applies per entry ("per hit"). A separate total stop-loss tracks the whole strategy's P&L. — [Capitalise.ai: Trailing Stop Loss](https://support.capitalise.ai/en/articles/2451811-trailing-stop-loss)
- Official compound exit examples: "close position if the profit is at $100 or the loss is at $30 or at trailing stop loss of $20" ([Capitalise.ai blog](https://capitalise.ai/all-eyes-on-the-trailing-stop-loss/)) and "Close position if RSI(14) crosses below 30 or at trailing stop of 5%" ([Capitalise.ai help](https://support.capitalise.ai/en/articles/2451811-trailing-stop-loss)).
- Trailing take-profit is a two-parameter construct: "Close position at trailing take profit (Profit: 5%, Trailing Stop: 2%)". The trail only activates after the profit threshold is reached. — [Capitalise.ai help: Trailing-Take-Profit](https://support.capitalise.ai/en/articles/5757398-closing-positions-with-trailing-take-profit); same construct in broker partner posts for [ACY](https://acy.com/th/market-news/platform/trailing-take-profit-manage-your-risk-154354/) and [Eightcap](https://capitalise.ai/trailing-take-profit-manage-your-risk-with-capitalise-ai-eightcap/)
- Brokers. Capitalise.ai's older lobby pages (about 4 years old) list AvaTrade, **The broker**, FXCM, ACY Securities, Eightcap, Blueberry Markets, Binance and Interactive Brokers. Another list adds FOREX.com and Pepperstone. — [capitalise.ai lobby page](https://capitalise.ai/lobby-featured-partner/); [tradingbeasts list](https://tradingbeasts.com/capitalise-ai-supported-brokers-list/); partner announcements: [AvaTrade](https://www.financemagnates.com/thought-leadership/capitaliseai-and-avatrade-announce-a-strategic-partnership/), [CFI Financial](https://www.financemagnates.com/forex/cfi-financial-joins-ai-trend-and-presents-capitaliseai-trading-platform/)
- **Status in 2026.** Secondary sources say Kraken acquired the technology in August 2025. They also say Interactive Brokers ended its Capitalise.ai connection on 31 March 2026, which IBKR's changelog reportedly attributes to Kraken sunsetting the connection. One 2026 article is titled "alternatives … after the Kraken shutdown". — [Wicko](https://wicko.ai/blog/capitalise-ai-alternatives/); [lunefi](https://lunefi.com/blog/capitalise-ai-2026-kraken-acquisition-impact-review); [jorgai](https://jorgai.com/blog/capitalise-ai-alternative-2026). Contradicted in part by a 27 Nov 2026 comparison that still lists FXCM, CFI and IBKR as partners ([VibeTrader](https://vibetrader.com/vs/capitalise-ai)).
- Known weaknesses: the parser sometimes misreads edge cases, so users rephrase several times, and Capitalise.ai doesn't document how a sentence maps to logic. — [toolworthy / review snippets](https://www.toolworthy.ai/blog/best-ai-trading-tools); [VibeTrader](https://vibetrader.com/vs/capitalise-ai) (third-party)

**Composer (composer.trade; one source brands it "Composer by SoFi")**
- Flow: the user describes a thesis in plain language, the AI drafts a "symphony", the user inserts it into the visual no-code logic-tree editor, edits it, and backtests it. The AI output stays visible and editable, not a black box. — [therundown](https://www.therundown.ai/tools/composer); [wallstreetdebug](https://wallstreetdebug.com/articles/composer-trade-with-ai-reviews/); [backtestscore](https://www.backtestscore.com/tools/composer) (third-party reviews)
- Backtest uses daily adjusted closes and fills at the same close. Data goes back about 10 years for most assets, with benchmark comparison. Reviewers warn that live fills differ, especially on daily-rotation strategies. — [alphagaindaily](https://alphagaindaily.com/en/blog/composer-ai-trading-review); [backtestscore](https://www.backtestscore.com/tools/composer)
- Execution is automatic. Composer re-evaluates daily and submits trades through a broker (Alpaca cited). — [aiflowreview](https://aiflowreview.com/ai-assisted-automated-investing/)
- The AI does not judge whether a strategy is sound. One source dates the AI feature to Oct 2025. — [wallstreetdebug](https://wallstreetdebug.com/articles/composer-trade-with-ai-reviews/)

**TradingView (alerts, Pine strategies, webhooks)**
- Pine scripts expose parameters through `input.*()` calls, e.g. `input.int(14, "RSI length", minval=2)`. These render in the script's Settings dialog under the "Inputs" tab as labelled fields with defaults and min/max. — [DEV Community guide](https://dev.to/walid_koussa_0941941b1fdb/how-to-send-tradingview-alerts-to-a-webhook-json-messages-placeholders-and-a-python-receiver-cf5); [PineConnector](https://www.pineconnector.com/blogs/pico-blog/pine-script-alert-function-automated-trading)
- Automation to brokers goes through alerts. There are two patterns: (a) a strategy alert with condition "Order fills only" and message `{{strategy.order.alert_message}}`, fed by the `alert_message` parameter on `strategy.entry/exit/close`, or (b) "Any alert() function call" with a dynamically built message. Guides warn that using both fires duplicate alerts. — [tradingviewcopier](https://www.tradingviewcopier.com/blog/tradingview-pine-script-strategy-alerts.html); [nexumtrader](https://www.nexumtrader.com/posts/blog/tradingview-webhook-alerts)
- Third-party bridges (e.g. PineConnector to MT4/MT5) add their own inputs, such as a License ID field, to the Inputs tab. TradingView webhooks are unsigned, so users must add a token. — [PineConnector](https://www.pineconnector.com/blogs/pico-blog/pine-script-alert-function-automated-trading); [DEV Community](https://dev.to/walid_koussa_0941941b1fdb/how-to-send-tradingview-alerts-to-a-webhook-json-messages-placeholders-and-a-python-receiver-cf5)

**MT4/MT5 Expert Advisors (MQL5)**
- A typical EA Inputs tab has a sizing-mode switch (fixed lot vs risk-based) with `RiskPercent` (default 1.0) and `FixedLotSize` (0.10) as an example, and lots are rounded down to the broker step. — [MQL5 article 21231](https://www.mql5.com/en/articles/21231); [MQL5 article 17640](https://www.mql5.com/en/articles/17640)
- Default risk of 1% of balance in a commercial risk EA. — [RiskPanel listing](https://mql.robotfx.org/2026/12/metatrader-5-expert-advisor-riskpanel.html)
- Magic number is an integer input that tags the EA's own orders, e.g. 12345 in the official beginner tutorial and 202401 in a commercial EA guide. — [MQL5 article 100](https://www.mql5.com/en/articles/100); [MQL5 blog: Trade Assistant guide](https://www.mql5.com/en/blogs/post/769844)
- Risk filters commonly grouped together: max spread, max daily loss, max concurrent positions. Trading hours, trading days and a news filter are also frequent inputs. — [fxroboteasy lesson](https://edu.fxroboteasy.com/fr/automated-trading/lesson-4-mt5-building-blocks); [DocsBot EA spec](https://docsbot.ai/prompts/technical/complete-mql5-ea-code)

**cTrader (Automate / cBots, cTrader Copy)**
- cTrader Copy follower setup: the user allocates funds to a separate copy-trading account (no minimum stated) and can set an optional equity stop loss at any time. When equity drops below that level, copying stops and copied positions close. It is not a guaranteed stop-out price. — [cTrader Copy FAQ (official)](https://help.ctrader.com/ctrader-copy/faq/)
- The system sets volume, not the user: copied volume = investor equity / provider equity × provider volume. — [cTrader Copy FAQ](https://help.ctrader.com/ctrader-copy/faq/)
- Fees are shown on the "Start copying" button before commit. Provider caps: performance fee up to 40% of net profit, management fee up to 10% of equity, volume fee up to USD 10 per million. — [cTrader Copy FAQ](https://help.ctrader.com/ctrader-copy/faq/)
- SL/TP protections are not copied, but the provider's closes are. Trades can fail if the follower lacks margin or leverage. Stopping the copy closes all copied positions. — [cTrader Copy FAQ](https://help.ctrader.com/ctrader-copy/faq/); a third-party guide contradicts the SL/TP point ([newyorkcityservers](https://newyorkcityservers.com/blog/ctrader-copy-guide)).

**Crypto bots: Pionex, 3Commas, Binance, Bitget**
- Pionex Grid flow: Bot → Create → Spot Grid → pick coin → choose an AI strategy or copy an influencer's bot → (optional) configure parameters → enter investment → confirm. — [Pionex help: Grid Trading Bot](https://intercom.help/pionex/en/articles/14616349-grid-trading-bot)
- Pionex AI mode: the user enters only the investment amount. Parameters come from backtests over the past 7, 30 and 180 days. "AI 2.0" also sets grid interval and maximum drawdown ratio, and it shows the backtest's max drawdown for 7/30/180 days. AI-recommended grids target about 0.3% profit per grid before fees. — [Pionex help](https://intercom.help/pionex/en/articles/14616349-grid-trading-bot)
- Pionex manual fields. Basic: upper/lower price, number of grids, total investment. Advanced: arithmetic vs geometric grid, investment type (USDT only or both), trigger price, stop-loss price, take-profit price ("Close bot at"), slippage control, trailing up. The order screen shows estimated profit per grid and quantity per grid. — [Pionex help](https://intercom.help/pionex/en/articles/14616349-grid-trading-bot)
- Pionex steers beginners to AI parameters first. Guides say: start with AI, watch, then fine-tune. Some users switch to manual because the AI range is "too narrow". Minimum 11 USDT, 50+ recommended. — [Pionex: which bot should I start with](https://intercom.help/pionex/en/articles/15065306-which-bot-should-i-start-with-on-pionex); [Medium guide](https://medium.com/@SingaporeHODL/the-complete-guide-to-pionex-grid-bot-f89b09eddefd); [Coin Bureau](https://coinbureau.com/guides/how-to-copy-grid-bots-on-pionex)
- Pionex also splits DCA/Martingale into "Simple mode" and "Standard mode" help articles, which shows the basic/advanced split is made explicit as separate modes. — [Pionex: DCA Martingale simple mode](https://intercom.help/pionex/en/articles/14616344-dca-martingale-bot-simple-mode); [standard mode](https://intercom.help/pionexus/en/articles/14319693-martingale-dca-bot-standard-mode)
- 3Commas DCA bot fields: profit currency, base order size, safety order size, max safety orders, price deviation to the first safety order (%), safety order volume scale, step scale, max active safety trades, take profit (e.g. 4%), and an optional stop loss that tutorials often skip. — [3Commas blog: DCA bot with TA indicator](https://3commas.io/blog/dca-bots-creating-a-dca-bot-using-a-built-in-technical-analysis-indicator); [3Commas blog: signals](https://3commas.io/blog/dca-bot---trigger-safety-orders-with-signals); [Bitget Academy guide](https://www.bitget.com/academy/3commas-bot-guide)
- Third-party typical ranges: 3–5 safety orders, 2–5% first deviation, volume scale 1–1.5. Warnings that the bot needs capital for all safety orders, and that the default presets "were not built for accounts under $2,000". — [ai-trading-ranked](https://ai-trading-ranked.com/posts/3commas-dca-bot-setup-guide); [algograde](https://algograde.com/guides/3commas-dca-bot-settings-1000-account)
- 3Commas tells users which bot to pick by market regime: "DCA for trending markets, Grid for sideways, Signal if you already have a strategy to automate". Edits require pausing the bot, and some edits apply only to new deals. — [3Commas Telegram](https://t.me/s/commas/2828)
- Binance's native bots include Spot Grid, Futures Grid, Spot DCA, Auto-Invest, Rebalancing and TWAP. — [Binance Square guide](https://www.binance.com/en/square/post/11320784035058); [cryptoninjas](https://www.cryptoninjas.net/exchange/binance-trading-bot/)

**Copy / social trading**
- eToro CopyTrader: minimum $200 per copy and $1 minimum per copied position. — [eToro CopyTrader page](https://www.etoro.com/copytrader/)
- eToro Copy Stop Loss is mandatory on CopyTrader and Smart Portfolios. It closes the whole copy when the copy's value falls below the level, and the range is 5%–95% per eToro help. — [eToro help: What is Copy Stop Loss](https://help.etoro.com/s/article/what-is-copy-stop-loss?language=en_GB)
- eToro's default CSL is "set at 5% of your invested amount". Third-party guides cite ~35–40% instead and look unreliable. — [eToro help (fetched)](https://www.etoro.com/help/s/article/What-is-the-default-Copy-Stop-Loss-for-CopyTrader-and-Smart-Portfolios?language=en_GB); contradicted by [arxum](https://arxum.com/etoro-copy-trading/)
- Editing CSL after opening: the new value applies as a % of current copy equity, not the original amount. — [investingintheweb (third-party)](https://investingintheweb.com/brokers/etoro-copy-trading/)
- The broker's social-trading app Trading (own platform) runs on MT4/MT5, and users can be followers or strategy providers. Following is free, and providers set performance fees up to 50%. One review says it is available only via the Seychelles entity, so it may not be open to EU retail. One review says there is no dedicated copy app; another says the broker Trader app handles funding and monitoring. — The broker news; BrokerChooser; ForexBrokers.com; tradingcritique

**Broker AI / robo features 2024–2026**
- Robinhood Agentic Trading launched in beta on 27 May 2026. It lets third-party AI (Claude, ChatGPT) trade through MCP in a dedicated ring-fenced account, and by late Oct 2026 it had equity, options and crypto tools. Cortex, the in-app research assistant, executes only user-initiated orders. — [daytradingtoolkit](https://daytradingtoolkit.com/comparisons/agentic-trading-platforms-compared); [walnutinvest](https://walnutinvest.com/resources/best-agentic-trading-apps) (secondary)
- Robinhood Agents (in-app, no-code) were announced at HOOD Summit on 29 Sep 2026. Guardrails: a dedicated account per agent separate from the main account, a user cap on how much the agent trades at once, and an optional confirmation step before execution. Sources conflict on whether confirmation is on by default. "Loops" (standing repeated instructions while the user is away) are "coming soon". Robinhood's terms say it does not control, supervise or audit agents. — [theagentlog](https://theagentlog.com/updates/2026-09-29-robinhood-agents-launch/); [DEV Community](https://dev.to/neuportal/robinhood-is-handing-its-customers-an-ai-that-trades-for-them-read-the-fine-print-3km6); [aibacon (150k agent accounts)](https://aibacon.net/posts/robinhood-agents-in-app-ai-trading-agents-150000-agentic-accounts-30-million-tool-calls-agent-apps.html); [Investing.com analysis](https://www.investing.com/analysis/hedge-fund-at-home-how-ai-is-rewiring-retail-trading-and-testing-its-limits-200685595)
- Public launched "Agentic Brokerage" on 31 Mar 2026 with a hosted MCP for Claude, ChatGPT and Perplexity. On 23 Sep 2026 it added AI agents that can trade Kalshi event contracts. Alpha remains the separate in-app research assistant. — [walnutinvest](https://walnutinvest.com/resources/best-agentic-trading-apps); [walnutinvest: Robinhood vs Public](https://walnutinvest.com/comparison/robinhood-vs-public) (secondary)
- eToro reportedly rebuilt its app in July 2026 around "Tori", an AI assistant that surfaces portfolio and market information proactively. This rests on a single secondary source. eToro also has 65+ thematic Smart Portfolios, with a $500 minimum for recurring plans. — [generationmoney](https://generationmoney.co.uk/etoro-vs-trading-212/); [matchmybroker](https://www.matchmybroker.com/articles/etoro-vs-trading-212)
- Trading 212 Pies plus AutoInvest: the user picks holdings and target weights (up to 50 holdings), then a frequency (daily, weekly, every 2 weeks, monthly, every 2 months, every 6 months), and the pie rebalances back to its weights. There is no multi-currency support in Pies. — [investingintheweb](https://investingintheweb.com/reviews/trading-212-review/); [generationmoney](https://generationmoney.co.uk/trading-212-alternatives/)
- XTB Investment Plans: up to 10 plans of up to 20 ETFs or stocks each, minimum €15. — [quantroutine](https://quantroutine.com/brokers/xtb-vs-trading-212/)

**No-code rule builders (India and others)**
- Streak (Zerodha): a visual condition builder. The user picks an indicator from a dropdown, then a comparator ("Higher Than", "Crosses Above"), then a value or second indicator, separately for entry and exit, with stop-loss and target-profit fields. It has 80+ indicators and no nested logic or multi-leg setups. The condition-count cap conflicts across sources (5, 10 or 30 per side, depending on plan and date). — [Zerodha: Introducing Streak](https://zerodha.com/z-connect/streak/introducing-streak-algo-trade-without-coding); [chittorgarh](https://www.chittorgarh.com/article/zerodha-streak-review-algo-trading-for-retail-investors/516/); [tradersunited](https://tradersunited.org/blog/zerodha-streak-review-algo-trading)
- Tradetron: a condition-based builder with three blocks per strategy (Entry, "Repair" for adjustments, Exit) built from keywords and logical operators. It also has a marketplace of ready-made strategies and multi-broker support. — [algotest comparison](https://algotest.in/blog/streak-vs-tradetron/)

### Inferences
- The closest analogue to Autopilot on an MT5 CFD broker is Capitalise.ai. It sat on top of FX/CFD brokers including the broker and expressed rules as constrained English with autocomplete. Its reported 2025-26 shutdown after the Kraken acquisition leaves a gap, and the broker's clients may have used it before.
- The fixed-template-plus-AI-preset model (Pionex) gives the shortest path to a running automation: one required field (amount), with everything else defaulted from a visible backtest.
- Copy-trading products show that the minimum viable "risk contract" is two fields, amount and a stop on the whole allocation. eToro makes the stop mandatory, cTrader makes it optional.
- The 2026 agentic products (Robinhood, Public) converge on structural guardrails rather than parameter forms: a separate sub-account, a capital cap, and optional confirmation.

### Gaps
- I could not fetch Capitalise.ai's full glossary (TLS error), so the complete keyword list (time windows, "every day at", position sizing words) is not verified. The current status of Capitalise.ai at the broker specifically is unconfirmed; the broker should check internally.
- Composer's official docs weren't fetched. All Composer details come from third-party reviews.
- cTrader cBot parameter UI ([Parameter] attribute and the Parameters panel) was not researched. Search returned nothing usable.
- I found no primary sources for TrendSpider bots, Kryll, ZuluTrade follower settings, Bitget or Binance "AI parameters", IG, Plus500, or Revolut automation features.
- I found no official MQL5 Market statistics, such as top-selling EA categories.

## Q2. Common parameter set across products vs advanced-only

### Takeaway
Nearly every product asks for the same core set: instrument, capital or amount (or size as % risk), entry condition (indicator vs threshold, or "the person or grid" to follow), take-profit, stop-loss, and on/off. Advanced users touch trailing stops, step and volume scaling, trigger prices, time and spread filters, magic numbers and grid geometry.

### Cited Findings
- Capital is the one universal required field. Pionex AI mode needs only the investment amount ([Pionex](https://intercom.help/pionex/en/articles/14616349-grid-trading-bot)), eToro requires $200 minimum per copy ([eToro](https://www.etoro.com/copytrader/)), and cTrader Copy uses an allocation to a separate account ([cTrader](https://help.ctrader.com/ctrader-copy/faq/)).
- Stop on the whole allocation: eToro Copy Stop Loss (mandatory, 5–95%) ([eToro help](https://help.etoro.com/s/article/what-is-copy-stop-loss?language=en_GB)), cTrader equity stop loss ([cTrader](https://help.ctrader.com/ctrader-copy/faq/)), Pionex stop-loss price, which is advanced ([Pionex](https://intercom.help/pionex/en/articles/14616349-grid-trading-bot)), and Capitalise.ai total stop-loss on strategy P&L ([Capitalise.ai](https://support.capitalise.ai/en/articles/2451811-trailing-stop-loss)).
- Per-trade SL/TP: Streak has stop-loss and target fields ([chittorgarh](https://www.chittorgarh.com/article/zerodha-streak-review-algo-trading-for-retail-investors/516/)), 3Commas has a TP % with SL optional ([3Commas blog](https://3commas.io/blog/dca-bot---trigger-safety-orders-with-signals)), and Capitalise.ai uses "profit at / loss at" ([Capitalise.ai blog](https://capitalise.ai/all-eyes-on-the-trailing-stop-loss/)).
- Sizing as % risk (default 1%) vs fixed lot is standard in EAs. — [MQL5 21231](https://www.mql5.com/en/articles/21231); [RiskPanel](https://mql.robotfx.org/2026/12/metatrader-5-expert-advisor-riskpanel.html)
- Advanced-only examples: Pionex's own "advanced" grouping covers grid mode, investment type, trigger, SL, TP, slippage and trailing up ([Pionex](https://intercom.help/pionex/en/articles/14616349-grid-trading-bot)). 3Commas step scale and volume scale ([Bitget Academy](https://www.bitget.com/academy/3commas-bot-guide)). EA max spread, max daily loss, max positions, trading hours and days, news filter, magic number ([fxroboteasy](https://edu.fxroboteasy.com/fr/automated-trading/lesson-4-mt5-building-blocks); [MQL5 100](https://www.mql5.com/en/articles/100)). Capitalise.ai trailing take-profit ([Capitalise.ai](https://support.capitalise.ai/en/articles/5757398-closing-positions-with-trailing-take-profit)).
- Agent products add capital cap per agent and confirm-before-trade as the main controls. — [theagentlog](https://theagentlog.com/updates/2026-09-29-robinhood-agents-launch/)

### Inferences
- A basic Autopilot form for CFDs could be: instrument, amount at risk (or % of equity), what triggers entry, take-profit, stop-loss, max loss for the whole automation, and duration/active hours. Spread filter, trailing, max open trades and session filters are advanced. These match what MT5 users already see in EA inputs.
- On CFDs (leverage), the "whole-automation stop" (eToro CSL, cTrader equity SL) matters more than in spot crypto bots, where SL is advanced and often skipped.

### Gaps
- I found no cross-product survey quantifying which fields users actually change from default.

## Q3. How products handle the jump from simple to advanced

### Takeaway
Products put a preset first and keep customisation one tap away: "AI/recommended parameters" or "copy a bot" first, editable fields after, and a collapsed "Advanced" group last. Some ship separate "Simple" and "Standard" modes. AI-drafting products (Composer) generate a full structure that lands in the normal editor.

### Cited Findings
- Pionex: choose an AI strategy or copy a bot first, configuring parameters is "optional", and AI values can be accepted or adjusted manually. Help centre recommends AI for newcomers. — [Pionex](https://intercom.help/pionex/en/articles/14616349-grid-trading-bot); [Pionex which bot](https://intercom.help/pionex/en/articles/15065306-which-bot-should-i-start-with-on-pionex)
- Pionex DCA/Martingale has separate Simple mode and Standard mode. — [simple](https://intercom.help/pionex/en/articles/14616344-dca-martingale-bot-simple-mode); [standard](https://intercom.help/pionexus/en/articles/14319693-martingale-dca-bot-standard-mode)
- Composer: plain-language prompt, then a draft symphony, then insertion into the visual editor for edits. — [wallstreetdebug](https://wallstreetdebug.com/articles/composer-trade-with-ai-reviews/)
- 3Commas ships default presets and guides users by market regime. Third parties say the presets don't fit small accounts. — [3Commas Telegram](https://t.me/s/commas/2828); [algograde](https://algograde.com/guides/3commas-dca-bot-settings-1000-account)
- Capitalise.ai's Strategy Wizard autocompletes terms, so novices get scaffolding inside the same text field that experts use. — [Capitalise.ai glossary snippet](https://support.capitalise.ai/en/articles/12320317-the-ultimate-glossary-for-code-free-trading-with-capitalise-ai)
- Copy trading hides strategy logic entirely. The user picks a person or portfolio and sets amount and stop. — [eToro](https://www.etoro.com/copytrader/); [cTrader](https://help.ctrader.com/ctrader-copy/faq/)
- Tradetron and Streak offer ready-made strategy marketplaces or templates next to the builder. — [algotest](https://algotest.in/blog/streak-vs-tradetron/)

### Inferences
- For Autopilot, the pattern would be: AI proposes a full set of parameters with a visible backtest number such as max drawdown, the user accepts or edits individual fields, and advanced fields stay collapsed. This mirrors Pionex AI, which shows max drawdown for 7/30/180 days.

### Gaps
- I found no data on what share of users stay on presets vs customise.

## Q4. How the rule is shown back in human language, and how it is tested

### Takeaway
Only plain-English products (Capitalise.ai, Composer's tree, Streak's comparator labels) show the rule back as language. Form-based bots show computed consequences instead (profit per grid, quantity per grid, fees, backtest drawdown). Testing ranges from full backtest (Composer, Streak, TradingView strategies, MT5 tester) to AI-backtest summaries (Pionex) to demo-only copying (cTrader).

### Cited Findings
- Capitalise.ai: the strategy is the English sentence itself. Sources say it lacks documentation of how sentences become logic. — [VibeTrader](https://vibetrader.com/vs/capitalise-ai)
- Streak conditions read as English ("RSI Crosses Above 30"). — [chittorgarh](https://www.chittorgarh.com/article/zerodha-streak-review-algo-trading-for-retail-investors/516/)
- Pionex order screen shows estimated profit per grid and quantity per grid, notes these are projections, and the confirm screen shows final figures. AI 2.0 shows backtest max drawdown. — [Pionex](https://intercom.help/pionex/en/articles/14616349-grid-trading-bot)
- cTrader shows all fees on the Start copying button before commit. Demo accounts can copy only free strategies. — [cTrader FAQ](https://help.ctrader.com/ctrader-copy/faq/)
- Composer backtests on daily closes with benchmark comparison. Reviewers warn of the gap between backtest and live. — [backtestscore](https://www.backtestscore.com/tools/composer); [alphagaindaily](https://alphagaindaily.com/en/blog/composer-ai-trading-review)
- Robinhood Agents: optional per-trade confirmation, and Robinhood notifies users of every agent transaction. — [theagentlog](https://theagentlog.com/updates/2026-09-29-robinhood-agents-launch/); [Investing.com](https://www.investing.com/analysis/hedge-fund-at-home-how-ai-is-rewiring-retail-trading-and-testing-its-limits-200685595)

### Inferences
- A plain-language summary card ("Buy EURUSD when…, risk €50, close at +1% or −0.5%, stop everything if down €200, active 08:00–17:00") plus a short backtest headline (max drawdown, win rate over a period) would combine the two display patterns.

### Gaps
- I found no source on Capitalise.ai's simulation/backtest mode details, though it is widely mentioned. TradingView Strategy Tester and the MT5 Strategy Tester were not fetched.

## Q5. Adoption and failure evidence

### Takeaway
Grid is the most-launched crypto bot type (25–35% share on Bitsgap in 2026), with DCA growing fastest. Failure stories cluster around grid and DCA bots in volatile or trending-down markets, bots that won't stop, support and refunds, and API-key security (3Commas 2022). Plain-English automation (Capitalise.ai) apparently lost its main distribution in 2026.

### Cited Findings
- Bitsgap H1 2026: grid was 35.5% of all bot launches, more than double any other type. — [Bitsgap H1 2026](https://bitsgap.com/blog/bots-that-delivered-bitsgaps-h1-2026-results-revealed)
- Bitsgap Sep 2026: grid had 5,181 launches (25.5% share, down from 31.0% in July). DCA was the fastest-growing type, from 94 to 170 launches per day between July and September. — [Bitsgap Sep 2026](https://bitsgap.com/blog/september-2026-on-bitsgap-in-numbers)
- Binance reviewers call Spot and Futures Grid the most popular types. This is editorial, not usage counts. — [coincodecap](https://coincodecap.com/binance-trading-bot); [cryptoninjas](https://www.cryptoninjas.net/exchange/binance-trading-bot/)
- Robinhood: about 150,000 agentic accounts opened before the in-app launch (secondary). — [aibacon](https://aibacon.net/posts/robinhood-agents-in-app-ai-trading-agents-150000-agentic-accounts-30-million-tool-calls-agent-apps.html)
- Complaints (Trustpilot, anecdotal): a grid bot kept running after the user tried to stop it and the balance went to zero, grid bots fail in volatile markets, DCA keeps averaging into a falling market, closing a bot force-closes positions at market, and support and refunds are slow. — [Trustpilot 3Commas](https://uk.trustpilot.com/review/3commas.io); [page 4](https://uk.trustpilot.com/review/3commas.io?page=4)
- 3Commas API key leak at end of 2022, used to steal funds. This comes from reviews, and I found no official incident report in my results. — [signalproviderreviews](https://signalproviderreviews.com/reviews/3commas); [Trustpilot](https://uk.trustpilot.com/review/3commas.io)
- Pionex states that grid trading doesn't guarantee profit: below the lower limit, the bot stops and the user holds the asset at a loss. — [Pionex](https://intercom.help/pionex/en/articles/14616349-grid-trading-bot)
- Capitalise.ai: IBKR terminated connections on 31 Mar 2026 after the Kraken acquisition (secondary), and users report rephrasing friction. — [Wicko](https://wicko.ai/blog/capitalise-ai-alternatives/); [toolworthy](https://www.toolworthy.ai/blog/best-ai-trading-tools)
- Robinhood Agents: commentators flag the fine print that Robinhood doesn't supervise agents and users bear the risk. — [DEV Community](https://dev.to/neuportal/robinhood-is-handing-its-customers-an-ai-that-trades-for-them-read-the-fine-print-3km6)

### Inferences
- Automations that need no market view (grid for range-bound markets, DCA for accumulation) dominate. Automations that need a user-authored edge are niche. On CFDs, the equivalents are range or mean-reversion and scheduled or conditional entries with strict loss caps.
- The failure modes point to design requirements: a clear and reliable "stop everything" control, a visible worst case before start (Pionex max drawdown), and an explicit market-regime fit ("works when sideways").

### Gaps
- I found no abandonment or retention rates for any bot product, no MQL5 Market sales data, and no Binance or Bitget usage shares. Data on ESMA/EU-specific regulatory treatment of retail CFD automation was out of scope and not found.
