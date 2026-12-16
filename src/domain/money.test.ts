import { describe, expect, it } from "vitest";
import { formatMoney } from "./money";

describe("formatMoney", () => {
  it("formats euros with cents and thousands separators", () => {
    expect(formatMoney(1000)).toBe("€1,000.00");
  });
  it("adds a plus sign for gains when asked", () => {
    expect(formatMoney(42.45, { sign: true })).toBe("+€42.45");
  });
  it("uses a true minus sign for losses", () => {
    expect(formatMoney(-9.99, { sign: true })).toBe("−€9.99");
    expect(formatMoney(-9.99)).toBe("−€9.99");
  });
  it("can drop cents for round figures", () => {
    expect(formatMoney(1000, { cents: false })).toBe("€1,000");
  });
});
