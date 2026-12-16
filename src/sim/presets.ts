import { defaultMandate } from "@/domain/mandate";
import { MOCK_PROFILE } from "@/domain/profile";
import { atlas, at, history, shiftTradingDays } from "./fixtures";
import { defaultOwnRules } from "@/domain/ownRules";
import { formatMoney } from "@/domain/money";
import { closedTrade, openTrade, planFor } from "./tradeMath";
import type { AppState, Autopilot, PresetName } from "./types";
import { BRAND } from "@/content/brand";

const base = (): AppState => ({
  profile: MOCK_PROFILE,
  wallet: MOCK_PROFILE.walletBalance,
  autopilots: [],
  seenAutopilotTab: false,
  seenCoachMark: false,
  draft: null,
});

export function initialState(preset: PresetName, nowIso = new Date().toISOString()): AppState {
  const now = Date.parse(nowIso);
  const m = defaultMandate(MOCK_PROFILE);
  const atlasAp = atlas(
    now,
    { name: "Atlas", avatar: { character: 0, color: 0 }, explain: "detailed", notify: "trades" },
    // The client's own rules: hold for a few days, and once a trade is up by what it risks, move its stop to the entry price.
    { ...m, mode: "live", own: { ...defaultOwnRules(m.goal), hold: "days", breakeven: true } },
  );

  switch (preset) {
    case "one":
      return { ...base(), seenAutopilotTab: true, seenCoachMark: true, wallet: 2450 - 1000 + 23.1, autopilots: [atlasAp] };

    case "several": {
      const nova = history(
        "ap2",
        now,
        { name: "Nova", avatar: { character: 4, color: 6 }, explain: "brief", notify: "important" },
        { ...m, mode: "demo", budget: 2000, floor: 1600, riskPerTrade: 20, instruments: ["EURUSD", "XAUUSD", "US500"], own: { ...defaultOwnRules(m.goal), trail: true } },
        [["XAUUSD", "buy", 31.2, 12, "trail"], ["US500", "buy", -19.4, 10, "stop"], ["EURUSD", "sell", 24.6, 8, "target"], ["XAUUSD", "buy", 38.9, 6, "target"], ["US500", "sell", -19.7, 4, "stop"], ["EURUSD", "buy", 28.4, 3, "trail"], ["XAUUSD", "sell", 28.4, 1, "target"]],
        { equity: 2112.4 },
        [
          { id: "n-f1", at: at(now, 1, 16, 0), kind: "trade", voice: true, text: "Closed gold +€28.40.", tradeId: "ap2-t7" },
          { id: "n-f2", at: at(now, 2, 12, 0), kind: "quiet", voice: true, text: "Waited. Nothing fit." },
          { id: "n-f3", at: at(now, 14, 9, 0), kind: "engaged", voice: false, text: "You started it on practice money." },
        ],
      );
      const rex = history(
        "ap3",
        now,
        { name: "Rex", avatar: { character: 1, color: 5 }, explain: "detailed", notify: "all" },
        { ...m, mode: "live", budget: 500, floor: 400, riskPerTrade: 20, instruments: ["GBPUSD", "USDJPY"], autonomy: "suggest" },
        [["GBPUSD", "sell", 14.2, 9, "target"], ["USDJPY", "sell", -19.6, 7, "stop"], ["GBPUSD", "buy", -19.8, 5, "stop"], ["USDJPY", "sell", 2.4, 4, "idea"], ["GBPUSD", "sell", -19.3, 3, "stop"], ["USDJPY", "sell", -19.2, 2, "stop"]],
        {
          equity: 438.7,
          status: "paused",
          statusNote: "It lost €61.30, more than the 10% you allow before it hands control back. From now on it only suggests trades; you decide.",
          createdAt: at(now, 10, 9, 0),
        },
        [
          { id: "r-f1", at: at(now, 2, 15, 40), kind: "note", voice: true, text: "I've paused myself: I'm down €61.30 since you started me, past your 10% limit. From now on I only suggest trades. Review my last trades before you resume me." },
          { id: "r-f2", at: at(now, 2, 15, 10), kind: "trade", voice: true, text: "Closed USDJPY at a loss of €19.20. Within plan, but the fourth loss in five trades.", tradeId: "ap3-t6" },
          { id: "r-f3", at: at(now, 10, 9, 0), kind: "engaged", voice: false, text: "You started it with €500 from your wallet." },
        ],
      );
      return {
        ...base(),
        seenAutopilotTab: true,
        seenCoachMark: true,
        wallet: 2450 - 1000 - 500 + 23.1,
        autopilots: [atlasAp, nova, rex],
      };
    }

    case "rejected":
      // Same as "one", but the market will reject the order you approve.
      return { ...initialState("one", nowIso), failNextOrder: true };

    case "stuck":
      return { ...base(), seenAutopilotTab: true, seenCoachMark: true, wallet: 2450 - 1000 + 23.1, autopilots: [stuck(atlasAp, now)] };

    case "margin":
      return { ...base(), seenAutopilotTab: true, seenCoachMark: true, wallet: 2450 - 1000 + 23.1, autopilots: [marginCall(atlasAp, now)] };

    case "unverified": {
      // New to the broker: practice is open to everyone, real money waits for the checks.
      const s = initialState("several", nowIso);
      return {
        ...s,
        profile: { ...s.profile, verified: false, appropriate: false },
        autopilots: s.autopilots.map((a) => (a.id === "ap2" ? { ...a, mandate: { ...a.mandate, instruments: [...a.mandate.instruments, "AAPL"] } } : a)),
      };
    }

    case "calm": {
      // One Autopilot on a quiet day: nothing waiting for an answer.
      const s = initialState("one", nowIso);
      return {
        ...s,
        autopilots: s.autopilots.map((a) => ({ ...a, request: undefined, feed: a.feed.filter((f) => f.kind !== "request") })),
      };
    }

    case "quick": {
      const s = initialState("one", nowIso);
      return { ...s, autopilots: s.autopilots.map((a) => ({ ...a, quickApprovals: 3 })) };
    }

    case "halted": {
      const s = initialState("several", nowIso);
      const at0 = at(now, 0, 14, 32);
      return {
        ...s,
        halt: { at: at0, reason: "Spreads are ten times the usual.", nextCheck: "15:30" },
        autopilots: s.autopilots.map((a) => ({
          ...a,
          request: undefined,
          feed: [
            { id: `${a.id}-halt`, at: at0, kind: "note" as const, voice: false, text: `${BRAND} paused all Autopilots in an extreme market. Open trades keep their stops.` },
            ...a.feed.filter((f) => f.kind !== "request"),
          ],
        })),
      };
    }

    case "update": {
      const s = initialState("one", nowIso);
      const at0 = at(now, 0, 7, 0);
      return {
        ...s,
        autopilots: s.autopilots.map((a) => ({
          ...a,
          // About the update alone: no trade waiting for an answer on the same screen.
          request: undefined,
          incident: {
            kind: "modelUpdate",
            at: at0,
            from: "2.3",
            to: "2.4",
            askFor: 5,
            changes: [
              "Waits 60 minutes after a central-bank decision, not 30.",
              "Skips EURUSD and GBPUSD above a 0.8-pip spread, not 1.0.",
            ],
          },
          feed: [
            { id: `${a.id}-upd`, at: at0, kind: "note" as const, voice: true, text: `${BRAND} updated me to version 2.4 overnight. Your rules are the same. I'm a little stricter about news and spreads now.` },
            ...a.feed.filter((f) => f.kind !== "request"),
          ].sort((x, y) => y.at.localeCompare(x.at)),
        })),
      };
    }

    case "away":
      return { ...base(), seenAutopilotTab: true, seenCoachMark: true, wallet: 2450 - 1000 + 23.1, autopilots: [away(atlasAp, now)] };

    case "closed": {
      // The story needs a weekend: its history ends on Friday evening, and the client stops it on Saturday.
      const sat = lastSaturday(now, 10, 12);
      const fri = sat - 13 * 3_600_000 - 12 * 60_000; // Friday 21:00, before forex closes at 23:00
      const ap = atlas(
        fri,
        { name: "Atlas", avatar: { character: 0, color: 0 }, explain: "detailed", notify: "trades" },
        { ...m, mode: "live", own: { ...defaultOwnRules(m.goal), hold: "days", breakeven: true } },
      );
      return { ...base(), seenAutopilotTab: true, seenCoachMark: true, wallet: 2450 - 1000 + 23.1, autopilots: [EDGE.closed(ap, sat)] };
    }
    case "partial":
    case "offline":
      return { ...base(), seenAutopilotTab: true, seenCoachMark: true, wallet: 2450 - 1000 + 23.1, autopilots: [EDGE[preset](atlasAp, now)] };

    case "fresh":
    default:
      return base();
  }
}

