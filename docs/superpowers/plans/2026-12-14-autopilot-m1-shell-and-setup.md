# Autopilot M1 — App shell + Scenario 1 (setup → hold to engage) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A phone-installable PWA that looks like the broker's app. It adds a highlighted **Autopilot** tab where a reviewer can set up their first Autopilot in 5 parts and engage it.

**Architecture:**
- Next.js App Router. Every screen is a client component, and nothing goes to a server.
- One app store (`useReducer` + context, persisted to `localStorage`) holds the client profile, wallet and autopilots.
- Pure domain modules (`src/domain/*`) hold all rules and are unit-tested with Vitest.
- UI lives in `src/ui/*`. All words live in `src/content/copy.ts`.

**Tech Stack:** Next.js 16.5.1, React 19.3.1, Tailwind 4.3.3, TypeScript, Vitest 5.1.2, next/font (Fraunces).

**Spec:** [docs/02-concept.md](../../02-concept.md) (v2, approved 2026-12-14). Tokens: [brand/README.md](../../../brand/README.md). References: [docs/01a-references.md](../../01a-references.md).

## Global Constraints

- Money first, % second. Never pips or leverage in risk copy.
- The AI's own words use Fraunces (`.voice`). Facts use the system font (SF Pro on iOS).
- Every screen states that the prototype is simulated (a "Simulated" chip in the nav or footer).
- ESMA leverage caps on instrument chips: FX majors 1:30, Gold 1:20, major indices 1:20, crypto 1:2.
- Tab bar `#490618`, primary `#D9003B`, primary-disabled `#F1A6BB`, track `#DAB2C0`, text `#313131`, muted `#7A7A7A`, surface-muted `#ECECEC`, link `#0078FC`.
- Safer changes apply instantly; riskier ones after 24h. (M1 only *displays* this rule; enforcement comes in M3.)
- No confidence %, anywhere.
- Phone viewport first: `100dvh`, safe-area insets, `viewport-fit=cover`. On desktop, render inside a centred phone frame (max 430px).
- No real personal data. The mock client is "Alex Morgan", with Wallet €2,450.00.

## Review Focus

1. **Max-loss floor ≥ budget, or a risk per trade larger than the gap between budget and floor.** Setup must block this with a plain explanation → `validateMandate` tests (Task 1).
2. **Budget larger than the wallet balance with Live selected.** Live needs funds; Demo doesn't → `validateMandate` test (Task 1).
3. **Reload mid-setup or after engaging.** State survives, and the reviewer isn't thrown back to an empty app → store persistence (Task 3), checked manually.
4. **A goal that conflicts with the profile ("Preserve what I have").** A conflict notice appears and can't be skipped silently → `goalConflict` test (Task 1).
5. **Hold-to-engage released early.** No engagement, and the progress resets → manual check in the browser (Task 5).

---

### Task 1: Domain — mandate, profile, money

**Files:**
- Create: `src/domain/money.ts`, `src/domain/instruments.ts`, `src/domain/profile.ts`, `src/domain/mandate.ts`
- Test: `src/domain/mandate.test.ts`, `src/domain/money.test.ts`

**Interfaces — produces:**
- `formatMoney(amount: number, opts?: { sign?: boolean; cents?: boolean }): string` → "€1,000.00", "+€42.45", "−€9.99" (true minus sign).
- `INSTRUMENTS: Instrument[]` with `{ id, symbol, name, group: 'fx'|'metals'|'indices'|'crypto', leverage: number }`.
- `MOCK_PROFILE: ClientProfile` = `{ name: 'Alex Morgan', tradingGoal: 'speculative', experience: 'some', walletBalance: 2450 }`.
- `type Goal = 'steady'|'opportunities'|'hedge'|'preserve'`; `prefillGoal(p: ClientProfile): Goal` (speculative → 'opportunities'); `goalConflict(goal: Goal): string | null` (non-null only for 'preserve').
- `type Autonomy = 'suggest'|'ask'|'mandate'`; `defaultAutonomy(p): Autonomy` ('none' → suggest, otherwise ask).
- `type Mandate = { goal, instruments: string[], budget, riskPerTrade, floor, autonomy, mode: 'demo'|'live', setAside: boolean }`.
- `defaultMandate(p: ClientProfile): Mandate` → budget 1000, riskPerTrade 10, floor 800, instruments ['EURUSD','GBPUSD','USDJPY'], mode 'demo', setAside true.
- `validateMandate(m: Mandate, walletBalance: number): MandateIssue[]` with `{ field, message }`.
- `describeMandate(m: Mandate): string` → the single sentence the Autopilot speaks.

