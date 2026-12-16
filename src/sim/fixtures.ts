/**
 * Deterministic, believable histories for the demo presets.
 * Dates are relative to "now" so the story always reads as recent.
 */
import type { Identity } from "@/domain/identity";
import type { Mandate } from "@/domain/mandate";
import { defaultOwnRules } from "@/domain/ownRules";
import { formatMoney } from "@/domain/money";
import { closedTrade, openTrade, planFor } from "./tradeMath";
import type { Autopilot, ExitReason, FeedItem, Trade, TradeRequest } from "./types";

/**
 * Counts back in trading days: forex is closed from Friday night to Sunday night,
 * so a fixture never shows a trade on a Saturday. Day 0 is today, whatever day it is.
 */
function tradingDaysBack(from: Date, days: number): Date {
  const d = new Date(from);
  for (let left = days; left > 0; ) {
    d.setDate(d.getDate() - 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) left--;
  }
  return d;
}

const at = (now: number, daysAgo: number, hour = 10, min = 0) => {
  const d = tradingDaysBack(new Date(now), daysAgo);
  d.setHours(hour, min, 0, 0);
  return d.toISOString();
};

/** The same moment, n trading days earlier. */
export const shiftTradingDays = (iso: string, days: number) => {
  const d = new Date(iso);
  const t = tradingDaysBack(d, days);
  t.setHours(d.getHours(), d.getMinutes(), 0, 0);
  return t.toISOString();
};

/** Trades open the trading day before they close, after 15:30; never over a weekend, so a Monday trade opens that morning. */
function openBefore(closedAt: string): string {
  const prev = new Date(shiftTradingDays(closedAt, 1));
  const close = new Date(closedAt);
  if ((close.getTime() - prev.getTime()) / 86_400_000 > 1.5) {
    close.setHours(8, 30, 0, 0);
    return close.toISOString();
  }
  prev.setHours(15, 30, 0, 0);
  return prev.toISOString();
}

/** Small steps so trades on different days fill at different prices. */
const STEP: Record<string, number> = { EURUSD: 0.0004, GBPUSD: 0.0004, USDJPY: 0.04, XAUUSD: 1.5, US500: 3 };

type Row = [instrument: string, side: "buy" | "sell", pnl: number, daysAgo: number, reason: ExitReason, review?: string];

/** Same-day trades (the "close by the end of the day" rule) open that morning; the others the day before. */
function tradesFrom(rows: Row[], now: number, m: Mandate, prefix: string): Trade[] {
  const sameDay = (m.own ?? defaultOwnRules(m.goal)).hold === "day";
  return rows.map(([instrument, side, pnl, daysAgo, reason, review], i) => {
    const closedAt = at(now, daysAgo, 15, 10);
    const openedAt = sameDay ? at(now, daysAgo, 9 + (i % 3), 20) : openBefore(closedAt);
    return closedTrade(
      { id: `${prefix}-t${i + 1}`, instrument, side, pnl, openedAt, closedAt, reason, review, offset: (STEP[instrument] ?? 0) * (((i * 3) % 5) - 2) },
      m,
    );
  });
}

const LOSS_REVIEW =
  "Within plan: the stop held at −€9.60, after the Bank of England comments. Nothing changes yet. If 3 of my next 5 GBPUSD setups fail, I stop trading it and ask you.";

/* ── Atlas: Live, three weeks in, a mixed but honest record ── */
const ATLAS_ROWS: Row[] = [
  ["EURUSD", "buy", 8.2, 14, "idea"], ["GBPUSD", "sell", -9.7, 13, "stop"], ["USDJPY", "buy", 12.1, 12, "target"], ["EURUSD", "sell", 6.4, 11, "idea"],
  ["EURUSD", "buy", -9.9, 10, "stop"], ["GBPUSD", "buy", -9.8, 9, "stop"], ["USDJPY", "sell", -9.6, 8, "stop"], ["EURUSD", "buy", 14.3, 7, "target"],
  ["GBPUSD", "sell", 11.6, 6, "idea"], ["USDJPY", "buy", 7.2, 5, "idea"], ["EURUSD", "sell", -9.4, 4, "stop"], ["GBPUSD", "buy", 15.8, 3, "target"],
  ["EURUSD", "buy", 21.8, 2, "target"], ["GBPUSD", "sell", -9.6, 1, "stop", LOSS_REVIEW],
];

