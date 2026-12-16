import { describe, expect, it } from "vitest";
import { compilePlaybook, openQuestions, PLAYBOOK_EXAMPLE, resolvedText } from "./playbook";

describe("compilePlaybook", () => {
  it("turns the example into entry, calm filter, target, a stop question and weekdays", () => {
    const c = compilePlaybook(PLAYBOOK_EXAMPLE);
    expect(c.market?.id).toBe("BTCUSD");
    expect(c.rules.map((r) => r.id)).toEqual(["entry", "calm", "target", "stop", "days"]);
    expect(c.rules[0].text).toBe("Buy Bitcoin when it is 5% below its high of the last 24 hours.");
    expect(c.rules[2].text).toBe("Sell at 3% above the buy price.");
    expect(c.unread).toEqual([]);
  });

  it("asks for a stop when none is given, and it has no default", () => {
    const c = compilePlaybook(PLAYBOOK_EXAMPLE);
    const stop = c.rules.find((r) => r.id === "stop")!;
    expect(stop.ask?.default).toBeUndefined();
    expect(openQuestions(c.rules, {})).toBe(1);
    expect(openQuestions(c.rules, { stop: "s5" })).toBe(0);
    expect(resolvedText(stop, { stop: "s5" })).toBe("Sell if it falls 5% below the price it bought at.");
  });

  it("takes a stop from the words when there is one", () => {
    const c = compilePlaybook("Buy gold when it falls 2%. Stop loss at 1%.");
    expect(c.rules.find((r) => r.id === "stop")?.text).toBe("Sell if it falls 1% below the price it bought at.");
    expect(openQuestions(c.rules, {})).toBe(0);
  });

  it("refuses to hold a loser, and still asks for the stop", () => {
    const c = compilePlaybook("Buy bitcoin when it drops 10%. Never sell at a loss.");
    expect(c.rules.find((r) => r.id === "nostop")?.refused).toMatch(/always uses a stop/);
    expect(c.rules.find((r) => r.id === "stop")?.ask).toBeDefined();
  });

  it("lists what it couldn't turn into a rule", () => {
    const c = compilePlaybook("Buy bitcoin when it drops 5%. Trade like Warren Buffett.");
    expect(c.unread).toEqual(["Trade like Warren Buffett."]);
  });
});