const shift = (iso: string | undefined, days: number) => (iso ? shiftTradingDays(iso, days) : iso);

/** The most recent Saturday at hh:mm that is not in the future. */
function lastSaturday(now: number, hour: number, min: number): number {
  const d = new Date(now);
  d.setDate(d.getDate() - ((d.getDay() + 1) % 7));
  d.setHours(hour, min, 0, 0);
  if (d.getTime() > now) d.setDate(d.getDate() - 7);
  return d.getTime();
}

/** Atlas, five days without a trade: every setup it found needed more than the client allows. */
function stuck(a: Autopilot, now: number): Autopilot {
  const trades = a.trades.filter((t) => t.closedAt).map((t) => ({ ...t, openedAt: shift(t.openedAt, 5)!, closedAt: shift(t.closedAt, 5) }));
  const skipped = [
    { id: "s1", at: at(now, 0, 9, 40), instrument: "XAUUSD", side: "buy" as const, needed: 21, reason: "Even the smallest trade, 0.01 lot, would risk €21." },
    { id: "s2", at: at(now, 1, 14, 5), instrument: "XAUUSD", side: "sell" as const, needed: 17, reason: "0.01 lot would risk €17." },
    { id: "s3", at: at(now, 2, 4, 50), instrument: "USDJPY", side: "buy" as const, reason: "Spread 2.1 pips before the Bank of Japan. My limit is 0.8." },
    { id: "s4", at: at(now, 4, 14, 10), instrument: "EURUSD", side: "sell" as const, reason: "Too close to the 14:30 US inflation data." },
  ];
  return {
    ...a,
    equity: Math.round((a.mandate.budget - a.setAside + trades.reduce((x, t) => x + t.pnl, 0)) * 100) / 100,
    trades,
    request: undefined,
    mandate: { ...a.mandate, instruments: [...a.mandate.instruments, "XAUUSD"] },
    incident: { kind: "cantAct", at: at(now, 0, 9, 41), days: 5, skipped },
    feed: [
      { id: "st-f0", at: at(now, 0, 9, 41), kind: "note", voice: true, text: "No trade for 5 days. None of the four setups I found fit your rules, so I let them go. Waiting is part of the plan." },
      ...skipped.map((k) => ({ id: `st-${k.id}`, at: k.at, kind: "skip" as const, voice: true, text: `Skipped ${k.instrument}: ${k.reason}` })),
      ...a.feed.filter((f) => f.kind === "engaged"),
    ],
  };
}

