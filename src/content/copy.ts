/**
 * Every word the prototype shows lives here: one place to review tone,
 * one place to hand to Compliance and localisation.
 *
 * Voice rules (docs/02-concept.md):
 * - The Autopilot speaks in the first person, plainly, and never consoles or hypes.
 * - Money first, % second. Never pips or leverage in risk copy.
 * - No confidence percentages.
 */
import { symbolOf } from "@/domain/instruments";
import type { Mandate } from "@/domain/mandate";
import { formatMoney } from "@/domain/money";
import type { Autonomy, Goal } from "@/domain/profile";
import { BRAND } from "@/content/brand";

const eur = (n: number) => formatMoney(n, { cents: false });

export const copy = {
  riskShort:
    "CFDs are complex instruments and come with a high risk of losing money rapidly due to leverage. 74% of retail investor accounts lose money when trading CFDs with this provider.",

  tabs: { trading: "Trading", autopilot: "Autopilot", profile: "My Profile", newBadge: "New" },

  coachMark: {
    title: "New: Autopilot",
    body: "An AI assistant that trades CFDs for you, within limits you set.",
    close: "Close",
  },

  intro: {
    title: "Autopilot",
    lead: "An AI assistant that trades CFDs for you, within limits you set.",
    demoTitle: "See how it works",
    demoHide: "Hide how it works",
    demoNext: "Tap for the next step",
    demoAgain: "Tap to see it again",
    demo: [
      { caption: "It finds a trade and asks you first", say: "I’m planning to buy EURUSD.", note: "The euro held above 1.1650 three times this week. If it falls to 1.16280, the stop closes it: €8.93 lost, within your €10." },
      { caption: "You say yes. It places the trade", say: "Done, as you approved. I bought EURUSD at 1.16620.", note: `Target 1.17300, stop 1.16280. Both sit on ${BRAND}’s server and work with your phone off.` },
      { caption: "It closes the trade and tells you why", say: "EURUSD hit its target. +€17.31 after costs.", note: "It sold at 1.17300, as planned: +€17.49 from the price, −€0.18 in commission and spread." },
      { caption: "You stay in charge", say: "I stop on my own if the account drops to €800.", note: "Pause me, change my limits or stop me for good, any time." },
    ],
    demoTry: "Try it: tap Approve",
    demoDeclined: "Declined. It won’t come back with it.",
    sample: "Sample",
    bullets: [
      "7 days of practice on virtual money, free",
      "It only trades the money you give it",
      "It never risks more than the limits you set",
    ] as const,
    faqTitle: "Questions people ask",
    faq: [
      ["What is it, exactly?", "A computer program that reads prices and news and follows your rules. It can be wrong. Every idea says what would prove it wrong and how much you could lose."],
      ["Who decides on each trade?", "You do. It can only suggest trades, or ask before each one. Trading on its own unlocks after 30 days within your limits, and only if you turn it on."],
      ["Can I lose more than I give it?", "No. It only trades the money in its own account, and negative balance protection means you never owe money. A sudden price jump can push one trade past its stop."],
      ["What about the rest of my money?", "It stays in your wallet. Autopilot can't reach it."],
      ["What does it cost?", "Autopilot has no fee, and practice is free. With real money you pay the usual trading costs: about €0.18 on a 0.03-lot EURUSD trade on a Raw account, the size a €10 limit usually allows."],
      ["How do I stop it?", "In one tap, any time. Pause stops new trades. Stop for good closes its trades and sends the money back to your wallet."],
    ] as const,
    cta: "Create your first Autopilot",
    /** The shorter first visit: one message, three lines, two buttons. The questions and the walk-through open on demand. */
    landing: {
      tag: "Autopilot",
      headline: "An AI that trades for you, by your rules",
      description: "Autopilot trades CFDs in the markets you pick and explains every trade in plain words. You decide how much it can risk.",
      /** One line each on a phone: the promise, who decides, the limit, the way out. */
      points: [
        "Practise 7 days on virtual money",
        "Asks you before every trade",
        "Never risks more than you allow",
        "Stop it in one tap, any time",
      ] as const,
      watch: "How it works",
      video: {
        title: "How it works",
        play: "Play",
        pause: "Pause",
        again: "Watch again",
      },
    },
  },

  setup: {
    title: "New Autopilot",
    close: "Close setup",
    jump: (n: number) => `Back to step ${n}`,
    leave: {
      title: "Exit setup?",
      body: "Save it as a draft and you'll pick up where you stopped next time you tap New Autopilot.",
      leave: "Save draft and exit",
      keep: "Continue setup",
      discard: "Discard and exit",
    },
    start: {
      title: "How do you want to start?",
      lead: "Practice runs on the same rules and real prices, with virtual money. You can move to real money later without setting it up again.",
      options: {
        demo: ["Practice first", "7 days on virtual money. Then you see the results and decide. Free."],
        live: ["Real money", "Moves from your wallet to an account only Autopilot uses."],
      },
      lockedLive: "Opens once you finish",
      checks: { verified: "the identity check", appropriate: "the CFD knowledge test", w8ben: "the W-8BEN form" },
      lockedHint: `Before anyone trades real money, ${BRAND} confirms their ID and asks a few questions on how CFDs work. Practice needs neither, so you can start it now.`,
      finishChecks: "Finish the checks",
      checksDone: "Checks done. Real money is open now.",
      liveWarning: "CFDs are complex. Most retail accounts lose money. Only use money you can afford to lose.",
    },
    next: "Continue",
    back: "Back",
    // A step opened from a row on the check page goes straight back to it.
    backToCheck: "Back to check",
    goal: {
      title: "What should it aim for?",
      lead: "The first answer matches your Appropriateness Test. Pick the one that fits you.",
      options: {
        steady: ["Grow my money steadily", "Fewer, longer trades. Smaller swings."],
        opportunities: ["Catch short-term moves", "More trades, when the setup is clear."],
        hedge: ["Protect positions I hold", "Trades that offset risk you already hold."],
        preserve: ["Keep what I have safe", "Avoid losing money above all."],
      } satisfies Record<Goal, readonly [string, string]>,
      conflictTitle: "Autopilot isn't a good fit for this goal",
      conflictBack: "Choose another goal",
      conflictContinue: "Continue anyway",
    },
    markets: {
      title: "What can it trade?",
      lead: `Everything ${BRAND} offers is traded as a CFD. Start with a few markets; you can add more later.`,
      selected: (n: number) => (n === 1 ? "1 market selected" : `${n} markets selected`),
      emptyHint: "Pick at least one market to continue. You can add or remove markets later.",
      w8Title: "US stocks need the W-8BEN form for real money",
      w8Body: "It's a US tax form, signed in the app in about 2 minutes. Sign it first, or remove US stocks for now. Practice works without it.",
      w8Remove: "Remove US stocks",
      w8Sign: "Sign W-8BEN",
      leverageNote: (x: number) => `Highest leverage in your selection: 1:${x}, the maximum for retail clients. Autopilot never goes above it.`,
    },
    risk: {
      title: "How much can it lose?",
      lead: "Set in euros, so you always know the worst case.",
      budget: "Money for Autopilot",
      budgetDemo: "Virtual money for practice",
      budgetHint: "Moved into a separate account. Autopilot can't touch the rest of your funds.",
      budgetHintLive: (w: string) => `Moved from your wallet (${w}) into a separate account. Autopilot can't touch the rest.`,
      budgetHintDemo: "Pick what you'd give it for real.",
      perTrade: "Most it can lose on one trade",
      floor: "Stop trading if the account drops to",
      layersTitle: "What you could lose",
      layersTitleDemo: "What this would mean with real money",
      floorLine: (b: number, f: number) => `Up to ${eur(b - f)}, then it closes all trades.`,
      guaranteed: (b: number) => `More in a price jump, never over ${eur(b)}.`,
      stopsAt: (f: number) => `Stops at ${eur(f)}`,
      setAside: "Lock in profits",
      setAsideHint: "Half of each new high goes to your wallet.",
      setAsideHintDemo: "Half of each new high is set aside, to show how it works.",
    },
    autonomy: {
      title: "Who presses the button?",
      lead: "The first option fits your experience. More freedom takes effect after 24 hours.",
      options: {
        suggest: ["Only suggests", "It finds trades; you place them."],
        ask: ["Asks before each trade", "It waits 60 seconds for your answer."],
        mandate: ["Trades on its own", "It trades within your limits and tells you right after."],
      } satisfies Record<Autonomy, readonly [string, string]>,
      locked: "Available after 30 days of trading within limits",
    },
    identity: {
      title: "Make it yours",
      lead: "Pick a name and a look. It changes nothing about how it trades.",
      character: "Shape",
      color: "Colour",
      name: "Name",
      nameHint: "Up to 16 characters.",
    },
    engage: {
      title: "Check and start",
      lead: "The rules it will follow. You can change them later.",
      meet: "Your Autopilot",
      lookSheet: "Make it yours",
      save: "Save",
      change: "Change",
      customize: "Customize",
      moneyRow: "Money",
      demoMoney: (b: number) => `${eur(b)} virtual, for 7 days`,
      liveMoney: (b: number) => `${eur(b)} of real money`,
      costRow: "Costs",
      costSub: { raw: "≈ €0.18 on a 0.03-lot trade", classic: "≈ €0.41 on a 0.03-lot trade" },
      fixFirst: "Before it can start",
      fix: "Fix",
      accountSheet: "Its trading account",
      nextTitle: "What happens next",
      nextDemo: [
        ["Today", "It starts watching your markets."],
        ["Usually within a day", "Its first trade idea, with the reasons."],
        ["Day 7", "You decide: real money, more practice or stop."],
      ] as const,
      nextLive: [
        ["Today", "The money moves into its own account."],
        ["Usually within a day", "Its first trade idea, with the reasons."],
        ["Every week", "A short summary of what it did."],
      ] as const,
      demo: "Practice",
      live: "Real money",
      recommended: "Recommended",
      demoHint: (b: number) => `For 7 days it trades ${eur(b)} of virtual money on a demo account, with the same rules and real prices. Then you see the results and decide.`,
      liveHint: (b: number) => `${eur(b)} moves from your wallet into a new trading account that only Autopilot uses.`,
      accountTitle: "Its trading account",
      demoAccount: "MetaTrader 5 · demo",
      liveAccount: "MetaTrader 5 · new account",
      rawExample: "≈ €0.18 commission and spread",
      classicExample: "≈ €0.41 in the spread",
      accountHint: `Raw is cheaper for an assistant that trades often. The account appears under Accounts in the ${BRAND} app, and you can watch every trade in MetaTrader 5.`,
      from: "From",
      wallet: "Wallet",
      mandateLabel: "Its rules",
      says: (name: string) => `${name} repeats your rules`,
      hold: "Hold to start",
      holding: "Keep holding…",
      tapConfirm: "Start Autopilot",
    },
  },

  autopilot: {
    running: "Trading",
    paused: "Paused",
    stopped: "Stopped",
    practice: "Practice",
    live: "Real money",
    equity: "Account balance",
    sinceStart: "Since start",
    limits: "Rules",
    perTrade: "Most it can lose per trade",
    floor: "Stops if the account drops to",
    activity: "Activity",
    pause: "Pause",
    resume: "Resume",
    engagedTitle: "Autopilot is on",
    add: "New Autopilot",
  },

  demo: {
    title: "Demo controller",
    lead: "Jump to any moment of the story. This list opens each time you tap My Profile, and when you press and hold your name on Trading.",
    // The way in for reviewers who don't know the long-press: a row on My Profile.
    profileGroup: "This prototype",
    profileRow: "Jump to any moment",
    profileSub: "A request waiting, a margin call, back after a few days and 12 more",
  },
};

const LIST = (ids: string[]) => {
  const s = ids.map(symbolOf);
  return s.length > 1 ? `${s.slice(0, -1).join(", ")} and ${s.at(-1)}` : s.join("");
};

/** The Autopilot's first words after engaging. */
export function describeMandateShort(m: Mandate): string {
  const what: Record<Autonomy, string> = {
    suggest: "I'll suggest trades for you to place.",
    ask: "I'll ask you before every trade.",
    mandate: "I'll tell you right after each trade.",
  };
  return `I'm watching ${LIST(m.instruments)}. ${what[m.autonomy]} No trade fits my plan yet.`;
}