- [ ] **Step 1: Write failing tests**
  - `formatMoney(1000) === '€1,000.00'`, `formatMoney(42.45,{sign:true}) === '+€42.45'`, `formatMoney(-9.99,{sign:true}) === '−€9.99'`
  - `validateMandate({...d, instruments: []})` → issue on `instruments`
  - `validateMandate({...d, floor: 1000})` → issue on `floor` ("must be below the budget")
  - `validateMandate({...d, riskPerTrade: 250, floor: 800})` → issue on `riskPerTrade` (one stopped trade would cross the floor)
  - `validateMandate({...d, mode: 'live', budget: 3000}, 2450)` → issue on `budget`; the same budget with `mode: 'demo'` → no issue
  - `goalConflict('preserve') !== null`, `goalConflict('opportunities') === null`
  - `describeMandate(d)` contains "EUR/USD", "€1,000", "€10", "ask before every trade" and "€800"
- [ ] **Step 2:** `npx vitest run` → FAIL (modules missing)
- [ ] **Step 3:** Implement. `formatMoney` uses `Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' })` and swaps in the U+2212 minus.
- [ ] **Step 4:** `npx vitest run` → PASS
- [ ] **Step 5:** Commit `feat(domain): mandate rules, profile prefill, money format`

### Task 2: Tokens, fonts, PWA shell

**Files:**
- Modify: `src/app/layout.tsx`, `src/app/globals.css`
- Create: `src/app/manifest.ts`, `src/app/icon.svg`, `src/app/apple-icon.png` (180×180, rendered from the broker mark), `public/icon-192.png`, `public/icon-512.png`

- Tokens as CSS variables plus a Tailwind `@theme` (colours above, `--font-voice: Fraunces`).
- `viewport`: `viewportFit: 'cover'`, `themeColor: '#FFFFFF'`.
- `metadata.appleWebApp`: `{ title: 'Autopilot', statusBarStyle: 'default' }`.
- Manifest: `display: 'standalone'`, `start_url: '/'`, `background_color '#FFFFFF'`, `theme_color '#490618'`.
- `.device` wrapper: full-bleed on phones; a 390×844 rounded frame centred on screens ≥ 640px.
- [ ] Verify: `npm run build` succeeds; `/manifest.webmanifest` returns JSON.
- [ ] Commit `feat(shell): the broker's app tokens, Fraunces voice, PWA manifest and icons`

### Task 3: Store + scenario presets

**Files:** Create `src/sim/store.tsx`, `src/sim/presets.ts`. Test: `src/sim/reducer.test.ts`

**Interfaces — produces:**
- `type Autopilot = { id, name, avatar: { shape: 0-4, color: 0-4 }, mandate: Mandate, version: number, status: 'running'|'paused'|'stopped', equity: number, createdAt: string, feed: FeedItem[] }`
- `type FeedItem = { id, at: string, kind: 'engaged'|'skip'|'trade'|'note', text: string }`
- `type AppState = { profile, wallet: number, autopilots: Autopilot[], seenAutopilotTab: boolean, draft: Mandate | null }`
- Actions: `markTabSeen`, `saveDraft(m)`, `engage(m)` (creates an Autopilot, subtracts the budget from the wallet when Live, adds an 'engaged' feed item, clears the draft), `loadPreset(name: PresetName)`.
- `PresetName = 'fresh'` in M1 (M2 adds 'three-weeks' and 'multi').
- Hooks: `useApp(): { state, dispatch }`. Persistence key `ap-autopilot:v1`.

