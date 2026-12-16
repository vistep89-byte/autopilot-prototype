import { describeMandateShort } from "@/content/copy";
import { symbolOf } from "@/domain/instruments";
import { AUTONOMY_LABEL, COOLING_OFF_HOURS, QUICK_APPROVAL_MS, daysToEarnFreedom, isLessFreedom, isSafer, scaleRisk, type RuleField } from "@/domain/mandate";
import { scaledFloor, withdrawable } from "@/domain/account";
import { isStock } from "@/domain/instruments";
import { formatMoney } from "@/domain/money";
import { readNote, withSuggestion, type Suggestion } from "@/domain/feedback";
import { defaultOwnRules } from "@/domain/ownRules";
import { missingForLive } from "@/domain/profile";
import { netResult, resultCurve, winRate, worstDrawdown } from "@/domain/performance";
import { initialState } from "./presets";
import { closeAtMark, fillRequest, planFor } from "./tradeMath";
import { sizeFor } from "@/domain/pricing";
import type { Action, AppState, Autopilot, FeedItem, PendingChange } from "./types";

/** A waiting request must still fit the rules after they change: resize it, or drop it if its market is gone. */
function fitRequest(a: Autopilot, at: string): Autopilot {
  const r = a.request;
  if (!r) return a;
  const sym = symbolOf(r.instrument);
  if (!a.mandate.instruments.includes(r.instrument)) {
    return {
      ...a,
      request: undefined,
      feed: [item(a, at, { kind: "note", voice: true, text: `I dropped my ${sym} plan: ${sym} is no longer one of your markets.` }), ...a.feed.filter((f) => f.kind !== "request")],
    };
  }
  const limit = a.mandate.riskPerTrade;
  if (r.why.atRisk <= limit) return a;
  const dist = Math.abs(r.plan.entry - r.plan.stop);
  const lots = Math.max(0.01, sizeFor(r.instrument, dist, limit, a.mandate.account ?? "raw"));
  const p = planFor(r.instrument, r.side, a.mandate, { filled: false, lots, stopDistance: dist });
  return {
    ...a,
    request: { ...r, lots, why: p.why },
    feed: [item(a, at, { kind: "note", voice: true, text: `I resized my ${sym} plan to ${lots.toFixed(2)} lot, so it fits your new ${eur(limit)} limit.` }), ...a.feed],
  };
}

function updateAp(state: AppState, id: string, fn: (a: Autopilot) => Autopilot): AppState {
  return { ...state, autopilots: state.autopilots.map((a) => (a.id === id ? fn(a) : a)) };
}

function addRule(a: Autopilot, s: Suggestion, from: { from: string; tradeId?: string; symbol?: string; at: string }, log: string): Autopilot {
  const own = a.mandate.own ?? defaultOwnRules(a.mandate.goal);
  return {
    ...a,
    mandate: { ...a.mandate, own: withSuggestion(own, s, from) },
    version: a.version + 1,
    feed: [item(a, from.at, { kind: "you", voice: false, text: log }), ...a.feed],
  };
}

let seq = 0;
/** Feed ids stay unique even when one action adds several items at the same instant. */
const item = (a: Autopilot, at: string, rest: Omit<FeedItem, "id" | "at">): FeedItem => ({
  id: `${a.id}-f${a.feed.length + 1}-${at}-${++seq}`,
  at,
  ...rest,
});

const RULE_LABEL: Record<RuleField, string> = { riskPerTrade: "Per-trade limit", floor: "Stop level" };
const eur = (n: number) => formatMoney(n, { cents: false });
const pendingLabel = (p: PendingChange) =>
  p.field === "autonomy" ? "How much it does on its own" : p.field === "instruments" ? "Markets" : p.field === "budget" ? "Money in its account" : RULE_LABEL[p.field];
const pendingFrom = (p: PendingChange) =>
  p.field === "autonomy" ? AUTONOMY_LABEL[p.from] : p.field === "instruments" ? p.from.map(symbolOf).join(", ") : eur(p.from);
