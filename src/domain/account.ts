import { BUDGET } from "./mandate";
import { INSTRUMENTS, MARGIN } from "./instruments";

/** € per unit of each base currency, at the prices the fixtures use (EURUSD 1.1662, GBP ≈ €1.17). */
const BASE_IN_EUR: Record<string, number> = { EUR: 1, GBP: 1.17, USD: 1 / 1.1662, AUD: 0.56 };

/**
 * Margin one open FX trade holds: 100,000 units of the base currency per lot, divided by the leverage.
 * The prototype only opens FX trades with money in them; other markets would use their own contract sizes.
 */
export function marginHeld(t: { instrument: string; lots: number }): number {
  const i = INSTRUMENTS.find((x) => x.id === t.instrument);
  const base = BASE_IN_EUR[t.instrument.slice(0, 3)];
  if (!i || i.group !== "fx" || !base) return 0;
  return (t.lots * 100_000 * base) / i.leverage;
}

/**
 * How much can be taken out right now: the account keeps the minimum amount, and enough
 * to hold open trades above the 250% margin level the Autopilot needs before it opens anything.
 */
export function withdrawable(a: { equity: number; trades: { instrument: string; lots: number; closedAt?: string }[] }): number {
  const held = a.trades.filter((t) => !t.closedAt).reduce((s, t) => s + marginHeld(t), 0);
  const keep = Math.max(BUDGET.min, (held * MARGIN.autopilotOpenMin) / 100);
  return Math.max(0, Math.floor((a.equity - keep) / BUDGET.step) * BUDGET.step);
}

/** The stop level keeps the same distance in percent when the amount changes. */
export function scaledFloor(budget: number, floor: number, nextBudget: number): number {
  return Math.round(nextBudget * (floor / budget));
}