/** Atlas after a margin change on pound pairs: it closed one trade itself, well before the broker's 100% margin call. */
function marginCall(a: Autopilot, now: number): Autopilot {
  const closed = a.trades.filter((t) => t.closedAt);
  // 0.05 lot with a stop 22 pips away risks under €10; the 80-pip gap past it lost €34.20.
  const size = { lots: 0.05, stopDistance: 0.0022 };
  const gbp = closedTrade({ id: "atlas-m1", instrument: "GBPUSD", side: "buy", pnl: -34.2, openedAt: at(now, 1, 10, 15), closedAt: at(now, 0, 7, 2), reason: "margin", ...size }, a.mandate);
  const eur = openTrade({ id: "atlas-m2", instrument: "EURUSD", side: "buy", pnl: -6.1, openedAt: at(now, 1, 11, 30), ...size }, a.mandate);
  const trades = [...closed, gbp, eur];
  const equity = Math.round((a.mandate.budget - a.setAside + trades.reduce((x, t) => x + t.pnl, 0)) * 100) / 100;
  // Margin per 0.05 lot at the broker's retail leverage: EURUSD 1:30 ≈ €166.67; GBPUSD raised to 1:10 ≈ €585.
  const eurMargin = 166.67;
  const gbpMargin = 585;
  return {
    ...a,
    equity,
    trades,
    request: undefined,
    incident: {
      kind: "margin",
      at: at(now, 0, 7, 2),
      cause: `GBPUSD opened about 80 pips lower after the UK vote, past my stop: −€34.20 instead of the planned ${formatMoney(gbp.why.atRisk)}.`,
      levelBefore: Math.round((equity / (eurMargin + gbpMargin)) * 100),
      levelAfter: Math.round((equity / eurMargin) * 100),
      marginAfter: eurMargin,
      closedTradeId: gbp.id,
      change: "Until markets calm: no pound pairs, and nothing held over a vote or weekend.",
    },
    feed: [
      { id: "mc-f0", at: at(now, 0, 7, 2), kind: "note", voice: true, text: "A loss pushed the margin level down to " + Math.round((equity / (eurMargin + gbpMargin)) * 100) + "%. I closed GBPUSD at −€34.20, so it's back above 500%. " + BRAND + "'s margin call is at 100%; I act at 150%." },
      { id: "mc-f1", at: at(now, 0, 7, 2), kind: "trade", voice: true, text: "Closed GBPUSD at −€34.20, the first price after it gapped past the stop, to free margin.", tradeId: gbp.id },
      ...a.feed.filter((f) => f.kind !== "request" && f.tradeId !== a.trades.find((t) => !t.closedAt)?.id),
    ],
  };
}

