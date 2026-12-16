import { formatMoney } from "./money";
import { symbolOf, type AccountType } from "./instruments";
import type { OwnRules } from "./ownRules";
import {
  defaultAutonomy,
  prefillGoal,
  type Autonomy,
  type ClientProfile,
  type Goal,
} from "./profile";

export type Mode = "demo" | "live";

/** Everything the client signs. Editing it creates a new version (M3). */
export type Mandate = {
  goal: Goal;
  instruments: string[];
  /** Money moved into the Autopilot's own account: the guaranteed maximum loss. */
  budget: number;
  /** Most the Autopilot may lose on one trade if its stop is hit. */
  riskPerTrade: number;
  /** Equity at which it stops and closes everything (a target, not a guarantee). */
  floor: number;
  autonomy: Autonomy;
  mode: Mode;
  /** Send part of each new profit high back to the wallet. */
  setAside: boolean;
  /** The broker account type of the Autopilot's own MT5 account. */
  account: AccountType;
  /** Setup v2: the limits beyond the brief's four, and the client's own rules. Absent in today's setup. */
  own?: OwnRules;
};

export type MandateField = keyof Mandate;
export type MandateIssue = { field: MandateField; message: string };

export const BUDGET = { min: 500, max: 5000, step: 250 } as const;
export const RISK_OPTIONS = [5, 10, 20] as const;
export const FLOOR_DRAWDOWNS = [0.1, 0.2, 0.3] as const;
export const SET_ASIDE_SHARE = 0.5;

export function defaultMandate(p: ClientProfile): Mandate {
  return {
    goal: prefillGoal(p),
    instruments: ["EURUSD", "GBPUSD", "USDJPY"],
    budget: 1000,
    riskPerTrade: 10,
    floor: 800,
    autonomy: defaultAutonomy(p),
    mode: "demo",
    setAside: true,
    account: "raw",
  };
}

/** A practice run lasts this long before the client is asked whether to move to real money. */
export const PRACTICE_DAYS = 7;
/** Riskier changes wait this long and can be cancelled meanwhile (concept D-3). */
export const COOLING_OFF_HOURS = 24;

export type RuleField = "riskPerTrade" | "floor";

/** Freedom levels, least to most. Less freedom applies at once; more waits 24 hours. */
export const AUTONOMY_ORDER: Autonomy[] = ["suggest", "ask", "mandate"];
export const AUTONOMY_LABEL: Record<Autonomy, string> = { suggest: "Only suggests", ask: "Asks before each trade", mandate: "Trades on its own" };
/** An approval faster than this, without opening the reasons, counts as quick. A design threshold, to test with clients. */
export const QUICK_APPROVAL_MS = 3000;
/** Quick approvals in a row before it says something. */
export const QUICK_STREAK = 3;
/** Days of trading within limits, on real money, before "Trades on its own" unlocks. */
export const EARN_DAYS = 30;

export function isLessFreedom(from: Autonomy, to: Autonomy): boolean {
  return AUTONOMY_ORDER.indexOf(to) <= AUTONOMY_ORDER.indexOf(from);
}

/** Days left before "Trades on its own" unlocks; 0 when it's available. Practice and a self-pause don't count. */
export function daysToEarnFreedom(a: { createdAt: string; mandate: { mode: Mode }; statusNote?: string }, nowMs: number): number {
  if (a.mandate.mode !== "live" || a.statusNote) return EARN_DAYS;
  const days = Math.floor((nowMs - Date.parse(a.createdAt)) / 86_400_000);
  return Math.max(0, EARN_DAYS - days);
}

/** Lower risk per trade or a higher stop level is safer: it applies at once. Anything else waits. */
export function isSafer(field: RuleField, from: number, to: number): boolean {
  return field === "riskPerTrade" ? to <= from : to >= from;
}

/**
 * Moving to a different amount keeps the same share at risk per trade, not the same euros:
 * €20 on €2,000 is 1%, so on €500 it becomes €5. Rounded down to an offered option.
 */
export function scaleRisk(risk: number, fromBudget: number, toBudget: number): number {
  const target = (risk * toBudget) / fromBudget;
  return [...RISK_OPTIONS].reverse().find((r) => r <= target + 1e-9) ?? RISK_OPTIONS[0];
}

export function floorFor(budget: number, drawdown: number): number {
  return Math.round(budget * (1 - drawdown));
}

export function validateMandate(m: Mandate, walletBalance: number): MandateIssue[] {
  const issues: MandateIssue[] = [];
  if (m.instruments.length === 0) {
    issues.push({ field: "instruments", message: "Pick at least one market." });
  }
  if (m.floor >= m.budget) {
    issues.push({ field: "floor", message: "The stop level must be below the amount you give it." });
  }
  if (m.riskPerTrade > m.budget - m.floor) {
    issues.push({
      field: "riskPerTrade",
      message: `One losing trade of ${formatMoney(m.riskPerTrade, { cents: false })} would go past your stop level. Lower the risk per trade or the stop level.`,
    });
  }
  if (m.mode === "live" && m.budget > walletBalance) {
    issues.push({
      field: "budget",
      message: `Your wallet has ${formatMoney(walletBalance)}. Lower the amount or top up first.`,
    });
  }
  return issues;
}

const AUTONOMY_PHRASE: Record<Autonomy, string> = {
  suggest: "suggest trades for you to place",
  ask: "ask before every trade",
  mandate: "trade on my own and tell you right after",
};

function listSymbols(ids: string[]): string {
  const s = ids.map(symbolOf);
  if (s.length <= 1) return s.join("");
  return `${s.slice(0, -1).join(", ")} and ${s[s.length - 1]}`;
}

/** The mandate as one sentence, in the Autopilot's own voice. */
export function describeMandate(m: Mandate): string {
  const money = (n: number) => formatMoney(n, { cents: false });
  return (
    `I'll trade ${listSymbols(m.instruments)} with ${money(m.budget)}` +
    `${m.mode === "demo" ? " of virtual money" : ""}. ` +
    `I'll lose no more than ${money(m.riskPerTrade)} on any trade, ` +
    `${AUTONOMY_PHRASE[m.autonomy]}, ` +
    `and stop if it drops to ${money(m.floor)}.`
  );
}
