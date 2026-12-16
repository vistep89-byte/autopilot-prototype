import { describe, expect, it } from "vitest";
import { readNote, weekPattern, withSuggestion, type TradeNote } from "./feedback";
import { defaultOwnRules } from "./ownRules";

const own = defaultOwnRules("steady");
const ctx = { symbol: "GBPUSD", own };

describe("notes on a trade", () => {
  it("drafts a rule from words about news, naming the market and the region", () => {
    const r = readNote({ text: "Don't sell the pound right after UK data." }, ctx);
    expect(r.suggestion?.text).toBe("No GBPUSD for 2 hours after UK data.");
    expect(r.suggestion?.patch).toBeUndefined();
  });

  it("never drafts a rule from one early exit: the weekly summary looks for the pattern", () => {
    expect(readNote({ reaction: "early" }, ctx).suggestion).toBeUndefined();
  });

  it("a plain note or a good call changes nothing", () => {
    expect(readNote({ text: "Nice one" }, ctx).suggestion).toBeUndefined();
    expect(readNote({ reaction: "good" }, ctx).suggestion).toBeUndefined();
  });

  it("a patch tightens a setting; any other rule joins the rules from notes", () => {
    const patched = withSuggestion(own, { text: "x", patch: { minReward: 2 } }, { from: "f", at: "t" });
    expect(patched.minReward).toBe(2);
    expect(patched.feedback).toBeUndefined();
    const added = withSuggestion(own, { text: "No GBPUSD for 2 hours after UK data." }, { from: "f", symbol: "GBPUSD", tradeId: "t1", at: "t" });
    expect(added.feedback).toHaveLength(1);
    expect(added.feedback![0].symbol).toBe("GBPUSD");
  });

  it("three early exits in a week suggest a target rule, unless one is already in place", () => {
    const n = (i: number): TradeNote => ({ id: `n${i}`, at: "t", reaction: "early", reply: "" });
    expect(weekPattern([n(1), n(2)], own)).toBeNull();
    expect(weekPattern([n(1), n(2), n(3)], own)?.suggestion.patch).toEqual({ minReward: 2 });
    expect(weekPattern([n(1), n(2), n(3)], { ...own, minReward: 2 })).toBeNull();
  });
});
