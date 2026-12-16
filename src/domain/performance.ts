/**
 * Honest numbers (concept principle 7): net of fees, since start, never
 * flattered by hiding losers, and real money never mixed with demo money.
 */
export type PerfTrade = { pnl: number; closedAt?: string };
export type PerfAutopilot = {
  equity: number;
  setAside: number;
  mandate: { budget: number; mode: "demo" | "live" };
  trades: PerfTrade[];
};

/** Account value + what was already swept to the wallet − what was put in. */
export function netResult(a: PerfAutopilot): number {
  return round(a.equity + a.setAside - a.mandate.budget);
}

export function winRate(trades: PerfTrade[]): number | null {
  const closed = trades.filter((t) => t.closedAt);
  if (closed.length === 0) return null;
  return closed.filter((t) => t.pnl > 0).length / closed.length;
}

/** Net result after each closed trade, oldest first, starting at 0. */
export function resultCurve(trades: PerfTrade[]): number[] {
  const closed = trades.filter((t) => t.closedAt).sort((a, b) => a.closedAt!.localeCompare(b.closedAt!));
  const out = [0];
  for (const t of closed) out.push(round(out[out.length - 1] + t.pnl));
  return out;
}

/** Largest fall from a peak, in € (≤ 0). */
export function worstDrawdown(curve: number[]): number {
  let peak = -Infinity;
  let worst = 0;
  for (const v of curve) {
    peak = Math.max(peak, v);
    worst = Math.min(worst, v - peak);
  }
  return round(worst);
}

/** Totals for the list header. Live and demo are reported apart, never summed. */
export function totals(autopilots: PerfAutopilot[]) {
  const sum = (mode: "demo" | "live") =>
    round(autopilots.filter((a) => a.mandate.mode === mode).reduce((s, a) => s + netResult(a), 0));
  return {
    live: sum("live"),
    demo: sum("demo"),
    hasLive: autopilots.some((a) => a.mandate.mode === "live"),
    hasDemo: autopilots.some((a) => a.mandate.mode === "demo"),
  };
}

/** Where it does well and where it struggles: closed trades grouped by market, best first. */
export function byMarket(trades: (PerfTrade & { instrument: string })[]) {
  const map = new Map<string, { instrument: string; trades: number; won: number; net: number }>();
  for (const t of trades.filter((x) => x.closedAt)) {
    const r = map.get(t.instrument) ?? { instrument: t.instrument, trades: 0, won: 0, net: 0 };
    r.trades += 1;
    r.won += t.pnl > 0 ? 1 : 0;
    r.net = round(r.net + t.pnl);
    map.set(t.instrument, r);
  }
  return [...map.values()].sort((a, b) => b.net - a.net);
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}

/**
 * Result over time, for the detail chart: closed trades count in full from when they closed; a trade
 * that is open at a moment counts with where it stood then. Trades that overlap simply add up.
 * The in-trade path is drawn, not recorded (a smooth deterministic swing around the move).
 */
export function resultSeries(
  trades: (PerfTrade & { openedAt: string })[],
  start: string,
  now: number,
  end: number,
  risk: number,
): { t: number; v: number }[] {
  const closedSum = trades.filter((t) => t.closedAt).reduce((s, t) => s + t.pnl, 0);
  const legs = trades.map((tr, n) => {
    const a = Date.parse(tr.openedAt);
    const b = tr.closedAt ? Math.max(Date.parse(tr.closedAt), a + 60_000) : Math.max(now, a + 60_000);
    // An open trade ends the line exactly at today's result.
    return { a, b, to: tr.closedAt ? tr.pnl : end - closedSum, n };
  });
  const at = (t: number) =>
    legs.reduce((sum, l) => {
      if (t <= l.a) return sum;
      if (t >= l.b) return sum + l.to;
      const f = (t - l.a) / (l.b - l.a);
      const ease = f * f * (3 - 2 * f); // starts and lands flat
      const swing = Math.sin(Math.PI * f) * (Math.sin(2 * Math.PI * f * (1 + (l.n % 2)) + l.n) * 0.45 + Math.sin(9 * Math.PI * f + l.n * 3) * 0.08) * risk;
      return sum + l.to * ease + swing;
    }, 0);
  const t0 = Date.parse(start);
  const times = new Set<number>([t0, now]);
  for (const l of legs) for (let k = 0; k <= 24; k++) times.add(l.a + ((l.b - l.a) * k) / 24);
  return [...times]
    .filter((t) => t >= t0 && t <= now)
    .sort((x, y) => x - y)
    .map((t) => ({ t, v: round(at(t)) }));
}

/**
 * How much the result changed since `from`: today's result minus what was already settled then.
 * Read from closed trades, not the drawn line, so the same moment always gives the same cents.
 */
export function changeSince(trades: PerfTrade[], net: number, from: number): number {
  const settled = trades.filter((t) => t.closedAt && Date.parse(t.closedAt) <= from).reduce((s, t) => s + t.pnl, 0);
  return round(net - settled);
}

/** The value on a result line at time `t`, read off between the two points either side. */
export function valueAt(series: { t: number; v: number }[], t: number): number {
  const before = [...series].reverse().find((p) => p.t <= t);
  const after = series.find((p) => p.t > t);
  if (!before) return 0;
  if (!after) return before.v;
  return before.v + ((after.v - before.v) * (t - before.t)) / Math.max(1, after.t - before.t);
}
