/**
 * One trade from plan to close, with numbers that add up:
 * the size comes from the limit and the distance to the stop; the result is the price move − costs + overnight.
 * Each closed trade says which rule closed it. Used by the demo histories and by approving a request.
 */
import { symbolOf } from "@/domain/instruments";
import type { Mandate } from "@/domain/mandate";
import { formatMoney } from "@/domain/money";
import { defaultOwnRules, type OwnRules } from "@/domain/ownRules";
import { eurPerUnit, formatPrice, moveValue, riskAt, round2, roundPrice, sizeFor, tradeCost } from "@/domain/pricing";
import type { ExitReason, Plan, StopMove, Trade, WhyCard } from "./types";
import { BRAND } from "@/content/brand";

type Side = "buy" | "sell";
type Setup = { entry: number; stop: number; reason: string; wrong: (stop: string) => string };

/** Each market's setup, both ways: the level it trades from, the stop just past it, the reason, what would prove it wrong. */
const SETUPS: Record<string, Record<Side, Setup>> = {
  EURUSD: {
    buy: { entry: 1.1662, stop: 1.1628, reason: "the euro held above 1.1650 for the third time this week while US yields eased", wrong: (s) => `EURUSD closes an hour below ${s}` },
    sell: { entry: 1.1688, stop: 1.1722, reason: "the euro was turned back at 1.1700 twice as US yields rose", wrong: (s) => `EURUSD closes an hour above ${s}` },
  },
  GBPUSD: {
    buy: { entry: 1.3296, stop: 1.3262, reason: "the pound held 1.3280 after strong UK wage data", wrong: (s) => `GBPUSD closes an hour below ${s}` },
    sell: { entry: 1.3314, stop: 1.3352, reason: "the pound was rejected at 1.3340 twice after softer UK data", wrong: (s) => `GBPUSD trades back above ${s}` },
  },
  USDJPY: {
    buy: { entry: 155.22, stop: 154.95, reason: "the dollar bounced off 155.00 with the rate gap to Japan unchanged", wrong: (s) => `USDJPY closes below ${s}` },
    sell: { entry: 155.78, stop: 156.08, reason: "the dollar failed at 156.00 as Japan warned about the weak yen", wrong: (s) => `USDJPY closes above ${s}` },
  },
  XAUUSD: {
    buy: { entry: 4218, stop: 4201, reason: "gold held 4,210 after the US data", wrong: (s) => `gold closes below ${s}` },
    sell: { entry: 4238, stop: 4255, reason: "gold was turned back at 4,250 as the dollar firmed", wrong: (s) => `gold closes above ${s}` },
  },
  US500: {
    buy: { entry: 6812, stop: 6784, reason: "the index held 6,800 into the US open", wrong: (s) => `the index closes below ${s}` },
    sell: { entry: 6838, stop: 6862, reason: "the index failed at 6,850 as yields rose", wrong: (s) => `the index closes above ${s}` },
  },
};

/**
 * Overnight financing per lot per night, in €. Approximate: the broker publishes live swaps on its
 * spreads-and-swaps page and they change daily. Buying the higher-rate currency earns, selling it pays.
 */
const SWAP: Record<string, Record<Side, number>> = {
  EURUSD: { buy: -6, sell: 2.4 },
  GBPUSD: { buy: -2.6, sell: 0.4 },
  USDJPY: { buy: 9, sell: -16 },
  XAUUSD: { buy: -45, sell: 22 },
  US500: { buy: -0.5, sell: 0.2 },
};

const dirOf = (side: Side) => (side === "buy" ? 1 : -1);
const rulesOf = (m: Mandate): OwnRules => m.own ?? defaultOwnRules(m.goal);

const HOLD_TEXT = { day: "If neither is hit, I close it by the end of the day.", days: "If neither is hit in 3 days, I close it.", weeks: "I can hold it for weeks if the idea still holds." } as const;

export type PlanOptions = {
  filled?: boolean;
  /** Shifts the setup up or down, so trades on different days have different prices. */
  offset?: number;
  /** A size set elsewhere (a partial fill, an older trade); otherwise sized from the limit. */
  lots?: number;
  /** A stop distance other than the setup's. */
  stopDistance?: number;
};

