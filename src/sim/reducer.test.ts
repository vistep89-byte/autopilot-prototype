import { describe, expect, it } from "vitest";
import { defaultIdentity } from "@/domain/identity";
import { defaultMandate } from "@/domain/mandate";
import { netResult } from "@/domain/performance";
import { MOCK_PROFILE } from "@/domain/profile";
import { initialState } from "./presets";
import { reducer } from "./reducer";
import type { AppState } from "./types";
import { awaySummary, weekSummary } from "./summary";
import { withdrawable } from "@/domain/account";
import { MARGIN } from "@/domain/instruments";

const NOW = "2026-12-14T12:00:00Z";
const draft = (i = 0, mode: "demo" | "live" = "demo") => ({
  mandate: { ...defaultMandate(MOCK_PROFILE), mode },
  identity: defaultIdentity(i),
});

describe("engage", () => {
  it("moves the budget out of the wallet for Live", () => {
    const s = reducer(initialState("fresh", NOW), { type: "engage", draft: draft(0, "live"), at: NOW });
    expect(s.wallet).toBe(1450);
    expect(s.autopilots[0].status).toBe("running");
    expect(s.autopilots[0].feed.at(-1)?.kind).toBe("engaged");
    expect(s.draft).toBeNull();
  });
  it("leaves the wallet alone for Demo", () => {
    const s = reducer(initialState("fresh", NOW), { type: "engage", draft: draft(), at: NOW });
    expect(s.wallet).toBe(2450);
  });
  it("keeps the name and avatar the client chose", () => {
    const d = draft();
    d.identity = { ...d.identity, name: "  Vega ", avatar: { character: 5, color: 2 } };
    const s = reducer(initialState("fresh", NOW), { type: "engage", draft: d, at: NOW });
    expect(s.autopilots[0].identity.name).toBe("Vega");
    expect(s.autopilots[0].identity.avatar).toEqual({ character: 5, color: 2 });
  });
});