const later = (at: string) => new Date(Date.parse(at) + COOLING_OFF_HOURS * 3_600_000).toISOString();
const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "hydrate":
      return action.state;
    case "loadPreset":
      return initialState(action.preset, action.now);
    case "markTabSeen":
      return { ...state, seenAutopilotTab: true, seenCoachMark: true };
    case "dismissCoachMark":
      return { ...state, seenCoachMark: true };
    case "saveDraft":
      return { ...state, draft: action.draft };

    case "engage": {
      const { mandate: m, identity } = action.draft;
      const id = `ap${state.autopilots.length + 1}`;
      const autopilot: Autopilot = {
        id,
        identity: { ...identity, name: identity.name.trim() },
        mandate: m,
        version: 1,
        status: "running",
        equity: m.budget,
        setAside: 0,
        createdAt: action.at,
        equityCurve: [],
        trades: [],
        feed: [
          { id: `${id}-f2`, at: action.at, kind: "note", voice: true, text: describeMandateShort(m) },
          {
            id: `${id}-f1`,
            at: action.at,
            kind: "engaged",
            voice: false,
            text: m.mode === "live" ? "Started by you · money moved from your wallet" : "Started by you · practice, virtual money",
          },
        ],
      };
      return {
        ...state,
        wallet: m.mode === "live" ? state.wallet - m.budget : state.wallet,
        autopilots: [...state.autopilots, autopilot],
        draft: null,
      };
    }

    case "setStatus":
      // While the broker has every Autopilot paused, nobody can resume one; stopping still works.
      if (state.halt && action.status === "running") return state;
      {
        const target = state.autopilots.find((x) => x.id === action.id);
        if (!target || target.status === "stopped") return state;
        // Stopping for good closes everything and sends the balance back to the wallet.
        const back = action.status === "stopped" && target.mandate.mode === "live" ? target.equity : 0;
        state = { ...state, wallet: Math.round((state.wallet + back) * 100) / 100 };
      }
      return updateAp(state, action.id, (a) => ({
        ...a,
        status: action.status,
        ...(action.status === "stopped" ? { stoppedAt: action.at, returned: a.mandate.mode === "live" ? a.equity : 0, pending: undefined } : {}),
        request: action.status === "stopped" ? undefined : a.request,
        trades: action.status === "stopped" ? a.trades.map((t) => closeAtMark(t, action.at, "stopped")) : a.trades,
        statusNote: action.status === "running" ? undefined : a.statusNote,
        feed: [
          item(a, action.at, {
            kind: "you",
            voice: false,
            text:
              action.status === "paused"
                ? "Paused by you · keeps open trades, opens nothing new"
                : action.status === "stopped"
                  ? `Stopped by you · open trades closed${a.mandate.mode === "live" ? `, ${formatMoney(a.equity)} back in your wallet` : ""}`
                  : "Resumed by you",
          }),
          ...a.feed,
        ],
      }));

    case "answerRequest": {
      const target = state.autopilots.find((x) => x.id === action.id);
      if (!target?.request) return state;
      if (action.answer === "approve" && target.readFirst && !action.readWhy) return state;
      const quick = action.answer === "approve" && action.ms !== undefined && action.ms < QUICK_APPROVAL_MS && !action.readWhy;
      const answered = answer(state, action);
      const streak =
        action.answer === "expire" ? target.quickApprovals : quick ? (target.quickApprovals ?? 0) + 1 : 0;
      return {
        ...updateAp(answered, action.id, (a) => ({ ...a, quickApprovals: streak })),
        failNextOrder: action.answer === "approve" ? false : state.failNextOrder,
      };
    }

    case "setReadFirst":
      return updateAp(state, action.id, (a) =>
        !!a.readFirst === action.value
          ? a
          : {
              ...a,
              readFirst: action.value,
              quickApprovals: 0,
              feed: [item(a, action.at, { kind: "you", voice: false, text: action.value ? "Read the reasons before approving · on" : "Read the reasons before approving · off" }), ...a.feed],
            },
      );

    // Lock in profits only moves money back to the wallet: either way it applies now.
    case "setSetAside":
      return updateAp(state, action.id, (a) =>
        a.mandate.setAside === action.value
          ? a
          : {
              ...a,
              mandate: { ...a.mandate, setAside: action.value },
              version: a.version + 1,
              feed: [item(a, action.at, { kind: "you", voice: false, text: `Lock in profits · ${action.value ? "on" : "off"}. Applied now.` }), ...a.feed],
            },
      );

    // Own rules sit inside the limits above (risk per trade, per day, the stop level), so they apply now.
    case "changeOwnRules":
      return updateAp(state, action.id, (a) => ({
        ...a,
        mandate: { ...a.mandate, own: action.value },
        version: a.version + 1,
        feed: [item(a, action.at, { kind: "you", voice: false, text: "Your own rules changed. Within your limits, so applied now." }), ...a.feed],
      }));

    // A note stays with its trade. What Autopilot understood comes back at once; nothing about how it trades changes.
    case "noteTrade":
      return updateAp(state, action.id, (a) => {
        const own = a.mandate.own ?? defaultOwnRules(a.mandate.goal);
        return {
          ...a,
          trades: a.trades.map((t) => {
            if (t.id !== action.tradeId) return t;
            const read = readNote({ reaction: action.reaction, text: action.text }, { symbol: symbolOf(t.instrument), own });
            const n = { id: `${t.id}-n${(t.notes?.length ?? 0) + 1}`, at: action.at, reaction: action.reaction, text: action.text?.trim() || undefined, ...read };
            return { ...t, notes: [...(t.notes ?? []), n] };
          }),
        };
      });

    // The client's answer to a drafted rule. Drafted rules are only ever stricter, so an added one applies now.
    case "answerNote":
      return updateAp(state, action.id, (a) => {
        const t = a.trades.find((x) => x.id === action.tradeId);
        const n = t?.notes?.find((x) => x.id === action.noteId);
        if (!t || !n?.suggestion || n.outcome) return a;
        const marked = { ...a, trades: a.trades.map((x) => (x.id === t.id ? { ...x, notes: x.notes!.map((y) => (y.id === n.id ? { ...y, outcome: action.add ? ("added" as const) : ("note" as const) } : y)) } : x)) };
        if (!action.add) return marked;
        const sym = symbolOf(t.instrument);
        return addRule(marked, n.suggestion, { from: n.text ?? n.reply, tradeId: t.id, symbol: sym, at: action.at }, `New rule from your note on ${sym}: ${n.suggestion.text} Stricter, so applied now.`);
      });

    // From the weekly summary: a rule drafted from a pattern across several notes.
    case "addSuggestion":
      return updateAp(state, action.id, (a) => addRule(a, action.suggestion, { from: action.from, at: action.at }, `New rule from your notes: ${action.suggestion.text} Stricter, so applied now.`));

    case "completeCheck":
      return { ...state, profile: { ...state.profile, [action.check]: true } };

    case "dismissQuick":
      return updateAp(state, action.id, (a) => ({ ...a, quickApprovals: 0 }));

    case "changeRule":
      return updateAp(state, action.id, (a) => {
        const from = a.mandate[action.field];
        if (from === action.value) return a;
        const label = RULE_LABEL[action.field];
        if (isSafer(action.field, from, action.value)) {
          return fitRequest({
            ...a,
            mandate: { ...a.mandate, [action.field]: action.value },
            version: a.version + 1,
            pending: a.pending?.field === action.field ? undefined : a.pending,
            feed: [item(a, action.at, { kind: "you", voice: false, text: `${label}: ${eur(from)} → ${eur(action.value)}. Lower risk, applied now.` }), ...a.feed],
          }, action.at);
        }
        const effectiveAt = new Date(Date.parse(action.at) + COOLING_OFF_HOURS * 3_600_000).toISOString();
        return {
          ...a,
          pending: { field: action.field, from, value: action.value, effectiveAt },
          feed: [item(a, action.at, { kind: "you", voice: false, text: `${label}: ${eur(from)} → ${eur(action.value)}. Higher risk, starts ${when(effectiveAt)} unless you cancel.` }), ...a.feed],
        };
      });

    case "cancelPending":
      return updateAp(state, action.id, (a) =>
        a.pending
          ? { ...a, pending: undefined, feed: [item(a, action.at, { kind: "you", voice: false, text: `You cancelled the change. ${pendingLabel(a.pending)} stays ${pendingFrom(a.pending)}.` }), ...a.feed] }
          : a,
      );

    case "changeAutonomy": {
      const target = state.autopilots.find((x) => x.id === action.id);
      if (!target || target.mandate.autonomy === action.value) return state;
      if (action.value === "mandate" && daysToEarnFreedom(target, Date.parse(action.at)) > 0) return state;
      return updateAp(state, action.id, (a) => {
        const from = a.mandate.autonomy;
        const change = `How much it does on its own: ${AUTONOMY_LABEL[from]} → ${AUTONOMY_LABEL[action.value]}`;
        if (isLessFreedom(from, action.value)) {
          return {
            ...a,
            mandate: { ...a.mandate, autonomy: action.value },
            version: a.version + 1,
            request: action.value === "suggest" ? undefined : a.request,
            pending: a.pending?.field === "autonomy" ? undefined : a.pending,
            feed: [
              item(a, action.at, { kind: "note", voice: true, text: action.value === "suggest" ? "Understood. From now on I only suggest trades; you place them." : "Understood. From now on I ask before every trade." }),
              item(a, action.at, { kind: "you", voice: false, text: `${change}. Less freedom, applied now.` }),
              ...a.feed,
            ],
          };
        }
        const effectiveAt = new Date(Date.parse(action.at) + COOLING_OFF_HOURS * 3_600_000).toISOString();
        return {
          ...a,
          pending: { field: "autonomy", from, value: action.value, effectiveAt },
          feed: [item(a, action.at, { kind: "you", voice: false, text: `${change}. More freedom, starts ${when(effectiveAt)} unless you cancel.` }), ...a.feed],
        };
      });
    }

    case "closeTrade":
      return updateAp(state, action.id, (a) => {
        const t = a.trades.find((x) => x.id === action.tradeId && !x.closedAt);
        if (!t) return a;
        const sym = symbolOf(t.instrument);
        return {
          ...a,
          trades: a.trades.map((x) => (x.id === t.id ? { ...closeAtMark(x, action.at, "you"), closedBy: "you" as const } : x)),
          feed: [
            item(a, action.at, { kind: "note", voice: true, text: `Noted: you closed ${sym} at ${formatMoney(t.pnl, { sign: true })}. I won't reopen it. It shows in the results as your decision, not mine.` }),
            item(a, action.at, { kind: "you", voice: false, text: `You closed ${sym}: ${formatMoney(t.pnl, { sign: true })}.`, tradeId: t.id }),
            ...a.feed,
          ],
        };
      });

    case "pauseAll":
      return {
        ...state,
        autopilots: state.autopilots.map((a) =>
          a.status === "running"
            ? { ...a, status: "paused", request: undefined, feed: [item(a, action.at, { kind: "you", voice: false, text: "You paused it. Open trades stay, nothing new opens." }), ...a.feed] }
            : a,
        ),
      };

    case "goLive": {
      const target = state.autopilots.find((a) => a.id === action.id);
      if (!target || target.mandate.mode !== "demo" || action.budget > state.wallet) return state;
      if (missingForLive(state.profile, target.mandate.instruments, isStock).length) return state;
      const next = updateAp(state, action.id, (a) => {
        const m = a.mandate;
        const closed = a.trades.filter((t) => t.closedAt);
        const days = Math.max(1, Math.round((Date.parse(action.at) - Date.parse(a.createdAt)) / 86_400_000));
        const ratio = m.floor / m.budget;
        const practice = {
          trades: closed.length,
          won: Math.round((winRate(a.trades) ?? 0) * closed.length),
          net: netResult(a),
          worstFall: worstDrawdown(resultCurve(a.trades)),
          days,
          budget: m.budget,
        };
        return {
          ...a,
          mandate: { ...m, mode: "live", budget: action.budget, floor: Math.round(action.budget * ratio), riskPerTrade: Math.min(scaleRisk(m.riskPerTrade, m.budget, action.budget), Math.round(action.budget * (1 - ratio))) },
          version: a.version + 1,
          status: "running",
          statusNote: undefined,
          equity: action.budget,
          setAside: 0,
          createdAt: action.at,
          equityCurve: [],
          trades: [],
          request: undefined,
          pending: undefined,
          practice,
          feed: [
            item(a, action.at, { kind: "note", voice: true, text: `I'm trading real money now: ${eur(action.budget)}, same rules as in practice, scaled to the money${scaleRisk(m.riskPerTrade, m.budget, action.budget) !== m.riskPerTrade ? `: ${eur(Math.min(scaleRisk(m.riskPerTrade, m.budget, action.budget), Math.round(action.budget * (1 - ratio))))} a trade instead of ${eur(m.riskPerTrade)}` : ""}. My practice results stay separate and don't count here.` }),
            item(a, action.at, { kind: "engaged", voice: false, text: `You moved it to real money with ${eur(action.budget)} from your wallet.` }),
            ...a.feed,
          ],
        };
      });
      return { ...next, wallet: state.wallet - action.budget };
    }

    case "changeMarkets":
      return updateAp(state, action.id, (a) => {
        const from = a.mandate.instruments;
        const value = action.value.filter((x, i, l) => l.indexOf(x) === i);
        const removed = from.filter((x) => !value.includes(x));
        const added = value.filter((x) => !from.includes(x));
        if (!value.length || (!removed.length && !added.length)) return a;
        const kept = from.filter((x) => value.includes(x));
        const stillOpen = a.trades.filter((t) => !t.closedAt && removed.includes(t.instrument)).map((t) => symbolOf(t.instrument));
        const feed: FeedItem[] = [];
        if (removed.length)
          feed.push(
            item(a, action.at, {
              kind: "you",
              voice: false,
              text: `Markets: removed ${removed.map(symbolOf).join(", ")} · applied now${stillOpen.length ? `; open ${stillOpen.join(", ")} closes as planned, nothing new opens there` : ""}`,
            }),
          );
        if (added.length) {
          const effectiveAt = later(action.at);
          feed.push(item(a, action.at, { kind: "you", voice: false, text: `Markets: adds ${added.map(symbolOf).join(", ")} · new risk, starts ${when(effectiveAt)} unless you cancel` }));
          return fitRequest({
            ...a,
            mandate: { ...a.mandate, instruments: kept.length ? kept : from },
            version: removed.length ? a.version + 1 : a.version,
            pending: { field: "instruments", from: kept.length ? kept : from, value: [...(kept.length ? kept : from), ...added], effectiveAt },
            feed: [...feed.reverse(), ...a.feed],
          }, action.at);
        }
        return fitRequest({
          ...a,
          mandate: { ...a.mandate, instruments: kept },
          version: a.version + 1,
          pending: a.pending?.field === "instruments" ? undefined : a.pending,
          feed: [...feed, ...a.feed],
        }, action.at);
      });

    case "changeBudget": {
      const target = state.autopilots.find((x) => x.id === action.id);
      if (!target || target.mandate.mode !== "live" || action.value === target.mandate.budget) return state;
      const m = target.mandate;
      if (action.value < m.budget) {
        const out = m.budget - action.value;
        if (out > withdrawable(target)) return state;
        const floor = scaledFloor(m.budget, m.floor, action.value);
        const next = updateAp(state, action.id, (a) => ({
          ...a,
          mandate: { ...m, budget: action.value, floor, riskPerTrade: Math.min(m.riskPerTrade, action.value - floor) },
          equity: Math.round((a.equity - out) * 100) / 100,
          version: a.version + 1,
          pending: a.pending?.field === "budget" ? undefined : a.pending,
          feed: [item(a, action.at, { kind: "you", voice: false, text: `Took out ${eur(out)} to your wallet, applied now. Stop level ${eur(m.floor)} → ${eur(floor)}.` }), ...a.feed],
        }));
        return { ...next, wallet: Math.round((state.wallet + out) * 100) / 100 };
      }
      const add = action.value - m.budget;
      if (add > state.wallet) return state;
      return updateAp(state, action.id, (a) => {
        const effectiveAt = later(action.at);
        return {
          ...a,
          pending: { field: "budget", from: m.budget, value: action.value, effectiveAt },
          feed: [item(a, action.at, { kind: "you", voice: false, text: `Adds ${eur(add)} from your wallet. More at risk, starts ${when(effectiveAt)} unless you cancel.` }), ...a.feed],
        };
      });
    }

    case "markSeen":
      return updateAp(state, action.id, (a) => ({ ...a, seenAt: action.at }));

    case "ackIncident":
      return updateAp(state, action.id, (a) => ({ ...a, incident: undefined }));

    case "closeAll":
      return updateAp(state, action.id, (a) => {
        const open = a.trades.filter((t) => !t.closedAt);
        return {
          ...a,
          status: "paused",
          incident: undefined,
          request: undefined,
          trades: a.trades.map((t) => closeAtMark(t, action.at, "you")),
          feed: [
            item(a, action.at, {
              kind: "you",
              voice: false,
              text: open.length ? `Closed all trades by you · ${open.map((t) => symbolOf(t.instrument)).join(", ")} · paused` : "Paused by you · no open trades",
            }),
            ...a.feed,
          ],
        };
      });
  }
}

