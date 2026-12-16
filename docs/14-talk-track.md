# 14 · Talk track

> For the conversation after they've seen the work. Every answer points to where it is shown or argued. Written 15 Dec 2026.

## The 5-minute story

1. **The problem (1 min).** Markets don't sleep, and the client does. Retail CFD clients rarely lose because they picked the wrong direction. They lose on exits, size and how often they trade: in 43 million FXCM trades the average loss was almost twice the average win, and only about 1 trade in 10 had a stop ([10](10-setup-v2.md#the-problem)). An assistant that only finds more trades would make that worse.
2. **The one idea (1 min).** *An AI that trades for you on its own account, inside a mandate you sign, and earns more freedom only by showing its work* ([02](02-concept.md#the-one-liner)). You set the box. Autopilot decides inside it. The broker's server enforces it ([13](13-brief-check.md#3--an-ai-not-a-script-with-an-ai-label)).
3. **Three moments (2 min).**
   - *Before:* "I'm planning to buy EURUSD": size, risk, stop and target, 60 seconds to answer (T1, T2).
   - *After:* "I bought because…": the reason, what would prove it wrong, how it ended, and the money to the cent (T4).
   - *When it goes wrong:* a gap past the stop, margin falling. It acts at 150%, well before the broker's margin call, and never asks for more money (F3).
4. **What it means for the broker (1 min).** The first trading moment happens inside the broker's app, not in MT5. Funded accounts start trading through practice. It is built so that it never pays to trade more: the north star counts clients who keep their limits, not trades ([07](07-business-and-risk.md#2--the-conflict-of-interest-and-how-the-design-handles-it)).

## The 10 hardest questions

| # | Question | Answer | Where |
|---|---|---|---|
| 1 | *"Isn't this just an Expert Advisor?"* | An EA runs a strategy the client wrote. Autopilot runs a mandate: limits and a goal, never prices. It decides whether there is a trade at all, reads context an EA can't, can decline to trade, and explains each decision before and after | [13 §3](13-brief-check.md#3--an-ai-not-a-script-with-an-ai-label) |
| 2 | *"Who is liable when it loses?"* | The client sets and signs the rules. The broker is responsible for the Autopilot staying inside them, as the firm providing the service. The hard limits are enforced by the platform, not the model | [07 §3](07-business-and-risk.md#3--regulation), [06 §1](06-trust-and-control.md#1--limits-that-hold-even-if-the-ai-is-wrong) |
| 3 | *"Most retail CFD clients lose money. Aren't you helping them lose faster?"* | It promises no profit and shows no confidence %. What it does change is the behaviour behind most losses: every trade has a stop, size comes from the loss limit, there is a daily stop and a cap on open trades, and quiet days are shown as keeping the plan | [10](10-setup-v2.md#the-problem), F1 |
| 4 | *"The broker earns on volume. Won't the incentive push it to trade more?"* | That is the conflict, named on purpose. Not trading counts as a good outcome, results are after fees, riskier changes wait 24 hours, and the metrics count clients who stay, not trades | [07 §2](07-business-and-risk.md#2--the-conflict-of-interest-and-how-the-design-handles-it) |
| 5 | *"What if the AI is simply wrong?"* | Then it loses what the client allowed, and no more. The account, the loss per trade, the stop level and the margin line all hold even if the model fails. After a loss it shows the same honest card as after a win, and after a big one it pauses itself | [06 §1](06-trust-and-control.md#1--limits-that-hold-even-if-the-ai-is-wrong), T7, I1 |
| 6 | *"Won't practice first lose you users?"* | It's a hypothesis written so it can fail: practice should raise the share who reach real money. It fails if more drop out during practice than would have started at all. Practice is also the only honest answer to "can I trust it with my money?" | [07 §6](07-business-and-risk.md#6--hypotheses-to-test-written-so-they-can-fail), D1–D4 |
| 7 | *"Why not fully autonomous from day one?"* | Each freedom level maps to a different MiFID II service with its own checks. "Trades on its own" is discretionary portfolio management; it unlocks after 30 days within limits, and the broker can launch without it | [07 §3–4](07-business-and-risk.md#3--regulation) |
| 8 | *"Why would a client use this rather than copy trading?"* | Copy trading hands the decisions to another person, under their risk, not yours, and it doesn't tell you why. Autopilot works under your limits, on its own account, and explains every trade | [02](02-concept.md#key-decisions) |
| 9 | *"How would you know it works?"* | North star: clients still using it 90 days after starting, with no limit ever broken. Guardrails: complaints and Autopilot-caused margin calls at zero. A usability test with 7 clients is planned, with tasks and success criteria | [07 §5–7](07-business-and-risk.md#5--how-wed-know-it-works) |
| 10 | *"Why code and not Figma?"* | So the design can be used, not just looked at. Every number on screen comes from one model that is tested, every part is in Storybook, and engineers start from working components. If the team works in Figma, the parts can be mirrored into a library | [README](../README.md), Storybook |

**And the honest one: "How much of this did AI make?"** Built with Claude Code in about two and a half days. The decisions, the research questions, the review of every screen and the calls on what to cut were mine; Claude wrote most of the code and drafts, and checked them. That's the way of working I'd bring to the team.

## Alternatives considered, and why not

| Alternative | Why not |
|---|---|
| A chat assistant | The value is in what it does and explains, not in conversation. A chat makes the client the one who must ask the right question. It is the obvious next step to discuss ([02](02-concept.md#out-of-scope-deliberately)) |
| A strategy builder (indicators, timeframes) | MT5 already does this, and it turns the AI into a script. Clients pick a goal and limits, not an algorithm |
| A confidence score | A % reads as a probability of profit the model can't back. "What would prove me wrong" can be checked (D-3) |
| A profit goal such as "+5% a month" | It pushes the Autopilot to trade harder when it's behind. Goals describe how it trades, not how much it must make (B3) |
| One shared account for everything | Then the budget is only a promise. A separate account per Autopilot makes it physical (D-1) |
| Copy trading | Someone else's risk and no explanation (question 8) |

## With a week and two developers

What would turn the prototype into a v1 for staff testing ([07 §4](07-business-and-risk.md#4--the-first-version-and-how-it-grows)):

1. A limits engine on the server: account, loss per trade, stop level, margin line. The part that must never fail is the first thing built.
2. Real prices and orders through the broker's MT5 infrastructure, practice accounts first.
3. The AI behind a narrow contract: it proposes a trade with a reason and an invalidation; the engine allows or refuses it.
4. The usability test with 7 clients, and the changes it brings.
5. Decide what *How it works* opens (the walk-through draft is on the canvas, in the Drafts row). The prototype leaves it unwired on purpose: fewer screens, each one finished.

**What I'd cut for v1:** "Trades on its own", several Autopilots per client, stocks and crypto, the client's own rules in their own words. They stay designed; they wait until the basics are proven.