/**
 * The client last opened Atlas on Thursday evening. Since then it closed two trades, let one idea expire,
 * and opened EURUSD this morning after they approved it from a notification, without opening the app.
 */
function away(a: Autopilot, now: number): Autopilot {
  return {
    ...a,
    request: undefined,
    seenAt: at(now, 3, 18, 30),
    feed: [
      ...a.feed
        .filter((f) => f.kind !== "request")
        .map((f) => (f.id === "a-f1" ? { ...f, text: `Bought EURUSD: you approved it from a notification at 08:44. ${formatMoney(a.trades.find((t) => !t.closedAt)?.why.atRisk ?? 0)} at risk.` } : f)),
      { id: "aw-f1", at: at(now, 1, 10, 2), kind: "note" as const, voice: true, text: "My USDJPY plan expired: you didn't answer within 60 seconds and the price has moved on. I don't retry at a worse price." },
    ].sort((x, y) => y.at.localeCompare(x.at)),
  };
}

/** Edge cases a real launch meets. Each starts from Atlas, three weeks in. */
const EDGE: Record<"closed" | "partial" | "offline", (a: Autopilot, now: number) => Autopilot> = {
  closed: (a, now) => {
    const open = a.trades.find((t) => !t.closedAt)!;
    return {
      ...a,
      status: "stopped",
      stoppedAt: new Date(now).toISOString(),
      request: undefined,
      incident: { kind: "marketClosed", at: new Date(now).toISOString(), opensAt: "Sunday 23:05", queued: `Close ${open.instrument} at the first price` },
      feed: [
        { id: "mk-f0", at: new Date(now).toISOString(), kind: "note", voice: true, text: `Forex is closed until Sunday 23:05. I'll close ${open.instrument} at the first price then. Its stop stays in place.` },
        { id: "mk-f1", at: new Date(now).toISOString(), kind: "you", voice: false, text: `You stopped it. Forex is closed, so ${open.instrument} closes when it opens.` },
        ...a.feed.filter((f) => f.kind !== "request"),
      ],
    };
  },
  partial: (a, now) => {
    // The plan was sized to the limit; only part of it filled at the approved price.
    const asked = planFor("USDJPY", "buy", a.mandate, { filled: false });
    const filled = Math.round(asked.lots * 0.6 * 100) / 100;
    const t = openTrade({ id: "atlas-p1", instrument: "USDJPY", side: "buy", pnl: 0, openedAt: at(now, 0, 9, 30), lots: filled }, a.mandate);
    const tr = { ...t, pnl: -t.costs, costs: t.costs, mark: t.entry };
    return {
      ...a,
      request: undefined,
      trades: [...a.trades, tr],
      equity: Math.round((a.equity + tr.pnl) * 100) / 100,
      incident: { kind: "partialFill", at: at(now, 0, 9, 30), tradeId: t.id, asked: asked.lots, filled },
      feed: [
        { id: "pf-f0", at: at(now, 0, 9, 30), kind: "trade", voice: true, text: `Bought USDJPY, but only ${filled.toFixed(2)} of ${asked.lots.toFixed(2)} lot filled at the price you approved. ${formatMoney(t.why.atRisk)} at risk instead of ${formatMoney(asked.why.atRisk)}. I won't buy the rest at a worse price.`, tradeId: t.id },
        { id: "pf-f1", at: at(now, 0, 9, 30), kind: "you", voice: false, text: `You approved USDJPY ${asked.lots.toFixed(2)} lot. ${filled.toFixed(2)} filled.` },
        ...a.feed.filter((f) => f.kind !== "request"),
      ],
    };
  },
  offline: (a, now) => ({
    ...a,
    request: undefined,
    incident: { kind: "offline", at: at(now, 0, 14, 9), since: "14:02" },
    feed: [
      { id: "of-f0", at: at(now, 0, 14, 9), kind: "note", voice: true, text: `I can't reach MetaTrader 5 since 14:02, so I'm not opening anything. Your EURUSD stop sits on ${BRAND}'s server and still works.` },
      ...a.feed.filter((f) => f.kind !== "request"),
    ],
  }),
};