type AnswerAction = Extract<Action, { type: "answerRequest" }>;

function answer(state: AppState, action: AnswerAction): AppState {
  return updateAp(state, action.id, (a) => {
        const r = a.request;
        if (!r) return a;
        const sym = symbolOf(r.instrument);
        const feed = a.feed.filter((f) => f.kind !== "request");
        if (action.answer === "approve" && state.failNextOrder) {
          const reason = `The price moved 5 pips while the order was on its way to the market. I accept at most 2 pips of slippage, so MetaTrader 5 cancelled it.`;
          return {
            ...a,
            request: undefined,
            incident: { kind: "rejected", at: action.at, instrument: r.instrument, side: r.side, reason },
            feed: [
              item(a, action.at, { kind: "note", voice: true, text: `The ${sym} order didn't go through. Nothing was bought and nothing was lost. I won't chase it at a worse price.` }),
              item(a, action.at, { kind: "you", voice: false, text: `You approved ${sym}; the market rejected it.` }),
              ...feed,
            ],
          };
        }
        if (action.answer === "approve") {
          const trade = fillRequest(r, a.mandate, action.at, `${a.id}-t${a.trades.length + 1}`);
          return {
            ...a,
            request: undefined,
            trades: [...a.trades, trade],
            feed: [
              item(a, action.at, { kind: "trade", voice: true, text: `${r.side === "buy" ? "Bought" : "Sold"} ${sym} at ${trade.why.receipt?.fill}, as you approved: one point from my signal, ${formatMoney(trade.why.receipt?.slippage ?? 0)}. Stop and target are in place.`, tradeId: trade.id }),
              item(a, action.at, { kind: "you", voice: false, text: `You approved ${sym}.` }),
              ...feed,
            ],
          };
        }
        const text =
          action.answer === "decline"
            ? `Understood — I won't take this ${sym} trade, and I won't come back with it at a worse price.`
            : `My ${sym} plan expired: you didn't answer within ${r.ttl} seconds and the price has moved on. I don't retry at a worse price.`;
        return {
          ...a,
          request: undefined,
          feed: [
            item(a, action.at, { kind: "note", voice: true, text }),
            ...(action.answer === "decline" ? [item(a, action.at, { kind: "you", voice: false, text: `You declined ${sym}.` })] : []),
            ...feed,
          ],
        };
      });
}
