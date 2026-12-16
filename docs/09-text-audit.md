# Text audit: an interface, not an article

**Status: applied on 15 Dec 2026.** Board codes below are the ones the canvas used that day; it has been renumbered since, and [03](03-screen-map.md) has the current ones. Across the 42 boards, words went from 15,576 to 9,358 (−40%). The Autopilot page went from 474 to 260 words and from 3,273 to 2,511 px of scroll; every state built on it lost about the same. Control center: 339 → 165. The style count barely moved, because what is left is meaning, not voices: gain and loss colours, links, button labels. The rules are now part of [design foundations](08-design-foundations.md#design-foundations-words).

Where the result differs from the plan below: "5 protections ›" became one row, "What {name} is allowed to do ›", which also replaced the same link at the bottom of the page; the intro kept "limits it can't cross" as its third promise instead of "you can stop it" (the demo's last step shows stopping).

15 Dec 2026. All 42 canvas boards were measured from their exported DOM: words on the screen (whole scroll), separate text blocks, and distinct text styles (size × colour × weight × case).

## What the numbers say

| Screen | Words | Text styles | Main source |
|---|---|---|---|
| Autopilot page (C1 and the 15 states built on it) | 420–640 | 21–29 | grey help lines, repeated rules |
| A1 · First visit | 404 | 15 | lead, 4 bold-led bullets, CTA helper |
| G1 · Control center | 339 | 15 | a description under every permission |
| B6b · Name and look | 314 | 15 | |
| Sheets: Why, loss review, week, rules (C2, E1, H2, G3) | 150–250 in the sheet | 10–14 | long explanations, warnings in sentences |
| Setup steps B1–B5 | 60–170 | 5–12 | fine after today's fixes |

The biggest single style is **caption, muted grey**: 177 of 470 words on the Autopilot page. That is the help text. Binance, Phantom and TradingView use it for meta (a date, a fee), almost never for explanations.

## Four patterns behind the noise

1. **Saying it twice.** The €800 stop appears five times on the Autopilot page: the "How it trades" quote, a chip, "What protects you", the chart line and the room bar. The weekly sheet says "5 trades, 3 won, worst −€9.60" in a sentence and again in tiles.
2. **A help line under everything.** Stats, controls, cards and buttons each get a grey sentence: "Read the win rate next to the worst fall…", "If you don't answer, it expires…", "7 days of practice, free…".
3. **Too many voices in one block.** Eyebrow + title + lead + bullets with a bold run-in + footnote. Each block reads as a paragraph of a document.
4. **Explanations shown instead of offered.** "What protects you" (5 items × 2 lines) repeats Control center. "What would prove me wrong" repeats the stop in the exit plan.

## Rules from now on

These go into `08-design-foundations.md` next to the type scale.

1. **Three voices per block at most:** title, content, meta. An eyebrow only names a section in a long scroll, and is never followed by a lead.
2. **One help line per screen section, and only if it changes a decision.** Everything else goes behind ⓘ or into the sheet that already explains it.
3. **Say a fact once per screen.** Numbers win over sentences: if a tile shows it, the sentence goes.
4. **List descriptions fit on one line**, about 45 characters. If they don't, the row needs a sheet, not a second line.
5. **Status in a word, story in the sheet.** Banners: title + one sentence + action. The reasons open from "Why?".
6. **The risk warning stays**, once, at the end of the screen. Regulatory text is not touched.
7. **No "·" fragments in prose.** Meta may use it; sentences may not.

## Changes, screen by screen

### Autopilot page (C1, and every state built on it)
Target: ~470 → ~250 words, ≤ 14 styles.
- Header: keep the status pill, drop "since 24 Nov" (it moves to the stats tile "Days").
- Balance sentence → one meta line: "Balance €1,023.10, plus €23.10 in your wallet".
- Request card: drop the footer "If you don't answer, it expires…"; the timer already says it.
- Chart: "Stops at −€200 · €239 below now, not to scale" → "Stops at −€200".
- Stats: drop the win-rate help line; it moves to ⓘ on the tiles.
- "How it trades": the chips stay, the quote goes (the quote stays on the review step, where it is read once).
- "What protects you": the room bar stays; the five items fold into one row, "5 protections ›", which opens Control center.
- Activity: last 3 items; drop "Atlas ·" from the meta (we are on Atlas's page).
- State banners (F1–F3, G4, G5, H1, I1–I3): title + one sentence + action. Example: margin call goes from 9 lines + legend + 3 bullets + note to "Margin fell to 130%. I closed GBPUSD to bring it back to 586%." + the margin bar + "What I changed ›".

### A1 · First visit
- Lead: one sentence: "An AI assistant that trades CFDs within limits you set."
- Bullets: 4 with bold run-ins → 3 plain one-liners (practice first, separate account, you can stop it any time). "Every trade explained" is shown by the demo card above.
- Drop the CTA helper; "7 days, free" goes into the first bullet.

### G1 · Control center
- Drop the intro sentence and the Pause-all helper (the button says what it does; pausing details go into the confirm sheet).
- Freedom helper: 3 sentences → "More freedom starts after 24 hours" + ⓘ.
- Permission rows: a description only where it carries a value (markets, €10, €800, 50%). "Never" rows lose their "Never" text: the lock and legend say it.
- "Only you can" list goes: the controls below are that list.

### B6 · Check and start
- Drop the identity helper "They don't change how it trades".
- Quote card: headline → body-lg; it is the one place the quote stays.
- "What happens next": titles + one short line each.
- Drop the 24-hour info note (it lives in Control center and the rules sheet).

### D1, D2 · Practice
- Card: drop the eyebrow "PRACTICE · VIRTUAL MONEY" (the pill says it) and the checklist rows that repeat the header ("3 trades closed, +€37.10", "Day 3 of 7").

### Sheets
- **Why (C2):** "Atlas explains" label goes; the reason fits in two sentences. "What would prove me wrong" merges into the exit plan: "Target 1.17300, stop 1.16280. If neither is hit in 3 days, I close it.".
- **Loss review (E1):** 5 sentences → "Within plan: the stop held at −€9.60." + one line "What changes: if 3 of the next 5 GBPUSD setups fail, I stop trading it and ask you."
- **Week (H2):** the tiles stay; the summary keeps only what tiles can't show ("Skipped 1 setup that didn't fit your rules"). The costs footnote → ⓘ. "Your part" → one meta line.
- **Rules (G3):** warnings in short form ("Starts in 24 h. You can cancel."), the amber box becomes one line, "Its name, look and history stay the same" goes.

### J1 · Notifications
- The line "Every notification Autopilot sends, word for word…" is a note for reviewers, not something a client sees: it moves to the canvas note.
- Group helpers go; "Always sent" moves from every card to the group header.

### B4 · Money
- The stop-gap caveat paragraph → ⓘ next to the legend.