export const PRESETS: { name: PresetName; label: string; hint: string; route: string }[] = [
  { name: "fresh", label: "Fresh start", hint: "First launch: the new tab, no Autopilots yet.", route: "/" },
  { name: "one", label: "One Autopilot, three weeks in", hint: "Atlas trades Live. A request is waiting for you.", route: "/autopilot/ap1" },
  { name: "calm", label: "One Autopilot, a quiet day", hint: "Atlas trades Live. Nothing is waiting for you.", route: "/autopilot" },
  { name: "several", label: "Several Autopilots", hint: "Atlas (real money), Nova (practice) and Rex, which paused itself after losses.", route: "/autopilot" },
  { name: "stuck", label: "Failure: can't act within limits", hint: "Five days without a trade: every setup needed more risk than allowed.", route: "/autopilot/ap1" },
  { name: "rejected", label: "Failure: order rejected", hint: "Approve the request: the market rejects the order.", route: "/autopilot/ap1" },
  { name: "margin", label: "Failure: margin call", hint: `A gap loss pushed margin down; Atlas closed a trade before ${BRAND}'s margin call.`, route: "/autopilot/ap1" },
  { name: "unverified", label: "Not verified yet", hint: "Nova finished practice, but real money needs your ID, the test and a W-8BEN for Apple.", route: "/autopilot/ap2" },
  { name: "quick", label: "Approving without reading", hint: "Three OKs in under 3 seconds each: it asks if you're reading.", route: "/autopilot/ap1" },
  { name: "halted", label: `${BRAND} pauses everything`, hint: `Extreme market: ${BRAND} stops every Autopilot at once and says why.`, route: "/autopilot" },
  { name: "update", label: "A new version of the AI", hint: `${BRAND} updated the model: what changed, and why your rules didn't.`, route: "/autopilot/ap1" },
  { name: "away", label: "Back after a few days", hint: "What Atlas did while you were away, and its weekly summary.", route: "/autopilot/ap1" },
  { name: "closed", label: "Edge case: market closed", hint: "You stop Atlas on Saturday; its open trade closes when forex opens.", route: "/autopilot/ap1" },
  { name: "partial", label: "Edge case: part filled", hint: "Only 0.04 of 0.06 lot filled at your price; it won't chase the rest.", route: "/autopilot/ap1" },
  { name: "offline", label: "Edge case: can't reach the market", hint: "MetaTrader 5 is unreachable; nothing new opens, stops still work.", route: "/autopilot/ap1" },
];
