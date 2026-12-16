import { describe, expect, it } from "vitest";
import { isSafer } from "./mandate";
import { byMarket } from "./performance";

describe("isSafer", () => {
  it("treats a smaller risk per trade as safer", () => {
    expect(isSafer("riskPerTrade", 10, 5)).toBe(true);
    expect(isSafer("riskPerTrade", 10, 20)).toBe(false);
  });
  it("treats a higher stop level as safer", () => {
    expect(isSafer("floor", 800, 900)).toBe(true);
    expect(isSafer("floor", 800, 700)).toBe(false);
  });
});

describe("byMarket", () => {
  it("groups closed trades per market, best first, ignoring open ones", () => {
    const rows = byMarket([
      { instrument: "EURUSD", pnl: 10, closedAt: "a" },
      { instrument: "EURUSD", pnl: -4, closedAt: "b" },
      { instrument: "GBPUSD", pnl: -6, closedAt: "c" },
      { instrument: "GBPUSD", pnl: 50 },
    ]);
    expect(rows).toEqual([
      { instrument: "EURUSD", trades: 2, won: 1, net: 6 },
      { instrument: "GBPUSD", trades: 1, won: 0, net: -6 },
    ]);
  });
});
