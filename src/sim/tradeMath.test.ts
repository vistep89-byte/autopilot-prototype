import { describe, expect, it } from "vitest";
import { moveValue, round2 } from "@/domain/pricing";
import { initialState } from "./presets";
import { reducer } from "./reducer";
import type { Trade } from "./types";

const NOW = "2026-12-15T10:00:00.000Z";
const PRESETS = ["several", "margin", "partial", "closed", "offline", "away"] as const;

const all = () =>
  PRESETS.flatMap((p) => initialState(p, NOW).autopilots.flatMap((a) => a.trades.map((t) => ({ p, a, t }))));

const dir = (t: Trade) => (t.side === "buy" ? 1 : -1);

describe("every demo trade adds up the way it would in MT5", () => {
  it("result = price move − costs + overnight, to the cent", () => {
    for (const { t } of all()) {
      const price = t.exit?.price ?? t.mark!;
      expect(round2(round2(moveValue(t.instrument, t.side, t.lots, t.entry, price)) - t.costs + t.swap), t.id).toBe(t.pnl);
    }
  });

  it("the stop is on the losing side and the target on the winning side", () => {
    for (const { t } of all()) {
      expect((t.firstStop - t.entry) * dir(t), t.id).toBeLessThan(0);
      expect((t.target - t.entry) * dir(t), t.id).toBeGreaterThan(0);
    }
  });

  it("no trade risks more than the limit at its stop", () => {
    for (const { a, t } of all()) expect(t.why.atRisk, t.id).toBeLessThanOrEqual(a.mandate.riskPerTrade);
  });

  it("each exit happened at the price its reason says", () => {
    for (const { t } of all()) {
      if (!t.exit) continue;
      if (t.exit.reason === "target") expect(t.exit.price, t.id).toBe(t.target);
      if (t.exit.reason === "stop") expect(t.exit.price, t.id).toBe(t.stop);
      if (t.exit.reason === "trail") expect(t.exit.price, t.id).toBe(t.stopMoves!.at(-1)!.to);
    }
  });

  it("a stop moves to break-even only when that rule is on, and only on a trade up by what it risked", () => {
    for (const { a, t } of all()) {
      for (const s of (t.stopMoves ?? []).filter((x) => x.kind === "breakeven")) {
        expect(a.mandate.own?.breakeven, t.id).toBe(true);
        expect(s.to).toBe(t.entry);
        expect(t.pnl).toBeGreaterThanOrEqual(t.why.atRisk);
      }
    }
  });

  it("no trade is held over a weekend, except the one the market-closed story is about", () => {
    for (const { p, a, t } of all()) {
      if (p === "closed" && !t.closedAt) {
        // Stopped on Saturday: its last trade waits for Sunday's open, by design.
        expect(a.incident?.kind).toBe("marketClosed");
        continue;
      }
      const days = (Date.parse(t.closedAt ?? NOW) - Date.parse(t.openedAt)) / 86_400_000;
      const open = new Date(t.openedAt).getDay();
      expect(open === 5 && days > 1, t.id).toBe(false);
    }
  });

  it("an approved request fills one point from the signal, with the plan's stop and target", () => {
    const s = initialState("one", NOW);
    const a = s.autopilots[0];
    const r = a.request!;
    const next = reducer(s, { type: "answerRequest", id: a.id, answer: "approve", at: NOW });
    const t = next.autopilots[0].trades.at(-1)!;
    expect(t.lots).toBe(r.lots);
    expect(t.stop).toBe(r.plan.stop);
    expect(t.target).toBe(r.plan.target);
    expect(Math.abs(t.entry - r.plan.entry)).toBeCloseTo(0.001, 6);
    expect(t.pnl).toBeLessThan(0);
  });
});

describe("the intro demo's sample trade", () => {
  it("uses the same numbers the trade model gives for EURUSD with a €10 limit", async () => {
    const { planFor } = await import("./tradeMath");
    const { defaultMandate } = await import("@/domain/mandate");
    const { MOCK_PROFILE } = await import("@/domain/profile");
    const m = { ...defaultMandate(MOCK_PROFILE), riskPerTrade: 10, account: "raw" as const };
    const p = planFor("EURUSD", "buy", m);
    expect([p.lots, p.why.atRisk, p.plan.entry, p.plan.stop, p.plan.target]).toEqual([0.03, 8.93, 1.1662, 1.1628, 1.173]);
    expect(round2(round2(moveValue("EURUSD", "buy", 0.03, 1.1662, 1.173)) - 0.18)).toBe(17.31);
  });
});
