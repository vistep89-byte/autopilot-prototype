# 13 · Brief check: on the brief, beyond it, and an AI rather than a script

> Written 15 Dec 2026, the night before the presentation. Three questions a reviewer will ask, answered before they ask.
> Brief: *design brief* (the broker, v3).

## 1 · Are we still doing what they asked?

The brief describes an AI that *"monitors the markets, analyses opportunities and can execute trades for a client, within limits the client explicitly defines"*, and that *"must always be able to explain and be overridden"*. Every item it lists is covered ([05](05-definition-of-done.md#1--the-brief-line-by-line)). What we added sits in three groups.

| | What | Verdict |
|---|---|---|
| **Core: the brief** | Setup with limits · "I'm planning to…" and "I bought because…" · pause, override, revoke, change limits · trust after a loss · can't act, order rejected, margin call · control center · pain points · trust and control approach | Lead with these. They are what gets scored |
| **Extra that strengthens the core** | Practice run before real money · 24-hour wait on riskier changes · its own account as the hard limit · edge cases (market closed, part filled, offline) · notifications word for word · trades whose numbers add up | Keep. Each one answers *"what could realistically go wrong"*, which the brief asks for |
| **Extra about craft** | Design system and Storybook · journey map · the avatar and name · the intro walk-through (a draft) | Keep, but show after the core and label it "beyond the brief". The role asks for design systems and prototyping; the brief doesn't |
| **Watch** | "Your own rules" with 12 limits and the client's own words | Optional page, collapsed by default. Shown as depth for an experienced trader, not as the main setup |

**Rule for the presentation:** the five moments of the brief first, in the brief's order. Everything else is one slide or one section, called "Beyond the brief" (board R2 on the canvas already does this).

## 2 · Who is it for?

Not a beginner and not a professional desk. The brief says *"today's manual trading experience"*, so the client **already trades** at the broker: a retail CFD client on MT5 who knows what a stop and a lot are, who can't watch the market all day, and who breaks their own rules under pressure (pain points in [01](01-research.md#pain-points-in-todays-manual-trading)).

What follows for the design:
- **Real trading numbers, plain words.** Prices to 5 digits, lots, pips and swaps where a trader checks them (the trade card); plain English everywhere else.
- **Small money first.** €1,000 and €10 a trade is a believable first Autopilot for a retail client; the limits scale with the budget.
- **Depth on demand.** The default setup is six questions. A seasoned trader finds their own rules one tap away; a less experienced one never has to.
- **Not for everyone.** Practice comes first, and a goal CFDs can't honestly serve ("protect my savings") is turned down in setup. This is the business side too: the broker earns on trading volume, so an Autopilot that churns small accounts would cost it clients and regulatory trust ([07](07-business-and-risk.md)).

## 3 · An AI, not a script with an AI label

The worry is fair: many retail "AI" trading products are rule-based scripts with a new name ([HackerNoon](https://hackernoon.com/why-ai-trading-agents-are-hard-to-trust)). An Expert Advisor in MT5 already does *"buy at X, sell at Y"*; nobody needs Autopilot for that.

The model we use is the one a wealth manager has worked under for decades: a **discretionary mandate**. The client sets the universe, the risk limits and the rules; inside them the manager decides with their own judgement ([discretionary management](https://en.wikipedia.org/wiki/Discretionary_investment_management)). The safety layer around the AI is deliberately *not* AI, a pattern AI-trading writers also recommend: the AI proposes, a deterministic risk layer allows or refuses ([Bitsgap](https://bitsgap.com/blog/ai-trading-agents-vs-trading-bots-in-2026-why-smarter-isnt-safer)).

| Layer | Who | What it decides | In the prototype |
|---|---|---|---|
| **The box** | The client | Markets, money, loss per trade, stop level, how much freedom, hours, holding time, their own rules | Setup, Change rules, Your own rules |
| **Judgement inside the box** | Autopilot (AI) | Whether there is a trade at all · which market and which way · where the entry, stop and target go, from the chart and the news · when the reason is gone and it closes early · when to stay out (wide spread, data release, nothing fits) · what it learns from losses and from the client's notes | Request card, Why card ("what would prove me wrong"), skips and quiet days in the feed, "Closed early", the review after a loss, the weekly summary's suggested rule |
| **Hard safety** | Code and the broker's server | Size from the limit, stop and target placed with the order, break-even and trailing stops if the client turned them on, the stop level, the 150% margin line, the 24-hour wait | Trade card ("Both wait on the broker's server"), control center, margin screen |

So the client never types a price. They give a range of what is allowed, and the AI chooses inside it, then shows its reasoning before and after. That is the line between an agent and a script: **a script executes a rule it was given; Autopilot decides whether the rule's moment has come, and says why.**

What we should say out loud, because a reviewer will ask:
- *"Isn't this an EA?"* An EA needs a strategy written by the client. Autopilot needs a mandate. It reads context an EA can't (news, a market that stopped behaving the way it did last week) and it can decline to trade.
- *"Why the deterministic parts, then?"* Because money is involved. Judgement where it adds value, rules where a mistake would be unrecoverable. The client can always see which is which.
- *"Who is responsible for its trades?"* the broker, as the firm providing the service. ESMA expects firms using AI for retail portfolio management to apply heightened diligence on suitability and to keep records of what the AI did ([ESMA, May 2024](https://www.esma.europa.eu/press-news/esma-news/esma-provides-guidance-firms-using-artificial-intelligence-investment-services)). The Why card and its receipt are those records.

## What to change before sending

Nothing new to build. Three things to say:
1. Lead with the brief's five moments; label the rest "beyond the brief".
2. Show the three layers above as one slide: *You set the box · Autopilot decides inside it · the broker's server enforces it.*
3. Put the three questions above in the talk track.