/** A plan before the order goes in: size from the limit, stop past the level, target at twice the risk. */
export function planFor(instrument: string, side: Side, m: Mandate, o: PlanOptions = {}): { lots: number; plan: Plan; why: WhyCard } {
  const s = (SETUPS[instrument] ?? SETUPS.EURUSD)[side];
  const d = dirOf(side);
  const entry = roundPrice(instrument, s.entry + (o.offset ?? 0));
  const dist = o.stopDistance ?? Math.abs(s.entry - s.stop);
  const lots = o.lots ?? Math.max(0.01, sizeFor(instrument, dist, m.riskPerTrade, m.account ?? "raw"));
  const plan: Plan = { entry, stop: roundPrice(instrument, entry - d * dist), target: roundPrice(instrument, entry + d * dist * 2) };
  return { lots, plan, why: whyText(instrument, side, lots, plan, m, o.filled ?? true) };
}

function whyText(instrument: string, side: Side, lots: number, plan: Plan, m: Mandate, filled: boolean): WhyCard {
  const s = (SETUPS[instrument] ?? SETUPS.EURUSD)[side];
  const atRisk = riskAt(instrument, lots, Math.abs(plan.entry - plan.stop), m.account ?? "raw");
  const point = 10 ** -decimals(instrument);
  return {
    what: `${side === "buy" ? "Buy" : "Sell"} ${symbolOf(instrument)}, ${lots.toFixed(2)} lot`,
    // Before the order is filled it is a plan, so it speaks in the future tense.
    why: filled ? `I ${side === "buy" ? "bought" : "sold"} because ${s.reason}.` : `I want to ${side} because ${s.reason}.`,
    atRisk,
    exitPlan: exitPlanText(instrument, plan, atRisk, rulesOf(m)),
    wrongIf: `If ${s.wrong(formatPrice(instrument, plan.stop))}, this idea is wrong and I exit.`,
    receipt: filled
      ? {
          // One point worse than the signal: the usual slippage on a market order.
          signal: formatPrice(instrument, plan.entry - dirOf(side) * point),
          fill: formatPrice(instrument, plan.entry),
          slippage: round2(eurPerUnit(instrument, lots) * point),
          orderId: `AP-${instrument.slice(0, 2)}${(Math.abs(hash(instrument + plan.entry + lots)) % 90000) + 10000}`,
        }
      : undefined,
  };
}

function exitPlanText(instrument: string, plan: Plan, atRisk: number, r: OwnRules): string {
  const parts = [`Target ${formatPrice(instrument, plan.target)}, stop ${formatPrice(instrument, plan.stop)}. Both sit on ${BRAND}'s server and work with your phone off.`];
  if (r.breakeven) parts.push(`Once it's up ${formatMoney(atRisk)}, the stop moves to break-even.`);
  if (r.trail) parts.push("As the price moves my way, the stop follows it.");
  parts.push(HOLD_TEXT[r.hold]);
  return parts.join(" ");
}

const decimals = (instrument: string) => formatPrice(instrument, 1).split(".")[1]?.length ?? 0;

export type ClosedRow = {
  id: string;
  instrument: string;
  side: Side;
  pnl: number;
  openedAt: string;
  closedAt: string;
  reason: ExitReason;
  offset?: number;
  lots?: number;
  stopDistance?: number;
  review?: string;
};

/**
 * A closed trade whose result is `pnl`: the exit price is worked back from it, so the price move,
 * costs and overnight add up to the result to the cent. The stop and target follow the reason it closed.
 */
export function closedTrade(row: ClosedRow, m: Mandate): Trade {
  const t = closedAtSize(row, m);
  // A loss at the stop must fit the limit with the costs; overnight can push it over, so one step smaller.
  if (row.reason === "stop" && !row.lots && t.why.atRisk > m.riskPerTrade && t.lots > 0.01) return closedAtSize({ ...row, lots: round2(t.lots - 0.01) }, m);
  return t;
}

