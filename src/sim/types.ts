import type { Avatar, Identity } from "@/domain/identity";
import type { Mandate, RuleField } from "@/domain/mandate";
import type { Reaction, Suggestion, TradeNote } from "@/domain/feedback";
import type { OwnRules } from "@/domain/ownRules";
import type { Autonomy } from "@/domain/profile";
import type { ClientProfile, ProfileCheck } from "@/domain/profile";

export type { Avatar };

export type AutopilotStatus = "running" | "paused" | "stopped";

/** The reasoning attached to every action, before and after (concept principle 5). */
export type WhyCard = {
  what: string;
  why: string;
  atRisk: number;
  exitPlan: string;
  wrongIf: string;
  receipt?: { signal: string; fill: string; slippage: number; orderId: string };
};

/** Prices set when the order goes in. Stop and target sit on the broker's server as orders, so they work with the phone off. */
export type Plan = { entry: number; stop: number; target: number };

/** Why a trade closed. Each one is a rule the client can see in the exit plan, or their own decision. */
export type ExitReason = "target" | "stop" | "breakeven" | "trail" | "time" | "idea" | "you" | "margin" | "stopped";

/** A change to the stop after the trade opened: to the entry price (break-even rule) or following the price (trailing stop). */
export type StopMove = { at: string; to: number; kind: "breakeven" | "trail" };

export type Trade = {
  id: string;
  instrument: string;
  side: "buy" | "sell";
  lots: number;
  openedAt: string;
  closedAt?: string;
  /** Net of fees, in €: price move − costs + overnight. Open trades show the unrealised result. */
  pnl: number;
  /** Filled price. */
  entry: number;
  /** The stop now, or where it was when the trade closed (after any moves). */
  stop: number;
  target: number;
  /** The stop when the trade opened, before any moves. */
  firstStop: number;
  stopMoves?: StopMove[];
  /** Commission and spread, in €. */
  costs: number;
  /** Overnight financing (swap), in €; negative is a cost. */
  swap: number;
  /** Open trades: the last price. */
  mark?: number;
  exit?: { price: number; reason: ExitReason };
  why: WhyCard;
  /** Set when the client closed it by hand (an override), so results can show whose decision it was. */
  closedBy?: "you";
  /** For losing trades: the Autopilot's own review. */
  review?: string;
  /** The client's notes on this trade, with what Autopilot understood. */
  notes?: TradeNote[];
};

export type TradeRequest = {
  id: string;
  instrument: string;
  side: "buy" | "sell";
  lots: number;
  createdAt: string;
  /** Seconds the client has to answer before the plan expires (concept D-4). */
  ttl: number;
  plan: Plan;
  why: WhyCard;
};

export type FeedKind = "engaged" | "skip" | "trade" | "note" | "quiet" | "request" | "you";

export type FeedItem = {
  id: string;
  at: string;
  kind: FeedKind;
  /** Written by the Autopilot (set in the voice font) or by the system. */
  voice: boolean;
  text: string;
  tradeId?: string;
};

export type EquityPoint = { t: string; v: number };

/** A riskier rule change waiting out its 24 hours (concept D-3). */
export type PendingChange =
  | { field: RuleField; from: number; value: number; effectiveAt: string }
  | { field: "autonomy"; from: Autonomy; value: Autonomy; effectiveAt: string }
  | { field: "instruments"; from: string[]; value: string[]; effectiveAt: string }
  | { field: "budget"; from: number; value: number; effectiveAt: string };

/** What the client saw on virtual money before moving to real money. Kept apart, never added to live results. */
export type PracticeRecord = { trades: number; won: number; net: number; worstFall: number; days: number; budget: number };

/** A setup it found but could not take within the client's limits. */
export type SkippedSetup = { id: string; at: string; instrument: string; side: "buy" | "sell"; reason: string; needed?: number };

