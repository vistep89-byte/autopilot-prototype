# Setup depth for Autopilot: simple vs advanced, and gap analysis of the current setup

Scope: how much a client should configure when an AI trades CFDs for them in the broker's app; which segment needs what; patterns for layering depth; what the current prototype setup is missing. Written mid-December 2026.

Labels used throughout: **[fact]** = cited external source or read directly from project files; **[inference]** = my reasoning from the cited material; **[design judgement]** = a recommendation, not evidence.

**What the current setup asks (read from project files) [fact]:**
- `src/features/setup/SetupFlow.tsx`: 6 parts.
  1. Start: practice for 7 days or real money.
  2. Goal: 4 options. "Grow steadily" gives fewer, longer trades. "Catch short-term moves" gives more frequent trades. "Protect positions I hold" means hedging. "Keep what I have safe" is flagged as a poor fit.
  3. Markets: chips per asset class. A suggested trio of EURUSD, GBPUSD and USDJPY, plus a note on the leverage cap.
  4. Money: budget €500 to €5,000, risk per trade €5, €10 or €20, a floor 10, 20 or 30% below the budget, and a "lock in profits" toggle.
  5. Autonomy: Only suggests / Asks before each trade / Trades on its own. The last one is locked for 30 days.
  6. Check and start: name and look, explanation length, notifications and account type (Raw or Classic) sit in sheets here. Hold to start.
- `src/domain/mandate.ts`: the signed mandate has exactly these fields: goal, instruments, budget, riskPerTrade, floor, autonomy, mode, setAside, account. Nothing else.
- `docs/04-sources.md` fixes some rules as Autopilot's own behaviour that the client never sees in setup: a 2-pip max slippage, a spread filter, a news blackout from 30 minutes around major data, its own margin line at 150%, a 60-second expiry on requests and a 24-hour wait before riskier changes.
- `docs/02-concept.md` says explicitly under "Out of scope": "Strategy configuration (indicators, timeframes). Clients pick a goal and limits, not an algorithm."
- The brief only requires "budget, instruments, risk tolerance, maximum loss" (per `docs/04-sources.md`). **The current setup already covers all four.** So any gap is a persona and trust gap, not a gap against the brief.

---

## 1. Who is the broker's retail client, and which segments would use Autopilot?

### Takeaway
The broker is a high-volume, low-cost MT4/MT5 broker whose Raw account explicitly supports EAs and algorithmic trading. Its client base very likely includes many active and automated traders, alongside retail beginners who pass the appropriateness test. The broker publishes no split by experience, account size or EA use, so the segment mix is an inference to validate with the broker data. As of September 2026, MT5 itself ships AI agents with per-action approval controls, so Autopilot's audience is not people who lack automation.