- [ ] Tests:
  - `engage` with Live budget 1000 → wallet 1450, 1 autopilot running, feed[0].kind === 'engaged'
  - `engage` with Demo → wallet unchanged
  - avatar shape/colour come from the index (stable, not from P&L)
- [ ] `npx vitest run` → PASS; commit `feat(sim): app store with persistence and fresh preset`

### Task 4: UI kit + app shell

**Files:** Create `src/ui/{Button,NavBar,StepProgress,TabBar,Sheet,OptionCard,Chip,Segmented,AmountStepper,HoldButton,CoachMark,AutopilotAvatar,SimBadge}.tsx` and `src/app/(tabs)/{layout,page}.tsx`, `src/app/(tabs)/autopilot/page.tsx`, `src/app/(tabs)/profile/page.tsx`. Delete `src/app/page.tsx`.

- Trading home = the broker's app account home: name header, WALLETS | ACCOUNTS tabs, wallet balance, round actions (Deposit, Withdraw, Transfer, More), transaction list.
- TabBar: Trading · **Autopilot** (crimson "New" pill until seen) · My Profile.
- A CoachMark points at the Autopilot tab on first visit: *"New: Autopilot. An AI that trades inside limits you set — and explains every move."*
- The Autopilot tab with no autopilots shows the intro (overline "NEW", light display title, grey circle badge, 4 bullets, risk line, CTA "Set up my Autopilot →").
- [ ] Verify in the browser at 390×844: coach mark shows once; the tab badge disappears after visiting.
- [ ] Commit `feat(shell): the broker's app home, tab bar with new Autopilot tab, intro`

### Task 5: Scenario 1 — 5-part setup and engage

**Files:** Create `src/app/setup/page.tsx`, `src/features/setup/{Goal,Markets,Risk,Autonomy,Engage}Step.tsx`, `src/app/(tabs)/autopilot/[id]/page.tsx`. Copy goes in `src/content/copy.ts`.

- Nav: ← back, title "Autopilot setup", ⚠ risk and the Simulated chip. Below it, a 5-segment StepProgress and the overline "PART x/5".
- Goal: 4 OptionCards. The prefilled one carries a "From your profile" tag. 'preserve' shows a conflict card with [Choose another goal] / [Continue anyway].
- Markets: grouped chips with leverage caps; crypto is disabled with the reason "Not offered to Autopilot in this version".
- Risk:
  - budget stepper (€500–€5,000, step €250)
  - risk per trade: Segmented €5 / €10 / €20, plus %
  - floor: Segmented −10% / −20% / −30% → €
  - a **two-layer loss bar** (guaranteed max = budget; floor = target, with the gap caveat)
  - a Set aside toggle
- Autonomy: 3 OptionCards. "Within mandate" is locked with "Unlocks after a track record".
- Engage:
  - Demo / Live Segmented (Demo marked "Recommended")
  - with Live, a funding row "From Wallet · €2,450.00"
  - the mandate sentence in `.voice`
  - "Safer changes apply instantly; riskier ones after 24 hours."
  - a HoldButton (1.5 s; releasing early resets it; reduced motion → tap and confirm)
- After engaging: the bot page shows the avatar, name "Autopilot 1", status "Running · Demo", equity, mandate meters, and a feed with "Engaged by you" plus the Autopilot's first line in its voice: *"Watching EUR/USD, GBP/USD and USD/JPY. I'll ask before any trade."*
- `validateMandate` issues block Continue and show inline.
- [ ] Verify: complete the flow on a phone-sized viewport → reload → the bot persists. Long-press the logo → "Fresh start" resets everything.
- [ ] Commit `feat(setup): 5-part Autopilot setup with hold-to-engage`

## Later milestones (separate plans)
- M2: the decision feed and Why cards; the "three-weeks" and "multi" presets; the demo controller with every scenario.
- M3: the Control Center (pause, stop & close all, cooling-off, versions); the loss post-mortem; margin and failure states.
- M4: Storybook, Vercel deploy, an instruction PDF with a QR code, and the docs (00-brief, 03–05, ADRs, README).
