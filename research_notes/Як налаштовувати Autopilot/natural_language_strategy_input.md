# Natural-language and voice input for defining trading strategies and automations (for the broker "Autopilot")

Research date: 15 Dec 2026. Sources dated where relevant; items from before 2025 are marked [older]. Much product detail comes from vendor pages and press releases, so treat it as company claims unless noted.

## 1. Which trading products accept natural-language strategies, and with what UX patterns?

### Takeaway
By late 2026 natural-language strategy input is mainstream: Capitalise.ai (rules written in English, inside brokers), Composer (chat that produces an editable rule tree with a backtest), Robinhood Agents (plain-English "Loops" with spending limits and an optional confirm step), Bitget GetAgent (chat to strategy to order). The products that run automated strategies all compile the text into a structured, inspectable artifact (rules or a tree) with a backtest, and the user approves it before it goes live. None of them runs the free text itself.

### Cited Findings
- **Capitalise.ai** (no-code, inside brokers such as FOREX.com, Interactive Brokers, Pepperstone). Users write if-then rules in plain English, and the platform turns them into an automated bot. The vendor says it uses "AI, ML and NLP". Backtesting and simulation, including demo-account simulation in a live environment, plus "smart notifications". Backtests do not include commissions. TradingView alerts can trigger strategies. — [FOREX.com Capitalise.ai page](https://forex.com/en-us/trading-tools/capitalise-ai); [FOREX.com Capitalise.ai FAQs](https://forex.com/en/help-and-support/capitalise-ai); [Capitalise support: About](https://support.capitalise.ai/en/articles/2164262-about-capitalise-ai); Pepperstone partnership 2022 [older] — [AAP/Cision release](https://www.aap.com.au/aapreleases/cision20220921ae78694/)
- **Composer "Create with AI"** sits in the strategy ("symphony") editor. It uses the OpenAI GPT-4 API, "finetuned on trading use cases", and free use is capped at about 100 messages a day. — [Composer help: Create with AI](https://help.composer.trade/article/108-create-with-ai)
- **Composer "Trade with AI"** (launched Oct 2025). A chat box on the Discover page doubles as a search bar. Cards are grouped by experience level. There are three paths: browse top performers (the AI explains their logic), share preferences (the AI suggests matching symphonies), and build your own ("Answer a few questions", then the AI assembles a symphony from common community patterns). Every result "comes with clear logic, backtests, and risk stats", and "You review and confirm before anything trades". Automated trading follows only the rule-based logic the user approved, and generated symphonies can be edited in the visual editor. Usage is metered by a weekly token allowance. — [Composer help: What is Trade with AI?](https://help.composer.trade/article/254-what-is-trade-with-ai); [BusinessWire, 21 Oct 2025](https://www.businesswire.com/news/home/20251021050436/en/Composer-Supercharges-Investing-Platform-with-New-Trade-With-AI-Tool)
- Composer also offers an MCP server, so Claude and other models can generate backtests, tune strategies and execute trades through natural language. — [Product Hunt: Composer MCP server](https://www.producthunt.com/p/composer-2/composer-mcp-server)
- An independent test of Composer found that the same prompt (a strategy that protects you whichever way inflation goes) produced "slight variations" each time it was run, so the output is not deterministic. — [Every, "AI can construct a trading strategy now"](https://every.to/napkin-math/ai-can-construct-a-trading-strategy-now)
- **Robinhood Cortex** (launched Mar 2025, Gold tier at first) is a conversational copilot that also accepts natural-language commands for equity and crypto trades. More than 1M users had used it by 2026. — [Robinhood Cortex support](https://robinhood.com/us/en/support/articles/cortex/); [Yahoo Finance](https://finance.yahoo.com/markets/stocks/articles/robinhood-now-lets-ai-trade-001000698.html)
- **Robinhood Agentic Trading** (beta, 27 May 2026). An MCP tool lets users connect outside agents, which trade through a separate agentic trading account and can reach only the funds the user puts there. More than 150k customers opened such accounts. — [Axios, 27 May 2026](https://www.axios.com/2026/05/27/robinhood-ai-trading-credit-card); [Fortune, 29 Sep 2026](https://fortune.com/2026/09/29/robinhood-trading-agents-hood-openai-anthropic/)
- **Robinhood Agents** (rolled out to about 29M customers on 29 Sep 2026, at HOOD Summit). The user names the agent, picks a model (OpenAI GPT-6 Luna/Sol or Anthropic Opus 4.8) and gives plain-English instructions. These range from one-off orders ("buy $200 of Ford") to "Loops", which Robinhood says you can "set to check the market every morning and execute a trade when certain conditions are met". Guardrails: a dedicated account per agent, user-set limits on how much it can trade at once, and an optional confirmation step before each trade. Agents were reportedly transacting nearly 30M times a day. — [Fortune, 29 Sep 2026](https://fortune.com/2026/09/29/robinhood-trading-agents-hood-openai-anthropic/)
- **Bitget GetAgent** (open to all users Aug 2025). Chat-based token analysis, signals, "build investment strategies, and place trades", with Convert and OnChain trades inside the chat. A test command, "Place order for ZEC/USDT at 225$ for 25$", was executed. Bitget calls it a "Level 4 AI Agent", which is its own label. Personalised strategy generation and NL order placement were limited to VIP 1-3 users. — [CoinGecko](https://www.coingecko.com/learn/what-is-getagent-bitget); [BeInCrypto walkthrough](https://beincrypto.com/how-to-use-bitget-getagent/); [BeInCrypto review](https://beincrypto.com/learn/bitget-getagent-review); [The Block](https://www.theblock.co/post/361537/bitget-launches-ai-trading-assistant-to-simplify-crypto-strategies)
- **Webull** added voice-activated stock orders to its free AI tool (Oct 2025). — [Finance Magnates](https://www.financemagnates.com/forex/webull-voice-activated-stock-orders-come-to-free-ai-tool/)

### Inferences
- The products split into two archetypes:
  - **Compile-then-run.** Capitalise.ai and Composer turn the text into a deterministic rule set or tree that the user can inspect, backtest and edit. The LLM is used only at authoring time. Execution is rule-based, repeatable and auditable.
  - **Agent-at-runtime.** Robinhood Agents and Loops, and GetAgent, have an LLM that re-reads instructions and decides each time. This is more flexible but non-deterministic: Every's finding that the same prompt yields different strategies applies at every run, not just once.
  For an ESMA-regulated CFD broker, compile-then-run is far easier to defend (see section 5).
- Robinhood's controls (a separate sub-account, a per-trade limit, optional confirmation) are the clearest current model of guardrails kept outside the prompt.
- Composer's "Answer a few questions" path shows the leading product combining free text with a guided Q&A rather than relying on one open text box.

### Gaps
- Not researched in this pass: TradingView/LLM-generated Pine Script, Public Alpha, eToro AI, Kavout, Tickeron, Trade Ideas. No primary docs were fetched.
- Capitalise.ai's support page failed to load (TLS error). I could not confirm whether its editor uses autocomplete or a controlled vocabulary rather than open free text, or how it marks phrases it does not support. This is worth checking by hand, because a controlled-language editor is a key middle ground between free text and forms.
- No product published metrics on how often generated strategies are edited, rejected or misparsed.

## 2. How do products handle ambiguity ("buy when it's cheap")?

### Takeaway
Little is documented publicly. Composer uses guided questions in its build path. HCI research shows that clarifying questions and restating the interpretation back to the user help, and that users abandon NL tools after about two failed rephrasings. No trading product documents explicit refusal of vague terms. That is a gap the broker could fill with a "no vague terms without a number" rule.

### Cited Findings
- Composer's build path is question-led ("Answer a few questions"). The help page does not say whether free-form chats ask follow-up questions. — [Composer help: What is Trade with AI?](https://help.composer.trade/article/254-what-is-trade-with-ai)
- Liu, Sarkar et al., CHI 2023, "What It Wants Me To Say" (spreadsheet NL-to-code, n=24). There is a gap between NL intent and what the system can do. "Grounded abstraction matching" translates the generated code back into "a systematic and predictable naturalistic utterance". This improved users' understanding of the model's scope and taught them what language works. Participants reformulated their NL intent only about twice on average before giving up. [older, 2023] — [arXiv 2304.06597](https://arxiv.org/abs/2304.06597)
- Dango (2025) is a mixed-initiative data-wrangling system in which the LLM poses multiple-choice clarification questions to resolve ambiguous intent. — [arXiv 2503.03154](https://arxiv.org/pdf/2503.03154)
- A 2025 study of a coding assistant found that users rated the model's clarification questions better than a baseline. — [arXiv 2507.21285](https://arxiv.org/html/2507.21285v1)
- Zapier's Natural Language Actions reportedly let users lock specific parameters instead of letting the model guess them. This comes from a third-party summary. — [Sacra summary](https://sacra.com/chat/h/15e57e92-5403-4b61-9b3d-ce6b341e6565/)

### Inferences
- Recommended handling of vague terms ("cheap", "a lot", "when it drops"):
  1. Detect the term and map it to candidate measurable definitions, such as "RSI(14) below 30", "price X% below the 20-day average" or "price below level Y".
  2. Show them as tappable chips or a multiple-choice question in the Dango style, with a sensible default marked as an assumption.
  3. Never silently pick a threshold for anything that affects size, leverage, stop-loss or entry and exit.
- Use the grounded abstraction approach: always regenerate a canonical, predictable sentence from the compiled rule (for example "Buy 0.1 lot EURUSD when RSI(14) on H1 falls below 30; stop-loss 30 pips; max 1 open position"), so users learn the vocabulary the system understands.
- The "two reformulations then abandon" finding argues for structured fallbacks (chips or a form) after the first failed parse rather than more open-ended chat.

### Gaps
- No primary source found on how Capitalise.ai, Robinhood Agents or GetAgent respond to vague or unsupported phrasing (refuse, default or ask).
- No trading-specific HCI study on misinterpretation rates of NL strategies.

## 3. The "spec back" pattern: AI restates the plan in structured, editable form, and the user confirms

### Takeaway
Spec back is the dominant safe pattern in finance (Composer's logic, backtest and risk stats before confirmation; Robinhood's optional confirmation). Mainstream automation tools put approval gates at the point of action rather than a full editable pre-run plan. HCI evidence supports restating the interpretation in a canonical form.

### Cited Findings
- Composer: the generated symphony is shown with logic, backtests and risk stats. The user reviews and confirms before trading and can edit the tree in the visual editor. — [Composer help](https://help.composer.trade/article/254-what-is-trade-with-ai)
- Robinhood Agents: an optional final-approval step before each transaction, plus user-set trade limits. — [Fortune](https://fortune.com/2026/09/29/robinhood-trading-agents-hood-openai-anthropic/)
- Zapier: a "Require approval before running" toggle on each tool an AI step can use. The step pauses and sends a review link before acting. — [Zapier blog: safe, trustworthy AI agents](https://www.zapier.com/blog/safe-trustworthy-ai-agents)
- Zapier Agents (Dec 2025) can pause and request approval in Slack before sensitive tasks. A "Human in the Loop" step lets a reviewer approve or edit data before the workflow continues. — [Zapier Dec 2025 updates](https://zapier.com/blog/december-2025-product-updates/); [Zapier help: Human in the Loop](https://help.zapier.com/hc/en-us/articles/38733184458765/)
- Zapier has a framework article on how much an AI should decide without asking. — [Zapier blog](https://zapier.com/blog/how-much-should-ai-decide-without-asking/)
- Enterprise agent tooling (Cloudera Agent Studio) exposes "Reviewing an execution plan" before an agent runs. — [Cloudera docs](https://docs.cloudera.com/cloudera-maui-agent-studio/2.0/using-cas/topics/cas-reviewing-an-execution-plan.html)
- Grounded restatement improves user understanding (CHI 2023). — [arXiv 2304.06597](https://arxiv.org/abs/2304.06597)

### Inferences
- Proposed Autopilot flow: free text or voice, then the parsed **Strategy Card**. The card shows instrument, direction, entry trigger, size, stop-loss and take-profit, max open positions, max daily loss, schedule and expiry. Each field is editable through standard controls, and inferred values are flagged "assumed". Then a backtest or simulation, then explicit activation. After activation, an always-visible "pause or kill" control.
- The Strategy Card should be the record of the strategy: what gets stored, audited and executed is the card, not the prompt. Editing the card should update the canonical sentence, and editing the text should re-parse into the card, kept in two-way sync.
- The ESMA copy-trading analysis in section 5 means confirmation design is also a regulatory question, not just UX.

### Gaps
- I did not fetch primary docs for Apple Shortcuts, Make, Notion AI agents, or ChatGPT/Claude agent plan UIs. Their spec-back details are not cited here.
- I found no evidence that Zapier offers an editable step-by-step plan preview before an agent runs. The search turned up only approval gates.

## 4. Voice input in finance apps: adoption, trust, regulatory concerns

### Takeaway
Voice order entry shipped at major US brokers in 2025 (Webull, and Robinhood Cortex per press). There is almost no published adoption data. In the EU, voice instructions that lead to orders fall within MiFID II recording and record-keeping duties, and how an AI voice assistant fits is not addressed in ESMA Q&As found.

### Cited Findings
- Webull voice-activated stock orders (Oct 2025), mirroring voice features Robinhood announced in Sept 2025 for Cortex. — [Finance Magnates](https://www.financemagnates.com/forex/webull-voice-activated-stock-orders-come-to-free-ai-tool/)
- Devexperts' Devexa chatbot (for the DXtrade platform) added voice control via Google Assistant. — [Devexperts](https://devexperts.com/news/devexa-chatbot-advances-the-traders-experience-with-voice-assistance/)
- Trust commentary: in retail FX/CFD, a human voice has been central to building trust with clients who never meet the firm. AI voice agents help only if firms do not experiment with that trust. This is opinion. — [Finance Magnates](https://www.financemagnates.com/forex/you-know-where-gold-is-going-no-what-happens-when-a-brokers-ai-makes-the-call/)
- A vendor design pattern for voice trading: identity and consent via app login, OTP or voice biometrics, plus a separate policy and risk-control layer. This is a vendor source. — [Digiqt blog](https://digiqt.com/blog/voice-agents-in-stock-trading/)
- [older, 2020] Forrester: financial services firms were experimenting with voice but lagged other industries on customer adoption. — [Forrester](https://www.forrester.com/report/The+State+Of+Voice+Assistants+In+Financial+Services+2020/-/E-RES160439)
- MiFID II Art. 16(7) (ESMA Q&As): the recording duty covers conversations and electronic communications relating to client order services, even if no transaction is concluded. Orders given through other channels must be documented in a durable medium. Records must be available to clients on request. Retention is 5 years, extendable to 7 by the national regulator. — [ESMA Q&A](https://www.esma.europa.eu/publications-data/questions-answers/1779); [ESMA Q&A](https://www.esma.europa.eu/node/204132); [Hogan Lovells MiFID II recording note, 2016 [older]](https://www.hoganlovells.com/-/media/hogan-lovells/pdf/mifid/new_mifid_update_31_dec_2016/lwdlib015463830v1mifid_ii_telephone_and_email_recording_23_12_2016pdf.pdf)
- ESMA 2024 AI statement: firms must keep records of AI use, "including the decision-making processes, data sources used, algorithms implemented, and any modifications made over time". — [ESMA35-335435667-5924, paras 23-24](https://www.esma.europa.eu/sites/default/files/2024-05/ESMA35-335435667-5924__Public_Statement_on_AI_and_investment_services.pdf)

### Inferences
- For Autopilot, voice should be an input method for the same Strategy Card, never a direct path to execution. Spoken text should be transcribed and shown for confirmation before it is parsed (speech-to-text errors add to LLM errors, for example "fifteen" vs "fifty", "lot" vs "lots", currency-pair names).
- A conservative compliance position:
  - Retain the audio or transcript, the parsed card, the model or prompt version, and the user's confirmation, as durable records linked to the resulting orders, for 5 to 7 years.
  - Disclose clearly that the user is talking to an AI (ESMA para 9; AI Act Art. 50 transparency).
  - Treat voice biometrics as special-category data under GDPR if used.
  Compliance and legal should confirm this.
- Numbers, sizes and leverage-related values given by voice should require visual confirmation. Accessibility is a real benefit, but voice is a poor fit for precise numeric parameters.

### Gaps
- No adoption, usage-share or trust survey data found specifically for voice trading.
- No ESMA or NCA guidance found on whether an in-app AI voice assistant conversation is an "electronic communication" under Art. 16(7). This needs legal advice or a query to CySEC/FCA, depending on the broker entity.

## 5. EU regulatory constraints: MiFID II categories, ESMA 2024 AI statement, AI Act; does client-written strategy change the category?

### Takeaway
Yes, the design can change the regulatory category. ESMA's copy-trading briefing applies the 2012 "automatic execution of trading signals" Q&A. If orders are executed automatically without the client acting on each trade, the service is likely **portfolio management** (discretionary). If the client must act before each transaction, it is advice or RTO/execution, depending on whether there is a personal recommendation. Separately, the more the broker's AI shapes the strategy (suggesting rules, thresholds, instruments for this client), the closer it gets to a **personal recommendation** (advice, which needs suitability). The ESMA AI statement (30 May 2024) applies MiFID II obligations in full to AI. The AI Act does not list trading or investment AI as high-risk, but transparency duties apply.

### Cited Findings
- ESMA Supervisory Briefing on Copy Trading (ESMA35-42-1428, 30 Mar 2023) [older but current]:
  - The 2012 Q&A concluded that automatic execution of orders based on third-party trade signals "falls under the definition of portfolio management where the order execution is automatic and does not require any further action from the client". If client action is required, other services may apply (investment advice, RTO).
  - Para 27: portfolio management "is characterised by the discretionary nature of the mandate"; decisions are "implemented without any intervention by the client, other than the mandate".
  - Para 29: "when client action is required prior to each transaction, the activity... should not be qualified as portfolio management". It may then be investment advice (if there is a personal recommendation) or RTO or execution (if there is none).
  - Para 33: an approve, modify or cancel window that auto-executes when it lapses still counts as portfolio management. So does a service where trades run automatically even though clients can give specific instructions, for example on leverage limits, stop-losses or closing positions.
  - Supervisors' test questions: "Is there an agreed mandate... which gives the firm discretion?", "Who takes the investment decision?", and does the client confirm every transaction?
  - Assessment is case by case.
  — [ESMA35-42-1428](https://www.esma.europa.eu/sites/default/files/2023-03/ESMA35-42-1428_Supervisory_Briefing_on_Copy_Trading.pdf); [ESMA press release](https://www.esma.europa.eu/node/200553)
- ESMA updated its supervisory briefing on the definition of investment advice (ESMA35-43-3861, Jul 2023). It covers new business models and technology, and notes that copied traders may be giving advice depending on design. — [ESMA35-43-3861 (Consob copy)](https://www.consob.it/documents/1912911/2184410/ESMA35-43-3861.pdf/bd422225-87e0-718c-aebe-096d2ed9ddcc); [ESMA news](https://www.esma.europa.eu/press-news/esma-news/esma-updates-its-guidance-definition-advice-supervisory-briefing); [Freshfields](https://riskandcompliance.freshfields.com/post/102ik46/understanding-the-definition-of-investment-advice-under-mifid-esma-revises-13-y)
- ESMA Public Statement on AI in retail investment services (ESMA35-335435667-5924, 30 May 2024):
  - Best interest applies "irrespective of the tools" (para 7).
  - Be transparent about AI's role in investment decision-making (para 8), and disclose to clients when they are interacting with chatbots or other AI systems (para 9).
  - The management body is responsible for oversight (para 10).
  - Regular model testing and monitoring, proportionate to risk (paras 11, 13).
  - Ex-ante controls on the accuracy of information supplied to or by AI, and frequent ex-post controls on AI-delivered information (para 16).
  - Heightened diligence on suitability when AI is used for advice or portfolio management (paras 19-20), with a pointer to the robo-advice suitability guidelines ESMA35-43-3172.
  - Testing of algorithms for "accuracy, fairness, and reliability in various market scenarios" and "periodic stress tests" (para 21).
  - Records of AI decision-making, data, algorithms and modifications (paras 23-24).
  - Named risks: over-reliance by firms "and clients" (para 5a), black-box explainability that "may complicate the adjustment of underperforming investment or trading strategies" (5b), and hallucination (5d).
  - The statement also covers staff use of third-party AI such as ChatGPT (para 4).
  — [ESMA PDF](https://www.esma.europa.eu/sites/default/files/2024-05/ESMA35-335435667-5924__Public_Statement_on_AI_and_investment_services.pdf); [ESMA news](https://esma.europa.eu/press-news/esma-news/esma-provides-guidance-firms-using-artificial-intelligence-investment-services)
- EU AI Act: Annex III's finance-related high-risk uses are limited to creditworthiness and credit scoring, and to life and health insurance risk assessment and pricing. Trading or investment models are not listed. "Classification... outside the AI Act's high-risk category does not imply that the use case is lightly regulated", since MiFID II/MiFIR, MAR and DORA still apply. The Digital Omnibus postponed the core Annex III high-risk obligations to 2 Dec 2027. — [European Parliament resolution TA-10-2025-0286](https://www.europarl.europa.eu/doceo/document/TA-10-2025-0286_EN.pdf); [White & Case](https://www.whitecase.com/insight-our-thinking/artificial-intelligence-fintech-european-union)
- MiFID II covers AI whenever it mediates a regulated activity (order execution, portfolio management, advice). — [Springer, 2026](https://link.springer.com/10.1007/s12027-026-00871-1)
- The 2023 copy-trading guidance also applies, with adjustments, to crypto copy trading under MiCA (ESMA Q&A, Apr 2025). — summarised in [ESMA copy-trading search results; see ESMA node 200553](https://www.esma.europa.eu/node/200553)

### Inferences
- Mapping Autopilot designs to likely MiFID categories (the broker legal and compliance must confirm):
  - **A. The client writes the rules, the AI only translates. The card is exactly what the client said, with no AI-proposed thresholds or instruments. Execution is deterministic. The client confirms the strategy once and orders then fire automatically.** The ESMA tests turn on whether the firm "takes the investment decision" or has discretion. Arguably the client takes the decision here and the platform is a conditional-order or automation tool (like stop or OCO orders, but richer), so execution or RTO applies with the CFD appropriateness test. But para 33 shows ESMA looks at substance, and auto-execution without per-trade client action is a portfolio-management signal when the decision logic comes from the firm. Keeping the decision logic demonstrably the client's is therefore the crux.
  - **B. The AI suggests or fills in strategy elements tailored to the client** ("for you I'd use RSI 30 and 2% risk"). This risks being a personal recommendation, which is investment advice requiring suitability (ESMA35-43-3172 and paras 19-20 of the 2024 statement).
  - **C. An LLM agent decides at runtime** (Robinhood-Loop style "trade when conditions look good"). The firm's system is exercising discretion, which is portfolio management under the copy-trading logic: a portfolio-management licence, suitability, and probably infeasible for leveraged CFDs to retail.
  - **D. AI proposes each trade and the client confirms each one.** This is not portfolio management (para 29), but it may be advice if the proposals are personal recommendations.
- Design implications that support category A:
  - The parser must not invent decision parameters. Unresolved items are questions to the client, not AI defaults. If defaults exist, they should be generic, non-personalised and clearly the client's choice to accept. Compliance should review whether even defaults amount to a recommendation.
  - Keep the LLM out of the runtime loop. Execution runs a compiled, versioned rule set.
  - Store the client's own words, the compiled card, and the confirmation as evidence that the decision logic is the client's.
  - Robinhood's position that hosting agents "isn't financial advice", which it likens to asking the internet or a friend, is a US stance and should not be assumed to carry over to the EU. — [Fortune](https://fortune.com/2026/09/29/robinhood-trading-agents-hood-openai-anthropic/)
- From general knowledge of MiFID II and ESMA/national CFD product intervention measures (not re-fetched this session): CFDs are complex, so the execution-only exemption is unavailable and the appropriateness test applies. Retail leverage caps, margin close-out and negative-balance protection still bind any automation and should be enforced by the platform, not the prompt.

### Gaps
- No ESMA or NCA document found that addresses client-authored, AI-translated rule-based automations directly. The copy-trading and 2012 signals Q&A are the closest analogies. A formal legal opinion or a regulator query (CySEC for the EU broker) is recommended.
- I did not verify whether newer ESMA work in 2025-2026 (for example on AI agents or "finfluencers") updated the 2024 statement. A search did not surface any.
- I did not check the AI Act primary text (EUR-Lex). Art. 50 transparency timing and Omnibus changes should be checked against EUR-Lex.

## 6. Risks (misinterpretation, prompt injection, overconfidence, unsafe user rules) and mitigations

### Takeaway
The main risks are well evidenced: LLM outputs vary from run to run and hallucinate, users over-rely on AI, and agents with tools can be hijacked through injected context, where prompt-based defences fail. Mitigations that work sit outside the model: deterministic compiled rules, hard platform limits, sandboxed accounts or budgets, confirmation, simulation before live, and audit logs.

### Cited Findings
- ESMA warns that LLMs "hallucinate" (citing a 2023 study estimating about 19.5% hallucinated ChatGPT responses [older]), about over-reliance by firms and clients, and about opacity that complicates adjusting underperforming trading strategies. It expects stress tests and testing "in various market scenarios". — [ESMA 2024 statement paras 5, 21](https://www.esma.europa.eu/sites/default/files/2024-05/ESMA35-335435667-5924__Public_Statement_on_AI_and_investment_services.pdf)
- The same NL prompt produces different strategies on different runs (Composer test). — [Every](https://every.to/napkin-math/ai-can-construct-a-trading-strategy-now)
- Patlan, Sheng et al. (Princeton, 2025), "Real AI Agents with Fake Memories": ElizaOS crypto-trading agents are vulnerable to prompt injection that can trigger unauthorised transfers. "Memory injection" (poisoned stored context) is more effective than plain prompt injection and persists across sessions and platforms. Prompt-based defences are insufficient. The CrAIBench benchmark has 150+ tasks and 500+ attacks. — [arXiv 2503.16248](https://arxiv.org/abs/2503.16248); [Tom's Hardware](https://www.tomshardware.com/tech-industry/cryptocurrency/ai-agents-can-be-manipulated-into-giving-away-your-crypto-according-to-princeton-researchers)
- Robinhood's Cortex uses a faster model to screen inputs concurrently and another to screen outputs; screening that trips "cancels the stream". Both layers are model-based, and the post does not discuss trade-specific controls. — [Robinhood tech blog, Aug 2026](https://robinhood.com/us/en/careers/tech-blog/loop-stays-dumb-so-the-model-can-be-smart/)
- Robinhood Agents use a per-agent account, user-set trade-size limits and optional confirmation. Commentators flag unclear liability and herding risk if many agents move together. — [Fortune](https://fortune.com/2026/09/29/robinhood-trading-agents-hood-openai-anthropic/)
- Capitalise.ai's backtests do not include commissions, so a backtest can overstate results. — [FOREX.com FAQs](https://forex.com/en/help-and-support/capitalise-ai)
- Users abandon NL tools after about two failed rephrasings, which risks frustration or accepting a wrong interpretation. — [arXiv 2304.06597](https://arxiv.org/abs/2304.06597)

### Inferences
- A mitigation stack for Autopilot:
  1. **Compile, don't interpret at runtime.** The LLM produces a typed strategy schema. A deterministic engine executes it. Each version is stored with the model and prompt version.
  2. **Hard limits outside the prompt**, enforced server-side whatever the text says: max position size, max leverage within ESMA caps, mandatory stop-loss, max daily or total loss, max number of open trades, allowed instruments, trading hours or news blackout, strategy expiry. Consider a ring-fenced Autopilot sub-account or budget, as Robinhood does.
  3. **Schema validation and a "refuse or ask" list**: no stop-loss, martingale or "double after a loss", "all-in", unbounded averaging down, or references to data the platform cannot measure (for example "when Elon tweets"). These get an explanation and a safer alternative, not silent acceptance.
  4. **Spec back plus explicit activation**: the Strategy Card, the canonical sentence, assumed values highlighted, then the user activates.
  5. **Simulation before live**: a backtest including spreads, swaps and commission, and ideally a forced demo or paper period or a small-size first run. Show worst-case drawdown and a "what would have happened" view, not just returns, to counter overconfidence. Add plain risk warnings that past performance is not indicative.
  6. **Injection hygiene**: treat news, chat history and any external text as data. Never let retrieved content change a live strategy. Changing a live strategy needs a fresh user confirmation. Do not keep long-lived LLM memory that can alter execution.
  7. **Monitoring and kill switch**: notifications on each trigger, one-tap pause, and automatic pause on limit breach or on anomalies such as many triggers in a short time.
  8. **Audit log**: input text or audio, transcript, parsed card, edits, confirmation timestamps and resulting orders (supports ESMA paras 23-24 and Art. 16 records).
- On the designer's core question (free text vs structured), the evidence favours a hybrid:
  - Free text or voice as a fast way to draft, with suggested prompts or templates as starting points.
  - Always resolved into a structured, editable card with chips for ambiguous slots.
  - Structured fields as the source of truth.
  - Pure free text with an LLM at runtime is the riskiest option both for UX (misinterpretation, non-determinism) and for regulation (risk of becoming discretionary portfolio management or advice).

### Gaps
- No published incident data on retail users losing money through misparsed NL trading strategies.
- No empirical study found comparing free-text vs structured strategy builders for retail traders (error rates, comprehension, risk taken).