### Cited Findings
- The broker reported $2.36 trillion of client volume in 2025, about $197 billion a month. That came from 123 million trades, about 500,000 client trades a day. Average monthly volume rose 40% and trade count 24%. — The broker EU news, "The broker wraps up a record-breaking 2025"; also Finance Magnates
- The same release reports activated clients up 27% and new registered accounts up 28% year on year, but gives **no total client count**. — The broker EU news
- The broker UK volume rose to $146 billion from $136 billion in 2025, while trading revenue fell 11%. The company attributed this to product mix and lower swap and mark-up income. — Finance Magnates
- The broker's FAQ says that "Classic and Raw accounts support Expert Advisors and algorithmic trading on MT4 and MT5". The broker also offers a VPS service, hosted by BeeksFX, for running EAs 24/7. — The broker VPS help; the broker VPS
- The Raw account costs $3 per lot per side plus a raw spread from 0.0 pips, and Classic is from 1.6 pips with no commission. — project file `docs/04-sources.md`, citing the broker accounts overview
- On retail outcomes, "74% of retail investor accounts lose money when trading CFDs with the EU broker Ltd." — The broker EU site footer
- The broker onboarding Appropriateness Test asks about goals (hedging, speculation or preserving capital), experience with leveraged products and CFD trading frequency over 12 months. — project file `docs/01-research.md` (observed in the broker's app sign-up flow)
- MT5 build 6060 (23 July 2026) added native MCP support. Build 6180 (September 2026) let the built-in assistant read Strategy Tester reports, launch optimisations and read logs. — [MetaQuotes news 2476](https://www.metatrader5.com/en/news/2476); [Finance Magnates](https://www.financemagnates.com/forex/metatrader-5-ai-assistant-becomes-a-qa-engineer-for-trading-bots/); [Babypips comparison, 22 Sep 2026](https://www.babypips.com/news/metatrader-ctrader-tradingview-ai-compared-2026-09-22)
- In MT5, users can prohibit AI-initiated trades, allow them, or require manual approval for each. — [Finance Magnates, 21 Sep 2026](https://www.financemagnates.com/forex/brokers-add-ai-execution-tools-but-only-29-of-cmc-markets-clients-trust-its-insights/)
- **Conflict:** Babypips' table says the published MT5 MCP toolset does not include order execution, while Finance Magnates describes allow, block and approve controls for AI-initiated trades. — [Babypips](https://www.babypips.com/news/metatrader-ctrader-tradingview-ai-compared-2026-09-22) vs [Finance Magnates](https://www.financemagnates.com/forex/brokers-add-ai-execution-tools-but-only-29-of-cmc-markets-clients-trust-its-insights/)
- Finance Magnates reports that cTrader and eToro already let agents execute trades within set limits, while MetaQuotes is more conservative. — [Finance Magnates](https://www.financemagnates.com/forex/metatrader-5-ai-assistant-becomes-a-qa-engineer-for-trading-bots/)
- Other brokers' AI controls, per the same article:
  - Interactive Brokers lets AI prepare instructions, but clients must review and submit every order.
  - Binance Agent OS lets an agent trade inside a dedicated sub-account. Users set its capital and permissions, and external withdrawals are unavailable. — [Finance Magnates, 21 Sep 2026](https://www.financemagnates.com/forex/brokers-add-ai-execution-tools-but-only-29-of-cmc-markets-clients-trust-its-insights/)

### Inferences
- $2.36T ÷ 123M trades ≈ $19k notional per trade, roughly 0.17–0.2 standard lots of EURUSD. This is my arithmetic. It is not a retail figure, because it mixes retail, professional and institutional flow. It suggests that the *typical* the broker trade is not a €1,000-budget beginner's 0.01–0.05 lot. Rising volume alongside falling UK revenue per volume also fits a client base of frequent, cost-sensitive traders, though the release does not say so.
- Likely Autopilot segments [inference, validate with the broker CRM data]:
  1. **Beginner / "do it for me"** (the Warsaw persona). Newly verified, low CFD frequency on the Appropriateness Test, small budget. They need the current short flow and benefit from defaults, practice mode and money-first limits. Most at risk of choice overload and of misunderstanding leverage.
  2. **Active discretionary trader** (Raw account, trades manually in MT5). They have a playbook in their head: setups, sessions, exits. They want Autopilot to *watch and execute their playbook* while they are away, or to second-guess them. **The current setup underserves this group most.** Its only lever on *how* it trades is a 4-option goal.
  3. **Algo / EA trader** (already runs EAs on MT4/MT5 on a VPS). They have execution automation already, and since 2026 an MT5-native AI assistant with approval gates. For them Autopilot's value is not "automation". It is the ring-fenced account, money-denominated limits, plain-language reasoning and mobile supervision. They are the least likely to adopt Autopilot as their strategy engine, and the most likely to judge it on transparency (backtests, logs, rules).
- Binance's agent sub-account and MT5's allow / block / approve gates show the market converging on the same two ideas as the concept: a ring-fenced account and graduated approval. That supports the concept's architecture. It also means "AI that trades within limits" is no longer novel for segment 3.

### Gaps
- No public data on the broker's retail split by experience, account size, Raw vs Classic share, EA/VPS usage, or mobile vs desktop trading. The broker's internal analytics is the only source.
- I did not verify whether the broker's app gained in-app trading during 2026. The project's research (`01-research.md`) says it does not trade.
- I did not find the exact share of MT5 retail volume generated by EAs, industry-wide or at the broker.

---

## 2. Patterns for layering depth (progressive disclosure, presets, edit-after-create, expert mode)

### Takeaway
Across trading-automation products the dominant pattern is "start from a generated or preset configuration, see its evidence, then edit it". Examples are Pionex AI parameters, the 3Commas Strategy Gallery and Composer's AI-built symphonies. Free-text strategy entry is established at CFD brokers through Capitalise.ai (FOREX.com EU/UK since May 2025, Pepperstone, FXCM, Interactive Brokers). In every case the text becomes a visible, editable, testable rule set, never an opaque instruction. NN/g advises at most two disclosure levels.

### Cited Findings
**Usability guidance**
- NN/g's definition: progressive disclosure "defers advanced or rarely used features to a secondary screen". It addresses the conflict between users wanting power and wanting simplicity. — [NN/g, Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/)
- NN/g on the split:
  - Decide what goes up front from task analysis and frequency-of-use data.
  - Keep the primary set short.
  - Make the trigger to secondary features visible, and label it so it "sets clear expectations". — [NN/g](https://www.nngroup.com/articles/progressive-disclosure/)
- NN/g says designs with more than two disclosure levels "typically have low usability". — [NN/g](https://www.nngroup.com/articles/progressive-disclosure/)
- NN/g on staged disclosure (wizards): it works when a task divides into "distinct steps that have little interaction", and is "problematic when the steps are interdependent". — [NN/g](https://www.nngroup.com/articles/progressive-disclosure/)

**Trading-automation products**
- **Pionex, AI vs manual parameters:**
  - AI 2.0 derives grid parameters from 7, 30 or 180 days of market data, and Pionex recommends the AI strategy for newcomers. — [Pionex help, Grid Trading Bot](https://intercom.help/pionex/en/articles/14616349-grid-trading-bot)
  - Manual mode exposes the price range, grid count, amount per grid and stop-loss, plus an "Advanced" section. — [Pionex US help](https://pionexus.zendesk.com/hc/en-us/articles/19256884832793-Pionex-Grid-Trading-Bot); [Coinmonks](https://medium.com/coinmonks/grid-trading-cf4bba9b3fe5)
  - Users can copy AI or community parameters and then modify them. — [Coin Bureau](https://coinbureau.com/guides/how-to-copy-grid-bots-on-pionex)
  - Experienced users complain that AI ranges are too narrow or conservative and enter their own. — [SingaporeHODL, Medium](https://medium.com/@SingaporeHODL/the-complete-guide-to-pionex-grid-bot-f89b09eddefd); [Automated Income Lifestyle](https://automatedincomelifestyle.substack.com/p/beginners-guide-to-crypto-trading-bots-part-13-bot-configuration-basics-bd48681dbbdb). These are single-author opinions.
- **3Commas:**
  - A "Strategy Gallery" of backtested bot presets shows ROI and max drawdown, and replaced the older Public Presets. — [3Commas Telegram channel](https://t.me/s/commas/2765). Promotional source.
  - The DCA bot exposes deal-start conditions (e.g. RSI(14) on 1h < 30), take profit, up to 4 TP targets, trailing TP and trailing stop. — [3Commas Telegram](https://t.me/s/commas/2828); [algorithmic trading guide](https://trading-guide-1.gitbook.io/algorithmic-trading-guide-pro/3commas-guide); [MoneyWise review](https://moneywise.com/investing/cryptocurrency/3commas-review)
  - Fine-tuning dials sit under "Advanced settings". — [algorithmic trading guide](https://trading-guide-1.gitbook.io/algorithmic-trading-guide-pro/3commas-guide)
- **Composer:**
  - Users type free text in plain English, or use one-click selections, in a chat box with three paths: browse top performers, share preferences, or build your own.
  - Every symphony the AI surfaces or creates comes with its logic, a backtest and risk stats, and can be edited in the editor.
  - "Nothing trades without your approval." — [Composer help, What is Trade with AI?](https://help.composer.trade/article/254-what-is-trade-with-ai)
  - The AI editor parses natural-language goals, strategy and risk concerns into a strategy. — [Composer help, Create with AI](https://help.composer.trade/article/108-create-with-ai); [Business Wire, 21 Oct 2025](https://www.businesswire.com/news/home/20251021050436/en/Composer-Supercharges-Investing-Platform-with-New-Trade-With-AI-Tool)
- **Capitalise.ai:**
  - "Text-based trading automation and analytics": strategies in natural language, with backtesting and real-time execution, extended to FOREX.com clients in the EU and UK on 28 May 2025. — [Finance Magnates](https://www.financemagnates.com/thought-leadership/capitaliseai-and-forexcom-expand-partnership-into-eu-and-uk-markets)
  - Earlier broker integrations: Pepperstone (free-text strategies plus backtesting, free) — [FinanceFeeds](https://financefeeds.com/pepperstone-adds-capitalise-ai-analytics-and-automated-trading-tools-free-of-charge/). FXCM (2020) — [Mondo Visione](https://m.mondovisione.com/news/fxcm-and-capitaliseai-partner-to-offer-advanced-trading-automation-tools-20201130). Interactive Brokers — [FinTech Futures](https://www.fintechfutures.com/baas/capitalise-goes-live-with-interactive-brokers). Eightcap — [Finance Magnates](https://financemagnates.com/thought-leadership/capitalise-ai-and-eightcap-announce-strategic-partnership/amp).
  - Kraken acquired Capitalise.ai's technology. — [Kraken blog](https://blog.kraken.com/news/capitalise-ai)
- **eToro CopyTrader**, the minimal end of the spectrum: the client enters an amount and an optional Copy Stop Loss, in dollars or as a percentage (5–95%). It closes the whole copy when its value falls to the threshold and stays proportional when funds are added. — [eToro help, What is Copy Stop Loss](https://www.etoro.com/help/copy-trading-and-smart-portfolios/what-is-copy-stop-loss/); [eToro CopyTrader how it works](https://www.etoro.com/copytrader/how-it-works/)

### Inferences
- The products split along one axis. **Who authors the strategy logic?**
  - eToro: another human.
  - Pionex AI and Composer "browse": the platform or AI.
  - Pionex manual, 3Commas and Capitalise: the user.

  **Who sets the limits** (amount, stop, max drawdown) is always the user, and always up front. Autopilot already follows this: limits are user-set, logic is AI-authored. The open question is whether segment 2 can *contribute* logic.
- Free-text works in Composer and Capitalise because the text is **compiled into a visible structure** (symphony tree, rule list) that is editable, backtested and approved before it runs. A free-text box whose content the AI "takes into account" invisibly would break the concept's principles 5 and 7: every action carries its reasoning, and the mandate is versioned.
- Autopilot's 6-part setup is a staged-disclosure wizard. Steps 3–4 are interdependent: markets × risk per trade decide whether gold is even tradable, as `04-sources.md` shows with gold at 0.01 lot and a $25 stop ≈ €21. Adding strategy conditions to the wizard would add more interdependence, which NN/g flags as where wizards fail. That argues for putting advanced rules in **edit-after-create** surfaces with live validation, not in extra wizard steps.
- The two-level limit from NN/g suggests: Level 1 = the current flow. Level 2 = one clearly labelled "Your own rules" / "Playbook" area, reachable both from Check-and-start and from the Autopilot's Rules screen. No third level.

### Gaps
- I did not fetch primary sources for robo-advisors (Betterment, Scalable Capital, Trade Republic savings plans) or for IFTTT / Apple Shortcuts. No sourced claims about their setup depth or question counts are included. If they're needed, they must be researched separately.
- No published completion or retention data from Pionex, 3Commas, Composer or Capitalise comparing preset/AI users with manual users.
- I could not retrieve Capitalise.ai's own strategy-text examples: the FOREX.com page returned 403.

---

## 3. Evidence on choice overload and form length, and on what makes experienced traders trust automation

### Takeaway
The evidence does not support "fewer options always wins". Choice overload is real but conditional, and it is weakest for people with expertise and prior preferences. That argues for *segment-dependent* depth rather than one simple flow. Form-length evidence (Baymard) and financial-onboarding abandonment (Signicat) say that every field the client must *consider* costs completion. On trust, the strongest finding (Dietvorst et al.) is that people adopt an imperfect algorithm far more readily if they can modify it, even slightly. Surveys show that verifiability and transparency, not personalisation, are what retail investors say would raise trust.

### Cited Findings
**Choice overload and form length**
- Scheibehenne et al. (2010) meta-analysis: 63 conditions from 50 experiments, N = 5,036. The mean choice-overload effect was "virtually zero", with high variance between studies. Lack of familiarity and of prior preferences is a discussed precondition. — [Scheibehenne, Greifeneder & Todd 2010 (PDF)](https://abcwest.cogs.indiana.edu/pmwiki/pdf/scheibehenne.options.2010.pdf)
- In Scheibehenne's 2011 reply, subsets where people had prior preferences or expertise and no time pressure gave d ≈ 0.04. — [Scheibehenne reply 2011 (PDF)](https://abcwest.cogs.indiana.edu/pmwiki/pdf/scheibehenne.reply.2011.pdf)
- **Contrasting evidence:** Chernev et al. (2015) and McShane & Böckenholt (2018) found the effect exists under identifiable moderators, such as choice-set complexity, decision difficulty and preference uncertainty. — cited in [NSF PAR paper](https://par.nsf.gov/servlets/purl/10481276)
- Baymard: the average checkout has 11.3 form fields (2024), down from 11.8 (2021) and 12.7 (2019). Sites can achieve 6–8. "The number of form fields users must consider" matters more than the number of steps. — [Baymard, checkout flow average form fields](https://baymard.com/blog/checkout-flow-average-form-fields)
- Baymard: 17–26% of users, depending on the year's study, have abandoned a checkout because it was "too long / too complicated". Baymard recommends hiding unneeded fields and pre-filling known data. — [Baymard](https://baymard.com/blog/checkout-flow-average-form-fields); [Baymard checkout UX guide](https://baymard.com/learn/checkout-flow-ux-optimization)
- Signicat "Battle to Onboard" 2022: 68% of European consumers abandoned a financial-services application, the highest since the study began in 2016. Average time before abandoning: 18 min 53 s. Figures vary by edition, with earlier editions reporting 38–63%. — [Signicat 2022](https://www.signicat.com/the-battle-to-onboard-2022/abandonment-to-financial-service-onboarding-over-the-years); [The Fintech Times](https://thefintechtimes.com/68-of-european-consumers-abandon-financial-applications-during-onboarding-finds-signicat/)

**Trust in automation**
- Dietvorst, Simmons & Massey (Management Science 2018): people were "considerably more likely" to choose an imperfect algorithm when they could modify its forecasts. The preference held when modifications were severely restricted and was "relatively insensitive" to how large the allowed change was. Being able to modify raised satisfaction and later use. — [Dietvorst et al. (PDF)](https://marketing.wharton.upenn.edu/wp-content/uploads/2020/07/Dietvorst-Overcoming-Algorithm-Aversion.pdf); [INFORMS](https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.2016.2643)
- CMC Markets survey (8,506 Australian clients, reported 21 Sep 2026): 48.6% use AI to support investment decisions, but only 29.4% trust AI-generated market insights. The survey did not ask about letting AI place trades. — [Finance Magnates](https://www.financemagnates.com/forex/brokers-add-ai-execution-tools-but-only-29-of-cmc-markets-clients-trust-its-insights/)
- Opinium (UK investors): 45% trust AI chatbots for investment guidance and 49% don't. What would raise trust: ability to verify information independently (25%) and transparency about data sources (23%). Personalisation ranked lowest. — [Opinium](https://www.opinium.com/ai-and-investing-trust-usage-and-emerging-behaviours/)
- A 2026 review of robo-advice transparency: features that preserve user choice, such as override and escalation, can increase acceptance, while excessive automation can provoke reactance. — [Jonaityte, Transparency in Robo-Advice (SSRN 6272799, PDF)](https://iris.unive.it/retrieve/054a6a41-d8c6-48ad-b14b-47d2180fc6a8/20260310_Jonaityte_TransparencyRoboAdvice_SSRN6272799.pdf). Secondary summary via search; I did not read the full text.
- Transparency mechanisms that trading-automation products themselves ship:
  - Backtests with logic and risk stats (Composer, Capitalise).
  - Backtested presets showing ROI and max drawdown (3Commas).
  - Strategy Tester reports and logs readable by the AI (MT5). — sources in section 2 and [MetaQuotes](https://www.metatrader5.com/en/news/2476)

### Inferences
- The two bodies of evidence reconcile. Beginners (low familiarity, no prior preferences) are exactly where choice overload and form abandonment bite, so the default flow must stay short. Experienced traders *have* prior preferences, so extra options cost them little. Denying them any lever triggers algorithm aversion: they will not hand money to a black box they cannot adjust. **One flow length cannot serve both. Depth must be opt-in.**
- Dietvorst is the strongest argument for giving segment 2 *something* to adjust. It also says the adjustment can be **small and bounded** and still work. That favours constrained levers (exit style, holding period, sessions, a playbook that narrows the AI's options) over a full strategy builder.
- Baymard's "fields users must consider" maps directly onto setup design. An optional, collapsed "Your own rules" entry costs beginners about one line of attention. Six always-visible advanced fields cost all of them.
- Signicat's long average time-to-abandon (~19 min) suggests that clients tolerate long financial flows when each step is understood to be necessary. Optional strategy fields are *not* necessary, so they should never block "Hold to start".
- Trust for experienced traders rests on **verifiability** (Opinium) more than on configuration. Showing a practice result or a backtest of the client's playbook, and a rule-by-rule read-back, may do more for segment 2 than more inputs.

### Gaps
- No study found specifically on setup length versus completion for trading bots or robo-advisors.
- No direct evidence found on whether experienced CFD traders prefer specifying entry logic versus only constraints. This needs interviews with the broker Raw clients.

---

## 4. Gap analysis: current Autopilot setup vs what a real trader would specify

### Takeaway
The current setup fully covers the brief's four inputs and handles risk sizing well: money-first risk per trade and a floor. It gives an active trader almost no say over *exposure shape* (how many trades, when, how long held, which direction) or *exits*, and no way to express a playbook. Most missing parameters should be **optional hard constraints** in a second layer. Entry and exit *logic* should stay with the AI by default and be explained in the Why card. A free-text or voice "playbook" is supported by market precedent, but only if it is compiled into visible rules, read back, versioned, and practised before it runs.

### Cited Findings
- The mandate fields are exactly: goal, instruments, budget, riskPerTrade, floor, autonomy, mode, setAside, account. — project file `src/domain/mandate.ts`
- System rules not exposed to the client: 2-pip max slippage, spread filter, news blackout 30 minutes around major data, 150% own margin line, 60-second expiry, 24-hour cooling-off. — project file `docs/04-sources.md`
- Strategy configuration (indicators, timeframes) is declared out of scope. — project file `docs/02-concept.md`
- The broker trading conditions relevant to missing parameters:
  - The crypto overnight cost is about 10% a year on long positions.
  - US stocks trade 14:35–20:55 CET.
  - FX trades 24h Mon–Fri.
  - Margin call is at 100% and stop-out at 50%.
  - Leverage caps run from 1:30 on FX majors down to 1:2 on crypto. — project file `docs/04-sources.md`, citing the broker EU instruments and the broker product intervention FAQ
- Competing automation tools expose entry conditions (e.g. RSI(14) on 1h < 30), take profit, multiple TP targets, trailing TP and trailing stop. — [3Commas guide](https://trading-guide-1.gitbook.io/algorithmic-trading-guide-pro/3commas-guide); [3Commas Telegram](https://t.me/s/commas/2828)
- Grid bots expose the price range, grid count and stop-loss, with an "Advanced" section. — [Pionex US help](https://pionexus.zendesk.com/hc/en-us/articles/19256884832793-Pionex-Grid-Trading-Bot)
- Plain-English strategy automation with backtesting is already offered to EU/UK CFD clients by a direct competitor (FOREX.com, since May 2025). — [Finance Magnates](https://www.financemagnates.com/thought-leadership/capitaliseai-and-forexcom-expand-partnership-into-eu-and-uk-markets)
- ESMA (30 May 2024): firms using AI for retail investment services must act in the client's best interest, be transparent about how AI is used, apply extra diligence for advice and portfolio management (suitability), and keep records of AI decision-making, data sources and algorithm changes. — [ESMA public statement on AI and investment services (PDF)](https://www.esma.europa.eu/sites/default/files/2024-05/ESMA35-335435667-5924__Public_Statement_on_AI_and_investment_services.pdf); [ESMA press release](https://esma.europa.eu/press-news/esma-news/esma-provides-guidance-firms-using-artificial-intelligence-investment-services)

### Inferences (gap table) [design judgement]

Layer key: **Core** = in the 6-part flow, shown to everyone. **Advanced** = optional "Your own rules" area, collapsed by default, also editable after start, and subject to the 24h rule when it loosens risk. **AI** = the AI decides by default and explains it in the Why card ("Exit plan", "What would prove me wrong"). Advanced may *narrow* an AI decision but never widen the mandate.

| Parameter a trader would specify | Current state | Recommended layer | Why |
|---|---|---|---|
| Budget, instruments, risk per trade, max loss (floor) | Present | Core (keep) | Brief requirement; already money-first |
| **Daily (and/or weekly) loss limit** | Missing; only a lifetime floor | **Core default, editable in Advanced** (e.g. "Pause for the day after −€30") | The cheapest strong guard against a losing streak. It matches the concept's anti-revenge-trading stance (principle 4) and the brief's "maximum loss". A sensible default costs beginners no decision. |
| **Max open trades / total risk at once** | Missing. With €10 per trade, 5 simultaneous trades = €50 exposed | **Core default shown as a fact** ("at most 3 trades at once, €30 at risk") + Advanced edit | Risk per trade means little without a cap on concurrency. Correlated FX pairs (EURUSD and GBPUSD both short USD) multiply it. This is a hard limit, so it belongs in the mandate, not the AI's discretion. |
| Correlation / same-currency exposure | Missing | AI (explained) + Advanced toggle "No two trades on the same currency" | Hard for beginners to reason about. Segment 2 cares. |
| **Strategy style / entry logic** (trend, breakout, mean-reversion; indicators) | Implicit in Goal (steady vs short-term) | **AI by default**; Advanced: pick a style template; Playbook: free text compiled to rules | Templates are the 3Commas and Pionex pattern. Free text is the Capitalise and Composer pattern. Beginners should not pick indicators. |
| **Time frame / holding period** | Implicit in Goal ("fewer, longer trades") | Advanced: "Close trades by end of day" / "Can hold for days" | Directly affects swap cost (crypto ~10% a year on longs) and gap risk. Easy to understand. |
| **Overnight / weekend holding** | Missing | Advanced, with a **safe default for beginners: no weekend holds** | Weekend gaps are the concept's own "gap through the floor" scenario. A default prevents it. |
| **Trading hours / sessions** | Missing | Advanced ("Only trade 08:00–17:00 CET" / "only London + NY") | Segment 2 plays specific sessions. Liquidity and spread depend on session. Simple to express. |
| **News avoidance** | Exists as a hidden system rule (30-minute blackout) | **Show it in Core review** as a fact; Advanced: widen it or add events | It already exists. Making it visible is a free trust win: it's a rule experienced traders look for. |
| **Take profit / risk-reward** | Missing; AI exit plan only | AI by default (Why card shows target); Advanced: "Aim for at least 1.5× what I risk" | Segment 2 thinks in R-multiples. A minimum-R constraint narrows the AI without dictating levels. |
| **Trailing stop / breakeven move** | Missing | Advanced toggle ("Move stop to breakeven once in profit by 1×risk"; "Trail the stop") | A common trader preference, binary and easy to explain. Never in the beginner core. |
| **Position size method** | Fixed money risk per trade (implicit) | Keep in Core; show resulting lot and effective leverage in each Why card | Fixed-risk sizing is best practice. Traders who think "buy €A with leverage L" should *see* the lots and leverage, not set them. |
| **Leverage** | ESMA cap enforced; client cannot lower it | Advanced: "Never use more than 1:10" (a cap below the ESMA cap) | The designer's example trader names leverage. A *ceiling* is a safe lever. Setting exact leverage per trade conflicts with risk-based sizing. |
| **Direction** (long only / long and short) | Missing | Advanced; beginner default could be "both" with an explanation, or long-only on crypto because of the swap | Some clients don't understand shorting, and long crypto carries a 10% swap. Validate with the broker. |
| Max trades per day / frequency | Implicit in Goal | Advanced | Controls cost on Raw commission and overtrading. |
| Max spread / slippage | Hidden system rule (2 pips) | Show in review; Advanced for segment 3 | Algo traders check execution quality first. |
| Instrument-specific risk (e.g. half risk on gold) | Missing | Advanced, later | Second-order. |
| **Free-text / voice playbook** | Missing; chat is declared out of scope | **Advanced, after the core flow**: "Describe how you trade" → AI returns a structured rule list + what it could *not* map + clarifying questions → client confirms → becomes mandate v(n+1) → must run in practice first | See below |

**How a free-text playbook should behave [design judgement]:**
1. **Restrictions vs instructions.** Text that *narrows* the AI ("never trade before London open", "no gold on Fridays") can be compiled into hard constraints and applied straight away. Text that *instructs* ("if EURUSD drops below 1.16 and ATR > X, buy €A at 1:20, exit at 1.175") turns Autopilot into a rule executor, essentially an EA. Treat it as a **signal the AI may only act on within the mandate**: it still respects risk per trade, daily limit and floor. When the instruction conflicts with a limit, surface it as a designed "can't act within limits" state ("Your rule says €200 at 1:20; your cap is €10 per trade → I'd size it at 0.02 lot").
2. **Read-back.** The concept already has the Autopilot repeat the rules in quotes on Check-and-start (`copy.ts`: "repeats your rules"). Extend that to the playbook. It shows each parsed rule as a row with a toggle, lists the words it ignored or couldn't map, and asks at most 1–3 clarifying questions. This mirrors Composer's "logic + backtest + approve" and keeps principle 5 (reasoning) and principle 7 (versioned mandate).
3. **Evidence before money.** A playbook edit → practice run (or a quick replay or backtest on recent prices, if feasible) before it trades live. Loosening changes respect the 24h rule.
4. **Voice** is just an input method for the same compiled result. It doesn't change the model and is useful on mobile.
5. **Every Why card cites the playbook rule it used** ("Rule 2 · London session only"). That is how the free text earns trust over time.

### Gaps
- No evidence on how accurately LLMs compile trader free text into correct rules, or on error rates for misparsed trading instructions. The design must assume misparses happen, which is why read-back and confirmation are needed.
- Unknown regulatory treatment: an AI executing a *client-authored* rule set may sit closer to "client-directed execution" than to discretionary management, which could lower the bar for level 3. It could equally be treated as a hybrid. This must be validated with the broker Compliance. ESMA's 2024 statement doesn't address it specifically.
- Whether the broker's Autopilot back end could backtest within the mobile flow is an engineering question, not researched.

---

## 5. How the brief's five areas constrain the answer

### Takeaway
All five areas push toward the same shape. Keep the setup short and limits-first. Put strategy depth in an optional, editable, versioned layer that the AI must read back and explain. Depth that cannot be explained, controlled or tested later should not be added at setup.

### Cited Findings
- The five areas are setup; communicating reasoning before and after acting; staying in control (pausing, overriding, revoking, adjusting limits); trust over time; and failure (can't act within limits, a trade fails, a margin call). — project files `docs/04-sources.md` and `docs/02-concept.md`
- ESMA expects firms using AI with retail clients to be transparent about AI use and to keep records of decision-making and algorithm changes. — [ESMA public statement, 30 May 2024 (PDF)](https://www.esma.europa.eu/sites/default/files/2024-05/ESMA35-335435667-5924__Public_Statement_on_AI_and_investment_services.pdf)
- People keep using imperfect algorithms when they can adjust them, even slightly. — [Dietvorst et al. 2018](https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.2016.2643)
- Interdependent steps make wizards fail; keep to two disclosure levels or fewer. — [NN/g](https://www.nngroup.com/articles/progressive-disclosure/)

### Inferences [design judgement]
- **Setup.** The brief asks for "goals, risk tolerance, hard limits", not strategy, so the core flow is right-sized for the brief and for segment 1. Add two *defaults shown as facts* to Check-and-start: a daily loss pause and max open trades / total risk at once. Also show the existing news blackout and slippage rules. Then add one labelled entry: "Add your own rules (optional)". That keeps NN/g's two levels and Baymard's "fields to consider" low.
- **Communicating reasoning.** This is where depth for segment 2 pays off most cheaply. Instead of asking for TP and trailing logic up front, show them in every Why card ("Exit plan", lot size, effective leverage, which rule applied). Traders who see the AI's exits can then *constrain* them ("I want at least 1.5R"). Reasoning before configuration.
- **Staying in control.** The Dietvorst evidence says control means *being able to adjust*, not *having configured everything*. So advanced rules belong primarily on the Autopilot's Rules screen, after start. That is edit-after-create, with the existing tighten-now / loosen-in-24h asymmetry applied to each new rule. Most advanced rules are restrictions, so adding them is "safer" and applies at once.
- **Trust over time.** Versioned mandates (principle 7) make a playbook auditable: "this trade ran under v3, rule 2". Practice before live, and a weekly "your rules vs what happened" summary, give segment 2 the verifiability Opinium respondents asked for. A setup-time strategy builder without this history would *lose* trust when its first trade looks wrong.
- **When things go wrong.** Every added parameter creates new "can't act within limits" cases (a session closed, max trades reached, a playbook rule conflicting with the cap). The concept already designs this state well. Extra depth multiplies its frequency, which is a reason to keep advanced rules few and well explained. Margin-call prevention is strengthened by max-open-trades and daily-loss limits, so those two belong in the core defaults.
- **Overall verdict [design judgement].** Don't make the setup "advanced", and don't keep it as is. The balance:
  - **(a)** The current core flow, plus two new limit defaults and visible system rules.
  - **(b)** One optional "Your own rules" layer: structured toggles for sessions, holding and weekends, minimum R, trailing/breakeven, leverage ceiling, direction and max trades, plus a free-text/voice playbook compiled into those same rows.
  - **(c)** The AI keeps entries and exits by default and explains them after the fact.

  Offer (b) in setup only when the client's appropriateness profile shows experience. Otherwise leave it discoverable on the Rules screen later.
- The concept's "out of scope: strategy configuration" is defensible for the brief. For an interview, it is worth showing the *door* to layer (b), at minimum the read-back of one playbook sentence, because it answers the designer's "real trader" concern without hurting beginners.

### Gaps
- No user research with the broker clients to confirm which advanced levers segment 2 actually wants. The table above is a hypothesis list to test, e.g. with a card sort or by sharing the list with 5–8 Raw-account clients.
- The regulatory effect of client-authored rules on the autonomy levels is unvalidated (see section 4).
