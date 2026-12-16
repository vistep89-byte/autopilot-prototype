import { describe, expect, it } from "vitest";
import { changeSince, netResult, resultCurve, totals, winRate, worstDrawdown } from "./performance";

const t = (pnl: number, day: number) => ({ pnl, closedAt: `2026-12-${String(day).padStart(2, "0")}T10:00:00Z` });

describe("performance", () => {
  it("counts profit already set aside as part of the result", () => {
    expect(netResult({ equity: 1023.1, setAside: 23.1, mandate: { budget: 1000, mode: "live" }, trades: [] })).toBe(46.2);
  });
  it("measures a period's change from what was settled when it began", () => {
    const trades = [t(10, 1), t(-4, 5), t(7.5, 9), { pnl: 3 }];
    const net = 16.5; // 10 − 4 + 7.5 + 3 open
    expect(changeSince(trades, net, Date.parse("2026-12-06T00:00:00Z"))).toBe(10.5);
    // A few seconds either way changes nothing.
    expect(changeSince(trades, net, Date.parse("2026-12-06T00:00:05Z"))).toBe(10.5);
    expect(changeSince(trades, net, Date.parse("2026-11-30T00:00:00Z"))).toBe(16.5);
  });
  it("ignores open trades in the win rate", () => {
    expect(winRate([t(5, 1), t(-3, 2), { pnl: 4 }])).toBe(0.5);
    expect(winRate([{ pnl: 4 }])).toBeNull();
  });
  it("measures the worst fall from a peak", () => {
    const curve = resultCurve([t(8.2, 1), t(-9.7, 2), t(12.1, 3), t(6.4, 4), t(-9.9, 5), t(-9.8, 6), t(-9.6, 7), t(14.3, 8)]);
    expect(curve.at(-1)).toBe(2);
    expect(worstDrawdown(curve)).toBe(-29.3);
  });
  it("never adds demo money to real money", () => {
    const tot = totals([
      { equity: 1023.1, setAside: 23.1, mandate: { budget: 1000, mode: "live" }, trades: [] },
      { equity: 2112.4, setAside: 0, mandate: { budget: 2000, mode: "demo" }, trades: [] },
      { equity: 438.7, setAside: 0, mandate: { budget: 500, mode: "live" }, trades: [] },
    ]);
    expect(tot.live).toBe(-15.1);
    expect(tot.demo).toBe(112.4);
  });
});
