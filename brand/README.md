# The broker brand & the broker's app UI audit

Reverse-engineered on 2026-12-14 from three sources — nothing here is guessed:

1. **The broker's iOS app**: 20 screenshots of the live sign-up flow, colours sampled from pixels (kept locally in `screenshots/`, not in the repository).
2. **App Store listing**: v1.31.0 (released 2026-11-16), 8 marketing screenshots (kept locally too).
3. **The broker's site** — computed CSS of the live site.

> `screenshots/private/` holds 5 frames with personal data (name, email, phone, DOB). It is git-ignored and must never be committed.

## Two visual languages, one brand

The broker runs **two distinct surfaces** and the prototype has to respect both:

| | **Product UI (the broker's app app)** | **Brand / marketing (site, store frames, tab bar)** |
|---|---|---|
| Canvas | White, light | Deep wine `#3E0514` – `#490618` |
| Primary | Crimson `#D9003B` | Vivid green `oklch(0.86 0.22 151)` |
| Type | SF Pro (iOS system), light-weight display | Fraunces (serif display, italic accents) + Poppins |
| Mood | Calm, form-heavy, regulatory | Bold, "Join the Tigers" |

**The bridge between them is the bottom tab bar** — it's the only place the app uses the wine colour. That's where the new assistant tab lives.

## The broker's app design tokens (sampled)

### Colour

| Token | Hex | Where observed |
|---|---|---|
| `primary` | `#D9003B` | Primary pill buttons, icons, progress fill, spinner |
| `primary-disabled` | `#F1A6BB` | Disabled primary button |
| `primary-track` | `#DAB2C0` | Unfilled progress segments |
| `surface` | `#FFFFFF` | App canvas |
| `surface-muted` | `#ECECEC` | Secondary button, icon badge circle, search field |
| `text` | `#313131` | Headings and body |
| `text-strong` | `#2B2B2B` | Section titles, nav title |
| `text-muted` | `#7A7A7A` → prototype `#6B6B6B` | Placeholders, overlines, helper text. Darkened to pass WCAG AA (4.3 → 5.3:1) |
| `border` | `#BDBDBD` | Input outlines |
| `link` / `focus` | `#0078FC` → prototype `#0068DC` | Links, info icons, focused input border (≈ iOS system blue). Darkened for AA (4.1 → 5.2:1) |
| `control-checked` | `#4A4A4A` | Checkbox fill |
| `success` | iOS green | Live/Demo switch, validated-field tick |
| `tabbar` | `#490618` | Bottom navigation bar |

### Typography

SF Pro via `-apple-system` — on iPhone the PWA renders the exact same font for free.

| Role | Look |
|---|---|
| Display | ~34pt, **Light** weight ("Personal info", "Appropriateness Test") |
| Overline | ~13pt caps, muted, tracked ("SIGN-UP PART 1/3") |
| Section title | ~20pt Regular |
| Body | ~17pt Regular, `#313131` |
| Balance | ~28pt Medium ("$2.500,00") |

### Components & patterns

- **Primary button** — full-width pill, ~56pt tall, crimson, white label, trailing `→`.
- **Secondary button** — same pill in `#ECECEC` with dark label.
- **Text field** — outlined, ~8pt radius, floating label, blue focus ring, helper text below.
- **Nav bar** — back `←`, centred title, right: red ⚠ (risk warning) + chat icon.
- **Step progress** — segmented bar under the nav, one segment per sign-up part.
- **Section intro screen** — overline + light display title + grey circle badge with a crimson line icon + full-width CTA.
- **Bottom sheet** — iOS-style, centred title, radio list, bold "Cancel".
- **Modal sheet** — ✕ close, centred title, search field.
- **Account home** — name + chat + bell header → `WALLETS | ACCOUNTS` underline tabs → Live/Demo switch → big balance → round action buttons (filled crimson primary, outlined secondary) → key/value list → "View Transaction History" link.
- **Tab bar** — wine background, rounded top corners, 2 tabs today: **Trading**, **My Profile**.
- **Risk Warning banner** — crimson-outlined box, collapsible, on the welcome screen. Regulatory, always present.

## Logos

`logos/mark.svg` (the red/green chevron mark).
