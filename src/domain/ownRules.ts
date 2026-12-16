import type { FeedbackRule } from "./feedback";
import type { Goal } from "./profile";

/**
 * Setup v2 (docs/10-setup-v2.md): the limits a trader thinks in, beyond the four the brief names.
 * Every rule here can only make Autopilot stricter. None of them widens what the mandate allows.
 */
export type Hours = "any" | "london" | "londonNy";
export type Hold = "day" | "days" | "weeks";
export type Direction = "both" | "buy";

export type OwnRules = {
  hours: Hours;
  /** Keep trades open over the weekend. Off by default: a weekend gap is the one way past the stop level. */
  weekends: boolean;
  hold: Hold;
  /** Smallest target it may aim for, as a multiple of the risk. null: the AI decides. */
  minReward: number | null;
  /** Move the stop to the entry price once a trade is up by its risk. */
  breakeven: boolean;
  /** Follow the price with the stop as the trade moves in its favour. */
  trail: boolean;
  /** Trades open at the same time. */
  maxOpen: number;
  /** New trades in a day. null: no limit beyond the others. */
  perDay: number | null;
  /** Loss in a day before it pauses until tomorrow, as a multiple of the risk per trade. */
  dailyLossX: number;
  /** Leverage ceiling below the retail maximum. null: the retail maximum. */
  leverageCap: number | null;
  /** At most one trade on any one currency, so EURUSD and GBPUSD aren't the same bet twice. */
  perCurrency: boolean;
  direction: Direction;
  /** The client's own words and what they became. */
  playbook: Playbook | null;
  /** Rules the client added from notes on single trades. Stricter only, like every own rule. */
  feedback?: FeedbackRule[];
};

export type Playbook = { text: string; rules: PlaybookRule[]; answers: Record<string, string>; addMarkets: string[] };

export type PlaybookRule = {
  id: string;
  /** The rule as Autopilot will apply it. */
  text: string;
  /** The words it came from. */
  from?: string;
  /** A missing or vague part: it needs an answer before the rules can be used. */
  ask?: { question: string; options: { id: string; label: string; text: string }[]; default?: string };
  /** Refused, with the reason. */
  refused?: string;
};

/** Holding time and how often, per goal: shown on the goal step and used as the default holding rule. */
export const GOAL_STYLE: Record<Goal, { hold: Hold; line: string }> = {
  steady: { hold: "days", line: "Holds trades 1–5 days · a few a week" },
  opportunities: { hold: "day", line: "Closes trades the same day · a few a day" },
  hedge: { hold: "weeks", line: "Holds as long as your position does" },
  preserve: { hold: "days", line: "Holds trades 1–5 days · rarely" },
};

export function defaultOwnRules(goal: Goal): OwnRules {
  return {
    hours: "any",
    weekends: false,
    hold: GOAL_STYLE[goal].hold,
    minReward: null,
    breakeven: false,
    trail: false,
    maxOpen: 3,
    perDay: null,
    dailyLossX: 3,
    leverageCap: null,
    perCurrency: true,
    direction: "both",
    playbook: null,
  };
}

/** Risk per trade as a share of the money: it scales from €500 to €5,000, like an EA's RiskPercent. */
export const RISK_SHARES = [0.005, 0.01, 0.02] as const;

export function riskFromShare(budget: number, share: number): number {
  return Math.max(1, Math.round(budget * share));
}

export function nearestShare(budget: number, risk: number): number {
  const s = risk / budget;
  return RISK_SHARES.reduce((a, b) => (Math.abs(b - s) < Math.abs(a - s) ? b : a));
}

export const HOURS_LABEL: Record<Hours, string> = { any: "Any time markets are open", london: "London hours, 09:00–17:30", londonNy: "London and New York, 09:00–22:00" };
export const HOLD_LABEL: Record<Hold, string> = { day: "Close by the end of the day", days: "Up to a few days", weeks: "Weeks if needed" };
/** Short forms for the value column of a settings row; the sheet shows the full labels. */
export const HOURS_SHORT: Record<Hours, string> = { any: "Any time", london: "London", londonNy: "London + New York" };
export const HOLD_SHORT: Record<Hold, string> = { day: "Same day", days: "A few days", weeks: "Weeks" };

/** How many own rules differ from the defaults, plus the ones from the client's words: shown on the check screen. */
export function countOwnRules(r: OwnRules, goal: Goal): number {
  const d = defaultOwnRules(goal);
  const keys: (keyof OwnRules)[] = ["hours", "weekends", "hold", "minReward", "breakeven", "trail", "maxOpen", "perDay", "dailyLossX", "leverageCap", "perCurrency", "direction"];
  return keys.filter((k) => r[k] !== d[k]).length + (r.playbook?.rules.filter((x) => !x.refused).length ?? 0) + (r.feedback?.length ?? 0);
}