function closedAtSize(row: ClosedRow, m: Mandate): Trade {
  const { instrument, side } = row;
  const account = m.account ?? "raw";
  const rules = rulesOf(m);
  const d = dirOf(side);
  const p = planFor(instrument, side, m, { offset: row.offset, lots: row.lots, stopDistance: row.stopDistance });
  const { lots, plan } = p;
  const nights = nightsBetween(row.openedAt, row.closedAt);
  let costs = tradeCost(instrument, lots, account);
  const planned = round2((SWAP[instrument]?.[side] ?? 0) * lots * nights);
  const exit = roundPrice(instrument, plan.entry + (d * (row.pnl + costs - planned)) / eurPerUnit(instrument, lots));
  const move = round2(moveValue(instrument, side, lots, plan.entry, exit));
  // The cent left over by rounding the price goes into the swap, or into the costs on a trade held within the day.
  let swap = 0;
  if (nights > 0) swap = round2(row.pnl - move + costs);
  else costs = round2(move - row.pnl);

  let stop = plan.stop;
  let target = plan.target;
  const moves: StopMove[] = [];
  const atRisk = riskAt(instrument, lots, Math.abs(plan.entry - plan.stop), account);
  // Stop moves happen in trading hours: on the closing day's morning for a trade held overnight, partway through for a same-day one.
  const mid = (f: number) => {
    if (nights > 0) {
      const d = new Date(row.closedAt);
      d.setHours(f < 0.5 ? 10 : 13, f < 0.5 ? 5 : 40, 0, 0);
      return d.toISOString();
    }
    return new Date(Date.parse(row.openedAt) + (Date.parse(row.closedAt) - Date.parse(row.openedAt)) * f).toISOString();
  };
  if (row.reason === "stop") stop = exit;
  if (row.reason === "target") target = exit;
  // A trade that closed past its first target (trailing, or closed early) must have had a target further out.
  else if ((exit - plan.target) * d >= 0) target = roundPrice(instrument, plan.entry + d * Math.abs(exit - plan.entry) * 1.35);
  const reachedOneR = row.reason !== "stop" && row.pnl >= atRisk;
  if (rules.breakeven && reachedOneR) {
    moves.push({ at: mid(0.35), to: plan.entry, kind: "breakeven" });
    stop = plan.entry;
  }
  if (row.reason === "trail") {
    moves.push({ at: mid(0.7), to: exit, kind: "trail" });
    stop = exit;
  }
  const firstPlan = { ...plan, stop: row.reason === "stop" ? exit : plan.stop, target };
  const why = whyText(instrument, side, lots, firstPlan, m, true);
  return {
    id: row.id,
    instrument,
    side,
    lots,
    openedAt: row.openedAt,
    closedAt: row.closedAt,
    pnl: row.pnl,
    entry: plan.entry,
    stop,
    target,
    firstStop: firstPlan.stop,
    stopMoves: moves.length ? moves : undefined,
    costs,
    swap,
    exit: { price: exit, reason: row.reason },
    why,
    review: row.review,
  };
}

/** An open trade showing `pnl` now: the last price is worked back from it. */
export function openTrade(row: { id: string; instrument: string; side: Side; pnl: number; openedAt: string; offset?: number; lots?: number; stopDistance?: number }, m: Mandate): Trade {
  const { instrument, side } = row;
  const p = planFor(instrument, side, m, { offset: row.offset, lots: row.lots, stopDistance: row.stopDistance });
  const costs0 = tradeCost(instrument, p.lots, m.account ?? "raw");
  const mark = roundPrice(instrument, p.plan.entry + (dirOf(side) * (row.pnl + costs0)) / eurPerUnit(instrument, p.lots));
  const move = round2(moveValue(instrument, side, p.lots, p.plan.entry, mark));
  return {
    id: row.id,
    instrument,
    side,
    lots: p.lots,
    openedAt: row.openedAt,
    pnl: row.pnl,
    entry: p.plan.entry,
    stop: p.plan.stop,
    target: p.plan.target,
    firstStop: p.plan.stop,
    costs: round2(move - row.pnl),
    swap: 0,
    mark,
    why: p.why,
  };
}

/** Closes an open trade at its last price: the client closing it, stopping the Autopilot, or freeing margin. */
export function closeAtMark(t: Trade, at: string, reason: ExitReason): Trade {
  if (t.closedAt) return t;
  return { ...t, closedAt: at, mark: undefined, exit: { price: t.mark ?? t.entry, reason } };
}