export function atlas(now: number, identity: Identity, mandate: Mandate): Autopilot {
  // Three winners this week the client marked "closed too early": the weekly summary drafts a rule from the pattern.
  const trades = tradesFrom(ATLAS_ROWS, now, mandate, "atlas").map((t) =>
    ["atlas-t10", "atlas-t12", "atlas-t13"].includes(t.id)
      ? { ...t, notes: [{ id: `${t.id}-n1`, at: t.closedAt!, reaction: "early" as const, reply: "Noted. One early exit can be luck. If it keeps happening, I'll suggest a rule in your weekly summary." }] }
      : t,
  );
  const open = openTrade({ id: "atlas-open-t1", instrument: "EURUSD", side: "buy", pnl: 6.8, openedAt: at(now, 0, 8, 45) }, mandate);
  const plan = planFor("USDJPY", "buy", mandate, { filled: false });
  const request: TradeRequest = {
    id: "atlas-r1",
    instrument: "USDJPY",
    side: "buy",
    lots: plan.lots,
    createdAt: new Date(now).toISOString(),
    ttl: 60,
    plan: plan.plan,
    why: plan.why,
  };
  const feed: FeedItem[] = [
    { id: "a-f0", at: request.createdAt, kind: "request", voice: true, text: "I'm planning to buy USDJPY. It needs your approval." },
    { id: "a-f1", at: open.openedAt, kind: "trade", voice: true, text: `Bought EURUSD after you approved it. ${formatMoney(open.why.atRisk)} at risk.`, tradeId: open.id },
    { id: "a-f2", at: at(now, 1, 15, 10), kind: "trade", voice: true, text: "GBPUSD hit its stop: −€9.60.", tradeId: "atlas-t14" },
    { id: "a-f3", at: at(now, 0, 7, 40), kind: "skip", voice: true, text: "Skipped GBPUSD: the spread was 2.4 pips before London opened, my limit is 1.0." },
    { id: "a-f4", at: at(now, 2, 15, 10), kind: "trade", voice: true, text: "EURUSD hit its target: +€21.80. €10.90 went to your wallet.", tradeId: "atlas-t13" },
    { id: "a-f5", at: at(now, 4, 18, 0), kind: "quiet", voice: true, text: "Nothing new fit my plan today, so I waited." },
    { id: "a-f6", at: at(now, 6, 13, 55), kind: "note", voice: true, text: "No new trades 14:00–15:00, around the US jobs report." },
    { id: "a-f7", at: at(now, 3, 15, 10), kind: "trade", voice: true, text: "GBPUSD hit its target: +€15.80.", tradeId: "atlas-t12" },
    { id: "a-f8", at: at(now, 15, 9, 0), kind: "engaged", voice: false, text: "You started it with €1,000 from your wallet." },
  ];
  return {
    id: "ap1",
    identity,
    mandate,
    version: 1,
    status: "running",
    equity: 1023.1,
    setAside: 23.1,
    createdAt: at(now, 15, 9, 0),
    equityCurve: [],
    trades: [...trades, open],
    request,
    feed: feed.sort((x, y) => y.at.localeCompare(x.at)),
  };
}

/* ── Generic history for the other presets ── */
export function history(
  id: string,
  now: number,
  identity: Identity,
  mandate: Mandate,
  rows: Row[],
  extra: Partial<Autopilot> & { equity: number },
  feed: FeedItem[],
): Autopilot {
  return {
    id,
    identity,
    mandate,
    version: 1,
    status: "running",
    setAside: 0,
    createdAt: at(now, 14, 9, 0),
    equityCurve: [],
    trades: tradesFrom(rows, now, mandate, id),
    feed,
    ...extra,
  };
}

export { at, type Row };
