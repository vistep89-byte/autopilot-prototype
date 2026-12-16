# 07 · Why the broker would build it, and what could stop it

> The brief evaluates *"the ability to balance user needs with business objectives"*. This page is that balance: what the broker gets, where its interest and the client's pull apart, what the regulator will ask, and how we'd know it works.
>
> Facts are sourced in [04-sources.md](04-sources.md). Anything marked *assumption* is a starting point to check with the broker's own data.

## 1 · What the broker gets

| Value | How | Why it matters |
|---|---|---|
| **Trading inside the broker's app** | Today the broker's app manages accounts and money; trading happens in MetaTrader 5 ([01-research.md](01-research.md), finding 1). Autopilot brings the first trading moment into the broker's own app | The broker owns the relationship and the data, instead of handing the client to MT5 |
| **Funded accounts that start trading** | Many clients deposit and then hesitate. Practice first lowers the fear of the first trade | *Assumption:* the share of funded-but-inactive accounts is the first number to pull |
| **New deposits** | Each Autopilot is a new account funded from the wallet | Money moves in for a reason the client chose |
| **Clients who stay** | A client whose Autopilot keeps its limits has a reason to come back daily, even on days without a trade | Retention is worth more than any single trade |
| **Revenue per trade** | Spread and commission on Autopilot trades. On Raw: $3 per lot per side | Real but small per client: at 0.10 lot, about $0.60 a round trip. It should be the side effect, not the goal |

## 2 · The conflict of interest, and how the design handles it

The broker earns more when clients trade more. An Autopilot rewarded for activity would trade too much, cost clients money, and end in complaints and churn. The design is built so that it never pays to trade more:

| Risk | What the design does |
|---|---|
| Pressure to trade more | Not trading is shown as a good outcome: skipped setups are listed with reasons, and "No trade for 5 days" is framed as keeping the plan (F1) |
| Hidden costs | The cost of a typical trade is shown before starting; results are always after fees |
| Bigger risk to make up for a loss | Riskier changes wait 24 hours; after a loss of 10% it steps back to "Only suggests" |
| A dashboard that hides losers | Paused and stopped Autopilots count in the totals |
| Metrics that reward volume | The north star (section 5) counts clients who keep their limits, not trades |

**In short:** an Autopilot that trades less and keeps clients for years is worth more to the broker than one that trades a lot for three months.

## 3 · Regulation

The EU broker is a CySEC-licensed investment firm under MiFID II, serving EU retail clients. Each freedom level falls under a different service, so each needs its own checks.

| Freedom level | Closest MiFID II service | What it needs | In the design |
|---|---|---|---|
| Only suggests | Investment advice (a personal recommendation) | Suitability assessment | The goal step uses the client's existing Appropriateness Test answers as a start |
| Asks before each trade | Advice plus execution, each trade with consent | Suitability; every consent recorded | Hold-to-start, each approval logged with time and price |
| Trades on its own | Portfolio management (discretionary) | Suitability, the right licence permission, periodic reports | Locked for 30 days; weekly summary (to design) |

*To confirm with the broker's Legal team:* which of these services the EU broker's licence covers today. The design lets the broker launch with "Only suggests" and "Asks before each trade" first.

| Rule | How the prototype respects it |
|---|---|
| ESMA retail leverage caps | Shown per market group; never exceeded |
| Margin close-out at 50% per account | Autopilot acts at 150%, well before |
| Negative balance protection | Stated where losses are explained (F3) |
| Risk warning with the broker’s current figure | As a line of text at the end of every Autopilot screen (the broker's app hides it behind a red ⚠ in the nav bar, which reads as an alarm) |
| No promise of profit | No confidence %, no "AI predicts", results after fees |
| **EU AI Act**: people must know they're dealing with an AI | It has a name and a voice, says what it is on first visit, and explains every action. *To confirm with Legal:* the risk class |
| Record keeping | Every request, approval, order and reason is stored (the receipt in each Why card is the client's view of it) |
| Who is liable | The client sets and signs the rules; the broker is responsible for the Autopilot staying inside them. Hard limits are enforced by the platform, not the model ([06](06-trust-and-control.md#1--limits-that-hold-even-if-the-ai-is-wrong)) |

## 4 · The first version, and how it grows

**v1, the smallest launch that proves the idea** (*assumptions to agree*):

- EU retail clients who passed the Appropriateness Test and have a funded wallet
- "Only suggests" and "Asks before each trade"; "Trades on its own" comes later
- Forex majors and gold
- Practice first, always
- One Autopilot per client, with a budget cap (for example €5,000)

**Rollout, with what has to be true before each step:**

| Step | Who | Move on when |
|---|---|---|
| 1 · Staff | The broker employees, practice only | No limit is ever broken; explanations match the trades |
| 2 · Practice beta | A few hundred clients, practice only | Most finish the 7 days; clients can say in their own words what it may and may not do |
| 3 · Real money, small | A small group, budget cap | Complaints and Autopilot-caused margin calls stay at zero; clients keep using it after a loss |
| 4 · Wider | All eligible EU clients | Retention beats a comparable group without Autopilot |
| 5 · More freedom | "Trades on its own" | Licence and suitability confirmed; 30-day earned rule working |

## 5 · How we'd know it works

**North star:** the share of clients still using their Autopilot 90 days after starting, without it ever breaking a limit.

| Kind | Metric |
|---|---|
| Setup | Share who start setup and finish it; where they drop |
| Trust | Share who move from practice to real money; how long they wait |
| Understanding | Why cards opened per trade; time to answer a request |
| Control | Pauses, overrides and rule changes, especially right after a loss |
| Guardrails | Complaints · margin calls caused by an Autopilot (target 0) · accounts stopped by the stop level · riskier changes cancelled within 24 hours |
| Business | Deposits into Autopilot accounts · 6-month retention against a similar group without it · funded accounts that start trading |

## 6 · Hypotheses to test, written so they can fail

1. **Practice first raises the number who reach real money**, compared with going straight to real money. *Fails if* more people drop out during practice than would have started at all.
2. **"Asks before each trade" builds more trust than "Only suggests"**. *Fails if* clients approve requests without reading them (answer time under 2 seconds, Why card never opened).
3. **The 24-hour wait cuts risk increases made right after a loss**. *Fails if* clients just wait the 24 hours and raise it anyway.
4. **A plain "No trade for 5 days" keeps clients**. *Fails if* the share who stop the Autopilot after a quiet week is higher than after a losing week.

## 7 · The usability test

**Who:** 5 the broker clients who trade CFDs on MT5, and 2 who deposited but never traded.

**Tasks** (on the live prototype, on their own phone):

| Task | Success looks like |
|---|---|
| "Set it up so you can't lose more than €100 in total." | Finds the stop level; can say what happens when it's reached |
| "It wants to buy. Decide." | Opens the reason, or reads what would prove it wrong, before answering |
| "Yesterday it lost. Find out why, and whether it was within plan." | Gets to the loss review in under a minute |
| "Make it stop trading right now, but keep your open trade." | Uses pause, not stop |
| "You want it to take bigger trades. Do it." | Understands the 24-hour wait and isn't frustrated by it |
| "What is it never allowed to do?" | Finds the control center; names at least two "never" rules |

**After each session:** one question: *"Would you give it €500 of your own money? Why, or why not?"*