/**
 * The client approved a request: the order fills one point worse than the signal (the receipt's slippage),
 * with the stop and target from the plan. Right after the fill the result is the slippage and the costs.
 */
export function fillRequest(r: { id: string; instrument: string; side: Side; lots: number; plan: Plan }, m: Mandate, at: string, id: string): Trade {
  const point = 10 ** -decimals(r.instrument);
  const d = dirOf(r.side);
  const entry = roundPrice(r.instrument, r.plan.entry + d * point);
  const plan = { ...r.plan, entry };
  const costs = tradeCost(r.instrument, r.lots, m.account ?? "raw");
  const why = whyText(r.instrument, r.side, r.lots, plan, m, true);
  return {
    id,
    instrument: r.instrument,
    side: r.side,
    lots: r.lots,
    openedAt: at,
    pnl: round2(moveValue(r.instrument, r.side, r.lots, entry, r.plan.entry) - costs),
    entry,
    stop: plan.stop,
    target: plan.target,
    firstStop: plan.stop,
    costs,
    swap: 0,
    mark: r.plan.entry,
    why: { ...why, receipt: why.receipt && { ...why.receipt, signal: formatPrice(r.instrument, r.plan.entry), fill: formatPrice(r.instrument, entry) } },
  };
}

/** The euros at a price on this trade, after its costs and overnight so far: what the client gets if it closes there. */
export function resultAt(t: Trade, price: number): number {
  return round2(moveValue(t.instrument, t.side, t.lots, t.entry, price) - t.costs + t.swap);
}

export const EXIT_LABEL: Record<ExitReason, string> = {
  target: "Hit target",
  stop: "Hit stop",
  breakeven: "Stop at entry",
  trail: "Trailing stop",
  time: "Time limit",
  idea: "Closed early",
  you: "Closed by you",
  margin: "Freed margin",
  stopped: "You stopped it",
};

/** What happened to a trade, in order: opened, the stop moved, closed (or where it is now). */
export function tradeStory(t: Trade, name: string): { at?: string; text: string; now?: boolean }[] {
  const p = (n: number) => formatPrice(t.instrument, n);
  const out: { at?: string; text: string; now?: boolean }[] = [
    { at: t.openedAt, text: `${t.side === "buy" ? "Bought" : "Sold"} at ${p(t.entry)}. Stop ${p(t.firstStop)} and target ${p(t.target)} placed with ${BRAND}.` },
  ];
  for (const s of t.stopMoves ?? []) {
    out.push(
      s.kind === "breakeven"
        ? { at: s.at, text: `Up by what it risked: the stop moved to break-even, ${p(s.to)}. Now it can lose only its costs.` }
        : { at: s.at, text: `The stop followed the price to ${p(s.to)}.` },
    );
  }
  if (!t.exit) {
    out.push({ text: `Now ${p(t.mark ?? t.entry)}: ${formatMoney(t.pnl, { sign: true })} after costs.`, now: true });
    return out;
  }
  const x = p(t.exit.price);
  const gapped = (t.exit.price - t.firstStop) * (t.side === "buy" ? 1 : -1) < 0;
  const CLOSE: Record<ExitReason, string> = {
    target: `Hit the target at ${x}.`,
    stop: `Hit the stop at ${x}: within the plan.`,
    breakeven: `Came back to the entry price. The stop closed it at ${x}.`,
    trail: `The trailing stop closed it at ${x}, keeping the gain.`,
    time: `Neither was hit in time, so I closed it at ${x}.`,
    idea: `The reason for the trade stopped holding, so I closed it early at ${x}.`,
    you: `You closed it at ${x}.`,
    margin: gapped ? `The market opened at ${x}, past the stop at ${p(t.firstStop)}. I closed it at that first price, which freed up margin.` : `Closed at ${x} to free up margin.`,
    stopped: `Closed at ${x} when you stopped ${name}.`,
  };
  out.push({ at: t.closedAt, text: CLOSE[t.exit.reason] });
  return out;
}

function nightsBetween(a: string, b: string): number {
  const day = (s: string) => Math.floor((Date.parse(s) - new Date(s).getTimezoneOffset() * 60_000) / 86_400_000);
  return Math.max(0, day(b) - day(a));
}

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return h;
}
