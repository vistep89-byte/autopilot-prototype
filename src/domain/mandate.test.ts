import { describe, expect, it } from "vitest";
import {
  defaultMandate,
  describeMandate,
  validateMandate,
  type Mandate,
} from "./mandate";
import { MOCK_PROFILE, goalConflict, prefillGoal, defaultAutonomy } from "./profile";

const d: Mandate = defaultMandate(MOCK_PROFILE);
const fields = (m: Mandate, wallet = 2450) =>
  validateMandate(m, wallet).map((i) => i.field);

describe("defaultMandate", () => {
  it("starts narrow and in Demo", () => {
    expect(d.instruments).toEqual(["EURUSD", "GBPUSD", "USDJPY"]);
    expect(d.budget).toBe(1000);
    expect(d.riskPerTrade).toBe(10);
    expect(d.floor).toBe(800);
    expect(d.mode).toBe("demo");
    expect(d.setAside).toBe(true);
  });
  it("is valid out of the box", () => {
    expect(validateMandate(d, 2450)).toEqual([]);
  });
});

describe("validateMandate", () => {
  it("needs at least one market", () => {
    expect(fields({ ...d, instruments: [] })).toContain("instruments");
  });
  it("needs the floor below the budget", () => {
    expect(fields({ ...d, floor: 1000 })).toContain("floor");
  });
  it("rejects a risk per trade that one stopped trade would push through the floor", () => {
    expect(fields({ ...d, riskPerTrade: 250, floor: 800 })).toContain("riskPerTrade");
  });
  it("needs wallet funds only for Live", () => {
    expect(fields({ ...d, mode: "live", budget: 3000 })).toContain("budget");
    expect(fields({ ...d, mode: "demo", budget: 3000 })).not.toContain("budget");
  });
});

describe("profile prefill", () => {
  it("maps a speculative appropriateness answer to short-term opportunities", () => {
    expect(prefillGoal(MOCK_PROFILE)).toBe("opportunities");
  });
  it("flags only the goal that leveraged CFDs can't serve", () => {
    expect(goalConflict("preserve")).not.toBeNull();
    expect(goalConflict("opportunities")).toBeNull();
  });
  it("starts clients with no experience at Suggest", () => {
    expect(defaultAutonomy({ ...MOCK_PROFILE, experience: "none" })).toBe("suggest");
    expect(defaultAutonomy(MOCK_PROFILE)).toBe("ask");
  });
});

describe("describeMandate", () => {
  it("says the whole mandate in one sentence, money first", () => {
    const s = describeMandate(d);
    for (const part of ["EURUSD", "€1,000", "€10", "ask before every trade", "€800"]) {
      expect(s).toContain(part);
    }
  });
});