describe("requests", () => {
  const one = () => initialState("one", NOW);
  it("approving opens the trade and clears the request", () => {
    const s = reducer(one(), { type: "answerRequest", id: "ap1", answer: "approve", at: NOW });
    expect(s.autopilots[0].request).toBeUndefined();
    expect(s.autopilots[0].trades.at(-1)?.instrument).toBe("USDJPY");
    expect(s.autopilots[0].feed.some((f) => f.kind === "request")).toBe(false);
    const ids = s.autopilots[0].feed.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("an expired plan is not retried", () => {
    const before = one().autopilots[0].trades.length;
    const s = reducer(one(), { type: "answerRequest", id: "ap1", answer: "expire", at: NOW });
    expect(s.autopilots[0].trades).toHaveLength(before);
    expect(s.autopilots[0].feed[0].text).toContain("don't retry");
  });
});

describe("presets", () => {
  it("fresh start has no Autopilots and an unseen tab", () => {
    const s = initialState("fresh", NOW);
    expect(s.autopilots).toEqual([]);
    expect(s.seenAutopilotTab).toBe(false);
  });
  it("each preset's numbers add up: trades = net result", () => {
    const all = (["one", "several", "stuck", "rejected", "margin", "closed", "partial", "offline", "away", "halted", "update", "quick", "unverified"] as const).flatMap((p) => initialState(p, NOW).autopilots);
    for (const a of all) {
      const fromTrades = Math.round(a.trades.reduce((s, t) => s + t.pnl, 0) * 100) / 100;
      expect(fromTrades).toBe(netResult(a));
    }
  });
});

describe("rule changes", () => {
  const atlas = () => initialState("one", NOW);
  it("applies a safer change at once and bumps the version", () => {
    const s0 = atlas();
    const s = reducer(s0, { type: "changeRule", id: "ap1", field: "riskPerTrade", value: 5, at: NOW });
    const a = s.autopilots[0];
    expect(a.mandate.riskPerTrade).toBe(5);
    expect(a.version).toBe(s0.autopilots[0].version + 1);
    expect(a.pending).toBeUndefined();
  });
  it("resizes a waiting request to fit a lower limit", () => {
    const s = reducer(atlas(), { type: "changeRule", id: "ap1", field: "riskPerTrade", value: 5, at: NOW });
    const r = s.autopilots[0].request!;
    // Sized down in steps of 0.01 lot: the loss at the stop plus costs stays within €5.
    expect(r.why.atRisk).toBeLessThanOrEqual(5);
    expect(r.lots).toBe(0.03);
    expect(r.why.what).toMatch(/0\.03 lot/);
    expect(s.autopilots[0].feed[0].text).toMatch(/resized my USDJPY plan to 0.03 lot/);
  });
  it("drops a waiting request when its market is removed", () => {
    const s = reducer(atlas(), { type: "changeMarkets", id: "ap1", value: ["EURUSD", "GBPUSD"], at: NOW });
    expect(s.autopilots[0].request).toBeUndefined();
    expect(s.autopilots[0].feed[0].text).toMatch(/dropped my USDJPY plan/);
  });
  it("starts an approved trade at minus its costs, in the past tense", () => {
    const s = reducer(atlas(), { type: "answerRequest", id: "ap1", answer: "approve", at: NOW, ms: 9000 });
    const t = s.autopilots[0].trades.at(-1)!;
    // One point of slippage plus commission and spread.
    expect(t.pnl).toBe(-Math.round((t.costs + t.why.receipt!.slippage) * 100) / 100);
    expect(t.why.why).toMatch(/^I bought because/);
  });
  it("holds a riskier change for 24 hours, and it can be cancelled", () => {
    const s = reducer(atlas(), { type: "changeRule", id: "ap1", field: "riskPerTrade", value: 20, at: NOW });
    const a = s.autopilots[0];
    expect(a.mandate.riskPerTrade).toBe(10);
    expect(a.pending).toMatchObject({ field: "riskPerTrade", value: 20, effectiveAt: "2026-12-15T12:00:00.000Z" });
    const c = reducer(s, { type: "cancelPending", id: "ap1", at: NOW });
    expect(c.autopilots[0].pending).toBeUndefined();
    expect(c.autopilots[0].mandate.riskPerTrade).toBe(10);
  });
});

describe("stopping for good", () => {
  it("closes everything and sends the balance back to the wallet", () => {
    const s0 = initialState("one", NOW);
    const s = reducer(s0, { type: "setStatus", id: "ap1", status: "stopped", at: NOW });
    const a = s.autopilots[0];
    expect(a.status).toBe("stopped");
    expect(a.request).toBeUndefined();
    expect(a.trades.every((t) => t.closedAt)).toBe(true);
    expect(a.returned).toBe(s0.autopilots[0].equity);
    expect(s.wallet).toBeCloseTo(s0.wallet + s0.autopilots[0].equity, 2);
    // Stopping twice doesn't pay out twice.
    expect(reducer(s, { type: "setStatus", id: "ap1", status: "stopped", at: NOW }).wallet).toBe(s.wallet);
  });
});

describe("going live after practice", () => {
  it("funds a fresh live account and keeps the practice record apart", () => {
    const s0 = initialState("several", NOW);
    const nova = s0.autopilots.find((a) => a.mandate.mode === "demo")!;
    const s = reducer(s0, { type: "goLive", id: nova.id, budget: 500, at: NOW });
    const a = s.autopilots.find((x) => x.id === nova.id)!;
    expect(a.mandate.mode).toBe("live");
    expect(a.mandate.budget).toBe(500);
    expect(a.mandate.floor).toBe(400);
    expect(a.equity).toBe(500);
    // Same share per trade as in practice: €20 of €2,000 → €5 of €500.
    expect(a.mandate.riskPerTrade).toBe(5);
    expect(a.trades).toEqual([]);
    expect(a.practice).toMatchObject({ trades: nova.trades.filter((t) => t.closedAt).length, net: netResult(nova) });
    expect(s.wallet).toBe(s0.wallet - 500);
  });
});

describe("failures", () => {
  it("an order the market rejects opens nothing and costs nothing, and says why", () => {
    const s0 = initialState("rejected", NOW);
    const s = reducer(s0, { type: "answerRequest", id: "ap1", answer: "approve", at: NOW });
    const a = s.autopilots[0];
    expect(a.request).toBeUndefined();
    expect(a.trades.length).toBe(s0.autopilots[0].trades.length);
    expect(a.equity).toBe(s0.autopilots[0].equity);
    expect(a.incident?.kind).toBe("rejected");
    expect(s.failNextOrder).toBe(false);
    expect(a.feed[0].voice).toBe(true);
  });
  it("can't act within limits: lists what each skipped setup needed, and waiting dismisses it", () => {
    const s0 = initialState("stuck", NOW);
    const inc = s0.autopilots[0].incident;
    expect(inc?.kind).toBe("cantAct");
    if (inc?.kind !== "cantAct") return;
    expect(inc.skipped.some((k) => (k.needed ?? 0) > s0.autopilots[0].mandate.riskPerTrade)).toBe(true);
    const s = reducer(s0, { type: "ackIncident", id: "ap1", at: NOW });
    expect(s.autopilots[0].incident).toBeUndefined();
    expect(s.autopilots[0].mandate).toEqual(s0.autopilots[0].mandate);
  });
  it("margin: it acts at its own 150% line, before the broker's 100% margin call, and the level shown matches the account", () => {
    const a = initialState("margin", NOW).autopilots[0];
    expect(a.incident?.kind).toBe("margin");
    if (a.incident?.kind !== "margin") return;
    expect(a.incident.levelBefore).toBeLessThan(MARGIN.autopilotFloor);
    expect(a.incident.levelBefore).toBeGreaterThan(MARGIN.call);
    expect(a.incident.levelAfter).toBe(Math.round((a.equity / a.incident.marginAfter) * 100));
  });
  it("close all: closes every open trade, pauses, and clears the alert", () => {
    const s0 = initialState("margin", NOW);
    const s = reducer(s0, { type: "closeAll", id: "ap1", at: NOW });
    const a = s.autopilots[0];
    expect(a.trades.every((t) => t.closedAt)).toBe(true);
    expect(a.status).toBe("paused");
    expect(a.incident).toBeUndefined();
    expect(netResult(a)).toBe(netResult(s0.autopilots[0]));
  });
});

describe("control", () => {
  it("less freedom applies at once; more freedom waits 24 hours", () => {
    const s0 = initialState("one", NOW);
    expect(s0.autopilots[0].mandate.autonomy).toBe("ask");
    const lower = reducer(s0, { type: "changeAutonomy", id: "ap1", value: "suggest", at: NOW });
    expect(lower.autopilots[0].mandate.autonomy).toBe("suggest");
    expect(lower.autopilots[0].version).toBe(s0.autopilots[0].version + 1);
    const back = reducer(lower, { type: "changeAutonomy", id: "ap1", value: "ask", at: NOW });
    expect(back.autopilots[0].mandate.autonomy).toBe("suggest");
    expect(back.autopilots[0].pending).toMatchObject({ field: "autonomy", value: "ask" });
  });
  it("'Trades on its own' can't be chosen before 30 days within limits", () => {
    const s0 = initialState("one", NOW); // Atlas is 21 days old
    const s = reducer(s0, { type: "changeAutonomy", id: "ap1", value: "mandate", at: NOW });
    expect(s).toBe(s0);
  });
  it("override: the client closes one trade; only that one closes, marked as theirs", () => {
    const s0 = initialState("one", NOW);
    const open = s0.autopilots[0].trades.filter((t) => !t.closedAt);
    expect(open.length).toBeGreaterThan(0);
    const s = reducer(s0, { type: "closeTrade", id: "ap1", tradeId: open[0].id, at: NOW });
    const t = s.autopilots[0].trades.find((x) => x.id === open[0].id)!;
    expect(t.closedAt).toBe(NOW);
    expect(t.closedBy).toBe("you");
    expect(s.autopilots[0].status).toBe("running");
    expect(netResult(s.autopilots[0])).toBe(netResult(s0.autopilots[0]));
    expect(s.autopilots[0].feed[0].voice).toBe(true);
  });
  it("pause all: running ones pause, stopped ones stay stopped", () => {
    const s0 = initialState("several", NOW);
    const s = reducer(s0, { type: "pauseAll", at: NOW });
    for (const [i, a] of s.autopilots.entries()) {
      const before = s0.autopilots[i].status;
      expect(a.status).toBe(before === "running" ? "paused" : before);
    }
  });
});

describe("edge cases", () => {
  it("each edge-case scenario pins its notice and keeps the numbers honest", () => {
    expect(initialState("closed", NOW).autopilots[0].incident?.kind).toBe("marketClosed");
    expect(initialState("partial", NOW).autopilots[0].incident?.kind).toBe("partialFill");
    expect(initialState("offline", NOW).autopilots[0].incident?.kind).toBe("offline");
  });
  it("partial fill: the open trade is the filled size, and risk shrinks with it", () => {
    const a = initialState("partial", NOW).autopilots[0];
    const inc = a.incident;
    if (inc?.kind !== "partialFill") throw new Error("no partial fill");
    const t = a.trades.find((x) => x.id === inc.tradeId)!;
    expect(t.lots).toBe(inc.filled);
    expect(inc.filled).toBeLessThan(inc.asked);
    expect(t.why.atRisk).toBeLessThanOrEqual(a.mandate.riskPerTrade);
  });
  it("market closed: stopping while closed is queued, not lost", () => {
    const a = initialState("closed", NOW).autopilots[0];
    expect(a.status).toBe("stopped");
    expect(a.trades.some((t) => !t.closedAt)).toBe(true);
  });
});

describe("summaries", () => {
  it("weekly summary covers the 7 days to the last closed trade and adds up", () => {
    const a = initialState("one", NOW).autopilots[0];
    const w = weekSummary(a)!;
    expect(w.closed.length).toBeGreaterThan(0);
    expect(w.won).toBeLessThanOrEqual(w.closed.length);
    expect(w.net).toBeCloseTo(w.closed.reduce((s, t) => s + t.pnl, 0), 2);
    expect(w.keptLimit).toBe(true);
    expect(w.costs).toBeCloseTo(w.closed.reduce((s, t) => s + t.costs, 0), 2);
    expect(w.best!.pnl).toBeGreaterThanOrEqual(w.worst!.pnl);
  });
  it("away: lists what happened since the last visit, then clears when seen", () => {
    const s = initialState("away", NOW);
    const a = s.autopilots[0];
    const w = awaySummary(a)!;
    expect(w.closed.length).toBe(2);
    expect(w.expired).toBe(1);
    expect(w.opened).toBe(1);
    const seen = reducer(s, { type: "markSeen", id: a.id, at: NOW });
    expect(awaySummary(seen.autopilots[0])).toBeNull();
  });
  it("no away card for someone who never left", () => {
    expect(awaySummary(initialState("one", NOW).autopilots[0])).toBeNull();
  });
});

describe("calendar", () => {
  it("no trade opens or closes on a weekend, in any scenario", () => {
    for (const p of ["one", "several", "stuck", "margin", "closed", "partial", "offline", "away", "halted", "update", "quick", "unverified"] as const) {
      for (const a of initialState(p, NOW).autopilots) {
        for (const t of a.trades) {
          for (const iso of [t.openedAt, t.closedAt].filter(Boolean) as string[]) {
            if (iso.slice(0, 10) === NOW.slice(0, 10)) continue; // today is whatever day the reviewer opens it
            expect([0, 6], `${p} ${a.id} ${t.id} ${iso}`).not.toContain(new Date(iso).getDay());
          }
        }
      }
    }
  });
});

describe("changing markets and money after setup", () => {
  const one = () => initialState("one", NOW);
  it("removing a market applies now; adding one waits 24 hours", () => {
    const s = one();
    const a = s.autopilots[0];
    const removed = reducer(s, { type: "changeMarkets", id: a.id, value: a.mandate.instruments.filter((x) => x !== "USDJPY"), at: NOW }).autopilots[0];
    expect(removed.mandate.instruments).not.toContain("USDJPY");
    expect(removed.pending).toBeUndefined();
    const added = reducer(s, { type: "changeMarkets", id: a.id, value: [...a.mandate.instruments, "XAUUSD"], at: NOW }).autopilots[0];
    expect(added.mandate.instruments).not.toContain("XAUUSD");
    expect(added.pending).toMatchObject({ field: "instruments" });
    expect(Date.parse(added.pending!.effectiveAt) - Date.parse(NOW)).toBe(24 * 3_600_000);
  });
  it("can't remove every market", () => {
    const s = one();
    expect(reducer(s, { type: "changeMarkets", id: "ap1", value: [], at: NOW }).autopilots[0]).toBe(s.autopilots[0]);
  });
  it("taking money out applies now, keeps the result, and scales the stop level", () => {
    const start = one();
    const openId = start.autopilots[0].trades.find((t) => !t.closedAt)!.id;
    const s = reducer(start, { type: "closeTrade", id: "ap1", tradeId: openId, at: NOW });
    const a = s.autopilots[0];
    const next = reducer(s, { type: "changeBudget", id: a.id, value: 750, at: NOW });
    const b = next.autopilots[0];
    expect(next.wallet).toBeCloseTo(s.wallet + 250, 2);
    expect(b.mandate.floor).toBe(600);
    expect(netResult(b)).toBeCloseTo(netResult(a), 2);
  });
  it("can't take out what an open trade needs to stay above 250% margin level", () => {
    // A larger open trade: 0.10 lot EURUSD holds €333 of margin, so €833 has to stay.
    const s0 = one();
    const a0 = s0.autopilots[0];
    const s = { ...s0, autopilots: [{ ...a0, trades: a0.trades.map((t) => (t.closedAt ? t : { ...t, lots: 0.1 })) }] };
    expect(withdrawable(s.autopilots[0])).toBe(0);
    expect(reducer(s, { type: "changeBudget", id: "ap1", value: 750, at: NOW })).toBe(s);
  });
  it("adding money waits 24 hours and leaves the wallet alone until then", () => {
    const s = one();
    const next = reducer(s, { type: "changeBudget", id: "ap1", value: 1500, at: NOW });
    expect(next.wallet).toBe(s.wallet);
    expect(next.autopilots[0].pending).toMatchObject({ field: "budget", value: 1500 });
  });
});

describe("The broker's switches", () => {
  it("while the broker has everything paused, nothing can be resumed, but stopping works", () => {
    const s = initialState("halted", NOW);
    expect(s.halt).toBeDefined();
    expect(s.autopilots.every((a) => !a.request)).toBe(true);
    const rex = s.autopilots.find((a) => a.status === "paused")!;
    expect(reducer(s, { type: "setStatus", id: rex.id, status: "running", at: NOW })).toBe(s);
    expect(reducer(s, { type: "setStatus", id: rex.id, status: "stopped", at: NOW }).autopilots.find((a) => a.id === rex.id)!.status).toBe("stopped");
  });
  it("a model update changes no rule", () => {
    const before = initialState("one", NOW).autopilots[0];
    const after = initialState("update", NOW).autopilots[0];
    expect(after.incident?.kind).toBe("modelUpdate");
    expect(after.mandate).toEqual(before.mandate);
  });
});

describe("over-trust guard", () => {
  const approve = (s: AppState, ms: number, readWhy = false) => reducer(s, { type: "answerRequest", id: "ap1", answer: "approve", at: NOW, ms, readWhy });
  it("counts approvals under 3 seconds without reading, and resets on a read one", () => {
    const s = initialState("one", NOW);
    expect(approve(s, 1200).autopilots[0].quickApprovals).toBe(1);
    expect(approve(s, 1200, true).autopilots[0].quickApprovals).toBe(0);
    expect(approve(s, 8000).autopilots[0].quickApprovals).toBe(0);
  });
  it("with 'read first' on, Approve does nothing until the reasons were opened", () => {
    const s = reducer(initialState("quick", NOW), { type: "setReadFirst", id: "ap1", value: true, at: NOW });
    expect(s.autopilots[0].quickApprovals).toBe(0);
    expect(approve(s, 900)).toBe(s);
    expect(approve(s, 900, true).autopilots[0].request).toBeUndefined();
  });
});

describe("before real money", () => {
  it("going live waits for ID, the test and, with US stocks, the W-8BEN", () => {
    let s = initialState("unverified", NOW);
    const go = (x: AppState) => reducer(x, { type: "goLive", id: "ap2", budget: 500, at: NOW });
    expect(go(s)).toBe(s);
    s = reducer(s, { type: "completeCheck", check: "verified" });
    s = reducer(s, { type: "completeCheck", check: "appropriate" });
    expect(go(s)).toBe(s); // AAPL still needs the W-8BEN
    s = reducer(s, { type: "changeMarkets", id: "ap2", value: ["EURUSD", "XAUUSD", "US500"], at: NOW });
    expect(go(s).autopilots.find((a) => a.id === "ap2")!.mandate.mode).toBe("live");
  });
});

describe("notes on a trade", () => {
  it("keeps the note with the trade and changes nothing until the client adds the rule", () => {
    let s = initialState("one", NOW);
    const v = s.autopilots[0].version;
    s = reducer(s, { type: "noteTrade", id: "ap1", tradeId: "atlas-t14", text: "Don't sell the pound right after UK data.", at: NOW });
    const note = s.autopilots[0].trades.find((t) => t.id === "atlas-t14")!.notes!.at(-1)!;
    expect(note.suggestion?.text).toContain("UK data");
    expect(s.autopilots[0].version).toBe(v);
    s = reducer(s, { type: "answerNote", id: "ap1", tradeId: "atlas-t14", noteId: note.id, add: true, at: NOW });
    expect(s.autopilots[0].mandate.own?.feedback).toHaveLength(1);
    expect(s.autopilots[0].version).toBe(v + 1);
    expect(s.autopilots[0].feed[0].text).toContain("Stricter, so applied now");
  });
  it("the seeded week has the three early exits the weekly summary turns into a suggestion", () => {
    const a = initialState("one", NOW).autopilots[0];
    const notes = weekSummary(a)!.closed.flatMap((t) => t.notes ?? []);
    expect(notes.filter((n) => n.reaction === "early")).toHaveLength(3);
  });
});