/** Something the client must see, pinned to the top of the page until they acknowledge it. */
export type Incident =
  | { kind: "cantAct"; at: string; days: number; skipped: SkippedSetup[] }
  | { kind: "rejected"; at: string; instrument: string; side: "buy" | "sell"; reason: string }
  | {
      kind: "margin";
      at: string;
      cause: string;
      levelBefore: number;
      levelAfter: number;
      marginAfter: number;
      closedTradeId: string;
      change: string;
    }
  | { kind: "marketClosed"; at: string; opensAt: string; queued: string }
  | { kind: "partialFill"; at: string; tradeId: string; asked: number; filled: number }
  | { kind: "offline"; at: string; since: string }
  | { kind: "modelUpdate"; at: string; from: string; to: string; changes: string[]; askFor: number };

export type Autopilot = {
  id: string;
  identity: Identity;
  mandate: Mandate;
  version: number;
  status: AutopilotStatus;
  /** Why it is paused, when it paused itself. */
  statusNote?: string;
  /** Current value of its own account. */
  equity: number;
  /** Profit already swept back to the wallet (concept: Set aside). */
  setAside: number;
  createdAt: string;
  equityCurve: EquityPoint[];
  trades: Trade[];
  request?: TradeRequest;
  pending?: PendingChange;
  incident?: Incident;
  practice?: PracticeRecord;
  feed: FeedItem[];
  /** Approvals in a row made in under 3 seconds without opening the reasons. */
  quickApprovals?: number;
  /** The client asked to read the reasons before Approve works. */
  readFirst?: boolean;
  /** When the client last opened this Autopilot; newer activity shows as "while you were away". */
  /** When the client stopped it for good, and what went back to their wallet (real money only). */
  stoppedAt?: string;
  returned?: number;
  seenAt?: string;
};

/** Choices with no default: the client picks them. Until then the option list shows nothing selected. */
export type Answer = "mode" | "goal" | "autonomy";
export type Draft = { mandate: Mandate; identity: Identity; answered?: Answer[] };

export type AppState = {
  profile: ClientProfile;
  wallet: number;
  autopilots: Autopilot[];
  seenAutopilotTab: boolean;
  seenCoachMark: boolean;
  draft: Draft | null;
  /** The broker's own switch: every Autopilot stopped opening trades, for a reason the client is told. */
  halt?: { at: string; reason: string; nextCheck: string };
  /** Demo switch: the next approved order is rejected by the market. */
  failNextOrder?: boolean;
};

export type PresetName = "fresh" | "one" | "calm" | "several" | "stuck" | "rejected" | "margin" | "closed" | "partial" | "offline" | "away" | "halted" | "update" | "quick" | "unverified";

export type Action =
  | { type: "markTabSeen" }
  | { type: "dismissCoachMark" }
  | { type: "saveDraft"; draft: Draft | null }
  | { type: "engage"; draft: Draft; at: string }
  | { type: "setStatus"; id: string; status: AutopilotStatus; at: string }
  | { type: "answerRequest"; id: string; answer: "approve" | "decline" | "expire"; at: string; ms?: number; readWhy?: boolean }
  | { type: "setReadFirst"; id: string; value: boolean; at: string }
  | { type: "setSetAside"; id: string; value: boolean; at: string }
  | { type: "changeOwnRules"; id: string; value: OwnRules; at: string }
  | { type: "noteTrade"; id: string; tradeId: string; reaction?: Reaction; text?: string; at: string }
  | { type: "answerNote"; id: string; tradeId: string; noteId: string; add: boolean; at: string }
  | { type: "addSuggestion"; id: string; suggestion: Suggestion; from: string; at: string }
  | { type: "dismissQuick"; id: string }
  | { type: "completeCheck"; check: ProfileCheck }
  | { type: "changeRule"; id: string; field: RuleField; value: number; at: string }
  | { type: "cancelPending"; id: string; at: string }
  | { type: "goLive"; id: string; budget: number; at: string }
  | { type: "ackIncident"; id: string; at: string }
  | { type: "closeAll"; id: string; at: string }
  | { type: "changeAutonomy"; id: string; value: Autonomy; at: string }
  | { type: "closeTrade"; id: string; tradeId: string; at: string }
  | { type: "pauseAll"; at: string }
  | { type: "markSeen"; id: string; at: string }
  | { type: "changeMarkets"; id: string; value: string[]; at: string }
  | { type: "changeBudget"; id: string; value: number; at: string }
  | { type: "loadPreset"; preset: PresetName; now: string }
  | { type: "hydrate"; state: AppState };
