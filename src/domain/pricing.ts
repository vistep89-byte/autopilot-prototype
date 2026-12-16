/**
 * How a price move turns into euros, so every trade's numbers add up the way they do in MetaTrader 5.
 *
 * Forex: 1 lot = 100,000 of the first currency (the broker and every MT5 broker).
 * Gold: 1 lot = 100 ounces (docs/04-sources.md: "0.01 lot is 1 ounce").
 * US500: 1 lot = $1 a point. The broker's page calls index contract sizes "variable" and lists them only in MT5,
 * so this is the common MT5 size, a labelled assumption to check in the symbol's properties.
 * The account is in euros; rates are the prices the demo shows (EURUSD 1.1662, USDJPY 155.42).
 */
import type { AccountType } from "./instruments";

type Spec = { digits: number; pip: number; contract: number; quote: "USD" | "JPY" };

const SPECS: Record<string, Spec> = {
  EURUSD: { digits: 5, pip: 0.0001, contract: 100_000, quote: "USD" },
  GBPUSD: { digits: 5, pip: 0.0001, contract: 100_000, quote: "USD" },
  USDJPY: { digits: 3, pip: 0.01, contract: 100_000, quote: "JPY" },
  XAUUSD: { digits: 2, pip: 0.1, contract: 100, quote: "USD" },
  US500: { digits: 2, pip: 1, contract: 1, quote: "USD" },
};

const EUR_PER = { USD: 1 / 1.1662, JPY: 1 / (155.42 * 1.1662) } as const;

/**
 * Cost of 1 lot, round trip, in euros. Raw: $3 commission a side plus about 0.1 pip of spread ≈ €6.
 * Classic: about 1.6 pips of spread ≈ €14 (docs/04-sources.md, "Cost example").
 */
export const COST_PER_LOT: Record<AccountType, number> = { raw: 6, classic: 14 };

/**
 * Other markets, per lot, approximate: gold pays the same commission plus a spread of about $0.10 an ounce;
 * US500 has no commission and a spread from 0.39 points (the broker's stock indices page).
 */
const COST_OTHER: Record<string, Record<AccountType, number>> = {
  XAUUSD: { raw: 14, classic: 25 },
  US500: { raw: 0.4, classic: 0.6 },
};

const costPerLot = (id: string, account: AccountType) => COST_OTHER[id]?.[account] ?? COST_PER_LOT[account];

const spec = (id: string) => SPECS[id] ?? SPECS.EURUSD;

/** Euros a move of 1.0 in the price makes on this many lots. */
export function eurPerUnit(id: string, lots: number): number {
  const s = spec(id);
  return s.contract * lots * EUR_PER[s.quote];
}

/** Euros made (positive) or lost on a move from `from` to `to`, before costs. */
export function moveValue(id: string, side: "buy" | "sell", lots: number, from: number, to: number): number {
  return (to - from) * (side === "buy" ? 1 : -1) * eurPerUnit(id, lots);
}

/** Costs of a trade of this size: commission and spread. */
export function tradeCost(id: string, lots: number, account: AccountType): number {
  return round2(lots * costPerLot(id, account));
}

/** The largest size, in steps of 0.01 lot, whose loss at the stop plus costs stays within the limit. 0 if even 0.01 lot doesn't fit. */
export function sizeFor(id: string, stopDistance: number, risk: number, account: AccountType): number {
  const perLot = stopDistance * eurPerUnit(id, 1) + costPerLot(id, account);
  return Math.floor((risk / perLot) * 100 + 1e-9) / 100;
}

/** What a trade loses if its stop is hit: the move to the stop plus costs. */
export function riskAt(id: string, lots: number, stopDistance: number, account: AccountType): number {
  return round2(stopDistance * eurPerUnit(id, lots) + tradeCost(id, lots, account));
}

export const roundPrice = (id: string, p: number) => {
  const f = 10 ** spec(id).digits;
  return Math.round(p * f) / f;
};

/** A price as MT5 quotes it: 1.16620, 155.420, 4,218.35. */
export function formatPrice(id: string, p: number): string {
  const d = spec(id).digits;
  return p.toLocaleString("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });
}

/** A distance in pips (forex), dollars (gold) or points (indices): "34 pips", "$17", "28 points". */
export function formatDistance(id: string, distance: number): string {
  const s = spec(id);
  if (s.contract === 100) return `$${Math.round(Math.abs(distance))}`;
  if (s.pip === 1) return `${Math.round(Math.abs(distance))} points`;
  return `${Math.round(Math.abs(distance) / s.pip)} pips`;
}

export const round2 = (n: number) => Math.round(n * 100) / 100 || 0;
