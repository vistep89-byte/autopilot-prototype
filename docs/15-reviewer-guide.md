# 15 · Reviewer guide: what to open first

> The skeleton of the Notion page. Four people will look at this work, one at a time: a design or product lead, and senior product designers. Each has a different first question, so each gets a path. Written 16 Dec 2026.
>
> `{PROTOTYPE}` is the hosted prototype. The link, the QR code and the Storybook link go in after deploy (docs/12).

## The page in three layers

**2 minutes: what this is.**
An AI trading assistant for the broker's app, called Autopilot. It trades CFDs on its own small account, inside limits the client sets. It says what it plans to do before each trade and why it traded after. It practises on virtual money for 7 days before it touches real money. Three things to open: the prototype on your phone, the canvas, and [13 · Brief check](13-brief-check.md).

**10 minutes: the five moments of the brief.** Each one is a link straight to its state in the prototype, and a board on the canvas.

| Moment in the brief | Open | Canvas |
|---|---|---|
| Setting goals and limits before it gets any control | `{PROTOTYPE}/setup?scenario=fresh` | B1–B8 |
| "I'm planning to…": reasoning before a trade | `{PROTOTYPE}/autopilot/ap1?scenario=quick` | T1–T2 |
| "I bought because…": reasoning after a trade | `{PROTOTYPE}/autopilot/ap1?scenario=calm&why=atlas-t13` | T4 |
| Pause, override, change limits | `{PROTOTYPE}/autopilot/control?scenario=several` | G1–G3, C5 |
| When it goes wrong: can't act, order rejected, margin call | `?scenario=stuck`, `?scenario=rejected`, `?scenario=margin` on `/autopilot/ap1` | F1–F3 |
| Trust after a loss | `{PROTOTYPE}/autopilot/ap1?scenario=calm&why=atlas-t14` | T7 |

**30 minutes: the reasoning.** [02 · Concept](02-concept.md), [06 · Trust and control](06-trust-and-control.md), [07 · Business and risk](07-business-and-risk.md), [14 · Talk track](14-talk-track.md).

## A path for each reader

### The design or product lead: how I think

They read for decisions, the business, and how I'd work with a team.

1. **Start here** board on the canvas, then **R1 · Journey map**: 7 wants, 19 doubts, 59 answers, each tied to a screen. It shows the problem before the screens.
2. [13 · Brief check](13-brief-check.md): the brief point by point, who it's for, and why it's an AI and not a script (*you set the box, Autopilot decides inside it, the broker's server enforces it*).
3. [07 · Business and risk](07-business-and-risk.md): how the broker earns, the conflict of interest named out loud, MiFID II and the AI Act, the first version and the metrics.
4. **R2 · Beyond the brief**: what was added on top of the brief, and why each piece is there.
5. [14 · Talk track](14-talk-track.md): the 10 hardest questions, answered before they are asked.

### The senior product designers: how I make

They read for craft, consistency and states, and they look for holes.

1. **The prototype on a phone.** Open the link → Share → Add to Home Screen. It runs full screen. The client name on the Trading tab, held down, opens the scenario menu.
2. **The canvas, row by row.** Each row is one part of the story, every board has a note on how its state works, and failures and edge cases come after the main story (rows 8 and 9).
3. **The design system.** Canvas rows DS1–DS4, then Storybook: 66 parts in Atomic Design, each page showing what it is built from and where it is used. A check in the build stops a screen drawing its own type, colour or button.
4. **The numbers.** Every trade adds up to the cent, from size to fees to the result, and a test checks it. Where a number comes from: [04 · Sources](04-sources.md).
5. **The words.** All copy in one file (`src/content/copy.ts`), cut by 40% in a text audit ([09](09-text-audit.md)). Every notification word for word: canvas H3, `{PROTOTYPE}/notifications`.

## Five things worth trying in the prototype

| Try | Where | What to notice |
|---|---|---|
| Approve requests without reading | `/autopilot/ap1?scenario=quick` | After three approvals in under 3 seconds each, it asks you to read the reasons first |
| Ask for more risk | `/autopilot/ap1?scenario=calm`, Rules tab → Change rules | Less risk applies at once; more risk waits 24 hours and can be cancelled |
| Close a trade yourself | `/autopilot/ap1?scenario=calm&why=atlas-open-t1` | You see the price you'd get after costs before you confirm |
| Leave a note on a losing trade | `/autopilot/ap1?scenario=calm&why=atlas-t14` | It drafts a rule from your words; nothing changes until you add it |
| Come back after time away | `/autopilot/ap1?scenario=away` | One card with everything it did, including ideas that expired |

## On how it was made

Made with Claude Code in about two and a half days. The research questions, the decisions, the review of every screen and the calls on what to cut were mine. Claude wrote most of the code and the drafts, and checked them against the brief, the sources and the design system. *How it works* on the first screen opens nothing on purpose: fewer screens, each one finished.

**With a week and two developers it ships** ([14](14-talk-track.md#with-a-week-and-two-developers)).
