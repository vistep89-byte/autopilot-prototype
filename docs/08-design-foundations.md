# Design foundations: type

Nine sizes, nothing else. Seven are the iOS text styles that the broker's app is built on (SF Pro), so Autopilot reads as part of the same app; `figure` is the return beside the big number. Tokens live in `src/app/globals.css` (`--text-*`), and only the `Text` atom uses them (`<Text variant="body" tone="muted">`); the design-system check fails anything above the atoms that sets its own. Storybook: Foundations › Type.

| Token | Size / line | Weight | Used for |
|---|---|---|---|
| `text-display` | 34 / 40 | light, tight tracking | The one big number per screen, always this size: wallet balance, Autopilots total, an Autopilot's result (the return % beside it is 24 px light, on the same line), week result, amount stepper, intro title |
| `text-hero` | 32 / 38 | light | One marketing headline: Autopilot's first visit ("An AI that trades for you, by your rules") |
| `text-figure` | 24 / 40 | light, tight tracking | The return % beside the display number, on the same line |
| `text-title` | 28 / 34 | light | Screen titles: setup steps, the Autopilot's name, My Profile |
| `text-headline` | 20 / 26 | regular | Nav bar title, sheet titles, what Autopilot says ("I'm planning to…") |
| `text-body-lg` | 17 / 24 | regular | List titles, buttons, values in rows |
| `text-body` | 15 / 21 | regular | Running text |
| `text-caption` | 13 / 18 | regular | Secondary lines, field labels, section overlines (uppercase, 0.08em) |
| `text-micro` | 11 / 14 | regular or medium | The CFD risk warning, status pills, badges, tab labels, chart labels |

Rules:
- Hierarchy comes from size steps and weight (light for titles and big numbers, semibold for emphasis), never from an in-between size.
- One exception, outside the app: the iOS lock-screen clock in the notifications mock (84 px), which copies the system.
- Before this pass the app used 18 sizes (9–84 px). Each was mapped to the nearest step: 9–11 → micro, 12–13 → caption, 14–15 → body, 16–18 → body-lg, 19–21 → headline, 28 → title, 34–40 → display.

# Design foundations: words

A screen is an interface, not an article. These rules came out of the [text audit](09-text-audit.md) and apply to every new screen.

1. **Three voices per block at most:** title, content, meta. An overline only names a section in a long scroll and is never followed by a lead.
2. **One help line per section, and only if it changes a decision.** Everything else lives in the sheet that already explains it.
3. **Say a fact once per screen.** If a tile or a chip shows a number, no sentence repeats it.
4. **A list description fits on one line**, and only where it carries a value (€10, €800, the markets). The icon and the legend say "can" or "never".
5. **A state banner is a title, one sentence and an action.** Details open from "Why?" or the sheet.
6. **The CFD risk warning stays,** once, at the end of the screen.
7. **No "·" fragments in sentences.** A middle dot may separate meta values ("Buy 0.10 lot · 15 Dec"), never clauses.
8. **Nothing for reviewers inside the device.** Notes about the prototype go on the canvas, next to the board.
9. **No line ends on one or two short words.** Shorten the sentence until the last line carries its weight; don't widen boxes or force breaks. Text uses `text-wrap: pretty` (headings `balance`) to help, and the canvas is re-measured after each copy pass.

# Design foundations: lists

Every row of label and value in the app is a row from `src/ui/molecules/List.tsx`, inside a `ListGroup`. Nothing else draws hairlines or a `<dl>` grid; the design-system check fails any screen that does (rule `list`).

| Part | What it is | Where |
|---|---|---|
| `ListGroup` | The group: one header style above (small grey capitals, flush left), rows split by hairlines, a footer under it. `outline` on a page or sheet, `sunken` inside another card, `plain` in a card of its own. | Every list |
| `InfoRow` | A fact: grey label, dark value on the right. `sub` under the label, `stacked` for a long value, `emphasis` for a total. | Rules and Safety tabs, the go-live sheet, the receipt, the trade's result |
| `NavRow` | Opens something: label (+ sub), grey value, chevron. With `action` a verb ("Verify") takes the value's place, in the same grey: one look for every row that opens something. | Setup check, own rules, profile checks |
| `ToggleRow` | Label (+ sub) and a switch. | Own rules, Rules sheet |
| `ChoiceRow` | One option of a single choice, a check on the picked one. | Own-rules picker sheets |
| `TextRow` | A rule or note in words, where it came from, an optional action; `lead` for a number or icon. | Rules from your words, permissions, skipped trades |
| `TradeRow` | One trade: market, side and what closed it, the result; opens its Why card (or only reads, in the weekly summary). | Trades tab, Resume sheet, weekly summary |

With a sub line, whatever sits on the right stays on the label's first line. Not lists: a few figures side by side (`StatGrid` / `Stat`, `Facts`) and one trade's prices (`PriceLadder`). Two allowed exceptions, both outside Autopilot's own design: the broker's Trading tab (drawn as the live app draws it) and the long intro draft's question list.

# Design foundations: sheets

Every bottom sheet ends the same way, through one part: `SheetActions` in the sheet's `footer`. The footer stays pinned with a hairline above it, so the way out never scrolls away.

| Sheet | Main action (full width, 56 px) | Way out (text, full width, under it) | Where |
|---|---|---|---|
| Confirm | Red: "Resume Atlas" | Says what stays: "Keep it paused" | C5 resume, weekly summary |
| Stop | Outlined in red: "Stop Atlas" | "Keep it running" | C5 stop |
| Real money | Hold to move | "Keep practising" | D3 |
| Edit | Red: "Save", "Save changes", "Done" | "Cancel", which puts back what was there | Change rules, own rules, Make it yours |
| Pick one | (the rows are the choice) | "Cancel" | Pick sheets in own rules |
| Two ways to end | Red: "Save draft and exit", then text "Discard and exit" | "Continue setup" | Exit setup |
| Nothing to do | (none) | Grey "Done" | Why, account type, before real money |

No small, black or side-by-side buttons in a footer. "Stop" always means for good; the bar's "Pause" pauses without a sheet.
